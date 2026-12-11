const { test } = require('node:test'),
  assert = require('node:assert/strict');
const create = require('../../src/gameplay/equipment/tuteng.cjs');
const { Writer } = require('../../src/network/codec.cjs');
const defs = require('../../src/gameplay/items/inventory.cjs').itemDefinitions;

const gear = defs.find(
  (definition) => definition.kind === 2 && definition.position > 0 && definition.position < 21,
);
const infoBody = (slot) => new Writer().i16(slot).bytes();
const useBody = (slot, kind) => new Writer().i16(slot).u8(kind).bytes();

function harness(opts = {}) {
  const packets = [];
  let saves = 0,
    snapshots = 0;
  const role = {
    level: 60,
    copper: 50000000,
    inventory: {
      pages: 1,
      slots: [{ slot: 100, id: gear.id, count: 1, cvType: 3, cvVal: 5 }],
    },
  };
  const ws = { ready: true, role };
  const fixture = create({
    send: (ws, id, callback) => {
      const writer = new Writer();
      callback(writer);
      packets.push({ id, b: writer.bytes() });
    },
    save: () => saves++,
    inventory: { snapshot: () => snapshots++, body: () => {} },
    ...opts,
  });
  return {
    m: fixture,
    ws,
    role,
    packets,
    item: () => role.inventory.slots.find((item) => item.slot === 100),
    saves: () => saves,
    snapshots: () => snapshots,
    last: (id) => packets.filter((packet) => packet.id === id).at(-1),
  };
}

test('caps come from the captured panel guide text, not from code', () => {
  assert.deepEqual(create.caps(), { 1: 5, 2: 4, 3: 5, 4: 4 });
  const guide = require('../../../resolved-data/client-data/tuteng.json').text[
    'TutengShuxingTihuankaPanel#玩家装备图腾属性达到梦幻满值忽视防御最高伤害反弹伤害减免攻击'
  ];
  assert.deepEqual(guide.match(/\d+(?=\s*%)/g), ['5', '4', '4', '5']);
});

test("C1123 answers with the slot's warpaint, and refuses non-equipment", () => {
  const fixture = harness();
  fixture.m.handle(fixture.ws, 1123, infoBody(100));
  const info = fixture.last(1126);
  assert.equal(info.b.length, 4);
  assert.equal(info.b[0], 1);
  assert.equal(info.b.readInt16BE(1), 100);
  assert.equal(info.b[3], 3);

  fixture.role.inventory.slots.push({ slot: 101, id: 900001, count: 5 });
  fixture.m.handle(fixture.ws, 1123, infoBody(101));
  assert.equal(fixture.last(1126).b[0], 0);
  assert.ok(fixture.last(112), 'player gets a Vietnamese notice');

  // Worn slots are not pickable from the panel's bag picker.
  fixture.m.handle(fixture.ws, 1123, infoBody(1));
  assert.equal(fixture.last(1126).b[0], 0);
});

test('C1124 swaps a maxed warpaint and rejects every other case', () => {
  const fixture = harness();
  // Same kind.
  fixture.m.handle(fixture.ws, 1124, useBody(100, 3));
  assert.equal(fixture.last(1127).b[0], 0);
  assert.equal(fixture.item().cvType, 3);
  // Unknown kind.
  fixture.m.handle(fixture.ws, 1124, useBody(100, 7));
  assert.equal(fixture.last(1127).b[0], 0);
  // Not maxed yet.
  fixture.item().cvVal = 4;
  fixture.m.handle(fixture.ws, 1124, useBody(100, 1));
  assert.equal(fixture.last(1127).b[0], 0);
  assert.equal(fixture.item().cvType, 3);
  // No warpaint at all.
  fixture.item().cvType = 0;
  fixture.item().cvVal = 0;
  fixture.m.handle(fixture.ws, 1124, useBody(100, 1));
  assert.equal(fixture.last(1127).b[0], 0);
  assert.equal(fixture.saves(), 0);
  // Maxed Bạch Hổ -> Thanh Long, which arrives at the new kind's own cap.
  fixture.item().cvType = 3;
  fixture.item().cvVal = 5;
  fixture.m.handle(fixture.ws, 1124, useBody(100, 2));
  const res = fixture.last(1127);
  assert.equal(res.b.length, 3);
  assert.equal(res.b[0], 1);
  assert.equal(res.b.readInt16BE(1), 100);
  assert.equal(fixture.item().cvType, 2);
  assert.equal(fixture.item().cvVal, 4);
  assert.equal(fixture.saves(), 1);
  assert.equal(fixture.snapshots(), 1);
  // The attribute survives a persistence round trip.
  const restored = JSON.parse(JSON.stringify(fixture.role));
  assert.deepEqual(create.attribute(restored.inventory.slots[0]), {
    kind: 2,
    value: 4,
  });
});

test('the replacement card is consumed when its item id is configured', () => {
  const fixture = harness({ cardItemId: 900013 });
  fixture.m.handle(fixture.ws, 1124, useBody(100, 1));
  assert.equal(fixture.last(1127).b[0], 0, 'no card in the bag');
  assert.equal(fixture.item().cvType, 3);
  fixture.role.inventory.slots.push({ slot: 101, id: 900013, count: 2 });
  fixture.m.handle(fixture.ws, 1124, useBody(100, 1));
  assert.equal(fixture.last(1127).b[0], 1);
  assert.equal(fixture.item().cvType, 1);
  assert.equal(
    fixture.role.inventory.slots.find((item) => item.id === 900013).count,
    1,
    'one card spent',
  );
  // Using the card item opens the panel with S1125.
  assert.equal(fixture.m.use(fixture.ws, { id: 900013 }), true);
  assert.equal(fixture.last(1125).b.length, 0);
});

test('fixed inbound body sizes and unknown packets', () => {
  const fixture = harness();
  assert.deepEqual(create.packets.sizes, {
    1123: 2,
    1124: 3,
    700: 7,
    707: 7,
    708: 4,
  });
  assert.throws(() => fixture.m.handle(fixture.ws, 1123, Buffer.alloc(3)), /length/);
  assert.throws(() => fixture.m.handle(fixture.ws, 1124, Buffer.alloc(2)), /length/);
  assert.throws(() => fixture.m.handle(fixture.ws, 700, Buffer.alloc(6)), /length/);
  assert.throws(() => fixture.m.handle(fixture.ws, 707, Buffer.alloc(8)), /length/);
  assert.throws(() => fixture.m.handle(fixture.ws, 708, Buffer.alloc(3)), /length/);
  assert.equal(fixture.m.handle(fixture.ws, 1125, Buffer.alloc(0)), false);
  fixture.ws.ready = false;
  const before = fixture.packets.length;
  assert.equal(fixture.m.handle(fixture.ws, 1123, infoBody(100)), true);
  assert.equal(fixture.packets.length, before, 'nothing before scene ready');
});

test('worn warpaints sum into combat bonuses, bag ones do not', () => {
  const fixture = harness();
  fixture.role.inventory.slots = [
    { slot: 1, id: gear.id, count: 1, cvType: 1, cvVal: 5 },
    { slot: 3, id: gear.id, count: 1, cvType: 1 | 0x80, cvVal: 5 },
    { slot: 9, id: gear.id, count: 1, cvType: 4, cvVal: 4 },
    { slot: 100, id: gear.id, count: 1, cvType: 2, cvVal: 4 },
  ];
  assert.deepEqual(fixture.m.bonuses(fixture.role), {
    attackPct: 10,
    reflectPct: 0,
    ignoreDefPct: 0,
    reducePct: 4,
  });
  assert.deepEqual(create.bonuses({}), {
    attackPct: 0,
    reflectPct: 0,
    ignoreDefPct: 0,
    reducePct: 0,
  });
});

// ---- Engraving: C700 op 14 / C707 / C708 op 14, S720-S723. -------------------------
const { MAT_TOTEM, MAT_SOUL, OP_ENGRAVE, RATE, COPPER, MATERIAL } = create.engrave;
const infoReq = (slot) => new Writer().u8(OP_ENGRAVE).i16(slot).i32(0).bytes();
const engraveReq = (slot, material, extra) =>
  new Writer().i16(slot).i32(material).u8(extra).bytes();
const agreeReq = (slot, yes) => new Writer().u8(OP_ENGRAVE).i16(slot).u8(yes).bytes();
// Stocks the bag for an engrave attempt and clears the starting warpaint.
function forge(hash, { value = 0, totem = 20, soul = 2 } = {}) {
  const item = hash.item();
  if (value) {
    item.cvType = 1;
    item.cvVal = value;
  } else {
    delete item.cvType;
    delete item.cvVal;
  }
  hash.role.inventory.slots = hash.role.inventory.slots.filter((slot) => slot.slot < 101);
  if (totem) hash.role.inventory.slots.push({ slot: 101, id: MAT_TOTEM, count: totem });
  if (soul) hash.role.inventory.slots.push({ slot: 102, id: MAT_SOUL, count: soul });
  return item;
}
const rolls = (...values) => {
  let i = 0;
  return () => values[Math.min(i++, values.length - 1)];
};

test('the engrave materials and opcodes are the captured ones', () => {
  assert.equal(MAT_TOTEM, 9108, 'x.Totem in chunk-XO7GRDPU');
  assert.equal(MAT_SOUL, 1006, 'x.SoulCharm in chunk-XO7GRDPU');
  assert.equal(OP_ENGRAVE, 14, 'r.Engrave in chunk-XO7GRDPU');
  // Local balance: every step up must cost more and succeed less often.
  for (let i = 1; i < RATE.length; i++) {
    assert.ok(RATE[i] < RATE[i - 1], 'rate falls');
    assert.ok(COPPER[i] > COPPER[i - 1], 'copper rises');
    assert.ok(MATERIAL[i] >= MATERIAL[i - 1], 'material rises');
  }
});

test('S720 reports the captured material and the sampled cost for the next step', () => {
  const fixture = harness();
  forge(fixture, { value: 2 });
  fixture.m.handle(fixture.ws, 700, infoReq(100));
  const body = fixture.last(720).b;
  assert.equal(body.length, 1 + 2 + 4 * 7);
  assert.equal(body[0], OP_ENGRAVE);
  assert.equal(body.readInt16BE(1), 100);
  assert.equal(body.readInt32BE(3), gear.id);
  assert.equal(body.readInt32BE(7), RATE[2]);
  assert.equal(body.readInt32BE(11), COPPER[2]);
  assert.equal(body.readInt32BE(15), MAT_TOTEM);
  assert.equal(body.readInt32BE(19), MATERIAL[2]);
  // An empty slot answers with itemId 0 rather than going silent.
  fixture.m.handle(fixture.ws, 700, infoReq(150));
  assert.equal(fixture.last(720).b.readInt32BE(3), 0);
});

test('engrave charges copper and Đồ Chiến Văn, and refuses when either is short', () => {
  const fixture = harness({ random: rolls(0) });
  forge(fixture, { totem: 0, soul: 0 });
  fixture.m.handle(fixture.ws, 707, engraveReq(100, MAT_TOTEM, 0));
  assert.match(fixture.last(112).b.toString('utf8', 3), /Đồ Chiến Văn/);
  assert.equal(fixture.last(722).b[1], 0);
  assert.equal(fixture.saves(), 0);

  forge(fixture);
  fixture.role.copper = 10;
  fixture.m.handle(fixture.ws, 707, engraveReq(100, MAT_TOTEM, 0));
  assert.match(fixture.last(112).b.toString('utf8', 3), /đồng/);
  assert.equal(fixture.saves(), 0);

  fixture.role.copper = COPPER[0] + 7;
  fixture.m.handle(fixture.ws, 707, engraveReq(100, MAT_TOTEM, 0));
  assert.equal(fixture.role.copper, 7, 'exactly the sampled copper is taken');
  assert.equal(
    fixture.role.inventory.slots.find((slot) => slot.id === MAT_TOTEM).count,
    20 - MATERIAL[0],
  );
});

test('a successful engrave goes through the old/new Confirm and C708 writes it', () => {
  // roll 0 < rate, then pick the second warpaint kind (Chu Tước, cap 4).
  const fixture = harness({ random: rolls(0, 0.3) });
  forge(fixture, { value: 2 });
  fixture.m.handle(fixture.ws, 707, engraveReq(100, MAT_TOTEM, 0));
  const body = fixture.last(723).b;
  assert.equal(body[0], OP_ENGRAVE);
  assert.equal(body.readInt16BE(1), 100);
  assert.equal(body[3], 1, 'the old attribute is present');
  assert.equal(body[4], 1, 'old kind: Thanh Long');
  assert.equal(body.readInt32BE(5), 2);
  assert.equal(body.readInt32BE(9), 5, 'old cap, from the captured panel guide');
  assert.equal(body[13], 1);
  assert.equal(body[14], 2, 'new kind: Chu Tước');
  assert.equal(body.readInt32BE(15), 3, 'one sampled step up');
  assert.equal(body.readInt32BE(19), 4, "Chu Tước's captured cap");
  // Nothing is written until the player agrees.
  assert.equal(fixture.item().cvType, 1);
  assert.equal(fixture.item().cvVal, 2);

  fixture.m.handle(fixture.ws, 708, agreeReq(100, 1));
  assert.equal(fixture.last(722).b[1], 1);
  assert.equal(fixture.item().cvType, 2);
  assert.equal(fixture.item().cvVal, 3);
  // A second agree has nothing pending.
  fixture.m.handle(fixture.ws, 708, agreeReq(100, 1));
  assert.equal(fixture.last(722).b[1], 0);

  // Refusing keeps the old attribute (the materials stay spent).
  const fixture2 = harness({ random: rolls(0, 0.3) });
  forge(fixture2, { value: 2 });
  fixture2.m.handle(fixture2.ws, 707, engraveReq(100, MAT_TOTEM, 0));
  fixture2.m.handle(fixture2.ws, 708, agreeReq(100, 0));
  assert.equal(fixture2.last(722).b[1], 1, 'the refusal itself is a valid answer');
  assert.equal(fixture2.item().cvType, 1);
  assert.equal(fixture2.item().cvVal, 2);
});

test('a failed engrave destroys the gear unless a Hồn Phù is used', () => {
  const fixture = harness({ random: rolls(0.99) });
  forge(fixture);
  fixture.m.handle(fixture.ws, 707, engraveReq(100, MAT_TOTEM, 0));
  assert.equal(fixture.last(722).b[1], 0);
  assert.equal(
    fixture.role.inventory.slots.some((slot) => slot.id === gear.id),
    false,
    'the equipment is gone',
  );
  assert.match(fixture.last(112).b.toString('utf8', 3), /thất bại/);

  const fixture2 = harness({ random: rolls(0.99) });
  forge(fixture2);
  fixture2.m.handle(fixture2.ws, 707, engraveReq(100, MAT_TOTEM, 1));
  assert.equal(fixture2.last(722).b[1], 0);
  assert.ok(fixture2.item(), 'the Hồn Phù kept the equipment');
  assert.equal(fixture2.item().cvType, undefined, 'and the attempt wrote nothing');
  assert.equal(
    fixture2.role.inventory.slots.find((slot) => slot.id === MAT_SOUL).count,
    1,
    'one Hồn Phù spent',
  );

  const fixture3 = harness({ random: rolls(0.99), destroyOnFail: false });
  forge(fixture3);
  fixture3.m.handle(fixture3.ws, 707, engraveReq(100, MAT_TOTEM, 0));
  assert.ok(fixture3.item(), 'destroyOnFail: false softens the captured behaviour');
});

test('700 and 708 only claim op 14; the rest of the equip family falls through', () => {
  const fixture = harness();
  const other = new Writer().u8(1).i16(100).i32(0).bytes();
  assert.equal(fixture.m.handle(fixture.ws, 700, other), false, 'op 1 = strengthen');
  assert.equal(
    fixture.m.handle(fixture.ws, 708, new Writer().u8(3).i16(100).u8(1).bytes()),
    false,
    'op 3 = reroll',
  );
  assert.equal(fixture.m.handle(fixture.ws, 707, engraveReq(100, MAT_TOTEM, 0)), true);
  fixture.ws.ready = false;
  const before = fixture.packets.length;
  assert.equal(fixture.m.handle(fixture.ws, 700, infoReq(100)), true);
  assert.equal(fixture.packets.length, before, 'nothing before scene ready');
});

test('set() clamps to the captured cap and clear() removes the attribute', () => {
  const fixture = harness(),
    item = fixture.item();
  assert.equal(fixture.m.set(item, 2, 99), null);
  assert.equal(item.cvVal, 4);
  assert.equal(fixture.m.set(item, 9, 1), 'Chiến Văn không hợp lệ.');
  fixture.m.clear(item);
  assert.deepEqual(create.attribute(item), { kind: 0, value: 0 });
});
