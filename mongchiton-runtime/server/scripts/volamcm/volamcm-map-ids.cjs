// Measures how play.volamcm.com ids line up with Mộng Chí Tôn's and writes
// resolved-data/volamcm-licensed/mapping-report.json (git-ignored; see docs/VOLAMCM-SOURCE.md).
//
// Usage: node server/scripts/volamcm/volamcm-map-ids.cjs   (after volamcm-extract.cjs)
//
// Inputs: the latest extraction (raw/<sha>/), the committed reference pack resolved-data/volamcm/
// (build e40fe908) and Mộng Chí Tôn's own data: resolved-data/scene/*.json, original-monsters.json,
// original-monster-spots.json, the server item catalog and the mirrored client (build 7c1bebf98598).
// Per category: how many ids each side has, how many both have, and the conflicts (same id, different
// name/model/path). A category whose volamcm table is in the sealed pack is reported as such.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const ROOT = path.resolve(__dirname, '../../..');
const OUT = path.join(ROOT, 'resolved-data/volamcm-licensed');
const joined = path.join(ROOT, 'client/cdn-mct.tepaylink.vn/h5');
const read = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const sample = (list, count = 25) => list.slice(0, count);

// The mirrored client's encrypted resource names (same rule as fetch-assets.cjs).
const RES = read(path.join(ROOT, 'server/config/resources.json'));
const KEY = Buffer.from(RES.k, 'hex');
function reseFile(logical) {
  const text = crypto
    .createHash('sha256')
    .update(Buffer.concat([KEY, Buffer.from('n'), Buffer.from(logical.toLowerCase())]))
    .digest()
    .subarray(0, 16)
    .toString('hex');
  return path.join(joined, 'rese', String(RES.g), text.slice(0, 2), text.slice(2) + '.vres');
}

function mctData() {
  const scenes = fs
    .readdirSync(path.join(ROOT, 'resolved-data/scene'))
    .filter((file) => file.endsWith('.json'))
    .map((file) => read(path.join(ROOT, 'resolved-data/scene', file)));
  const observed = Object.values(
    read(path.join(ROOT, 'resolved-data/original-monsters.json')).scenes,
  ).flat();
  const spots = read(path.join(ROOT, 'resolved-data/original-monster-spots.json')).spots;
  const monsters = new Map();
  for (const result of observed)
    if (!monsters.has(result.cfgId))
      monsters.set(result.cfgId, { name: result.name, model: result.model, hp: result.maxHp });
  for (const spot of spots)
    if (!monsters.has(spot.monsterID)) monsters.set(spot.monsterID, { name: spot.monsterName });
  const items = require('../../src/gameplay/items/inventory.cjs').itemDefinitions;
  return { scenes, monsters, items };
}

function scenesReport(raw, mct) {
  const ref = read(path.join(ROOT, 'resolved-data/volamcm/scenes.json'));
  const mapDir = path.join(raw, 'assets/map');
  const vlPaths = new Set(fs.existsSync(mapDir) ? fs.readdirSync(mapDir) : []);
  const mctPaths = new Set(mct.scenes.map((scene) => scene.pathName));
  const byId = new Map(mct.scenes.map((scene) => [scene.id, scene]));
  const refIds = Object.keys(ref).map(Number);
  const both = refIds.filter((id) => byId.has(id));
  const pathConflicts = both
    .filter((id) => byId.get(id).pathName !== ref[id].pathName)
    .map((id) => ({ id, mct: byId.get(id).pathName, volamcm: ref[id].pathName }));
  const nameConflicts = both
    .filter((id) => byId.get(id).name !== ref[id].name)
    .map((id) => ({ id, mct: byId.get(id).name, volamcm: ref[id].name }));
  return {
    note: 'Scene ids: the e40fe908 reference pack (scene-table export). Path names: map/*/meta.json of the current build.',
    ids: {
      mct: mct.scenes.length,
      volamcmReference: refIds.length,
      both: both.length,
      samePathName: both.length - pathConflicts.length,
      pathConflicts,
      nameConflicts,
      volamcmOnly: refIds.filter((id) => !byId.has(id)),
    },
    pathNames: {
      mct: mctPaths.size,
      volamcm: vlPaths.size,
      both: [...vlPaths].filter((vlPath) => mctPaths.has(vlPath)).length,
      volamcmOnly: [...vlPaths].filter((vlPath) => !mctPaths.has(vlPath)).sort(),
      mctOnly: [...mctPaths].filter((mctPath) => !vlPaths.has(mctPath)).sort(),
    },
  };
}

function monstersReport(mct) {
  const models = read(path.join(ROOT, 'resolved-data/volamcm/monster-models.json'));
  const ids = Object.keys(models).map(Number),
    both = ids.filter((id) => mct.monsters.has(id));
  const conflicts = { name: [], model: [], hp: [] };
  for (const id of both) {
    const monster = mct.monsters.get(id),
      model = models[id];
    if (monster.name !== model.name)
      conflicts.name.push({ id, mct: monster.name, volamcm: model.name });
    if (monster.model !== undefined && monster.model !== model.avatarId)
      conflicts.model.push({ id, mct: monster.model, volamcm: model.avatarId });
    if (monster.hp !== undefined && monster.hp !== model.hp)
      conflicts.hp.push({ id, mct: monster.hp, volamcm: model.hp });
  }
  const renderable = ids.filter(
    (id) =>
      models[id].avatarId > 0 &&
      fs.existsSync(reseFile(`data/avatar/clothes/mid${models[id].avatarId}.tse`)),
  );
  return {
    note: 'cfgIds: the e40fe908 reference pack (monster-model export) against observed Mộng Chí Tôn monsters and the original spot catalog. The current build ships monster-model.json only in the sealed pack.',
    mct: mct.monsters.size,
    volamcmReference: ids.length,
    both: both.length,
    sameName: both.length - conflicts.name.length,
    conflicts: {
      name: conflicts.name,
      model: conflicts.model,
      hp: { count: conflicts.hp.length, sample: sample(conflicts.hp) },
    },
    volamcmModelRenderableByMirror: renderable.length,
  };
}

function avatarsReport(raw, mct) {
  const dir = path.join(raw, 'assets/avatar');
  const ids = fs.existsSync(dir) ? fs.readdirSync(dir) : [];
  const kinds = {};
  for (const id of ids) {
    const kind = id.replace(/\d+$/, ''),
      file = reseFile(
        kind === 'eid' ? `data/avatar/effect/${id}.tse` : `data/avatar/clothes/${id}.tse`,
      );
    const key = (kinds[kind] ||= { volamcm: 0, inMirror: 0, highIds: 0 });
    key.volamcm++;
    if (fs.existsSync(file)) key.inMirror++;
    if (+id.slice(kind.length) >= 777000000) key.highIds++;
  }
  const used = new Set([
    ...mct.scenes.flatMap((scene) => scene.npcs || []).map((flat) => 'mid' + flat.model),
    ...[...mct.monsters.values()]
      .filter((monster) => monster.model)
      .map((monster) => 'mid' + monster.model),
  ]);
  return {
    note: "Avatar ids named by the current build (avatar/<id>/manifest.json) checked against the mirrored client. mid777xxxxxx ids are volamcm's own numbering and never exist in the mirror.",
    volamcm: ids.length,
    byKind: kinds,
    mctModelsUsed: used.size,
    mctModelsNamedByVolamcm: [...used].filter((id) => ids.includes(id)).length,
  };
}

function iconsReport(raw, mct, sub, mirrorDir, file) {
  const vlDir = path.join(raw, 'assets', sub);
  const map = new Map(
    (fs.existsSync(vlDir) ? fs.readdirSync(vlDir) : []).map((file) => [
      Number(/(\d+)/.exec(file)?.[1]),
      path.join(vlDir, file),
    ]),
  );
  const mirror = path.join(joined, mirrorDir);
  const mine = new Map(
    fs
      .readdirSync(mirror)
      .map((file) => [Number(/(\d+)/.exec(file)?.[1]), path.join(mirror, file)]),
  );
  const both = [...map.keys()].filter((id) => mine.has(id));
  const identical = both.filter((id) => sha(map.get(id)) === sha(mine.get(id)));
  const catalogIcons = [...new Set(mct.items.map((item) => item.icon).filter(Number.isInteger))];
  return {
    volamcm: map.size,
    mirror: mine.size,
    both: both.length,
    identicalBytes: identical.length,
    differentBytes: sample(both.filter((id) => !identical.includes(id))),
    mctCatalogIcons: catalogIcons.length,
    mctCatalogIconsInMirror: catalogIcons.filter((i) => mine.has(i)).length,
    mctCatalogIconsInVolamcm: catalogIcons.filter((i) => map.has(i)).length,
    mctCatalogIconsOnlyInVolamcm: sample(
      catalogIcons.filter((i) => map.has(i) && !mine.has(i)),
      50,
    ),
    file,
  };
}

function main() {
  const latest = read(path.join(OUT, 'latest.json'));
  const raw = path.join(OUT, latest.raw);
  const inventory = read(path.join(raw, 'inventory.json'));
  const sealed = (name) => ({
    status: inventory.tables.find((table) => table.name === name)?.status || 'absent',
    table: name,
  });
  const mct = mctData();
  const report = {
    generatedAt: new Date().toISOString(),
    volamcm: { sha: inventory.sha, manifest: inventory.manifest, referencePack: 'e40fe908' },
    mct: { build: '7c1bebf98598' },
    scenes: scenesReport(raw, mct),
    monsters: monstersReport(mct),
    avatars: avatarsReport(raw, mct),
    goodsIcons: iconsReport(
      raw,
      mct,
      'goods-ico',
      'res/data/ico_jpg',
      'goods-ico/icon_<id>.jpg vs res/data/ico_jpg/icon_<id>.jpg',
    ),
    skillIcons: iconsReport(
      raw,
      mct,
      'skill-ico/ico_jpg',
      'res/data/ico_jpg',
      'skill-ico/ico_jpg/icon_<id>.jpg vs res/data/ico_jpg/icon_<id>.jpg',
    ),
    npcs: {
      mct: mct.scenes.reduce((total, scene) => total + (scene.npcs || []).length, 0),
      volamcm: sealed('npc-table.json'),
    },
    items: { mct: mct.items.length, volamcm: sealed('goods-table.json') },
    skills: { volamcm: sealed('skill-table.json') },
    quests: { mct: 1, volamcm: [sealed('task-table.json'), sealed('task-dialog-table.json')] },
    spawns: {
      volamcm: sealed('monster-point-table.json'),
      reference: 'resolved-data/volamcm/monster-points.json (already used by reference-packs.cjs)',
    },
    shops: { volamcm: sealed('shengwang-shop-table.json') },
    instances: { volamcm: sealed('instance-table.json') },
    drops: {
      volamcm: 'no drop table is named by the client; drops are decided by the volamcm server',
    },
  };
  fs.writeFileSync(path.join(OUT, 'mapping-report.json'), JSON.stringify(report, null, 1));
  const scenes = report.scenes,
    monsters = report.monsters,
    avatars = report.avatars,
    goodsIcons = report.goodsIcons,
    skillIcons = report.skillIcons;
  console.log(
    `scenes: ids ${scenes.ids.both}/${scenes.ids.volamcmReference} shared (${scenes.ids.pathConflicts.length} path, ${scenes.ids.nameConflicts.length} name conflicts); path names ${scenes.pathNames.both}/${scenes.pathNames.volamcm}`,
  );
  console.log(
    `monsters: ${monsters.both}/${monsters.volamcmReference} cfgIds shared, ${monsters.conflicts.name.length} name, ${monsters.conflicts.model.length} model, ${monsters.conflicts.hp.count} hp conflicts`,
  );
  console.log(
    `avatars: ${avatars.volamcm} named, ${Object.values(avatars.byKind).reduce((total, value) => total + value.inMirror, 0)} also in the mirror`,
  );
  console.log(
    `goods icons: ${goodsIcons.both}/${goodsIcons.volamcm} ids shared, ${goodsIcons.identicalBytes} byte-identical; catalog icons in mirror ${goodsIcons.mctCatalogIconsInMirror}/${goodsIcons.mctCatalogIcons}, in volamcm ${goodsIcons.mctCatalogIconsInVolamcm}`,
  );
  console.log(
    `skill icons: ${skillIcons.both}/${skillIcons.volamcm} ids shared, ${skillIcons.identicalBytes} byte-identical`,
  );
}

if (require.main === module) main();
