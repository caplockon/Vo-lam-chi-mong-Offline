// Trade, mail and stall windows write items with economy-wire.writeRecord. An item upgraded through
// Rèn trang bị must keep its stars, opts, gems, innate and ascend there, laid out exactly as the
// client's ItemStore reader `I` (chunk-LTSCT4IL) parses them.
const { test } = require('node:test'),
  assert = require('node:assert/strict');
const { Writer } = require('../../src/network/codec.cjs');
const { writeRecord } = require('../../src/gameplay/economy/economy-wire.cjs');

function readRecord(body) {
  let peer = 0;
  const u8 = () => body[peer++],
    i16 = () => {
      peer += 2;
      return body.readInt16BE(peer - 2);
    },
    i32 = () => {
      peer += 4;
      return body.readInt32BE(peer - 4);
    };
  const result = {
    slot: i16(),
    id: i32(),
    count: i32(),
    quality: u8(),
    flags: u8(),
    dur: i32(),
    innate: u8(),
  };
  result.stars = Array.from({ length: u8() }, () => u8());
  result.opts = Array.from({ length: u8() }, () => ({ type: u8(), val: i32() }));
  result.durMax = i32();
  result.gems = Array.from({ length: u8() }, () => ({ id: i32(), type: u8(), val: i32() }));
  result.cvType = u8();
  result.cvVal = u8();
  result.ascend = u8();
  assert.equal(peer, body.length, 'the whole record was consumed');
  return result;
}

test('an upgraded item keeps its forge state in trade/mail/stall records', () => {
  const item = {
    slot: 101,
    id: 1004,
    count: 1,
    bind: false,
    stars: [1, 1, 1],
    opts: [
      { type: 1, val: 50 },
      { type: 5, val: 300 },
    ],
    gems: [{ id: 6101, type: 1, val: 10 }],
    innate: 2,
    ascend: 1,
    cvType: 3,
    cvVal: 7,
  };
  const writer = new Writer();
  assert.equal(
    writeRecord(writer, item),
    writer,
    'writeRecord returns the writer, so callers can keep chaining',
  );
  const record = readRecord(writer.bytes());
  assert.deepEqual(record.stars, [1, 1, 1]);
  assert.deepEqual(record.opts, [
    { type: 1, val: 50 },
    { type: 5, val: 300 },
  ]);
  assert.deepEqual(record.gems, [{ id: 6101, type: 1, val: 10 }]);
  assert.equal(record.innate, 2);
  assert.equal(record.ascend, 1);
  assert.equal(record.cvType, 3);
  assert.equal(record.cvVal, 7);
  assert.equal(record.flags & 1, 0, 'a tradeable item is not shown as bound');
});

test('a plain item record is unchanged: 27 bytes with empty tails', () => {
  const writer = new Writer();
  writeRecord(writer, { slot: 100, id: 1004, count: 2, bind: true });
  const body = writer.bytes();
  assert.equal(body.length, 27);
  const record = readRecord(body);
  assert.deepEqual([record.stars, record.opts, record.gems], [[], [], []]);
  assert.equal(record.flags & 1, 1, 'a bound item shows the lock');
});
