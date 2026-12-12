// Gem ids and what they give. Gems are real catalog items 6N0x: N is the loại (tier, 1-6) and x the
// type (1 Hồng Ngọc ... 6 Hắc Noãn). equip-upgrade.json `gems.catalog` lists the loại-1 gems; a higher
// loại keeps that type and scales its val by `gems.tierScale` (LOCAL). Loại 7 (67xx) and Cấp 10 (68xx)
// gems are not covered: the gem window names loại 6 the highest tier.
const { cfg } = require('./constants.cjs');

const GEM_SERIES = 60; // id / 100 of the loại-0 row: 6101 / 100 = 61 is loại 1
const TIER_STEP = 100; // the same gem one loại up: 6101 -> 6201
const maxTier = cfg.gems.tierScale.length;

const firstTierId = (id) => (GEM_SERIES + 1) * TIER_STEP + (id % TIER_STEP);

// The loại of a gem id, or 0 when the id is not a covered gem.
function tierOf(id) {
  if (!Number.isInteger(id)) return 0;
  const tier = Math.floor(id / TIER_STEP) - GEM_SERIES;
  const base = cfg.gems.catalog[String(firstTierId(id))];
  return tier >= 1 && tier <= maxTier && base ? tier : 0;
}

// { type, val, name } of a covered gem, or undefined.
function gemInfo(id) {
  const tier = tierOf(id);
  if (!tier) return undefined;
  const base = cfg.gems.catalog[String(firstTierId(id))];
  const name = tier === 1 ? base.name : `${base.name} (loại ${tier})`;
  return { type: base.type, val: base.val * cfg.gems.tierScale[tier - 1], name };
}

// The gem one loại up, or 0 at the top tier or for an id that is not a gem.
function nextGem(id) {
  const tier = tierOf(id);
  return tier && tier < maxTier ? id + TIER_STEP : 0;
}

module.exports = { tierOf, gemInfo, nextGem, maxTier };
