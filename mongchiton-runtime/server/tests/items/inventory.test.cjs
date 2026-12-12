const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Writer } = require('../../src/network/codec.cjs');
test('inventory conserves stacks, validates use and survives serialization', () => {
  const packets = [],
    ws = { role: { combat: { hp: 100, mp: 50 } } };
  let saves = 0;
  const inv = require('../../src/gameplay/items/inventory.cjs')({
    send: (_, id, callback) => {
      const writer = new Writer();
      callback(writer);
      packets.push({ id, b: writer.bytes() });
    },
    save: () => saves++,
    stats: () => ({ hp: 1000, mp: 500 }),
    mana: () => ws.role.combat.mp,
    self: () => {},
    sheet: () => {},
  });
  const call = (id, callback) => {
    const writer = new Writer();
    callback?.(writer);
    return inv.handle(ws, id, writer.bytes());
  };
  inv.login(ws);
  assert.equal(packets.find((packet) => packet.id === 241).b.readUInt16BE(2), 2);
  call(263, (writer) => writer.i16(100).i32(5));
  assert.equal(ws.role.inventory.slots.length, 3);
  call(263, (writer) => writer.i16(100).i32(-5));
  assert.equal(ws.role.inventory.slots.length, 3);
  call(264);
  assert.equal(ws.role.inventory.slots[0].count, 20);
  call(260, (writer) => writer.i32(900002).i16(100).i32(1));
  assert.equal(ws.role.combat.hp, 100);
  call(260, (writer) => writer.i32(900001).i16(100).i32(2));
  assert.equal(ws.role.combat.hp, 700);
  assert.equal(ws.role.inventory.slots[0].count, 18);
  call(260, (writer) => writer.i32(900001).i16(100).i32(2));
  assert.equal(ws.role.inventory.slots[0].count, 18);
  ws.role = JSON.parse(JSON.stringify(ws.role));
  inv.init(ws.role);
  assert.equal(ws.role.inventory.slots[0].count, 18);
  call(261, (writer) => writer.i16(100).u8(2).i16(110));
  assert.ok(ws.role.inventory.slots.some((item) => item.slot === 110));
  call(262, (writer) => writer.i16(110));
  assert.equal(ws.role.inventory.slots.length, 1);
  assert.ok(saves > 0);
  assert.throws(() => inv.handle(ws, 260, Buffer.alloc(1)), /length/);
});

test('expansion charges each tab its table cost, persists pages and stops at 300 slots', () => {
  const { costList } = require('../../src/gameplay/items/page-expansion.cjs');
  const ws = { role: {} },
    packets = [];
  let saves = 0;
  const inv = require('../../src/gameplay/items/inventory.cjs')({
    send: (_, id, callback) => {
      const writer = new Writer();
      callback(writer);
      packets.push({ id, b: writer.bytes() });
    },
    save: () => saves++,
  });
  inv.login(ws);
  // S1441 lists every paid tab with the table's item and count.
  const costs = packets.find((packet) => packet.id === 1441).b,
    table = costList('bag');
  assert.equal(costs[0], table.length);
  table.forEach(([page, cost], i) => {
    const at = 1 + i * 9;
    assert.deepEqual(
      [costs[at], costs.readInt32BE(at + 1), costs.readInt32BE(at + 5)],
      [page, cost.itemId, cost.count],
    );
  });
  const notices = () => packets.filter((packet) => packet.id === 112).length;
  assert.throws(() => inv.handle(ws, 265, Buffer.alloc(1)), /length/);
  // Without charms nothing opens.
  inv.handle(ws, 265, Buffer.alloc(0));
  assert.equal(ws.role.inventory.pages, 1);
  assert.equal(notices(), 1);
  const need = (itemId) =>
    table.reduce((sum, [, cost]) => sum + (cost.itemId === itemId ? cost.count : 0), 0);
  ws.role.inventory.slots.push(
    { slot: 102, id: 1013, count: need(1013) },
    { slot: 103, id: 9249, count: need(9249) },
  );
  const move = () => new Writer().i16(100).u8(2).i16(130).bytes();
  inv.handle(ws, 261, move());
  assert.equal(ws.role.inventory.slots[0].slot, 100);
  inv.handle(ws, 265, Buffer.alloc(0));
  assert.equal(ws.role.inventory.pages, 2);
  inv.handle(ws, 261, move());
  assert.equal(ws.role.inventory.slots[0].slot, 130);
  ws.role = JSON.parse(JSON.stringify(ws.role));
  inv.init(ws.role);
  assert.equal(ws.role.inventory.pages, 2);
  for (let i = 0; i < 15; i++) inv.handle(ws, 265, Buffer.alloc(0));
  assert.equal(ws.role.inventory.pages, 10);
  // Exactly the whole table was paid: no charm is left over.
  assert.ok(!ws.role.inventory.slots.some((item) => item.id === 1013 || item.id === 9249));
  assert.equal(saves, 10);
  assert.equal(packets.filter((packet) => packet.id === 248).length, 9);
});
