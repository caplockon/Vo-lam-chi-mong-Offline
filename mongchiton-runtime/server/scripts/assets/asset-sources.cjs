// Extra enumeration sources for fetch-assets.cjs, from the static audit in docs/ASSET-AUDIT.md.
// fetch-assets.cjs keeps the generic rules (string literals, data tables, art indexes); this module
// holds what the audit found the generic rules miss:
//   - art variant rules the client's own players apply (ticks: cap and per-sprite overrides)
//   - templated paths whose ids come from a constant list in a chunk (class a/b in the audit)
//   - bounded probe ranges around the ids the tables and the server can send (class c / unknown)
//   - paths the running server logged as missing (resolved-data/cdn-runtime-misses.json)
// Every probe is a single GET for one candidate path; CDN 404s go to resolved-data/cdn-absent.json
// like any other enumerated path, so a range is asked once.
const fs = require('node:fs');
const path = require('node:path');

// ---------- art variant rules ----------
// chunk-MBGQJ7I7 `Co` (the generic movie player): `@t<tick>` files are requested for live sprites
// with 2..120 ticks (Vs = 0x78); beyond that the player falls back to frames. `Zs` overrides one
// sprite: skin.tse cycle_stage plays 24 ticks (loopFrom 12) although its index says 300.
// chunk-TT4VHDC7 (18zhang) and chunk-X7RXBXQZ (anqi, gongjian, dongxiao) play image 0 of their
// movies with every tick and no cap. Measured on the CDN: tick files exist only within these rules.
const TICK_CAP = 120;
const TICK_OVERRIDE = new Map([['program526/skin/skin.tse|cycle_stage', 24]]);
const TICK_UNCAPPED = /^res\/data\/mc\/(18zhang|anqi|gongjian|dongxiao)\//;
function tickCount(file, im) {
  const ticks = im && im.live && im.live.ticks;
  const over = TICK_OVERRIDE.get(file + '|' + (im && im.name));
  if (over !== undefined) return over;
  if (!(ticks > 1)) return 0;
  if (ticks <= TICK_CAP) return ticks;
  return im.id === 0 && TICK_UNCAPPED.test(file) ? ticks : 0;
}

// ---------- templated families (constants read out of the chunks) ----------
// chunk-DIDV7LM4 login screen: res/data/mc/denglu2/<sect>.swf image a4*2+1 for a4 < effect
// frames; these movies have no index.json, so the ids are the only way in.
const LOGIN_SECTS = { shaolin: 8, quanzhen: 15, gumu: 15, taohua: 15 };
// chunk-NIOVY62M escort cart `Lt("yunbiao" | "shengji")`: res/data/mc/biaoche/<kind>/<cart>.swf,
// image 0 played with ?frame=1..30 (30 unless the index says otherwise); cart 10 is the
// res/data/h5/biaoche/longlan webp set. Cart ids come from the server's escort list.
const CART_KINDS = ['yunbiao', 'shengji'];
const CART_IDS = [0, 15];
const CART_FRAMES = 30;
// chunk-G4EIPCZQ / m-phao: /art/res/data/mc/paodan<n>.swf/0.png?frame=1..21 (re = 0x15).
const PAODAN = { ids: [0, 10], frames: 21 };
// main.js `tj`: program526/skin/JingGaoJieMie/<name>.tse, image "JingGaoJieMie.<name>".
const JINGGAO = ['Group16', 'chengfachangtai', 'chengfahuaguo', 'chengfadianji'];
// Prefix + name: chunk-2G7YCRAA / main.js `iC` (res/ui/huodong/ + name), chunk-G7DFYPEP `o`
// (res/ui/UIditu/monthSignIn/ + name).
const PREFIXED_ART = [
  'res/ui/huodong/selected.swf',
  'res/ui/huodong/huore.swf',
  'res/ui/huodong/weikaiqi.swf',
  'res/ui/huodong/xinzeng.swf',
  'res/ui/UIditu/monthSignIn/bg1.swf',
  'res/ui/UIditu/monthSignIn/bg_yqd.swf',
  'res/ui/UIditu/monthSignIn/bg_null.swf',
  'res/ui/UIditu/monthSignIn/today.swf',
];
// chunk-DIDV7LM4: a nested leaf the TGameLoader index does not list.
const ART_LEAVES = { 'program526/game/TGameLoader.swf': ['LoadingUi_LoadingUI_dataClass/10.png'] };
// chunk-YGQD45YV `Mi`: maps that also have an HD minimap, smallMap/hd/<pathName>.jpg (map type,
// encrypted like smallMap/<pathName>.jpg).
const SMALLMAP_HD = [
  'BossFubenDashengguan',
  'BossFubenGumu',
  'BossFubenHuashan',
  'BossFubenJueqingdidong',
  'BossFubenJueqinggu',
  'BossFubenJueqingshenjian',
  'BossFubenNiujiacun',
  'BossFubenShendiaogu',
  'BossFubenTaohuadao',
  'BossFubenXiangyangzhanchang',
  'BossFubenZhongnanhoushan',
  'BossFubenZhongnanshan',
  'BossFubenZhongnanshanxia',
  'aojian2-niujiacun',
  'babaililianying2',
  'baihutang',
  'baituoshan',
  'baituoshanxia',
  'bangpaijindi',
  'bangpaizhudi',
  'bingqifang',
  'biwudao',
  'biwuleitai01',
  'biwuleitai02',
  'biwuleitai03',
  'biwuzhaoqin',
  'cangbaoge',
  'cangjinggeshangceng',
  'chongyanggongdadian',
  'dafo',
  'dashengguan',
  'digongerceng',
  'digongercengwaijia',
  'digongsanceng',
  'digongyiceng',
  'diwangbaoku',
  'donghaibuyu',
  'dongxue02',
  'fuzi',
  'gumu',
  'haidixunbao',
  'huangtubayemidao',
  'huashan',
  'huashanzhidian',
  'hushuitiaoyue',
  'jueqingdidong',
  'jueqinggu',
  'jueqinggudadian',
  'jueqingshenjian',
  'kuafuleitai',
  'kuafulunjiantai',
  'kunlun',
  'liangyizhen',
  'lianyu',
  'lianzhan',
  'lujiazhuangdatang',
  'lunjiantai',
  'lvseban-gumu',
  'lvseban-niujiacun',
  'lvseban-xiangyangcheng',
  'lvseban-xiangyangzhanchang',
  'lvseban-xinshoucun',
  'lvseban-xuyuanfuben',
  'machang',
  'machang02',
  'migong',
  'minzhaikefang',
  'minzhaixiangfang',
  'minzhaizhengting',
  'moxuezhanchang',
  'niujiacun',
  'shandong',
  'shendiaogu',
  'shizizhen',
  'shouweishendiaofeng',
  'shouweishendiaofeng-heitian',
  'songmengzhanchang',
  'taohuadao',
  'tianguan',
  'tiaoyue',
  'wangzhezhibang',
  'wanshoushanzhuang',
  'wohucanglong',
  'xiangyangcheng',
  'xiangyangfu',
  'xiangyangfukefang',
  'xiangyangjiuguan',
  'xiangyangqingrenjie',
  'xiangyangzhanchang',
  'xinshoucun02',
  'xuanmei',
  'xuanyatiaoshu',
  'xuesechengbao',
  'yitiandatu',
  'yiyu',
  'yuanyueshanzhuangdierceng',
  'yuanyueshanzhuangdisanceng',
  'yuanyueshanzhuangdiyiceng',
  'yucun',
  'yuntaizhen',
  'zhanchang',
  'zhizhanzhishang',
  'zhizhanzhishangmidao',
  'zhongnanhoushan',
  'zhongnanshan',
  'zhongnanshanxia',
  'zhuxianjianzhen',
  'zunrongwanbaoge',
];
// main.js formation panel: res/ui/<formation id>.jpg; chunk-5CGN6LVN: res/data/uiRes/1..8.jpg.
const FORMATIONS = [1, 12];

const artBase = (file) => 'art/' + file.split('/').map(encodeURIComponent).join('/') + '/';

// Art files the generic literal scan cannot see (built from a directory plus a name or id).
function artFiles() {
  const out = [...PREFIXED_ART];
  for (const count of JINGGAO) out.push(`program526/skin/JingGaoJieMie/${count}.tse`);
  for (const key of CART_KINDS)
    for (let count = CART_IDS[0]; count <= CART_IDS[1]; count++)
      out.push(`res/data/mc/biaoche/${key}/${count}.swf`);
  for (let count = PAODAN.ids[0]; count <= PAODAN.ids[1]; count++)
    out.push(`res/data/mc/paodan${count}.swf`);
  for (const key of Object.keys(LOGIN_SECTS)) out.push(`res/data/mc/denglu2/${key}.swf`);
  return out;
}
// Images requested whatever the index says (nested leaves, id-addressed movies without an index).
function artLeaves(file, hasIndex) {
  const leaves = [...(ART_LEAVES[file] || [])];
  let message;
  if ((message = /^res\/data\/mc\/denglu2\/(\w+)\.swf$/.exec(file)) && LOGIN_SECTS[message[1]])
    for (let i = 0; i < LOGIN_SECTS[message[1]]; i++) leaves.push(`${i * 2 + 1}.png`);
  if (!hasIndex) {
    let frames = 0;
    if (/^res\/data\/mc\/biaoche\//.test(file)) frames = CART_FRAMES;
    if (/^res\/data\/mc\/paodan\d+\.swf$/.test(file)) frames = PAODAN.frames;
    for (let index = 2; index <= frames; index++) leaves.push(`0@${index}.png`);
  }
  return leaves.map((leave) => artBase(file) + leave);
}

// ---------- bounded probes ----------
// Ids no table lists but the client can be sent: probe the gaps inside each cluster of known ids
// and `pad` beyond it. Clusters split where two known ids are more than `gap` apart.
function clusters(values, gap, pad, floor = 1) {
  const value = [...new Set(values)]
    .filter((count) => Number.isInteger(count) && count > 0)
    .sort((left, right) => left - right);
  const out = [];
  for (const count of value) {
    const last = out[out.length - 1];
    if (last && count - last[1] <= gap) last[1] = count;
    else out.push([count, count]);
  }
  return out.map(([first, body]) => [Math.max(floor, first - pad), body + pad]);
}
const span = (ranges) => ranges.reduce((total, [first, body]) => total + body - first + 1, 0);
// A range whose edge still hits (a file of the last `pad` ids is in the mirror) grows by `pad`, up
// to `limit` ids per side; the next run probes the new edge. Dense families (eid, icons) thus walk
// outwards one run at a time and stop at the first `pad` ids the CDN does not have.
function grow(ranges, has, pad, limit = 3000) {
  const hit = (x, y) => {
    for (let count = Math.max(1, x); count <= y; count++) if (has(count)) return true;
    return false;
  };
  const out = ranges
    .map(([first, body]) => {
      let lo = first,
        hi = body;
      while (hit(hi - pad + 1, hi) && hi - body < limit) hi += pad;
      while (lo > 1 && hit(lo, lo + pad - 1) && first - lo < limit) lo = Math.max(1, lo - pad);
      return [lo, hi];
    })
    .sort((x, y) => x[0] - y[0]);
  const merged = [];
  for (const result of out) {
    const line = merged[merged.length - 1];
    if (line && result[0] <= line[1] + 1) line[1] = Math.max(line[1], result[1]);
    else merged.push([...result]);
  }
  return merged;
}

function probeRanges(ids) {
  const mids = [...ids.model, ...ids.gear];
  const midRanges = clusters(mids, 150, 20);
  const midfRanges = clusters([...(ids.midf || [])], 60, 20);
  const eidRanges = clusters([...ids.effect], 200, 20);
  const iconRanges = clusters([...ids.icon, ...ids.iconAny], 400, 30);
  const bigRanges = clusters([...ids.iconBig, ...ids.iconAny], 400, 30);
  return {
    mid: midRanges,
    midm: midRanges,
    midf: midfRanges,
    eid: eidRanges,
    icon: iconRanges,
    iconBig: bigRanges,
  };
}

function enumerate(ctx) {
  const { add, addEnc, ids, root, h5, scenes } = ctx;
  const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
  // (a) literals and constant lists
  for (let index = 1; index <= 8; index++) add('ui', `res/data/uiRes/${index}.jpg`);
  for (let count = FORMATIONS[0]; count <= FORMATIONS[1]; count++) add('ui', `res/ui/${count}.jpg`);
  add('bgm', 'res/data/sound/bgsound3319.bgm');
  for (const peer of SMALLMAP_HD) {
    addEnc('map', 'map', `smallMap/hd/${peer}.jpg`);
    addEnc('map', 'map', `smallMap/${peer}.jpg`);
  }
  // (b) client table: m-bando lists every map the world map can show, with its size in tiles.
  const bando = path.join(root, 'resolved-data/client-data/m-bando.json');
  if (fs.existsSync(bando)) {
    const known = new Set(scenes.map((scene) => scene.pathName));
    for (const [key, map] of Object.entries(readJson(bando).maps || {})) {
      if (known.has(key) || !(map.w > 0) || !(map.h > 0)) continue;
      addEnc('map', 'map', `smallMap/${key}.jpg`);
      addEnc('data', 'data', `@data/map/${key}.vmap`);
      for (let y = 0; y < Math.ceil((map.h * 25) / 200); y++)
        for (let x = 0; x < Math.ceil((map.w * 25) / 200); x++)
          addEnc('map', 'map', `data/map1/${key}/${x}_${y}.jpg`);
    }
  }
  // (c)/(probe) bounded ranges around known ids.
  const onDisk = (dir) => {
    try {
      return fs
        .readdirSync(path.join(h5, dir))
        .map((file) => Number((/(\d+)\.(?:png|jpg)$/.exec(file) || [])[1]))
        .filter(Boolean);
    } catch {
      return [];
    }
  };
  const joined = path.join(root, 'server/data/activities/huashan.json');
  const midf = fs.existsSync(joined)
    ? [...JSON.stringify(readJson(joined)).matchAll(/"look":(\d+)/g)].map((message) => +message[1])
    : [];
  const result = probeRanges({ ...ids, midf });
  // Icons found by earlier probes stay listed (they are on disk, so this asks nothing).
  for (const count of onDisk('res/data/ico_jpg')) add('ico', `res/data/ico_jpg/icon_${count}.jpg`);
  for (const count of onDisk('res/data/ico_big')) add('ico', `res/data/ico_big/ico${count}.png`);
  const fam = {
    mid: [(count) => `data/avatar/clothes/mid${count}.tse`, 20],
    midm: [(count) => `data/avatar/clothes/midm${count}.tse`, 20],
    midf: [(count) => `data/avatar/clothes/midf${count}.tse`, 20],
    eid: [(count) => `data/avatar/effect/eid${count}.tse`, 50],
    icon: [(count) => `res/data/ico_jpg/icon_${count}.jpg`, 30, 'ico'],
    iconBig: [(count) => `res/data/ico_big/ico${count}.png`, 30, 'ico'],
  };
  // Avatars may walk 3000 ids per side (eid and mid are dense); icons only 300, since the icon
  // space is wide and sparse and every item the server sends already names its icon.
  for (const [key, [name, pad, cat]] of Object.entries(fam)) {
    const rel = (count) => (cat ? name(count) : ctx.encRel('avatar', name(count)));
    if (ctx.exists)
      result[key] = grow(result[key], (count) => ctx.exists(rel(count)), pad, cat ? 300 : 3000);
    for (const [first, body] of result[key])
      for (let count = first; count <= body; count++)
        cat ? add(cat, name(count)) : addEnc('avatar', 'avatar', name(count));
  }
  // Runtime misses are part of the normal list too, so --verify reports them.
  for (const [rel, cat] of missEntries(root)) add(cat, rel);
  return Object.fromEntries(
    Object.entries(result).map(([key, entry]) => [key, { ranges: entry, probes: span(entry) }]),
  );
}

// ---------- runtime misses ----------
// Same file and env override as server/src/client-files/cdn-miss-log.cjs.
const MISS_FILE = (root) =>
  process.env.CDN_MISS_LOG && process.env.CDN_MISS_LOG !== '0'
    ? path.resolve(process.env.CDN_MISS_LOG)
    : path.join(root, 'resolved-data/cdn-runtime-misses.json');
function catOf(rel) {
  if (/^art\//.test(rel)) return 'art';
  if (/^res\/data\/ico_/.test(rel)) return 'ico';
  if (/^res\/data\/sound\/sound\.tse$/.test(rel)) return 'sfx';
  if (/^(res\/data\/sound|v\/[^/]+\/audio)\//.test(rel)) return 'bgm';
  if (/^v\/[^/]+\/rese\//.test(rel)) return 'data';
  if (/^v\//.test(rel)) return 'code';
  if (/^(rese|res\/data\/avatar)\//.test(rel)) return 'avatar'; // encrypted avatar, map or bgm: the name does not say which
  return 'ui';
}
function missEntries(root) {
  let rows = {};
  try {
    rows = JSON.parse(fs.readFileSync(MISS_FILE(root), 'utf8')).paths || {};
  } catch {
    return [];
  }
  return Object.keys(rows)
    .map((rel) => rel.replace(/^\/+/, '').split(/[?#]/)[0])
    .filter((rel) => rel && !rel.split('/').includes('..'))
    .map((rel) => [rel, catOf(rel)]);
}

module.exports = {
  tickCount,
  artFiles,
  artLeaves,
  enumerate,
  missEntries,
  catOf,
  clusters,
  grow,
  probeRanges,
  TICK_CAP,
  LOGIN_SECTS,
  SMALLMAP_HD,
};
