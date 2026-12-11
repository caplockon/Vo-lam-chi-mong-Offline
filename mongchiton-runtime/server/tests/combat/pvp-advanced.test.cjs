// Advanced PK decoded from the client (docs/PROTOCOL-PK.md): pkExempt (Ám sát / Báo thù / Tỷ võ),
// the guild-flag buffs, the hard-locked hubs, the poison DoT on a player, and the arena level bypass.
const { test } = require('node:test'),
  assert = require('node:assert/strict');
const { Writer } = require('../../src/network/codec.cjs');
const createPvp = require('../../src/combat/pvp.cjs');
const RULES = require('../../data/combat/pk-rules.json');

function setup({
  guilds = [],
  now = () => Date.now(),
  duelOpp = () => false,
  arenaMatch = () => false,
  duelMatch = () => false,
  onDuelDeath = () => {},
} = {}) {
  const sent = [],
    notices = [],
    deaths = [];
  const scenes = new Map([
    [20003, { id: 20003, permitPvp: true }],
    [20002, { id: 20002, permitPvp: false }], // Tương Dương — hard-locked hub
    [20001, { id: 20001, permitPvp: false }], // soft no-PK map (a guild flag can open it)
  ]);
  const peer = (id, name) => {
    const ws = {
      ready: true,
      role: {
        id,
        name,
        level: 40,
        scene: 20003,
        x: 10,
        y: 10,
        exp: 0,
        copper: 0,
        combat: { hp: 1000, effects: {} },
      },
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
    members: () => [],
    hp: (role) => role.combat.hp,
    maxHp: () => 1000,
    def: () => 100,
    now,
    duelOpp,
    arenaMatch,
    duelMatch,
    onDuelDeath,
    died: (ws, killer, mode = 0) => {
      deaths.push({ ws, killer, mode });
      ws.role.combat.hp = 0;
    },
    refresh: () => {},
  });
  return { pvp, a: player, b: player2, c: player3, sent, notices, deaths, scenes };
}
const mode = (pvp, ws, message) => pvp.handle(ws, 0x320, Buffer.from([message]));
const toSafe = (scene, ...peers) => {
  for (const peer of peers) {
    peer.role.scene = scene;
    peer.entity.scene = scene;
  }
};

test('pkExempt: a revenge target is hit regardless of peace mode, safe map and low level', () => {
  const { pvp, a: first, b: body } = setup();
  // Peace mode, a safe map and a level-10 victim all block a normal PK...
  toSafe(20001, first, body);
  body.role.level = 10;
  assert.match(pvp.reason(first, body), /cấm PK/);
  // ...but after Báo thù (Avenge) puts B on A's pursue list, A may hit B anywhere.
  body.role.pkEnemies;
  first.role.pkEnemies = { 2: 2 }; // B has beaten A twice
  pvp.handle(first, 0x79b, new Writer().u32(2).bytes());
  assert.deepEqual(first.role.pkPursue, [2]);
  assert.equal(pvp.reason(first, body), '');
  assert.equal(pvp.exemptKind(first, 2), 'revenge');
});

test('avenge only pursues someone who has beaten you', () => {
  const { pvp, a: first, b: body, notices } = setup();
  pvp.handle(first, 0x79b, new Writer().u32(2).bytes()); // no hate towards B yet
  assert.ok(!first.role.pkPursue || !first.role.pkPursue.includes(2));
  assert.match(notices.pop().text, /Chỉ có thể truy kích/);
});

test('pkExempt: an assassination target is hittable and expires', () => {
  let clock = 1000;
  const { pvp, a: first, b: body } = setup({ now: () => clock });
  toSafe(20001, first, body);
  pvp.setCisha(first.role, 2, 5000);
  assert.equal(pvp.exemptKind(first, 2), 'cisha');
  assert.equal(pvp.reason(first, body), '');
  clock += 6000;
  assert.equal(pvp.exemptKind(first, 2), '', 'the contract has expired');
  assert.match(pvp.reason(first, body), /cấm PK/);
});

test('death-notice mode: a duel kill is mode 3 (tyvo), an assassination kill mode 1 (cisha)', () => {
  const {
    pvp,
    a: first,
    b: body,
    c: current,
    deaths,
  } = setup({ duelOpp: (ws, id) => ws.role.id === 1 && id === 2 });
  mode(pvp, first, 3);
  pvp.hit(first, body, 5000, 50000);
  assert.equal(deaths.pop().mode, 3, 'duel opponent → tyvo');
  pvp.setCisha(first.role, 3, 0);
  pvp.hit(first, current, 5000, 50000);
  assert.equal(deaths.pop().mode, 1, 'assassination target → cisha');
});

test('Báo thù reward: killing a pursued enemy announces success and grants the local reward', () => {
  const { pvp, a: first, b: body, notices } = setup();
  mode(pvp, first, 3);
  first.role.pkEnemies = { 2: 1 };
  pvp.handle(first, 0x79b, new Writer().u32(2).bytes());
  const before = first.role.copper;
  pvp.hit(first, body, 5000, 50000);
  assert.equal(body.role.combat.hp, 0);
  assert.equal(first.role.pkAvenged, 1);
  assert.ok(!first.role.pkPursue.includes(2), 'the pursued enemy is cleared after revenge');
  assert.equal(first.role.copper, before + RULES.revengeReward.copper);
  assert.ok(notices.some((notice) => /BÁO THÙ THÀNH CÔNG/.test(notice.text)));
});

test('guild-flag buff opens PK on a normally-safe map (80005 always; 80002/80003 need a guild)', () => {
  const guild = { id: 99, guildData: { id: 5, members: [{ id: 1 }] } }; // A is in a guild
  const { pvp, a: first, b: body } = setup({ guilds: [guild] });
  mode(pvp, first, 3);
  toSafe(20001, first, body);
  assert.match(pvp.reason(first, body), /cấm PK/, 'no buff: still safe');
  // 80005 on the victim always opens PK.
  body.role.combat.effects[RULES.guildFlagBuffs.always] = { until: Date.now() + 10000 };
  assert.equal(pvp.reason(first, body), '');
  delete body.role.combat.effects[RULES.guildFlagBuffs.always];
  // 80002 opens it only because A is in a guild.
  body.role.combat.effects[RULES.guildFlagBuffs.withGuild[0]] = { until: Date.now() + 10000 };
  assert.equal(pvp.reason(first, body), '');
});

test('guild-flag buff 80002 does nothing for an attacker with no guild', () => {
  const { pvp, a: first, b: body } = setup(); // A is in no guild
  mode(pvp, first, 3);
  toSafe(20001, first, body);
  body.role.combat.effects[RULES.guildFlagBuffs.withGuild[0]] = { until: Date.now() + 10000 };
  assert.match(pvp.reason(first, body), /cấm PK/);
});

test('a hard-locked hub refuses PK even with the strongest guild flag, and locks the mode', () => {
  const hub = RULES.hardLockedScenes.ids[0];
  const { pvp, a: first, b: body, sent } = setup();
  mode(pvp, first, 3);
  toSafe(hub, first, body);
  body.role.combat.effects[RULES.guildFlagBuffs.always] = { until: Date.now() + 10000 };
  assert.match(pvp.reason(first, body), /cấm PK/, 'hard-locked: a flag never opens it');
  assert.ok(pvp.hardLocked(hub));
  assert.ok(pvp.lockedFor(first), 'the PK mode is fixed on a hard-locked hub');
  // S810 reports locked=1 and C800 is refused there.
  sent.length = 0;
  pvp.tick(first);
  assert.deepEqual([...sent.find((state) => state.id === 0x32a).b], [3, 1]);
  mode(pvp, first, 0);
  assert.equal(first.role.pkMode, 3, 'C800 is refused on a locked map');
});

test('arena/duel matches bypass the under-level-30 protection; the open world keeps it', () => {
  let inArena = false;
  const { pvp, a: first, b: body } = setup({ arenaMatch: () => inArena });
  mode(pvp, first, 3);
  first.role.level = body.role.level = 25;
  assert.match(pvp.reason(first, body), /cấp 30/, 'open world protects level 25');
  inArena = true;
  assert.equal(pvp.reason(first, body), '', 'the arena admits them');
});

test('poison DoT ticks on a player victim and respects PvP rules', () => {
  const { pvp, a: first, b: body, sent } = setup();
  mode(pvp, first, 3);
  const entry = { id: 53012, perSecond: 0.01, sourceId: 1, fractionalDamage: 0 }; // 1% max HP/s
  sent.length = 0;
  pvp.dot(body.entity, entry, 1000);
  assert.equal(body.role.combat.hp, 990, '1% of 1000 max HP over one second');
  assert.ok(
    sent.some((state) => state.id === 109 && state.to === body),
    'the hit is broadcast like a normal PK hit',
  );
  // The source can no longer reach the victim (victim fled to a safe map): the tick does nothing.
  toSafe(20002, body);
  pvp.dot(body.entity, entry, 1000);
  assert.equal(body.role.combat.hp, 990, 'no DoT where the attacker may not hit the victim');
});

test('poison DoT can kill a player, routing through the PK death path', () => {
  const { pvp, a: first, b: body, deaths } = setup({ duelOpp: () => false });
  mode(pvp, first, 3);
  body.role.combat.hp = 5;
  pvp.dot(body.entity, { id: 53012, perSecond: 0.02, sourceId: 1, fractionalDamage: 0 }, 1000);
  assert.equal(body.role.combat.hp, 0);
  assert.equal(deaths.length, 1, 'the victim dies through the normal PK death path');
  assert.deepEqual(
    body.role.pkEnemies,
    { 1: 1 },
    'the poison kill counts as a defeat by the source',
  );
});
