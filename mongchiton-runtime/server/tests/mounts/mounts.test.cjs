const { test } = require('node:test'),
  assert = require('node:assert/strict');
const create = require('../../src/gameplay/mounts/mounts.cjs'),
  { Writer } = require('../../src/network/codec.cjs');
const body = (count) => new Writer().i32(count).bytes();
test('mount ownership, riding restrictions, release and persistence', () => {
  const packets = [],
    ws = { ready: true, role: { level: 1 } };
  let allowed = true,
    saves = 0;
  const fixture = create({
    send: (ws, id, callback) => {
      const writer = new Writer();
      callback(writer);
      packets.push({ id, b: writer.bytes() });
    },
    save: () => saves++,
    speed: () => 155,
    onChange: () => {},
    canRide: () => allowed,
  });
  fixture.login(ws);
  assert.equal(packets[0].id, 360);
  assert.equal(ws.role.mounts.list.length, 0);
  ws.role.mounts.list.push({ id: 1, horseId: 12101, grade: 1 });
  fixture.handle(ws, 351, body(999));
  assert.equal(ws.role.mounts.rideId, 0);
  allowed = false;
  fixture.handle(ws, 351, body(1));
  assert.equal(ws.role.mounts.rideId, 0);
  allowed = true;
  fixture.handle(ws, 351, body(-1));
  assert.equal(ws.role.mounts.rideId, 1);
  fixture.handle(ws, 353, body(1));
  assert.equal(ws.role.mounts.list.length, 1);
  const restored = JSON.parse(JSON.stringify(ws.role));
  assert.equal(create.ridden(restored).horseId, 12101);
  fixture.handle(ws, 352, Buffer.alloc(0));
  assert.equal(ws.role.mounts.rideId, 0);
  fixture.handle(ws, 353, body(1));
  fixture.init(ws.role);
  assert.equal(ws.role.mounts.list.length, 0);
  assert.throws(() => fixture.handle(ws, 351, Buffer.alloc(1)), /length/);
  assert.equal(saves, 3);
});
test('capture without quests validates scene, range, timer and ownership; moving cancels', () => {
  let now = 0;
  const entities = new Map(),
    ws = { ready: true, role: { id: 100, scene: 20030, x: 10, y: 10 } },
    world = {
      add: (entry) => entities.set(entry.id, entry),
      remove: (entry) => entities.delete(entry.id),
    };
  const fixture = create({
    send: () => {},
    save: () => {},
    speed: () => 150,
    onChange: () => {},
    world,
    now: () => now,
    wildDefinitions: [
      { entityId: 600001, scene: 20030, cfgId: 12111, horseId: 12111, x: 11, y: 11, taskId: 100 },
    ],
  });
  fixture.login(ws);
  assert.equal(ws.role.mounts.list.length, 0);
  ws.role.scene = 20001;
  fixture.handle(ws, 354, body(600001));
  assert.equal(ws.mountCapture, undefined);
  ws.role.scene = 20030;
  fixture.handle(ws, 354, body(600001));
  assert.ok(ws.mountCapture);
  fixture.handle(ws, 357, Buffer.alloc(0));
  assert.equal(ws.role.mounts.list.length, 0);
  ws.role.x++;
  fixture.tick(ws);
  assert.equal(ws.mountCapture, undefined);
  fixture.handle(ws, 354, body(600001));
  now = 3001;
  fixture.handle(ws, 357, Buffer.alloc(0));
  assert.equal(ws.role.mounts.list.length, 1);
  assert.equal(ws.role.mounts.list[0].horseId, 12111);
  assert.equal(entities.size, 0);
  fixture.handle(ws, 357, Buffer.alloc(0));
  assert.equal(ws.role.mounts.list.length, 1);
});
test('all reference horse packs are capturable entities, never combat actors', () => {
  const fs = require('fs'),
    { Grid } = require('../../src/world/collision.cjs'),
    grid = new Grid(fs.readFileSync('resolved-data/map/machang.vmap'));
  const monsters = require('../../src/gameplay/monsters/monsters.cjs'),
    { horseId } = require('../../src/gameplay/mounts/wild-horses.cjs');
  const rows = monsters.allSpawns(20030, grid).filter((allSpawn) => horseId(20030, allSpawn.cfgId));
  assert.equal(rows.length, 16);
  assert.equal(
    monsters.spawns(20030, grid).some((spawn) => horseId(20030, spawn.cfgId)),
    false,
  );
  const { World } = require('../../src/world/world.cjs'),
    world = new World({ enter: () => {}, leave: () => {} }),
    packets = [];
  const ws = { ready: true, role: { id: 100001, level: 1, party: 1, scene: 20030, x: 58, y: 16 } };
  const game = require('../../src/gameplay/gameplay.cjs')({
    send: (ws, id, callback) => {
      const writer = new Writer();
      callback(writer);
      packets.push({ id, b: writer.bytes() });
    },
    clients: new Set([ws]),
    world,
    collision: { maps: new Map([[20030, grid]]) },
    save: () => {},
  });
  try {
    game.init(ws.role);
    game.dummy(ws);
    game.mounts.login(ws);
    const horse = world.instance(20030).entities.get(rows[0].id);
    assert.ok(horse);
    assert.equal(horse.actor, undefined);
    for (const row of rows)
      assert.equal(world.instance(20030).entities.get(row.id).actor, undefined);
    const attack = body(horse.id);
    game.handle(ws, 6, attack);
    const cast = new Writer().i32(51011).u32(horse.id).bytes();
    game.handle(ws, 200, cast);
    assert.equal(
      packets.some((packet) => packet.id === 109 || packet.id === 110),
      false,
      'horse never takes combat damage',
    );
    game.mounts.handle(ws, 354, attack);
    assert.ok(ws.mountCapture, 'same reference entity supports capture');
    const wild = packets.find((packet) => packet.id === 363).b;
    const ids = Array.from({ length: wild.readUInt16BE() }, (_, i) => wild.readInt32BE(2 + i * 4));
    for (const id of [4000, 4010, 4050, 4090]) assert.ok(ids.includes(id));
  } finally {
    game.effects.close();
    game.jump.close();
  }
});
test('using a mount soul item (Hồn) adds that mount to the stable', () => {
  const notices = [],
    ws = { ready: true, role: { level: 1 } };
  const fixture = create({
    send: (ws, id, callback) => {
      const writer = new Writer();
      callback(writer);
      if (id === 112) notices.push(writer.bytes().subarray(3).toString());
    },
    save: () => {},
    speed: () => 150,
    onChange: () => {},
  });
  fixture.login(ws);
  const soul = { id: 12131, count: 1 };
  assert.equal(fixture.use(ws, soul), true);
  assert.equal(soul.count, 1);
  assert.match(notices.pop(), /Cấp 10/);
  ws.role.level = 10;
  assert.equal(fixture.use(ws, soul), true);
  assert.equal(soul.count, 0);
  assert.deepEqual(
    ws.role.mounts.list.map((mount) => [mount.id, mount.horseId, mount.grade]),
    [[1, 12131, 1]],
  );
  ws.role.mounts.maxSlot = 1;
  const second = { id: 12111, count: 1 };
  assert.equal(fixture.use(ws, second), true);
  assert.equal(second.count, 1);
  assert.match(notices.pop(), /đầy/);
  assert.equal(fixture.use(ws, { id: 12101, count: 1 }), false);
});
test('mount list quality byte is the tier in the mount id, not the upgrade stage', () => {
  let listed;
  const ws = { ready: true, role: { level: 1 } };
  const fixture = create({
    send: (ws, id, callback) => {
      const writer = new Writer();
      callback(writer);
      if (id === 360) listed = writer.bytes();
    },
    save: () => {},
    speed: () => 150,
    onChange: () => {},
  });
  fixture.init(ws.role);
  ws.role.mounts.maxSlot = 10;
  const ids = [12111, 12121, 12131, 12141, 12652, 12662];
  ids.forEach((horseId, i) =>
    ws.role.mounts.list.push({ id: i + 1, horseId, grade: 1, quality: 3 }),
  );
  fixture.list(ws);
  // Each row: i32 id, i32 horseId, str name, i32 avatar, i32 icon, u8 quality, then the rest.
  const ROW_TAIL = 2 + 2 + 2 + 5 * 4 + 1 + 8 + 8;
  const qualities = [];
  let at = 2;
  for (let i = listed[1]; i > 0; i--) {
    at += 8;
    at += 2 + listed.readUInt16BE(at) + 8;
    qualities.push(listed[at]);
    at += 1 + ROW_TAIL;
  }
  assert.deepEqual(qualities, [1, 2, 3, 4, 5, 5]);
});
