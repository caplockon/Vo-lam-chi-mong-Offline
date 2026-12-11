// LOCAL amounts for the recovery potions above level 1 (data/items/local-potions.json, catalog/potions.cjs).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const publisher = require('../../src/catalog/publisher.cjs');
const { fillLocalPotions } = require('../../src/catalog/potions.cjs');
const { itemDefinitions } = require('../../src/gameplay/items/inventory.cjs');

const options = { skip: !publisher.present };
const drugType = 16,
  MP = 17,
  PP = 18;
const byId = new Map(itemDefinitions.map((itemDefinition) => [itemDefinition.id, itemDefinition]));

test('each potion tier restores its own stat, and more than the tier below', options, () => {
  for (const [first, drugType2] of [
    [30101, drugType],
    [30201, MP],
    [30301, PP],
  ]) {
    for (let id = first; id < first + 6; id++) {
      const def = byId.get(id);
      assert.equal(def.drugType, drugType2, `${id} ${def.name}`);
      if (id > first) assert.ok(def.drugValue > byId.get(id - 1).drugValue, `${id} ${def.name}`);
    }
  }
});

test('the real level 1 amounts are unchanged', options, () => {
  assert.deepEqual(
    [30101, 30201, 30301].map((id) => byId.get(id).drugValue),
    [250, 100, 50],
  );
});

test('a known or captured drug value wins, and the input is not mutated', () => {
  const known = { id: 30102, drugType: drugType, drugValue: 777 },
    zero = { id: 30102, drugType: 0, drugValue: 0 };

  assert.equal(fillLocalPotions([known])[0], known);
  assert.equal(fillLocalPotions([zero], new Set([zero.id]))[0], zero);
  assert.equal(fillLocalPotions([zero])[0].drugType, drugType);
  assert.equal(zero.drugType, 0);
});
