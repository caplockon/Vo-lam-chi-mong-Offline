const { test } = require('node:test'),
  assert = require('node:assert/strict'),
  { Writer } = require('../../src/network/codec.cjs');
const timing = require('../../src/combat/timing.cjs');
const defs = require('../../data/combat/skills.json');
test('cooldowns match client Bt formula and fixed exceptions', () => {
  const def = (id) => defs.find((definition) => definition.id === id);
  assert.equal(timing.cooldown({}, def(51011)), 1969);
  assert.equal(timing.cooldown({ attackSpeedBonus: 2000 }, def(51011)), 698);
  assert.equal(timing.cooldown({ attackSpeedBonus: 2000 }, def(53021)), 860);
  assert.equal(timing.cooldown({}, def(50000)), 393);
  assert.equal(timing.cooldown({ attackSpeedBonus: 2000 }, { id: 57002 }), 60000);
  assert.equal(timing.actionDelay({ attackSpeedBonus: 2000 }), 283);
  assert.equal(timing.attackSpeed({ attackSpeedBonus: 2000 }), 2100);
});
test('same speed controls sheet, initial skill state and actual cast cooldown packets', () => {
  const packets = [],
    ws = {
      ready: true,
      role: {
        id: 100001,
        party: 1,
        head: 10,
        level: 1,
        scene: 20001,
        x: 90,
        y: 94,
        attackSpeedBonus: 2000,
        known: { 51011: { level: 1, slot: 1 } },
      },
    };
  const group = require('../../src/gameplay/gameplay.cjs')({
    send: (ws, id, callback) => {
      let writer = new Writer();
      callback(writer);
      packets.push({ id, b: writer.bytes() });
    },
    save: () => {},
    clients: new Set([ws]),
    world: {
      instance: () => ({ entities: new Map() }),
      add: () => {},
      observers: () => [ws],
    },
  });
  try {
    group.init(ws.role);
    group.sheet(ws);
    assert.equal(packets.find((packet) => packet.id === 380).b.readUInt16BE(50), 2100);
    group.catalog(ws);
    const state = packets.find((packet) => packet.id === 211).b;
    const index = Array.from({ length: state[10] }, (_, i) => 11 + i * 21).find(
      (peer) => state.readInt32BE(peer) === 51011,
    );
    assert.equal(state.readUInt32BE(index + 9), 698);
    group.dummy(ws);
    let cast = Buffer.alloc(8);
    cast.writeInt32BE(51011);
    cast.writeUInt32BE(500001, 4);
    const start = Date.now();
    group.handle(ws, 200, cast);
    const cooldown = packets.find((packet) => packet.id === 213).b;
    assert.equal(cooldown.readUInt32BE(5), 698);
    assert.ok(ws.role.combat.castUntil - start < 400);
    assert.ok(ws.role.combat.cooldowns[51011] - start < 800);
    const hits = packets.filter((packet) => packet.id === 110).length;
    group.handle(ws, 200, cast);
    assert.equal(packets.filter((packet) => packet.id === 110).length, hits);
  } finally {
    group.effects.close();
  }
});
