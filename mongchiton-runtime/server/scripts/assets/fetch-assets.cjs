// Enumerates every CDN asset the mirrored client (build 7c1bebf98598) can request and downloads the
// missing ones into client/cdn-mct.tepaylink.vn/h5, so the game runs with no internet (see OFFLINE=1).
//
// Usage: node server/scripts/assets/fetch-assets.cjs [--dry-run | --verify] [--only=cat,cat] [--concurrency=N]
//   (default)   download what is missing; resumable (existing files are skipped, writes go via .part)
//   --dry-run   HEAD every missing file and report count and size per category; writes nothing
//   --verify    no network; list what is still missing locally (known CDN 404s are listed apart)
//   --only=     restrict to categories: code data map avatar bgm sfx ico ui art
//   --from-misses  only the paths the running server logged in resolved-data/cdn-runtime-misses.json
//
// How the client names its resources (decoded string tables; see docs/CLIENT-CHUNKS.md):
//   chunk-XLVHUKE3 "resenc": a logical name n is normalised (\ -> /, leading / and "res/" dropped,
//     lowercased, .mp3 -> .bgm). Types listed in resources.json `t` (avatar, map, bgm, data) are
//     encrypted and live at rese/<g>/<hex(SHA256(key||"n"||n))[0..16 bytes] as xx/rest>.vres;
//     "@data/..." under v/<build>/rese, the rest under rese/. Everything else is a plain file.
//       avatar  data/avatar/{clothes/mid|midm|midf<N>, effect/eid<N>}.tse   (main.js AvatarStore._urlFor,
//               chunk-MJOOGOQ6 part composer)
//       map     data/map1/<pathName>/<zx>_<zy>.jpg, 200 px zones over 25 px tiles (main.js _loadZone,
//               .vdat tileSize/zoneSize), smallMap/<pathName>.jpg underlay
//       bgm     data/sound/bgsound<N>.bgm; bgsound3319 is plain, 99xx ids (main.js Jg) are v/<build>/audio/
//       data    @data/<table>.json, @data/scene/<id>.json, @data/map/<pathName>.vmap
//   sfx     res/data/sound/sound.tse (plain)
//   ico     res/data/ico_jpg/icon_<icon>.jpg, res/data/ico_big/ico<iconBig>.png
//   ui      res/ui/... literals
//   art     /art/<file.swf|.tse>/index.json lists the images; each image is <name|id>.png plus
//           @<frame> (frames 2..n), @<state> (button states but up), @t<tick> (live.ticks 2..120)
//           (chunk-ZJQM76WU `it`, chunk-DUIZS5LM url rewriter, chunk-MBGQJ7I7 `Co`); /art/skin.json
//   code    v/<build>/: the import graph of src/, css/ literals, url() in css, img/ literals
// Numeric ids (models, effects, icons, music) come from the data tables the client and this server
// use: resolved-data/**, server/data, server/src literals and the decoded client strings. The CDN is a
// bucket without listing, so an id no table names cannot be discovered. The one exception: UI
// families the client numbers with a level/grade counter (res/ui/jingjie/<n>.png, res/data/mc/
// dantian/<n>.swf, ...) are swept over 0..SWEEP. --verify exits 1 while anything is missing.
// CDN 404s are remembered in resolved-data/cdn-absent.json so a resumed run does not ask again.
// asset-sources.cjs adds what the static audit found these rules miss (docs/ASSET-AUDIT.md): art tick
// rules, templated families, bounded probe ranges around known ids, and the runtime miss log.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '../../..');
const BUILD = '7c1bebf98598';
const joined = path.join(ROOT, 'client/cdn-mct.tepaylink.vn/h5');
const VER = 'v/' + BUILD + '/';
const UPSTREAM = 'https://cdn-mct.tepaylink.vn/h5/';
const ABSENT_FILE = path.join(ROOT, 'resolved-data/cdn-absent.json');
const CATS = ['code', 'data', 'map', 'avatar', 'bgm', 'sfx', 'ico', 'ui', 'art'];

const args = process.argv.slice(2);
const flag = (count) => args.includes('--' + count);
const opt = (count, definition) => {
  const arg = args.find((x) => x.startsWith('--' + count + '='));
  return arg ? arg.split('=')[1] : definition;
};
const MODE = flag('dry-run') ? 'dry' : flag('verify') ? 'verify' : 'fetch';
const ONLY = new Set(opt('only', CATS.join(',')).split(','));
const CONCURRENCY = Math.max(1, Math.min(6, Number(opt('concurrency', 6)) || 6));
const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const SRC = require('./asset-sources.cjs');
const FROM_MISSES = flag('from-misses');
// Focused mode: download only the icons the item catalog references (server/src/gameplay/items/inventory.cjs
// itemDefinitions), i.e. every item's small icon_<icon>.jpg and big ico<iconBig>.png — the publisher
// layer (docs/PUBLISHER-DATA.md) adds thousands of these. Honours --dry-run / --verify / --concurrency.
const CATALOG_ICONS = flag('catalog-icons');

// ---------- resenc names ----------
const RES = readJson(path.join(ROOT, 'server/config/resources.json'));
const KEY = Buffer.from(RES.k, 'hex');
const ENC = new Set(RES.t || []);
const norm = (state) =>
  String(state)
    .replace(/\\/g, '/')
    .replace(/^\/+/, '')
    .replace(/^res\//i, '')
    .toLowerCase()
    .replace(/\.mp3$/, '.bgm');
function reseName(logical) {
  const text = crypto
    .createHash('sha256')
    .update(Buffer.concat([KEY, Buffer.from('n'), Buffer.from(norm(logical))]))
    .digest()
    .subarray(0, 16)
    .toString('hex');
  return `rese/${RES.g}/${text.slice(0, 2)}/${text.slice(2)}.vres`;
}

// ---------- entries ----------
const entries = new Map(); // rel -> { cat, name }
function add(cat, rel, name) {
  rel = rel.replace(/^\/+/, '');
  if (!entries.has(rel)) entries.set(rel, { cat, name: name || rel });
}
const encRel = (type, logical) =>
  ENC.has(type)
    ? (logical.startsWith('@data/') ? VER : '') + reseName(logical)
    : 'res/' + logical.replace(/^@/, '');
const addEnc = (cat, type, logical) => add(cat, encRel(type, logical), logical);

// ---------- client strings (decoded string tables + plain literals) ----------
function walk(dir, ext) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((entry) =>
      entry.isDirectory()
        ? walk(path.join(dir, entry.name), ext)
        : entry.name.endsWith(ext)
          ? [path.join(dir, entry.name)]
          : [],
    );
}
function chunkStrings(text) {
  const out = [];
  for (const message of text.matchAll(/"((?:[^"\\\n]|\\.){1,300})"|'((?:[^'\\\n]|\\.){1,300})'/g))
    out.push(message[1] ?? message[2]);
  const dec =
    /function\s+([A-Za-z_$][\w$]*)\s*\(\s*(\w+)\s*,\s*(\w+)\s*\)\s*\{\s*\2\s*=\s*\2\s*-\s*(0x[0-9a-f]+)\s*;/.exec(
      text,
    );
  if (!dec) return out;
  const grab = (start) => {
    if (start < 0) throw Error('function not found');
    for (let j = text.indexOf('{', start), depth = 0; j < text.length; j++) {
      if (text[j] === '{') depth++;
      else if (text[j] === '}' && --depth === 0) return text.slice(start, j + 1);
    }
    throw Error('unbalanced');
  };
  try {
    const decSrc = grab(text.indexOf('function ' + dec[1] + '('));
    const table = (/(?:const|var|let)\s+\w+\s*=\s*([A-Za-z_$][\w$]*)\(\)/.exec(decSrc) || [])[1];
    const ctx = vm.createContext({});
    vm.runInContext(grab(text.indexOf('function ' + table + '(')) + '\n' + decSrc, ctx);
    const rot = new RegExp(
      '\\(function\\([^)]*\\)\\{[\\s\\S]*?\\}\\(' + table + ',\\s*0x[0-9a-f]+\\)\\)',
    ).exec(text);
    if (rot)
      try {
        vm.runInContext(rot[0], ctx);
      } catch {
        /* already in order */
      }
    const count = vm.runInContext(table + '().length', ctx),
      base = parseInt(dec[4], 16);
    for (let i = base; i < base + count; i++)
      try {
        const state = ctx[dec[1]](i);
        if (typeof state === 'string') out.push(state);
      } catch {
        /* skip */
      }
  } catch {
    /* no table */
  }
  return out;
}

// ---------- ids from data ----------
const ids = {
  icon: new Set(),
  iconBig: new Set(),
  iconAny: new Set(),
  model: new Set(),
  gear: new Set(),
  effect: new Set(),
  bgm: new Set(),
};
// Model ids run past a million (mountfight.json: Phong Lôi / Huyết mounts 7778348xx, 777834xx).
const put = (set, value) => {
  value = Number(value);
  if (Number.isInteger(value) && value > 0 && value < (set === ids.model ? 2 ** 31 : 1e6))
    set.add(value);
};
const KEYMAP = [
  [/^(icon|itemIcon)$/, 'icon'],
  [/^(iconBig|bookIcon)$/, 'iconBig'],
  [/^(iconId|speakerIcon)$/, 'iconAny'],
  [/^(model|avatarId|minMountModel)$/, 'model'],
  [/^(avatar|look)$/, 'gear'],
  [/^(e0|e1|e2|effect|fx|eid|open|close)$/, 'effect'],
  [/^bgSound$/, 'bgm'],
];
function harvest(options, key) {
  if (Array.isArray(options)) {
    for (const x of options) harvest(x, key);
    return;
  }
  if (options && typeof options === 'object') {
    for (const [entryKey, option] of Object.entries(options))
      harvest(option, /^\d+$/.test(entryKey) ? key : entryKey);
    return;
  }
  if (key === undefined) return;
  for (const [re, set] of KEYMAP) if (re.test(key)) put(ids[set], options);
}
function harvestData() {
  const files = [
    ...walk(path.join(ROOT, 'resolved-data'), '.json'),
    ...walk(path.join(ROOT, 'server/data'), '.json'),
  ].filter((file) => !/cdn-absent|world-coverage|download-report|extraction-report/.test(file));
  for (const file of files) {
    let j;
    try {
      j = readJson(file);
    } catch {
      continue;
    }
    const base = path.basename(file);
    if (base === 'skilltip.json')
      for (const skill of j.skills || []) {
        put(ids.icon, skill.a);
        put(ids.iconBig, skill.g);
      }
    else if (base === 'target.json')
      for (const value of Object.values(j.monsters || {})) put(ids.iconAny, value);
    else if (base === 'map-movies.json')
      for (const list of Object.values(j)) for (const message of list) put(ids.effect, message[2]);
    else if (base === 'mount-models.json')
      for (const value of Object.values(j)) put(ids.model, value[1]);
    harvest(j);
  }
  // Server-side literals: item tables and appearance code in server/src.
  for (const file of walk(path.join(ROOT, 'server/src'), '.cjs')) {
    const fileSync = fs.readFileSync(file, 'utf8');
    for (const message of fileSync.matchAll(/\b(icon|iconBig|model|avatar|body)\s*:\s*(\d+)/g))
      put(
        ids[
          { icon: 'icon', iconBig: 'iconBig', model: 'model', avatar: 'gear', body: 'gear' }[
            message[1]
          ]
        ],
        message[2],
      );
    for (const message of fileSync.matchAll(/\beid(\d+)/g)) put(ids.effect, message[1]);
  }
}

// ---------- categories ----------
function enumerateStatic(strings) {
  // code: index.html list, import graph, css, img
  const srcDir = path.join(joined, VER, 'src');
  const index = fs.readFileSync(path.join(ROOT, 'client/h5.mongchiton.vn/choi/index.html'), 'utf8');
  for (const message of index.matchAll(/v\/7c1bebf98598\/([\w./-]+\.(?:css|js))/g))
    add('code', VER + message[1]);
  for (const message of index.matchAll(/"(src\/[\w./-]+\.js)"/g)) add('code', VER + message[1]);
  const seen = new Set(),
    queue = walk(srcDir, '.js');
  while (queue.length) {
    const file = queue.shift();
    if (seen.has(file)) continue;
    seen.add(file);
    add('code', path.relative(joined, file).replace(/\\/g, '/'));
    if (!fs.existsSync(file)) continue;
    const fileSync = fs.readFileSync(file, 'utf8');
    for (const message of fileSync.matchAll(
      /(?:from|import)\s*\(?\s*['"](\.{1,2}\/[^'"]+\.js)['"]|['"](\.\/(?:res|features)\/[\w./-]+\.js)['"]/g,
    ))
      queue.push(path.resolve(path.dirname(file), message[1] || message[2]));
  }
  for (const string of strings) {
    let message;
    if ((message = /^(css\/[\w/.-]+\.css)$/.exec(string))) add('code', VER + message[1]);
    if ((message = /^\/?(img\/[\w/.@-]+\.(?:png|webp|svg|avif|jpg|gif))$/.exec(string)))
      add('code', VER + message[1]);
    if ((message = /^\.\/(features\/[\w/.-]+\.js)$/.exec(string)))
      add('code', VER + 'src/' + message[1]);
  }
  const bando = path.join(ROOT, 'resolved-data/client-data/m-bando.json');
  if (fs.existsSync(bando))
    for (const state of Object.values(readJson(bando).maps || {}))
      if (state.file) add('code', VER + 'img/brand/' + state.file);
  for (const css of walk(path.join(joined, VER, 'css'), '.css')) {
    for (const message of fs
      .readFileSync(css, 'utf8')
      .matchAll(/url\(\s*['"]?([^'")#]+?)['"]?\s*\)/g)) {
      if (/^(data:|https?:)/.test(message[1])) continue;
      const rel = path
        .relative(joined, path.resolve(path.dirname(css), message[1].split('?')[0]))
        .replace(/\\/g, '/');
      if (!rel.startsWith('..')) add(rel.startsWith('art/') ? 'art' : 'code', rel);
    }
  }
  for (const file of walk(path.join(joined, VER, 'data'), '.vdat'))
    add('code', path.relative(joined, file).replace(/\\/g, '/'));
}

function enumerateData(scenes, tables) {
  for (const table of tables) addEnc('data', 'data', '@data/' + table);
  for (const scene of scenes) addEnc('data', 'data', `@data/scene/${scene.id}.json`);
  for (const peer of new Set(scenes.map((scene) => scene.pathName)))
    addEnc('data', 'data', `@data/map/${peer}.vmap`);
}

function enumerateMaps(scenes, vdat) {
  const tile = vdat.tileSize || 25,
    zone = vdat.zoneSize || 200,
    size = new Map();
  for (const scene of scenes) {
    const cur = size.get(scene.pathName) || { w: 0, h: 0 };
    size.set(scene.pathName, {
      w: Math.max(cur.w, scene.w || 0),
      h: Math.max(cur.h, scene.h || 0),
    });
  }
  for (const [peer, { w: writer, h: hash }] of size) {
    addEnc('map', 'map', `smallMap/${peer}.jpg`);
    for (let y = 0; y < Math.ceil((hash * tile) / zone); y++)
      for (let x = 0; x < Math.ceil((writer * tile) / zone); x++)
        addEnc('map', 'map', `data/map1/${peer}/${x}_${y}.jpg`);
  }
  return size;
}

function enumerateAvatars(strings) {
  const mids = new Set(),
    eids = new Set(ids.effect);
  for (const string of strings) {
    let message;
    if ((message = /^eid(\d+)$/.exec(string))) eids.add(+message[1]);
    if ((message = /^(mid[mf]?\d+)$/.exec(string))) mids.add(message[1]);
  }
  for (const count of ids.model) mids.add('mid' + count);
  // Gear and bodies are drawn plain and mounted (midm); Hoa Sơn swords also as N+1 and midf (main.js hslk init).
  for (const count of ids.gear) {
    mids.add('mid' + count);
    mids.add('midm' + count);
    eids.add(count);
  }
  const joined = path.join(ROOT, 'server/data/activities/huashan.json');
  if (fs.existsSync(joined))
    for (const message of JSON.stringify(readJson(joined)).matchAll(/"look":(\d+)/g))
      for (const count of [+message[1], +message[1] + 1]) {
        mids.add('mid' + count);
        mids.add('midf' + count);
      }
  for (const mid of mids) addEnc('avatar', 'avatar', `data/avatar/clothes/${mid}.tse`);
  for (const eid of eids) addEnc('avatar', 'avatar', `data/avatar/effect/eid${eid}.tse`);
}

function enumerateSound(scenes, strings) {
  const plain = new Set([3319]),
    versioned = new Set();
  for (const string of strings) {
    const match = /^bgsound(\d+)\.bgm$/.exec(string);
    if (match) ids.bgm.add(+match[1]);
  }
  for (const scene of scenes) put(ids.bgm, scene.bgSound);
  // main.js Jg: the 99xx battle tracks are shipped with the build, not encrypted.
  for (const count of ids.bgm) if (count >= 9901 && count <= 9925) versioned.add(count);
  for (const count of ids.bgm) {
    if (plain.has(count)) add('bgm', `res/data/sound/bgsound${count}.bgm`);
    else if (versioned.has(count)) add('bgm', `${VER}audio/bgsound${count}.bgm`);
    else addEnc('bgm', 'bgm', `data/sound/bgsound${count}.bgm`);
  }
  add('sfx', 'res/data/sound/sound.tse');
}

function enumerateIcons(strings) {
  for (const count of ids.icon) add('ico', `res/data/ico_jpg/icon_${count}.jpg`);
  for (const count of ids.iconBig) add('ico', `res/data/ico_big/ico${count}.png`);
  for (const count of ids.iconAny) {
    add('ico', `res/data/ico_jpg/icon_${count}.jpg`);
    add('ico', `res/data/ico_big/ico${count}.png`);
  }
  for (const string of strings) {
    const match = /^\/?(?:res\/)?(data\/ico_(?:big|jpg)\/[\w.-]+\.(?:png|jpg))$/.exec(string);
    if (match) add('ico', 'res/' + match[1]);
  }
}

function enumerateUi(strings) {
  for (const string of strings) {
    const match = /^\/?res\/(ui\/[\w/.@ %-]+\.(?:png|jpg|webp|gif))$/.exec(string);
    if (match) add('ui', 'res/' + match[1]);
  }
  for (const file of walk(path.join(joined, 'res/ui'), ''))
    add('ui', path.relative(joined, file).replace(/\\/g, '/'));
  // Counter-style families the client builds from a level/grade/id (decoded "/res/ui/<dir>/" + n):
  // a bounded sweep, since no table lists them. CDN 404s are remembered.
  for (let index = 0; index <= SWEEP; index++) {
    for (const definition of ['jingjie', 'sishenshou', 'zhanwen', 'yijinjing'])
      add('ui', `res/ui/${definition}/${index}.png`);
    if (index >= 1 && index <= 25) add('ui', `res/data/h5/biaoche/longlan/${index}.webp`); // escort cart 10: {dir longlan, frames 25}
    for (const file of [
      `face28/${index}.jpg`,
      `jianhu/youjian${index}.png`,
      `jianhu/wujian${index}.png`,
      `huopao/img${index}.png`,
      `huopao/imgpaodan${index}.png`,
    ])
      add('ui', 'res/ui/' + file);
  }
}
const SWEEP = 40;
const NAMED_ART = new Set(); // art files the client names literally (not swept)

// Art files named by the client; index.json of each lists its images.
function artFiles(strings) {
  const files = new Set([
    'program526/skin/skin.tse',
    'program526/skin/ui.tse',
    'program526/skin/sceneRes.tse',
    'program526/skin/loginui.tse',
  ]);
  for (const string of strings) {
    const match = /^\/?(?:art\/)?((?:program526|res)\/[\w/.@-]*?\.(?:swf|tse))(?:\/|$)/.exec(
      string,
    );
    if (
      match &&
      !/\.\.|\/\.(swf|tse)$/.test(match[1]) &&
      !match[1].startsWith('res/data/avatar/') &&
      !match[1].startsWith('res/data/sound/')
    )
      files.add(match[1].replace(/^res\/res\//, 'res/'));
  }
  for (const file of walk(path.join(joined, 'art'), 'index.json'))
    files.add(path.relative(path.join(joined, 'art'), path.dirname(file)).replace(/\\/g, '/'));
  for (const file of files) NAMED_ART.add(file);
  // Movies named by a counter (main.js / chunk-DUIZS5LM: anqi, gongjian, dongxiao, zhanhun, dantian,
  // gugu9jian, 18zhang, flag, biaoche, huodong, ynHuodong): same bounded sweep as enumerateUi.
  for (let index = 0; index <= SWEEP; index++) {
    for (const file of [
      `anqi/${index}`,
      `gongjian/gongjian${index}`,
      `dongxiao/${index}`,
      `zhanhun/${index}`,
      `dantian/${index}`,
      `gugu9jian/${index}`,
      `18zhang/long${index}`,
      `flag/lv${index}flag`,
    ])
      files.add(`res/data/mc/${file}.swf`);
    for (const file of [`huodong/${index}`, `huodong/jiangli/${index}`, `ynHuodong/${index}`])
      files.add(`res/ui/${file}.swf`);
    if (index <= 12)
      for (let innerIndex = 0; innerIndex <= 12; innerIndex++)
        files.add(`res/data/mc/dantian/${index}/${innerIndex}.swf`);
  }
  for (const artFile of SRC.artFiles()) {
    files.add(artFile);
    NAMED_ART.add(artFile);
  }
  return files;
}
function artImages(file, index) {
  const base = 'art/' + file.split('/').map(encodeURIComponent).join('/') + '/';
  add('art', base + 'index.json');
  for (const image of index.images || []) {
    if (image.error) continue;
    const key = encodeURIComponent(String(image.name || image.id));
    add('art', base + key + '.png');
    for (let index = 2; index <= (image.frames || 1); index++)
      add('art', `${base}${key}@${index}.png`);
    for (const state of image.states || [])
      if (state !== 'up') add('art', `${base}${key}@${encodeURIComponent(state)}.png`);
    // Live sprites also have @t<tick> files when they have @<frame> ones (e.g. mc/gugu9jian/3.swf/0@t5.png).
    for (let index = 0, count = SRC.tickCount(file, image); index < count; index++)
      add('art', `${base}${key}@t${index}.png`);
  }
}

// ---------- network ----------
const headers = { 'User-Agent': 'vlcm-offline-mirror/1.0' };
const sleep = (ms) => new Promise((role) => setTimeout(role, ms));
async function request(rel, method) {
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(UPSTREAM + rel, {
        method,
        headers: headers,
        signal: AbortSignal.timeout(60000),
      });
      if (res.status === 404 || res.status === 403) {
        await res.arrayBuffer().catch(() => {});
        return { status: 404 };
      }
      if (!res.ok) throw Error('HTTP ' + res.status);
      if (method === 'HEAD')
        return { status: 200, size: Number(res.headers.get('content-length')) || 0 };
      return { status: 200, body: Buffer.from(await res.arrayBuffer()) };
    } catch (error) {
      if (attempt >= 4) return { status: 0, error: error.message };
      await sleep(1000 * 2 ** attempt + Math.random() * 500);
    }
  }
}
async function pool(items, callback) {
  let next = 0,
    done = 0;
  const tick = setInterval(() => process.stderr.write(`  ${done}/${items.length}\r`), 5000);
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      while (next < items.length) {
        const i = next++;
        await callback(items[i], i);
        done++;
      }
    }),
  );
  clearInterval(tick);
}
const localPath = (rel) => path.join(joined, rel);
function save(rel, body) {
  const file = localPath(rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file + '.part', body);
  fs.renameSync(file + '.part', file);
}

// ---------- catalog icons (focused) ----------
async function catalogIcons() {
  const absent = fs.existsSync(ABSENT_FILE) ? new Set(readJson(ABSENT_FILE).paths) : new Set();
  const saveAbsent = () =>
    fs.writeFileSync(
      ABSENT_FILE,
      JSON.stringify(
        {
          about:
            'CDN paths enumerated by server/scripts/assets/fetch-assets.cjs that the CDN answers 404 for (build ' +
            BUILD +
            ').',
          paths: [...absent].sort(),
        },
        null,
        0,
      ) + '\n',
    );
  const defs = require('../../src/gameplay/items/inventory.cjs').itemDefinitions;
  const rels = new Set();
  for (const definition of defs) {
    if (definition.icon) rels.add(`res/data/ico_jpg/icon_${definition.icon}.jpg`);
    const big = definition.iconBig ?? definition.icon;
    if (big) rels.add(`res/data/ico_big/ico${big}.png`);
  }
  const all = [...rels];
  const present = all.filter((rel) => fs.existsSync(localPath(rel)));
  const known404 = all.filter((rel) => !fs.existsSync(localPath(rel)) && absent.has(rel));
  const missing = all.filter((rel) => !fs.existsSync(localPath(rel)) && !absent.has(rel));
  console.log(
    `catalog icons: ${defs.length} items, ${rels.size} icon files referenced; ${present.length} present, ${known404.length} known CDN 404, ${missing.length} to ${MODE === 'dry' ? 'probe' : 'fetch'}`,
  );
  if (MODE === 'verify') {
    for (const rel of missing) console.log('MISSING', rel);
    if (missing.length) process.exitCode = 1;
    return;
  }
  let fetched = 0,
    bytes = 0,
    cdn404 = 0,
    failed = 0,
    lastSave = Date.now();
  await pool(missing, async (rel) => {
    const result = await request(rel, MODE === 'dry' ? 'HEAD' : 'GET');
    if (result.status === 404) {
      cdn404++;
      absent.add(rel);
    } else if (result.status !== 200) {
      failed++;
      console.log('FAILED', rel, result.error || '');
    } else if (MODE === 'dry') {
      bytes += result.size;
    } else {
      save(rel, result.body);
      fetched++;
      bytes += result.body.length;
    }
    if (Date.now() - lastSave > 30000) {
      lastSave = Date.now();
      if (MODE === 'fetch') saveAbsent();
    }
  });
  if (MODE === 'fetch') saveAbsent();
  const mb = (count) => (count / 1048576).toFixed(1) + ' MB';
  console.log(
    `\n${MODE === 'dry' ? 'would download' : 'downloaded'} ${MODE === 'dry' ? missing.length - cdn404 : fetched} files, ${mb(bytes)}; ${cdn404} new CDN 404s; ${failed} failed`,
  );
}

// ---------- main ----------
async function main() {
  if (CATALOG_ICONS) return catalogIcons();
  const absent = fs.existsSync(ABSENT_FILE) ? new Set(readJson(ABSENT_FILE).paths) : new Set();
  const saveAbsent = () => {
    if (MODE === 'fetch')
      fs.writeFileSync(
        ABSENT_FILE,
        JSON.stringify(
          {
            about:
              'CDN paths enumerated by server/scripts/assets/fetch-assets.cjs that the CDN answers 404 for (build ' +
              BUILD +
              ').',
            paths: [...absent].sort(),
          },
          null,
          0,
        ) + '\n',
      );
  };

  const strings = [];
  for (const file of walk(path.join(joined, VER, 'src'), '.js'))
    strings.push(...chunkStrings(fs.readFileSync(file, 'utf8')));
  harvestData();
  const vdatFile = walk(path.join(joined, VER, 'data'), '.vdat')[0];
  const vdat = vdatFile ? readJson(vdatFile) : { scenes: [] };
  const sceneDir = path.join(ROOT, 'resolved-data/scene');
  const byId = new Map(
    fs
      .readdirSync(sceneDir)
      .map((file) => readJson(path.join(sceneDir, file)))
      .map((state) => [state.id, state]),
  );
  for (const scene of vdat.scenes) if (!byId.has(scene.id)) byId.set(scene.id, scene);
  const scenes = [...byId.values()];
  const tables = [
    ...new Set(
      strings
        .filter((string) => /^data\/[\w-]+\.json$/.test(string))
        .map((string) => string.slice(5)),
    ),
  ].filter((time) => time !== 'boot.json');

  let mapSizes = new Map(),
    probes = {};
  if (FROM_MISSES) for (const [rel, cat] of SRC.missEntries(ROOT)) add(cat, rel);
  else {
    enumerateStatic(strings);
    enumerateData(scenes, tables);
    mapSizes = enumerateMaps(scenes, vdat);
    enumerateAvatars(strings);
    enumerateSound(scenes, strings);
    enumerateIcons(strings);
    enumerateUi(strings);
    probes = SRC.enumerate({
      add,
      addEnc,
      encRel,
      ids,
      root: ROOT,
      h5: joined,
      scenes,
      exists: (rel) => fs.existsSync(localPath(rel)),
    });
  }

  // Art indexes: read local ones, fetch missing ones (kept in memory on a dry run).
  const arts = ONLY.has('art') && !FROM_MISSES ? [...artFiles(strings)] : [];
  const indexes = new Map();
  // A movie without an index is still drawn from its root timeline, <file>/0.png.
  const noIndex = (file) => {
    if (NAMED_ART.has(file))
      add('art', 'art/' + file.split('/').map(encodeURIComponent).join('/') + '/0.png');
  };
  await pool(arts, async (file) => {
    const rel = 'art/' + file.split('/').map(encodeURIComponent).join('/') + '/index.json';
    if (fs.existsSync(localPath(rel))) {
      try {
        indexes.set(file, readJson(localPath(rel)));
      } catch {
        /* broken */
      }
      return;
    }
    if (MODE === 'verify' || absent.has(rel)) {
      add('art', rel);
      if (absent.has(rel)) noIndex(file);
      return;
    }
    const result = await request(rel, 'GET');
    if (result.status === 404) {
      absent.add(rel);
      add('art', rel);
      noIndex(file);
      return;
    }
    if (result.status !== 200) {
      add('art', rel);
      return;
    }
    try {
      indexes.set(file, JSON.parse(result.body.toString('utf8')));
    } catch {
      return;
    }
    if (MODE === 'fetch') save(rel, result.body);
  });
  for (const [file, index] of indexes) artImages(file, index);
  for (const file of arts)
    for (const rel of SRC.artLeaves(file, indexes.has(file))) add('art', rel);
  if (!FROM_MISSES) add('art', 'art/skin.json');

  // Missing set.
  const stats = Object.fromEntries(
    CATS.map((current) => [
      current,
      {
        listed: 0,
        present: 0,
        presentBytes: 0,
        missing: 0,
        absent: 0,
        bytes: 0,
        fetched: 0,
        failed: 0,
      },
    ]),
  );
  const missing = [];
  for (const [rel, entry] of entries) {
    if (!ONLY.has(entry.cat)) continue;
    const stat = stats[entry.cat];
    stat.listed++;
    if (fs.existsSync(localPath(rel))) {
      stat.present++;
      stat.presentBytes += fs.statSync(localPath(rel)).size;
      continue;
    }
    if (absent.has(rel)) {
      stat.absent++;
      continue;
    }
    missing.push(rel);
  }
  for (const [key, probe] of Object.entries(probes))
    console.log(
      `probe ${key}: ${probe.probes} ids in ${probe.ranges.map((range) => range.join('..')).join(' ')}`,
    );
  console.log(
    `enumerated ${entries.size} paths; ${scenes.length} scenes over ${mapSizes.size} maps; ${arts.length} art files (${indexes.size} indexed); ${missing.length} missing locally`,
  );

  if (MODE === 'verify') {
    for (const rel of missing) {
      stats[entries.get(rel).cat].missing++;
      console.log(
        'MISSING',
        entries.get(rel).cat,
        rel,
        entries.get(rel).name !== rel ? '(' + entries.get(rel).name + ')' : '',
      );
    }
  } else {
    let lastSave = Date.now();
    await pool(missing, async (rel) => {
      const entry = entries.get(rel),
        stat = stats[entry.cat];
      const result = await request(rel, MODE === 'dry' ? 'HEAD' : 'GET');
      if (result.status === 404) {
        stat.absent++;
        absent.add(rel);
      } else if (result.status !== 200) {
        stat.failed++;
        stat.missing++;
        console.log('FAILED', rel, result.error || '');
      } else if (MODE === 'dry') {
        stat.missing++;
        stat.bytes += result.size;
      } else {
        save(rel, result.body);
        stat.fetched++;
        stat.bytes += result.body.length;
      }
      if (Date.now() - lastSave > 30000) {
        lastSave = Date.now();
        saveAbsent();
      }
    });
    saveAbsent();
  }

  const mb = (count) => (count / 1048576).toFixed(1) + ' MB';
  let total = 0,
    count = 0;
  console.log(
    '\ncategory   listed  present  ' +
      (MODE === 'fetch' ? 'fetched' : 'missing') +
      '  cdn-404  failed  size',
  );
  for (const current of CATS) {
    const stat = stats[current];
    if (!stat.listed) continue;
    const amount = MODE === 'fetch' ? stat.fetched : stat.missing;
    total += stat.bytes;
    count += amount;
    console.log(
      `${current.padEnd(9)} ${String(stat.listed).padStart(7)} ${String(stat.present).padStart(8)} ${String(amount).padStart(8)} ${String(stat.absent).padStart(8)} ${String(stat.failed).padStart(7)}  ${MODE === 'verify' ? '' : mb(stat.bytes)} (present ${mb(stat.presentBytes)})`,
    );
  }
  console.log(
    MODE === 'dry'
      ? `\nwould download ${count} files, ${mb(total)}`
      : MODE === 'fetch'
        ? `\ndownloaded ${count} files, ${mb(total)}`
        : `\n${count} files missing`,
  );
  if (MODE === 'verify' && count) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
