// Every NPC file in catalog/npc/ names a real NPC of the scene data, its shop sells known items, and
// a per-item price in a shop file overrides the catalog price for that shop only.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { NPCS, NPC_SHOPS, normalizeItems } = require('../../src/catalog/npc/index.cjs');
const { ITEM } = require('../../src/catalog/item-ids.cjs');
const merchants = require('../../src/gameplay/items/merchants.cjs');
const { SHOP_TYPE } = require('../../src/catalog/shop-types.cjs');
const { defById } = require('../../src/gameplay/items/inventory/catalog.cjs');

const NPC_DIR = path.join(__dirname, '../../src/catalog/npc');
const sceneNpc = (sceneId, npcId) =>
  require(`../../../resolved-data/scene/${sceneId}.json`).npcs.find((npc) => npc.id === npcId);

test('every NPC file is listed in the index', () => {
  const files = fs.readdirSync(NPC_DIR).filter((file) => file !== 'index.cjs');
  assert.equal(NPCS.length, files.length);
});

test('each catalog NPC matches its scene data', () => {
  for (const npc of NPCS) {
    const row = sceneNpc(npc.scene, npc.id);
    assert.ok(row, `NPC ${npc.id} is not in scene ${npc.scene}`);
    assert.equal(row.name.trim(), npc.name, `NPC ${npc.id} name`);
  }
});

test('each shop has a known shop type and sells catalog items with a price', () => {
  const types = new Set(Object.values(SHOP_TYPE));
  for (const [npcId, shop] of Object.entries(NPC_SHOPS)) {
    assert.ok(types.has(shop.shopType), `NPC ${npcId} shopType ${shop.shopType}`);
    for (const { id, price } of shop.items) {
      assert.ok(defById.has(id), `NPC ${npcId} item ${id} is not in the catalog`);
      assert.ok(price ?? defById.get(id).buyPrice, `NPC ${npcId} item ${id} has no price`);
    }
  }
});

test('shop items take a bare id or { id, price }', () => {
  assert.deepEqual(normalizeItems(1, [7, { id: 8, price: 500 }, { id: 9 }]), [
    { id: 7 },
    { id: 8, price: 500 },
    { id: 9 },
  ]);
});

test('a malformed shop item fails at load', () => {
  assert.throws(() => normalizeItems(1, []), /non-empty/);
  assert.throws(() => normalizeItems(1, ['7']), /not an integer id/);
  assert.throws(() => normalizeItems(1, [7, { id: 7, price: 5 }]), /listed twice/);
  assert.throws(() => normalizeItems(1, [{ id: 7, price: 0 }]), /invalid price/);
  assert.throws(() => normalizeItems(1, [{ id: 7, price: 1.5 }]), /invalid price/);
  assert.throws(() => normalizeItems(1, [{ id: 7, price: 2 ** 31 }]), /invalid price/);
});

test('a shop price overrides the catalog price, in that shop only', () => {
  const [bookId, otherBookId] = [ITEM.DAN_DIEN_THO_NAP, ITEM.HUYEN_MON_THO_NAP];
  const goods = merchants.shopGoods([{ id: bookId, price: 1234 }, { id: otherBookId }], defById);
  assert.deepEqual(
    goods.map((row) => [row.id, row.buyPrice]),
    [
      [bookId, 1234],
      [otherBookId, defById.get(otherBookId).buyPrice],
    ],
  );
  assert.notEqual(defById.get(bookId).buyPrice, 1234, 'the catalog itself is unchanged');
});

test('an item with no catalog entry or no price is not sold', () => {
  const noPrice = [...defById.values()].find((definition) => !definition.buyPrice).id;
  assert.deepEqual(merchants.shopGoods([{ id: -999999 }, { id: noPrice }], defById), []);
  assert.equal(merchants.shopGoods([{ id: noPrice, price: 10 }], defById)[0].buyPrice, 10);
});
