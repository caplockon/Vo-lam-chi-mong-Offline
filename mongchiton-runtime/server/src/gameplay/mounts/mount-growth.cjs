const rules = require('../../../data/mounts/mount-rules.json'),
  models = require('../../../data/mounts/mount-models.json');
const samples = require('../../../data/mounts/mount-stat-samples.json').samples;
function prepare(mount) {
  mount.quality ??= 0;
  mount.grade ??= 1;
  mount.exp ??= 0;
  mount.savvy ??= 0;
  mount.pots ??= [0, 0, 0, 0];
  mount.extra ??= [0, 0, 0, 0];
  mount.apt ??= [0, 0, 0, 0];
  mount.skills ??= [];
  if (!mount.statVersion) {
    const matching = samples.filter((sample) => sample.horseId === mount.horseId),
      pool = matching.length ? matching : samples.filter((sample) => sample.horseId === 12111);
    const sample = pool[Math.floor(Math.random() * pool.length)];
    const oldPots = mount.pots.slice(),
      oldSavvy = mount.savvy;
    mount.statBase = {
      horseId: sample.horseId,
      adds: sample.adds.slice(),
      dreams: sample.dreams.slice(),
      dream: sample.dream,
      pots: sample.pots.map((pot) => pot.now),
      savvy: sample.savvy,
      grade: sample.grade,
      quality: sample.quality,
      expMax: sample.expMax,
      cost: sample.cost,
      useLevel: sample.useLevel,
    };
    mount.pots = sample.pots.map((pot, i) => pot.now + oldPots[i]);
    mount.potMax = sample.pots.map((pot) => pot.max);
    mount.savvy = sample.savvy + oldSavvy;
    mount.quality = Math.max(mount.quality, sample.quality);
    mount.dream ??= sample.dream;
    mount.dreamSavvy = sample.dreamSavvy;
    mount.dreamSkill = sample.dreamSkill;
    mount.dreamPot = sample.dreamPot;
    mount.icon = sample.icon;
    if (!mount.skillVersion && !mount.skills.length) mount.skills = sample.skills.slice();
    mount.statVersion = 1;
  }
  if (!mount.statBase.dreams) {
    const sample =
      samples.find(
        (sample) =>
          sample.horseId === mount.statBase.horseId && sample.savvy === mount.statBase.savvy,
      ) ||
      samples.find((sample) => sample.horseId === mount.statBase.horseId) ||
      samples[0];
    mount.statBase.dreams = sample.dreams.slice();
    mount.statBase.dream = sample.dream;
  }
  if (!mount.skillVersion) {
    if (!mount.skills.length) mount.skills = [55002];
    mount.skillVersion = 1;
  }
  mount.dream ??= 0;
  mount.spirit ??= 0;
  mount.made ??= 0;
  mount.gear ??= [];
  mount.cooldowns ??= {};
  return mount;
}
function expMax(mount) {
  prepare(mount);
  return mount.statBase.expMax * mount.grade;
}
function gain(mount, amount) {
  prepare(mount);
  mount.exp += amount;
  while (mount.grade < rules.maxGrade && mount.exp >= expMax(mount)) {
    mount.exp -= expMax(mount);
    mount.grade++;
  }
  if (mount.grade >= rules.maxGrade) mount.exp = 0;
}
// Preserve observed base bonuses; incremental growth remains local balance.
function baseValues(mount) {
  prepare(mount);
  const base = mount.statBase,
    totals = mount.pots.map(
      (pot, i) => Math.max(0, pot - base.pots[i]) + mount.extra[i] + mount.apt[i],
    ),
    grade = Math.max(0, mount.grade - base.grade);
  const delta = [
    grade * 10 + totals[3] * 2,
    totals[3],
    Math.floor(totals[3] / 2),
    grade * 2 + totals[0],
    grade + totals[1],
    Math.floor(totals[2] / 4),
    Math.floor(totals[2] / 2),
    0,
    0,
  ];
  const factor =
    (1 + Math.max(0, mount.quality - base.quality) * 0.25) *
    (1 + Math.max(0, mount.savvy - base.savvy) / 100) *
    (mount.spirit === 100 ? 1.1 : 1);
  // Species and tier round up, so even a level-1 mount with tiny values shows each step.
  const typeFactor = advanceFactor(mount);
  // Movement comes from the current breed, never the captured fallback sample.
  // Quality/aptitude multipliers do not replace the breed's movement entry.
  return base.adds.map((add, i) =>
    i === 8
      ? (models[mount.horseId]?.[2] ?? add)
      : Math.ceil(Math.floor((add + delta[i]) * factor) * typeFactor),
  );
}
function dreamValues(mount) {
  const vals = baseValues(mount),
    statBase = mount.statBase;
  return vals.map((value, i) =>
    Math.max(
      0,
      statBase.dreams[i] +
        Math.floor(((value - statBase.adds[i]) * mount.dream) / 100) +
        Math.floor((statBase.adds[i] * (mount.dream - statBase.dream)) / 100),
    ),
  );
}
function values(mount) {
  const base = baseValues(mount),
    dream = dreamValues(mount);
  return base.map((value, i) => value + dream[i]);
}
function pay(role, coins, items) {
  const needs = new Map();
  for (const [id, amount] of items) if (amount > 0) needs.set(id, (needs.get(id) || 0) + amount);
  if ((role.copper || 0) < coins) return 'Không đủ đồng.';
  const bag = role.inventory?.slots || [];
  for (const [id, amount] of needs)
    if (
      bag.filter((i) => i.slot >= 100 && i.id === id).reduce((total, i) => total + i.count, 0) <
      amount
    )
      return (
        'Không đủ ' +
        (require('../items/inventory.cjs').itemDefinitions.find(
          (itemDefinition) => itemDefinition.id === id,
        )?.name || 'nguyên liệu') +
        '.'
      );
  role.copper -= coins;
  for (const [id, amount] of needs) {
    let left = amount;
    for (const item of bag)
      if (item.slot >= 100 && item.id === id) {
        const used = Math.min(left, item.count);
        item.count -= used;
        left -= used;
      }
  }
  if (role.inventory) role.inventory.slots = bag.filter((i) => i.count > 0);
  return null;
}
// The Luyện cốt step from horseId: { next, pills } (pills = Luyện Cốt Đơn spent), or undefined at the
// end of the chain. The chain is keyed by Thường ids; a higher tier (tens digit) moves along it
// unchanged: 12131 Hắc Mã (Hiếm) -> 12231 Xích Thố (Hiếm).
// How far a mount id sits above its Thường id: 12131 Hắc Mã (Hiếm) -> 20.
function tierOffset(horseId) {
  return Math.max(0, Math.floor((horseId % 100) / 10) - 1) * 10;
}
function advanceOf(horseId) {
  const offset = tierOffset(horseId);
  const step = rules.advances[horseId - offset];
  const next = step && step.next + offset;
  return models[next] ? { ...step, next } : undefined;
}
// Place of each Thường id along the chain: Hoàng Mã 0, Hắc Mã 1, ... Long Lân 10.
const chainRank = new Map();
for (let id = 12101, rank = 0; id && !chainRank.has(id); id = rules.advances[id]?.next)
  chainRank.set(id, rank++);
// A mount's species rank, at any tier; 0 for ids off the chain (Thánh thú).
function speciesRank(horseId) {
  return chainRank.get(horseId - tierOffset(horseId)) ?? 0;
}
const LEGEND_TIER = 5;
// A mount's quality tier: 1 Thường, 2 Tốt, 3 Hiếm, 4 Thần, 5 Truyền thuyết (tens digit of a 12xxx
// id, 12662 counted as 5); 1 for ids outside that pattern and for Hoàng Mã (12101).
function qualityTier(horseId) {
  const digit = Math.floor((horseId % 100) / 10);
  return Math.floor(horseId / 1000) === 12 ? Math.min(LEGEND_TIER, Math.max(1, digit)) : 1;
}
// The attribute multiplier from the mount's species (Luyện cốt) and quality tier, relative to the
// captured sample its stats come from, so that sample keeps its observed values.
function advanceFactor(mount) {
  const species = (id) => (1 + rules.advanceStatBonus) ** speciesRank(id),
    tier = (id) => 1 + rules.tierStatBonus * (qualityTier(id) - 1),
    sample = mount.statBase.horseId;
  return (species(mount.horseId) * tier(mount.horseId)) / (species(sample) * tier(sample));
}
const FULL_RATE = 10000;
// The chance (out of 10000) of the next Luyện cốt attempt: the step's base rate, raised in
// proportion to the mount's blessing until blessMax makes it certain.
function advanceRate(advance, bless = 0) {
  const share = Math.min(1, bless / advance.blessMax);
  return Math.round(advance.rate + (FULL_RATE - advance.rate) * share);
}
// Tăng cấp thú cưỡi from horseId: { next, tier, rate, pills } (next is the same mount one quality
// tier up, rate out of 10000, pills the Tư Chất Đơn one attempt costs), or undefined at Thần and
// above or when that mount does not exist.
function qualityUpgradeOf(horseId) {
  const tier = qualityTier(horseId),
    step = rules.qualityUpgrade.steps[tier],
    next = horseId + 10;
  if (!step || Math.floor((horseId % 100) / 10) !== tier || !models[next]) return undefined;
  return { next, tier: tier + 1, rate: step.rate, pills: step.pills };
}
// The real chance of a quality upgrade with lucky Đá May Mắn stones, as the client adds it up.
function qualityUpgradeRate(upgrade, lucky = 0) {
  return Math.min(FULL_RATE, upgrade.rate + lucky * rules.qualityUpgrade.luckyRateStep);
}
// The real chance (out of 10000) of raising ngộ tính from savvy: its band's rate, plus lucky stones.
function savvyUpgradeRate(savvy = 0, lucky = 0) {
  const { bandSize, rates } = rules.savvyUpgrade,
    band = Math.min(rates.length - 1, Math.max(0, Math.floor(savvy / bandSize)));
  return Math.min(FULL_RATE, rates[band] + lucky * rules.qualityUpgrade.luckyRateStep);
}
// The chance (out of 10000) that a ngộ tính success above skillFrom teaches a skill: the full
// skillChance with every slot empty, shrinking with each skill learned, 0 when all are full.
function skillLearnChance(learned = 0) {
  const { skillChance, maxSkills } = rules.savvyUpgrade;
  return (skillChance * Math.max(0, maxSkills - learned)) / maxSkills;
}
// The real chance (out of 10000) of raising a potential (tabs 3-6), with lucky Đá May Mắn stones.
function potUpgradeRate(lucky = 0) {
  return Math.min(FULL_RATE, rules.potUpgrade.rate + lucky * rules.qualityUpgrade.luckyRateStep);
}
const TOP_RANK = Math.max(...chainRank.values());
// The maximum of each potential for this mount: the captured sample's maximum (mount.potMax),
// raised evenly with each Luyện cốt rank above the sample's up to maxPot at Long Lân.
function potCaps(mount) {
  const from = speciesRank(mount.statBase.horseId),
    steps = Math.max(0, speciesRank(mount.horseId) - from),
    span = TOP_RANK - from;
  return mount.potMax.map((max) =>
    max >= rules.maxPot || span <= 0
      ? max
      : Math.round(max + ((rules.maxPot - max) * Math.min(steps, span)) / span),
  );
}
// Whether one Luyện cốt attempt succeeds. From Sát Lang up a step has a hidden blessFloor: until
// the blessing reaches it every attempt fails. The client only ever sees the rate above.
function advanceSucceeds(advance, bless = 0, random = Math.random) {
  if (bless < (advance.blessFloor || 0)) return false;
  return random() * FULL_RATE < advanceRate(advance, bless);
}
// Blessing gained by one failed attempt: a random whole amount in advanceBlessPerFailure, whatever
// the step costs, capped at blessMax.
function blessAfterFailure(advance, bless = 0, random = Math.random) {
  const [min, max] = rules.advanceBlessPerFailure;
  const gain = min + Math.floor(random() * (max - min + 1));
  return Math.min(advance.blessMax, bless + gain);
}

module.exports = {
  prepare,
  baseValues,
  dreamValues,
  values,
  gain,
  expMax,
  pay,
  advanceOf,
  speciesRank,
  qualityTier,
  advanceRate,
  advanceSucceeds,
  qualityUpgradeOf,
  qualityUpgradeRate,
  savvyUpgradeRate,
  potUpgradeRate,
  potCaps,
  skillLearnChance,
  blessAfterFailure,
  FULL_RATE,
  rules,
};
