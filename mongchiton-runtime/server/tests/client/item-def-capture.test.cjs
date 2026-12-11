// Item-definition capture tooling (docs/ITEM-STATS-CAPTURE.md): the strict S240/S1442 readers, the
// browser helper (run in a sandbox against a fake game socket answered by this server's own C1663
// handler — no network), the importer, the captured-items loader and the catalog precedence
// captured > publisher > project.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'),
  os = require('node:os'),
  path = require('node:path'),
  vm = require('node:vm');
const { Writer } = require('../../src/network/codec.cjs');
const wire = require('../../src/catalog/item-def-wire.cjs');
const capturedItems = require('../../src/catalog/captured-items.cjs');
const createInventory = require('../../src/gameplay/items/inventory.cjs');
const importer = require('../../scripts/items/import-item-defs.cjs');

const defById = new Map(
  createInventory.itemDefinitions.map((itemDefinition) => [itemDefinition.id, itemDefinition]),
);
// This server's own C1663 answer, as raw S240/S1442 bodies.
function answer(ids) {
  const out = [];
  const inv = createInventory({
    send: (_, id, callback) => {
      const writer = new Writer();
      callback(writer);
      out.push({ id, b: writer.bytes() });
    },
    save() {},
  });
  inv.handle({ role: {} }, 1663, wire.defAsk(ids));
  return out;
}

test("the strict readers parse this server's own S240 / S1442 answer field for field", () => {
  const packets = answer([101111, 60800]);
  const defs = wire.parseDefs(packets.find((packet) => packet.id === 240).b);
  assert.deepEqual(
    defs.map((definition) => definition.id),
    [101111, 60800],
  );
  const definition = defs[0],
    cat = defById.get(101111);
  for (const key of [
    'name',
    'kind',
    'limitGrade',
    'party',
    'position',
    'attack',
    'defence',
    'icon',
    'durability',
  ])
    assert.equal(definition[key], cat[key] ?? 0, key);
  assert.deepEqual(definition.optMax, cat.optMax);
  assert.equal(
    defs[1].attack,
    2500,
    'the wedding jade keeps its captured attack through the publisher merge',
  );
  // Truncated or over-long bodies are refused, never half-read.
  const body = packets.find((packet) => packet.id === 240).b;
  assert.throws(() => wire.parseDefs(body.subarray(0, body.length - 1)), /truncated/);
  assert.throws(() => wire.parseDefs(Buffer.concat([body, Buffer.from([0])])), /left over/);
  assert.throws(() => wire.defAsk([]), /1\.\.64/);
  assert.throws(() => wire.defAsk(Array(65).fill(1)), /1\.\.64/);
});

test('captured layer wins over the publisher, and publisher zeros never wipe real values', () => {
  const core = [
    { id: 1, name: 'core', kind: 2, attack: 5, defence: 3, icon: 7, model: 9 },
    { id: 2, name: 'two', attack: 4, icon: 8, drugType: 12, drugValue: 50 },
  ];
  const publisherCatalog = new Map([
    [1, { id: 1, name: 'pub', kind: 2, attack: 0, defence: 0, icon: 0, model: 0, desc: '' }],
    [2, { id: 2, name: 'pub2', attack: 0, icon: 0, drugType: 0 }],
  ]);
  const capturedCatalog = new Map([
    [
      1,
      {
        id: 1,
        name: 'cap',
        kind: 2,
        attack: 9,
        defence: 0,
        icon: 0,
        model: 11,
        optMax: [1, 0, 0, 0, 0, 0, 0],
      },
    ],
  ]);
  const only = createInventory.layerCatalog(core, { publisherCatalog });
  assert.equal(
    only.find((definition) => definition.id === 1).attack,
    5,
    'a publisher 0 keeps the real attack',
  );
  assert.equal(
    only.find((definition) => definition.id === 1).icon,
    7,
    'a publisher 0 keeps the real icon',
  );
  assert.equal(
    only.find((definition) => definition.id === 1).name,
    'pub',
    'non-empty publisher fields still win',
  );
  const both = createInventory.layerCatalog(core, { publisherCatalog, capturedCatalog });
  const one = both.find((definition) => definition.id === 1);
  assert.equal(one.name, 'cap');
  assert.equal(one.attack, 9);
  assert.equal(one.defence, 0, 'a captured 0 is the original value and wins');
  assert.equal(one.icon, 7, 'an icon of 0 would draw nothing, so a known one stays');
  assert.equal(one.model, 11);
  assert.equal(
    both.find((definition) => definition.id === 2).drugType,
    12,
    "the project's LOCAL drug behaviour stays",
  );
  // The live catalog: none of the project's real stats or icons were zeroed by the publisher layer.
  const has = (definition) =>
    ['attack', 'defence', 'crit', 'dodge', 'hp', 'mp', 'sp'].some((key) => definition?.[key]);
  const zeroed = createInventory.coreDefinitions
    .filter((coreDefinition) => has(coreDefinition) && !has(defById.get(coreDefinition.id)))
    .map((coreDefinition) => coreDefinition.id);
  assert.deepEqual(zeroed, []);
  assert.equal(defById.get(114801).attack, 24546);
  assert.equal(defById.get(114801).icon, 7234);
  assert.equal(defById.get(118701).icon, 5167);
});

test('the captured-items loader validates rows and degrades gracefully', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mct-cap-'));
  try {
    assert.equal(capturedItems.load(path.join(dir, 'none.json')).present, false);
    fs.writeFileSync(path.join(dir, 'bad.json'), '{ nope');
    assert.equal(capturedItems.load(path.join(dir, 'bad.json')).present, false);
    const [good] = wire.parseDefs(answer([101111]).find((peer) => peer.id === 240).b);
    fs.writeFileSync(
      path.join(dir, 'ok.json'),
      JSON.stringify({ items: [good, { id: 5, name: 'no stats' }] }),
    );
    const loaded = capturedItems.load(path.join(dir, 'ok.json'));
    assert.equal(loaded.present, true);
    assert.deepEqual([...loaded.catalog.keys()], [101111]);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// Runs the browser helper in a sandbox. The fake game socket answers every DefAsk with this server's
// own handler; 999999 is an id nobody defines. The sandbox's setTimeout records every delay the helper
// asks for and runs the callback on the next turn; `lag` holds each answer back for that many of those
// timer callbacks, so the helper's ticks see a request still in flight. `trace` logs every DefAsk with
// the timer callback it went out in and whether an earlier one was still unanswered.
function runHelper(ids, { batch = 3, interval = 500, lag = 0 } = {}) {
  const sent = [],
    listeners = [],
    storage = new Map(),
    downloads = [],
    delays = [],
    trace = [];
  const held = []; // [{ left, packets }]: answers not delivered yet
  let timerRun = 0;
  const ws = {
    addEventListener: (time, callback) => {
      if (time === 'message') listeners.push(callback);
    },
  };
  const deliver = (packets) => {
    const frames = packets
      .filter((packet) => packet.id === 240 || packet.id === 1442)
      .map((packet) => {
        const payload = Buffer.alloc(6);
        payload.writeUInt16BE(packet.b.length + 6);
        payload.writeInt32BE(packet.id, 2);
        return Buffer.concat([payload, packet.b]);
      });
    const all = Buffer.concat(frames),
      buffer = all.buffer.slice(all.byteOffset, all.byteOffset + all.length);
    for (const callback of listeners) callback({ data: buffer });
  };
  const socket = {
    open: true,
    ws,
    send(id, callback) {
      const bytes = [];
      const writer = {
        u8: (value) => {
          bytes.push(value & 255);
          return writer;
        },
        i32: (value) => {
          const packet = Buffer.alloc(4);
          packet.writeInt32BE(value);
          bytes.push(...packet);
          return writer;
        },
      };
      callback(writer);
      sent.push({ id, body: Buffer.from(bytes) });
      if (id === wire.DEF_ASK) {
        const packet = Buffer.from(bytes);
        const asked = [];
        for (let i = 0; i < packet[0]; i++) asked.push(packet.readInt32BE(1 + i * 4));
        trace.push({ timer: timerRun, inFlight: held.length > 0 });
        if (lag > 0) held.push({ left: lag, packets: answer(asked) });
        else setImmediate(() => deliver(answer(asked)));
      }
      return true;
    },
    flush() {},
  };
  const vlcm = { game: {}, socket };
  const ctx = {
    window: { vlcm },
    console: { log() {}, warn() {} },
    localStorage: {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
      removeItem: (key) => storage.delete(key),
    },
    document: {
      querySelectorAll: () => [],
      createElement: () => ({
        click() {
          downloads.push(this.href);
        },
      }),
    },
    URL: { createObjectURL: (blob) => blob, revokeObjectURL() {} },
    Blob: class {
      constructor(parts) {
        this.text = parts.join('');
      }
    },
    btoa: (state) => Buffer.from(state, 'binary').toString('base64'),
    TextDecoder,
    DataView,
    Uint8Array,
    ArrayBuffer,
    JSON,
    Object,
    Math,
    Number,
    Set,
    Map,
    Date,
    Error,
    String,
    setTimeout: (callback, ms) => {
      delays.push(ms);
      setImmediate(() => {
        timerRun++;
        for (const hash of held.splice(0))
          if (--hash.left <= 0) deliver(hash.packets);
          else held.push(hash);
        callback();
      });
      return 1;
    },
    clearTimeout() {},
  };
  ctx.window.__proto__ = ctx;
  vm.createContext(ctx);
  vm.runInContext(importer.bundle(ids), ctx);
  const api = ctx.window.__itemDefCapture;
  api.start(undefined, { batch, interval });
  return new Promise((resolve) => {
    const wait = () =>
      api.running ? setTimeout(wait, 5) : resolve({ sent, downloads, vlcm, api, delays, trace });
    wait();
  });
}

test('the browser helper only sends DefAsk, in batches of at most `batch`, and downloads an importable capture', async () => {
  const ids = [101111, 103111, 60800, 114801, 999999];
  const { sent, downloads, vlcm } = await runHelper(ids);
  assert.ok(sent.length >= 2);
  assert.ok(
    sent.every((peer) => peer.id === 1663),
    'nothing but C1663 DefAsk ever leaves',
  );
  assert.ok(
    sent.every(
      (peer) => peer.body[0] >= 1 && peer.body[0] <= 3 && peer.body.length === 1 + peer.body[0] * 4,
    ),
  );
  assert.equal(
    sent.filter((peer) =>
      [...Array(peer.body[0]).keys()].some((i) => peer.body.readInt32BE(1 + i * 4) === 999999),
    ).length,
    2,
    'an unknown id is asked twice, then given up',
  );
  assert.deepEqual(Object.keys(vlcm), ['game', 'socket'], 'window.vlcm gets no extra keys');
  assert.equal(downloads.length, 1);
  const capture = JSON.parse(downloads[0].text);
  assert.equal(capture.format, 'mct-item-def-capture/1');
  assert.deepEqual(capture.skipped, [999999]);
  assert.equal(JSON.stringify(capture).includes('127.0.0.1'), false);
  // The importer re-parses the raw frames and gets the same rows.
  const { items, report } = importer.readCapture(capture);
  assert.deepEqual(report.badFrames, []);
  assert.deepEqual(report.mismatched, []);
  assert.deepEqual(
    items.map((item) => item.id),
    [60800, 101111, 103111, 114801],
  );
  assert.equal(items.find((item) => item.id === 101111).attack, 35);
  assert.deepEqual(items.find((item) => item.id === 101111).optMax, [7, 0, 8, 0, 0, 15, 5]);
});

test('the helper clamps its pace: >= 500 ms between ticks, <= 64 ids, one DefAsk per tick, none while one is unanswered', async () => {
  const ids = [...defById.keys()].slice(0, 130);
  assert.equal(ids.length, 130);
  const { sent, delays, trace } = await runHelper(ids, { batch: 999, interval: 10, lag: 2 });
  assert.ok(sent.every((peer) => peer.id === 1663));
  assert.ok(delays.length > sent.length, 'answers held back make the helper wait some ticks');
  assert.ok(
    delays.every((ms) => ms >= 500),
    'interval 10 is clamped to MIN_INTERVAL 500: ' + delays.filter((ms) => ms < 500),
  );
  assert.equal(
    Math.max(...sent.map((peer) => peer.body[0])),
    64,
    'batch 999 is clamped to the client cap of 64',
  );
  assert.equal(
    sent.reduce((total, peer) => total + peer.body[0], 0),
    130,
    'every id asked once',
  );
  const perTimer = new Map();
  for (const time of trace) perTimer.set(time.timer, (perTimer.get(time.timer) || 0) + 1);
  assert.ok(
    [...perTimer.values()].every((count) => count === 1),
    'at most one DefAsk per tick',
  );
  assert.ok(
    trace.every((time) => !time.inFlight),
    'no DefAsk goes out while the previous one is unanswered',
  );
});

test('the importer merges into the captured file and refuses a capture whose layout does not parse', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mct-imp-'));
  try {
    const out = path.join(dir, 'item-defs.json');
    const s240 = answer([101111, 103111]).find((peer) => peer.id === 240).b;
    const file = path.join(dir, 'cap.json');
    fs.writeFileSync(
      file,
      JSON.stringify({
        format: 'mct-item-def-capture/1',
        build: '7c1bebf98598',
        capturedAt: '2026-12-11T00:00:00Z',
        frames: { s240: [s240.toString('base64')], s1442: [] },
        defs: [],
      }),
    );
    const r1 = importer.importCapture(file, { out });
    assert.equal(r1.added, 2);
    assert.equal(r1.total, 2);
    const saved = JSON.parse(fs.readFileSync(out, 'utf8'));
    assert.deepEqual(
      saved.items.map((item) => item.id),
      [101111, 103111],
    );
    assert.equal(
      Object.keys(saved).some((key) => /host|origin|account|url/i.test(key)),
      false,
      'no trace of where it came from',
    );
    // A second import updates in place; a broken layout is refused outright.
    assert.equal(importer.importCapture(file, { out }).updated, 2);
    fs.writeFileSync(
      file,
      JSON.stringify({ frames: { s240: [s240.subarray(0, 40).toString('base64')] } }),
    );
    assert.throws(() => importer.importCapture(file, { out }), /none of the 1 S240 frame/);
    assert.equal(
      JSON.parse(fs.readFileSync(out, 'utf8')).items.length,
      2,
      'the existing file is untouched',
    );
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('the bundle carries the equipment ids and the helper parses', () => {
  const ids = importer.wantedIds();
  assert.ok(ids.length > 0);
  assert.ok(ids.every((id) => (defById.get(id)?.kind ?? 2) === 2));
  const text = importer.bundle(ids.slice(0, 5));
  assert.match(text, new RegExp(`/\\*IDS\\*/\\[${ids.slice(0, 5).join(',')}\\]`));
  new vm.Script(text); // syntax check
});
