'use strict';
// Hợp thành bảo thạch: the gem window's merge tab (NPC Hòa Trác, function 19). Three gems of one
// tier make one of the next, up to tier 6. The rules are LOCAL (equip-upgrade.json `gemMerge`).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Writer } = require('../../src/network/codec.cjs');
const codec = require('../../src/network/codec.cjs');
const createEquip = require('../../src/gameplay/equipment/equip-upgrade.cjs');
const cfg = require('../../data/equipment/equip-upgrade.json');

const ARMOR = 900102; // Áo Tân Thủ (local), position 3
const RUBY_1 = 6101; // Hồng Ngọc (loại 1)
const RUBY_2 = 6201;
const RUBY_5 = 6501;
const RUBY_6 = 6601;
const OP_MERGE = 8;
const OP_MERGE_ALL = 16;
const C_INFO = 700;
const C_MERGE = 709;
const S_INFO = 720;
const S_BAR = 721;
const S_MERGE = 724;
const S_NOTICE = 112;
const rule = cfg.gemMerge;
const PIECES = rule.pieces;

function harness(slots, { zhenqi = 1_000_000, grant: grantOverride, random } = {}) {
  const packets = [];
  let saves = 0,
    qiRefreshes = 0;
  const role = {
    level: 60,
    copper: 0,
    zhenqi: { now: zhenqi, max: 1_000_000 },
    inventory: { pages: 1, slots, cooldown: 0 },
  };
  const ws = { ready: true, role };
  const grant = (target, id, count) => {
    const bag = target.inventory.slots;
    const stack = bag.find((item) => item.id === id && item.slot >= 100);
    if (stack) stack.count += count;
    else {
      let slot = 100;
      while (bag.some((item) => item.slot === slot)) slot++;
      bag.push({ slot, id, count });
    }
    return true;
  };
  const equip = createEquip({
    send: (target, id, callback) => {
      const writer = new Writer();
      callback(writer);
      packets.push({ id, b: writer.bytes() });
    },
    save: () => saves++,
    inventory: { snapshot: () => {}, body: () => {}, grant: grantOverride || grant },
    self: () => {},
    sheet: () => {},
    resources: () => {},
    onZhenqi: () => qiRefreshes++,
    random,
    schedule: (callback) => callback(),
  });
  return {
    m: equip,
    ws,
    role,
    packets,
    saves: () => saves,
    qiRefreshes: () => qiRefreshes,
    count: (id) =>
      role.inventory.slots
        .filter((item) => item.id === id && item.slot >= 100)
        .reduce((total, item) => total + item.count, 0),
    all: (id) => packets.filter((packet) => packet.id === id),
    last: (id) => packets.filter((packet) => packet.id === id).at(-1),
  };
}
const infoBody = (op, slot, itemId) => new Writer().u8(op).i16(slot).i32(itemId).bytes();
// The client store's gemMerge(slot, itemId, all): i16, i32, u8.
const mergeBody = (slot, itemId, all) =>
  new Writer()
    .i16(slot)
    .i32(itemId)
    .u8(all ? 1 : 0)
    .bytes();
const inlayBody = (slot, itemId, gemSlot, gemId) =>
  new Writer().i16(slot).i32(itemId).i16(gemSlot).i32(gemId).bytes();
// S720 Info: u8 op, i16 slot, i32 itemId, i32 rate, i32 cost, i32 material, i32 count, i32 reward, i32 extra
const readInfo = (body) => ({
  op: body[0],
  slot: body.readInt16BE(1),
  itemId: body.readInt32BE(3),
  rate: body.readInt32BE(7),
  cost: body.readInt32BE(11),
  count: body.readInt32BE(19),
  reward: body.readInt32BE(23),
});
// S724 GemMerge: u8 ok, i32 reward, i16 made, i32 itemId, i16 back, i16 remain, i16 slot
const readMerge = (body) => ({
  ok: body[0],
  reward: body.readInt32BE(1),
  made: body.readInt16BE(5),
  itemId: body.readInt32BE(7),
  back: body.readInt16BE(11),
  remain: body.readInt16BE(13),
  slot: body.readInt16BE(15),
});

test('codec accepts the gem merge start at its client size and rejects a wrong size', () => {
  codec.validate(C_MERGE, Buffer.alloc(7));
  assert.equal(mergeBody(100, RUBY_1, true).length, 7);
  for (const bad of [6, 8])
    assert.throws(() => codec.validate(C_MERGE, Buffer.alloc(bad)), /length/);
});

test('merge info names the next tier, its rate, chân khí cost and the three gems it needs', () => {
  // Arrange
  const fixture = harness([{ slot: 100, id: RUBY_1, count: 5 }]);

  // Act
  fixture.m.handle(fixture.ws, C_INFO, infoBody(OP_MERGE, 100, RUBY_1));

  // Assert
  assert.deepEqual(readInfo(fixture.last(S_INFO).b), {
    op: OP_MERGE,
    slot: 100,
    itemId: RUBY_1,
    rate: rule.tiers['1'].rate,
    cost: rule.tiers['1'].zhenqi,
    count: PIECES,
    reward: RUBY_2,
  });
});

test('merge-all info costs every attempt the bag can make and still answers as op 8', () => {
  // Arrange: 7 gems over two stacks make two attempts. The window only reads op-8 info.
  const fixture = harness([
    { slot: 100, id: RUBY_1, count: 4 },
    { slot: 101, id: RUBY_1, count: 3 },
  ]);

  // Act
  fixture.m.handle(fixture.ws, C_INFO, infoBody(OP_MERGE_ALL, 100, RUBY_1));

  // Assert
  const info = readInfo(fixture.last(S_INFO).b);
  assert.equal(info.op, OP_MERGE);
  assert.equal(info.cost, 2 * rule.tiers['1'].zhenqi);
  assert.equal(info.count, PIECES);
});

test('a tier-6 gem or a non-gem gets no merge info, only a notice', () => {
  for (const id of [RUBY_6, ARMOR]) {
    const fixture = harness([{ slot: 100, id, count: 3 }]);
    fixture.m.handle(fixture.ws, C_INFO, infoBody(OP_MERGE, 100, id));
    assert.equal(fixture.all(S_INFO).length, 0, `${id}`);
    assert.equal(fixture.all(S_NOTICE).length, 1, `${id}`);
  }
});

test('a successful merge plays the bar, turns three gems into one of the next tier and spends chân khí', () => {
  // Arrange
  const fixture = harness([{ slot: 100, id: RUBY_1, count: 3 }], { random: () => 0 });

  // Act
  fixture.m.handle(fixture.ws, C_MERGE, mergeBody(100, RUBY_1, false));

  // Assert
  const bar = fixture.last(S_BAR).b;
  assert.equal(bar[0], OP_MERGE, 'the window shows its wait bar for op 8 only');
  assert.equal(fixture.count(RUBY_1), 0);
  assert.equal(fixture.count(RUBY_2), 1);
  assert.equal(fixture.role.zhenqi.now, 1_000_000 - rule.tiers['1'].zhenqi);
  const merge = readMerge(fixture.last(S_MERGE).b);
  assert.deepEqual(
    { ok: merge.ok, reward: merge.reward, made: merge.made, itemId: merge.itemId },
    { ok: 1, reward: RUBY_2, made: 1, itemId: RUBY_1 },
  );
  assert.equal(merge.back, 0);
  assert.equal(merge.remain, 0);
  assert.equal(fixture.saves(), 1);
  assert.equal(fixture.qiRefreshes(), 1);
});

test('a failed merge loses failLoss gems, returns the rest and still spends the chân khí', () => {
  // Arrange: tier 5 has a rate below 100, and a roll of 0.999 misses it.
  assert.ok(rule.tiers['5'].rate < 100);
  const fixture = harness([{ slot: 100, id: RUBY_5, count: 3 }], { random: () => 0.999 });

  // Act
  fixture.m.handle(fixture.ws, C_MERGE, mergeBody(100, RUBY_5, false));

  // Assert
  assert.equal(fixture.count(RUBY_5), PIECES - rule.failLoss);
  assert.equal(fixture.count(RUBY_6), 0);
  assert.equal(fixture.role.zhenqi.now, 1_000_000 - rule.tiers['5'].zhenqi);
  const merge = readMerge(fixture.last(S_MERGE).b);
  assert.equal(merge.ok, 0);
  assert.equal(merge.made, 0);
  assert.equal(merge.back, PIECES - rule.failLoss);
  assert.equal(merge.remain, PIECES - rule.failLoss);
});

test('a single merge takes three gems from the chosen stack and leaves the rest', () => {
  const fixture = harness([{ slot: 100, id: RUBY_1, count: 5 }], { random: () => 0 });

  fixture.m.handle(fixture.ws, C_MERGE, mergeBody(100, RUBY_1, false));

  assert.equal(fixture.count(RUBY_1), 2);
  assert.equal(fixture.count(RUBY_2), 1);
  const merge = readMerge(fixture.last(S_MERGE).b);
  assert.equal(merge.remain, 2);
  assert.equal(merge.slot, 100, 'the chosen stack still holds gems, so the window keeps it');
});

test('merge all uses every stack of that gem, three at a time, and pays for each attempt', () => {
  // Arrange
  const fixture = harness(
    [
      { slot: 100, id: RUBY_1, count: 4 },
      { slot: 101, id: RUBY_1, count: 3 },
    ],
    { random: () => 0 },
  );

  // Act
  fixture.m.handle(fixture.ws, C_MERGE, mergeBody(100, RUBY_1, true));

  // Assert
  assert.equal(fixture.count(RUBY_1), 1);
  assert.equal(fixture.count(RUBY_2), 2);
  assert.equal(fixture.role.zhenqi.now, 1_000_000 - 2 * rule.tiers['1'].zhenqi);
  assert.equal(fixture.all(S_BAR).length, 1, 'one bar for the whole batch');
  const merge = readMerge(fixture.last(S_MERGE).b);
  assert.equal(merge.made, 2);
  assert.equal(merge.remain, 1);
});

test('a merge is refused, with nothing spent and no bar, for too few gems, too little chân khí or tier 6', () => {
  const cases = [
    { slots: [{ slot: 100, id: RUBY_1, count: PIECES - 1 }], id: RUBY_1 },
    {
      slots: [{ slot: 100, id: RUBY_1, count: PIECES }],
      id: RUBY_1,
      zhenqi: rule.tiers['1'].zhenqi - 1,
    },
    { slots: [{ slot: 100, id: RUBY_6, count: PIECES }], id: RUBY_6 },
  ];
  for (const { slots, id, zhenqi } of cases) {
    const fixture = harness(slots, { zhenqi });
    const before = fixture.count(id),
      qi = fixture.role.zhenqi.now;

    fixture.m.handle(fixture.ws, C_MERGE, mergeBody(100, id, false));

    assert.equal(fixture.count(id), before, `${id} gems kept`);
    assert.equal(fixture.role.zhenqi.now, qi, `${id} chân khí kept`);
    assert.equal(fixture.all(S_BAR).length, 0, `${id} no bar`);
    assert.equal(readMerge(fixture.last(S_MERGE).b).ok, 0, `${id} clears the window`);
    assert.equal(fixture.saves(), 0);
  }
});

test('a full bag undoes the whole merge', () => {
  const fixture = harness([{ slot: 100, id: RUBY_1, count: 3 }], {
    random: () => 0,
    grant: () => false,
  });

  fixture.m.handle(fixture.ws, C_MERGE, mergeBody(100, RUBY_1, false));

  assert.equal(fixture.count(RUBY_1), 3);
  assert.equal(fixture.role.zhenqi.now, 1_000_000);
  assert.equal(readMerge(fixture.last(S_MERGE).b).ok, 0);
  assert.equal(fixture.saves(), 0);
});

test('a merged gem can be inlaid, with its type and a stat that grows with its tier', () => {
  // Arrange
  const fixture = harness([
    { slot: 3, id: ARMOR, count: 1 },
    { slot: 100, id: RUBY_2, count: 1 },
  ]);
  const base = cfg.gems.catalog[String(RUBY_1)];

  // Act
  fixture.m.handle(fixture.ws, 710, inlayBody(3, ARMOR, 100, RUBY_2));

  // Assert
  const armor = fixture.role.inventory.slots.find((item) => item.slot === 3);
  assert.deepEqual(armor.gems, [
    { id: RUBY_2, type: base.type, val: base.val * cfg.gems.tierScale[1] },
  ]);
});

test('gem stats rise with every tier up to 6, and loại 7 or Cấp 10 gems are not inlaid', () => {
  const scale = cfg.gems.tierScale;
  assert.equal(scale.length, rule.maxTier);
  assert.equal(scale[0], 1, 'tier 1 keeps the existing catalog value');
  for (let tier = 1; tier < scale.length; tier++) assert.ok(scale[tier] > scale[tier - 1]);
  for (const id of [6701, 6801]) {
    const fixture = harness([
      { slot: 3, id: ARMOR, count: 1 },
      { slot: 100, id, count: 1 },
    ]);
    fixture.m.handle(fixture.ws, 710, inlayBody(3, ARMOR, 100, id));
    assert.equal(fixture.role.inventory.slots.find((item) => item.slot === 3).gems, undefined);
  }
});

// ---- over the wire (spawning) --------------------------------------------------------------------
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const fs = require('node:fs/promises'),
  os = require('node:os'),
  path = require('node:path');
const { WebSocket } = require('ws');

const frame = (id, body) => {
  const packet = Buffer.alloc(6 + body.length);
  packet.writeUInt16BE(packet.length);
  packet.writeInt32BE(id, 2);
  body.copy(packet, 6);
  return packet;
};
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function until(callback) {
  for (let i = 0; i < 300; i++) {
    if (callback()) return;
    await delay(10);
  }
  throw Error('timeout');
}

test(
  'over the wire: three Hồng Ngọc loại 1 merge into one loại 2',
  { timeout: 20000 },
  async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'mct-gem-'));
    const port = 42671,
      base = `http://127.0.0.1:${port}`;
    const post = async (url, body, headers = {}) =>
      (
        await fetch(base + url, {
          method: 'POST',
          headers: { 'content-type': 'application/json', ...headers },
          body: JSON.stringify(body),
        })
      ).json();
    const adminHeaders = { 'x-vlcm-admin': '1' };
    const bagOf = async (roleId) =>
      (await (await fetch(`${base}/admin-api/roles/${roleId}`, { headers: adminHeaders })).json())
        .role.bag;
    let child, ws;
    try {
      child = spawn(process.execPath, ['server/index.cjs'], {
        env: {
          ...process.env,
          OPEN_LOGIN: '1',
          ADMIN_LOCAL: '1',
          MYSQL_URL: '',
          REDIS_URL: '',
          PORT: String(port),
          STATE_FILE: path.join(dir, 'state.json'),
          CDN_MISS_LOG: path.join(dir, 'misses.json'),
          SAVE_INTERVAL_MS: '60000',
        },
        stdio: ['ignore', 'pipe', 'pipe'],
      });
      await once(child.stdout, 'data');
      const { token } = await post('/api/login', { account: 'gem' });
      const { role } = await post('/api/role/create', {
        token,
        name: 'BaoThach',
        party: 1,
        head: 10,
      });
      ws = new WebSocket(`ws://127.0.0.1:${port}/ws`);
      await once(ws, 'open');
      const messages = [];
      ws.on('message', (body) => messages.push(body));
      const hello = Buffer.alloc(8 + Buffer.byteLength(token));
      hello.writeUInt16BE(3);
      hello.writeUInt16BE(Buffer.byteLength(token), 2);
      hello.write(token, 4);
      hello.writeInt32BE(role.id, 4 + Buffer.byteLength(token));
      ws.send(frame(1, hello));
      await until(() => messages.some((body) => body.readInt32BE(2) === 102));
      ws.send(frame(2, Buffer.from([0, 0, 0x4e, 0x21]))); // scene 20001 ready
      await until(() => messages.some((body) => body.readInt32BE(2) === 103));
      const added = await post(
        `/admin-api/roles/${role.id}/item-add`,
        { itemId: RUBY_1, count: PIECES },
        adminHeaders,
      );
      assert.equal(added.ok, true, added.error);
      const slot = (await bagOf(role.id)).find((item) => item.id === RUBY_1).slot;
      messages.length = 0;
      const packet = (id) => messages.find((body) => body.readInt32BE(2) === id)?.subarray(6);

      ws.send(frame(C_INFO, infoBody(OP_MERGE, slot, RUBY_1)));
      await until(() => packet(S_INFO));
      ws.send(frame(C_MERGE, mergeBody(slot, RUBY_1, false)));
      await until(() => packet(S_MERGE));

      assert.equal(readInfo(packet(S_INFO)).reward, RUBY_2);
      assert.equal(packet(S_BAR)[0], OP_MERGE);
      const outcome = readMerge(packet(S_MERGE));
      assert.equal(outcome.ok, 1, 'loại 1 merges at 100 percent');
      assert.equal(outcome.made, 1);
      const bag = await bagOf(role.id);
      assert.equal(bag.filter((item) => item.id === RUBY_1).length, 0);
      assert.equal(bag.find((item) => item.id === RUBY_2)?.count, 1);
    } finally {
      ws?.terminate();
      if (child && child.exitCode === null) {
        const exit = once(child, 'exit');
        child.kill();
        await exit;
      }
      await fs.rm(dir, { recursive: true, force: true });
    }
  },
);
