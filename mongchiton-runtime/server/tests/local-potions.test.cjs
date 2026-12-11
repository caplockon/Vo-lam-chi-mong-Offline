// LOCAL amounts for the recovery potions above level 1 (data/local-potions.json, data/potions.cjs).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const publisher = require('../src/data/publisher.cjs');
const { fillLocalPotions } = require('../src/data/potions.cjs');
const { itemDefinitions } = require('../src/gameplay/inventory.cjs');

const options = { skip: !publisher.present };
const HP = 16, MP = 17, PP = 18;
const byId = new Map(itemDefinitions.map((d) => [d.id, d]));

test('each potion tier restores its own stat, and more than the tier below', options, () => {
  for (const [first, drugType] of [[30101, HP], [30201, MP], [30301, PP]]) {
    for (let id = first; id < first + 6; id++) {
      const def = byId.get(id);
      assert.equal(def.drugType, drugType, `${id} ${def.name}`);
      if (id > first) assert.ok(def.drugValue > byId.get(id - 1).drugValue, `${id} ${def.name}`);
    }
  }
});

test('the real level 1 amounts are unchanged', options, () => {
  assert.deepEqual([30101, 30201, 30301].map((id) => byId.get(id).drugValue), [250, 100, 50]);
});

test('a known or captured drug value wins, and the input is not mutated', () => {
  const known = { id: 30102, drugType: HP, drugValue: 777 }, zero = { id: 30102, drugType: 0, drugValue: 0 };

  assert.equal(fillLocalPotions([known])[0], known);
  assert.equal(fillLocalPotions([zero], new Set([zero.id]))[0], zero);
  assert.equal(fillLocalPotions([zero])[0].drugType, HP);
  assert.equal(zero.drugType, 0);
});
