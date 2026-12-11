const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Writer } = require('../../src/network/codec.cjs');
const combatPower = require('../../src/combat/combat-power.cjs');
const createRanking = require('../../src/gameplay/character/ranking.cjs');

// --- combat-power.compute: the number from the server's own stats + the LOCAL weights ---

test('combat power sums the server stats with the documented LOCAL weights', () => {
  const weights = combatPower.WEIGHTS;
  const role = { level: 20 };
  const stats = { atk: 300, def: 120, hp: 5000, mp: 800, pp: 150, crit: 40, dodge: 30 };
  const expected = Math.floor(
    stats.atk * weights.atk +
      stats.def * weights.def +
      stats.hp * weights.hp +
      stats.mp * weights.mp +
      stats.pp * weights.pp +
      stats.crit * weights.crit +
      stats.dodge * weights.dodge +
      role.level * weights.level,
  );
  assert.equal(combatPower.compute(role, stats), expected);
  // Monotone: more attack means more power.
  assert.ok(combatPower.compute(role, { ...stats, atk: stats.atk + 100 }) > expected);
  // Robust to missing fields.
  assert.equal(combatPower.compute({}, {}), Math.floor(1 * weights.level));
});

// --- ranking "Lực chiến" board: decoded request 500/501/502 -> response 510/511/512 ---

function parse511(body) {
  let peer = 0;
  const u8 = () => body.readUInt8(peer++);
  const i32 = () => {
    const value = body.readInt32BE(peer);
    peer += 4;
    return value;
  };
  const u32 = () => {
    const value = body.readUInt32BE(peer);
    peer += 4;
    return value;
  };
  const u16 = () => {
    const value = body.readUInt16BE(peer);
    peer += 2;
    return value;
  };
  const f64 = () => {
    const value = body.readDoubleBE(peer);
    peer += 8;
    return value;
  };
  const str = () => {
    const count = body.readUInt16BE(peer);
    peer += 2;
    const text = body.toString('utf8', peer, peer + count);
    peer += count;
    return text;
  };
  const head = {
    type: u8(),
    scope: u8(),
    level: i32(),
    page: u8(),
    seq: u8(),
    ver: u32(),
    zero: u8(),
    pages: u8(),
    mine: u16(),
  };
  const rows = [];
  for (let count = u8(); count > 0; count--)
    rows.push({ id: i32(), name: str(), value: f64(), rank: u16(), guild: str() });
  return { head, rows };
}

function setup() {
  const sent = [];
  const roles = [
    { id: 1, name: 'An', level: 10, _p: 1000 },
    { id: 2, name: 'Binh', level: 10, _p: 5000 },
    { id: 3, name: 'Cuong', level: 20, _p: 3000 },
  ];
  const handle = createRanking({
    send: (to, id, callback) => {
      const writer = new Writer();
      callback(writer);
      sent.push({ to, id, b: writer.bytes() });
    },
    roles: () => roles,
    clients: [],
    writeItem: () => {},
    power: (role) => role._p, // stub standing in for gameplay.power(r)
  });
  return { sent, roles, handle };
}

test('the catalog (500 -> 510) advertises a Lực chiến board', () => {
  const { sent, handle } = setup();
  const ws = { role: { id: 1, level: 10 } };
  handle(ws, 500, Buffer.alloc(4));
  const body = sent.find((peer) => peer.id === 510).b;
  assert.ok(body.toString('utf8').includes('Lực chiến'), 'board name present in catalog');
});

test("List request (501) answers 511 with each player's power, sorted, and the requester's own rank", () => {
  const { sent, handle } = setup();
  const ws = { role: { id: 1, level: 10 } };
  const body = Buffer.alloc(10); // type,scope,page,seq, 4 unused, u16 searchLen=0
  body[0] = 8; // board 8 = Lực chiến
  body[2] = 1; // page 1
  handle(ws, 501, body);
  const { head, rows } = parse511(sent.find((peer) => peer.id === 511).b);
  assert.equal(head.type, 8);
  // Sorted by power desc: Binh 5000, Cuong 3000, An 1000.
  assert.deepEqual(
    rows.map((row) => [row.name, row.value, row.rank]),
    [
      ['Binh', 5000, 1],
      ['Cuong', 3000, 2],
      ['An', 1000, 3],
    ],
  );
  // "mine" is the requester (An)'s rank — so the player is shown their own power position,
  // and the rows are an inspect of every other player's power.
  assert.equal(head.mine, 3);
});

test("Stats request (502) returns the player's own rank on the Lực chiến board", () => {
  const { sent, handle } = setup();
  const ws = { role: { id: 2, level: 10 } }; // Binh, the strongest
  handle(ws, 502, Buffer.alloc(0));
  const body = sent.find((peer) => peer.id === 512).b;
  // Body: u8 count, then per board u8 id, u16 rank(scope0), u16 rank(scope1).
  let peer = 0;
  const count = body.readUInt8(peer++);
  let found = null;
  for (let i = 0; i < count; i++) {
    const id = body.readUInt8(peer);
    const r0 = body.readUInt16BE(peer + 1);
    peer += 5;
    if (id === 8) found = r0;
  }
  assert.equal(found, 1, 'Binh is rank 1 on combat power');
});
