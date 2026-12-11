const { test } = require('node:test'),
  assert = require('node:assert/strict');
const { Writer } = require('../../src/network/codec.cjs');
function setup() {
  const packets = [],
    ws = { role: { scene: 20001, x: 45, y: 96, level: 1, copper: 10000 } },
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
  inv.init(ws.role);
  const call = (id, callback) => {
    const writer = new Writer();
    callback?.(writer);
    inv.handle(ws, id, writer.bytes());
  };
  return { ws, inv, call, packets };
}
test('equipment purchases create separate items; equip/swap/unequip preserve items and bonuses', () => {
  const { ws, inv, call } = setup();
  call(266, (writer) => writer.i32(1010));
  call(267, (writer) => writer.i32(1010).i32(900101).i32(2));
  assert.equal(ws.role.copper, 8000);
  assert.equal(ws.role.inventory.slots.filter((item) => item.id === 900101).length, 2);
  call(261, (writer) => writer.i16(102).u8(1).i16(0));
  assert.equal(inv.bonuses(ws.role).atk, 20);
  call(264);
  assert.equal(inv.bonuses(ws.role).atk, 20);
  assert.equal(ws.role.inventory.slots.filter((item) => item.id === 900101).length, 2);
  const sword = ws.role.inventory.slots.find((item) => item.id === 900101 && item.slot >= 100);
  call(261, (writer) => writer.i16(sword.slot).u8(1).i16(0));
  assert.equal(inv.bonuses(ws.role).atk, 20);
  call(268, (writer) => writer.i32(1010).i32(900101).i32(1).i16(1));
  assert.equal(ws.role.copper, 8000);
  call(261, (writer) => writer.i16(1).u8(2).i16(110));
  assert.equal(inv.bonuses(ws.role).atk, 0);
  call(267, (writer) => writer.i32(1010).i32(900102).i32(1));
  assert.equal(ws.role.copper, 8000);
  ws.role = JSON.parse(JSON.stringify(ws.role));
  inv.init(ws.role);
  assert.equal(ws.role.inventory.slots.find((item) => item.slot === 110).id, 900101);
});
test('mall uses original rows and separate saved balances, validates purchases and capacity', () => {
  const { ws, call, packets, inv } = setup();
  call(840, (writer) => writer.u8(1).u32(0));
  assert.ok(packets.some((packet) => packet.id === 851));
  call(841, (writer) => writer.i32(9403).i32(2));
  assert.equal(ws.role.wallet.gold, 864);
  assert.equal(ws.role.copper, 10000);
  assert.equal(ws.role.inventory.slots.find((item) => item.id === 990501).count, 2);
  for (const count of [-1, 0, 99999]) call(841, (writer) => writer.i32(9403).i32(count));
  call(841, (writer) => writer.i32(2011).i32(1));
  assert.equal(ws.role.wallet.gold, 864);
  ws.role.wallet.locked = 400;
  call(841, (writer) => writer.i32(9330).i32(1));
  assert.equal(ws.role.wallet.locked, 200);
  assert.equal(ws.role.wallet.gold, 864);
  ws.role.inventory.slots = Array.from({ length: 30 }, (_, i) => ({
    slot: 100 + i,
    id: 900001,
    count: 99,
  }));
  call(841, (writer) => writer.i32(9403).i32(1));
  assert.equal(ws.role.wallet.gold, 864);
  ws.role = JSON.parse(JSON.stringify(ws.role));
  inv.init(ws.role);
  assert.equal(ws.role.wallet.gold, 864);
  assert.throws(() => call(841, (writer) => writer.u8(0)), /length/);
});
test('wearing equipment changes real gameplay attributes and removing restores them', () => {
  const packets = [],
    ws = {
      role: {
        id: 100001,
        name: 'GearTest',
        party: 1,
        head: 10,
        sex: 0,
        level: 1,
        scene: 20001,
        x: 45,
        y: 96,
      },
    };
  const game = require('../../src/gameplay/gameplay.cjs')({
    send: (_, id, callback) => {
      const writer = new Writer();
      callback(writer);
      packets.push({ id, b: writer.bytes() });
    },
    clients: new Set([ws]),
    save: () => {},
    world: { observers: () => [ws] },
  });
  game.init(ws.role);
  game.self(ws);
  const attack = () =>
      packets
        .filter((packet) => packet.id === 113)
        .at(-1)
        .b.readInt32BE(26),
    base = attack();
  ws.role.inventory.slots.push({ slot: 102, id: 900101, count: 1 });
  game.handle(ws, 261, new Writer().i16(102).u8(1).i16(0).bytes());
  assert.equal(attack(), base + 20);
  game.handle(ws, 261, new Writer().i16(1).u8(2).i16(102).bytes());
  assert.equal(attack(), base);
});
