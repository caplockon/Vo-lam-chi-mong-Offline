// server/data/items/original-items.json is generated from the captured client tables and is meant
// to be concatenated into inventory.cjs's `defs`. These tests guard the three things a splice
// can get wrong: duplicate ids, an accidental collision with the existing catalog, and a row
// that claims to cover a captured id but does not.
const { test } = require('node:test'),
  assert = require('node:assert/strict');
const file = require('../../data/items/original-items.json');
const catalog = require('../../src/gameplay/items/inventory.cjs').itemDefinitions;
const weapon = require('../../../resolved-data/client-data/weapon.json');
const wedding = require('../../../resolved-data/client-data/wedding.json');
const prestige = require('../../../resolved-data/client-data/prestige.json');
const mentor = require('../../../resolved-data/client-data/mentor.json');
const { Writer } = require('../../src/network/codec.cjs');

const items = file.items;
// mentor.json#shop sells 2001-2005; inventory.cjs's local starter gear squats on the first
// three. The originals win, so these three ids collide on purpose — see PROTOCOL-SU-DO.md.
const REPLACES = [2001, 2002, 2003];
// Already catalogued from original-mall.json / mount-items.json, so deliberately not repeated.
const ALREADY = [1201, 1227, 9104, 9105, 9141, 9142, 2007];
const ids = new Set(items.map((item) => item.id));
const unique = (list) => [...new Set(list)];

test('the file documents its own provenance and is shaped for a flat concat', () => {
  assert.equal(typeof file.source, 'string');
  assert.ok(file.source.length > 500, 'field-by-field provenance, not a one-liner');
  for (const table of ['weapon.json', 'wedding.json', 'prestige.json', 'mentor.json'])
    assert.ok(file.source.includes(table), table + ' is credited');
  assert.ok(/sampled|SAMPLED/.test(file.source), 'the local balance is called out');
  assert.ok(Array.isArray(items) && items.length > 0);
  for (const item of items) {
    assert.equal(typeof item.id, 'number', JSON.stringify(item));
    assert.ok(Number.isInteger(item.id) && item.id > 0);
    assert.equal(typeof item.name, 'string');
    assert.ok(item.name.length > 0 && item.name.trim() === item.name, item.name);
    assert.ok(Number.isInteger(item.icon) && item.icon > 0, 'icon ' + item.id);
    assert.ok(Number.isInteger(item.iconBig ?? item.icon));
  }
});

test('every id is unique', () => {
  assert.equal(ids.size, items.length);
});

test('the 2001-2003 replacement is resolved: the originals own those ids', () => {
  // inventory.cjs splices this file in, so the catalog read here is the resolved one. The local
  // starter gear has moved to 900101-900103 and the mentor pills hold 2001-2003.
  for (const id of REPLACES) {
    const row = catalog.find((definition) => definition.id === id);
    assert.ok(row, id + ' missing from the catalog');
    assert.doesNotMatch(row.name, /\(local\)$/, id + ' is still the local starter gear');
    assert.ok(
      mentor.shop.some((result) => result.item === id),
      id + ' is a captured mentor row',
    );
    assert.equal(row.name, items.find((item) => item.id === id).name);
  }
  for (const [moved, to] of [
    [2001, 900101],
    [2002, 900102],
    [2003, 900103],
  ]) {
    const starter = catalog.find((definition) => definition.id === to);
    assert.ok(starter, to + ' missing: the starter piece displaced from ' + moved);
    assert.match(starter.name, /\(local\)$/);
    assert.equal(starter.kind, 2, to + ' should still be wearable gear');
  }
  // Every id is now defined exactly once across the whole catalog.
  const all = catalog.map((definition) => definition.id);
  assert.equal(new Set(all).size, all.length, 'duplicate id in the spliced catalog');
  // Nothing the catalog already covers is duplicated here.
  const existing = new Set(catalog.map((definition) => definition.id));
  for (const id of ALREADY) {
    assert.ok(existing.has(id), id + ' should already be catalogued');
    assert.equal(items.filter((item) => item.id === id).length, 0, id + ' must not be repeated');
  }
});

test('every gear row carries a valid equip position', () => {
  const gear = items.filter((item) => item.kind === 2);
  assert.ok(gear.length >= 24 + 12);
  for (const definition of gear) {
    assert.ok(
      Number.isInteger(definition.position) && definition.position > 0 && definition.position <= 24,
      'position ' + definition.id + ' = ' + definition.position,
    );
    assert.equal(definition.stack, 1, 'equipment does not stack: ' + definition.id);
  }
  // Non-equipment must not claim a position, or inventory.cjs's equip path would bite.
  for (const item of items.filter((item) => item.kind !== 2))
    assert.ok(!item.position, 'non-gear ' + item.id + ' must have no position');
  // The two weapon grant families are use items, not body slots.
  for (const row of [
    ...weapon.bow.map((result) => result.itemId),
    ...weapon.dongxiao.map((result) => result.itemId),
  ])
    assert.notEqual(items.find((item) => item.id === row).kind, 2);
});

test('every captured id the file claims to cover is present', () => {
  const expect = {
    'weapon.json#items': weapon.items.map((item) => item.id).filter((id) => !ALREADY.includes(id)),
    'weapon.json#arrows': weapon.arrows.map((arrow) => arrow.id),
    'weapon.json#bowSkills': weapon.bowSkills.map((bowSkill) => bowSkill.id),
    'weapon.json#bow': weapon.bow.map((result) => result.itemId),
    'weapon.json#dongxiao': unique(weapon.dongxiao.map((result) => result.itemId)),
    'wedding.json#items': wedding.items.map((item) => item.id),
    'prestige.json#shop': unique(prestige.shop.map((result) => result.item)),
    'mentor.json#shop': mentor.shop.map((result) => result.item),
  };
  for (const [table, list] of Object.entries(expect))
    for (const id of list) assert.ok(ids.has(id), table + ' id ' + id + ' is missing');
  assert.equal(expect['weapon.json#dongxiao'].length, 7, '28 grade rows, 7 item ids');
  assert.equal(expect['prestige.json#shop'].length, 18, '30 shop rows, 18 item ids');
  // Plus exactly one fully local row: the Cường Thân Dược the sư đồ ops hand out.
  const counted = new Set(Object.values(expect).flat());
  const extra = items.filter((item) => !counted.has(item.id)).map((item) => item.id);
  assert.deepEqual(extra, [900003]);
  assert.match(items.find((item) => item.id === 900003).name, /\(local\)/);
});

test('captured values are copied verbatim, not re-derived', () => {
  const find = (id) => items.find((item) => item.id === id);
  // Names and icons straight out of the tables.
  for (const row of weapon.arrows) {
    assert.equal(find(row.id).name, row.name);
    assert.equal(find(row.id).icon, row.icon);
  }
  for (const row of weapon.bowSkills) {
    assert.equal(find(row.id).name, row.bookName);
    assert.equal(find(row.id).icon, row.bookIcon);
  }
  for (const row of wedding.items) {
    const found = find(row.id);
    for (const key of ['name', 'position', 'attack', 'hp', 'mp', 'sp', 'icon', 'iconBig'])
      assert.equal(found[key], row[key], row.id + '.' + key);
  }
  for (const row of prestige.shop) {
    const found = find(row.item);
    assert.equal(found.name, row.name);
    assert.equal(found.icon, row.icon);
    assert.equal(found.iconBig, row.iconBig);
    // "(Trang bị cấp 40)" is in every equipment row's captured desc.
    if (found.kind === 2) assert.equal(found.limitGrade, 40);
  }
  for (const row of mentor.shop) {
    const found = find(row.item);
    assert.equal(found.name, row.name);
    assert.equal(found.icon, row.icon);
    assert.equal(found.iconBig, row.iconBig);
    // The shape mirrors the one captured sibling, original-mall 2007 "Lệnh Ân Sư". Read it from the
    // project catalog before the optional publisher layer, which overrides captured economy fields.
    const ansu = require('../../src/gameplay/items/inventory.cjs').coreDefinitions.find(
      (coreDefinition) => coreDefinition.id === 2007,
    );
    assert.equal(found.kind, ansu.kind);
    assert.equal(found.drugType, ansu.drugType, 'drugType 12 = grant exp');
    assert.ok(found.drugValue > 0);
  }
  // Bow and flute stats, model id and the captured client level gates.
  for (const row of weapon.bow) {
    const found = find(row.itemId);
    assert.equal(found.name, row.name);
    assert.equal(found.model, row.avatar);
    assert.equal(found.attack, row.atk);
    assert.equal(found.defence, row.def);
    assert.equal(found.hp, row.hp);
    assert.equal(found.limitGrade, 60, 'se.bow in chunk-X7RXBXQZ');
  }
  const seen = new Set();
  for (const row of weapon.dongxiao) {
    if (seen.has(row.itemId)) continue;
    seen.add(row.itemId);
    const found = find(row.itemId);
    assert.equal(found.name, row.name);
    assert.equal(found.model, row.avatar);
    assert.equal(found.attack, row.atk);
    assert.equal(found.mp, row.mp);
    assert.equal(found.limitGrade, weapon.props.xiaoLevel, 'props.xiaoLevel');
  }
});

test('every row survives the packet 240 definition writer', () => {
  // Mirrors `definitions()` in inventory.cjs field for field; an undefined required field
  // throws here instead of killing a live socket.
  for (const item of items) {
    const writer = new Writer();
    writer
      .i32(item.id)
      .u8(item.kind ?? 1)
      .u16(item.limitGrade ?? 1)
      .str(item.name)
      .u8(item.party || 0)
      .i32(item.position || 0);
    for (const key of ['attack', 'defence', 'crit', 'dodge']) writer.f64(item[key] || 0);
    writer
      .i32(item.attackSpeed || 0)
      .i32(item.moveSpeed || 0)
      .f64(item.hp || 0)
      .f64(item.mp || 0)
      .i32(item.sp || 0)
      .i32(item.icon)
      .i32(item.iconBig ?? item.icon)
      .i32(item.model || 0)
      .i32(item.coolingTime ?? 1000)
      .u8(item.publicType ?? 1)
      .i32(item.publicTime ?? 1000)
      .i32(item.stack || 99)
      .i32(item.buyPrice || 0)
      .i32(item.salePrice || 0)
      .u8(item.flags ?? (item.salePrice ? 3 : 0))
      .i32(item.durability || 0)
      .u16(item.drugType || 0)
      .i32(item.drugValue ?? item.value ?? 0);
    for (let i = 0; i < 7; i++) writer.i32(item.optMax?.[i] || 0);
    assert.ok(writer.bytes().length > 0);
  }
});

test('nothing here leaks into the NPC merchant shops', () => {
  // inventory.cjs's `shop()` offers any non-original def with a buyPrice, so a stray price
  // would put a wedding jade or a bow in the Tạp Hóa window.
  for (const item of items) {
    assert.ok(!item.buyPrice, item.id + ' must not be NPC-purchasable');
    assert.ok(!item.shopType, item.id + ' must not claim a merchant tab');
  }
});
