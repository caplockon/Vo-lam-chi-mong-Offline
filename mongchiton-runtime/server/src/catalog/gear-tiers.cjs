// The base gear tiers (positions 1-12: weapon, second weapon, clothes, wrists, belt, shoes, hat,
// necklace, ring, bracelet, amulet, cloak). The id spells the slot and the tier: 1 PP T xx, e.g.
// 101511 = position 01, tier 5 (cấp 80). Weapon, clothes, wrists, belt and shoes are sect-bound, so a
// set is picked per character by filtering the pieces with inventory.cjs fits().
const localStats = require('../../data/items/local-gear-stats.json').positions;

const TIERS = Object.freeze([1, 20, 40, 60, 80, 100, 120]);
const STATS = Object.freeze(['attack', 'defence', 'crit', 'dodge', 'hp', 'mp', 'sp']);
const EQUIPMENT = 2,
  LAST_BASE_POSITION = 12;

const tierPieces = (defs, level) =>
  defs.filter(
    (definition) =>
      definition.kind === EQUIPMENT &&
      definition.position >= 1 &&
      definition.position <= LAST_BASE_POSITION &&
      definition.limitGrade === level &&
      Math.floor(definition.id / 1000) === 100 + definition.position &&
      Math.floor(definition.id / 100) % 10 === TIERS.indexOf(level) + 1,
  );

const power = (definition) =>
  (definition.attack || 0) +
  (definition.defence || 0) +
  (definition.hp || 0) +
  (definition.crit || 0) +
  (definition.dodge || 0);

// One piece per slot, the strongest. Forge-based gear (e.g. publisher prestige equipment) can carry
// zero base power — its strength is in preset stars/opts — so keep the first seen for a slot and only
// replace it when a strictly stronger piece appears, rather than requiring power > 0.
function bySlot(rows) {
  const best = new Map();
  for (const row of rows) {
    const prev = best.get(row.position);
    if (!prev || power(row) > power(prev)) best.set(row.position, row);
  }
  return [...best.values()].sort((left, right) => left.position - right.position);
}

// Gives the LOCAL base stat (data/items/local-gear-stats.json) to each tier piece that has no stat at all.
// `captured` holds the ids whose definition came from the original server: their zeros are real.
function fillLocalStats(defs, captured = new Set()) {
  const pieces = new Set(TIERS.flatMap((level) => tierPieces(defs, level)));
  return defs.map((definition) => {
    const local = localStats[definition.position],
      value = local?.levels[definition.limitGrade];
    if (
      !value ||
      !pieces.has(definition) ||
      captured.has(definition.id) ||
      STATS.some((key) => definition[key] > 0)
    )
      return definition;
    return { ...definition, [local.stat]: value };
  });
}

module.exports = { TIERS, STATS, tierPieces, bySlot, fillLocalStats };
