// Bàn Quay May Mắn (lucky spin wheel), newer build 29ee050459b0 (C 3180/3182/3184, S 3181/3183/3185).
// Pure test: S bodies parsed exactly as the client readers Q/$/z (chunk-VHO53SYQ.js).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Writer, validate } = require('../../src/network/codec.cjs');
const makeYuanpan = require('../../src/gameplay/newer-build/yuanpan.cjs');
const rules = require('../../data/newer-build/yuanpan.json');

function setup() {
  const sent = [];
  const send = (ws, id, callback) => {
    const writer = new Writer();
    callback(writer);
    sent.push({ id, body: writer.bytes() });
  };
  const granted = [];
  const grant = (role, id, count) => {
    granted.push({ id, n: count });
    return true;
  };
  const yuanpan = makeYuanpan({ send, save: () => {}, grant });
  const ws = { ready: true, role: { id: 4, inventory: { slots: [] } } };
  return {
    yp: yuanpan,
    ws,
    sent,
    granted,
    last: (id) => sent.filter((peer) => peer.id === id).at(-1),
  };
}
function give(ws, id, count) {
  ws.role.inventory.slots.push({ slot: 100 + ws.role.inventory.slots.length, id, count });
}
// S 3181 Info (reader Q)
function parseInfo(body) {
  let options = 0;
  body.readInt32BE(options);
  options += 4;
  const waiting = body[options++] === 1;
  const wo = body.readInt32BE(options);
  options += 4;
  const ma = body.readInt32BE(options);
  options += 4;
  const count = body[options++];
  const mon = [];
  for (let i = 0; i < count; i++) {
    const itemId = body.readInt32BE(options);
    options += 4;
    mon.push({ itemId, own: body[options++] === 1 });
  }
  const tinhId = body.readInt32BE(options);
  options += 4;
  const tinhN = body.readInt32BE(options);
  options += 4;
  const maTId = body.readInt32BE(options);
  options += 4;
  const maTN = body.readInt32BE(options);
  options += 4;
  const maPer = body[options++];
  const tinhPer = options < body.length ? body[options++] : 1;
  assert.equal(options, body.length, 'S 3181 fully consumed');
  return { waiting, o: wo, ma, mon, tinhId, tinhN, maTId, maTN, maPer, tinhPer };
}
// S 3183 Spin ($): u8 ok, u8 kind, i32 o, i32 ma
function parseSpin(body) {
  assert.equal(body.length, 10);
  return { ok: body[0] === 1, kind: body[1], o: body.readInt32BE(2), ma: body.readInt32BE(6) };
}
// S 3185 Claim (z): u8 ok, i32 ma
function parseClaim(body) {
  assert.equal(body.length, 5);
  return { ok: body[0] === 1, ma: body.readInt32BE(1) };
}

test('codec enforces the decoded C body sizes (incl. Open2 74275)', () => {
  assert.doesNotThrow(() => validate(0xc6c, Buffer.alloc(4)));
  assert.throws(() => validate(0xc6c, Buffer.alloc(1)), /length/);
  assert.doesNotThrow(() => validate(0xc6e, Buffer.alloc(1)));
  assert.doesNotThrow(() => validate(0xc70, Buffer.alloc(0)));
  assert.doesNotThrow(() => validate(0x12223, Buffer.alloc(5)));
  assert.throws(() => validate(0x12223, Buffer.alloc(4)), /length/);
});

test('login is dormant for a fresh role', () => {
  const fixture = setup();
  fixture.yp.login(fixture.ws);
  assert.equal(fixture.sent.length, 0);
});

test('Open round-trips the full prize wheel and the costs', () => {
  const fixture = setup();
  give(fixture.ws, rules.materials.tinhThach, 5);
  const packet = Buffer.alloc(4);
  packet.writeInt32BE(-1, 0);
  fixture.yp.handle(fixture.ws, 0xc6c, packet);
  const info = parseInfo(fixture.last(0xc6d).body);
  assert.equal(info.mon.length, rules.wheel.length);
  assert.equal(info.mon[0].itemId, rules.wheel[0].itemId);
  assert.equal(info.tinhId, rules.materials.tinhThach);
  assert.equal(info.tinhN, 5);
  assert.equal(info.tinhPer, rules.spinCostTinh);
  assert.equal(info.waiting, false);
});

test('spin lands on a valid slot after spending Tinh Thạch; claim grants that prize', () => {
  const fixture = setup();
  give(fixture.ws, rules.materials.tinhThach, 5);
  fixture.yp.handle(fixture.ws, 0xc6e, Buffer.from([0])); // Spin mode 0
  const spin = parseSpin(fixture.last(0xc6f).body);
  assert.equal(spin.ok, true);
  assert.equal(spin.kind, 0);
  assert.ok(spin.o >= 0 && spin.o < rules.wheel.length);
  assert.equal(fixture.ws.role.yuanpan.waiting, true);
  // one Tinh Thạch spent
  const left = fixture.ws.role.inventory.slots
    .filter((item) => item.id === rules.materials.tinhThach)
    .reduce((total, item) => total + item.count, 0);
  assert.equal(left, 4);
  fixture.yp.handle(fixture.ws, 0xc70, Buffer.alloc(0)); // Claim
  const claim = parseClaim(fixture.last(0xc71).body);
  assert.equal(claim.ok, true);
  assert.equal(fixture.granted.at(-1).id, rules.wheel[spin.o].itemId);
  assert.equal(fixture.ws.role.yuanpan.waiting, false);
});

test('spin without Tinh Thạch is refused (ok=0)', () => {
  const fixture = setup();
  fixture.yp.handle(fixture.ws, 0xc6e, Buffer.from([0]));
  assert.equal(parseSpin(fixture.last(0xc6f).body).ok, false);
});

test('Open2 (74275 generic channel) is consumed but stays dormant (no reply)', () => {
  const fixture = setup();
  const packet = Buffer.alloc(5);
  packet.writeInt32BE(-1, 0);
  packet[4] = 1;
  assert.equal(fixture.yp.handle(fixture.ws, 0x12223, packet), true);
  assert.equal(fixture.sent.length, 0, 'no State/Cfg emitted for the shared beast channel');
});

test('login pushes once a prize has been won; persistence round-trips', () => {
  const fixture = setup();
  fixture.ws.role.yuanpan = { waiting: false, o: -1, owned: { [rules.wheel[0].itemId]: true } };
  fixture.yp.login(fixture.ws);
  assert.ok(fixture.sent.some((peer) => peer.id === 0xc6d));
  const copy = JSON.parse(JSON.stringify(fixture.ws.role));
  assert.equal(makeYuanpan({ send: () => {} }).init(copy).owned[rules.wheel[0].itemId], true);
});
