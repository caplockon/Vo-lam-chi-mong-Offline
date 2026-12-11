// Tests for the authored main-story chain (ids 5000+) and daily quests (ids 6000+) added to
// server/data/quests/tasks.json. These check that (1) every quest cross-references a REAL npc/monster/
// scene/item from the captured data, (2) a representative main-chain quest runs end to end over
// the tasks module (accept -> each objective kind progresses -> hand in -> reward -> next premise
// unlocks), (3) a daily quest reopens after local midnight, and (4) the first new quest can be
// accepted over the wire and arrives as S 321 TaskInfo.
const { test } = require('node:test'),
  assert = require('node:assert/strict');
const fs = require('node:fs'),
  path = require('node:path');
const { spawn } = require('node:child_process'),
  { once } = require('node:events');
const os = require('node:os');
const { WebSocket } = require('ws');
const create = require('../../src/gameplay/quests/tasks.cjs'),
  { Writer } = require('../../src/network/codec.cjs');

const ROOT = path.join(__dirname, '../../..');
const defs = require('../../data/quests/tasks.json');
// The authored local quests are identified by provenance, not id range: the publisher's real 507-quest
// table (now the base catalog) also uses ids in the 5000+/6000+ range, so filtering by id would mix them
// in. source:'local' is exactly the authored story chain (type 1) and dailies.
const authored = defs.filter((definition) => definition.source === 'local');
const mains = authored.filter((definition) => definition.type === 1);
const dailies = authored.filter((definition) => definition.repeat === 'daily');

// ---- real-data lookups used to cross-check every reference -----------------------------------
const sceneCache = new Map();
const scene = (id) => {
  if (!sceneCache.has(id))
    sceneCache.set(
      id,
      JSON.parse(fs.readFileSync(path.join(ROOT, 'resolved-data', 'scene', id + '.json'))),
    );
  return sceneCache.get(id);
};
const npcIds = (id) => new Set((scene(id).npcs || []).map((npc) => npc.id));
const monsterScenes = require(path.join(ROOT, 'resolved-data', 'original-monsters.json')).scenes;
const monsterCfgIds = (id) =>
  new Set((monsterScenes[String(id)] || []).map((message) => message.cfgId));
// The resolvable inventory catalog, rebuilt the way the generator and inventory.cjs build it.
function itemIds() {
  const joined = path.join(__dirname, '../../src/gameplay'),
    d = path.join(__dirname, '../../data');
  const originalMall = require(path.join(ROOT, 'resolved-data', 'original-mall.json'));
  const gear = [{ id: 900101 }, { id: 900102 }, { id: 900103 }, { id: 2011 }, { id: 2012 }];
  const vipGear = require(path.join(d, 'items', 'vip-gear.json')).items;
  const localDefs = [
    ...gear,
    ...vipGear,
    ...[[900021], [900022], [900023], [900024]].map(([id]) => ({ id })),
    { id: 900025 },
    { id: 900020 },
    ...require(path.join(d, 'martial-arts', 'meridian.json')).items,
    { id: 900013 },
    { id: 900001 },
    { id: 900002 },
  ];
  const originalIds = new Set(originalMall.items.map((item) => item.id));
  const mountItems = require(path.join(ROOT, 'resolved-data', 'mount-items.json'));
  const systemItems = [
    ...require(path.join(d, 'items', 'original-items.json')).items,
    ...require(path.join(joined, 'martial-arts', 'dugu.cjs')).items,
    ...require(path.join(d, 'martial-arts', 'dantian.json')).items,
    ...require(path.join(d, 'martial-arts', 'jingjie.json')).items,
  ];
  const base = [
    ...localDefs.filter((localDefinition) => !originalIds.has(localDefinition.id)),
    ...originalMall.items,
    ...mountItems.filter(
      (mountItem) =>
        !originalIds.has(mountItem.id) && !localDefs.some((x) => x.id === mountItem.id),
    ),
  ];
  const taken = new Set(base.map((value) => value.id));
  const assets = require(path.join(__dirname, '../../src/catalog/items.cjs'));
  return new Set(
    assets
      .merge([
        ...base,
        ...systemItems.filter(
          (systemItem) => !taken.has(systemItem.id) && (taken.add(systemItem.id), true),
        ),
      ])
      .map((definition) => definition.id),
  );
}

test('the authored chain is present, marked local, chained by premise and never touches 4010', () => {
  create.validate(defs);
  assert.ok(
    mains.length >= 20 && mains.length <= 30,
    `expected 20-30 main quests, got ${mains.length}`,
  );
  assert.ok(dailies.length >= 3, `expected a handful of dailies, got ${dailies.length}`);
  // 4010 (Tỉnh Mộng, the intro) stays first; it now comes from the publisher's real quest table.
  assert.equal(defs[0].id, 4010);
  assert.equal(defs[0].name, 'Tỉnh Mộng', '4010 is the original intro quest');
  assert.equal(defs[0].source, 'publisher', '4010 comes from the publisher quest table');
  for (const definition of [...mains, ...dailies])
    assert.equal(definition.source, 'local', `quest ${definition.id} must be marked local`);
  // The main chain is one storyline: sorted by id, each premise is the previous quest, opening on 4010.
  const chain = [...mains].sort((left, right) => left.id - right.id);
  assert.equal(chain[0].premise, 4010, 'the first new quest must chain off the intro 4010');
  for (let i = 1; i < chain.length; i++)
    assert.equal(chain[i].premise, chain[i - 1].id, `quest ${chain[i].id} premise`);
  for (const definition of chain)
    assert.equal(definition.type, 1, `main quest ${definition.id} is type 1`);
  // Levels rise monotonically along the storyline and span roughly 2..50.
  for (let i = 1; i < chain.length; i++)
    assert.ok(chain[i].level >= chain[i - 1].level, `levels rise at ${chain[i].id}`);
  assert.ok(
    chain[0].level <= 3 && chain.at(-1).endLevel >= 45 && chain.at(-1).endLevel <= 55,
    'span ~2..50',
  );
  // Dailies repeat daily, are not main-line, and carry no premise.
  for (const daily of dailies) {
    assert.equal(daily.repeat, 'daily');
    assert.notEqual(daily.type, 1);
    assert.equal(daily.premise || 0, 0);
  }
});

test('every objective, giver and reward of the authored quests resolves to real captured data', () => {
  const items = itemIds();
  for (const definition of [...mains, ...dailies]) {
    // accept/end NPCs are real NPCs standing in their stated scene.
    for (const key of ['acceptNpc', 'endNpc']) {
      const count = definition[key];
      assert.ok(
        npcIds(count.sceneId).has(count.id),
        `quest ${definition.id} ${key} ${count.id} is not an NPC in scene ${count.sceneId}`,
      );
    }
    for (const objective of definition.objectives) {
      if (objective.kind === 1)
        assert.ok(
          monsterCfgIds(objective.sceneId).has(objective.id),
          `quest ${definition.id} kill target cfgId ${objective.id} is not a monster in scene ${objective.sceneId}`,
        );
      else if (objective.kind === 2)
        assert.ok(
          npcIds(objective.sceneId).has(objective.id),
          `quest ${definition.id} talk target ${objective.id} is not an NPC in scene ${objective.sceneId}`,
        );
      else if (objective.kind === 3) {
        assert.ok(
          items.has(objective.id),
          `quest ${definition.id} collect item ${objective.id} does not resolve`,
        );
        assert.ok(
          objective.drop &&
            Array.isArray(objective.drop.monsters) &&
            objective.drop.monsters.length,
          `quest ${definition.id} collect objective needs a drop source`,
        );
        for (const monster of objective.drop.monsters)
          assert.ok(
            monsterCfgIds(objective.sceneId).has(monster),
            `quest ${definition.id} drop monster ${monster} is not in scene ${objective.sceneId}`,
          );
      } else if (objective.kind === 52 || objective.kind === 53) {
        assert.ok(
          objective.reach &&
            objective.reach.sceneId &&
            Number.isInteger(objective.reach.x) &&
            Number.isInteger(objective.reach.y),
          `quest ${definition.id} reach objective needs coordinates`,
        );
        assert.ok(
          objective.reach.x >= 0 &&
            objective.reach.x < scene(objective.reach.sceneId).w &&
            objective.reach.y >= 0 &&
            objective.reach.y < scene(objective.reach.sceneId).h,
          `quest ${definition.id} reach is off the map`,
        );
      } else assert.fail(`quest ${definition.id} uses unexpected objective kind ${objective.kind}`);
    }
    for (const reward of definition.rewards)
      assert.ok(
        items.has(reward.id),
        `quest ${definition.id} reward item ${reward.id} does not resolve`,
      );
  }
  // The authored chain must actually use every objective kind the task called for.
  const used = new Set(
    [...mains, ...dailies].flatMap((definition) =>
      definition.objectives.map((objective) => objective.kind),
    ),
  );
  for (const key of [1, 2, 3, 52, 53])
    assert.ok(used.has(key), `objective kind ${key} is never used`);
});

// ---- a factory harness that stores a real bag, so collect + reward paths run for real ---------
function scenesMap(ids) {
  return new Map(ids.map((id) => [id, { npcs: scene(id).npcs }]));
}
function harness(sceneIds, role) {
  const packets = [];
  const grant = (role, id, count) => {
    role.inventory ||= { pages: 10, slots: [] };
    role.inventory.slots.push({ id, slot: 100 + role.inventory.slots.length, count: count });
    return true;
  };
  const ws = { ready: true, role };
  const fixture = create({
    definitions: defs,
    send: (ws, id, callback) => {
      const writer = new Writer();
      callback(writer);
      packets.push({ id, b: writer.bytes() });
    },
    save: () => {},
    scenes: scenesMap(sceneIds),
    reward: (role, entry, current) => {
      role.exp = (role.exp || 0) + entry;
      role.copper = (role.copper || 0) + current;
    },
    onChange: () => {},
    inventory: { grant, snapshot: () => {} },
    random: () => 0,
  });
  return { t: fixture, ws, packets };
}
const action = (npc, id) => new Writer().i32(npc).i32(id).bytes();
const held = (role, id) =>
  (role.inventory?.slots || [])
    .filter((item) => item.id === id && item.slot >= 100)
    .reduce((total, item) => total + item.count, 0);
// Minimal S 320 menu reader. The stub send() stores the raw body (no 6-byte wire header), so the
// body starts at offset 0: i32 npcId, i32 bigIcon, i32 shopType, u8 funcCount, u8 taskCount, then
// taskCount x {i32 taskId, u8 state}.
function menuTasks(body) {
  let options = 12;
  const funcs = body.readUInt8(options);
  options += 1;
  assert.equal(funcs, 0);
  const count = body.readUInt8(options);
  options += 1;
  const out = [];
  for (let i = 0; i < count; i++) {
    out.push({ id: body.readInt32BE(options), state: body.readUInt8(options + 4) });
    options += 5;
  }
  return out;
}
const at = (role, ref) => {
  role.scene = ref.sceneId;
  role.x = ref.x;
  role.y = ref.y;
};

test('a kill + collect main quest (5027) runs end to end and unlocks the next premise (5028)', () => {
  const main = mains.find((main) => main.id === 5027),
    next = mains.find((main) => main.id === 5028);
  const kill = main.objectives.find((objective) => objective.kind === 1),
    coll = main.objectives.find((objective) => objective.kind === 3);
  const role = {
    level: main.endLevel,
    party: 1,
    scene: main.acceptNpc.sceneId,
    x: main.acceptNpc.x,
    y: main.acceptNpc.y,
    copper: 0,
    inventory: { pages: 10, slots: [] },
    tasks: { active: {}, completed: { [main.premise]: 1 } },
  };
  const { t: time, ws, packets } = harness([main.acceptNpc.sceneId, main.endNpc.sceneId], role);
  time.handle(ws, 302, action(main.acceptNpc.id, main.id));
  assert.ok(role.tasks.active[main.id], 'quest accepted');
  // Kills progress the kill objective and roll the collect drop (random()==0 < chance).
  for (let i = 0; i < kill.need; i++) time.event(ws, 1, kill.id, kill.sceneId);
  assert.equal(
    role.tasks.active[main.id].counts[main.objectives.indexOf(kill)],
    kill.need,
    'kill objective complete',
  );
  assert.ok(held(role, coll.id) >= coll.need, 'collect objective gathered from drops');
  // Hand in at the end NPC.
  at(role, main.endNpc);
  const copperBefore = role.copper;
  time.handle(ws, 304, action(main.endNpc.id, main.id));
  assert.ok(role.tasks.completed[main.id], 'quest completed');
  assert.equal(role.exp, main.exp);
  assert.equal(role.copper, copperBefore + main.copper);
  for (const reward of main.rewards)
    assert.ok(held(role, reward.id) >= reward.count, `reward ${reward.id} granted`);
  assert.equal(held(role, coll.id), 0, 'collected items were taken at hand-in');
  // The follow-up (premise = this quest) is now offered as acceptable at its accept NPC.
  packets.length = 0;
  role.level = next.level;
  at(role, next.acceptNpc);
  time.handle(ws, 300, new Writer().i32(next.acceptNpc.id).bytes());
  const rows = menuTasks(packets.filter((packet) => packet.id === 320).at(-1).b);
  assert.ok(
    rows.some((row) => row.id === next.id && row.state === 0),
    '5028 is offered as acceptable',
  );
});

test('a talk main quest (5001) runs accept -> talk -> hand in -> reward', () => {
  const main = mains.find((main) => main.id === 5001),
    talk = main.objectives.find((objective) => objective.kind === 2);
  const role = {
    level: main.endLevel,
    party: 1,
    scene: main.acceptNpc.sceneId,
    x: main.acceptNpc.x,
    y: main.acceptNpc.y,
    copper: 0,
    inventory: { pages: 10, slots: [] },
    tasks: { active: {}, completed: { [main.premise]: 1 } },
  };
  const { t: time, ws } = harness([main.acceptNpc.sceneId, main.endNpc.sceneId], role);
  time.handle(ws, 302, action(main.acceptNpc.id, main.id));
  at(role, { sceneId: talk.sceneId, x: talk.x, y: talk.y });
  time.handle(ws, 303, action(talk.id, main.id));
  assert.equal(
    role.tasks.active[main.id].counts[main.objectives.indexOf(talk)],
    1,
    'talk objective done',
  );
  at(role, main.endNpc);
  time.handle(ws, 304, action(main.endNpc.id, main.id));
  assert.ok(role.tasks.completed[main.id], 'talk quest completed');
  for (const reward of main.rewards)
    assert.ok(held(role, reward.id) >= reward.count, `reward ${reward.id} granted`);
});

test('a reach objective (kind 52, quest 5025) completes when the player stands on the spot', () => {
  const main = mains.find((main) => main.id === 5025),
    kill = main.objectives.find((objective) => objective.kind === 1),
    reach = main.objectives.find((objective) => objective.kind === 52);
  assert.ok(reach, '5025 has a kind-52 reach objective');
  const role = {
    level: main.endLevel,
    party: 1,
    scene: main.acceptNpc.sceneId,
    x: main.acceptNpc.x,
    y: main.acceptNpc.y,
    copper: 0,
    inventory: { pages: 10, slots: [] },
    tasks: { active: {}, completed: { [main.premise]: 1 } },
  };
  const { t: time, ws } = harness([main.acceptNpc.sceneId, main.endNpc.sceneId], role);
  time.handle(ws, 302, action(main.acceptNpc.id, main.id));
  for (let i = 0; i < kill.need; i++) time.event(ws, 1, kill.id, kill.sceneId);
  // Not yet at the reach spot: still not ready.
  at(role, main.endNpc);
  time.handle(ws, 304, action(main.endNpc.id, main.id));
  assert.ok(role.tasks.active[main.id], 'cannot hand in before reaching the spot');
  // Stand on the reach spot, let the per-tick refresh pick it up, then hand in.
  role.scene = reach.reach.sceneId;
  role.x = reach.reach.x;
  role.y = reach.reach.y;
  time.refresh(ws);
  at(role, main.endNpc);
  time.handle(ws, 304, action(main.endNpc.id, main.id));
  assert.ok(role.tasks.completed[main.id], 'reach objective satisfied and quest handed in');
});

test('a daily quest (6001) can be done again after local midnight', () => {
  const daily = dailies[0];
  let clock = new Date(2026, 0, 1, 12).getTime();
  const role = {
    level: daily.endLevel,
    party: 1,
    scene: daily.acceptNpc.sceneId,
    x: daily.acceptNpc.x,
    y: daily.acceptNpc.y,
    copper: 0,
    inventory: { pages: 10, slots: [] },
  };
  const packets = [];
  const grant = (role, id, count) => {
    role.inventory.slots.push({ id, slot: 100 + role.inventory.slots.length, count: count });
    return true;
  };
  const fixture = create({
    now: () => clock,
    definitions: defs,
    send: (ws, id, callback) => {
      const writer = new Writer();
      callback(writer);
      packets.push({ id, b: writer.bytes() });
    },
    save: () => {},
    scenes: scenesMap([daily.acceptNpc.sceneId, daily.endNpc.sceneId]),
    reward: (role, entry, current) => {
      role.copper += current;
    },
    onChange: () => {},
    inventory: { grant, snapshot: () => {} },
    random: () => 0,
  });
  const ws = { ready: true, role };
  const run = () => {
    fixture.handle(ws, 302, action(daily.acceptNpc.id, daily.id));
    for (const objective of daily.objectives) {
      if (objective.kind === 1)
        for (let i = 0; i < objective.need; i++)
          fixture.event(ws, 1, objective.id, objective.sceneId);
      else if (objective.kind === 2) {
        const old = [role.scene, role.x, role.y];
        role.scene = objective.sceneId;
        role.x = objective.x;
        role.y = objective.y;
        fixture.handle(ws, 303, action(objective.id, daily.id));
        [role.scene, role.x, role.y] = old;
      } else if (objective.kind === 3)
        for (let i = 0; i < objective.need; i++) grant(role, objective.id, 1);
    }
    fixture.handle(ws, 304, action(daily.endNpc.id, daily.id));
  };
  run();
  assert.ok(role.tasks.completed[daily.id], 'daily done once');
  fixture.handle(ws, 302, action(daily.acceptNpc.id, daily.id));
  assert.equal(role.tasks.active[daily.id], undefined, 'cannot repeat the daily on the same day');
  clock += 24 * 3600e3;
  run();
  assert.ok(role.tasks.completed[daily.id], 'daily reopened and completed again after midnight');
});

// ---- over-the-wire: accept the first new quest and see its S 321 TaskInfo --------------------
const frame = (id, body) => {
  const packet = Buffer.alloc(6 + body.length);
  packet.writeUInt16BE(packet.length);
  packet.writeInt32BE(id, 2);
  body.copy(packet, 6);
  return packet;
};
const delay = (ms) => new Promise((role) => setTimeout(role, ms));
async function until(callback, tries = 200) {
  for (let i = 0; i < tries; i++) {
    const value = callback();
    if (value) return value;
    await delay(10);
  }
  throw new Error('timed out waiting for packet');
}

test(
  'the first new quest (5001) is accepted over the wire and arrives as S 321 TaskInfo',
  { timeout: 20000 },
  async () => {
    const port = 42217,
      dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mct-story-'));
    const state = path.join(dir, 'state.json');
    const env = {
      ...process.env,
      OPEN_LOGIN: '1',
      OFFLINE: '1',
      ADMIN_LOCAL: '1',
      MYSQL_URL: '',
      REDIS_URL: '',
      PORT: String(port),
      STATE_FILE: state,
      SAVE_INTERVAL_MS: '60000',
    };
    let child = spawn(process.execPath, ['server/index.cjs'], {
      cwd: path.join(__dirname, '../../..'),
      env,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    await once(child.stdout, 'data');
    let ws;
    const api = async (route, body) =>
      (
        await fetch(`http://127.0.0.1:${port}/api/${route}`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(body),
        })
      ).json();
    const admin = async (id, action, body) =>
      (
        await fetch(`http://127.0.0.1:${port}/admin-api/roles/${id}/${action}`, {
          method: 'POST',
          headers: { 'content-type': 'application/json', 'X-VLCM-Admin': '1' },
          body: JSON.stringify(body),
        })
      ).json();
    try {
      const { token } = await api('login', { account: 'story' });
      const { role } = await api('role/create', { token, name: 'Mộng Khách', party: 1, head: 10 });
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
      const ready = Buffer.alloc(4);
      ready.writeInt32BE(20001);
      ws.send(frame(2, ready));
      await until(() => messages.some((body) => body.readInt32BE(2) === 103));
      // Promote to level 2 and mark the intro 4010 done, so 5001 becomes acceptable at NPC 1000.
      const lvl = await admin(role.id, 'basic', { level: 2 });
      assert.equal(lvl.ok, true, lvl.error);
      const pre = await admin(role.id, 'task', { taskId: 4010, state: 'completed' });
      assert.equal(pre.ok, true, pre.error);
      // Open the NPC menu: the server sends S 321 for every acceptable quest, 5001 among them.
      messages.length = 0;
      ws.send(frame(300, new Writer().i32(1000).bytes()));
      const info = await until(() =>
        messages.find((body) => body.readInt32BE(2) === 321 && body.readInt32BE(6) === 5001),
      );
      assert.ok(info, 'received S 321 TaskInfo for 5001');
      // Accept it and confirm the server answers S 324 act=1 ok=1 for 5001.
      messages.length = 0;
      ws.send(frame(302, new Writer().i32(1000).i32(5001).bytes()));
      const res = await until(() =>
        messages.find((body) => body.readInt32BE(2) === 324 && body.readInt32BE(7) === 5001),
      );
      assert.equal(res.readUInt8(6), 1, 'act = accept');
      assert.equal(res.readUInt8(11), 1, 'accept succeeded');
      // And an S 322 TaskUpdate puts 5001 into state 1 (doing).
      const upd = await until(() =>
        messages.find((body) => body.readInt32BE(2) === 322 && body.readInt32BE(6) === 5001),
      );
      assert.equal(upd.readUInt8(10), 1, '5001 is now in progress');
    } finally {
      if (ws) ws.terminate();
      if (child && child.exitCode === null) {
        const exit = once(child, 'exit');
        child.kill();
        await exit;
      }
      fs.rmSync(dir, { recursive: true, force: true });
    }
  },
);
