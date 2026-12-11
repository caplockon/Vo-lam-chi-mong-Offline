// Hiệu ứng bay (flying effects), ported from the newer build 29ee050459b0 (C 0xc9e / S 0xc9f).
// Pure test: the factory is called directly with a stub send; no server spawn, no port.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const makeFlying = require('../../src/gameplay/newer-build/flying-effects.cjs');
const rules = require('../../data/newer-build/flying-effects.json');

function setup() {
  const sent = [];
  const send = (ws, id, callback) => {
    const { Writer } = require('../../src/network/codec.cjs');
    const writer = new Writer();
    callback(writer);
    sent.push({ id, body: writer.bytes() });
  };
  let saves = 0;
  const flying = makeFlying({
    send,
    save: () => {
      saves++;
    },
  });
  const ws = { role: { id: 1 } };
  return { flying, ws, sent, saves: () => saves };
}

// Parse an S 0xc9f body the way chunk-Q2BG4H2M.js does.
function parseState(body) {
  let off = 0;
  const shown = body.readInt32BE(off);
  off += 4;
  const count = body.readUInt8(off);
  off += 1;
  const items = [];
  for (let i = 0; i < count; i++) {
    const id = body.readInt32BE(off);
    off += 4;
    const effect = body.readInt32BE(off);
    off += 4;
    const len = body.readUInt16BE(off);
    off += 2;
    const name = body.toString('utf8', off, off + len);
    off += len;
    const end = body.readDoubleBE(off);
    off += 8;
    items.push({ id, effect, name, end });
  }
  const open = body.readUInt8(off);
  off += 1;
  assert.equal(off, body.length, 'S 0xc9f fully consumed');
  return { shown, count, items, open };
}

const ANY = Number(Object.keys(rules.items)[0]);

test('C 0xc9e must be exactly 4 bytes (codec validate stays in sync)', () => {
  const { validate } = require('../../src/network/codec.cjs');
  assert.throws(() => validate(0xc9e, Buffer.alloc(3)), /length/);
  assert.doesNotThrow(() => validate(0xc9e, Buffer.alloc(4)));
});

test('login is dormant for a role with no flying effects (nothing pushed)', () => {
  const fixture = setup();
  fixture.flying.login(fixture.ws);
  assert.equal(fixture.sent.length, 0, 'a normal mirrored-build character gets no S 0xc9f');
});

test('granted effects appear in the pushed state and selection round-trips', () => {
  const fixture = setup();
  assert.equal(fixture.flying.grant(fixture.ws.role, ANY), true);
  fixture.flying.login(fixture.ws);
  assert.equal(fixture.sent.length, 1);
  assert.equal(fixture.sent[0].id, 0xc9f);
  let playerState = parseState(fixture.sent[0].body);
  assert.equal(playerState.count, 1);
  assert.equal(playerState.shown, -1, 'nothing shown until chosen');
  assert.equal(playerState.items[0].id, ANY);
  assert.equal(playerState.items[0].effect, rules.items[String(ANY)].effect);
  assert.ok(playerState.items[0].name.length > 0, 'a Vietnamese name is supplied locally');

  // C 0xc9e {i32 ANY} selects it.
  const packet = Buffer.alloc(4);
  packet.writeInt32BE(ANY, 0);
  assert.equal(fixture.flying.handle(fixture.ws, 0xc9e, packet), true);
  playerState = parseState(fixture.sent.at(-1).body);
  assert.equal(playerState.shown, ANY);

  // C 0xc9e {-1} clears it.
  const clr = Buffer.alloc(4);
  clr.writeInt32BE(-1, 0);
  fixture.flying.handle(fixture.ws, 0xc9e, clr);
  playerState = parseState(fixture.sent.at(-1).body);
  assert.equal(playerState.shown, -1);
});

test('an unowned id cannot be shown, and the handler only consumes 0xc9e', () => {
  const fixture = setup();
  fixture.flying.grant(fixture.ws.role, ANY);
  const packet = Buffer.alloc(4);
  packet.writeInt32BE(123456, 0); // not owned
  fixture.flying.handle(fixture.ws, 0xc9e, packet);
  assert.equal(parseState(fixture.sent.at(-1).body).shown, -1);
  assert.equal(
    fixture.flying.handle(fixture.ws, 0x6e, Buffer.alloc(4)),
    false,
    'leaves other packets alone',
  );
});

test('expired effects are pruned from ownership and from the shown slot', () => {
  const fixture = setup();
  fixture.flying.grant(fixture.ws.role, ANY, 50); // 50 ms
  const packet = Buffer.alloc(4);
  packet.writeInt32BE(ANY, 0);
  fixture.flying.handle(fixture.ws, 0xc9e, packet);
  assert.equal(fixture.ws.role.qixuan.shown, ANY);
  // Force expiry.
  fixture.ws.role.qixuan.items[0].end = Date.now() - 1;
  fixture.flying.login(fixture.ws); // triggers prune via active()
  assert.equal(fixture.flying.active(fixture.ws.role).length, 0);
  fixture.flying.state(fixture.ws);
  assert.equal(
    parseState(fixture.sent.at(-1).body).shown,
    -1,
    'shown cleared once the effect expired',
  );
});

test('an unknown item id cannot be granted', () => {
  const fixture = setup();
  assert.equal(fixture.flying.grant(fixture.ws.role, 999999), false);
});
