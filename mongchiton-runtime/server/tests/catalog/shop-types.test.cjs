// The shop type catalog matches the tab tables of the readable client it was taken from.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { SHOP_TYPE, SHOP_TYPE_TABS, shopTypeTabs } = require('../../src/catalog/shop-types.cjs');
const merchants = require('../../src/gameplay/items/merchants.cjs');

const CLIENT = path.join(__dirname, '../../../client-readable/v/7c1bebf98598/src');
const read = (file) => fs.readFileSync(path.join(CLIENT, file), 'utf8');
const SECT_TABS = 4; // the shop shows the first four sects (NUMBERS = [1, 2, 3, 4] in npc-shop.js)

test('single-tab types match the client tab table', () => {
  const table = read('shops/npc-shop.js').match(/LABELS = (\{[^}]*\})/)[1];
  const client = Function('return ' + table)();
  const ours = Object.fromEntries(
    Object.entries(SHOP_TYPE_TABS)
      .filter(([type]) => Number(type) !== SHOP_TYPE.MON_PHAI)
      .map(([type, tabs]) => [type, tabs[0]]),
  );
  assert.deepEqual(ours, client);
});

test('the sect type shows the first four sect names of the client', () => {
  const sects = read('items/item-descriptions.js').match(/LABELS3 = (\[[^\]]*\])/)[1];
  const names = JSON.parse(sects).slice(1, 1 + SECT_TABS);
  assert.deepEqual(shopTypeTabs(SHOP_TYPE.MON_PHAI), names);
  assert.equal(
    read('shops/npc-shop.js').match(/SHOP_TYPE_2 = (\d+)/)[1],
    String(SHOP_TYPE.MON_PHAI),
  );
});

test('a type the client does not know shows no tab', () => {
  assert.deepEqual(shopTypeTabs(SHOP_TYPE.THU_CUOI), []);
  assert.deepEqual(shopTypeTabs(0), []);
});

test('merchants use the catalog types', () => {
  const npc = (fields) => ({ id: 0, type: 3, nickname: '', ...fields });
  assert.equal(merchants.shopType(npc({ nickname: 'Thuốc' })), SHOP_TYPE.THUOC);
  assert.equal(merchants.shopType(npc({ nickname: 'Thợ Rèn' })), SHOP_TYPE.VU_KHI);
  assert.equal(merchants.shopType(npc({ nickname: 'Thú Cưỡi' })), SHOP_TYPE.THU_CUOI);
  assert.equal(merchants.shopType(npc({ id: 1090, type: 2 })), SHOP_TYPE.TAP_HOA);
  assert.equal(merchants.shopType(npc({ id: 1650 })), SHOP_TYPE.THUOC);
  assert.equal(merchants.shopType(npc({ type: 2, nickname: 'Thuốc' })), 0);
});
