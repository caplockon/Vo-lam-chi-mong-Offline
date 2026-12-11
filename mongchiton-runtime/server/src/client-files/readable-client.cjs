// The readable client's files (client-readable/, docs/CLIENT-CHUNKS.md): where each file of the mirror
// went, and how to answer the addresses the page asks for.
//
// The generator groups the files in folders and cuts large ones into parts, as written in
// client-readable/manifest.json. The page still names the original files, so its preload list is
// rewritten to the new ones, and an original address that moved is answered with a one-line module
// that re-exports the new file (so the browser never runs the same code twice).
const fs = require('node:fs');
const path = require('node:path');
const { READABLE_CLIENT } = require('../paths.cjs');

const SOURCE_DIRECTORY = 'v/7c1bebf98598/src/';

function createReadableClient({ root = READABLE_CLIENT } = {}) {
  const manifestFile = path.join(root, 'manifest.json');
  let loaded = { stamp: null, moved: new Map(), outputs: new Set(), preloads: new Map() };

  // Re-read when the manifest changes, so a regenerated tree needs no restart.
  function current() {
    const stamp = fs.existsSync(manifestFile) ? fs.statSync(manifestFile).mtimeMs : 0;
    if (stamp === loaded.stamp) return loaded;
    const files = stamp ? JSON.parse(fs.readFileSync(manifestFile, 'utf8')).files : {};
    loaded = { stamp, moved: new Map(), outputs: new Set(), preloads: new Map() };
    for (const [original, entry] of Object.entries(files)) {
      const outputs = Object.keys(entry.out);
      outputs.forEach((file) => loaded.outputs.add(file));
      if (entry.path !== original) loaded.moved.set(original, entry.path);
      // The module and every part of it, the module first.
      loaded.preloads.set(original, [entry.path, ...outputs.filter((file) => file !== entry.path)]);
    }
    return loaded;
  }

  // What to serve for a client script address (the path under the CDN root): { file } to read,
  // { text } to send, or null when the readable client has nothing for it.
  function script(cdnKey) {
    if (!cdnKey.startsWith(SOURCE_DIRECTORY)) return null;
    const relative = cdnKey.slice(SOURCE_DIRECTORY.length);
    const { moved, outputs } = current();
    if (outputs.has(relative)) return { file: path.join(root, cdnKey) };
    const target = moved.get(relative);
    if (!target) return null;
    let address = path.posix.relative(path.posix.dirname(relative), target);
    if (!address.startsWith('.')) address = './' + address;
    return { text: `export * from ${JSON.stringify(address)};\n` };
  }

  // The page's preload list names "src/<original>.js": each becomes the files it went to.
  function rewritePage(html) {
    const { preloads } = current();
    return html.replace(/"src\/([\w./-]+\.js)"/g, (whole, original) => {
      const files = preloads.get(original);
      return files ? files.map((file) => JSON.stringify('src/' + file)).join(',') : whole;
    });
  }

  // Changes whenever the manifest does, so pages rewritten from an older one are not reused.
  const version = () => current().stamp;

  return { script, rewritePage, version };
}

module.exports = { createReadableClient };
