const { test } = require('node:test'),
  assert = require('node:assert/strict');
const { Jump } = require('../../src/movement/jump.cjs');
const { Grid } = require('../../src/world/collision.cjs');
function setup() {
  let now = 1000,
    locked = false;
  const callbacks = [],
    packets = [],
    moves = [];
  const bytes = Buffer.alloc(10 + 50 * 50);
  bytes.write('VMAP');
  bytes[4] = 1;
  bytes.writeUInt16BE(50, 6);
  bytes.writeUInt16BE(50, 8);
  const grid = new Grid(bytes);
  const ws = {
    ready: true,
    role: { id: 1, scene: 1, x: 10, y: 10, combat: {}, known: { 58007: { level: 1 } } },
  };
  ws.entity = { peer: ws };
  const jump = new Jump({
    send: (peer, id, callback) => packets.push(id),
    world: { observers: () => [ws], move: (entry, x, y) => moves.push([x, y]) },
    collision: { maps: new Map([[1, grid]]) },
    stats: () => ({ pp: 100, hp: 1000 }),
    effects: { permits: () => !locked },
    save: () => {},
    now: () => now,
    schedule: (callback) => {
      callbacks.push(callback);
      return callbacks.length;
    },
    cancel: () => {},
  });
  const command = (x, y, kind = 1, sx = ws.role.x, sy = ws.role.y) => {
    const packet = Buffer.alloc(10);
    packet.writeInt16BE(sx);
    packet.writeInt16BE(sy, 2);
    packet.writeInt16BE(x, 4);
    packet.writeInt16BE(y, 6);
    packet[8] = kind;
    jump.handle(ws, packet);
  };
  return {
    jump,
    ws,
    command,
    callbacks,
    packets,
    moves,
    grid,
    time: (count) => (now = count),
    lock: (value) => (locked = value),
  };
}
test('jump consumes exactly 20 PP and commits position only on authoritative landing', () => {
  const fixture = setup();
  try {
    fixture.command(14, 10);
    assert.equal(fixture.ws.role.combat.pp, 80);
    assert.equal(fixture.ws.role.x, 10);
    assert.equal(fixture.jump.flying(fixture.ws), true);
    const flight = fixture.jump.flights.get(fixture.ws);
    fixture.time(flight.end);
    fixture.callbacks[0]();
    assert.equal(fixture.ws.role.x, 14);
    assert.deepEqual(fixture.moves, [[14, 10]]);
    assert.equal(fixture.jump.flying(fixture.ws), false);
  } finally {
    fixture.jump.close();
  }
});
test('second jump requires learned passive, consumes PP once, replaces old timer and cannot chain a third', () => {
  const fixture = setup();
  try {
    fixture.command(14, 10);
    fixture.time(1100);
    fixture.command(18, 10, 2);
    assert.equal(fixture.ws.role.combat.pp, 60);
    const flight = fixture.jump.flights.get(fixture.ws);
    fixture.command(19, 10, 2);
    assert.equal(fixture.ws.role.combat.pp, 60);
    fixture.callbacks[0]();
    assert.equal(fixture.ws.role.x, 10);
    fixture.time(flight.end);
    fixture.callbacks[1]();
    assert.equal(fixture.ws.role.x, 18);
  } finally {
    fixture.jump.close();
  }
});
test('root/no-jump, solid destination, forged start, range, missing passive and insufficient PP are refused without charging', () => {
  for (const type of ['lock', 'solid', 'start', 'range', 'second', 'pp']) {
    const fixture = setup();
    try {
      if (type === 'lock') fixture.lock(true);
      if (type === 'solid') fixture.grid.cells[10 * 50 + 14] = 1;
      if (type === 'pp') fixture.ws.role.combat.pp = 19;
      if (type === 'second') delete fixture.ws.role.known[58007];
      const before = fixture.jump.pp(fixture.ws);
      fixture.command(
        type === 'range' ? 40 : 14,
        10,
        type === 'second' ? 2 : 1,
        type === 'start' ? 11 : 10,
      );
      assert.equal(fixture.jump.flying(fixture.ws), false, type);
      assert.equal(fixture.jump.pp(fixture.ws), before, type);
      assert.ok(fixture.packets.includes(823), type);
    } finally {
      fixture.jump.close();
    }
  }
});
test('second jump accepts the current airborne tile without a camera reset; forged airborne starts remain rejected', () => {
  const fixture = setup();
  try {
    fixture.command(24, 10);
    const first = fixture.jump.flights.get(fixture.ws);
    fixture.time(first.start + first.duration / 2);
    fixture.command(28, 10, 2, 17, 10);
    assert.equal(fixture.ws.role.combat.pp, 60);
    assert.equal(fixture.jump.flights.get(fixture.ws).second, true);
    assert.equal(fixture.packets.includes(107), false);
    assert.equal(fixture.packets.includes(823), false);
  } finally {
    fixture.jump.close();
  }
  const forged = setup();
  try {
    forged.command(24, 10);
    forged.command(28, 10, 2, 35, 10);
    assert.equal(forged.ws.role.combat.pp, 80);
    assert.ok(forged.packets.includes(823));
  } finally {
    forged.jump.close();
  }
});
test('movement sent just before landing is replayed once after flight ends rather than silently lost', () => {
  const fixture = setup(),
    replayed = [];
  fixture.ws.emit = (event, body, binary) =>
    replayed.push({ event, id: body.readInt32BE(2), body: body.subarray(6), binary });
  try {
    fixture.command(14, 10);
    const flight = fixture.jump.flights.get(fixture.ws),
      body = Buffer.from([0, 14, 0, 10, 1, 0x30, 0]);
    assert.equal(
      fixture.jump.queueGround(fixture.ws, 10061, body),
      false,
      'early flight input is not queued',
    );
    fixture.time(flight.end - 100);
    assert.equal(fixture.jump.queueGround(fixture.ws, 10061, body), true);
    assert.equal(fixture.jump.queueGround(fixture.ws, 10051, body), false, 'cannot queue portal');
    const forged = Buffer.from(body);
    forged.writeInt16BE(40);
    assert.equal(fixture.jump.queueGround(fixture.ws, 10061, forged), false);
    fixture.time(flight.end);
    fixture.callbacks[0]();
    fixture.callbacks[0]();
    assert.equal(replayed.length, 1);
    assert.equal(replayed[0].event, 'message');
    assert.equal(replayed[0].id, 10061);
    assert.deepEqual(replayed[0].body, body);
    assert.equal(replayed[0].binary, true);
    assert.equal(fixture.ws.role.x, 14);
    assert.equal(fixture.jump.flying(fixture.ws), false);
  } finally {
    fixture.jump.close();
  }
});
test('disconnect cancels queued post-flight movement and stale landing callback', () => {
  const fixture = setup(),
    replayed = [];
  fixture.ws.emit = (...args) => replayed.push(args);
  fixture.command(14, 10);
  const flight = fixture.jump.flights.get(fixture.ws);
  fixture.time(flight.end - 50);
  fixture.jump.queueGround(fixture.ws, 10061, Buffer.from([0, 14, 0, 10, 1, 0x30, 0]));
  fixture.jump.stop(fixture.ws);
  fixture.time(flight.end);
  fixture.callbacks[0]();
  assert.equal(replayed.length, 0);
  assert.equal(fixture.jump.groundCommands.size, 0);
  assert.equal(fixture.ws.role.x, 10);
});
test('mobile stationary jump has an authoritative flight, consumes stamina, lands in place and cannot chain stationary second jumps', () => {
  const fixture = setup();
  try {
    fixture.command(10, 10);
    assert.equal(fixture.jump.flying(fixture.ws), true);
    assert.equal(fixture.ws.role.combat.pp, 80);
    assert.ok(fixture.packets.includes(820));
    assert.equal(fixture.packets.includes(823), false);
    const flight = fixture.jump.flights.get(fixture.ws);
    assert.equal(flight.duration, 500);
    fixture.command(10, 10, 2, 10, 10);
    assert.equal(fixture.ws.role.combat.pp, 80);
    fixture.time(flight.end);
    fixture.callbacks[0]();
    assert.equal(fixture.jump.flying(fixture.ws), false);
    assert.equal(fixture.ws.role.x, 10);
    assert.equal(fixture.ws.role.y, 10);
    assert.deepEqual(fixture.moves, [[10, 10]]);
  } finally {
    fixture.jump.close();
  }
});
test('mobile stationary jump still respects insufficient PP, no-jump and solid landing', () => {
  for (const type of ['lock', 'pp', 'solid']) {
    const fixture = setup();
    try {
      if (type === 'lock') fixture.lock(true);
      if (type === 'pp') fixture.ws.role.combat.pp = 19;
      if (type === 'solid') fixture.grid.cells[10 * 50 + 10] = 1;
      const before = fixture.jump.pp(fixture.ws);
      fixture.command(10, 10);
      assert.equal(fixture.jump.flying(fixture.ws), false);
      assert.equal(fixture.jump.pp(fixture.ws), before);
      assert.ok(fixture.packets.includes(823));
    } finally {
      fixture.jump.close();
    }
  }
});
