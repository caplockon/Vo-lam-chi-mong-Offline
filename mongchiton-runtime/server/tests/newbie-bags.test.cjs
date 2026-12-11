// Túi Tân Thủ: one bag per level (1, then every 5 up to 60). Each gives the gear set of its own level
// for the character's sect, some kind-3 items, and the next bag. Driven through the real gameplay factory.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { Writer } = require('../src/network/codec.cjs');
const publisher = require('../src/data/publisher.cjs');
const createGameplay = require('../src/gameplay/gameplay.cjs');
const { itemDefinitions, fits } = require('../src/gameplay/inventory.cjs');
const { bags } = require('../data/newbie-bags.json');

const LEVELS = [1, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60];
const GEAR_LEVELS = [1, 20, 40, 60]; // the only levels up to 60 that have base gear
const SECTS = [1, 2, 3, 4];
const defs = new Map(itemDefinitions.map((d) => [d.id, d]));
const bagOf = (level) => bags.find((b) => b.level === level).id;
const options = { skip: !publisher.present };

function setup(t, { level, party = 1 }) {
  const packets = [];
  const role = { id: 100001, name: 'BagTest', party, head: 10, level, sex: party > 2 ? 1 : 0, scene: 20001, x: 45, y: 96 };
  const ws = { ready: true, role };
  const game = createGameplay({ clients: new Set([ws]), save: () => {}, world: { observers: () => [ws] }, roles: () => [role],
    send: (_, id, fn) => { const w = new Writer(); fn(w); packets.push({ id, b: w.bytes() }); } });
  t.after(() => game.effects.close());
  game.init(role);
  ws.entity = { id: role.id, scene: 20001, x: 45, y: 96, peer: ws };
  const open = (id, count = 1) => {
    role.inventory.slots = [{ slot: 100, id, count }];
    game.handle(ws, 260, new Writer().i32(id).i16(100).i32(1).bytes());
    return role.inventory.slots.map((it) => ({ ...it, def: defs.get(it.id) }));
  };
  const notice = () => packets.filter((p) => p.id === 112).at(-1)?.b.toString('utf8', 3);
  return { role, open, notice };
}

test('there is one bag for level 1 and for every 5 levels up to 60, each named Túi Tân Thủ', options, () => {
  assert.deepEqual(bags.map((b) => b.level), LEVELS);
  assert.equal(bagOf(1), 50719);
  for (const { id, level } of bags) {
    const def = defs.get(id);
    assert.match(def.name, /^Túi Tân Thủ/);
    assert.equal(def.limitGrade, level);
    assert.equal(def.kind, 11);
  }
});

test('a bag with gear of its level gives a full set the character can wear, for every sect', options, (t) => {
  for (const level of GEAR_LEVELS) for (const party of SECTS) {
    const { role, open } = setup(t, { level, party });

    const gear = open(bagOf(level)).filter((it) => it.def.kind === 2);

    assert.deepEqual(gear.map((it) => it.def.position).sort((a, b) => a - b), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    for (const it of gear) {
      assert.equal(it.def.limitGrade, level);
      assert.ok(fits(it.def, role), `${it.def.name} fits sect ${party}`);
    }
    assert.equal(gear.find((it) => it.def.position === 1).def.party, party);
  }
});

test('a level with no gear of its own gives items and the next bag only', options, (t) => {
  for (const level of LEVELS.filter((l) => !GEAR_LEVELS.includes(l))) {
    const got = setup(t, { level }).open(bagOf(level));
    assert.ok(got.every((it) => it.def.kind !== 2), `level ${level}`);
  }
});

test('every bag gives usable kind-3 items and the next bag; the last one gives no bag', options, (t) => {
  for (const [i, level] of LEVELS.entries()) {
    const got = setup(t, { level }).open(bagOf(level));

    const extras = got.filter((it) => it.def.kind === 3);
    assert.deepEqual(extras.map(({ id, count }) => ({ id, count })), bags[i].items);
    const next = got.filter((it) => it.def.kind === 11).map((it) => it.id);
    assert.deepEqual(next, i + 1 < LEVELS.length ? [bagOf(LEVELS[i + 1])] : []);
  }
});

test('the items in the bags all do something when used', options, (t) => {
  for (const id of new Set(bags.flatMap((b) => b.items.map((it) => it.id)))) {
    const { role, open } = setup(t, { level: 60 });
    Object.assign(role.combat, { hp: 1, mp: 1, mpAt: Date.now(), pp: 1 });

    const left = open(id, 3).find((it) => it.id === id).count;

    assert.ok(left < 3, `${defs.get(id).name} was used`);
  }
});

test('a bag above the character level stays closed and says which level it needs', options, (t) => {
  const { open, notice } = setup(t, { level: 19 });

  const left = open(bagOf(20));

  assert.deepEqual(left.map(({ id, count }) => ({ id, count })), [{ id: bagOf(20), count: 1 }]);
  assert.match(notice(), /[Cc]ấp 20/);
});

test('a new character starts with the level 1 bag, from the game and from the admin page', { timeout: 20000 }, async (t) => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'mct-bag-')), port = 43521;
  const child = spawn(process.execPath, ['server/index.cjs'], { env: { ...process.env, OPEN_LOGIN: '1', OFFLINE: '1',
    ADMIN_LOCAL: '1', ADMIN_TOKEN: '', ADMIN_REMOTE: '', MYSQL_URL: '', REDIS_URL: '', PORT: String(port),
    STATE_FILE: path.join(dir, 'state.json'), CDN_MISS_LOG: path.join(dir, 'miss.log') }, stdio: ['ignore', 'pipe', 'ignore'] });
  t.after(async () => {
    if (child.exitCode === null) { const exit = once(child, 'exit'); child.kill(); await exit; }
    await fs.rm(dir, { recursive: true, force: true });
  });
  await once(child.stdout, 'data');
  const post = async (route, body) => (await fetch(`http://127.0.0.1:${port}/${route}`, { method: 'POST',
    headers: { 'content-type': 'application/json', 'x-vlcm-admin': '1' }, body: JSON.stringify(body) })).json();

  const { token } = await post('api/login', { account: 'newbie' });
  await post('api/role/create', { token, name: 'newbie', party: 1, head: 10 });
  const made = await post('admin-api/role-create', { account: 'newbie', name: 'newbie2', party: 2 });
  assert.ok(made.ok, made.error);

  const saved = JSON.parse(await fs.readFile(path.join(dir, 'state.json'), 'utf8')).roles;
  for (const name of ['newbie', 'newbie2']) {
    const bag = saved.find((r) => r.name === name).inventory.slots.filter((it) => it.id === bagOf(1));
    assert.deepEqual(bag.map((it) => it.count), [1], name);
  }
});
