// Loading and validating the quest catalog, and its wire form.

const fs = require('fs');
const path = require('path');

const catalogFile = path.join(__dirname, '../../../../data/quests/tasks.json');
const KINDS = new Set([1, 2, 3, 8, 9, 51, 52, 53]);
function init(role) {
  return (role.tasks ||= { active: {}, completed: {} });
}
function writeNpc(writer, npcRef = {}) {
  writer
    .i32(npcRef.id || 0)
    .str(npcRef.name || '')
    .i32(npcRef.sceneId || 0)
    .str(npcRef.sceneName || '')
    .i16(npcRef.x || 0)
    .i16(npcRef.y || 0);
}
function writeInfo(writer, quest) {
  writer
    .i32(quest.id)
    .u8(quest.type)
    .str(quest.name)
    .u16(quest.level)
    .u16(quest.upLevel || 0)
    .u16(quest.endLevel || 0)
    .u8(quest.canAbandon ? 1 : 0)
    .i32(quest.premise || 0);
  writeNpc(writer, quest.acceptNpc);
  writeNpc(writer, quest.endNpc);
  writer
    .f64(quest.exp || 0)
    .f64(quest.copper || 0)
    .u8(quest.rewards.length);
  for (const reward of quest.rewards)
    writer
      .i32(reward.id)
      .i32(reward.count)
      .u8(reward.party || 0)
      .str(reward.name || '')
      .i32(reward.icon || 0);
  writer.u8(quest.objectives.length);
  for (const objective of quest.objectives)
    writer
      .u8(objective.kind)
      .i32(objective.id)
      .i32(objective.need)
      .str(objective.name || '')
      .i32(objective.sceneId || 0)
      .str(objective.sceneName || '')
      .i16(objective.x || 0)
      .i16(objective.y || 0);
  for (const key of ['publishDes', 'unEndDes', 'endDes', 'targetDes']) writer.str(quest[key] || '');
  writer.u8((quest.dialogs || []).length);
  for (const dialog of quest.dialogs || []) {
    writer.u8(dialog.type).i32(dialog.npcId).u8(dialog.pages.length);
    for (const page of dialog.pages)
      writer
        .i32(page.speakerId)
        .str(page.speakerName)
        .i32(page.speakerIcon)
        .str(page.text)
        .str(page.reply);
  }
}
// Throws on a catalog the client could not parse or the server could not run.
function validate(defs) {
  if (!Array.isArray(defs)) throw Error('tasks: catalog must be an array');
  const ids = new Set(),
    int = (value, min, max, what) => {
      if (!Number.isInteger(value) || value < min || value > max)
        throw Error(`tasks: ${what} = ${value}`);
    };
  const npc = (npcRef, what) => {
    if (!npcRef || typeof npcRef !== 'object') throw Error(`tasks: ${what} missing`);
    int(npcRef.id, 0, 2 ** 31 - 1, what + '.id');
    int(npcRef.sceneId || 0, 0, 2 ** 31 - 1, what + '.sceneId');
  };
  for (const definition of defs) {
    int(definition.id, 1, 2 ** 31 - 1, 'id');
    if (ids.has(definition.id)) throw Error('tasks: duplicate id ' + definition.id);
    ids.add(definition.id);
    const at = `task ${definition.id}`;
    int(definition.type, 0, 255, at + ' type');
    if (typeof definition.name !== 'string') throw Error(at + ': name');
    for (const key of ['level', 'upLevel', 'endLevel'])
      int(definition[key] || 0, 0, 65535, `${at} ${key}`);
    int(definition.premise || 0, 0, 2 ** 31 - 1, at + ' premise');
    npc(definition.acceptNpc, at + ' acceptNpc');
    npc(definition.endNpc, at + ' endNpc');
    if (!Array.isArray(definition.rewards) || definition.rewards.length > 255)
      throw Error(at + ': rewards');
    for (const reward of definition.rewards) {
      int(reward.id, 1, 2 ** 31 - 1, at + ' reward id');
      int(reward.count, 1, 2 ** 31 - 1, at + ' reward count');
    }
    if (!Array.isArray(definition.objectives) || definition.objectives.length > 255)
      throw Error(at + ': objectives');
    for (const objective of definition.objectives) {
      if (!KINDS.has(objective.kind))
        throw Error(`${at}: objective kind ${objective.kind} is not one the client knows`);
      int(objective.id, 0, 2 ** 31 - 1, at + ' objective id');
      int(objective.need, 1, 2 ** 31 - 1, at + ' objective need');
    }
    for (const dialog of definition.dialogs || []) {
      if (![1, 2, 3].includes(dialog.type)) throw Error(`${at}: dialog type ${dialog.type}`);
      if (!Array.isArray(dialog.pages)) throw Error(at + ': dialog pages');
    }
    if (definition.repeat !== undefined && definition.repeat !== 'daily')
      throw Error(`${at}: repeat ${definition.repeat}`);
  }
  for (const definition of defs)
    if (definition.premise && !ids.has(definition.premise))
      throw Error(
        `tasks: task ${definition.id} premise ${definition.premise} is not in the catalog`,
      );
  return defs;
}
// server/data/quests/tasks.json plus the optional volamcm layer (resolved-data/volamcm-licensed/tasks.json,
// built by scripts/volamcm/volamcm-import-tasks.cjs). The original catalog wins every id; a layer quest that
// does not validate, repeats an id, or whose premise is missing is dropped, and so is its chain.
function loadCatalog(layer = require('../../monsters/volamcm-layer.cjs').read('tasks.json')) {
  const base = fs.existsSync(catalogFile) ? JSON.parse(fs.readFileSync(catalogFile)) : [];
  if (!Array.isArray(layer)) return base;
  const ids = new Set(base.map((quest) => quest.id));
  let extra = layer.filter((quest) => {
    try {
      validate([{ ...quest, premise: 0 }]);
    } catch {
      return false;
    }
    return !ids.has(quest.id) && (ids.add(quest.id), true);
  });
  for (let previousLength = -1; previousLength !== extra.length;) {
    previousLength = extra.length;
    const have = new Set([...base, ...extra].map((quest) => quest.id));
    extra = extra.filter((quest) => !quest.premise || have.has(quest.premise));
  }
  return [...base, ...extra];
}

module.exports = { KINDS, init, writeInfo, validate, loadCatalog };
