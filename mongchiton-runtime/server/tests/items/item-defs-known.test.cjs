// The client draws nothing for an item it has no definition for: the bag leaves the cell blank
// (main.js, the it-bag window) and the shop drops the row (chunk-ZA7VZY6M buildList), and neither asks
// with C1663. So the server must send the definition (S240) before the packet that names the item.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Writer } = require('../../src/network/codec.cjs');
const { parseDefs, defAsk } = require('../../src/catalog/item-def-wire.cjs');
const createInventory = require('../../src/gameplay/items/inventory.cjs');
const publisher = require('../../src/catalog/publisher.cjs');

const DEFS = 240,
  LIST = 241,
  SHOP_LIST = 246;
const SCENE = 20001,
  DRUG_MERCHANT = 1030;
const STAFF = 101111,
  MEDICINE = 30101,
  LINH_LO = 30301; // publisher items, not in the login definitions
const options = { skip: !publisher.present };

function setup(slots = []) {
  const packets = [];
  const noop = () => {};
  const ws = {
    role: {
      level: 5,
      scene: SCENE,
      x: 65,
      y: 57,
      copper: 1000,
      inventory: { pages: 1, slots, cooldown: 0, originalCatalogVersion: 2 },
    },
  };
  const inventory = createInventory({
    save: noop,
    self: noop,
    sheet: noop,
    send: (_, id, callback) => {
      const writer = new Writer();
      callback(writer);
      packets.push({ id, body: writer.bytes() });
    },
    publisherShops: new Map([[SCENE, [LINH_LO]]]),
  });
  return { ws, inventory, packets };
}

const definedIds = (packets) =>
  packets
    .filter((packet) => packet.id === DEFS)
    .flatMap((packet) => parseDefs(packet.body).map((parseDef) => parseDef.id));
// Ids defined before the first packet `id` that matches `pick`.
function definedBefore(packets, id, pick = () => true) {
  const at = packets.findIndex((packet) => packet.id === id && pick(packet));
  assert.ok(at >= 0, `packet ${id} was sent`);
  return definedIds(packets.slice(0, at));
}

test('login defines bag and worn items before listing them', options, () => {
  const { ws, inventory, packets } = setup([
    { slot: 1, id: STAFF, count: 1 },
    { slot: 100, id: MEDICINE, count: 20 },
  ]);

  inventory.login(ws);

  const bag = 2,
    worn = 1;
  assert.ok(definedBefore(packets, LIST, (peer) => peer.body[0] === bag).includes(MEDICINE));
  assert.ok(definedBefore(packets, LIST, (peer) => peer.body[0] === worn).includes(STAFF));
});

test('an item gained while playing is defined once, before the bag that shows it', options, () => {
  const { ws, inventory, packets } = setup();
  inventory.login(ws);
  packets.length = 0;

  assert.ok(inventory.grant(ws.role, MEDICINE, 1));
  inventory.snapshot(ws);
  assert.deepEqual(definedBefore(packets, LIST), [MEDICINE]);

  packets.length = 0;
  inventory.snapshot(ws);
  assert.deepEqual(definedIds(packets), []);
});

test('shop goods are defined before the shop list', options, () => {
  const { ws, inventory, packets } = setup();
  inventory.login(ws);
  packets.length = 0;

  inventory.handle(ws, 266, new Writer().i32(DRUG_MERCHANT).bytes());

  assert.deepEqual(definedBefore(packets, SHOP_LIST), [LINH_LO]);
});

test('an explicit C1663 is always answered, even for a definition already sent', options, () => {
  const { ws, inventory, packets } = setup([{ slot: 100, id: MEDICINE, count: 1 }]);
  inventory.login(ws);
  packets.length = 0;

  inventory.handle(ws, 1663, defAsk([MEDICINE]));

  assert.deepEqual(definedIds(packets), [MEDICINE]);
});

test(
  'a large set of unknown items is split so no frame passes the u16 length limit',
  options,
  () => {
    const ids = [...publisher.catalog.keys()].slice(0, 600);
    const { ws, inventory, packets } = setup(ids.map((id, i) => ({ slot: 100 + i, id, count: 1 })));

    inventory.login(ws);

    const defined = new Set(definedIds(packets));
    assert.ok(ids.every((id) => defined.has(id)));
    assert.ok(packets.every((packet) => packet.body.length + 6 <= 65535));
  },
);
