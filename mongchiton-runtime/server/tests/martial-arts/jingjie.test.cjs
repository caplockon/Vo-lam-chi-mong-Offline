const { test } = require('node:test'),
  assert = require('node:assert/strict');
const create = require('../../src/gameplay/martial-arts/jingjie.cjs');
const { Writer } = require('../../src/network/codec.cjs');
const cfg = require('../../data/martial-arts/jingjie.json');
const { C_OPEN, C_ACT, S_CONFIG, S_STATE, S_RESULT, ACT, STATUS, SYSTEM, sizes } = create.packets;

const MAT = cfg.itemStone;

// Mirror of the client's readers (chunk-R36NKMCD `U` and `v`) so the test fails if the wire layout
// drifts, not just the numbers.
class Reader {
  constructor(body) {
    this.b = body;
    this.o = 0;
  }
  u8() {
    return this.b.readUInt8(this.o++);
  }
  u16() {
    const value = this.b.readUInt16BE(this.o);
    this.o += 2;
    return value;
  }
  u32() {
    const value = this.b.readUInt32BE(this.o);
    this.o += 4;
    return value;
  }
  i32() {
    const value = this.b.readInt32BE(this.o);
    this.o += 4;
    return value;
  }
  str() {
    const count = this.u16(),
      text = this.b.subarray(this.o, this.o + count).toString();
    this.o += count;
    return text;
  }
}

function readConfig(body) {
  const reader = new Reader(body),
    system = reader.u8(),
    version = reader.u32(),
    top = reader.u8(),
    levels = [];
  for (let i = 0; i < top; i++)
    levels.push({
      id: reader.u8(),
      name: reader.str(),
      desc: reader.str(),
      descTupo: reader.str(),
      atk: reader.i32(),
      def: reader.i32(),
      hp: reader.i32(),
      mp: reader.i32(),
      sp: reader.i32(),
      attPhai: reader.u8(),
      attGiangHo: reader.u8(),
      attOther: reader.u8(),
      itemId: reader.i32(),
      itemCount: reader.i32(),
      prob: reader.u16(),
      zhufuMax: reader.i32(),
    });
  const itemStone = reader.i32(),
    count = reader.u8(),
    items = [];
  for (let i = 0; i < count; i++)
    items.push({ id: reader.i32(), name: reader.str(), icon: reader.i32() });
  assert.equal(reader.o, body.length, 'config reader consumed the whole body');
  return { system, version, top, levels, itemStone, items };
}

function readState(body) {
  const reader = new Reader(body),
    out = {
      open: reader.u8() !== 0,
      level: reader.u8(),
      floor: reader.u8(),
      zhufu: reader.i32(),
      weilie: reader.u8() !== 0,
    };
  assert.equal(reader.o, body.length);
  assert.equal(body.length, 8, 'S 755 is a fixed 8-byte body');
  return out;
}

const act = (op, value = 0) => new Writer().u8(op).i32(value).bytes();
const open = (system) => new Writer().u8(system).u32(0).bytes();

function harness(opts = {}) {
  const {
    level = 0,
    floor,
    zhufu = 0,
    weilie = false,
    slots = [],
    rolls = [],
    charLevel = 80,
    clock = [0],
    ...rest
  } = opts;
  const packets = [];
  let saves = 0,
    changes = 0;
  const role = {
    id: 5,
    name: 'Dương Quá',
    level: charLevel,
    inventory: { pages: 1, slots: slots.map((slot) => ({ ...slot })) },
    jingjie: {
      level,
      floor: floor === undefined ? cfg.top : floor,
      zhufu,
      weilie,
      nextActionAt: 0,
    },
  };
  const ws = { ready: true, role };
  let i = 0;
  const fixture = create({
    send: (_ws, id, callback) => {
      const writer = new Writer();
      callback(writer);
      packets.push({ id, b: writer.bytes() });
    },
    save: () => saves++,
    onChange: () => changes++,
    random: () => (i < rolls.length ? rolls[i++] : 0.999999),
    now: () => clock[0],
    ...rest,
  });
  return {
    m: fixture,
    ws,
    role,
    j: role.jingjie,
    packets,
    clock,
    saves: () => saves,
    changes: () => changes,
    last: (id) => packets.filter((packet) => packet.id === id).at(-1),
    state: () => readState(packets.filter((packet) => packet.id === S_STATE).at(-1).b),
    result: () => {
      const body = packets.filter((packet) => packet.id === S_RESULT).at(-1).b;
      return {
        system: body[0],
        act: body[1],
        status: body[2],
        a: body.readInt32BE(3),
        b: body.readInt32BE(7),
      };
    },
    text: () => {
      const packet = packets.filter((packet) => packet.id === 112).at(-1);
      return packet ? packet.b.subarray(3).toString() : '';
    },
    count: (id) =>
      role.inventory.slots
        .filter((item) => item.id === id)
        .reduce((total, item) => total + item.count, 0),
  };
}

test('captured constants survive into the config: ten realms topped by Vị Liệt Tiên Ban', () => {
  const fixture = harness();
  fixture.m.handle(fixture.ws, C_OPEN, open(SYSTEM));
  const config = readConfig(fixture.last(S_CONFIG).b);
  assert.equal(config.system, SYSTEM);
  assert.equal(config.top, 10);
  assert.equal(config.levels.length, 10);
  assert.deepEqual(
    config.levels.map((level) => level.id),
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  );
  assert.equal(config.levels[9].name, 'Vị Liệt Tiên Ban');
  assert.equal(config.itemStone, 1318);
  assert.deepEqual(config.items, [{ id: 1318, name: 'Tàng Kinh Bí Quyển', icon: 5611 }]);
  for (const level of config.levels) assert.equal(level.itemId, 1318);
});

test('the Vị Liệt Tiên Ban bonus is the captured one, to the number', () => {
  assert.deepEqual(
    { ...cfg.weilie, special: undefined },
    { atk: 8888, def: 5888, hp: 288888, crit: 288, dodge: 588, special: undefined },
  );
  assert.deepEqual(cfg.weilie.special.invincibleChance, 0.1);
  assert.equal(cfg.weilie.special.invincibleMs, 3000);
  assert.equal(cfg.weilie.special.defPercent, 20);
  assert.equal(cfg.weilie.special.hpPercent, 50);
});

test('no dungeon gate: floor defaults to the top so every realm is reachable', () => {
  const result = {};
  const j = create.init(result);
  assert.equal(j.floor, cfg.top);
  assert.equal(j.level, 0);
  assert.equal(j.weilie, false);
  const fixture = harness();
  fixture.m.handle(fixture.ws, C_OPEN, open(SYSTEM));
  assert.deepEqual(fixture.state(), {
    open: true,
    level: 0,
    floor: cfg.top,
    zhufu: 0,
    weilie: false,
  });
});

test('C 740 for another system is not consumed, C 743 with a bad length throws', () => {
  const fixture = harness();
  assert.equal(fixture.m.handle(fixture.ws, C_OPEN, open(1)), false);
  assert.equal(fixture.m.handle(fixture.ws, C_OPEN, open(2)), false);
  assert.equal(fixture.m.handle(fixture.ws, 999, Buffer.alloc(0)), false);
  assert.throws(() => fixture.m.handle(fixture.ws, C_OPEN, Buffer.alloc(4)), /jingjie open length/);
  assert.throws(
    () => fixture.m.handle(fixture.ws, C_ACT, Buffer.alloc(4)),
    /jingjie action length/,
  );
  assert.deepEqual(sizes, { [C_OPEN]: 5, [C_ACT]: 5 });
});

test('lĩnh ngộ spends Tàng Kinh Bí Quyển and raises the realm', () => {
  const fixture = harness({ slots: [{ slot: 100, id: MAT, count: 100 }], rolls: [0] });
  assert.equal(fixture.m.handle(fixture.ws, C_ACT, act(ACT.Upgrade, 1)), true);
  assert.equal(fixture.j.level, 1);
  assert.equal(fixture.j.zhufu, 0);
  assert.equal(fixture.count(MAT), 100 - cfg.levels[0].itemCount);
  assert.deepEqual(fixture.result(), {
    system: SYSTEM,
    act: ACT.Upgrade,
    status: STATUS.OK,
    a: 1,
    b: 0,
  });
  assert.equal(fixture.saves(), 1);
  assert.equal(fixture.changes(), 1);
});

test('the client always sends state.level + 1; any other target is refused', () => {
  const fixture = harness({ level: 2, slots: [{ slot: 100, id: MAT, count: 999 }] });
  fixture.m.handle(fixture.ws, C_ACT, act(ACT.Upgrade, 5));
  assert.equal(fixture.result().status, STATUS.Refused);
  assert.match(fixture.text(), /Lĩnh ngộ cảnh giới trước/);
  assert.equal(fixture.count(MAT), 999);
});

test('a failed breakthrough banks chúc phúc, and a full bar guarantees the next one', () => {
  const fixture = harness({
    slots: [{ slot: 100, id: MAT, count: 999 }],
    rolls: [0.99],
    clock: [0],
  });
  fixture.m.handle(fixture.ws, C_ACT, act(ACT.Upgrade, 1));
  assert.equal(fixture.j.level, 0);
  assert.equal(fixture.j.zhufu, cfg.zhufuPerFail);
  assert.equal(fixture.result().status, STATUS.Fail);

  const full = harness({
    zhufu: cfg.levels[0].zhufuMax,
    slots: [{ slot: 100, id: MAT, count: 999 }],
    rolls: [0.9999999],
  });
  full.m.handle(full.ws, C_ACT, act(ACT.Upgrade, 1));
  assert.equal(full.j.level, 1);
  assert.equal(full.j.zhufu, 0);
});

test('chúc phúc lifts the rate between the floor and a certainty', () => {
  const row = cfg.levels[0],
    half = Math.floor(row.zhufuMax / 2);
  const chance = row.prob + Math.floor((half * (10000 - row.prob)) / row.zhufuMax);
  assert.ok(chance > row.prob && chance < 10000);
  const roll = (row.prob + chance) / 2 / 10000;
  const banked = harness({
    zhufu: half,
    slots: [{ slot: 100, id: MAT, count: 999 }],
    rolls: [roll],
  });
  banked.m.handle(banked.ws, C_ACT, act(ACT.Upgrade, 1));
  assert.equal(banked.j.level, 1);
  const bare = harness({ slots: [{ slot: 100, id: MAT, count: 999 }], rolls: [roll] });
  bare.m.handle(bare.ws, C_ACT, act(ACT.Upgrade, 1));
  assert.equal(bare.j.level, 0);
});

test('costs rise and probabilities fall across the ten realms', () => {
  for (let i = 1; i < cfg.levels.length; i++) {
    assert.ok(cfg.levels[i].itemCount > cfg.levels[i - 1].itemCount, 'cost rises at ' + i);
    assert.ok(cfg.levels[i].prob < cfg.levels[i - 1].prob, 'prob falls at ' + i);
    assert.ok(cfg.levels[i].zhufuMax > cfg.levels[i - 1].zhufuMax, 'zhufuMax rises at ' + i);
    assert.ok(cfg.levels[i].atk > cfg.levels[i - 1].atk, 'atk rises at ' + i);
    assert.ok(cfg.levels[i].hp > cfg.levels[i - 1].hp, 'hp rises at ' + i);
  }
  assert.equal(cfg.levels.at(-1).zhufuMax, 900);
});

test('reaching the tenth realm turns Vị Liệt Tiên Ban on by itself', () => {
  const fixture = harness({
    level: cfg.top - 1,
    slots: [{ slot: 100, id: MAT, count: 9999 }],
    rolls: [0],
  });
  assert.equal(fixture.j.weilie, false);
  fixture.m.handle(fixture.ws, C_ACT, act(ACT.Upgrade, cfg.top));
  assert.equal(fixture.j.level, cfg.top);
  assert.equal(fixture.j.weilie, true);
  assert.equal(fixture.state().weilie, true);
  // The client never sends the Weilie op; asking for it explicitly is refused.
  fixture.clock[0] += 1000;
  fixture.m.handle(fixture.ws, C_ACT, act(ACT.Weilie));
  assert.equal(fixture.result().status, STATUS.Refused);
  assert.match(fixture.text(), /tự kích hoạt/);
});

test('upgrade is refused without materials, past the top, below the level gate and below the floor', () => {
  const broke = harness();
  broke.m.handle(broke.ws, C_ACT, act(ACT.Upgrade, 1));
  assert.match(broke.text(), /Không đủ Tàng Kinh Bí Quyển/);
  assert.equal(broke.j.level, 0);

  const maxed = harness({ level: cfg.top, slots: [{ slot: 100, id: MAT, count: 9999 }] });
  maxed.m.handle(maxed.ws, C_ACT, act(ACT.Upgrade, cfg.top + 1));
  assert.match(maxed.text(), /cảnh giới cao nhất/);
  assert.equal(maxed.count(MAT), 9999);

  const young = harness({ charLevel: 10, slots: [{ slot: 100, id: MAT, count: 9999 }] });
  young.m.handle(young.ws, C_ACT, act(ACT.Upgrade, 1));
  assert.match(young.text(), new RegExp('cấp ' + cfg.minLevel));
  assert.equal(young.count(MAT), 9999);

  // An admin can still lower `floor` to re-impose the original Tàng Kinh Các requirement.
  const gated = harness({ floor: 0, slots: [{ slot: 100, id: MAT, count: 9999 }] });
  gated.m.handle(gated.ws, C_ACT, act(ACT.Upgrade, 1));
  assert.match(gated.text(), /Thông qua Tàng Kinh Các thứ 1/);
  assert.equal(gated.count(MAT), 9999);
});

test('a second action inside the 500 ms window is refused', () => {
  const clock = [5000];
  const fixture = harness({ clock, slots: [{ slot: 100, id: MAT, count: 9999 }], rolls: [0, 0] });
  fixture.m.handle(fixture.ws, C_ACT, act(ACT.Upgrade, 1));
  assert.equal(fixture.j.level, 1);
  fixture.m.handle(fixture.ws, C_ACT, act(ACT.Upgrade, 2));
  assert.match(fixture.text(), /Đợi thao tác/);
  assert.equal(fixture.j.level, 1);
  clock[0] += 500;
  fixture.m.handle(fixture.ws, C_ACT, act(ACT.Upgrade, 2));
  assert.equal(fixture.j.level, 2);
});

test('add() fills atk/def/hp/mp/pp from the realms and the five captured weilie numbers on top', () => {
  assert.deepEqual(
    create.add({ jingjie: { level: 0, floor: 0, weilie: false } }),
    Array(7).fill(0),
  );
  const rows = cfg.levels.slice(0, 3);
  assert.deepEqual(create.add({ jingjie: { level: 3, floor: 3, weilie: false } }), [
    rows.reduce((total, row) => total + row.atk, 0),
    rows.reduce((total, row) => total + row.def, 0),
    0,
    0,
    rows.reduce((total, row) => total + row.hp, 0),
    rows.reduce((total, row) => total + row.mp, 0),
    rows.reduce((total, row) => total + row.sp, 0),
  ]);
  const top = create.add({ jingjie: { level: cfg.top, floor: cfg.top } }),
    all = cfg.levels;
  assert.equal(top[0], all.reduce((total, result) => total + result.atk, 0) + cfg.weilie.atk);
  assert.equal(top[1], all.reduce((total, result) => total + result.def, 0) + cfg.weilie.def);
  assert.equal(top[2], cfg.weilie.crit);
  assert.equal(top[3], cfg.weilie.dodge);
  assert.equal(top[4], all.reduce((total, result) => total + result.hp, 0) + cfg.weilie.hp);
});

test('special() exposes the weilie proc only once it is active', () => {
  assert.equal(create.special({ jingjie: { level: 1, floor: 1 } }), null);
  assert.deepEqual(
    create.special({ jingjie: { level: cfg.top, floor: cfg.top } }),
    cfg.weilie.special,
  );
});

test('tiers() is the cumulative +N Tầng bonus and is never part of add()', () => {
  assert.deepEqual(create.tiers({ jingjie: { level: 0, floor: 0 } }), {
    attPhai: 0,
    attGiangHo: 0,
    attOther: 0,
  });
  const top = create.tiers({ jingjie: { level: cfg.top, floor: cfg.top } });
  assert.equal(
    top.attPhai,
    cfg.levels.reduce((total, level) => total + level.attPhai, 0),
  );
  assert.equal(
    top.attGiangHo,
    cfg.levels.reduce((total, level) => total + level.attGiangHo, 0),
  );
  assert.equal(
    top.attOther,
    cfg.levels.reduce((total, level) => total + level.attOther, 0),
  );
  assert.ok(top.attPhai > 0 && top.attGiangHo > 0 && top.attOther > 0);
});

test('init clamps a corrupt or hand-edited role', () => {
  const result = { jingjie: { level: 99, floor: 99, zhufu: -3, weilie: false } };
  create.init(result);
  assert.equal(result.jingjie.level, cfg.top);
  assert.equal(result.jingjie.floor, cfg.top);
  assert.equal(result.jingjie.zhufu, 0);
  assert.equal(result.jingjie.weilie, true, 'being at the top realm implies the banner');
});

test('login pushes the state so the tab is populated before it is opened', () => {
  const fixture = harness({ level: 4, floor: 6, zhufu: 120 });
  fixture.m.login(fixture.ws);
  assert.deepEqual(fixture.state(), { open: true, level: 4, floor: 6, zhufu: 120, weilie: false });
});
