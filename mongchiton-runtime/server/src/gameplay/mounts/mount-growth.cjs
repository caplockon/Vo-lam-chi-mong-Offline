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
  // Movement comes from the current breed, never the captured fallback sample.
  // Quality/aptitude multipliers do not replace the breed's movement entry.
  return base.adds.map((add, i) =>
    i === 8 ? (models[mount.horseId]?.[2] ?? add) : Math.floor((add + delta[i]) * factor),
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
module.exports = { prepare, baseValues, dreamValues, values, gain, expMax, pay, rules };
