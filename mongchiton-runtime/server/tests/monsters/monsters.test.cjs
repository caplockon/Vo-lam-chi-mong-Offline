const { test } = require('node:test'),
  assert = require('node:assert/strict');
const fs = require('node:fs');
const { World } = require('../../src/world/world.cjs');
const { CollisionMaps } = require('../../src/world/collision.cjs');
const { Writer } = require('../../src/network/codec.cjs');
const { reward, requiredExp } = require('../../src/gameplay/character/progression.cjs');
test('EXP carries over multiple levels and respects level cap', () => {
  const role = { level: 1, exp: 90, free: 10, copper: 0 };
  assert.equal(reward(role, requiredExp(1) + requiredExp(2) + 10, 20), 2);
  assert.equal(role.level, 3);
  assert.equal(role.exp, 100);
  assert.equal(role.free, 20);
  assert.equal(role.copper, 20);
  role.level = 200;
  reward(role, 1e9, 0);
  assert.equal(role.level, 200);
  assert.equal(role.exp, requiredExp(200));
});
test('only original monsters spawn with correct resources; kills reward once and update level packets', () => {
  const scenes = new Map(
    fs.readdirSync('resolved-data/scene').map((file) => {
      const parsed = JSON.parse(fs.readFileSync('resolved-data/scene/' + file));
      return [parsed.id, parsed];
    }),
  );
  const collision = new CollisionMaps(scenes, 'resolved-data/map'),
    world = new World({ enter: () => {}, leave: () => {} }),
    packets = [];
  const ws = {
    ready: true,
    role: { id: 100001, level: 1, exp: 90, party: 1, head: 10, scene: 20001, x: 85, y: 92 },
  };
  const game = require('../../src/gameplay/gameplay.cjs')({
    send: (peer, id, callback) => {
      const writer = new Writer();
      callback(writer);
      packets.push({ id, b: writer.bytes() });
    },
    clients: new Set([ws]),
    world,
    collision,
    scenes,
    save: () => {},
  });
  try {
    game.init(ws.role);
    const original = require('../../../resolved-data/original-monsters.json');
    for (const [id] of scenes) {
      if (!collision.maps.has(id)) continue;
      game.dummy({ role: { scene: id } });
      const mobs = [...world.instance(id).entities.values()].filter((entity) => entity.actor);
      assert.equal(
        mobs.length,
        require('../../src/gameplay/monsters/monsters.cjs').spawns(id, collision.maps.get(id))
          .length,
      );
      for (const mob of mobs) {
        assert.equal(collision.maps.get(id).solid(mob.x, mob.y), false);
        const reference = require('../../../resolved-data/volamcm/monster-models.json')[
          mob.actor.cfgId
        ];
        assert.ok(
          Object.values(original.scenes)
            .flat()
            .some(
              (row) =>
                row.cfgId === mob.actor.cfgId &&
                row.model === mob.actor.model &&
                row.name === mob.actor.name,
            ) ||
            (reference?.avatarId === mob.actor.model && reference?.name === mob.actor.name),
        );
        if (mob.actor.placement === 'reference-pack')
          assert.ok(
            require('../../../resolved-data/volamcm/monster-points.json')[id].some(
              (peer) => peer.monsterId === mob.actor.cfgId,
            ),
          );
        if (mob.actor.placement === 'local-walkable')
          assert.ok(
            require('../../../resolved-data/original-monster-spots.json').spots.some(
              (spot) =>
                spot.sceneID === id &&
                spot.monsterID === mob.actor.cfgId &&
                spot.monsterName === mob.actor.name,
            ),
          );
        const writer = new Writer();
        mob.write(writer);
        const bytes = writer.bytes(),
          offset = 7 + Buffer.byteLength(mob.actor.name);
        assert.equal(bytes.readInt32BE(offset), mob.actor.cfgId);
        assert.equal(bytes.readInt32BE(offset + 4), mob.actor.model);
        assert.notEqual(mob.actor.model, 143);
        const spot = require('../../../resolved-data/original-monster-spots.json').spots.find(
          (spot) => spot.sceneID === id && spot.monsterID === mob.actor.cfgId,
        );
        if (spot)
          assert.ok(
            mobs.filter((other) => other.actor.cfgId === mob.actor.cfgId).length <= spot.count,
          );
      }
    }
    assert.ok(
      [...world.instance(20002).entities.values()].every(
        (entity) => entity.actor.name.endsWith('Vệ') && !entity.actor.exp,
      ),
      'Tương Dương has only original guards with no farming rewards',
    );
    assert.equal(
      world.instance(20001).entities.has(500001),
      false,
      'no invented training NPC in original map',
    );
    const mob = [...world.instance(20001).entities.values()].find((entity) => entity.actor.exp);
    ws.role.x = mob.x;
    ws.role.y = mob.y;
    ws.entity = { id: ws.role.id, scene: 20001, x: mob.x, y: mob.y, peer: ws };
    world.add(ws.entity);
    const count = world.instance(20001).entities.size;
    game.dummy(ws);
    assert.equal(world.instance(20001).entities.size, count);
    const expected = {
      level: ws.role.level,
      exp: ws.role.exp,
      free: ws.role.free,
      copper: ws.role.copper,
    };
    reward(expected, mob.actor.exp, mob.actor.copper);
    mob.actor.hp = 1;
    const packet = Buffer.alloc(4);
    packet.writeUInt32BE(mob.id);
    game.handle(ws, 6, packet);
    assert.equal(mob.actor.hp, 0);
    assert.equal(ws.role.level, 2);
    assert.equal(ws.role.exp, expected.exp);
    assert.equal(ws.role.free, 15);
    const copper = ws.role.copper;
    game.handle(ws, 6, packet);
    assert.equal(ws.role.copper, copper);
    assert.ok(
      packets.some(
        (packet) =>
          packet.id === 113 &&
          packet.b.readUInt16BE() === 2 &&
          packet.b.readDoubleBE(10) === requiredExp(2),
      ),
    );
  } finally {
    game.effects.close();
    game.jump.close();
  }
});
test('catalog-backed packs use verified models and fill only declared original map membership', () => {
  const original = require('../../../resolved-data/original-monsters.json');
  const fs = require('node:fs'),
    { Grid } = require('../../src/world/collision.cjs'),
    { spawns } = require('../../src/gameplay/monsters/monsters.cjs');
  const scene = require('../../../resolved-data/scene/20173.json'),
    grid = new Grid(fs.readFileSync('resolved-data/map/' + scene.pathName + '.vmap'));
  const rows = spawns(scene.id, grid),
    spots = require('../../../resolved-data/original-monster-spots.json').spots.filter(
      (spot) => spot.sceneID === scene.id,
    );
  assert.equal(new Set(rows.map((row) => row.id)).size, rows.length);
  for (const spot of spots) {
    const template = Object.values(original.scenes)
      .flat()
      .find(
        (role) =>
          role.cfgId === spot.monsterID &&
          role.level === spot.level &&
          role.name === spot.monsterName,
      );
    if (!template) continue;
    const pack = rows.filter((row) => row.cfgId === spot.monsterID);
    assert.equal(pack.length, spot.count);
    assert.ok(
      pack.every((result) => result.model === template.model && !grid.solid(result.x, result.y)),
    );
  }
  assert.equal(spawns(20028, grid).length, 0, 'no random monsters in an undeclared safe interior');
});
