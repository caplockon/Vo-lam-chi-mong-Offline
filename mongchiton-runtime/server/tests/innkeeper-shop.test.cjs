// Quest 5400 (Mua Đùi Gà) tells the player to buy the Đùi Gà Thơm Phức from the innkeeper Giả Ý Bính,
// who is NPC type 2 in the scene data, not a type 3 merchant.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Writer } = require('../src/network/codec.cjs');
const createTasks = require('../src/gameplay/tasks.cjs');
const createInventory = require('../src/gameplay/inventory.cjs');
const publisher = require('../src/data/publisher.cjs');
const { shops } = require('../src/data/shops.cjs');
const scene = require('../../resolved-data/scene/20002.json');
const quest = require('../data/tasks.json').find((d) => d.id === 5400);

const SCENE = 20002, INNKEEPER = 1090, DRUG_MERCHANT = 1639, BEGGAR = 1100;
const DRUMSTICK = 20005, DRUMSTICK_PRICE = 50, GENERAL_SHOP = 5;
const options = { skip: !publisher.present };

function setup(definitions) {
  const packets = [];
  const noop = () => {};
  const ws = { ready: true, role: { level: 12, party: 1, scene: SCENE, x: 0, y: 0, copper: 1000 } };
  const send = (_, id, fn) => { const w = new Writer(); fn(w); packets.push({ id, b: w.bytes() }); };
  const inventory = createInventory({ send, save: noop, self: noop, sheet: noop, publisherShops: shops });
  inventory.init(ws.role);
  const tasks = createTasks({ definitions, send, save: noop, scenes: new Map([[SCENE, scene]]),
    reward: noop, onChange: noop, inventory });
  const call = (id, npcId, ...args) => {
    const { x, y } = scene.npcs.find((n) => n.id === npcId);
    Object.assign(ws.role, { x, y });
    const w = new Writer();
    for (const v of [npcId, ...args]) w.i32(v);
    return tasks.handle(ws, id, w.bytes()) || inventory.handle(ws, id, w.bytes());
  };
  const last = (id) => packets.filter((p) => p.id === id).at(-1).b;
  const goods = (npcId) => {
    call(266, npcId);
    const b = last(246);
    return Array.from({ length: b.readUInt16BE(5) }, (_, i) =>
      ({ id: b.readInt32BE(7 + i * 8), price: b.readInt32BE(11 + i * 8) }));
  };
  return { ws, call, last, goods };
}

function assertShopMenu(b) {
  assert.equal(b.readInt32BE(0), INNKEEPER);
  assert.equal(b.readInt32BE(8), GENERAL_SHOP);
  assert.equal(b[12], 1, 'one function row');
  const nameLength = b.readUInt16BE(17);
  assert.equal(b.toString('utf8', 19, 19 + nameLength), 'Mua bán vật phẩm');
}

test('the innkeeper offers the shop with and without a quest to show', options, () => {
  for (const definitions of [[], [{ ...quest, premise: 0 }]]) {
    const { call, last } = setup(definitions);
    call(300, INNKEEPER);
    assertShopMenu(last(320));
  }
});

test('the innkeeper alone sells the drumstick', options, () => {
  const { goods } = setup([]);
  assert.deepEqual(goods(INNKEEPER), [{ id: DRUMSTICK, price: DRUMSTICK_PRICE }]);
  const medicines = goods(DRUG_MERCHANT);
  assert.ok(medicines.length > 0);
  assert.ok(!medicines.some((d) => d.id === DRUMSTICK));
});

test('Mua Đùi Gà can be finished with a drumstick bought from the innkeeper', options, () => {
  const { ws, call } = setup([{ ...quest, premise: 0 }]);
  call(302, INNKEEPER, quest.id);
  call(266, INNKEEPER);
  call(267, INNKEEPER, DRUMSTICK, 1);
  assert.equal(ws.role.copper, 1000 - DRUMSTICK_PRICE);

  call(304, BEGGAR, quest.id);
  assert.ok(ws.role.tasks.completed[quest.id]);
});
