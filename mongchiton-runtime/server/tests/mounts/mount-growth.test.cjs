const { test } = require('node:test'),
  assert = require('node:assert/strict'),
  { Writer } = require('../../src/network/codec.cjs');
const create = require('../../src/gameplay/mounts/mounts.cjs'),
  growth = require('../../src/gameplay/mounts/mount-growth.cjs');
function setup() {
  let time = 1000,
    roll = 0, // Math.random stand-in; 0 always passes a success roll
    rollFn = null;

  const packets = [],
    ws = {
      ready: true,
      role: {
        level: 1,
        copper: 10000,
        inventory: {
          pages: 1,
          slots: [
            { id: 1007, count: 3, slot: 100 },
            { id: 1008, count: 3, slot: 101 },
            { id: 1009, count: 3, slot: 102 },
            { id: 1218, count: 1, slot: 103 },
            { id: 1224, count: 1, slot: 104 },
          ],
        },
      },
    };
  const inv = {
    snapshot: () => {},
    writeItem: () => {},
    mountBonuses: () => Array(9).fill(0),
    grant: () => false,
  };
  const fixture = create({
    send: (ws, id, callback) => {
      const writer = new Writer();
      callback(writer);
      packets.push({ id, b: writer.bytes() });
    },
    save: () => {},
    onChange: () => {},
    inventory: inv,
    speed: () => 150,
    now: () => time,
    random: () => (rollFn ? rollFn() : roll),
  });
  fixture.init(ws.role).list.push(growth.prepare({ id: 1, horseId: 12111 }));
  return {
    m: fixture,
    ws,
    packets,
    next: () => (time += 600),
    setRoll: (value) => (roll = value),
    setRollFn: (fn) => (rollFn = fn),
  };
}
const body = (callback) => {
  const writer = new Writer();
  callback(writer);
  return writer.bytes();
};
test('growth uses materials once, caps stats, saves EXP and switches riding/fighting safely', () => {
  const { m: message, ws, next } = setup(),
    horse = ws.role.mounts.list[0];
  message.handle(
    ws,
    1341,
    body((writer) => writer.i32(1).u8(3)),
  );
  const action = body((writer) => writer.i32(1).u8(3).i16(0));
  message.handle(ws, 1342, action);
  assert.equal(horse.pots[0], Math.min(horse.potMax[0], horse.statBase.pots[0] + 10));
  assert.equal(ws.role.copper, 9000);
  message.handle(ws, 1342, action);
  assert.equal(horse.pots[0], Math.min(horse.potMax[0], horse.statBase.pots[0] + 10));
  next();
  ws.role.copper = 0;
  message.handle(ws, 1342, action);
  assert.equal(horse.pots[0], Math.min(horse.potMax[0], horse.statBase.pots[0] + 10));
  assert.equal(ws.role.inventory.slots[0].count, 2);
  message.handle(
    ws,
    1344,
    body((writer) => writer.i32(1).u8(1)),
  );
  assert.equal(ws.role.mounts.fightId, 1);
  message.handle(
    ws,
    351,
    body((writer) => writer.i32(1)),
  );
  assert.equal(ws.role.mounts.rideId, 0);
  assert.ok(message.bonuses(ws.role)[3] > 0);
  message.gain(ws, growth.expMax(horse));
  assert.equal(horse.grade, 2);
  assert.equal(JSON.parse(JSON.stringify(ws.role)).mounts.list[0].grade, 2);
});
test('expansion and pills reject tampered skills and consume one real item', () => {
  const { m: message, ws, next } = setup(),
    hash = ws.role.mounts.list[0];
  message.handle(ws, 1345, Buffer.from([1]));
  assert.equal(ws.role.mounts.maxSlot, 4);
  assert.equal(ws.role.inventory.slots.find((i) => i.id === 1008).count, 3);
  message.handle(
    ws,
    1763,
    body((writer) => writer.i32(1).i32(55002).i32(999).i32(1218)),
  );
  assert.deepEqual(hash.skills, [55001, 55002]);
  next();
  message.handle(
    ws,
    1763,
    body((writer) => writer.i32(1).i32(55002).i32(55003).i32(1218)),
  );
  assert.deepEqual(hash.skills, [55001, 55003]);
  assert.equal(
    ws.role.inventory.slots.some((i) => i.id === 1218),
    false,
  );
  next();
  message.handle(
    ws,
    1764,
    body((writer) => writer.i32(1).i32(1224).u8(1)),
  );
  assert.equal(hash.extra[0], 5);
  assert.equal(
    ws.role.inventory.slots.some((i) => i.id === 1224),
    false,
  );
});
test('pet skills deal real damage once and reject cooldown, distance, unlearned skill', () => {
  let time = 1000,
    hits = 0;
  const target = { id: 3, hp: 1000, x: 1, y: 1, entity: { scene: 1 } },
    ws = { ready: true, entity: {}, role: { id: 1, scene: 1, x: 1, y: 1 } },
    message = growth.prepare({ grade: 1, horseId: 12111 }),
    combat = require('../../src/gameplay/mounts/mount-combat.cjs')({
      now: () => time,
      send: () => {},
      world: { observers: () => [ws] },
      targets: () => [target],
      canAct: () => true,
      heal: () => {},
      hurt: () => hits++,
      stats: () => ({ atk: 100 }),
    });
  combat.cast(ws, message, 55002);
  assert.equal(hits, 1);
  combat.cast(ws, message, 55002);
  assert.equal(hits, 1);
  time += 20000;
  target.x = 50;
  combat.cast(ws, message, 55002);
  assert.equal(hits, 1);
  combat.cast(ws, message, 55003);
  assert.equal(hits, 1);
});
test('gear swap conserves items and full inventory prevents removal', () => {
  const inventory = require('../../src/gameplay/items/inventory.cjs')({
      send: () => {},
      save: () => {},
      stats: () => ({}),
      self: () => {},
      sheet: () => {},
    }),
    ws = {
      role: {
        level: 1,
        inventory: {
          pages: 1,
          originalCatalogVersion: 1,
          slots: [
            { id: 900021, count: 1, slot: 100 },
            { id: 900021, count: 1, slot: 101 },
          ],
        },
      },
    },
    message = growth.prepare({ horseId: 12111 });
  assert.equal(inventory.mountGear(ws, message, 100, true), null);
  assert.equal(inventory.mountGear(ws, message, 101, true), null);
  assert.equal(message.gear.length, 1);
  assert.equal(ws.role.inventory.slots.filter((i) => i.id === 900021).length, 1);
  for (let i = 100; i < 130; i++)
    if (!ws.role.inventory.slots.some((slot) => slot.slot === i))
      ws.role.inventory.slots.push({ slot: i, id: 900001, count: 1 });
  assert.match(inventory.mountGear(ws, message, 21, false), /đầy/);
  assert.equal(message.gear.length, 1);
});
test('spirit crafting is capped and cannot charge or lose items on failed grant', () => {
  const { m: message, ws, next } = setup(),
    hash = ws.role.mounts.list[0];
  hash.horseId = 12612;
  hash.spirit = 100;
  ws.role.copper = 100000;
  const act = body((writer) => writer.i32(1).u8(9).i16(1));
  message.handle(ws, 1342, act);
  assert.equal(hash.made, 0);
  assert.equal(ws.role.copper, 100000);
  assert.equal(hash.craftAt, undefined);
  next();
  hash.quality = 3;
  ws.role.inventory.slots.push({ id: 1227, slot: 106, count: 1 });
  message.handle(
    ws,
    1343,
    body((writer) => writer.i32(1)),
  );
  assert.equal(hash.god, true);
  assert.equal(hash.horseId, 12662);
  const coins = ws.role.copper;
  next();
  message.handle(
    ws,
    1343,
    body((writer) => writer.i32(1)),
  );
  assert.equal(ws.role.copper, coins);
});
test('original panel materials match charges: aptitude for all attributes, bone for advance and charm for protection', () => {
  const { m: message, ws, packets, next } = setup(),
    hash = ws.role.mounts.list[0];
  const count = (id) =>
    ws.role.inventory.slots.filter((i) => i.id === id).reduce((total, i) => total + i.count, 0);
  for (let tab = 1; tab <= 6; tab++) {
    message.handle(
      ws,
      1341,
      body((writer) => writer.i32(1).u8(tab)),
    );
    const panel = packets.filter((packet) => packet.id === 1351).at(-1).b;
    assert.equal(panel[5], 1);
    assert.equal(panel.readInt32BE(6), 1007, 'all six attribute panels show aptitude pill');
  }
  ws.role.inventory.slots.find((i) => i.id === 1007).count = 10;
  message.handle(
    ws,
    1342,
    body((writer) => writer.i32(1).u8(2).i16(0)),
  );
  assert.equal(hash.savvy, hash.statBase.savvy + 1);
  assert.equal(count(1007), 9);
  assert.equal(count(1008), 3);
  next();
  message.handle(
    ws,
    1341,
    body((writer) => writer.i32(1).u8(7)),
  );
  assert.equal(
    packets
      .filter((packet) => packet.id === 1351)
      .at(-1)
      .b.readInt32BE(6),
    1008,
  );
  message.handle(
    ws,
    1342,
    body((writer) => writer.i32(1).u8(7).i16(1)),
  );
  assert.equal(hash.horseId, 12211);
  assert.equal(count(1008), 2);
  assert.equal(count(1009), 2);
  assert.equal(count(1007), 9, 'advance never consumes aptitude');
  next();
  ws.role.inventory.slots.push({ id: 1011, slot: 110, count: 2 });
  message.handle(
    ws,
    1342,
    body((writer) => writer.i32(1).u8(3).i16(2)),
  );
  assert.equal(count(1011), 0);
  assert.equal(count(1007), 8);
  assert.equal(hash.pots[0], Math.min(hash.potMax[0], hash.statBase.pots[0] + 10));
});
test('captured original base and dream bonuses match samples, remain individual and survive serialization', () => {
  for (const horseId of [12101, 12111]) {
    const hash = growth.prepare({ horseId }),
      sample = require('../../data/mounts/mount-stat-samples.json').samples.find(
        (sample) => sample.horseId === horseId && sample.savvy === hash.statBase.savvy,
      );
    assert.deepEqual(growth.baseValues(hash), sample.adds);
    assert.deepEqual(growth.dreamValues(hash), sample.dreams);
    assert.deepEqual(
      growth.values(hash),
      sample.adds.map((add, i) => add + sample.dreams[i]),
    );
    assert.deepEqual(growth.values(JSON.parse(JSON.stringify(hash))), growth.values(hash));
    assert.deepEqual(
      hash.potMax,
      sample.pots.map((pot) => pot.max),
    );
  }
  const first = growth.prepare({ horseId: 12101 }),
    body = growth.prepare({ horseId: 12111 });
  assert.notDeepEqual(first.potMax, body.potMax);
  assert.notDeepEqual(growth.values(first), growth.values(body));
});
test('riding immediately sends character stats and grants the displayed bonuses, dismount restores baseline', () => {
  const { World } = require('../../src/world/world.cjs'),
    world = new World({ enter: () => {}, leave: () => {} }),
    packets = [],
    ws = { ready: true, role: { id: 100001, party: 1, level: 1, scene: 20001, x: 1, y: 1 } };
  const game = require('../../src/gameplay/gameplay.cjs')({
    send: (ws, id, callback) => {
      const writer = new Writer();
      callback(writer);
      packets.push({ id, b: writer.bytes() });
    },
    save: () => {},
    clients: new Set([ws]),
    world,
  });
  try {
    game.init(ws.role);
    const hash = growth.prepare({ id: 1, horseId: 12111 });
    ws.role.mounts.list.push(hash);
    const read = () => {
      game.sheet(ws);
      const body = packets.filter((packet) => packet.id === 380).at(-1).b;
      return {
        hp: body.readInt32BE(22),
        atk: body.readInt32BE(34),
        def: body.readInt32BE(38),
        speed: body.readUInt16BE(52),
      };
    };
    const before = read();
    const speed = game.movementSpeed(ws);
    game.mounts.handle(
      ws,
      351,
      body((writer) => writer.i32(1)),
    );
    const after = read(),
      v = growth.values(hash);
    assert.equal(after.hp - before.hp, v[0]);
    assert.equal(after.atk - before.atk, v[3]);
    assert.equal(after.def - before.def, v[4]);
    assert.equal(game.movementSpeed(ws) - speed, v[8]);
    assert.ok(packets.some((packet) => packet.id === 380));
    assert.ok(packets.some((packet) => packet.id === 113));
    game.mounts.handle(ws, 352, Buffer.alloc(0));
    assert.deepEqual(read(), before);
    assert.equal(game.movementSpeed(ws), speed);
  } finally {
    game.effects.close();
    game.jump.close();
  }
});
test('early stored stat records gain missing dream baseline without rerolling owned stats', () => {
  const hash = growth.prepare({ horseId: 12111 });
  const copy = JSON.parse(JSON.stringify(hash));
  delete copy.statBase.dreams;
  delete copy.statBase.dream;
  const pots = copy.pots.slice(),
    savvy = copy.savvy;
  assert.doesNotThrow(() => growth.values(copy));
  assert.deepEqual(copy.pots, pots);
  assert.equal(copy.savvy, savvy);
  assert.deepEqual(growth.values(copy), growth.values(hash));
});
test('evolved Long Lan uses its own client movement entry despite a stored black-horse baseline', () => {
  const hash = growth.prepare({ id: 1, horseId: 12111, dream: 0 });
  const saved = JSON.parse(JSON.stringify(hash));
  saved.horseId = 12612;
  assert.equal(saved.statBase.horseId, 12111);
  assert.equal(growth.baseValues(saved)[8], 145);
  assert.equal(growth.values(saved)[8], 145);
  saved.horseId = 12642;
  assert.equal(growth.values(saved)[8], 160);
  saved.horseId = 12662;
  assert.equal(growth.values(saved)[8], 160);
  const { World } = require('../../src/world/world.cjs'),
    world = new World({ enter: () => {}, leave: () => {} }),
    packets = [],
    ws = { ready: true, role: { id: 100001, party: 1, level: 1, scene: 20001, x: 1, y: 1 } };
  const game = require('../../src/gameplay/gameplay.cjs')({
    send: (ws, id, callback) => {
      const writer = new Writer();
      callback(writer);
      packets.push({ id, b: writer.bytes() });
    },
    save: () => {},
    clients: new Set([ws]),
    world,
  });
  try {
    game.init(ws.role);
    ws.role.mounts.list = [saved];
    saved.horseId = 12612;
    game.mounts.handle(
      ws,
      351,
      body((writer) => writer.i32(1)),
    );
    assert.equal(game.movementSpeed(ws), 295);
    assert.equal(
      packets
        .filter((packet) => packet.id === 361)
        .at(-1)
        .b.readUInt16BE(4),
      295,
    );
    assert.equal(
      packets
        .filter((packet) => packet.id === 380)
        .at(-1)
        .b.readUInt16BE(52),
      295,
    );
    ws.role.combat.effects = { 53021: { until: Date.now() + 10000 } };
    assert.equal(game.movementSpeed(ws), 206);
    delete ws.role.combat.effects[53021];
    game.mounts.handle(ws, 352, Buffer.alloc(0));
    assert.equal(game.movementSpeed(ws), 150);
  } finally {
    game.effects.close();
    game.jump.close();
  }
});
test('Luyện cốt follows the chain at the same tier, costs its pills and stops at Long Lân', () => {
  const step = (id) => growth.advanceOf(id);
  const pick = (advance) => advance && { next: advance.next, pills: advance.pills };
  assert.deepEqual(pick(step(12101)), { next: 12111, pills: 1 }, 'Hoàng Mã -> Hắc Mã');
  assert.deepEqual(
    pick(step(12131)),
    { next: 12231, pills: 1 },
    'Hắc Mã (Hiếm) -> Xích Thố (Hiếm)',
  );
  assert.deepEqual(pick(step(12321)), { next: 12322, pills: 2 }, 'Đích Lô (Tốt) -> Kim Ngưu (Tốt)');
  assert.deepEqual(
    pick(step(12332)),
    { next: 12431, pills: 3 },
    'Kim Ngưu (Hiếm) -> Sát Lang (Hiếm)',
  );
  assert.deepEqual(pick(step(12411)), { next: 12412, pills: 4 }, 'Sát Lang -> Thánh Hổ');
  assert.deepEqual(pick(step(12422)), { next: 12521, pills: 5 }, 'Thánh Hổ (Tốt) -> Sư Tử (Tốt)');
  assert.deepEqual(pick(step(12541)), { next: 12542, pills: 6 }, 'Sư Tử (Thần) -> Viêm Báo (Thần)');
  assert.deepEqual(pick(step(12512)), { next: 12611, pills: 7 }, 'Viêm Báo -> Kỳ Lân');
  assert.deepEqual(
    pick(step(12631)),
    { next: 12632, pills: 8 },
    'Kỳ Lân (Hiếm) -> Long Lân (Hiếm)',
  );
  for (const end of [12612, 12642, 12652, 12662]) assert.equal(step(end), undefined);

  const { m: message, ws, packets, next } = setup(),
    mount = ws.role.mounts.list[0];
  const panel = () => packets.filter((packet) => packet.id === 1351).at(-1).b;
  const open = () =>
    message.handle(
      ws,
      1341,
      body((writer) => writer.i32(1).u8(7)),
    );
  const pills = () =>
    ws.role.inventory.slots.filter((i) => i.id === 1008).reduce((total, i) => total + i.count, 0);
  mount.horseId = 12322;
  open();
  assert.equal(panel()[5], 1);
  assert.equal(panel().readInt16BE(10), 3, 'panel shows the pills this step needs');
  assert.equal(panel().readInt32BE(12), 12421, 'preview shows the real next mount');
  ws.role.inventory.slots.find((i) => i.id === 1008).count = 2;
  message.handle(
    ws,
    1342,
    body((writer) => writer.i32(1).u8(7).i16(0)),
  );
  assert.equal(mount.horseId, 12322, 'two pills are not enough');
  next();
  ws.role.inventory.slots.find((i) => i.id === 1008).count = 5;
  message.handle(
    ws,
    1342,
    body((writer) => writer.i32(1).u8(7).i16(1)), // with Tiến Cấp Phù, so the tier is kept
  );
  assert.equal(mount.horseId, 12421);
  assert.equal(pills(), 2, 'the step spent three pills');
  mount.horseId = 12642;
  open();
  assert.equal(panel()[5], 0, 'Long Lân (Thần) has no Luyện cốt');
});

test('Luyện cốt rolls its success rate; failures spend materials and grow blessing up to a sure success', () => {
  const { m: message, ws, packets, next, setRoll } = setup(),
    mount = ws.role.mounts.list[0];
  const panel = () => packets.filter((packet) => packet.id === 1351).at(-1).b;
  const result = () => packets.filter((packet) => packet.id === 1352).at(-1).b;
  const pills = () =>
    ws.role.inventory.slots.filter((i) => i.id === 1008).reduce((total, i) => total + i.count, 0);
  const advance = growth.advanceOf(12111); // Hắc Mã -> Xích Thố: 1 pill, 60%, blessing cap 20
  ws.role.inventory.slots.find((i) => i.id === 1008).count = 10;
  ws.role.copper = 100000;
  const attempt = () => {
    next();
    message.handle(
      ws,
      1342,
      body((writer) => writer.i32(1).u8(7).i16(0)),
    );
  };
  const rateShown = () => {
    // tab 7 preview: id, tab, ok, item, count, next, name, avatar, level, lucky, luckMax, copper, rate
    const b = panel(),
      nameEnd = 16 + 2 + b.readUInt16BE(16);
    return {
      lucky: b.readInt16BE(nameEnd + 6),
      luckMax: b.readInt16BE(nameEnd + 8),
      rate: b.readInt16BE(nameEnd + 14),
    };
  };
  message.handle(
    ws,
    1341,
    body((writer) => writer.i32(1).u8(7)),
  );
  assert.deepEqual(rateShown(), { lucky: 0, luckMax: 20, rate: advance.rate });

  setRoll(0.99); // fails a 60% roll; blessing gains the max 6
  attempt();
  assert.equal(mount.horseId, 12111);
  assert.equal(result()[5], 0, 'client is told the attempt failed');
  const text = result();
  assert.equal(
    text.subarray(8, 8 + text.readUInt16BE(6)).toString(),
    'Thăng cấp thất bại, điểm chúc phúc +6',
  );
  assert.equal(pills(), 9, 'a failure still spends the pill');
  assert.equal(mount.lucky, 6);
  assert.deepEqual(
    rateShown(),
    {
      lucky: 6,
      luckMax: 20,
      rate: advance.rate,
    },
    'the panel keeps showing the base rate',
  );
  assert.ok(growth.advanceRate(advance, 6) > advance.rate, 'blessing raises the chance');

  for (const expected of [12, 18, 20]) {
    attempt();
    assert.equal(mount.lucky, expected, 'each failure adds at most 6, stopping at the cap');
  }
  assert.equal(growth.advanceRate(advance, 20), growth.FULL_RATE);
  attempt(); // even a 0.99 roll passes at full blessing
  assert.equal(mount.horseId, 12211);
  assert.equal(result()[5], 1);
  assert.equal(mount.lucky, 0, 'success resets blessing');
  for (const [roll, gain] of [
    [0, 1],
    [0.5, 4],
    [0.999, 6],
  ])
    assert.equal(
      growth.blessAfterFailure(growth.advanceOf(12611), 0, () => roll),
      gain,
    );
  assert.equal(pills(), 5);
});
test('a successful Luyện cốt raises the attributes; the captured Hắc Mã values stay as observed', () => {
  assert.equal(growth.speciesRank(12101), 0, 'Hoàng Mã');
  assert.equal(growth.speciesRank(12131), 1, 'Hắc Mã (Hiếm)');
  assert.equal(growth.speciesRank(12642), 10, 'Long Lân (Thần)');
  assert.equal(growth.speciesRank(20001), 0, 'off the chain');

  const { m: message, ws, next } = setup(),
    mount = ws.role.mounts.list[0];
  const captured = mount.statBase.adds;
  const before = growth.baseValues(mount);
  assert.deepEqual(before.slice(0, 8), captured.slice(0, 8), 'Hắc Mã keeps its captured stats');
  next();
  message.handle(
    ws,
    1342,
    body((writer) => writer.i32(1).u8(7).i16(0)),
  );
  assert.equal(mount.horseId, 12211);
  const after = growth.baseValues(mount);
  const bonus = growth.rules.advanceStatBonus;
  for (let i = 0; i < 8; i++) assert.equal(after[i], Math.ceil(captured[i] * (1 + bonus)));
  for (let i = 0; i < 8; i++) assert.ok(after[i] >= before[i], 'no attribute drops');
  assert.ok(after[0] > before[0] && after[3] > before[3], 'HP and attack went up');
  assert.equal(after[8], before[8], 'movement still comes from the model');
});
test('from Sát Lang up a hidden blessing floor must be reached before Luyện cốt can succeed', () => {
  const steps = [12411, 12412, 12511, 12512, 12611].map(growth.advanceOf);
  for (let i = 1; i < steps.length; i++)
    assert.ok(steps[i].blessFloor > steps[i - 1].blessFloor, 'higher steps need more blessing');
  for (const below of [12111, 12211, 12311, 12312])
    assert.equal(growth.advanceOf(below).blessFloor, undefined, 'no floor below Sát Lang');

  const salang = growth.advanceOf(12411),
    sure = () => 0; // a roll that passes any shown rate
  assert.equal(growth.advanceSucceeds(salang, salang.blessFloor - 1, sure), false);
  assert.equal(growth.advanceSucceeds(salang, salang.blessFloor, sure), true);
  assert.equal(
    growth.advanceSucceeds(salang, salang.blessFloor, () => 0.99),
    false,
    'still rolls',
  );

  // The floor never reaches the client: the panel is the same whatever the floor is.
  const preview = () => {
    const { m: message, ws, packets } = setup();
    ws.role.mounts.list[0].horseId = 12411;
    message.handle(
      ws,
      1341,
      body((writer) => writer.i32(1).u8(7)),
    );
    return packets.filter((packet) => packet.id === 1351).at(-1).b;
  };
  const shown = preview();
  const floor = growth.rules.advances[12411].blessFloor;
  growth.rules.advances[12411].blessFloor = floor + 37;
  try {
    assert.deepEqual(preview(), shown);
  } finally {
    growth.rules.advances[12411].blessFloor = floor;
  }

  const { m: message, ws, next } = setup(),
    mount = ws.role.mounts.list[0];
  mount.horseId = 12411;
  mount.lucky = 0;
  ws.role.inventory.slots.find((i) => i.id === 1008).count = 40;
  ws.role.copper = 100000;
  for (let i = 0; i < 5; i++) {
    next();
    message.handle(
      ws,
      1342,
      body((writer) => writer.i32(1).u8(7).i16(0)),
    );
  }
  assert.equal(mount.horseId, 12411, 'roll 0 still fails below the floor');
  assert.ok(mount.lucky > 0 && mount.lucky < salang.blessFloor);
});

test('at level 1 attributes rise with each species step and with each quality tier', () => {
  const statsOf = (horseId) => {
    const mount = growth.prepare({ id: 1, horseId: 12111 });
    mount.horseId = horseId;
    return growth.baseValues(mount).slice(0, 8);
  };
  // Level-1 values are tiny (stamina 2), so a step cannot add a whole point to every one of them;
  // none may drop, and HP, attack and the total must rise.
  const rises = (lower, higher, label) => {
    const low = statsOf(lower),
      high = statsOf(higher),
      sum = (values) => values.reduce((total, value) => total + value, 0);
    high.forEach((value, i) => assert.ok(value >= low[i], `${label}: attribute ${i} dropped`));
    assert.ok(high[0] > low[0] && high[3] > low[3], `${label}: HP and attack rise`);
    assert.ok(sum(high) > sum(low), `${label}: total rises`);
  };
  const chain = [12111, 12211, 12311, 12312, 12411, 12412, 12511, 12512, 12611, 12612];
  for (let i = 1; i < chain.length; i++)
    rises(chain[i - 1], chain[i], `${chain[i]} over ${chain[i - 1]}`);
  for (const thuong of chain)
    for (let tier = 1; tier < 4; tier++)
      rises(thuong + (tier - 1) * 10, thuong + tier * 10, `${thuong} tier ${tier + 1}`);
  rises(12642, 12652, 'Truyền thuyết over Thần');
  assert.deepEqual(
    statsOf(12111),
    growth.prepare({ id: 1, horseId: 12111 }).statBase.adds.slice(0, 8),
  );
});

test('Tiến Cấp Phù: one per attempt; with it a success keeps everything, without it the risks apply', () => {
  const resultText = (packets) => {
    const b = packets.filter((packet) => packet.id === 1352).at(-1).b;
    return { ok: b[5], text: b.subarray(8, 8 + b.readUInt16BE(6)).toString() };
  };
  const charms = (ws) =>
    ws.role.inventory.slots.filter((i) => i.id === 1009).reduce((total, i) => total + i.count, 0);
  const prepared = (horseId) => {
    const fixture = setup(),
      mount = fixture.ws.role.mounts.list[0];
    Object.assign(mount, { horseId, grade: 40, exp: 5, savvy: 77, skills: [55001, 55002, 55003] });
    fixture.ws.role.inventory.slots.find((i) => i.id === 1008).count = 10;
    fixture.next();
    return { ...fixture, mount };
  };
  const upgrade = ({ m: message, ws }, charm) =>
    message.handle(
      ws,
      1342,
      body((writer) => writer.i32(1).u8(7).i16(charm)),
    );

  // With the charm: a roll of 0 would trigger every risk, yet nothing is lost.
  const kept = prepared(12131); // Hắc Mã (Hiếm)
  upgrade(kept, 1);
  assert.equal(kept.mount.horseId, 12231, 'Xích Thố (Hiếm), quality kept');
  assert.deepEqual(
    [kept.mount.grade, kept.mount.exp, kept.mount.savvy, kept.mount.skills],
    [40, 5, 77, [55001, 55002, 55003]],
  );
  assert.equal(charms(kept.ws), 2, 'exactly one Tiến Cấp Phù per attempt');
  assert.deepEqual(resultText(kept.packets), {
    ok: 1,
    text: 'Thăng cấp thành công: Xích Thố (Hiếm).',
  });

  // A failed attempt with the charm still spends it.
  const failed = prepared(12131);
  failed.setRoll(0.99);
  upgrade(failed, 1);
  assert.equal(failed.mount.horseId, 12131);
  assert.equal(charms(failed.ws), 2);

  // Without the charm, a roll of 0 triggers every risk.
  const lost = prepared(12131);
  upgrade(lost, 0);
  assert.equal(charms(lost.ws), 3, 'no charm spent when the box is not ticked');
  assert.equal(lost.mount.horseId, 12211, 'quality dropped to Xích Thố (Thường)');
  assert.deepEqual([lost.mount.grade, lost.mount.exp], [1, 0]);
  assert.deepEqual(lost.mount.skills, []);
  assert.equal(lost.mount.savvy, 1);
  assert.deepEqual(resultText(lost.packets), {
    ok: 1,
    text:
      'Thăng cấp thành công: Xích Thố (Thường). Không dùng Tiến Cấp Phù: cấp về 1, ' +
      'phẩm chất giảm còn Thường, mất 3 kỹ năng, ngộ tính 77 → 1.',
  });

  // Without the charm but a roll above every risk chance, nothing is lost.
  const lucky = prepared(12131);
  const roll = [0, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99]; // pass the success roll, miss each risk
  let i = 0;
  lucky.setRollFn(() => roll[i++]);
  upgrade(lucky, 0);
  assert.equal(lucky.mount.horseId, 12231);
  assert.deepEqual([lucky.mount.grade, lucky.mount.savvy, lucky.mount.skills.length], [40, 77, 3]);
});
