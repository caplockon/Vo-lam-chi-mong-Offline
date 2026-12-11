const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const {
  createMobtalk,
  weigh,
  spawnableCfgIds,
} = require('../../src/client-files/monster-talk.cjs');
const mobSpeech = require('../../src/gameplay/monsters/monster-speech.cjs');
const reference = require('../../scripts/assets/client-data.cjs'); // the reference decrypt, not the server's
const { Writer } = require('../../src/network/codec.cjs');

const ROOT = path.resolve(__dirname, '../../..');
const CDN = path.join(ROOT, 'client/cdn-mct.tepaylink.vn/h5');
const BUILD = path.join(CDN, 'v/7c1bebf98598');
const EXTRA = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'server/data/monsters/mobtalk-extra.json'), 'utf8'),
);
const key = reference.loadKey();
const MOBTALK = reference.fileName(key, 'mobtalk.json'),
  MOBS = reference.fileName(key, 'mobs.json');
const original = (rel) => fs.readFileSync(path.join(BUILD, rel));
const decoded = (buf) => JSON.parse(reference.decrypt(key, buf).toString('utf8'));
const silent = { warn: () => {} };

// Deterministic uniform picks (mulberry32), so the share checks never flake.
function rng(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let time = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    time = (time + Math.imul(time ^ (time >>> 7), 61 | time)) ^ time;
    return ((time ^ (time >>> 14)) >>> 0) / 4294967296;
  };
}
function shareOfA(lines, poolA, picks = 200000, random = rng(7)) {
  const set = new Set(poolA);
  let count = 0;
  for (let i = 0; i < picks; i++) if (set.has(lines[Math.floor(random() * lines.length)])) count++;
  return count / picks;
}
// The lines the original client shows for a cfgId (mobs.json talks win over mobtalk.json).
function originalLines(id) {
  const mobs = decoded(original(MOBS)),
    talk = decoded(original(MOBTALK));
  if (mobs.talks[id])
    return mobs.talks[id]
      .map((i) => mobs.says[i])
      .filter((state) => typeof state === 'string' && state.trim());
  return talk[id] || [];
}
function withExtra(content, callback) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mct-mobtalk-'));
  try {
    const file = path.join(dir, 'extra.json');
    fs.writeFileSync(file, typeof content === 'string' ? content : JSON.stringify(content));
    return callback(file);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

test('the content file holds the requested lines', () => {
  assert.equal(EXTRA.shareA, 0.3);
  assert.equal(EXTRA.poolA.length, 7);
  assert.equal(EXTRA.poolB.length, 8);
  assert.ok(EXTRA.poolA.includes('pandownloader.com'));
  assert.ok(EXTRA.poolB.includes('Giang hồ hiểm ác, cẩn thận đó nha!'));
});

test('merged table covers every monster the server spawns, on every map, and keeps every original line', () => {
  const mobtalk = createMobtalk({ enabled: true, ...silent });
  assert.equal(mobtalk.mode, 'merged');
  // Real spawns: monsters.cjs over every scene with terrain, base build plus the newer scene layer.
  const { loadScenes } = require('../../src/world/scene-layers.cjs');
  const { CollisionMaps } = require('../../src/world/collision.cjs');
  const layer = path.join(ROOT, 'resolved-data/scene-29ee050459b0'),
    mapLayer = path.join(ROOT, 'resolved-data/map-29ee050459b0');
  const { scenes } = loadScenes(
    path.join(ROOT, 'resolved-data/scene'),
    fs.existsSync(layer) ? [layer] : [],
  );
  const collision = new CollisionMaps(
    scenes,
    path.join(ROOT, 'resolved-data/map'),
    fs.existsSync(mapLayer) ? [mapLayer] : [],
  );
  const spawned = new Set();
  for (const [id] of scenes) {
    const grid = collision.maps.get(id);
    if (grid)
      for (const row of require('../../src/gameplay/monsters/monsters.cjs').allSpawns(id, grid))
        spawned.add(row.cfgId);
  }
  assert.ok(spawned.size > 100, 'spawns found: ' + spawned.size);
  for (const id of spawned) {
    assert.ok(mobtalk.merged[id]?.length > 0, 'no lines for spawnable cfgId ' + id);
    assert.ok(mobtalk.merged[id].length <= 255, 'index is a u8');
  }
  for (const id of spawnableCfgIds()) assert.ok(mobtalk.merged[id], 'source cfgId ' + id);
  // Every original line (both client tables) is still there, for its own cfgId.
  for (const [id, lines] of mobtalk.original)
    for (const line of lines.filter((line) => typeof line === 'string' && line.trim()))
      assert.ok(mobtalk.merged[id].includes(line), `${id}: ${line}`);
  assert.deepEqual(
    new Set(originalLines(2457)),
    new Set(
      mobtalk.merged[2457].filter(
        (line) => !EXTRA.poolA.includes(line) && !EXTRA.poolB.includes(line),
      ),
    ),
  );
  // Guards keep their patrol lines; no array mentions a line outside original ∪ poolA ∪ poolB.
  for (const line of originalLines(2457)) assert.ok(mobtalk.merged[2457].includes(line));
  for (const [id, lines] of Object.entries(mobtalk.merged))
    for (const line of lines)
      assert.ok(
        EXTRA.poolA.includes(line) ||
          EXTRA.poolB.includes(line) ||
          (mobtalk.original.get(+id) || []).includes(line),
        `${id}: ${line}`,
      );
  // The scheduler's table is what the client will hold.
  assert.deepEqual(mobtalk.table.get(2457), mobtalk.merged[2457]);
});

test('uniform picks give poolA about shareA, with and without original lines', () => {
  const mobtalk = createMobtalk({ enabled: true, ...silent });
  const withOriginal = 2457,
    withoutOriginal = Object.keys(mobtalk.merged)
      .map(Number)
      .find((id) => !mobtalk.original.has(id));
  assert.ok(originalLines(withOriginal).length > 0 && withoutOriginal);
  for (const id of [withOriginal, withoutOriginal, 1000, 21101]) {
    const share = shareOfA(mobtalk.merged[id], EXTRA.poolA);
    assert.ok(Math.abs(share - EXTRA.shareA) < 0.02, `${id}: ${share}`);
    // The other ~70% is the monster's own lines plus the cheerful ones, all of them reachable.
    for (const line of [...EXTRA.poolA, ...EXTRA.poolB, ...originalLines(id)])
      assert.ok(mobtalk.merged[id].includes(line), `${id}: ${line}`);
  }
  // Exact construction for a monster with no original lines: 7 poolA x1, 8 poolB x2 -> 7/23.
  const plain = mobtalk.merged[withoutOriginal];
  assert.equal(plain.length, 23);
  assert.equal(plain.filter((line) => EXTRA.poolA.includes(line)).length, 7);
});

test('weigh: proportional duplication, interleaved, capped at the u8 index', () => {
  const first = ['a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7'],
    body = Array.from({ length: 14 }, (_, i) => 'b' + i);
  const { lines, rA, rB } = weigh(first, body, 0.3);
  assert.ok(Math.abs((rA * 7) / (rA * 7 + rB * 14) - 0.3) <= 0.01);
  assert.deepEqual([rA, rB], [5, 6], 'smallest arrays within 1%: 35/119');
  assert.equal(lines.length, rA * 7 + rB * 14);
  for (const x of first) assert.equal(lines.filter((line) => line === x).length, rA);
  for (const x of body) assert.equal(lines.filter((line) => line === x).length, rB);
  // Spread: no long run of poolA lines.
  let run = 0,
    longest = 0;
  for (const line of lines) {
    run = first.includes(line) ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  assert.ok(longest <= 1, 'longest poolA run ' + longest);
  assert.deepEqual(weigh(first, body, 0).lines, body);
  assert.deepEqual(weigh(first, body, 1).lines, first);
  assert.ok(
    weigh(
      first,
      Array.from({ length: 300 }, (_, i) => 'x' + i),
      0.3,
    ).lines.length <= 255,
  );
});

test('editing shareA changes the mix', () => {
  for (const shareA of [0.2, 0.5]) {
    withExtra({ ...EXTRA, shareA }, (extraFile) => {
      const mobtalk = createMobtalk({ enabled: true, extraFile, ...silent });
      assert.equal(mobtalk.mode, 'merged');
      for (const id of [2457, 1000, 21105]) {
        const share = shareOfA(mobtalk.merged[id], EXTRA.poolA);
        assert.ok(Math.abs(share - shareA) < 0.02, `shareA ${shareA}, ${id}: ${share}`);
      }
    });
  }
});

test('the served .vres decrypts, with the reference client-data.cjs decrypt, to the merged JSON', () => {
  const mobtalk = createMobtalk({ enabled: true, ...silent });
  assert.equal(mobtalk.files.mobtalk, 'v/7c1bebf98598/' + MOBTALK);
  const served = mobtalk.serve(mobtalk.files.mobtalk);
  assert.ok(served && /^"vlcm-mobtalk-[0-9a-f]{20}"$/.test(served.etag));
  assert.deepEqual(decoded(served.data), mobtalk.merged);
  assert.equal(served.data.readUInt32LE(0), 0x31455256);
  assert.equal(served.data[4], original(MOBTALK)[4], 'same ChaCha rounds as the shipped file');
  // mobs.json: same types and says, talks emptied so the client falls through to mobtalk.json.
  const mobs = decoded(mobtalk.serve(mobtalk.files.mobs).data),
    before = decoded(original(MOBS));
  assert.deepEqual(mobs, { ...before, talks: {} });
  // Stable bytes across builds of the same content (ETag survives a restart).
  assert.ok(
    createMobtalk({ enabled: true, ...silent })
      .serve(mobtalk.files.mobtalk)
      .data.equals(served.data),
  );
  assert.equal(
    mobtalk.serve('v/7c1bebf98598/' + reference.fileName(key, 'mobs-not-there.json')),
    null,
  );
});

test('MOBTALK_EXTRA=0 serves the original bytes, and monsters keep only their original lines', () => {
  const prev = process.env.MOBTALK_EXTRA;
  process.env.MOBTALK_EXTRA = '0';
  try {
    const mobtalk = createMobtalk(silent);
    assert.equal(mobtalk.mode, 'original');
    assert.equal(mobtalk.serve(mobtalk.files.mobtalk), null);
    assert.equal(mobtalk.serve(mobtalk.files.mobs), null);
    assert.deepEqual(mobtalk.table.get(2457), decoded(original(MOBTALK))[2457]);
  } finally {
    if (prev === undefined) delete process.env.MOBTALK_EXTRA;
    else process.env.MOBTALK_EXTRA = prev;
  }
  assert.equal(
    createMobtalk({ enabled: false, ...silent }).serve('v/7c1bebf98598/' + MOBTALK),
    null,
  );
});

test('a failed build warns once and falls back to the originals', () => {
  const cases = [
    [
      'bad content',
      (dir) => ({
        extraFile: path.join(dir, 'x.json'),
        setup: () =>
          fs.writeFileSync(path.join(dir, 'x.json'), '{"shareA": 2, "poolA": [], "poolB": []}'),
      }),
    ],
    [
      'broken JSON',
      (dir) => ({
        extraFile: path.join(dir, 'x.json'),
        setup: () => fs.writeFileSync(path.join(dir, 'x.json'), '{'),
      }),
    ],
    [
      'wrong key',
      (dir) => ({
        keyFile: path.join(dir, 'k.json'),
        setup: () =>
          fs.writeFileSync(path.join(dir, 'k.json'), JSON.stringify({ k: 'ab'.repeat(32), g: 1 })),
      }),
    ],
    ['missing mirror file', (dir) => ({ cdn: dir, setup: () => {} })],
  ];
  for (const [name, make] of cases) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mct-mobtalk-fail-'));
    try {
      const { setup, ...opts } = make(dir);
      setup();
      const warnings = [];
      const mobtalk = createMobtalk({
        enabled: true,
        warn: (state) => warnings.push(state),
        ...opts,
      });
      assert.equal(warnings.length, 1, name);
      assert.match(warnings[0], /^\[mobtalk\]/);
      assert.equal(mobtalk.serve('v/7c1bebf98598/' + MOBTALK), null, name);
      assert.equal(mobtalk.serve('v/7c1bebf98598/' + MOBS), null, name);
      assert.notEqual(mobtalk.mode, 'merged');
      // Content failures keep the original table for speech; a key/mirror failure keeps none.
      if (mobtalk.mode === 'original')
        assert.deepEqual(mobtalk.table.get(2457), decoded(original(MOBTALK))[2457]);
      else assert.equal(mobtalk.table.size, 0);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

test('MonsterSay scheduler: visible living monsters only, uniform index, monster cooldown and player cap', () => {
  let time = 1000000;
  const sent = [],
    table = new Map([
      [2457, ['x', 'y', 'z']],
      [9, ['', 'only']],
    ]);
  const peers = [{ ready: true }, { ready: true }];
  const mob = (id, cfgId, extra = {}, x = 50, y = 50) => ({
    id,
    x,
    y,
    actor: { cfgId, hp: 10, ...extra },
  });
  const monster = mob(1, 2457),
    dead = mob(2, 2457, { hp: 0 }),
    quiet = mob(3, 777),
    sparse = mob(4, 9),
    dummy = { id: 5, x: 50, y: 50, actor: { hp: 10 } };
  const far = mob(6, 2457, {}, 50, 50 + 13); // in the AOI, off screen
  const visible = new Set([monster, dead, quiet, dummy, far]);
  peers[0].entity = { x: 50, y: 50, visible };
  peers[1].entity = { x: 60, y: 60, visible: new Set([monster]) };
  const world = { observers: (entry) => peers.filter((peer) => peer.entity.visible.has(entry)) };
  const speech = mobSpeech({
    send: (ws, id, callback) => {
      const writer = new Writer();
      callback(writer);
      sent.push({ ws, id, b: writer.bytes() });
    },
    world,
    table,
    now: () => time,
    random: rng(3),
  });
  speech.tick(peers[0]);
  assert.equal(sent.length, 0, 'first tick only schedules');
  time += speech.rules.checkMaxMs;
  speech.tick(peers[0]);
  assert.equal(sent.length, 2, 'both observers of the monster see it');
  for (const peer of sent) {
    assert.equal(peer.id, 825);
    assert.equal(peer.b.length, 5);
    assert.equal(peer.b.readUInt32BE(0), 1);
    assert.ok(peer.b[4] >= 1 && peer.b[4] <= 3);
  }
  // Cooldown: the only speakable monster stays quiet; the player cap holds too.
  time += speech.rules.checkMaxMs;
  speech.tick(peers[0]);
  assert.equal(sent.length, 2);
  // A '' entry is never chosen (the client would show nothing).
  visible.add(sparse);
  for (let i = 0; i < 20; i++) {
    time += speech.rules.cooldownMaxMs;
    speech.tick(peers[0]);
  }
  const sparseSays = sent.filter((peer) => peer.b.readUInt32BE(0) === 4);
  assert.ok(sparseSays.length > 0 && sparseSays.every((sparseSay) => sparseSay.b[4] === 2));
  assert.equal(
    sent.filter((peer) => [2, 3, 5, 6].includes(peer.b.readUInt32BE(0))).length,
    0,
    'dead, lineless, cfgId-less and far monsters stay quiet',
  );
  // Player cap: at most one bubble per playerGapMs per player, whatever the number of monsters.
  const times = [];
  const many = new Set(Array.from({ length: 50 }, (_, i) => mob(100 + i, 2457)));
  const solo = { ready: true, entity: { x: 50, y: 50, visible: many } };
  const s2 = mobSpeech({
    send: () => times.push(time),
    world: { observers: () => [solo] },
    table,
    now: () => time,
    random: rng(9),
  });
  for (let i = 0; i < 2000; i++) {
    time += 100;
    s2.tick(solo);
  }
  for (let i = 1; i < times.length; i++) assert.ok(times[i] - times[i - 1] >= s2.rules.checkMinMs);
  assert.ok(times.length > 10);
});

const port = 43010;
async function serve(env) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mct-mobtalk-http-'));
  const child = spawn(process.execPath, ['server/index.cjs'], {
    cwd: ROOT,
    env: {
      ...process.env,
      MYSQL_URL: '',
      REDIS_URL: '',
      OFFLINE: '1',
      OPEN_LOGIN: '1',
      STATE_FILE: path.join(dir, 'state.json'),
      CDN_MISS_LOG: path.join(dir, 'misses.json'),
      ...env,
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let err = '';
  child.stderr.on('data', (definition) => {
    err += definition;
  });
  await Promise.race([
    once(child.stdout, 'data'),
    once(child, 'exit').then(() => {
      throw Error('server exited: ' + err);
    }),
  ]);
  return { child, dir, err: () => err };
}
async function stop({ child, dir }) {
  if (child.exitCode === null) {
    const received = once(child, 'exit');
    child.kill();
    await received;
  }
  fs.rmSync(dir, { recursive: true, force: true });
}

test(
  'HTTP: the client path of data/mobtalk.json serves the merged table, with ETag; MOBTALK_EXTRA=0 the original bytes',
  { timeout: 30000 },
  async () => {
    let state = await serve({ PORT: String(port) });
    try {
      for (const url of [`/cdn/v/7c1bebf98598/${MOBTALK}`, `/cdn/${MOBTALK}`]) {
        const response = await fetch(`http://127.0.0.1:${port}${url}`);
        assert.equal(response.status, 200, url);
        assert.equal(response.headers.get('cache-control'), 'no-cache');
        const etag = response.headers.get('etag'),
          body = Buffer.from(await response.arrayBuffer());
        assert.match(etag, /^"vlcm-mobtalk-/);
        assert.deepEqual(decoded(body), createMobtalk({ enabled: true, ...silent }).merged);
        assert.equal(
          (await fetch(`http://127.0.0.1:${port}${url}`, { headers: { 'If-None-Match': etag } }))
            .status,
          304,
        );
      }
      const mobs = Buffer.from(
        await (await fetch(`http://127.0.0.1:${port}/cdn/v/7c1bebf98598/${MOBS}`)).arrayBuffer(),
      );
      assert.deepEqual(decoded(mobs).talks, {});
      assert.doesNotMatch(state.err(), /\[mobtalk\]/);
    } finally {
      await stop(state);
    }
    state = await serve({ PORT: String(port + 1), MOBTALK_EXTRA: '0' });
    try {
      for (const rel of [MOBTALK, MOBS]) {
        const response = await fetch(`http://127.0.0.1:${port + 1}/cdn/v/7c1bebf98598/${rel}`);
        assert.ok(Buffer.from(await response.arrayBuffer()).equals(original(rel)), rel);
        assert.equal(response.headers.get('etag'), null);
      }
    } finally {
      await stop(state);
    }
  },
);
