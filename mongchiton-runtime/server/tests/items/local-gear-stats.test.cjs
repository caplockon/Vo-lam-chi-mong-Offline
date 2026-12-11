// LOCAL base stats for the level 20-120 gear (data/items/local-gear-stats.json, catalog/gear-tiers.cjs).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const publisher = require('../../src/catalog/publisher.cjs');
const {
  TIERS,
  STATS,
  tierPieces,
  bySlot,
  fillLocalStats,
} = require('../../src/catalog/gear-tiers.cjs');
const { itemDefinitions, fits } = require('../../src/gameplay/items/inventory.cjs');

const options = { skip: !publisher.present };
const byId = new Map(itemDefinitions.map((itemDefinition) => [itemDefinition.id, itemDefinition]));
const set = (level, party) =>
  bySlot(
    tierPieces(itemDefinitions, level).filter((tierPiece) =>
      fits(tierPiece, { level, party, sex: 0 }),
    ),
  );
const total = (pieces, stat) => pieces.reduce((total, piece) => total + (piece[stat] || 0), 0);

test('every level 20-120 piece has a stat, the same for all four sects', options, () => {
  for (const level of TIERS.filter((line) => line >= 20)) {
    for (const tierPiece of tierPieces(itemDefinitions, level))
      assert.ok(
        STATS.some((key) => tierPiece[key] > 0),
        `${tierPiece.id} ${tierPiece.name}`,
      );
    const totals = [1, 2, 3, 4].map((party) => STATS.map((key) => total(set(level, party), key)));
    for (const total of totals) assert.deepEqual(total, totals[0]);
  }
});

test('each tier is stronger than the one below it, slot by slot', options, () => {
  for (const [low, high] of TIERS.slice(1).map((high, i) => [TIERS[i], high])) {
    const below = new Map(set(low, 1).map((definition) => [definition.position, definition]));
    for (const definition of set(high, 1))
      for (const key of STATS) {
        const before = below.get(definition.position)[key] || 0;
        if (before > 0)
          assert.ok(
            definition[key] > before,
            `${definition.name} ${key} ${definition[key]} > ${before}`,
          );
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

test(
  'a full set blocks a similar share of a same-level monster hit at every tier from 40',
  options,
  () => {
    for (const level of TIERS.filter((line) => line >= 40)) {
      const share = (0.2 * total(set(level, 1), 'defence')) / (12 + 3 * level); // gameplay.cjs monster hit
      assert.ok(share > 0.33 && share < 0.4, `level ${level}: ${share.toFixed(2)}`);
    }
  },
);
