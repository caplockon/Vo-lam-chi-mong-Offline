// Converts volamcm quests into the server quest catalog (schema in server/src/gameplay/quests/tasks.cjs) and
// writes the optional layer resolved-data/volamcm-licensed/tasks.json, with tasks-report.json beside it.
// Both are git-ignored (docs/VOLAMCM-SOURCE.md).
//
// Usage: node server/scripts/volamcm/volamcm-import-tasks.cjs [--input=<file>]
//   default input: raw/<sha>/tables/task-table.json of the latest extraction.
//
// Input rows must already be in the catalog shape (acceptNpc/endNpc objects, objectives[], dialogs[]):
// that is the S 321 TaskInfo layout both games' clients parse. play.volamcm.com ships its own
// task-table.json only inside the sealed table pack (see volamcm-extract.cjs), so its column layout has
// not been seen; rows in any other shape are refused with their keys listed rather than mapped by guess.
//
// A quest is imported only if everything it names exists in this server: both NPCs in their scenes,
// every objective's NPC, monster (spawned in that scene by monsters.cjs), item or horse, every reward
// item, every scene and NPC its {link#...} text points at, and its premise (imported or original).
// Skipping a quest skips the quests that follow it in the chain. Original ids (server/data/quests/tasks.json)
// are never replaced.
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '../../..');
const layer = require('../../src/gameplay/monsters/volamcm-layer.cjs');
const { validate } = require('../../src/gameplay/quests/tasks.cjs');
const read = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));

// What this server actually has, keyed the way quests refer to it.
function serverContext() {
  const sceneDir = path.join(ROOT, 'resolved-data/scene');
  const scenes = new Map(
    fs
      .readdirSync(sceneDir)
      .filter((file) => file.endsWith('.json'))
      .map((file) => read(path.join(sceneDir, file)))
      .map((state) => [state.id, state]),
  );
  const { CollisionMaps } = require('../../src/world/collision.cjs');
  const collision = new CollisionMaps(scenes, path.join(ROOT, 'resolved-data/map'));
  const monsters = new Map();
  for (const id of scenes.keys())
    monsters.set(
      id,
      new Set(
        require('../../src/gameplay/monsters/monsters.cjs')
          .spawns(id, collision.maps.get(id))
          .map((spawn) => spawn.cfgId),
      ),
    );
  return {
    scenes: new Map(
      [...scenes].map(([id, state]) => [id, new Set((state.npcs || []).map((npc) => npc.id))]),
    ),
    monsters,
    items: new Set(
      require('../../src/gameplay/items/inventory.cjs').itemDefinitions.map(
        (itemDefinition) => itemDefinition.id,
      ),
    ),
    horses: new Set(
      Object.keys(read(path.join(ROOT, 'server/data/mounts/mount-models.json'))).map(Number),
    ),
    original: read(path.join(ROOT, 'server/data/quests/tasks.json')),
  };
}

const CATALOG_KEYS = ['id', 'type', 'name', 'acceptNpc', 'endNpc', 'objectives', 'rewards'];
// Reasons a quest cannot run here; empty when it can.
function unresolved(definition, ctx) {
  const why = [];
  const missing = CATALOG_KEYS.filter((key) => definition[key] === undefined);
  if (missing.length)
    return [
      `unknown row format (missing ${missing.join(', ')}; keys: ${Object.keys(definition).slice(0, 12).join(', ')})`,
    ];
  const npcIn = (id, scene, what) => {
    if (scene) {
      if (!ctx.scenes.has(scene)) why.push(`${what}: scene ${scene} not in server`);
      else if (!ctx.scenes.get(scene).has(id)) why.push(`${what}: npc ${id} not in scene ${scene}`);
    } else if (![...ctx.scenes.values()].some((scene) => scene.has(id)))
      why.push(`${what}: npc ${id} not in server`);
  };
  npcIn(definition.acceptNpc?.id, definition.acceptNpc?.sceneId, 'acceptNpc');
  npcIn(definition.endNpc?.id, definition.endNpc?.sceneId, 'endNpc');
  for (const [i, objective] of (definition.objectives || []).entries()) {
    const at = `objective ${i + 1}`;
    if (objective.sceneId && !ctx.scenes.has(objective.sceneId)) {
      why.push(`${at}: scene ${objective.sceneId} not in server`);
      continue;
    }
    if (objective.kind === 1) {
      const where = objective.sceneId
        ? [ctx.monsters.get(objective.sceneId)]
        : [...ctx.monsters.values()];
      if (!where.some((state) => state?.has(objective.id)))
        why.push(
          `${at}: monster ${objective.id} not spawned${objective.sceneId ? ' in scene ' + objective.sceneId : ''}`,
        );
    } else if (objective.kind === 2) npcIn(objective.id, objective.sceneId, at);
    else if (objective.kind === 3 || objective.kind === 9) {
      if (!ctx.items.has(objective.id)) why.push(`${at}: item ${objective.id} not in catalog`);
      if (objective.kind === 3 && objective.drop)
        for (const monster of objective.drop.monsters || [])
          if (![...ctx.monsters.values()].some((s) => s.has(monster)))
            why.push(`${at}: drop monster ${monster} not spawned`);
    } else if (objective.kind === 8) {
      if (!ctx.horses.has(objective.id)) why.push(`${at}: horse ${objective.id} not in server`);
    } else if (objective.kind === 51) why.push(`${at}: recharge objective has no system here`);
    else if ((objective.kind === 52 || objective.kind === 53) && !objective.reach)
      why.push(`${at}: condition ${objective.kind} has no way to progress`);
    else if (objective.reach && !ctx.scenes.has(objective.reach.sceneId))
      why.push(`${at}: reach scene ${objective.reach.sceneId} not in server`);
  }
  for (const reward of definition.rewards || [])
    if (!ctx.items.has(reward.id)) why.push(`reward item ${reward.id} not in catalog`);
  for (const key of ['publishDes', 'unEndDes', 'endDes', 'targetDes']) {
    for (const message of String(definition[key] || '').matchAll(/\{link#([^}]*)\}/g)) {
      const file = Object.fromEntries(
        message[1]
          .split(',')
          .map((peer) => peer.split(':'))
          .filter((peer) => peer.length === 2)
          .map(([key, value]) => [key, Number(value)]),
      );
      if (file.scene && !ctx.scenes.has(file.scene))
        why.push(`${key}: link scene ${file.scene} not in server`);
      // npc:-1 (and 0) is a coordinate-only {link} to a map spot (scene/x/y/dis), not an NPC reference;
      // only a positive npc id names a real NPC to resolve.
      else if (file.npc > 0) npcIn(file.npc, file.scene, `${key} link`);
    }
  }
  if (!why.length) {
    try {
      validate([{ ...definition, premise: 0 }]);
    } catch (error) {
      why.push(error.message);
    }
  }
  return [...new Set(why)];
}

// rows: quests in catalog shape. Returns {tasks, skipped:[{id, name, reasons}]}.
function convert(rows, ctx, source) {
  const originalIds = new Set(ctx.original.map((definition) => definition.id));
  const ok = new Map(),
    skipped = [],
    seen = new Set();
  for (const row of rows) {
    const reasons = seen.has(row.id)
      ? ['duplicate id in input']
      : originalIds.has(row.id)
        ? ['id belongs to an original quest']
        : unresolved(row, ctx);
    seen.add(row.id);
    if (reasons.length) skipped.push({ id: row.id, name: row.name, reasons });
    else ok.set(row.id, { ...row, source });
  }
  // Chains: a quest stays only if its premise is original or imported.
  for (let changed = true; changed;) {
    changed = false;
    for (const definition of ok.values()) {
      if (!definition.premise || originalIds.has(definition.premise) || ok.has(definition.premise))
        continue;
      ok.delete(definition.id);
      changed = true;
      skipped.push({
        id: definition.id,
        name: definition.name,
        reasons: [
          skipped.some((state) => state.id === definition.premise)
            ? `premise ${definition.premise} skipped`
            : `premise ${definition.premise} not in input`,
        ],
      });
    }
  }
  return { tasks: [...ok.values()], skipped };
}

function summarize(skipped) {
  const counts = {};
  for (const state of skipped)
    for (const reason of state.reasons) {
      const key = reason.replace(/\d+/g, '#');
      counts[key] = (counts[key] || 0) + 1;
    }
  return Object.entries(counts)
    .sort((left, right) => right[1] - left[1])
    .map(([reason, count]) => ({ reason, count }));
}

function main() {
  const args = process.argv.slice(2);
  const opt = (count) =>
    args.find((x) => x.startsWith('--' + count + '='))?.slice(count.length + 3);
  const out = layer.dir();
  const latest = fs.existsSync(path.join(out, 'latest.json'))
    ? read(path.join(out, 'latest.json'))
    : null;
  const input = opt('input') || (latest && path.join(out, latest.raw, 'tables/task-table.json'));
  const report = {
    generatedAt: new Date().toISOString(),
    sha: latest?.sha || null,
    input: input ? path.relative(ROOT, input).replace(/\\/g, '/') : null,
  };
  if (!input || !fs.existsSync(input)) {
    const table =
      latest &&
      read(path.join(out, latest.raw, 'inventory.json')).tables.find(
        (table) => table.name === 'task-table.json',
      );
    report.status =
      table?.status === 'sealed'
        ? 'sealed: task-table.json is only in the sealed table pack; nothing imported'
        : 'no input';
    fs.mkdirSync(out, { recursive: true });
    fs.writeFileSync(path.join(out, 'tasks-report.json'), JSON.stringify(report, null, 1));
    console.log(report.status);
    return;
  }
  const raw = read(input),
    rows = Array.isArray(raw) ? raw : raw.tasks;
  if (!Array.isArray(rows)) throw Error('input is neither an array nor {tasks: [...]}');
  const { tasks, skipped } = convert(rows, serverContext(), `volamcm:${latest?.sha || 'unknown'}`);
  fs.writeFileSync(path.join(out, 'tasks.json'), JSON.stringify(tasks, null, 1));
  Object.assign(report, {
    status: 'imported',
    rows: rows.length,
    imported: tasks.length,
    skipped: skipped.length,
    reasons: summarize(skipped),
    skippedQuests: skipped,
  });
  fs.writeFileSync(path.join(out, 'tasks-report.json'), JSON.stringify(report, null, 1));
  console.log(`${tasks.length} imported, ${skipped.length} skipped`);
  for (const reason of report.reasons.slice(0, 10))
    console.log(`  ${reason.count}× ${reason.reason}`);
}

module.exports = { convert, unresolved, serverContext, summarize };
if (require.main === module) main();
