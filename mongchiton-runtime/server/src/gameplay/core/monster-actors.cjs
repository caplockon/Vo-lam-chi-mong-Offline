// Monsters of a place: spawning them when the first player arrives, and what their death gives.
const { DUMMY_MAX_HP } = require('./skill-catalog.cjs');
const { reward } = require('../character/progression.cjs');
const itemBuffRules = require('../../combat/item-buffs.cjs');

function createMonsterActors({
  send,
  clients,
  save,
  world,
  collision,
  scenes,
  trainingDummy,
  dummies,
  where,
  game,
}) {
  function killed(actor, killer) {
    if (actor.respawning) return;
    actor.respawning = true;
    game.effects.clear(actor.entity);
    broadcast(actor, 111, (writer) => writer.u32(actor.id).u32(killer));
    if (actor.exp) {
      const ws = [...clients].find(
        (peer) => peer.ready && peer.role?.id === killer && peer.role.scene === actor.entity.scene,
      );
      if (ws) {
        game.combo.kill(ws, actor.id);
        game.tasks.event(ws, 1, actor.cfgId || actor.id, actor.entity.scene);
        game.mounts.gain(ws, require('../../../data/mounts/mount-rules.json').killExp);
        const gainedExp = actor.exp * itemBuffRules.expMultiplier(ws.role);
        const levels = reward(ws.role, gainedExp, actor.copper);
        if (levels) {
          ws.role.combat.hp = game.stats(ws.role).hp;
          ws.role.combat.mp = game.stats(ws.role).mp;
          game.state(ws);
        }
        game.sheet(ws);
        game.self(ws);
        game.notice(
          ws,
          `Hạ ${actor.name}: +${gainedExp} EXP, +${actor.copper} đồng.${levels ? ` Đạt cấp ${ws.role.level}, +${levels * 5} điểm tiềm năng!` : ''}`,
        );
        game.drops.killed(ws, actor);
        save();
      }
    }
    game.activity.killed(actor, killer);
    if (actor.arenaBot) {
      game.arena.botDown(actor, killer);
      return;
    }
    if (actor.dungeon !== undefined) {
      game.instances.killed(actor);
      return;
    }
    const timer = setTimeout(() => {
      // The client removes monster corpses after 3 seconds. S115 only revives
      // an entity still in its cache, so respawn needs a full AOI leave/enter.
      world.remove(actor.entity);
      actor.hp = actor.maxHp || DUMMY_MAX_HP;
      actor.respawning = false;
      actor.ai = null;
      actor.x = actor.spawnX;
      actor.y = actor.spawnY;
      actor.entity.x = actor.x;
      actor.entity.y = actor.y;
      world.add(actor.entity);
    }, 5000);
    timer.unref();
  }

  function broadcast(actor, id, callback) {
    if (!actor) return;
    for (const ws of world.observers(actor.entity)) send(ws, id, callback);
  }
  function dummy(ws) {
    const role = ws.role,
      place = where(ws);
    if (dummies.has(place)) return;
    const actors = new Map();
    dummies.set(place, actors);
    function spawn(actor) {
      actor.spawnX = actor.x;
      actor.spawnY = actor.y;
      actor.hp = actor.maxHp;
      if (place !== role.scene) actor.dungeon = place;
      actor.entity = {
        id: actor.id,
        actor: actor,
        scene: role.scene,
        place,
        x: actor.x,
        y: actor.y,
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
      actors.set(actor.id, actor);
      world.add(actor.entity);
    }
    if (role.scene === 20001 && trainingDummy)
      spawn({ id: 500001, x: 91, y: 94, name: 'Mộc Nhân Luyện Công', maxHp: DUMMY_MAX_HP });
    const scene = scenes.get(role.scene),
      grid = collision?.maps?.get(role.scene);
    if (!scene || !grid) return;
    // A dungeon floor without verified monsters borrows them from another floor (instances.cjs, LOCAL).
    for (const row of (place !== role.scene && game.instances.spawns(role.scene)) ||
      require('../monsters/monsters.cjs').spawns(role.scene, grid))
      spawn(row);
  }

  return { killed, broadcast, dummy };
}

module.exports = { createMonsterActors };
