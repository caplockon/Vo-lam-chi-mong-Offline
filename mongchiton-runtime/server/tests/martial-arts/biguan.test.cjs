const { test } = require('node:test'),
  assert = require('node:assert/strict');
const create = require('../../src/gameplay/martial-arts/biguan.cjs');
const { Writer } = require('../../src/network/codec.cjs');
const { reward } = require('../../src/gameplay/character/progression.cjs');
const { itemDefinitions } = require('../../src/gameplay/items/inventory.cjs');
const rules = require('../../data/martial-arts/biguan-rules.json');
const {
  SYSTEM,
  C_OPEN,
  C_ACT,
  S_STATE,
  S_RESULT,
  OP,
  STATUS,
  MAX_SECONDS,
  DOUBLE_ITEM,
  DOUBLE_MULT,
  EXP_PER_HOUR,
  ZHENQI_PER_HOUR,
  sizes,
} = create.packets;

const byte = (value) => new Writer().u8(value).bytes();
// C740 Open body as the client writes it: u8 system, i32 counter.
const open = (system, counter = 0) => new Writer().u8(system).i32(counter).bytes();

// Readers mirroring the client's: BiguanState reader `y` {sec,exp,zhenqi}; Result reader `r`.
const readState = (body) => ({
  sec: body.readInt32BE(0),
  exp: body.readInt32BE(4),
  zhenqi: body.readInt32BE(8),
});
const readResult = (body) => ({
  system: body[0],
  op: body[1],
  status: body[2],
  exp: body.readInt32BE(3),
  zhenqi: body.readInt32BE(7),
});

const startAt = 1_700_000_000_000; // fixed clock
function harness(opts = {}) {
  const { slots = null, startAt: startAt2, level = 50, exp = 0, zhenqi = 0 } = opts;
  const packets = [];
  let saves = 0,
    changes = 0,
    qi = 0;
  const role = {
    id: 42,
    name: 'Hư Trúc',
    level,
    exp,
    copper: 0,
    zhenqi: { now: zhenqi, max: 1000000 },
  };
  if (slots) role.inventory = { pages: 1, slots };
  if (startAt2 !== undefined) role.biguan = { startAt: startAt2 };
  const ws = { ready: true, role };
  const fixture = create({
    send: (ws, id, callback) => {
      const writer = new Writer();
      callback(writer);
      packets.push({ id, b: writer.bytes() });
    },
    save: () => saves++,
    reward,
    onChange: () => changes++,
    onZhenqi: () => qi++,
    now: () => startAt,
  });
  return {
    m: fixture,
    ws,
    role,
    packets,
    saves: () => saves,
    changes: () => changes,
    qi: () => qi,
    last: (id) => packets.filter((packet) => packet.id === id).at(-1),
    state: () => readState(packets.filter((packet) => packet.id === S_STATE).at(-1).b),
    result: () => readResult(packets.filter((packet) => packet.id === S_RESULT).at(-1).b),
    text: () => {
      const packet = packets.filter((packet) => packet.id === 112).at(-1);
      return packet ? packet.b.subarray(3).toString() : '';
    },
    count: (id) =>
      role.inventory.slots
        .filter((item) => item.id === id)
        .reduce((total, item) => total + item.count, 0),
  };
}

test('captured constants: 12h cap and the real Bùa Bế Quan token', () => {
  assert.equal(MAX_SECONDS, 43200); // client r = 0xa8c0
  assert.equal(DOUBLE_ITEM, 1015);
  assert.equal(DOUBLE_MULT, 2);
  assert.equal(rules.maxSeconds, 43200);
  // Only a real catalog id is granted/consumed.
  const def = itemDefinitions.find((itemDefinition) => itemDefinition.id === 1015);
  assert.ok(def, 'item 1015 must exist in the catalog');
  assert.equal(def.name, 'Bùa Bế Quan');
});

test('sizes are exact and a wrong-length body throws', () => {
  assert.deepEqual(sizes, { [C_OPEN]: 5, [C_ACT]: 1 });
  const fixture = harness();
  assert.throws(() => fixture.m.handle(fixture.ws, C_OPEN, byte(SYSTEM)), /biguan open length/);
  assert.throws(() => fixture.m.handle(fixture.ws, C_ACT, Buffer.alloc(2)), /biguan action length/);
  assert.equal(fixture.m.handle(fixture.ws, 999, byte(0)), false);
});

test('C740 for another system chains (returns false)', () => {
  const fixture = harness();
  assert.equal(fixture.m.handle(fixture.ws, C_OPEN, open(1)), false); // meridian
  assert.equal(fixture.m.handle(fixture.ws, C_OPEN, open(2)), false); // dantian
  assert.equal(fixture.packets.length, 0);
});

test('C740 system 4 answers S756 with accrued sec/exp/zhenqi (12h cap)', () => {
  // One hour accrued.
  const fixture = harness({ startAt: startAt - 3600 * 1000 });
  assert.equal(fixture.m.handle(fixture.ws, C_OPEN, open(SYSTEM)), true);
  const state = fixture.state();
  assert.equal(state.sec, 3600);
  assert.equal(state.exp, Math.floor((3600 * EXP_PER_HOUR) / 3600));
  assert.equal(state.zhenqi, Math.floor((3600 * ZHENQI_PER_HOUR) / 3600));
  // Well past 12h is capped.
  const full = harness({ startAt: startAt - 100 * 3600 * 1000 });
  full.m.handle(full.ws, C_OPEN, open(SYSTEM));
  assert.equal(full.state().sec, MAX_SECONDS);
  assert.equal(full.state().exp, Math.floor((MAX_SECONDS * EXP_PER_HOUR) / 3600));
});

test('first view lazily starts the accumulator at 0 (dormant until opened)', () => {
  const fixture = harness();
  assert.equal(fixture.role.biguan, undefined);
  fixture.m.handle(fixture.ws, C_OPEN, open(SYSTEM));
  assert.equal(fixture.role.biguan.startAt, startAt);
  assert.equal(fixture.state().sec, 0);
  assert.equal(fixture.state().exp, 0);
});

test('Claim (op 1) grants exp + chân khí, resets, and reports the gains', () => {
  const fixture = harness({ startAt: startAt - 3600 * 1000, exp: 0, zhenqi: 10000 });
  const wantExp = Math.floor((3600 * EXP_PER_HOUR) / 3600);
  const wantZq = Math.floor((3600 * ZHENQI_PER_HOUR) / 3600);
  fixture.m.handle(fixture.ws, C_ACT, byte(OP.Claim));
  const role = fixture.result();
  assert.equal(role.system, SYSTEM);
  assert.equal(role.op, OP.Claim);
  assert.equal(role.status, STATUS.OK);
  assert.equal(role.exp, wantExp);
  assert.equal(role.zhenqi, wantZq);
  assert.equal(fixture.role.exp, wantExp); // progression.reward applied
  assert.equal(fixture.role.zhenqi.now, 10000 + wantZq);
  assert.equal(fixture.role.biguan.startAt, startAt); // reset
  assert.equal(fixture.state().sec, 0); // fresh state pushed after claim
  assert.ok(fixture.saves() >= 1 && fixture.qi() >= 1 && fixture.changes() >= 1);
});

test('Claim with nothing accrued is refused and spends nothing', () => {
  const fixture = harness({ startAt: startAt });
  fixture.m.handle(fixture.ws, C_ACT, byte(OP.Claim));
  assert.equal(fixture.result().status, STATUS.Refused);
  assert.equal(fixture.role.exp, 0);
});

test('ClaimDouble (op 2) consumes one Bùa Bế Quan and doubles the reward', () => {
  const fixture = harness({
    startAt: startAt - 3600 * 1000,
    slots: [{ slot: 100, id: DOUBLE_ITEM, count: 2 }],
  });
  const wantExp = Math.floor((3600 * EXP_PER_HOUR) / 3600) * DOUBLE_MULT;
  const wantZq = Math.floor((3600 * ZHENQI_PER_HOUR) / 3600) * DOUBLE_MULT;
  fixture.m.handle(fixture.ws, C_ACT, byte(OP.ClaimDouble));
  const role = fixture.result();
  assert.equal(role.status, STATUS.OK);
  assert.equal(role.op, OP.ClaimDouble);
  assert.equal(role.exp, wantExp);
  assert.equal(role.zhenqi, wantZq);
  assert.equal(fixture.count(DOUBLE_ITEM), 1); // one consumed
  assert.equal(fixture.role.exp, wantExp);
});

test('ClaimDouble without the token is refused and leaves everything untouched', () => {
  const fixture = harness({
    startAt: startAt - 3600 * 1000,
    slots: [{ slot: 1, id: DOUBLE_ITEM, count: 5 }], // worn slot < 100 does not count
  });
  fixture.m.handle(fixture.ws, C_ACT, byte(OP.ClaimDouble));
  assert.equal(fixture.result().status, STATUS.Refused);
  assert.match(fixture.text(), /Bùa Bế Quan/);
  assert.equal(fixture.role.exp, 0);
  assert.equal(fixture.role.biguan.startAt, startAt - 3600 * 1000); // not reset
  assert.equal(fixture.count(DOUBLE_ITEM), 5); // nothing spent
});

test('an unknown op is refused', () => {
  const fixture = harness({ startAt: startAt - 3600 * 1000 });
  fixture.m.handle(fixture.ws, C_ACT, byte(9));
  assert.equal(fixture.result().status, STATUS.Refused);
  assert.equal(fixture.role.exp, 0);
});

test('state and reward persist across a JSON round-trip', () => {
  const fixture = harness({ startAt: startAt - 7200 * 1000 });
  fixture.m.handle(fixture.ws, C_ACT, byte(OP.Claim));
  const saved = JSON.parse(JSON.stringify(fixture.role));
  assert.equal(saved.biguan.startAt, startAt);
  // Re-seat the saved role into a fresh module and confirm seconds recompute from startAt.
  const h2 = harness({ startAt: saved.biguan.startAt - 1800 * 1000 });
  h2.m.handle(h2.ws, C_OPEN, open(SYSTEM));
  assert.equal(h2.state().sec, 1800);
});

test('a role not using biguan is dormant: login is not auto-wired and no packet escapes', () => {
  // The module exposes login(ws) for admin/refresh but gameplay.cjs never calls it at login.
  const src = require('node:fs').readFileSync(
    require('node:path').join(__dirname, '../../src/network/scene-ready.cjs'),
    'utf8',
  );
  assert.ok(!/biguan\.login/.test(src), 'scene-ready.cjs must not push biguan state at login');
  // And nothing is sent until the client asks.
  const fixture = harness();
  assert.equal(fixture.packets.length, 0);
  fixture.ws.ready = false;
  assert.equal(fixture.m.handle(fixture.ws, C_OPEN, open(SYSTEM)), true);
  assert.equal(fixture.packets.length, 0); // pre-ready socket answered with nothing
});
