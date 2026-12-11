const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Writer, frames, validate, isProtocolError } = require('../../src/network/codec.cjs');
const { Sessions } = require('../../src/persistence/sessions.cjs');
const { Budget } = require('../../src/network/budget.cjs');
test('codec retains big-endian framing and rejects truncated batches before dispatch', () => {
  const writer = new Writer();
  writer.u16(10).i32(2).i32(20001);
  const frame = writer.bytes();
  assert.equal(frame.toString('hex'), '000a0000000200004e21');
  assert.equal(frames(Buffer.concat([frame, frame])).length, 2);
  for (let i = 1; i < frame.length; i++)
    assert.throws(() => frames(Buffer.concat([frame, frame.subarray(0, i)])));
  validate(2, frame.subarray(6));
  const hello = new Writer();
  hello.u16(3).str('token').i32(100001).u8(1).str('browser').u8(0);
  validate(1, hello.bytes());
  assert.throws(() => validate(1, hello.bytes().subarray(0, hello.bytes().length - 1)));
  assert.throws(() => validate(3, Buffer.alloc(4)));
  assert.throws(() => validate(1, Buffer.from([0, 3, 0, 20, 0, 0, 0, 0])));
  assert.throws(() => validate(4, Buffer.from([1, 0, 9])));
  assert.throws(() => validate(10061, Buffer.from([0, 85, 0, 92, 1, 0xf0, 0])));
  validate(10061, Buffer.from([0, 85, 0, 92, 2, 0x33, 0]));
});
test('client-sized variants: C6 fallback attack, C2041 free fly, C843 withdraw', () => {
  validate(6, Buffer.alloc(4));
  validate(6, Buffer.alloc(6)); // main.js i32 / chunk-RULH24N7 u32+u16
  assert.throws(() => validate(6, Buffer.alloc(5)), /length/);
  validate(2041, Buffer.alloc(4));
  validate(2041, Buffer.alloc(5)); // i32 scene [+ u8 1 on a Free quote]
  assert.throws(() => validate(2041, Buffer.alloc(6)), /length/);
  assert.throws(() => validate(2040, Buffer.alloc(5)), /length/); // FlyAsk has no variant
  // C843 Withdraw is i32,u8,i32 (9 B); the mall handler refuses it with a notice instead of a throw.
  const sent = [];
  const inv = require('../../src/gameplay/items/inventory.cjs')({
    send: (ws, id) => sent.push(id),
    save() {},
    self() {},
    sheet() {},
  });
  const ws = {
    ready: true,
    readyState: 1,
    role: { id: 1, level: 10, copper: 0, scene: 20001, x: 1, y: 1 },
  };
  inv.init(ws.role);
  assert.equal(inv.handle(ws, 843, Buffer.alloc(9)), true);
  assert.deepEqual(sent, [112]);
  assert.throws(() => inv.handle(ws, 843, Buffer.alloc(4)), /length/);
});
test('only malformed-packet errors count as protocol errors (they close the socket)', () => {
  for (const message of [
    'packet length',
    'cast length',
    'walk length',
    'direction',
    'frame header',
    'binary required',
    'auto start',
    'vanbao op',
  ])
    assert.equal(isProtocolError(Error(message)), true, message);
  let range;
  try {
    Buffer.alloc(2).readInt32BE(0);
  } catch (error) {
    range = error;
  }
  assert.equal(isProtocolError(range), true, 'reading past a short body');
  let bug;
  try {
    null.x;
  } catch (error) {
    bug = error;
  }
  assert.equal(isProtocolError(bug), false, 'a handler bug is logged, not a disconnect');
  assert.equal(isProtocolError(Error('bag full')), false);
});
test('sessions expire and enforce a bounded capacity', () => {
  const sessions = new Sessions(1000, 1);
  sessions.set('a', 'alice');
  assert.equal(sessions.get('a'), 'alice');
  assert.equal(sessions.get('bad'), undefined);
  assert.throws(() => sessions.set('b', 'bob'));
  sessions.entries.get('a').expires = 0;
  assert.equal(sessions.get('a'), undefined);
  sessions.set('b', 'bob');
  assert.equal(sessions.get('b'), 'bob');
});
test('packet budget limits bursts and refills over elapsed time', () => {
  const budget = new Budget(10, 20, 0);
  assert.equal(budget.take(20, 0), true);
  assert.equal(budget.take(1, 0), false);
  assert.equal(budget.take(10, 1000), true);
  assert.equal(budget.take(21, 100000), false);
});
