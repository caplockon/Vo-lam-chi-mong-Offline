// The publisher's full 507-quest table, integrated as the authoritative base catalog
// (server/data/quests/tasks.json) over the original. 4010 (the intro) stays first; the authored local chain
// (5000+/6000+) is kept beneath it. Quests whose kill/collect objectives name monsters that have no
// verified spawn here stay structurally valid but inert until that spawn data arrives — no spawns are
// invented (data-fidelity rule). This test pins the integration and classifies resolvable vs inert.
const { test } = require('node:test'),
  assert = require('node:assert/strict');
const fs = require('node:fs'),
  path = require('node:path');
const create = require('../../src/gameplay/quests/tasks.cjs'),
  { Writer } = require('../../src/network/codec.cjs');
const { serverContext, unresolved } = require('../../scripts/volamcm/volamcm-import-tasks.cjs');
const { DEFAULT_VERIFY } = require('../../src/gameplay/quests/quest-spawns.cjs');

const ROOT = path.join(__dirname, '../../..');
const defs = require('../../data/quests/tasks.json');
const publisher = defs.filter((definition) => definition.source === 'publisher');
const authored = defs.filter((definition) => definition.source === 'local');

test('the publisher 507-quest table is the base catalog, intro first, authored chain kept', () => {
  assert.ok(publisher.length >= 500, `expected the full publisher table, got ${publisher.length}`);
  assert.equal(defs[0].id, 4010, 'the intro 4010 is first');
  assert.equal(defs[0].source, 'publisher');
  // The authored local story chain and dailies survive beneath the publisher table, still marked local.
  assert.ok(
    authored.some((definition) => definition.id >= 5000 && definition.id < 6000),
    'authored story chain kept',
  );
  assert.ok(
    authored.some((definition) => definition.id >= 6000 && definition.id < 7000),
    'authored dailies kept',
  );
  // Whole catalog validates and every premise resolves inside it.
  assert.doesNotThrow(() => create.validate(defs));
  const ids = new Set(defs.map((definition) => definition.id));
  for (const definition of defs)
    if (definition.premise)
      assert.ok(
        ids.has(definition.premise),
        `quest ${definition.id} premise ${definition.premise} resolves`,
      );
  // No duplicate ids after the override.
  assert.equal(ids.size, defs.length, 'no duplicate quest ids');
});

test('publisher quests reference only real data; field-inert ones are still playable via quest-spawns', () => {
  const ctx = serverContext();
  let fieldResolvable = 0,
    fieldInert = 0;
  for (const definition of publisher) {
    const why = unresolved(definition, ctx);
    if (why.length === 0) fieldResolvable++;
    else {
      fieldInert++;
      // The only reason a publisher quest lacks a field spawn is an unspawned monster — never anything
      // worse (missing item, malformed row), which would be real data corruption.
      for (const result of why)
        assert.match(
          result,
          /not spawned/,
          `quest ${definition.id} inert for an unexpected reason: ${result}`,
        );
    }
  }
  assert.ok(
    fieldResolvable >= 180,
    `expected most entry quests field-resolvable, got ${fieldResolvable}`,
  );
  assert.equal(fieldResolvable + fieldInert, publisher.length);
  // Crucially, NO publisher quest is actually dead: every kill target resolves through quest-spawns'
  // default lookup (captured data + the play.volamcm.com reference-model fallback), so a field-inert
  // quest still spawns its monster next to the player on accept and can be completed.
  for (const definition of publisher)
    for (const objective of definition.objectives)
      if (objective.kind === 1)
        assert.ok(
          DEFAULT_VERIFY(objective.id),
          `quest ${definition.id} kill target ${objective.id} must be spawnable`,
        );
});

test('a resolvable publisher talk quest runs accept -> talk -> hand in over the tasks module', () => {
  const ctx = serverContext();
  const definition = publisher.find(
    (value) =>
      !value.premise &&
      value.objectives.length === 1 &&
      value.objectives[0].kind === 2 &&
      unresolved(value, ctx).length === 0,
  );
  assert.ok(definition, 'there is a premise-free, fully resolvable talk quest');
  const talk = definition.objectives[0];
  const sc = (id) =>
    JSON.parse(fs.readFileSync(path.join(ROOT, 'resolved-data', 'scene', id + '.json')));
  const scenes = new Map(
    [definition.acceptNpc.sceneId, definition.endNpc.sceneId, talk.sceneId].map((id) => [
      id,
      { npcs: sc(id).npcs },
    ]),
  );
  const role = {
    level: Math.max(definition.level, definition.endLevel),
    party: 1,
    scene: definition.acceptNpc.sceneId,
    x: definition.acceptNpc.x,
    y: definition.acceptNpc.y,
    copper: 0,
    exp: 0,
    inventory: { pages: 10, slots: [] },
    tasks: { active: {}, completed: {} },
  };
  const ws = { ready: true, role };
  const fixture = create({
    definitions: defs,
    send: () => {},
    save: () => {},
    scenes,
    reward: (role, entry, current) => {
      role.exp += entry;
      role.copper += current;
    },
    onChange: () => {},
    inventory: { grant: () => true, snapshot: () => {} },
  });
  const action = (npc, id) => new Writer().i32(npc).i32(id).bytes();
  fixture.handle(ws, 302, action(definition.acceptNpc.id, definition.id));
  assert.ok(role.tasks.active[definition.id], 'accepted');
  role.scene = talk.sceneId;
  role.x = talk.x;
  role.y = talk.y;
  fixture.handle(ws, 303, action(talk.id, definition.id));
  assert.equal(role.tasks.active[definition.id].counts[0], 1, 'talk objective done');
  role.scene = definition.endNpc.sceneId;
  role.x = definition.endNpc.x;
  role.y = definition.endNpc.y;
  fixture.handle(ws, 304, action(definition.endNpc.id, definition.id));
  assert.ok(role.tasks.completed[definition.id], 'handed in');
  assert.equal(role.exp, definition.exp, 'exp reward granted');
});
