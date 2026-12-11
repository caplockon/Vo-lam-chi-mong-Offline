// Second-choice names, used only where infer-names.cjs finds nothing: they say what kind of thing a
// binding is (an element by its CSS class, a function by the packet it sends, a constant by its value)
// rather than its role. Like the first-choice rules they read only what is in the code.
'use strict';

const { childNodes } = require('./scope-analysis.cjs');
const { usable, upperFirst } = require('./infer-names.cjs');

const CSS_CLASS = /^[a-z][a-z0-9]{0,7}(-[a-z0-9]+)+-?( |$)/;
const ITEM_CALLBACKS = new Set([
  'map',
  'filter',
  'find',
  'findIndex',
  'findLast',
  'some',
  'every',
  'forEach',
  'flatMap',
]);
const ROUNDING = new Set(['floor', 'ceil', 'round', 'trunc', 'max', 'min', 'abs']);
const ORDINALS = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'];
const MAX_WORDS = 3;

const isFunction = (node) => /Function/.test(node?.type ?? '');
const camel = (words) => words.map((word, index) => (index ? upperFirst(word) : word)).join('');
const isText = (node) => node?.type === 'Literal' && typeof node.value === 'string';

// 'mbk-hoi-chu is-on' -> ['hoi', 'chu']: the prefix only says which stylesheet it is.
function classWords(text) {
  if (!CSS_CLASS.test(text)) return null;
  const words = text
    .split(' ')[0]
    .split('-')
    .slice(1)
    .filter((word) => /^[a-z][a-z0-9]*$/.test(word));
  return words.length ? words.slice(-MAX_WORDS) : null;
}

function firstMatch(node, test) {
  const found = test(node);
  if (found) return found;
  for (const child of childNodes(node)) {
    const inner = firstMatch(child, test);
    if (inner) return inner;
  }
  return null;
}

// The CSS class given to the call that makes an element, also inside a wrapper: place(make('div', 'x-y')).
function elementWords(call) {
  if (call?.type !== 'CallExpression') return null;
  for (const argument of call.arguments) {
    const words = isText(argument) ? classWords(argument.value) : null;
    if (words) return words;
  }
  return elementWords(call.arguments[0]);
}

// (id) => 'res/data/mc/anqi/' + id + '.swf'  ->  anqiPath
function resourcePath(fn) {
  const last = fn.body.type === 'BlockStatement' ? fn.body.body.at(-1) : null;
  const value =
    last?.type === 'ReturnStatement' && fn.body.body.length === 1 ? last.argument : fn.body;
  const text = firstMatch(value, (node) =>
    isText(node) && /^\/?\w+(\/\w+)+\/\w*$/.test(node.value) ? node.value : null,
  );
  const folder = text?.split('/').filter(Boolean).pop().replace(/_$/, '');
  return folder &&
    /^[a-z]\w+$/i.test(folder) &&
    !/^(FunctionExpression|BlockStatement)$/.test(value.type)
    ? folder + 'Path'
    : null;
}

function createDescriptions({ path, parents, nameFromValue, valueName }) {
  const fileWords = path.replace(/\.js$/, '').split('/').pop().split('-');

  function functionName(node) {
    const sent = firstMatch(node.body, (inner) => {
      const isSend =
        inner.type === 'CallExpression' &&
        inner.callee.type === 'MemberExpression' &&
        inner.callee.property.name === 'send';
      const packet = isSend ? inner.arguments[0] : null;
      return packet?.type === 'MemberExpression' && !packet.computed ? packet.property.name : null;
    });
    if (sent) return 'send' + upperFirst(sent);
    const words = firstMatch(node.body, (inner) =>
      isText(inner) ? classWords(inner.value) : null,
    );
    if (words) return 'build' + upperFirst(camel(words));
    const event = firstMatch(node.body, (inner) => {
      const isEmit =
        inner.type === 'CallExpression' &&
        inner.callee.type === 'MemberExpression' &&
        inner.callee.property.name === 'emit';
      return isEmit && isText(inner.arguments[0]) ? inner.arguments[0].value : null;
    });
    if (event)
      return (
        'emit' +
        event
          .split(/[^A-Za-z0-9]+/)
          .filter(Boolean)
          .map(upperFirst)
          .join('')
      );
    const address = resourcePath(node);
    if (address) return address;
    const reader = node.params[0] && valueName(node.params[0].left ?? node.params[0]);
    if (reader === 'reader') return 'readRecord';
    if (reader === 'writer') return 'writeRecord';
    return null;
  }

  function className(node) {
    const words = firstMatch(node.body, (inner) =>
      isText(inner) ? classWords(inner.value) : null,
    );
    if (words) return camel(words.map(upperFirst)) + 'View';
    return fileWords.length > 1 ? fileWords.map(upperFirst).join('') : null;
  }

  // Values that are the same kind throughout: LABELS for texts, NUMBERS for numbers.
  function tableName(node) {
    const values =
      node.type === 'ArrayExpression'
        ? node.elements
        : node.properties.map((property) => property.value);
    if (values.length < 2) return null;
    if (values.every(isText)) return 'LABELS';
    if (values.every((value) => value?.type === 'Literal' && typeof value.value === 'number'))
      return 'NUMBERS';
    return null;
  }

  function valueDescription(node, isConstant) {
    if (!node) return null;
    if (isFunction(node)) return functionName(node);
    switch (node.type) {
      case 'ClassExpression':
        return className(node);
      case 'Literal':
        if (typeof node.value === 'number' && isConstant)
          return 'VALUE_' + String(node.value).replace(/[^\w]/g, '_');
        return node.value === '' ? 'text' : null;
      case 'ArrayExpression':
      case 'ObjectExpression':
        if (isConstant) return tableName(node);
        if (node.type === 'ObjectExpression') return 'record';
        return 'list';
      case 'ConditionalExpression':
        return valueName(node.consequent) ?? valueName(node.alternate);
      case 'UnaryExpression':
        return node.operator === '!' ? 'flag' : null;
      case 'CallExpression':
        return callDescription(node, isConstant);
      default:
        return null;
    }
  }

  function callDescription(node, isConstant) {
    const words = elementWords(node);
    if (words) return camel(words) + 'Element';
    if (node.callee.type !== 'MemberExpression') return null;
    const method = node.callee.property.name;
    if (method === 'freeze') return valueDescription(node.arguments[0], isConstant);
    if (node.callee.object.name === 'Math' && ROUNDING.has(method)) {
      for (const argument of node.arguments) {
        const name =
          argument.type === 'Literal' ? null : (valueName(argument) ?? callDescriptionOf(argument));
        if (name) return name;
      }
    }
    const asked = /^([a-z]\w+)Of$/.exec(method);
    return asked ? asked[1] : null;
  }
  const callDescriptionOf = (node) =>
    node.type === 'CallExpression' ? callDescription(node, false) : null;

  // `let x;` or `let x = null;` is named by what is put in it later.
  function laterValue(binding) {
    for (const reference of binding.references) {
      const parent = parents.get(reference);
      if (
        parent?.type === 'AssignmentExpression' &&
        parent.left === reference &&
        parent.operator === '='
      ) {
        const name =
          usable(valueName(parent.right)) ??
          usable(nameFromValue(parent.right)) ??
          usable(valueDescription(parent.right, false));
        if (name) return name;
      }
      const isPush =
        parent?.type === 'MemberExpression' &&
        parent.object === reference &&
        parent.property.name === 'push';
      const pushed = isPush ? parents.get(parent).arguments?.[0] : null;
      const name = pushed ? usable(valueName(pushed)) : null;
      if (name) return name.endsWith('s') ? name : name + 's';
    }
    return null;
  }

  function parameterDescription(identifier, fn) {
    const index = fn.params.findIndex(
      (parameter) => parameter === identifier || parameter.left === identifier,
    );
    const call = parents.get(fn);
    if (call?.type !== 'CallExpression' || call.callee.type !== 'MemberExpression') return null;
    const method = call.callee.property.name;
    if (ITEM_CALLBACKS.has(method)) return index === 0 ? 'item' : index === 1 ? 'index' : null;
    if (method === 'on' && isText(call.arguments[0]) && index === 0) return 'payload';
    return null;
  }

  return function describe(binding, isTop) {
    const identifier = binding.declarations[0];
    const parent = parents.get(identifier);
    const isConstant = isTop && !binding.reassigned;
    let name = null;
    if (parent?.type === 'VariableDeclarator' && parent.id === identifier) {
      name = laterValue(binding) ?? valueDescription(parent.init, isConstant);
    } else if (parent?.type === 'FunctionDeclaration' && parent.id === identifier)
      name = functionName(parent);
    else if (parent?.type === 'ArrayPattern')
      name = ORDINALS[parent.elements.indexOf(identifier)] ?? null;
    else if (isFunction(parent)) name = parameterDescription(identifier, parent);
    if (!name) return null;
    if (/^[A-Z][A-Z0-9_]+$/.test(name)) return name;
    return usable(name, parent.init?.type === 'ClassExpression');
  };
}

module.exports = { createDescriptions };
