// LOCAL base stats for the level 20-120 gear (data/local-gear-stats.json, data/gear-tiers.cjs).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const publisher = require('../src/data/publisher.cjs');
const { TIERS, STATS, tierPieces, bySlot, fillLocalStats } = require('../src/data/gear-tiers.cjs');
const { itemDefinitions, fits } = require('../src/gameplay/inventory.cjs');

const options = { skip: !publisher.present };
const byId = new Map(itemDefinitions.map((d) => [d.id, d]));
const set = (level, party) => bySlot(tierPieces(itemDefinitions, level).filter((d) => fits(d, { level, party, sex: 0 })));
const total = (pieces, stat) => pieces.reduce((n, d) => n + (d[stat] || 0), 0);

test('every level 20-120 piece has a stat, the same for all four sects', options, () => {
  for (const level of TIERS.filter((l) => l >= 20)) {
    for (const d of tierPieces(itemDefinitions, level)) assert.ok(STATS.some((k) => d[k] > 0), `${d.id} ${d.name}`);
    const totals = [1, 2, 3, 4].map((party) => STATS.map((k) => total(set(level, party), k)));
    for (const t of totals) assert.deepEqual(t, totals[0]);
  }
});

test('each tier is stronger than the one below it, slot by slot', options, () => {
  for (const [low, high] of TIERS.slice(1).map((high, i) => [TIERS[i], high])) {
    const below = new Map(set(low, 1).map((d) => [d.position, d]));
    for (const d of set(high, 1)) for (const k of STATS) {
      const before = below.get(d.position)[k] || 0;
      if (before > 0) assert.ok(d[k] > before, `${d.name} ${k} ${d[k]} > ${before}`);
    }
  }
});

test('real stats are never changed', options, () => {
  assert.equal(byId.get(101111).attack, 35);
  assert.equal(byId.get(102301).attack, 200);
  assert.equal(byId.get(111301).hp, 1600);
  const known = { id: 101211, kind: 2, position: 1, limitGrade: 20, attack: 77 };
  assert.equal(fillLocalStats([known])[0], known);
});

test('a piece the operator captured keeps its zeros, and the input is not mutated', () => {
  const zero = { id: 101211, kind: 2, position: 1, limitGrade: 20, attack: 0 };
  assert.equal(fillLocalStats([zero], new Set([zero.id]))[0], zero);
  assert.equal(fillLocalStats([zero])[0].attack, 150);
  assert.equal(zero.attack, 0);
});

test('a full set blocks a similar share of a same-level monster hit at every tier from 40', options, () => {
  for (const level of TIERS.filter((l) => l >= 40)) {
    const share = 0.2 * total(set(level, 1), 'defence') / (12 + 3 * level); // gameplay.cjs monster hit
    assert.ok(share > 0.33 && share < 0.4, `level ${level}: ${share.toFixed(2)}`);
  }
});
