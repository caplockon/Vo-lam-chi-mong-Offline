// Solo play (server/data/social/solo-rules.json, LOCAL): every activity that needs a second person can be
// started and finished by one, and the multi-player path still behaves the same when others are there.
const { test } = require('node:test'),
  assert = require('node:assert/strict');
const fs = require('node:fs'),
  path = require('node:path');
const { World } = require('../../src/world/world.cjs');
const { Writer } = require('../../src/network/codec.cjs');
const { CollisionMaps } = require('../../src/world/collision.cjs');
const rules = require('../../data/social/solo-rules.json');
const ROOT = path.resolve(__dirname, '../../..');
const scenes = new Map(
  fs.readdirSync(path.join(ROOT, 'resolved-data/scene')).map((file) => {
    const parsed = JSON.parse(fs.readFileSync(path.join(ROOT, 'resolved-data/scene', file)));
    return [parsed.id, parsed];
  }),
);
const collision = new CollisionMaps(scenes, path.join(ROOT, 'resolved-data/map'));
const body = (callback) => {
  const writer = new Writer();
  callback?.(writer);
  return writer.bytes();
};
const soloFactory = require('../../src/gameplay/social/solo-play.cjs');
const JADE = require('../../../resolved-data/client-data/wedding.json').jades[0];

// In-process server like instances.test.cjs: real gameplay, world, scenes and terrain.
function harness({ stand = false } = {}) {
  const packets = [],
    clients = new Set(),
    roleList = [];
  let next = 300001;
  const send = (ws, id, callback) => {
    const writer = new Writer();
    callback(writer);
    packets.push({ ws, id, b: writer.bytes() });
  };
  const world = new World({
    enter: (ws, entry) => {
      const writer = new Writer();
      writer.u16(1);
      entry.write(writer);
      packets.push({ ws, id: 103, b: writer.bytes(), e: entry });
    },
    leave: (ws, entry) => send(ws, 104, (writer) => writer.u16(1).u32(entry.id)),
  });
  const landing = (id) => {
    const scene = scenes.get(id),
      map = collision.maps.get(id);
    const npc = scene.npcs?.[0] || { x: Math.floor(scene.w / 2), y: Math.floor(scene.h / 2) };
    for (let index = 0; index <= 30; index++)
      for (let dx = -index; dx <= index; dx++)
        for (let dy = -index; dy <= index; dy++) {
          const x = npc.x + dx,
            y = npc.y + dy;
          if (x >= 0 && y >= 0 && x < scene.w && y < scene.h && !map.solid(x, y)) return { x, y };
        }
  };
  // transferScene() from app.cjs: leave the AOI, move, wait for C2.
  const transfer = (ws, scene) => {
    if (ws.entity) world.remove(ws.entity);
    ws.entity = null;
    Object.assign(ws.role, { scene, ...landing(scene) });
    ws.ready = false;
    return true;
  };
  const createRole = ({ account, name, party, head, sex }) => {
    const result = {
      id: next++,
      name,
      party: party || 1,
      head: head || 10,
      sex: sex || 0,
      body: 158,
      level: 1,
      scene: 20001,
      x: 85,
      y: 92,
      account,
    };
    roleList.push(result);
    return result;
  };
  const game = require('../../src/gameplay/gameplay.cjs')({
    send,
    clients,
    world,
    collision,
    scenes,
    save: () => {},
    roles: () => roleList,
    transfer,
    createRole: stand ? createRole : null,
  });
  function ready(ws) {
    const role = ws.role;
    ws.ready = true;
    game.dummy(ws);
    ws.entity = {
      id: role.id,
      scene: role.scene,
      x: role.x,
      y: role.y,
      peer: ws,
      write: (writer) => writer.u32(role.id),
    };
    world.add(ws.entity);
  }
  function player(name, { level = 100, account = name, online = true } = {}) {
    const role = {
      id: next++,
      name,
      account,
      level,
      party: 1,
      head: 10,
      sex: 0,
      body: 158,
      scene: 20002,
      x: 59,
      y: 69,
      copper: 10_000_000,
    };
    game.init(role);
    roleList.push(role);
    if (!online) return { role };
    const ws = { readyState: 1, ready: false, role };
    clients.add(ws);
    ready(ws);
    return ws;
  }
  const settle = () => {
    for (const ws of clients) if (!ws.ready && ws.readyState === 1) ready(ws);
    for (const ws of clients) game.tick(ws);
  };
  const of = (ws, id) => packets.filter((packet) => packet.ws === ws && packet.id === id);
  const last = (ws, id) => of(ws, id).at(-1);
  const text = (ws) =>
    of(ws, 112)
      .map((peer) => peer.b.toString('utf8'))
      .join('\n');
  return {
    game,
    world,
    packets,
    clients,
    player,
    settle,
    of,
    last,
    text,
    roles: roleList,
    close() {
      game.effects.close();
      game.jump.close();
    },
  };
}
// S928 ResultPk, the client's Wi(reader,false).
function result(body) {
  let options = 0;
  const rows = [];
  for (let count = body[options++]; count > 0; count--) {
    const line = body.readUInt16BE(options);
    const name = body.toString('utf8', options + 2, options + 2 + line);
    options += 2 + line;
    rows.push({ name, team: body[options] });
    options += 1 + 4 + 4 + 4 + 1;
  }
  return {
    rows,
    yellow: body.readInt32BE(options),
    blue: body.readInt32BE(options + 4),
    winner: body[options + 8],
    mine: body[options + 9],
  };
}
const OPEN = new Date(2026, 0, 5, 10, 0, 0); // Liên Đấu is open 09:00-12:00

test('offline consent: own characters always, others only while alone, stand-ins always, and never someone online', () => {
  const roleList = [
    { id: 1, account: 'x', name: 'A' },
    { id: 2, account: 'x', name: 'Alt' },
    { id: 3, account: 'y', name: 'B' },
    { id: 4, account: rules.standIns.account, name: 'S' },
  ];
  const first = { ready: true, role: roleList[0] },
    clients = new Set([first]);
  const make = (mode) =>
    soloFactory({
      clients,
      roles: () => roleList,
      save: () => {},
      rules: { ...rules, offlineConsent: mode },
    });
  let fixture = make('alone');
  assert.equal(fixture.consent(first, roleList[1]), true, 'own other character');
  assert.equal(fixture.consent(first, roleList[2]), true, 'someone else while alone');
  assert.equal(fixture.consent(first, roleList[3]), true, 'stand-in');
  const body = { ready: true, role: { id: 9, account: 'z', name: 'Z' } };
  clients.add(body);
  assert.equal(fixture.consent(first, roleList[2]), false, 'not while another human plays');
  assert.equal(fixture.consent(first, roleList[1]), true, 'own character still answers');
  assert.equal(fixture.consent(first, body.role), false, 'an online character answers for itself');
  assert.equal(make('same-account').consent(first, roleList[2]), false);
  assert.equal(make('always').consent(first, roleList[2]), true);
  assert.equal(make('off').consent(first, roleList[1]), false);
  assert.equal(make('off').consent(first, roleList[3]), true, 'a stand-in has nobody else to ask');
});

test('Liên Đấu alone: a bot fills the seat, no ready check, the bot fights, and the match ends with a result and rewards', (time) => {
  time.mock.timers.enable({ apis: ['Date', 'setTimeout', 'setInterval'], now: OPEN });
  const fixture = harness();
  try {
    const first = fixture.player('Mot');
    fixture.game.handle(first, 900, Buffer.from([1]));
    fixture.settle();
    assert.equal(fixture.last(first, 921).b[0], 1, 'queued');
    time.mock.timers.tick(rules.arena.botWaitMs);
    fixture.settle();
    assert.equal(fixture.of(first, 920).length, 0, 'a lone player gets no confirmation panel');
    assert.equal(fixture.last(first, 937).b[0], 5, 'S937 warm-up');
    time.mock.timers.tick(5000);
    fixture.settle();
    fixture.settle();
    assert.equal(first.role.scene, 20215);
    assert.equal(fixture.last(first, 929).b[0], 1, 'yellow');
    // PK fixed on Tổ đội: C800 to Hòa bình is ignored and S810 answers (1, locked).
    fixture.game.handle(first, 0x320, Buffer.from([0]));
    assert.equal(first.role.pkMode, 1);
    assert.deepEqual([...fixture.last(first, 0x32a).b], [1, 1]);
    const bot = fixture.game.arena.bots()[0];
    assert.ok(bot && bot.d, 'one bot on the floor');
    assert.equal(bot.template, first.role, 'nobody else saved: the bot mirrors the player');
    assert.equal(bot.role.name, 'Mot (Bóng)');
    const seen = fixture.of(first, 103).find((peer) => peer.e?.id === bot.d.id);
    assert.ok(seen, 'the bot enters the AOI');
    assert.equal(seen.b[6], 1, 'drawn as a player (kind 1)');
    // S927 lists both sides; the bot shows as present.
    const packet = fixture.last(first, 927).b;
    assert.equal(packet.readInt32BE(0), 0);
    // The bot walks up and hits.
    first.role.combat.hp = 300;
    const hp = first.role.combat.hp;
    for (let i = 0; i < 40 && first.role.combat.hp === hp; i++) {
      time.mock.timers.tick(250);
      fixture.settle();
    }
    assert.ok(first.role.combat.hp < hp, 'the bot lands blows');
    assert.ok(
      fixture.of(first, 214).some((peer) => peer.b.readUInt32BE(0) === bot.d.id),
      'with the S214 attack animation',
    );
    // The player knocks it down through the normal cast path.
    const definition = bot.d;
    definition.hp = 1;
    first.role.combat.castUntil = 0;
    first.role.combat.cooldowns = {};
    first.role.x = definition.x;
    first.role.y = definition.y;
    fixture.world.move(first.entity, definition.x, definition.y);
    fixture.game.handle(
      first,
      6,
      body((writer) => writer.u32(definition.id)),
    );
    assert.equal(definition.hp, 0);
    assert.equal(fixture.game.arena.state(first.role).pending.prestige, 2, 'kill DV');
    // It stands up again after reviveSecs instead of the 5 s monster respawn.
    time.mock.timers.tick(rules.arena.reviveSecs * 1000);
    fixture.settle();
    assert.equal(definition.hp, definition.maxHp);
    // Whistle.
    const before = fixture.game.arena.state(first.role).pending.prestige;
    time.mock.timers.tick(rules.arena.matchMs);
    fixture.settle();
    const res = result(fixture.last(first, 928).b);
    assert.deepEqual(res.rows.map((row) => row.name).sort(), ['Mot', 'Mot (Bóng)']);
    assert.equal(res.yellow, 1);
    assert.equal(res.mine, 1, 'win');
    const st = fixture.game.arena.state(first.role);
    assert.equal(st.wins, 1);
    assert.equal(st.runs, 1);
    assert.ok(st.pending.prestige >= before + 20, 'win DV in the package');
    assert.ok(st.pending.exp > 0, 'arena minutes paid');
    assert.equal(
      fixture.world.instances.get(20215)?.entities.has(definition.id) ?? false,
      false,
      'bot removed',
    );
    // The ranking board counts it.
    fixture.game.arena.handle(first, 905, Buffer.from([1]));
    assert.equal(fixture.last(first, 932).b[1], 1, 'ranked first');
    // Claim and go home with PK unlocked.
    const exp = first.role.exp || 0,
      level = first.role.level;
    fixture.game.arena.handle(first, 909, Buffer.alloc(0));
    assert.ok((first.role.exp || 0) > exp || first.role.level > level, 'C909 pays out');
    fixture.game.arena.handle(first, 904, Buffer.alloc(0));
    fixture.settle();
    assert.equal(first.role.scene, 20002);
    assert.equal(first.role.pkMode, 0);
    assert.equal(st.lockedUntil, 0, 'no lockout once decided');
  } finally {
    fixture.close();
  }
});

test('Liên Đấu: a bot that downs the player scores, and the player stands up in the arena', (time) => {
  time.mock.timers.enable({ apis: ['Date', 'setTimeout', 'setInterval'], now: OPEN });
  const fixture = harness();
  try {
    const first = fixture.player('Hai', { level: 25 });
    fixture.game.handle(first, 900, Buffer.from([1]));
    fixture.settle();
    time.mock.timers.tick(rules.arena.botWaitMs);
    fixture.settle();
    time.mock.timers.tick(5000);
    fixture.settle();
    fixture.settle();
    first.role.combat.hp = 1;
    for (let i = 0; i < 60 && first.role.combat.hp > 0; i++) {
      time.mock.timers.tick(250);
      fixture.settle();
    }
    assert.equal(first.role.combat.hp, 0, 'downed');
    assert.equal(
      fixture.last(first, 0x32d)?.b.readUInt32BE(1),
      fixture.game.arena.bots()[0].d.id,
      'death notice names the bot',
    );
    time.mock.timers.tick(rules.arena.reviveSecs * 1000 + 250);
    fixture.settle();
    assert.ok(first.role.combat.hp > 0, 'revived');
    assert.equal(first.role.scene, 20215, 'in place, not in town');
    const info = fixture.last(first, 927).b;
    let options = 0;
    options += 4 + 1;
    const count = info[options++];
    for (let i = 0; i < count; i++) {
      options += 2 + info.readUInt16BE(options) + 4 + 4 + 1;
    }
    assert.equal(info.readInt32BE(options), 1, 'blue scored');
    // "Về thành" on the death prompt during a live match stands the player up in the arena, for free.
    first.role.combat.hp = 1;
    for (let i = 0; i < 60 && first.role.combat.hp > 0; i++) {
      time.mock.timers.tick(250);
      fixture.settle();
    }
    fixture.game.handle(first, 0x321, Buffer.from([1]));
    fixture.settle();
    assert.ok(first.role.combat.hp > 0);
    assert.equal(first.role.scene, 20215, 'not sent to town mid-match');
    // Downed at the whistle: revived under the result panel instead of left behind a death prompt.
    first.role.combat.hp = 1;
    for (let i = 0; i < 60 && first.role.combat.hp > 0; i++) {
      time.mock.timers.tick(250);
      fixture.settle();
    }
    time.mock.timers.tick(rules.arena.matchMs);
    fixture.settle();
    assert.ok(fixture.last(first, 928), 'result');
    assert.ok(first.role.combat.hp > 0, 'standing');
    fixture.game.handle(first, 0x321, Buffer.from([1]));
    fixture.game.arena.handle(first, 904, Buffer.alloc(0));
    fixture.settle();
    assert.equal(first.role.scene, 20002);
  } finally {
    fixture.close();
  }
});

test('Liên Đấu with three humans: 2 vs 2 with one bot, the humans still confirm; six humans get no bots', (time) => {
  time.mock.timers.enable({ apis: ['Date', 'setTimeout', 'setInterval'], now: OPEN });
  const fixture = harness();
  try {
    const ps = ['A', 'B', 'C'].map((count) => fixture.player(count));
    for (const peer of ps) fixture.game.handle(peer, 900, Buffer.from([1]));
    fixture.settle();
    time.mock.timers.tick(rules.arena.botWaitMs);
    fixture.settle();
    const body = fixture.last(ps[0], 920).b;
    assert.ok(body, 'S920 to the humans');
    let options = 1;
    options += 2 + body.readUInt16BE(options);
    options += 4;
    options += 2 + body.readUInt16BE(options);
    options += 2;
    assert.equal(body[options], 4, 'roster of four');
    for (const peer of ps) fixture.game.arena.handle(peer, 901, Buffer.from([1, 1]));
    time.mock.timers.tick(5000);
    fixture.settle();
    fixture.settle();
    assert.equal(fixture.game.arena.bots().length, 1);
    for (const peer of ps) assert.equal(peer.role.scene, 20215);
  } finally {
    fixture.close();
  }
  time.mock.timers.reset();
  time.mock.timers.enable({ apis: ['Date', 'setTimeout', 'setInterval'], now: OPEN });
  const fixture2 = harness();
  try {
    const ps = ['A', 'B', 'C', 'D', 'E', 'F'].map((count) => fixture2.player(count));
    for (const peer of ps) fixture2.game.handle(peer, 900, Buffer.from([1]));
    fixture2.settle();
    time.mock.timers.tick(rules.arena.botWaitMs);
    fixture2.settle();
    for (const peer of ps) fixture2.game.arena.handle(peer, 901, Buffer.from([1, 1]));
    time.mock.timers.tick(5000);
    fixture2.settle();
    fixture2.settle();
    assert.equal(fixture2.game.arena.bots().length, 0, 'a full queue is a human 3 vs 3');
  } finally {
    fixture2.close();
  }
});

test('the bot copies a saved character of similar level before mirroring the player', (time) => {
  time.mock.timers.enable({ apis: ['Date', 'setTimeout', 'setInterval'], now: OPEN });
  const fixture = harness();
  try {
    fixture.player('Xa', { level: 30, online: false });
    const near = fixture.player('Gan', { level: 98, online: false });
    const first = fixture.player('Ba');
    fixture.game.handle(first, 900, Buffer.from([1]));
    fixture.settle();
    time.mock.timers.tick(rules.arena.botWaitMs);
    fixture.settle();
    time.mock.timers.tick(5000);
    fixture.settle();
    fixture.settle();
    assert.equal(fixture.game.arena.bots()[0].template, near.role);
    assert.equal(fixture.game.arena.bots()[0].role.name, 'Gan (Bóng)');
  } finally {
    fixture.close();
  }
});

test('kết hôn alone: an offline character accepts the proposal, favour grows, divorce is agreed', (time) => {
  time.mock.timers.enable({ apis: ['Date', 'setTimeout', 'setInterval'], now: OPEN });
  const fixture = harness();
  try {
    const other = fixture.player('Nang', { online: false });
    other.role.sex = 1;
    const first = fixture.player('Chang');
    // Friend by name (social C392): the offline character answers.
    fixture.game.handle(
      first,
      392,
      body((writer) => writer.u8(0).str('Nang')),
    );
    assert.deepEqual(first.role.friends, [other.role.id]);
    assert.deepEqual(other.role.friends, [first.role.id]);
    // Cầu hôn from the friend menu: C880, then C885 with a carried jade.
    fixture.game.handle(
      first,
      880,
      body((writer) => writer.i32(other.role.id)),
    );
    assert.ok(fixture.last(first, 881), 'S881 propose panel');
    fixture.game.inventory.grant(first.role, JADE.id, 1);
    fixture.game.handle(
      first,
      885,
      body((writer) => writer.i32(other.role.id).i32(JADE.id)),
    );
    assert.equal(fixture.game.wedding.state(first.role).spouse, other.role.id);
    assert.equal(fixture.game.wedding.state(other.role).spouse, first.role.id);
    assert.ok(fixture.last(first, 888), 'S888 success panel');
    assert.match(fixture.text(first), /đã nhận lời cầu hôn/);
    // Favour grows a minute at a time while you are online (LOCAL rate).
    time.mock.timers.tick(60000);
    fixture.settle();
    assert.equal(fixture.game.wedding.state(first.role).favor, rules.wedding.favorPerMinute);
    // Song Phi to where the spouse was saved.
    Object.assign(other.role, { scene: 20001, x: 85, y: 92 });
    fixture.game.handle(
      first,
      897,
      body((writer) => writer.i32(JADE.skill1)),
    );
    assert.deepEqual([first.role.scene, first.role.x, first.role.y], [20001, 85, 92]);
    fixture.settle();
    // Divorce letter: the offline spouse agrees, no fee.
    const copper = first.role.copper;
    fixture.game.handle(
      first,
      895,
      body((writer) => writer.u8(0)),
    );
    assert.equal(fixture.game.wedding.state(first.role).spouse, 0);
    assert.equal(first.role.copper, copper);
    assert.equal(fixture.last(first, 896).b[0], 0, 'S896 marriage ended');
  } finally {
    fixture.close();
  }
});

test('kết hôn with the other player online still goes through their own answer', (time) => {
  time.mock.timers.enable({ apis: ['Date', 'setTimeout', 'setInterval'], now: OPEN });
  const fixture = harness();
  try {
    const packet = fixture.player('Nang');
    packet.role.sex = 1;
    const first = fixture.player('Chang');
    fixture.game.inventory.grant(first.role, JADE.id, 1);
    fixture.game.handle(
      first,
      885,
      body((writer) => writer.i32(packet.role.id).i32(JADE.id)),
    );
    assert.equal(fixture.game.wedding.state(first.role).spouse, 0, 'not married yet');
    assert.ok(fixture.last(packet, 886), 'S886 affirm to the other player');
    // Someone else's offline character cannot be married while another human plays.
    const current = fixture.player('Vang', { online: false });
    current.role.sex = 1;
    fixture.game.inventory.grant(first.role, JADE.id, 1);
    fixture.game.handle(
      first,
      885,
      body((writer) => writer.i32(current.role.id).i32(JADE.id)),
    );
    assert.equal(fixture.game.wedding.state(first.role).spouse, 0);
    assert.match(fixture.text(first), /không trực tuyến/);
  } finally {
    fixture.close();
  }
});

test('stand-ins: with no other character a partner joins the friend list and a master the Sư đồ candidates; both complete', (time) => {
  time.mock.timers.enable({ apis: ['Date', 'setTimeout', 'setInterval'], now: OPEN });
  const fixture = harness({ stand: true });
  try {
    const first = fixture.player('Don', { level: 40 });
    fixture.game.wedding.login(first);
    fixture.game.mentor.login(first);
    const partner = fixture.roles.find((role) => role.name === 'Tiểu Thanh'),
      master = fixture.roles.find((role) => role.name === rules.standIns.master.name);
    assert.ok(partner && master, 'created once');
    assert.equal(partner.sex, 1, 'opposite sex');
    assert.equal(partner.account, rules.standIns.account);
    assert.deepEqual(first.role.friends, [partner.id]);
    fixture.game.wedding.login(first);
    fixture.game.mentor.login(first);
    assert.equal(
      fixture.roles.filter((role) => role.account === rules.standIns.account).length,
      2,
      'not duplicated',
    );
    // Marry the stand-in.
    fixture.game.inventory.grant(first.role, JADE.id, 1);
    fixture.game.handle(
      first,
      885,
      body((writer) => writer.i32(partner.id).i32(JADE.id)),
    );
    assert.equal(fixture.game.wedding.state(first.role).spouse, partner.id);
    // S890 Info renders the stand-in like any spouse.
    fixture.game.handle(first, 889, Buffer.alloc(0));
    assert.equal(fixture.last(first, 890).b[4], 2);
    // Bái sư with the stand-in master: candidates (op 2 mode 0) list it, the request (op 3) binds.
    fixture.game.handle(
      first,
      878,
      body((writer) => writer.u8(2).u8(0).i32(1).u8(10)),
    );
    const cand = fixture.last(first, 879).b;
    assert.equal(cand[1], 0);
    assert.ok(cand.includes(Buffer.from(master.name)), 'listed');
    fixture.game.handle(
      first,
      878,
      body((writer) => writer.u8(3).u8(0).i32(master.id)),
    );
    assert.equal(fixture.game.mentor.state(first.role).master, master.id);
    // The stand-in master hands out the daily tonic: the disciple can take it.
    fixture.game.handle(
      first,
      878,
      body((writer) => writer.u8(13)),
    );
    assert.match(fixture.text(first), /Đã nhận Cường Thân Dược|Cường Thân Dược/);
    assert.equal(fixture.game.mentor.state(first.role).takeDay.length > 0, true);
    // Stand-ins never become arena bots.
    fixture.game.handle(first, 900, Buffer.from([1]));
    fixture.settle();
    time.mock.timers.tick(rules.arena.botWaitMs);
    fixture.settle();
    assert.equal(fixture.game.arena.bots()[0].template, first.role);
  } finally {
    fixture.close();
  }
});

test('no stand-ins when another character exists, and friend requests to an offline stranger wait while others play', () => {
  const fixture = harness({ stand: true });
  try {
    fixture.player('Khac', { online: false });
    const first = fixture.player('Don');
    fixture.game.wedding.login(first);
    fixture.game.mentor.login(first);
    assert.equal(
      fixture.roles.some((role) => role.account === rules.standIns.account),
      false,
    );
    fixture.player('Ba'); // another human online
    fixture.game.handle(
      first,
      392,
      body((writer) => writer.u8(0).str('Khac')),
    );
    assert.equal((first.role.friends || []).length, 0, 'no answer on their behalf');
  } finally {
    fixture.close();
  }
});

test('sư đồ alone: an offline character accepts a bái sư request; an online one is asked', () => {
  const fixture = harness();
  try {
    const message = fixture.player('Thay', { level: 60, online: false });
    const first = fixture.player('Tro', { level: 20 });
    fixture.game.handle(
      first,
      878,
      body((writer) => writer.u8(3).u8(0).i32(message.role.id)),
    );
    assert.equal(fixture.game.mentor.state(first.role).master, message.role.id);
    const packet = fixture.player('Ban', { level: 20 });
    const online = fixture.player('Su', { level: 60 });
    fixture.game.handle(
      packet,
      878,
      body((writer) => writer.u8(3).u8(0).i32(online.role.id)),
    );
    assert.equal(fixture.game.mentor.state(packet.role).master, 0);
    assert.equal(fixture.of(online, 879).at(-1).b[0], 3, 'S879 Ask to the online master');
  } finally {
    fixture.close();
  }
});

test('phó bản and Bang hội alone: entry needs no team, the run completes with rewards, a guild runs with one member', (time) => {
  time.mock.timers.enable({ apis: ['Date', 'setTimeout', 'setInterval'], now: OPEN });
  const fixture = harness();
  try {
    const first = fixture.player('Mot');
    const catalog = require('../../data/activities/instances.json');
    const def = catalog.dungeons.find((dungeon) => dungeon.floors[0] === 20198);
    fixture.game.handle(
      first,
      651,
      body((writer) => writer.i32(catalog.npc.id).i32(def.floors[0]).u8(1).u8(0)),
    );
    fixture.settle();
    assert.equal(first.role.scene, 20198);
    assert.equal(fixture.of(first, 671).length, 0, 'no ask panel');
    const exp = first.role.exp || 0,
      level = first.role.level;
    for (const entity of [
      ...(fixture.world.instances.get(first.place.key)?.entities.values() || []),
    ].filter((entity) => entity.actor)) {
      const actor = entity.actor;
      first.role.combat.castUntil = 0;
      first.role.combat.cooldowns = {};
      actor.hp = 1;
      first.role.x = actor.x;
      first.role.y = actor.y;
      fixture.world.move(first.entity, actor.x, actor.y);
      fixture.game.handle(
        first,
        6,
        body((writer) => writer.u32(actor.id)),
      );
    }
    assert.equal(fixture.game.instances.runs.get(first.place.run).done, true);
    // Liên Đấu is not joined from inside a copy: the match would bring the player back to a scene with no copy.
    fixture.game.handle(first, 900, Buffer.from([1]));
    assert.match(fixture.text(first), /rời phó bản/);
    assert.ok((first.role.exp || 0) > exp || first.role.level > level, 'reward');
    // Bang hội: found with one member, then the leader-only operations work alone.
    first.role.level = 30;
    first.role.copper = 2_000_000;
    first.role.inventory.slots.push({ slot: 129, id: 1209, count: 1 }); // no catalog row for Bang Chủ Lệnh yet (see SOLO-PLAY.md)
    fixture.game.handle(
      first,
      1801,
      body((writer) => writer.str('MotBg').str('').str('Co').u8(1)),
    );
    assert.equal(first.role.guildData?.members.length, 1, fixture.text(first));
    fixture.game.handle(
      first,
      464,
      body((writer) => writer.str('Bang mot nguoi')),
    );
    assert.equal(first.role.guildData.notice, 'Bang mot nguoi');
    fixture.game.handle(
      first,
      467,
      body((writer) => writer.f64(10000)),
    );
    assert.equal(first.role.guildData.copper, 10000);
  } finally {
    fixture.close();
  }
});
