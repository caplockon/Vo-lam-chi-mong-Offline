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
async function until(callback, ms = 5000) {
  for (let i = 0; i < ms / 10; i++) {
    if (callback()) return;
    await delay(10);
  }
  throw Error('Timed out waiting for packet');
}
const id = (body) => body.readInt32BE(2);
// S675 body: i32 id, str name, i32 elapsed, i32 life, u8 flags, u16 round, u16 rounds, i32 killed, i32 total, ...
function hudKills(body) {
  let options = 10;
  options += 2 + body.readUInt16BE(options);
  options += 4 + 4 + 1 + 2 + 2;
  return { killed: body.readInt32BE(options), total: body.readInt32BE(options + 4) };
}
// S103 monster entities (u16 n=1, u32 id, u8 3, str name, i32 cfgId, i32 model, ...) since the last S102.
function monsters(peer) {
  const from = peer.messages.findLastIndex((message) => id(message) === 102);
  return peer.messages
    .slice(from + 1)
    .filter((message) => id(message) === 103 && message[12] === 3)
    .map((body) => {
      const count = body.readUInt16BE(13);
      return {
        id: body.readUInt32BE(8),
        name: body.toString('utf8', 15, 15 + count),
        cfgId: body.readInt32BE(15 + count),
        model: body.readInt32BE(19 + count),
      };
    })
    .filter((entry) => entry.cfgId > 0);
}

test(
  'dungeon copies over the wire: private AOI per copy, re-login lands at the entrance',
  { timeout: 30000 },
  async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'mct-inst-')),
      port = 41500,
      state = path.join(dir, 'state.json');
    let child;
    const sockets = [];
    const role = (count, account, x) => ({
      id: count,
      name: account,
      account,
      party: 1,
      head: 10,
      sex: 0,
      body: 158,
      level: 100,
      scene: 20002,
      x,
      y: 69,
    });
    await fs.writeFile(
      state,
      JSON.stringify({ roles: [role(100001, 'a', 59), role(100002, 'b', 60)], next: 100003 }),
    );
    const api = async (route, body) =>
      (
        await fetch(`http://127.0.0.1:${port}/api/${route}`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(body),
        })
      ).json();
    async function connect(account, rid) {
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
      hello.writeInt32BE(rid, 4 + Buffer.byteLength(token));
      ws.send(frame(1, hello));
      return { ws, messages, rid };
    }
    async function ready(peer, scene) {
      await until(() =>
        peer.messages.some((body) => id(body) === 102 && body.readInt32BE(6) === scene),
      );
      const packet = Buffer.alloc(4);
      packet.writeInt32BE(scene);
      peer.ws.send(frame(2, packet));
    }
    const enter = (peer) => {
      const packet = Buffer.alloc(10);
      packet.writeInt32BE(1656);
      packet.writeInt32BE(20198, 4);
      packet[8] = 1;
      peer.ws.send(frame(651, packet));
    };
    try {
      child = spawn(process.execPath, ['server/index.cjs'], {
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
      await once(child.stdout, 'data');
      const client = await connect('a', 100001),
        client2 = await connect('b', 100002);
      await ready(client, 20002);
      await ready(client2, 20002);
      await until(() =>
        client.messages.some((body) => id(body) === 103 && body.readUInt32BE(8) === 100002),
      );
      const list = Buffer.alloc(4);
      list.writeInt32BE(1656);
      client.ws.send(frame(650, list));
      await until(() => client.messages.some((message) => id(message) === 670));
      client.messages.length = 0;
      enter(client);
      await ready(client, 20198);
      await until(
        () =>
          client.messages.some((message) => id(message) === 675) &&
          client.messages.some((message) => id(message) === 103),
      );
      client2.messages.length = 0;
      enter(client2);
      await ready(client2, 20198);
      await until(
        () =>
          client2.messages.some((message) => id(message) === 675) &&
          client2.messages.some((message) => id(message) === 103),
      );
      await delay(200);
      assert.equal(
        client.messages.some((body) => id(body) === 103 && body.readUInt32BE(8) === 100002),
        false,
        'copies do not share players',
      );
      assert.equal(
        client2.messages.some((body) => id(body) === 103 && body.readUInt32BE(8) === 100001),
        false,
      );
      const health = await (await fetch(`http://127.0.0.1:${port}/healthz`)).json();
      assert.ok(health.instances >= 2);
      client.ws.close();
      await once(client.ws, 'close');
      await delay(100);
      const again = await connect('a', 100001);
      await until(() => again.messages.some((message) => id(message) === 102));
      const enterScene = again.messages.find((message) => id(message) === 102);
      assert.deepEqual(
        [enterScene.readInt32BE(6), enterScene.readInt16BE(10), enterScene.readInt16BE(12)],
        [20002, 59, 69],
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
  },
);

test(
  'a new multi-floor chain (Tàng Kinh Các) enters over the wire: HUD, borrowed monsters, closed gate, private copies, re-login at the entrance',
  { timeout: 30000 },
  async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'mct-cang-')),
      port = 42731,
      state = path.join(dir, 'state.json');
    let child;
    const sockets = [];
    const role = (count, account, x) => ({
      id: count,
      name: account,
      account,
      party: 1,
      head: 10,
      sex: 0,
      body: 158,
      level: 100,
      scene: 20002,
      x,
      y: 69,
    });
    await fs.writeFile(
      state,
      JSON.stringify({ roles: [role(100001, 'a', 59), role(100002, 'b', 60)], next: 100003 }),
    );
    const api = async (route, body) =>
      (
        await fetch(`http://127.0.0.1:${port}/api/${route}`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(body),
        })
      ).json();
    async function connect(account, rid) {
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
      hello.writeInt32BE(rid, 4 + Buffer.byteLength(token));
      ws.send(frame(1, hello));
      return { ws, messages, rid };
    }
    async function ready(peer, scene) {
      await until(() =>
        peer.messages.some((body) => id(body) === 102 && body.readInt32BE(6) === scene),
      );
      const packet = Buffer.alloc(4);
      packet.writeInt32BE(scene);
      peer.ws.send(frame(2, packet));
    }
    // C651 enter: npcId 1656, mapId = first floor of Tàng Kinh Các (20231), mode 1 (thường).
    const enter = (peer) => {
      const packet = Buffer.alloc(10);
      packet.writeInt32BE(1656);
      packet.writeInt32BE(20231, 4);
      packet[8] = 1;
      peer.ws.send(frame(651, packet));
    };
    try {
      child = spawn(process.execPath, ['server/index.cjs'], {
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
      await once(child.stdout, 'data');
      const client = await connect('a', 100001),
        client2 = await connect('b', 100002);
      await ready(client, 20002);
      await ready(client2, 20002);
      client.messages.length = 0;
      enter(client);
      await ready(client, 20231);
      // HUD (S675) names instance 115; the first floor borrows Chiến Trường monsters, so its gate is closed (S678 flag 0).
      await until(
        () =>
          client.messages.some((message) => id(message) === 675) &&
          client.messages.some((message) => id(message) === 678),
      );
      const hud = client.messages.find((message) => id(message) === 675);
      assert.equal(hud.readInt32BE(6), 115, 'HUD is Tàng Kinh Các');
      assert.deepEqual(hudKills(hud), { killed: 0, total: 12 }, 'HUD counts the borrowed monsters');
      const gate = client.messages.filter((message) => id(message) === 678).at(-1);
      assert.equal(gate.at(-1), 0, 'first gate closed until the floor is cleared');
      await until(() => monsters(client).length > 0);
      for (const monster of monsters(client))
        assert.ok(
          [1440, 1450, 1460, 1470, 1472, 1473].includes(monster.cfgId),
          'Chiến Trường monster ' + monster.cfgId,
        );
      // A second player gets a private copy: enter and confirm they never see each other.
      client2.messages.length = 0;
      enter(client2);
      await ready(client2, 20231);
      await until(() => client2.messages.some((message) => id(message) === 675));
      await delay(150);
      assert.equal(
        // Only since a's last S102: both players share the town until a enters, so seeing b there is fine.
        client.messages
          .slice(client.messages.findLastIndex((message) => id(message) === 102) + 1)
          .some((body) => id(body) === 103 && body.readUInt32BE(8) === 100002),
        false,
        'copies isolated',
      );
      assert.equal(
        client2.messages.some((body) => id(body) === 103 && body.readUInt32BE(8) === 100001),
        false,
      );
      const health = await (await fetch(`http://127.0.0.1:${port}/healthz`)).json();
      assert.ok(health.instances >= 2, 'two private copies live');
      // Disconnect inside the copy; the saved role wakes up back at the Tương Dương entrance (re-login handling).
      client.ws.close();
      await once(client.ws, 'close');
      await delay(100);
      const again = await connect('a', 100001);
      await until(() => again.messages.some((message) => id(message) === 102));
      const enterScene = again.messages.find((message) => id(message) === 102);
      assert.deepEqual(
        [enterScene.readInt32BE(6), enterScene.readInt16BE(10), enterScene.readInt16BE(12)],
        [20002, 59, 69],
        're-login at the entrance, not inside',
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
  },
);

test(
  'a borrowed floor over the wire (Mê Cung 1): the verified Chuột Mê Cung appear, the HUD counts 40 and the gate stays closed',
  { timeout: 30000 },
  async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'mct-mecung-')),
      port = 43150,
      state = path.join(dir, 'state.json');
    let child;
    const sockets = [];
    await fs.writeFile(
      state,
      JSON.stringify({
        roles: [
          {
            id: 100001,
            name: 'a',
            account: 'a',
            party: 1,
            head: 10,
            sex: 0,
            body: 158,
            level: 100,
            scene: 20002,
            x: 59,
            y: 69,
          },
        ],
        next: 100002,
      }),
    );
    const api = async (route, body) =>
      (
        await fetch(`http://127.0.0.1:${port}/api/${route}`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(body),
        })
      ).json();
    try {
      child = spawn(process.execPath, ['server/index.cjs'], {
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
      await once(child.stdout, 'data');
      const { token } = await api('login', { account: 'a' });
      const ws = new WebSocket(`ws://127.0.0.1:${port}/ws`);
      sockets.push(ws);
      await once(ws, 'open');
      const messages = [];
      ws.on('message', (body) => messages.push(body));
      const hello = Buffer.alloc(8 + Buffer.byteLength(token));
      hello.writeUInt16BE(3);
      hello.writeUInt16BE(Buffer.byteLength(token), 2);
      hello.write(token, 4);
      hello.writeInt32BE(100001, 4 + Buffer.byteLength(token));
      ws.send(frame(1, hello));
      const peer = { ws, messages };
      const ready = async (scene) => {
        await until(() =>
          messages.some((body) => id(body) === 102 && body.readInt32BE(6) === scene),
        );
        const packet = Buffer.alloc(4);
        packet.writeInt32BE(scene);
        ws.send(frame(2, packet));
      };
      await ready(20002);
      messages.length = 0;
      const packet = Buffer.alloc(10);
      packet.writeInt32BE(1656);
      packet.writeInt32BE(20033, 4);
      packet[8] = 1;
      ws.send(frame(651, packet));
      await ready(20033);
      await until(
        () =>
          messages.some((message) => id(message) === 675) &&
          messages.some((message) => id(message) === 678) &&
          monsters(peer).length > 0,
      );
      const hud = messages.find((message) => id(message) === 675);
      assert.equal(hud.readInt32BE(6), 114, 'HUD is Mê Cung');
      assert.deepEqual(hudKills(hud), { killed: 0, total: 40 }, '40 borrowed monsters to clear');
      assert.equal(
        messages
          .filter((message) => id(message) === 678)
          .at(-1)
          .at(-1),
        0,
        'next-floor gate closed',
      );
      for (const monster of monsters(peer))
        assert.deepEqual(
          [monster.cfgId, monster.name, monster.model],
          [13033, 'Chuột Mê Cung', 10043],
          'verified name and model kept',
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
  },
);
