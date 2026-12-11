// Per-band and per-boss drop tables (server/data/items/drop-tables.json), layered on the generic
// drop-rules.json pools by server/src/gameplay/items/drops.cjs. Pure-module tests, no spawning.
const { test } = require('node:test'),
  assert = require('node:assert/strict');
const createDrops = require('../../src/gameplay/items/drops.cjs');
const createInventory = require('../../src/gameplay/items/inventory.cjs');
const { World } = require('../../src/world/world.cjs');
const rules = require('../../data/items/drop-rules.json');
const tables = require('../../data/items/drop-tables.json');
const monsters = require('../../../resolved-data/original-monsters.json');

const defs = new Map(
  createInventory.itemDefinitions.map((itemDefinition) => [itemDefinition.id, itemDefinition]),
);
const original = new Set(
  [
    ...require('../../../resolved-data/original-mall.json').items,
    ...require('../../data/items/original-items.json').items,
  ].map((definition) => definition.id),
);
const genericIds = new Set(rules.pools.flatMap((pool) => pool.items.map((i) => i.id)));

// A pure drops instance with a scripted RNG: `queue` feeds each random() in order, then `rest`.
function drops({ queue = [], rest = 0.99 } = {}) {
  return createDrops({
    send: () => {},
    world: { add() {}, remove() {}, instances: new Map() },
    save() {},
    notice() {},
    random: () => (queue.length ? queue.shift() : rest),
    now: () => 1,
    grant: () => true,
  });
}

test('every band and boss-bonus entry is a real, level-appropriate catalog item, marked local', () => {
  assert.match(tables.source, /LOCAL/);
  const check = (entry, maxLevel, where) => {
    assert.ok(original.has(entry.id), `${where} ${entry.id} comes from captured data`);
    assert.ok(entry.id < 900000 || entry.id > 999999, `${where} ${entry.id} is not a local id`);
    assert.equal(
      defs.get(entry.id)?.name,
      entry.name,
      `${where} ${entry.id} matches the catalog name`,
    );
    assert.ok(
      (entry.minLevel || 0) <= maxLevel,
      `${where} ${entry.id} min ${entry.minLevel || 0} fits level <= ${maxLevel}`,
    );
  };
  for (const band of tables.bands)
    for (const pool of band.pools)
      for (const item of pool.items) check(item, band.maxLevel, band.name);
  // Boss bonus is gated only by the boss level; its ceiling is the top band's maxLevel.
  const top = Math.max(...tables.bands.map((band) => band.maxLevel));
  for (const pool of tables.boss.bonus)
    for (const item of pool.items) check(item, top, 'boss-bonus');
});

test("a monster's cfgId picks its captured level band; guards and unknowns get none", () => {
  const level = new Map();
  for (const list of Object.values(monsters.scenes))
    for (const message of list) level.set(message.cfgId, message.level);
  const dropped = drops();
  for (const band of tables.bands)
    for (const cfg of band.cfgIds) {
      assert.equal(dropped.bandFor({ cfgId: cfg })?.name, band.name, `cfg ${cfg} -> ${band.name}`);
      const skillLevel = level.get(cfg);
      if (skillLevel !== undefined)
        assert.ok(
          skillLevel >= band.minLevel && skillLevel <= band.maxLevel,
          `cfg ${cfg} level ${skillLevel} fits ${band.name} ${band.minLevel}-${band.maxLevel}`,
        );
    }
  assert.equal(dropped.bandFor({ cfgId: 2456 }), undefined, 'a guard is in no band');
  assert.equal(dropped.bandFor({ cfgId: 999999 }), undefined, 'an unknown monster is in no band');
  // Every band's zone names are the real captured scene names.
  const world = new Map(
    require('../../../resolved-data/world.json').scenes.map((scene) => [scene.id, scene.name]),
  );
  for (const band of tables.bands)
    assert.deepEqual(
      band.zoneNames,
      band.zones.map((zone) => world.get(zone)),
    );
});

test("drops match the monster's level band: a band item drops only from its own band", () => {
  const bandB = tables.bands.find((band) => band.name === 'Sơ Nhập');
  // Force the generic pools to miss and the band-B drug pool to hit: it yields its own cultivation pill.
  const got = drops({ queue: [0.9, 0.9, 0.9, 0, 0, 0, 0.9, 0.9] }).roll(
    { cfgId: 1050, level: 12 },
    { party: 1 },
  );
  assert.deepEqual(
    got.map((definition) => definition.itemId),
    [2001],
    'Sơ Tu Đơn, the band-B pill, dropped',
  );
  // Sơ Tu Đơn (2001) is exclusive to band B: it is in no other band, nor the generic pools.
  const owners = tables.bands.filter((band) =>
    band.pools.some((pool) => pool.items.some((i) => i.id === 2001)),
  );
  assert.deepEqual(
    owners.map((owner) => owner.name),
    ['Sơ Nhập'],
  );
  assert.equal(genericIds.has(2001), false);
  // Flooding a band-B monster never yields a foreign band's loot.
  const allowed = new Set([
    ...genericIds,
    ...bandB.pools.flatMap((pool) => pool.items.map((i) => i.id)),
    -1,
  ]);
  for (const definition of drops({ rest: 0 }).roll({ cfgId: 1070, level: 16 }, { party: 1 }))
    assert.ok(allowed.has(definition.itemId), `${definition.itemId} is generic or band-B`);
});

test('a type-2 boss drops more, and pulls band + bonus loot a same-level normal does not', () => {
  // Kiếm Đồng Tử (1280): a type-2 boss at level 30 in Tuyệt Tình Cốc (band Cao Cấp).
  const boss = drops({ rest: 0 });
  assert.ok(boss.isBoss({ cfgId: 1280 }), '1280 is a boss');
  const bossLoot = boss.roll({ cfgId: 1280, level: 30 }, { party: 1 });
  assert.equal(bossLoot.length, rules.boss.maxPerKill, 'a boss fills its larger cap');
  const normal = drops({ rest: 0 }).roll({ cfgId: 1240, level: 32 }, { party: 1 }); // Gấu Xám, normal, same band
  assert.equal(normal.length, rules.normal.maxPerKill);
  assert.ok(normal.length < bossLoot.length, 'a boss drops more than a normal');
  // "Better": at least one drop is band/bonus loot (not a generic-pool item).
  assert.ok(
    bossLoot.some((definition) => definition.itemId !== -1 && !genericIds.has(definition.itemId)),
    'boss loot reaches the band/bonus pools',
  );
  // Only catalog ids (or money) ever appear.
  for (const definition of [...bossLoot, ...normal])
    assert.ok(
      definition.itemId === -1 || defs.has(definition.itemId),
      `${definition.itemId} is a catalog id`,
    );
});

test('guards and the training dummy drop nothing; a banded monster drops', () => {
  const world = new World({ enter() {}, leave() {} });
  const inv = createInventory({ send() {}, save() {}, self() {}, sheet() {} });
  const drops = createDrops({
    send() {},
    world,
    save() {},
    notice() {},
    random: () => 0,
    now: () => 1,
    grant: (role, id, count) => inv.grant(role, id, count),
  });
  const ws = { ready: true, role: { id: 1, party: 1, level: 30, scene: 20005, x: 10, y: 10 } };
  inv.init(ws.role);
  ws.entity = { id: 1, scene: 20005, x: 10, y: 10, peer: ws };
  world.add(ws.entity);
  const mon = (over) => ({
    id: 10,
    cfgId: 1280,
    level: 30,
    exp: 100,
    x: 10,
    y: 10,
    entity: { scene: 20005 },
    ...over,
  });
  assert.deepEqual(drops.killed(ws, mon({ cfgId: 2456 })), [], 'guard 2456 drops nothing');
  assert.deepEqual(drops.killed(ws, mon({ cfgId: 2457 })), [], 'guard 2457 drops nothing');
  assert.ok(drops.killed(ws, mon()).length > 0, 'a boss monster drops');
});
