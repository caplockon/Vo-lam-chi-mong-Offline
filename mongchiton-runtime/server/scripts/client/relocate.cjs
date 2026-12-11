// Keeps module addresses right when a file moves: import and export sources, `import("./x.js")` and
// `new URL("./x.js", import.meta.url)`. Paths are relative to the client's src/ directory.
'use strict';

const path = require('node:path').posix;
const { childNodes } = require('./scope-analysis.cjs');

// The path of `target` as a module specifier in the file `from`.
function specifier(from, target) {
  const relative = path.relative(path.dirname(from), target);
  const result = relative.startsWith('.') ? relative : './' + relative;
  return target.endsWith('/') || target === '..' ? result.replace(/\/?$/, '/') : result;
}

const isImportMetaUrl = (node) =>
  node?.type === 'MemberExpression' &&
  node.object.type === 'MetaProperty' &&
  node.property.name === 'url';

// Calls found(literal) for every string in the tree that is an address relative to the module.
function eachAddress(root, found) {
  (function visit(node) {
    if (node.source?.type === 'Literal' && /^(Import|Export)/.test(node.type)) found(node.source);
    if (
      node.type === 'NewExpression' &&
      node.callee.name === 'URL' &&
      isImportMetaUrl(node.arguments[1])
    ) {
      if (node.arguments[0].type !== 'Literal')
        throw Error('a computed address is relative to import.meta.url');
      found(node.arguments[0]);
    }
    for (const child of childNodes(node)) visit(child);
  })(root);
}

// Edits that make the addresses under `root` right in `newPath`. `locate` maps an original path to the
// new one, or returns it unchanged for a file that does not move.
function relocationEdits(root, { originalPath, newPath, locate }) {
  const edits = [];
  eachAddress(root, (literal) => {
    const target = path.join(path.dirname(originalPath), literal.value);
    const text = JSON.stringify(specifier(newPath, locate(target)));
    if (text !== JSON.stringify(literal.value)) edits.push([literal.start, literal.end, text]);
  });
  return edits;
}

module.exports = { relocationEdits, specifier };
