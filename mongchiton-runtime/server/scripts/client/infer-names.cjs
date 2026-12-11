// Guesses a meaningful name for a binding from how the code uses it.
//
// Every rule reads evidence that is in the code: the property a value comes from or is stored in, the
// collection a callback walks, the DOM call that made it. A binding without such evidence gets no name
// (null) and keeps the one it has; a wrong name would mislead more than a short one.
'use strict';

const { childNodes } = require('./scope-analysis.cjs');
const { isValidName } = require('./rename-bindings.cjs');

const MINIMUM_LENGTH = 3;
// Short names that say enough on their own.
const CLEAR_SHORT_NAMES = new Set('id x y w h hp mp pp dx dy px py ms ok to url'.split(' '));
const isClear = (name) => name.length >= MINIMUM_LENGTH || CLEAR_SHORT_NAMES.has(name);
const ELEMENT_NAMES = {
  div: 'element',
  span: 'span',
  img: 'image',
  a: 'link',
  p: 'paragraph',
  b: 'boldText',
  i: 'icon',
  ul: 'list',
  li: 'listItem',
  tr: 'tableRow',
  td: 'tableCell',
  table: 'table',
  h1: 'heading',
  h2: 'heading',
  h3: 'heading',
};
const CONSTRUCTED_NAMES = {
  Map: 'map',
  WeakMap: 'map',
  Set: 'set',
  WeakSet: 'set',
  Image: 'image',
  Promise: 'promise',
  Uint8Array: 'bytes',
  Uint8ClampedArray: 'bytes',
  Int32Array: 'integers',
  Uint32Array: 'integers',
  Uint16Array: 'integers',
  Float32Array: 'floats',
  Float64Array: 'floats',
  Array: 'list',
  DataView: 'view',
  ArrayBuffer: 'buffer',
  Date: 'date',
  URL: 'url',
  URLSearchParams: 'searchParams',
  XMLHttpRequest: 'request',
  FormData: 'formData',
  WebSocket: 'socket',
};
const METHOD_RESULT_NAMES = {
  getBoundingClientRect: 'rect',
  getContext: 'context',
  querySelector: 'element',
  closest: 'ancestor',
  getElementById: 'element',
  querySelectorAll: 'elements',
  hypot: 'distance',
  atan2: 'angle',
  cos: 'cosine',
  sin: 'sine',
  now: 'now',
  random: 'roll',
  entries: 'entries',
  keys: 'keys',
  values: 'values',
  parse: 'parsed',
  stringify: 'json',
  split: 'parts',
  join: 'joined',
  indexOf: 'index',
  findIndex: 'index',
  lastIndexOf: 'index',
  charCodeAt: 'charCode',
  toString: 'text',
  trim: 'text',
  toLowerCase: 'lowerCase',
  toUpperCase: 'upperCase',
  fetch: 'response',
  text: 'text',
  json: 'json',
  arrayBuffer: 'buffer',
  exec: 'match',
  match: 'match',
  getAttribute: 'attribute',
  createTexture: 'texture',
  createBuffer: 'buffer',
  createShader: 'shader',
  createProgram: 'program',
  getUniformLocation: 'uniformLocation',
  getImageData: 'imageData',
  measureText: 'metrics',
  cloneNode: 'clone',
  createTextNode: 'textNode',
  createDocumentFragment: 'fragment',
  getComputedStyle: 'computedStyle',
  setTimeout: 'timer',
  setInterval: 'timer',
  requestAnimationFrame: 'frameRequest',
  isArray: null,
  replace: null,
  charAt: 'character',
  concat: 'combined',
  bind: null,
  call: null,
  apply: null,
};
const ELEMENT_OF_METHODS = new Set(['get', 'find', 'at', 'pop', 'shift', 'findLast', 'next']);
const SAME_COLLECTION_METHODS = new Set([
  'filter',
  'slice',
  'sort',
  'reverse',
  'toSorted',
  'concat',
  'flat',
  'values',
]);
const ITEM_CALLBACKS = new Set([
  'map',
  'filter',
  'find',
  'findIndex',
  'findLast',
  'findLastIndex',
  'some',
  'every',
  'forEach',
  'flatMap',
]);
const EVENT_PROPERTIES = new Set([
  'preventDefault',
  'stopPropagation',
  'clientX',
  'clientY',
  'pointerId',
  'currentTarget',
  'stopImmediatePropagation',
  'deltaY',
]);
const WIRE_METHODS = new Set(['u8', 'u16', 'u32', 'i16', 'i32', 'f64', 'i8', 'str']);
const UNHELPFUL = new Set([
  'length',
  'prototype',
  'constructor',
  'default',
  'then',
  'value',
  'current',
  'next',
  'this',
  'self',
  'window',
  'document',
]);

const lowerFirst = (text) => {
  if (!/^[A-Z]/.test(text)) return text;
  if (/^[A-Z0-9_]+$/.test(text))
    return text.toLowerCase().replace(/_(\w)/g, (_, letter) => letter.toUpperCase());
  return text[0].toLowerCase() + text.slice(1);
};
const upperFirst = (text) => text[0].toUpperCase() + text.slice(1);

function singular(name) {
  if (!name) return null;
  const base = name.replace(/(By[A-Z]\w*|Map|List|Set|Cache)$/, '');
  if (!base) return null;
  if (/(ss|us|is)$/.test(base)) return base === name ? null : base;
  if (/[^aeiou]ies$/.test(base)) return base.slice(0, -3) + 'y';
  if (/(sh|ch|x|ss)es$/.test(base)) return base.slice(0, -2);
  if (/s$/.test(base)) return base.slice(0, -1);
  return base === name ? null : base;
}

function createInference({ ast, analysis, isMeaningful, nameOfBinding = () => null }) {
  const parents = new Map();
  (function link(node) {
    for (const child of childNodes(node)) {
      parents.set(child, node);
      link(child);
    }
  })(ast);
  const bindingOf = new Map();
  for (const binding of analysis.bindings) {
    for (const node of [...binding.declarations, ...binding.references])
      bindingOf.set(node, binding);
  }

  const literalKey = (node) =>
    node.type === 'Literal' &&
    typeof node.value === 'string' &&
    /^[A-Za-z_$][\w$]*$/.test(node.value)
      ? node.value
      : null;
  const memberName = (node) =>
    node.computed ? literalKey(node.property) : (node.property.name ?? null);
  const keyName = (property) =>
    property.computed ? null : (property.key.name ?? literalKey(property.key));

  function identifierName(node) {
    const binding = bindingOf.get(node);
    if (!binding) return node.name.length >= MINIMUM_LENGTH ? node.name : null;
    const settled = nameOfBinding(binding);
    if (settled) return settled;
    return isMeaningful(binding.name) ? binding.name : null;
  }

  // The name of a collection, for naming one element of it.
  function collectionName(node) {
    if (!node) return null;
    if (node.type === 'Identifier') return identifierName(node);
    if (node.type === 'MemberExpression') return memberName(node);
    if (node.type === 'ChainExpression') return collectionName(node.expression);
    if (node.type === 'LogicalExpression') return collectionName(node.left);
    if (
      node.type === 'ArrayExpression' &&
      node.elements.length === 1 &&
      node.elements[0]?.type === 'SpreadElement'
    ) {
      return collectionName(node.elements[0].argument);
    }
    if (node.type === 'CallExpression') {
      const { callee } = node;
      if (callee.type === 'Identifier') return identifierName(callee);
      if (callee.type !== 'MemberExpression') return null;
      const method = memberName(callee);
      if (SAME_COLLECTION_METHODS.has(method)) return collectionName(callee.object);
      if (callee.object.type === 'Identifier' && callee.object.name === 'Object') {
        return method === 'values'
          ? collectionName(node.arguments[0])
          : method === 'keys'
            ? 'keys'
            : method === 'entries'
              ? 'entries'
              : null;
      }
      return method;
    }
    return null;
  }
  const elementName = (node) => singular(collectionName(node));

  function nameFromCall(node) {
    const { callee } = node;
    const method =
      callee.type === 'MemberExpression'
        ? memberName(callee)
        : callee.type === 'Identifier'
          ? identifierName(callee)
          : null;
    if (!method) return null;
    if (method === 'createElement' && node.arguments[0]?.type === 'Literal') {
      const tag = String(node.arguments[0].value);
      return ELEMENT_NAMES[tag] ?? tag;
    }
    if (callee.type === 'MemberExpression') {
      if (ELEMENT_OF_METHODS.has(method)) return elementName(callee.object);
      if (SAME_COLLECTION_METHODS.has(method)) return collectionName(callee.object);
      if (method === 'map' || method === 'reduce' || method === 'flatMap') return null;
    }
    if (method in METHOD_RESULT_NAMES) return METHOD_RESULT_NAMES[method];
    if (/^(?:read|get|write)(?:Big)?(?:U?Int|Float|Double)\d*/.test(method)) return null;
    const made =
      /^(?:get|create|make|build|load|read|find|compute|parse|to|new|resolve|pick)([A-Z]\w+)$/.exec(
        method,
      );
    return made ? lowerFirst(made[1]) : null;
  }

  function nameFromValue(node) {
    if (!node) return null;
    switch (node.type) {
      case 'MemberExpression': {
        const name = memberName(node);
        if (name === 'length') {
          const counted = elementName(node.object);
          return counted ? counted + 'Count' : 'count';
        }
        return node.computed && !name ? elementName(node.object) : name;
      }
      case 'ChainExpression':
        return nameFromValue(node.expression);
      case 'AwaitExpression':
        return nameFromValue(node.argument);
      case 'LogicalExpression':
        return node.operator === '&&' ? nameFromValue(node.right) : nameFromValue(node.left);
      case 'ConditionalExpression': {
        const name = nameFromValue(node.consequent);
        return name && name === nameFromValue(node.alternate) ? name : null;
      }
      case 'AssignmentExpression':
        return nameFromValue(node.right);
      case 'CallExpression':
        return nameFromCall(node);
      case 'NewExpression':
        if (node.callee.type !== 'Identifier') return null;
        if (node.callee.name in CONSTRUCTED_NAMES) return CONSTRUCTED_NAMES[node.callee.name];
        return identifierName(node.callee) ? lowerFirst(identifierName(node.callee)) : null;
      case 'ImportExpression':
        return 'module';
      default:
        return null;
    }
  }

  function nameFromCallback(fn, index) {
    const call = parents.get(fn);
    if (
      !call ||
      !(call.type === 'CallExpression' || call.type === 'NewExpression') ||
      !call.arguments.includes(fn)
    )
      return null;
    const { callee } = call;
    if (call.type === 'NewExpression')
      return callee.name === 'Promise' ? ['resolve', 'reject'][index] : null;
    if (callee.type !== 'MemberExpression') return null;
    const method = memberName(callee);
    if (ITEM_CALLBACKS.has(method))
      return index === 0 ? elementName(callee.object) : index === 1 ? 'index' : null;
    if (method === 'sort' || method === 'toSorted') return ['left', 'right'][index];
    if (method === 'reduce')
      return index === 0 ? 'total' : index === 1 ? elementName(callee.object) : null;
    if (method === 'catch' && index === 0) return 'error';
    if (method === 'then')
      return index === 0 && call.arguments[0] === fn
        ? (nameFromCall({
            ...callee.object,
            arguments: callee.object.arguments ?? [],
            callee: callee.object.callee ?? callee.object,
          }) ?? 'result')
        : index === 0
          ? 'error'
          : null;
    if (method === 'addEventListener' && index === 0) return 'event';
    return null;
  }

  function nameFromParameter(identifier, fn) {
    const index = fn.params.findIndex(
      (parameter) =>
        parameter === identifier ||
        parameter.left === identifier ||
        parameter.argument === identifier,
    );
    if (index < 0) return null;
    const fromCallback = nameFromCallback(fn, index);
    if (fromCallback) return fromCallback;
    const owner = parents.get(fn);
    const method =
      owner && (owner.type === 'MethodDefinition' || owner.type === 'Property')
        ? keyName(owner)
        : null;
    if (method && fn.params.length === 1) {
      const setter = /^set([A-Z]\w+)$/.exec(method);
      if (setter) return lowerFirst(setter[1]);
      if (owner.kind === 'set') return method;
    }
    return null;
  }

  // What the code does with the value: the property it is stored in, or the API it offers.
  function nameFromUse(binding) {
    const stored = new Map();
    const used = new Set();
    let wireWrites = 0;
    let wireReads = 0;
    for (const reference of binding.references) {
      const parent = parents.get(reference);
      if (!parent) continue;
      if (parent.type === 'MemberExpression' && parent.object === reference) {
        const property = memberName(parent);
        if (property) used.add(property);
        const call = parents.get(parent);
        if (WIRE_METHODS.has(property) && call?.type === 'CallExpression' && call.callee === parent)
          call.arguments.length ? wireWrites++ : wireReads++;
      }
      let target = null;
      if (
        parent.type === 'AssignmentExpression' &&
        parent.right === reference &&
        parent.operator === '=' &&
        parent.left.type === 'MemberExpression'
      )
        target = memberName(parent.left);
      if (
        parent.type === 'Property' &&
        parent.value === reference &&
        parents.get(parent)?.type === 'ObjectExpression'
      )
        target = keyName(parent);
      if (target) stored.set(target, (stored.get(target) ?? 0) + 1);
    }
    if (wireWrites) return 'writer';
    if (wireReads) return 'reader';
    for (const property of EVENT_PROPERTIES) if (used.has(property)) return 'event';
    if (stored.size === 1) return [...stored.keys()][0];
    return null;
  }

  function nameFromDeclaration(binding) {
    const identifier = binding.declarations[0];
    let parent = parents.get(identifier);
    let node = identifier;
    if (parent?.type === 'AssignmentPattern' && parent.left === identifier) {
      node = parent;
      parent = parents.get(parent);
    }
    if (parent?.type === 'Property' && parents.get(parent)?.type === 'ObjectPattern')
      return keyName(parent);
    if (binding.kind === 'catch') return 'error';
    if (parent?.type === 'VariableDeclarator' && parent.id === identifier) {
      const loop = parents.get(parents.get(parent));
      if (loop?.type === 'ForOfStatement') return elementName(loop.right);
      if (loop?.type === 'ForInStatement') return 'key';
      if (
        loop?.type === 'ForStatement' &&
        parent.init?.type === 'Literal' &&
        loop.update?.type === 'UpdateExpression' &&
        loop.update.argument.name === identifier.name
      )
        return 'index';
      return nameFromValue(parent.init);
    }
    if (parent?.type === 'ArrayPattern') return nameFromPair(node, parent);
    if (binding.kind === 'param' && parent?.params) return nameFromParameter(node, parent);
    return null;
  }

  // `[key, value]` taken from the entries of an object or a map.
  function nameFromPair(node, pattern) {
    const index = pattern.elements.indexOf(node);
    const owner = parents.get(pattern);
    let source = null;
    if (owner?.type === 'VariableDeclarator') {
      const loop = parents.get(parents.get(owner));
      source = loop?.type === 'ForOfStatement' ? loop.right : null;
    } else if (owner?.params) {
      const call = parents.get(owner);
      if (
        call?.type === 'CallExpression' &&
        call.callee.type === 'MemberExpression' &&
        ITEM_CALLBACKS.has(memberName(call.callee))
      ) {
        source = call.callee.object;
      }
    }
    const isEntries =
      source?.type === 'CallExpression' &&
      source.callee.type === 'MemberExpression' &&
      memberName(source.callee) === 'entries';
    if (!isEntries || index > 1) return null;
    if (index === 0) return 'key';
    const isObject =
      source.callee.object.type === 'Identifier' && source.callee.object.name === 'Object';
    return elementName(isObject ? source.arguments[0] : source.callee.object) ?? 'entry';
  }

  // The inferred name, or null when the code gives no evidence for one.
  function infer(binding) {
    for (const candidate of [nameFromDeclaration(binding), nameFromUse(binding)]) {
      const name = usable(candidate, binding.kind === 'class');
      if (name) return name;
    }
    return null;
  }

  return { infer, nameFromValue, parents, bindingOf };
}

// The candidate in the spelling its kind uses, or null when it says nothing.
function usable(candidate, isClass = false) {
  if (!candidate || UNHELPFUL.has(candidate)) return null;
  const name = isClass ? upperFirst(candidate) : lowerFirst(candidate);
  return isClear(name) && isValidName(name) ? name : null;
}

module.exports = { createInference, usable, singular, lowerFirst, upperFirst };
