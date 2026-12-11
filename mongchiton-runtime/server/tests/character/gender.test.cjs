const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const fs = require('node:fs/promises'),
  os = require('node:os'),
  path = require('node:path');
const { WebSocket } = require('ws');
const { sexOfSect, isHeadOf, repairedLook } = require('../../src/catalog/gender.cjs');
const { ACTIONS } = require('../../src/admin/actions.cjs');

const PORT = 32993;
const SELF_INFO = 101;

test('the sect decides the gender, as in the client', () => {
  assert.deepEqual([1, 2, 3, 4].map(sexOfSect), [0, 0, 1, 1]);
});

test('portraits belong to one gender, in both sets', () => {
  for (const head of [10, 19, 110, 119])
    assert.deepEqual([isHeadOf(0, head), isHeadOf(1, head)], [true, false]);
  for (const head of [30, 39, 130, 139])
    assert.deepEqual([isHeadOf(0, head), isHeadOf(1, head)], [false, true]);
  for (const head of [2, 20, 29, 40])
    assert.deepEqual([isHeadOf(0, head), isHeadOf(1, head)], [false, false]);
});

test('a woman saved as a man is repaired, everyone else keeps their gender', () => {
  const look = (party, head, sex, body) => repairedLook({ party, head, sex, body });
  assert.deepEqual(look(3, 30, 0, 158), { sex: 1, body: 151 });
  assert.deepEqual(look(4, 135, 0, 158), { sex: 1, body: 151 });
  assert.deepEqual(look(3, 30, 1, 158), { sex: 1, body: 151 }, 'right gender, old body');
  assert.deepEqual(look(1, 10, 0, 1), { sex: 0, body: 158 }, 'body 1 of the earliest saves');
  assert.deepEqual(look(1, 39, 0, 158), { sex: 0, body: 158 });
  assert.deepEqual(look(3, 10, 0, 158), { sex: 0, body: 158 }, 'made male by an admin');
  assert.deepEqual(look(3, 30, 1, 149), { sex: 1, body: 149 }, 'a special body is kept');
});

test('an admin gender change also changes the body and a portrait of the other gender', () => {
  const ctx = {};
  const run = (role, body) => {
    ACTIONS.appearance.run(role, body, ctx);
    return role;
  };
  const male = run({ party: 3, head: 30, sex: 1, body: 151 }, { head: 30, sex: 0 });
  assert.deepEqual(male, { party: 3, head: 10, sex: 0, body: 158 });
  assert.deepEqual(repairedLook(male), { sex: 0, body: 158 }, 'the next login does not undo it');
  assert.deepEqual(run({ party: 1, head: 10, sex: 0, body: 158 }, { head: 35, sex: 1 }), {
    party: 1,
    head: 35,
    sex: 1,
    body: 151,
  });
  assert.equal(ctx.relogin, true, 'the client learns its gender only at login');
});

test('an admin sect change brings the gender of the new sect', () => {
  const role = { party: 1, head: 10, sex: 0, body: 158 },
    ctx = {};
  ACTIONS.sect.run(role, { party: 2 }, ctx);
  assert.deepEqual([role, ctx], [{ party: 2, head: 10, sex: 0, body: 158 }, {}]);
  ACTIONS.sect.run(role, { party: 3 }, ctx);
  assert.deepEqual([role, ctx], [{ party: 3, head: 30, sex: 1, body: 151 }, { relogin: true }]);
});

const frame = (id, body) => {
  const head = Buffer.alloc(6);
  head.writeUInt16BE(6 + body.length);
  head.writeInt32BE(id, 2);
  return Buffer.concat([head, body]);
};
// S101: u32 id, str name, u8 sex, i32 body.
function selfInfo(packet) {
  const at = 6 + 4 + 2 + packet.readUInt16BE(10);
  return { sex: packet[at], body: packet.readInt32BE(at + 1) };
}
async function enterGame(token, roleId) {
  const ws = new WebSocket(`ws://127.0.0.1:${PORT}/ws`);
  await once(ws, 'open');
  const info = new Promise((resolve, reject) => {
    ws.on('message', (body) => {
      if (body.readInt32BE(2) === SELF_INFO) resolve(selfInfo(body));
    });
    ws.on('close', () => reject(Error('closed before S101')));
  });
  const key = Buffer.from(token),
    hello = Buffer.alloc(8 + key.length);
  hello.writeUInt16BE(3);
  hello.writeUInt16BE(key.length, 2);
  key.copy(hello, 4);
  hello.writeInt32BE(roleId, 4 + key.length);
  ws.send(frame(1, hello));
  try {
    return await info;
  } finally {
    ws.terminate();
  }
}

test(
  'create screen and login: each sect gets its gender, an old Cổ Mộ save is repaired',
  { timeout: 15000 },
  async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'mct-gender-')),
      state = path.join(dir, 'state.json');
    const old = {
      id: 1,
      account: 'old',
      name: 'Old',
      party: 3,
      head: 30,
      sex: 0,
      body: 158,
      level: 1,
      scene: 20001,
      x: 85,
      y: 92,
    };
    await fs.writeFile(state, JSON.stringify({ next: 2, roles: [old] }));
    const child = spawn(process.execPath, ['server/index.cjs'], {
      env: {
        ...process.env,
        OPEN_LOGIN: '1',
        MYSQL_URL: '',
        REDIS_URL: '',
        PORT: String(PORT),
        STATE_FILE: state,
        CDN_MISS_LOG: path.join(dir, 'miss.json'),
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    const api = async (route, body) =>
      (
        await fetch(`http://127.0.0.1:${PORT}/api/${route}`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(body),
        })
      ).json();
    try {
      await once(child.stdout, 'data');
      for (const [party, head, sex, body] of [
        [1, 10, 0, 158],
        [2, 12, 0, 158],
        [3, 30, 1, 151],
        [4, 133, 1, 151],
      ]) {
        const { token } = await api('login', { account: 'sect' + party });
        const { role } = await api('role/create', { token, name: 'Sect' + party, party, head });
        assert.deepEqual([role.head, role.sex, role.body], [head, sex, body], 'sect ' + party);
        assert.deepEqual(await enterGame(token, role.id), { sex, body }, 'sect ' + party);
      }
      const { token } = await api('login', { account: 'old' });
      assert.deepEqual(await enterGame(token, 1), { sex: 1, body: 151 });
    } finally {
      if (child.exitCode === null) {
        const exit = once(child, 'exit');
        child.kill();
        await exit;
      }
      await fs.rm(dir, { recursive: true, force: true });
    }
  },
);
