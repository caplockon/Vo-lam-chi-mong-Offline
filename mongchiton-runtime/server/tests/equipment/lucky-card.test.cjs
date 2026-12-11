// Thẻ may mắn / Bùa May Mắn (lucky-card.cjs). In build 7c1bebf98598 this is the 属性打造卡
// attribute-forging card, not a lucky draw. Its text: five lines of the same attribute become six.
// The lines are the item's `opts` that Tẩy luyện (equip-upgrade.cjs) rolls as {type, val}.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const create = require('../../src/gameplay/equipment/lucky-card.cjs');
const { Writer } = require('../../src/network/codec.cjs');
const { itemDefinitions } = require('../../src/gameplay/items/inventory.cjs');

const { C_FORGE, S_OPEN, S_RESULT, NEED_LINES, TARGET_LINES } = create.packets;
const CARD_ID = create.CARD_ID;
const EQUIP = itemDefinitions.find((itemDefinition) => itemDefinition.kind === 2); // a real equipment id
const CONSUMABLE = itemDefinitions.find(
  (itemDefinition) => itemDefinition.kind === 1 && itemDefinition.id !== CARD_ID,
);
const CARD = { slot: 101, id: CARD_ID, count: 2 };

function readResult(body) {
  return { ok: body.readUInt8(0) === 1, slot: body.readInt16BE(1) };
} // OG

function harness(slots = []) {
  const packets = [];
  let saves = 0;
  const role = {
    id: 1,
    name: 'LK',
    inventory: { pages: 2, slots: slots.map((slot) => ({ ...slot })) },
  };
  const fixture = create({
    send: (_ws, id, callback) => {
      const writer = new Writer();
      callback(writer);
      packets.push({ id, b: writer.bytes() });
    },
    save: () => saves++,
    inventory: { snapshot() {} },
    onChange() {},
  });
  return {
    m: fixture,
    ws: { ready: true, role },
    role,
    packets,
    saves: () => saves,
    last: (id) => packets.filter((packet) => packet.id === id).at(-1)?.b,
    text: () => {
      const packet = packets.filter((packet) => packet.id === 112).at(-1);
      return packet ? packet.b.subarray(3).toString() : '';
    },
    forge: (id, slot) =>
      fixture.handle({ ready: true, role }, C_FORGE, new Writer().i32(id).i16(slot).bytes()),
  };
}
const lines = (type, vals) => vals.map((val) => ({ type, val }));

test('Bùa May Mắn is a catalog item named by the client', () => {
  const def = itemDefinitions.find((itemDefinition) => itemDefinition.id === CARD_ID);
  assert.ok(def, 'the card has a catalog definition');
  assert.equal(def.name, 'Bùa May Mắn');
  assert.ok(def.buyPrice > 0, 'it can be bought');
});

test("the result reader round-trips at the client's size", () => {
  const fixture = harness([{ slot: 100, id: EQUIP.id, count: 1 }, CARD]);
  fixture.forge(EQUIP.id, 100);
  const body = fixture.last(S_RESULT);
  assert.equal(body.length, 3, 'u8 ok + i16 slot');
  assert.equal(readResult(body).slot, 100);
});

test('a non-equipment slot is rejected', () => {
  const fixture = harness([{ slot: 100, id: CONSUMABLE.id, count: 5 }, CARD]);
  fixture.forge(CONSUMABLE.id, 100);
  assert.equal(readResult(fixture.last(S_RESULT)).ok, false);
  assert.match(fixture.text(), /không phải trang bị/);
});

test('equipment without five lines of one type is refused and keeps the card', () => {
  const fixture = harness([
    { slot: 100, id: EQUIP.id, count: 1, opts: [...lines(1, [10, 20, 30, 40]), ...lines(2, [5])] },
    CARD,
  ]);
  fixture.forge(EQUIP.id, 100);
  assert.equal(readResult(fixture.last(S_RESULT)).ok, false);
  assert.match(fixture.text(), /5 dòng thuộc tính giống nhau/);
  assert.equal(
    fixture.role.inventory.slots.find((slot) => slot.id === CARD_ID).count,
    2,
    'no card spent',
  );
});

test('using the card opens the panel; other items are not claimed', () => {
  const fixture = harness();
  assert.equal(fixture.m.use(fixture.ws, { id: CARD_ID }), true);
  assert.equal(fixture.last(S_OPEN).length, 0, 'the open packet is empty');
  assert.equal(fixture.m.use(fixture.ws, { id: EQUIP.id }), false);
});

test('forgeable() matches lines by attribute type', () => {
  assert.equal(
    create.forgeable({ opts: lines(3, [10, 20, 30, 40, 50]) }),
    true,
    'five of one type, values differ',
  );
  assert.equal(
    create.forgeable({ opts: [...lines(3, [10, 20, 30, 40]), ...lines(4, [9])] }),
    false,
  );
  assert.equal(
    create.forgeable({ opts: lines(3, [1, 2, 3, 4, 5, 6]) }),
    false,
    'already six of one type',
  );
  assert.equal(
    create.forgeable({ opts: [1, 1, 1, 1, 1] }),
    true,
    'bare numbers count as their own type',
  );
  assert.equal(create.forgeable({ opts: [] }), false);
  assert.equal(create.forgeable({}), false);
});

test('five lines of one type forge to six at the best value, spending one card', () => {
  const fixture = harness([
    { slot: 100, id: EQUIP.id, count: 1, opts: lines(5, [100, 400, 250, 300, 150]) },
    CARD,
  ]);
  fixture.forge(EQUIP.id, 100);
  const item = fixture.role.inventory.slots.find((slot) => slot.slot === 100);
  assert.equal(readResult(fixture.last(S_RESULT)).ok, true);
  assert.equal(item.opts.length, TARGET_LINES);
  assert.ok(
    item.opts.every((option) => option.type === 5),
    'all six share the type',
  );
  assert.equal(Math.max(...item.opts.map((option) => option.val)), 400);
  assert.equal(
    item.opts.filter((option) => option.val === 400).length,
    2,
    'the new line takes the best value',
  );
  assert.equal(
    fixture.role.inventory.slots.find((slot) => slot.id === CARD_ID).count,
    1,
    'one card spent',
  );
  assert.match(fixture.text(), /thành công/i);
  assert.ok(fixture.saves() > 0);
});

test('without a card the forge is refused', () => {
  const fixture = harness([{ slot: 100, id: EQUIP.id, count: 1, opts: lines(5, [1, 2, 3, 4, 5]) }]);
  fixture.forge(EQUIP.id, 100);
  assert.equal(readResult(fixture.last(S_RESULT)).ok, false);
  assert.match(fixture.text(), /Bùa May Mắn/);
  assert.equal(
    fixture.role.inventory.slots.find((slot) => slot.slot === 100).opts.length,
    NEED_LINES,
    'the item is unchanged',
  );
});
