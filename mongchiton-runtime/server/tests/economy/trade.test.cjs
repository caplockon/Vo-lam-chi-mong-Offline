const { test } = require('node:test'),
  assert = require('node:assert/strict');
const { Writer } = require('../../src/network/codec.cjs');
const createTrade = require('../../src/gameplay/economy/trade.cjs');
const createInventory = require('../../src/gameplay/items/inventory.cjs');

const body = (callback) => {
  const writer = new Writer();
  callback?.(writer);
  return writer.bytes();
};
const POTION = 900001,
  SWORD = 900101; // stack 99 / stack 1
function peer(id, name, slots, extra = {}) {
  return {
    ready: true,
    readyState: 1,
    entity: { id },
    role: {
      id,
      name,
      level: 20,
      scene: 20001,
      x: 10,
      y: 10,
      copper: 1000,
      wallet: { gold: 100, locked: 0 },
      combat: { hp: 100 },
      inventory: { pages: 1, slots, cooldown: 0, originalCatalogVersion: 2 },
      ...extra,
    },
  };
}
function harness(peers, opts = {}) {
  const packets = [],
    clients = new Set(peers);
  let saves = 0,
    clock = 1000;
  const send = (peer, id, callback) => packets.push({ p: peer, id, b: body(callback) });
  const inventory = createInventory({ send, save: () => {} });
  const api = createTrade({
    send,
    clients,
    save: () => {
      saves++;
    },
    inventory,
    now: () => clock,
    ...opts,
  });
  const op = (ws, code, callback) =>
    api.handle(
      ws,
      870,
      body((writer) => {
        writer.u8(code);
        callback?.(writer);
      }),
    );
  const last = (id, who) =>
    [...packets].reverse().find((x) => x.id === id && (!who || x.p === who));
  return {
    api,
    packets,
    clients,
    inventory,
    op,
    last,
    saves: () => saves,
    tick: (ms) => {
      clock += ms;
    },
  };
}
// Request -> accept -> open.
function open(hash, first, body) {
  hash.op(first, 1, (writer) => writer.i32(body.role.id));
  assert.ok(hash.last(871, body), 'the target gets the invite');
  hash.op(body, 2, (writer) => writer.u8(1).i32(first.role.id));
  assert.ok(first.trade && first.trade === body.trade, 'both sides share one trade');
}
const result = (peer) => ({
  ok: peer.b[0] === 1,
  msg: peer.b[0] === 1 ? '' : peer.b.toString('utf8', 3),
});
const bag = (role) =>
  role.inventory.slots
    .filter((item) => item.slot >= 100)
    .map((item) => [item.id, item.count])
    .sort((x, y) => x[0] - y[0] || x[1] - y[1]);

test('a full trade swaps items and money in one step and saves once', () => {
  const player = peer(1, 'An', [{ slot: 100, id: SWORD, count: 1, dur: 7, durMax: 10 }]);
  const player2 = peer(2, 'Bình', [{ slot: 100, id: POTION, count: 30 }]);
  const fixture = harness([player, player2]);
  open(fixture, player, player2);
  const opened = fixture.last(872, player).b;
  assert.equal(opened.readInt32BE(0), 2);
  fixture.op(player, 4, (writer) => writer.i16(100).i16(0));
  fixture.op(player, 6, (writer) => writer.u8(1).f64(300));
  fixture.op(player2, 4, (writer) => writer.i16(100).i16(0));
  fixture.op(player2, 6, (writer) => writer.u8(2).f64(20));
  // S 873 Items: owner id, n, then the ItemStore record (slot, id, count, quality, flags).
  const items = fixture.last(873, player2).b;
  assert.equal(items.readInt32BE(0), 2);
  assert.equal(items[4], 1);
  assert.equal(items.readInt32BE(7), POTION);
  assert.equal(items.readInt32BE(11), 30);
  assert.equal(items[16], 0, 'a tradeable instance is shown without the lock bit');
  // Confirm before both locks does nothing.
  fixture.op(player, 10);
  assert.equal(fixture.saves(), 0);
  fixture.op(player, 9);
  fixture.op(player2, 9);
  assert.equal(fixture.last(876, player2).b.readInt32BE(0), 2);
  fixture.op(player, 10);
  assert.equal(fixture.saves(), 0, 'one confirmation is not enough');
  fixture.op(player2, 10);
  assert.equal(fixture.saves(), 1);
  assert.deepEqual(bag(player.role), [[POTION, 30]]);
  assert.deepEqual(bag(player2.role), [[SWORD, 1]]);
  assert.equal(player2.role.inventory.slots[0].dur, 7, 'the instance keeps its own state');
  assert.equal(player.role.copper, 700);
  assert.equal(player2.role.copper, 1300);
  assert.equal(player.role.wallet.gold, 120);
  assert.equal(player2.role.wallet.gold, 80);
  const got = fixture.last(877, player).b;
  assert.equal(got[0], 1);
  assert.equal(got.readDoubleBE(1), 0);
  assert.equal(got.readInt32BE(9), 20);
  assert.equal(player.trade, undefined);
  assert.equal(player2.trade, undefined);
  // Repeated confirms after the commit change nothing.
  for (let i = 0; i < 3; i++) {
    fixture.op(player, 10);
    fixture.op(player2, 10);
    fixture.op(player, 9);
  }
  assert.equal(fixture.saves(), 1);
  assert.deepEqual(bag(player.role), [[POTION, 30]]);
  assert.deepEqual(bag(player2.role), [[SWORD, 1]]);
});

test('an item moved, used or split during the trade cancels it and nothing changes', () => {
  for (const tamper of [
    (role) => {
      role.inventory.slots[0].slot = 105;
    }, // moved to another cell
    (role) => {
      role.inventory.slots[0].count -= 1;
    }, // one potion used
    (role) => {
      role.inventory.slots.push({ slot: 101, id: POTION, count: 5 });
      role.inventory.slots[0].count -= 5;
    }, // split
    (role) => {
      role.inventory.slots.length = 0;
    }, // sold / destroyed
  ]) {
    const player = peer(1, 'An', [{ slot: 100, id: POTION, count: 20 }]),
      player2 = peer(2, 'Bình', []);
    const fixture = harness([player, player2]);
    open(fixture, player, player2);
    fixture.op(player, 4, (writer) => writer.i16(100).i16(0));
    fixture.op(player, 9);
    fixture.op(player2, 9);
    const before = structuredClone(player.role.inventory);
    tamper(player.role);
    const tampered = structuredClone(player.role.inventory);
    fixture.op(player, 10);
    fixture.op(player2, 10);
    assert.equal(fixture.saves(), 0);
    assert.deepEqual(player.role.inventory, tampered, 'the seller keeps what is left');
    assert.deepEqual(bag(player2.role), [], 'the buyer gets nothing');
    assert.match(result(fixture.last(877, player2)).msg, /thay đổi/);
    assert.notDeepEqual(before, tampered);
  }
});

test('the same stack cannot be offered twice and a locked offer never changes', () => {
  const player = peer(1, 'An', [{ slot: 100, id: POTION, count: 20 }]),
    player2 = peer(2, 'Bình', []);
  const fixture = harness([player, player2]);
  open(fixture, player, player2);
  fixture.op(player, 4, (writer) => writer.i16(100).i16(0));
  fixture.op(player, 4, (writer) => writer.i16(100).i16(0));
  assert.equal(player.trade.sides.get(player).items.length, 1);
  fixture.op(player, 9);
  fixture.op(player, 5, (writer) => writer.i16(100).i16(100));
  fixture.op(player, 6, (writer) => writer.u8(1).f64(999));
  assert.equal(player.trade.sides.get(player).items.length, 1);
  assert.equal(player.trade.sides.get(player).copper, 0);
  fixture.op(player2, 9);
  fixture.op(player, 10);
  fixture.op(player2, 10);
  assert.deepEqual(bag(player2.role), [[POTION, 20]]);
  assert.deepEqual(bag(player.role), []);
});

test('bound items, money one does not have and mounts are refused', () => {
  const player = peer(1, 'An', [{ slot: 100, id: SWORD, count: 1, bind: true }]),
    player2 = peer(2, 'Bình', []);
  const fixture = harness([player, player2]);
  open(fixture, player, player2);
  fixture.op(player, 4, (writer) => writer.i16(100).i16(0));
  assert.equal(player.trade.sides.get(player).items.length, 0);
  assert.match(fixture.last(112, player).b.toString('utf8', 3), /khóa/);
  fixture.op(player, 6, (writer) => writer.u8(1).f64(1001));
  fixture.op(player, 6, (writer) => writer.u8(2).f64(101));
  fixture.op(player, 6, (writer) => writer.u8(1).f64(1.5));
  fixture.op(player, 6, (writer) => writer.u8(1).f64(-1));
  assert.equal(player.trade.sides.get(player).copper, 0);
  assert.equal(player.trade.sides.get(player).gold, 0);
  fixture.op(player, 7, (writer) => writer.i32(5));
  assert.match(fixture.last(112, player).b.toString('utf8', 3), /thú cưỡi/);
  // Money offered and then spent elsewhere fails the commit instead of going negative.
  fixture.op(player, 6, (writer) => writer.u8(1).f64(800));
  fixture.op(player, 9);
  fixture.op(player2, 9);
  player.role.copper = 100;
  fixture.op(player, 10);
  fixture.op(player2, 10);
  assert.equal(player.role.copper, 100);
  assert.equal(player2.role.copper, 1000);
  assert.equal(result(fixture.last(877, player)).ok, false);
});

test('a full bag on either side rolls the whole swap back', () => {
  const full = Array.from({ length: 30 }, (_, i) => ({ slot: 100 + i, id: SWORD, count: 1 }));
  const player = peer(1, 'An', [{ slot: 100, id: SWORD, count: 1 }]),
    player2 = peer(2, 'Bình', full);
  const fixture = harness([player, player2]);
  open(fixture, player, player2);
  fixture.op(player, 4, (writer) => writer.i16(100).i16(0));
  fixture.op(player, 6, (writer) => writer.u8(1).f64(500));
  fixture.op(player, 9);
  fixture.op(player2, 9);
  const before = [structuredClone(player.role), structuredClone(player2.role)];
  fixture.op(player, 10);
  fixture.op(player2, 10);
  assert.deepEqual(player.role.inventory, before[0].inventory);
  assert.deepEqual(player2.role.inventory, before[1].inventory);
  assert.equal(player.role.copper, 1000);
  assert.equal(player2.role.copper, 1000);
  assert.match(result(fixture.last(877, player)).msg, /không đủ chỗ/);
  assert.equal(fixture.saves(), 0);
});

test('a swap that frees the cell it needs still fits', () => {
  const fullA = Array.from({ length: 30 }, (_, i) => ({ slot: 100 + i, id: SWORD, count: 1 }));
  const fullB = Array.from({ length: 30 }, (_, i) => ({ slot: 100 + i, id: SWORD, count: 1 }));
  fullB[0] = { slot: 100, id: POTION, count: 3 };
  const player = peer(1, 'An', fullA),
    player2 = peer(2, 'Bình', fullB);
  const fixture = harness([player, player2]);
  open(fixture, player, player2);
  fixture.op(player, 4, (writer) => writer.i16(100).i16(0));
  fixture.op(player2, 4, (writer) => writer.i16(100).i16(0));
  fixture.op(player, 9);
  fixture.op(player2, 9);
  fixture.op(player, 10);
  fixture.op(player2, 10);
  assert.equal(fixture.saves(), 1);
  assert.equal(player.role.inventory.slots.filter((item) => item.id === POTION).length, 1);
  assert.equal(player2.role.inventory.slots.filter((item) => item.id === SWORD).length, 30);
});

test('disconnect, scene change, death and distance cancel an open trade', () => {
  const cases = {
    disconnect: (hash, first) => {
      hash.clients.delete(first);
      first.readyState = 3;
    },
    scene: (hash, first) => {
      first.ready = false;
    },
    'new entity': (hash, first) => {
      first.entity = { id: 1 };
    },
    death: (hash, first) => {
      first.role.combat.hp = 0;
    },
    distance: (hash, first) => {
      first.role.x += 30;
    },
  };
  for (const [name, leave] of Object.entries(cases)) {
    const player = peer(1, 'An', [{ slot: 100, id: POTION, count: 20 }]),
      player2 = peer(2, 'Bình', []);
    const fixture = harness([player, player2]);
    open(fixture, player, player2);
    fixture.op(player, 4, (writer) => writer.i16(100).i16(0));
    fixture.op(player, 9);
    fixture.op(player2, 9);
    fixture.op(player2, 10);
    leave(fixture, player);
    fixture.api.tick(player2);
    assert.equal(player2.trade, undefined, name);
    assert.equal(player.trade, undefined, name);
    assert.equal(result(fixture.last(877, player2)).ok, false, name);
    // A late confirm from the side still there does nothing.
    fixture.op(player2, 10);
    fixture.op(player, 10);
    assert.deepEqual(bag(player.role), [[POTION, 20]], name);
    assert.deepEqual(bag(player2.role), [], name);
    assert.equal(fixture.saves(), 0, name);
  }
});

test('invites need range, expire, and can be declined', () => {
  const player = peer(1, 'An', []),
    player2 = peer(2, 'Bình', []),
    player3 = peer(3, 'Chi', [], { x: 40 });
  const fixture = harness([player, player2, player3]);
  fixture.op(player, 1, (writer) => writer.i32(3));
  assert.equal(fixture.last(871, player3), undefined, 'too far to invite');
  fixture.op(player, 1, (writer) => writer.i32(1));
  assert.equal(fixture.last(871, player), undefined, 'no trading with oneself');
  fixture.op(player, 1, (writer) => writer.i32(2));
  fixture.op(player2, 2, (writer) => writer.u8(0).i32(1));
  assert.match(fixture.last(112, player).b.toString('utf8', 3), /từ chối/);
  fixture.op(player2, 2, (writer) => writer.u8(1).i32(1));
  assert.equal(player2.trade, undefined, 'an answered invite cannot be reused');
  fixture.op(player, 1, (writer) => writer.i32(2));
  fixture.tick(61000);
  fixture.op(player2, 2, (writer) => writer.u8(1).i32(1));
  assert.equal(player2.trade, undefined, 'an expired invite cannot be accepted');
  // Cancel tells both sides.
  fixture.op(player, 1, (writer) => writer.i32(2));
  fixture.op(player2, 2, (writer) => writer.u8(1).i32(1));
  fixture.op(player2, 3);
  assert.equal(player.trade, undefined);
  assert.match(result(fixture.last(877, player)).msg, /Bình đã hủy/);
});

test('malformed trade bodies close the socket', () => {
  const player = peer(1, 'An', []),
    player2 = peer(2, 'Bình', []);
  const fixture = harness([player, player2]);
  assert.throws(() => fixture.api.handle(player, 870, Buffer.alloc(0)));
  assert.throws(() => fixture.api.handle(player, 870, Buffer.from([1, 0, 0])));
  assert.throws(() => fixture.api.handle(player, 870, Buffer.from([10, 0])));
  assert.equal(fixture.api.handle(player, 870, Buffer.from([99])), true, 'unknown ops are ignored');
  assert.equal(fixture.api.handle(player, 871, Buffer.alloc(0)), false);
});
