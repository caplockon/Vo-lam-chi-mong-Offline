// Black-box: trade, mail summary and stall over the real socket, through app.cjs and gameplay.cjs.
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
const bodyOf = (body) => body.subarray(6),
  idOf = (body) => body.readInt32BE(2);
async function until(callback, what = 'packet') {
  for (let i = 0; i < 300; i++) {
    const value = callback();
    if (value) return value;
    await delay(10);
  }
  throw Error('Timed out waiting for ' + what);
}
const trade = (op, ...parts) => frame(870, Buffer.concat([Buffer.from([op]), ...parts]));
const i32 = (value) => {
  const packet = Buffer.alloc(4);
  packet.writeInt32BE(value);
  return packet;
};
const i16 = (value) => {
  const packet = Buffer.alloc(2);
  packet.writeInt16BE(value);
  return packet;
};

test(
  'two players trade over the wire; a disconnect cancels the next one',
  { timeout: 30000 },
  async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'mct-economy-')),
      port = 41400,
      state = path.join(dir, 'state.json');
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
    const api = async (route, body) =>
      (
        await fetch(`http://127.0.0.1:${port}/api/${route}`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(body),
        })
      ).json();
    try {
      await once(child.stdout, 'data');
      const join = async (account) => {
        const { token } = await api('login', { account });
        const { role } = await api('role/create', { token, name: account, party: 1, head: 10 });
        const ws = new WebSocket(`ws://127.0.0.1:${port}/ws`);
        sockets.push(ws);
        await once(ws, 'open');
        const messages = [];
        ws.on('message', (body) => messages.push(body));
        const time = Buffer.byteLength(token),
          hello = Buffer.alloc(8 + time);
        hello.writeUInt16BE(3);
        hello.writeUInt16BE(time, 2);
        hello.write(token, 4);
        hello.writeInt32BE(role.id, 4 + time);
        ws.send(frame(1, hello));
        await until(() => messages.some((message) => idOf(message) === 102), 'enter scene');
        ws.send(frame(2, i32(20001)));
        // economy.login runs from the first tick after ready: mailbox summary and the stall.
        await until(
          () =>
            messages.some((message) => idOf(message) === 2420) &&
            messages.some((message) => idOf(message) === 2140),
          'mail summary',
        );
        return {
          ws,
          messages,
          role,
          last: (id) => [...messages].reverse().find((message) => idOf(message) === id),
        };
      };
      const joined = await join('tradea'),
        b = await join('tradeb');
      const summary = bodyOf(joined.last(2420));
      assert.deepEqual(
        [summary.readUInt16BE(0), summary.readUInt16BE(2), summary.readUInt16BE(4)],
        [0, 0, 0],
      );

      joined.ws.send(trade(1, i32(b.role.id)));
      const invite = bodyOf(await until(() => b.last(871), 'invite'));
      assert.equal(invite.readInt32BE(0), joined.role.id);
      b.ws.send(trade(2, Buffer.from([1]), i32(joined.role.id)));
      await until(() => joined.last(872) && b.last(872), 'open');
      joined.ws.send(trade(4, i16(100), i16(0))); // the starter Kim Sang Dược stack
      const money = Buffer.alloc(9);
      money[0] = 1;
      money.writeDoubleBE(250, 1);
      b.ws.send(trade(6, money));
      await until(() => b.last(873) && joined.last(874), 'offers');
      joined.ws.send(trade(9));
      b.ws.send(trade(9));
      await until(
        () => joined.messages.filter((message) => idOf(message) === 876).length === 2,
        'locks',
      );
      joined.ws.send(trade(10));
      b.ws.send(trade(10));
      joined.ws.send(trade(10));
      b.ws.send(trade(10));
      const got = bodyOf(await until(() => b.last(877), 'result'));
      assert.equal(got[0], 1);
      assert.equal(got.readUInt16BE(13), 0, 'no mount name');
      assert.equal(got[15], 1);
      assert.equal(got.readInt32BE(16), 900001);
      assert.equal(got.readInt32BE(20), 20);
      const paid = bodyOf(await until(() => joined.last(877), 'result'));
      assert.equal(paid[0], 1);
      assert.equal(paid.readDoubleBE(1), 250);
      await delay(100);
      assert.equal(
        joined.messages.filter((message) => idOf(message) === 877).length,
        1,
        'extra confirms do nothing',
      );
      assert.equal(b.messages.filter((message) => idOf(message) === 877).length, 1);

      // A second trade, then a disconnect: the one left is told and nothing moves.
      b.ws.send(trade(1, i32(joined.role.id)));
      await until(() => joined.last(871), 'invite 2');
      joined.ws.send(trade(2, Buffer.from([1]), i32(b.role.id)));
      await until(
        () => joined.messages.filter((message) => idOf(message) === 872).length === 2,
        'open 2',
      );
      b.ws.send(trade(4, i16(100), i16(0)));
      b.ws.send(trade(9));
      await until(
        () => joined.messages.filter((message) => idOf(message) === 876).length === 3,
        'lock 2',
      );
      joined.ws.close();
      await once(joined.ws, 'close');
      const cancelled = bodyOf(
        await until(
          () => b.messages.filter((message) => idOf(message) === 877).length === 2 && b.last(877),
          'cancel',
        ),
      );
      assert.equal(cancelled[0], 0);
      assert.match(cancelled.toString('utf8', 3), /rời mạng/);
    } finally {
      for (const ws of sockets) ws.terminate();
      if (child.exitCode === null) {
        const exit = once(child, 'exit');
        child.kill();
        await exit;
      }
      await fs.rm(dir, { recursive: true, force: true });
    }
  },
);
