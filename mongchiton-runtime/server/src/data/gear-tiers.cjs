// The base gear tiers (positions 1-12: weapon, second weapon, clothes, wrists, belt, shoes, hat,
// necklace, ring, bracelet, amulet, cloak). The id spells the slot and the tier: 1 PP T xx, e.g.
// 101511 = position 01, tier 5 (cấp 80). Weapon, clothes, wrists, belt and shoes are sect-bound, so a
// set is picked per character by filtering the pieces with inventory.cjs fits().
const localStats = require('../../data/local-gear-stats.json').positions;

const TIERS = Object.freeze([1, 20, 40, 60, 80, 100, 120]);
const STATS = Object.freeze(['attack', 'defence', 'crit', 'dodge', 'hp', 'mp', 'sp']);
const EQUIPMENT = 2, LAST_BASE_POSITION = 12;

const tierPieces = (defs, level) => defs.filter((d) => d.kind === EQUIPMENT &&
  d.position >= 1 && d.position <= LAST_BASE_POSITION && d.limitGrade === level &&
  Math.floor(d.id / 1000) === 100 + d.position && Math.floor(d.id / 100) % 10 === TIERS.indexOf(level) + 1);

const power = (d) => (d.attack || 0) + (d.defence || 0) + (d.hp || 0) + (d.crit || 0) + (d.dodge || 0);

// One piece per slot, the strongest. Forge-based gear (e.g. publisher prestige equipment) can carry
// zero base power — its strength is in preset stars/opts — so keep the first seen for a slot and only
// replace it when a strictly stronger piece appears, rather than requiring power > 0.
function bySlot(rows) {
  const best = new Map();
  for (const d of rows) {
    const prev = best.get(d.position);
    if (!prev || power(d) > power(prev)) best.set(d.position, d);
  }
  return [...best.values()].sort((a, b) => a.position - b.position);
}

// Gives the LOCAL base stat (data/local-gear-stats.json) to each tier piece that has no stat at all.
// `captured` holds the ids whose definition came from the original server: their zeros are real.
function fillLocalStats(defs, captured = new Set()) {
  const pieces = new Set(TIERS.flatMap((level) => tierPieces(defs, level)));
  return defs.map((d) => {
    const local = localStats[d.position], value = local?.levels[d.limitGrade];
    if (!value || !pieces.has(d) || captured.has(d.id) || STATS.some((k) => d[k] > 0)) return d;
    return { ...d, [local.stat]: value };
  });
}

module.exports = { TIERS, STATS, tierPieces, bySlot, fillLocalStats };
