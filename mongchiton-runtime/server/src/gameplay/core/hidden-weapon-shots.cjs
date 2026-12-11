// Ám khí riding an attack: its extra targets, damage, status effects and kill counters.
const { DUMMY_MAX_HP } = require('./skill-catalog.cjs');
const { writeAttack } = require('../../combat/attack-packet.cjs');

function createHiddenWeaponShots({ dummies, where, game }) {
  // Ám khí rides every attack its owner lands (weapon.fire): S792, then one S109 + S110 per target
  // with the row's skill id (2001-2028), its status effects, and the kill counters of achievements
  // 61/62. Guards and training dummies are never picked as extra targets.
  function anqiProc(ws, primary) {
    const role = ws.role,
      visible = (candidate) =>
        !!candidate?.entity && (!ws.entity?.visible || ws.entity.visible.has(candidate.entity));
    const monsters = [...(dummies.get(where(ws))?.values() || [])].filter(
      (monster) =>
        monster.cfgId &&
        ![2456, 2457].includes(monster.cfgId) &&
        !monster.respawning &&
        visible(monster),
    );
    const main = primary?.player ? game.pvp.victim(ws, primary.id) : primary;
    const shot = game.weapon.fire(ws, {
      atk: game.stats(role).atk,
      primary: main && visible(main) ? main : null,
      others: [...monsters, ...game.pvp.candidates(ws)],
    });
    if (!shot) return;
    for (const target of shot.targets) {
      if (target.player) {
        if (!game.pvp.hit(ws, target.player, shot.damage, shot.skill, { pure: true })) continue;
        if (game.currentHp(target.player.role) === 0) game.weapon.counted(ws, 'pvp');
        else for (const buff of shot.buffs) game.effects.apply(target.entity, buff);
        continue;
      }
      if (target.hp <= 0 || target.respawning) continue;
      game.monsterAI.engage(target, ws);
      const damage = Math.min(target.hp, shot.damage);
      target.hp -= damage;
      game.broadcast(target, 109, (writer) =>
        writeAttack(writer, {
          attacker: role.id,
          target: target.id,
          skill: shot.skill,
          dmg: damage,
          hp: target.hp,
        }),
      );
      game.broadcast(target, 110, (writer) =>
        writer
          .u32(target.id)
          .i32(target.hp)
          .i32(target.maxHp || DUMMY_MAX_HP),
      );
      if (target.hp === 0) {
        if (target.cfgId) game.weapon.counted(ws, 'kill');
        game.killed(target, role.id);
      } else for (const buff of shot.buffs) game.effects.apply(target.entity, buff);
    }
  }

  return { anqiProc };
}

module.exports = { createHiddenWeaponShots };
