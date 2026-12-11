// Attribute rows (附加属性, instance `opts`): the client's type codes, rows per quality, row maximum.
const { test } = require('node:test'), assert = require('node:assert/strict');
const { ATTRIBUTES, ROWS_BY_QUALITY, qualityRows, rowMax, migrateAttributeTypes } = require('../src/data/gear-options.cjs');
const createInventory = require('../src/gameplay/inventory.cjs');
const equip = require('../src/gameplay/equip-upgrade.cjs');
const { TIERS, tierPieces } = require('../src/data/gear-tiers.cjs');

const defs = createInventory.itemDefinitions, byId = new Map(defs.map(d => [d.id, d]));
const row = (type, val) => ({ type, val });

test('attribute types are the ones the client draws (chunk-QG56HPWB, chunk-JDZN5XQZ rt)', () => {
  assert.deepEqual(equip.TYPE_STAT, { 1: 'atk', 2: 'def', 3: 'crit', 4: 'dodge', 7: 'hp', 8: 'mp', 9: 'pp' });
  assert.deepEqual(ATTRIBUTES.map(a => a.type), [1, 2, 3, 4, 7, 8, 9], 'in optMax order');
  for (const gem of Object.values(equip.cfg.gems.catalog)) assert.ok(equip.TYPE_STAT[gem.type], gem.name);
  for (const type of equip.cfg.reroll.types) assert.ok(equip.TYPE_STAT[type] && equip.cfg.reroll.valueByType[type]);
});

test('white has no row, blue 3, green 4, purple 5, gold 6, each at its maximum', () => {
  assert.deepEqual(ROWS_BY_QUALITY, { 0: 0, 1: 0, 2: 3, 3: 4, 4: 5, 5: 6, 6: 6 });
  for (const level of TIERS) for (const d of tierPieces(defs, level)) for (const [quality, count] of Object.entries(ROWS_BY_QUALITY)) {
    const rows = qualityRows(d, Number(quality));
    assert.equal(rows.length, count, `${d.name} quality ${quality}`);
    for (const o of rows) {
      const index = ATTRIBUTES.findIndex(a => a.type === o.type);
      assert.ok(o.val > 0 && o.val === d.optMax[index], `${d.name}: the tooltip shows the same maximum`);
    }
  }
  // The stat Danh vọng gear names for its slot: weapon attack, hat crit, cloak HP.
  assert.deepEqual([101411, 107401, 112401].map(id => qualityRows(byId.get(id), 4)[0].type), [1, 3, 7]);
});

test('a captured or original optMax is kept', () => {
  assert.deepEqual(byId.get(101111).optMax, [7, 0, 8, 0, 0, 15, 5]);
  assert.equal(rowMax(byId.get(101111), 1), 7);
});

test('rerolling a coloured piece keeps its row count, and no row exceeds the maximum', () => {
  for (const [id, quality, count] of [[101411, 4, 5], [103411, 5, 6], [101111, 2, 3]]) for (const random of [() => 0, () => 0.5, () => 0.999]) {
    const role = { level: 200, copper: 1e9, inventory: { pages: 1, slots: [{ slot: 1, id, count: 1, quality }, { slot: 100, id: equip.cfg.reroll.material, count: 9 }] } };
    const ws = { ready: true, role };
    const m = equip({ send: () => {}, save: () => {}, random });
    const body = Buffer.alloc(7); body.writeInt16BE(1, 0); body.writeInt32BE(equip.cfg.reroll.material, 2);
    m.handle(ws, 703, body);
    assert.equal(ws.equipReroll.opts.length, count);
    for (const o of ws.equipReroll.opts) assert.ok(o.val >= 1 && o.val <= rowMax(byId.get(id), o.type), `${id} type ${o.type}`);
  }
});

test('a save from before the fix keeps its HP, MP and stamina rows and gems', () => {
  const old = { slot: 1, id: 101411, count: 1, opts: [row(1, 5), row(5, 10), row(6, 11), row(7, 12)], gems: [{ id: 6102, type: 5, val: 200 }] };
  const fixed = migrateAttributeTypes(old, byId.get(101411));
  assert.deepEqual(fixed.opts, [row(1, 5), row(7, 10), row(8, 11), row(9, 12)]);
  assert.deepEqual(fixed.gems, [{ id: 6102, type: 7, val: 200 }]);
  assert.equal(old.opts[1].type, 5, 'the input is not changed');
  // Preset rows came from the original data and already used the client's codes.
  const def = byId.get(103111), preset = { slot: 3, id: 103111, count: 1, opts: def.presetOpts.map(o => ({ ...o })) };
  assert.deepEqual(migrateAttributeTypes(preset, def), preset);
  // Loading runs it once.
  const r = { inventory: { pages: 1, slots: [structuredClone(old)], originalCatalogVersion: 2 } };
  const inv = createInventory({ send: () => {}, save: () => {} });
  inv.init(r); inv.init(r);
  assert.deepEqual(r.inventory.slots[0].opts, fixed.opts);
});
