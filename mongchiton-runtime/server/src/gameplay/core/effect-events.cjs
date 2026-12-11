// What a lasting effect does each tick, and what changes when one starts or ends.
const { DUMMY_MAX_HP } = require('./skill-catalog.cjs');
const itemBuffRules = require('../../combat/item-buffs.cjs');
const { writeAttack, FLAG: HIT } = require('../../combat/attack-packet.cjs');

function createEffectEvents({ send, save, world, game }) {
  // One tick of a lasting effect: recovery from items, or damage over time.
  function pulseEffect(entity, effect, elapsed) {
    if (
      itemBuffRules.recover(entity.peer, effect, elapsed, { stats: game.stats, mana: game.mana })
    ) {
      game.sheet(entity.peer);
      game.self(entity.peer);
      game.jump.state(entity.peer);
      send(entity.peer, 212, (writer) =>
        writer
          .i32(entity.peer.role.combat.mp ?? game.stats(entity.peer.role).mp)
          .i32(game.stats(entity.peer.role).mp),
      );
      save();
      return;
    }
    // Damage-over-time on a PLAYER victim (poison 53012, ám khí 5003-5006, etc.): the monster branch
    // below has no actor for a player, so route it through pvp.dot, which respects PK rules. (Bug fix.)
    if (entity.peer) {
      if (
        (effect.perSecond || effect.dps) &&
        game.pvp.dot(entity, effect, elapsed) &&
        effect.anqi
      ) {
        const by = game.online(effect.sourceId);
        if (by) game.weapon.counted(by, 'pvp');
      }
      return;
    }
    const actor = entity.actor;
    if (!actor || actor.hp <= 0) return;
    // Ám khí damage-over-time (weapon.cjs buffSpec): HP per second from the shot, sent as S109 with the
    // DOT flag (the client's landDot) so the tick shows like the original's.
    if (effect.dps) {
      const exact = (effect.fractionalDamage || 0) + (effect.dps * elapsed) / 1000,
        damage = Math.min(actor.hp, Math.floor(exact));
      effect.fractionalDamage = exact - Math.floor(exact);
      if (damage <= 0) return;
      actor.hp -= damage;
      for (const peer of world.observers(entity)) {
        send(peer, 109, (writer) =>
          writeAttack(writer, {
            attacker: effect.sourceId || 0,
            target: entity.id,
            skill: effect.id,
            dmg: damage,
            flags: HIT.DOT,
            hp: actor.hp,
          }),
        );
        send(peer, 110, (writer) =>
          writer
            .u32(entity.id)
            .i32(actor.hp)
            .i32(actor.maxHp || DUMMY_MAX_HP),
        );
      }
      if (actor.hp === 0) {
        const by = game.online(effect.sourceId);
        if (by && effect.anqi && actor.cfgId) game.weapon.counted(by, 'kill');
        game.killed(actor, effect.sourceId || 0);
      }
      save();
      return;
    }
    const exact =
      (effect.fractionalDamage || 0) +
      ((actor.maxHp || DUMMY_MAX_HP) * effect.perSecond * elapsed) / 1000;
    const damage = Math.min(actor.hp, Math.floor(exact));
    effect.fractionalDamage = exact - Math.floor(exact);
    actor.hp -= damage;
    for (const peer of world.observers(entity))
      send(peer, 110, (writer) =>
        writer
          .u32(entity.id)
          .i32(actor.hp)
          .i32(actor.maxHp || DUMMY_MAX_HP),
      );
    if (actor.hp === 0) game.killed(actor, effect.sourceId || 0);
    save();
  }
  function effectChanged(entity) {
    if (entity.peer) {
      const ws = entity.peer;
      ws.role.combat.hp = Math.min(game.currentHp(ws.role), game.stats(ws.role).hp);
      game.mana(ws);
      game.jump.pp(ws);
      game.sheet(ws);
      game.self(ws);
      send(ws, 614, (writer) => writer.u16(game.movementSpeed(ws)));
      game.jump.state(ws);
      save();
    }
  }

  return { pulseEffect, effectChanged };
}

module.exports = { createEffectEvents };
