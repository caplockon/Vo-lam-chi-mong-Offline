// Over-the-wire: spawn the real server and drive the welfare packets (điểm danh + giftcode) through
// app.cjs / codec.cjs / gameplay wiring. Port in the 43300-43399 range. Also asserts no quest-spawn
// entity (id range 1.8e9) leaks into AOI when no quest drives one.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const fs = require('node:fs/promises'),
  os = require('node:os'),
  path = require('node:path');
const { WebSocket } = require('ws');
const { Writer } = require('../../src/network/codec.cjs');
const CLIENT_PACKET = require('../../src/gameplay/rewards/welfare.cjs').C,
  SERVER_PACKET = require('../../src/gameplay/rewards/welfare.cjs').S;
const delay = (ms) => new Promise((role) => setTimeout(role, ms));
function frame(id, body = Buffer.alloc(0)) {
  const packet = Buffer.alloc(6 + body.length);
  packet.writeUInt16BE(packet.length);
  packet.writeInt32BE(id, 2);
  body.copy(packet, 6);
  return packet;
}
async function until(callback) {
  for (let i = 0; i < 200; i++) {
    const value = callback();
    if (value) return value;
    await delay(10);
  }
  throw Error('Timed out waiting for packet');
}
const bodyOf = (body) => body.subarray(6);
const lastId = (msgs, id) => msgs.filter((body) => body.readInt32BE(2) === id).at(-1);

test('welfare packets drive điểm danh and giftcode over the wire', { timeout: 20000 }, async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'mct-welfare-'));
  const port = 43317,
    state = path.join(dir, 'state.json');
  let child;
  const sockets = [];
  const start = async () => {
    child = spawn(process.execPath, ['server/index.cjs'], {
      env: {
        ...process.env,
        OPEN_LOGIN: '1',
        OFFLINE: '1',
        MYSQL_URL: '',
        REDIS_URL: '',
        PORT: String(port),
        STATE_FILE: state,
        SAVE_INTERVAL_MS: '60000',
        CDN_MISS_LOG: path.join(dir, 'miss.log'),
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    await once(child.stdout, 'data');
  };
  const api = async (route, body) =>
    (
      await fetch(`http://127.0.0.1:${port}/api/${route}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      })
    ).json();
  try {
    await start();
    const { token } = await api('login', { account: 'welf' });
    const { role } = await api('role/create', { token, name: 'welf', party: 1, head: 10 });
    const ws = new WebSocket(`ws://127.0.0.1:${port}/ws`);
    sockets.push(ws);
    await once(ws, 'open');
    const msgs = [];
    ws.on('message', (body) => msgs.push(body));
    const hello = Buffer.alloc(8 + Buffer.byteLength(token));
    hello.writeUInt16BE(3);
    hello.writeUInt16BE(Buffer.byteLength(token), 2);
    hello.write(token, 4);
    hello.writeInt32BE(role.id, 4 + Buffer.byteLength(token));
    ws.send(frame(1, hello));
    await until(() => msgs.some((body) => body.readInt32BE(2) === 102));
    const ready = Buffer.alloc(4);
    ready.writeInt32BE(20001);
    ws.send(frame(2, ready));
    await until(() => msgs.some((body) => body.readInt32BE(2) === 103));

    // No quest drives a spawn, so no private quest-spawn entity (id >= 1.8e9) may appear in AOI.
    for (const msg of msgs.filter((body) => body.readInt32BE(2) === 103)) {
      const body = bodyOf(msg);
      if (body.length >= 6)
        assert.ok(body.readUInt32BE(2) < 1_800_000_000, 'no quest-spawn leaked');
    }

    // Điểm danh: open the panel, then check in; today's bit flips on in the Sign mask.
    ws.send(frame(CLIENT_PACKET.SignInfo));
    let sign = await until(() => lastId(msgs, SERVER_PACKET.Sign));
    let body = bodyOf(sign);
    const today = body.readUInt8(3);
    assert.equal(body.readUInt8(0), 1, 'sign panel open');
    assert.equal((body.readUInt32BE(5) & (1 << today)) !== 0, false, 'not signed yet today');
    msgs.length = 0;
    ws.send(frame(CLIENT_PACKET.SignCheck));
    sign = await until(() => lastId(msgs, SERVER_PACKET.Sign));
    body = bodyOf(sign);
    assert.ok((body.readUInt32BE(5) & (1 << today)) !== 0, 'today is signed after check-in');

    // Nhận quà panel: the dot arrives at login, the day-1 login gift is claimed through it.
    const G = require('../../src/gameplay/rewards/gift-events.cjs');
    assert.equal(bodyOf(lastId(msgs, G.S.Dots)).readUInt16BE(0), 1, 'a login gift is waiting');
    msgs.length = 0;
    ws.send(frame(G.C.List, new Writer().i32(1).bytes()));
    await until(() => lastId(msgs, G.S.List));
    ws.send(frame(G.C.Claim, new Writer().i32(G.EVENT.login).i32(G.VIEW.claim).i32(1).bytes()));
    await until(() => lastId(msgs, G.S.Info));
    assert.equal(bodyOf(lastId(msgs, G.S.Dots)).readUInt16BE(0), 0, 'claimed: no dot left');

    // Giftcode: redeem a real sample code → Code then CodeDone.
    msgs.length = 0;
    const redeem = new Writer().str('MONGCHITON').i32(0).bytes();
    ws.send(frame(CLIENT_PACKET.CodeRedeem, redeem));
    const code = await until(() => lastId(msgs, SERVER_PACKET.Code));
    assert.equal(bodyOf(code).readInt32BE(0), 100000, 'code grants the configured copper');
    await until(() => msgs.some((body) => body.readInt32BE(2) === SERVER_PACKET.CodeDone));

    // Redeeming again refuses (once per account): no new Code packet, a notice (112) instead.
    msgs.length = 0;
    ws.send(frame(CLIENT_PACKET.CodeRedeem, redeem));
    await until(() => msgs.some((body) => body.readInt32BE(2) === 112));
    assert.equal(
      msgs.some((body) => body.readInt32BE(2) === SERVER_PACKET.Code),
      false,
      'no second grant',
    );
  } finally {
    for (const ws of sockets) ws.terminate();
    if (child && child.exitCode === null) {
      const exit = once(child, 'exit');
      child.kill();
      await exit;
    }
    await fs.rm(dir, { recursive: true, force: true });
  }
});
