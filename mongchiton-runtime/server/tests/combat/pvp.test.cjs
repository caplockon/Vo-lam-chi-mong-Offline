const { test } = require('node:test'),
  assert = require('node:assert/strict');
const { Writer } = require('../../src/network/codec.cjs');
const createPvp = require('../../src/combat/pvp.cjs');

function setup({ team = [], guilds = [] } = {}) {
  const sent = [],
    notices = [],
    deaths = [];
  const scenes = new Map([
    [20003, { id: 20003, permitPvp: true }],
    [20002, { id: 20002, permitPvp: false }],
    [20009, { id: 20009 }],
  ]);
  const peer = (id, name) => {
    const ws = {
      ready: true,
      role: { id, name, level: 40, scene: 20003, x: 10, y: 10, combat: { hp: 1000 } },
    };
    ws.entity = { id, scene: 20003, x: 10, y: 10, peer: ws };
    return ws;
  };
  const player = peer(1, 'A'),
    player2 = peer(2, 'B'),
    player3 = peer(3, 'C');
  const clients = new Set([player, player2, player3]);
  const roles = () => [...clients].map((client) => client.role).concat(guilds);
  const pvp = createPvp({
    send: (to, id, callback) => {
      const writer = new Writer();
      callback(writer);
      sent.push({ to, id, b: writer.bytes() });
    },
    clients,
    scenes,
    roles,
    save: () => {},
    notice: (ws, text) => notices.push({ ws, text }),
    world: {
      observers: (entry) => [...clients].filter((client) => client.role.scene === entry.scene),
    },
    members: (id) => (team.includes(id) ? team : []),
    hp: (role) => role.combat.hp,
    maxHp: () => 1000,
    def: () => 100,
    died: (ws, killer) => {
      deaths.push({ ws, killer });
      ws.role.combat.hp = 0;
    },
    refresh: () => {},
  });
  return { pvp, a: player, b: player2, c: player3, sent, notices, deaths };
}
const mode = (pvp, ws, message) => pvp.handle(ws, 0x320, Buffer.from([message]));

test('C800 sets the PK mode, persists it and answers S810 mode/locked', () => {
  const { pvp, a: first, sent } = setup();
  assert.equal(pvp.mode(first.role), 0, 'peace by default');
  pvp.login(first);
  assert.deepEqual([...sent.pop().b], [0, 0]);
  mode(pvp, first, 3);
  assert.equal(first.role.pkMode, 3);
  const state = sent.pop();
  assert.equal(state.id, 0x32a);
  assert.deepEqual([...state.b], [3, 0]);
  mode(pvp, first, 9);
  assert.equal(first.role.pkMode, 3, 'unknown modes are ignored');
  assert.throws(() => pvp.handle(first, 0x320, Buffer.alloc(2)), /pk length/);
});

test('PvP is allowed in a permitPvp scene and blocked in a safe scene', () => {
  const { pvp, a: first, b: body } = setup();
  mode(pvp, first, 3);
  assert.equal(pvp.reason(first, body), '');
  for (const peer of [first, body]) {
    peer.role.scene = 20002;
    peer.entity.scene = 20002;
  }
  assert.equal(pvp.reason(first, body), 'Bản đồ này cấm PK');
  // Only an explicit permitPvp === false forbids PK, as in the client's `bu`.
  for (const peer of [first, body]) {
    peer.role.scene = 20009;
    peer.entity.scene = 20009;
  }
  assert.equal(pvp.reason(first, body), '');
});

test('mode exemptions: peace hits no one, team spares the party, guild spares the guild', () => {
  const guild = { id: 99, guildData: { id: 5, members: [{ id: 1 }, { id: 3 }] } };
  const { pvp, a: first, b: body, c: current } = setup({ team: [1, 2], guilds: [guild] });
  assert.match(pvp.reason(first, body), /Hòa bình/);
  mode(pvp, first, 1);
  assert.match(pvp.reason(first, body), /Tổ đội/, "B is in A's team");
  assert.equal(pvp.reason(first, current), '');
  mode(pvp, first, 2);
  assert.equal(pvp.reason(first, body), '', "B is not in A's guild");
  assert.match(pvp.reason(first, current), /Bang hội/, "C is in A's guild");
  mode(pvp, first, 3);
  assert.equal(pvp.reason(first, body), '');
  assert.equal(pvp.reason(first, current), '');
  // The victim's own mode does not matter: peace players can still be hit.
  assert.equal(pvp.mode(body.role), 0);
});

test('players below level 30, dead players and server auto-combat are excluded', () => {
  const { pvp, a: first, b: body, c: current } = setup();
  mode(pvp, first, 3);
  body.role.level = 29;
  assert.match(pvp.reason(first, body), /cấp 30/);
  current.role.combat.hp = 0;
  assert.notEqual(pvp.reason(first, current), '');
  assert.deepEqual(pvp.candidates(first), [], 'area skills catch no protected or dead player');
  body.role.level = 40;
  assert.deepEqual(
    pvp.candidates(first).map((candidate) => candidate.id),
    [2],
  );
  first.auto = { paused: false };
  assert.match(pvp.reason(first, body), /Tự Đánh/);
  assert.deepEqual(pvp.candidates(first), []);
});

test('a hit damages the player, announces the fight once, and a kill updates both enemy lists', () => {
  const { pvp, a: first, b: body, sent, deaths } = setup();
  mode(pvp, first, 3);
  sent.length = 0;
  const removed = pvp.hit(first, body, 520, 50000);
  assert.equal(removed, 500, '520 minus 20% of 100 defence');
  assert.equal(body.role.combat.hp, 500);
  assert.ok(body.role.combat.pvpUntil > Date.now(), 'recovery potions are blocked during PK');
  const fight = sent.filter((peer) => peer.id === 0x32b);
  assert.deepEqual(
    fight.map((peer) => [peer.to.role.id, peer.b[0]]),
    [
      [1, 1],
      [2, 2],
    ],
  );
  const dmg = sent.find((peer) => peer.id === 109 && peer.to === body);
  // S109 in the client's order: attacker, target, skill, dmg, flags, hp.
  assert.deepEqual(
    [
      dmg.b.readUInt32BE(0),
      dmg.b.readUInt32BE(4),
      dmg.b.readInt32BE(8),
      dmg.b.readInt32BE(12),
      dmg.b[16],
      dmg.b.readInt32BE(17),
    ],
    [1, 2, 50000, 500, 0, 500],
  );
  sent.length = 0;
  pvp.hit(first, body, 520, 50000);
  assert.equal(
    sent.filter((peer) => peer.id === 0x32b).length,
    0,
    'no repeat announcement inside the PK window',
  );
  assert.equal(body.role.combat.hp, 0);
  assert.ok(
    sent.some(
      (peer) => peer.id === 111 && peer.b.readUInt32BE(0) === 2 && peer.b.readUInt32BE(4) === 1,
    ),
  );
  assert.equal(deaths.length, 1);
  assert.deepEqual(deaths[0].killer, { id: 1, name: 'A' });
  assert.deepEqual(body.role.pkEnemies, { 1: 1 });
  assert.deepEqual(first.role.pkEnemies, { 2: -1 });
  const row = sent.find((peer) => peer.id === 0x331 && peer.to === body);
  assert.equal(row.b.readUInt32BE(0), 1);
  assert.equal(pvp.hit(first, body, 520, 50000), 0, 'a corpse takes no damage');
});

test('enemy list: C802 full list, C804 paged search, C803 delete', () => {
  const { pvp, a: first, sent } = setup();
  first.role.pkEnemies = { 2: 3, 3: -1 };
  pvp.handle(first, 0x322, Buffer.alloc(0));
  let state = sent.pop();
  assert.equal(state.id, 0x330);
  assert.equal(state.b[0], 2);
  assert.equal(state.b.readUInt32BE(1), 2);
  assert.equal(state.b.readUInt16BE(5), 1);
  assert.equal(state.b.toString('utf8', 7, 8), 'B');
  assert.equal(state.b.readInt32BE(8), 3);
  const query = new Writer().u8(1).u32(0).u16(0).u8(40).str('C').bytes();
  pvp.handle(first, 0x324, query);
  state = sent.pop();
  assert.equal(state.id, 0x325);
  assert.equal(state.b[4], 0, 'flags');
  assert.equal(state.b.readUInt16BE(5), 1);
  assert.equal(state.b.toString('utf8', 7, 8), 'C');
  assert.equal(state.b.readUInt16BE(8), 1, 'total');
  assert.equal(state.b[12], 1, 'rows');
  pvp.handle(first, 0x323, new Writer().u32(2).bytes());
  assert.equal(sent.pop().id, 0x332);
  assert.deepEqual(first.role.pkEnemies, { 3: -1 });
});
