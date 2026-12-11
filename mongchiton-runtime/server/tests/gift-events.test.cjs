// The "Nhận quà" event-bar panel (gameplay/gift-events.cjs) over the real welfare rules. The readers
// below mirror the client's chunk-HGOYDMSI (`zt` List, `Qt` Info, `ee` Dots).
const { test } = require('node:test'), assert = require('node:assert/strict');
const createWelfare = require('../src/gameplay/welfare.cjs'), createGifts = require('../src/gameplay/gift-events.cjs');
const { Writer, validate } = require('../src/network/codec.cjs');
const { C, S, EVENT, VIEW } = createGifts;

const CONFIG = { sign: {}, online: {
  tiers: [{ minutes: 15, rewards: [{ id: 900001, count: 10 }] }],
  logins: [{ day: 1, rewards: [{ id: 900025, count: 3 }] }, { day: 3, rewards: [{ id: 9318, count: 5 }] }] } };

function reader(b) {
  let o = 0; const take = (m, n) => () => { const v = b[m](o); o += n; return v; };
  const r = { u8: take('readUInt8', 1), u16: take('readUInt16BE', 2), i32: take('readInt32BE', 4), u32: take('readUInt32BE', 4),
    str() { const n = r.u16(), s = b.toString('utf8', o, o + n); o += n; return s; }, get left() { return b.length - o; } };
  return r;
}
const times = (n, fn) => Array.from({ length: n }, fn);
const awardsOf = r => times(r.u8(), () => ({ id: r.i32(), count: r.i32(), name: r.str(), icon: r.i32(), bind: r.u8() }));
function parseList(b) {
  const r = reader(b), d = { tab: r.i32(), desc: r.str(), events: times(r.u16(), () => ({ id: r.i32(), name: r.str(), isNew: r.u8() })) };
  assert.equal(r.left, 0); return d;
}
function parseInfo(b) {
  const r = reader(b), d = { id: r.i32(), contents: [] };
  d.contents = times(r.u16(), () => {
    const c = { eventId: r.i32(), view: r.u8(), text: r.str() };
    if (c.view === 3) return { ...c, awards: awardsOf(r), order: r.i32(), btn: r.str() };
    if (c.view === 62) return { ...c, awards: awardsOf(r) };
    assert.equal(c.view, 64, 'known view');
    const code = { id: r.i32(), desc: r.str(), howTo: r.str(), timeText: r.str(), start: r.u32(), end: r.u32(), now: r.u32(), claimed: r.u8(), hourText: r.str() };
    return { ...c, code, awards: awardsOf(r) };
  });
  if (r.left) { assert.equal(r.u8(), 0, 'no span'); assert.equal(r.u16(), 0, 'no timed items');
    for (const n of times(r.u16(), () => ({ i: r.u16(), func: r.i32(), state: r.u8(), cur: r.i32(), need: r.i32() }))) d.contents[n.i].state = n.state; }
  assert.equal(r.left, 0); return d;
}
function parseDots(b) { const r = reader(b), ids = times(r.u16(), () => r.i32()); r.u8(); assert.equal(r.left, 0); return ids; }

function setup({ full = false } = {}) {
  const packets = [], granted = [];
  const send = (ws, id, fn) => { const w = new Writer(); fn(w); packets.push({ id, b: w.bytes() }); };
  const role = { id: 1, account: 'acc' }, ws = { ready: true, role };
  let gifts;
  const welfare = createWelfare({ send, save() {}, config: CONFIG, codes: { SECRET: { copper: 1 } }, onHint: s => gifts.dots(s),
    grant: (r, id, count) => { if (full) return false; granted.push({ id, count }); return true; } });
  gifts = createGifts({ send, welfare });
  welfare.login(ws);
  const last = id => packets.filter(p => p.id === id).at(-1).b;
  const call = (id, ...args) => { const w = new Writer(); for (const a of args) w.i32(a); validate(id, w.bytes()); return gifts.handle(ws, id, w.bytes()); };
  return { ws, role, gifts, welfare, granted, packets, last, call };
}

test('the panel lists the login and online gifts', () => {
  const env = setup();
  assert.equal(env.call(C.List, 1), true);
  const list = parseList(env.last(S.List));
  assert.equal(list.tab, 1, 'the client shows the description only on tab 1');
  assert.deepEqual(list.events.map(e => e.id), [EVENT.login, EVENT.online]);
});

test('a reached login gift is claimed once, and the red dot goes away', () => {
  const env = setup();
  assert.deepEqual(parseDots(env.last(S.Dots)), [EVENT.login], 'login pushes the dot');
  env.call(C.Info, EVENT.login);
  const before = parseInfo(env.last(S.Info));
  assert.deepEqual(before.contents.map(c => [c.view, c.order, c.state]), [[VIEW.claim, 1, 1], [VIEW.claim, 3, 0]]);

  env.call(C.Claim, EVENT.login, VIEW.claim, 1);

  assert.deepEqual(env.granted, [{ id: 900025, count: 3 }]);
  assert.deepEqual(parseInfo(env.last(S.Info)).contents.map(c => c.state), [2, 0], 'the panel refreshes itself');
  assert.deepEqual(parseDots(env.last(S.Dots)), []);
  env.call(C.Claim, EVENT.login, VIEW.claim, 1);
  assert.equal(env.granted.length, 1, 'no second grant');
});

test('unreached, unknown and foreign claims grant nothing', () => {
  const env = setup();
  for (const [event, order] of [[EVENT.login, 3], [EVENT.login, 99], [EVENT.online, 15], [777, 1]]) env.call(C.Claim, event, VIEW.claim, order);
  assert.equal(env.granted.length, 0);
});

test('a full bag keeps the login gift claimable', () => {
  const env = setup({ full: true });
  env.call(C.Claim, EVENT.login, VIEW.claim, 1);
  assert.equal(parseInfo(env.last(S.Info)).contents[0].state, 1);
});

test('the online event shows rewards without a claim button', () => {
  const env = setup();
  env.role.welfare.online.seconds = 300;
  env.call(C.Info, EVENT.online);
  const [entry] = parseInfo(env.last(S.Info)).contents;
  assert.equal(entry.view, VIEW.rewards); assert.match(entry.text, /5\/15 phút/);
  assert.deepEqual(entry.awards.map(a => [a.id, a.count]), [[900001, 10]]);
});

test('the Giftcode tab gets a code entry that never reveals a code', () => {
  const env = setup();
  env.call(C.Info, EVENT.code);
  const info = parseInfo(env.last(S.Info));
  assert.equal(info.id, EVENT.code); assert.equal(info.contents.length, 1);
  assert.equal(info.contents[0].view, VIEW.code); assert.equal(info.contents[0].code.claimed, 0);
  assert.equal(env.last(S.Info).includes('SECRET'), false);
});

test('an unknown event answers empty; other packets fall through; wrong sizes are refused', () => {
  const env = setup();
  env.call(C.Info, 555);
  assert.deepEqual(parseInfo(env.last(S.Info)), { id: 555, contents: [] });
  assert.equal(env.gifts.handle(env.ws, 1243, Buffer.alloc(8)), false);
  assert.throws(() => validate(C.Claim, Buffer.alloc(8)));
  assert.throws(() => env.gifts.handle(env.ws, C.Info, Buffer.alloc(2)));
});
