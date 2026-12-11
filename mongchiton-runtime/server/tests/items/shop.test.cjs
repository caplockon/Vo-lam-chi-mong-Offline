const { test } = require('node:test'),
  assert = require('node:assert/strict');
const { Writer } = require('../../src/network/codec.cjs');
test('merchant trades conserve currency/items and reject invalid transactions', () => {
  const ws = { role: { scene: 20001, x: 65, y: 57, copper: 10000 } },
    packets = [];
  let saves = 0;
  const inv = require('../../src/gameplay/items/inventory.cjs')({
    send: (_, id, callback) => {
      const writer = new Writer();
      callback(writer);
      packets.push({ id, b: writer.bytes() });
    },
    save: () => saves++,
    self: () => {},
    sheet: () => {},
  });
  const call = (id, callback) => {
    const writer = new Writer();
    callback(writer);
    inv.handle(ws, id, writer.bytes());
  };
  const buy = (count, npc = 1030, item = 900001) =>
    call(267, (writer) => writer.i32(npc).i32(item).i32(count));
  inv.init(ws.role);
  buy(1);
  assert.equal(saves, 0);
  call(300, (writer) => writer.i32(1030));
  assert.ok(packets.some((packet) => packet.id === 320));
  call(266, (writer) => writer.i32(1030));
  buy(100);
  assert.equal(ws.role.copper, 0);
  assert.equal(
    ws.role.inventory.slots
      .filter((item) => item.id === 900001)
      .reduce((total, item) => total + item.count, 0),
    120,
  );
  buy(1);
  buy(-1);
  buy(1, 1030, 1013);
  assert.equal(saves, 1);
  call(268, (writer) => writer.i32(1030).i32(900001).i32(10).i16(100));
  assert.equal(ws.role.copper, 100);
  call(268, (writer) => writer.i32(1030).i32(900002).i32(10).i16(100));
  assert.equal(saves, 2);
  ws.role.x = 90;
  buy(1);
  assert.equal(saves, 2);
  ws.role.x = 65;
  ws.role.copper = 10000;
  ws.role.inventory.slots = Array.from({ length: 30 }, (_, i) => ({
    slot: 100 + i,
    id: 900002,
    count: 99,
  }));
  buy(1);
  assert.equal(ws.role.copper, 10000);
  assert.equal(saves, 2);
  assert.throws(() => inv.handle(ws, 267, Buffer.alloc(1)), /length/);
  ws.role = JSON.parse(JSON.stringify(ws.role));
  inv.init(ws.role);
  assert.equal(ws.role.inventory.slots.length, 30);
});
