// Ám khí in real combat: gameplay.cjs's anqiProc rides a landed attack, sends S792 and one S109 per
// target in the client's field order (u32 attacker, u32 target, i32 skill, i32 dmg, u8 flags, i32 hp).
const { test } = require('node:test'),
  assert = require('node:assert/strict');
const { World } = require('../../src/world/world.cjs');
const { Writer } = require('../../src/network/codec.cjs');
const { readAttack } = require('../../src/combat/attack-packet.cjs');

function setup(hidden) {
  const packets = [],
    world = new World({ enter: () => {}, leave: () => {} });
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
      known: { 88001: { level: 11, slot: 0 } },
      weapon: { hidden },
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
  const actor = world.instance(20001).entities.get(500001).actor;
  const cast = () => {
    ws.role.combat.castUntil = 0;
    ws.role.combat.cooldowns = {};
    const packet = Buffer.alloc(8);
    packet.writeInt32BE(88001);
    packet.writeUInt32BE(actor.id, 4);
    game.handle(ws, 200, packet);
  };
  return { packets, ws, game, actor, cast };
}

test('an equipped ám khí fires with the attack: S792 then S109 with its skill id and the /10000 damage', () => {
  const { packets, ws, game, actor, cast } = setup({
    id: 1,
    progress: 0,
    luck: 0,
    use: true,
    attr: false,
    unsealed: false,
  });
  try {
    game.runtime.random = () => 0; // every proc lands, including the ám khí trigger (tribLv / 10000)
    cast();
    const shot = packets.find((packet) => packet.id === 792);
    assert.ok(shot, 'S792 announces the throw');
    assert.deepEqual(
      [shot.b.readInt32BE(0), shot.b.readUInt32BE(4), shot.b.readUInt8(8), shot.b.readUInt32BE(9)],
      [1, 100001, 1, actor.id],
    );
    const hit = packets
      .filter((packet) => packet.id === 109)
      .map((packet) => readAttack(packet.b))
      .find((first) => first.skill === 2001);
    assert.ok(hit, 'S109 carries the ám khí skill id (row 1: 2001)');
    assert.deepEqual([hit.attacker, hit.target], [100001, actor.id]);
    assert.ok(hit.dmg >= 1);
    assert.equal(hit.hp, actor.hp, 'hp field is the target hp after every hit of the cast');
    assert.equal(ws.role.weapon.hidden.progress, 1, 'each throw trains the ám khí by one point');
  } finally {
    game.effects.close();
    game.jump.close();
  }
});

test('a switched-off ám khí, or a failed trigger roll, never fires', () => {
  for (const [use, roll] of [
    [false, 0],
    [true, 0.9999],
  ]) {
    const { packets, game, cast } = setup({
      id: 1,
      progress: 0,
      luck: 0,
      use,
      attr: false,
      unsealed: false,
    });
    try {
      game.runtime.random = () => roll;
      cast();
      assert.equal(
        packets.some((packet) => packet.id === 792),
        false,
      );
      assert.equal(
        packets
          .filter((packet) => packet.id === 109)
          .map((packet) => readAttack(packet.b))
          .some((first) => first.skill === 2001),
        false,
      );
    } finally {
      game.effects.close();
      game.jump.close();
    }
  }
});
