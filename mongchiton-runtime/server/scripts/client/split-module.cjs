// Cuts one large module into parts that run exactly as the whole did.
//
// The parts hold the module's top-level statements in their original order. Each part first imports the
// one before it, and the module itself (now only a list of re-exports) imports the last, so the parts
// are evaluated first to last, after everything the module imported. Names used across parts are
// ordinary exports and imports: function declarations are ready before any part runs, and the other
// bindings are read live, as within one module. An imported binding cannot be assigned to, so a cut is
// never made between a variable's declaration and a later assignment to it.
'use strict';

const { parse } = require('./inline-strings.cjs');
const { analyze, childNodes, patternIdentifiers } = require('./scope-analysis.cjs');
const { applyEdits } = require('./rename-bindings.cjs');
const { relocationEdits, specifier } = require('./relocate.cjs');

// About 350 lines once formatted.
const PART_SIZE = 12000;
const LARGEST_WHOLE_MODULE = PART_SIZE * 1.4;
const MODULE_STATEMENT = /^(Import|Export)/;

// `var a = 1, b = 2;` at top level becomes two statements, so that a cut can fall between them.
function separateDeclarators(source) {
  const edits = [];
  for (const statement of parse(source).body) {
    if (statement.type !== 'VariableDeclaration' || statement.declarations.length < 2) continue;
    const text = statement.declarations.map(
      (declarator) => `${statement.kind} ${source.slice(declarator.start, declarator.end)};`,
    );
    edits.push([statement.start, statement.end, text.join('\n')]);
  }
  return applyEdits(source, edits);
}

const declaredIn = (statement) => {
  if (statement.type === 'VariableDeclaration') {
    return statement.declarations
      .flatMap((declarator) => patternIdentifiers(declarator.id))
      .map((node) => node.name);
  }
  return statement.id ? [statement.id.name] : [];
};

function assignedIdentifiers(ast) {
  const assigned = new Set();
  const mark = (node) => {
    if (node.type === 'Identifier') assigned.add(node);
    else if (node.type !== 'MemberExpression') childNodes(node).forEach(mark);
  };
  (function visit(node) {
    if (node.type === 'AssignmentExpression') mark(node.left);
    if (node.type === 'UpdateExpression') mark(node.argument);
    if (/^For(In|Of)Statement$/.test(node.type) && node.left.type !== 'VariableDeclaration')
      mark(node.left);
    childNodes(node).forEach(visit);
  })(ast);
  return assigned;
}

// Index of the first statement of each part.
function chooseCuts(statements, ast, analysis) {
  const positionOf = (node) =>
    statements.findIndex((statement) => node.start >= statement.start && node.end <= statement.end);
  const assigned = assignedIdentifiers(ast);
  const uncuttable = new Set();
  for (const binding of analysis.root.bindings.values()) {
    if (!binding.reassigned) continue;
    const places = [
      ...binding.declarations,
      ...binding.references.filter((node) => assigned.has(node)),
    ].map(positionOf);
    for (let index = Math.min(...places) + 1; index <= Math.max(...places); index++)
      uncuttable.add(index);
  }
  const cuts = [0];
  statements.forEach((statement, index) => {
    const size = statements[index - 1]?.end - statements[cuts.at(-1)].start;
    const tooBig = size + (statement.end - statement.start) > PART_SIZE * 1.5;
    if (
      index > 0 &&
      !uncuttable.has(index) &&
      (size >= PART_SIZE || (tooBig && size > PART_SIZE / 5))
    )
      cuts.push(index);
  });
  return cuts;
}

// Names that say what kind of thing it is, but not which.
const GENERIC =
  /^(labels|numbers|value|text|list|view|record|element|read-record|write-record|flag|integers|floats|bytes|map|set|item|packet)$/;
const kebab = (name) =>
  name
    .replace(/[-_\d]+$/, '')
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/[^A-Za-z0-9]+/g, '-')
    .toLowerCase();

// A part is labelled with its largest declaration that has a real name.
function labelOf(statements, isNamed) {
  const sized = statements
    .flatMap((statement) =>
      declaredIn(statement).map((name) => [name, statement.end - statement.start]),
    )
    .filter(([name]) => isNamed(name) && !GENERIC.test(kebab(name)))
    .sort((left, right) => right[1] - left[1]);
  return sized.length ? kebab(sized[0][0]) : 'part';
}

// Returns [{ path, text }], the module itself last; or null when it is small enough to stay whole.
// `path` and `originalPath` are where the module is now and was; `isNamed(name)` is false for a name
// that is still minified.
function splitModule(input, { path, originalPath, locate, isNamed }) {
  if (input.length <= LARGEST_WHOLE_MODULE) return null;
  const source = separateDeclarators(input);
  const ast = parse(source);
  const analysis = analyze(ast);
  const statements = ast.body.filter((statement) => !MODULE_STATEMENT.test(statement.type));
  const cuts = chooseCuts(statements, ast, analysis);
  if (cuts.length < 2) return null;

  const digits = String(cuts.length).length;
  const directory = path.replace(/\.js$/, '/');
  const parts = cuts.map((start, index) => {
    const own = statements.slice(start, cuts[index + 1]);
    const number = String(index + 1).padStart(digits, '0');
    return { path: `${directory}${number}-${labelOf(own, isNamed)}.js`, statements: own };
  });

  // name -> the part that declares it, or the import it comes from
  const partOf = new Map(
    parts.flatMap((part) => part.statements.flatMap(declaredIn).map((name) => [name, part])),
  );
  const imports = ast.body.filter((statement) => statement.type === 'ImportDeclaration');
  const importOf = new Map();
  for (const statement of imports) {
    for (const item of statement.specifiers) {
      if (item.type !== 'ImportSpecifier') throw Error(`${originalPath}: unexpected ${item.type}`);
      importOf.set(item.local.name, {
        source: statement.source.value,
        text: source.slice(item.start, item.end),
      });
    }
  }
  const exportItems = ast.body
    .filter((statement) => statement.type === 'ExportNamedDeclaration')
    .flatMap((statement) => {
      if (statement.source || statement.declaration)
        throw Error(`${originalPath}: unexpected export form`);
      return statement.specifiers;
    });
  if (ast.body.some((statement) => /^Export(Default|All)/.test(statement.type)))
    throw Error(`${originalPath}: unexpected export form`);

  const neededOutside = new Set(exportItems.map((item) => item.local.name));
  for (const part of parts) part.uses = new Set();
  for (const binding of analysis.root.bindings.values()) {
    for (const node of binding.references) {
      const user = parts.find(
        (part) => node.start >= part.statements[0].start && node.end <= part.statements.at(-1).end,
      );
      if (!user) continue; // the export list
      user.uses.add(binding.name);
      const owner = partOf.get(binding.name);
      if (owner && owner !== user) neededOutside.add(binding.name);
    }
  }

  const address = (from, original) => {
    const directoryOf = originalPath.includes('/') ? originalPath.replace(/[^/]+$/, '') : '';
    return JSON.stringify(
      specifier(from, locate(require('node:path').posix.join(directoryOf, original))),
    );
  };

  function importLines(part, index) {
    const lines = index
      ? [`import ${JSON.stringify(specifier(part.path, parts[index - 1].path))};`]
      : [];
    const external = new Map(index ? [] : imports.map((statement) => [statement.source.value, []]));
    const internal = new Map();
    for (const name of part.uses) {
      const imported = importOf.get(name);
      const owner = partOf.get(name);
      if (imported)
        external.set(imported.source, [...(external.get(imported.source) ?? []), imported.text]);
      else if (owner !== part) internal.set(owner, [...(internal.get(owner) ?? []), name]);
    }
    for (const [from, names] of external) {
      lines.push(
        names.length
          ? `import { ${names.sort().join(', ')} } from ${address(part.path, from)};`
          : `import ${address(part.path, from)};`,
      );
    }
    for (const owner of parts) {
      const names = internal.get(owner);
      if (names)
        lines.push(
          `import { ${names.sort().join(', ')} } from ${JSON.stringify(specifier(part.path, owner.path))};`,
        );
    }
    return lines;
  }

  const files = parts.map((part, index) => {
    const body = part.statements.map((statement) => {
      const edits = relocationEdits(statement, { originalPath, newPath: part.path, locate });
      return applyEdits(
        source.slice(statement.start, statement.end),
        edits.map(([start, end, text]) => [start - statement.start, end - statement.start, text]),
      );
    });
    const exported = part.statements.flatMap(declaredIn).filter((name) => neededOutside.has(name));
    const exportLine = exported.length
      ? [`export { ${[...new Set(exported)].sort().join(', ')} };`]
      : [];
    return {
      path: part.path,
      text: [...importLines(part, index), ...body, ...exportLine].join('\n'),
    };
  });

  const reexports = exportItems.map((item) => {
    const owner = partOf.get(item.local.name);
    const imported = importOf.get(item.local.name);
    if (imported) throw Error(`${originalPath}: re-exports an import`);
    return `export { ${source.slice(item.start, item.end)} } from ${JSON.stringify(specifier(path, owner.path))};`;
  });
  files.push({
    path,
    text: [`import ${JSON.stringify(specifier(path, parts.at(-1).path))};`, ...reexports].join(
      '\n',
    ),
  });
  return files;
}

module.exports = { splitModule, separateDeclarators };
