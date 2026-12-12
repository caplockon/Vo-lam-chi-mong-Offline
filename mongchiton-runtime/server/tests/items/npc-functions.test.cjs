'use strict';
const { test } = require('node:test'),
  assert = require('node:assert/strict');
const merchants = require('../../src/gameplay/items/merchants.cjs');
const { Writer } = require('../../src/network/codec.cjs');
const scene = require('../../../resolved-data/scene/20002.json');

const FORGE_FUNCTION = 6;

// The S320 function list as {count, id, name, kind}, read back from the bytes writeShopRows wrote.
function functionRow(npc) {
  const bytes = new Writer();
  merchants.writeShopRows(bytes, npc);
  const body = bytes.bytes();
  if (body[0] === 0) return { count: 0 };
  const nameLength = body.readUInt16BE(5);
  return {
    count: body[0],
    id: body.readInt32BE(1),
    name: body.subarray(7, 7 + nameLength).toString('utf8'),
    kind: body[7 + nameLength],
  };
}

test('Phạm Xảo Tượng offers the forge window as an NPC function', () => {
  // Arrange
  const npc = scene.npcs.find((entry) => entry.id === 1709);

  // Act
  const row = functionRow(npc);

  // Assert
  assert.deepEqual(row, { count: 1, id: FORGE_FUNCTION, name: 'Cường hóa trang bị', kind: 0 });
});

test('only the Cường Hóa NPC of Tương Dương offers the forge window', () => {
  const offers = scene.npcs.filter((npc) => functionRow(npc).id === FORGE_FUNCTION);

  assert.deepEqual(
    offers.map((npc) => npc.id),
    [1709],
  );
});

const GEM_FUNCTION = 19; // equipment-packets.js NUMBERS5.Gem: the "Bảo thạch công nghệ" window

test('Hòa Trác offers the gem window as an NPC function', () => {
  // Arrange
  const npc = scene.npcs.find((entry) => entry.id === 1731);

  // Act
  const row = functionRow(npc);

  // Assert
  assert.deepEqual(row, { count: 1, id: GEM_FUNCTION, name: 'Công nghệ bảo thạch', kind: 0 });
});

test('only the Đá Quý NPC of Tương Dương offers the gem window', () => {
  const offers = scene.npcs.filter((npc) => functionRow(npc).id === GEM_FUNCTION);

  assert.deepEqual(
    offers.map((npc) => npc.id),
    [1731],
  );
});

// main/065-inlay-view.js: npc:function 20 opens the "Bùa hộ thân" make/upgrade window, 21 the
// Thần Long refine window. Both are served by gameplay/equipment/amulet.cjs on packet 1090.
const AMULET_FUNCTION = 20;
const THAN_LONG_FUNCTION = 21;

// Every S320 function row as {id, name, kind}.
function functionRows(npc) {
  const bytes = new Writer();
  merchants.writeShopRows(bytes, npc);
  const body = bytes.bytes();
  const rows = [];
  let at = 1;
  for (let index = 0; index < body[0]; index++) {
    const id = body.readInt32BE(at);
    const nameLength = body.readUInt16BE(at + 4);
    const name = body.subarray(at + 6, at + 6 + nameLength).toString('utf8');
    rows.push({ id, name, kind: body[at + 6 + nameLength] });
    at += 7 + nameLength;
  }
  assert.equal(at, body.length, 'no trailing bytes');
  return rows;
}

test('Thiên Trúc Tăng offers the amulet window and the Thần Long window', () => {
  // Arrange
  const npc = scene.npcs.find((entry) => entry.id === 1120);

  // Act
  const rows = functionRows(npc);

  // Assert
  assert.deepEqual(rows, [
    { id: AMULET_FUNCTION, name: 'Chế tạo & thăng cấp bùa', kind: 0 },
    { id: THAN_LONG_FUNCTION, name: 'Tinh luyện Thần Long', kind: 0 },
  ]);
});

test('only the Xá Lợi Phù NPC of Tương Dương offers the amulet windows', () => {
  const offers = scene.npcs.filter((npc) =>
    functionRows(npc).some((row) => row.id === AMULET_FUNCTION || row.id === THAN_LONG_FUNCTION),
  );

  assert.deepEqual(
    offers.map((npc) => npc.id),
    [1120],
  );
});
