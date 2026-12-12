// The worn Hộ Thân Phù raises võ công levels: each embedded Xá Lợi adds its level to its own võ công,
// and a top-grade amulet adds thanLongAppend to all of them. The bonus counts in combat through
// skill-stats level(), and reaches the client as S1406 Append (character/skill-tree/1-track-view.js
// Append: u8 n · n × (i32 skill, u16 bonus)), which the skill icons show as "200+10". S211 keeps the
// learned level.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { level } = require('../../src/combat/skill-stats.cjs');
const amulet = require('../../src/gameplay/equipment/amulet.cjs');
const { World } = require('../../src/world/world.cjs');
const { Writer } = require('../../src/network/codec.cjs');

const THIEN_HOAN_CHUONG = 53023; // a võ công a Xá Lợi can carry, and a learnable skill
const OTHER_AMULET_SKILL = 53024;
const WORN = 13;
const S_STATE = 211,
  S_APPEND = 1406;
const amuletId = (grade) => amulet.AMULETS.find((entry) => entry.grade === grade).id;
const topRelic = amulet.RELICS.at(-1);

// A role that knows Thiên Hoan Chưởng at 200 and wears a Hộ Thân Phù of `grade` at `slot`.
function roleWith({ grade = 2, slot = WORN, relics = [], known } = {}) {
  return {
    level: 200,
    known: known || { [THIEN_HOAN_CHUONG]: { level: 200, slot: 0 } },
    amulet: { luck: 0 },
    inventory: { pages: 1, slots: [{ slot, id: amuletId(grade), count: 1, amuletRelics: relics }] },
  };
}
const relicOn = (skill, relicLevel = topRelic.grade) => [
  { id: topRelic.id, skill, level: relicLevel },
];

test("an embedded Xá Lợi adds its level to its võ công's level", () => {
  const role = roleWith({ relics: relicOn(THIEN_HOAN_CHUONG, 10) });

  assert.equal(level(role, THIEN_HOAN_CHUONG), 210);
});

test('the bonus needs the amulet worn and the võ công learned', () => {
  const inBag = roleWith({ slot: 100, relics: relicOn(THIEN_HOAN_CHUONG, 10) });
  const unlearned = roleWith({ relics: relicOn(OTHER_AMULET_SKILL, 10) });

  assert.equal(level(inBag, THIEN_HOAN_CHUONG), 200, 'an amulet in the bag gives nothing');
  assert.equal(level(unlearned, OTHER_AMULET_SKILL), 0, 'a Xá Lợi does not teach a võ công');
});

// The client's tooltip (main/065-inlay-view.js buildSlots): a Thần Long-tier amulet gives "Tất cả võ
// công +" thanLongAppend (15), and Truyền Thuyết - Thần Long Phù (113701) thanLongLegendAppend (20) more.
test('a worn Thần Long Phù adds thanLongAppend to every amulet võ công', () => {
  const thanLong = roleWith({ grade: 6 });
  const below = roleWith({ grade: 5 });

  assert.equal(amuletId(6), 113601);
  assert.equal(level(thanLong, THIEN_HOAN_CHUONG), 200 + 15);
  assert.equal(level(below, THIEN_HOAN_CHUONG), 200, 'a Thánh Long Phù gives no all-võ-công bonus');
});

test('the Truyền Thuyết - Thần Long Phù adds thanLongLegendAppend on top', () => {
  const legend = roleWith({ grade: 7 });

  assert.equal(amuletId(7), 113701);
  assert.equal(level(legend, THIEN_HOAN_CHUONG), 200 + 15 + 20);
});

// The whole gameplay, as kungfu.test.cjs builds it, to read what state() sends.
function game(role) {
  const packets = [];
  const world = new World({ enter: () => {}, leave: () => {} });
  const ws = {
    ready: true,
    role: { id: 100001, party: 1, head: 10, scene: 20001, x: 90, y: 94, ...role },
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
  return {
    g: group,
    ws,
    last: (id) => packets.filter((packet) => packet.id === id).at(-1)?.b,
    count: (id) => packets.filter((packet) => packet.id === id).length,
  };
}
const readAppend = (body) => {
  const out = {};
  for (let at = 1, n = body[0]; n > 0; n--, at += 6)
    out[body.readInt32BE(at)] = body.readUInt16BE(at + 4);
  assert.equal(1 + body[0] * 6, body.length, 'the whole body read');
  return out;
};
// S211: u8 party · u8 · i32 mp · i32 maxMp · u8 n · n × (i32 id · u16 level · u8 · u16 · 3 × u32).
const readLevels = (body) => {
  const out = {};
  for (let at = 11, n = body[10]; n > 0; n--, at += 4 + 2 + 1 + 2 + 12)
    out[body.readInt32BE(at)] = body.readUInt16BE(at + 4);
  return out;
};

test('the skill packets show the learned level plus the amulet bonus as "200+10"', () => {
  // Arrange
  const fixture = game(roleWith({ relics: relicOn(THIEN_HOAN_CHUONG, 10) }));

  try {
    // Act
    fixture.g.state(fixture.ws);

    // Assert
    assert.equal(readLevels(fixture.last(S_STATE))[THIEN_HOAN_CHUONG], 200, 'S211 keeps the base');
    assert.equal(readAppend(fixture.last(S_APPEND))[THIEN_HOAN_CHUONG], 10, 'S1406 the bonus');
  } finally {
    fixture.g.effects.close();
  }
});

test('taking the amulet off clears the bonus on the next state', () => {
  // Arrange
  const fixture = game(roleWith({ relics: relicOn(THIEN_HOAN_CHUONG, 10) }));

  try {
    fixture.g.state(fixture.ws);

    // Act
    fixture.ws.role.inventory.slots[0].slot = 100;
    fixture.g.state(fixture.ws);

    // Assert
    assert.deepEqual(readAppend(fixture.last(S_APPEND)), {});
  } finally {
    fixture.g.effects.close();
  }
});

test('wearing the amulet sends the new bonus with the next character sheet', () => {
  // Arrange: logged in with the amulet in the bag, so no bonus yet
  const fixture = game(roleWith({ slot: 100, relics: relicOn(THIEN_HOAN_CHUONG, 10) }));

  try {
    fixture.g.state(fixture.ws);
    const before = fixture.count(S_APPEND);

    // Act: inventory.cjs equips it and calls sheet(), twice in a row
    fixture.ws.role.inventory.slots[0].slot = WORN;
    fixture.g.sheet(fixture.ws);
    fixture.g.sheet(fixture.ws);

    // Assert
    assert.equal(fixture.count(S_APPEND), before + 1, 'sent once, only on the change');
    assert.equal(readAppend(fixture.last(S_APPEND))[THIEN_HOAN_CHUONG], 10);
  } finally {
    fixture.g.effects.close();
  }
});
