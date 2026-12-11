// Hồn Hoàn (soul-ring), newer build 29ee050459b0 (C 3160/3162-3166, S 3161).
// Pure test: S 3161 is parsed exactly as the client reader `nt` (chunk-V25OWYHH.js).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Writer, validate } = require('../../src/network/codec.cjs');
const makeHonHoan = require('../../src/gameplay/newer-build/hon-hoan.cjs');
const rules = require('../../data/newer-build/hon-hoan.json');

function setup() {
  const sent = [];
  const send = (ws, id, callback) => {
    const writer = new Writer();
    callback(writer);
    sent.push({ id, body: writer.bytes() });
  };
  const honHoan = makeHonHoan({ send, save: () => {} });
  const ws = { ready: true, role: { id: 9, inventory: { slots: [] } } };
  return { hh: honHoan, ws, sent };
}
function give(ws, id, count) {
  ws.role.inventory.slots.push({ slot: 100 + ws.role.inventory.slots.length, id, count });
}

// S 3161: i32 who, u8 open, i32 lv, i32 needUp, i32 skillLv, i32 needBreak, i32 needGuard,
//         f64 bao, f64 ne, f64 wg, f64 wf, u8 slotCount,
//         slotCount*(i16 pos, u8 open, i32 unlock, i32 tier, u8 hasInst), i32 pick
function parseState(body) {
  let options = 0;
  const who = body.readInt32BE(options);
  options += 4;
  const open = body[options++];
  const level = body.readInt32BE(options);
  options += 4;
  const needUp = body.readInt32BE(options);
  options += 4;
  const skillLv = body.readInt32BE(options);
  options += 4;
  const needBreak = body.readInt32BE(options);
  options += 4;
  const needGuard = body.readInt32BE(options);
  options += 4;
  const bao = body.readDoubleBE(options);
  options += 8;
  const ne = body.readDoubleBE(options);
  options += 8;
  const wg = body.readDoubleBE(options);
  options += 8;
  const wf = body.readDoubleBE(options);
  options += 8;
  const count = body[options++];
  const slots = [];
  for (let i = 0; i < count; i++) {
    const pos = body.readInt16BE(options);
    options += 2;
    const sopen = body[options++];
    const unlock = body.readInt32BE(options);
    options += 4;
    const tier = body.readInt32BE(options);
    options += 4;
    const hasInst = body[options++];
    slots.push({ pos, open: sopen === 1, unlock, tier, hasInst });
  }
  const pick = body.readInt32BE(options);
  options += 4;
  assert.equal(options, body.length, 'S 3161 fully consumed');
  return {
    who,
    open,
    lv: level,
    needUp,
    skillLv,
    needBreak,
    needGuard,
    bao,
    ne,
    wg,
    wf,
    slots,
    pick,
  };
}

test('codec enforces the decoded C body sizes', () => {
  for (const [id, count] of [
    [0xc58, 0],
    [0xc5a, 0],
    [0xc5b, 1],
    [0xc5c, 5],
    [0xc5d, 5],
    [0xc5e, 2],
  ]) {
    assert.doesNotThrow(() => validate(id, Buffer.alloc(count)));
    assert.throws(() => validate(id, Buffer.alloc(count + 1)), /length/);
  }
});

test('login is dormant for a fresh role (lv 0)', () => {
  const fixture = setup();
  fixture.hh.login(fixture.ws);
  assert.equal(fixture.sent.length, 0);
});

test('Open round-trips an empty state with 6 cells', () => {
  const fixture = setup();
  fixture.hh.handle(fixture.ws, 0xc58, Buffer.alloc(0));
  const playerState = parseState(fixture.sent.at(-1).body);
  assert.equal(playerState.who, 9);
  assert.equal(playerState.lv, 0);
  assert.equal(playerState.slots.length, rules.cells);
  assert.equal(playerState.slots[0].open, false, 'cell 1 closed until lv 30');
  assert.equal(playerState.slots[0].tier, rules.cellTiers[0]);
  for (const slot of playerState.slots)
    assert.equal(slot.hasInst, 0, 'socketing is a no-op; no inst echoed');
});

test('Up spends Hồn Nguyên Đơn and raises the level; a x10 gate blocks Up until Break', () => {
  const fixture = setup();
  give(fixture.ws, rules.materials.upgrade, 100);
  fixture.hh.handle(fixture.ws, 0xc5a, Buffer.alloc(0));
  assert.equal(fixture.ws.role.honhoan.lv, 1);
  // Jump to the gate and confirm Up is blocked there (needBreak>0, lv unchanged).
  fixture.ws.role.honhoan.lv = 10;
  fixture.hh.handle(fixture.ws, 0xc5a, Buffer.alloc(0));
  const playerState = parseState(fixture.sent.at(-1).body);
  assert.equal(playerState.lv, 10, 'still at the gate');
  assert.equal(playerState.needBreak, rules.breakCost);
  assert.equal(playerState.needUp, 0, 'cannot upgrade while a gate blocks');
});

test('Break at a gate spends Đột Phá Hồn Lực; success advances, guard prevents the drop', () => {
  const fixture = setup();
  give(fixture.ws, rules.materials.break, 50);
  give(fixture.ws, rules.materials.guard, 50);
  fixture.ws.role.honhoan = { lv: 10, broken: [], skill: 0, cells: {} };
  // Guarded break: level never drops below the gate regardless of the roll.
  fixture.hh.handle(fixture.ws, 0xc5b, Buffer.from([1]));
  assert.ok(fixture.ws.role.honhoan.lv >= 10, 'guarded break keeps the level');
  // The break material was consumed.
  const left = fixture.ws.role.inventory.slots
    .filter((item) => item.id === rules.materials.break)
    .reduce((total, item) => total + item.count, 0);
  assert.ok(left < 50);
});

test('Unlock opens a Hồn Cốt cell 5/6 with Hồn Cốt Khải Giới', () => {
  const fixture = setup();
  give(fixture.ws, rules.materials.cellUnlock, 1);
  fixture.ws.role.honhoan = { lv: 100, broken: [10, 20], skill: 0, cells: {} };
  const packet = Buffer.alloc(2);
  packet.writeInt16BE(5, 0);
  fixture.hh.handle(fixture.ws, 0xc5e, packet);
  assert.equal(fixture.ws.role.honhoan.cells[5], true);
  const playerState = parseState(fixture.sent.at(-1).body);
  assert.equal(playerState.slots.find((slot) => slot.pos === 5).open, true);
});

test('Pick selects an unlocked Hồn Vực skill; the socket Move is a safe no-op', () => {
  const fixture = setup();
  fixture.ws.role.honhoan = { lv: 100, broken: [], skill: 0, cells: {} };
  const skill = rules.skills[0];
  const packet = Buffer.alloc(5);
  packet.writeInt32BE(skill, 0);
  fixture.hh.handle(fixture.ws, 0xc5c, packet);
  assert.equal(fixture.ws.role.honhoan.skill, skill);
  assert.equal(parseState(fixture.sent.at(-1).body).pick, skill);
  // Move (socket) only re-pushes state; cells stay empty.
  const payload = Buffer.alloc(5);
  payload.writeInt16BE(1, 0);
  payload[2] = 9;
  payload.writeInt16BE(100, 3);
  fixture.hh.handle(fixture.ws, 0xc5d, payload);
  assert.ok(parseState(fixture.sent.at(-1).body).slots.every((slot) => slot.hasInst === 0));
});

test('persistence round-trips through re-init', () => {
  const fixture = setup();
  fixture.ws.role.honhoan = {
    lv: 33,
    broken: [10, 20, 30],
    skill: rules.skills[0],
    cells: { 5: true },
  };
  const copy = JSON.parse(JSON.stringify(fixture.ws.role));
  const hash = makeHonHoan({ send: () => {}, save: () => {} }).init(copy);
  assert.equal(hash.lv, 33);
  assert.deepEqual(hash.broken, [10, 20, 30]);
  assert.equal(hash.cells[5], true);
});
