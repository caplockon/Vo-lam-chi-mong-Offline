const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const fs = require('node:fs/promises'),
  os = require('node:os'),
  path = require('node:path');
const { WebSocket } = require('ws');
const { Writer } = require('../../src/network/codec.cjs');
const codec = require('../../src/network/codec.cjs');
const createEquip = require('../../src/gameplay/equipment/equip-upgrade.cjs');
const inventory = require('../../src/gameplay/items/inventory.cjs');
const cfg = require('../../data/equipment/equip-upgrade.json');

const WEAPON = 900101; // Kiếm Tân Thủ (local), position 1, attack 20
const ARMOR = 900102; // Áo Tân Thủ (local), position 3, defence 12
const STONE = cfg.strengthen.material; // 1001 Đá Kim Cương
const LUCKY = cfg.strengthen.luckyItem; // 1011
const WASH = cfg.reroll.material; // 1003
const RESTAR_STONE = cfg.restar.material; // 1002 Đá Tẩy Luyện
const BLUE = 2,
  GREEN = 3,
  PURPLE = 4,
  GOLD = 5;
const INNATE = cfg.innate.material; // 1021
const ASCEND = cfg.ascend.material; // 9109

// ---- direct-module harness (same shape as tuteng.test.cjs) --------------------------------------
function harness(slots, opts = {}) {
  const packets = [];
  let saves = 0;
  const role = { level: 60, copper: 50_000_000, inventory: { pages: 1, slots, cooldown: 0 } };
  const ws = { ready: true, role };
  const grant = (role, id, count) => {
    const slots = role.inventory.slots;
    const stack = slots.find((item) => item.id === id && item.slot >= 100);
    if (stack) stack.count += count;
    else {
      let slot = 100;
      while (slots.some((item) => item.slot === slot)) slot++;
      slots.push({ slot, id, count: count });
    }
    return true;
  };
  const equip = createEquip({
    send: (w2, id, callback) => {
      const writer = new Writer();
      callback(writer);
      packets.push({ id, b: writer.bytes() });
    },
    save: () => saves++,
    inventory: { snapshot: () => {}, body: () => {}, grant },
    self: () => {},
    sheet: () => {},
    resources: () => {},
    schedule: (callback) => callback(), // the progress bar ends at once unless a test queues it
    ...opts,
  });
  return {
    m: equip,
    ws,
    role,
    packets,
    saves: () => saves,
    item: (slot) => role.inventory.slots.find((item) => item.slot === slot),
    count: (id) =>
      role.inventory.slots
        .filter((item) => item.id === id && item.slot >= 100)
        .reduce((total, item) => total + item.count, 0),
    last: (id) => packets.filter((packet) => packet.id === id).at(-1),
  };
}
const infoBody = (op, slot) => new Writer().u8(op).i16(slot).i32(0).bytes();
const startBody = (slot, material, extra) => new Writer().i16(slot).i32(material).u8(extra).bytes();
const agreeBody = (op, slot, yes) => new Writer().u8(op).i16(slot).u8(yes).bytes();
// The other writers, copied from the client store (main.js build 7c1bebf98598):
// innate(slot, itemId) i16,i32 · gemInlay(slot, itemId, gemBagSlot, gemId) i16,i32,i16,i32 ·
// ascend(itemId, slot, material) i32,i16,i32.
const innateBody = (slot, itemId) => new Writer().i16(slot).i32(itemId).bytes();
const inlayBody = (slot, itemId, gemSlot, gemId) =>
  new Writer().i16(slot).i32(itemId).i16(gemSlot).i32(gemId).bytes();
const ascendBody = (itemId, slot, material) =>
  new Writer().i32(itemId).i16(slot).i32(material).bytes();
// S720 Info: u8 op, i16 slot, i32 itemId, i32 rate, i32 cost, i32 material, i32 count, i32 reward, i32 extra
const readInfo = (body) => ({
  op: body[0],
  slot: body.readInt16BE(1),
  itemId: body.readInt32BE(3),
  rate: body.readInt32BE(7),
  cost: body.readInt32BE(11),
  material: body.readInt32BE(15),
  count: body.readInt32BE(19),
  reward: body.readInt32BE(23),
  extra: body.readInt32BE(27),
});
// S722 Result: u8 op, u8 ok, i16 slot
const readResult = (body) => ({ op: body[0], ok: body[1], slot: body.readInt16BE(2) });
// S723 Confirm: u8 op, i16 slot, then two lists of u8 n, n×(u8 type, i32 val, i32 max)
function readConfirm(body) {
  let options = 3;
  const list = () => {
    const count = body[options++];
    const first = [];
    for (let i = 0; i < count; i++) {
      first.push({
        type: body[options],
        val: body.readInt32BE(options + 1),
        max: body.readInt32BE(options + 5),
      });
      options += 9;
    }
    return first;
  };
  return { op: body[0], slot: body.readInt16BE(1), old: list(), fresh: list() };
}

// ---- packet layout / validate -------------------------------------------------------------------
test('codec accepts each start packet at its client size and rejects a wrong size', () => {
  for (const [id, size] of [
    [701, 7],
    [702, 7],
    [703, 7],
    [704, 6],
    [710, 12],
    [711, 7],
    [717, 10],
  ]) {
    codec.validate(id, Buffer.alloc(size));
    for (const bad of [size - 1, size + 1])
      assert.throws(() => codec.validate(id, Buffer.alloc(bad)), /length/, id + ' at ' + bad);
  }
  assert.equal(innateBody(3, ARMOR).length, 6);
  assert.equal(inlayBody(3, ARMOR, 100, 6101).length, 12);
  assert.equal(ascendBody(WEAPON, 1, ASCEND).length, 10);
  // Info (700) and Agree (708) are shared with Đồ Đằng and already registered.
  codec.validate(700, Buffer.alloc(7));
  codec.validate(708, Buffer.alloc(4));
});

test('instance record tail round-trips stars/opts/gems/innate/ascend', () => {
  const item = {
    slot: 1,
    id: WEAPON,
    count: 1,
    dur: 3,
    durMax: 10,
    innate: 2,
    ascend: 1,
    stars: [1, 1, 1],
    opts: [
      { type: 1, val: 50 },
      { type: 7, val: 200 },
    ],
    gems: [{ id: 6101, type: 1, val: 30 }],
    cvType: 3,
    cvVal: 4,
  };
  const writer = new Writer();
  inventory.writeInstanceTail(writer, item);
  const body = writer.bytes();
  let options = 0;
  assert.equal(body.readInt32BE(options), 3);
  options += 4; // dur
  assert.equal(body[options++], 2); // innate
  assert.equal(body[options++], 3); // nStars
  for (let i = 0; i < 3; i++) assert.equal(body[options++], 1);
  assert.equal(body[options++], 2); // nOpts
  assert.equal(body[options], 1);
  assert.equal(body.readInt32BE(options + 1), 50);
  options += 5;
  assert.equal(body[options], 7);
  assert.equal(body.readInt32BE(options + 1), 200);
  options += 5;
  assert.equal(body.readInt32BE(options), 10);
  options += 4; // durMax
  assert.equal(body[options++], 1); // nGems
  assert.equal(body.readInt32BE(options), 6101);
  assert.equal(body[options + 4], 1);
  assert.equal(body.readInt32BE(options + 5), 30);
  options += 9;
  assert.equal(body[options++], 3); // cvFlags (cvType 3)
  assert.equal(body[options++], 4); // cvVal
  assert.equal(body[options++], 1); // ascend
  assert.equal(options, body.length);
});

test("a plain item's tail is byte-identical to the old fixed 27-byte layout", () => {
  const item = { slot: 100, id: WEAPON, count: 1, dur: 7, durMax: 10 };
  const writer = new Writer();
  inventory.writeInstanceTail(writer, item);
  // old layout: i32 dur, u8 0, u8 0, u8 0, i32 durMax, u8 0, u8 cvType, u8 cvVal, u8 0
  const old = new Writer().i32(7).u8(0).u8(0).u8(0).i32(10).u8(0).u8(0).u8(0).u8(0).bytes();
  assert.deepEqual(writer.bytes(), old);
});

// ---- Cường hóa (strengthen) ---------------------------------------------------------------------
test('strengthen asks for Đá Kim Cương (1001), the client tab material, not Đá Thăng Cấp (1004)', () => {
  // Arrange: equipment-packets x.Diamond = 1001 is the material the client's Cường hóa tab names.
  const CLIENT_DIAMOND = 1001;
  const fixture = harness([{ slot: 1, id: WEAPON, count: 1 }]);

  // Act
  fixture.m.handle(fixture.ws, 700, infoBody(1, 1));

  // Assert
  assert.equal(readInfo(fixture.last(720).b).material, CLIENT_DIAMOND);
  assert.equal(cfg.strengthen.materialName, 'Đá Kim Cương');
});

test('strengthen info: cost rises and success rate falls with level', () => {
  const fixture = harness([{ slot: 1, id: WEAPON, count: 1 }]);
  fixture.m.handle(fixture.ws, 700, infoBody(1, 1));
  const at0 = readInfo(fixture.last(720).b);
  assert.equal(at0.rate, cfg.strengthen.rate[0]);
  assert.equal(at0.cost, cfg.strengthen.copper[0]);
  assert.equal(at0.material, STONE);
  // move the item to level 5 and re-ask
  fixture.item(1).stars = Array(5).fill(1);
  fixture.m.handle(fixture.ws, 700, infoBody(1, 1));
  const at5 = readInfo(fixture.last(720).b);
  assert.ok(at5.rate < at0.rate, 'rate falls');
  assert.ok(at5.cost > at0.cost, 'cost rises');
  assert.ok(at5.count >= at0.count, 'material count rises');
});

test('a successful strengthen raises stars and the stat bonus; cost scales each level', () => {
  const fixture = harness(
    [
      { slot: 1, id: WEAPON, count: 1 },
      { slot: 100, id: STONE, count: 100 },
    ],
    { random: () => 0 },
  );
  const before = fixture.role.copper,
    stones0 = fixture.count(STONE);
  fixture.m.handle(fixture.ws, 701, startBody(1, STONE, 0));
  assert.deepEqual(fixture.item(1).stars, [1], 'one full star');
  assert.equal(readResult(fixture.last(722).b).ok, 1);
  assert.equal(fixture.role.copper, before - cfg.strengthen.copper[0]);
  assert.equal(fixture.count(STONE), stones0 - cfg.strengthen.materialCount[0]);
  // The weapon has a real base attack (20), so the gain is the client tooltip's trunc(base x stars x 0.291).
  const atk = createEquip.bonuses(fixture.role).atk;
  assert.equal(atk, Math.trunc(20 * 1 * 0.291), "atk bonus = the tooltip's +1 gain");
  // climb to +5 and confirm the stat bonus follows the same formula
  for (let i = 0; i < 4; i++) fixture.m.handle(fixture.ws, 701, startBody(1, STONE, 0));
  assert.equal(createEquip.litStars(fixture.item(1)), 5);
  assert.equal(createEquip.bonuses(fixture.role).atk, Math.trunc(20 * 5 * 0.291));
});

test("Cường hóa scales the definition's base stats like the client tooltip; zero-base gear keeps the LOCAL curves", () => {
  // Base stats > 0: every positive base stat gains trunc(base x level x 0.291), nothing else.
  const group = createEquip.starBonus({ attack: 35, defence: 0, hp: 100, crit: 8 }, 7);
  assert.deepEqual(group, {
    atk: Math.trunc(35 * 7 * 0.291),
    def: 0,
    hp: Math.trunc(100 * 7 * 0.291),
    crit: Math.trunc(8 * 7 * 0.291),
    dodge: 0,
    mp: 0,
    pp: 0,
  });
  // All-zero base (no capture yet): the LOCAL tracks by slot, so the forge still does something.
  const sum = (arr, count) => arr.slice(0, count).reduce((total, value) => total + value, 0);
  const weapon = createEquip.starBonus({ position: 1 }, 3),
    armour = createEquip.starBonus({ position: 4 }, 3),
    ring = createEquip.starBonus({ position: 9 }, 3);
  assert.equal(weapon.atk, sum(cfg.strengthen.atkInc, 3));
  assert.equal(weapon.def, 0);
  assert.equal(armour.def, sum(cfg.strengthen.defInc, 3));
  assert.equal(armour.atk, 0);
  assert.equal(ring.atk + ring.def, 0);
  assert.equal(ring.hp, sum(cfg.strengthen.hpInc, 3));
  assert.deepEqual(createEquip.starBonus({ attack: 50 }, 0), {
    atk: 0,
    def: 0,
    hp: 0,
    crit: 0,
    dodge: 0,
    mp: 0,
    pp: 0,
  });
});

test('bows and Động Tiêu are weapon-panel items, never forged as worn gear', () => {
  assert.equal(createEquip.wearable({ id: 114101 }), false);
  assert.equal(createEquip.wearable({ id: 118701 }), false);
  assert.equal(createEquip.wearable({ id: WEAPON }), true);
});

test('a failed strengthen adds one empty star and no attribute gain', () => {
  // Arrange: two full stars, a roll that always fails.
  const fixture = harness(
    [
      { slot: 1, id: WEAPON, count: 1, stars: [1, 1] },
      { slot: 100, id: STONE, count: 100 },
    ],
    { random: () => 0.9999 },
  );
  const atkBefore = createEquip.bonuses(fixture.role).atk;

  // Act
  fixture.m.handle(fixture.ws, 701, startBody(1, STONE, 0));

  // Assert
  assert.deepEqual(fixture.item(1).stars, [1, 1, 0], 'one empty star at the end');
  assert.equal(createEquip.litStars(fixture.item(1)), 2);
  assert.equal(createEquip.starSlots(fixture.item(1)), 3);
  assert.equal(createEquip.bonuses(fixture.role).atk, atkBefore, 'the attribute does not rise');
  assert.equal(readResult(fixture.last(722).b).ok, 0);
  assert.equal(fixture.count(STONE), 100 - cfg.strengthen.materialCount[2], 'the stones are spent');
});

test('the success rate follows every star, full or empty, and falls as stars are added', () => {
  const rates = cfg.strengthen.rate;
  assert.equal(rates.length, cfg.strengthen.maxLevel);
  for (let i = 1; i < rates.length; i++) assert.ok(rates[i] < rates[i - 1], `rate falls at ${i}`);
  assert.ok(
    rates.every((rate) => rate > 0 && rate <= 100),
    'rates are percents, as the client reads',
  );

  const rateOf = (stars) => {
    const fixture = harness([{ slot: 1, id: WEAPON, count: 1, stars }]);
    fixture.m.handle(fixture.ws, 700, infoBody(1, 1));
    return readInfo(fixture.last(720).b).rate;
  };
  assert.equal(rateOf([0, 0, 0]), rates[3], 'three empty stars');
  assert.equal(rateOf([1, 0, 1]), rates[3], 'mixed stars');
  assert.equal(rateOf([1, 1, 1]), rates[3], 'three full stars');
});

test('an item holds at most 10 stars, full or empty, and cannot be strengthened past them', () => {
  const max = cfg.strengthen.maxLevel;
  assert.equal(max, 10, 'the client calls 10 stars đầy sao');
  const stars = Array.from({ length: max }, (_, index) => (index % 2 ? 0 : 1));
  const fixture = harness(
    [
      { slot: 1, id: WEAPON, count: 1, stars },
      { slot: 100, id: STONE, count: 100 },
    ],
    { random: () => 0 },
  );
  const copper = fixture.role.copper;

  fixture.m.handle(fixture.ws, 701, startBody(1, STONE, 0));

  assert.deepEqual(fixture.item(1).stars, stars, 'stars unchanged');
  assert.equal(fixture.role.copper, copper, 'nothing charged');
  assert.equal(fixture.count(STONE), 100);
});

test('each Đá May Mắn adds luckyBoost percent, up to 9 crystals (the client picker limit)', () => {
  assert.equal(cfg.strengthen.luckyItem, 1011);
  assert.equal(cfg.strengthen.luckyMax, 9);
  const level = 8,
    base = cfg.strengthen.rate[level],
    boost = cfg.strengthen.luckyBoost;
  // A roll that fails at the base rate and at 8 crystals, but clears it at 9.
  const roll = (base + 8 * boost + 0.5) / 100;
  assert.ok(base + 9 * boost > roll * 100 && roll < 1, 'nine crystals clear the roll');
  const attempt = (crystals) => {
    const fixture = harness(
      [
        { slot: 1, id: WEAPON, count: 1, stars: Array(level).fill(1) },
        { slot: 100, id: STONE, count: 100 },
        { slot: 101, id: LUCKY, count: 20 },
      ],
      { random: () => roll },
    );
    fixture.m.handle(fixture.ws, 701, startBody(1, STONE, crystals));
    return fixture;
  };

  const without = attempt(0);
  assert.deepEqual(without.item(1).stars, [...Array(level).fill(1), 0], 'no crystals: fails');
  assert.equal(without.count(LUCKY), 20, 'no crystal spent');

  const eight = attempt(8);
  assert.equal(createEquip.litStars(eight.item(1)), level, 'eight crystals: still fails');

  const asked = attempt(20);
  assert.deepEqual(
    asked.item(1).stars,
    Array(level + 1).fill(1),
    'nine crystals (capped from 20): succeeds',
  );
  assert.equal(asked.count(LUCKY), 20 - 9, 'at most nine crystals are spent');
});

test('strengthen refuses and consumes nothing without the real stone in the bag', () => {
  const fixture = harness([{ slot: 1, id: WEAPON, count: 1 }], { random: () => 0 });
  const before = fixture.role.copper;
  fixture.m.handle(fixture.ws, 701, startBody(1, STONE, 0));
  assert.equal(createEquip.starSlots(fixture.item(1)), 0);
  assert.equal(fixture.role.copper, before, 'no copper spent on a refusal');
});

// ---- Tái tạo cường hóa (restar, op 2, C702) ---------------------------------------------------
// The client store's start(code, slot, itemId, lucky): i16 slot · i32 itemId · u8 lucky crystals.
const restarBody = (slot, itemId, lucky) => new Writer().i16(slot).i32(itemId).u8(lucky).bytes();
const restarInfo = (stars) => {
  const fixture = harness([{ slot: 1, id: WEAPON, count: 1, stars }]);
  fixture.m.handle(fixture.ws, 700, infoBody(2, 1));
  return readInfo(fixture.last(720).b);
};

test('restar uses Đá Tẩy Luyện (1002), the client tab material', () => {
  assert.equal(RESTAR_STONE, 1002, 'equipment-packets x.Wash');
  assert.equal(cfg.restar.op, 2);
  assert.equal(restarInfo([1, 0]).material, 1002);
});

test('restar costs more stones and has a lower rate the higher the highest empty star sits', () => {
  const { rate, materialCount } = cfg.restar;
  assert.equal(rate.length, cfg.strengthen.maxLevel);
  for (let i = 1; i < rate.length; i++) {
    assert.ok(rate[i] < rate[i - 1], `rate falls at ${i}`);
    assert.ok(materialCount[i] >= materialCount[i - 1], `stones do not fall at ${i}`);
  }
  // The highest empty star decides, not the number of stars.
  assert.deepEqual(restarInfo([0, 1, 1]), { ...restarInfo([0]), extra: 3 });
  const low = restarInfo([0, 1, 1]),
    high = restarInfo([1, 1, 0]);
  assert.equal(low.rate, rate[0]);
  assert.equal(high.rate, rate[2]);
  assert.equal(high.count, materialCount[2]);
  assert.ok(high.rate < low.rate);
});

test('restar info offers nothing when the item has no empty star', () => {
  const info = restarInfo([1, 1, 1]);
  assert.deepEqual([info.rate, info.cost, info.count], [0, 0, 0]);
});

test('a successful restar removes the highest empty star and keeps the full ones', () => {
  // Arrange
  const fixture = harness(
    [
      { slot: 1, id: WEAPON, count: 1, stars: [1, 0, 1, 0, 1] },
      { slot: 100, id: RESTAR_STONE, count: 100 },
    ],
    { random: () => 0 },
  );
  const atk = createEquip.bonuses(fixture.role).atk;

  // Act
  fixture.m.handle(fixture.ws, 702, restarBody(1, WEAPON, 0));

  // Assert
  assert.deepEqual(fixture.item(1).stars, [1, 0, 1, 1], 'the empty star at index 3 is gone');
  assert.equal(readResult(fixture.last(722).b).op, 2);
  assert.equal(readResult(fixture.last(722).b).ok, 1);
  assert.equal(fixture.count(RESTAR_STONE), 100 - cfg.restar.materialCount[3]);
  assert.equal(createEquip.bonuses(fixture.role).atk, atk, 'full stars and the attribute stay');
});

test('a failed restar keeps every star and spends the stones', () => {
  const fixture = harness(
    [
      { slot: 1, id: WEAPON, count: 1, stars: [1, 0] },
      { slot: 100, id: RESTAR_STONE, count: 100 },
    ],
    { random: () => 0.9999 },
  );

  fixture.m.handle(fixture.ws, 702, restarBody(1, WEAPON, 0));

  assert.deepEqual(fixture.item(1).stars, [1, 0]);
  assert.equal(readResult(fixture.last(722).b).ok, 0);
  assert.equal(fixture.count(RESTAR_STONE), 100 - cfg.restar.materialCount[1]);
});

test('restar refuses, spending nothing, without an empty star or without the stones', () => {
  const full = harness(
    [
      { slot: 1, id: WEAPON, count: 1, stars: [1, 1] },
      { slot: 100, id: RESTAR_STONE, count: 100 },
    ],
    { random: () => 0 },
  );
  full.m.handle(full.ws, 702, restarBody(1, WEAPON, 0));
  assert.deepEqual(full.item(1).stars, [1, 1]);
  assert.equal(full.count(RESTAR_STONE), 100);

  const poor = harness([{ slot: 1, id: WEAPON, count: 1, stars: [0] }], { random: () => 0 });
  poor.m.handle(poor.ws, 702, restarBody(1, WEAPON, 0));
  assert.deepEqual(poor.item(1).stars, [0]);
});

test('Đá May Mắn raises the restar rate by luckyBoost each, at most 9', () => {
  const position = 8,
    base = cfg.restar.rate[position],
    boost = cfg.strengthen.luckyBoost;
  const roll = (base + 8 * boost + 0.5) / 100;
  assert.ok(roll < 1 && base + 9 * boost > roll * 100);
  const attempt = (crystals) => {
    const fixture = harness(
      [
        { slot: 1, id: WEAPON, count: 1, stars: [...Array(position).fill(1), 0] },
        { slot: 100, id: RESTAR_STONE, count: 100 },
        { slot: 101, id: LUCKY, count: 20 },
      ],
      { random: () => roll },
    );
    fixture.m.handle(fixture.ws, 702, restarBody(1, WEAPON, crystals));
    return fixture;
  };

  assert.equal(attempt(8).item(1).stars.length, position + 1, 'eight crystals: fails');
  const nine = attempt(20);
  assert.equal(nine.item(1).stars.length, position, 'nine crystals (capped from 20): succeeds');
  assert.equal(nine.count(LUCKY), 11, 'at most nine crystals are spent');
});

// ---- Khảm ngọc (gems) ---------------------------------------------------------------------------
test('gem inlay writes a socket and remove returns the gem to the bag', () => {
  const fixture = harness([
    { slot: 3, id: ARMOR, count: 1 },
    { slot: 100, id: 6101, count: 1 },
  ]);
  fixture.m.handle(fixture.ws, 710, inlayBody(3, ARMOR, 100, 6101));
  assert.deepEqual(fixture.item(3).gems, [
    { id: 6101, type: cfg.gems.catalog['6101'].type, val: cfg.gems.catalog['6101'].val },
  ]);
  assert.equal(fixture.count(6101), 0, 'the gem left the bag');
  assert.equal(readResult(fixture.last(722).b).ok, 1);
  // the gem bonus reaches the stat sum
  assert.equal(createEquip.bonuses(fixture.role).atk, cfg.gems.catalog['6101'].val);
  // remove returns it
  fixture.m.handle(fixture.ws, 711, startBody(3, ARMOR, 0));
  assert.equal(fixture.item(3).gems, undefined, 'socket cleared');
  assert.equal(fixture.count(6101), 1, 'the gem came back to the bag');
});

test('gem inlay refuses a non-gem item id and a full item', () => {
  const fixture = harness([
    { slot: 3, id: ARMOR, count: 1 },
    { slot: 100, id: 9999, count: 1 },
  ]);
  fixture.m.handle(fixture.ws, 710, inlayBody(3, ARMOR, 100, 9999));
  assert.equal(fixture.item(3).gems, undefined);
  assert.equal(readResult(fixture.last(722).b).ok, 0);
  // fill all sockets, then one more is refused
  const full = harness([
    {
      slot: 3,
      id: ARMOR,
      count: 1,
      gems: Array(cfg.gems.maxSockets).fill({ id: 6101, type: 1, val: 30 }),
    },
    { slot: 100, id: 6102, count: 1 },
  ]);
  full.m.handle(full.ws, 710, inlayBody(3, ARMOR, 100, 6102));
  assert.equal(full.item(3).gems.length, cfg.gems.maxSockets, 'no over-socketing');
  assert.equal(full.count(6102), 1, 'the gem was not consumed');
});

// ---- Tẩy luyện (reroll opts) --------------------------------------------------------------------
test('reroll offers old vs new opts and the player keeps the new set with C708 yes', () => {
  const fixture = harness(
    [
      { slot: 3, id: ARMOR, count: 1, quality: GREEN, opts: [{ type: 7, val: 5 }] },
      { slot: 100, id: WASH, count: 10 },
    ],
    { random: () => 0 },
  );
  const before = fixture.role.copper,
    stones0 = fixture.count(WASH);
  fixture.m.handle(fixture.ws, 703, startBody(3, WASH, 0));
  const conf = readConfirm(fixture.last(723).b);
  assert.equal(conf.op, cfg.reroll.op);
  assert.deepEqual(conf.old, [{ type: 7, val: 5, max: conf.old[0]?.max }]);
  assert.ok(conf.fresh.length >= 4, 'a fresh set was rolled');
  assert.equal(fixture.role.copper, before - cfg.reroll.copper, 'copper spent at roll time');
  assert.equal(fixture.count(WASH), stones0 - cfg.reroll.materialCount);
  // keep new
  fixture.m.handle(fixture.ws, 708, agreeBody(cfg.reroll.op, 3, 1));
  assert.deepEqual(
    fixture.item(3).opts.map((option) => option.type),
    conf.fresh.map((options) => options.type),
    'new opts applied',
  );
  assert.equal(readResult(fixture.last(722).b).ok, 1);
});

test('reroll keeps the old opts with C708 no (materials still spent)', () => {
  const fixture = harness(
    [
      { slot: 3, id: ARMOR, count: 1, quality: GREEN, opts: [{ type: 2, val: 9 }] },
      { slot: 100, id: WASH, count: 10 },
    ],
    { random: () => 0 },
  );
  fixture.m.handle(fixture.ws, 703, startBody(3, WASH, 0));
  fixture.m.handle(fixture.ws, 708, agreeBody(cfg.reroll.op, 3, 0));
  assert.deepEqual(fixture.item(3).opts, [{ type: 2, val: 9 }], 'old opts kept');
  assert.equal(readResult(fixture.last(722).b).ok, 0);
});

// ---- Tái tạo thuộc tính: rate by quality, a row and a quality step won or lost -----------------
// Random values in call order: the success roll, then the extra-row roll, then the rows themselves.
const sequence = (...values) => {
  let index = 0;
  return () => values[Math.min(index++, values.length - 1)];
};
const rerollFixture = (quality, rows, random, extra = []) =>
  harness(
    [
      {
        slot: 3,
        id: ARMOR,
        count: 1,
        quality,
        opts: Array.from({ length: rows }, (_, index) => ({ type: 7, val: 10 + index })),
      },
      { slot: 100, id: WASH, count: 10 },
      ...extra,
    ],
    { random },
  );
const rerollInfo = (quality) => {
  const fixture = rerollFixture(quality, 0, () => 0);
  fixture.m.handle(fixture.ws, 700, infoBody(3, 3));
  return readInfo(fixture.last(720).b);
};

test('Tái tạo thuộc tính uses Đá Tinh Luyện (1003), and a higher quality has a lower rate', () => {
  assert.equal(WASH, 1003);
  const rates = [BLUE, GREEN, PURPLE, GOLD].map((quality) => rerollInfo(quality).rate);
  for (let i = 1; i < rates.length; i++) assert.ok(rates[i] < rates[i - 1], `rate falls at ${i}`);
  assert.ok(
    rates.every((rate) => rate > 0 && rate <= 100),
    'percents, as the client reads',
  );
  assert.equal(rerollInfo(GREEN).material, 1003);
  assert.equal(rerollInfo(1).rate, 0, 'white gear has no rows to rebuild');
});

test('a success may add one row and raise green to purple, with every row rebuilt', () => {
  // Arrange: success, then the extra row is won.
  const fixture = rerollFixture(GREEN, 4, sequence(0, 0, 0.3));

  // Act
  fixture.m.handle(fixture.ws, 703, startBody(3, WASH, 0));
  const offer = readConfirm(fixture.last(723).b);
  fixture.m.handle(fixture.ws, 708, agreeBody(3, 3, 1));

  // Assert
  assert.equal(offer.fresh.length, 5, 'one row more');
  assert.equal(fixture.item(3).quality, PURPLE);
  assert.equal(fixture.item(3).opts.length, 5);
  assert.equal(readResult(fixture.last(722).b).ok, 1);
});

test('a success without the extra row keeps the row count and the quality', () => {
  const fixture = rerollFixture(GREEN, 4, sequence(0, 0.999, 0.3));

  fixture.m.handle(fixture.ws, 703, startBody(3, WASH, 0));
  fixture.m.handle(fixture.ws, 708, agreeBody(3, 3, 1));

  assert.equal(fixture.item(3).quality, GREEN);
  assert.equal(fixture.item(3).opts.length, 4);
  assert.notDeepEqual(
    fixture.item(3).opts.map((row) => row.val),
    [10, 11, 12, 13],
    'the rows are rebuilt',
  );
});

test('purple is the top: a success keeps purple and five rows', () => {
  const fixture = rerollFixture(PURPLE, 5, () => 0);

  fixture.m.handle(fixture.ws, 703, startBody(3, WASH, 0));
  fixture.m.handle(fixture.ws, 708, agreeBody(3, 3, 1));

  assert.equal(fixture.item(3).quality, PURPLE);
  assert.equal(fixture.item(3).opts.length, 5);
});

test('a failure removes one row and lowers the quality a step, with no old-or-new offer', () => {
  // Arrange
  const fixture = rerollFixture(PURPLE, 5, () => 0.9999);
  const copper = fixture.role.copper;

  // Act
  fixture.m.handle(fixture.ws, 703, startBody(3, WASH, 0));

  // Assert
  assert.equal(fixture.item(3).quality, GREEN);
  assert.deepEqual(
    fixture.item(3).opts.map((row) => row.val),
    [10, 11, 12, 13],
    'the last row is gone, the others are kept',
  );
  assert.equal(fixture.last(723), undefined, 'nothing to choose after a failure');
  assert.equal(readResult(fixture.last(722).b).ok, 0);
  assert.equal(fixture.count(WASH), 10 - cfg.reroll.materialCount);
  assert.equal(fixture.role.copper, copper - cfg.reroll.copper);
});

test('a green failure drops to blue with three rows', () => {
  const fixture = rerollFixture(GREEN, 4, () => 0.9999);

  fixture.m.handle(fixture.ws, 703, startBody(3, WASH, 0));

  assert.equal(fixture.item(3).quality, BLUE);
  assert.deepEqual(
    fixture.item(3).opts.map((row) => row.val),
    [10, 11, 12],
  );
  assert.equal(readResult(fixture.last(722).b).ok, 0);
});

test('blue is the bottom: a failure keeps blue and its three rows', () => {
  const fixture = rerollFixture(BLUE, 3, () => 0.9999);

  fixture.m.handle(fixture.ws, 703, startBody(3, WASH, 0));

  assert.equal(fixture.item(3).quality, BLUE);
  assert.equal(fixture.item(3).opts.length, 3);
  assert.equal(readResult(fixture.last(722).b).ok, 0);
});

test('white gear is refused and nothing is spent', () => {
  const fixture = rerollFixture(1, 0, () => 0);
  const copper = fixture.role.copper;

  fixture.m.handle(fixture.ws, 703, startBody(3, WASH, 0));

  assert.equal(fixture.count(WASH), 10);
  assert.equal(fixture.role.copper, copper);
  assert.equal(readResult(fixture.last(722).b).ok, 0);
});

test('Đá May Mắn raises the Tái tạo thuộc tính rate by luckyBoost each, at most 9', () => {
  const base = rerollInfo(GOLD).rate,
    boost = cfg.strengthen.luckyBoost;
  const roll = (base + 8 * boost + 0.5) / 100;
  assert.ok(roll < 1 && base + 9 * boost > roll * 100);
  const attempt = (crystals) => {
    const fixture = rerollFixture(GOLD, 6, sequence(roll, 0.999, 0.3), [
      { slot: 101, id: LUCKY, count: 20 },
    ]);
    fixture.m.handle(fixture.ws, 703, startBody(3, WASH, crystals));
    return fixture;
  };

  const eight = attempt(8);
  assert.equal(eight.item(3).quality, PURPLE, 'eight crystals: fails, gold drops to purple');
  assert.equal(eight.item(3).opts.length, 5);

  const nine = attempt(20);
  assert.ok(nine.last(723), 'nine crystals (capped from 20): succeeds');
  assert.equal(nine.count(LUCKY), 11, 'at most nine crystals are spent');
});

// ---- Thiên sinh / Thăng cấp ---------------------------------------------------------------------
// Random values in call order for Thiên sinh: the success roll, then the gain roll.
const innateFixture = (innate, random, stones = 100) =>
  harness(
    [
      { slot: 3, id: ARMOR, count: 1, innate }, // Áo Tân Thủ: base defence 12
      { slot: 100, id: INNATE, count: stones },
    ],
    { random },
  );
const innateInfo = (innate) => {
  const fixture = innateFixture(innate, () => 0);
  fixture.m.handle(fixture.ws, 700, infoBody(15, 3));
  return readInfo(fixture.last(720).b);
};

test('Thiên sinh uses Đá Dưỡng Thiên (1021) and tops out at 100 percent', () => {
  assert.equal(INNATE, 1021);
  assert.equal(cfg.innate.maxLevel, 100);
  assert.equal(innateInfo(0).material, 1021);
  assert.equal(innateInfo(37).extra, 37, 'the panel shows the current percent');
  const top = innateInfo(100);
  assert.deepEqual([top.rate, top.cost, top.count], [0, 0, 0], 'nothing more at 100%');
});

test('a higher Thiên sinh needs more đồng and stones and has a lower rate', () => {
  const low = innateInfo(5),
    high = innateInfo(85);
  assert.ok(high.rate < low.rate, 'rate falls');
  assert.ok(high.cost > low.cost, 'đồng rises');
  assert.ok(high.count > low.count, 'stones rise');
  assert.ok(low.rate > 0 && low.rate <= 100, 'a percent, as the client reads');
  assert.deepEqual(innateInfo(0), { ...innateInfo(9), extra: 0 }, 'one price per 10 percent');
});

test('a success adds a random 1 to 10 percent, never above 100', () => {
  const after = (innate, gainRoll) => {
    const fixture = innateFixture(innate, sequence(0, gainRoll));
    fixture.m.handle(fixture.ws, 704, innateBody(3, ARMOR));
    assert.equal(readResult(fixture.last(722).b).ok, 1);
    return fixture.item(3).innate;
  };
  assert.equal(after(20, 0), 21, 'the lowest gain is 1');
  assert.equal(after(20, 0.999), 30, 'the highest gain is 10');
  assert.equal(after(95, 0.999), 100, 'capped at 100');
});

test('a failure keeps the percent and spends the đồng and stones', () => {
  const fixture = innateFixture(40, () => 0.9999);
  const copper = fixture.role.copper,
    price = innateInfo(40);

  fixture.m.handle(fixture.ws, 704, innateBody(3, ARMOR));

  assert.equal(fixture.item(3).innate, 40);
  assert.equal(readResult(fixture.last(722).b).ok, 0);
  assert.equal(fixture.role.copper, copper - price.cost);
  assert.equal(fixture.count(INNATE), 100 - price.count);
});

test('Thiên sinh at 100 percent refuses and spends nothing', () => {
  const fixture = innateFixture(100, () => 0);
  const copper = fixture.role.copper;

  fixture.m.handle(fixture.ws, 704, innateBody(3, ARMOR));

  assert.equal(fixture.item(3).innate, 100);
  assert.equal(fixture.role.copper, copper);
  assert.equal(fixture.count(INNATE), 100);
});

test('Thiên sinh adds that percent of every base stat, as the client tooltip computes it', () => {
  // The tooltip (item-descriptions $t): ceil(base x innate / 100) for each base stat > 0.
  assert.equal(
    createEquip.bonuses(innateFixture(25, () => 0).role).def,
    Math.ceil((12 * 25) / 100),
  );
  assert.equal(createEquip.bonuses(innateFixture(100, () => 0).role).def, 12, '100% doubles it');
  assert.deepEqual(createEquip.innateBonus({ attack: 35, hp: 100 }, 10), {
    atk: 4,
    def: 0,
    hp: 10,
    crit: 0,
    dodge: 0,
    mp: 0,
    pp: 0,
  });
});

test('ascend raises its instance byte and feeds the stat sum', () => {
  const asc = harness(
    [
      { slot: 1, id: WEAPON, count: 1 },
      { slot: 100, id: ASCEND, count: 20 },
    ],
    { random: () => 0 },
  );
  asc.m.handle(asc.ws, 717, ascendBody(WEAPON, 1, ASCEND));
  assert.equal(asc.item(1).ascend, 1);
  assert.equal(createEquip.bonuses(asc.role).atk, cfg.ascend.atkInc[0]);
});

// ---- persistence --------------------------------------------------------------------------------
test('stars/opts/gems/innate/ascend round-trip through JSON persistence', () => {
  const role = {
    inventory: {
      slots: [
        { slot: 1, id: WEAPON, count: 1, stars: [1, 1, 1], ascend: 1 },
        {
          slot: 3,
          id: ARMOR,
          count: 1,
          opts: [{ type: 2, val: 40 }],
          gems: [{ id: 6101, type: 1, val: 30 }],
          innate: 2,
        },
      ],
    },
  };
  const before = createEquip.bonuses(role);
  const after = createEquip.bonuses(JSON.parse(JSON.stringify(role)));
  assert.deepEqual(after, before);
  assert.ok(before.atk > 0 && before.hp > 0);
});

// ---- admin edit ---------------------------------------------------------------------------------
test('admin equip-forge sets stars/opts/gems/innate/ascend on a worn item, validated', () => {
  const { ACTIONS, AdminError } = require('../../src/admin/actions.cjs');
  const result = { inventory: { pages: 1, slots: [{ slot: 1, id: WEAPON, count: 1 }] } };
  const run = (body) => ACTIONS['equip-forge'].run(result, body, {});
  const msg = run({
    slot: 1,
    stars: 7,
    innate: 3,
    ascend: 2,
    gems: [6101, 6102],
    opts: [{ type: 3, val: 12 }],
  });
  assert.match(msg, /cường hóa/);
  const item = result.inventory.slots[0];
  assert.equal(createEquip.litStars(item), 7);
  assert.equal(item.innate, 3);
  assert.equal(item.ascend, 2);
  assert.equal(item.gems.length, 2);
  assert.deepEqual(item.opts, [{ type: 3, val: 12 }]);
  // validation rejects out-of-range, a non-gem id, an empty slot and a no-op
  assert.throws(() => run({ slot: 1, stars: 999 }), AdminError);
  assert.throws(() => run({ slot: 1, gems: [9999] }), AdminError);
  assert.throws(() => run({ slot: 99 }), AdminError);
  assert.throws(() => run({ slot: 1 }), AdminError);
});

// ---- the stat path actually reaches the sheet / combat (full gameplay factory) ------------------
test('an enhanced weapon raises atk in the character sheet (S113/S380)', () => {
  const { World } = require('../../src/world/world.cjs');
  const packets = [],
    world = new World({ enter: () => {}, leave: () => {} });
  const ws = {
    ready: true,
    role: {
      id: 1,
      party: 1,
      level: 60,
      head: 10,
      scene: 20001,
      x: 90,
      y: 94,
      known: {},
      inventory: {
        pages: 1,
        slots: [
          { slot: 1, id: WEAPON, count: 1 },
          { slot: 3, id: ARMOR, count: 1 },
        ],
        cooldown: 0,
      },
    },
  };
  const group = require('../../src/gameplay/gameplay.cjs')({
    send: (peer, id, callback) => {
      const writer = new Writer();
      callback(writer);
      packets.push({ id, b: writer.bytes() });
    },
    world,
    clients: new Set([ws]),
    save: () => {},
  });
  try {
    group.init(ws.role);
    ws.entity = { id: 1, scene: 20001, x: 90, y: 94, peer: ws };
    world.add(ws.entity);
    group.self(ws);
    group.sheet(ws);
    const atk113 = () =>
      packets
        .filter((packet) => packet.id === 113)
        .at(-1)
        .b.readInt32BE(26);
    const atk380 = () =>
      packets
        .filter((packet) => packet.id === 380)
        .at(-1)
        .b.readInt32BE(34);
    const base113 = atk113(),
      base380 = atk380();
    // +5 on the weapon
    assert.equal(group.equipUpgrade.setStars(ws.role.inventory.slots[0], 5), null);
    group.self(ws);
    group.sheet(ws);
    const gain = Math.trunc(20 * 5 * 0.291); // 900101 base attack 20, client tooltip formula
    assert.equal(atk113() - base113, gain, 'S113 atk reflects the enhancement');
    assert.equal(atk380() - base380, gain, 'S380 sheet atk reflects the enhancement');
  } finally {
    group.effects.close();
    group.jump.close();
  }
});

// ---- one enhance over the wire (spawning) -------------------------------------------------------
test(
  'over the wire: an admin-equipped weapon is strengthened and the sheet updates',
  { timeout: 20000 },
  async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'mct-equip-'));
    const port = 42617,
      state = path.join(dir, 'state.json');
    let child;
    const sockets = [];
    const frame = (id, body) => {
      const packet = Buffer.alloc(6 + body.length);
      packet.writeUInt16BE(packet.length);
      packet.writeInt32BE(id, 2);
      body.copy(packet, 6);
      return packet;
    };
    const delay = (ms) => new Promise((role) => setTimeout(role, ms));
    const until = async (callback) => {
      for (let i = 0; i < 400; i++) {
        if (callback()) return;
        await delay(10);
      }
      throw Error('timeout');
    };
    const api = async (route, body) =>
      (
        await fetch(`http://127.0.0.1:${port}/api/${route}`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(body),
        })
      ).json();
    const admin = async (id, action, body) =>
      (
        await fetch(`http://127.0.0.1:${port}/admin-api/roles/${id}/${action}`, {
          method: 'POST',
          headers: { 'content-type': 'application/json', 'x-vlcm-admin': '1' },
          body: JSON.stringify(body),
        })
      ).json();
    try {
      child = spawn(process.execPath, ['server/index.cjs'], {
        env: {
          ...process.env,
          OPEN_LOGIN: '1',
          ADMIN_LOCAL: '1',
          TRAINING_DUMMY: '1',
          MYSQL_URL: '',
          REDIS_URL: '',
          PORT: String(port),
          STATE_FILE: state,
          SAVE_INTERVAL_MS: '60000',
        },
        stdio: ['ignore', 'pipe', 'pipe'],
      });
      await once(child.stdout, 'data');
      const { token } = await api('login', { account: 'an' });
      const { role } = await api('role/create', { token, name: 'AnRen', party: 1, head: 10 });
      const ws = new WebSocket(`ws://127.0.0.1:${port}/ws`);
      sockets.push(ws);
      await once(ws, 'open');
      const messages = [];
      ws.on('message', (body) => messages.push(body));
      const hello = Buffer.alloc(8 + Buffer.byteLength(token));
      hello.writeUInt16BE(3);
      hello.writeUInt16BE(Buffer.byteLength(token), 2);
      hello.write(token, 4);
      hello.writeInt32BE(role.id, 4 + Buffer.byteLength(token));
      ws.send(frame(1, hello));
      await until(() => messages.some((body) => body.readInt32BE(2) === 102));
      const ready = Buffer.alloc(4);
      ready.writeInt32BE(20001);
      ws.send(frame(2, ready));
      await until(() => messages.some((body) => body.readInt32BE(2) === 103));
      // admin-equip a weapon, hand over strengthen stones and copper (role is online -> refresh pushes 380)
      assert.equal((await admin(role.id, 'item-add', { itemId: WEAPON, equip: true })).ok, true);
      assert.equal((await admin(role.id, 'item-add', { itemId: STONE, count: 10 })).ok, true);
      assert.equal((await admin(role.id, 'basic', { copper: 10_000_000 })).ok, true);
      await until(() => messages.some((body) => body.readInt32BE(2) === 380));
      const sheetAtk = () => {
        const body = messages.filter((body) => body.readInt32BE(2) === 380).at(-1);
        return body.subarray(6).readInt32BE(34);
      };
      messages.length = 0;
      // ask for a fresh sheet baseline
      ws.send(frame(370, Buffer.alloc(0)));
      await until(() => messages.some((body) => body.readInt32BE(2) === 380));
      const before = sheetAtk();
      messages.length = 0;
      // C701 strengthen the worn weapon (slot 1) — level 0 is 100%, so this always succeeds
      ws.send(frame(701, startBody(1, STONE, 0)));
      await until(
        () =>
          messages.some((body) => body.readInt32BE(2) === 722) &&
          messages.some((body) => body.readInt32BE(2) === 380),
      );
      const res = messages.find((body) => body.readInt32BE(2) === 722).subarray(6);
      assert.equal(res[1], 1, 'strengthen succeeded over the wire');
      assert.equal(
        sheetAtk() - before,
        Math.trunc(20 * 1 * 0.291),
        'sheet atk rose by the +1 gain of base attack 20',
      );
    } finally {
      for (const ws of sockets) ws.terminate();
      if (child && child.exitCode === null) {
        const exit = once(child, 'exit');
        child.kill();
        await exit;
      }
      await fs.rm(dir, { recursive: true, force: true });
    }
  },
);

// ---- the progress bar (S721) before Cường hóa, Tái tạo cường hóa and Tái tạo thuộc tính ----------
const S_BAR = 721;
const readBar = (body) => ({ op: body[0], ms: body.readInt32BE(1) });
function queued(slots, opts = {}) {
  const waiting = [];
  const fixture = harness(slots, {
    schedule: (callback, ms) => waiting.push({ callback, ms }),
    ...opts,
  });
  return {
    ...fixture,
    waiting,
    finish: () => waiting.splice(0).forEach(({ callback }) => callback()),
  };
}
const forgeSlots = () => [
  { slot: 1, id: WEAPON, count: 1, stars: [1, 0], opts: [{ type: 1, val: 5 }], quality: BLUE },
  { slot: 100, id: STONE, count: 100 },
  { slot: 101, id: RESTAR_STONE, count: 100 },
  { slot: 102, id: WASH, count: 100 },
  { slot: 103, id: INNATE, count: 100 },
];

for (const [name, packet, op, body] of [
  ['Cường hóa', 701, cfg.strengthen.op, startBody(1, 0, 0)],
  ['Tái tạo cường hóa', 702, cfg.restar.op, startBody(1, 0, 0)],
  ['Tái tạo thuộc tính', 703, cfg.reroll.op, startBody(1, 0, 0)],
  ['Thiên sinh', 704, cfg.innate.op, innateBody(1, WEAPON)],
]) {
  test(`${name} plays the progress bar and rolls only when it ends`, () => {
    // Arrange
    const fixture = queued(forgeSlots(), { random: () => 0 });
    const before = JSON.stringify(fixture.role);

    // Act: the start packet only starts the bar
    fixture.m.handle(fixture.ws, packet, body);

    // Assert
    assert.deepEqual(readBar(fixture.last(S_BAR).b), { op, ms: cfg.waitMs });
    assert.equal(fixture.waiting.length, 1);
    assert.equal(fixture.waiting[0].ms, cfg.waitMs);
    assert.equal(JSON.stringify(fixture.role), before, 'nothing changes while the bar runs');
    assert.equal(fixture.last(722), undefined);
    assert.equal(fixture.last(723), undefined);

    // Act: the bar ends
    fixture.finish();

    // Assert: the roll happened (a result, or the reroll's confirm dialog)
    assert.notEqual(JSON.stringify(fixture.role), before);
    assert.ok(fixture.last(722) || fixture.last(723));
  });
}

test('a second forge start while the bar runs is ignored', () => {
  const fixture = queued(forgeSlots(), { random: () => 0 });

  fixture.m.handle(fixture.ws, 701, startBody(1, STONE, 0));
  fixture.m.handle(fixture.ws, 701, startBody(1, STONE, 0));
  fixture.finish();

  assert.equal(fixture.packets.filter((packet) => packet.id === S_BAR).length, 1);
  assert.equal(fixture.item(1).stars.length, 3, 'one star added');
});

test('a forge start the bag cannot pay for after the bar answers a failed result', () => {
  const fixture = queued(forgeSlots());
  fixture.m.handle(fixture.ws, 701, startBody(1, STONE, 0));

  fixture.role.inventory.slots = fixture.role.inventory.slots.filter((item) => item.id !== STONE);
  fixture.finish();

  assert.deepEqual(readResult(fixture.last(722).b), { op: cfg.strengthen.op, ok: 0, slot: 1 });
  assert.deepEqual(fixture.item(1).stars, [1, 0]);
});

test('leaving during the forge bar spends nothing', () => {
  const fixture = queued(forgeSlots(), { random: () => 0 });
  fixture.m.handle(fixture.ws, 701, startBody(1, STONE, 0));
  const before = JSON.stringify(fixture.role);

  fixture.ws.readyState = 3; // CLOSED
  fixture.finish();

  assert.equal(JSON.stringify(fixture.role), before);
  assert.equal(fixture.last(722), undefined);
});

test('a Thiên sinh the bag cannot pay for after the bar answers a failed result', () => {
  const fixture = queued(forgeSlots());
  fixture.m.handle(fixture.ws, 704, innateBody(1, WEAPON));

  fixture.role.inventory.slots = fixture.role.inventory.slots.filter((item) => item.id !== INNATE);
  fixture.finish();

  assert.deepEqual(readResult(fixture.last(722).b), { op: cfg.innate.op, ok: 0, slot: 1 });
  assert.equal(fixture.item(1).innate, undefined);
});

test('the reroll answer keeps answering at once', () => {
  const fixture = queued([{ slot: 1, id: WEAPON, count: 1 }]);

  fixture.m.handle(fixture.ws, 708, agreeBody(cfg.reroll.op, 1, 1));

  assert.equal(fixture.last(S_BAR), undefined);
  assert.equal(fixture.waiting.length, 0);
  assert.equal(fixture.packets.filter((packet) => packet.id === 722).length, 1);
});

// Among Hộ Thân Phù, only Thần Long Phù (113601) and Truyền Thuyết - Thần Long Phù (113701) take gems:
// the client's tooltip lists gems for those two ids alone (main/065-inlay-view.js NUMBERS24).
test('a Thần Long Phù takes a gem; a lower Hộ Thân Phù does not', () => {
  const THAN_LONG_PHU = 113601,
    PHUC_HO_PHU = 113101;
  for (const [amulet, ok] of [
    [THAN_LONG_PHU, 1],
    [PHUC_HO_PHU, 0],
  ]) {
    // Arrange: the amulet worn at slot 13, a Hồng Ngọc in the bag
    const fixture = harness([
      { slot: 13, id: amulet, count: 1 },
      { slot: 100, id: 6101, count: 1 },
    ]);

    // Act
    fixture.m.handle(fixture.ws, 710, inlayBody(13, amulet, 100, 6101));

    // Assert
    assert.equal(readResult(fixture.last(722).b).ok, ok, `amulet ${amulet}`);
    assert.equal(fixture.count(6101), 1 - ok, `amulet ${amulet}: gem spent only on success`);
  }
});
