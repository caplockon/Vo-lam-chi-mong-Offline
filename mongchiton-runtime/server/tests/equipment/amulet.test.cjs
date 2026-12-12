// Hộ Thân Phù (amulet.cjs): the four reply readers round-trip, worn grade/advance/embed/reset/Thần
// Long happy paths, the stat bonus reaches the vector, state survives a save round trip, and every
// item id used is in the catalog. One spawning test opens the amulet over the wire.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const create = require('../../src/gameplay/equipment/amulet.cjs');
const { Writer } = require('../../src/network/codec.cjs');
const { itemDefinitions } = require('../../src/gameplay/items/inventory.cjs');
const rules = require('../../data/equipment/amulet-rules.json');

const { C_REQ, S_INLAY, S_QUERY, S_RESULT, S_PROGRESS, OP, KIND } = create.packets;
const MAT = rules.materials;
const topRelic = create.RELICS[create.RELICS.length - 1];
const WORN = 13; // the amulet's equipment position (item def position 13)
const PHUC_HO_PHU = 113101; // the grade-1 Hộ Thân Phù
// The client's tooltip "Có thể khảm Xá Lợi [$0]" fills in the amulet's grade (main/065-inlay-view.js
// buildSlots) for the Ghép grades 1-5; a Thần Long-tier amulet takes gems instead.
const slotsFor = (grade) => (grade <= 5 ? grade : 0); // the Thần Long tier (6-8) holds none
const amuletId = (grade) => create.AMULETS.find((amulet) => amulet.grade === grade).id;
// A Hộ Thân Phù item at `slot`, carrying its own embedded Xá Lợi.
const amuletItem = (grade, slot, relics = []) => ({
  slot,
  id: amuletId(grade),
  count: 1,
  amuletRelics: relics,
});
// A role wearing a Hộ Thân Phù of `grade` (none for 0), the way inventory.cjs equips it.
const wearing = (grade, { relics = [], ...amulet } = {}) => ({
  amulet: { luck: 0, ...amulet },
  inventory: { slots: grade > 0 ? [amuletItem(grade, WORN, relics)] : [] },
});

// Mirror of the client readers (chunk-JTNDPBHK n/_/s/c), so the test fails if the wire drifts.
class Reader {
  constructor(body) {
    this.b = body;
    this.o = 0;
  }
  u8() {
    return this.b.readUInt8(this.o++);
  }
  i16() {
    const value = this.b.readInt16BE(this.o);
    this.o += 2;
    return value;
  }
  i32() {
    const value = this.b.readInt32BE(this.o);
    this.o += 4;
    return value;
  }
}
function readInlay(body) {
  // n
  const reader = new Reader(body),
    out = { slot: reader.i16(), max: reader.u8(), relics: [] };
  for (let count = reader.u8(); count > 0; count--)
    out.relics.push({ id: reader.i32(), skill: reader.i32(), level: reader.u8() });
  assert.equal(reader.o, body.length, 'inlay reader consumed the whole body');
  return out;
}
function readQuery(body) {
  // _
  const reader = new Reader(body),
    out = { kind: reader.u8(), ok: reader.u8() === 1 };
  if (out.ok) {
    out.id = reader.i32();
    out.cost = reader.i32();
    out.need = reader.i32();
    out.rate = reader.i32() / 100;
    out.next = reader.i32();
    out.slot = reader.i16();
  }
  assert.equal(reader.o, body.length, 'query reader consumed the whole body');
  return out;
}
function readResult(body) {
  // s
  const reader = new Reader(body),
    out = { kind: reader.u8(), ok: reader.u8() === 1, slot: reader.i16() };
  assert.equal(reader.o, body.length, 'result reader consumed the whole body');
  return out;
}
function readProgress(body) {
  const reader = new Reader(body);
  return { kind: reader.u8(), ms: reader.i32() };
} // c

const query = (kind, id, slot) => new Writer().u8(OP.PLACE).u8(kind).i32(id).i16(slot).bytes();
const perform = (kind, id, slot, luck = 0) =>
  new Writer().u8(OP.PERFORM).u8(kind).i32(id).i16(slot).i16(luck).bytes();

function harness(opts = {}) {
  const { grade = 0, relics = [], slots = [], copper = 1e9, rolls = [] } = opts;
  const packets = [];
  let saves = 0,
    i = 0;
  const role = {
    id: 7,
    name: 'Hộ',
    level: 90,
    copper,
    amulet: { luck: 0 },
    inventory: {
      pages: 5,
      slots: [
        ...(grade > 0 ? [amuletItem(grade, WORN, relics)] : []),
        ...slots.map((slot) => ({ ...slot })),
      ],
    },
  };
  const inventory = {
    snapshot() {},
    grant(role, id, count) {
      const def = itemDefinitions.find((itemDefinition) => itemDefinition.id === id);
      if (!def) return false;
      if ((def.stack || 1) <= 1) {
        for (let key = 0; key < count; key++)
          role.inventory.slots.push({ slot: 100 + nextSlot(role), id, count: 1 });
        return true;
      }
      const stack = role.inventory.slots.find((item) => item.id === id && item.slot >= 100);
      if (stack) stack.count += count;
      else role.inventory.slots.push({ slot: 100 + nextSlot(role), id, count });
      return true;
    },
  };
  function nextSlot(role) {
    let state = 0;
    while (role.inventory.slots.some((item) => item.slot === 100 + state)) state++;
    return state;
  }
  const fixture = create({
    send: (_ws, id, callback) => {
      const writer = new Writer();
      callback(writer);
      packets.push({ id, b: writer.bytes() });
    },
    save: () => saves++,
    inventory,
    random: () => (i < rolls.length ? rolls[i++] : 0.999999),
  });
  const ws = { ready: true, role };
  return {
    m: fixture,
    ws,
    role,
    packets,
    inventory,
    saves: () => saves,
    last: (id) => packets.filter((packet) => packet.id === id).at(-1)?.b,
    count: (id) =>
      role.inventory.slots
        .filter((item) => item.id === id)
        .reduce((total, item) => total + (item.count || 0), 0),
    send: (body) => fixture.handle(ws, C_REQ, body),
    at: (slot) => role.inventory.slots.find((item) => item.slot === slot),
  };
}

test("reply readers round-trip at the client's sizes", () => {
  const fixture = harness({
    grade: 5,
    slots: [{ slot: 100, id: MAT.tuLinhChau, count: 99 }],
    relics: [
      { id: topRelic.id, skill: create.SKILLS[0].id, level: 10 },
      { id: create.RELICS[2].id, skill: create.SKILLS[1].id, level: 3 },
    ],
  });
  fixture.m.inlay(fixture.ws, WORN);
  const inlay = readInlay(fixture.last(S_INLAY));
  assert.equal(inlay.slot, WORN);
  assert.equal(inlay.max, slotsFor(5));
  assert.equal(inlay.relics.length, 2);
  assert.equal(inlay.relics[0].skill, create.SKILLS[0].id);
  // Query (op 4 place a grade-4 amulet from the bag; grade 5 is the top Ghép makes).
  fixture.role.inventory.slots.push({ slot: 101, id: amuletId(4), count: 1 });
  fixture.send(query(KIND.AMULET, amuletId(4), 101));
  const q = readQuery(fixture.last(S_QUERY));
  assert.equal(q.kind, KIND.AMULET);
  assert.equal(q.ok, true);
  assert.equal(q.need, rules.amuletAdvance.need['4']);
  assert.equal(q.cost, rules.amuletAdvance.copper['4']);
  assert.equal(q.next, amuletId(5));
  assert.equal(q.slot, 101);
  // Perform emits a progress bar then a result, both at the reader's size.
  fixture.send(perform(KIND.AMULET, amuletId(4), 101));
  assert.equal(readProgress(fixture.last(S_PROGRESS)).kind, KIND.AMULET);
  assert.equal(readResult(fixture.last(S_RESULT)).kind, KIND.AMULET);
});

test('the worn Hộ Thân Phù sets the grade; taking it off clears it', () => {
  const role = wearing(create.MAX_GRADE);
  assert.equal(create.init(role).grade, create.MAX_GRADE);
  role.inventory.slots[0].slot = 100; // back into the bag
  assert.equal(create.init(role).grade, 0, 'an amulet in the bag is not worn');
  assert.deepEqual(create.add(role), [0, 0, 0, 0, 0, 0, 0]);
});

test('a Phục Hổ Phù in the bag can be placed in the frame and upgraded', () => {
  // Arrange: no amulet worn, a grade-1 Phục Hổ Phù in bag slot 101.
  const fixture = harness({
    slots: [
      { slot: 100, id: MAT.tuLinhChau, count: 99 },
      { slot: 101, id: PHUC_HO_PHU, count: 1 },
    ],
    rolls: [0.0],
  });

  // Act
  fixture.send(query(KIND.AMULET, PHUC_HO_PHU, 101));
  const preview = readQuery(fixture.last(S_QUERY));
  fixture.send(perform(KIND.AMULET, PHUC_HO_PHU, 101));

  // Assert
  assert.equal(preview.ok, true, 'the frame accepts it');
  assert.equal(preview.need, rules.amuletAdvance.need['1']);
  assert.equal(preview.next, amuletId(2));
  assert.equal(preview.slot, 101);
  assert.equal(readResult(fixture.last(S_RESULT)).ok, true);
  assert.equal(fixture.at(101).id, amuletId(2), 'the bag item itself went up a grade');
  assert.equal(fixture.count(PHUC_HO_PHU), 0);
});

test('the frame refuses an empty slot, a mismatched id and a top-grade amulet', () => {
  const fixture = harness({
    grade: create.MAX_GRADE,
    slots: [{ slot: 101, id: PHUC_HO_PHU, count: 1 }],
  });
  for (const [id, slot] of [
    [PHUC_HO_PHU, 102], // nothing there
    [amuletId(2), 101], // the client named another item
    [amuletId(create.MAX_GRADE), WORN], // already the highest grade
  ]) {
    fixture.send(query(KIND.AMULET, id, slot));
    assert.equal(readQuery(fixture.last(S_QUERY)).ok, false, `place ${id}@${slot}`);
    fixture.send(perform(KIND.AMULET, id, slot));
    assert.equal(readResult(fixture.last(S_RESULT)).ok, false, `perform ${id}@${slot}`);
  }
  assert.equal(fixture.at(101).id, PHUC_HO_PHU, 'nothing changed');
});

test('advance happy path spends Tụ Linh Châu + copper and raises the grade; a miss banks luck', () => {
  const fixture = harness({
    grade: 1,
    copper: 1e9,
    slots: [{ slot: 100, id: MAT.tuLinhChau, count: 99 }],
    rolls: [0.0],
  });
  const need = rules.amuletAdvance.need['1'],
    cost = rules.amuletAdvance.copper['1'];
  fixture.send(perform(KIND.AMULET, amuletId(1), WORN));
  assert.equal(fixture.at(WORN).id, amuletId(2), 'the worn item went up a grade');
  assert.equal(create.init(fixture.role).grade, 2, 'grade rose');
  assert.equal(fixture.count(MAT.tuLinhChau), 99 - need, 'material spent');
  assert.equal(fixture.role.copper, 1e9 - cost, 'copper spent');
  assert.equal(readResult(fixture.last(S_RESULT)).ok, true);
  // A guaranteed miss: luck grows, grade holds.
  const miss = harness({
    grade: 1,
    slots: [{ slot: 100, id: MAT.tuLinhChau, count: 99 }],
    rolls: [0.999999],
  });
  miss.send(perform(KIND.AMULET, amuletId(1), WORN));
  assert.equal(miss.at(WORN).id, amuletId(1));
  assert.equal(create.init(miss.role).grade, 1);
  assert.equal(miss.role.amulet.luck, rules.amuletAdvance.luckGain);
  assert.equal(readResult(miss.last(S_RESULT)).ok, false);
});

test('embed a Xá Lợi into the worn amulet, then take it back', () => {
  const fixture = harness({
    grade: 5,
    slots: [{ slot: 100, id: create.RELICS[0].id, count: 1 }],
    rolls: [0.0],
  });
  fixture.m.handle(
    fixture.ws,
    C_REQ,
    new Writer().u8(OP.EMBED).i32(amuletId(5)).i16(WORN).i32(create.RELICS[0].id).i16(100).bytes(),
  );
  assert.equal(fixture.at(WORN).amuletRelics.length, 1, 'one Xá Lợi embedded');
  assert.equal(fixture.count(create.RELICS[0].id), 0, 'the relic item was consumed');
  const inlay = readInlay(fixture.last(S_INLAY));
  assert.equal(inlay.relics.length, 1);
  assert.ok(
    create.SKILLS.some((state) => state.id === inlay.relics[0].skill),
    'a real võ công id',
  );
  // Remove index 0 → the relic item returns to the bag.
  fixture.m.handle(
    fixture.ws,
    C_REQ,
    new Writer().u8(OP.REMOVE).i32(amuletId(5)).i16(WORN).u8(0).bytes(),
  );
  assert.equal(fixture.at(WORN).amuletRelics.length, 0);
  assert.equal(fixture.count(create.RELICS[0].id), 1, 'the relic came back');
});

test('relic reset rerolls the võ công type and advance raises the grade', () => {
  // Reset: a bag relic with a fixed starting skill; a success switches it.
  const reset = harness({
    grade: 1,
    slots: [
      { slot: 100, id: create.RELICS[0].id, count: 1, amuletSkill: create.SKILLS[0].id },
      { slot: 101, id: MAT.daTinhLuyen, count: 9 },
    ],
    rolls: [0.0, 0.0],
  });
  reset.send(perform(KIND.RESET, create.RELICS[0].id, 100, 0));
  const item = reset.role.inventory.slots.find((slot) => slot.slot === 100);
  assert.notEqual(item.amuletSkill, create.SKILLS[0].id, 'the type rerolled');
  assert.ok(create.SKILLS.some((state) => state.id === item.amuletSkill));
  assert.equal(reset.count(MAT.daTinhLuyen), 8, 'one Đá Tinh Luyện spent');
  // Advance a grade-1 relic to grade 2.
  const adv = harness({
    grade: 1,
    slots: [
      { slot: 100, id: create.RELICS[0].id, count: 1, amuletSkill: create.SKILLS[0].id },
      { slot: 101, id: MAT.tuLinhChau, count: 99 },
    ],
    rolls: [0.0],
  });
  adv.send(perform(KIND.RELIC, create.RELICS[0].id, 100, 0));
  assert.equal(adv.count(create.RELICS[1].id), 1, 'now holds a grade-2 Xá Lợi');
  assert.equal(adv.count(create.RELICS[0].id), 0, 'the grade-1 one is gone');
});

// The Thần Long recipe the client's window prints (ShenLongFuLianZiPanel#炼制所需材料): "Thánh Long
// Phù*1 đã khảm 5 Xá Lợi (Loại 10), Tụ Linh Châu*2888, Đồng*100000 vạn, Tỷ lệ thành công: 100%".
const THANH_LONG_PHU = 113501,
  THAN_LONG_PHU = 113601,
  RECIPE = { need: 2888, copper: 100000 * 10000 };
const fiveTop = Array.from({ length: 5 }, (_, i) => ({
  id: topRelic.id,
  skill: create.SKILLS[i].id,
  level: topRelic.grade,
}));
const thanLongBag = (relics = fiveTop, opts = {}) =>
  harness({
    copper: RECIPE.copper,
    slots: [
      { ...amuletItem(5, 101, relics) },
      { slot: 100, id: MAT.tuLinhChau, count: RECIPE.need },
    ],
    ...opts,
  });

test('Ghép stops at Thánh Long Phù: the highest Hộ Thân Phù it makes', () => {
  // Arrange
  const fixture = harness({
    slots: [amuletItem(5, 101), { slot: 100, id: MAT.tuLinhChau, count: 999 }],
  });

  // Act
  fixture.send(query(KIND.AMULET, THANH_LONG_PHU, 101));
  const preview = readQuery(fixture.last(S_QUERY));
  fixture.send(perform(KIND.AMULET, THANH_LONG_PHU, 101));

  // Assert
  assert.equal(amuletId(5), THANH_LONG_PHU);
  assert.equal(preview.ok, false, 'not offered');
  assert.equal(readResult(fixture.last(S_RESULT)).ok, false);
  assert.equal(fixture.at(101).id, THANH_LONG_PHU, 'still a Thánh Long Phù');
  assert.equal(fixture.count(MAT.tuLinhChau), 999, 'nothing spent');
});

test('the Thần Long window takes a Thánh Long Phù from the bag with five Xá Lợi loại 10', () => {
  // Arrange
  const fixture = thanLongBag();

  // Act
  fixture.send(query(KIND.THANLONG, THANH_LONG_PHU, 101));
  const preview = readQuery(fixture.last(S_QUERY));

  // Assert
  assert.equal(preview.ok, true);
  assert.deepEqual(
    [preview.need, preview.cost, preview.rate, preview.next, preview.slot],
    [RECIPE.need, RECIPE.copper, 100, THAN_LONG_PHU, 101],
  );
});

test('Thần Long turns that Thánh Long Phù into a Thần Long Phù and spends the recipe', () => {
  // Arrange
  const fixture = thanLongBag();

  // Act
  fixture.send(perform(KIND.THANLONG, THANH_LONG_PHU, 101));

  // Assert
  assert.equal(readResult(fixture.last(S_RESULT)).ok, true);
  assert.equal(fixture.at(101).id, THAN_LONG_PHU, 'the same item, now a Thần Long Phù');
  assert.equal(fixture.count(MAT.tuLinhChau), 0, '2888 Tụ Linh Châu spent');
  assert.equal(fixture.role.copper, 0, '100000 vạn đồng spent');
});

test('Thần Long refuses short recipes and anything but a Thánh Long Phù', () => {
  const weak = fiveTop.map((relic, i) => (i ? relic : { ...relic, level: 9 }));
  const cases = [
    ['four Xá Lợi', thanLongBag(fiveTop.slice(0, 4)), THANH_LONG_PHU, 101],
    ['a Xá Lợi below loại 10', thanLongBag(weak), THANH_LONG_PHU, 101],
    ['too little copper', thanLongBag(fiveTop, { copper: RECIPE.copper - 1 }), THANH_LONG_PHU, 101],
    ['a lower Hộ Thân Phù', harness({ slots: [amuletItem(4, 101, fiveTop)] }), amuletId(4), 101],
  ];
  for (const [why, fixture, id, slot] of cases) {
    fixture.send(perform(KIND.THANLONG, id, slot));
    assert.equal(readResult(fixture.last(S_RESULT)).ok, false, why);
    assert.equal(fixture.at(slot).id, id, `${why}: unchanged`);
  }
  // The preview refuses the same short recipe, so the client shows its "Thánh Long Phù khảm đủ 5
  // Xá Lợi (loại 10)…" notice.
  const four = thanLongBag(fiveTop.slice(0, 4));
  four.send(query(KIND.THANLONG, THANH_LONG_PHU, 101));
  assert.equal(readQuery(four.last(S_QUERY)).ok, false);
});

test('the stat bonus reaches the [atk..pp] vector and scales with grade, relics and Thần Long', () => {
  assert.deepEqual(create.add(wearing(0)), [0, 0, 0, 0, 0, 0, 0]);
  const perGrade = rules.stat.perGrade;
  assert.deepEqual(create.add(wearing(2)), [
    perGrade.atk * 2,
    perGrade.def * 2,
    perGrade.crit * 2,
    perGrade.dodge * 2,
    perGrade.hp * 2,
    perGrade.mp * 2,
    perGrade.pp * 2,
  ]);
  const withRelic = create.add(
    wearing(2, { relics: [{ id: topRelic.id, skill: create.SKILLS[0].id, level: 10 }] }),
  );
  assert.equal(
    withRelic[4],
    perGrade.hp * 2 + rules.stat.relicPerLevel.hp * 10,
    'a relic adds its per-level hp',
  );
  const thanLong = create.add(wearing(6)); // a worn Thần Long Phù
  assert.equal(
    thanLong[0],
    perGrade.atk * 6 + rules.stat.thanLong.atk,
    'the captured Thần Long Phù atk line',
  );
});

test('state survives a save round trip', () => {
  const fixture = harness({
    grade: 3,
    relics: [{ id: create.RELICS[1].id, skill: create.SKILLS[4].id, level: 2 }],
  });
  const copy = JSON.parse(JSON.stringify(fixture.role));
  const re = create.init(copy);
  assert.equal(re.grade, 3);
  assert.equal(copy.inventory.slots.find((item) => item.slot === WORN).amuletRelics.length, 1);
  assert.deepEqual(create.add(copy), create.add(fixture.role));
});

test('only catalog item ids are used', () => {
  const ids = new Set(itemDefinitions.map((itemDefinition) => itemDefinition.id));
  for (const first of create.AMULETS) assert.ok(ids.has(first.id), `amulet ${first.id} in catalog`);
  for (const result of create.RELICS)
    assert.ok(ids.has(result.id), `relic ${result.id} in catalog`);
  for (const id of Object.values(MAT)) assert.ok(ids.has(id), `material ${id} in catalog`);
});

// --- over the wire ---------------------------------------------------------
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const fs = require('node:fs/promises'),
  os = require('node:os'),
  path = require('node:path');
const { WebSocket } = require('ws');
const delay = (ms) => new Promise((role) => setTimeout(role, ms));
function frame(id, body) {
  const packet = Buffer.alloc(6 + body.length);
  packet.writeUInt16BE(packet.length);
  packet.writeInt32BE(id, 2);
  body.copy(packet, 6);
  return packet;
}
async function until(callback) {
  for (let i = 0; i < 300; i++) {
    if (callback()) return;
    await delay(10);
  }
  throw Error('Timed out waiting for packet');
}
const of = (list, id) => list.filter((body) => body.readInt32BE(2) === id);

test(
  'amulet over the wire: query the worn amulet and preview an advance',
  { timeout: 20000 },
  async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'mct-amulet-')),
      port = 42511,
      state = path.join(dir, 'state.json');
    await fs.writeFile(
      state,
      JSON.stringify({
        next: 2,
        roles: [
          {
            id: 1,
            account: 'am',
            name: 'AM',
            party: 1,
            head: 10,
            sex: 0,
            body: 158,
            level: 90,
            scene: 20001,
            x: 85,
            y: 92,
            copper: 1e8,
            amulet: { luck: 0, relics: [] },
            inventory: {
              pages: 1,
              cooldown: 0,
              originalCatalogVersion: 2,
              slots: [
                { slot: WORN, id: amuletId(3), count: 1 },
                { slot: 100, id: MAT.tuLinhChau, count: 50 },
              ],
            },
          },
        ],
      }),
    );
    const child = spawn(process.execPath, ['server/index.cjs'], {
      env: {
        ...process.env,
        OPEN_LOGIN: '1',
        MYSQL_URL: '',
        REDIS_URL: '',
        PORT: String(port),
        STATE_FILE: state,
        SAVE_INTERVAL_MS: '60000',
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let ws;
    try {
      await once(child.stdout, 'data');
      const { token } = await (
        await fetch(`http://127.0.0.1:${port}/api/login`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ account: 'am' }),
        })
      ).json();
      ws = new WebSocket(`ws://127.0.0.1:${port}/ws`);
      await once(ws, 'open');
      const messages = [];
      ws.on('message', (body) => messages.push(body));
      const hello = Buffer.alloc(8 + Buffer.byteLength(token));
      hello.writeUInt16BE(3);
      hello.writeUInt16BE(Buffer.byteLength(token), 2);
      hello.write(token, 4);
      hello.writeInt32BE(1, 4 + Buffer.byteLength(token));
      ws.send(frame(1, hello));
      await until(() => of(messages, 102).length);
      const ready = Buffer.alloc(4);
      ready.writeInt32BE(20001);
      ws.send(frame(2, ready));
      await until(() => of(messages, 380).length);
      // op 1 query the worn amulet → inlay (1091).
      ws.send(frame(C_REQ, new Writer().u8(OP.QUERY).i32(amuletId(3)).i16(WORN).bytes()));
      await until(() => of(messages, S_INLAY).length);
      const inlay = readInlay(of(messages, S_INLAY).at(-1).subarray(6));
      assert.equal(inlay.max, slotsFor(3), 'capacity for grade 3');
      // op 4 place to preview advancing grade 3 → 4.
      ws.send(frame(C_REQ, query(KIND.AMULET, amuletId(3), WORN)));
      await until(() => of(messages, S_QUERY).length);
      const q = readQuery(of(messages, S_QUERY).at(-1).subarray(6));
      assert.equal(q.ok, true);
      assert.equal(q.need, rules.amuletAdvance.need['3']);
    } finally {
      ws?.terminate();
      if (child.exitCode === null) {
        const exit = once(child, 'exit');
        child.kill('SIGKILL');
        await exit;
      }
      await fs.rm(dir, { recursive: true, force: true });
    }
  },
);

const embed = (amuletGrade, amuletSlot, relicId, relicSlot) =>
  new Writer()
    .u8(OP.EMBED)
    .i32(amuletId(amuletGrade))
    .i16(amuletSlot)
    .i32(relicId)
    .i16(relicSlot)
    .bytes();
const inlayQuery = (grade, slot) =>
  new Writer().u8(OP.QUERY).i32(amuletId(grade)).i16(slot).bytes();

test("the inlay window shows the opened amulet's own slots and Xá Lợi, not the worn one's", () => {
  // Arrange: a worn grade 5 with one Xá Lợi, a bare grade 8 and grade 1 in the bag.
  const worn = [{ id: topRelic.id, skill: create.SKILLS[0].id, level: topRelic.grade }];
  const fixture = harness({
    grade: 5,
    relics: worn,
    slots: [amuletItem(create.MAX_GRADE, 101), amuletItem(1, 102)],
  });
  const open = (grade, slot) => {
    fixture.send(inlayQuery(grade, slot));
    return readInlay(fixture.last(S_INLAY));
  };

  // Act
  const top = open(create.MAX_GRADE, 101),
    low = open(1, 102),
    own = open(5, WORN);

  // Assert
  assert.deepEqual([top.max, top.relics.length], [slotsFor(create.MAX_GRADE), 0]);
  assert.deepEqual([low.max, low.relics.length], [slotsFor(1), 0]);
  assert.deepEqual([own.max, own.relics.length], [slotsFor(5), 1]);
  assert.deepEqual(
    [top.slot, low.slot, own.slot],
    [101, 102, WORN],
    'each reply names the slot asked for',
  );
});

test("a Xá Lợi goes into the opened amulet, up to that amulet's own capacity", () => {
  // Arrange: wearing a grade 8; a grade-1 amulet in the bag (holds one) and two Xá Lợi.
  const fixture = harness({
    grade: create.MAX_GRADE,
    slots: [
      amuletItem(1, 102),
      { slot: 103, id: create.RELICS[0].id, count: 1, amuletSkill: create.SKILLS[0].id },
      { slot: 104, id: create.RELICS[1].id, count: 1, amuletSkill: create.SKILLS[1].id },
    ],
  });

  // Act
  fixture.send(embed(1, 102, create.RELICS[0].id, 103));
  fixture.send(embed(1, 102, create.RELICS[1].id, 104));

  // Assert
  assert.equal(fixture.at(102).amuletRelics.length, 1, 'the bag amulet got one');
  assert.equal(fixture.count(create.RELICS[1].id), 1, 'the second was refused and kept');
  assert.equal(fixture.at(WORN).amuletRelics.length, 0, 'the worn amulet is untouched');
});

test('embedded Xá Lợi stay on the amulet when it is upgraded', () => {
  // Arrange
  const relics = [{ id: topRelic.id, skill: create.SKILLS[0].id, level: topRelic.grade }];
  const fixture = harness({
    slots: [amuletItem(4, 101, relics), { slot: 100, id: MAT.tuLinhChau, count: 99 }],
    rolls: [0.0],
  });

  // Act
  fixture.send(perform(KIND.AMULET, amuletId(4), 101));
  fixture.send(inlayQuery(5, 101));

  // Assert
  assert.equal(fixture.at(101).id, amuletId(5));
  assert.deepEqual(readInlay(fixture.last(S_INLAY)).relics, relics);
});

test('Xá Lợi saved on the character move onto the worn amulet', () => {
  // Arrange: the earlier save shape kept the inlay on role.amulet.
  const relics = [{ id: topRelic.id, skill: create.SKILLS[0].id, level: topRelic.grade }];
  const role = wearing(3);
  role.amulet.relics = relics;

  // Act
  create.init(role);

  // Assert
  assert.deepEqual(role.inventory.slots[0].amuletRelics, relics);
  assert.equal('relics' in role.amulet, false);
});

test('admin wear puts a Hộ Thân Phù of the grade at slot 13, and grade 0 takes it off', () => {
  // Arrange: a worn grade 2 holding one Xá Lợi.
  const relics = [{ id: topRelic.id, skill: create.SKILLS[0].id, level: topRelic.grade }];
  const role = wearing(2, { relics });

  // Act
  const raised = create.wear(role, 5).grade;
  const worn = role.inventory.slots.filter((item) => item.slot === WORN);
  const removed = create.wear(role, 0).grade;

  // Assert
  assert.equal(raised, 5);
  assert.deepEqual(
    worn,
    [{ slot: WORN, id: amuletId(5), count: 1, amuletRelics: relics }],
    'replaced, not doubled, and the Xá Lợi kept',
  );
  assert.equal(removed, 0);
  assert.equal(role.inventory.slots.length, 0);
});

test("a Hộ Thân Phù holds as many Xá Lợi as the client's tooltip says: its grade, none for Thần Long", () => {
  // Arrange: a Thánh Long Phù (grade 5), whose tooltip reads "Có thể khảm Xá Lợi [5]".
  const thanhLongPhu = 113501;
  const fixture = harness({ slots: [{ slot: 101, id: thanhLongPhu, count: 1 }] });

  // Act
  const counts = create.AMULETS.map((amulet) => {
    fixture.role.inventory.slots = [{ slot: 101, id: amulet.id, count: 1 }];
    fixture.send(new Writer().u8(OP.QUERY).i32(amulet.id).i16(101).bytes());
    return readInlay(fixture.last(S_INLAY)).max;
  });

  // Assert
  assert.equal(amuletId(5), thanhLongPhu);
  assert.deepEqual(counts, [1, 2, 3, 4, 5, 0, 0, 0]);
});

// A Thần Long Phù holds no Xá Lợi: the five go into the recipe ("Thánh Long Phù*1 đã khảm 5 Xá Lợi"),
// and the client's tooltip offers "Có thể khảm Xá Lợi" only for the Ghép grades, listing gems instead
// for 113601 and 113701 (main/065-inlay-view.js buildSlots).
test('Thần Long consumes the five Xá Lợi of the Thánh Long Phù', () => {
  // Arrange
  const fixture = thanLongBag();

  // Act
  fixture.send(perform(KIND.THANLONG, THANH_LONG_PHU, 101));
  fixture.send(inlayQuery(6, 101));

  // Assert
  assert.equal(fixture.at(101).id, THAN_LONG_PHU);
  assert.deepEqual(fixture.at(101).amuletRelics ?? [], [], 'no Xá Lợi left on it');
  assert.equal(fixture.count(topRelic.id), 0, 'and none came back to the bag');
  assert.deepEqual(readInlay(fixture.last(S_INLAY)), { slot: 101, max: 0, relics: [] });
});

test('a Thần Long-tier amulet takes no Xá Lợi', () => {
  // Arrange
  const fixture = harness({
    grade: 6,
    slots: [{ slot: 103, id: topRelic.id, count: 1, amuletSkill: create.SKILLS[0].id }],
  });

  // Act
  fixture.send(embed(6, WORN, topRelic.id, 103));

  // Assert
  assert.deepEqual(fixture.at(WORN).amuletRelics ?? [], []);
  assert.equal(fixture.count(topRelic.id), 1, 'the Xá Lợi stays in the bag');
});

test('a Thần Long Phù made before this fix drops the Xá Lợi it still carries', () => {
  // Arrange: the earlier refine left the five on the item
  const role = wearing(6, { relics: fiveTop });

  // Act
  const stats = create.add(role);

  // Assert
  assert.deepEqual(role.inventory.slots[0].amuletRelics, []);
  assert.equal(stats[4], rules.stat.perGrade.hp * 6 + rules.stat.thanLong.hp, 'no Xá Lợi hp');
});
