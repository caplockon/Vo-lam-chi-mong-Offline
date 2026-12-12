'use strict';
const { test } = require('node:test'),
  assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const fs = require('node:fs/promises'),
  os = require('node:os'),
  path = require('node:path');
const { WebSocket } = require('ws');
const { Writer, validate } = require('../../src/network/codec.cjs');
const createFragmentMerge = require('../../src/gameplay/items/fragment-merge.cjs');
const merchants = require('../../src/gameplay/items/merchants.cjs');
const cfg = require('../../data/items/fragment-merge.json');
const scene = require('../../../resolved-data/scene/20002.json');
const { createPatcher, PATCHES } = require('../../src/client-files/client-patches.cjs');

const { C_MERGE_INFO, C_MERGE, S_MERGE_INFO, S_BAR, S_RESULT, SYNTH_FUNCTION, REFUSED_SLOT } =
  createFragmentMerge;
const HAP_TINH_PIECE = 52101; // Mảnh Hấp Tinh Đại Pháp
const HAP_TINH_BOOK = 52001; // Hấp Tinh Đại Pháp, a bí kíp võ công (group 52)
const LUCKY = cfg.luckyItem; // 1011 Đá May Mắn, kind 9 but not a fragment
const OP = cfg.op; // 6, the client's MergeBook
const PIECES = cfg.pieces; // 3
const BI_KIP = cfg.groups[52];
const full = (id = HAP_TINH_PIECE) => [{ slot: 100, id, count: PIECES }];

// By default the progress-bar wait runs at once; `manual: true` queues it for h.finish().
function harness(
  slots,
  { zhenqi = 10_000, random = () => 0, grantOk = true, manual = false } = {},
) {
  const packets = [],
    waiting = [];
  let saves = 0,
    qiRefreshes = 0;
  const role = { zhenqi: { now: zhenqi, max: 1_000_000 }, inventory: { pages: 1, slots } };
  const ws = { ready: true, role };
  const grant = (target, id, count) => {
    if (!grantOk) return false;
    let slot = 100;
    while (target.inventory.slots.some((item) => item.slot === slot)) slot++;
    target.inventory.slots.push({ slot, id, count });
    return true;
  };
  const module = createFragmentMerge({
    send: (_, id, callback) => {
      const writer = new Writer();
      callback(writer);
      packets.push({ id, body: writer.bytes() });
    },
    save: () => saves++,
    inventory: { grant, snapshot: () => {} },
    onZhenqi: () => qiRefreshes++,
    random,
    schedule: (callback, ms) => (manual ? waiting.push({ callback, ms }) : callback()),
  });
  const count = (id) =>
    role.inventory.slots
      .filter((item) => item.slot >= 100 && item.id === id)
      .reduce((total, item) => total + item.count, 0);
  const last = (id) => packets.filter((packet) => packet.id === id).at(-1);
  const finish = () => waiting.splice(0).forEach(({ callback }) => callback());
  return {
    module,
    ws,
    role,
    packets,
    count,
    last,
    finish,
    waiting,
    saves: () => saves,
    qi: () => qiRefreshes,
  };
}
const infoBody = (op, slot, itemId) => new Writer().u8(op).i16(slot).i32(itemId).bytes();
const mergeBody = (slot, itemId, lucky) => new Writer().i16(slot).i32(itemId).u8(lucky).bytes();
// S2213 as the client reads it (main/076-build-flag-marks.js, MergeInfo).
const readInfo = (body) => ({
  op: body[0],
  slot: body.readInt16BE(1),
  itemId: body.readInt32BE(3),
  price: body.readInt32BE(7),
  rate: body.readInt32BE(11),
  merge: body[15],
  failed: body[16],
  reward: body.readInt32BE(17),
});
const readResult = (body) => ({ op: body[0], ok: body[1] === 1, slot: body.readInt16BE(2) });
// S721 Bar as the equipment store reads it: u8 op · i32 ms.
const readBar = (body) => ({ op: body[0], ms: body.readInt32BE(1) });

test('every Lôi Đại Thiết fragment makes the book 100 ids below it, in a rated group', () => {
  const { recipes } = createFragmentMerge;

  assert.equal(recipes.size, 77);
  assert.deepEqual(recipes.get(HAP_TINH_PIECE), { result: HAP_TINH_BOOK, group: BI_KIP });
  assert.deepEqual(recipes.get(53101), { result: 53001, group: cfg.groups[53] });
  assert.deepEqual(recipes.get(54101), { result: 54001, group: cfg.groups[54] });
  assert.deepEqual(recipes.get(56108), { result: 56008, group: cfg.groups[56] });
  for (const [piece, recipe] of recipes) assert.equal(recipe.result, piece - 100);
});

test('tâm pháp books succeed less often than mount skill books', () => {
  const { recipes } = createFragmentMerge;
  const tamPhap = recipes.get(53101).group,
    mountSkills = [54101, 55101].map((piece) => recipes.get(piece).group);

  assert.equal(tamPhap.name, 'Tâm pháp');
  for (const group of mountSkills) {
    assert.equal(group.name, 'Sách kỹ năng thú cưỡi');
    assert.ok(tamPhap.rate < group.rate);
  }
});

test('merge info for a fragment shows its cost, rate, sub pieces and result', () => {
  // Arrange
  const h = harness(full());

  // Act
  const handled = h.module.handle(h.ws, C_MERGE_INFO, infoBody(OP, 100, HAP_TINH_PIECE));

  // Assert
  assert.equal(handled, true);
  assert.deepEqual(readInfo(h.last(S_MERGE_INFO).body), {
    op: OP,
    slot: 100,
    itemId: HAP_TINH_PIECE,
    price: BI_KIP.zhenqi,
    rate: BI_KIP.rate,
    merge: 1,
    failed: PIECES - 1,
    reward: HAP_TINH_BOOK,
  });
});

test('merge info for an item that is not a fragment refuses with a notice', () => {
  const h = harness([{ slot: 100, id: LUCKY, count: 5 }]);

  h.module.handle(h.ws, C_MERGE_INFO, infoBody(OP, 100, LUCKY));

  assert.equal(h.last(S_MERGE_INFO), undefined);
  assert.ok(h.last(112), 'a notice');
});

test('a successful merge spends three pieces and the chân khí, and gives the book', () => {
  // Arrange
  const h = harness([
    { slot: 100, id: HAP_TINH_PIECE, count: 2 },
    { slot: 101, id: HAP_TINH_PIECE, count: 2 },
  ]);

  // Act
  h.module.handle(h.ws, C_MERGE, mergeBody(100, HAP_TINH_PIECE, 0));

  // Assert
  assert.equal(h.count(HAP_TINH_PIECE), 4 - PIECES);
  assert.equal(h.count(HAP_TINH_BOOK), 1);
  assert.equal(h.role.zhenqi.now, 10_000 - BI_KIP.zhenqi);
  assert.deepEqual(readResult(h.last(S_RESULT).body), { op: OP, ok: true, slot: 100 });
  assert.equal(h.saves(), 1);
  assert.equal(h.qi(), 1);
});

test('a failed merge loses two pieces and keeps the third', () => {
  const h = harness(full(), { random: () => 0.99 });

  h.module.handle(h.ws, C_MERGE, mergeBody(100, HAP_TINH_PIECE, 0));

  assert.equal(cfg.failLoss, 2);
  assert.equal(h.count(HAP_TINH_PIECE), PIECES - cfg.failLoss);
  assert.equal(h.count(HAP_TINH_BOOK), 0);
  assert.equal(h.role.zhenqi.now, 10_000 - BI_KIP.zhenqi);
  assert.deepEqual(readResult(h.last(S_RESULT).body), { op: OP, ok: false, slot: 100 });
});

test('Đá May Mắn raises the rate by luckyBoost each and is spent', () => {
  // 40 + 3 × 3 = 49 %, so a roll of 48.5 % succeeds only with the stones.
  const h = harness([...full(), { slot: 101, id: LUCKY, count: 5 }], { random: () => 0.485 });

  h.module.handle(h.ws, C_MERGE, mergeBody(100, HAP_TINH_PIECE, 3));

  assert.equal(h.count(HAP_TINH_BOOK), 1);
  assert.equal(h.count(LUCKY), 2);
});

test('the lucky count is capped by luckyMax and by the stones in the bag', () => {
  const h = harness([...full(), { slot: 101, id: LUCKY, count: 2 }], { random: () => 0.99 });

  h.module.handle(h.ws, C_MERGE, mergeBody(100, HAP_TINH_PIECE, 50));

  assert.equal(h.count(LUCKY), 0);
});

for (const [name, setup] of [
  ['too few pieces', { slots: [{ slot: 100, id: HAP_TINH_PIECE, count: PIECES - 1 }] }],
  ['too little chân khí', { zhenqi: BI_KIP.zhenqi - 1 }],
  ['a slot that holds another item', { infoId: 52102 }],
  ['a full bag for the book', { grantOk: false }],
]) {
  test(`a merge with ${name} spends nothing and answers a refusal`, () => {
    // Arrange
    const slots = setup.slots || full();
    const h = harness(slots, setup);
    const before = JSON.stringify(h.role);

    // Act
    h.module.handle(h.ws, C_MERGE, mergeBody(100, setup.infoId || HAP_TINH_PIECE, 0));

    // Assert
    assert.equal(JSON.stringify(h.role), before);
    assert.deepEqual(readResult(h.last(S_RESULT).body), { op: OP, ok: false, slot: REFUSED_SLOT });
    assert.ok(h.last(112), 'a notice');
    assert.equal(h.saves(), 0);
  });
}

test('the codec accepts the client-sized merge packets and rejects others', () => {
  assert.doesNotThrow(() => validate(C_MERGE_INFO, infoBody(OP, 100, HAP_TINH_PIECE)));
  assert.doesNotThrow(() => validate(C_MERGE, mergeBody(100, HAP_TINH_PIECE, 0)));
  assert.throws(() => validate(C_MERGE, Buffer.alloc(6)));
});

test('Lôi Đại Thiết offers the synthesis window as an NPC function', () => {
  // Arrange
  const npc = scene.npcs.find((entry) => entry.id === 1708);
  const writer = new Writer();

  // Act
  merchants.writeShopRows(writer, npc);
  const body = writer.bytes();

  // Assert: u8 n · i32 id · str name · u8 kind
  const nameLength = body.readUInt16BE(5);
  assert.equal(body[0], 1);
  assert.equal(body.readInt32BE(1), SYNTH_FUNCTION);
  assert.equal(body.subarray(7, 7 + nameLength).toString('utf8'), 'Ghép nguyên liệu & bí kíp');
  assert.equal(body[7 + nameLength], 0);
});

test('a merge plays the progress bar first and settles only when it ends', () => {
  // Arrange
  const h = harness(full(), { manual: true });

  // Act: the start packet only starts the bar
  h.module.handle(h.ws, C_MERGE, mergeBody(100, HAP_TINH_PIECE, 0));

  // Assert
  assert.deepEqual(readBar(h.last(S_BAR).body), { op: OP, ms: cfg.waitMs });
  assert.equal(h.waiting.length, 1);
  assert.equal(h.waiting[0].ms, cfg.waitMs);
  assert.equal(h.last(S_RESULT), undefined);
  assert.equal(h.count(HAP_TINH_PIECE), PIECES, 'nothing spent while the bar runs');

  // Act: the bar ends
  h.finish();

  // Assert
  assert.deepEqual(readResult(h.last(S_RESULT).body), { op: OP, ok: true, slot: 100 });
  assert.equal(h.count(HAP_TINH_BOOK), 1);
});

test('a second start while the bar runs is ignored', () => {
  const h = harness([{ slot: 100, id: HAP_TINH_PIECE, count: PIECES * 2 }], { manual: true });

  h.module.handle(h.ws, C_MERGE, mergeBody(100, HAP_TINH_PIECE, 0));
  h.module.handle(h.ws, C_MERGE, mergeBody(100, HAP_TINH_PIECE, 0));
  h.finish();

  assert.equal(h.packets.filter((packet) => packet.id === S_BAR).length, 1);
  assert.equal(h.count(HAP_TINH_BOOK), 1);
  assert.equal(h.count(HAP_TINH_PIECE), PIECES);
});

test('a refused merge answers at once, without the bar', () => {
  const h = harness([{ slot: 100, id: HAP_TINH_PIECE, count: PIECES - 1 }], { manual: true });

  h.module.handle(h.ws, C_MERGE, mergeBody(100, HAP_TINH_PIECE, 0));

  assert.equal(h.last(S_BAR), undefined);
  assert.equal(h.waiting.length, 0);
  assert.equal(readResult(h.last(S_RESULT).body).slot, REFUSED_SLOT);
});

test('leaving during the bar spends nothing', () => {
  const h = harness(full(), { manual: true });
  h.module.handle(h.ws, C_MERGE, mergeBody(100, HAP_TINH_PIECE, 0));
  const before = JSON.stringify(h.role);

  h.ws.readyState = 3; // CLOSED
  h.finish();

  assert.equal(JSON.stringify(h.role), before);
  assert.equal(h.last(S_RESULT), undefined);
  assert.equal(h.saves(), 0);
});

test('the bag is checked again when the bar ends', () => {
  const h = harness(full(), { manual: true });
  h.module.handle(h.ws, C_MERGE, mergeBody(100, HAP_TINH_PIECE, 0));

  h.role.inventory.slots = []; // the pieces left the bag during the bar
  h.finish();

  assert.deepEqual(readResult(h.last(S_RESULT).body), { op: OP, ok: false, slot: REFUSED_SLOT });
  assert.equal(h.count(HAP_TINH_BOOK), 0);
});

test('the readable client shows the required piece count in the material slot', async () => {
  // Arrange
  const patch = PATCHES.find((entry) => entry.id === 'merge-piece-count');
  const file = path.join(__dirname, '../../../client-readable', patch.file);
  const text = await fs.readFile(file, 'utf8');
  const patcher = createPatcher({
    enabled: true,
    patches: [patch],
    warn: (message) => assert.fail(message),
  });

  // Act
  const { text: out, applied } = patcher.apply(patch.file, text, 'readable');

  // Assert
  assert.equal(patch.variant, 'readable');
  assert.deepEqual(applied, [patch.id]);
  assert.match(patch.replace, /count: info\.failed \+ 1/);
  assert.equal(
    out,
    text.replace(patch.find, () => patch.replace),
    'nothing else changes',
  );
});

test('a failed roll is not a refusal: its result keeps the slot', () => {
  const h = harness(full(), { random: () => 0.99 });

  h.module.handle(h.ws, C_MERGE, mergeBody(100, HAP_TINH_PIECE, 0));

  assert.equal(REFUSED_SLOT, -1);
  assert.deepEqual(readResult(h.last(S_RESULT).body), { op: OP, ok: false, slot: 100 });
});

// "Ghép SL lớn" as patched (merge-batch-*): the tab's onResult, run against a stand-in tab.
async function patchedBatch() {
  const ids = ['merge-piece-count', 'merge-batch-slot', 'merge-batch-continue'];
  const patches = ids.map((id) => PATCHES.find((entry) => entry.id === id));
  const file = patches[0].file;
  const text = await fs.readFile(path.join(__dirname, '../../../client-readable', file), 'utf8');
  const patcher = createPatcher({ enabled: true, patches, warn: (m) => assert.fail(m) });
  const { text: out, applied } = patcher.apply(file, text, 'readable');
  assert.deepEqual(applied, ids);
  const start = out.indexOf('  onResult(al1, slot2) {');
  const method = out.slice(start, out.indexOf('\n  render() {', start));
  const onResult = new Function(`return ({ ${method} }).onResult;`)();
  return { out, onResult };
}
function standInTab() {
  const calls = [];
  return {
    calls,
    running: true,
    auto: true,
    info: { failed: 2 },
    slot: 100,
    itemId: HAP_TINH_PIECE,
    items: { store: { slots: new Map([[100, { id: HAP_TINH_PIECE }]]) } },
    render: () => calls.push('render'),
    reset: () => calls.push('reset'),
    place: (slot) => calls.push(`place ${slot}`),
  };
}

test('Ghép SL lớn keeps combining after a failure', async () => {
  const { onResult } = await patchedBatch();
  const tab = standInTab();

  onResult.call(tab, false, 100);

  assert.equal(tab.auto, true);
  assert.equal(tab.running, false);
  assert.deepEqual(tab.calls, ['place 100'], 'asks for fresh info, which starts the next attempt');
});

test('Ghép SL lớn stops at the first success', async () => {
  const { onResult } = await patchedBatch();
  const tab = standInTab();

  onResult.call(tab, true, 100);

  assert.equal(tab.auto, false);
  assert.deepEqual(tab.calls, ['place 100'], 'refreshes the tab for the pieces left');
});

test('Ghép SL lớn stops when the server refuses', async () => {
  const { onResult } = await patchedBatch();
  const tab = standInTab();

  onResult.call(tab, false, REFUSED_SLOT);

  assert.equal(tab.auto, false);
  assert.deepEqual(tab.calls, ['render']);
});

test('the result listener hands the slot to onResult', async () => {
  const { out } = await patchedBatch();

  assert.match(out, /this\.onResult\(al5\.ok, al5\.slot\);/);
});

// ---- over the wire (spawning) --------------------------------------------------------------------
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
  'over the wire: three Mảnh Khai Thông and nine Đá May Mắn are combined',
  { timeout: 20000 },
  async () => {
    const KHAI_THONG_PIECE = 54102,
      KHAI_THONG_BOOK = 54002; // a mount skill book: 50 % + 9 × 3 %
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'mct-merge-'));
    const port = 42653,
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
      const { token } = await post('/api/login', { account: 'ghep' });
      const { role } = await post('/api/role/create', {
        token,
        name: 'GhepThu',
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
      for (const [itemId, count] of [
        [KHAI_THONG_PIECE, PIECES],
        [LUCKY, 9],
      ]) {
        const added = await post(
          `/admin-api/roles/${role.id}/item-add`,
          { itemId, count },
          adminHeaders,
        );
        assert.equal(added.ok, true, added.error);
      }
      const view = await (
        await fetch(`${base}/admin-api/roles/${role.id}`, { headers: adminHeaders })
      ).json();
      const slot = view.role.bag.find((item) => item.id === KHAI_THONG_PIECE).slot;
      messages.length = 0;

      ws.send(frame(C_MERGE_INFO, infoBody(OP, slot, KHAI_THONG_PIECE)));
      await until(() => messages.some((body) => body.readInt32BE(2) === S_MERGE_INFO));
      ws.send(frame(C_MERGE, mergeBody(slot, KHAI_THONG_PIECE, 9)));
      await until(() => messages.some((body) => body.readInt32BE(2) === S_RESULT));

      const info = readInfo(
        messages.find((body) => body.readInt32BE(2) === S_MERGE_INFO).subarray(6),
      );
      assert.equal(info.reward, KHAI_THONG_BOOK);
      assert.equal(info.failed, PIECES - 1);
      const outcome = readResult(
        messages.find((body) => body.readInt32BE(2) === S_RESULT).subarray(6),
      );
      assert.equal(outcome.op, OP);
      assert.equal(outcome.slot, slot);
      const after = await (
        await fetch(`${base}/admin-api/roles/${role.id}`, { headers: adminHeaders })
      ).json();
      const countOf = (id) =>
        after.role.bag
          .filter((item) => item.id === id)
          .reduce((total, item) => total + item.count, 0);
      // Either outcome is a valid roll; the bag must match the one the server reported.
      assert.equal(countOf(KHAI_THONG_BOOK), outcome.ok ? 1 : 0);
      assert.equal(countOf(KHAI_THONG_PIECE), outcome.ok ? 0 : PIECES - cfg.failLoss);
      assert.equal(countOf(LUCKY), 0);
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
