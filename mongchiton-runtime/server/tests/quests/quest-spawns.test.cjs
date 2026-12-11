const { test } = require('node:test'),
  assert = require('node:assert/strict');
const create = require('../../src/gameplay/quests/quest-spawns.cjs');

const SCENE = 20001;
// A kill quest and a collect quest, both gated to SCENE.
const defs = [
  { id: 100, objectives: [{ kind: 1, id: 1000, need: 2, sceneId: SCENE }] },
  {
    id: 200,
    objectives: [
      { kind: 3, id: 9298, need: 3, sceneId: SCENE, drop: { monsters: [1030], chance: 0.6 } },
    ],
  },
];
const VERIFY = (cfgId) =>
  ({
    1000: { cfgId: 1000, name: 'Cáo Trắng', level: 5, model: 186, maxHp: 300 },
    1030: { cfgId: 1030, name: 'Hươu', level: 6, model: 255, maxHp: 500 },
  })[cfgId] || null;

function makeWorld() {
  const instances = new Map();
  const inst = (key) => {
    if (!instances.has(key)) instances.set(key, { entities: new Map() });
    return instances.get(key);
  };
  return {
    instances,
    add(entry) {
      const place = entry.place ?? entry.scene;
      inst(place).entities.set(entry.id, entry);
    },
    remove(entry) {
      const i = instances.get(entry.place ?? entry.scene);
      if (i && i.entities.get(entry.id) === entry) i.entities.delete(entry.id);
    },
  };
}
function setup(active = {}) {
  const dummies = new Map([[SCENE, new Map()]]);
  const grid = { w: 200, h: 200, solid: () => false };
  const world = makeWorld();
  const fixture = create({
    send: () => {},
    world,
    collision: { maps: new Map([[SCENE, grid]]) },
    save: () => {},
    actors: (key) => dummies.get(key),
    placeKey: (ws) => ws.role.scene,
    definitions: defs,
    verify: VERIFY,
    rewards: (row) => ({ ...row, exp: 100, copper: 10 }),
  });
  const role = {
    id: 7,
    scene: SCENE,
    x: 50,
    y: 50,
    inventory: { pages: 10, slots: [] },
    tasks: { active: active },
  };
  const ws = { ready: true, role, entity: { id: 7, scene: SCENE, x: 50, y: 50, peer: {} } };
  return { q: fixture, ws, role, dummies, world };
}
const liveQuestMobs = (dummies) =>
  [...dummies.get(SCENE).values()].filter((first) => first.questOwner);

test('a kill quest spawns its target monster next to the questing player, private to that player', () => {
  const { q: query, ws, dummies, world } = setup({ 100: { counts: [0] } });
  query.reconcile(ws);
  const mobs = liveQuestMobs(dummies);
  assert.equal(mobs.length, 1, 'one quest monster spawned');
  const mob = mobs[0];
  assert.equal(mob.cfgId, 1000);
  assert.equal(mob.name, 'Cáo Trắng');
  assert.equal(mob.model, 186);
  assert.equal(mob.hp, 300);
  assert.ok(mob.id >= 1_800_000_000 && mob.id <= 1_899_999_999, 'id in the quest-spawn range');
  assert.equal(
    mob.entity.private,
    ws.entity,
    'entity is private to the owner, so world.show hides it from others',
  );
  assert.ok(world.instances.get(SCENE).entities.has(mob.id), 'added to the world');
  assert.ok(Number.isInteger(mob.x) && Number.isInteger(mob.y), 'placed on a tile');
});

test('idempotent: reconciling again does not spawn a duplicate', () => {
  const { q: query, ws, dummies } = setup({ 100: { counts: [0] } });
  query.reconcile(ws);
  query.reconcile(ws);
  assert.equal(liveQuestMobs(dummies).length, 1);
});

test('no quest spawn when the target is already a normal monster on the scene', () => {
  const { q: query, ws, dummies } = setup({ 100: { counts: [0] } });
  dummies.get(SCENE).set(123, { id: 123, cfgId: 1000, x: 60, y: 60, hp: 300 }); // a normal spawn, no questOwner
  query.reconcile(ws);
  assert.equal(liveQuestMobs(dummies).length, 0, 'the normal monster satisfies the objective');
});

test('no quest spawn for a player who does not hold the quest', () => {
  const { q: query, ws, dummies } = setup({});
  query.reconcile(ws);
  assert.equal(liveQuestMobs(dummies).length, 0);
});

test('a collect quest spawns the named drop monster, and it is cleaned up once gathered', () => {
  const { q: query, ws, role, dummies, world } = setup({ 200: { counts: [0] } });
  query.reconcile(ws);
  const liveQuestMob = liveQuestMobs(dummies)[0];
  assert.equal(liveQuestMob.cfgId, 1030, 'spawns the collect drop source');
  // Gather enough of the collect item; the spawn is no longer wanted.
  role.inventory.slots.push({ id: 9298, slot: 100, count: 3 });
  query.reconcile(ws);
  assert.equal(liveQuestMobs(dummies).length, 0, 'despawned after the objective is satisfied');
  assert.ok(
    !world.instances.get(SCENE) || !world.instances.get(SCENE).entities.has(liveQuestMob.id),
    'removed from the world',
  );
});

test('kill objective completion and quest removal both clean up the spawn', () => {
  const { q: query, ws, role, dummies } = setup({ 100: { counts: [0] } });
  query.reconcile(ws);
  assert.equal(liveQuestMobs(dummies).length, 1);
  role.tasks.active[100].counts[0] = 2; // objective complete
  query.reconcile(ws);
  assert.equal(liveQuestMobs(dummies).length, 0, 'despawned when the kill count is met');
  // Re-accept, then abandon.
  role.tasks.active[100] = { counts: [0] };
  query.reconcile(ws);
  assert.equal(liveQuestMobs(dummies).length, 1);
  delete role.tasks.active[100];
  query.logout(ws);
  assert.equal(liveQuestMobs(dummies).length, 0, 'logout clears all spawns');
});

test('a target monster with no verified data is skipped, never invented', () => {
  const noData = [{ id: 300, objectives: [{ kind: 1, id: 4242, need: 1, sceneId: SCENE }] }];
  const dummies = new Map([[SCENE, new Map()]]);
  const world = makeWorld();
  const fixture = create({
    send: () => {},
    world,
    collision: { maps: new Map([[SCENE, { w: 200, h: 200, solid: () => false }]]) },
    save: () => {},
    actors: (key) => dummies.get(key),
    placeKey: (ws) => ws.role.scene,
    definitions: noData,
    verify: VERIFY,
    rewards: (row) => row,
  });
  const ws = {
    ready: true,
    role: {
      id: 7,
      scene: SCENE,
      x: 50,
      y: 50,
      inventory: { slots: [] },
      tasks: { active: { 300: { counts: [0] } } },
    },
    entity: { id: 7 },
  };
  fixture.reconcile(ws);
  assert.equal(
    [...dummies.get(SCENE).values()].length,
    0,
    'unverified cfgId 4242 is never spawned',
  );
});

test('DEFAULT_VERIFY falls back to the play.volamcm.com reference models for quest-only monsters', () => {
  const { DEFAULT_VERIFY } = create;
  // 1562 "Độc Hồ Thủ" is an elite quest target with no captured open-world data and no field spawn
  // anywhere, so without the fallback its quests could never be completed.
  const time = DEFAULT_VERIFY(1562);
  assert.ok(time, '1562 resolves through the volamcm reference-model fallback');
  assert.equal(time.modelSource, 'play.volamcm.com', 'provenance is recorded, not laundered');
  assert.ok(time.model > 0 && time.maxHp > 0, 'real model and HP come from the reference models');
  assert.ok(
    time.level > 1,
    'the level is taken from the quest that targets it, not a bare default',
  );
  // A genuinely unknown cfgId still resolves to nothing (the fallback does not invent monsters).
  assert.equal(DEFAULT_VERIFY(424242), null, 'an unknown cfgId is still never invented');
  // Every publisher quest kill-target must resolve, so none of the 507 is unfinishable.
  const defs = require('../../data/quests/tasks.json').filter(
    (definition) => definition.source === 'publisher',
  );
  for (const definition of defs)
    for (const objective of definition.objectives)
      if (objective.kind === 1)
        assert.ok(
          DEFAULT_VERIFY(objective.id),
          `publisher quest ${definition.id} kill target ${objective.id} must resolve`,
        );
});
