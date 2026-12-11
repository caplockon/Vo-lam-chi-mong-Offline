const { test } = require('node:test'),
  assert = require('node:assert/strict');
const { Writer } = require('../../src/network/codec.cjs');
const create = require('../../src/gameplay/social/mentor.cjs');
const data = require('../../../resolved-data/client-data/mentor.json');

const body = (callback) => {
  const writer = new Writer();
  callback?.(writer);
  return writer.bytes();
};
// S 879 readers, mirroring the ones in src/chunk-QKOR3L2W.js.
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
    f64: () => body.readDoubleBE(take(8)),
    str: () => {
      const length = body.readUInt16BE(take(2)),
        at = take(length);
      return body.toString('utf8', at, at + length);
    },
    left: () => body.length - peer,
  };
}
function peer(id, name, extra = {}) {
  return {
    ready: true,
    role: {
      id,
      name,
      level: 20,
      party: 1,
      head: 10,
      body: 158,
      exp: 0,
      free: 0,
      known: {},
      inventory: { pages: 1, slots: [] },
      ...extra,
    },
  };
}
function harness(peers, opts = {}) {
  const packets = [];
  const api = create({
    send: (peer, id, callback) => packets.push({ p: peer, id, b: body(callback) }),
    clients: new Set(peers),
    roles: () => peers.map((peer) => peer.role),
    save: () => {},
    stats: () => ({ hp: 100, atk: 10, def: 5 }),
    writeItem: (writer, item) =>
      writer
        .i16(item.slot)
        .i32(item.id)
        .i32(item.count || 1)
        .u8(0)
        .u8(1)
        .i32(0)
        .u8(0)
        .u8(0)
        .u8(0)
        .i32(0)
        .u8(0)
        .u8(0)
        .u8(0)
        .u8(0),
    ...opts,
  });
  const last = (id, who) =>
    [...packets].reverse().find((x) => x.id === 879 && x.b[0] === id && (!who || x.p === who));
  return { api, packets, last };
}

test('bái sư needs consent and both sides then see the sư môn roster', () => {
  const player = peer(1, 'Master'),
    packet = peer(2, 'Disciple');
  const { api, last } = harness([player, packet]);
  // b asks a to be its master: mode 0.
  api.handle(
    packet,
    878,
    body((writer) => writer.u8(3).u8(0).i32(1)),
  );
  const ask = last(3, player);
  assert.ok(ask, 'the master gets the Ask packet');
  const reader = read(ask.b.subarray(1));
  assert.equal(reader.u8(), 1, 'kind 1 = "wants to bái sư you"');
  assert.equal(reader.i32(), 2);
  assert.equal(reader.str(), 'Disciple');
  // Refusal leaves nobody bound.
  api.handle(
    player,
    878,
    body((writer) => writer.u8(4).u8(1).i32(2).u8(0)),
  );
  assert.equal(api.state(packet.role).master, 0);
  // A stale answer is ignored, a fresh accept binds.
  api.handle(
    packet,
    878,
    body((writer) => writer.u8(3).u8(0).i32(1)),
  );
  api.handle(
    player,
    878,
    body((writer) => writer.u8(4).u8(1).i32(2).u8(1)),
  );
  assert.equal(api.state(packet.role).master, 1);
  assert.deepEqual(
    api.state(player.role).disciples.map((disciple) => disciple.id),
    [2],
  );

  api.handle(
    packet,
    878,
    body((writer) => writer.u8(1)),
  );
  const mine = read(last(1, packet).b.subarray(1));
  assert.equal(mine.u8(), 0, 'type 0 = disciple view');
  assert.equal(mine.u8(), 1);
  assert.equal(mine.i32(), 1);
  assert.equal(mine.u8(), 1, 'the row flagged master is the sư phụ');

  api.handle(
    player,
    878,
    body((writer) => writer.u8(1)),
  );
  const theirs = read(last(1, player).b.subarray(1));
  assert.equal(theirs.u8(), 1, 'type 1 = master view');
  assert.equal(theirs.u8(), 1);
  theirs.i32();
  assert.equal(theirs.u8(), 0, 'disciples are not flagged master');
});

test('auto-accept, title, kick and leave', () => {
  const player = peer(1, 'Master'),
    packet = peer(2, 'Disciple'),
    player2 = peer(3, 'Other');
  const { api } = harness([player, packet, player2]);
  api.handle(
    player,
    878,
    body((writer) => writer.u8(7).u8(1)),
  );
  assert.equal(api.state(player.role).auto, true);
  api.handle(
    packet,
    878,
    body((writer) => writer.u8(3).u8(0).i32(1)),
  );
  assert.equal(api.state(packet.role).master, 1, 'auto-accept skips the Ask round trip');

  api.handle(
    player,
    878,
    body((writer) => writer.u8(15).i32(2).str('Danh Hiệu Rất Dài')),
  );
  assert.equal(
    [...api.state(player.role).disciples[0].title].length,
    8,
    'title is clamped to 8 chars',
  );
  api.handle(
    player2,
    878,
    body((writer) => writer.u8(15).i32(2).str('x')),
  );
  assert.notEqual(api.state(player.role).disciples[0].title, 'x', 'only the master may retitle');

  api.handle(
    player2,
    878,
    body((writer) => writer.u8(6).i32(2)),
  );
  assert.equal(api.state(packet.role).master, 1, 'a stranger cannot kick');
  api.handle(
    packet,
    878,
    body((writer) => writer.u8(5)),
  );
  assert.equal(api.state(packet.role).master, 0);
  assert.deepEqual(api.state(player.role).disciples, []);
});

test('rewards accrue every five disciple levels and claim through the captured ops', () => {
  const player = peer(1, 'Master'),
    packet = peer(2, 'Disciple', { level: 20 });
  const { api, last } = harness([player, packet]);
  api.bind(player.role, packet.role);
  packet.role.level = 31;
  api.tick(packet);
  const message = api.state(packet.role);
  assert.ok(message.pending.exp > 0 && message.pending.prestige > 0, 'the disciple accrues');
  const row = api.state(player.role).disciples[0];
  assert.ok(row.exp > 0 && row.prestige > 0, 'the master accrues per disciple');

  api.handle(
    player,
    878,
    body((writer) => writer.u8(9).u8(1)),
  );
  const rewards = read(last(9, player).b.subarray(1));
  assert.equal(rewards.u8(), 1);
  assert.equal(rewards.u8(), 1);
  assert.equal(rewards.u8(), 1);
  assert.equal(rewards.i32(), 2);
  assert.equal(rewards.str(), 'Disciple');
  assert.equal(rewards.u16(), 31);
  assert.equal(rewards.f64(), row.exp);

  const prestige = row.prestige;
  api.handle(
    player,
    878,
    body((writer) => writer.u8(8).i32(2)),
  );
  assert.equal(api.state(player.role).prestige, prestige);
  assert.equal(api.state(player.role).disciples[0].exp, 0);
  assert.equal(last(8, player).b[1], 1, 'Claimed answers ok');

  const pending = message.pending.prestige;
  api.handle(
    packet,
    878,
    body((writer) => writer.u8(11)),
  );
  assert.equal(api.state(packet.role).prestige, pending);
  assert.equal(api.state(packet.role).pending.prestige, 0);
});

test('prestige shop charges the captured price and refuses when short', () => {
  const player = peer(1, 'Master'),
    row = data.shop[0];
  const granted = [];
  const { api, last } = harness([player], {
    grant: (role, id, count) => (granted.push([id, count]), true),
  });
  api.handle(
    player,
    878,
    body((writer) => writer.u8(17).u8(3)),
  );
  const shop = read(last(17, player).b.subarray(1));
  assert.equal(shop.u8(), 3, 'the shop kind echoes mentor.json shop[].type');
  assert.equal(shop.u8(), data.shop.length);
  assert.equal(shop.i32(), row.id);
  assert.equal(shop.i32(), row.item);
  assert.equal(shop.i32(), row.price);

  api.handle(
    player,
    878,
    body((writer) => writer.u8(18).i32(row.id).u16(2)),
  );
  assert.deepEqual(granted, [], 'no prestige, no purchase');
  api.state(player.role).prestige = row.price * 2;
  api.handle(
    player,
    878,
    body((writer) => writer.u8(18).i32(row.id).u16(2)),
  );
  assert.deepEqual(granted, [[row.item, 2]]);
  assert.equal(api.state(player.role).prestige, 0);
  assert.ok(last(18, player), 'Bought is sent back');
});

test('Ân Sư Lệnh is consumed for the catalogued exp and only once reported used', () => {
  const player = peer(1, 'Master', {
    level: 50,
    inventory: { pages: 1, slots: [{ slot: 100, id: data.anSu.id, count: 1 }] },
  });
  const { api, last } = harness([player]);
  api.handle(
    player,
    878,
    body((writer) => writer.u8(14)),
  );
  assert.deepEqual(player.role.inventory.slots, []);
  assert.ok(player.role.level > 50, 'the item grants its catalogued drugValue as exp');
  assert.equal(api.state(player.role).usedAnSu, true);
  assert.equal(last(15, player).b[5] & 2, 2, 'the Self flags byte reports usedAnSu');
  api.handle(
    player,
    878,
    body((writer) => writer.u8(14)),
  );
  assert.equal(player.role.inventory.slots.length, 0, 'nothing left to spend');
});

test('candidate paging echoes the request mode and carries the claimable totals', () => {
  const player = peer(1, 'Seeker'),
    packet = peer(2, 'Teacher'),
    player2 = peer(3, 'Young', { level: 10 });
  const { api, last } = harness([player, packet, player2]);
  api.state(player.role).pending = { exp: 1234, prestige: 7 };
  api.handle(
    player,
    878,
    body((writer) => writer.u8(2).u8(0).i32(1).u8(10)),
  );
  const reader = read(last(2, player).b.subarray(1));
  assert.equal(reader.u8(), 0, 'mode echo');
  assert.equal(reader.i32(), 1);
  assert.equal(reader.i32(), 1);
  assert.equal(reader.u8(), 1, 'only the level-15 candidate is listed');
  assert.equal(reader.i32(), 2);
  assert.equal(reader.str(), 'Teacher');
  assert.equal(reader.u16(), 20);
  assert.equal(reader.u16(), 0);
  assert.equal(reader.u16(), data.maxSlot);
  reader.u8();
  assert.equal(reader.f64(), 1234);
  assert.equal(reader.i32(), 7);
  assert.equal(reader.left(), 0, 'the Candidates body is fully consumed');
});

test('the level gate, self-targeting and malformed bodies are refused', () => {
  const player = peer(1, 'Low', { level: 14 }),
    packet = peer(2, 'Teacher');
  const { api } = harness([player, packet]);
  api.handle(
    player,
    878,
    body((writer) => writer.u8(3).u8(0).i32(2)),
  );
  assert.equal(api.state(player.role).master, 0, 'below level 15 nobody may bái sư');
  player.role.level = 20;
  api.handle(
    player,
    878,
    body((writer) => writer.u8(3).u8(0).i32(1)),
  );
  assert.equal(api.state(player.role).master, 0, 'self-targeting is refused');
  assert.throws(
    () =>
      api.handle(
        player,
        878,
        body((writer) => writer.u8(1).u8(0)),
      ),
    /length/,
  );
  assert.throws(
    () =>
      api.handle(
        player,
        878,
        body((writer) => writer.u8(6)),
      ),
    /length/,
  );
  assert.equal(
    api.handle(
      player,
      877,
      body((writer) => writer.u8(1)),
    ),
    false,
    'other packets pass through',
  );
});

test('Cường Thân Dược: the master hands it out daily and the disciple takes it', () => {
  const player = peer(1, 'Master'),
    packet = peer(2, 'Disciple');
  const granted = [];
  const { api, packets } = harness([player, packet], {
    grant: (role, id, count) => (granted.push([role.id, id, count]), true),
  });
  const id = create.constants.MEDICINE_ID_DEFAULT;
  const notices = (who) => packets.filter((x) => x.id === 112 && x.p === who).length;
  // The item exists in the local catalog, so a splice of server/data/items/original-items.json
  // makes the grant land in a real bag slot.
  assert.ok(require('../../data/items/original-items.json').items.some((item) => item.id === id));

  // Without a disciple there is nothing to hand out; without a sư phụ nothing to take.
  api.handle(
    player,
    878,
    body((writer) => writer.u8(12)),
  );
  api.handle(
    packet,
    878,
    body((writer) => writer.u8(13)),
  );
  assert.deepEqual(granted, []);

  api.bind(player.role, packet.role);
  // The disciple cannot take it before the master has made it.
  api.handle(
    packet,
    878,
    body((writer) => writer.u8(13)),
  );
  assert.deepEqual(granted, []);
  assert.ok(notices(packet) >= 2, 'refusals are explained in Vietnamese');

  api.handle(
    player,
    878,
    body((writer) => writer.u8(12)),
  );
  assert.deepEqual(granted, [[1, id, 1]], 'the master keeps one dose');
  assert.equal(api.state(player.role).prestige, create.constants.MEDICINE_PRESTIGE);
  api.handle(
    player,
    878,
    body((writer) => writer.u8(12)),
  );
  assert.equal(granted.length, 1, 'once a day only');

  api.handle(
    packet,
    878,
    body((writer) => writer.u8(13)),
  );
  assert.deepEqual(granted.at(-1), [2, id, 1]);
  api.handle(
    packet,
    878,
    body((writer) => writer.u8(13)),
  );
  assert.equal(granted.length, 2, 'once a day only');

  // The daily locks are separate, so a master who is also a disciple is not blocked.
  const message = api.state(player.role);
  assert.ok(message.craftDay && !message.takeDay);
  assert.equal(message.medicineDay, undefined, 'the pre-split field is folded away');
  // A full bag refuses without consuming the day.
  const player2 = peer(3, 'Full'),
    player3 = peer(4, 'Pupil');
  const full = harness([player2, player3], { grant: () => false });
  full.api.bind(player2.role, player3.role);
  full.api.handle(
    player2,
    878,
    body((writer) => writer.u8(12)),
  );
  assert.equal(full.api.state(player2.role).craftDay, '');
});

test('a pre-split save keeps its Cường Thân Dược day', () => {
  const player = peer(1, 'Old');
  const { api } = harness([player]);
  player.role.mentor = { medicineDay: '2026-12-04' };
  const message = api.state(player.role);
  assert.equal(message.craftDay, '2026-12-04');
  assert.equal(message.takeDay, '2026-12-04');
});

test('Info answers with the client Ot layout and the mentor Info op', () => {
  const player = peer(1, 'Viewer'),
    packet = peer(2, 'Shown', {
      look: [],
      inventory: { pages: 1, slots: [{ slot: 1, id: 2001, count: 1 }] },
    });
  const { api, last } = harness([player, packet]);
  api.handle(
    player,
    878,
    body((writer) => writer.u8(16).i32(2)),
  );
  const reader = read(last(16, player).b.subarray(1));
  assert.equal(reader.i32(), 2);
  assert.equal(reader.i32(), 158);
  const look = reader.u8();
  for (let i = 0; i < look; i++) {
    reader.u8();
    reader.i32();
  }
  assert.ok(reader.f64() >= 0, 'power');
  assert.ok(reader.f64() >= 0, 'realm');
  assert.equal(reader.u8(), 1, 'one worn item');
  reader.u16();
  assert.equal(reader.i32(), 2001);
});
