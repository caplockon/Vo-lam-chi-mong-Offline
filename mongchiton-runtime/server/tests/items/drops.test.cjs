const { test } = require('node:test'),
  assert = require('node:assert/strict');
const { World } = require('../../src/world/world.cjs');
const { Writer } = require('../../src/network/codec.cjs');
const createDrops = require('../../src/gameplay/items/drops.cjs');
const createInventory = require('../../src/gameplay/items/inventory.cjs');
const { defaults } = require('../../src/gameplay/character/auto-play.cjs');
const rules = require('../../data/items/drop-rules.json');

function readGround(body) {
  let peer = 0;
  const u8 = () => body[peer++],
    u16 = () => {
      peer += 2;
      return body.readUInt16BE(peer - 2);
    },
    i16 = () => {
      peer += 2;
      return body.readInt16BE(peer - 2);
    };
  const u32 = () => {
      peer += 4;
      return body.readUInt32BE(peer - 4);
    },
    i32 = () => {
      peer += 4;
      return body.readInt32BE(peer - 4);
    };
  const str = () => {
    const count = u16();
    peer += count;
    return body.toString('utf8', peer - count, peer);
  };
  const out = [];
  for (let count = u16(); count > 0; count--)
    out.push({
      id: u32(),
      fresh: u8(),
      x: i16(),
      y: i16(),
      item: i32(),
      count: i32(),
      quality: u8(),
      avatar: i32(),
      label: str(),
      flags: u8(),
    });
  assert.equal(peer, body.length, 'S250 body fully consumed');
  return out;
}

// `queue` feeds the RNG; once empty it returns `rest` (0.99 misses every roll).
function setup({ queue = [], rest = 0.99, members } = {}) {
  let time = 1_000_000;
  const packets = [],
    world = new World({ enter: () => {}, leave: () => {} });
  const send = (ws, id, callback) => {
    const writer = new Writer();
    callback(writer);
    packets.push({ ws, id, b: writer.bytes() });
  };
  const inventory = createInventory({ send, save: () => {}, self: () => {}, sheet: () => {} });
  const notices = [];
  const drops = createDrops({
    send,
    world,
    save: () => {},
    notice: (ws, text) => notices.push({ ws, text }),
    members,
    random: () => (queue.length ? queue.shift() : rest),
    now: () => time,
    grant: (role, id, count) => inventory.grant(role, id, count),
  });
  const player = (id, x = 80, y = 20) => {
    const ws = {
      ready: true,
      readyState: 1,
      role: { id, name: 'P' + id, party: 1, level: 10, copper: 0, scene: 20001, x, y },
    };
    inventory.init(ws.role);
    ws.entity = { id, scene: 20001, x, y, peer: ws };
    world.add(ws.entity);
    return ws;
  };
  const monster = (over = {}) => ({
    id: 10020001001,
    cfgId: 1000,
    name: 'Cáo Trắng',
    level: 10,
    exp: 185,
    x: 80,
    y: 20,
    entity: { scene: 20001 },
    ...over,
  });
  const move = (ws, x, y) => {
    ws.role.x = x;
    ws.role.y = y;
    world.move(ws.entity, x, y);
  };
  return {
    drops,
    world,
    packets,
    notices,
    inventory,
    player,
    monster,
    move,
    advance: (ms) => {
      time += ms;
    },
    now: () => time,
    pick: (ws, id) => {
      const packet = Buffer.alloc(4);
      packet.writeInt32BE(id);
      return drops.handle(ws, 270, packet);
    },
  };
}

test('every drop id is an original catalogue item, never a local 900xxx one', () => {
  const defs = new Map(
    createInventory.itemDefinitions.map((itemDefinition) => [itemDefinition.id, itemDefinition]),
  );
  const original = new Set(
    [
      ...require('../../../resolved-data/original-mall.json').items,
      ...require('../../data/items/original-items.json').items,
    ].map((definition) => definition.id),
  );
  for (const pool of rules.pools)
    for (const item of pool.items) {
      assert.ok(original.has(item.id), `${item.id} comes from captured data`);
      assert.ok(item.id < 900000 || item.id > 999999, `${item.id} is not a local id`);
      assert.equal(
        defs.get(item.id)?.name,
        item.name,
        `${item.id} is in the item catalogue under the same name`,
      );
      if (pool.category === 'equip')
        assert.ok(
          item.minLevel >= (defs.get(item.id).limitGrade || 0) - 5,
          `${item.id} matches monster level`,
        );
    }
  assert.match(rules.source, /LOCAL/);
});

test('a kill drops level-appropriate items on walkable tiles, visible through the AOI as S250', () => {
  const fixture = setup({ rest: 0 });
  const first = fixture.player(1),
    body = fixture.player(2, 85, 22),
    far = fixture.player(3, 300, 300);
  const list = fixture.drops.killed(first, fixture.monster());
  assert.equal(list.length, rules.normal.maxPerKill);
  assert.deepEqual(
    list.map((i) => i.itemId),
    [2014, 1001, 1201],
    'first eligible row of each pool at level 10',
  );
  assert.equal(new Set(list.map((i) => i.x + ':' + i.y)).size, list.length, 'one drop per tile');
  for (const peer of [first, body]) {
    const shown = fixture.packets
      .filter((packet) => packet.ws === peer && packet.id === 250)
      .flatMap((packet) => readGround(packet.b));
    assert.deepEqual(
      shown.map((state) => state.id),
      list.map((i) => i.id),
    );
    assert.ok(shown.every((state) => state.fresh === 1 && state.avatar === rules.itemAvatar));
    assert.equal(shown[0].label, 'Tục Mệnh Đơn');
  }
  assert.equal(
    fixture.packets.some((packet) => packet.ws === far && packet.id === 250),
    false,
    'outside the AOI sees nothing',
  );
  // Walking into range later shows the same items, no longer fresh.
  fixture.packets.length = 0;
  fixture.move(far, 82, 21);
  const late = fixture.packets
    .filter((packet) => packet.ws === far && packet.id === 250)
    .flatMap((packet) => readGround(packet.b));
  assert.equal(late.length, 3);
  assert.ok(late.every((state) => state.fresh === 0));
});

test('equipment needs a monster near its level and a boss rolls more and better', () => {
  const low = setup({ rest: 0 });
  assert.ok(
    !low.drops
      .roll({ cfgId: 1000, level: 10 }, { party: 1 })
      .some((definition) => definition.category === 'equip'),
  );
  const boss = setup({ rest: 0 });
  const bossId = [...require('../../../resolved-data/client-data/mobs.json').types['2']][0];
  assert.ok(boss.drops.isBoss({ cfgId: bossId }));
  const loot = boss.drops.roll({ cfgId: bossId, level: 40 }, { party: 1 });
  assert.equal(loot.length, rules.boss.maxPerKill);
  const normal = boss.drops.roll({ cfgId: 1000, level: 40 }, { party: 1 });
  assert.ok(normal.length < loot.length);
  const gear = setup({ queue: [0.99, 0.99, 0.99, 0, 0, 0] }).drops.roll(
    { cfgId: 1000, level: 40 },
    { party: 1 },
  );
  assert.deepEqual(
    gear.map((definition) => [definition.itemId, definition.category, definition.rare]),
    [[102301, 'equip', true]],
  );
});

test('money drops as the client money item (-1) and adds copper on pickup', () => {
  // Level 10: drug, material and other each miss one roll (equipment has nothing eligible), then
  // the money roll hits and 0.5 makes the amount exactly (5 + 2 × 10) × 1.
  const fixture = setup({ queue: [0.99, 0.99, 0.99, 0, 0.5] });
  const first = fixture.player(1);
  const [coin] = fixture.drops.killed(first, fixture.monster());
  assert.equal(coin.itemId, -1);
  assert.equal(coin.count, 25);
  assert.equal(coin.label, '25 đồng');
  fixture.move(first, coin.x, coin.y);
  fixture.pick(first, coin.id);
  assert.equal(first.role.copper, 25);
  const gain = fixture.packets.find((packet) => packet.id === 244);
  assert.deepEqual([gain.b.readInt32BE(0), gain.b.readInt32BE(4), gain.b[8]], [-1, 25, 1]);
  assert.match(fixture.notices.at(-1).text, /Nhặt được 25 đồng/);
});

test('the killer and their team are protected for the window, then anyone may pick up', () => {
  const fixture = setup({ rest: 0, members: (ws) => (ws.role.id === 1 ? [1, 2] : [ws.role.id]) });
  const a = fixture.player(1),
    mate = fixture.player(2),
    other = fixture.player(3);
  const [first, second] = fixture.drops.killed(a, fixture.monster());
  fixture.move(other, first.x, first.y);
  fixture.pick(other, first.id);
  assert.ok(fixture.drops.items.has(first.id), 'stranger refused');
  assert.match(fixture.notices.at(-1).text, /bảo hộ.*30 giây/);
  fixture.move(mate, second.x, second.y);
  fixture.pick(mate, second.id);
  assert.equal(fixture.drops.items.has(second.id), false, 'team member may pick up at once');
  fixture.advance(rules.protectMs);
  fixture.pick(other, first.id);
  assert.equal(fixture.drops.items.has(first.id), false, 'free-for-all after the window');
  assert.equal(
    other.role.inventory.slots.find((slot) => slot.id === first.itemId)?.count,
    first.count,
  );
});

test('pickup goes into the bag, checks distance, and removes the item for every viewer', () => {
  const fixture = setup({ rest: 0 });
  const first = fixture.player(1, 70, 20),
    body = fixture.player(2, 82, 22);
  const [item] = fixture.drops.killed(first, fixture.monster());
  fixture.pick(first, item.id);
  assert.match(fixture.notices.at(-1).text, /quá xa/);
  fixture.move(first, item.x + 2, item.y);
  fixture.packets.length = 0;
  fixture.pick(first, item.id);
  assert.equal(
    first.role.inventory.slots.find((slot) => slot.id === 2014)?.count,
    1 + 0,
    'into the bag',
  );
  assert.ok(first.role.inventory.slots.find((slot) => slot.id === 2014).slot >= 100);
  for (const peer of [first, body]) {
    const gone = fixture.packets.find((packet) => packet.ws === peer && packet.id === 251);
    assert.equal(gone.b.readUInt32BE(2), item.id);
  }
  const gain = fixture.packets.find((packet) => packet.ws === first && packet.id === 244);
  assert.deepEqual([gain.b.readInt32BE(0), gain.b.readInt32BE(4), gain.b[8]], [2014, 1, 1]);
  fixture.pick(first, item.id);
  assert.match(fixture.notices.at(-1).text, /biến mất/);
  fixture.pick(first, -1);
  assert.match(fixture.notices.at(-1).text, /không có vật phẩm/);
  assert.throws(() => fixture.drops.handle(first, 270, Buffer.alloc(3)), /pickup length/);
});

test('a full bag refuses the pickup and leaves the item on the ground', () => {
  const fixture = setup({ rest: 0 });
  const first = fixture.player(1);
  first.role.inventory.slots = Array.from({ length: 30 }, (_, i) => ({
    slot: 100 + i,
    id: 1003,
    count: 99999,
  }));
  const [item] = fixture.drops.killed(first, fixture.monster());
  fixture.move(first, item.x, item.y);
  fixture.pick(first, item.id);
  assert.match(fixture.notices.at(-1).text, /Túi đồ đã đầy/);
  assert.ok(fixture.drops.items.has(item.id));
  assert.equal(first.role.inventory.slots.length, 30);
});

test('drops despawn after the timer', () => {
  const fixture = setup({ rest: 0 });
  const first = fixture.player(1);
  const list = fixture.drops.killed(first, fixture.monster());
  fixture.advance(rules.despawnMs - 1);
  fixture.drops.tick();
  assert.equal(fixture.drops.items.size, list.length);
  fixture.packets.length = 0;
  fixture.advance(1000);
  fixture.drops.tick();
  assert.equal(fixture.drops.items.size, 0);
  assert.deepEqual(
    fixture.packets
      .filter((packet) => packet.id === 251)
      .map((packet) => packet.b.readUInt32BE(2))
      .sort(),
    list.map((i) => i.id).sort(),
  );
  assert.equal(fixture.world.instance(20001).entities.has(list[0].id), false);
});

test('guards, the training dummy and rewardless kills drop nothing', () => {
  const fixture = setup({ rest: 0 });
  const first = fixture.player(1);
  for (const definition of [
    fixture.monster({ cfgId: 2456 }),
    fixture.monster({ cfgId: 2457 }),
    fixture.monster({ id: 500001, cfgId: 0 }),
    fixture.monster({ exp: 0 }),
  ])
    assert.deepEqual(fixture.drops.killed(first, definition), []);
  assert.equal(fixture.drops.items.size, 0);
});

test('auto-pickup follows the auto config and walks with the auto move packet', () => {
  const fixture = setup({ rest: 0 });
  const first = fixture.player(1, 70, 20),
    auto = { x: 70, y: 20, next: 0 };
  const list = fixture.drops.killed(first, fixture.monster());
  const current = defaults();
  assert.equal(
    fixture.drops.autoPick(first, current, auto, fixture.now()),
    false,
    'nothing ticked, nothing picked',
  );
  current.isAutoPickUpDrug = 1;
  fixture.packets.length = 0;
  assert.equal(fixture.drops.autoPick(first, current, auto, fixture.now()), true);
  const move = fixture.packets.find((packet) => packet.id === 1135);
  const drug = list.find((i) => i.itemId === 2014);
  assert.deepEqual([move.b.readInt16BE(0), move.b.readInt16BE(2)], [drug.x, drug.y]);
  assert.equal(fixture.drops.autoPick(first, current, auto, fixture.now()), true, 'still walking');
  fixture.move(first, drug.x, drug.y);
  assert.equal(fixture.drops.autoPick(first, current, auto, fixture.now()), true);
  assert.equal(fixture.drops.items.has(drug.id), false);
  assert.equal(first.role.inventory.slots.find((slot) => slot.id === 2014)?.count, 1);
  assert.equal(
    fixture.drops.autoPick(first, current, auto, fixture.now()),
    false,
    'materials and others stay: their boxes are off',
  );
  current.isAutoPickUpCaiLiao = 1;
  current.afkRangeCount = 1;
  auto.x = 0;
  auto.y = 0;
  assert.equal(
    fixture.drops.autoPick(first, current, auto, fixture.now()),
    false,
    'outside the AFK range',
  );
});

test('auto-pickup gives up an unreachable drop within 3 s and a stuck one at once', () => {
  const fixture = setup({ rest: 0 });
  const a = fixture.player(1, 70, 20),
    auto = { x: 70, y: 20, next: 0 };
  fixture.drops.killed(a, fixture.monster());
  const current = Object.assign(defaults(), { isAutoPickUpDrug: 1 });
  const moves = () => fixture.packets.filter((packet) => packet.id === 1135).length;
  fixture.packets.length = 0;
  // The player does not move at all: the first wait runs out and the item is skipped, no second try.
  assert.equal(fixture.drops.autoPick(a, current, auto, fixture.now()), true);
  assert.equal(moves(), 1);
  const first = a.loot.id;
  fixture.advance(3000);
  assert.equal(
    fixture.drops.autoPick(a, current, auto, fixture.now()),
    false,
    'skipped after one wait of at most 3 s',
  );
  assert.equal(moves(), 1);
  assert.ok(a.lootSkip.has(first));
  // A player who walks but never arrives gets two tries in all.
  const body = fixture.player(2, 70, 20),
    autoB = { x: 70, y: 20, next: 0 };
  fixture.drops.killed(body, fixture.monster({ id: 10020001002 }));
  fixture.packets.length = 0;
  assert.equal(fixture.drops.autoPick(body, current, autoB, fixture.now()), true);
  const chased = body.loot.id;
  fixture.move(body, 71, 20);
  fixture.advance(3000);
  assert.equal(
    fixture.drops.autoPick(body, current, autoB, fixture.now()),
    true,
    'moved, so a second try',
  );
  assert.equal(moves(), 2);
  fixture.move(body, 72, 20);
  fixture.advance(3000);
  fixture.drops.autoPick(body, current, autoB, fixture.now());
  assert.ok(body.lootSkip.has(chased), 'never more than two tries per item');
  assert.notEqual(body.loot?.id, chased);
});

test('gameplay wires kills, pickup and auto together', (time) => {
  time.mock.method(Math, 'random', () => 0);
  const packets = [],
    world = new World({ enter: () => {}, leave: () => {} });
  const ws = {
    ready: true,
    readyState: 1,
    role: { id: 100001, name: 'A', level: 1, party: 1, head: 10, scene: 20001, x: 85, y: 92 },
  };
  const game = require('../../src/gameplay/gameplay.cjs')({
    send: (peer, id, callback) => {
      const writer = new Writer();
      callback(writer);
      packets.push({ peer, id, b: writer.bytes() });
    },
    clients: new Set([ws]),
    world,
    save: () => {},
    trainingDummy: false,
    scenes: new Map([[20001, require('../../../resolved-data/scene/20001.json')]]),
    collision: new (require('../../src/world/collision.cjs').CollisionMaps)(
      new Map([[20001, require('../../../resolved-data/scene/20001.json')]]),
      require('node:path').join(__dirname, '../../../resolved-data/map'),
    ),
  });
  try {
    game.init(ws.role);
    ws.entity = { id: ws.role.id, scene: 20001, x: 85, y: 92, peer: ws };
    world.add(ws.entity);
    game.dummy(ws);
    const mob = [...world.instance(20001).entities.values()].find((entity) => entity.actor?.exp);
    Object.assign(ws.role, { x: mob.x, y: mob.y });
    world.move(ws.entity, mob.x, mob.y);
    mob.actor.hp = 1;
    const packet = Buffer.alloc(4);
    packet.writeUInt32BE(mob.id);
    game.handle(ws, 6, packet);
    assert.equal(mob.actor.hp, 0);
    const shown = packets
      .filter((packet) => packet.id === 250)
      .flatMap((packet) => readGround(packet.b));
    assert.ok(shown.length > 0, 'the kill dropped ground items');
    const item = game.drops.items.get(shown[0].id);
    Object.assign(ws.role, { x: item.x, y: item.y });
    world.move(ws.entity, item.x, item.y);
    const payload = Buffer.alloc(4);
    payload.writeInt32BE(item.id);
    assert.equal(game.handle(ws, 270, payload), true);
    assert.equal(game.drops.items.has(item.id), false);
    assert.ok(ws.role.inventory.slots.some((slot) => slot.id === item.itemId));
    // The rest is left to auto: with every pickup box ticked it walks to the next drop first.
    const left = [...game.drops.items.values()];
    assert.ok(left.length > 0);
    ws.role.autoConfig = Object.assign(defaults(), {
      isAutoPickUpDrug: 1,
      isAutoPickUpCaiLiao: 1,
      isAutoPickUpOther: 1,
      isAutoPickUpMoney: 1,
    });
    Object.assign(ws.role, { x: item.x + 3, y: item.y });
    world.move(ws.entity, item.x + 3, item.y);
    game.auto.handle(ws, 1121, Buffer.from([1]));
    packets.length = 0;
    game.auto.tick(ws);
    const move = packets.find((packet) => packet.id === 1135);
    assert.ok(
      move && left.some((i) => i.x === move.b.readInt16BE(0) && i.y === move.b.readInt16BE(2)),
      'auto walks to a drop',
    );
    assert.equal(
      packets.some((packet) => packet.id === 200 || packet.id === 214),
      false,
      'and does not start a fight first',
    );
  } finally {
    game.effects.close();
    game.jump.close();
  }
});

test('a drop inside a private dungeon copy stays in that copy', () => {
  const fixture = setup({ queue: [0.99, 0.99, 0.99, 0, 0.5] });
  const outside = fixture.player(1);
  // A second player at the same tile of the same scene id, but inside a dungeon copy (world key '20001#7').
  const inside = {
    ready: true,
    readyState: 1,
    role: { id: 2, name: 'P2', party: 1, level: 10, copper: 0, scene: 20001, x: 80, y: 20 },
  };
  fixture.inventory.init(inside.role);
  inside.entity = { id: 2, scene: 20001, place: '20001#7', x: 80, y: 20, peer: inside };
  fixture.world.add(inside.entity);
  fixture.packets.length = 0;
  const [coin] = fixture.drops.killed(
    inside,
    fixture.monster({ entity: { scene: 20001, place: '20001#7' } }),
  );
  assert.equal(coin.place, '20001#7');
  assert.ok(
    fixture.world.instances.get('20001#7').entities.has(coin.id),
    'ground item lives in the copy',
  );
  assert.ok(
    !fixture.world.instances.get(20001)?.entities.has(coin.id),
    'and not in the shared scene',
  );
  assert.ok(fixture.packets.some((packet) => packet.id === 250 && packet.ws === inside));
  assert.ok(
    !fixture.packets.some((packet) => packet.id === 250 && packet.ws === outside),
    'the shared scene never sees it',
  );
  fixture.advance(rules.protectMs + 1);
  fixture.move(outside, coin.x, coin.y);
  fixture.pick(outside, coin.id);
  assert.equal(outside.role.copper, 0, 'a player outside the copy cannot pick it up');
  fixture.move(inside, coin.x, coin.y);
  fixture.pick(inside, coin.id);
  assert.equal(inside.role.copper, 25);
});
