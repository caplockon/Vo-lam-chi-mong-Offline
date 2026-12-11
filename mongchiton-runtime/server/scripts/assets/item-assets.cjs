// Builds server/data/items/item-assets.json (visual and descriptive data per item id, read out of the
// client) and resolved-data/item-asset-coverage.json (what the mirror has and lacks).
// Usage: node server/scripts/assets/item-assets.cjs        (no network; reads the mirror and the tables)
//
// Nothing here is invented: every value is copied from a captured or decrypted source and every
// field family records where it came from (`src`). A value derived by a rule (a quality read out of
// an item name, a level read out of a description) carries `inferred: [field, ...]` and the rule is
// in RULES below. See docs/ITEM-ASSETS.md for how the client uses each field.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const ROOT = path.resolve(__dirname, '../../..');
const joined = path.join(ROOT, 'client/cdn-mct.tepaylink.vn/h5');
const CD = path.join(ROOT, 'resolved-data/client-data');
const OUT = path.join(ROOT, 'server/data/items/item-assets.json');
const COVERAGE = path.join(ROOT, 'resolved-data/item-asset-coverage.json');
const read = (file) => JSON.parse(fs.readFileSync(path.join(ROOT, file), 'utf8'));
const table = (count) => JSON.parse(fs.readFileSync(path.join(CD, count + '.json'), 'utf8'));

// ---------- the mirror ----------
const RES = read('server/config/resources.json');
const KEY = Buffer.from(RES.k, 'hex');
const absent = new Set(read('resolved-data/cdn-absent.json').paths);
const rese = new Set();
const reseDir = path.join(joined, 'rese', String(RES.g));
for (const definition of fs.readdirSync(reseDir))
  for (const file of fs.readdirSync(path.join(reseDir, definition)))
    rese.add(`rese/${RES.g}/${definition}/${file}`);
// fetch-assets.cjs reseName(): avatars are encrypted under a hashed name.
const reseName = (logical) => {
  const text = crypto
    .createHash('sha256')
    .update(KEY)
    .update('n')
    .update(logical.toLowerCase())
    .digest()
    .subarray(0, 16)
    .toString('hex');
  return `rese/${RES.g}/${text.slice(0, 2)}/${text.slice(2)}.vres`;
};
const avatarFile = (dir, name) => `data/avatar/${dir}/${name}.tse`;
// 'present' (in the mirror), 'absent' (the CDN answers 404, cdn-absent.json) or 'missing'.
function plainState(rel) {
  return fs.existsSync(path.join(joined, rel)) ? 'present' : absent.has(rel) ? 'absent' : 'missing';
}
function avatarState(logical) {
  const file = reseName(logical);
  return rese.has(file) ? 'present' : absent.has(file) ? 'absent' : 'missing';
}
const iconPath = (count) => `res/data/ico_jpg/icon_${count}.jpg`;
const bigPath = (count) => `res/data/ico_big/ico${count}.png`;

// ---------- client constants (decoded string tables, build 7c1bebf98598) ----------
// chunk-JDZN5XQZ `Wt` (tooltip slot names) and `et` (position -> internal slot name), `I` (quality
// colours), `Kt` (sect names).
const SLOT_NAMES = [
  '',
  'Vũ Khí',
  'Kỳ Binh',
  'Y Phục',
  'Bao Tay',
  'Dây Lưng',
  'Giày',
  'Trang Sức',
  'Dây Chuyền',
  'Nhẫn',
  'Thủ Trạc',
  'Ngọc Bội',
  'Phi Phong',
  'Đặc Thù',
  'Thần Khí',
];
const SLOT_KEYS = [
  '',
  '武器',
  '骑战武器',
  '衣服',
  '护手',
  '护腰',
  '靴子',
  '头饰',
  '项链',
  '戒指',
  '手镯',
  '腰坠',
  '披风',
  '特殊',
  '神器',
  '玉佩',
  '玉佩',
  '游龙之刃',
  '轩辕剑',
  '弓',
  '',
  '鞍具',
  '缰绳',
  '蹬具',
  '蹄铁',
];
const QUALITY_COLORS = [
  '#ffffff',
  '#ffffff',
  '#1e90ff',
  '#00ff00',
  '#9933fa',
  '#ffd700',
  '#ffd700',
];
// main.js `D9` ground label colours (index = S250 quality).
const GROUND_COLORS = ['#ffffff', '#ffffff', '#1e90ff', '#00ff00', '#da70d6'];
// main.js `K9`: the money pile the client draws for item -1 (S250), by count.
const MONEY_PILES = [
  { below: 100, eid: 0xb0c },
  { below: 500, eid: 0xb0d },
  { from: 500, eid: 0xb0e },
];

const RULES = {
  qualityFromName:
    'An item name ending in a colour word maps onto the client quality colour table (chunk-JDZN5XQZ `I`, the same order as the ground label colours main.js `D9`): Lam (blue) 2, Lục (green) 3, Tím (purple) 4. The four forge hammers 3003-3006 (prestige.json) are the only family named this way: "Chùy thường/Lam/lục/tím".',
  qualityFromDesc:
    'prestige.json equipment rows say "trang bị Lục thêm 4 dòng thuộc tính" (green equipment, four extra lines): Lục is quality 3 in the same colour table.',
  levelFromDesc: 'prestige.json equipment rows open with "(Trang bị cấp 40)": limitGrade 40.',
  positionFromId:
    'Equipment ids are 1<pp><g><nn>: pp is the equip position. Confirmed by every captured row that carries both (wedding.json 60100-60802 do not follow it; they carry their position explicitly) and by vip-gear.json, which borrows exactly these icons for exactly these slots.',
};

// ---------- collect ----------
const items = new Map();
function put(id, source, fields, inferred) {
  id = Number(id);
  if (!Number.isInteger(id) || id <= 0) return;
  const item = items.get(id) || { id, src: {} };
  for (const [key, field] of Object.entries(fields)) {
    if (
      field === undefined ||
      field === null ||
      field === '' ||
      (typeof field === 'number' && Number.isNaN(field))
    )
      continue;
    if (item[key] !== undefined) continue; // first source wins (sources are added best-first)
    item[key] = field;
    item.src[key] = source;
    if (inferred?.includes(key)) (item.inferred ||= []).push(key);
  }
  (item.sources ||= []).includes(source) || item.sources.push(source);
  items.set(id, item);
}
const STATS = ['attack', 'defence', 'crit', 'dodge', 'attackSpeed', 'moveSpeed', 'hp', 'mp', 'sp'];
const pick = (options, keys) =>
  Object.fromEntries(
    keys.filter((key) => options[key] !== undefined).map((key) => [key, options[key]]),
  );

// 1. Captured S240 definitions (the original server's own item records).
const mall = read('resolved-data/original-mall.json');
const mallSrc = `capture:S240 ${mall.source} build ${mall.build} (resolved-data/original-mall.json)`;
const mallRows = new Map();
for (const tab of mall.tabs)
  for (const row of tab.rows)
    if (!mallRows.has(row.itemId)) mallRows.set(row.itemId, { ...row, tab: tab.tab });
for (const item of mall.items) {
  const row = mallRows.get(item.id);
  put(item.id, mallSrc, {
    name: item.name,
    icon: item.icon,
    iconBig: item.iconBig,
    kind: item.kind,
    position: item.position,
    limitGrade: item.limitGrade,
    party: item.party,
    stack: item.stack,
    flags: item.flags,
    buyPrice: item.buyPrice,
    salePrice: item.salePrice,
    durability: item.durability,
    model: item.model,
    drugType: item.drugType,
    drugValue: item.drugValue,
    coolingTime: item.coolingTime,
    menu: item.menu,
    ...Object.fromEntries(STATS.map((key) => [key, item[key]]).filter(([, value]) => value)),
  });
  if (row)
    put(item.id, `capture:S851 ${mall.source} (resolved-data/original-mall.json tabs)`, {
      desc: row.desc,
      mallPrice: row.price,
      mallTab: row.tab,
      mallEffect: row.effect || undefined,
    });
}
const mountItems = read('resolved-data/mount-items.json');
for (const mountItem of mountItems)
  put(mountItem.id, 'capture:S240 (resolved-data/mount-items.json)', {
    name: mountItem.name,
    icon: mountItem.icon,
    iconBig: mountItem.iconBig,
    kind: mountItem.kind,
    position: mountItem.position,
    limitGrade: mountItem.limitGrade,
    party: mountItem.party,
    stack: mountItem.stack,
    flags: mountItem.flags,
    buyPrice: mountItem.buyPrice,
    salePrice: mountItem.salePrice,
    durability: mountItem.durability,
    model: mountItem.model,
  });

// 2. Decrypted client tables (resolved-data/client-data, build 7c1bebf98598).
const T = (count) => `table:client-data/${count}`;
for (const [id, item] of Object.entries(table('dazuo').items))
  put(id, T('dazuo.json#items'), { name: item.name, icon: item.icon, iconBig: item.iconBig });
for (const result of table('mentor').shop)
  put(result.item, T('mentor.json#shop'), {
    name: result.name,
    icon: result.icon,
    iconBig: result.iconBig,
    desc: result.desc,
    useDesc: result.useDesc,
  });
for (const result of table('prestige').shop) {
  const equip = /^1\d{5}$/.test(String(result.item));
  const level = /\(Trang bị cấp (\d+)\)/.exec(result.desc || '');
  put(
    result.item,
    T('prestige.json#shop'),
    {
      name: result.name,
      icon: result.icon,
      iconBig: result.iconBig,
      desc: result.desc,
      useDesc: result.useDesc,
      limitGrade: level ? Number(level[1]) : undefined,
      quality: /trang bị Lục/.test(result.desc || '') ? 3 : undefined,
      position: equip ? Number(String(result.item).slice(1, 3)) : undefined,
      kind: equip ? 2 : undefined,
    },
    ['limitGrade', 'quality', 'position', 'kind'],
  );
  const hammer = /^Chùy (thường|Lam|lục|tím)$/i.exec(result.name);
  if (hammer)
    put(
      result.item,
      T('prestige.json#shop'),
      { quality: { thường: 1, lam: 2, lục: 3, tím: 4 }[hammer[1].toLowerCase()] },
      ['quality'],
    );
}
for (const item of table('wedding').items)
  put(
    item.id,
    T('wedding.json#items'),
    {
      name: item.name,
      icon: item.icon,
      iconBig: item.iconBig,
      position: item.position,
      kind: 2,
      ...pick(item, STATS),
    },
    ['kind'],
  );
const kungfu = table('kungfu');
for (const item of kungfu.items)
  put(item.id, T('kungfu.json#items'), { name: item.name, icon: item.icon });
const weapon = table('weapon');
for (const item of weapon.items)
  put(item.id, T('weapon.json#items'), { name: item.name, icon: item.icon });
for (const arrow of weapon.arrows)
  put(arrow.id, T('weapon.json#arrows'), {
    name: arrow.name,
    icon: arrow.icon,
    grade: arrow.grade,
  });
for (const bowSkill of weapon.bowSkills)
  put(bowSkill.id, T('weapon.json#bowSkills'), {
    name: bowSkill.bookName,
    icon: bowSkill.bookIcon,
  });
// The bow/flute avatar is the only item->model link any table gives. The client never maps an item
// to a look kind, but kind 5 (riding-aware back layer) is the one kind whose file signature matches
// these items: it draws clothes/mid<n> standing and clothes/midm<n> riding, and the mirror holds
// both files for every bow and flute, whereas a kind-1 hand weapon (the Hoa Sơn swords) ships mid
// only. So the look kind is inferred 5, the avatar is the captured model (docs/ITEM-ASSETS.md §2).
for (const result of weapon.bow)
  put(
    result.itemId,
    T('weapon.json#bow'),
    {
      name: result.name,
      model: result.avatar,
      look: { kind: 5, avatar: result.avatar },
      attack: result.atk,
      defence: result.def,
      crit: result.crit,
      hp: result.hp,
      attackSpeed: result.atkSpeed,
      desc: result.history,
    },
    ['look'],
  );
for (const result of weapon.dongxiao)
  put(
    result.itemId,
    T('weapon.json#dongxiao'),
    {
      name: result.name,
      model: result.avatar,
      look: { kind: 5, avatar: result.avatar },
      desc: result.des,
    },
    ['look'],
  );
for (const amulet of table('amulet').amulets.concat(table('amulet').special))
  put(
    amulet.id,
    T('amulet.json#amulets'),
    { grade: amulet.grade, position: Number(String(amulet.id).slice(1, 3)), kind: 2 },
    ['position', 'kind'],
  );
for (const relic of table('amulet').relics)
  put(relic.id, T('amulet.json#relics'), { grade: relic.grade });
for (const set of table('shouji').sets)
  for (const goodsRow of set.goods)
    put(goodsRow.id, T('shouji.json#sets.goods'), { name: goodsRow.name, collectSet: set.id });
for (const id of table('twitchgift').hammers) put(id, T('twitchgift.json#hammers'), {});

// 3. Newer live build (optional; see docs/ITEM-ASSETS.md). Rows are tagged with their build.
const LIVE = path.join(ROOT, 'resolved-data/item-assets-live.json');
const live = fs.existsSync(LIVE) ? JSON.parse(fs.readFileSync(LIVE, 'utf8')) : null;
for (const item of live?.items || []) put(item.id, item.source, item.fields, item.inferred);

// ---------- derived visuals ----------
// Look kinds (S116 EntityLook / S103 tail): chunk-IHQ6HGSG exports, chunk-MJOOGOQ6 `Pt` composer.
const LOOK_KINDS = {
  1: {
    part: 'weapon',
    files: ['clothes/mid{n}'],
    about:
      'Hand weapon; hidden while sitting or wearing kind 7. Hoa Sơn swords use it (main.js wC {10131,10133,10135,10137}).',
  },
  2: {
    part: 'mount',
    files: ['clothes/mid{n}'],
    about: 'Ridden mount; the body becomes clothes/midm<body>.',
  },
  3: {
    part: 'back-2',
    files: ['clothes/mid{n}'],
    about:
      'Back layer (part 4), behind the body when facing the viewer, in front when facing away.',
  },
  4: {
    part: 'back-3',
    files: ['clothes/mid{n}'],
    about: 'Back layer (part 5), same depth rule as kind 3.',
  },
  5: {
    part: 'back-1',
    files: ['clothes/mid{n}', 'clothes/midm{n}'],
    about: 'Back layer (part 3); drawn as midm<n> while riding.',
  },
  6: { part: 'aura', files: ['effect/eid{n}'], about: 'Effect drawn over the character.' },
  7: {
    part: 'sit',
    files: ['effect/eid{n}'],
    about: 'Sitting/meditation effect; hides weapon and back layers while sitting.',
  },
  8: {
    part: 'clothes',
    files: ['clothes/mid{n}'],
    about:
      'Whole-body costume: replaces the S103 body file (chunk-MJOOGOQ6 `ft`/`Nt`, chunk-VQU7IAVJ recompose).',
  },
  9: {
    part: 'weapon (riding)',
    files: ['clothes/mid{n}'],
    about: 'Weapon shown only while riding (male file).',
  },
  10: {
    part: 'weapon (riding)',
    files: ['clothes/midf{n}'],
    about: 'Weapon shown only while riding (female file).',
  },
  11: {
    part: 'weapon pair',
    files: ['clothes/mid{n}', 'clothes/mid{n+1}'],
    about: 'Weapon with a riding file n and a standing file n+1 (male).',
  },
  12: {
    part: 'weapon pair',
    files: ['clothes/midf{n}', 'clothes/midf{n+1}'],
    about: 'Weapon with a riding file n and a standing file n+1 (female).',
  },
  30: { part: 'pet', about: 'Fighting mount horseId (main.js `C6`, drawn beside the owner).' },
  40: {
    part: 'meridian orb',
    files: ['effect/eid{n}'],
    about: 'Meridian core effect (chunk-R36NKMCD 0x28; main.js wb(look,a09)).',
  },
  41: { part: 'meridian orb', files: ['effect/eid{n}'], about: 'Orbiting meridian orb 1.' },
  42: { part: 'meridian orb', files: ['effect/eid{n}'], about: 'Orbiting meridian orb 2.' },
  43: { part: 'meridian orb', files: ['effect/eid{n}'], about: 'Orbiting meridian orb 3.' },
  50: { part: 'buff mask', about: 'Bit mask of six buff icons over the head (main.js `SC`/`AC`).' },
  51: { part: 'device', about: '1 PC, 2 touch (chunk-VQU7IAVJ `zi`).' },
  52: { part: 'realm', about: 'Cảnh giới badge 1..7 (chunk-VQU7IAVJ `qi`).' },
  53: { part: 'langba', about: 'Lăng Ba trail flags: 1 on foot, 2 mounted (chunk-RULH24N7 `Zn`).' },
  54: {
    part: 'cike body',
    about: 'Disguise body id; replaces the body file (chunk-RULH24N7 `Jn`).',
  },
  55: { part: 'gm', about: '1 marks a GM (chunk-CUU4BHRS).' },
  56: { part: 'pet skin', about: 'Fighting mount skin (main.js `E6`).' },
};
function filesFor(kind, count) {
  const spec = LOOK_KINDS[kind]?.files || [];
  return spec.map((state) => state.replace('{n+1}', count + 1).replace('{n}', count));
}

// Hoa Sơn swords: kind 1 avatar, captured in huashan.json from main.js.
const huashan = read('server/data/activities/huashan.json');
const looks = [];
for (const sword of huashan.swords)
  looks.push({
    source: 'table:server/data/activities/huashan.json#swords (main.js wC/i8t)',
    name: sword.name,
    kind: 1,
    avatar: sword.look,
  });

// Mounts: horseId -> [name, avatar, speed] (mountfight.json models), quality where captured.
const mountStats = read('resolved-data/original-mount-stats.json');
const mounts = {};
for (const [horseId, [name, avatar, speed]] of Object.entries(table('mountfight').models)) {
  const cap = mountStats.list.find((message) => message.horseId === Number(horseId));
  mounts[horseId] = {
    name,
    model: avatar,
    speed,
    src: T('mountfight.json#models'),
    ...(cap
      ? {
          quality: cap.quality,
          icon: cap.icon,
          capSrc: 'capture:S1351 (resolved-data/original-mount-stats.json)',
        }
      : {}),
    files: { ['mid' + avatar]: avatarState(avatarFile('clothes', 'mid' + avatar)) },
  };
}
// Mounts only the newer build lists; the mirror's table wins for any id it has.
for (const mount of live?.mounts || []) {
  if (mounts[mount.id]) continue;
  mounts[mount.id] = {
    name: mount.name,
    model: mount.model,
    speed: mount.speed,
    src: mount.source,
    files: { ['mid' + mount.model]: avatarState(avatarFile('clothes', 'mid' + mount.model)) },
  };
}

// ---------- assemble ----------
const out = [];
for (const item of [...items.values()].sort((left, right) => left.id - right.id)) {
  const rec = { ...item };
  if (rec.position && rec.kind === 2)
    rec.slot = SLOT_NAMES[rec.position] || SLOT_KEYS[rec.position] || undefined;
  if (rec.quality !== undefined) rec.color = QUALITY_COLORS[rec.quality];
  const files = {};
  if (rec.icon) files[iconPath(rec.icon)] = plainState(iconPath(rec.icon));
  if (rec.iconBig) files[bigPath(rec.iconBig)] = plainState(bigPath(rec.iconBig));
  if (rec.model)
    for (const peer of ['mid', 'midm', 'midf']) {
      const st = avatarState(avatarFile('clothes', peer + rec.model));
      if (st !== 'missing' || peer === 'mid') files[avatarFile('clothes', peer + rec.model)] = st;
    }
  rec.files = files;
  out.push(rec);
}

const doc = {
  about:
    'Visual and descriptive data per item id, read out of the client. Generated by server/scripts/assets/item-assets.cjs; do not edit by hand. ' +
    'Every field records its source in `src`; fields derived by a rule are listed in `inferred` (rules below). ' +
    'server/src/catalog/items.cjs merges this into the item catalog: a value already in the catalog wins unless it is missing.',
  build: '7c1bebf98598',
  sources: {
    'capture:S240':
      'Item definitions the original server sent (packet 240), captured from h5.mongchiton.vn.',
    'capture:S851': 'Kỳ Trân Các rows (packet 851), same capture: desc, mall price.',
    'table:client-data/*':
      'Decrypted client tables, resolved-data/client-data (server/scripts/assets/client-data.cjs).',
    'build:29ee050459b0':
      'Rows only the newer live build carries (resolved-data/item-assets-live.json).',
  },
  rules: RULES,
  paths: {
    icon: 'res/data/ico_jpg/icon_<icon>.jpg (served at /cdn/res/data/ico_jpg/icon_<icon>.jpg)',
    iconBig: 'res/data/ico_big/ico<iconBig>.png',
    model: 'data/avatar/clothes/mid|midm|midf<model>.tse (encrypted, rese/<g>/<sha>.vres)',
    effect: 'data/avatar/effect/eid<n>.tse',
  },
  slotNames: SLOT_NAMES,
  qualityColors: QUALITY_COLORS,
  ground: {
    about:
      'S250 GroundAdd draws `avatar` as effect eid<avatar> and the label in GROUND_COLORS[quality]; <= 0 draws the label only (main.js `$9`/`Yg`). ' +
      'For item -1 (money) the client ignores the server avatar and draws its own pile by count (main.js `K9`). ' +
      'No item ground avatar exists in any client table, capture or build: the original server chose it, and no S250 for an item was captured.',
    labelColors: GROUND_COLORS,
    money: MONEY_PILES.map((peer) => ({
      ...peer,
      file: avatarFile('effect', 'eid' + peer.eid),
      state: avatarState(avatarFile('effect', 'eid' + peer.eid)),
    })),
    item: 0,
  },
  lookKinds: LOOK_KINDS,
  looks: looks.map((look) => ({
    ...look,
    files: Object.fromEntries(
      filesFor(look.kind, look.avatar).map((file) => [
        file,
        avatarState(`data/avatar/${file}.tse`),
      ]),
    ),
  })),
  mounts,
  items: out,
};
fs.writeFileSync(OUT, JSON.stringify(doc, null, 1) + '\n');

// ---------- coverage ----------
const catalog = require('../../src/gameplay/items/inventory.cjs').itemDefinitions;
const icons = new Set(
  fs
    .readdirSync(path.join(joined, 'res/data/ico_jpg'))
    .map((file) => +(/^icon_(\d+)\.jpg$/.exec(file) || [])[1])
    .filter(Boolean),
);
const bigs = new Set(
  fs
    .readdirSync(path.join(joined, 'res/data/ico_big'))
    .map((file) => +(/^ico(\d+)\.png$/.exec(file) || [])[1])
    .filter(Boolean),
);
const used = { icon: new Set(), iconBig: new Set() };
const rows = [
  ...new Map([
    ...out.map((i) => [i.id, i]),
    ...catalog.map((definition) => [
      definition.id,
      { ...items.get(definition.id), ...definition, catalog: true },
    ]),
  ]).values(),
];
const gaps = { noIcon: [], noIconBig: [], noName: [], modelMissing: [] };
for (const row of rows) {
  if (row.icon) used.icon.add(row.icon);
  if (row.iconBig) used.iconBig.add(row.iconBig);
  const tag = { id: row.id, name: row.name || null };
  if (!row.icon) gaps.noIcon.push({ ...tag, reason: 'no icon id in any source' });
  else if (!icons.has(row.icon))
    gaps.noIcon.push({ ...tag, icon: row.icon, state: plainState(iconPath(row.icon)) });
  if (row.iconBig && !bigs.has(row.iconBig))
    gaps.noIconBig.push({ ...tag, iconBig: row.iconBig, state: plainState(bigPath(row.iconBig)) });
  if (!row.name) gaps.noName.push({ id: row.id, sources: row.sources || [] });
  if (row.model && avatarState(avatarFile('clothes', 'mid' + row.model)) !== 'present')
    gaps.modelMissing.push({ ...tag, model: row.model });
}
// Icon files no item references (they may still be used by skills, buffs or UI).
const otherIcons = new Set();
for (const skill of table('skilltip').skills) {
  otherIcons.add(skill.a);
  otherIcons.add(skill.g);
}
const unreferenced = {
  icon: [...icons].filter((icon) => !used.icon.has(icon)).sort((left, right) => left - right),
  iconBig: [...bigs].filter((big) => !used.iconBig.has(big)).sort((left, right) => left - right),
};
const coverage = {
  about:
    'Generated by server/scripts/assets/item-assets.cjs. Items = every id in server/data/items/item-assets.json plus the live item catalog (inventory.cjs). ' +
    'state: present (in the mirror), absent (CDN answers 404, resolved-data/cdn-absent.json), missing (not fetched yet).',
  counts: {
    items: rows.length,
    assetItems: out.length,
    catalogItems: catalog.length,
    withIcon: rows.filter((row) => row.icon && icons.has(row.icon)).length,
    withIconBig: rows.filter((row) => row.iconBig && bigs.has(row.iconBig)).length,
    withModel: rows.filter((row) => row.model).length,
    withName: rows.filter((row) => row.name).length,
    iconFiles: icons.size,
    iconBigFiles: bigs.size,
    unreferencedIcon: unreferenced.icon.length,
    unreferencedIconBig: unreferenced.iconBig.length,
    unreferencedByAnything:
      unreferenced.icon.filter((count) => !otherIcons.has(count)).length +
      unreferenced.iconBig.filter((count) => !otherIcons.has(count)).length,
  },
  gaps,
  unreferencedIcons: unreferenced,
};
fs.writeFileSync(COVERAGE, JSON.stringify(coverage, null, 1) + '\n');
console.log(JSON.stringify(coverage.counts));
console.log(
  'gaps',
  Object.fromEntries(Object.entries(gaps).map(([key, gap]) => [key, gap.length])),
);
