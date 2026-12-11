const test = require('node:test');
const assert = require('node:assert/strict');
const { Writer } = require('../../src/network/codec.cjs');
const factory = require('../../src/gameplay/activities/huashan.cjs');

// A reader shaped like the client's: the readers in main.js (v$/T$/x$/_$/C$/E$/S$/A$) and the two cannon
// readers it shares with Bang Chiến (`D`/`g` in chunk-7OQ5SQ62.js) consume exactly these layouts.
function read(buffer) {
  let peer = 0;
  const take = (count) => {
    assert.ok(peer + count <= buffer.length, 'short packet');
    const at = peer;
    peer += count;
    return at;
  };
  return {
    u8: () => buffer.readUInt8(take(1)),
    i16: () => buffer.readInt16BE(take(2)),
    u16: () => buffer.readUInt16BE(take(2)),
    i32: () => buffer.readInt32BE(take(4)),
    u32: () => buffer.readUInt32BE(take(4)),
    f64: () => buffer.readDoubleBE(take(8)),
    str: () => {
      const length = buffer.readUInt16BE(take(2));
      return buffer.toString('utf8', take(length), peer);
    },
    get left() {
      return buffer.length - peer;
    },
  };
}

const DATA = factory.data;
const SCENE = DATA.scene;
const SWORD = (type) => DATA.swords.find((sword) => sword.type === type);
// Captured window: Monday and Thursday, 21:00-22:00. 2026-01-05 is a Monday.
const openTime = () => new Date(2026, 0, 5, 21, 10, 0).getTime();
const closedTime = () => new Date(2026, 0, 6, 21, 10, 0).getTime(); // Tuesday, same hour

function harness(count = 3, overrides = {}, opts = {}) {
  const roleList = [];
  const clients = new Set();
  const sent = [];
  const hits = [];
  let clock = openTime();
  const added = new Map();
  for (let i = 0; i < count; i++) {
    const role = {
      id: 100 + i,
      name: 'Khach' + i,
      level: 60,
      scene: 1001,
      x: 10,
      y: 10,
      copper: 10000000,
      exp: 0,
      mounts: { list: [] },
      free: 0,
    };
    roleList.push(role);
    clients.add({ ready: true, role });
  }
  const api = factory({
    send: (ws, id, callback) => {
      const writer = new Writer();
      callback(writer);
      sent.push({ ws, id, body: writer.bytes() });
    },
    clients,
    roles: () => roleList,
    save: () => {},
    world: {
      add: (entry) => added.set(entry.id, entry),
      remove: (entry) => added.delete(entry.id),
    },
    transfer: (ws, scene) => {
      ws.role.scene = scene;
      ws.role.x = 80;
      ws.role.y = 75;
      return true;
    },
    guildOf: opts.guildOf,
    earn: opts.earn,
    hurt: (ws, target, amount) => {
      hits.push({ target, amount });
      return !!opts.lethal;
    },
    maxHp: () => 10000,
    now: () => clock,
    random: opts.random || (() => 0.5), // 0.5 → no scatter offset
    options: overrides,
  });
  return {
    api,
    sent,
    clients,
    roles: roleList,
    added,
    hits,
    peers: [...clients],
    advance: (ms) => {
      clock += ms;
    },
    set: (time) => {
      clock = time;
    },
    now: () => clock,
    of: (ws, id) => sent.filter((message) => message.ws === ws && message.id === id),
    last: (ws, id) => {
      const rows = sent.filter((message) => message.ws === ws && message.id === id);
      return rows[rows.length - 1];
    },
    clear: () => {
      sent.length = 0;
    },
  };
}

const u8 = (value) => Buffer.from([value]);
const none = () => Buffer.alloc(0);
const i32 = (value) => {
  const packet = Buffer.alloc(4);
  packet.writeInt32BE(value);
  return packet;
};
const u32 = (value) => {
  const packet = Buffer.alloc(4);
  packet.writeUInt32BE(value);
  return packet;
};
const i16 = (value) => {
  const packet = Buffer.alloc(2);
  packet.writeInt16BE(value);
  return packet;
};
const str = (state) => {
  const body = Buffer.from(state);
  return Buffer.concat([
    (() => {
      const packet = Buffer.alloc(2);
      packet.writeUInt16BE(body.length);
      return packet;
    })(),
    body,
  ]);
};

// Walks a player all the way into the battlefield: Ask -> Enter.
function enter(hash, ws) {
  assert.equal(hash.api.handle(ws, 2601, u8(1)), true);
  assert.equal(hash.api.handle(ws, 2602, u8(1)), true);
  assert.equal(hash.api.inLine(ws), true);
}

test('opcode table matches the recovered client maps', () => {
  assert.deepEqual(factory.SIZES, {
    2600: 0,
    2601: 1,
    2602: 1,
    2603: 4,
    2604: 4,
    2605: 8,
    2606: 8,
    2608: 0,
    2610: 0,
  });
  assert.deepEqual(factory.schedule, { days: [1, 4], from: 1260, to: 1320 });
  assert.equal(factory.data.scene, 20197);
  // Captured sword cfgIds/models: k$ in main.js and resolved-data/client-data/target.json.
  assert.deepEqual(
    DATA.swords.map((sword) => [sword.type, sword.cfgId, sword.model]),
    [
      [1, 22401, 4778],
      [2, 22301, 4777],
      [3, 22201, 4776],
      [4, 22101, 4775],
    ],
  );
  // Captured cannon NPCs and their Bang Chiến ammo kinds (client `nu`).
  assert.deepEqual(
    DATA.cannons.map((cannon) => [cannon.npc, cannon.ammo]),
    [
      [1763, 501],
      [1764, 502],
    ],
  );
});

test('unknown packets fall through and malformed bodies are refused', () => {
  const fixture = harness(1);
  const ws = fixture.peers[0];
  assert.equal(fixture.api.handle(ws, 900, Buffer.alloc(1)), false, 'arena owns 900-937');
  assert.equal(fixture.api.handle(ws, 2611, Buffer.alloc(0)), false);
  assert.throws(() => fixture.api.handle(ws, 2601, Buffer.alloc(0)), /huashan packet length/);
  assert.throws(() => fixture.api.handle(ws, 2603, Buffer.alloc(3)), /huashan packet length/);
  assert.throws(() => fixture.api.handle(ws, 2605, Buffer.alloc(4)), /huashan packet length/);
  assert.throws(() => fixture.api.handle(ws, 2606, Buffer.alloc(9)), /huashan packet length/);
  // C2607 carries a str, so its length is checked inside the module instead of validate().
  assert.throws(() => fixture.api.handle(ws, 2607, Buffer.alloc(1)), /huashan rank length/);
  assert.throws(
    () => fixture.api.handle(ws, 2607, Buffer.concat([i16(5), Buffer.from('ab')])),
    /huashan rank length/,
  );
  assert.equal(fixture.api.handle(ws, 2607, str('')), true);
  // Declared in `To` but never sent by this build.
  assert.equal(fixture.api.handle(ws, 2609, Buffer.alloc(0)), true);
});

test('S2620 Lines follows the v$ reader and reports the line population', () => {
  const fixture = harness(2);
  const ws = fixture.peers[0];
  assert.equal(fixture.api.handle(ws, 2600, none()), true);
  let reader = read(fixture.last(ws, 2620).body);
  assert.equal(reader.u8(), 1, 'one line only: no instancing');
  assert.equal(reader.u8(), 1, 'line id');
  assert.equal(reader.str(), DATA.lineName);
  assert.equal(reader.i32(), 0, 'nobody inside yet');
  assert.equal(reader.left, 0);
  enter(fixture, ws);
  fixture.api.handle(ws, 2600, none());
  reader = read(fixture.last(ws, 2620).body);
  reader.u8();
  reader.u8();
  reader.str();
  assert.equal(reader.i32(), 1, 'population is the line roster');
});

test('registration gates: level, the captured open hours and the optional mount rule', () => {
  const fixture = harness(1);
  const ws = fixture.peers[0];
  ws.role.level = 59;
  fixture.api.handle(ws, 2601, u8(1));
  assert.equal(fixture.of(ws, 2621).length, 0, 'no Confirm below the captured level 60');
  assert.match(fixture.last(ws, 112).body.toString('utf8', 3), /cấp 60/);
  ws.role.level = 60;
  fixture.api.handle(ws, 2601, u8(1));
  assert.equal(fixture.of(ws, 2621).length, 1, 'level 60 passes');

  fixture.set(closedTime());
  fixture.api.handle(ws, 2601, u8(1));
  assert.equal(
    fixture.of(ws, 2621).length,
    1,
    'outside Monday/Thursday 21:00-22:00 there is no Confirm',
  );
  assert.match(fixture.last(ws, 112).body.toString('utf8', 3), /Chưa tới giờ/);

  // The mount rule is community-sourced, so it is off unless switched on.
  const fixture2 = harness(1, { requireMount: true });
  const peer = fixture2.peers[0];
  fixture2.api.handle(peer, 2601, u8(1));
  assert.equal(fixture2.of(peer, 2621).length, 0);
  assert.match(fixture2.last(peer, 112).body.toString('utf8', 3), /Viêm Báo/);
  peer.role.mounts.list.push({ horseId: 12542 });
  fixture2.api.handle(peer, 2601, u8(1));
  assert.equal(fixture2.of(peer, 2621).length, 1, 'Viêm Báo (Thần) clears the gate');

  // No quest gate anywhere: a character with no task state at all still gets in.
  const fixture3 = harness(1);
  delete fixture3.peers[0].role.tasks;
  enter(fixture3, fixture3.peers[0]);
});

test('the confirm handshake: C2601 answers S2621, C2602 transfers into scene 20197', () => {
  const fixture = harness(1);
  const ws = fixture.peers[0];
  fixture.api.handle(ws, 2601, u8(1));
  const reader = read(fixture.last(ws, 2621).body);
  assert.equal(reader.u8(), 1, 'line');
  assert.equal(reader.u8(), 1, 'kind 1: plain confirm, no guild leader on another line');
  assert.equal(reader.left, 0, 'kinds 2 and 3 are the only ones that carry leaderLine');

  fixture.api.handle(ws, 2602, u8(1));
  assert.equal(ws.role.scene, SCENE);
  const packetReader = read(fixture.last(ws, 2624).body);
  assert.equal(packetReader.u8(), 1, 'inLine');
  assert.equal(packetReader.u8(), 1, 'line');
  assert.equal(packetReader.str(), DATA.lineName);
  assert.equal(packetReader.i16(), DATA.portal.x, 'the leave portal the client watches for');
  assert.equal(packetReader.i16(), DATA.portal.y);
  // The four swords are on the ground as monster-kind entities.
  assert.deepEqual(
    [...fixture.added.keys()].sort(),
    DATA.swords.map((sword) => sword.entityId).sort(),
  );

  fixture.api.handle(ws, 2610, none());
  assert.equal(fixture.api.inLine(ws), false);
  assert.equal(read(fixture.last(ws, 2624).body).u8(), 0, 'State says out of the line');
  assert.equal(ws.role.scene, 1001, 'sent back where they came from');
});

test('S2622 Hud follows the x$ reader and carries the captured EXP formula', () => {
  const fixture = harness(1);
  const ws = fixture.peers[0];
  enter(fixture, ws);
  ws.role.x = 80;
  ws.role.y = 75; // the sampled centre zone, rate 4
  fixture.advance(2000);
  fixture.api.tick();
  const reader = read(fixture.last(ws, 2622).body);
  assert.equal(reader.i16(), 1, 'swordRate is 1 while nobody holds a sword');
  assert.equal(reader.str(), '', 'no holder');
  assert.equal(reader.i16(), 4, 'zoneRate: centre ring');
  assert.equal(reader.f64(), Math.floor(60 ** 2 * 1 * 4 * factory.balance.expScale));
  assert.ok(reader.i32() >= 2, 'seconds spent in the Luận Kiếm Đài');
  assert.equal(reader.u8(), 4, 'four swords');
  for (const sword of DATA.swords) {
    assert.equal(reader.u8(), sword.type);
    assert.equal(reader.i16(), sword.x);
    assert.equal(reader.i16(), sword.y);
    assert.equal(reader.u8(), 0, 'not held');
  }
  assert.equal(reader.left, 0);
});

test('zone-based EXP: standing in a richer ring pays more per second', () => {
  const gains = [];
  const fixture = harness(1, {}, { earn: (role, group) => gains.push(group) });
  const ws = fixture.peers[0];
  enter(fixture, ws);
  ws.role.x = 80;
  ws.role.y = 75; // centre, rate 4
  fixture.advance(1000);
  fixture.api.tick();
  const centre = gains.pop().exp;
  ws.role.x = 0;
  ws.role.y = 75; // outside every ring, rate 1
  fixture.advance(1000);
  fixture.api.tick();
  const rim = gains.pop().exp;
  assert.equal(centre, Math.floor(60 ** 2 * 4 * factory.balance.expScale));
  assert.equal(rim, Math.floor(60 ** 2 * 1 * factory.balance.expScale));
  assert.ok(centre > rim, 'EXP depends on where you stand');
});

test('pulling a sword channels through S2625 Lock, then holding it accrues score', () => {
  const fixture = harness(2);
  const [first, body] = fixture.peers;
  enter(fixture, first);
  const than = SWORD(1);
  // Too far away: refused with a Vietnamese notice, no lock bar.
  first.role.x = 10;
  first.role.y = 10;
  fixture.api.handle(first, 2603, u32(than.entityId));
  assert.equal(fixture.of(first, 2625).length, 0);
  assert.match(fixture.last(first, 112).body.toString('utf8', 3), /tới gần/);

  first.role.x = than.x;
  first.role.y = than.y;
  fixture.api.handle(first, 2603, u32(than.entityId));
  const lock = read(fixture.last(first, 2625).body);
  assert.equal(lock.u8(), 1, 'bar on');
  assert.equal(lock.i16(), factory.balance.pullMs / 1000);
  assert.match(lock.str(), /Hiên Viên Thần Kiếm/);

  // Not finished yet.
  fixture.advance(1000);
  fixture.api.tick();
  assert.equal(fixture.api.state(first.role).pulls, 0);
  fixture.advance(factory.balance.pullMs);
  fixture.api.tick();
  assert.equal(fixture.api.state(first.role).pulls, 1, 'the pull landed');
  assert.equal(read(fixture.last(first, 2625).body).u8(), 0, 'bar off');
  assert.equal(fixture.added.has(than.entityId), false, 'the sword left the ground');

  // Holding it accrues the accumulated score, at the sword's own rate.
  const before = fixture.api.state(first.role).score;
  fixture.advance(10000);
  fixture.api.tick();
  assert.equal(fixture.api.state(first.role).score - before, than.score * 10);

  // ... and raises the carrier's own EXP coefficient.
  const hud = read(fixture.last(first, 2622).body);
  assert.equal(hud.i16(), than.expRate, 'swordRate');
  assert.equal(hud.str(), first.role.name, 'holder');

  // S2623 names the guilds holding a sword; with no guild the list is empty.
  assert.equal(read(fixture.last(first, 2623).body).u8(), 0);

  // Nobody else can pull a held sword.
  enter(fixture, body);
  body.role.x = than.x;
  body.role.y = than.y;
  fixture.api.handle(body, 2603, u32(than.entityId));
  assert.equal(fixture.of(body, 2625).length, 0);
  assert.match(fixture.last(body, 112).body.toString('utf8', 3), /đang có người giữ/);
});

test('a guildmate holding a sword lifts the whole guild EXP coefficient', () => {
  const guildData = { id: 7, name: 'Thiên Hạ', members: [{ id: 100 }, { id: 101 }] };
  const fixture = harness(
    2,
    {},
    {
      guildOf: (role) =>
        guildData.members.some((member) => member.id === role.id) ? guildData : null,
    },
  );
  const [first, body] = fixture.peers;
  enter(fixture, first);
  enter(fixture, body);
  const dia = SWORD(3);
  first.role.x = dia.x;
  first.role.y = dia.y;
  fixture.api.handle(first, 2603, u32(dia.entityId));
  fixture.advance(factory.balance.pullMs);
  fixture.api.tick();
  fixture.advance(2000);
  fixture.api.tick();
  const hud = read(fixture.last(body, 2622).body);
  assert.equal(hud.i16(), dia.expRate, 'the guildmate inherits the sword rate');
  assert.equal(hud.str(), first.role.name);
  const reader = read(fixture.last(body, 2623).body);
  assert.equal(reader.u8(), 1);
  assert.equal(reader.i32(), 7);
  assert.equal(reader.str(), 'Thiên Hạ');
  // Only the carrier banks the accumulated score.
  assert.equal(fixture.api.state(body.role).score, 0);
  assert.ok(fixture.api.state(first.role).score > 0);
});

test('killing the carrier drops the sword back onto the ground', () => {
  const fixture = harness(2);
  const [first, body] = fixture.peers;
  enter(fixture, first);
  enter(fixture, body);
  const nhan = SWORD(4);
  first.role.x = nhan.x;
  first.role.y = nhan.y;
  fixture.api.handle(first, 2603, u32(nhan.entityId));
  fixture.advance(factory.balance.pullMs);
  fixture.api.tick();
  assert.equal(fixture.added.has(nhan.entityId), false);
  first.role.x = 70;
  first.role.y = 70;
  assert.equal(fixture.api.kill(body, first), true);
  assert.equal(fixture.api.state(body.role).score, factory.balance.killScore);
  const ground = fixture.added.get(nhan.entityId);
  assert.ok(ground, 'the sword is back on the map');
  assert.deepEqual([ground.x, ground.y], [70, 70], 'where the carrier fell');
  assert.equal(fixture.api.kill(body, body), false, 'no self kills');
});

test('cannon buy and fire use the shared Bang Chiến readers', () => {
  const fixture = harness(2);
  const [first, body] = fixture.peers;
  enter(fixture, first);
  enter(fixture, body);
  const cannon = DATA.cannons[0];

  fixture.api.handle(first, 2604, i32(cannon.npc));
  let info = read(fixture.last(first, 2626).body);
  assert.equal(info.i32(), cannon.npc);
  assert.equal(info.i32(), cannon.ammo);
  assert.equal(info.i32(), cannon.damage);
  assert.equal(info.i16(), cannon.miss);
  assert.equal(info.i16(), cannon.scope);
  assert.equal(info.i32(), 0, 'no ammo yet');
  assert.equal(info.i32(), cannon.price);
  assert.equal(info.left, 0);

  // Not enough copper is refused with a notice and no S2627.
  first.role.copper = 1;
  fixture.api.handle(first, 2605, Buffer.concat([i32(cannon.npc), i32(3)]));
  assert.equal(fixture.of(first, 2627).length, 0);
  assert.match(fixture.last(first, 112).body.toString('utf8', 3), /Không đủ đồng/);

  first.role.copper = 10000000;
  fixture.api.handle(first, 2605, Buffer.concat([i32(cannon.npc), i32(3)]));
  assert.equal(
    fixture.of(first, 2627).length,
    1,
    'S2627 has an empty body; the client then re-asks C2604',
  );
  assert.equal(fixture.last(first, 2627).body.length, 0);
  assert.equal(first.role.copper, 10000000 - cannon.price * 3);
  fixture.api.handle(first, 2604, i32(cannon.npc));
  info = read(fixture.last(first, 2626).body);
  info.i32();
  info.i32();
  info.i32();
  info.i16();
  info.i16();
  assert.equal(info.i32(), 3, 'ammo owned');

  // Firing from across the map is refused: the client walks you to the cannon first.
  first.role.x = 10;
  first.role.y = 10;
  fixture.api.handle(first, 2606, Buffer.concat([i32(cannon.npc), i16(80), i16(75)]));
  let res = read(fixture.last(first, 2628).body);
  assert.equal(res.u8(), 0);
  assert.match(res.str(), /cạnh pháo/);

  first.role.x = cannon.x;
  first.role.y = cannon.y;
  body.role.x = 80;
  body.role.y = 75;
  fixture.api.handle(first, 2606, Buffer.concat([i32(cannon.npc), i16(80), i16(75)]));
  res = read(fixture.last(first, 2628).body);
  assert.equal(res.u8(), 1);
  assert.equal(res.i32(), cannon.ammo);
  assert.equal(res.i16(), 80);
  assert.equal(res.i16(), 75);
  res.i16(); // read and discarded by the client
  assert.equal(res.u16(), 1, 'one player in the blast');
  assert.equal(res.str(), body.role.name);
  assert.equal(res.u16(), 0, 'nobody died');
  assert.equal(res.left, 0);
  assert.equal(fixture.hits.length, 1);
  assert.equal(
    fixture.hits[0].amount,
    Math.floor((10000 * cannon.damage) / 100),
    'damage is a % of max HP',
  );
  assert.equal(fixture.api.state(first.role).ammo[cannon.ammo], 2, 'one shell spent');

  // The sampled cooldown refuses the next shot.
  fixture.api.handle(first, 2606, Buffer.concat([i32(cannon.npc), i16(80), i16(75)]));
  res = read(fixture.last(first, 2628).body);
  assert.equal(res.u8(), 0);
  assert.match(res.str(), /hồi/);

  // Out of range of the blast, nobody is hit.
  fixture.advance(factory.balance.cannonCooldownMs);
  body.role.x = 0;
  body.role.y = 0;
  fixture.api.handle(first, 2606, Buffer.concat([i32(cannon.npc), i16(80), i16(75)]));
  res = read(fixture.last(first, 2628).body);
  assert.equal(res.u8(), 1);
  res.i32();
  res.i16();
  res.i16();
  res.i16();
  assert.equal(res.u16(), 0);
});

test('S2629 rank board and S2630 my-rank follow the S$ / A$ readers', () => {
  const fixture = harness(3);
  const ws = fixture.peers[0];
  fixture.api.state(fixture.roles[0]).score = 40;
  fixture.api.state(fixture.roles[1]).score = 90;
  Object.assign(fixture.api.state(fixture.roles[1]), { wins: 2, runs: 4, pulls: 7, line: 1 });
  fixture.api.state(fixture.roles[2]).score = 0;

  assert.equal(fixture.api.handle(ws, 2607, str('')), true);
  const reader = read(fixture.last(ws, 2629).body);
  reader.u8(); // read and discarded by the client
  assert.equal(reader.u8(), 2, 'my rank: 90 beats 40');
  assert.equal(reader.u8(), 3, 'three rows');
  assert.equal(reader.i32(), fixture.roles[1].id);
  assert.equal(reader.str(), fixture.roles[1].name);
  assert.equal(reader.str(), DATA.serverName);
  assert.equal(reader.i16(), 60, 'level');
  assert.equal(reader.str(), '50%', 'rate is a string in this packet, not a number');
  assert.equal(reader.i32(), 90, 'score');
  assert.equal(reader.u8(), 1, 'line');
  assert.equal(reader.i32(), 7, 'pulls');
  assert.equal(reader.i32(), 2, 'wins');

  // A non-empty filter is treated as a name search (the client only ever sends '').
  fixture.api.handle(ws, 2607, str(fixture.roles[2].name));
  const packetReader = read(fixture.last(ws, 2629).body);
  packetReader.u8();
  packetReader.u8();
  assert.equal(packetReader.u8(), 1, 'filtered to one row');

  fixture.api.handle(ws, 2608, none());
  const m = read(fixture.last(ws, 2630).body);
  assert.equal(m.u8(), 1, 'on the board');
  assert.equal(m.u8(), 6, 'Lệnh Bài Vinh Dự claimable at rank 2');
  assert.equal(m.left, 0);

  // The honor claim is idempotent per day.
  fixture.api.handle(ws, 2609, none());
  assert.equal(fixture.api.state(ws.role).honor, 6);
  fixture.api.handle(ws, 2609, none());
  assert.equal(fixture.api.state(ws.role).honor, 6);
  assert.equal(read(fixture.last(ws, 2630).body).u8(), 1);
});

test('the session closes on the captured schedule and the Thần Kiếm holder is crowned', () => {
  const fixture = harness(1);
  const ws = fixture.peers[0];
  enter(fixture, ws);
  const than = SWORD(1);
  ws.role.x = than.x;
  ws.role.y = than.y;
  fixture.api.handle(ws, 2603, u32(than.entityId));
  fixture.advance(factory.balance.pullMs);
  fixture.api.tick();
  fixture.advance(5000);
  fixture.api.tick();
  assert.ok(fixture.api.state(ws.role).score > 0);

  // Past 22:00 the battlefield shuts, the swords despawn and everyone goes home.
  fixture.set(new Date(2026, 0, 5, 22, 0, 1).getTime());
  fixture.api.tick();
  assert.equal(fixture.api.inLine(ws), false);
  assert.equal(fixture.added.size, 0, 'no sword entities left in scene 20197');
  const first = fixture.api.state(ws.role);
  assert.equal(first.wins, 1);
  assert.equal(first.sword, 1, 'the sword is kept on the role');
  assert.ok(first.champion > 0, 'Thiên Hạ Đệ Nhất');
  assert.ok(first.seasonMs > 0, 'time in the battlefield is the second tie-break of the final');
  assert.equal(ws.role.scene, 1001);
});

test('logout drops the sword and leaves the line', () => {
  const fixture = harness(1);
  const ws = fixture.peers[0];
  enter(fixture, ws);
  const thien = SWORD(2);
  ws.role.x = thien.x;
  ws.role.y = thien.y;
  fixture.api.handle(ws, 2603, u32(thien.entityId));
  fixture.advance(factory.balance.pullMs);
  fixture.api.tick();
  assert.equal(fixture.added.has(thien.entityId), false);
  fixture.clients.delete(ws);
  fixture.api.logout(ws);
  assert.equal(fixture.api.inLine(ws), false);
  assert.ok(fixture.added.has(thien.entityId), 'the sword returns to the map');
});

test('login puts a player who reconnects inside scene 20197 back on the roster', () => {
  const fixture = harness(2);
  const [first, body] = fixture.peers;
  enter(fixture, first); // keeps the session alive while b is away
  body.role.scene = SCENE;
  body.role.x = 80;
  body.role.y = 75;
  fixture.api.login(body);
  assert.equal(fixture.api.inLine(body), true);
  assert.equal(fixture.api.state(body.role).runs, 0, 'a reconnect is not a new run');
  // Outside the window a reconnect is not put back on the roster.
  const fixture2 = harness(1);
  fixture2.set(closedTime());
  fixture2.peers[0].role.scene = SCENE;
  fixture2.api.login(fixture2.peers[0]);
  assert.equal(fixture2.api.inLine(fixture2.peers[0]), false);
  assert.equal(read(fixture2.last(fixture2.peers[0], 2624).body).u8(), 0);
});

test('the season rolls on the 28th, which is what the community-documented final uses', () => {
  const fixture = harness(1);
  const ws = fixture.peers[0];
  fixture.api.state(ws.role).score = 500;
  fixture.set(new Date(2026, 0, 26, 21, 10, 0).getTime());
  assert.equal(fixture.api.state(ws.role).score, 500, 'still the same season on the 26th');
  fixture.set(new Date(2026, 0, 29, 21, 10, 0).getTime());
  assert.equal(fixture.api.state(ws.role).score, 0, 'cleared after the 28th');
});
