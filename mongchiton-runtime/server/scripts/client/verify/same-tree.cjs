// Compares two trees up to what the generator may change: spelling, statement forms and the names of
// bindings (checked by scope, not by spelling).
const { frameOf, isRef } = require('./scopes.cjs');

const IDENT = /^[A-Za-z_$][\w$]*$/;

// Only what the generator is allowed to change in writing is normalised away.
const SPELLING = new Set(['start', 'end', 'raw', 'loc', 'range', '_replaced', 'shorthand']);
function norm(n) {
  if (Array.isArray(n)) return n.map(norm);
  if (!n || typeof n !== 'object') return n;
  if (
    n.type === 'MemberExpression' &&
    n.computed &&
    n.property.type === 'Literal' &&
    typeof n.property.value === 'string' &&
    IDENT.test(n.property.value)
  )
    n = { ...n, computed: false, property: { type: 'Identifier', name: n.property.value } };
  if (
    ['Property', 'MethodDefinition', 'PropertyDefinition'].includes(n.type) &&
    !n.computed &&
    (n.key.type === 'Literal' || n.key.type === 'Identifier')
  )
    n = {
      ...n,
      key: { type: 'Key', name: String(n.key.type === 'Identifier' ? n.key.name : n.key.value) },
    };
  const copy = {};
  for (const key of Object.keys(n)) {
    if (SPELLING.has(key)) continue;
    if (key === 'value' && n.type === 'Literal')
      copy.value = n.regex
        ? `re:/${n.regex.pattern}/${n.regex.flags}`
        : typeof n.value === 'bigint'
          ? 'big:' + n.value
          : n.value;
    else copy[key] = norm(n[key]);
  }
  return copy;
}

// Both trees are brought to one way of writing statements: an expression statement made of `,`, `&&`,
// `||` or `?:` is the statements and ifs it stands for, a branch or loop body is a list, an arrow
// function returns explicitly, `!0` is true, and a key in brackets is the key.
const truth = (value) => ({ type: 'Literal', value });
const SPECIAL_KEYS = ['constructor', 'prototype', '__proto__'];
function plain(n) {
  if (Array.isArray(n)) return n.map(plain);
  if (!n || typeof n !== 'object' || n instanceof RegExp) return n;
  if (n.type === 'UnaryExpression' && n.argument.type === 'Literal') {
    if (n.operator === '!' && n.argument.value === 0) return truth(true);
    if (n.operator === '!' && n.argument.value === 1) return truth(false);
    if (n.operator === 'void' && n.argument.value === 0)
      return { type: 'Identifier', name: 'undefined' };
  }
  const copy = {};
  for (const key of Object.keys(n)) copy[key] = plain(n[key]);
  if (
    (n.type === 'MethodDefinition' || n.type === 'Property') &&
    n.computed &&
    n.key.type === 'Literal' &&
    typeof n.key.value === 'string' &&
    !SPECIAL_KEYS.includes(n.key.value)
  )
    copy.computed = false;
  if (n.type === 'Program' || n.type === 'BlockStatement')
    copy.body = copy.body.flatMap(asStatements);
  if (n.type === 'SwitchCase') copy.consequent = copy.consequent.flatMap(asStatements);
  if (n.type === 'ArrowFunctionExpression' && copy.body.type !== 'BlockStatement') {
    copy.body = {
      type: 'BlockStatement',
      body: asStatements({ type: 'ReturnStatement', argument: copy.body }),
    };
    copy.expression = false;
  }
  return copy;
}
const branch = (test, yes, no) => ({ type: 'IfStatement', test, consequent: yes, alternate: no });
const effects = (expression) => asStatements({ type: 'ExpressionStatement', expression });
// (the parts of `s` are already plain)
function asStatements(s) {
  if (s.type === 'EmptyStatement') return [];
  if (s.type === 'ExpressionStatement') {
    const e = s.expression;
    if (e.type === 'SequenceExpression') return e.expressions.flatMap(effects);
    if (e.type === 'LogicalExpression' && e.operator === '&&')
      return [branch(e.left, effects(e.right), null)];
    if (e.type === 'LogicalExpression' && e.operator === '||')
      return [
        branch(
          { type: 'UnaryExpression', operator: '!', prefix: true, argument: e.left },
          effects(e.right),
          null,
        ),
      ];
    if (e.type === 'ConditionalExpression')
      return [branch(e.test, effects(e.consequent), effects(e.alternate))];
    return [s];
  }
  if (
    (s.type === 'ReturnStatement' || s.type === 'ThrowStatement') &&
    s.argument?.type === 'SequenceExpression'
  ) {
    const last = s.argument.expressions.at(-1);
    return [
      ...s.argument.expressions.slice(0, -1).flatMap(effects),
      ...asStatements({ ...s, argument: last }),
    ];
  }
  if (s.type === 'IfStatement' && !Array.isArray(s.consequent)) {
    const isSequence = s.test.type === 'SequenceExpression';
    const test = isSequence ? s.test.expressions.at(-1) : s.test;
    const before = isSequence ? s.test.expressions.slice(0, -1).flatMap(effects) : [];
    return [
      ...before,
      branch(test, asList(s.consequent), s.alternate ? asList(s.alternate) : null),
    ];
  }
  if (/^(For|ForIn|ForOf|While|DoWhile)Statement$/.test(s.type) && !Array.isArray(s.body))
    return [{ ...s, body: asList(s.body) }];
  return [s];
}
// A block that declares names stays a block, since they are its own.
const asList = (s) => (s.type === 'BlockStatement' && !frameOf(s) ? s.body : asStatements(s));

// --- comparing two trees up to the names of bindings --------------------------------------------------
// `names` is the module level: a Map original name -> readable name. Below it, both trees declare their
// names in the same order at the same nodes, so the n-th name of one scope stands for the n-th of the other.
function sameTree(original, readable, names) {
  const back = new Map([...names].map(([from, to]) => [to, from]));
  if (back.size !== names.size) return 'two module-level names became one';
  const scopes = [];
  const resolve = (name, side) => {
    for (let depth = scopes.length - 1; depth >= 0; depth--) {
      const index = scopes[depth][side].indexOf(name);
      if (index >= 0) return `${depth}:${index}`;
    }
    if (side === 0) return names.has(name) ? `module:${names.get(name)}` : `global:${name}`;
    return back.has(name) ? `module:${name}` : `global:${name}`;
  };
  function compare(a, b, parentA, parentB, at) {
    if (a === b || (Number.isNaN(a) && Number.isNaN(b))) return null;
    if (typeof a !== typeof b || !a || !b || typeof a !== 'object')
      return `${at}: ${String(JSON.stringify(a)).slice(0, 100)} != ${String(JSON.stringify(b)).slice(0, 100)}`;
    if (Array.isArray(a) !== Array.isArray(b)) return `${at}: list != node`;
    if (Array.isArray(a)) {
      if (a.length !== b.length) return `${at}: ${a.length} items != ${b.length}`;
      for (let i = 0; i < a.length; i++) {
        const difference = compare(a[i], b[i], parentA, parentB, `${at}[${i}]`);
        if (difference) return difference;
      }
      return null;
    }
    if (
      a.type === 'Identifier' &&
      b.type === 'Identifier' &&
      isRef(a, parentA) &&
      isRef(b, parentB)
    ) {
      const from = resolve(a.name, 0),
        to = resolve(b.name, 1);
      return from === to ? null : `${at}: ${a.name} (${from}) != ${b.name} (${to})`;
    }
    const scopeA = typeof a.type === 'string' ? frameOf(a) : null,
      scopeB = typeof b.type === 'string' ? frameOf(b) : null;
    if ((scopeA?.size ?? 0) !== (scopeB?.size ?? 0))
      return `${at}: the scopes declare different numbers of names`;
    // The name of a declared function belongs to the scope around it, not to its own.
    const declares = a.type === 'FunctionDeclaration' && b.type === 'FunctionDeclaration';
    if (declares) {
      const inName = compare(a.id, b.id, a, b, `${at}.id`);
      if (inName) return inName;
    }
    if (scopeA) scopes.push([[...scopeA], [...scopeB]]);
    let difference = null;
    for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
      if (declares && key === 'id') continue;
      difference = compare(
        a[key],
        b[key],
        a.type ? a : parentA,
        b.type ? b : parentB,
        `${at}.${key}`,
      );
      if (difference) break;
    }
    if (scopeA) scopes.pop();
    return difference;
  }
  return compare(original, readable, null, null, '');
}

module.exports = { norm, plain, asStatements, sameTree };
