// Thoại trong game — recorded push-to-talk voice messages, relayed by the server. Decoded from the
// original client, build 7c1bebf98598: the module is `ctx.game.voice` (main.js a97({name:"voice"})),
// recording through ./features/voice/capture-worklet.js (push-to-talk: "Giữ để nói, thả tay để gửi
// tin nhắn thoại"). The audio is opaque to the server, which only stores and relays the bytes.
//
// Wire layout (opcodes are numeric literals in the voice module; readers/writers inline). See
// docs/PROTOCOL-THOAI.md.
//   C 2320 Begin   u32 nonce, u8 channel, str target, u16 durMs, u32 size   (target = whisper name, else "")
//   C 2321 Chunk   u32 nonce, u32 off, <raw audio bytes>                     (off === bytes received so far)
//   C 2322 Play    u32 clipId                                               (ask the server for a clip's audio)
//   C 2323 Mute    u32 roleId, u8 muted                                     (1 = mute sender, 0 = unmute)
//   S 2340 Config  u8 enabled, u16 maxMs, u16 minMs, u8 n, n*u32 mutedId
//   S 2341 Ack     u32 nonce, u8 status, u32 clipId                         (status 0 OK / 3 badData / 4 disabled / 5 timeout / 6 tooFast)
//   S 2342 Notify  u32 id, u8 channel, u8 flags, u32 from, str fromName, u32 to, str toName, u16 durMs, u32 size
//   S 2343 Data    u32 id, u32 total, u32 off, <raw audio bytes>
//   S 2344 End     u32 id, u8 status                                        (status 0 done / 2 gone / 3 retry)
// Caps, cooldown and store limits with no captured value are LOCAL, in server/data/social/voice-rules.json.
const rules = require('../../../data/social/voice-rules.json');

const C_BEGIN = 2320,
  C_CHUNK = 2321,
  C_PLAY = 2322,
  C_MUTE = 2323;
const S_CONFIG = 2340,
  S_ACK = 2341,
  S_NOTIFY = 2342,
  S_DATA = 2343,
  S_END = 2344;
const ACK = { OK: 0, BadData: 3, Disabled: 4, Timeout: 5, TooFast: 6 };
const END = { Done: 0, Gone: 2, Retry: 3 };

const ENABLED = rules.enabled !== false;
const MAX_MS = rules.maxMs | 0;
const MIN_MS = rules.minMs | 0;
const CHANNELS = new Set(rules.channels || [0, 1, 2, 3, 4]);
const MAX_CLIP = rules.maxClipBytes | 0;
const MAX_CHUNK = rules.maxChunkBytes | 0;
const STREAM_CHUNK = Math.max(1, rules.streamChunkBytes | 0);
const SEND_COOLDOWN = rules.sendCooldownMs | 0;
const UPLOAD_TTL = rules.uploadTtlMs | 0;
const CLIP_TTL = rules.clipTtlMs | 0;
const MAX_CLIPS = Math.max(1, rules.maxClips | 0);
const MAX_STORED = rules.maxStoredBytes | 0;

function init(role) {
  role.voice ||= { muted: [] };
  if (!Array.isArray(role.voice.muted)) role.voice.muted = [];
  return role.voice;
}

module.exports = function createVoice({ send, clients, save, now = Date.now }) {
  // Reassembled clips kept for relay/playback: id -> { from, fromName, channel, flags, to, toName,
  // durMs, size, data, at }. Transient (never persisted on the role — too large).
  const clips = new Map();
  let nextId = 1,
    storedBytes = 0;

  function evict() {
    const currentTime = now();
    for (const [id, clip] of clips)
      if (CLIP_TTL && currentTime - clip.at > CLIP_TTL) {
        storedBytes -= clip.size;
        clips.delete(id);
      }
    while (clips.size > MAX_CLIPS || (MAX_STORED && storedBytes > MAX_STORED)) {
      const [id, clip] = clips.entries().next().value;
      storedBytes -= clip.size;
      clips.delete(id);
    }
  }
  const placeKey = (ws) => ws.entity?.place ?? ws.role?.scene;
  const online = (name) =>
    [...clients].find((client) => client.ready && client.role && client.role.name === name);
  const mutes = (ws) => ws.role?.voice?.muted || [];

  function config(ws) {
    const muted = mutes(ws);
    send(ws, S_CONFIG, (writer) => {
      writer
        .u8(ENABLED ? 1 : 0)
        .u16(MAX_MS)
        .u16(MIN_MS)
        .u8(Math.min(255, muted.length));
      for (const id of muted.slice(0, 255)) writer.u32(id >>> 0);
    });
  }
  const ack = (ws, nonce, status, clipId = 0) =>
    send(ws, S_ACK, (writer) =>
      writer
        .u32(nonce >>> 0)
        .u8(status)
        .u32(clipId >>> 0),
    );

  function notify(peer, clip) {
    send(peer, S_NOTIFY, (writer) =>
      writer
        .u32(clip.id >>> 0)
        .u8(clip.channel)
        .u8(clip.flags)
        .u32(clip.from >>> 0)
        .str(clip.fromName)
        .u32(clip.to >>> 0)
        .str(clip.toName)
        .u16(clip.durMs)
        .u32(clip.size >>> 0),
    );
  }

  // Deliver the notification to the channel's recipients, the same per-scene / per-place rule the
  // text chat (app.cjs id 4) uses, or to a single whisper target. A recipient who muted the sender
  // is skipped.
  function broadcast(ws, clip) {
    if (clip.toName) {
      const target = online(clip.toName);
      if (target && target !== ws && !mutes(target).includes(clip.from)) notify(target, clip);
      return;
    }
    const role = ws.role,
      place = placeKey(ws);
    for (const peer of clients)
      if (
        peer !== ws &&
        peer.ready &&
        peer.role &&
        peer.role.scene === role.scene &&
        placeKey(peer) === place &&
        !mutes(peer).includes(clip.from)
      )
        notify(peer, clip);
  }

  function begin(ws, body) {
    if (body.length < 13) throw Error('voice begin length');
    let offset = 0;
    const nonce = body.readUInt32BE(offset);
    offset += 4;
    const channel = body[offset++];
    const nameLen = body.readUInt16BE(offset);
    offset += 2;
    if (offset + nameLen + 6 !== body.length) throw Error('voice begin length');
    const target = body.toString('utf8', offset, offset + nameLen);
    offset += nameLen;
    const durMs = body.readUInt16BE(offset);
    offset += 2;
    const size = body.readUInt32BE(offset);
    delete ws.voiceUpload;
    if (!ENABLED) return ack(ws, nonce, ACK.Disabled);
    if (!CHANNELS.has(channel) || durMs < MIN_MS || durMs > MAX_MS || size < 1 || size > MAX_CLIP)
      return ack(ws, nonce, ACK.BadData);
    if (SEND_COOLDOWN && now() - (ws.voiceLastSendAt || 0) < SEND_COOLDOWN)
      return ack(ws, nonce, ACK.TooFast);
    ws.voiceUpload = {
      nonce,
      channel,
      target: target.slice(0, 64),
      durMs,
      size,
      buf: Buffer.alloc(size),
      got: 0,
      at: now(),
    };
  }

  function chunk(ws, body) {
    if (body.length < 8) throw Error('voice chunk length');
    const nonce = body.readUInt32BE(0),
      off = body.readUInt32BE(4),
      bytes = body.subarray(8),
      voiceUpload = ws.voiceUpload;
    if (!voiceUpload || voiceUpload.nonce !== nonce) return; // stale / unknown upload: ignore
    if (UPLOAD_TTL && now() - voiceUpload.at > UPLOAD_TTL) {
      delete ws.voiceUpload;
      return ack(ws, nonce, ACK.Timeout);
    }
    if (
      off !== voiceUpload.got ||
      bytes.length === 0 ||
      bytes.length > MAX_CHUNK ||
      off + bytes.length > voiceUpload.size
    ) {
      delete ws.voiceUpload;
      return ack(ws, nonce, ACK.BadData);
    }
    bytes.copy(voiceUpload.buf, off);
    voiceUpload.got += bytes.length;
    if (voiceUpload.got < voiceUpload.size) return;
    // Complete: store and relay.
    delete ws.voiceUpload;
    ws.voiceLastSendAt = now();
    const role = ws.role,
      id = nextId++,
      target = voiceUpload.target ? online(voiceUpload.target) : null;
    const clip = {
      id,
      channel: voiceUpload.channel,
      flags: voiceUpload.target ? 1 : 0,
      from: role.id,
      fromName: role.name,
      to: target ? target.role.id : 0,
      toName: voiceUpload.target,
      durMs: voiceUpload.durMs,
      size: voiceUpload.size,
      data: voiceUpload.buf,
      at: now(),
    };
    clips.set(id, clip);
    storedBytes += clip.size;
    evict();
    ack(ws, nonce, ACK.OK, id);
    broadcast(ws, clip);
    save();
  }

  function play(ws, body) {
    if (body.length !== 4) throw Error('voice play length');
    const id = body.readUInt32BE(0),
      clip = clips.get(id);
    if (!clip) return send(ws, S_END, (writer) => writer.u32(id >>> 0).u8(END.Gone));
    for (let off = 0; off < clip.size; off += STREAM_CHUNK) {
      const end = Math.min(clip.size, off + STREAM_CHUNK),
        slice = clip.data.subarray(off, end);
      send(ws, S_DATA, (writer) => {
        writer
          .u32(id >>> 0)
          .u32(clip.size >>> 0)
          .u32(off >>> 0);
        writer.parts.push(slice); // raw audio bytes, length implied by the frame
      });
    }
    send(ws, S_END, (writer) => writer.u32(id >>> 0).u8(END.Done));
  }

  function mute(ws, body) {
    if (body.length !== 5) throw Error('voice mute length');
    const roleId = body.readUInt32BE(0),
      on = body[4] !== 0,
      state = init(ws.role);
    if (on) {
      if (!state.muted.includes(roleId)) state.muted.push(roleId);
    } else {
      state.muted = state.muted.filter((id) => id !== roleId);
    }
    save();
  }

  function handle(ws, id, body) {
    if (id !== C_BEGIN && id !== C_CHUNK && id !== C_PLAY && id !== C_MUTE) return false;
    if (!ws.ready) return true;
    init(ws.role);
    if (id === C_BEGIN) begin(ws, body);
    else if (id === C_CHUNK) chunk(ws, body);
    else if (id === C_PLAY) play(ws, body);
    else mute(ws, body);
    return true;
  }

  return {
    init,
    handle,
    config,
    // Request-driven / server-enforced: nothing is pushed unasked, so a role that never records a
    // voice message stays dormant. The client falls back to its own defaults (enabled, maxMs 15000,
    // minMs 500), which match this server's config, and the server enforces every cap regardless.
    login: (ws) => config(ws),
    logout: (ws) => delete ws.voiceUpload,
    clips, // exposed for tests
  };
};
module.exports.init = init;
module.exports.packets = {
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
  // Fixed-size inbound packets; C_BEGIN and C_CHUNK are variable and self-checked in the module.
  sizes: { [C_PLAY]: 4, [C_MUTE]: 5 },
};
