// Lục Long + Kim Phụng Điêu, newer build 29ee050459b0 (C 3154, S 3155/3156).
// Pure test: S 3155/3156 parsed exactly as the client readers K/z (chunk-RNZ24AE2.js).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Writer, validate } = require('../../src/network/codec.cjs');
const makeLucLong = require('../../src/gameplay/newer-build/luc-long.cjs');
const rules = require('../../data/newer-build/luc-long.json');

function setup() {
  const sent = [];
  const send = (ws, id, callback) => {
    const writer = new Writer();
    callback(writer);
    sent.push({ id, body: writer.bytes() });
  };
  const lucLong = makeLucLong({ send, save: () => {} });
  const ws = { ready: true, role: { id: 5 } };
  return { ll: lucLong, ws, sent };
}
// S 3155: u8 long, u8 dieu, i32, i32
function parseState(body) {
  assert.equal(body.length, 10);
  return {
    long: body[0] === 1,
    dieu: body[1] === 1,
    a: body.readInt32BE(2),
    c: body.readInt32BE(6),
  };
}
// S 3156: u8 slotCount, slots*(i32 pos,u8 slot,i32 ma0,i32 mon10,i32 skill), u16 monCount, mon*(...), i32 voCongMax
function parseCfg(body) {
  let options = 0;
  const sn = body[options++];
  const slots = [];
  for (let i = 0; i < sn; i++) {
    const pos = body.readInt32BE(options);
    options += 4;
    const slot = body[options++];
    const ma0 = body.readInt32BE(options);
    options += 4;
    const mon10 = body.readInt32BE(options);
    options += 4;
    const skill = body.readInt32BE(options);
    options += 4;
    slots.push({ pos, slot, ma0, mon10, skill });
  }
  const mn = body.readUInt16BE(options);
  options += 2;
  const mon = [];
  for (let i = 0; i < mn; i++) {
    const monId = body.readInt32BE(options);
    options += 4;
    const star = body[options++];
    const file = () => {
      const value = body.readDoubleBE(options);
      options += 8;
      return value;
    };
    const attack = file(),
      defence = file(),
      crit = file(),
      dodge = file(),
      hp = file();
    const voCong = body.readInt32BE(options);
    options += 4;
    mon.push({ monId, star, attack, defence, crit, dodge, hp, voCong });
  }
  const voCongMax = body.readInt32BE(options);
  options += 4;
  assert.equal(options, body.length, 'S 3156 fully consumed');
  return { slots, mon, voCongMax };
}

test('codec enforces the empty C 3154 body', () => {
  assert.doesNotThrow(() => validate(0xc52, Buffer.alloc(0)));
  assert.throws(() => validate(0xc52, Buffer.alloc(1)), /length/);
});

test('login is dormant for a role owning no dragon', () => {
  const fixture = setup();
  fixture.ll.login(fixture.ws);
  assert.equal(fixture.sent.length, 0);
});

test('Open on an unowned role: State {0,0} and an empty Cfg', () => {
  const fixture = setup();
  fixture.ll.handle(fixture.ws, 0xc52, Buffer.alloc(0));
  const playerState = parseState(fixture.sent.find((peer) => peer.id === 0xc53).body);
  assert.equal(playerState.long, false);
  assert.equal(playerState.dieu, false);
  const cfg = parseCfg(fixture.sent.find((peer) => peer.id === 0xc54).body);
  assert.equal(cfg.slots.length, 0);
  assert.equal(cfg.mon.length, 0);
  assert.equal(cfg.voCongMax, 0);
});

test('owning Lục Long: State {1,0} and the captured 6-slot config', () => {
  const fixture = setup();
  fixture.ll.init(fixture.ws.role).long = true;
  fixture.ll.handle(fixture.ws, 0xc52, Buffer.alloc(0));
  const playerState = parseState(fixture.sent.find((peer) => peer.id === 0xc53).body);
  assert.equal(playerState.long, true);
  assert.equal(playerState.dieu, false);
  const cfg = parseCfg(fixture.sent.find((peer) => peer.id === 0xc54).body);
  assert.equal(cfg.slots.length, rules.kinds.long.skills.length);
  assert.equal(cfg.slots[0].skill, rules.kinds.long.skills[0]);
  assert.equal(cfg.slots[0].mon10, rules.kinds.long.mon10[0]);
});

test('login pushes once the role owns a dragon; persistence round-trips', () => {
  const fixture = setup();
  fixture.ll.init(fixture.ws.role).dieu = true;
  fixture.ll.login(fixture.ws);
  assert.ok(fixture.sent.some((peer) => peer.id === 0xc53));
  const copy = JSON.parse(JSON.stringify(fixture.ws.role));
  assert.equal(makeLucLong({ send: () => {} }).init(copy).dieu, true);
});

test('handle leaves foreign packets alone', () => {
  const fixture = setup();
  assert.equal(fixture.ll.handle(fixture.ws, 0x6e, Buffer.alloc(0)), false);
});
