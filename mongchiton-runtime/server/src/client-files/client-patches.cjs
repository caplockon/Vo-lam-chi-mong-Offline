// Serve-time patches for the mirrored client. The files under client/ are never edited: the static
// handler in app.cjs passes each text response through apply() after the domain rewrite.
//
// Every patch is an exact-string replacement keyed by the path it is served at under the CDN root, and its
// `find` must occur exactly once in that file. If any patch of a file does not (another client
// build, a re-mirrored chunk), the whole file is served unpatched and a warning is logged once,
// rather than serving a half-patched chunk. CLIENT_PATCHES=0 turns the layer off.
//
// A patch sees the text actually served: by default the readable client (client-readable/, plain
// string literals, prettier-formatted), or the obfuscated mirror with CLIENT_READABLE=0, where strings
// sit in an encoded table and a patch has to replace the decoder call at the use site (`d(0x424)`).
// Give such a patch `variant: 'readable'` or `'original'`; a patch without one applies to both. The
// key is always the mirror path. docs/CLIENT-CHUNKS.md.
//
// Today the list holds one link: the event-bar button "Tiền Trang Chi Mộng" has no panel in this build
// (nothing handles its `hud:button`), so it opens the storage window instead. A LOCAL choice by the
// user, not original behaviour. docs/PROTOCOL-KHO.md.
//
// Earlier, the five patches that rewrote the quest-gate copy (Ám khí, Cung tên, the Ám khí
// inspect text, the Đan điền tab tooltip and its guide step) were removed when those systems went back
// to the original Trưởng Lão quests (508, 509, 510), so the client shows its own text again. See docs/FEATURE-UNLOCKS.md.
const crypto = require('crypto');

const BUILD = 'v/7c1bebf98598/src/';
// Each entry: { id, file: BUILD + '<chunk>.js', find: "<exact text>", replace: "<text>", variant? }.
const PATCHES = Object.freeze([
  // In the readable client the button list sits in one part of main.js, which is the address here.
  {
    id: 'qianzhuang-depot',
    file: BUILD + 'main/082-get-text-content.js',
    variant: 'readable',
    find: 'onClick: () => emitHudButton("qianzhuang"),',
    replace: 'onClick: () => bus.emit("depot:open"),',
  },
  {
    id: 'qianzhuang-depot-original',
    file: BUILD + 'main.js',
    variant: 'original',
    find: "'onClick':()=>ain(b(0x144b))",
    replace: "'onClick':()=>al2['emit']('depot:open')",
  },
]);

function count(text, find) {
  let occurrences = 0;
  for (let i = text.indexOf(find); i >= 0; i = text.indexOf(find, i + find.length)) occurrences++;
  return occurrences;
}

function createPatcher({
  enabled = process.env.CLIENT_PATCHES !== '0',
  patches = PATCHES,
  warn = console.warn,
} = {}) {
  const byFile = new Map();
  for (const patch of patches) {
    if (!patch.find || patch.find === patch.replace)
      throw Error('client patch ' + patch.id + ': empty or no-op');
    if (patch.variant && patch.variant !== 'readable' && patch.variant !== 'original')
      throw Error('client patch ' + patch.id + ': unknown variant ' + patch.variant);
    if (!byFile.has(patch.file)) byFile.set(patch.file, []);
    byFile.get(patch.file).push(patch);
  }
  const warned = new Set();
  // file -> {key, text, etag}: the last result, so a 1.9 MB main.js is patched once per content.
  const cache = new Map();

  // Returns { text, applied: [ids], etag } where etag is set only when the file was patched.
  // `variant` ('readable' | 'original') selects the patches written for that form of the file.
  function apply(file, text, variant) {
    const all = enabled ? byFile.get(file) : undefined;
    const list =
      all && variant ? all.filter((patch) => !patch.variant || patch.variant === variant) : all;
    if (!list || !list.length) return { text, applied: [], etag: null };
    const key = crypto.createHash('sha1').update(text).digest('hex');
    const hit = cache.get(file);
    if (hit && hit.key === key) return hit.result;
    const bad = list.filter((patch) => count(text, patch.find) !== 1);
    let result;
    if (bad.length) {
      if (!warned.has(file + key)) {
        warned.add(file + key);
        warn(
          `[client-patches] ${file}: ${bad.map((patch) => `${patch.id} (khớp ${count(text, patch.find)} lần, cần đúng 1)`).join(', ')}` +
            ' — phục vụ file gốc không vá. Bản client khác build 7c1bebf98598? Cập nhật server/src/client-files/client-patches.cjs.',
        );
      }
      result = { text, applied: [], etag: null };
    } else {
      let out = text;
      for (const patch of list) out = out.replace(patch.find, () => patch.replace);
      const etag =
        '"vlcm-' + crypto.createHash('sha1').update(out).digest('hex').slice(0, 20) + '"';
      result = { text: out, applied: list.map((patch) => patch.id), etag };
    }
    cache.set(file, { key, result });
    return result;
  }
  return { apply, enabled, files: [...byFile.keys()] };
}

module.exports = { createPatcher, PATCHES, count };
