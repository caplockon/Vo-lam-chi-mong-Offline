const { test } = require('node:test'),
  assert = require('node:assert/strict');
const { selectTargets } = require('../../src/combat/targets.cjs'),
  { World } = require('../../src/world/world.cjs'),
  { Writer } = require('../../src/network/codec.cjs');
test('area selection is caster centered, capped, same scene and alive; ordinary attacks remain single', () => {
  let caster = { scene: 1, x: 0, y: 0 },
    actors = Array.from({ length: 12 }, (_, i) => ({
      id: i + 1,
      hp: 100,
      x: i % 4,
      y: Math.floor(i / 4),
      entity: { scene: 1 },
    }));
  actors.push(
    { id: 30, hp: 0, x: 0, y: 0, entity: { scene: 1 } },
    { id: 31, hp: 1, x: 0, y: 0, entity: { scene: 2 } },
    { id: 32, hp: 1, x: 9, y: 0, entity: { scene: 1 } },
  );
  let primary = actors[4],
    def = { mode: 0, scope: 2, maxTargets: 8, range: 5 };
  let list = selectTargets(caster, primary, def, actors);
  assert.equal(list.length, 8);
  assert.equal(list[0], primary);
  assert.equal(new Set(list.map((definition) => definition.id)).size, 8);
  assert.ok(
    list.every(
      (definition) => definition.entity.scene === 1 && definition.hp > 0 && definition.x <= 5,
    ),
  );
  assert.deepEqual(selectTargets(caster, primary, { ...def, mode: 1 }, actors), [primary]);
});
test('one real area cast hits multiple observed monsters, charges MP once and sends one multi-target animation', () => {
  const packets = [],
    world = new World({ enter: () => {}, leave: () => {} }),
    ws = {
      ready: true,
      role: {
        id: 100001,
        party: 1,
        head: 10,
        level: 1,
        scene: 20001,
        x: 77,
        y: 27,
        known: { 51013: { level: 1, slot: 1 }, 53021: { level: 1, slot: 2 } },
      },
    };
  const grid = { solid: () => false };
  const game = require('../../src/gameplay/gameplay.cjs')({
    send: (peer, id, callback) => {
      let writer = new Writer();
      callback(writer);
      packets.push({ id, b: writer.bytes() });
    },
    save: () => {},
    world,
    clients: new Set([ws]),
    scenes: new Map([[20001, { id: 20001 }]]),
    collision: { maps: new Map([[20001, grid]]) },
    trainingDummy: false,
  });
  try {
    game.init(ws.role);
    ws.entity = { id: 100001, scene: 20001, x: 77, y: 27, peer: ws };
    world.add(ws.entity);
    game.dummy(ws);
    const all = [...world.instance(20001).entities.values()]
      .map((entity) => entity.actor)
      .filter(Boolean);
    const primary = all.find((definition) => definition.x === 77 && definition.y === 27);
    assert.ok(primary);
    const expected = selectTargets(
      ws.role,
      primary,
      require('../../data/combat/skills.json').find((definition) => definition.id === 51013),
      all,
    );
    assert.ok(expected.length >= 3);
    const before = new Map(all.map((definition) => [definition.id, definition.hp]));
    let cast = Buffer.alloc(8);
    cast.writeInt32BE(51013);
    cast.writeUInt32BE(primary.id, 4);
    game.handle(ws, 200, cast);
    const animations = packets.filter((packet) => packet.id === 214);
    assert.equal(animations.length, 1);
    assert.equal(animations[0].b[8], expected.length);
    const ids = Array.from({ length: expected.length }, (_, i) =>
      animations[0].b.readUInt32BE(9 + i * 6),
    );
    assert.deepEqual(
      ids,
      expected.map((definition) => definition.id),
    );
    assert.equal(ws.role.combat.mp, 490);
    assert.equal(packets.filter((packet) => packet.id === 213).length, 1);
    assert.ok(expected.every((definition) => definition.hp < before.get(definition.id)));
    assert.ok(
      all
        .filter((definition) => !ids.includes(definition.id))
        .every((definition) => definition.hp === before.get(definition.id)),
    );
    const hp = expected.map((definition) => definition.hp);
    game.handle(ws, 200, cast);
    assert.deepEqual(
      expected.map((definition) => definition.hp),
      hp,
    );
    ws.role.combat.castUntil = 0;
    ws.role.combat.cooldowns = {};
    cast.writeInt32BE(53021);
    game.runtime.random = () => 0;
    game.handle(ws, 200, cast);
    assert.ok(expected.every((definition) => game.effects.has(definition.entity, 53021)));
  } finally {
    game.effects.close();
    game.jump.close();
  }
});
