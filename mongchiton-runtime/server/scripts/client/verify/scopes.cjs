// Scope frames for the verifier: which names each construct declares, and which identifiers are
// references. Written apart from scope-analysis.cjs on purpose, so the two cannot share a mistake.

const children = (count) =>
  Object.keys(count)
    .flatMap((key) => (Array.isArray(count[key]) ? count[key] : [count[key]]))
    .filter((flat) => flat && typeof flat === 'object' && typeof flat.type === 'string');

function contains(node, pred) {
  if (pred(node)) return true;
  return children(node).some((current) => contains(current, pred));
}

// --- scope: a stack of frames, each the set of names a construct declares --------------------------
function namesOfPattern(peer, into) {
  if (!peer) return;
  switch (peer.type) {
    case 'Identifier':
      into.add(peer.name);
      break;
    case 'AssignmentPattern':
      namesOfPattern(peer.left, into);
      break;
    case 'RestElement':
      namesOfPattern(peer.argument, into);
      break;
    case 'ArrayPattern':
      peer.elements.forEach((x) => namesOfPattern(x, into));
      break;
    case 'ObjectPattern':
      peer.properties.forEach((x) =>
        namesOfPattern(x.type === 'Property' ? x.value : x.argument, into),
      );
      break;
  }
}
function lexical(list, into) {
  for (let state of list) {
    if (state?.type === 'ExportNamedDeclaration') state = state.declaration;
    if (!state) continue;
    if (state.type === 'VariableDeclaration' && state.kind !== 'var')
      state.declarations.forEach((declaration) => namesOfPattern(declaration.id, into));
    else if (
      (state.type === 'FunctionDeclaration' || state.type === 'ClassDeclaration') &&
      state.id
    )
      into.add(state.id.name);
  }
}
function hoistedVars(count, into) {
  if (count.type === 'VariableDeclaration' && count.kind === 'var')
    count.declarations.forEach((declaration) => namesOfPattern(declaration.id, into));
  for (const current of children(count))
    if (!/Function/.test(current.type)) hoistedVars(current, into);
}
function frameOf(count) {
  const set = new Set();
  if (
    count.type === 'FunctionDeclaration' ||
    count.type === 'FunctionExpression' ||
    count.type === 'ArrowFunctionExpression'
  ) {
    count.params.forEach((param) => namesOfPattern(param, set));
    if (count.type === 'FunctionExpression' && count.id) set.add(count.id.name);
    if (count.body.type === 'BlockStatement') {
      hoistedVars(count.body, set);
      lexical(count.body.body, set);
    }
  } else if (count.type === 'BlockStatement' || count.type === 'StaticBlock')
    lexical(count.body, set);
  else if (count.type === 'SwitchStatement')
    count.cases.forEach((current) => lexical(current.consequent, set));
  else if (
    count.type === 'ForStatement' &&
    count.init?.type === 'VariableDeclaration' &&
    count.init.kind !== 'var'
  )
    lexical([count.init], set);
  else if (
    (count.type === 'ForInStatement' || count.type === 'ForOfStatement') &&
    count.left.type === 'VariableDeclaration' &&
    count.left.kind !== 'var'
  )
    lexical([count.left], set);
  else if (count.type === 'CatchClause') namesOfPattern(count.param, set);
  else if (count.type === 'ClassExpression' && count.id) set.add(count.id.name);
  return set.size ? set : null;
}
// Visits every node with `bound(name)` telling whether the name is bound below module level there.
function visitScoped(root, callback) {
  const stack = [];
  const bound = (name) => stack.some((file) => file.has(name));
  (function go(count, parent) {
    callback(count, parent, bound);
    const file = count.type === 'Program' ? null : frameOf(count);
    if (file) stack.push(file);
    for (const current of children(count)) go(current, count);
    if (file) stack.pop();
  })(root, null);
}
function isRef(count, parent) {
  if (!parent) return true;
  if (parent.type === 'MemberExpression') return parent.computed || parent.property !== count;
  if (
    parent.type === 'Property' ||
    parent.type === 'MethodDefinition' ||
    parent.type === 'PropertyDefinition'
  )
    return parent.computed || parent.key !== count;
  if (
    parent.type === 'LabeledStatement' ||
    parent.type === 'BreakStatement' ||
    parent.type === 'ContinueStatement'
  )
    return false;
  if (parent.type === 'ImportSpecifier') return parent.local === count;
  if (parent.type === 'ExportSpecifier') return parent.local === count;
  return true;
}

module.exports = { children, contains, lexical, hoistedVars, frameOf, visitScoped, isRef };
