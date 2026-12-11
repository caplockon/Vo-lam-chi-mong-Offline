const { test } = require('node:test'),
  assert = require('node:assert/strict');
const { Writer } = require('../../src/network/codec.cjs');
const create = require('../../src/gameplay/social/teams-and-friends.cjs');
const body = (callback) => {
  const writer = new Writer();
  callback?.(writer);
  return writer.bytes();
};
test('team invitations require consent, leader controls membership, and logout clears team', () => {
  const first = { ready: true, role: { id: 1, name: 'A', level: 1, scene: 1, x: 1, y: 1 } },
    packet = { ready: true, role: { id: 2, name: 'B', level: 1, scene: 1, x: 1, y: 1 } };
  const packets = [],
    fixture = create({
      send: (peer, id, callback) => packets.push({ p: peer, id, b: body(callback) }),
      clients: new Set([first, packet]),
      roles: () => [first.role, packet.role],
      save: () => {},
      scenes: new Map(),
      stats: () => ({ hp: 100 }),
    });
  fixture.handle(
    first,
    421,
    body((writer) => writer.u8(1).str('B')),
  );
  assert.equal(packets.find((packet) => packet.id === 437).p, packet);
  fixture.handle(
    packet,
    422,
    body((writer) => writer.u8(1).i32(999)),
  );
  fixture.info(packet);
  assert.equal(packets.at(-1).b.readInt32BE(4), -1);
  fixture.handle(
    packet,
    422,
    body((writer) => writer.u8(1).i32(1)),
  );
  fixture.info(packet);
  assert.equal(packets.at(-1).b.readInt32BE(4), 1);
  fixture.handle(
    packet,
    425,
    body((writer) => writer.i32(1)),
  );
  fixture.info(first);
  assert.equal(packets.at(-1).b.readInt32BE(4), 1);
  fixture.handle(
    first,
    426,
    body((writer) => writer.i32(2)),
  );
  fixture.logout(first);
  fixture.info(first);
  assert.equal(packets.at(-1).b.readInt32BE(4), -1);
  assert.throws(() => fixture.handle(packet, 430, Buffer.alloc(1)), /length/);
});
test('friend acceptance persists both sides and paginated lists use client wire format', () => {
  const first = { ready: true, role: { id: 1, name: 'A', level: 1 } },
    packet = { ready: true, role: { id: 2, name: 'B', level: 2 } },
    packets = [];
  let saves = 0;
  const fixture = create({
    send: (peer, id, callback) => packets.push({ p: peer, id, b: body(callback) }),
    clients: new Set([first, packet]),
    roles: () => [first.role, packet.role],
    save: () => saves++,
    scenes: new Map(),
    stats: () => ({ hp: 100 }),
  });
  fixture.handle(
    first,
    392,
    body((writer) => writer.u8(0).str('B')),
  );
  assert.equal(packets.at(-1).id, 405);
  fixture.handle(
    packet,
    394,
    body((writer) => writer.u32(1).u8(1)),
  );
  assert.deepEqual(first.role.friends, [2]);
  assert.deepEqual(packet.role.friends, [1]);
  assert.equal(saves, 1);
  fixture.handle(
    first,
    407,
    body((writer) => writer.u8(0).u8(1).u32(123).u16(0).u8(30).str('')),
  );
  const payload = packets.at(-1);
  assert.equal(payload.id, 414);
  assert.equal(payload.b.readUInt32BE(1), 123);
  assert.equal(payload.b.readUInt16BE(8), 1);
  fixture.handle(
    first,
    393,
    body((writer) => writer.u8(0).u32(2)),
  );
  assert.deepEqual(first.role.friends, []);
});
