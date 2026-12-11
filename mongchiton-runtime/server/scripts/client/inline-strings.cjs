// First step of the readable client: every call `d(0x424)` to a chunk's string-table decoder becomes
// the string it returns, and the decoder and its table are removed. Also writes `obj["name"]` as
// `obj.name` and hex numbers in decimal.
//
// The decoder and its table provider are lifted out and run in node:vm exactly as the client runs them.
// A call is replaced only when the name resolves to the top-level decoder (not a local binding of the
// same name); a decoder used any other way (stored, passed, called with a non-literal) aborts.
'use strict';

const vm = require('node:vm');

const IDENT = /^[A-Za-z_$][\w$]*$/;

const isNode = (value) => value && typeof value === 'object' && typeof value.type === 'string';

function parse(src) {
  return require('acorn').parse(src, { ecmaVersion: 'latest', sourceType: 'module' });
}

// Depth-first walk; fn(node, parents) with the ancestor chain (outermost first).
function walk(node, callback, parents = []) {
  if (!isNode(node)) return;
  callback(node, parents);
  parents.push(node);
  for (const key of Object.keys(node)) {
    const value = node[key];
    if (Array.isArray(value)) for (const current of value) walk(current, callback, parents);
    else if (isNode(value)) walk(value, callback, parents);
  }
  parents.pop();
}

// --- scope: names a non-Program ancestor binds -------------------------------------------------------
function patternNames(peer, out) {
  if (!peer) return out;
  if (peer.type === 'Identifier') out.add(peer.name);
  else if (peer.type === 'ObjectPattern')
    for (const property of peer.properties)
      patternNames(property.type === 'RestElement' ? property.argument : property.value, out);
  else if (peer.type === 'ArrayPattern')
    for (const element of peer.elements) patternNames(element, out);
  else if (peer.type === 'RestElement') patternNames(peer.argument, out);
  else if (peer.type === 'AssignmentPattern') patternNames(peer.left, out);
  return out;
}
// Lexical declarations (let/const/class/function) made directly by a statement list.
function lexicalNames(statements, out) {
  for (const statement of statements) {
    const definition =
      statement &&
      (statement.type === 'ExportNamedDeclaration' ? statement.declaration : statement);
    if (!definition) continue;
    if (definition.type === 'VariableDeclaration' && definition.kind !== 'var')
      for (const declaration of definition.declarations) patternNames(declaration.id, out);
    if (
      (definition.type === 'FunctionDeclaration' || definition.type === 'ClassDeclaration') &&
      definition.id
    )
      out.add(definition.id.name);
  }
  return out;
}
// `var` declarations anywhere in a function body, not crossing nested functions.
function varNames(node, out) {
  if (!isNode(node)) return out;
  if (/Function/.test(node.type)) return out;
  if (node.type === 'VariableDeclaration' && node.kind === 'var')
    for (const declaration of node.declarations) patternNames(declaration.id, out);
  for (const key of Object.keys(node)) {
    const value = node[key];
    if (Array.isArray(value)) for (const current of value) varNames(current, out);
    else if (isNode(value)) varNames(value, out);
  }
  return out;
}
const scopeCache = new WeakMap();
function bindings(count) {
  let scope = scopeCache.get(count);
  if (scope) return scope;
  scope = new Set();
  switch (count.type) {
    case 'FunctionDeclaration':
    case 'FunctionExpression':
    case 'ArrowFunctionExpression':
      for (const param of count.params) patternNames(param, scope);
      if (count.type === 'FunctionExpression' && count.id) scope.add(count.id.name);
      if (count.body.type === 'BlockStatement') {
        varNames(count.body, scope);
        lexicalNames(count.body.body, scope);
      }
      break;
    case 'ClassExpression':
      if (count.id) scope.add(count.id.name);
      break;
    case 'BlockStatement':
    case 'StaticBlock':
      lexicalNames(count.body, scope);
      break;
    case 'SwitchStatement':
      for (const current of count.cases) lexicalNames(current.consequent, scope);
      break;
    case 'ForStatement':
      if (count.init && count.init.type === 'VariableDeclaration' && count.init.kind !== 'var')
        lexicalNames([count.init], scope);
      break;
    case 'ForInStatement':
    case 'ForOfStatement':
      if (count.left.type === 'VariableDeclaration' && count.left.kind !== 'var')
        lexicalNames([count.left], scope);
      break;
    case 'CatchClause':
      patternNames(count.param, scope);
      break;
  }
  scopeCache.set(count, scope);
  return scope;
}
// True when `name` at this position resolves to something other than the module-level binding.
const shadowed = (name, parents) =>
  parents.some((parent) => parent.type !== 'Program' && bindings(parent).has(name));

// An Identifier that is a reference (not a property key, member name, label or import/export alias).
function isReference(count, parent) {
  if (!parent) return true;
  if (parent.type === 'MemberExpression' && parent.property === count && !parent.computed)
    return false;
  // (a shorthand `{ c }` has a separate value node, which is the reference)
  if (
    (parent.type === 'Property' ||
      parent.type === 'MethodDefinition' ||
      parent.type === 'PropertyDefinition') &&
    parent.key === count &&
    !parent.computed
  )
    return false;
  if (
    (parent.type === 'LabeledStatement' ||
      parent.type === 'BreakStatement' ||
      parent.type === 'ContinueStatement') &&
    parent.label === count
  )
    return false;
  if (parent.type === 'ImportSpecifier' && parent.imported === count && parent.local !== count)
    return false;
  if (parent.type === 'ExportSpecifier' && parent.exported === count && parent.local !== count)
    return false;
  return true;
}

// --- decoders ------------------------------------------------------------------------------------
// `function c(a, d) { a = a - 0x16d; const e = b(); ... }` with `function b() { const q = [...]; ... }`.
function findDecoders(ast) {
  const out = [];
  for (const node of ast.body) {
    if (node.type !== 'FunctionDeclaration' || node.params.length !== 2) continue;
    const [s0, s1] = node.body.body;
    if (s0?.type !== 'ExpressionStatement' || s0.expression.type !== 'AssignmentExpression')
      continue;
    const right = s0.expression.right;
    if (!(
      right.type === 'BinaryExpression' &&
      right.operator === '-' &&
      right.right.type === 'Literal' &&
      typeof right.right.value === 'number'
    ))
      continue;
    const init = s1?.type === 'VariableDeclaration' ? s1.declarations[0].init : null;
    if (
      init?.type !== 'CallExpression' ||
      init.callee.type !== 'Identifier' ||
      init.arguments.length
    )
      continue;
    const prov = ast.body.find(
      (x) =>
        x.type === 'FunctionDeclaration' && x.id.name === init.callee.name && x.params.length === 0,
    );
    if (prov) out.push({ name: node.id.name, node: node, provider: prov.id.name, provNode: prov });
  }
  return out;
}

// Rewrites one file's source text (unformatted). Returns { out, stats }.
function transform(src, rel = '<input>') {
  const ast = parse(src);
  const decs = findDecoders(ast);
  const edits = []; // [start, end, text]
  const stats = {
    decoders: decs.length,
    strings: 0,
    removed: 0,
    dotted: 0,
    numbers: 0,
    shadowed: 0,
  };
  const decoded = new Map(); // CallExpression node -> string
  for (const dec of decs) {
    const ctx = vm.createContext({});
    vm.runInContext(
      src.slice(dec.provNode.start, dec.provNode.end) +
        '\n' +
        src.slice(dec.node.start, dec.node.end),
      ctx,
    );
    const inDecoder = (parents) => parents.includes(dec.node) || parents.includes(dec.provNode);
    walk(ast, (count, parents) => {
      if (
        count.type !== 'CallExpression' ||
        count.callee.type !== 'Identifier' ||
        count.callee.name !== dec.name ||
        inDecoder(parents)
      )
        return;
      if (shadowed(dec.name, parents)) {
        stats.shadowed++;
        return;
      }
      const first = count.arguments;
      if (first.length !== 1 || first[0].type !== 'Literal' || typeof first[0].value !== 'number')
        throw Error(`${rel}: decoder ${dec.name} called with a non-literal at ${count.start}`);
      const value = ctx[dec.name](first[0].value);
      if (typeof value !== 'string')
        throw Error(`${rel}: decoder ${dec.name}(${first[0].raw}) returned ${typeof value}`);
      decoded.set(count, value);
      edits.push([count.start, count.end, JSON.stringify(value)]);
      stats.strings++;
    });
    for (const nm of [dec.name, dec.provider]) {
      let refs = 0;
      walk(ast, (count, parents) => {
        if (
          count.type !== 'Identifier' ||
          count.name !== nm ||
          inDecoder(parents) ||
          shadowed(nm, parents)
        )
          return;
        const parent = parents[parents.length - 1];
        if (!isReference(count, parent)) return;
        if (parent.type === 'CallExpression' && parent.callee === count && decoded.has(parent))
          return;
        refs++;
      });
      if (refs)
        throw Error(
          `${rel}: ${nm} (string table of ${dec.name}) is still referenced ${refs} time(s); refusing a partial rewrite`,
        );
      const node = nm === dec.name ? dec.node : dec.provNode;
      edits.push([node.start, node.end, '']);
      stats.removed++;
    }
  }
  walk(ast, (count, parents) => {
    // obj["name"] / obj[c(0x1)] -> obj.name  (identifier-shaped string keys only)
    if (count.type === 'MemberExpression' && count.computed) {
      const property = count.property;
      const value =
        property.type === 'Literal' && typeof property.value === 'string'
          ? property.value
          : decoded.get(property);
      if (typeof value !== 'string' || !IDENT.test(value)) return;
      if (count.object.type === 'Literal' && typeof count.object.value === 'number') return; // `1.x` would not parse
      const open = src.lastIndexOf('[', property.start),
        close = src.indexOf(']', property.end);
      // (the key may be parenthesised: `new Q[(c(0x2e4))]()`)
      if (
        open < count.object.end ||
        !/^[\s(]*$/.test(src.slice(open + 1, property.start)) ||
        !/^[\s)]*$/.test(src.slice(property.end, close))
      )
        throw Error(`${rel}: unexpected member syntax at ${count.start}`);
      const tail = /[\w$]/.test(src[close + 1] || '') ? ' ' : '';
      edits.push([open, close + 1, (count.optional ? '' : '.') + value + tail]);
      stats.dotted++;
      return;
    }
    // 0x16d -> 365, except as the object of `.x` (`0x1.toString` is valid, `1.toString` is not).
    if (count.type === 'Literal' && typeof count.value === 'number' && /^0[xX]/.test(count.raw)) {
      const parent = parents[parents.length - 1];
      if (
        parent &&
        parent.type === 'MemberExpression' &&
        parent.object === count &&
        !parent.computed
      )
        return;
      edits.push([count.start, count.end, String(count.value)]);
      stats.numbers++;
    }
  });
  // Apply edits; an edit nested inside an earlier, wider one (a string inside a dotted member, a
  // number inside a removed decoder) is superseded by it.
  edits.sort((left, right) => left[0] - right[0] || right[1] - left[1]);
  let out = '',
    pos = 0;
  for (const [state, entry, time] of edits) {
    if (state < pos) continue;
    out += src.slice(pos, state) + time;
    pos = entry;
  }
  out += src.slice(pos);
  return { out, stats };
}

module.exports = { parse, transform, findDecoders };
