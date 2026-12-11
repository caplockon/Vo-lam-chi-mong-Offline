// Quái theo nhiệm vụ (quest spawns). When a player holds a kill (kind 1) or collect (kind 3, with a
// `drop.monsters` source) objective whose target monster is NOT already live on the current scene,
// spawn that monster next to the player on a walkable tile, visible to that player only, and clean it
// up when the quest ends, is handed in, the player leaves the scene, or logs out.
//
// This is NOT a wire feature — the client has no quest-spawn packet. It reuses the ordinary monster
// actor (the same S103 row and combat path gameplay.dummy uses), so killing a quest spawn progresses
// the quest and rolls its drop through the EXISTING pipeline (gameplay.killed → tasks.event → drops):
// nothing new is added to the kill path.
//
// Data fidelity: only monsters with captured data (name/model/maxHp from resolved-data/
// original-monsters.json) are ever spawned. A target with no verified data is skipped (reported).
// Per-player visibility uses the entity.private field added to world.cjs (an entity with
// `private` set to a player entity is shown to that observer alone), so normal spawning, AOI and the
// entity.place dungeon model are untouched. See docs/PROTOCOL-QUEST-SPAWNS.md.
const DEFAULT_VERIFY = (() => {
  const orig = require('../../../../resolved-data/original-monsters.json');
  const byCfg = new Map();
  for (const row of Object.values(orig.scenes).flat())
    if (row.cfgId && row.model > 0 && row.maxHp > 0 && !byCfg.has(row.cfgId))
      byCfg.set(row.cfgId, {
        cfgId: row.cfgId,
        name: row.name,
        level: row.level || 1,
        model: row.model,
        maxHp: row.maxHp,
        direction: row.direction || 0,
      });
  // Fallback for quest-target monsters with no captured open-world data — the elite/instance variants
  // that neither the training catalog nor volamcm place in the field, so they never spawn naturally and
  // their quests could be accepted but never finished. Take name/model/HP from the operator-supplied
  // play.volamcm.com reference models (resolved-data/volamcm/monster-models.json; provenance kept in
  // its source.json), and the level from the quest that targets the monster (tasks.json kind-1
  // objectives). Only the spawn position is local. Absent on a bare checkout → original coverage only.
  try {
    const models = require('../../../../resolved-data/volamcm/monster-models.json');
    const questLevel = new Map();
    for (const quest of require('../../../data/quests/tasks.json'))
      for (const objective of quest.objectives || [])
        if (objective.kind === 1 && objective.id && !questLevel.has(objective.id))
          questLevel.set(objective.id, quest.level || quest.endLevel || 1);
    for (const [key, model] of Object.entries(models)) {
      const cfgId = Number(key);
      if (byCfg.has(cfgId) || !model || !(model.avatarId > 0) || !(model.hp > 0)) continue;
      byCfg.set(cfgId, {
        cfgId,
        name: model.name || 'Quái ' + cfgId,
        level: questLevel.get(cfgId) || 1,
        model: model.avatarId,
        maxHp: model.hp,
        direction: 0,
        modelSource: 'play.volamcm.com',
      });
    }
  } catch {
    /* volamcm reference models absent: original-monsters coverage still applies */
  }
  return (cfgId) => byCfg.get(cfgId) || null;
})();
const FIRST_ID = 1_800_000_000,
  LAST_ID = 1_899_999_999;

module.exports = function questSpawns({
  send,
  world,
  collision,
  save = () => {},
  actors,
  placeKey,
  definitions = [],
  verify = DEFAULT_VERIFY,
  rewards = require('../monsters/monsters.cjs').rewards,
  effects = null,
  now = Date.now,
}) {
  const byId = new Map(definitions.map((definition) => [definition.id, definition]));
  const removed = []; // despawned entities to re-sweep if a respawn timer re-adds them
  const NONE = Object.freeze({}); // a private marker no observer can ever equal
  let nextId = FIRST_ID;
  const held = (role, id) =>
    (role.inventory?.slots || [])
      .filter((item) => item.id === id && item.slot >= 100)
      .reduce((total, item) => total + item.count, 0);

  // The cfgIds this player still needs a monster for, gated to the current scene like the objective is.
  function wanted(ws) {
    const role = ws.role,
      active = role.tasks?.active || {},
      out = new Map();
    for (const [tid, entry] of Object.entries(active)) {
      const quest = byId.get(Number(tid));
      if (!quest) continue;
      quest.objectives.forEach((objective, i) => {
        if (objective.sceneId && objective.sceneId !== role.scene) return;
        if (objective.kind === 1) {
          if ((entry.counts?.[i] || 0) < objective.need) out.set(objective.id, objective);
        } else if (objective.kind === 3 && objective.drop?.monsters?.length) {
          if (held(role, objective.id) < objective.need)
            for (const monster of objective.drop.monsters) out.set(monster, objective);
        }
      });
    }
    return out;
  }
  // A quest spawn is only needed when the target is not already a normal (non-quest) live monster here.
  function normallyPresent(key, cfgId) {
    for (const actor of actors(key)?.values() || [])
      if (actor.cfgId === cfgId && !actor.questOwner) return true;
    return false;
  }
  function freeTile(scene, x, y) {
    const grid = collision?.maps?.get(scene);
    if (!grid) return null;
    const taken = new Set(
      [...(actors(scene)?.values() || [])].map((actor) => actor.x + ':' + actor.y),
    );
    for (let radius = 1; radius <= 7; radius++)
      for (let dy = -radius; dy <= radius; dy++)
        for (let dx = -radius; dx <= radius; dx++) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) !== radius) continue;
          const px = x + dx,
            py = y + dy;
          if (px < 1 || py < 1 || px >= grid.w - 1 || py >= grid.h - 1) continue;
          if (grid.solid(px, py) || taken.has(px + ':' + py)) continue;
          return { x: px, y: py };
        }
    return null;
  }
  function allocId(key) {
    for (let i = 0; i < LAST_ID - FIRST_ID; i++) {
      const id = nextId;
      nextId = nextId >= LAST_ID ? FIRST_ID : nextId + 1;
      if (!actors(key)?.has(id) && !world.instances?.get(key)?.entities.has(id)) return id;
    }
    return nextId++;
  }
  function spawnOne(ws, cfgId) {
    const key = placeKey(ws),
      role = ws.role,
      template = verify(cfgId);
    if (!template) return null; // no verified data → skip (reported)
    const map = actors(key);
    if (!map) return null;
    const spot = freeTile(role.scene, role.x, role.y);
    if (!spot) return null;
    const actor = rewards({ ...template, x: spot.x, y: spot.y, placement: 'quest-spawn' });
    actor.id = allocId(key);
    actor.spawnX = spot.x;
    actor.spawnY = spot.y;
    actor.hp = actor.maxHp;
    actor.questOwner = ws;
    actor.entity = {
      id: actor.id,
      actor: actor,
      scene: role.scene,
      place: key,
      x: spot.x,
      y: spot.y,
      private: ws.entity,
      write: (writer) =>
        writer
          .u32(actor.id)
          .u8(3)
          .str(actor.name)
          .i32(actor.cfgId || 0)
          .i32(actor.model || 143)
          .u8(0)
          .u16(actor.level ?? 1)
          .i16(actor.x)
          .i16(actor.y)
          .u8(actor.direction || 0)
          .i32(actor.hp)
          .i32(actor.maxHp)
          .u8(actor.hp <= 0 ? 1 : 0)
          .u8(0)
          .u16(0),
    };
    map.set(actor.id, actor);
    world.add(actor.entity);
    return actor;
  }
  function despawn(monster) {
    const key = monster.entity.place;
    actors(key)?.delete(monster.id);
    effects?.clear?.(monster.entity);
    monster.entity.private = NONE; // a respawn timer re-add stays invisible to everyone
    try {
      world.remove(monster.entity);
    } catch {
      /* already gone */
    }
    removed.push({ m: monster, until: now() + 7000 });
  }

  function reconcile(ws) {
    if (!ws.ready || !ws.role || !ws.entity) {
      clear(ws);
      return;
    }
    const key = placeKey(ws),
      mobs = (ws.questMobs ||= new Map()),
      need = wanted(ws);
    // Drop spawns that are no longer wanted, in a different place, or whose owner entity changed.
    for (const [cfgId, monster] of [...mobs]) {
      if (!need.has(cfgId) || monster.entity.place !== key || normallyPresent(key, cfgId)) {
        despawn(monster);
        mobs.delete(cfgId);
      } else monster.entity.private = ws.entity; // keep bound to the current player entity
    }
    for (const cfgId of need.keys()) {
      if (mobs.has(cfgId) || normallyPresent(key, cfgId)) continue;
      const monster = spawnOne(ws, cfgId);
      if (monster) mobs.set(cfgId, monster);
    }
  }
  function clear(ws) {
    for (const questMob of ws.questMobs?.values() || []) despawn(questMob);
    ws.questMobs?.clear();
  }
  // If a death-respawn timer in gameplay re-adds a despawned quest mob, take it back out.
  function sweep() {
    const currentTime = now();
    for (let i = removed.length - 1; i >= 0; i--) {
      const { m: removedMonster, until } = removed[i];
      const inst = world.instances?.get(removedMonster.entity.place);
      if (inst?.entities.get(removedMonster.entity.id) === removedMonster.entity) {
        try {
          world.remove(removedMonster.entity);
        } catch {
          /* */
        }
      }
      if (currentTime >= until) removed.splice(i, 1);
    }
  }
  function tick(ws) {
    reconcile(ws);
    sweep();
  }
  function logout(ws) {
    clear(ws);
    sweep();
  }

  return { tick, logout, reconcile, clear, wanted, spawnOne, despawn, mobs: (ws) => ws.questMobs };
};
// The default monster-template lookup (captured data + play.volamcm.com reference-model fallback),
// exposed so tests can assert coverage of quest-only monsters.
module.exports.DEFAULT_VERIFY = DEFAULT_VERIFY;
