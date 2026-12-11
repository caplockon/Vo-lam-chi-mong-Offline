// Kho đồ (gameplay/depot.cjs): storage for items and tiền đồng. Readers mirror the client store `sy`.
const { test } = require('node:test'), assert = require('node:assert/strict');
const createDepot = require('../src/gameplay/depot.cjs'), createInventory = require('../src/gameplay/inventory.cjs');
const merchants = require('../src/gameplay/merchants.cjs');
const { Writer, validate } = require('../src/network/codec.cjs');
const scene = require('../../resolved-data/scene/20002.json');
const { C, S, MAX_PAGES } = createDepot;

const POTION = 900001, OTHER = 900002, STACK = createInventory.itemDefinitions.find(d => d.id === POTION).stack || 99;
const TO_BAG = 2, TO_DEPOT = 3, SAVE = 1, TAKE = 2;

function setup({ bag = [], copper = 1000, depot } = {}) {
  const packets = [], noop = () => {};
  const send = (ws, id, fn) => { const w = new Writer(); fn(w); packets.push({ id, b: w.bytes() }); };
  const inventory = createInventory({ send, save: noop, self: noop, sheet: noop });
  const ws = { ready: true, role: { id: 1, level: 10, copper, inventory: { pages: 1, slots: bag, cooldown: 0, originalCatalogVersion: 3 }, ...(depot && { depot }) } };
  let saves = 0;
  const api = createDepot({ send, save: () => saves++, inventory });
  const call = (id, ...fields) => {
    const w = new Writer(); for (const [type, value] of fields) w[type](value);
    validate(id, w.bytes()); return api.handle(ws, id, w.bytes());
  };
  return { ws, role: ws.role, packets, api, call, saves: () => saves,
    move: (from, to, target = 0) => call(C.Move, ['i16', from], ['u8', to], ['i16', target]),
    money: (op, amount) => call(C.Copper, ['u8', op], ['f64', amount]),
    last: id => packets.filter(p => p.id === id).at(-1)?.b,
    notices: () => packets.filter(p => p.id === 112).length };
}
const total = env => [...env.role.inventory.slots, ...env.role.depot.slots].reduce((n, it) => n + it.count, 0);

test('opening sends the items before the state, because the state opens the window', () => {
  const env = setup({ depot: { pages: 2, copper: 55, slots: [{ slot: 1000, id: POTION, count: 3 }] } });
  assert.equal(env.call(C.Open), true);
  const ids = env.packets.map(p => p.id);
  assert.ok(ids.indexOf(S.List) >= 0 && ids.indexOf(S.List) < ids.indexOf(S.State));
  const state = env.last(S.State);
  assert.deepEqual([state[0], state[1], state.readDoubleBE(2), state.length], [2, MAX_PAGES, 55, 28]);
  const list = env.last(S.List);
  assert.deepEqual([list[0], list.readUInt16BE(1), list.readInt16BE(3), list.readInt32BE(5), list.readInt32BE(9)], [1, 1, 1000, POTION, 3]);
});

test('an item goes into storage and back without loss', () => {
  const env = setup({ bag: [{ slot: 100, id: POTION, count: 5 }] });
  env.move(100, TO_DEPOT);
  assert.deepEqual(env.role.inventory.slots, []);
  assert.deepEqual(env.role.depot.slots, [{ slot: 1000, id: POTION, count: 5 }]);
  env.move(1000, TO_BAG, 110);
  assert.deepEqual(env.role.inventory.slots, [{ slot: 110, id: POTION, count: 5 }]);
  assert.deepEqual(env.role.depot.slots, []);
});

test('forged gear keeps its state and never merges', () => {
  const gear = { id: POTION, count: 1, stars: [3, 3], gems: [{ id: 1, type: 2, val: 3 }] };
  const env = setup({ bag: [{ slot: 100, ...gear }, { slot: 101, id: POTION, count: 1 }] });
  env.move(101, TO_DEPOT); env.move(100, TO_DEPOT);
  assert.deepEqual(env.role.depot.slots[1], { slot: 1001, ...gear });
  env.move(1001, TO_BAG);
  assert.deepEqual(env.role.inventory.slots, [{ slot: 100, ...gear }]);
});

test('worn gear, empty slots, closed pages and bag-to-bag moves are ignored', () => {
  const env = setup({ bag: [{ slot: 1, id: POTION, count: 1 }, { slot: 100, id: POTION, count: 1 }] });
  env.move(1, TO_DEPOT); env.move(150, TO_DEPOT); env.move(1005, TO_BAG); env.move(100, TO_BAG, 105); env.move(100, 9);
  assert.equal(env.role.inventory.slots.length, 2); assert.equal(env.saves(), 0);
  env.move(100, TO_DEPOT, 1500);
  assert.equal(env.role.depot.slots[0].slot, 1000, 'a slot on a closed page falls back to the first free one');
});

test('a full storage or a full bag refuses and loses nothing', () => {
  const fill = first => Array.from({ length: 30 }, (_, i) => ({ slot: first + i, id: OTHER, count: STACK }));
  const env = setup({ bag: fill(100), depot: { pages: 1, copper: 0, slots: fill(1000) } });
  const before = total(env);
  env.move(100, TO_DEPOT); env.move(1000, TO_BAG);
  assert.equal(total(env), before); assert.equal(env.notices(), 2); assert.equal(env.saves(), 0);
});

test('inside storage: swap, merge up to the stack limit, sort, split and destroy', () => {
  const env = setup({ depot: { pages: 1, copper: 0, slots: [{ slot: 1000, id: POTION, count: STACK - 1 }, { slot: 1001, id: POTION, count: 5 }, { slot: 1002, id: OTHER, count: 1 }] } });
  const count = slot => env.role.depot.slots.find(it => it.slot === slot);
  env.move(1001, TO_DEPOT, 1000);
  assert.deepEqual([count(1000).count, count(1001).count], [STACK, 4]);
  env.move(1001, TO_DEPOT, 1002);
  assert.deepEqual([count(1001).id, count(1002).id], [OTHER, POTION]);
  const split = new Writer().i16(1002).i32(1).bytes();
  assert.equal(env.api.handle(env.ws, 263, split), true);
  assert.equal(env.role.depot.slots.length, 4); assert.equal(total(env), STACK + 5);
  env.call(C.Sort);
  assert.deepEqual(env.role.depot.slots.map(it => [it.slot, it.id, it.count]), [[1000, POTION, STACK], [1001, POTION, 4], [1002, OTHER, 1]]);
  env.api.handle(env.ws, 262, new Writer().i16(1002).bytes());
  assert.equal(count(1002), undefined);
});

test('destroy and split of a bag slot are left to the inventory', () => {
  const env = setup({ bag: [{ slot: 100, id: POTION, count: 5 }] });
  assert.equal(env.api.handle(env.ws, 262, new Writer().i16(100).bytes()), false);
  assert.equal(env.api.handle(env.ws, 263, new Writer().i16(100).i32(1).bytes()), false);
});

test('money moves both ways and never goes negative or fractional', () => {
  const env = setup({ copper: 100 });
  env.money(SAVE, 60); assert.deepEqual([env.role.copper, env.role.depot.copper], [40, 60]);
  env.money(TAKE, 10); assert.deepEqual([env.role.copper, env.role.depot.copper], [50, 50]);
  for (const [op, amount] of [[SAVE, 51], [TAKE, 51], [SAVE, -5], [TAKE, -5], [SAVE, 0.5], [SAVE, NaN], [SAVE, Infinity], [3, 5]]) env.money(op, amount);
  assert.deepEqual([env.role.copper, env.role.depot.copper], [50, 50]);
});

test('pages open for free up to the client maximum', () => {
  const env = setup();
  for (let i = 0; i < MAX_PAGES + 2; i++) env.call(C.Expand);
  assert.equal(env.role.depot.pages, MAX_PAGES);
});

test('a full storage is sent in several lists, only the first one clearing', () => {
  const slots = Array.from({ length: 250 }, (_, i) => ({ slot: 1000 + i, id: POTION, count: 1 }));
  const env = setup({ depot: { pages: MAX_PAGES, copper: 0, slots } });
  env.call(C.Open);
  assert.deepEqual(env.packets.filter(p => p.id === S.List).map(p => [p.b[0], p.b.readUInt16BE(1)]), [[1, 100], [0, 100], [0, 50]]);
});

test('mount storage answers empty, and wrong sizes are refused', () => {
  const env = setup();
  env.call(C.MountList); assert.deepEqual([...env.last(S.Mounts)], [0, 0]);
  env.call(C.Mount, ['i32', 1], ['u8', 3]); assert.equal(env.notices(), 1);
  assert.throws(() => validate(C.Move, Buffer.alloc(4)));
  assert.throws(() => env.api.handle(env.ws, C.Copper, Buffer.alloc(3)));
});

test('both storekeepers of Tương Dương offer the storage, other NPCs do not', () => {
  const row = npc => { const w = new Writer(); merchants.writeShopRows(w, npc); return w.bytes(); };
  const offers = scene.npcs.filter(npc => { const b = row(npc); return b[0] === 1 && b.readInt32BE(1) === 8; });
  assert.deepEqual(offers.map(npc => npc.id).sort(), [1080, 1732]);
  assert.equal(row(scene.npcs.find(npc => npc.id === 1080)).at(-1), 0, 'kind 0: a function, not a shop');
});
