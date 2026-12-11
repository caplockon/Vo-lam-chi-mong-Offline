// What worn gear and mount gear add to the character.
const { defById } = require('./catalog.cjs');

function createGearStats({}) {
  function bonuses(role) {
    // Base stats of the worn pieces. crit/dodge/mp/sp were always on the definition (S240) but only
    // matter now that real base stats reach the catalog (captured layer, docs/ITEM-STATS-CAPTURE.md).
    const result = {
      atk: 0,
      def: 0,
      hp: 0,
      crit: 0,
      dodge: 0,
      mp: 0,
      sp: 0,
      weaponAtk: 0,
      armorDef: 0,
    };
    for (const item of role.inventory.slots.filter((item) => item.slot < 100)) {
      const definition = defById.get(item.id);
      if (definition?.position === item.slot) {
        result.atk += definition.attack || 0;
        result.def += definition.defence || 0;
        result.hp += definition.hp || 0;
        result.crit += definition.crit || 0;
        result.dodge += definition.dodge || 0;
        result.mp += definition.mp || 0;
        result.sp += definition.sp || 0;
        if (definition.position === 1) result.weaponAtk += definition.attack || 0;
        else result.armorDef += definition.defence || 0;
      }
    }
    return result;
  }
  function mountBonuses(mount) {
    const out = Array(9).fill(0);
    for (const item of mount.gear || []) {
      const definition = defById.get(item.id);
      if (!definition) continue;
      for (const [i, key] of [
        [0, 'hp'],
        [1, 'mp'],
        [2, 'sp'],
        [3, 'attack'],
        [4, 'defence'],
        [5, 'crit'],
        [6, 'dodge'],
        [8, 'moveSpeed'],
        [7, 'attackSpeed'],
      ])
        out[i] += definition[key] || 0;
    }
    return out;
  }

  return { bonuses, mountBonuses };
}

module.exports = { createGearStats };
