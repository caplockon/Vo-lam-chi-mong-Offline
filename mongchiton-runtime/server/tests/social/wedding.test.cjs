const { test } = require('node:test'),
  assert = require('node:assert/strict');
const { Writer } = require('../../src/network/codec.cjs');
const create = require('../../src/gameplay/social/wedding.cjs');
const data = require('../../../resolved-data/client-data/wedding.json');

const body = (callback) => {
  const writer = new Writer();
  callback?.(writer);
  return writer.bytes();
};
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
      level: 60,
      sex: id % 2 === 1 ? 0 : 1,
      party: 1,
      head: 10,
      scene: 20001,
      x: 5,
      y: 6,
      copper: 10_000_000,
      points: [1, 2, 3, 4],
      known: {},
      inventory: { pages: 1, slots: [] },
      ...extra,
    },
  };
}
function harness(peers, opts = {}) {
  const packets = [],
    granted = [];
  const api = create({
    send: (peer, id, callback) => packets.push({ p: peer, id, b: body(callback) }),
    clients: new Set(peers),
    roles: () => peers.map((peer) => peer.role),
    save: () => {},
    scenes: new Map([[20001, { id: 20001, name: 'Tân Thủ Thôn' }]]),
    stats: () => ({ hp: 1000, mp: 500, atk: 100, def: 50, crit: 3, dodge: 4 }),
    grant: (role, id, count) => {
      granted.push([role.id, id, count]);
      role.inventory.slots.push({ slot: 100 + role.inventory.slots.length, id, count: count });
      return true;
    },
    ...opts,
  });
  const last = (id, who) =>
    [...packets].reverse().find((x) => x.id === id && (!who || x.p === who));
  return { api, packets, granted, last };
}
// S 898, the client `h` reader in src/chunk-NDEAGGZK.js.
function parseSelf(body) {
  const reader = read(body);
  const out = {
    spouseId: reader.i32(),
    spouseName: reader.str(),
    jade: reader.i32(),
    showJade: reader.i32(),
    favor: reader.i32(),
    flags: reader.u8(),
    cooldownMs: reader.i32(),
    skills: [],
  };
  for (let count = reader.u8(); count > 0; count--) out.skills.push(reader.i32());
  out.husband = reader.str();
  out.wife = reader.str();
  out.at = reader.f64();
  out.head = reader.u8();
  out.left = reader.left();
  return out;
}
const JADE = data.jades[0],
  BETTER = data.jades[2];
const carry = (peer, id) =>
  peer.role.inventory.slots.push({ slot: 100 + peer.role.inventory.slots.length, id, count: 1 });

test('the jade shop and purchase use the captured jades table', () => {
  const player = peer(1, 'A');
  const { api, last, granted } = harness([player]);
  api.handle(player, 882, Buffer.alloc(0));
  const reader = read(last(883, player).b);
  assert.equal(reader.u8(), data.jades.length);
  assert.equal(reader.i32(), JADE.id);
  assert.equal(reader.i32(), JADE.price);
  assert.equal(reader.i32(), JADE.skill1);
  assert.equal(reader.i32(), JADE.skill2);
  assert.equal(reader.i32(), JADE.good1);
  assert.equal(reader.i32(), JADE.good2);

  api.handle(
    player,
    884,
    body((writer) => writer.i32(JADE.id)),
  );
  assert.deepEqual(granted, [[1, JADE.id, 1]]);
  assert.equal(player.role.copper, 10_000_000 - JADE.price);
  player.role.copper = 0;
  api.handle(
    player,
    884,
    body((writer) => writer.i32(BETTER.id)),
  );
  assert.equal(granted.length, 1, 'no copper, no jade');
  api.handle(
    player,
    884,
    body((writer) => writer.i32(1)),
  );
  assert.equal(granted.length, 1, 'a non-jade item id is refused');
});

test('proposal needs a carried jade and consent, then both sides are married', () => {
  const player = peer(1, 'Chàng'),
    packet = peer(2, 'Nàng');
  const { api, last, granted } = harness([player, packet]);
  api.handle(
    player,
    880,
    body((writer) => writer.i32(2)),
  );
  const card = read(last(881, player).b);
  assert.equal(card.i32(), 2);
  card.u8();
  assert.equal(card.str(), 'Nàng');

  api.handle(
    player,
    885,
    body((writer) => writer.i32(2).i32(JADE.id)),
  );
  assert.equal(last(886, packet), undefined, 'without the jade in the bag nothing is sent');
  carry(player, JADE.id);
  api.handle(
    player,
    885,
    body((writer) => writer.i32(2).i32(JADE.id)),
  );
  const affirm = read(last(886, packet).b);
  assert.equal(affirm.i32(), 1);
  affirm.u8();
  assert.equal(affirm.str(), 'Chàng');
  affirm.u16();
  affirm.str();
  affirm.u8();
  assert.equal(affirm.i32(), JADE.id, 'the affirm card carries the jade row');
  assert.equal(affirm.i32(), JADE.skill1);
  assert.equal(affirm.i32(), JADE.skill2);
  assert.equal(affirm.i32(), JADE.good1);
  assert.equal(affirm.i32(), JADE.good2);
  assert.ok(affirm.u16() > 0, 'a countdown in seconds');

  api.handle(
    packet,
    887,
    body((writer) => writer.i32(1).i32(JADE.id).u8(0)),
  );
  assert.equal(api.state(packet.role).spouse, 0, 'refusal leaves both single');
  api.handle(
    player,
    885,
    body((writer) => writer.i32(2).i32(JADE.id)),
  );
  api.handle(
    packet,
    887,
    body((writer) => writer.i32(1).i32(JADE.id).u8(1)),
  );
  assert.equal(api.state(player.role).spouse, 2);
  assert.equal(api.state(packet.role).spouse, 1);
  assert.equal(api.state(player.role).husband, 'Chàng');
  assert.equal(api.state(player.role).wife, 'Nàng');
  assert.ok(
    !player.role.inventory.slots.some((item) => item.id === JADE.id),
    'the pair jade is consumed',
  );
  assert.ok(
    granted.some((group) => group[0] === 1 && group[1] === JADE.good1),
    'sex 0 keeps the left half',
  );
  assert.ok(
    granted.some((group) => group[0] === 2 && group[1] === JADE.good2),
    'sex 1 keeps the right half',
  );

  const success = read(last(888, packet).b);
  assert.equal(success.u8(), 10);
  assert.equal(success.str(), 'Chàng');
  assert.equal(success.u8(), 10);
  assert.deepEqual(
    parseSelf(last(898, player).b).skills,
    [JADE.skill1, JADE.skill2],
    'a grade 1 jade only carries its own Song Phi / Liên Chi tier',
  );
});

test('Self and Info match the client h / N readers', () => {
  const player = peer(1, 'Chàng'),
    player2 = peer(2, 'Nàng');
  const { api, last } = harness([player, player2]);
  api.marry(player.role, player2.role, BETTER.id);
  api.handle(player, 889, Buffer.alloc(0));
  const self = parseSelf(last(898, player).b);
  assert.equal(self.spouseId, 2);
  assert.equal(self.spouseName, 'Nàng');
  assert.equal(self.jade, BETTER.id);
  assert.equal(self.showJade, BETTER.good1);
  assert.equal(self.favor, 0, 'favor starts at zero');
  assert.equal(self.flags & 1, 1, 'the spouse is online');
  assert.equal(self.cooldownMs, 0, 'no Song Phi cooldown pending');
  assert.ok(
    self.skills.includes(6001) &&
      self.skills.includes(BETTER.skill1) &&
      self.skills.includes(BETTER.skill2),
  );
  assert.equal(self.husband, 'Chàng');
  assert.equal(self.wife, 'Nàng');
  assert.ok(self.at > 0, 'marriedAt');
  assert.equal(self.head, 10);
  assert.equal(self.left, 0, 'the Self body is fully consumed');

  const info = read(last(890, player).b);
  assert.equal(info.i32(), BETTER.id);
  assert.equal(info.u8(), 2, 'tag 2 carries the spouse block');
  assert.equal(info.i32(), 2);
  assert.equal(info.str(), 'Nàng');
  assert.equal(info.u16(), 60);
  assert.equal(info.u8(), 1);
  assert.equal(info.u8(), 10);
  assert.equal(info.str(), '');
  assert.equal(info.str(), 'Chàng');
  info.f64();
  info.f64();
  assert.equal(info.i32(), 1000);
  assert.equal(info.i32(), 1000);
  assert.equal(info.i32(), 100);
  assert.equal(info.i32(), 50);
  assert.equal(info.f64(), 3);
  assert.equal(info.f64(), 4);
  assert.equal(info.i32(), BETTER.good2, 'the spouse shows its own half');
  assert.equal(info.i32(), 20001);
  assert.equal(info.str(), 'Tân Thủ Thôn');
  assert.deepEqual([info.f64(), info.f64(), info.f64(), info.f64()], [1, 2, 3, 4]);
  assert.equal(info.left(), 0, 'the Info body is fully consumed');
});

test('whispers mirror to both sides with per-viewer authorship and delete together', () => {
  const player = peer(1, 'Chàng'),
    packet = peer(2, 'Nàng');
  const { api, last, packets } = harness([player, packet]);
  api.marry(player.role, packet.role, JADE.id);
  api.handle(
    player,
    891,
    body((writer) => writer.u8(0)),
  );
  assert.equal(last(892, player).b[0], 0, 'op 0 asks the client to open the input window');

  api.handle(
    player,
    891,
    body((writer) => writer.u8(1).str('  nhớ em  ')),
  );
  const mine = read(last(892, player).b);
  assert.equal(mine.u8(), 1);
  mine.f64();
  assert.equal(mine.u8(), 1, 'the author sees who = 1');
  const id = mine.i32();
  assert.equal(mine.str(), 'nhớ em');
  const theirs = read(packets.filter((x) => x.id === 892 && x.p === packet).at(-1).b);
  theirs.u8();
  theirs.f64();
  assert.equal(theirs.u8(), 2, 'the partner sees who = 2');

  api.handle(player, 889, Buffer.alloc(0));
  const list = read(last(892, player).b);
  assert.equal(list.u8(), 3);
  assert.equal(list.u8(), 1);

  api.handle(
    packet,
    891,
    body((writer) => writer.u8(2).i32(id)),
  );
  assert.deepEqual(api.state(player.role).whispers, []);
  assert.deepEqual(api.state(packet.role).whispers, []);
  const del = read(last(892, player).b);
  assert.equal(del.u8(), 2);
  assert.equal(del.i32(), id);
});

test('jade swap only moves up a grade and leaves a reclaimable half', () => {
  const player = peer(1, 'Chàng'),
    packet = peer(2, 'Nàng');
  const { api, last, granted } = harness([player, packet]);
  api.marry(player.role, packet.role, JADE.id);
  api.handle(
    player,
    893,
    body((writer) => writer.u8(0).i32(0)),
  );
  const cur = read(last(894, player).b);
  assert.equal(cur.u8(), 0);
  assert.equal(cur.i32(), JADE.id);

  api.handle(
    player,
    893,
    body((writer) => writer.u8(1).i32(BETTER.id)),
  );
  assert.equal(api.state(player.role).swap, 0, 'the jade must be carried first');
  carry(player, BETTER.id);
  api.handle(
    player,
    893,
    body((writer) => writer.u8(1).i32(JADE.id)),
  );
  assert.equal(api.state(player.role).swap, 0, 'the same grade is not an upgrade');
  api.handle(
    player,
    893,
    body((writer) => writer.u8(1).i32(BETTER.id)),
  );
  assert.equal(api.state(player.role).swap, BETTER.id);

  api.handle(
    player,
    893,
    body((writer) => writer.u8(2).i32(BETTER.id)),
  );
  assert.equal(api.state(player.role).jade, BETTER.id);
  assert.equal(api.state(packet.role).jade, BETTER.id);
  assert.equal(api.state(player.role).reclaim, JADE.good1);
  assert.equal(api.state(packet.role).reclaim, JADE.good2);
  assert.ok(granted.some((group) => group[0] === 1 && group[1] === BETTER.good1));
  const done = read(last(894, player).b);
  assert.equal(done.u8(), 2);
  assert.equal(done.i32(), 0);
  assert.equal(
    parseSelf(last(898, player).b).flags & 4,
    4,
    'the Self flags byte offers the reclaim',
  );

  api.handle(
    player,
    893,
    body((writer) => writer.u8(3).i32(0)),
  );
  assert.equal(api.state(player.role).reclaim, 0);
  assert.ok(granted.some((group) => group[0] === 1 && group[1] === JADE.good1 && group[2] === 1));
});

test('divorce: letter needs consent, the forced one charges the captured fee', () => {
  const player = peer(1, 'Chàng'),
    packet = peer(2, 'Nàng');
  const { api, last } = harness([player, packet]);
  api.marry(player.role, packet.role, JADE.id);
  api.handle(
    player,
    895,
    body((writer) => writer.u8(0)),
  );
  assert.equal(last(896, packet).b[0], 1, 'the spouse is asked');
  api.handle(
    packet,
    895,
    body((writer) => writer.u8(2).u8(0)),
  );
  assert.equal(api.state(player.role).spouse, 2, 'a refusal keeps the marriage');
  api.handle(
    player,
    895,
    body((writer) => writer.u8(0)),
  );
  api.handle(
    packet,
    895,
    body((writer) => writer.u8(2).u8(1)),
  );
  assert.equal(api.state(player.role).spouse, 0);
  assert.equal(api.state(packet.role).spouse, 0);
  assert.equal(api.state(player.role).reclaim, JADE.good1);
  assert.equal(last(896, player).b[0], 0, 'both sides are told the marriage ended');
  assert.equal(player.role.known[6001], undefined, 'the couple skills are taken back');

  const player2 = peer(3, 'Chàng2'),
    player3 = peer(4, 'Nàng2');
  const two = harness([player2, player3]);
  two.api.marry(player2.role, player3.role, JADE.id);
  player2.role.copper = data.divorceFee - 1;
  two.api.handle(
    player2,
    895,
    body((writer) => writer.u8(1)),
  );
  assert.equal(two.api.state(player2.role).spouse, 4, 'not enough copper, still married');
  player2.role.copper = data.divorceFee;
  two.api.handle(
    player2,
    895,
    body((writer) => writer.u8(1)),
  );
  assert.equal(player2.role.copper, 0);
  assert.equal(two.api.state(player2.role).spouse, 0);
});

test('Song Phi needs the learned tier, a live spouse, a warp hook and its 40 s cooldown', () => {
  const player = peer(1, 'Chàng'),
    packet = peer(2, 'Nàng');
  const warps = [];
  const { api, last } = harness([player, packet], {
    warp: (ws, scene, x, y) => (warps.push([ws.role.id, scene, x, y]), true),
  });
  api.marry(player.role, packet.role, BETTER.id);
  api.handle(
    player,
    897,
    body((writer) => writer.i32(6107)),
  );
  assert.deepEqual(warps, [], 'an unlearned Song Phi tier is refused');
  api.handle(
    player,
    897,
    body((writer) => writer.i32(BETTER.skill1)),
  );
  assert.deepEqual(warps, [[1, 20001, 5, 6]]);
  // Real clock: a loaded machine can tick a few ms between the cast and the Self packet.
  const cooldownMs = parseSelf(last(898, player).b).cooldownMs;
  assert.ok(
    cooldownMs <= 40000 && cooldownMs > 39500,
    `the Self cooldownMs is the captured 40 s (got ${cooldownMs})`,
  );
  api.handle(
    player,
    897,
    body((writer) => writer.i32(BETTER.skill1)),
  );
  assert.equal(warps.length, 1, 'the cooldown blocks the second cast');
});

test('couple skills need both the character level and the jade grade', () => {
  const player = peer(1, 'Chàng', { level: 30 }),
    player2 = peer(2, 'Nàng', { level: 30 });
  const { api } = harness([player, player2]);
  api.marry(player.role, player2.role, data.jades[0].id);
  assert.deepEqual(
    api.coupleSkills(player.role).filter((id) => id < 6100),
    [],
    'grade 1 is below the "cấp 3" the Phong Vũ Đồng Chu tooltip asks for',
  );
  api.divorce(player.role);
  api.marry(player.role, player2.role, data.jades[2].id);
  assert.deepEqual(
    api.coupleSkills(player.role).filter((id) => id < 6100),
    [6001],
  );
  player.role.level = 60;
  assert.deepEqual(
    api.coupleSkills(player.role).filter((id) => id < 6100),
    [6001],
    'level 60 still needs a grade 6 jade for Hợp Bích',
  );
  api.divorce(player.role);
  api.marry(player.role, player2.role, data.jades[5].id);
  assert.deepEqual(
    api.coupleSkills(player.role).filter((id) => id < 6100),
    [6001, 6002, 6003, 6004],
  );
});

test('malformed bodies close the socket and foreign packets pass through', () => {
  const player = peer(1, 'A');
  const { api } = harness([player]);
  assert.throws(() => api.handle(player, 889, Buffer.alloc(1)), /length/);
  assert.throws(() => api.handle(player, 880, Buffer.alloc(3)), /length/);
  assert.throws(
    () =>
      api.handle(
        player,
        893,
        body((writer) => writer.u8(0)),
      ),
    /length/,
  );
  assert.equal(api.handle(player, 881, Buffer.alloc(0)), false, 'outbound ids are not handled');
  assert.equal(api.handle(player, 370, Buffer.alloc(0)), false);
});
