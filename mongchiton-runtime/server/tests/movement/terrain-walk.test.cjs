// Default walking check (createTerrainGuard) and the killing-hit DEAD flag of S109.
const { test } = require('node:test'),
  assert = require('node:assert/strict');
const { Grid } = require('../../src/world/collision.cjs');
const { createTerrainGuard, route } = require('../../src/movement/walk-guard.cjs');
const { validate, Writer } = require('../../src/network/codec.cjs');
const { writeAttack, readAttack, FLAG } = require('../../src/combat/attack-packet.cjs');

function grid(writer, hash, solid) {
  const packet = Buffer.alloc(10 + writer * hash);
  packet.write('VMAP');
  packet[4] = 1;
  packet.writeUInt16BE(writer, 6);
  packet.writeUInt16BE(hash, 8);
  for (const [x, y] of solid) packet[10 + y * writer + x] = 1;
  return new Grid(packet);
}
const E = 3,
  SERVER_PACKET = 5;
function walk(x, y, dirs, drunk = 0) {
  const packet = Buffer.alloc(6 + Math.ceil(dirs.length / 2));
  packet.writeInt16BE(x);
  packet.writeInt16BE(y, 2);
  packet[4] = dirs.length;
  dirs.forEach((dir, i) => {
    packet[5 + (i >> 1)] |= i % 2 ? dir : dir << 4;
  });
  packet[packet.length - 1] = drunk;
  validate(10061, packet);
  return packet;
}
function setup() {
  // A wall at x = 5 for y 0..8, open at y = 9; (8,8) is a lone solid tile.
  const terrain = grid(10, 10, [...Array.from({ length: 9 }, (_, y) => [5, y]), [8, 8]]);
  const sent = [],
    ws = { role: { id: 7, scene: 1, x: 2, y: 2 } };
  const guard = createTerrainGuard({
    collision: { maps: new Map([[1, terrain]]) },
    send: (to, id, callback) => {
      const writer = new Writer();
      callback(writer);
      sent.push({ to, id, b: writer.bytes() });
    },
  });
  return { ws, guard, sent };
}

test('terrain guard: open routes pass untouched from any start tile, no S107', () => {
  const { ws, guard, sent } = setup();
  assert.deepEqual(guard.walk(ws, walk(2, 2, [E, E])), { x: 4, y: 2 });
  // A new click may start where the client stands, not where the server put the player.
  assert.deepEqual(
    guard.walk(ws, walk(1, 6, [SERVER_PACKET, SERVER_PACKET, SERVER_PACKET, E, E, E, E])),
    { x: 5, y: 9 },
  );
  assert.equal(guard.stop(ws, 3, 3), true);
  assert.equal(sent.length, 0);
});

test('terrain guard: a route into a wall is cut at the last good tile with one S107', () => {
  const { ws, guard, sent } = setup();
  const result = guard.walk(ws, walk(2, 2, [E, E, E, E, E], 1));
  assert.equal(result.cut, true);
  assert.deepEqual([result.x, result.y, result.n], [4, 2, 2]);
  validate(10061, result.body);
  assert.deepEqual(route(result.body), [
    [2, 2],
    [3, 2],
    [4, 2],
  ]);
  assert.equal(result.body[result.body.length - 1], 1, 'drunk flag kept');
  assert.equal(sent.length, 1);
  assert.equal(sent[0].id, 107);
  assert.deepEqual(
    [sent[0].b.readUInt32BE(0), sent[0].b.readInt16BE(4), sent[0].b.readInt16BE(6), sent[0].b[8]],
    [7, 4, 2, 8],
  );
});

test('terrain guard: a solid start or Stop tile is refused unless it is the server tile', () => {
  const { ws, guard, sent } = setup();
  assert.equal(guard.walk(ws, walk(5, 3, [E])), null);
  assert.equal(guard.stop(ws, 8, 8), false);
  assert.equal(sent.length, 2);
  assert.deepEqual(
    [sent[0].b.readInt16BE(4), sent[0].b.readInt16BE(6)],
    [2, 2],
    'back to the server tile',
  );
  ws.role.x = 5;
  ws.role.y = 3; // e.g. a spawn tile that is itself solid
  assert.deepEqual(guard.walk(ws, walk(5, 3, [E])), { x: 6, y: 3 });
  ws.role.x = 8;
  ws.role.y = 8;
  assert.equal(guard.stop(ws, 8, 8), true);
});

test('terrain guard: no collision map means bounds only', () => {
  const sent = [],
    guard = createTerrainGuard({ collision: { maps: new Map() }, send: () => sent.push(1) });
  assert.deepEqual(guard.walk({ role: { id: 1, scene: 9, x: 0, y: 0 } }, walk(0, 0, [E, E])), {
    x: 2,
    y: 0,
  });
  assert.equal(sent.length, 0);
});

test('S109: a hit that leaves 0 HP carries DEAD; DOT ticks and living targets do not', () => {
  const pack = (first) => {
    const writer = new Writer();
    writeAttack(writer, first);
    return readAttack(writer.bytes());
  };
  assert.equal(pack({ attacker: 1, target: 2, skill: 50000, dmg: 10, hp: 0 }).flags, FLAG.DEAD);
  assert.equal(
    pack({ attacker: 1, target: 2, skill: 50000, dmg: 10, flags: FLAG.CRIT, hp: 0 }).flags,
    FLAG.CRIT | FLAG.DEAD,
  );
  assert.equal(pack({ attacker: 1, target: 2, skill: 50000, dmg: 10, hp: 5 }).flags, 0);
  assert.equal(
    pack({ attacker: 1, target: 2, skill: 2001, dmg: 10, flags: FLAG.DOT, hp: 0 }).flags,
    FLAG.DOT,
  );
});
