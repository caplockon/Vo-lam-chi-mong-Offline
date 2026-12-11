// A character's derived numbers: attributes from level, points, gear and every progression system,
// current HP and mana, movement speed and combat power.
const { definitions } = require('./skill-catalog.cjs');
const itemBuffRules = require('../../combat/item-buffs.cjs');
const { passiveStats } = require('../../combat/skill-stats.cjs');
const combatPower = require('../../combat/combat-power.cjs');

function createPlayerStats({ game }) {
  const status = (role, id) => (role.combat?.effects?.[id]?.until || 0) > Date.now();
  // 53021 and the ám khí status 5001 "Ám Khí Trì" (its 0.7 is a LOCAL value, weapon.cjs) slow walking.
  function movementSpeed(ws) {
    const api = require('../mounts/mounts.cjs');
    return Math.floor(
      (150 + api.bonuses(ws.role)[8]) * (status(ws.role, 53021) || status(ws.role, 5001) ? 0.7 : 1),
    );
  }
  function init(role) {
    game.tasks.init(role);
    game.mounts.init(role);
    game.inventory.init(role);
    game.meridian.init(role);
    // weapon spends r.zhenqi, so it has to see the meridian state first.
    game.weapon.init(role);
    game.dugu.init(role);
    game.dck.init(role);
    game.gl18.init(role);
    game.dantian.init(role);
    game.jingjie.init(role);
    role.points ||= [0, 0, 0, 0];
    role.free ??= 10;
    role.copper ??= 10000;
    role.known ||= {};
    role.combat ||= { cooldowns: {}, castUntil: 0 };
    role.combat.buffs ||= {};
    const starter = definitions.find(
      (definition) =>
        definition.party === role.party && definition.needLevel === 1 && definition.mode === 1,
    );
    role.known[50000] ||= { level: 1, slot: 2 };
    if (starter) role.known[starter.id] ||= { level: 1, slot: 1 };
  }
  function stats(role) {
    init(role);
    const gear = game.inventory.bonuses(role);
    if (status(role, 52005)) gear.atk -= gear.weaponAtk || 0;
    if (status(role, 52004)) gear.def -= gear.armorDef || 0;
    const pet = game.mounts.bonuses(role);
    gear.hp += pet[0];
    gear.atk += pet[3];
    gear.def += pet[4];
    const passive = passiveStats(role);
    passive.mp += pet[1];
    passive.pp += pet[2];
    passive.crit += pet[5];
    passive.dodge += pet[6];
    const meridianAdd = status(role, 58004) ? Array(7).fill(0) : game.meridian.add(role);
    // Công pháp (Dịch Cân Kinh, Độc Cô, Giáng Long), Đan Điền and Cảnh giới use the same
    // [atk,def,crit,dodge,hp,mp,pp] shape as meridian.add; Binh khí reports the equipped bow/flute
    // lines in its own named shape.
    const systems = [
      game.dck.add(role),
      game.dugu.add(role),
      game.gl18.add(role),
      game.dantian.add(role),
      game.jingjie.add(role),
      game.amulet.add(role),
    ].reduce((sum, add) => sum.map((value, i) => value + (add[i] || 0)), Array(7).fill(0));
    const weaponBonus = game.weapon.bonuses(role);
    gear.hp += weaponBonus.hp;
    gear.atk += weaponBonus.atk;
    gear.def += weaponBonus.def;
    passive.mp += weaponBonus.mp;
    passive.pp += weaponBonus.sp;
    passive.crit += weaponBonus.crit;
    // Rèn trang bị: enhancement (stars), gems, opts, innate and ascend on worn gear.
    const equipUp = game.equipUpgrade.bonuses(role);
    gear.atk += equipUp.atk;
    gear.def += equipUp.def;
    gear.hp += equipUp.hp;
    passive.crit += equipUp.crit;
    passive.dodge += equipUp.dodge;
    passive.mp += equipUp.mp;
    passive.pp += equipUp.pp;
    // Base crit/dodge/mp/sp of the worn pieces (real once captured stats reach the catalog).
    passive.crit += gear.crit || 0;
    passive.dodge += gear.dodge || 0;
    passive.mp += gear.mp || 0;
    passive.pp += gear.sp || 0;
    const active = (id) => (role.combat.buffs[id]?.until || 0) > Date.now();
    // Trang bị tổ hợp (S1214, equip-sets.cjs): the five set effects raise the final stats by a percentage.
    return itemBuffRules.modify(
      role,
      game.equipSets.apply(role, {
        hp: Math.floor(
          (1000 +
            (role.level - 1) * 40 +
            gear.hp +
            role.points[3] * 8 +
            passive.hp +
            meridianAdd[4] +
            systems[4]) *
            (active(58002) ? 1.25 : 1),
        ),
        mp:
          500 +
          (role.level - 1) * 10 +
          role.points[3] * 4 +
          passive.mp +
          meridianAdd[5] +
          systems[5],
        pp: 100 + role.points[3] + passive.pp + meridianAdd[6] + systems[6],
        atk: Math.floor(
          (50 +
            (role.level - 1) * 5 +
            gear.atk +
            role.points[0] * 2 +
            passive.atk +
            meridianAdd[0] +
            systems[0]) *
            (active(52008) ? 1 + Math.min(1, (role.known[52008]?.level || 0) * 0.01) : 1) *
            (active(58001) ? 1.5 : 1),
        ),
        def: Math.floor(
          (10 +
            (role.level - 1) * 2 +
            gear.def +
            role.points[1] * 2 +
            passive.def +
            meridianAdd[1] +
            systems[1]) *
            (active(52009) ? 1 + Math.min(1, (role.known[52009]?.level || 0) * 0.01) : 1) *
            (active(58001) ? 0.75 : 1),
        ),
        crit: Math.floor(
          (role.points[2] + passive.crit + meridianAdd[2] + systems[2]) *
            (status(role, 53025) ? 0.8 : 1),
        ),
        dodge: Math.floor(
          (role.points[2] * 2 + passive.dodge + meridianAdd[3] + systems[3]) *
            (status(role, 53023) ? 0.8 : 1) *
            (active(58002) ? 0.75 : 1),
        ),
      }),
    );
  }
  // Lực chiến (combat power): a single rankable number from the same stats() the server computes,
  // weighted by a LOCAL formula (combat-power.cjs). Used by the ranking "Lực chiến" board so the client
  // shows the player's own power and other players' power (inspect). docs/PROTOCOL-LUC-CHIEN.md.
  function power(role) {
    return combatPower.compute(role, stats(role));
  }
  function currentHp(role) {
    return Math.min(stats(role).hp, role.combat.hp ?? stats(role).hp);
  }
  function mana(ws) {
    const max = stats(ws.role).mp,
      now = Date.now();
    const combat = ws.role.combat;
    combat.mp ??= max;
    combat.mpAt ??= now;
    const elapsed = Math.max(0, Math.floor((now - combat.mpAt) / 1000));
    combat.mp = Math.min(max, combat.mp + elapsed * 5);
    combat.mpAt += elapsed * 1000;
    return combat.mp;
  }

  return { status, movementSpeed, init, stats, power, currentHp, mana };
}

module.exports = { createPlayerStats };
