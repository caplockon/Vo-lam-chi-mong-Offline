// generateEquipment: a sect set of base gear (positions 1-12) at one tier, quality, star level and row mode.
const { test } = require('node:test'),
  assert = require('node:assert/strict');
const { generateEquipment } = require('../../src/gameplay/equipment/gear-generator.cjs');
const { ROWS_BY_QUALITY, rowMax, qualityRows } = require('../../src/catalog/gear-options.cjs');
const { TIERS } = require('../../src/catalog/gear-tiers.cjs');
const { defById } = require('../../src/gameplay/items/inventory/catalog.cjs');
const equip = require('../../src/gameplay/equipment/equip-upgrade.cjs');

const ROLE = { party: 1, sex: 0, level: 1 };
const PURPLE = 4;
const fixedRandom = (values) => {
  let i = 0;
  return () => values[i++ % values.length];
};

test('gives one fitting piece per base slot at the asked tier, whatever the role level', () => {
  const pieces = generateEquipment({ role: ROLE, quality: PURPLE, star: 0, limitGrade: 80 });
  assert.ok(pieces.length > 0);
  const positions = pieces.map((piece) => defById.get(piece.id).position);
  assert.equal(new Set(positions).size, positions.length, 'one piece per slot');
  for (const piece of pieces) {
    const definition = defById.get(piece.id);
    assert.equal(definition.limitGrade, 80);
    assert.ok(definition.position >= 1 && definition.position <= 12);
    assert.ok(!(definition.party > 0) || definition.party === ROLE.party, `${piece.id} sect`);
  }
});

test('sets quality, stars and full durability on every piece', () => {
  for (const piece of generateEquipment({ role: ROLE, quality: 5, star: 7, limitGrade: 60 })) {
    assert.equal(piece.count, 1);
    assert.equal(piece.quality, 5);
    assert.equal(equip.starLevel(piece), 7);
    assert.equal(piece.dur, piece.durMax);
  }
});

test('maximumRowAttribute gives the quality rows at their maximum', () => {
  for (const piece of generateEquipment({
    role: ROLE,
    quality: PURPLE,
    star: 0,
    limitGrade: 100,
    maximumRowAttribute: true,
  }))
    assert.deepEqual(piece.opts, qualityRows(defById.get(piece.id), PURPLE));
});

test('without maximumRowAttribute the rows are random but within the piece maximum', () => {
  const pieces = generateEquipment(
    { role: ROLE, quality: PURPLE, star: 0, limitGrade: 100, maximumRowAttribute: false },
    { random: fixedRandom([0.1, 0.5, 0.9, 0.3]) },
  );
  for (const piece of pieces) {
    const definition = defById.get(piece.id);
    assert.equal(piece.opts.length, ROWS_BY_QUALITY[PURPLE]);
    for (const row of piece.opts)
      assert.ok(row.val >= 1 && row.val <= rowMax(definition, row.type), JSON.stringify(row));
  }
  assert.ok(
    pieces.some((piece) =>
      piece.opts.some((row) => row.val < rowMax(defById.get(piece.id), row.type)),
    ),
    'not every row at its maximum',
  );
});

test('white gear carries no rows', () => {
  for (const piece of generateEquipment({ role: ROLE, quality: 1, star: 0, limitGrade: 20 }))
    assert.deepEqual(piece.opts, []);
});

test('every tier yields a set for each sect', () => {
  for (const limitGrade of TIERS)
    for (const party of [1, 2, 3, 4, 5, 6, 7, 8])
      assert.ok(
        generateEquipment({ role: { party, sex: 0 }, quality: 2, star: 0, limitGrade }).length > 0,
        `tier ${limitGrade}, party ${party}`,
      );
});

test('rejects inputs outside the allowed ranges', () => {
  const base = { role: ROLE, quality: PURPLE, star: 0, limitGrade: 40 };
  assert.throws(() => generateEquipment({ ...base, limitGrade: 50 }), RangeError);
  assert.throws(() => generateEquipment({ ...base, quality: 7 }), RangeError);
  assert.throws(() => generateEquipment({ ...base, quality: 1.5 }), RangeError);
  assert.throws(() => generateEquipment({ ...base, star: -1 }), RangeError);
  assert.throws(
    () => generateEquipment({ ...base, star: equip.cfg.strengthen.maxLevel + 1 }),
    RangeError,
  );
  assert.throws(() => generateEquipment({ ...base, role: null }), TypeError);
});
