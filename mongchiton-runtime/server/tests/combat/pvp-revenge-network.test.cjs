// Báo thù (revenge) over the wire: the C804b Avenge packet (0x79b) puts a killer on the pursue list,
// which makes them pkExempt, so a peace-mode player can then land a hit that peace would normally refuse.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const fs = require('node:fs/promises'),
  os = require('node:os'),
  path = require('node:path');
const { WebSocket } = require('ws');
const delay = (ms) => new Promise((role) => setTimeout(role, ms));
function frame(id, body) {
  const packet = Buffer.alloc(6 + body.length);
  packet.writeUInt16BE(packet.length);
  packet.writeInt32BE(id, 2);
  body.copy(packet, 6);
  return packet;
}
async function until(callback) {
  for (let i = 0; i < 200; i++) {
    if (callback()) return;
    await delay(10);
  }
  throw Error('Timed out waiting for packet');
}
const of = (list, id) => list.filter((body) => body.readInt32BE(2) === id);
// A(1) carries hate 1 towards B(2) — B has beaten A once — so A may put B on the Truy kích list.
const role = (id, account, scene, x, y, extra = {}) => ({
  id,
  account,
  name: account.toUpperCase(),
  party: 1,
  head: 10,
  sex: 0,
  body: 158,
  level: 40,
  scene,
  x,
  y,
  ...extra,
});

test(
  'Báo thù over the wire: Avenge makes a killer hittable in peace mode',
  { timeout: 20000 },
  async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'mct-revenge-')),
      port = 42801,
      state = path.join(dir, 'state.json');
    await fs.writeFile(
      state,
      JSON.stringify({
        next: 5,
        roles: [
          role(1, 'a', 20003, 122, 11, { pkEnemies: { 2: 1 } }),
          role(2, 'b', 20003, 124, 11),
        ],
      }),
    );
    const child = spawn(process.execPath, ['server/index.cjs'], {
      env: {
        ...process.env,
        OPEN_LOGIN: '1',
        MYSQL_URL: '',
        REDIS_URL: '',
        PORT: String(port),
        STATE_FILE: state,
        SAVE_INTERVAL_MS: '60000',
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    const sockets = [];
    try {
      await once(child.stdout, 'data');
      const api = async (route, body) =>
        (
          await fetch(`http://127.0.0.1:${port}/api/${route}`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(body),
          })
        ).json();
      const peers = {};
      for (const [account, id] of [
        ['a', 1],
        ['b', 2],
      ]) {
        const { token } = await api('login', { account });
        const ws = new WebSocket(`ws://127.0.0.1:${port}/ws`);
        sockets.push(ws);
        await once(ws, 'open');
        const messages = [];
        ws.on('message', (body) => messages.push(body));
        const hello = Buffer.alloc(8 + Buffer.byteLength(token));
        hello.writeUInt16BE(3);
        hello.writeUInt16BE(Buffer.byteLength(token), 2);
        hello.write(token, 4);
        hello.writeInt32BE(id, 4 + Buffer.byteLength(token));
        ws.send(frame(1, hello));
        await until(() => of(messages, 102).length);
        const ready = Buffer.alloc(4);
        ready.writeInt32BE(20003);
        ws.send(frame(2, ready));
        await until(() => of(messages, 0x32a).length);
        peers[account] = { ws, messages };
      }
      const { a: first, b: body } = peers;
      await until(() => of(first.messages, 103).some((body) => body.readUInt32BE(8) === 2));
      const cast = (target) => {
        const x = Buffer.alloc(8);
        x.writeInt32BE(50000);
        x.writeUInt32BE(target, 4);
        return x;
      };

      // Peace mode: the cast at B is refused (S812), no damage.
      first.ws.send(frame(200, cast(2)));
      await until(() => of(first.messages, 0x32c).length);
      assert.equal(of(body.messages, 109).length, 0, 'peace mode lands no hit');

      // Báo thù: put B (who beat A) on the pursue list. B is now pkExempt for A, even in peace mode.
      first.ws.send(
        frame(
          0x79b,
          (() => {
            const x = Buffer.alloc(4);
            x.writeInt32BE(2);
            return x;
          })(),
        ),
      );
      await delay(60);
      first.ws.send(frame(200, cast(2)));
      await until(() => of(body.messages, 109).length);
      const hit = of(body.messages, 109)[0];
      assert.equal(hit.readUInt32BE(6), 1);
      assert.equal(hit.readUInt32BE(10), 2);
      assert.ok(hit.readInt32BE(23) < 2560, 'B took damage from the revenge hit'); // hp: body offset 17
    } finally {
      for (const ws of sockets) ws.terminate();
      if (child.exitCode === null) {
        const exit = once(child, 'exit');
        child.kill('SIGKILL');
        await exit;
      }
      await fs.rm(dir, { recursive: true, force: true });
    }
  },
);
