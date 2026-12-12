// The S1190 feature list (gameplay/character/unlocks.cjs), the Trưởng Lão quest gates that came back (508 Ám khí,
// 509 Cung, 510 Đan điền) and the serve-time client patch layer (client-files/client-patches.cjs), which
// leaves the client's original quest texts alone. See docs/FEATURE-UNLOCKS.md.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const fs = require('node:fs/promises'),
  fsSync = require('node:fs'),
  os = require('node:os'),
  path = require('node:path');
const { WebSocket } = require('ws');
const { Writer } = require('../../src/network/codec.cjs');
const Unlocks = require('../../src/gameplay/character/unlocks.cjs');
const Weapon = require('../../src/gameplay/equipment/weapon.cjs');
const { createPatcher, PATCHES, count } = require('../../src/client-files/client-patches.cjs');

const CDN = path.join(__dirname, '../../../client/cdn-mct.tepaylink.vn/h5');
const mirror = (file) => fsSync.readFileSync(path.join(CDN, file), 'utf8');

function readFeatures(body) {
  const ids = new Map();
  for (let i = 0, count = body.readUInt16BE(0), at = 2; i < count; i++, at += 9)
    ids.set(body.readInt32BE(at), { open: body[at + 4], request: body.readInt32BE(at + 5) });
  return ids;
}

function setup(level) {
  const sent = [];
  const send = (ws, id, callback) => {
    const writer = new Writer();
    callback(writer);
    sent.push({ id, b: writer.bytes() });
  };
  const weapon = Weapon({ send, save() {}, inventory: { snapshot() {}, grant: () => true } });
  const unlocks = Unlocks({ send });
  const ws = { ready: true, role: { id: 1, name: 'Thử', level } };
  return { sent, weapon, unlocks, ws, last: (id) => sent.filter((peer) => peer.id === id).at(-1) };
}

test('login reports the quest-gated features and the working event-bar buttons open in S1190', () => {
  const env = setup(1);
  env.unlocks.login(env.ws);
  const map = readFeatures(env.last(1190).b);
  assert.deepEqual([...map.keys()].sort(), [...Unlocks.OPEN].sort());
  for (const id of [2002, 2064, 2070, 2077, 2090, 2092])
    assert.equal(map.get(id)?.open, 1, 'feature ' + id);
  // Event-bar buttons whose panels this server answers: Nhận quà, Bảng Xếp Hạng, Tiền Trang, Điểm danh.
  for (const id of [1, 2099, 2221, 3005])
    assert.equal(map.get(id)?.open, 1, 'event-bar button ' + id);
  // Operator switches with no server system behind them stay closed (absent from the list).
  for (const id of [105, 107, 3004]) assert.equal(map.has(id), false, 'feature ' + id);
});

test('levels alone grant nothing: ám khí and the first bow are quest rewards (508 / 509)', () => {
  const env = setup(80);
  env.unlocks.login(env.ws);
  env.weapon.login(env.ws);
  assert.equal(env.ws.role.weapon.hidden.id, 0, 'level 80 without quest 508: no ám khí');
  assert.equal(env.ws.role.weapon.bow.id, 0, 'level 80 without quest 509: no bow');
  assert.equal(env.last(781).b[0], 0, "S781 have = 0: the tab shows the client's own anqiTip");
  assert.equal(env.weapon.questDone(env.ws, 508), true);
  assert.equal(env.last(781).b[0], 1, 'S781 have = 1 opens the Binh khí tab');
  assert.equal(env.weapon.questDone(env.ws, 509), true);
  assert.equal(env.last(785).b.readInt32BE(0), 1, 'S785 bow id > 0 opens the Cung tab');
});

test('an owned weapon is never reset by the quest reward', () => {
  const env = setup(80);
  env.weapon.grant(env.ws.role, 'hidden', 9);
  env.weapon.grant(env.ws.role, 'bow', 5);
  assert.equal(env.weapon.questDone(env.ws, 508), false);
  assert.equal(env.weapon.questDone(env.ws, 509), false);
  assert.equal(env.ws.role.weapon.hidden.id, 9);
  assert.equal(env.ws.role.weapon.bow.id, 5);
});

// The original strings the removed patches used to replace; the mirror still carries their call sites.
const ORIGINAL_SITES = [
  ['v/7c1bebf98598/src/chunk-X7RXBXQZ.js', "'anqiTip':d(0x424)"],
  ['v/7c1bebf98598/src/chunk-X7RXBXQZ.js', "'bowTip':d(0x3b8)"],
  ['v/7c1bebf98598/src/chunk-X7RXBXQZ.js', "'viewNone':d(0x490)"],
  ['v/7c1bebf98598/src/chunk-3LTENEVM.js', ',e=c(0x1f4),'],
  ['v/7c1bebf98598/src/main.js', "'text':()=>b(0x2c83)"],
];
// The same sites in the readable client (client-readable/, served by default): the original texts.
const READABLE_SITES = [
  [
    'v/7c1bebf98598/src/chunk-X7RXBXQZ.js',
    'anqiTip: "Hoàn thành nhiệm vụ phụ tuyến cấp 14 có thể nhận được Ám khí"',
  ],
  [
    'v/7c1bebf98598/src/chunk-X7RXBXQZ.js',
    'bowTip: "Hoàn thành nhiệm vụ phụ tuyến cấp 60 có thể nhận được Cung tên"',
  ],
  [
    'v/7c1bebf98598/src/chunk-X7RXBXQZ.js',
    'viewNone: "Đối phương chưa hoàn thành nhiệm vụ phụ tuyến cấp 14, không thể xem"',
  ],
  [
    'v/7c1bebf98598/src/chunk-3LTENEVM.js',
    'e = "Hoàn thành nhiệm vụ phụ tuyến cấp 65 có thể tu luyện cấp kế tiếp"',
  ],
  [
    'v/7c1bebf98598/src/main.js',
    '"Đan điền: mở sau nhiệm vụ của Trưởng Lão ở Tương Dương;\\nnâng cấp tầng để tăng thuộc tính."',
  ],
];
const READABLE_ROOT = path.join(__dirname, '../../../client-readable');
const readable = (file) => fsSync.readFileSync(path.join(READABLE_ROOT, file), 'utf8');
const SOURCE = 'v/7c1bebf98598/src/';
// The readable file (one part of what the original became) that holds `site`.
function readableSite(original, site) {
  const manifest = JSON.parse(readable('manifest.json'));
  const files = Object.keys(manifest.files[original.slice(SOURCE.length)].out).map(
    (file) => SOURCE + file,
  );
  const holding = files.filter((file) => readable(file).includes(site));
  assert.equal(holding.length, 1, site);
  return holding[0];
}

const MAIN = 'v/7c1bebf98598/src/main.js';
const DEPOT_PATCHES = PATCHES.filter((patch) => patch.id.startsWith('qianzhuang-depot'));
const READABLE_PATCH = DEPOT_PATCHES.find((patch) => patch.variant === 'readable');

test('a patch links the Tiền Trang button to the storage, in both forms of main.js', () => {
  const patcher = createPatcher({
    enabled: true,
    patches: DEPOT_PATCHES,
    warn: (message) => assert.fail(message),
  });
  // The readable main.js is cut into parts: its patch names the part that holds the button list.
  assert.equal(READABLE_PATCH.file, readableSite(MAIN, READABLE_PATCH.find));
  assert.deepEqual(patcher.files.sort(), [MAIN, READABLE_PATCH.file].sort());
  for (const [variant, file, text] of [
    ['readable', READABLE_PATCH.file, readable(READABLE_PATCH.file)],
    ['original', MAIN, mirror(MAIN)],
  ]) {
    const patch = DEPOT_PATCHES.find((candidate) => candidate.variant === variant);
    const { text: out, applied } = patcher.apply(file, text, variant);
    assert.deepEqual(applied, [patch.id]);
    assert.equal(
      out,
      text.replace(patch.find, () => patch.replace),
      'nothing else changes',
    );
    assert.match(patch.replace, /depot:open/);
  }
});

test('the quest texts are served as mirrored', () => {
  const patcher = createPatcher({
    enabled: true,
    patches: PATCHES.filter((patch) => patch.file !== MAIN && patch !== READABLE_PATCH),
    warn: () => assert.fail('no warning expected'),
  });
  for (const [file, site] of ORIGINAL_SITES) {
    const text = mirror(file);
    assert.equal(count(text, site), 1, site);
    assert.deepEqual(patcher.apply(file, text), { text, applied: [], etag: null }, file);
  }
  for (const [original, site] of READABLE_SITES) {
    const file = readableSite(original, site);
    const text = readable(file);
    assert.equal(count(text, site), 1, site);
    assert.deepEqual(
      patcher.apply(file, text, 'readable'),
      { text, applied: [], etag: null },
      file,
    );
  }
});

test('a patch can target one form of a file (readable or obfuscated)', () => {
  const patches = [
    { id: 'r', file: 'a.js', find: '"x"', replace: '"y"', variant: 'readable' },
    { id: 'o', file: 'a.js', find: 'c(0x1)', replace: '"y"', variant: 'original' },
  ];
  const patcher = createPatcher({
    enabled: true,
    patches,
    warn: () => assert.fail('no warning expected'),
  });
  assert.deepEqual(patcher.apply('a.js', 'f("x")', 'readable').applied, ['r']);
  assert.deepEqual(patcher.apply('a.js', 'f(c(0x1))', 'original').applied, ['o']);
  assert.throws(
    () =>
      createPatcher({
        patches: [{ id: 'v', file: 'a.js', find: 'a', replace: 'b', variant: 'other' }],
      }),
    /unknown variant/,
  );
});

test('a patch that stops matching falls back to the unpatched file with one warning', () => {
  const warnings = [];
  const patches = [
    { id: 'ok', file: 'a.js', find: 'alpha', replace: 'ALPHA' },
    { id: 'gone', file: 'a.js', find: 'missing', replace: 'X' },
    { id: 'twice', file: 'b.js', find: 'x', replace: 'y' },
  ];
  const patcher = createPatcher({
    enabled: true,
    patches,
    warn: (message) => warnings.push(message),
  });
  const first = patcher.apply('a.js', 'alpha beta');
  assert.deepEqual(
    first,
    { text: 'alpha beta', applied: [], etag: null },
    'all-or-nothing per file',
  );
  patcher.apply('a.js', 'alpha beta');
  assert.equal(warnings.length, 1, 'warned once per file content');
  assert.match(warnings[0], /a\.js: gone \(khớp 0 lần/);
  assert.equal(patcher.apply('b.js', 'x x').text, 'x x');
  assert.match(warnings[1], /twice \(khớp 2 lần/);
  assert.equal(patcher.apply('c.js', 'alpha').text, 'alpha', 'files without patches pass through');
  // A literal `$&` in a replacement must not be expanded.
  const dollar = createPatcher({
    enabled: true,
    patches: [{ id: 'd', file: 'd.js', find: 'q', replace: '$&$1' }],
  });
  assert.equal(dollar.apply('d.js', 'aqb').text, 'a$&$1b');
});

test('CLIENT_PATCHES=0 disables the layer', () => {
  const env = process.env.CLIENT_PATCHES;
  process.env.CLIENT_PATCHES = '0';
  try {
    const patcher = createPatcher();
    assert.equal(patcher.enabled, false);
    const file = ORIGINAL_SITES[0][0],
      text = mirror(file);
    assert.deepEqual(patcher.apply(file, text), { text, applied: [], etag: null });
  } finally {
    if (env === undefined) delete process.env.CLIENT_PATCHES;
    else process.env.CLIENT_PATCHES = env;
  }
});

// --- black box: a real server on 41711 (patched) and 41712 (CLIENT_PATCHES=0) --------------------
function frame(id, body) {
  const packet = Buffer.alloc(6 + body.length);
  packet.writeUInt16BE(packet.length);
  packet.writeInt32BE(id, 2);
  body.copy(packet, 6);
  return packet;
}
const delay = (ms) => new Promise((role) => setTimeout(role, ms));
async function until(callback) {
  for (let i = 0; i < 300; i++) {
    const value = callback();
    if (value) return value;
    await delay(10);
  }
  throw Error('timed out');
}

test(
  'a real server reports the features at login and serves the mirrored quest texts unchanged',
  { timeout: 60000 },
  async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'mct-unlocks-'));
    const kids = [],
      sockets = [];
    const serve = async (port, extra) => {
      const child = spawn(process.execPath, ['server/index.cjs'], {
        cwd: path.join(__dirname, '../../..'),
        env: {
          ...process.env,
          OPEN_LOGIN: '1',
          OFFLINE: '1',
          MYSQL_URL: '',
          REDIS_URL: '',
          PORT: String(port),
          STATE_FILE: path.join(dir, port + '.json'),
          SAVE_INTERVAL_MS: '60000',
          CLIENT_PATCHES: '',
          ...extra,
        },
        stdio: ['ignore', 'pipe', 'pipe'],
      });
      kids.push(child);
      await once(child.stdout, 'data');
    };
    try {
      await serve(41711, {});
      await serve(41712, { CLIENT_PATCHES: '0' });
      // Login: S1190 lists the opened features; a level-1 character does not own an ám khí yet.
      const api = async (route, body) =>
        (
          await fetch(`http://127.0.0.1:41711/api/${route}`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(body),
          })
        ).json();
      const { token } = await api('login', { account: 'mo-khoa' });
      const { role } = await api('role/create', { token, name: 'MoKhoa', party: 1, head: 10 });
      const ws = new WebSocket('ws://127.0.0.1:41711/ws');
      sockets.push(ws);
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
      const ready = Buffer.alloc(4);
      ready.writeInt32BE(role.scene || 20001);
      ws.send(frame(2, ready));
      const features = await until(() => messages.find((body) => body.readInt32BE(2) === 1190));
      const map = readFeatures(features.subarray(6));
      for (const id of Unlocks.OPEN) assert.equal(map.get(id)?.open, 1, 'feature ' + id);
      const s781 = await until(() => messages.find((body) => body.readInt32BE(2) === 781));
      assert.equal(s781[6], 0, 'a new character owns no ám khí until quest 508');

      // The files the old patches touched are now served exactly as with the layer off, and still carry
      // the original call sites (anqiTip, bowTip, viewNone, the Đan điền tip and guide step).
      const get = (port, file, headers) =>
        fetch(`http://127.0.0.1:${port}/cdn/${file}`, { headers });
      // Both serve the readable client (the default), whose ETag covers the served bytes.
      const served = [
        ...READABLE_SITES.map(([original, site]) => readableSite(original, site)),
        READABLE_PATCH.file,
      ];
      for (const file of new Set(served)) {
        const onRes = await get(41711, file),
          offRes = await get(41712, file);
        const on = await onRes.text(),
          off = await offRes.text();
        for (const [original, site] of READABLE_SITES)
          if (readableSite(original, site) === file) assert.equal(count(on, site), 1, site);
        assert.equal(off, readable(file), file + ' is served as generated');
        if (file === READABLE_PATCH.file) {
          assert.equal(count(on, READABLE_PATCH.replace), 1, 'the Tiền Trang link');
          continue;
        }
        assert.equal(on, off, file + ' is not patched');
        assert.match(onRes.headers.get('etag'), /^"vlcm-r-[0-9a-f]{20}"$/);
        assert.equal(
          onRes.headers.get('etag'),
          offRes.headers.get('etag'),
          'same bytes, same ETag',
        );
      }
      // An unpatched file is identical on both servers.
      const other = 'v/7c1bebf98598/src/quests/assassin-quest.js';
      assert.equal(await (await get(41711, other)).text(), await (await get(41712, other)).text());
    } finally {
      for (const socket of sockets) socket.terminate();
      for (const kid of kids)
        if (kid.exitCode === null) {
          const received = once(kid, 'exit');
          kid.kill();
          await received;
        }
      await fs.rm(dir, { recursive: true, force: true });
    }
  },
);
