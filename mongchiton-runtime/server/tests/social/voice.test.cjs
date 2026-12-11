const { test } = require('node:test'),
  assert = require('node:assert/strict');
const create = require('../../src/gameplay/social/voice.cjs');
const { Writer } = require('../../src/network/codec.cjs');
const rules = require('../../data/social/voice-rules.json');
const {
  C_BEGIN,
  C_CHUNK,
  C_PLAY,
  C_MUTE,
  S_CONFIG,
  S_ACK,
  S_NOTIFY,
  S_DATA,
  S_END,
  ACK,
  END,
  sizes,
} = create.packets;

// --- builders matching the client's writers ---
const begin = (nonce, channel, target, durMs, size) =>
  new Writer().u32(nonce).u8(channel).str(target).u16(durMs).u32(size).bytes();
const chunk = (nonce, off, bytes) =>
  Buffer.concat([new Writer().u32(nonce).u32(off).bytes(), bytes]);
const play = (id) => new Writer().u32(id).bytes();
const mute = (roleId, on) =>
  new Writer()
    .u32(roleId)
    .u8(on ? 1 : 0)
    .bytes();

// --- readers mirroring the client's on(...) handlers ---
const readConfig = (body) => {
  let peer = 0;
  const enabled = body.readUInt8(peer++) === 1;
  const maxMs = body.readUInt16BE(peer);
  peer += 2;
  const minMs = body.readUInt16BE(peer);
  peer += 2;
  const count = body.readUInt8(peer++);
  const muted = [];
  for (let i = 0; i < count; i++) {
    muted.push(body.readUInt32BE(peer));
    peer += 4;
  }
  return { enabled, maxMs, minMs, muted };
};
const readAck = (body) => ({
  nonce: body.readUInt32BE(0),
  status: body.readUInt8(4),
  clipId: body.readUInt32BE(5),
});
const readNotify = (body) => {
  let peer = 0;
  const u32 = () => {
    const value = body.readUInt32BE(peer);
    peer += 4;
    return value;
  };
  const u8 = () => body.readUInt8(peer++);
  const u16 = () => {
    const value = body.readUInt16BE(peer);
    peer += 2;
    return value;
  };
  const str = () => {
    const count = body.readUInt16BE(peer);
    peer += 2;
    const text = body.toString('utf8', peer, peer + count);
    peer += count;
    return text;
  };
  return {
    id: u32(),
    channel: u8(),
    flags: u8(),
    from: u32(),
    fromName: str(),
    to: u32(),
    toName: str(),
    durMs: u16(),
    size: u32(),
  };
};
const readData = (body) => ({
  id: body.readUInt32BE(0),
  total: body.readUInt32BE(4),
  off: body.readUInt32BE(8),
  bytes: body.subarray(12),
});
const readEnd = (body) => ({ id: body.readUInt32BE(0), status: body.readUInt8(4) });

const T = 1_700_000_000_000;
const DUR = 2000; // within [minMs, maxMs]
const audio = (count, fill = 7) => Buffer.alloc(count, fill);

function world() {
  const packets = [];
  let saves = 0,
    clock = T;
  const mk = (id, name, scene, place) => ({
    ready: true,
    role: { id, name, scene },
    entity: { place: place ?? scene },
  });
  const sender = mk(1, 'An', 100, 'p');
  const near = mk(2, 'Bình', 100, 'p');
  const far = mk(3, 'Cường', 200, 'q');
  const clients = new Set([sender, near, far]);
  const fixture = create({
    send: (ws, id, callback) => {
      const writer = new Writer();
      callback(writer);
      packets.push({ ws, id, b: writer.bytes() });
    },
    clients,
    roles: () => [...clients].map((client) => client.role),
    save: () => saves++,
    now: () => clock,
  });
  return {
    m: fixture,
    sender,
    near,
    far,
    clients,
    packets,
    saves: () => saves,
    setClock: (v) => (clock = v),
    advance: (definition) => (clock += definition),
    at: (ws, id) => packets.filter((packet) => packet.ws === ws && packet.id === id),
    last: (ws, id) => packets.filter((packet) => packet.ws === ws && packet.id === id).at(-1),
  };
}

// Upload a complete clip from `ws`; returns the ack.
function upload(
  writer,
  ws,
  { nonce = 99, channel = 0, target = '', dur = DUR, bytes = audio(40) } = {},
) {
  writer.m.handle(ws, C_BEGIN, begin(nonce, channel, target, dur, bytes.length));
  // chunk it at 20 bytes to exercise the offset path
  for (let off = 0; off < bytes.length; off += 20)
    writer.m.handle(
      ws,
      C_CHUNK,
      chunk(nonce, off, bytes.subarray(off, Math.min(bytes.length, off + 20))),
    );
  return readAck(writer.last(ws, S_ACK).b);
}

test('sizes: play/mute fixed, begin/chunk variable and self-checked', () => {
  assert.deepEqual(sizes, { [C_PLAY]: 4, [C_MUTE]: 5 });
  const fixture = world();
  assert.throws(
    () => fixture.m.handle(fixture.sender, C_BEGIN, Buffer.alloc(5)),
    /voice begin length/,
  );
  assert.throws(
    () => fixture.m.handle(fixture.sender, C_CHUNK, Buffer.alloc(4)),
    /voice chunk length/,
  );
  assert.equal(fixture.m.handle(fixture.sender, 999, Buffer.alloc(0)), false);
});

test('login pushes S2340 config with captured caps and the muted list', () => {
  const fixture = world();
  fixture.sender.role.voice = { muted: [55, 66] };
  fixture.m.login(fixture.sender);
  const config = readConfig(fixture.last(fixture.sender, S_CONFIG).b);
  assert.equal(config.enabled, rules.enabled !== false);
  assert.equal(config.maxMs, rules.maxMs);
  assert.equal(config.minMs, rules.minMs);
  assert.deepEqual(config.muted, [55, 66]);
});

test('a full upload acks the sender and notifies same-scene peers only', () => {
  const fixture = world();
  const bytes = audio(40, 0x11);
  const ack = upload(fixture, fixture.sender, { nonce: 1234, channel: 2, bytes });
  assert.equal(ack.nonce, 1234);
  assert.equal(ack.status, ACK.OK);
  assert.ok(ack.clipId >= 1);
  // sender gets the ack, not a notify
  assert.equal(fixture.at(fixture.sender, S_NOTIFY).length, 0);
  // same scene+place peer is notified; far peer and sender are not
  assert.equal(fixture.at(fixture.near, S_NOTIFY).length, 1);
  assert.equal(fixture.at(fixture.far, S_NOTIFY).length, 0);
  const notify = readNotify(fixture.last(fixture.near, S_NOTIFY).b);
  assert.equal(notify.id, ack.clipId);
  assert.equal(notify.channel, 2);
  assert.equal(notify.from, 1);
  assert.equal(notify.fromName, 'An');
  assert.equal(notify.to, 0); // broadcast
  assert.equal(notify.durMs, DUR);
  assert.equal(notify.size, bytes.length);
  assert.ok(fixture.saves() >= 1);
});

test('bad duration, bad channel and oversize are rejected with BadData', () => {
  const fixture = world();
  fixture.m.handle(fixture.sender, C_BEGIN, begin(1, 0, '', rules.minMs - 1, 40));
  assert.equal(readAck(fixture.last(fixture.sender, S_ACK).b).status, ACK.BadData);
  fixture.m.handle(fixture.sender, C_BEGIN, begin(2, 0, '', rules.maxMs + 1, 40));
  assert.equal(readAck(fixture.last(fixture.sender, S_ACK).b).status, ACK.BadData);
  fixture.m.handle(fixture.sender, C_BEGIN, begin(3, 99, '', DUR, 40));
  assert.equal(readAck(fixture.last(fixture.sender, S_ACK).b).status, ACK.BadData);
  fixture.m.handle(fixture.sender, C_BEGIN, begin(4, 0, '', DUR, rules.maxClipBytes + 1));
  assert.equal(readAck(fixture.last(fixture.sender, S_ACK).b).status, ACK.BadData);
  // none of these relayed anything
  assert.equal(fixture.at(fixture.near, S_NOTIFY).length, 0);
});

test('a chunk with the wrong offset aborts the upload', () => {
  const fixture = world();
  fixture.m.handle(fixture.sender, C_BEGIN, begin(7, 0, '', DUR, 40));
  fixture.m.handle(fixture.sender, C_CHUNK, chunk(7, 8, audio(20))); // off should be 0
  const ack = readAck(fixture.last(fixture.sender, S_ACK).b);
  assert.equal(ack.status, ACK.BadData);
  assert.equal(fixture.at(fixture.near, S_NOTIFY).length, 0);
});

test('anti-spam cooldown blocks a second message until it elapses', () => {
  const fixture = world();
  assert.equal(upload(fixture, fixture.sender, { nonce: 1 }).status, ACK.OK);
  // immediate second attempt (same clock) is rejected
  fixture.m.handle(fixture.sender, C_BEGIN, begin(2, 0, '', DUR, 40));
  assert.equal(readAck(fixture.last(fixture.sender, S_ACK).b).status, ACK.TooFast);
  // after the cooldown it works again
  fixture.advance(rules.sendCooldownMs + 1);
  assert.equal(upload(fixture, fixture.sender, { nonce: 3 }).status, ACK.OK);
});

test('play streams the stored bytes back, then an End(Done)', () => {
  const fixture = world();
  const bytes = audio(50, 0xab);
  const ack = upload(fixture, fixture.sender, { nonce: 5, bytes });
  fixture.m.handle(fixture.near, C_PLAY, play(ack.clipId));
  const datas = fixture.at(fixture.near, S_DATA).map((peer) => readData(peer.b));
  assert.ok(datas.length >= 1);
  for (const data of datas) {
    assert.equal(data.id, ack.clipId);
    assert.equal(data.total, bytes.length);
  }
  const rebuilt = Buffer.concat(datas.map((data) => data.bytes));
  assert.deepEqual(rebuilt, bytes);
  const end = readEnd(fixture.last(fixture.near, S_END).b);
  assert.equal(end.id, ack.clipId);
  assert.equal(end.status, END.Done);
});

test('playing an unknown clip answers End(Gone)', () => {
  const fixture = world();
  fixture.m.handle(fixture.near, C_PLAY, play(999999));
  const end = readEnd(fixture.last(fixture.near, S_END).b);
  assert.equal(end.status, END.Gone);
});

test('mute persists on the role and suppresses the notify to a muter', () => {
  const fixture = world();
  // Bình mutes An (sender id 1)
  fixture.m.handle(fixture.near, C_MUTE, mute(1, true));
  assert.deepEqual(fixture.near.role.voice.muted, [1]);
  assert.ok(fixture.saves() >= 1);
  const ack = upload(fixture, fixture.sender, { nonce: 2 });
  assert.equal(ack.status, ACK.OK);
  assert.equal(fixture.at(fixture.near, S_NOTIFY).length, 0); // muted: no notify
  // unmute restores delivery
  fixture.m.handle(fixture.near, C_MUTE, mute(1, false));
  assert.deepEqual(fixture.near.role.voice.muted, []);
  fixture.advance(rules.sendCooldownMs + 1);
  upload(fixture, fixture.sender, { nonce: 3 });
  assert.equal(fixture.at(fixture.near, S_NOTIFY).length, 1);
});

test('a whisper (target set) reaches only the named player', () => {
  const fixture = world();
  const ack = upload(fixture, fixture.sender, { nonce: 4, channel: 0, target: 'Cường' }); // far player, other scene
  assert.equal(ack.status, ACK.OK);
  assert.equal(fixture.at(fixture.near, S_NOTIFY).length, 0); // scene peer not told
  assert.equal(fixture.at(fixture.far, S_NOTIFY).length, 1); // the named target is, across scenes
  const notify = readNotify(fixture.last(fixture.far, S_NOTIFY).b);
  assert.equal(notify.flags, 1); // whisper flag
  assert.equal(notify.to, 3);
  assert.equal(notify.toName, 'Cường');
});

test('voice role state round-trips through JSON', () => {
  const fixture = world();
  fixture.m.handle(fixture.sender, C_MUTE, mute(42, true));
  const saved = JSON.parse(JSON.stringify(fixture.sender.role));
  assert.deepEqual(saved.voice.muted, [42]);
});

test('dormant: not wired at login, and a pre-ready socket is answered with nothing', () => {
  const src = require('node:fs').readFileSync(
    require('node:path').join(__dirname, '../../src/network/scene-ready.cjs'),
    'utf8',
  );
  assert.ok(!/voice\.login/.test(src), 'scene-ready.cjs must not push voice config at login');
  const fixture = world();
  fixture.sender.ready = false;
  assert.equal(fixture.m.handle(fixture.sender, C_BEGIN, begin(1, 0, '', DUR, 40)), true);
  assert.equal(fixture.packets.length, 0);
});
