// Yến tiệc / Tiệc cưới (feast.cjs): the three reply readers round-trip, the couple-skill cast and
// cooldown, a held banquet shows in the list, give → dine grants EXP + chân khí with a daily cap,
// the gift list, state persistence and the login reminder.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const create = require('../../src/gameplay/social/feast.cjs');
const { Writer } = require('../../src/network/codec.cjs');
const rules = require('../../data/social/feast-rules.json');

const {
  C_GIVE,
  C_GIFTS,
  C_INTERACT,
  C_LIST,
  C_SKILL,
  S_LEAD,
  S_GIFTS,
  S_VIEW,
  S_LIST,
  S_SKILL_CD,
} = create.packets;

class Reader {
  constructor(body) {
    this.b = body;
    this.o = 0;
  }
  u8() {
    return this.b.readUInt8(this.o++);
  }
  u16() {
    const value = this.b.readUInt16BE(this.o);
    this.o += 2;
    return value;
  }
  i16() {
    const value = this.b.readInt16BE(this.o);
    this.o += 2;
    return value;
  }
  i32() {
    const value = this.b.readInt32BE(this.o);
    this.o += 4;
    return value;
  }
  u32() {
    const value = this.b.readUInt32BE(this.o);
    this.o += 4;
    return value;
  }
  f64() {
    const value = this.b.readDoubleBE(this.o);
    this.o += 8;
    return value;
  }
  str() {
    const count = this.u16(),
      text = this.b.subarray(this.o, this.o + count).toString();
    this.o += count;
    return text;
  }
}
function readGifts(body) {
  // y
  const reader = new Reader(body),
    out = {
      name: reader.str(),
      count: reader.i32(),
      sum: reader.f64(),
      mine: reader.f64(),
      page: reader.u8(),
      pages: reader.u8(),
      rows: [],
    };
  for (let count = reader.u8(); count > 0; count--)
    out.rows.push({
      id: reader.i32(),
      name: reader.str(),
      level: reader.u16(),
      online: reader.u8() === 1,
      copper: reader.f64(),
    });
  assert.equal(reader.o, body.length, 'gifts reader consumed the whole body');
  return out;
}
function readView(body) {
  // v
  const reader = new Reader(body),
    out = {
      feastId: reader.i32(),
      type: reader.u8(),
      tableId: reader.i32(),
      name: reader.str(),
      gave: reader.u8() === 1,
      sceneId: reader.i32(),
      x: reader.i16(),
      y: reader.i16(),
      dis: reader.i16(),
      left: reader.i32(),
      exp: reader.f64(),
      zhenqi: reader.i32(),
      gifts: reader.i32(),
      minCopper: reader.i32(),
    };
  assert.equal(reader.o, body.length, 'view reader consumed the whole body');
  return out;
}
function readList(body) {
  // N
  const reader = new Reader(body),
    out = { page: reader.u8(), pages: reader.u8(), rows: [] };
  for (let count = reader.u8(); count > 0; count--)
    out.rows.push({
      id: reader.i32(),
      type: reader.u8(),
      start: reader.f64(),
      state: reader.u8(),
      groom: reader.str(),
      bride: reader.str(),
      channel: reader.u8(),
    });
  assert.equal(reader.o, body.length, 'list reader consumed the whole body');
  return out;
}
function readCd(body) {
  const reader = new Reader(body);
  return { skill: reader.i32(), ms: reader.u32() };
}
function readLead(body) {
  const reader = new Reader(body);
  return { kind: reader.u8(), arg1: reader.i32(), type: reader.u8(), channel: reader.u8() };
}

function harness(opts = {}) {
  const {
    married = true,
    tier = 3,
    learned = [6003, 6004],
    copper = 1e9,
    clock = [1_000_000],
  } = opts;
  const packets = [];
  let saves = 0,
    changes = 0,
    zhenqis = 0;
  const role = {
    id: 10,
    name: 'Chú Rể',
    level: 90,
    copper,
    zhenqi: { now: 0, max: 1_000_000 },
    exp: 0,
    wedding: married
      ? { spouse: 20, spouseName: 'Cô Dâu', husband: 'Chú Rể', wife: 'Cô Dâu', favor: 30000 }
      : { spouse: 0 },
  };
  const spouse = { id: 20, name: 'Cô Dâu', level: 88, wedding: { spouse: 10 } };
  const wedding = {
    state: (role) => role.wedding,
    feastTier: () => tier,
    coupleSkills: () => learned.slice(),
  };
  const fixture = create({
    send: (_ws, id, callback) => {
      const writer = new Writer();
      callback(writer);
      packets.push({ id, b: writer.bytes() });
    },
    save: () => saves++,
    roles: () => [role, spouse],
    wedding,
    reward: (role, exp) => {
      role.exp = (role.exp || 0) + exp;
      return 0;
    },
    onChange: () => changes++,
    onZhenqi: () => zhenqis++,
    now: () => clock[0],
    random: () => 0.5,
  });
  const ws = { ready: true, role };
  return {
    m: fixture,
    ws,
    role,
    spouse,
    packets,
    clock,
    saves: () => saves,
    changes: () => changes,
    last: (id) => packets.filter((packet) => packet.id === id).at(-1)?.b,
    send: (id, body) => fixture.handle(ws, id, body),
    text: () => {
      const packet = packets.filter((packet) => packet.id === 112).at(-1);
      return packet ? packet.b.subarray(3).toString() : '';
    },
  };
}

test("reply readers round-trip at the client's sizes", () => {
  const fixture = harness();
  assert.equal(fixture.m.host(fixture.ws, 2), null);
  fixture.send(C_LIST, new Writer().u8(1).bytes());
  const list = readList(fixture.last(S_LIST));
  assert.equal(list.rows.length, 1);
  assert.equal(list.rows[0].type, 2);
  assert.equal(list.rows[0].groom, 'Chú Rể');
  const id = list.rows[0].id;
  fixture.send(C_INTERACT, new Writer().i32(id).i32(-1).bytes());
  const view = readView(fixture.last(S_VIEW));
  assert.equal(view.feastId, id);
  assert.equal(view.type, 2);
  assert.equal(view.minCopper, create.TYPES.find((time) => time.type === 2).minCopper);
  fixture.send(C_GIFTS, new Writer().u8(1).bytes());
  readGifts(fixture.last(S_GIFTS)); // round-trips (empty is fine)
});

test('couple skill cast answers with a cooldown and then throttles', () => {
  const fixture = harness();
  fixture.send(C_SKILL, new Writer().i32(6003).bytes());
  const cooldown = readCd(fixture.last(S_SKILL_CD));
  assert.equal(cooldown.skill, 6003);
  assert.equal(cooldown.ms, rules.coupleSkillCooldownMs);
  // A second cast inside the cooldown sends no new 1179.
  const before = fixture.packets.filter((packet) => packet.id === S_SKILL_CD).length;
  fixture.send(C_SKILL, new Writer().i32(6003).bytes());
  assert.equal(
    fixture.packets.filter((packet) => packet.id === S_SKILL_CD).length,
    before,
    'throttled',
  );
  // An unlearned / wrong skill is refused with a notice.
  const no = harness({ learned: [] });
  no.send(C_SKILL, new Writer().i32(6003).bytes());
  assert.match(no.text(), /Chưa học/);
  assert.equal(no.last(S_SKILL_CD), undefined);
});

test('host is gated by favor tier; a single player cannot host', () => {
  assert.equal(
    harness({ married: false }).m.host({ role: { id: 10, wedding: { spouse: 0 } } }, 1),
    'Cần có phối ngẫu mới tổ chức được tiệc cưới.',
  );
  const low = harness({ tier: 1 });
  assert.match(low.m.host(low.ws, 3), /thân mật chưa đủ/);
  assert.equal(low.m.host(low.ws, 1), null, 'tier 1 is allowed');
});

test('give then dine grants EXP + chân khí, within the daily cap', () => {
  const fixture = harness();
  fixture.m.host(fixture.ws, 3);
  const id = [...fixture.m.banquets.keys()][0];
  fixture.send(C_INTERACT, new Writer().i32(id).i32(-1).bytes()); // open → attending
  assert.equal(readView(fixture.last(S_VIEW)).gave, false);
  const copper0 = fixture.role.copper;
  fixture.send(C_GIVE, new Writer().u8(3).bytes()); // give a tier-3 lì xì
  assert.equal(fixture.role.copper, copper0 - rules.giftCopper['3'], 'lì xì deducted');
  assert.equal(readView(fixture.last(S_VIEW)).gave, true, 'now may dine');
  // Dine: one serving grants type-3 exp + chân khí.
  fixture.send(C_INTERACT, new Writer().i32(0).i32(id).bytes());
  assert.equal(fixture.role.exp, rules.dine.expPerServing['3'], 'exp granted');
  assert.equal(fixture.role.zhenqi.now, rules.dine.zhenqiPerServing['3'], 'chân khí granted');
  assert.equal(fixture.role.feast.servings, 1);
  // The serving cooldown blocks an immediate second dine; after it, the cap is reached eventually.
  fixture.send(C_INTERACT, new Writer().i32(0).i32(id).bytes());
  assert.equal(fixture.role.feast.servings, 1, 'cooldown held the second serving');
  fixture.clock[0] += rules.dine.cooldownMs + 1;
  fixture.send(C_INTERACT, new Writer().i32(0).i32(id).bytes());
  assert.equal(fixture.role.feast.servings, 2, 'second serving after the cooldown');
});

test('giving records a claimable red packet for the host couple', () => {
  const fixture = harness();
  fixture.m.host(fixture.ws, 1);
  const id = [...fixture.m.banquets.keys()][0];
  fixture.send(C_INTERACT, new Writer().i32(id).i32(-1).bytes());
  fixture.send(C_GIVE, new Writer().u8(1).bytes());
  fixture.send(C_GIFTS, new Writer().u8(1).bytes());
  const gifts = readGifts(fixture.last(S_GIFTS));
  assert.ok(gifts.rows.length >= 1, 'a lì xì row');
  assert.equal(
    gifts.sum,
    Math.floor(rules.giftCopper['1'] / 2),
    "half the lì xì is the couple's share",
  );
});

test('state survives a save round trip and the login reminder fires on unclaimed gifts', () => {
  const fixture = harness();
  create.init(fixture.role);
  fixture.role.feast.gifts.push({
    id: 1,
    from: 2,
    fromName: 'X',
    level: 5,
    online: false,
    copper: 1000,
    claimed: false,
  });
  const copy = JSON.parse(JSON.stringify(fixture.role));
  const file = create.init(copy);
  assert.equal(file.gifts.length, 1);
  // login pushes the reminder lead (kind 1) because a gift is unclaimed.
  fixture.m.login(fixture.ws);
  const lead = readLead(fixture.last(S_LEAD));
  assert.equal(lead.kind, 1);
});
