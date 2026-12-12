// Sóc Báu / Tầm bảo: using Thông Tím (3300) opens the panel, a round spends one nut and pays one of
// its 16 prizes, and the friendship turns into Thông Vàng. Runs through the real gameplay factory.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Writer } = require('../../src/network/codec.cjs');
const publisher = require('../../src/catalog/publisher.cjs');
const createGameplay = require('../../src/gameplay/gameplay.cjs');
const squirrel = require('../../src/gameplay/activities/squirrel-treasure.cjs');
const { ITEM } = require('../../src/catalog/item-ids.cjs');

const { THONG_TIM, THONG_VANG_DAY_SAO } = ITEM;
const options = { skip: !publisher.present };

function setup(time, { level = 60 } = {}) {
  const packets = [];
  const role = { id: 100002, name: 'SocBau', party: 1, head: 10, level, sex: 0, scene: 20001 };
  const ws = { ready: true, role };
  const game = createGameplay({
    clients: new Set([ws]),
    save: () => {},
    world: { observers: () => [ws] },
    roles: () => [role],
    send: (_, id, callback) => {
      const writer = new Writer();
      callback(writer);
      packets.push({ id, b: writer.bytes() });
    },
  });
  time.after(() => game.effects.close());
  game.init(role);
  ws.entity = { id: role.id, scene: 20001, x: 45, y: 96, peer: ws };
  role.inventory.slots = [{ slot: 100, id: THONG_TIM, count: 2 }];
  const count = (id) =>
    role.inventory.slots
      .filter((item) => item.slot >= 100 && item.id === id)
      .reduce((total, item) => total + item.count, 0);
  const handle = (id, body = Buffer.alloc(0)) => game.handle(ws, id, body);
  const last = (id) => packets.filter((packet) => packet.id === id).at(-1);
  const notices = () =>
    packets.filter((packet) => packet.id === 112).map((packet) => packet.b.toString('utf8', 3));
  return { role, ws, packets, count, handle, last, notices };
}

test(
  'using Thông Tím opens the Tầm bảo panel instead of the not-implemented notice',
  options,
  (time) => {
    const { handle, last, notices, count } = setup(time);

    handle(260, new Writer().i32(THONG_TIM).i16(100).i32(1).bytes());

    assert.equal(last(squirrel.packets.S_OPEN).b.readInt32BE(0), THONG_TIM);
    assert.equal(notices().length, 0);
    assert.equal(count(THONG_TIM), 2, 'opening the panel spends nothing');
  },
);

test('a round spends one nut, shows 16 prizes and pays the drawn one', options, (time) => {
  const { role, handle, last, count } = setup(time);

  handle(squirrel.packets.C_SHOW, new Writer().i32(THONG_TIM).bytes());

  assert.equal(count(THONG_TIM), 1);
  const shown = last(squirrel.packets.S_ITEMS).b;
  assert.equal(shown[1], 0, 'a new round');
  assert.equal(shown[2], 16);
  const round = role.squirrel.round;
  assert.equal(round.box, THONG_TIM);
  assert.ok(round.awards.some((award) => award.stars?.length >= 3 && award.quality === 4));
  for (const award of round.awards.filter((entry) => entry.stars))
    assert.ok(award.stars.length >= 3 && award.stars.length <= 10);
  assert.equal(role.squirrel.points, 3);

  const prize = round.awards.find((award) => award.pos === round.hit);
  const before = count(prize.id);
  handle(squirrel.packets.C_RECEIVE, new Writer().i32(THONG_TIM).u8(0).bytes());

  assert.equal(count(prize.id), before + prize.count);
  assert.equal(role.squirrel.round, undefined);
  assert.equal(last(squirrel.packets.S_NEXT).b.readInt32BE(0), THONG_TIM);
});

test('an untaken round is resumed, not redrawn, and no nut is spent twice', options, (time) => {
  const { role, handle, last, count } = setup(time);
  handle(squirrel.packets.C_SHOW, new Writer().i32(THONG_TIM).bytes());
  const hit = role.squirrel.round.hit;

  handle(squirrel.packets.C_CHECK);
  assert.equal(last(squirrel.packets.S_LEAD).b.readInt32BE(0), THONG_TIM);
  handle(squirrel.packets.C_SHOW, new Writer().i32(THONG_TIM).bytes());

  assert.equal(last(squirrel.packets.S_ITEMS).b[1], 2, 'resumed');
  assert.equal(role.squirrel.round.hit, hit);
  assert.equal(count(THONG_TIM), 1);
});

test('no nut, no round; too low a level is refused', options, (time) => {
  const low = setup(time, { level: 10 });
  low.handle(squirrel.packets.C_SHOW, new Writer().i32(THONG_TIM).bytes());
  assert.match(low.notices().at(-1), /Cấp 16/);
  assert.equal(low.count(THONG_TIM), 2);

  const empty = setup(time);
  empty.role.inventory.slots = [];
  empty.handle(squirrel.packets.C_SHOW, new Writer().i32(THONG_TIM).bytes());
  assert.equal(empty.role.squirrel.round, undefined);
  assert.equal(empty.last(squirrel.packets.S_ITEMS), undefined);
});

test('friendship reports its points and pays the gold nuts once', options, (time) => {
  const { role, handle, last, count } = setup(time);
  handle(squirrel.packets.C_FRIEND);
  role.squirrel.points = 300;

  handle(squirrel.packets.C_CLAIM);

  assert.equal(count(ITEM.THONG_VANG_KINH_NGHIEM), 1);
  assert.equal(count(ITEM.THONG_VANG_CHAN_KHI), 1);
  assert.equal(count(ITEM.THONG_VANG_BI_KIP), 0);
  const friend = last(squirrel.packets.S_FRIEND).b;
  assert.equal(friend.readInt32BE(0), 300);
  assert.deepEqual(
    [0, 1, 2, 3, 4].map((i) => friend.readInt16BE(5 + i * 2)),
    [0, 0, 0, 0, 0],
  );
  handle(squirrel.packets.C_CLAIM);
  assert.equal(count(ITEM.THONG_VANG_KINH_NGHIEM), 1);
});

test('a Thông Vàng opens its own panel and pays from its own 16 prizes', options, (time) => {
  const { role, ws, handle, last, count } = setup(time);
  role.inventory.slots = [{ slot: 100, id: THONG_VANG_DAY_SAO, count: 1 }];

  handle(260, new Writer().i32(THONG_VANG_DAY_SAO).i16(100).i32(1).bytes());
  assert.equal(last(squirrel.packets.S_OPEN_GOLD).b.readInt32BE(0), THONG_VANG_DAY_SAO);
  assert.equal(count(THONG_VANG_DAY_SAO), 1, 'opening the panel spends nothing');

  handle(squirrel.packets.C_SHOW, new Writer().i32(THONG_VANG_DAY_SAO).bytes());
  const { awards, hit } = role.squirrel.round;
  assert.equal(count(THONG_VANG_DAY_SAO), 0);
  assert.equal(awards.length, 16);
  assert.ok(awards.every((award) => award.quality === 4 && award.stars.length === 10));
  assert.ok(awards.filter((award) => award.hot).length >= 4, 'four weapons');
  assert.equal(role.squirrel.points, 0, 'a gold nut gives no friendship');
  assert.ok(
    awards.every((award) => ws.definedItems.has(award.id)),
    'every prize is defined (S240) before the panel draws it',
  );

  const prize = awards.find((award) => award.pos === hit);
  handle(squirrel.packets.C_RECEIVE, new Writer().i32(THONG_VANG_DAY_SAO).u8(0).bytes());
  const got = role.inventory.slots.find((item) => item.id === prize.id && item.stars);
  assert.equal(got.stars.length, 10);
  assert.equal(last(squirrel.packets.S_NEXT).b.readInt32BE(0), THONG_VANG_DAY_SAO);
});
