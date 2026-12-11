const { test } = require('node:test'),
  assert = require('node:assert/strict');
const { Writer } = require('../../src/network/codec.cjs');
const { World } = require('../../src/world/world.cjs');
test('weapon/armor debuffs remove only equipped contributions and restore on removal', () => {
  const packets = [],
    world = new World({ enter: () => {}, leave: () => {} });
  const ws = {
    ready: true,
    role: {
      id: 1,
      party: 1,
      level: 10,
      head: 10,
      scene: 20001,
      x: 90,
      y: 94,
      known: {},
      inventory: {
        pages: 1,
        slots: [
          { slot: 1, id: 900101, count: 1 },
          { slot: 3, id: 900102, count: 1 },
        ],
        cooldown: 0,
      },
    },
  };
  const group = require('../../src/gameplay/gameplay.cjs')({
    send: (peer, id, callback) => {
      const writer = new Writer();
      callback(writer);
      packets.push({ id, b: writer.bytes() });
    },
    world,
    clients: new Set([ws]),
    save: () => {},
  });
  try {
    group.init(ws.role);
    ws.entity = { id: 1, scene: 20001, x: 90, y: 94, peer: ws };
    world.add(ws.entity);
    group.self(ws);
    const attr = () => packets.filter((packet) => packet.id === 113).at(-1).b;
    assert.equal(attr().readInt32BE(26), 115);
    assert.equal(attr().readInt32BE(30), 40);
    group.runtime.emit({}, ws.entity, 52005);
    assert.equal(attr().readInt32BE(26), 95);
    assert.equal(attr().readInt32BE(30), 40);
    group.runtime.emit({}, ws.entity, 52004);
    assert.equal(attr().readInt32BE(30), 28);
    group.effects.remove(ws.entity, 52005);
    group.effects.remove(ws.entity, 52004);
    assert.equal(attr().readInt32BE(26), 115);
    assert.equal(attr().readInt32BE(30), 40);
    assert.equal(ws.role.inventory.slots.length, 2);
  } finally {
    group.effects.close();
    group.jump.close();
  }
});
