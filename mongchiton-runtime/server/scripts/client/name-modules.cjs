// Names the bindings of all client modules together, so that evidence in one place names the others:
// an import takes the name of what it imports, a parameter the name of what callers pass, a function
// the name of what its result is stored as, a class the name its instances are kept under.
//
// Everything is evidence read from the code (infer-names.cjs); nothing is invented. A binding no rule
// can name keeps its minified name.
'use strict';

const { childNodes } = require('./scope-analysis.cjs');
const { createDescriptions } = require('./describe-names.cjs');
const { createInference, usable, upperFirst } = require('./infer-names.cjs');

const ROUNDS = 5;
const MINIMUM_SHARE = 0.5;
// A method name defined in more places than this says too little about which one is called.
const MAX_METHOD_OWNERS = 3;
const MAX_CONSTANT_LENGTH = 32;
const FIRST_PACKET_ID = 100;

const isFunction = (node) => /Function/.test(node?.type ?? '');

class Votes {
  constructor() {
    this.byTarget = new Map();
  }
  add(target, name) {
    if (!name) return;
    if (!this.byTarget.has(target)) this.byTarget.set(target, new Map());
    const names = this.byTarget.get(target);
    names.set(name, (names.get(name) ?? 0) + 1);
  }
  // The name most of the evidence agrees on.
  winner(target) {
    const names = this.byTarget.get(target);
    if (!names) return null;
    let total = 0;
    let best = null;
    for (const [name, count] of names) {
      total += count;
      if (!best || count > best[1] || (count === best[1] && name < best[0])) best = [name, count];
    }
    return best[1] / total >= MINIMUM_SHARE ? best[0] : null;
  }
}

const withoutAccents = (text) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D');

// What a top-level constant holds: a string spelled as a constant, or a table of packet ids.
function constantName(binding, parents) {
  const declarator = parents.get(binding.declarations[0]);
  if (binding.reassigned || declarator?.type !== 'VariableDeclarator') return null;
  const value = declarator.init;
  // A long run of letters and digits is data, not words.
  if (typeof value?.value === 'string' && /[A-Za-z0-9+/=]{20,}/.test(value.value)) return null;
  if (
    value?.type === 'Literal' &&
    typeof value.value === 'string' &&
    value.value.length <= MAX_CONSTANT_LENGTH
  ) {
    const words = withoutAccents(value.value)
      .replace(/([a-z])([A-Z])/g, '$1_$2')
      .split(/[^A-Za-z0-9]+/)
      .filter(Boolean);
    const name = words.join('_').toUpperCase();
    return /^[A-Z][A-Z0-9_]{2,}$/.test(name) ? name : null;
  }
  const table =
    value?.type === 'CallExpression' &&
    value.callee.type === 'MemberExpression' &&
    value.callee.property.name === 'freeze'
      ? value.arguments[0]
      : null;
  const isPacketTable =
    table?.type === 'ObjectExpression' &&
    table.properties.length > 1 &&
    table.properties.every(
      (property) =>
        typeof property.value?.value === 'number' && property.value.value >= FIRST_PACKET_ID,
    );
  return isPacketTable ? 'PACKET' : null;
}

// Numbers compared with a property: `event.kind === Ab` with `Ab = 5` is KIND_5.
function comparedConstantName(binding, parents) {
  const declarator = parents.get(binding.declarations[0]);
  if (binding.reassigned || declarator?.type !== 'VariableDeclarator') return null;
  const value = declarator.init;
  if (
    value?.type !== 'Literal' ||
    typeof value.value !== 'number' ||
    !Number.isInteger(value.value)
  )
    return null;
  for (const reference of binding.references) {
    const parent = parents.get(reference);
    if (parent?.type !== 'BinaryExpression' || !/^[!=]==?$/.test(parent.operator)) continue;
    const other = parent.left === reference ? parent.right : parent.left;
    if (other.type !== 'MemberExpression' || other.computed) continue;
    const words = other.property.name.replace(/([a-z])([A-Z])/g, '$1_$2').toUpperCase();
    if (words !== 'LENGTH') return `${words}_${value.value}`;
  }
  return null;
}

// modules: [{ path, label, ast, analysis, resolve(specifier) -> path }]; `label` is a readable path. Returns a Map path -> Map(binding -> name).
function nameModules(modules) {
  const byPath = new Map(
    modules.map((module) => [
      module.path,
      { ...module, names: new Map(), imports: new Map(), exports: new Map() },
    ]),
  );
  const all = [...byPath.values()];
  const ownerOf = new Map();
  for (const module of all) {
    for (const binding of module.analysis.bindings) ownerOf.set(binding, module);
    linkSpecifiers(module);
  }

  function linkSpecifiers(module) {
    const top = module.analysis.root.bindings;
    for (const statement of module.ast.body) {
      if (statement.type === 'ImportDeclaration') {
        for (const specifier of statement.specifiers) {
          if (specifier.type === 'ImportSpecifier') {
            module.imports.set(top.get(specifier.local.name), [
              module.resolve(statement.source.value),
              specifier.imported.name,
            ]);
          }
        }
      } else if (statement.type === 'ExportNamedDeclaration') {
        for (const specifier of statement.specifiers)
          module.exports.set(specifier.exported.name, top.get(specifier.local.name));
      }
    }
  }

  // The binding an import stands for, in whichever module declares it.
  function origin(binding) {
    let current = binding;
    for (let hops = 0; hops < 10; hops++) {
      const link = ownerOf.get(current)?.imports.get(current);
      if (!link) return current;
      const target = byPath.get(link[0])?.exports.get(link[1]);
      if (!target) return current;
      current = target;
    }
    return current;
  }
  const nameOf = (binding) => {
    const source = origin(binding);
    return ownerOf.get(source).names.get(source) ?? null;
  };

  for (const module of all) {
    Object.assign(
      module,
      createInference({
        ast: module.ast,
        analysis: module.analysis,
        isMeaningful: () => false,
        nameOfBinding: nameOf,
      }),
    );
  }

  // The function or class a binding holds, when it only ever holds one.
  function callable(binding) {
    const source = origin(binding);
    if (source.reassigned) return null;
    const parent = ownerOf.get(source).parents.get(source.declarations[0]);
    if (parent?.type === 'FunctionDeclaration' && parent.id === source.declarations[0])
      return parent;
    if (
      parent?.type === 'VariableDeclarator' &&
      parent.id === source.declarations[0] &&
      parent.init
    ) {
      if (isFunction(parent.init) || parent.init.type === 'ClassExpression') return parent.init;
    }
    return null;
  }
  const constructorOf = (node) =>
    node.body.body.find(
      (member) => member.type === 'MethodDefinition' && member.kind === 'constructor',
    )?.value ?? null;

  const methodOwners = new Map();
  for (const module of all) {
    visit(module.ast, (node) => {
      const isMethod =
        (node.type === 'MethodDefinition' && node.kind === 'method') ||
        (node.type === 'Property' && isFunction(node.value));
      if (!isMethod || node.computed) return;
      const name = node.key.name ?? node.key.value;
      if (!methodOwners.has(name)) methodOwners.set(name, []);
      methodOwners.get(name).push([module, node.value]);
    });
  }

  // The functions a call may run: [[module, function node]].
  function calledFunctions(module, call) {
    if (call.callee.type === 'Identifier') {
      const binding = module.bindingOf.get(call.callee);
      const target = binding && callable(binding);
      if (!target) return [];
      const owner = ownerOf.get(origin(binding));
      if (target.type !== 'ClassExpression') return [[owner, target]];
      const constructor = constructorOf(target);
      return constructor ? [[owner, constructor]] : [];
    }
    if (call.callee.type !== 'MemberExpression' || call.callee.computed) return [];
    const owners = methodOwners.get(call.callee.property.name) ?? [];
    return owners.length <= MAX_METHOD_OWNERS ? owners : [];
  }

  function valueName(module, node) {
    if (node.type === 'Identifier') {
      const binding = module.bindingOf.get(node);
      return binding ? nameOf(binding) : null;
    }
    return usable(module.nameFromValue(node));
  }

  // What a call's result is kept as: a property or a named variable.
  function keptAs(module, call) {
    const parent = module.parents.get(call);
    if (
      parent?.type === 'AssignmentExpression' &&
      parent.right === call &&
      parent.left.type === 'MemberExpression' &&
      !parent.left.computed
    )
      return parent.left.property.name;
    if (parent?.type === 'Property' && parent.value === call && !parent.computed)
      return parent.key.name ?? null;
    return null;
  }

  function collectVotes() {
    const votes = new Votes();
    const results = new Votes();
    for (const module of all) {
      visit(module.ast, (node) => {
        if (node.type !== 'CallExpression' && node.type !== 'NewExpression') return;
        for (const [owner, target] of calledFunctions(module, node)) {
          node.arguments.forEach((argument, index) => {
            const parameter = target.params[index];
            const identifier = parameter?.type === 'AssignmentPattern' ? parameter.left : parameter;
            if (identifier?.type !== 'Identifier') return;
            const parameterBinding = owner.bindingOf.get(identifier);
            votes.add(parameterBinding, valueName(module, argument));
            if (argument.type === 'Identifier') {
              const argumentBinding = module.bindingOf.get(argument);
              if (argumentBinding) votes.add(origin(argumentBinding), nameOf(parameterBinding));
            }
          });
        }
        if (node.callee.type === 'Identifier') {
          const binding = module.bindingOf.get(node.callee);
          if (binding && callable(binding))
            results.add(origin(binding), usable(keptAs(module, node)));
        }
      });
    }
    return { votes, results };
  }

  function callableName(binding, results) {
    const target = callable(binding);
    const result = target && results.winner(binding);
    if (!result) return null;
    if (target.type === 'ClassExpression') return usable(result, true);
    return /^(is|has|can|should)[A-Z]/.test(result) ? result : 'get' + upperFirst(result);
  }

  // `fallback` adds the second-choice names of describe-names.cjs.
  function nameRound(fallback) {
    const { votes, results } = collectVotes();
    for (const module of all) {
      for (const binding of module.analysis.bindings) {
        if (module.names.has(binding) || module.imports.has(binding)) continue;
        const isTop = binding.scope === module.analysis.root;
        const name =
          (isTop && constantName(binding, module.parents)) ||
          module.infer(binding) ||
          (isTop && comparedConstantName(binding, module.parents)) ||
          callableName(binding, results) ||
          usable(votes.winner(binding)) ||
          (fallback && module.describe(binding, isTop));
        if (name) module.names.set(binding, name);
      }
    }
  }
  for (let round = 0; round < ROUNDS; round++) nameRound(false);
  for (const module of all) {
    module.describe = createDescriptions({
      ...module,
      path: module.label,
      valueName: (node) => valueName(module, node),
    });
  }
  for (let round = 0; round < ROUNDS; round++) nameRound(true);

  // Imports read like what they import.
  const result = new Map();
  for (const module of all) {
    const names = new Map(module.names);
    for (const binding of module.imports.keys()) {
      const name = nameOf(binding);
      if (name) names.set(binding, name);
    }
    result.set(module.path, names);
  }
  return result;
}

function visit(node, callback) {
  callback(node);
  for (const child of childNodes(node)) visit(child, callback);
}

module.exports = { nameModules };
