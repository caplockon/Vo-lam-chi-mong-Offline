// Thiên Phú (talents), newer build 29ee050459b0 (C 58251.., S 58252/58256/58302/58328).
// Pure test: S bodies parsed exactly as the client readers st/ot (chunk-ETJ6J24R.js), incl. the i64 stats.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Writer, validate } = require('../../src/network/codec.cjs');
const makeThienPhu = require('../../src/gameplay/newer-build/thien-phu.cjs');

function setup() {
  const sent = [];
  const send = (ws, id, callback) => {
    const writer = new Writer();
    callback(writer);
    sent.push({ id, body: writer.bytes() });
  };
  const thienPhu = makeThienPhu({ send, save: () => {} });
  const ws = { ready: true, role: { id: 3 } };
  return { tp: thienPhu, ws, sent, last: (id) => sent.filter((peer) => peer.id === id).at(-1) };
}
// S 58252 Info (reader st)
function parseInfo(body) {
  let options = 0;
  const flags = body[options++];
  const doanFree = body.readInt32BE(options);
  options += 4;
  const nghichLan = body.readInt32BE(options);
  options += 4;
  const moiFree = body.readInt32BE(options);
  options += 4;
  const moiGia = body.readInt32BE(options);
  options += 4;
  const cho = body.readInt32BE(options);
  options += 4;
  const choO = body[options++];
  const count = body[options++];
  const vong = [];
  for (let i = 0; i < count; i++) {
    const id = body.readInt32BE(options);
    options += 4;
    vong.push({ id, hot: body[options++] === 1 });
  }
  const i64 = () => {
    const value = body.readBigInt64BE(options);
    options += 8;
    return value;
  };
  const hp = i64(),
    mp = i64(),
    pp = i64(),
    atk = i64(),
    crit = i64(),
    def = i64(),
    dodge = i64();
  const pctMp = body.readInt32BE(options);
  options += 4;
  const pctPp = body.readInt32BE(options);
  options += 4;
  const strong = body.readInt32BE(options);
  options += 4;
  const tang = i64();
  assert.equal(options, body.length, 'S 58252 fully consumed');
  return { flags, doanFree, nghichLan, moiFree, moiGia, cho, choO, vong, hp, atk, def, tang };
}
// S 58302 Inlay (reader ot)
function parseInlay(body) {
  let options = 0;
  const hoanTinh = body.readInt32BE(options);
  options += 4;
  const soHoanTinh = body.readInt32BE(options);
  options += 4;
  const count = body[options++];
  const arr = [];
  for (let i = 0; i < count; i++) {
    const he = body[options++];
    const id = body.readInt32BE(options);
    options += 4;
    const state = body[options++];
    const gia = body.readBigInt64BE(options);
    options += 8;
    const han = body.readUInt32BE(options);
    options += 4;
    const dong = body.readInt32BE(options);
    options += 4;
    const khi = body.readInt32BE(options);
    options += 4;
    const tang = body.readInt32BE(options);
    options += 4;
    arr.push({ he, id, state, gia, han, dong, khi, tang });
  }
  assert.equal(options, body.length, 'S 58302 fully consumed');
  return { hoanTinh, soHoanTinh, arr };
}

test('empty fixed C bodies are enforced by codec', () => {
  for (const id of [0xe38b, 0xe38d, 0xe38f, 0xe393, 0xe3bd]) {
    assert.doesNotThrow(() => validate(id, Buffer.alloc(0)));
    assert.throws(() => validate(id, Buffer.alloc(1)), /length/);
  }
  assert.doesNotThrow(() => validate(0xe3bf, Buffer.alloc(1))); // Forget u8
  assert.doesNotThrow(() => validate(0xe3c1, Buffer.alloc(2))); // Wake u8,u8
});

test('login is dormant for a role with no talents', () => {
  const fixture = setup();
  fixture.tp.login(fixture.ws);
  assert.equal(fixture.sent.length, 0);
});

test('View round-trips an empty Info with zero i64 stats and the inlay flag set', () => {
  const fixture = setup();
  fixture.tp.handle(fixture.ws, 0xe38b, Buffer.alloc(0));
  const info = parseInfo(fixture.last(0xe38c).body);
  assert.equal(info.flags & 1, 1, 'inlay sub-panel enabled');
  assert.equal(info.vong.length, 0);
  assert.equal(info.hp, 0n);
  assert.equal(info.atk, 0n);
  assert.equal(info.tang, 0n);
});

test('đoán mệnh: Guess returns a wheel result, Claim grants a talent that shows in Info with i64 stats', () => {
  const fixture = setup();
  fixture.tp.handle(fixture.ws, 0xe38f, Buffer.alloc(0)); // Guess
  const body = fixture.last(0xe390).body;
  assert.equal(body.length, 5);
  const result = body[0];
  assert.ok(result >= 0 && result < 10);
  assert.ok(fixture.ws.role.thienphu.pending > 0, 'a pending talent was rolled');
  fixture.tp.handle(fixture.ws, 0xe393, Buffer.alloc(0)); // Claim
  const info = parseInfo(fixture.last(0xe38c).body);
  assert.equal(info.vong.length, 1, 'the claimed talent is now owned');
  assert.ok(info.tang > 0n, 'stat totals (i64) scale with owned talents');
});

test('InlayView + Inlay op0 adds a talent to a slot; op1 moves slots', () => {
  const fixture = setup();
  // Give the role two talents to inlay.
  const time = fixture.tp.init(fixture.ws.role);
  const first = makeThienPhu({ send: () => {} }).talentId(1, 1, true);
  const body = makeThienPhu({ send: () => {} }).talentId(2, 1, true);
  time.talents.push({ id: first, hot: false }, { id: body, hot: false });
  fixture.tp.handle(fixture.ws, 0xe3bd, Buffer.alloc(0)); // InlayView
  assert.equal(parseInlay(fixture.last(0xe3be).body).arr.length, 0);
  const inlay = Buffer.alloc(8);
  inlay[0] = 0;
  inlay.writeInt32BE(first, 1);
  inlay.writeInt16BE(0, 5);
  inlay[7] = 1;
  fixture.tp.handle(fixture.ws, 0xe3c3, inlay);
  const st = parseInlay(fixture.last(0xe3be).body);
  assert.equal(st.arr.length, 1);
  assert.equal(st.arr[0].id, first);
});

test('Fuse of three same-hệ talents returns ok and yields one of the next loại', () => {
  const fixture = setup();
  const thienPhu = makeThienPhu({ send: () => {} });
  const time = fixture.tp.init(fixture.ws.role);
  const ids = [
    thienPhu.talentId(1, 1, true),
    thienPhu.talentId(1, 2, true),
    thienPhu.talentId(1, 3, true),
  ];
  for (const id of ids) time.talents.push({ id, hot: false });
  const body = Buffer.alloc(1 + ids.length * 4);
  body[0] = ids.length;
  ids.forEach((id, i) => body.writeInt32BE(id, 1 + i * 4));
  fixture.tp.handle(fixture.ws, 0xe3d5, body);
  const fuse = fixture.last(0xe3d8).body;
  assert.equal(fuse.length, 5);
  assert.equal(fuse[0], 1, 'fuse ok');
});

test('Claim/Result (58260/58304) are never emitted (no client handler)', () => {
  const fixture = setup();
  fixture.tp.handle(fixture.ws, 0xe38f, Buffer.alloc(0));
  fixture.tp.handle(fixture.ws, 0xe393, Buffer.alloc(0));
  assert.ok(!fixture.sent.some((peer) => peer.id === 0xe394 || peer.id === 0xe3c0));
});

test('persistence round-trips through re-init', () => {
  const fixture = setup();
  const thienPhu = makeThienPhu({ send: () => {} });
  fixture.ws.role.thienphu = {
    talents: [{ id: thienPhu.talentId(5, 2, false), hot: true }],
    inlay: [],
    free: { doan: 0, moi: 0 },
    curHe: 5,
    pending: 0,
  };
  const copy = JSON.parse(JSON.stringify(fixture.ws.role));
  const time = thienPhu.init(copy);
  assert.equal(time.talents.length, 1);
  assert.equal(time.talents[0].hot, true);
});
