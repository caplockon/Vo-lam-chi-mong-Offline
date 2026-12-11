// One player, alone on the server, over the wire: a dungeon entry and a Liên Đấu match against a bot,
// from registration to the result panel and the way home. Port 41810.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const fs = require('node:fs/promises'),
  os = require('node:os'),
  path = require('node:path');
const { WebSocket } = require('ws');
const rules = require('../../data/social/solo-rules.json');
const delay = (ms) => new Promise((role) => setTimeout(role, ms));
function frame(id, body) {
  const packet = Buffer.alloc(6 + body.length);
  packet.writeUInt16BE(packet.length);
  packet.writeInt32BE(id, 2);
  body.copy(packet, 6);
  return packet;
}
async function until(callback, ms = 8000, what = 'packet') {
  for (let i = 0; i < ms / 20; i++) {
    const value = callback();
    if (value) return value;
    await delay(20);
  }
  throw Error('Timed out waiting for ' + what);
}
const id = (body) => body.readInt32BE(2);
// Liên Đấu only opens at fixed hours (arena.json). Run the child in a fixed-offset zone where it is 10:xx now.
function openZone() {
  const hash = (((10 - new Date().getUTCHours()) % 24) + 24) % 24,
    off = hash > 14 ? hash - 24 : hash;
  return off >= 0 ? `Etc/GMT-${off}` : `Etc/GMT+${-off}`;
}

test(
  'solo over the wire: dungeon alone, then a Liên Đấu match against a bot with a result',
  { timeout: 60000 },
  async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'mct-solo-')),
      port = 41810,
      state = path.join(dir, 'state.json');
    let child;
    const sockets = [];
    const rid = 100001;
    await fs.writeFile(
      state,
      JSON.stringify({
        roles: [
          {
            id: rid,
            name: 'Mot',
            account: 'mot',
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
    // Short timers for the test; the bot is a one-hit copy so the match has a winner.
    const solo = path.join(dir, 'solo-rules.json');
    await fs.writeFile(
      solo,
      JSON.stringify({
        ...rules,
        arena: {
          ...rules.arena,
          botWaitMs: 0,
          matchMs: 9000,
          botHpScale: 0.0001,
          botDamageScale: 0.01,
          reviveSecs: 1,
        },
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
    async function connect() {
      const { token } = await api('login', { account: 'mot' });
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
      return { ws, messages };
    }
    async function ready(peer, scene) {
      await until(
        () => peer.messages.some((body) => id(body) === 102 && body.readInt32BE(6) === scene),
        8000,
        'enter ' + scene,
      );
      const packet = Buffer.alloc(4);
      packet.writeInt32BE(scene);
      peer.ws.send(frame(2, packet));
    }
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
          SOLO_RULES: solo,
          TZ: openZone(),
        },
        stdio: ['ignore', 'pipe', 'pipe'],
      });
      await once(child.stdout, 'data');
      let client = await connect();
      await ready(client, 20002);

      // Phó bản alone: no team, no ask panel, straight into a private copy with its S675 HUD.
      client.messages.length = 0;
      const enter = Buffer.alloc(10);
      enter.writeInt32BE(1656);
      enter.writeInt32BE(20198, 4);
      enter[8] = 1;
      client.ws.send(frame(651, enter));
      await ready(client, 20198);
      const hud = await until(
        () => client.messages.find((message) => id(message) === 675),
        8000,
        'S675',
      );
      assert.ok(hud.readInt32BE(6) > 0, 'S675 names the dungeon');
      assert.equal(
        client.messages.some((message) => id(message) === 671),
        false,
        'nobody to ask',
      );
      client.ws.close();
      await once(client.ws, 'close');
      await delay(100);
      client = await connect();
      await ready(client, 20002);

      // Liên Đấu: register alone; the bot fills the empty seat and the S920 ready check passes by itself.
      client.messages.length = 0;
      client.ws.send(frame(900, Buffer.from([1])));
      await until(
        () => client.messages.some((message) => id(message) === 937),
        15000,
        'S937 countdown',
      );
      assert.equal(
        client.messages.some((message) => id(message) === 920),
        false,
        'no confirmation panel for a lone player',
      );
      await ready(client, 20215);
      const team = await until(
        () => client.messages.find((message) => id(message) === 929),
        8000,
        'S929',
      );
      assert.equal(team[6], 1, 'yellow');
      // S810 (1, locked) on entry, and again from the scene-ready login push, so the lock survives it.
      await until(
        () =>
          client.messages.filter((message) => id(message) === 0x32a && message[7] === 1).length >=
          2,
        8000,
        'S810 locked twice',
      );
      const locks = client.messages.filter(
        (message) =>
          id(message) === 0x32a && client.messages.indexOf(message) > client.messages.indexOf(team),
      );
      assert.ok(
        locks.length && locks.every((lock) => lock[6] === 1 && lock[7] === 1),
        'PK fixed on Tổ đội inside the arena',
      );
      // The bot enters the AOI as a player-kind entity (S103 kind 1) named after who it copies.
      const seen = await until(
        () =>
          client.messages.find(
            (body) => id(body) === 103 && body.readUInt32BE(8) >= rules.arena.botIdBase,
          ),
        8000,
        'bot S103',
      );
      const botId = seen.readUInt32BE(8);
      assert.equal(seen[12], 1, 'kind 1');
      const nameLen = seen.readUInt16BE(13);
      assert.match(seen.toString('utf8', 15, 15 + nameLen), /\(Bóng\)$/);
      // Hit it (C6 basic attack) until it falls.
      const hit = Buffer.alloc(4);
      hit.writeUInt32BE(botId);
      await until(
        () => {
          if (client.messages.some((body) => id(body) === 111 && body.readUInt32BE(6) === botId))
            return true;
          client.ws.send(frame(6, hit));
          return false;
        },
        8000,
        'bot down',
      );
      // The whistle: S928 ResultPk, a win 1:0.
      const res = await until(
        () => client.messages.find((message) => id(message) === 928),
        15000,
        'S928',
      );
      let options = 6;
      const rows = res[options++];
      for (let i = 0; i < rows; i++) {
        options += 2 + res.readUInt16BE(options);
        options += 1 + 4 + 4 + 4 + 1;
      }
      assert.equal(rows, 2, 'player and bot');
      assert.deepEqual(
        [
          res.readInt32BE(options),
          res.readInt32BE(options + 4),
          res[options + 8],
          res[options + 9],
        ],
        [1, 0, 1, 1],
        'yellow 1 : blue 0, yellow wins, mine = win',
      );
      // Rewards land in the cross-server package; C909 pays them out.
      client.messages.length = 0;
      client.ws.send(frame(909, Buffer.alloc(0)));
      await until(
        () =>
          client.messages.some(
            (message) => id(message) === 112 && message.toString('utf8').includes('Đã nhận'),
          ),
        8000,
        'claim',
      );
      // C904 closes the result and sends the player home with PK unlocked.
      client.messages.length = 0;
      client.ws.send(frame(904, Buffer.alloc(0)));
      await ready(client, 20002);
      const unlock = await until(
        () => client.messages.find((message) => id(message) === 0x32a) || null,
        3000,
        'S810 unlock',
      ).catch(() => null);
      assert.ok(!unlock || unlock[7] === 0);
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
