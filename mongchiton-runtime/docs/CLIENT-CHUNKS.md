# Reading the client chunks

The client under `client/cdn-mct.tepaylink.vn/h5/v/<build>/src/` is minified and string-obfuscated.
Packet ids, field names and wire layouts have to be read out of it rather than guessed — the data
fidelity rule in the README applies to the protocol too.

## The readable client (start here)

`client-readable/v/7c1bebf98598/src/` holds a readable copy of all 316 files of the mirror's `src/`.
Read that instead of decoding tables by hand: `grep` finds the original Vietnamese texts and field
names directly.

It is organised for reading:

- **Folders by concept.** `login/`, `hud/`, `character/`, `items/`, `equipment/`, `martial-arts/`,
  `mounts/`, `quests/`, `social/`, `guild/`, `shops/`, `activities/`, `arena/`, `war-mount/`,
  `rewards/`, `settings/`, `chat/`, `world/`, plus `core/`, `rendering/`, `ui-kit/` and `game/` for the
  shared machinery. A mobile panel (`m-<name>-<hash>.js` in the mirror) is `<concept>/<name>-mobile.js`.
  `server/scripts/client/maps/layout.json` lists where every mirror file went, and
  `client-readable/manifest.json` records it with the hashes. The docs still name chunks by their
  mirror file (`chunk-X7RXBXQZ.js`); look the name up there.
- **Large modules in parts.** A module over about 500 lines is a folder of numbered parts
  (`main/001-...js` to `main/119-...js`), each named after its largest declaration; the module itself
  is a list of re-exports at its old place. Entry modules (`main.js`, `auto-main.js`,
  `portal-main.js`), workers (`res/`) and worklets (`features/`) keep their addresses.
- **Plain statements.** `(a = 1), (b = 2);` is two statements, `ok && go();` is an `if`, `!0` is
  `true`, `["show"](x) {}` is `show(x) {}`.
- **Names from evidence.** About 65% of the bindings get a name read from how the code uses them: the
  property a value comes from or is stored in (`this.scene = a` names `a` scene), the collection a
  callback walks (`rows.map((r) => …)` names `r` row), what callers pass, what an import is called
  where it is declared, the CSS class an element is built with, the packet a function sends. A one- to
  three-letter name is one the code gives no evidence for; it is left as minified rather than guessed.

It is generated, never edited by hand:

| Command | What it does |
|---|---|
| `npm run client:readable` | `server/scripts/client/deobfuscate-client.cjs`: regenerates the tree and `client-readable/manifest.json` (about 15 s). |
| `npm run client:readable:check` | Regenerates in memory and fails on any byte that differs from the committed tree. |
| `npm run client:verify` | `server/scripts/client/verify-readable-client.cjs`: proves all 316 files equivalent to the mirror (about 7 s). |

The generator's steps, each in its own file under `server/scripts/client/`:

1. `inline-strings.cjs`: each call to a chunk's string decoder, `d(0x424)`, becomes the string it
   returns. The decoder and its table provider run in `node:vm` exactly as the client runs them. A call
   is replaced only when the name resolves to the module-level decoder, not to a local variable with the
   same name; a decoder that is stored, passed, or called with a non-literal makes the generator stop.
   The decoder and the table are deleted, `obj["name"]` becomes `obj.name`, hex literals become decimal.
2. `tidy-statements.cjs`: statements packed into expressions are written out, as listed above.
3. `name-modules.cjs` (with `infer-names.cjs`, `describe-names.cjs`): names, decided for all modules
   together. `scope-analysis.cjs` resolves every identifier and `rename-bindings.cjs` renames without
   capturing or shadowing anything.
4. `split-module.cjs`: cuts large modules. Each part first imports the part before it, and the first
   part imports everything the module imported, in the same order, so the parts run in the original
   order. A cut never falls between a variable's declaration and an assignment to it in another part
   (imports are read-only).
5. `relocate.cjs`: moves files to their folder and keeps every import, `import("./x")` and
   `new URL("./x", import.meta.url)` pointing at the same file.
6. Prettier 3.10.2 formats the result (`printWidth` 100, LF).

acorn and prettier are pinned exactly in `devDependencies`, so the output is byte-for-byte
reproducible.

The verifier shares no code with the generator. It decodes every table entry with its own reader
(swap the letter case, base64, strict UTF-8; nothing runs in `vm`) after checking that the decoder is
the plain base64 variant. It puts each module back together from its parts and requires:

- the same tree as the decoded original, normalising only the spelling the generator may change
  (`o["x"]`, quoted keys, number and string spelling, the statement forms above);
- the same bindings: both trees are walked together and every identifier must resolve to the same
  declaration on both sides, so a rename that captures or shadows a name fails;
- parts that load in order, import each name from the part that declares it, and never assign to an
  import; the same imports, in the same order, and the same exports;
- every address leading to the same file as before;
- no decoder, table or decoder alphabet left, and `manifest.json` hashes that match both trees. A
  mismatch means the mirror gained or changed a chunk (regenerate) or someone edited the readable tree
  by hand.

`server/tests/client/readable-client.test.cjs` runs all of these checks, plus negative cases (a changed
string, a corrupted table, a kept decoder, swapped parameters, a part loading out of order, a stale tree)
and regenerates the whole tree to compare it byte for byte. The tree was also loaded in a browser:
every module imports and evaluates, and the game runs from login to walking in the world.

### Serving

`server/src/http/static-files.cjs` serves the readable files for `/cdn/v/7c1bebf98598/src/**.js` by
default (`client-files/readable-client.cjs` reads the manifest). `CLIENT_READABLE=0` serves the
obfuscated mirror instead, as a rollback.

- **Addresses:** a readable file is served at its own path. A mirror address whose file moved answers
  with a one-line module, `export * from "./login/server-list.js";`, so the browser never runs the
  same code twice. The pages' preload lists (185 entries in `choi/index.html`) are rewritten at serve
  time to the new files and parts. The pages' entry modules, the workers and the worklet keep their
  addresses.
- **Keys:** a client patch names the path it is served at. The readable patch of the Tiền Trang button
  names the part of `main.js` that holds the button list; mobtalk tables are still keyed by the mirror
  path.
- **Fallback:** a chunk the manifest does not know is served from the mirror, with one warning. An example
  is a chunk fetched from the CDN on a miss; run `npm run client:readable` to cover it.
- **Register link:** the swap to `/dang-ky/` matches the plain literal `"https://id.tpl.vn/register?utm_source=MCT"`
  in the readable chunk, and the encoded table entry in the obfuscated one.
- **Cache headers:** every text response (`.js`, `.html`, `.css`, `.json`) gets `Cache-Control: no-cache`
  and a strong ETag of the bytes actually served. Readable JS is tagged `"vlcm-r-…"` and obfuscated JS
  `"vlcm-o-…"`, so a browser never mixes the two forms. `If-None-Match` (weak tags included, as nginx
  gzip sends them) answers 304.
- **Readable strings:** the domain rewrites now see readable JS strings. No readable file contains
  `https://cdn-mct.tepaylink.vn/h5` or `https://h5.mongchiton.vn`, and the test serves every file and
  compares it byte for byte with the disk.

Consequences to know:

- The readable `main.js` is about 2.6 MB over 120 files instead of one 1.9 MB file, before gzip.
- The client's anticheat source hashes (`main.js`) change with the source text. The server ignores
  those reports.
- Behind a caching proxy or CDN, purge `/cdn/v/7c1bebf98598/src/*` when switching forms.

## Decoding a chunk's string table (the obfuscated mirror)

Only needed for a chunk that is not in `client-readable/` yet, or to check one by hand;
`server/scripts/client/decode-chunk.cjs <chunk.js>` prints a whole table. Every chunk carries its own table. Identifiers appear as `b(0x327)`, where `b` is a decoder over an
array returned by `a()`, offset by a per-chunk base (`c = c - 0x1e7` in the example below). Both
functions are self-contained, so they can be lifted out and run:

```js
const fs = require('node:fs'), vm = require('node:vm');
const t = fs.readFileSync('src/m-binh-khi-OSM3ITLS.js', 'utf8');
// Takes one whole `function name(...) { ... }` by matching braces.
function grab(start) {
  let depth = 0;
  for (let j = t.indexOf('{', start); j < t.length; j++) {
    if (t[j] === '{') depth++;
    else if (t[j] === '}' && --depth === 0) return t.slice(start, j + 1);
  }
  throw Error('unbalanced');
}
const ctx = vm.createContext({});
vm.runInContext([grab(t.indexOf('function a(')), grab(t.indexOf('function b('))].join('\n'), ctx);
// Base is the subtraction in b(): `c = c - 0x1e7`.
for (let i = 0x1e7; i < 0x1e7 + 700; i++) {
  try { console.log('0x' + i.toString(16), JSON.stringify(ctx.b(i))); } catch {}
}
```

Some chunks also rotate the table with an IIFE ending in `}(a, 0x<checksum>))`. When present, run it
after the two functions; when the decode already yields readable strings, it is not needed.

## Where a system's pieces live

Chunks split by role, so a feature spans several:

- `m-<feature>-<hash>.js` is the panel. Decoding it yields the model's field names (`grade`,
  `mastery`, `upGoodsId`, `hiddenById`, ...) and the UI's own class names, but no packet ids.
- The shared `chunk-*.js` it imports holds the store and the message plumbing. Packet ids and body
  layouts are there.
- `art/program526/skin/ui.tse/` holds the matching art, and its names are a good index of which
  systems a build actually ships (`ui.anqi.*`, `ui.dongxiao.*`, `ui.zhanhun.*`).

Worked example, Binh khí: `m-binh-khi-OSM3ITLS.js` decodes to 412 strings naming the three
subsystems (`anqi`, `bow`, `xiao`) and their upgrade fields, which line up one-to-one with
`resolved-data/client-data/weapon.json`. Its packet layer is in `chunk-X7RXBXQZ.js`, which is the
next thing to decode before a server module can be written.

## Decrypted data tables

`server/scripts/assets/client-data.cjs` decrypts the `.vres` tables into `resolved-data/client-data/`, with
`_index.json` recording which source file each came from. 27 tables are decoded today, including
`weapon.json` (Binh khí), `tuteng.json` (Đồ Đằng), `prestige.json` (Danh vọng), `mentor.json`
(Sư đồ), `wedding.json` (Kết hôn) and `arena.json` (Đấu trường). A table being decoded means the
balance data exists; it does not mean the protocol is known.
