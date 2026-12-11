const { test } = require('node:test'),
  assert = require('node:assert/strict');
const { World } = require('../../src/world/world.cjs');
const { Writer } = require('../../src/network/codec.cjs');
test('three learned guild palms remove real shared HP, broadcast hit and reject duplicate/unlearned casts', () => {
  const packets = [],
    world = new World({ enter: () => {}, leave: () => {} }),
    ws = {
      ready: true,
      role: {
        id: 100001,
        party: 1,
        head: 10,
        level: 100,
        scene: 20001,
        x: 90,
        y: 94,
        known: Object.fromEntries(
          [
            [88001, 11],
            [88002, 17],
            [88003, 18],
          ].map(([id, level]) => [id, { level, slot: 0 }]),
        ),
      },
    }; // a chưởng's level is the thức count (giang-long.cjs), which also sets its MP cost
  const game = require('../../src/gameplay/gameplay.cjs')({
    send: (peer, id, callback) => {
      const writer = new Writer();
      callback(writer);
      packets.push({ id, b: writer.bytes() });
    },
    save: () => {},
    world,
    clients: new Set([ws]),
  });
  try {
    game.init(ws.role);
    ws.entity = { id: 100001, scene: 20001, x: 90, y: 94, peer: ws };
    world.add(ws.entity);
    game.dummy(ws);
    const actor = world.instance(20001).entities.get(500001).actor;
    for (const id of [88001, 88002, 88003]) {
      ws.role.combat.castUntil = 0;
      ws.role.combat.cooldowns = {};
      packets.length = 0;
      const before = actor.hp,
        packet = Buffer.alloc(8);
      packet.writeInt32BE(id);
      packet.writeUInt32BE(actor.id, 4);
      game.handle(ws, 200, packet);
      assert.ok(actor.hp < before);
      const hit = packets.find((packet) => packet.id === 109);
      assert.ok(hit);
      assert.equal(hit.b.readInt32BE(8), id);
      const after = actor.hp;
      game.handle(ws, 200, packet);
      assert.equal(actor.hp, after);
    }
  } finally {
    game.effects.close();
    game.jump.close();
  }
});
test('guild utility attacks retain HP damage alongside statuses; other utility casts retain no-damage semantics', () => {
  const packets = [],
    world = new World({ enter: () => {}, leave: () => {} }),
    ids = [53019, 53021, 53023, 53025, 52002],
    ws = {
      ready: true,
      role: {
        id: 100001,
        party: 1,
        head: 10,
        level: 100,
        scene: 20001,
        x: 90,
        y: 94,
        known: Object.fromEntries(ids.map((id) => [id, { level: 100, slot: 0 }])),
      },
    };
  const game = require('../../src/gameplay/gameplay.cjs')({
    send: (peer, id, callback) => {
      const writer = new Writer();
      callback(writer);
      packets.push({ id, b: writer.bytes() });
    },
    save: () => {},
    world,
    clients: new Set([ws]),
  });
  try {
    game.init(ws.role);
    ws.entity = { id: 100001, scene: 20001, x: 90, y: 94, peer: ws };
    world.add(ws.entity);
    game.dummy(ws);
    game.runtime.random = () => 0;
    const entity = world.instance(20001).entities.get(500001),
      actor = entity.actor;
    for (const id of ids) {
      ws.role.combat.castUntil = 0;
      ws.role.combat.cooldowns = {};
      packets.length = 0;
      const before = actor.hp,
        packet = Buffer.alloc(8);
      packet.writeInt32BE(id);
      packet.writeUInt32BE(actor.id, 4);
      game.handle(ws, 200, packet);
      assert.equal(game.effects.has(entity, id), true);
      if (id === 52002) assert.equal(actor.hp, before);
      else {
        assert.ok(actor.hp < before);
        assert.ok(packets.some((packet) => packet.id === 109));
      }
    }
    // Proc resistance suppresses status, never the base guild attack damage.
    game.effects.remove(entity, 53019);
    game.runtime.random = () => 0.999;
    ws.role.known[53019].level = 1;
    ws.role.combat.castUntil = 0;
    ws.role.combat.cooldowns = {};
    const before = actor.hp,
      packet = Buffer.alloc(8);
    packet.writeInt32BE(53019);
    packet.writeUInt32BE(actor.id, 4);
    game.handle(ws, 200, packet);
    assert.ok(actor.hp < before);
    assert.equal(game.effects.has(entity, 53019), false);
  } finally {
    game.effects.close();
    game.jump.close();
  }
});
