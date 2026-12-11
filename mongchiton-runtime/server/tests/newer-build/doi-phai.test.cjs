// Đổi phái (change sect), newer build 29ee050459b0 (C 3021/3023/3025, S 3020/3022/3024/3026).
// Pure test: the factory is called directly with a stub send. The S bodies are parsed exactly as the
// client reads them (chunk-G3EORUUW.js readers A/M).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Writer, validate } = require('../../src/network/codec.cjs');
const makeDoiPhai = require('../../src/gameplay/newer-build/doi-phai.cjs');
const rules = require('../../data/newer-build/party-change.json');

function setup() {
  const sent = [];
  const send = (ws, id, callback) => {
    const writer = new Writer();
    callback(writer);
    sent.push({ id, body: writer.bytes() });
  };
  let saves = 0,
    changes = 0;
  const doiPhai = makeDoiPhai({
    send,
    save: () => {
      saves++;
    },
    onChange: () => {
      changes++;
    },
  });
  const ws = { ready: true, role: { id: 7, party: 1, known: {}, inventory: { slots: [] } } };
  return { dp: doiPhai, ws, sent, saves: () => saves, changes: () => changes };
}
function give(ws, id, count) {
  ws.role.inventory.slots.push({ slot: 100 + ws.role.inventory.slots.length, id, count });
}

// S 3020 PartyChangeOpen: u8 current, u8 count, count*(u8 party, u8 open)
function parseOpen(body) {
  let options = 0;
  const current = body[options++];
  const count = body[options++];
  const list = [];
  for (let i = 0; i < count; i++)
    list.push({ party: body[options++], open: body[options++] === 1 });
  assert.equal(options, body.length);
  return { current, list };
}
// S 3022 PartyChangeResult: u8 ok, u8 party
function parseResult(body) {
  assert.equal(body.length, 2);
  return { ok: body[0] === 1, party: body[1] };
}
// S 3024 PartyEquipInfo: i16 slot, i32 id, u8 party, i32 next, i32 material, i32 count, u32 copper, u16 rate
function parseEquipInfo(body) {
  let options = 0;
  const slot = body.readInt16BE(options);
  options += 2;
  const id = body.readInt32BE(options);
  options += 4;
  const party = body[options++];
  const next = body.readInt32BE(options);
  options += 4;
  const material = body.readInt32BE(options);
  options += 4;
  const count = body.readInt32BE(options);
  options += 4;
  const copper = body.readUInt32BE(options);
  options += 4;
  const rate = body.readUInt16BE(options);
  options += 2;
  assert.equal(options, body.length);
  return { slot, id, party, next, material, count, copper, rate };
}

test('codec enforces the decoded C body sizes', () => {
  assert.throws(() => validate(0xbcd, Buffer.alloc(0)), /length/);
  assert.doesNotThrow(() => validate(0xbcd, Buffer.alloc(1)));
  assert.throws(() => validate(0xbcf, Buffer.alloc(6)), /length/);
  assert.doesNotThrow(() => validate(0xbcf, Buffer.alloc(7)));
  assert.doesNotThrow(() => validate(0xbd1, Buffer.alloc(7)));
});

test('login is dormant (the sect menu only appears on NPC interaction)', () => {
  const fixture = setup();
  fixture.dp.login(fixture.ws);
  assert.equal(fixture.sent.length, 0);
});

test('open() pushes the full party menu with the LOCAL open flags', () => {
  const fixture = setup();
  fixture.dp.open(fixture.ws);
  const open = parseOpen(fixture.sent.at(-1).body);
  assert.equal(open.current, 1);
  assert.equal(open.list.length, rules.parties.length);
  assert.equal(open.list[0].open, true); // Thiếu Lâm open
  assert.equal(open.list[4].open, false); // Bạch Đà closed locally
});

test('changing sect spends a token, converts skills by slot and replies ok', () => {
  const fixture = setup();
  // Learn party-1 skills, then convert to party 2 and check they remap to party-2 skills.
  fixture.ws.role.known = {
    51011: { level: 3, slot: 1 },
    51013: { level: 1, slot: 2 },
    50000: { level: 1, slot: 0 },
  };
  give(fixture.ws, rules.token, 1);
  const body = Buffer.from([2]);
  assert.equal(fixture.dp.handle(fixture.ws, 0xbcd, body), true);
  const result = parseResult(fixture.sent.at(-1).body);
  assert.equal(result.ok, true);
  assert.equal(result.party, 2);
  assert.equal(fixture.ws.role.party, 2);
  assert.equal(fixture.ws.role.inventory.slots.length, 0, 'token consumed');
  assert.ok(!fixture.ws.role.known[51011], 'old party-1 skill removed');
  assert.equal(fixture.ws.role.known[50000].level, 1, 'shared (party 0) skill untouched');
  // party-2 skill in the needLevel-1/mode-1 slot gained the converted level.
  const skills = require('../../data/combat/skills.json');
  const p2 = skills
    .filter((x) => x.party === 2)
    .sort((left, right) => left.needLevel - right.needLevel || left.mode - right.mode);
  assert.equal(fixture.ws.role.known[p2[0].id].level, 3, 'level carried over, slot preserved');
  assert.ok(fixture.changes() >= 1);
});

test('a change without the token, to the same sect, or to a closed sect is refused (ok=0)', () => {
  const fixture = setup();
  // no token
  fixture.dp.handle(fixture.ws, 0xbcd, Buffer.from([2]));
  assert.equal(parseResult(fixture.sent.at(-1).body).ok, false);
  assert.equal(fixture.ws.role.party, 1);
  // same sect
  give(fixture.ws, rules.token, 1);
  fixture.dp.handle(fixture.ws, 0xbcd, Buffer.from([1]));
  assert.equal(parseResult(fixture.sent.at(-1).body).ok, false);
  // closed sect (party 5)
  fixture.dp.handle(fixture.ws, 0xbcd, Buffer.from([5]));
  assert.equal(parseResult(fixture.sent.at(-1).body).ok, false);
});

test('equip-info quote round-trips the wire with next=0 (documented safe no-op)', () => {
  const fixture = setup();
  const packet = Buffer.alloc(7);
  packet.writeInt16BE(3, 0);
  packet.writeInt32BE(123456, 2);
  packet[6] = 2;
  assert.equal(fixture.dp.handle(fixture.ws, 0xbcf, packet), true);
  const equipInfo = parseEquipInfo(fixture.sent.at(-1).body);
  assert.equal(equipInfo.slot, 3);
  assert.equal(equipInfo.id, 123456);
  assert.equal(equipInfo.party, 2);
  assert.equal(
    equipInfo.next,
    0,
    'no cross-party equipment table on the server -> no conversion offered',
  );
  assert.equal(equipInfo.material, rules.equip.material);
});

test('handle leaves foreign packets alone', () => {
  const fixture = setup();
  assert.equal(fixture.dp.handle(fixture.ws, 0x6e, Buffer.alloc(4)), false);
});
