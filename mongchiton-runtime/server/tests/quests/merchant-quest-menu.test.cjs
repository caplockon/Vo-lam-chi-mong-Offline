// A merchant who also has quests must offer both in one S320 menu. Quest 4061 (Mua Thuốc) is the case
// that matters: it asks for a Linh Lộ bought from Lưu Thủ Nghĩa, who is also its accept and hand-in NPC.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Writer } = require('../../src/network/codec.cjs');
const createTasks = require('../../src/gameplay/quests/tasks.cjs');
const createInventory = require('../../src/gameplay/items/inventory.cjs');

const SCENE = 20001,
  MERCHANT = 1030,
  DRUG_SHOP = 4,
  LINH_LO = 30301,
  QUEST = 4061;
const scene = require('../../../resolved-data/scene/20001.json');
const quest = require('../../data/quests/tasks.json').find((definition) => definition.id === QUEST);
const SHOP_ROW = { id: 1, name: 'Mua bán vật phẩm', kind: 1 };

function parseMenu(body) {
  let options = 0;
  const u8 = () => body.readUInt8(options++);
  const i32 = () => {
    const value = body.readInt32BE(options);
    options += 4;
    return value;
  };
  const str = () => {
    const count = body.readUInt16BE(options);
    options += 2 + count;
    return body.toString('utf8', options - count, options);
  };
  const menu = { npcId: i32(), icon: i32(), shopType: i32(), funcs: [], tasks: [] };
  for (let count = u8(); count > 0; count--)
    menu.funcs.push({ id: i32(), name: str(), kind: u8() });
  for (let count = u8(); count > 0; count--) menu.tasks.push({ id: i32(), state: u8() });
  options += 3; // no transfer rows, face, shopNeed
  assert.equal(options, body.length);
  return menu;
}

function setup(definitions) {
  const packets = [];
  const npc = scene.npcs.find((npc) => npc.id === MERCHANT);
  const ws = {
    ready: true,
    role: { level: 5, party: 1, scene: SCENE, x: npc.x, y: npc.y, copper: 1000 },
  };
  const send = (_, id, callback) => {
    const writer = new Writer();
    callback(writer);
    packets.push({ id, b: writer.bytes() });
  };
  const noop = () => {};
  const inventory = createInventory({
    send,
    save: noop,
    self: noop,
    sheet: noop,
    publisherShops: new Map([[SCENE, [LINH_LO]]]),
  });
  inventory.init(ws.role);
  const tasks = createTasks({
    definitions,
    send,
    save: noop,
    scenes: new Map([[SCENE, scene]]),
    reward: noop,
    onChange: noop,
    inventory,
  });
  // Same order as gameplay.cjs: tasks first, then inventory.
  const call = (id, ...args) => {
    const writer = new Writer();
    for (const arg of args) writer.i32(arg);
    const body = writer.bytes();
    return tasks.handle(ws, id, body) || inventory.handle(ws, id, body);
  };
  const menu = () => {
    call(300, MERCHANT);
    return parseMenu(packets.filter((packet) => packet.id === 320).at(-1).b);
  };
  return { ws, call, menu, packets };
}

test('a merchant with a quest offers the shop and the quest in one menu', () => {
  const { call, menu } = setup([{ ...quest, premise: 0 }]);

  const offered = menu();
  assert.equal(offered.shopType, DRUG_SHOP);
  assert.deepEqual(offered.funcs, [SHOP_ROW]);
  assert.deepEqual(offered.tasks, [{ id: QUEST, state: 0 }]);

  call(302, MERCHANT, QUEST);
  const active = menu();
  assert.deepEqual(active.funcs, [SHOP_ROW]);
  assert.deepEqual(active.tasks, [{ id: QUEST, state: 1 }]);
});

test('Mua Thuốc can be finished by buying the Linh Lộ from its own quest NPC', () => {
  const { ws, call, menu, packets } = setup([{ ...quest, premise: 0 }]);
  call(302, MERCHANT, QUEST);

  assert.equal(menu().funcs.length, 1);
  call(266, MERCHANT);
  assert.ok(packets.some((packet) => packet.id === 246));
  call(267, MERCHANT, LINH_LO, 1);
  assert.equal(ws.role.copper, 980);
  assert.deepEqual(menu().tasks, [{ id: QUEST, state: 2 }]);

  call(304, MERCHANT, QUEST);
  assert.ok(ws.role.tasks.completed[QUEST]);
});

test('a merchant with no quest keeps the plain shop menu', () => {
  const menu = setup([]).menu();
  assert.equal(menu.shopType, DRUG_SHOP);
  assert.deepEqual(menu.funcs, [SHOP_ROW]);
  assert.deepEqual(menu.tasks, []);
});
