// Builds the combat engine: combo, effects, skill runtime, jump, monster AI, auto play and death.
const { definitions, byId } = require('../core/skill-catalog.cjs');
const { Effects } = require('../../combat/effects.cjs');
const { SkillRuntime } = require('../../combat/skill-runtime.cjs');
const { writeAttack } = require('../../combat/attack-packet.cjs');

function createCombatSystems({
  send,
  clients,
  save,
  world,
  collision,
  transfer,
  landing,
  dummies,
  where,
  game,
}) {
  /*@parts*/
  const combo = require('../../combat/pve-combo.cjs').createCombo({
    send,
    changed: (ws) => {
      game.showLook(ws);
    },
  });
  const effects = new Effects({
    send,
    world,
    onPulse: game.pulseEffect,
    onChange: game.effectChanged,
  });
  const runtime = new SkillRuntime({
    effects,
    definitions: byId,
    knock: (caster, target, distance) => {
      const dx = Math.sign(target.x - caster.x),
        dy = Math.sign(target.y - caster.y);
      const x = target.x + dx * distance,
        y = target.y + dy * distance;
      if ((!dx && !dy) || !collision?.canStep(target.scene, target.x, target.y, x, y)) return false;
      world.move(target, x, y);
      if (target.actor) {
        target.actor.x = x;
        target.actor.y = y;
      }
      if (target.peer) {
        target.peer.role.x = x;
        target.peer.role.y = y;
        save();
      }
      for (const peer of world.observers(target))
        send(peer, 217, (writer) => writer.u32(target.id).i16(x).i16(y).u8(0));
      return true;
    },
  });
  const jump = new (require('../../movement/jump.cjs').Jump)({
    send,
    world,
    collision,
    stats: game.stats,
    effects,
    save,
    speed: game.movementSpeed,
  });

  const online = (id) =>
    id ? [...clients].find((client) => client.ready && client.role?.id === id) : undefined;
  const monsterAI = require('../monsters/monster-ai.cjs')({
    world,
    collision,
    effects,
    send,
    alive: (ws) => game.currentHp(ws.role) > 0,
    hurt: (ws, actor) => {
      if (jump.flying(ws)) return;
      const damage = Math.max(
        1,
        Math.floor(12 + (actor.level || 1) * 3 - game.stats(ws.role).def * 0.2),
      );
      const before = game.currentHp(ws.role),
        hp = Math.max(0, before - damage);
      ws.role.combat.hp = hp;
      ws.role.combat.inCombatUntil = Date.now() + 10000;
      for (const peer of world.observers(ws.entity)) {
        send(peer, 109, (writer) =>
          writeAttack(writer, {
            attacker: actor.id,
            target: ws.role.id,
            skill: 50000,
            dmg: before - hp,
            hp,
          }),
        );
        send(peer, 110, (writer) => writer.u32(ws.role.id).i32(hp).i32(game.stats(ws.role).hp));
        if (hp === 0) send(peer, 111, (writer) => writer.u32(ws.role.id).u32(actor.id));
      }
      if (hp === 0) {
        auto.stop(ws);
        game.meditation.stop(ws);
        death.died(ws, { id: actor.id, name: actor.name });
      }
      game.self(ws);
      game.resources(ws);
      save();
    },
  });

  const auto = require('../character/auto-play.cjs').createAuto({
    send,
    save,
    definitions,
    targets: (ws) => {
      return [...(dummies.get(where(ws))?.values() || [])].filter(
        (actor) =>
          !actor.respawning && (!ws.entity?.visible || ws.entity.visible.has(actor.entity)),
      );
    },
    cast: (ws, id, body) => {
      const ok = game.handle(ws, id, body);
      const skill = ws.role.autoConfig?.mountSkill;
      if (id === 200 && skill > 0) {
        const packet = Buffer.alloc(4);
        packet.writeInt32BE(skill);
        game.mounts.handle(ws, 2080, packet);
      }
      return ok;
    },
    mana: game.mana,
    needsHealing: (ws) => game.currentHp(ws.role) < game.stats(ws.role).hp,
    supply: game.supply,
    loot: (ws, config, activity, time) => game.drops.autoPick(ws, config, activity, time),
  });
  const death = require('../../combat/death.cjs')({
    send,
    world,
    stats: game.stats,
    save,
    landing,
    notice: game.notice,
    transfer: (ws, scene) => transfer?.(ws, scene),
    stay: (ws) => game.arena.inArena(ws) || game.duel.inDuel(ws),
    refresh: (ws, bag) => {
      game.self(ws);
      game.sheet(ws);
      game.resources(ws);
      if (bag) game.inventory.snapshot(ws);
    },
  });

  return { combo, effects, runtime, jump, online, monsterAI, auto, death };
}

module.exports = { createCombatSystems };
