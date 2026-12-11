// Renames local bindings without changing what they refer to.
//
// assignNames(analysis, wanted) decides the final name of every binding: the wanted name, or the same
// name with a number when it would collide with (or capture) another binding or a global used there.
// renameEdits(...) turns the decision into text edits; applyEdits(...) applies them.
'use strict';

const RESERVED = new Set(
  (
    'arguments await break case catch class const continue debugger default delete do else enum eval export ' +
    'extends false finally for function if implements import in instanceof interface let new null package ' +
    'private protected public return static super switch this throw true try typeof undefined var void while ' +
    'with yield NaN Infinity'
  ).split(' '),
);
const IDENTIFIER = /^[A-Za-z_$][\w$]*$/;
const isValidName = (name) => IDENTIFIER.test(name) && !RESERVED.has(name);

// `wanted` is a Map binding -> name. Scopes are settled from the outside in, so the final names of the
// outer bindings used inside a scope are known by the time its own bindings are named.
function assignNames({ root }, wanted) {
  const finalNames = new Map();

  function settle(scope) {
    const taken = new Set(scope.globals);
    for (const outer of scope.through) taken.add(finalNames.get(outer));
    const own = [...scope.bindings.values()];
    const kept = own.filter((binding) => !wanted.has(binding));
    for (const binding of [...kept, ...own.filter((binding) => wanted.has(binding))]) {
      const base = wanted.get(binding) ?? binding.name;
      let name = base;
      for (let suffix = 2; taken.has(name) || !isValidName(name); suffix++) name = base + suffix;
      taken.add(name);
      finalNames.set(binding, name);
    }
    for (const child of scope.children) settle(child);
  }

  settle(root);
  return finalNames;
}

// `{ a }` is `{ a: a }`: only the value is a binding, so a rename has to spell the key out.
function shorthandValues(ast, childNodes) {
  const shorthand = new Set();
  (function visit(node) {
    if (node.type === 'Property' && node.shorthand) {
      shorthand.add(node.value.type === 'AssignmentPattern' ? node.value.left : node.value);
    }
    for (const child of childNodes(node)) visit(child);
  })(ast);
  return shorthand;
}

// `import { a }` / `export { a }`: the outside name must stay.
function moduleSpecifiers(ast) {
  const imported = new Set();
  const exported = new Map();
  for (const statement of ast.body) {
    if (statement.type === 'ImportDeclaration') {
      for (const specifier of statement.specifiers) {
        if (
          specifier.type === 'ImportSpecifier' &&
          specifier.imported.start === specifier.local.start
        ) {
          imported.add(specifier.local);
        }
      }
    }
    if (statement.type === 'ExportNamedDeclaration' && !statement.source) {
      for (const specifier of statement.specifiers) {
        if (specifier.exported.start === specifier.local.start)
          exported.set(specifier.local, specifier);
      }
    }
  }
  return { imported, exported };
}

function renameEdits(ast, finalNames, childNodes) {
  const shorthand = shorthandValues(ast, childNodes);
  const { imported, exported } = moduleSpecifiers(ast);
  const edits = [];
  for (const [binding, name] of finalNames) {
    if (name === binding.name) continue;
    for (const node of new Set([...binding.declarations, ...binding.references])) {
      let text = name;
      if (shorthand.has(node)) text = `${node.name}: ${name}`;
      else if (imported.has(node)) text = `${node.name} as ${name}`;
      else if (exported.has(node)) text = `${name} as ${node.name}`;
      edits.push([node.start, node.end, text]);
    }
  }
  return [...edits, ...shorthandEdits(ast, finalNames, childNodes)];
}

// `{ bus: bus }` -> `{ bus }` once the value has the key's name.
function shorthandEdits(ast, finalNames, childNodes) {
  const nameOf = new Map();
  for (const [binding, name] of finalNames) {
    for (const node of [...binding.declarations, ...binding.references]) nameOf.set(node, name);
  }
  const edits = [];
  (function visit(node) {
    const isPlain =
      node.type === 'Property' &&
      node.kind === 'init' &&
      !node.shorthand &&
      !node.computed &&
      !node.method;
    if (isPlain && node.key.type === 'Identifier' && node.value.type === 'Identifier') {
      if ((nameOf.get(node.value) ?? node.value.name) === node.key.name)
        edits.push([node.start, node.end, node.key.name]);
    }
    for (const child of childNodes(node)) visit(child);
  })(ast);
  return edits;
}

function applyEdits(source, edits) {
  const sorted = [...edits].sort((left, right) => left[0] - right[0] || right[1] - left[1]);
  let output = '';
  let position = 0;
  for (const [start, end, text] of sorted) {
    if (start < position) continue;
    output += source.slice(position, start) + text;
    position = end;
  }
  return output + source.slice(position);
}

module.exports = { assignNames, renameEdits, applyEdits, isValidName };
