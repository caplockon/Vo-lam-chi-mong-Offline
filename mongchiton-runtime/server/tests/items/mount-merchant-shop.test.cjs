// Mã Lục (Thú Cưỡi, NPC 1647) in Tương Dương sells the mount feed: Cỏ Khô at its catalog price and
// Sữa Ngựa at a LOCAL price (its catalog buyPrice is 0).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Writer } = require('../../src/network/codec.cjs');
const createInventory = require('../../src/gameplay/items/inventory.cjs');
const { shops } = require('../../src/catalog/shops.cjs');
const { ITEM } = require('../../src/catalog/item-ids.cjs');
const scene = require('../../../resolved-data/scene/20002.json');

const SCENE = 20002,
  MOUNT_MERCHANT = 1647;
const START_COPPER = 100_000;
const GOODS = [
  { id: ITEM.SUA_NGUA, price: 500 },
  { id: ITEM.CO_KHO, price: 500 },
];

function setup() {
  const packets = [];
  const noop = () => {};
  const { x, y } = scene.npcs.find((npc) => npc.id === MOUNT_MERCHANT);
  const ws = {
    ready: true,
    role: { level: 10, party: 1, scene: SCENE, x, y, copper: START_COPPER },
  };
  const send = (_, id, callback) => {
    const writer = new Writer();
    callback(writer);
    packets.push({ id, b: writer.bytes() });
  };
  const inventory = createInventory({
    send,
    save: noop,
    self: noop,
    sheet: noop,
    publisherShops: shops,
  });
  inventory.init(ws.role);
  const call = (id, ...args) => {
    const writer = new Writer();
    for (const value of [MOUNT_MERCHANT, ...args]) writer.i32(value);
    return inventory.handle(ws, id, writer.bytes());
  };
  const goods = () => {
    call(266);
    const body = packets.filter((packet) => packet.id === 246).at(-1).b;
    return Array.from({ length: body.readUInt16BE(5) }, (_, i) => ({
      id: body.readInt32BE(7 + i * 8),
      price: body.readInt32BE(11 + i * 8),
    }));
  };
  return { ws, call, goods };
}

test('Mã Lục sells Sữa Ngựa and Cỏ Khô', () => {
  assert.deepEqual(setup().goods(), GOODS);
});

test('Sữa Ngựa bought from Mã Lục costs its shop price', () => {
  const { ws, call, goods } = setup();
  goods();
  call(267, ITEM.SUA_NGUA, 2);
  assert.equal(ws.role.copper, START_COPPER - 1000);
  assert.ok(ws.role.inventory.slots.some((item) => item.id === ITEM.SUA_NGUA && item.count === 2));
});
