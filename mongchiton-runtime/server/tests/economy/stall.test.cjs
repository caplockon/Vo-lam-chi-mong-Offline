const { test } = require('node:test'),
  assert = require('node:assert/strict');
const { Writer } = require('../../src/network/codec.cjs');
const createStall = require('../../src/gameplay/economy/stall.cjs');
const createMail = require('../../src/gameplay/economy/mail.cjs');
const createInventory = require('../../src/gameplay/items/inventory.cjs');
const { C: CLIENT_PACKET, S: SERVER_PACKET, KIND, LISTING_MS } = createStall;

const body = (callback) => {
  const writer = new Writer();
  callback?.(writer);
  return writer.bytes();
};
const POTION = 900001,
  SWORD = 900101;
function role(id, name, slots = []) {
  return {
    id,
    name,
    level: 20,
    copper: 1000,
    wallet: { gold: 100, locked: 0 },
    inventory: { pages: 1, slots, cooldown: 0, originalCatalogVersion: 2 },
  };
}
function harness(roles, online = []) {
  const packets = [],
    clients = new Set(online),
    clock = { t: Date.parse('2026-12-01T00:00:00Z') };
  let saves = 0;
  const send = (peer, id, callback) => packets.push({ p: peer, id, b: body(callback) });
  const save = () => {
      saves++;
    },
    now = () => clock.t;
  const inventory = createInventory({ send, save });
  const mail = createMail({ send, clients, roles: () => roles, save, inventory, now });
  const api = createStall({ send, clients, roles: () => roles, save, inventory, mail, now });
  const last = (id, who) =>
    [...packets].reverse().find((x) => x.id === id && (!who || x.p === who));
  return { api, mail, packets, clients, clock, last, saves: () => saves };
}
function read(body) {
  let peer = 0;
  const take = (count) => {
    const at = peer;
    peer += count;
    return at;
  };
  return {
    u8: () => body.readUInt8(take(1)),
    u16: () => body.readUInt16BE(take(2)),
    i16: () => body.readInt16BE(take(2)),
    i32: () => body.readInt32BE(take(4)),
    u32: () => body.readUInt32BE(take(4)),
    str: () => {
      const length = body.readUInt16BE(take(2)),
        at = take(length);
      return body.toString('utf8', at, at + length);
    },
    left: () => body.length - peer,
  };
}
// Rows as the client's `p()` reader in chunk-BIDSEZE7 sees them.
function rows(role) {
  const out = [];
  for (let count = role.u8(); count > 0; count--) {
    const item = { slot: role.i16(), id: role.i32(), count: role.i32() };
    role.u8();
    item.bind = role.u8();
    role.i32();
    role.u8();
    role.u8();
    role.u8();
    role.i32();
    role.u8();
    role.u8();
    role.u8();
    role.u8();
    out.push({ item, copper: role.i32(), gold: role.i32(), lot: role.u32() });
  }
  return out;
}
const mine = (hash, ws) => {
  const reader = read(hash.last(SERVER_PACKET.Mine, ws).b);
  const name = reader.str(),
    list = rows(reader);
  return { name, rows: list, open: reader.u8() };
};
const buy = (hash, ws, owner, row, patch = {}) =>
  hash.api.handle(
    ws,
    CLIENT_PACKET.Buy,
    body((writer) => {
      const x = { ...row.item, ...row, ...patch };
      writer.i32(owner).i16(x.slot).u32(x.lot).i32(x.id).i32(x.copper).i32(x.gold).i32(x.count);
    }),
  );
const noticeOf = (hash, ws) => hash.last(112, ws).b.toString('utf8', 3);

test('listing escrows the stack; the market lists, searches and shows the stall', () => {
  const seller = role(1, 'Lão Bán', [
    { slot: 100, id: POTION, count: 20 },
    { slot: 101, id: SWORD, count: 1, bind: true },
  ]);
  const buyer = role(2, 'Khách');
  const state = { ready: true, role: seller },
    packet = { ready: true, role: buyer };
  const fixture = harness([seller, buyer], [state, packet]);
  fixture.api.handle(
    state,
    CLIENT_PACKET.Name,
    body((writer) => writer.str('  Tiệm Thuốc Của Lão Bán Rất Dài  ')),
  );
  fixture.api.handle(
    state,
    CLIENT_PACKET.List,
    body((writer) => writer.i16(100).i32(500).i32(0)),
  );
  fixture.api.handle(
    state,
    CLIENT_PACKET.List,
    body((writer) => writer.i16(101).i32(5).i32(0)),
  );
  assert.match(noticeOf(fixture, state), /khóa/);
  fixture.api.handle(
    state,
    CLIENT_PACKET.List,
    body((writer) => writer.i16(102).i32(0).i32(0)),
  );
  assert.match(noticeOf(fixture, state), /không được là 0/);
  const message = mine(fixture, state);
  assert.equal([...message.name].length, 18);
  assert.equal(message.open, 10);
  assert.deepEqual(
    message.rows.map((row) => [row.item.id, row.item.count, row.copper, row.gold]),
    [[POTION, 20, 500, 0]],
  );
  assert.equal(
    seller.inventory.slots.some((item) => item.id === POTION),
    false,
    'the stack left the bag',
  );

  for (const [kind, key, count] of [
    [KIND.None, '', 1],
    [KIND.Seller, 'lão', 1],
    [KIND.Item, 'kim sang', 1],
    [KIND.Item, 'kiếm', 0],
    [KIND.Soul, 'ngựa', 0],
  ]) {
    fixture.api.handle(
      packet,
      CLIENT_PACKET.Market,
      body((writer) => writer.i16(1).u8(kind).str(key)),
    );
    const reader = read(fixture.last(SERVER_PACKET.Market, packet).b);
    assert.deepEqual([reader.i16(), reader.i16()], [1, 1]);
    const count2 = reader.u8();
    assert.equal(count2, count, `${kind}:${key}`);
    if (count) {
      assert.equal(reader.i32(), 1);
      assert.equal(reader.str(), 'Lão Bán');
      reader.i32();
      reader.str();
      assert.equal(reader.u8(), 1);
      assert.equal(reader.u8(), 0);
    }
    assert.equal(reader.i16(), count);
  }
  fixture.api.handle(
    packet,
    CLIENT_PACKET.View,
    body((writer) => writer.i32(1)),
  );
  const reader = read(fixture.last(SERVER_PACKET.View, packet).b);
  assert.equal(reader.i32(), 1);
  assert.equal(reader.str(), 'Lão Bán');
  assert.equal(reader.u16(), 20);
  reader.str();
  const shown = rows(reader);
  assert.equal(shown[0].item.bind, 0);
  assert.equal(reader.left(), 0);
  // Viewing a stall whose owner is not the first role in the roster (the owner id is read once).
  fixture.api.handle(
    state,
    CLIENT_PACKET.View,
    body((writer) => writer.i32(2)),
  );
  assert.equal(read(fixture.last(SERVER_PACKET.View, state).b).i32(), 2);
  fixture.api.handle(
    state,
    CLIENT_PACKET.View,
    body((writer) => writer.i32(99)),
  );
  assert.match(noticeOf(fixture, state), /Không tìm thấy gian hàng/);
});

test('buying is atomic, pays an offline seller, and the same lot cannot be bought twice', () => {
  const seller = role(1, 'Lão Bán', [{ slot: 100, id: SWORD, count: 1, dur: 4 }]);
  const buyer = role(2, 'Khách'),
    other = role(3, 'Kẻ Chậm');
  const state = { ready: true, role: seller },
    packet = { ready: true, role: buyer },
    options = { ready: true, role: other };
  const fixture = harness([seller, buyer, other], [state, packet, options]);
  fixture.api.handle(
    state,
    CLIENT_PACKET.List,
    body((writer) => writer.i16(100).i32(300).i32(10)),
  );
  const row = mine(fixture, state).rows[0];
  fixture.clients.delete(state); // seller logs off
  // Stale price or id: refused.
  buy(fixture, packet, 1, row, { copper: 299 });
  assert.match(noticeOf(fixture, packet), /đã thay đổi/);
  buy(fixture, packet, 1, row, { id: POTION });
  buy(fixture, state, 1, row);
  assert.match(noticeOf(fixture, state), /chính mình/);
  const saves = fixture.saves();
  buy(fixture, packet, 1, row);
  assert.equal(fixture.saves(), saves + 2, 'the purchase and the sale-notice mail');
  assert.equal(buyer.copper, 700);
  assert.equal(buyer.wallet.gold, 90);
  assert.equal(seller.copper, 1300);
  assert.equal(seller.wallet.gold, 110);
  assert.equal(
    buyer.inventory.slots.filter((item) => item.id === SWORD && item.dur === 4).length,
    1,
  );
  assert.equal(fixture.api.state(seller).rows.length, 0);
  assert.equal(fixture.api.state(seller).log[0].buyer, 'Khách');
  assert.equal(fixture.mail.box(seller).list.length, 1, 'the offline seller is told by mail');
  // Again, from the same buyer and from another: nothing more changes hands.
  buy(fixture, packet, 1, row);
  buy(fixture, options, 1, row);
  assert.equal(buyer.copper, 700);
  assert.equal(other.copper, 1000);
  assert.equal(seller.copper, 1300);
  assert.equal(buyer.inventory.slots.filter((item) => item.id === SWORD).length, 1);
  assert.equal(other.inventory.slots.length, 0);
  // Taking it back after the sale does nothing either.
  fixture.clients.add(state);
  fixture.api.handle(
    state,
    CLIENT_PACKET.Remove,
    body((writer) => writer.i16(row.item.slot)),
  );
  assert.equal(seller.inventory.slots.length, 0);
  // At login the seller sees the sale in the stall log.
  fixture.api.login(state);
  const sold = read(fixture.last(SERVER_PACKET.Sold, state).b);
  sold.u8();
  sold.u8();
  sold.u8();
  assert.equal(sold.str(), 'Khách');
  sold.str();
  assert.equal(sold.i32(), 300);
  assert.equal(sold.i32(), 10);
});

test('an online seller is paid live; poor or full-bagged buyers are refused without loss', () => {
  const seller = role(1, 'Lão Bán', [{ slot: 100, id: SWORD, count: 1 }]);
  const full = Array.from({ length: 30 }, (_, i) => ({ slot: 100 + i, id: SWORD, count: 1 }));
  const poor = role(2, 'Nghèo'),
    stuffed = role(3, 'Đầy Túi', full),
    rich = role(4, 'Giàu');
  poor.copper = 10;
  const state = { ready: true, role: seller },
    peer = { ready: true, role: poor },
    file = { ready: true, role: stuffed },
    result = { ready: true, role: rich };
  const fixture = harness([seller, poor, stuffed, rich], [state, peer, file, result]);
  fixture.api.handle(
    state,
    CLIENT_PACKET.List,
    body((writer) => writer.i16(100).i32(100).i32(0)),
  );
  const row = mine(fixture, state).rows[0];
  buy(fixture, peer, 1, row);
  assert.match(noticeOf(fixture, peer), /Không đủ đồng/);
  buy(fixture, file, 1, row);
  assert.match(noticeOf(fixture, file), /không đủ chỗ/);
  assert.equal(stuffed.copper, 1000);
  assert.equal(fixture.api.state(seller).rows.length, 1);
  buy(fixture, result, 1, row);
  assert.equal(seller.copper, 1100);
  assert.ok(fixture.last(SERVER_PACKET.Sold, state), 'the seller sees the sale as it happens');
  assert.equal(fixture.mail.box(seller).list.length, 0);
});

test('taking stock back returns it to the bag; a full stall refuses more', () => {
  const slots = Array.from({ length: 11 }, (_, i) => ({ slot: 100 + i, id: SWORD, count: 1 }));
  const seller = role(1, 'Lão Bán', slots),
    state = { ready: true, role: seller };
  const fixture = harness([seller], [state]);
  for (let i = 0; i < 11; i++)
    fixture.api.handle(
      state,
      CLIENT_PACKET.List,
      body((writer) =>
        writer
          .i16(100 + i)
          .i32(1)
          .i32(0),
      ),
    );
  assert.match(noticeOf(fixture, state), /giới hạn 10/);
  assert.equal(fixture.api.state(seller).rows.length, 10);
  assert.equal(seller.inventory.slots.length, 1);
  const row = mine(fixture, state).rows[3];
  fixture.api.handle(
    state,
    CLIENT_PACKET.Remove,
    body((writer) => writer.i16(row.item.slot)),
  );
  fixture.api.handle(
    state,
    CLIENT_PACKET.Remove,
    body((writer) => writer.i16(row.item.slot)),
  );
  assert.equal(seller.inventory.slots.length, 2, 'removed once, not twice');
  assert.equal(fixture.api.state(seller).rows.length, 9);
});

test('expired stock goes home by mail, once', () => {
  const seller = role(1, 'Lão Bán', [{ slot: 100, id: POTION, count: 7 }]),
    state = { ready: true, role: seller };
  const fixture = harness([seller], []);
  fixture.api.handle(
    state,
    CLIENT_PACKET.List,
    body((writer) => writer.i16(100).i32(5).i32(0)),
  );
  fixture.clock.t += LISTING_MS - 1000;
  fixture.api.sweep(true);
  assert.equal(fixture.api.state(seller).rows.length, 1);
  fixture.clock.t += 2000;
  fixture.api.sweep(true);
  fixture.api.sweep(true);
  assert.equal(fixture.api.state(seller).rows.length, 0);
  const box = fixture.mail.box(seller).list;
  assert.equal(box.length, 1);
  assert.deepEqual(
    box[0].items.map((item) => [item.id, item.count]),
    [[POTION, 7]],
  );
  // Claim it back.
  const ws = { ready: true, role: seller };
  fixture.mail.handle(
    ws,
    createMail.C.Claim,
    body((writer) => writer.i32(box[0].id)),
  );
  assert.equal(
    seller.inventory.slots.reduce(
      (total, item) => total + (item.id === POTION ? item.count : 0),
      0,
    ),
    7,
  );
});

test('malformed stall bodies close the socket', () => {
  const seller = role(1, 'Lão Bán'),
    state = { ready: true, role: seller };
  const fixture = harness([seller], [state]);
  assert.throws(() => fixture.api.handle(state, CLIENT_PACKET.List, Buffer.alloc(9)));
  assert.throws(() => fixture.api.handle(state, CLIENT_PACKET.Buy, Buffer.alloc(25)));
  assert.throws(() => fixture.api.handle(state, CLIENT_PACKET.Market, Buffer.alloc(3)));
  assert.equal(fixture.api.handle(state, 2126, Buffer.alloc(0)), false);
});
