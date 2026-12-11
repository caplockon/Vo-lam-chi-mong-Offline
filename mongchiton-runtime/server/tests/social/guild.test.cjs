const { test } = require('node:test'),
  assert = require('node:assert/strict');
const { Writer } = require('../../src/network/codec.cjs'),
  create = require('../../src/gameplay/social/guild.cjs');
const body = (callback) => {
  const writer = new Writer();
  callback?.(writer);
  return writer.bytes();
};
function fixture() {
  const roles = [1, 2, 3].map((id) => ({
      id,
      name: 'P' + id,
      level: 30,
      copper: 2000000,
      inventory: { slots: [{ slot: 100, id: 1209, count: 1 }] },
    })),
    clients = new Set(roles.map((role) => ({ ready: true, role }))),
    packets = [];
  const options = {
    send: (ws, id, callback) => packets.push({ ws, id, b: body(callback) }),
    clients,
    roles: () => roles,
    save: () => {},
  };
  return { roles, clients, packets, options, api: create(options), peers: [...clients] };
}
const createBody = () => body((writer) => writer.str('Bang A').str('Thông báo').str('Cờ A').u8(1));
test('guild creation charges exactly once; permission, invitation consent and persistence', () => {
  const { roles, peers, packets, api, options } = fixture(),
    [first, packet, current] = peers;
  api.handle(first, 1801, createBody());
  assert.equal(roles[0].copper, 1000000);
  assert.equal(roles[0].inventory.slots.length, 0);
  assert.equal(roles[0].guildData.members[0].rank, 1);
  api.handle(first, 1801, createBody());
  assert.equal(roles[0].copper, 1000000);
  api.handle(
    first,
    458,
    body((writer) => writer.str('P2')),
  );
  assert.equal(packets.find((packet) => packet.id === 482).ws, packet);
  api.handle(
    packet,
    459,
    body((writer) => writer.i32(1).u8(1)),
  );
  assert.equal(roles[0].guildData.members.length, 2);
  api.handle(
    packet,
    464,
    body((writer) => writer.str('Hack')),
  );
  assert.equal(roles[0].guildData.notice, 'Thông báo');
  api.handle(
    current,
    459,
    body((writer) => writer.i32(1).u8(1)),
  );
  assert.equal(roles[0].guildData.members.length, 2);
  api.handle(
    first,
    462,
    body((writer) => writer.i32(2).u8(1)),
  );
  assert.equal(roles[0].guildData.members.find((member) => member.id === 2).rank, 1);
  const restored = JSON.parse(JSON.stringify(roles)),
    second = create({ ...options, roles: () => restored });
  second.login(packet);
  assert.equal(packets.at(-2).id, 475);
  assert.equal(packets.at(-2).b.readInt32BE(0), 1);
  api.handle(first, 460, Buffer.alloc(0));
  assert.equal(roles[0].guildData.members.length, 1);
  api.handle(packet, 471, Buffer.alloc(0));
  assert.equal(roles[0].guildData, undefined);
});
test('guild applications, donations and malformed requests protect currency and membership', () => {
  const { roles, peers, api } = fixture(),
    [first, packet] = peers;
  api.handle(first, 1801, createBody());
  api.handle(
    packet,
    455,
    body((writer) => writer.i32(1)),
  );
  assert.equal(roles[0].guildData.applies.length, 1);
  api.handle(
    first,
    457,
    body((writer) => writer.i32(2).u8(1)),
  );
  assert.equal(roles[0].guildData.members.length, 2);
  for (const amount of [NaN, Infinity, -100, 10001.5, 3000000])
    api.handle(
      packet,
      467,
      body((writer) => writer.f64(amount)),
    );
  assert.equal(roles[1].copper, 2000000);
  api.handle(
    packet,
    467,
    body((writer) => writer.f64(300000)),
  );
  assert.equal(roles[1].copper, 1700000);
  assert.equal(roles[0].guildData.copper, 300000);
  assert.equal(roles[0].guildData.members[1].gong, 1);
  assert.throws(() => api.handle(packet, 464, Buffer.from([0, 10])), /length/);
});

test('token donations aggregate duplicate rows before charging and retain copper contribution', () => {
  const { roles, peers, api } = fixture(),
    [first] = peers;
  api.handle(first, 1801, createBody());
  roles[0].inventory.slots.push({ slot: 100, id: 2031, count: 3 });
  api.handle(
    first,
    1804,
    body((writer) => writer.u8(2).i32(2031).i32(2).i32(2031).i32(2)),
  );
  assert.equal(roles[0].inventory.slots[0].count, 3);
  api.handle(
    first,
    1804,
    body((writer) => writer.u8(1).i32(2031).i32(3)),
  );
  assert.equal(roles[0].inventory.slots.length, 0);
  assert.equal(roles[0].guildData.tokens[2031], 3);
  api.handle(
    first,
    467,
    body((writer) => writer.f64(300000)),
  );
  assert.equal(roles[0].guildData.members[0].gong, 4);
});
