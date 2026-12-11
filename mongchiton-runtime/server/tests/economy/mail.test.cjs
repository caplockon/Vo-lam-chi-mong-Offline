const { test } = require('node:test'),
  assert = require('node:assert/strict');
const { Writer } = require('../../src/network/codec.cjs');
const createMail = require('../../src/gameplay/economy/mail.cjs');
const createInventory = require('../../src/gameplay/items/inventory.cjs');
const { C: CLIENT_PACKET, S: SERVER_PACKET, FLAG, OP, CODE } = createMail;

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
function harness(roles, online = [], clock = { t: Date.parse('2026-12-01T00:00:00Z') }) {
  const packets = [],
    clients = new Set(online);
  let saves = 0;
  const send = (peer, id, callback) => packets.push({ p: peer, id, b: body(callback) });
  const inventory = createInventory({ send, save: () => {} });
  const api = createMail({
    send,
    clients,
    roles: () => roles,
    save: () => {
      saves++;
    },
    inventory,
    now: () => clock.t,
  });
  const last = (id, who) =>
    [...packets].reverse().find((x) => x.id === id && (!who || x.p === who));
  return { api, packets, clients, clock, last, saves: () => saves };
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
    i32: () => body.readInt32BE(take(4)),
    u32: () => body.readUInt32BE(take(4)),
    f64: () => body.readDoubleBE(take(8)),
    str: () => {
      const length = body.readUInt16BE(take(2)),
        at = take(length);
      return body.toString('utf8', at, at + length);
    },
    left: () => body.length - peer,
  };
}
const resultOf = (peer) => {
  const reader = read(peer.b);
  return {
    op: reader.u8(),
    code: reader.u8(),
    id: reader.i32(),
    done: reader.u16(),
    left: reader.u16(),
    total: reader.u16(),
    unread: reader.u16(),
    gifts: reader.u16(),
    row: reader.u8(),
  };
};

test('mail reaches an offline player by name and shows up as unread at login', () => {
  const rx = role(2, 'Bình');
  const fixture = harness([role(1, 'An'), rx]);
  const id = fixture.api.sendTo('Bình', {
    from: 'Hệ thống',
    title: 'Quà',
    body: 'Chào',
    items: [{ id: POTION, count: 5 }],
    copper: 50,
  });
  assert.ok(id > 0);
  assert.equal(fixture.api.sendTo('Không Có', { title: 'x' }), 0);
  // Stored on the role, so it survives a JSON round trip (state.json and MySQL state_json alike).
  const saved = JSON.parse(JSON.stringify(rx));
  const ws = { ready: true, role: saved };
  const h2 = harness([saved], [ws]);
  h2.api.login(ws);
  const reader = read(h2.last(SERVER_PACKET.Summary, ws).b);
  assert.deepEqual(
    [reader.u16(), reader.u16(), reader.u16(), reader.u8(), reader.u8(), reader.u16()],
    [1, 1, 1, 1, 8, 100],
  );
  h2.api.handle(
    ws,
    CLIENT_PACKET.List,
    body((writer) => writer.u16(1).u8(8)),
  );
  const page = read(h2.last(SERVER_PACKET.Page, ws).b);
  assert.deepEqual(
    [page.u16(), page.u16(), page.u16(), page.u16(), page.u16(), page.u8()],
    [1, 1, 1, 1, 1, 1],
  );
  assert.equal(page.i32(), id);
  assert.equal(page.u8(), FLAG.Gift | FLAG.System);
  assert.equal(page.str(), 'Hệ thống');
  assert.equal(page.str(), 'Quà');
  page.u32();
  page.u32();
  assert.equal(page.i32(), POTION);
});

test('online recipients get S New; reading marks read and sends the detail', () => {
  const player = role(2, 'Bình'),
    ws = { ready: true, role: player };
  const fixture = harness([player], [ws]);
  const id = fixture.api.deliver(player, {
    title: 'Tin',
    body: 'Nội dung',
    items: [{ id: SWORD, count: 1, dur: 3 }],
    gold: 7,
  });
  const reader = read(fixture.last(SERVER_PACKET.New, ws).b);
  assert.equal(reader.i32(), id);
  assert.equal(reader.u8(), FLAG.Gift | FLAG.System);
  fixture.api.handle(
    ws,
    CLIENT_PACKET.Read,
    body((writer) => writer.i32(id)),
  );
  const packetReader = read(fixture.last(SERVER_PACKET.Detail, ws).b);
  assert.equal(packetReader.i32(), id);
  assert.equal(packetReader.u8() & FLAG.Read, FLAG.Read);
  packetReader.str();
  packetReader.str();
  assert.equal(packetReader.str(), 'Nội dung');
  packetReader.u32();
  packetReader.u32();
  assert.equal(packetReader.f64(), 0);
  assert.equal(packetReader.i32(), 7);
  assert.equal(packetReader.i32(), 0);
  packetReader.f64();
  assert.equal(packetReader.u8(), 0);
  assert.equal(packetReader.u8(), 1);
  assert.equal(packetReader.i32(), SWORD);
  assert.equal(packetReader.i32(), 1);
  assert.equal(packetReader.u8(), 0);
  assert.equal(packetReader.i32(), 0);
  assert.equal(packetReader.u8(), 0);
  assert.equal(packetReader.u8(), 0);
  assert.equal(packetReader.u16(), 0);
  assert.equal(packetReader.left(), 0);
  fixture.api.handle(
    ws,
    CLIENT_PACKET.Read,
    body((writer) => writer.i32(999)),
  );
  assert.equal(resultOf(fixture.last(SERVER_PACKET.Result, ws)).code, CODE.Gone);
});

test('claiming pays once; a second claim and a full bag give nothing', () => {
  const full = Array.from({ length: 30 }, (_, i) => ({ slot: 100 + i, id: SWORD, count: 1 }));
  const player = role(2, 'Bình', full),
    ws = { ready: true, role: player };
  const fixture = harness([player], [ws]);
  const id = fixture.api.deliver(player, { items: [{ id: SWORD, count: 1, dur: 3 }], copper: 500 });
  fixture.api.handle(
    ws,
    CLIENT_PACKET.Claim,
    body((writer) => writer.i32(id)),
  );
  let result = resultOf(fixture.last(SERVER_PACKET.Result, ws));
  assert.equal(result.code, CODE.BagFull);
  assert.equal(player.copper, 1000, 'no money without the items: claims are all-or-nothing');
  assert.equal(player.inventory.slots.length, 30);
  player.inventory.slots.pop();
  fixture.api.handle(
    ws,
    CLIENT_PACKET.Claim,
    body((writer) => writer.i32(id)),
  );
  result = resultOf(fixture.last(SERVER_PACKET.Result, ws));
  assert.equal(result.code, CODE.OK);
  assert.equal(result.row & FLAG.Claimed, FLAG.Claimed);
  assert.equal(player.copper, 1500);
  assert.equal(player.inventory.slots.filter((item) => item.dur === 3).length, 1);
  for (let i = 0; i < 3; i++) {
    fixture.api.handle(
      ws,
      CLIENT_PACKET.Claim,
      body((writer) => writer.i32(id)),
    );
    assert.equal(resultOf(fixture.last(SERVER_PACKET.Result, ws)).code, CODE.NoGift);
    fixture.api.handle(
      ws,
      CLIENT_PACKET.ClaimItem,
      body((writer) => writer.i32(id).u8(0)),
    );
    fixture.api.handle(ws, CLIENT_PACKET.ClaimAll, Buffer.alloc(0));
    fixture.api.handle(
      ws,
      CLIENT_PACKET.ClaimMany,
      body((writer) => writer.u8(2).i32(id).i32(id)),
    );
  }
  assert.equal(player.copper, 1500);
  assert.equal(player.inventory.slots.length, 30);
});

test('claim one line at a time, then the rest', () => {
  const player = role(2, 'Bình'),
    ws = { ready: true, role: player };
  const fixture = harness([player], [ws]);
  const id = fixture.api.deliver(player, {
    items: [
      { id: POTION, count: 2 },
      { id: SWORD, count: 1 },
    ],
    copper: 10,
  });
  fixture.api.handle(
    ws,
    CLIENT_PACKET.ClaimItem,
    body((writer) => writer.i32(id).u8(1)),
  );
  assert.equal(resultOf(fixture.last(SERVER_PACKET.Result, ws)).code, CODE.OK);
  fixture.api.handle(
    ws,
    CLIENT_PACKET.ClaimItem,
    body((writer) => writer.i32(id).u8(1)),
  );
  assert.equal(
    resultOf(fixture.last(SERVER_PACKET.Result, ws)).code,
    CODE.NoGift,
    'a line is claimed once',
  );
  const message = fixture.api.box(player).list[0];
  assert.equal(message.gotLines, 2);
  assert.equal(message.flags & FLAG.Claimed, 0);
  fixture.api.handle(
    ws,
    CLIENT_PACKET.Claim,
    body((writer) => writer.i32(id)),
  );
  assert.equal(message.flags & FLAG.Claimed, FLAG.Claimed);
  assert.equal(player.inventory.slots.filter((item) => item.id === SWORD).length, 1);
  assert.equal(
    player.inventory.slots
      .filter((item) => item.id === POTION)
      .reduce((total, item) => total + item.count, 0),
    2,
  );
  assert.equal(player.copper, 1010);
});

test('delete asks before dropping a gift; bulk read, claim and delete', () => {
  const player = role(2, 'Bình'),
    ws = { ready: true, role: player };
  const fixture = harness([player], [ws]);
  const gift = fixture.api.deliver(player, { title: 'quà', copper: 1 });
  const plain = fixture.api.deliver(player, { title: 'tin' });
  const gift2 = fixture.api.deliver(player, { title: 'quà 2', items: [{ id: POTION, count: 1 }] });
  fixture.api.handle(
    ws,
    CLIENT_PACKET.Delete,
    body((writer) => writer.i32(gift).u8(0)),
  );
  assert.equal(resultOf(fixture.last(SERVER_PACKET.Result, ws)).code, CODE.NeedConfirm);
  assert.equal(fixture.api.box(player).list.length, 3);
  fixture.api.handle(
    ws,
    CLIENT_PACKET.DeleteMany,
    body((writer) => writer.u8(0).u8(2).i32(gift).i32(plain)),
  );
  assert.equal(resultOf(fixture.last(SERVER_PACKET.Result, ws)).code, CODE.NeedConfirm);
  fixture.api.handle(ws, CLIENT_PACKET.ReadAll, Buffer.alloc(0));
  assert.equal(resultOf(fixture.last(SERVER_PACKET.Result, ws)).done, 3);
  fixture.api.handle(ws, CLIENT_PACKET.DeleteRead, Buffer.alloc(0));
  let result = resultOf(fixture.last(SERVER_PACKET.Result, ws));
  assert.equal(result.done, 1, 'only the read mail without a gift goes');
  assert.equal(result.total, 2);
  fixture.api.handle(ws, CLIENT_PACKET.ClaimAll, Buffer.alloc(0));
  result = resultOf(fixture.last(SERVER_PACKET.Result, ws));
  assert.equal(result.op, OP.ClaimAll);
  assert.equal(result.done, 2);
  assert.equal(result.gifts, 0);
  assert.equal(player.copper, 1001);
  fixture.api.handle(
    ws,
    CLIENT_PACKET.Delete,
    body((writer) => writer.i32(gift2).u8(0)),
  );
  assert.equal(
    resultOf(fixture.last(SERVER_PACKET.Result, ws)).code,
    CODE.OK,
    'claimed mail deletes without asking',
  );
  fixture.api.handle(
    ws,
    CLIENT_PACKET.DeleteMany,
    body((writer) => writer.u8(1).u8(1).i32(gift)),
  );
  assert.equal(fixture.api.box(player).list.length, 0);
});

test('a full box makes room from claimed mail and never drops attachments; old mail expires', () => {
  const rx = role(2, 'Bình'),
    clock = { t: Date.parse('2026-12-01T00:00:00Z') };
  const fixture = harness([rx], [], clock);
  for (let i = 0; i < 100; i++) fixture.api.deliver(rx, { title: 'quà ' + i, copper: 1 });
  fixture.api.deliver(rx, { title: 'thêm', copper: 1 });
  assert.equal(fixture.api.box(rx).list.length, 101, 'gift mail is kept past the box size');
  fixture.api.deliver(rx, { title: 'tin' });
  clock.t += 31 * 86400000;
  fixture.api.deliver(rx, { title: 'mới' });
  assert.equal(
    fixture.api.box(rx).list.filter((message) => message.title === 'tin').length,
    0,
    'expired mail with nothing to claim is purged',
  );
  assert.equal(
    fixture.api.box(rx).list.filter((message) => message.title.startsWith('quà')).length,
    100,
  );
});

test('malformed mail bodies close the socket', () => {
  const player = role(2, 'Bình'),
    ws = { ready: true, role: player };
  const fixture = harness([player], [ws]);
  assert.throws(() => fixture.api.handle(ws, CLIENT_PACKET.List, Buffer.alloc(2)));
  assert.throws(() => fixture.api.handle(ws, CLIENT_PACKET.Read, Buffer.alloc(5)));
  assert.throws(() =>
    fixture.api.handle(ws, CLIENT_PACKET.ClaimMany, Buffer.from([2, 0, 0, 0, 1])),
  );
  assert.throws(() => fixture.api.handle(ws, CLIENT_PACKET.ClaimAll, Buffer.alloc(1)));
  assert.equal(fixture.api.handle(ws, 2410, Buffer.alloc(0)), false);
});
