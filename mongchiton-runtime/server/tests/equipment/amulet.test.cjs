// Hộ Thân Phù (amulet.cjs): the four reply readers round-trip, acquire/advance/embed/reset/Thần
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
    amulet: { grade, legend: false, luck: 0, relics },
    inventory: { pages: 5, slots: slots.map((slot) => ({ ...slot })) },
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
  fixture.m.inlay(fixture.ws, 42);
  const inlay = readInlay(fixture.last(S_INLAY));
  assert.equal(inlay.slot, 42);
  assert.equal(inlay.max, rules.capacity[5]);
  assert.equal(inlay.relics.length, 2);
  assert.equal(inlay.relics[0].skill, create.SKILLS[0].id);
  // Query (op 4 place on a grade-5 amulet).
  fixture.send(query(KIND.AMULET, create.AMULETS[0].id, 0));
  const q = readQuery(fixture.last(S_QUERY));
  assert.equal(q.kind, KIND.AMULET);
  assert.equal(q.ok, true);
  assert.equal(q.need, rules.amuletAdvance.need['5']);
  assert.equal(q.cost, rules.amuletAdvance.copper['5']);
  // Perform emits a progress bar then a result, both at the reader's size.
  fixture.send(perform(KIND.AMULET, create.AMULETS[0].id, 0));
  assert.equal(readProgress(fixture.last(S_PROGRESS)).kind, KIND.AMULET);
  assert.equal(readResult(fixture.last(S_RESULT)).kind, KIND.AMULET);
});

test('acquire by using an amulet item equips it; a lesser one is refused', () => {
  const fixture = harness();
  assert.equal(fixture.m.use(fixture.ws, { id: create.AMULETS[2].id, count: 1 }), true); // grade 3
  assert.equal(fixture.role.amulet.grade, 3);
  const before = fixture.role.amulet.grade;
  fixture.m.use(fixture.ws, { id: create.AMULETS[0].id, count: 1 }); // grade 1, lower
  assert.equal(fixture.role.amulet.grade, before, 'a lower-grade amulet does not downgrade');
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
  fixture.send(perform(KIND.AMULET, create.AMULETS[0].id, 0));
  assert.equal(fixture.role.amulet.grade, 2, 'grade rose');
  assert.equal(fixture.count(MAT.tuLinhChau), 99 - need, 'material spent');
  assert.equal(fixture.role.copper, 1e9 - cost, 'copper spent');
  assert.equal(readResult(fixture.last(S_RESULT)).ok, true);
  // A guaranteed miss: luck grows, grade holds.
  const miss = harness({
    grade: 1,
    slots: [{ slot: 100, id: MAT.tuLinhChau, count: 99 }],
    rolls: [0.999999],
  });
  miss.send(perform(KIND.AMULET, create.AMULETS[0].id, 0));
  assert.equal(miss.role.amulet.grade, 1);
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
    new Writer()
      .u8(OP.EMBED)
      .i32(create.AMULETS[0].id)
      .i16(0)
      .i32(create.RELICS[0].id)
      .i16(100)
      .bytes(),
  );
  assert.equal(fixture.role.amulet.relics.length, 1, 'one Xá Lợi embedded');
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
    new Writer().u8(OP.REMOVE).i32(create.AMULETS[0].id).i16(0).u8(0).bytes(),
  );
  assert.equal(fixture.role.amulet.relics.length, 0);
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

test('Thần Long legendary needs grade 8 and five top Xá Lợi', () => {
  const five = Array.from({ length: 5 }, (_, i) => ({
    id: topRelic.id,
    skill: create.SKILLS[i].id,
    level: topRelic.grade,
  }));
  const fixture = harness({ grade: create.MAX_GRADE, relics: five });
  fixture.send(perform(KIND.THANLONG, create.AMULETS.at(-1).id, 0));
  assert.equal(fixture.role.amulet.legend, true);
  assert.equal(readResult(fixture.last(S_RESULT)).ok, true);
  // Too few relics → refused, no legend.
  const few = harness({ grade: create.MAX_GRADE, relics: five.slice(0, 4) });
  few.send(perform(KIND.THANLONG, create.AMULETS.at(-1).id, 0));
  assert.equal(few.role.amulet.legend, false);
});

test('the stat bonus reaches the [atk..pp] vector and scales with grade, relics and legend', () => {
  assert.deepEqual(
    create.add({ amulet: { grade: 0, legend: false, relics: [] } }),
    [0, 0, 0, 0, 0, 0, 0],
  );
  const perGrade = rules.stat.perGrade;
  assert.deepEqual(create.add({ amulet: { grade: 2, legend: false, relics: [] } }), [
    perGrade.atk * 2,
    perGrade.def * 2,
    perGrade.crit * 2,
    perGrade.dodge * 2,
    perGrade.hp * 2,
    perGrade.mp * 2,
    perGrade.pp * 2,
  ]);
  const withRelic = create.add({
    amulet: {
      grade: 2,
      legend: false,
      relics: [{ id: topRelic.id, skill: create.SKILLS[0].id, level: 10 }],
    },
  });
  assert.equal(
    withRelic[4],
    perGrade.hp * 2 + rules.stat.relicPerLevel.hp * 10,
    'a relic adds its per-level hp',
  );
  const legend = create.add({ amulet: { grade: create.MAX_GRADE, legend: true, relics: [] } });
  assert.equal(
    legend[0],
    perGrade.atk * create.MAX_GRADE + rules.stat.legend.atk,
    'the captured legend atk line',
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
  assert.equal(re.relics.length, 1);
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
            amulet: { grade: 3, legend: false, luck: 0, relics: [] },
            inventory: {
              pages: 1,
              cooldown: 0,
              originalCatalogVersion: 2,
              slots: [{ slot: 100, id: MAT.tuLinhChau, count: 50 }],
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
      ws.send(frame(C_REQ, new Writer().u8(OP.QUERY).i32(create.AMULETS[2].id).i16(0).bytes()));
      await until(() => of(messages, S_INLAY).length);
      const inlay = readInlay(of(messages, S_INLAY).at(-1).subarray(6));
      assert.equal(inlay.max, rules.capacity[3], 'capacity for grade 3');
      // op 4 place to preview advancing grade 3 → 4.
      ws.send(frame(C_REQ, query(KIND.AMULET, create.AMULETS[2].id, 0)));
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
