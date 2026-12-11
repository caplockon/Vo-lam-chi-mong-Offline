const { test } = require('node:test'),
  assert = require('node:assert/strict');
const { Writer } = require('../../src/network/codec.cjs');
const original = require('../../../resolved-data/original-mall.json');
function setup(role = {}) {
  const packets = [],
    ws = { role },
    inv = require('../../src/gameplay/items/inventory.cjs')({
      send: (_, id, callback) => {
        const writer = new Writer();
        callback(writer);
        packets.push({ id, b: writer.bytes() });
      },
      save: () => {},
      self: () => {},
      sheet: () => {},
    });
  inv.init(role);
  const call = (id, callback) => {
    const writer = new Writer();
    callback(writer);
    inv.handle(ws, id, writer.bytes());
  };
  return { ws, inv, packets, call };
}
test('all catalog rows preserve original IDs, order, prices, promotion flags, icons and descriptions byte-for-byte', () => {
  const { call, packets } = setup();
  for (const tab of original.tabs) {
    call(840, (writer) => writer.u8(tab.tab).u32(0));
    const writer = new Writer();
    writer.u8(tab.tab).u32(tab.hash).u8(1).u16(tab.rows.length);
    for (const row of tab.rows)
      writer
        .i32(row.id)
        .i32(row.itemId)
        .i32(row.price)
        .i32(row.origin)
        .u8(+row.hot)
        .u8(+row.off)
        .str(row.name)
        .i32(row.iconBig)
        .str(row.effect)
        .str(row.desc);
    assert.deepEqual(packets.filter((packet) => packet.id === 851).at(-1).b, writer.bytes());
  }
  assert.equal(original.items.length, 70);
  assert.equal(
    original.tabs.reduce((total, tab) => total + tab.rows.length, 0),
    74,
  );
});
test('legacy local IDs migrate once and original diamonds never become potions', () => {
  const { ws, inv, call } = setup({
    inventory: { pages: 1, slots: [{ slot: 100, id: 1001, count: 20 }], cooldown: 0 },
  });
  assert.equal(ws.role.inventory.slots[0].id, 900001);
  ws.role.inventory.slots.push({ slot: 101, id: 1001, count: 2 });
  inv.init(ws.role);
  assert.equal(ws.role.inventory.slots[1].id, 1001);
  call(260, (writer) => writer.i32(1001).i16(101).i32(1));
  assert.equal(ws.role.inventory.slots[1].count, 2);
});
test('original daily purchase limit is checked without spending excess currency', () => {
  const { ws, call } = setup();
  ws.role.wallet.gold = 100000;
  const entry = original.limits.find((limit) => limit.rows.length).rows[0],
    row = original.tabs.flatMap((tab) => tab.rows).find((flat) => flat.id === entry.id);
  call(841, (writer) => writer.i32(row.id).i32(entry.limit));
  const gold = ws.role.wallet.gold;
  call(841, (writer) => writer.i32(row.id).i32(1));
  assert.equal(ws.role.wallet.gold, gold);
  assert.equal(ws.role.mallPurchases.rows[row.id], entry.limit);
});
