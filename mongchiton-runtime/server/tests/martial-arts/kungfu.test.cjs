// Dịch Cân Kinh (dich-can-kinh.cjs) and Giáng Long Thập Bát Chưởng (giang-long.cjs): the two Công pháp tabs next
// to Độc Cô (dugu.test.cjs). Wire layouts are checked with readers that mirror the client's own
// (chunk-TT4VHDC7 `mt` DckState, `xt` Gl18State, `yt` Result, `vt` Look).
const { test } = require('node:test'),
  assert = require('node:assert/strict');
const createDck = require('../../src/gameplay/martial-arts/dich-can-kinh.cjs');
const createGl18 = require('../../src/gameplay/martial-arts/giang-long.cjs');
const { Writer, validate } = require('../../src/network/codec.cjs');
const { level } = require('../../src/combat/skill-stats.cjs');
const { itemDefinitions } = require('../../src/gameplay/items/inventory.cjs');
const table = require('../../../resolved-data/client-data/kungfu.json');
const local = require('../../data/martial-arts/kungfu-rules.json');
const { World } = require('../../src/world/world.cjs');

class Reader {
  constructor(body) {
    this.b = body;
    this.o = 0;
  }
  u8() {
    return this.b[this.o++];
  }
  i32() {
    const value = this.b.readInt32BE(this.o);
    this.o += 4;
    return value;
  }
  str() {
    const count = this.b.readUInt16BE(this.o);
    const text = this.b.toString('utf8', this.o + 2, this.o + 2 + count);
    this.o += 2 + count;
    return text;
  }
  get done() {
    return this.o === this.b.length;
  }
}
// chunk-TT4VHDC7, verbatim in shape.
function mt(reader) {
  const grade = reader.u8(),
    lucky = reader.i32(),
    jiyuan = reader.i32(),
    x = reader.u8();
  return {
    grade: grade,
    lucky: lucky,
    jiyuan: jiyuan,
    bless: (x & 1) !== 0,
    hoatHuyet: (x & 2) !== 0,
    hoatHuyetSeconds: reader.i32(),
    have: reader.i32(),
  };
}
function xt(reader) {
  const grade = reader.u8(),
    x = reader.i32(),
    unlock = reader.u8(),
    mainSkill = reader.i32(),
    mix = [];
  for (let i = 0; i < 4; i++) mix.push(reader.i32());
  return {
    grade: grade,
    lucky: x,
    unlock: unlock,
    mainSkill: mainSkill,
    mix: mix,
    ready: reader.u8() === 1,
    have: reader.i32(),
  };
}
const yt = (reader) => ({
  manual: reader.u8(),
  op: reader.u8(),
  status: reader.u8(),
  lucky: reader.i32(),
  jiyuan: reader.i32(),
});
function vt(reader) {
  const result = {
    manual: reader.u8(),
    roleId: reader.i32(),
    name: reader.str(),
    grade: reader.u8(),
    flags: reader.u8(),
    mainSkill: reader.i32(),
    mix: [],
  };
  for (let index = 0; index < 4; index++) result.mix.push(reader.i32());
  return result;
}
const read = (packet, reader) => {
  const packetReader = new Reader(packet.b),
    value = reader(packetReader);
  assert.ok(packetReader.done, 'reader consumed the whole body');
  return value;
};

function harness(create, opts = {}) {
  const {
    slots = [],
    level: level = 80,
    rolls = [],
    copper = 10_000_000,
    known = {},
    ...role
  } = opts;
  const packets = [];
  let saves = 0,
    changes = 0,
    skills = 0,
    i = 0;
  const result = {
    id: 9,
    name: 'Kiều Phong',
    level: level,
    copper,
    known,
    inventory: { pages: 1, slots },
    ...role,
  };
  const ws = { ready: true, role: result };
  const fixture = create({
    send: (_ws, id, callback) => {
      const writer = new Writer();
      callback(writer);
      packets.push({ id, b: writer.bytes() });
    },
    save: () => saves++,
    onChange: () => changes++,
    onSkills: () => skills++,
    random: () => (i < rolls.length ? rolls[i++] : 0.999999),
  });
  return {
    m: fixture,
    ws,
    r: result,
    packets,
    saves: () => saves,
    changes: () => changes,
    skills: () => skills,
    last: (id) => packets.filter((packet) => packet.id === id).at(-1),
    text: () => {
      const packet = packets.filter((packet) => packet.id === 112).at(-1);
      return packet ? packet.b.subarray(3).toString() : '';
    },
    count: (id) =>
      result.inventory.slots
        .filter((item) => item.id === id)
        .reduce((total, item) => total + item.count, 0),
  };
}
const u8 = (...value) => Buffer.from(value);
const mixBody = (slot, skill) => {
  const packet = Buffer.alloc(5);
  packet[0] = slot;
  packet.writeInt32BE(skill, 1);
  return packet;
};

// ---------- tables ----------

test('rows, props and local rules: what the modules read', () => {
  assert.deepEqual(
    createDck.rows.map((row) => row.id),
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  );
  assert.equal(createGl18.rows.length, 19);
  assert.equal(createGl18.TOP, 18);
  assert.deepEqual(
    createGl18.rows.map((row) => row.grade),
    [...Array(19).keys()],
  );
  // props.dckHoatHuyetSeconds covers thức 6..12, as skill 90001's text lists.
  assert.equal(createDck.HOAT_HUYET_FROM, 6);
  assert.equal(table.props.dckRequiredLevel, 61);
  assert.equal(table.props.gl18RequiredLevel, 70);
  assert.equal(local.dck.blessItem, 1317);
  for (const row of createDck.rows)
    for (const key of ['item', 'itemCount', 'luckyMax', 'rateShow'])
      assert.ok(row[key] > 0, row.id + key);
  for (const row of createGl18.rows.slice(0, -1))
    for (const key of ['item', 'itemCount', 'luckyMax', 'rateShow', 'copper', 'show'])
      assert.ok(row[key] > 0, row.grade + key);
});

test('every kungfu.json item and every learning material sits in the item catalog under its client name', () => {
  const ids = new Set([
    ...table.items.map((item) => item.id),
    ...table.dichCanKinh.map((value) => value.item),
    ...table.gl18.map((value) => value.item),
    ...table.dugu.map((value) => value.item),
  ]);
  for (const id of ids) {
    const itemDefinition = itemDefinitions.find((x) => x.id === id);
    assert.ok(itemDefinition, 'catalog has ' + id);
    const named = table.items.find((x) => x.id === id);
    if (named) assert.equal(itemDefinition.name, named.name);
    // A usable material, never worn equipment (the publisher layer may give it a finer kind than 1).
    assert.notEqual(itemDefinition.kind, 2, id + ' is usable, not equipment');
    assert.ok(itemDefinition.stack >= 99, id + ' stacks');
  }
  assert.equal(itemDefinitions.find((x) => x.id === 9408).name, 'Dịch Cân Đơn');
  assert.equal(itemDefinitions.find((x) => x.id === 2042).name, 'Bí Kíp Giáng Long');
  assert.equal(itemDefinitions.find((x) => x.id === 1317).name, 'Chúc Phúc Đơn-Dịch Cân');
});

test('codec.validate knows the fixed inbound sizes of 760/761/766/767/768 and the GM 775', () => {
  const ok = { 760: 1, 761: 2, 766: 1, 767: 1, 768: 5, 775: 2 };
  for (const [id, entry] of Object.entries(ok)) {
    assert.doesNotThrow(() => validate(+id, Buffer.alloc(entry)));
    assert.throws(() => validate(+id, Buffer.alloc(entry + 1)), /packet length/);
  }
});

// ---------- Dịch Cân Kinh ----------

test("S770 DckState is 18 bytes and reads back through the client's `mt`", () => {
  const fixture = harness(createDck, {
    dck: { grade: 7, lucky: 40, jiyuan: 300, bless: true },
    slots: [
      { slot: 100, id: 9408, count: 5 },
      { slot: 130, id: 9408, count: 2 },
      { slot: 1, id: 9408, count: 50 },
    ],
  });
  fixture.m.handle(fixture.ws, 760, u8(0));
  const peer = fixture.last(770);
  assert.equal(peer.b.length, 18);
  assert.deepEqual(read(peer, mt), {
    grade: 7,
    lucky: 40,
    jiyuan: 300,
    bless: true,
    hoatHuyet: true,
    hoatHuyetSeconds: 2,
    have: 7,
  });
});

test('C761 learn: spends Dịch Cân Đơn, adds cơ duyên, raises the thức and grants the heal skills', () => {
  const fixture = harness(createDck, { slots: [{ slot: 100, id: 9408, count: 3 }], rolls: [0] });
  fixture.m.handle(fixture.ws, 761, u8(1, 0));
  const res = read(fixture.last(773), yt);
  assert.deepEqual(res, {
    manual: 2,
    op: 1,
    status: 1,
    lucky: 0,
    jiyuan: local.dck.jiyuanPerAttempt,
  });
  assert.equal(fixture.r.dck.grade, 1);
  assert.equal(fixture.r.dck.jiyuan, 100);
  assert.equal(fixture.count(9408), 2);
  assert.ok(
    fixture.r.known[52006] && fixture.r.known[52007],
    'Cách Không Độ Khí and Từ Hàng Phổ Độ granted',
  );
  assert.equal(fixture.skills(), 1);
  assert.equal(fixture.changes(), 1);
  assert.equal(read(fixture.last(770), mt).grade, 1);
});

test('a failed Dịch Cân attempt adds chúc phúc (capped by luckyMax) and cơ duyên; a full bar is a sure success', () => {
  const fixture = harness(createDck, {
    slots: [{ slot: 100, id: 9408, count: 10 }],
    dck: { grade: 1, lucky: 0, jiyuan: 0, bless: false },
  });
  fixture.m.handle(fixture.ws, 761, u8(2, 0));
  assert.deepEqual(read(fixture.last(773), yt), {
    manual: 2,
    op: 1,
    status: 0,
    lucky: 100,
    jiyuan: 100,
  });
  assert.equal(fixture.r.dck.grade, 1);
  assert.equal(fixture.count(9408), 9);
  // Row 2: luckyMax 400 → four failures fill it, the fifth try cannot fail.
  for (let i = 0; i < 3; i++) fixture.m.handle(fixture.ws, 761, u8(2, 0));
  assert.equal(fixture.r.dck.lucky, 400);
  fixture.m.handle(fixture.ws, 761, u8(2, 0));
  assert.equal(read(fixture.last(773), yt).status, 1);
  assert.equal(fixture.r.dck.grade, 2);
  assert.equal(fixture.r.dck.lucky, 0);
  assert.equal(fixture.r.dck.jiyuan, 500, 'cơ duyên keeps across thức');
});

test('the direct path needs a full cơ duyên bar, spends no item, and empties both bars', () => {
  const max = table.props.dckJiyuanMax;
  const low = harness(createDck, { dck: { grade: 3, lucky: 10, jiyuan: max - 1, bless: false } });
  low.m.handle(low.ws, 761, u8(4, 1));
  assert.equal(read(low.last(773), yt).status, 2);
  assert.equal(low.r.dck.grade, 3);
  const fixture = harness(createDck, { dck: { grade: 3, lucky: 10, jiyuan: max, bless: true } });
  fixture.m.handle(fixture.ws, 761, u8(4, 1));
  assert.equal(read(fixture.last(773), yt).status, 1);
  assert.deepEqual(fixture.r.dck, { grade: 4, lucky: 0, jiyuan: 0, bless: false });
});

test('Dịch Cân Kinh refuses under level 61, past the next thức, without items, and after thức 12', () => {
  const low = harness(createDck, { level: 60, slots: [{ slot: 100, id: 9408, count: 3 }] });
  low.m.handle(low.ws, 761, u8(1, 0));
  assert.equal(read(low.last(773), yt).status, 2);
  assert.match(low.text(), /cấp 61/);
  assert.equal(low.count(9408), 3);
  const skip = harness(createDck, { slots: [{ slot: 100, id: 9408, count: 3 }] });
  skip.m.handle(skip.ws, 761, u8(2, 0));
  assert.equal(read(skip.last(773), yt).status, 2);
  assert.match(skip.text(), /vượt cấp/);
  const poor = harness(createDck, {});
  poor.m.handle(poor.ws, 761, u8(1, 0));
  // No client text exists for this: Võ Lâm Chi Mệnh notice-table id 68, shared with Giáng Long.
  assert.equal(poor.text(), 'Số lượng [Dịch Cân Đơn] của bạn không đủ');
  const done = harness(createDck, { dck: { grade: 12, lucky: 0, jiyuan: 0, bless: false } });
  done.m.handle(done.ws, 761, u8(13, 0));
  assert.equal(read(done.last(773), yt).status, 2);
});

test('thức 6 grants Dịch Cân Hoạt Huyết and drives the 90001 stance; stats and heal-skill levels follow the row', () => {
  const fixture = harness(createDck, {
    slots: [{ slot: 100, id: 9408, count: 6 }],
    rolls: [0],
    dck: { grade: 5, lucky: 0, jiyuan: 0, bless: false },
  });
  fixture.m.handle(fixture.ws, 761, u8(6, 0));
  assert.ok(fixture.r.known[90001]);
  assert.equal(fixture.r.training.dichCanKinhStance, 6);
  assert.deepEqual(read(fixture.last(770), mt).hoatHuyetSeconds, 1);
  const row6 = table.dichCanKinh[5];
  assert.deepEqual(createDck.add(fixture.r), [
    row6.attack,
    row6.defence,
    0,
    0,
    row6.hp,
    row6.mp,
    row6.sp,
  ]);
  fixture.r.known[52006].level = 10;
  assert.equal(level(fixture.r, 52006), 10 + row6.skillCachKhong);
  assert.equal(level(fixture.r, 52007), 1 + row6.skillTuHang);
  assert.equal(createDck.skillBonus(fixture.r, 52001), 0);
  // Lowering the thức below 6 (admin) takes the skill and the stance back.
  createDck.set(fixture.r, { grade: 2 });
  assert.equal(fixture.r.known[90001], undefined);
  assert.equal(fixture.r.training.dichCanKinhStance, undefined);
});

test('opening a tab grants the skills a saved thức count gives', () => {
  const fixture = harness(createGl18, { gl18: { grade: 12, lucky: 0, mix: [0, 0, 0, 0] } });
  fixture.m.handle(fixture.ws, 766, u8(0));
  assert.deepEqual(fixture.r.known[88002], { level: 12, slot: 0 });
  assert.equal(fixture.skills(), 1);
  const fixture2 = harness(createDck, { dck: { grade: 8, lucky: 0, jiyuan: 0, bless: false } });
  fixture2.m.handle(fixture2.ws, 760, u8(0));
  assert.ok(fixture2.r.known[90001] && fixture2.r.known[52006] && fixture2.r.known[52007]);
  assert.equal(fixture2.r.training.dichCanKinhStance, 8);
  fixture2.m.handle(fixture2.ws, 760, u8(0));
  assert.equal(fixture2.skills(), 1, 'nothing new the second time');
});

test('a stance set before the tab existed becomes the thức count', () => {
  const result = { training: { dichCanKinhStance: 9 } };
  assert.equal(createDck.init(result).grade, 9);
});

test("Chúc Phúc Đơn-Dịch Cân adds props.dckBlessLucky to the next thức's bar and sets the bless flag", () => {
  const fixture = harness(createDck, { dck: { grade: 3, lucky: 750, jiyuan: 0, bless: false } });
  const item = { slot: 100, id: 1317, count: 2 };
  fixture.r.inventory.slots.push(item);
  assert.equal(fixture.m.use(fixture.ws, item), true);
  assert.equal(fixture.r.dck.lucky, 800, 'row 4 luckyMax 800 caps the 100');
  assert.equal(item.count, 1);
  assert.equal(read(fixture.last(770), mt).bless, true);
  assert.equal(fixture.m.use(fixture.ws, item), true);
  assert.match(fixture.text(), /đã đầy/);
  assert.equal(item.count, 1);
  assert.equal(fixture.m.use(fixture.ws, { id: 9408, count: 1 }), false);
});

test('775 GM is swallowed: no answer, no change', () => {
  const fixture = harness(createDck, {});
  assert.equal(fixture.m.handle(fixture.ws, 775, u8(2, 12)), true);
  assert.equal(fixture.packets.length, 0);
  assert.equal(fixture.r.dck, undefined);
});

// ---------- Giáng Long Thập Bát Chưởng ----------

test("S772 Gl18State is 31 bytes and reads back through the client's `xt`", () => {
  const fixture = harness(createGl18, {
    gl18: { grade: 12, lucky: 5, mix: [53008, 52002, 0, 0] },
    slots: [{ slot: 101, id: 2042, count: 9 }],
  });
  fixture.m.handle(fixture.ws, 766, u8(0));
  const peer = fixture.last(772);
  assert.equal(peer.b.length, 31);
  assert.deepEqual(read(peer, xt), {
    grade: 12,
    lucky: 5,
    unlock: 2,
    mainSkill: 88002,
    mix: [53008, 52002, 0, 0],
    ready: true,
    have: 9,
  });
});

test("C767 learn takes the row's `show`, spends copper and Bí Kíp Giáng Long, and refuses a skip", () => {
  const row = table.gl18[0];
  const skip = harness(createGl18, { slots: [{ slot: 100, id: 2042, count: 9 }] });
  skip.m.handle(skip.ws, 767, u8(2));
  assert.equal(read(skip.last(773), yt).status, 2);
  assert.equal(skip.text(), 'Không thể lĩnh ngộ vượt cấp thức này');
  const fixture = harness(createGl18, { slots: [{ slot: 100, id: 2042, count: 9 }], rolls: [0] });
  fixture.m.handle(fixture.ws, 767, u8(row.show));
  assert.deepEqual(read(fixture.last(773), yt), {
    manual: 1,
    op: 1,
    status: 1,
    lucky: 0,
    jiyuan: 0,
  });
  assert.equal(fixture.r.gl18.grade, 1);
  assert.equal(fixture.count(2042), 9 - row.itemCount);
  assert.equal(fixture.r.copper, 10_000_000 - row.copper);
  // notice-table 1920, $0 = the thức just learned.
  assert.equal(fixture.text(), 'Lĩnh ngộ [Hàng Long Hữu Hối] Thành công!');
  // A thức already learned: the page's own a.already (backstop, the page checks it itself).
  const copper = fixture.r.copper;
  fixture.m.handle(fixture.ws, 767, u8(row.show));
  assert.equal(read(fixture.last(773), yt).status, 2);
  assert.equal(fixture.text(), 'Đã lĩnh ngộ thức này');
  assert.equal(fixture.r.copper, copper);
});

test('Giáng Long without enough Bí Kíp: notice-table 68 wording, nothing spent', () => {
  const row = table.gl18[0];
  const fixture = harness(createGl18, {
    slots: [{ slot: 100, id: 2042, count: row.itemCount - 1 }],
  });
  fixture.m.handle(fixture.ws, 767, u8(row.show));
  assert.equal(read(fixture.last(773), yt).status, 2);
  assert.equal(fixture.text(), 'Số lượng [Bí Kíp Giáng Long] của bạn không đủ');
  assert.equal(fixture.r.copper, 10_000_000);
  assert.equal(fixture.count(2042), row.itemCount - 1);
  assert.equal(fixture.r.gl18.grade, 0);
});

test('a failed Giáng Long attempt adds ceil(luckyMax × ratio) chúc phúc; level 70 gate; copper gate', () => {
  const row = table.gl18[0];
  const fixture = harness(createGl18, { slots: [{ slot: 100, id: 2042, count: 9 }] });
  fixture.m.handle(fixture.ws, 767, u8(1));
  const step = Math.ceil(row.luckyMax * local.gl18.luckyPerFailRatio);
  assert.deepEqual(read(fixture.last(773), yt), {
    manual: 1,
    op: 1,
    status: 0,
    lucky: step,
    jiyuan: 0,
  });
  assert.equal(fixture.r.gl18.lucky, step);
  const low = harness(createGl18, { level: 69, slots: [{ slot: 100, id: 2042, count: 9 }] });
  low.m.handle(low.ws, 767, u8(1));
  assert.equal(read(low.last(773), yt).status, 2);
  // main.js Bi[] gl18 `low`, verbatim (no trailing period).
  assert.equal(
    low.text(),
    'Xin lỗi, chỉ có người chơi trên cấp 70 mới có thể luyện Giáng Long Thập Bát Chưởng',
  );
  const poor = harness(createGl18, { copper: 10, slots: [{ slot: 100, id: 2042, count: 9 }] });
  poor.m.handle(poor.ws, 767, u8(1));
  assert.equal(poor.text(), 'Không đủ đồng');
  assert.equal(poor.count(2042), 9);
});

test('the chưởng arrives at thức 6, moves to 88002 at 12 and 88003 at 18 keeping its slot, and slots open 1/2/3', () => {
  const fixture = harness(createGl18, {
    slots: [{ slot: 100, id: 2042, count: 999 }],
    rolls: Array(20).fill(0),
  });
  for (let index = 0; index < 5; index++) fixture.m.handle(fixture.ws, 767, u8(index + 1));
  assert.equal(fixture.r.known[88001], undefined);
  fixture.m.handle(fixture.ws, 767, u8(6));
  assert.deepEqual(fixture.r.known[88001], { level: 6, slot: 0 });
  assert.equal(read(fixture.last(772), xt).unlock, 1);
  fixture.r.known[88001].slot = 4;
  for (let index = 6; index < 12; index++) fixture.m.handle(fixture.ws, 767, u8(index + 1));
  assert.equal(fixture.r.known[88001], undefined);
  assert.deepEqual(fixture.r.known[88002], { level: 12, slot: 4 });
  assert.equal(read(fixture.last(772), xt).unlock, 2);
  for (let index = 12; index < 18; index++)
    fixture.m.handle(fixture.ws, 767, u8(createGl18.rows[index].show));
  assert.equal(fixture.r.gl18.grade, 18);
  assert.deepEqual(fixture.r.known[88003], { level: 18, slot: 4 });
  const state = read(fixture.last(772), xt);
  assert.equal(state.unlock, 3);
  assert.equal(state.mainSkill, 88003);
  fixture.m.handle(fixture.ws, 767, u8(18));
  assert.equal(read(fixture.last(773), yt).status, 2, 'all 18 learned');
  assert.equal(fixture.text(), 'Giáng Long Thập Bát Chưởng đạt cấp cao nhất!');
  // Stats are the row whose `show` is the learned count; skillGrade adds to every other skill.
  const top = table.gl18[17];
  assert.deepEqual(createGl18.add(fixture.r), [
    top.attack,
    top.defence,
    top.crit,
    top.dodge,
    top.hp,
    top.mp,
    top.sp,
  ]);
  fixture.r.known[53001] = { level: 3, slot: 0 };
  assert.equal(level(fixture.r, 53001), 3 + top.skillGrade);
  assert.equal(level(fixture.r, 88003), 18, 'the chưởng itself is not raised');
});

test('Gl18Mix: open slots only, only special.mixSkills the character learned, 0 clears, a held skill moves', () => {
  const known = {
    53008: { level: 5, slot: 0 },
    52002: { level: 5, slot: 0 },
    51013: { level: 9, slot: 0 },
  };
  const fixture = harness(createGl18, { known, gl18: { grade: 12, lucky: 0, mix: [0, 0, 0, 0] } });
  const mix = () => read(fixture.last(772), xt).mix;
  const notices = () => fixture.packets.filter((packet) => packet.id === 112).length;
  fixture.m.handle(fixture.ws, 768, mixBody(3, 53008));
  // A closed slot: no original text exists and the page never sends one, so only S772 answers.
  assert.equal(notices(), 0);
  assert.deepEqual(mix(), [0, 0, 0, 0]);
  fixture.m.handle(fixture.ws, 768, mixBody(1, 51013));
  assert.equal(
    fixture.text(),
    'Không thể kéo vào: Kỹ năng này không thể kết hợp với Giáng Long Thập Bát Chưởng',
  );
  fixture.m.handle(fixture.ws, 768, mixBody(1, 53010));
  assert.equal(fixture.text(), 'Bạn chưa học kỹ năng này!');
  fixture.m.handle(fixture.ws, 768, mixBody(1, 53008));
  fixture.m.handle(fixture.ws, 768, mixBody(2, 52002));
  assert.deepEqual(mix(), [53008, 52002, 0, 0]);
  // The page's drag swap: Mix(2, held-by-1) then Mix(1, old-of-2).
  fixture.m.handle(fixture.ws, 768, mixBody(2, 53008));
  fixture.m.handle(fixture.ws, 768, mixBody(1, 52002));
  assert.deepEqual(mix(), [52002, 53008, 0, 0]);
  fixture.m.handle(fixture.ws, 768, mixBody(1, 0));
  assert.deepEqual(mix(), [0, 53008, 0, 0]);
  assert.deepEqual(createGl18.mix(fixture.r, 88002), [53008]);
  assert.deepEqual(createGl18.mix(fixture.r, 88001), [], 'only the held tier carries the tổ hợp');
  // Dropping below thức 12 closes slot 2 and clears it.
  createGl18.set(fixture.r, { grade: 8 });
  assert.deepEqual(fixture.r.gl18.mix, [0, 0, 0, 0]);
});

test('S774 Look reads back through `vt` for both tabs', () => {
  const fixture = harness(createGl18, {});
  fixture.m.look(fixture.ws, {
    id: 33,
    name: 'Hồng Thất Công',
    gl18: { grade: 18, lucky: 0, mix: [53008, 53010, 53012, 0] },
  });
  assert.deepEqual(read(fixture.last(774), vt), {
    manual: 1,
    roleId: 33,
    name: 'Hồng Thất Công',
    grade: 18,
    flags: 0,
    mainSkill: 88003,
    mix: [53008, 53010, 53012, 0],
  });
  const fixture2 = harness(createDck, {});
  fixture2.m.look(fixture2.ws, {
    id: 34,
    name: 'Đạt Ma',
    dck: { grade: 6, lucky: 0, jiyuan: 0, bless: true },
  });
  assert.deepEqual(read(fixture2.last(774), vt), {
    manual: 2,
    roleId: 34,
    name: 'Đạt Ma',
    grade: 6,
    flags: 3,
    mainSkill: 0,
    mix: [0, 0, 0, 0],
  });
});

// ---------- in the game ----------

function game(role) {
  const packets = [];
  const world = new World({ enter: () => {}, leave: () => {} });
  const ws = {
    ready: true,
    role: {
      id: 100001,
      party: 1,
      head: 10,
      level: 100,
      scene: 20001,
      x: 90,
      y: 94,
      known: {},
      ...role,
    },
  };
  const group = require('../../src/gameplay/gameplay.cjs')({
    send: (_p, id, callback) => {
      const writer = new Writer();
      callback(writer);
      packets.push({ id, b: writer.bytes() });
    },
    save: () => {},
    world,
    clients: new Set([ws]),
  });
  group.init(ws.role);
  ws.entity = { id: 100001, scene: 20001, x: 90, y: 94, peer: ws };
  world.add(ws.entity);
  group.dummy(ws);
  group.runtime.random = () => 0;
  return { g: group, ws, packets, dummy: world.instance(20001).entities.get(500001) };
}

test('all three tabs show in the character sheet (S380) and the panel packets go through gameplay', () => {
  const fixture = game({});
  try {
    fixture.g.sheet(fixture.ws);
    const before = fixture.packets.filter((packet) => packet.id === 380).at(-1).b;
    const atk = (body) => body.readInt32BE(2 + 8 + 8 + 4 + 4 + 4 + 4);
    const hp = (body) => body.readInt32BE(2 + 8 + 8 + 4);
    fixture.ws.role.dck.grade = 12;
    fixture.ws.role.dugu.grade = 9;
    fixture.ws.role.gl18.grade = 18;
    fixture.g.sheet(fixture.ws);
    const after = fixture.packets.filter((packet) => packet.id === 380).at(-1).b;
    const definition = table.dichCanKinh[11],
      unit = table.dugu.reduce((total, value) => total + value.attack, 0),
      line = table.gl18[17];
    assert.equal(atk(after) - atk(before), definition.attack + unit + line.attack);
    assert.equal(
      hp(after) - hp(before),
      definition.hp + table.dugu.reduce((total, value) => total + value.hp, 0) + line.hp,
    );
    for (const [id, body, state2] of [
      [760, u8(0), 770],
      [762, u8(0), 771],
      [766, u8(0), 772],
    ]) {
      assert.equal(fixture.g.handle(fixture.ws, id, body), true);
      assert.ok(
        fixture.packets.some((packet) => packet.id === state2),
        'answered ' + state2,
      );
    }
  } finally {
    fixture.g.effects.close();
  }
});

test('a cast of the learned chưởng carries its tổ hợp skills through the skill pipeline', () => {
  const fixture = game({
    known: {
      88002: { level: 12, slot: 1 },
      53012: { level: 50, slot: 0 },
      52002: { level: 100, slot: 0 },
      53008: { level: 100, slot: 0 },
    },
    gl18: { grade: 12, lucky: 0, mix: [53012, 52002, 0, 0] },
  });
  try {
    const cast = Buffer.alloc(8);
    cast.writeInt32BE(88002);
    cast.writeUInt32BE(500001, 4);
    const hp = fixture.dummy.actor.hp;
    fixture.g.handle(fixture.ws, 200, cast);
    assert.ok(fixture.dummy.actor.hp < hp, 'the chưởng hits');
    assert.ok(fixture.g.effects.has(fixture.dummy, 53012), 'Ngũ Độc Kỳ Kinh rode the cast');
    assert.ok(fixture.g.effects.has(fixture.dummy, 52002), 'Hóa Công Đại Pháp rode the cast');
    // Đại Kim Cang Lực multiplies the hit when it is in a slot.
    const plain = game({
      known: { 88002: { level: 12, slot: 1 } },
      gl18: { grade: 12, lucky: 0, mix: [0, 0, 0, 0] },
    });
    const kim = game({
      known: { 88002: { level: 12, slot: 1 }, 53008: { level: 100, slot: 0 } },
      gl18: { grade: 12, lucky: 0, mix: [53008, 0, 0, 0] },
    });
    try {
      const hit = (x) => {
        const before = x.dummy.actor.hp;
        x.g.handle(x.ws, 200, cast);
        return before - x.dummy.actor.hp;
      };
      const strike = hit(plain),
        strike2 = hit(kim);
      assert.ok(strike2 > strike, `Kim Cang ${strike2} > plain ${strike}`);
    } finally {
      plain.g.effects.close();
      kim.g.effects.close();
    }
  } finally {
    fixture.g.effects.close();
  }
});

// S211 entry: i32 id · u16 level · u8 slot · u16 mpCost · u32 · u32 · u32 (after u8 party · u8 ·
// i32 mp · i32 maxMp · u8 count).
function mpCosts(body) {
  const out = {};
  let options = 1 + 1 + 4 + 4 + 1;
  for (let count = body[10]; count > 0; count--, options += 4 + 2 + 1 + 2 + 12)
    out[body.readInt32BE(options)] = body.readUInt16BE(options + 7);
  return out;
}

test("the chưởng's MP cost is the client's round(10 + depValue × level / 10), in S211 and in the charge", () => {
  const skills = require('../../data/combat/skills.json');
  const formula = (id, level) =>
    Math.round(10 + (skills.find((skill) => skill.id === id).depValue * level) / 10);
  assert.equal(formula(88001, 6), 16);
  assert.equal(formula(88001, 11), 21);
  assert.equal(formula(88002, 12), 106);
  assert.equal(formula(88002, 17), 146);
  assert.equal(formula(88003, 18), 1054);
  const fixture = game({
    known: { 88003: { level: 18, slot: 1 }, 50000: { level: 1, slot: 0 } },
    gl18: { grade: 18, lucky: 0, mix: [0, 0, 0, 0] },
  });
  try {
    fixture.g.state(fixture.ws);
    const costs = mpCosts(fixture.packets.filter((packet) => packet.id === 211).at(-1).b);
    assert.equal(costs[88003], 1054, 'tooltip');
    assert.equal(costs[50000], 0);
    const cast = Buffer.alloc(8);
    cast.writeInt32BE(88003);
    cast.writeUInt32BE(500001, 4);
    const combat = fixture.ws.role.combat;
    combat.mp = 1053;
    combat.mpAt = Date.now();
    const hp = fixture.dummy.actor.hp;
    fixture.g.handle(fixture.ws, 200, cast);
    assert.equal(fixture.dummy.actor.hp, hp, 'too little MP: no hit');
    assert.equal(combat.mp, 1053, 'nothing charged');
    combat.mp = 5000;
    combat.mpAt = Date.now();
    fixture.g.handle(fixture.ws, 200, cast);
    assert.ok(fixture.dummy.actor.hp < hp, 'the chưởng hits');
    assert.equal(combat.mp, 5000 - 1054, 'charged what the tooltip shows');
  } finally {
    fixture.g.effects.close();
  }
});
