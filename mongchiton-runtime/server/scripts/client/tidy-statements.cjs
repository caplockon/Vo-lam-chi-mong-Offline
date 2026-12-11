// Undoes the minifier's habit of packing statements into expressions:
//
//   (a = 1), (b = 2);          ->  a = 1; b = 2;
//   ready && start();          ->  if (ready) { start(); }
//   on ? show() : hide();      ->  if (on) { show(); } else { hide(); }
//   return (save(), value);    ->  save(); return value;
//   !0, !1, void 0             ->  true, false, undefined
//   ["show"](file) {}          ->  show(file) {}
//
// Each rewrite evaluates the same expressions in the same order.
'use strict';

const { childNodes } = require('./scope-analysis.cjs');

const IDENTIFIER = /^[A-Za-z_$][\w$]*$/;
// A computed key is not the same as a plain one for these names.
const SPECIAL_KEYS = new Set(['constructor', 'prototype', '__proto__']);

const literalOf = (node) => {
  if (node.type !== 'UnaryExpression' || node.argument.type !== 'Literal') return null;
  if (node.operator === '!' && node.argument.value === 0) return 'true';
  if (node.operator === '!' && node.argument.value === 1) return 'false';
  return node.operator === 'void' && node.argument.value === 0 ? 'undefined' : null;
};

function tidyStatements(source, ast) {
  // The node's own text, with everything inside it rewritten.
  function render(node) {
    const literal = literalOf(node);
    // Spaced: the minified source may have none around it (`return!1`).
    if (literal) return ` ${literal} `;
    if (node.type === 'Program' || node.type === 'BlockStatement') {
      const body = node.body.flatMap(statements).join('\n');
      return node.type === 'Program' ? body : `{${body}}`;
    }
    if (node.type === 'SwitchCase') {
      const label = node.test ? `case ${render(node.test)}:` : 'default:';
      return `${label}\n${node.consequent.flatMap(statements).join('\n')}`;
    }
    if (node.type === 'ArrowFunctionExpression' && node.body.type === 'SequenceExpression') {
      return rewrite(
        node,
        new Map([[node.body, `{${returning('return', node.body)}}`]]),
        node.body,
      );
    }
    const replaced = new Map();
    for (const branch of ['body', 'consequent', 'alternate']) {
      const isLoopBody =
        branch === 'body' && /^(For|ForIn|ForOf|While|DoWhile)Statement$/.test(node.type);
      if ((isLoopBody || (node.type === 'IfStatement' && branch !== 'body')) && node[branch]) {
        replaced.set(node[branch], block(node[branch], branch === 'alternate'));
      }
    }
    const key = plainKey(node);
    if (key)
      return (
        source.slice(node.start, key.from) + ' ' + key.name + renderFrom(node, key.to, node.key)
      );
    return rewrite(node, replaced);
  }

  // `["show"]` as the key of a method or a property: where it is written, and the plain name.
  function plainKey(node) {
    const isKeyed = node.type === 'MethodDefinition' || node.type === 'Property';
    if (
      !isKeyed ||
      !node.computed ||
      node.key.type !== 'Literal' ||
      typeof node.key.value !== 'string'
    )
      return null;
    const name = node.key.value;
    if (!IDENTIFIER.test(name) || SPECIAL_KEYS.has(name)) return null;
    const from = source.lastIndexOf('[', node.key.start);
    const to = source.indexOf(']', node.key.end) + 1;
    if (
      from < node.start ||
      /[^\s(]/.test(source.slice(from + 1, node.key.start)) ||
      /[^\s)]/.test(source.slice(node.key.end, to - 1))
    )
      return null;
    return { from, to, name };
  }

  // In source order. `{ a }` and `export { a }` have two nodes for one name: only one is kept.
  const ownChildren = (node) =>
    childNodes(node)
      .sort((left, right) => left.start - right.start || right.end - left.end)
      .filter((child, index, sorted) => index === 0 || child.start >= sorted[index - 1].end);

  // `bare`: a child whose surrounding parentheses go with it.
  function rewrite(node, replaced, bare = null) {
    let output = '';
    let position = node.start;
    for (const child of ownChildren(node)) {
      let [from, to] = [child.start, child.end];
      if (child === bare) {
        from = source.lastIndexOf('=>', child.start) + 2;
        to = node.end;
      }
      output += source.slice(position, from) + (replaced.get(child) ?? render(child));
      position = to;
    }
    return output + source.slice(position, node.end);
  }

  function renderFrom(node, start, skipped) {
    let output = '';
    let position = start;
    for (const child of ownChildren(node)) {
      if (child === skipped) continue;
      output += source.slice(position, child.start) + render(child);
      position = child.end;
    }
    return output + source.slice(position, node.end);
  }

  function block(statement, isElse) {
    if (statement.type === 'BlockStatement') return ' ' + render(statement);
    const list = statements(statement);
    if (isElse && list.length === 1 && statement.type === 'IfStatement') return ' ' + list[0];
    return ` {${list.join('\n')}}`;
  }

  // One expression used as a statement, as the statements it stands for.
  function expressionStatements(node) {
    if (node.type === 'SequenceExpression') return node.expressions.flatMap(expressionStatements);
    if (node.type === 'LogicalExpression' && node.operator !== '??') {
      const test = node.operator === '&&' ? render(node.left) : `!(${render(node.left)})`;
      return [`if (${test}) {${expressionStatements(node.right).join('\n')}}`];
    }
    if (node.type === 'ConditionalExpression') {
      const [yes, no] = [node.consequent, node.alternate].map((branch) =>
        expressionStatements(branch).join('\n'),
      );
      return [`if (${render(node.test)}) {${yes}} else {${no}}`];
    }
    return [`(${render(node)});`];
  }

  function returning(keyword, argument) {
    if (argument.type !== 'SequenceExpression') return `${keyword} (${render(argument)});`;
    const last = argument.expressions.at(-1);
    return [
      ...argument.expressions.slice(0, -1).flatMap(expressionStatements),
      returning(keyword, last),
    ].join('\n');
  }

  function statements(node) {
    if (node.type === 'ExpressionStatement' && !node.directive)
      return expressionStatements(node.expression);
    if (
      (node.type === 'ReturnStatement' || node.type === 'ThrowStatement') &&
      node.argument?.type === 'SequenceExpression'
    ) {
      return [returning(node.type === 'ReturnStatement' ? 'return' : 'throw', node.argument)];
    }
    if (node.type === 'IfStatement' && node.test.type === 'SequenceExpression') {
      const before = node.test.expressions.slice(0, -1).flatMap(expressionStatements);
      const otherwise = node.alternate ? ` else${block(node.alternate, true)}` : '';
      return [
        ...before,
        `if (${render(node.test.expressions.at(-1))})${block(node.consequent, false)}${otherwise}`,
      ];
    }
    return [render(node)];
  }

  return render(ast);
}

module.exports = { tidyStatements };
