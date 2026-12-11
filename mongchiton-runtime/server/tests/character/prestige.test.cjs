const { test } = require('node:test'),
  assert = require('node:assert/strict');
const create = require('../../src/gameplay/character/prestige.cjs');
const { Writer } = require('../../src/network/codec.cjs');
const shop = require('../../../resolved-data/client-data/prestige.json').shop;
// The harness clock below; week keys must come from it, not the wall clock (the week rolls over).
const HARNESS_NOW = Date.parse('2026-12-04T05:00:00Z');

const listBody = (sale, goods, hash) => new Writer().u8(sale).u8(goods).u32(hash).bytes();
const buyBody = (id, count) => new Writer().i32(id).u16(count).bytes();

// Mirrors `Ot` in chunk-BKKQ4JUS.
function readList(body) {
  let off = 0;
  const u8 = () => body[off++],
    i32 = () => ((off += 4), body.readInt32BE(off - 4)),
    u32 = () => ((off += 4), body.readUInt32BE(off - 4));
  const out = { sale: u8(), goods: u8(), balance: i32(), hash: u32() };
  out.same = (u8() & 1) !== 0;
  if (!out.same) {
    out.rows = [];
    for (let count = u8(); count > 0; count--)
      out.rows.push({ id: i32(), item: i32(), price: i32() });
  }
  assert.equal(off, body.length, 'no trailing bytes, so the ware reader stops');
  return out;
}

function harness(opts = {}) {
  const packets = [],
    granted = [];
  let saves = 0,
    changes = 0;
  const role = { level: 60, inventory: { pages: 1, slots: [] } };
  const ws = { ready: true, role };
  const fixture = create({
    send: (ws, id, callback) => {
      const writer = new Writer();
      callback(writer);
      packets.push({ id, b: writer.bytes() });
    },
    save: () => saves++,
    onChange: () => changes++,
    inventory: {
      grant: (role, id, count) => (granted.push([id, count]), true),
      snapshot: () => {},
    },
    now: () => HARNESS_NOW,
    ...opts,
  });
  return {
    m: fixture,
    ws,
    role,
    packets,
    granted,
    saves: () => saves,
    changes: () => changes,
    last: (id) => packets.filter((packet) => packet.id === id).at(-1),
  };
}

test('captured shop table drives both shops and all three tabs', () => {
  const fixture = harness();
  assert.deepEqual(
    fixture.m.rows(1, 1).map((row) => row.id),
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  );
  assert.equal(fixture.m.rows(1, 2).length, 0);
  assert.equal(fixture.m.rows(1, 3).length, 0);
  assert.equal(fixture.m.rows(2, 1).length, 12);
  assert.deepEqual(
    fixture.m.rows(2, 2).map((row) => row.id),
    [21, 22],
  );
  assert.deepEqual(
    fixture.m.rows(2, 3).map((row) => row.id),
    [24, 25, 26, 27],
  );
  assert.equal(shop.length, 30);
});

test('S2180 list, hash caching and the empty-tab case', () => {
  const fixture = harness();
  fixture.role.prestige = { siege: 500, arena: 0, week: create.weekKey(HARNESS_NOW) };
  fixture.m.handle(fixture.ws, 2160, listBody(1, 1, 0));
  const listed = readList(fixture.last(2180).b);
  assert.equal(listed.sale, 1);
  assert.equal(listed.goods, 1);
  assert.equal(listed.balance, 500);
  assert.equal(listed.same, false);
  assert.equal(listed.rows.length, 12);
  assert.deepEqual(listed.rows[0], { id: 1, item: 102301, price: 150 });
  assert.equal(listed.hash, fixture.m.hash(1, 1));

  // Asking again with the hash the client just cached returns no rows.
  fixture.m.handle(fixture.ws, 2160, listBody(1, 1, listed.hash));
  assert.equal(readList(fixture.last(2180).b).same, true);
  // A different tab has its own hash.
  assert.notEqual(fixture.m.hash(1, 1), fixture.m.hash(2, 1));
  fixture.m.handle(fixture.ws, 2160, listBody(1, 2, listed.hash));
  const empty = readList(fixture.last(2180).b);
  assert.equal(empty.same, false);
  assert.deepEqual(empty.rows, []);
  // Out-of-range sale/goods are dropped silently.
  const before = fixture.packets.length;
  fixture.m.handle(fixture.ws, 2160, listBody(3, 1, 0));
  fixture.m.handle(fixture.ws, 2160, listBody(1, 4, 0));
  assert.equal(fixture.packets.length, before);
});

test('C2161 buy spends the right prestige pool and answers S2181', () => {
  const fixture = harness();
  fixture.m.login(fixture.ws);
  assert.equal(fixture.last(936).b.readInt32BE(0), 0, 'arena balance pushed on login');
  fixture.role.prestige.arena = 1000;
  fixture.role.prestige.siege = 1000;

  // Row 21 (Thẻ Thành Chiến) is an arena row priced 10.
  fixture.m.handle(fixture.ws, 2161, buyBody(21, 3));
  const ok = fixture.last(2181).b;
  assert.equal(ok.length, 11);
  assert.equal(ok[0], 2);
  assert.equal(ok.readInt32BE(1), 970);
  assert.equal(ok.readInt32BE(5), 21);
  assert.equal(ok.readUInt16BE(9), 3);
  assert.deepEqual(fixture.granted.at(-1), [723281, 3]);
  assert.equal(fixture.role.prestige.siege, 1000, 'siege pool untouched');
  assert.equal(fixture.last(936).b.readInt32BE(0), 970);

  // Row 1 is a siege row priced 150.
  fixture.m.handle(fixture.ws, 2161, buyBody(1, 2));
  assert.equal(fixture.role.prestige.siege, 700);
  assert.ok(fixture.changes() > 0, 'attr packet refresh requested for the siege pool');
});

test('buy validation: unknown row, count bounds, balance and bag', () => {
  const fixture = harness();
  fixture.role.prestige = { siege: 100, arena: 100, week: create.weekKey(HARNESS_NOW) };
  const refused = () => {
    const packetCount = fixture.packets.filter((packet) => packet.id === 112).length;
    return packetCount;
  };
  const before = refused();
  fixture.m.handle(fixture.ws, 2161, buyBody(9999, 1));
  fixture.m.handle(fixture.ws, 2161, buyBody(21, 0));
  fixture.m.handle(fixture.ws, 2161, buyBody(21, 1000));
  fixture.m.handle(fixture.ws, 2161, buyBody(1, 1)); // price 150 > balance 100
  assert.equal(refused() - before, 4);
  assert.equal(
    fixture.packets.some((packet) => packet.id === 2181),
    false,
  );
  assert.equal(fixture.role.prestige.siege, 100);
  assert.equal(fixture.role.prestige.arena, 100);
  assert.equal(fixture.saves(), 0);

  // A full bag (or an item id the local catalog does not know) refuses without charging.
  const fixture2 = harness({
    inventory: { grant: () => false, snapshot: () => {} },
  });
  fixture2.role.prestige = { siege: 0, arena: 500, week: create.weekKey(HARNESS_NOW) };
  assert.match(fixture2.m.buy(fixture2.ws, 21, 1), /túi|danh mục/i);
  assert.equal(fixture2.role.prestige.arena, 500);
  assert.equal(create.constants.MAX_COUNT, 999);
});

test('award gates on level 60 and pushes the right balance packet', () => {
  const fixture = harness();
  fixture.role.level = 59;
  assert.match(fixture.m.award(fixture.ws, 1, 10), /cấp 60/);
  fixture.role.level = 60;
  assert.equal(fixture.m.award(fixture.ws, 1, 10), null);
  assert.equal(fixture.m.siege(fixture.role), 10);
  assert.equal(fixture.m.award(fixture.ws, 2, 25), null);
  assert.equal(fixture.m.arena(fixture.role), 25);
  assert.equal(fixture.last(936).b.readInt32BE(0), 25);
  assert.match(fixture.m.award(fixture.ws, 3, 1), /không hợp lệ/);
  assert.match(fixture.m.award(fixture.ws, 1, -5), /không hợp lệ/);
  assert.match(fixture.m.award(fixture.ws, 1, 1.5), /không hợp lệ/);
});

test('awardEvent routes every sampled event to the right pool', () => {
  const fixture = harness();
  // Sampled local balance: the keys, not the numbers, are the contract with a future
  // siege/arena module. Each one still has to land in the pool its event belongs to.
  for (const [event, sale] of Object.entries(create.earnSale)) {
    const fixture = harness();
    assert.equal(fixture.m.awardEvent(fixture.ws, event), null, event);
    assert.equal(fixture.m.balance(fixture.role, sale), create.earn[event]);
    assert.equal(
      fixture.m.balance(fixture.role, sale === 1 ? 2 : 1),
      0,
      'the other pool is untouched',
    );
  }
  assert.equal(fixture.m.awardEvent(fixture.ws, 'siegeKill', 7), null);
  assert.equal(fixture.m.siege(fixture.role), create.earn.siegeKill * 7);
  assert.match(fixture.m.awardEvent(fixture.ws, 'nothingLikeThis'), /không hợp lệ/);
  assert.match(fixture.m.awardEvent(fixture.ws, 'siegeKill', 0), /không hợp lệ/);
  assert.match(fixture.m.awardEvent(fixture.ws, 'siegeKill', 1.5), /không hợp lệ/);
  // The level gate is the client's own shop hint, and it is not quest-based.
  fixture.role.level = 59;
  assert.match(fixture.m.awardEvent(fixture.ws, 'arenaWin'), /cấp 60/);
  // Everything a siege/arena module needs is reachable from the module surface.
  assert.deepEqual(Object.keys(fixture.m.earn).sort(), Object.keys(create.earnSale).sort());
});

test('prestige resets at Monday 00:00 (UTC+7)', () => {
  assert.equal(create.weekKey(Date.parse('2026-12-04T05:00:00Z')), '2026-11-30');
  // 2026-12-06 18:00Z is already Monday 2026-12-07 01:00 at UTC+7.
  assert.equal(create.weekKey(Date.parse('2026-12-06T18:00:00Z')), '2026-12-07');
  let clock = Date.parse('2026-12-04T05:00:00Z');
  const fixture = harness({ now: () => clock });
  fixture.m.init(fixture.role);
  fixture.role.prestige.siege = 900;
  fixture.role.prestige.arena = 800;
  fixture.m.init(fixture.role);
  assert.equal(fixture.role.prestige.siege, 900, 'same week keeps the balance');
  clock = Date.parse('2026-12-07T01:00:00Z');
  fixture.m.init(fixture.role);
  assert.deepEqual(fixture.role.prestige, { week: '2026-12-07', siege: 0, arena: 0 });
});

test('arenaPool hands the Luận Kiếm pool to the arena module', () => {
  const fixture = harness({
    arenaPool: {
      get: (role) => role.arena.prestige,
      set: (role, prestige) => (role.arena.prestige = prestige),
    },
  });
  fixture.role.arena = { prestige: 100 };
  fixture.m.login(fixture.ws);
  assert.equal(
    fixture.packets.some((packet) => packet.id === 936),
    false,
    '936 stays with the arena module',
  );
  assert.equal(fixture.m.arena(fixture.role), 100);
  assert.equal(fixture.m.buy(fixture.ws, 21, 4), null); // row 21 costs 10
  assert.equal(fixture.role.arena.prestige, 60);
  assert.equal(fixture.role.prestige.arena, 0, "the module's own field is left alone");
  assert.equal(fixture.last(2181).b.readInt32BE(1), 60);
  fixture.m.handle(fixture.ws, 2160, listBody(2, 2, 0));
  assert.equal(readList(fixture.last(2180).b).balance, 60);
  // The Thành Chiến pool still lives on the role.
  assert.equal(fixture.m.award(fixture.ws, 1, 7), null);
  assert.equal(fixture.role.prestige.siege, 7);
});

test('fixed inbound body sizes and unknown packets', () => {
  const fixture = harness();
  assert.deepEqual(create.packets.sizes, { 2160: 6, 2161: 6 });
  assert.throws(() => fixture.m.handle(fixture.ws, 2160, Buffer.alloc(5)), /length/);
  assert.throws(() => fixture.m.handle(fixture.ws, 2161, Buffer.alloc(7)), /length/);
  assert.equal(fixture.m.handle(fixture.ws, 2180, Buffer.alloc(6)), false);
  fixture.ws.ready = false;
  const before = fixture.packets.length;
  assert.equal(fixture.m.handle(fixture.ws, 2160, listBody(1, 1, 0)), true);
  assert.equal(fixture.packets.length, before);
});
