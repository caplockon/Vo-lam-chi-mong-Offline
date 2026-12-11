const { test } = require('node:test'),
  assert = require('node:assert/strict');
const { World } = require('../../src/world/world.cjs');
const { Writer } = require('../../src/network/codec.cjs');
function setup() {
  const packets = [];
  const world = new World({ enter: () => {}, leave: () => {} });
  const ws = {
    ready: true,
    role: {
      id: 100001,
      party: 1,
      head: 10,
      level: 100,
      scene: 20001,
      x: 90,
      y: 94,
      known: {
        52002: { level: 100 },
        51013: { level: 1 },
        53012: { level: 50 },
        58002: { level: 1 },
        58001: { level: 1 },
        53019: { level: 100 },
      },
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
  game.init(ws.role);
  ws.entity = { id: 100001, scene: 20001, x: 90, y: 94, peer: ws };
  world.add(ws.entity);
  game.dummy(ws);
  game.runtime.random = () => 0;
  return { game, ws, world, packets, dummy: world.instance(20001).entities.get(500001) };
}
function cast(game, ws, id, target = 500001) {
  const packet = Buffer.alloc(8);
  packet.writeInt32BE(id);
  packet.writeUInt32BE(target, 4);
  game.handle(ws, 200, packet);
}
test('utility casts change status without fake HP damage; silence blocks casts but not movement lock', () => {
  const fixture = setup();
  try {
    const before = fixture.dummy.actor.hp;
    cast(fixture.game, fixture.ws, 52002);
    assert.ok(fixture.game.effects.has(fixture.dummy, 52002));
    assert.equal(fixture.dummy.actor.hp, before);
    assert.equal(
      fixture.packets.some((packet) => packet.id === 109),
      false,
    );
    fixture.game.runtime.emit(fixture.ws.role, fixture.ws.entity, 52002);
    fixture.ws.role.combat.castUntil = 0;
    fixture.ws.role.combat.cooldowns = {};
    const count = fixture.packets.length;
    cast(fixture.game, fixture.ws, 51013);
    assert.equal(fixture.packets.length, count);
    assert.equal(fixture.game.effects.blocked(fixture.ws.entity), false);
  } finally {
    fixture.game.effects.close();
  }
});
test('poison pulses update actual shared HP and late observers receive the same state', () => {
  const fixture = setup();
  let time = 1000,
    callbacks = [];
  fixture.game.effects.now = () => time;
  fixture.game.effects.schedule = (callback) => {
    callbacks.push(callback);
    return callbacks.length;
  };
  fixture.game.effects.cancel = () => {};
  try {
    cast(fixture.game, fixture.ws, 51013);
    assert.ok(fixture.game.effects.has(fixture.dummy, 53012));
    const hp = fixture.dummy.actor.hp;
    time = 2000;
    callbacks.at(-1)();
    assert.equal(hp - fixture.dummy.actor.hp, 4000000);
    const last = fixture.packets.filter((packet) => packet.id === 110).at(-1);
    assert.equal(last.b.readInt32BE(4), fixture.dummy.actor.hp);
    fixture.game.effects.snapshot(fixture.ws, fixture.dummy);
    assert.ok(fixture.packets.some((packet) => packet.id === 610));
  } finally {
    fixture.game.effects.close();
  }
});
test('vitality never grants free HP, berserk requires the approved 1000 MP', () => {
  const fixture = setup();
  try {
    fixture.ws.role.combat.hp = 500;
    cast(fixture.game, fixture.ws, 58002, 100001);
    assert.equal(fixture.ws.role.combat.hp, 500);
    const max = fixture.packets
      .filter((packet) => packet.id === 113)
      .at(-1)
      .b.readInt32BE(22);
    assert.equal(max, 6200);
    fixture.ws.role.combat.castUntil = 0;
    fixture.ws.role.combat.mp = 500;
    const mana = fixture.ws.role.combat.mp;
    cast(fixture.game, fixture.ws, 58001, 100001);
    assert.equal(fixture.ws.role.combat.mp, mana);
    assert.equal(fixture.ws.role.combat.buffs[58001], undefined);
  } finally {
    fixture.game.effects.close();
  }
});
