const { test } = require('node:test'),
  assert = require('node:assert/strict');
const fs = require('node:fs'),
  path = require('node:path');
const { World } = require('../../src/world/world.cjs');
const { Writer } = require('../../src/network/codec.cjs');
const { CollisionMaps } = require('../../src/world/collision.cjs');
const { loadScenes } = require('../../src/world/scene-layers.cjs');
const ROOT = path.resolve(__dirname, '../../..');
// Match app.cjs: the base build 7c1bebf98598 plus the optional 29ee050459b0 scene/map layer (where
// chains such as Tàng Kinh Các live), so the loaded dungeon catalog is the same as in production.
const sceneLayer = path.join(ROOT, 'resolved-data/scene-29ee050459b0');
const mapLayer = path.join(ROOT, 'resolved-data/map-29ee050459b0');
const { scenes } = loadScenes(
  path.join(ROOT, 'resolved-data/scene'),
  fs.existsSync(sceneLayer) ? [sceneLayer] : [],
);
const collision = new CollisionMaps(
  scenes,
  path.join(ROOT, 'resolved-data/map'),
  fs.existsSync(mapLayer) ? [mapLayer] : [],
);
const catalog = require('../../data/activities/instances.json');
const body = (callback) => {
  const writer = new Writer();
  callback?.(writer);
  return writer.bytes();
};

// In-process server: real gameplay, world, scenes and terrain; the socket side of app.cjs is simulated.
function harness() {
  const packets = [],
    clients = new Set();
  const send = (ws, id, callback) => {
    const writer = new Writer();
    callback(writer);
    packets.push({ ws, id, b: writer.bytes() });
  };
  const world = new World({
    enter: (ws, entry) => send(ws, 103, (writer) => writer.u16(1).u32(entry.id)),
    leave: (ws, entry) => send(ws, 104, (writer) => writer.u16(1).u32(entry.id)),
  });
  const game = require('../../src/gameplay/gameplay.cjs')({
    send,
    clients,
    world,
    collision,
    scenes,
    save: () => {},
  });
  let next = 200001;
  // C2 ready, as app.cjs handles it.
  function ready(ws) {
    const role = ws.role;
    ws.ready = true;
    game.dummy(ws);
    ws.entity = { id: role.id, scene: role.scene, x: role.x, y: role.y, peer: ws, write: () => {} };
    world.add(ws.entity);
  }
  function player(name, { level = 100, x = 59, y = 69 } = {}) {
    const ws = {
      readyState: 1,
      ready: false,
      role: { id: next++, name, level, party: 1, head: 10, sex: 0, body: 158, scene: 20002, x, y },
    };
    game.init(ws.role);
    clients.add(ws);
    ready(ws);
    return ws;
  }
  const of = (ws, id) => packets.filter((packet) => packet.ws === ws && packet.id === id);
  const last = (ws, id) => of(ws, id).at(-1);
  // Follow every pending S102 the way the client does: load the scene, then C2.
  function settle() {
    for (const ws of clients) if (!ws.ready && ws.readyState === 1) ready(ws);
    for (const ws of clients) game.tick(ws);
  }
  function enter(ws, def, mode = 1) {
    game.handle(
      ws,
      651,
      body((writer) => writer.i32(catalog.npc.id).i32(def.floors[0]).u8(mode).u8(0)),
    );
    settle();
  }
  function kill(ws, definition) {
    const role = ws.role;
    role.combat.castUntil = 0;
    role.combat.cooldowns = {};
    definition.hp = 1;
    role.x = definition.x;
    role.y = definition.y;
    world.move(ws.entity, definition.x, definition.y);
    game.handle(
      ws,
      6,
      body((writer) => writer.u32(definition.id)),
    );
  }
  function teamUp(leader, ...members) {
    for (const member of members) {
      game.handle(
        leader,
        421,
        body((writer) => writer.u8(1).str(member.role.name)),
      );
      game.handle(
        member,
        422,
        body((writer) => writer.u8(1).i32(leader.role.id)),
      );
    }
  }
  const actors = (ws) =>
    [...game.instances.runs.values()].length && ws.place
      ? [...(world.instances.get(ws.place.key)?.entities.values() || [])]
          .filter((entity) => entity.actor)
          .map((entity) => entity.actor)
      : [];
  return {
    game,
    world,
    packets,
    clients,
    player,
    of,
    last,
    settle,
    enter,
    kill,
    teamUp,
    actors,
    ready,
    close() {
      game.effects.close();
      game.jump.close();
    },
  };
}
const boss = catalog.dungeons.find((dungeon) => dungeon.floors[0] === 20198),
  tower = catalog.dungeons.find((dungeon) => dungeon.id === 2);
const doanh = catalog.dungeons.find((dungeon) => dungeon.id === 113),
  mecung = catalog.dungeons.find((dungeon) => dungeon.id === 114),
  cangjing = catalog.dungeons.find((dungeon) => dungeon.id === 115);
const sees = (hash, first, body) => first.entity.visible.has(body.entity);
const nextPort = (def, i) =>
  def.nexts
    ? Array.isArray(def.nexts[i])
      ? { x: def.nexts[i][0], y: def.nexts[i][1] }
      : null
    : def.next || null;
function hudRounds(body) {
  let options = 4;
  options += 2 + body.readUInt16BE(options);
  options += 4 + 4 + 1;
  return { round: body.readUInt16BE(options), rounds: body.readUInt16BE(options + 2) };
}
function stepFloor(hash, ws, def) {
  const port = nextPort(def, ws.place.floor);
  ws.role.x = port.x;
  ws.role.y = port.y;
  hash.world.move(ws.entity, port.x, port.y);
  hash.game.handle(
    ws,
    654,
    body((writer) => writer.i16(port.x).i16(port.y)),
  );
  hash.settle();
}
// Walk a chain end to end. Every floor now holds monsters (verified or borrowed), so each one must be
// cleared: the gate is closed on arrival, refuses to port, stays closed with one monster left, and
// opens only on the last kill; the final floor's last kill completes the run. Returns per-floor info.
function traverse(hash, ws, def) {
  const visited = [],
    spawns = [],
    counts = [];
  for (let guard = 0; guard < def.floors.length + 2; guard++) {
    const idx = ws.place.floor,
      here = hash.actors(ws).filter((actor) => actor.hp > 0),
      run = hash.game.instances.runs.get(ws.place.run);
    const last = idx >= def.floors.length - 1,
      label = `floor ${idx + 1} (${def.floors[idx]})`;
    visited.push(idx);
    counts.push(here.length);
    for (const definition of here) spawns.push(definition);
    assert.ok(here.length > 0, label + ' has monsters to clear');
    assert.equal(run.floors[idx].cleared, false, label + ' is not clear on arrival');
    if (!last) {
      assert.equal(hash.last(ws, 678).b.at(-1), 0, label + ' gate closed on arrival');
      stepFloor(hash, ws, def);
      assert.equal(ws.place.floor, idx, label + ' closed gate does not port');
      assert.match(hash.last(ws, 112).b.toString(), /Cổng chưa mở/);
    }
    for (const definition of here.slice(0, -1)) hash.kill(ws, definition);
    hash.settle();
    assert.equal(run.floors[idx].cleared, false, label + ' one monster left: still closed');
    assert.equal(run.done, false);
    if (!last) assert.equal(hash.last(ws, 678).b.at(-1), 0);
    hash.kill(ws, here.at(-1));
    hash.settle();
    assert.equal(run.floors[idx].cleared, true, label + ' cleared by the last kill');
    if (last) break;
    assert.equal(hash.last(ws, 678).b.at(-1), 1, label + ' gate opens once the floor is clear');
    stepFloor(hash, ws, def);
    assert.equal(ws.place.floor, idx + 1, label + ' open gate ports to the next floor');
  }
  return { visited, spawns, counts };
}

test('NPC Truyền Tống offers the instance function and lists the catalog in the client layout', (time) => {
  const fixture = harness();
  try {
    const first = fixture.player('A');
    fixture.game.handle(
      first,
      300,
      body((writer) => writer.i32(1656)),
    );
    const menu = fixture.last(first, 320).b;
    assert.equal(menu.readInt32BE(0), 1656);
    assert.equal(menu[12], 1);
    assert.equal(menu.readInt32BE(13), 16);
    fixture.game.handle(
      first,
      650,
      body((writer) => writer.i32(1656)),
    );
    const list = fixture.last(first, 670).b;
    assert.equal(list.readInt32BE(0), 1656);
    assert.equal(list[4], catalog.dungeons.length);
    assert.equal(list.readInt32BE(5), 2);
    assert.equal(list.readInt32BE(9), 20038);
    // 2041 travel cannot reach a dungeon floor directly.
    fixture.game.handle(
      first,
      2041,
      body((writer) => writer.i32(20198)),
    );
    assert.match(fixture.last(first, 112).b.toString(), /Truyền Tống/);
  } finally {
    fixture.close();
  }
});

test('two solo players get isolated copies of the same dungeon scene', () => {
  const fixture = harness();
  try {
    const first = fixture.player('A'),
      body = fixture.player('B');
    assert.equal(sees(fixture, first, body), true);
    fixture.enter(first, boss);
    fixture.enter(body, boss);
    assert.equal(first.role.scene, 20198);
    assert.equal(body.role.scene, 20198);
    assert.equal(fixture.last(first, 102).b.readInt32BE(0), 20198, 'protocol scene id unchanged');
    assert.notEqual(first.place.key, body.place.key);
    assert.equal(fixture.world.instances.has(20198), false, 'no shared copy');
    assert.equal(sees(fixture, first, body), false);
    assert.equal(sees(fixture, body, first), false);
    const ma = fixture.actors(first),
      mb = fixture.actors(body);
    assert.ok(ma.length > 0);
    assert.equal(ma.length, mb.length);
    assert.deepEqual(
      ma.map((definition) => definition.cfgId),
      mb.map((definition) => definition.cfgId),
      'same verified spawn table',
    );
    assert.ok(
      ma.every((definition) => definition.cfgId === 1082 && definition.name === 'Hoắc Đô'),
      "only the scene's verified monsters",
    );
    // Damage in A's copy never reaches B.
    fixture.packets.length = 0;
    fixture.kill(first, ma[0]);
    assert.equal(ma[0].hp, 0);
    assert.equal(mb[0].hp, mb[0].maxHp);
    assert.equal(fixture.of(body, 110).length, 0);
    assert.ok(fixture.of(first, 110).length > 0);
  } finally {
    fixture.close();
  }
});

test('a party shares one copy after the ask/countdown, and two parties stay apart', (time) => {
  time.mock.timers.enable({ apis: ['Date', 'setTimeout'], now: new Date(2026, 11, 4, 10, 0, 0) });
  const fixture = harness();
  try {
    const [first, packet, current, definition] = ['A', 'B', 'C', 'D'].map((count) =>
      fixture.player(count),
    );
    fixture.teamUp(first, packet);
    fixture.teamUp(current, definition);
    fixture.enter(packet, tower);
    assert.match(fixture.last(packet, 674).b.toString(), /đội trưởng/, 'only the leader starts');
    fixture.enter(first, tower);
    const ask = fixture.last(packet, 671).b,
      askId = ask.readInt32BE(0);
    assert.equal(fixture.last(first, 671).b.readInt32BE(0), askId);
    assert.equal(first.role.scene, 20002);
    fixture.game.handle(
      packet,
      652,
      body((writer) => writer.i32(askId).u8(1)),
    );
    assert.equal(fixture.last(first, 672).b.readInt32BE(0), packet.role.id);
    assert.equal(fixture.last(first, 673).b[4], catalog.countdownSecs);
    time.mock.timers.tick(catalog.countdownSecs * 1000);
    fixture.game.instances.sweep();
    fixture.settle();
    assert.equal(first.role.scene, 20038);
    assert.equal(packet.role.scene, 20038);
    assert.equal(first.place.key, packet.place.key);
    assert.equal(sees(fixture, first, packet), true);
    // Second party, refusal first, then agreement.
    fixture.enter(current, tower);
    let id = fixture.last(definition, 671).b.readInt32BE(0);
    fixture.game.handle(
      definition,
      652,
      body((writer) => writer.i32(id).u8(2)),
    );
    assert.match(fixture.last(current, 674).b.toString(), /từ chối/);
    assert.equal(current.role.scene, 20002);
    fixture.enter(current, tower);
    id = fixture.last(definition, 671).b.readInt32BE(0);
    fixture.game.handle(
      definition,
      652,
      body((writer) => writer.i32(id).u8(1)),
    );
    time.mock.timers.tick(catalog.countdownSecs * 1000);
    fixture.game.instances.sweep();
    fixture.settle();
    assert.equal(current.place.key, definition.place.key);
    assert.notEqual(current.place.key, first.place.key);
    assert.equal(sees(fixture, current, first), false);
    assert.equal(sees(fixture, first, current), false);
    assert.equal(sees(fixture, current, definition), true);
    // HUD: S675 names the instance, floor 1/13.
    const hud = fixture.last(first, 675).b;
    assert.equal(hud.readInt32BE(0), 2);
    // A teammate who was elsewhere joins the running copy.
    const entry = fixture.player('E');
    fixture.teamUp(first, entry);
    fixture.enter(entry, tower);
    assert.equal(entry.place.key, first.place.key);
  } finally {
    fixture.close();
  }
});

test('floor portal opens when the floor is cleared; finishing rewards and the copy closes', (time) => {
  time.mock.timers.enable({ apis: ['Date', 'setTimeout'], now: new Date(2026, 11, 4, 10, 0, 0) });
  const fixture = harness();
  try {
    const first = fixture.player('A');
    fixture.enter(first, tower);
    assert.equal(fixture.last(first, 678).b.at(-1), 0, 'next-floor port announced closed');
    assert.equal(fixture.last(first, 678).b.readInt16BE(9), tower.next.x);
    const port = tower.next;
    first.role.x = port.x;
    first.role.y = port.y;
    fixture.world.move(first.entity, port.x, port.y);
    fixture.game.handle(
      first,
      654,
      body((writer) => writer.i16(port.x).i16(port.y)),
    );
    assert.equal(first.role.scene, 20038);
    assert.match(fixture.last(first, 112).b.toString(), /Cổng chưa mở/);
    for (const actor of fixture.actors(first)) fixture.kill(first, actor);
    const ports = fixture.last(first, 678).b;
    assert.equal(ports.at(-1), 1, 'port open after the floor is cleared');
    first.role.x = port.x;
    first.role.y = port.y;
    fixture.world.move(first.entity, port.x, port.y);
    const key = first.place.key;
    fixture.game.handle(
      first,
      654,
      body((writer) => writer.i16(port.x).i16(port.y)),
    );
    fixture.settle();
    assert.equal(first.role.scene, 20039);
    assert.equal(first.place.floor, 1);
    assert.equal(fixture.world.instances.has(key), true, 'earlier floors live until the run ends');
    // Single-floor boss dungeon: clearing completes the run.
    const packet = fixture.player('B');
    const exp = packet.role.exp || 0;
    fixture.enter(packet, boss);
    for (const actor of fixture.actors(packet)) fixture.kill(packet, actor);
    const run = fixture.game.instances.runs.get(packet.place.run);
    assert.equal(run.done, true);
    const hud = fixture.last(packet, 675).b;
    assert.equal(hud[4 + 2 + hud.readUInt16BE(4) + 8], 1, 'HUD timer stops when finished');
    assert.ok((packet.role.exp || 0) > exp);
    const bkey = packet.place.key;
    time.mock.timers.tick(catalog.closeAfterClearSecs * 1000);
    fixture.game.instances.sweep();
    fixture.settle();
    assert.equal(packet.role.scene, 20002);
    assert.equal(packet.place, null);
    assert.equal(fixture.game.instances.runs.has(run.id), false);
    assert.equal(fixture.world.instances.has(bkey), false, 'copy cleaned up');
  } finally {
    fixture.close();
  }
});

test('timer expiry returns everyone to the entrance and destroys the copy', (time) => {
  time.mock.timers.enable({ apis: ['Date', 'setTimeout'], now: new Date(2026, 11, 4, 10, 0, 0) });
  const fixture = harness();
  try {
    const first = fixture.player('A', { x: 58, y: 70 });
    fixture.enter(first, boss);
    const key = first.place.key;
    time.mock.timers.tick(boss.lifeMinutes * 60000 - 1000);
    fixture.game.instances.sweep();
    assert.equal(first.role.scene, 20198);
    time.mock.timers.tick(1000);
    fixture.game.instances.sweep();
    fixture.settle();
    assert.deepEqual([first.role.scene, first.role.x, first.role.y], [20002, 58, 70]);
    assert.match(
      fixture
        .of(first, 112)
        .map((peer) => peer.b.toString())
        .join(),
      /Hết thời gian/,
    );
    assert.equal(fixture.last(first, 675).b.readInt32BE(0), 0, 'HUD closed');
    assert.equal(fixture.world.instances.has(key), false);
    assert.equal(fixture.game.instances.runs.size, 0);
    assert.equal(first.role.dungeon, undefined);
    // Daily limit counts the entry (local rule: 2 a day for boss dungeons).
    fixture.enter(first, boss);
    assert.equal(first.role.instanceDaily.counts[boss.id], 2);
  } finally {
    fixture.close();
  }
});

test('leaving through the exit portal or logging out empties and removes the copy; re-login lands at the entrance', () => {
  const fixture = harness();
  try {
    const first = fixture.player('A', { x: 60, y: 69 });
    fixture.enter(first, boss);
    const key = first.place.key;
    const exit = scenes.get(20198).trans[0];
    first.role.x = exit.x;
    first.role.y = exit.y;
    fixture.world.move(first.entity, exit.x, exit.y);
    fixture.game.handle(
      first,
      10051,
      body((writer) => writer.i16(exit.x).i16(exit.y)),
    );
    fixture.game.instances.sweep();
    fixture.settle();
    assert.deepEqual([first.role.scene, first.role.x, first.role.y], [20002, 60, 69]);
    assert.equal(fixture.world.instances.has(key), false);
    assert.equal(fixture.game.instances.runs.size, 0);
    // Disconnect inside: the copy is removed, the saved role wakes up at the entrance.
    const packet = fixture.player('B', { x: 61, y: 70 });
    fixture.enter(packet, boss);
    const bkey = packet.place.key;
    packet.readyState = 3;
    fixture.world.remove(packet.entity);
    fixture.clients.delete(packet);
    fixture.game.instances.sweep();
    assert.equal(fixture.world.instances.has(bkey), false);
    assert.equal(fixture.game.instances.runs.size, 0);
    assert.equal(packet.role.scene, 20198);
    fixture.game.instances.login(packet.role);
    assert.deepEqual([packet.role.scene, packet.role.x, packet.role.y], [20002, 61, 70]);
    assert.equal(packet.role.dungeon, undefined);
    // A role saved on a dungeon floor without a record goes next to the NPC.
    const lost = { scene: 20045, x: 5, y: 5 };
    fixture.game.instances.login(lost);
    assert.equal(lost.scene, 20002);
    assert.ok(Math.abs(lost.x - 59) <= 3 && Math.abs(lost.y - 67) <= 3);
  } finally {
    fixture.close();
  }
});

test('normal scenes keep one shared copy keyed by scene id', () => {
  const fixture = harness();
  try {
    const first = fixture.player('A'),
      body = fixture.player('B');
    assert.equal(fixture.world.instances.has(20002), true);
    assert.equal(first.entity.place, undefined);
    assert.equal(sees(fixture, first, body), true);
  } finally {
    fixture.close();
  }
});

test('activity BOSS tab lists verified scheduled bosses; card tabs answer an empty page', (time) => {
  time.mock.timers.enable({ apis: ['Date'], now: new Date(2026, 11, 4, 9, 0, 0) });
  const fixture = harness();
  try {
    const first = fixture.player('A');
    fixture.game.handle(first, 950, Buffer.alloc(0));
    const packet = fixture.last(first, 970).b;
    let options = 0;
    const str = () => {
      const count = packet.readUInt16BE(options);
      options += 2;
      const text = packet.toString('utf8', options, options + count);
      options += count;
      return text;
    };
    assert.equal(str(), '12:30');
    assert.equal(packet.readInt32BE(options), 3.5 * 3600);
    options += 4;
    const count = packet[options++];
    assert.ok(count >= 10);
    const id = packet.readInt32BE(options);
    options += 4;
    assert.equal(id, 1082);
    assert.equal(str(), 'Hoắc Đô');
    options += 2;
    assert.equal(packet.readInt32BE(options), 10019);
    options += 4;
    assert.equal(str(), 'Xích Doan');
    assert.equal(packet.readInt32BE(options), 20160);
    fixture.game.handle(
      first,
      951,
      body((writer) => writer.u8(1).u16(1)),
    );
    assert.deepEqual([...fixture.last(first, 971).b], [1, 0, 1, 0, 1, 0]);
  } finally {
    fixture.close();
  }
});

test('the Truyền Tống list now carries the three extra chains with their floor counts', () => {
  const fixture = harness();
  try {
    const first = fixture.player('A');
    fixture.game.handle(
      first,
      650,
      body((writer) => writer.i32(1656)),
    );
    const packet = fixture.last(first, 670).b;
    assert.equal(packet[4], catalog.dungeons.length, 'every loaded dungeon is offered');
    assert.equal(doanh.floors.length, 20);
    assert.equal(mecung.floors.length, 16);
    assert.equal(cangjing.floors.length, 10);
    // The three chains and their scenes resolve and are walkable in the loaded world.
    for (const def of [doanh, mecung, cangjing])
      for (const floor of def.floors) {
        assert.ok(scenes.has(floor), 'scene ' + floor + ' loaded');
        assert.ok(collision.maps.get(floor), 'grid ' + floor);
      }
  } finally {
    fixture.close();
  }
});

test('Doanh Trại: solo private copy, HUD, reference-pack + borrowed monsters, full 20-floor traverse and cleanup', (time) => {
  time.mock.timers.enable({ apis: ['Date', 'setTimeout'], now: new Date(2026, 11, 4, 10, 0, 0) });
  const fixture = harness();
  try {
    const first = fixture.player('A'),
      body = fixture.player('B');
    fixture.enter(first, doanh);
    fixture.enter(body, doanh);
    assert.equal(first.role.scene, doanh.floors[0]);
    assert.equal(
      fixture.last(first, 102).b.readInt32BE(0),
      doanh.floors[0],
      'protocol scene id unchanged',
    );
    assert.notEqual(first.place.key, body.place.key);
    assert.equal(fixture.world.instances.has(doanh.floors[0]), false, 'no shared copy');
    assert.equal(sees(fixture, first, body), false);
    const hud = fixture.last(first, 675).b;
    assert.equal(hud.readInt32BE(0), 113);
    assert.deepEqual(hudRounds(hud), { round: 1, rounds: 20 }, 'HUD shows floor 1/20');
    const { visited, spawns } = traverse(fixture, first, doanh);
    assert.deepEqual(
      visited,
      doanh.floors.map((_, i) => i),
      'reached every one of the 20 floors in order',
    );
    assert.ok(spawns.length > 0, 'at least some floors spawned monsters');
    // Verified floors keep their reference packs; the seven data-less floors borrow (LOCAL, see floorMonsters).
    for (const spawn of spawns) {
      assert.ok(Number.isInteger(spawn.cfgId) && spawn.cfgId > 0, 'verified cfgId ' + spawn.cfgId);
      const borrowedFloor = String(spawn.entity.scene) in doanh.floorMonsters;
      assert.equal(spawn.placement, borrowedFloor ? 'local-borrowed' : 'reference-pack');
    }
    const run = fixture.game.instances.runs.get(first.place.run);
    assert.equal(run.done, true, 'finished the chain');
    assert.ok((first.role.exp || 0) > 0);
    const key = first.place.key;
    time.mock.timers.tick(catalog.closeAfterClearSecs * 1000);
    fixture.game.instances.sweep();
    fixture.settle();
    assert.equal(first.role.scene, 20002);
    assert.equal(first.place, null);
    assert.equal(fixture.world.instances.has(key), false, 'copy cleaned up');
  } finally {
    fixture.close();
  }
});

// ── Borrowed floors (LOCAL rule, floorMonsters in instances.json) ─────────────────────────────────
const monstersModule = require('../../src/gameplay/monsters/monsters.cjs');
const spawnsOf = (scene) => monstersModule.spawns(scene, collision.maps.get(scene));
const factory = (data = catalog) =>
  require('../../src/gameplay/activities/instances.cjs')({
    send() {},
    clients: new Set(),
    save() {},
    world: {},
    scenes,
    collision,
    data,
  });
// The floors the verified pipeline leaves empty (the dungeon pass marked them none-verified).
const EMPTY = {
  113: [20061, 20062, 20064, 20115, 20067, 20068, 20069],
  114: [
    20033, 20177, 20178, 20179, 20180, 20181, 20182, 20183, 20184, 20185, 20186, 20187, 20188,
    20189, 20191,
  ],
  115: [20231, 20232, 20233, 20234, 20235, 20236, 20237, 20238, 20239, 20240],
};
const originalRows = Object.values(
  require('../../../resolved-data/original-monsters.json').scenes,
).flat();
const referenceModels = require('../../../resolved-data/volamcm/monster-models.json');
const verifiedMonster = (role) =>
  originalRows.some(
    (originalRow) =>
      originalRow.cfgId === role.cfgId &&
      originalRow.name === role.name &&
      originalRow.model === role.model,
  ) ||
  (referenceModels[role.cfgId]?.name === role.name &&
    referenceModels[role.cfgId]?.avatarId === role.model);
const mixKey = (role) => `${role.cfgId}|${role.name}|${role.model}`;
const mixOf = (rows) =>
  rows.reduce((total, row) => total.set(mixKey(row), (total.get(mixKey(row)) || 0) + 1), new Map());

function hudKills(body) {
  let options = 4;
  options += 2 + body.readUInt16BE(options);
  options += 4 + 4 + 1 + 2 + 2;
  return { killed: body.readInt32BE(options), total: body.readInt32BE(options + 4) };
}

test('Mê Cung: every floor must be cleared (15 borrow the Chuột Mê Cung of floor 15) and the run completes', (time) => {
  time.mock.timers.enable({ apis: ['Date', 'setTimeout'], now: new Date(2026, 11, 4, 10, 0, 0) });
  const fixture = harness();
  try {
    const first = fixture.player('A');
    fixture.enter(first, mecung);
    const exp = first.role.exp || 0;
    assert.equal(first.role.scene, 20033);
    assert.equal(fixture.last(first, 675).b.readInt32BE(0), 114);
    const { visited, spawns, counts } = traverse(fixture, first, mecung);
    assert.deepEqual(
      visited,
      mecung.floors.map((_, i) => i),
      'reached all 16 floors',
    );
    assert.deepEqual(
      counts,
      mecung.floors.map(() => 40),
      '40 Chuột Mê Cung on every floor',
    );
    for (const spawn of spawns) {
      assert.equal(spawn.cfgId, 13033);
      assert.equal(spawn.name, 'Chuột Mê Cung');
      assert.equal(spawn.model, 10043);
      assert.equal(
        spawn.placement,
        spawn.entity.scene === 20190 ? 'reference-pack' : 'local-borrowed',
      );
    }
    assert.equal(
      fixture.game.instances.runs.get(first.place.run).done,
      true,
      'clearing floor 16 completes the run',
    );
    assert.ok((first.role.exp || 0) > exp);
  } finally {
    fixture.close();
  }
});

test('Tàng Kinh Các: every floor borrows verified Chiến Trường monsters, must be cleared, and the run completes', (time) => {
  time.mock.timers.enable({ apis: ['Date', 'setTimeout'], now: new Date(2026, 11, 4, 10, 0, 0) });
  const fixture = harness();
  try {
    const first = fixture.player('A'),
      packet = fixture.player('B');
    fixture.enter(first, cangjing);
    fixture.enter(packet, cangjing);
    assert.equal(first.role.scene, 20231);
    assert.notEqual(first.place.key, packet.place.key, 'private copy per player');
    const hud = fixture.last(first, 675).b;
    assert.equal(hud.readInt32BE(0), 115, 'HUD names the instance');
    assert.deepEqual(hudRounds(hud), { round: 1, rounds: 10 });
    assert.deepEqual(
      hudKills(hud),
      { killed: 0, total: 12 },
      'HUD total counts the borrowed monsters',
    );
    const { visited, spawns, counts } = traverse(fixture, first, cangjing);
    assert.deepEqual(
      visited,
      cangjing.floors.map((_, i) => i),
      'reached all 10 floors',
    );
    // 24 on Chiến Trường's 16k walkable tiles, scaled (clamped x0.5) to 12; floors 8-10 are larger.
    assert.deepEqual(counts, [12, 12, 12, 12, 12, 12, 12, 18, 18, 18]);
    const source = new Set(spawnsOf(20010).map((result) => result.cfgId));
    for (const spawn of spawns) {
      assert.ok(source.has(spawn.cfgId), 'Chiến Trường monster ' + spawn.cfgId);
      assert.equal(spawn.placement, 'local-borrowed');
    }
    const run = fixture.game.instances.runs.get(first.place.run);
    assert.equal(run.done, true, 'clearing floor 10 completes the run');
    const key = first.place.key;
    time.mock.timers.tick(catalog.closeAfterClearSecs * 1000);
    fixture.game.instances.sweep();
    fixture.settle();
    assert.equal(first.role.scene, 20002);
    assert.equal(first.place, null);
    assert.equal(fixture.world.instances.has(key), false);
    // The other copy can still walk out of the entrance exit before clearing anything.
    assert.equal(fixture.last(packet, 678).b.at(-1), 0, "b's first gate is closed");
    const exit = scenes.get(20231).trans.find((portal) => portal.target === 20002);
    packet.role.x = exit.x;
    packet.role.y = exit.y;
    fixture.world.move(packet.entity, exit.x, exit.y);
    fixture.game.handle(
      packet,
      654,
      body((writer) => writer.i16(exit.x).i16(exit.y)),
    );
    fixture.game.instances.sweep();
    fixture.settle();
    assert.equal(packet.role.scene, 20002);
    assert.equal(packet.place, null);
  } finally {
    fixture.close();
  }
});

test('every previously empty floor now spawns real, verified monsters; nothing else is borrowed', () => {
  const inst = factory();
  for (const def of [doanh, mecung, cangjing]) {
    assert.deepEqual(
      Object.keys(def.floorMonsters).map(Number).sort(),
      [...EMPTY[def.id]].sort(),
      def.name + ': exactly the empty floors are filled',
    );
    for (const scene of def.floors) {
      if (!EMPTY[def.id].includes(scene)) {
        assert.equal(inst.spawns(scene), null, scene + ' keeps its verified spawns');
        assert.ok(spawnsOf(scene).length > 0);
        continue;
      }
      assert.equal(spawnsOf(scene).length, 0, scene + ' has no verified data of its own');
      assert.equal(def.floorMonsters[scene].source, 'local-borrowed');
      const rows = inst.spawns(scene);
      assert.ok(rows?.length > 0, scene + ' now spawns monsters');
      for (const row of rows) {
        assert.ok(
          verifiedMonster(row),
          `${scene}: ${row.cfgId} ${row.name} model ${row.model} is in verified data`,
        );
        assert.ok(row.maxHp > 0);
        assert.equal(row.placement, 'local-borrowed');
        assert.equal(row.borrowedFrom, def.floorMonsters[scene].from);
        assert.ok(row.exp > 0 && row.copper > 0, 'borrowed monsters are not guards');
      }
    }
  }
  // No catalogued floor is left without monsters: the arrival auto-open path is a fallback only.
  for (const def of catalog.dungeons)
    for (const scene of def.floors)
      if (scenes.has(scene) && collision.maps.get(scene))
        assert.ok((inst.spawns(scene) || spawnsOf(scene)).length > 0, scene + ' has monsters');
});

test('floorMonsters picks its sources by the stated rules', () => {
  const world = new Map(
    require('../../../resolved-data/world.json').scenes.map((scene) => [scene.id, scene]),
  );
  for (const def of [doanh, mecung, cangjing]) {
    const verified = def.floors.map((floor) => spawnsOf(floor).length > 0),
      rule = [];
    def.floors.forEach((scene, i) => {
      if (verified[i]) return;
      const spec = def.floorMonsters[scene];
      // 1. nearest earlier floor holding monsters (verified, or itself filled from an earlier floor or
      //    another chain — a copy of a LATER floor is not "earlier data", its successors go to the source).
      let j = i - 1;
      while (j >= 0 && !(verified[j] || ['earlier-floor', 'level-band'].includes(rule[j]))) j--;
      if (j >= 0) {
        rule[i] = 'earlier-floor';
        assert.deepEqual(
          [spec.rule, spec.from],
          ['earlier-floor', def.floors[j]],
          `${def.name} floor ${i + 1}`,
        );
        return;
      }
      // 2. otherwise the nearest floor of the chain that has verified monsters.
      const has = def.floors
        .map((floor, index) => index)
        .filter((key) => verified[key])
        .sort((x, y) => Math.abs(x - i) - Math.abs(y - i));
      if (has.length) {
        rule[i] = 'nearest-floor';
        assert.deepEqual(
          [spec.rule, spec.from],
          ['nearest-floor', def.floors[has[0]]],
          `${def.name} floor ${i + 1}`,
        );
        return;
      }
      // 3. no data in the chain: a verified scene whose level band holds levelMin.
      rule[i] = 'level-band';
      assert.equal(spec.rule, 'level-band');
      assert.ok(!def.floors.includes(spec.from));
      const [lo, hi] = (world.get(spec.from)?.info?.level || '').match(/\d+/g).map(Number);
      assert.ok(
        def.levelMin >= lo && def.levelMin <= hi,
        `${spec.from} band ${lo}-${hi} holds levelMin ${def.levelMin}`,
      );
      assert.ok(spawnsOf(spec.from).length > 0);
    });
  }
});

test("borrowed monsters keep the source floor's names, models and mix", () => {
  const inst = factory();
  for (const def of [doanh, mecung, cangjing])
    for (const scene of EMPTY[def.id]) {
      const from = def.floorMonsters[scene].from,
        src = inst.spawns(from) || spawnsOf(from),
        rows = inst.spawns(scene);
      const first = mixOf(rows),
        body = mixOf(src);
      assert.deepEqual(
        [...first.keys()].sort(),
        [...body.keys()].sort(),
        `${scene} copies the types of ${from}`,
      );
      // Same counts where the floors are the same size; a uniform mix stays uniform when scaled.
      const ratio = [...first.keys()].map((key) => first.get(key) / body.get(key));
      assert.ok(
        ratio.every((x) => x === ratio[0]),
        `${scene} keeps the proportions of ${from}`,
      );
      if (def.id !== 115) assert.ok(ratio[0] === 1, `${scene} same-size floor keeps the counts`);
    }
  // The Doanh Trại bosses come along: 20061 copies 20110's single Thập Phu Vệ Sĩ.
  assert.deepEqual([...mixOf(inst.spawns(20061))], [['7307|Thập Phu Vệ Sĩ|10011', 1]]);
});

test('the difficulty ramp raises level and HP per floor walked from an earlier source, and is off at ramp 0', () => {
  const base = new Map(spawnsOf(20010).map((result) => [result.cfgId, result]));
  const at = (inst, scene) => inst.spawns(scene);
  const on = factory(),
    off = factory({ ...catalog, borrowRamp: 0 });
  const ramp = catalog.borrowRamp;
  assert.ok(ramp.levelsPerFloor > 0 && ramp.hpPerFloor > 0, 'ramp on by default');
  cangjing.floors.forEach((scene, i) => {
    for (const role of at(on, scene)) {
      const body = base.get(role.cfgId);
      assert.equal(role.rampSteps, i);
      assert.equal(role.level, body.level + ramp.levelsPerFloor * i, `${scene} level`);
      assert.equal(role.maxHp, Math.round(body.maxHp * (1 + ramp.hpPerFloor * i)), `${scene} hp`);
      assert.equal(
        role.exp,
        monstersModule.rewards({ cfgId: role.cfgId, level: role.level }).exp,
        'EXP follows the ramped level',
      );
    }
    for (const result of at(off, scene)) {
      const body = base.get(result.cfgId);
      assert.equal(result.level, body.level);
      assert.equal(result.maxHp, body.maxHp);
      assert.equal(result.rampSteps, 0);
    }
  });
  // Floor 1 borrows from another chain: no ramp. Floors 2-10 climb one step per floor.
  const level = (state) => Math.max(...at(on, state).map((result) => result.level)),
    hp = (state) => Math.max(...at(on, state).map((result) => result.maxHp));
  for (let i = 1; i < cangjing.floors.length; i++) {
    assert.ok(level(cangjing.floors[i]) > level(cangjing.floors[i - 1]));
    assert.ok(hp(cangjing.floors[i]) > hp(cangjing.floors[i - 1]));
  }
  // Mê Cung: floors 1-14 copy the LATER floor 15 unramped; floor 16 is one floor past it. A source
  // without a captured grade (level 0) keeps level 0: only its HP ramps.
  const rat = spawnsOf(20190)[0];
  for (const result of at(on, 20033)) {
    assert.equal(result.maxHp, rat.maxHp);
    assert.equal(result.level, rat.level);
  }
  for (const result of at(on, 20191)) {
    assert.equal(result.maxHp, Math.round(rat.maxHp * (1 + ramp.hpPerFloor)));
    assert.equal(result.level, 0);
  }
  // Doanh Trại floor 3 (20061) is one floor past floor 2 (20110).
  assert.equal(
    at(on, 20061)[0].maxHp,
    Math.round(spawnsOf(20110)[0].maxHp * (1 + ramp.hpPerFloor)),
  );
  assert.equal(at(off, 20061)[0].maxHp, spawnsOf(20110)[0].maxHp);
  // A per-dungeon "ramp": 0 wins over the shared ramp; maxFloors caps it; countPerFloor adds monsters.
  const perDungeon = factory({
    ...catalog,
    dungeons: catalog.dungeons.map((dungeon) =>
      dungeon.id === 115 ? { ...dungeon, ramp: 0 } : dungeon,
    ),
  });
  assert.equal(
    level(cangjing.floors[9]),
    Math.max(...at(perDungeon, cangjing.floors[9]).map((result) => result.level)) +
      ramp.levelsPerFloor * 9,
  );
  assert.equal(
    at(perDungeon, 20061)[0].maxHp,
    at(on, 20061)[0].maxHp,
    'other dungeons keep the shared ramp',
  );
  const capped = factory({ ...catalog, borrowRamp: { ...ramp, maxFloors: 3 } });
  for (const result of at(capped, cangjing.floors[9]))
    assert.equal(result.level, base.get(result.cfgId).level + ramp.levelsPerFloor * 3);
  const more = factory({ ...catalog, borrowRamp: { ...ramp, countPerFloor: 1 } });
  assert.equal(
    at(more, cangjing.floors[1]).length,
    at(on, cangjing.floors[1]).length + 6,
    'one more of each of the 6 types',
  );
});

test('borrowed monsters stand only on walkable, reachable ground of their own floor, clear of portals and the gate', () => {
  const inst = factory();
  const near = (first, body, count) =>
    Math.max(Math.abs(first.x - body.x), Math.abs(first.y - body.y)) <= count;
  for (const def of [doanh, mecung, cangjing])
    EMPTY[def.id].forEach((scene) => {
      const grid = collision.maps.get(scene),
        s = scenes.get(scene),
        i = def.floors.indexOf(scene),
        next = nextPort(def, i),
        rows = inst.spawns(scene);
      const anchors = [...(s.trans || []), ...(s.npcs || []), ...(next ? [next] : [])];
      // Reachable: flood the floor from its exit portal's nearest walkable tile.
      const exit = s.trans.find((portal) => portal.target === 20002);
      let start = null;
      for (let index = 0; index <= 30 && !start; index++)
        for (let dx = -index; dx <= index && !start; dx++)
          for (let dy = -index; dy <= index; dy++)
            if (!grid.solid(exit.x + dx, exit.y + dy)) {
              start = { x: exit.x + dx, y: exit.y + dy };
              break;
            }
      const seen = new Set([start.y * grid.w + start.x]),
        queue = [start];
      for (let key = 0; key < queue.length; key++) {
        const peer = queue[key];
        for (const [dx, dy] of [
          [0, 1],
          [1, 0],
          [0, -1],
          [-1, 0],
        ]) {
          const x = peer.x + dx,
            y = peer.y + dy;
          if (!seen.has(y * grid.w + x) && grid.canStep(peer.x, peer.y, x, y)) {
            seen.add(y * grid.w + x);
            queue.push({ x, y });
          }
        }
      }
      for (const row of rows) {
        assert.equal(grid.solid(row.x, row.y), false, `${scene} (${row.x},${row.y}) walkable`);
        assert.ok(
          seen.has(row.y * grid.w + row.x),
          `${scene} (${row.x},${row.y}) reachable from the entrance`,
        );
        assert.ok(
          !anchors.some((anchor) => near(row, anchor, 4)),
          `${scene} (${row.x},${row.y}) clear of portals, NPCs and the next gate`,
        );
        assert.ok(row.x > 2 && row.y > 2 && row.x < grid.w - 3 && row.y < grid.h - 3);
      }
      for (const row of rows)
        for (const entry of rows)
          if (row !== entry) assert.ok(!near(row, entry, 2), `${scene} monsters spaced apart`);
      assert.equal(new Set(rows.map((row) => row.id)).size, rows.length, 'unique ids');
    });
});
