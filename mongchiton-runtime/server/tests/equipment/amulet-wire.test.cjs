// The amulet block of an item record: the client (items/item-store.js readRecord4) reads, when the
// record's flags byte has bit 2, `i32 skill · u8 level · u8 n · n × (i32 id, i32 skill, u8 level)`
// after the tail. A Xá Lợi's tooltip shows its võ công "+level tầng" from it, and a Hộ Thân Phù's
// lists its embedded Xá Lợi. Without it a Tái tạo võ công success changes nothing on screen.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Writer } = require('../../src/network/codec.cjs');
const createInventory = require('../../src/gameplay/items/inventory.cjs');
const { writeRecord } = require('../../src/gameplay/economy/economy-wire.cjs');
const amulet = require('../../src/gameplay/equipment/amulet.cjs');

const BOUND = 1,
  AMULET_BLOCK = 2; // equipment-attributes.js VALUE_23
const RELIC = amulet.RELICS[2]; // a grade-3 Xá Lợi
const SKILL = amulet.SKILLS[4].id;
const AMULET = amulet.AMULETS[4]; // Thánh Long Phù, grade 5

// Mirror of the client's readRecord4 for the parts these items use.
function readRecord(body, at = 0) {
  const read = {
    u8: () => body.readUInt8(at++),
    i16: () => ((at += 2), body.readInt16BE(at - 2)),
    i32: () => ((at += 4), body.readInt32BE(at - 4)),
  };
  const record = { slot: read.i16(), id: read.i32(), count: read.i32(), quality: read.u8() };
  record.flags = read.u8();
  read.i32(); // dur
  read.u8(); // innate
  for (let n = read.u8(); n > 0; n--) read.u8(); // stars
  for (let n = read.u8(); n > 0; n--) read.u8() + read.i32(); // opts
  read.i32(); // durMax
  for (let n = read.u8(); n > 0; n--) read.i32() + read.u8() + read.i32(); // gems
  read.u8(); // cvFlags
  read.u8(); // cvVal
  read.u8(); // ascend
  if (record.flags & AMULET_BLOCK) {
    record.amulet = { skill: read.i32(), level: read.u8(), relics: [] };
    for (let n = read.u8(); n > 0; n--)
      record.amulet.relics.push({ id: read.i32(), skill: read.i32(), level: read.u8() });
  }
  return { record, end: at };
}

function bagOf(slots) {
  const packets = [];
  let saves = 0;
  const inventory = createInventory({
    send: (_ws, id, callback) => {
      const writer = new Writer();
      callback(writer);
      packets.push({ id, b: writer.bytes() });
    },
    save: () => saves++,
    self: () => {},
    sheet: () => {},
  });
  const role = { level: 90, party: 1, copper: 0, inventory: { pages: 1, slots } };
  inventory.init(role);
  const ws = { ready: true, role };
  // The bag list (S241 kind 2): u8 2, u8 pages, u16 n, n records.
  const records = () => {
    inventory.snapshot(ws);
    const body = packets.filter((packet) => packet.id === 241 && packet.b[0] === 2).at(-1).b;
    const out = [];
    let at = 4;
    for (let n = body.readUInt16BE(2); n > 0; n--) {
      const { record, end } = readRecord(body, at);
      out.push(record);
      at = end;
    }
    assert.equal(at, body.length, 'every record read to the end');
    return out;
  };
  return { role, records, saves: () => saves };
}

test("a Xá Lợi's record carries its võ công and level, so the tooltip shows them", () => {
  // Arrange
  const bag = bagOf([{ slot: 100, id: RELIC.id, count: 1, amuletSkill: SKILL }]);

  // Act
  const [relic] = bag.records();

  // Assert
  assert.equal(relic.flags, BOUND | AMULET_BLOCK);
  assert.deepEqual(relic.amulet, { skill: SKILL, level: RELIC.grade, relics: [] });
});

test('a rerolled Xá Lợi shows its new võ công in the next bag list', () => {
  // Arrange
  const bag = bagOf([{ slot: 100, id: RELIC.id, count: 1, amuletSkill: SKILL }]);
  bag.records();
  const other = amulet.SKILLS[7].id;

  // Act: what resetRelic does on a success
  bag.role.inventory.slots[0].amuletSkill = other;
  const [relic] = bag.records();

  // Assert
  assert.equal(relic.amulet.skill, other);
});

test('a Xá Lợi that never had a võ công gets one, and keeps it', () => {
  // Arrange: a fresh drop, no amuletSkill yet
  const bag = bagOf([{ slot: 100, id: RELIC.id, count: 1 }]);

  // Act
  const first = bag.records()[0].amulet;
  const second = bag.records()[0].amulet;

  // Assert
  assert.ok(
    amulet.SKILLS.some((skill) => skill.id === first.skill),
    'a real võ công',
  );
  assert.equal(second.skill, first.skill, 'the same one every time');
  assert.equal(bag.role.inventory.slots[0].amuletSkill, first.skill, 'kept on the item');
  assert.ok(bag.saves() > 0, 'saved, so a relog does not reroll it');
});

test("a Hộ Thân Phù's record lists its embedded Xá Lợi", () => {
  // Arrange
  const embedded = [{ id: RELIC.id, skill: SKILL, level: RELIC.grade }];
  const bag = bagOf([{ slot: 100, id: AMULET.id, count: 1, amuletRelics: embedded }]);

  // Act
  const [record] = bag.records();

  // Assert
  assert.equal(record.flags, BOUND | AMULET_BLOCK);
  assert.deepEqual(record.amulet, { skill: 0, level: 0, relics: embedded });
});

test('an ordinary item has no amulet block', () => {
  const bag = bagOf([{ slot: 100, id: 9106, count: 5 }]); // Tụ Linh Châu

  const [record] = bag.records();

  assert.equal(record.flags, BOUND);
  assert.equal(record.amulet, undefined);
});

test('trade, mail and stall records carry the block too, with the real bind bit', () => {
  // Arrange
  const relic = { slot: 100, id: RELIC.id, count: 1, amuletSkill: SKILL, bind: false };

  // Act
  const { record, end } = readRecord(writeRecord(new Writer(), relic).bytes());

  // Assert
  assert.equal(record.flags, AMULET_BLOCK, 'unbound, with the block');
  assert.equal(record.amulet.skill, SKILL);
  assert.equal(end, writeRecord(new Writer(), relic).bytes().length);
});
