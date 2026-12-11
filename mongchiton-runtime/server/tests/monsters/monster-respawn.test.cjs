const { test } = require('node:test'),
  assert = require('node:assert/strict');
const { World } = require('../../src/world/world.cjs');
const { Writer } = require('../../src/network/codec.cjs');

test('respawn recreates a corpse evicted by the client and rewards each life once', (time) => {
  time.mock.timers.enable({ apis: ['setTimeout'] });
  const packets = [],
    cache = new Map();
  const send = (ws, id, callback) => {
    const writer = new Writer();
    callback(writer);
    packets.push({ ws, id, b: writer.bytes() });
  };
  const world = new World({
    enter: (ws, entry) => {
      send(ws, 103, (writer) => {
        writer.u16(1);
        entry.write?.(writer);
      });
      if (entry.actor) cache.set(ws, { id: entry.id, hp: entry.actor.hp });
    },
    leave: (ws, entry) => {
      send(ws, 104, (writer) => writer.u16(1).u32(entry.id));
      if (cache.get(ws)?.id === entry.id) cache.delete(ws);
    },
  });
  const ws = {
    ready: true,
    readyState: 1,
    role: { id: 100001, level: 1, party: 1, head: 10, scene: 20001, x: 90, y: 94 },
  };
  const clients = new Set([ws]);
  const game = require('../../src/gameplay/gameplay.cjs')({ send, clients, world, save: () => {} });
  try {
    game.init(ws.role);
    ws.entity = { id: ws.role.id, scene: 20001, x: 90, y: 94, peer: ws };
    world.add(ws.entity);
    game.dummy(ws);
    const monster = world.instance(20001).entities.get(500001),
      actor = monster.actor;
    actor.maxHp = actor.hp = 1;
    actor.exp = 10;
    actor.copper = 5;
    const packet = Buffer.alloc(4);
    packet.writeUInt32BE(actor.id);
    game.handle(ws, 6, packet);
    assert.equal(actor.hp, 0);
    assert.equal(ws.role.exp, 10);
    game.handle(ws, 6, packet);
    assert.equal(ws.role.exp, 10, 'dead target cannot reward twice');
    // Shipped client removes monster corpses after 3000 ms.
    time.mock.timers.tick(3000);
    cache.delete(ws);
    const late = { ready: true, role: { id: 100002, scene: 20001, x: 90, y: 94 } };
    clients.add(late);
    late.entity = { id: late.role.id, scene: 20001, x: 90, y: 94, peer: late };
    world.add(late.entity);
    assert.equal(cache.get(late).hp, 0);
    packets.length = 0;
    time.mock.timers.tick(2000);
    for (const peer of [ws, late]) {
      assert.equal(cache.get(peer)?.hp, 1, 'full spawn restores the client cache');
      const ids = packets.filter((packet) => packet.ws === peer).map((packet) => packet.id);
      assert.deepEqual(ids, [104, 103], 'remove stale corpse before full enter');
      assert.equal(peer.entity.visible.has(monster), true);
    }
    ws.role.combat.cooldowns = {};
    ws.role.combat.castUntil = 0;
    game.handle(ws, 6, packet);
    assert.equal(actor.hp, 0);
    assert.equal(ws.role.exp, 20);
    game.handle(ws, 6, packet);
    assert.equal(ws.role.exp, 20);
  } finally {
    game.effects.close();
    game.jump.close();
  }
});

test('casts and auto cannot damage a monster missing from the player AOI', () => {
  const ws = {
    ready: true,
    readyState: 1,
    role: { id: 100001, level: 1, party: 1, scene: 20001, x: 90, y: 94 },
  };
  const world = new World({ enter: () => {}, leave: () => {} }),
    packets = [];
  const game = require('../../src/gameplay/gameplay.cjs')({
    send: (peer, id, callback) => {
      const writer = new Writer();
      callback(writer);
      packets.push(id);
    },
    clients: new Set([ws]),
    world,
    save: () => {},
  });
  try {
    game.init(ws.role);
    ws.entity = { id: ws.role.id, scene: 20001, x: 90, y: 94, peer: ws };
    world.add(ws.entity);
    game.dummy(ws);
    const monster = world.instance(20001).entities.get(500001);
    ws.entity.visible.delete(monster);
    const hp = monster.actor.hp,
      packet = Buffer.alloc(4);
    packet.writeUInt32BE(monster.id);
    game.handle(ws, 6, packet);
    assert.equal(monster.actor.hp, hp);
    assert.equal(packets.includes(109), false);
    game.auto.handle(ws, 1121, Buffer.from([1]));
    game.auto.tick(ws);
    assert.equal(monster.actor.hp, hp);
    assert.equal(packets.includes(1134), false);
  } finally {
    game.effects.close();
    game.jump.close();
  }
});
