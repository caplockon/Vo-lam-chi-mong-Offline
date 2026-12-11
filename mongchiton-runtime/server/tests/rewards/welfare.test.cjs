const { test } = require('node:test'),
  assert = require('node:assert/strict');
const create = require('../../src/gameplay/rewards/welfare.cjs'),
  { Writer } = require('../../src/network/codec.cjs');
const { itemDefinitions } = require('../../src/gameplay/items/inventory.cjs');
const catalog = new Set(itemDefinitions.map((itemDefinition) => itemDefinition.id));

// A reader that mirrors the client's chunk-ZLY6HURM parsers (reward c, sign w, online y, code C).
function reader(body) {
  let options = 0;
  const reader = {
    bad: false,
    get left() {
      return body.length - options;
    },
  };
  const num = (message, count) => () => {
    if (options + count > body.length) {
      reader.bad = true;
      return 0;
    }
    const value = body[message](options);
    options += count;
    return value;
  };
  Object.assign(reader, {
    u8: num('readUInt8', 1),
    u16: num('readUInt16BE', 2),
    i32: num('readInt32BE', 4),
    u32: num('readUInt32BE', 4),
    f64: num('readDoubleBE', 8),
    str() {
      const count = reader.u16();
      const text = body.toString('utf8', options, options + count);
      options += count;
      return text;
    },
  });
  return reader;
}
const rewardOf = (role) => ({
  id: role.i32(),
  count: role.i32(),
  name: role.str(),
  icon: role.i32(),
});
const rewardsOf = (role) => {
  const out = [];
  for (let count = role.u8(); count > 0; count--) out.push(rewardOf(role));
  return out;
};
function parseSign(body) {
  const packetReader = reader(body);
  if (packetReader.u8() !== 1) return { open: false };
  const definition = {
    open: true,
    month: packetReader.u8(),
    days: packetReader.u8(),
    today: packetReader.u8(),
    firstWeekday: packetReader.u8(),
    mask: packetReader.u32(),
    focus: packetReader.u8(),
    tiers: [],
  };
  for (let count = packetReader.u8(); count > 0; count--)
    definition.tiers.push({
      day: packetReader.u8(),
      state: packetReader.u8(),
      rewards: rewardsOf(packetReader),
    });
  assert.equal(packetReader.left, 0);
  return definition;
}
function parseOnline(body) {
  const packetReader = reader(body);
  const definition = { seconds: packetReader.i32(), tiers: [], loginDays: 0, logins: [] };
  for (let count = packetReader.u8(); count > 0; count--)
    definition.tiers.push({ minutes: packetReader.u16(), rewards: rewardsOf(packetReader) });
  definition.loginDays = packetReader.u8();
  for (let count = packetReader.u8(); count > 0; count--)
    definition.logins.push({
      day: packetReader.u8(),
      state: packetReader.u8(),
      rewards: rewardsOf(packetReader),
    });
  assert.equal(packetReader.left, 0);
  return definition;
}
function parseCode(body) {
  const packetReader = reader(body);
  return {
    copper: packetReader.i32(),
    locked: packetReader.i32(),
    gold: packetReader.i32(),
    items: rewardsOf(packetReader),
  };
}
const last = (packets, id) => packets.filter((packet) => packet.id === id).at(-1);

const CONFIG = {
  sign: {
    daily: [
      { id: 900001, count: 5 },
      { id: 900002, count: 5 },
    ],
    tiers: [
      { day: 2, rewards: [{ id: 2014, count: 2 }] },
      { day: 5, rewards: [{ id: 9298, count: 3 }] },
    ],
  },
  online: {
    tiers: [
      { minutes: 15, rewards: [{ id: 900001, count: 10 }] },
      { minutes: 60, rewards: [{ id: 9298, count: 2 }] },
    ],
    logins: [
      { day: 1, rewards: [{ id: 900025, count: 3 }] },
      { day: 3, rewards: [{ id: 9318, count: 5 }] },
    ],
  },
};
const CODES = {
  GOOD: { copper: 1000, gold: 50, items: [{ id: 900001, count: 2 }] },
  BAD: { copper: 0, gold: 0, items: [{ id: 999999999, count: 1 }] },
};

function setup({ clock = new Date(2026, 5, 10, 8).getTime(), roles } = {}) {
  const packets = [],
    granted = [];
  const grant = (role, id, count) => {
    if (!catalog.has(id)) return false;
    role.inventory ||= { pages: 10, slots: [] };
    role.inventory.slots.push({ id, slot: 100 + role.inventory.slots.length, count: count });
    granted.push(id);
    return true;
  };
  const state = { now: clock };
  const role = { id: 1, account: 'acc', copper: 0, inventory: { pages: 10, slots: [] } };
  const fixture = create({
    send: (ws, id, callback) => {
      const writer = new Writer();
      callback(writer);
      packets.push({ id, b: writer.bytes() });
    },
    save: () => {},
    grant,
    itemDefs: itemDefinitions,
    roles: roles || (() => [role]),
    now: () => state.now,
    config: CONFIG,
    codes: CODES,
  });
  const ws = { ready: true, role };
  return { w: fixture, ws, role, packets, granted, state };
}
const action = (value) => new Writer().i32(value).bytes();
const redeemBody = (code, id = 0) => {
  const writer = new Writer();
  writer.str(code).i32(id);
  return writer.bytes();
};

test('điểm danh grants once per server-local day and the Sign packet parses', () => {
  const { w: writer, ws, packets, granted } = setup();
  writer.handle(ws, writer.C.SignInfo, Buffer.alloc(0));
  const sign = parseSign(last(packets, writer.S.Sign).b);
  assert.equal(sign.open, true);
  assert.equal(sign.today, 10);
  assert.equal(sign.tiers.length, 2);
  assert.equal(granted.length, 0, 'opening the panel grants nothing');
  writer.handle(ws, writer.C.SignCheck, Buffer.alloc(0));
  assert.equal(granted.length, 2, 'first check-in grants the daily reward');
  const after = parseSign(last(packets, writer.S.Sign).b);
  assert.ok((after.mask & (1 << 10)) !== 0, 'today is marked signed');
  writer.handle(ws, writer.C.SignCheck, Buffer.alloc(0));
  assert.equal(granted.length, 2, 'a second check-in the same day grants nothing');
});

test('the check-in calendar puts each date under its weekday (the client columns start on CN, Sunday)', () => {
  // Months starting on a Sunday, a Tuesday and a Saturday.
  for (const [year, month] of [
    [2026, 10],
    [2026, 11],
    [2026, 7],
  ]) {
    const { w: writer, ws, packets } = setup({ clock: new Date(year, month, 12, 8).getTime() });
    writer.handle(ws, writer.C.SignInfo, Buffer.alloc(0));
    const sign = parseSign(last(packets, writer.S.Sign).b);
    const column = (sign.firstWeekday - 1 + sign.today - 1) % 7; // the client's renderDays
    assert.equal(column, new Date(year, month, 12).getDay(), `12/${month + 1}/${year}`);
  }
});

test('điểm danh resets on the server-local month, and tiers unlock by accumulated days', () => {
  const { w: writer, ws, packets, granted, state } = setup();
  // Check in on three distinct days of June.
  for (const day of [10, 11, 12]) {
    state.now = new Date(2026, 5, day, 8).getTime();
    writer.handle(ws, writer.C.SignCheck, Buffer.alloc(0));
  }
  let sign = parseSign(last(packets, writer.S.Sign).b);
  assert.equal(
    sign.tiers.find((tier) => tier.day === 2).state,
    1,
    'day-2 tier claimable after 3 check-ins',
  );
  const before = granted.length;
  writer.handle(ws, writer.C.SignClaim, action(2)); // claim the 2-day tier
  assert.equal(granted.length, before + 1, 'tier reward granted');
  sign = parseSign(last(packets, writer.S.Sign).b);
  assert.equal(sign.tiers.find((tier) => tier.day === 2).state, 2, 'tier now shows claimed');
  writer.handle(ws, writer.C.SignClaim, action(2)); // claiming again refuses
  assert.equal(granted.length, before + 1, 'tier does not grant twice');
  // Next month: the mask and claims reset, so check-in works again.
  state.now = new Date(2026, 6, 1, 8).getTime();
  writer.handle(ws, writer.C.SignInfo, Buffer.alloc(0));
  sign = parseSign(last(packets, writer.S.Sign).b);
  assert.equal(sign.mask, 0, 'mask reset for the new month');
  assert.equal(
    sign.tiers.find((tier) => tier.day === 2).state,
    0,
    'tier relocked for the new month',
  );
});

test('quà online: accrued time auto-grants each tier once; the day resets the accumulator', () => {
  const { w: writer, ws, packets, granted, state } = setup();
  writer.login(ws); // sets the accrual anchor
  state.now += 16 * 60 * 1000; // +16 minutes online
  writer.accrue(ws);
  let online = parseOnline(last(packets, writer.S.Online).b);
  assert.ok(online.seconds >= 16 * 60);
  assert.equal(online.tiers.find((tier) => tier.minutes === 15).rewards[0].id, 900001);
  assert.equal(granted.length, 1, 'the 15-minute tier auto-granted once');
  state.now += 5 * 60 * 1000;
  writer.accrue(ws);
  assert.equal(granted.length, 1, 'still under an hour: no further tier');
  state.now += 60 * 60 * 1000;
  writer.accrue(ws);
  assert.equal(granted.length, 2, 'the 60-minute tier auto-granted once');
  state.now += 60 * 60 * 1000;
  writer.accrue(ws);
  assert.equal(granted.length, 2, 'tiers do not grant twice in a day');
  // New day: accumulator resets, so the 15-minute tier can grant again.
  state.now += 24 * 60 * 60 * 1000;
  writer.login(ws);
  state.now += 16 * 60 * 1000;
  writer.accrue(ws);
  online = parseOnline(last(packets, writer.S.Online).b);
  assert.ok(online.seconds < 60 * 60, 'seconds reset for the new day');
  assert.equal(granted.length, 3, 'the 15-minute tier granted again the next day');
});

test('quà đăng nhập: login days accumulate and claim once', () => {
  const { w: writer, ws, packets, granted, state } = setup();
  writer.login(ws);
  let online = parseOnline(
    last(packets, writer.S.Online)
      ? last(packets, writer.S.Online).b
      : (writer.handle(ws, writer.C.OnlineInfo, Buffer.alloc(0)), last(packets, writer.S.Online).b),
  );
  assert.equal(online.loginDays, 1);
  writer.handle(ws, writer.C.LoginClaim, action(1));
  assert.equal(granted.at(-1), 900025, 'day-1 login reward granted');
  const count = granted.length;
  writer.handle(ws, writer.C.LoginClaim, action(1));
  assert.equal(granted.length, count, 'login reward not granted twice');
  writer.handle(ws, writer.C.LoginClaim, action(3));
  assert.equal(granted.length, count, 'day-3 reward locked until 3 login days');
  // Log in on two more distinct days.
  state.now += 24 * 3600e3;
  writer.login(ws);
  state.now += 24 * 3600e3;
  writer.login(ws);
  writer.handle(ws, writer.C.LoginClaim, action(3));
  assert.equal(granted.at(-1), 9318, 'day-3 login reward granted after 3 login days');
});

test('giftcode redeems once per account then refuses, rejects unknown codes, grants only real ids', () => {
  const role = { id: 1, account: 'acc', copper: 0, inventory: { pages: 10, slots: [] } };
  const player = { id: 2, account: 'acc', copper: 0, inventory: { pages: 10, slots: [] } };
  const packets = [],
    granted = [];
  const grant = (role, id, count) => {
    if (!catalog.has(id)) return false;
    role.inventory ||= { pages: 10, slots: [] };
    role.inventory.slots.push({ id, slot: 100 + role.inventory.slots.length, count: count });
    granted.push(id);
    return true;
  };
  const fixture = create({
    send: (ws, id, callback) => {
      const writer = new Writer();
      callback(writer);
      packets.push({ id, b: writer.bytes() });
    },
    save: () => {},
    grant,
    itemDefs: itemDefinitions,
    roles: () => [role, player],
    now: Date.now,
    config: CONFIG,
    codes: CODES,
  });
  const ws1 = { ready: true, role: role },
    ws2 = { ready: true, role: player };
  fixture.handle(ws1, fixture.C.CodeRedeem, redeemBody('good')); // case-insensitive
  const code = parseCode(last(packets, fixture.S.Code).b);
  assert.equal(code.copper, 1000);
  assert.equal(code.gold, 50);
  assert.equal(code.items[0].id, 900001);
  assert.equal(role.copper, 1000);
  assert.equal(role.wallet.gold, 50);
  assert.ok(
    packets.some((packet) => packet.id === fixture.S.CodeDone),
    'CodeDone sent',
  );
  const before = packets.filter((packet) => packet.id === fixture.S.Code).length;
  fixture.handle(ws1, fixture.C.CodeRedeem, redeemBody('GOOD')); // same role again → refuse
  assert.equal(
    packets.filter((packet) => packet.id === fixture.S.Code).length,
    before,
    'no second Code packet',
  );
  fixture.handle(ws2, fixture.C.CodeRedeem, redeemBody('GOOD')); // other role, same account → refuse
  assert.equal(player.copper, 0, 'once per account');
  fixture.handle(ws2, fixture.C.CodeRedeem, redeemBody('NOPE')); // unknown code → refuse
  assert.equal(player.copper, 0);
  // The BAD code's only item id is not in the catalog, so nothing is granted and copper stays.
  fixture.handle(ws2, fixture.C.CodeRedeem, redeemBody('BAD'));
  assert.equal(player.inventory.slots.length, 0, 'unknown item id never granted');
  for (const id of granted) assert.ok(catalog.has(id), `granted id ${id} is a real catalog id`);
});

test('welfare state persists on the role and round-trips through JSON', () => {
  const { w: writer, ws, role, state } = setup();
  writer.login(ws);
  writer.handle(ws, writer.C.SignCheck, Buffer.alloc(0));
  state.now += 16 * 60 * 1000;
  writer.accrue(ws);
  writer.handle(ws, writer.C.CodeRedeem, redeemBody('GOOD'));
  const copy = JSON.parse(JSON.stringify(role));
  assert.ok((copy.welfare.sign.mask & (1 << 10)) !== 0);
  assert.equal(copy.welfare.online.loginTotal, 1);
  assert.ok(copy.welfare.codes.GOOD);
  assert.ok(copy.welfare.online.tiers['15']);
});

test('every welfare.json and giftcodes.json reward is a real catalog id', () => {
  const cfg = require('../../data/rewards/welfare.json');
  const ids = [
    ...(cfg.sign.daily || []),
    ...cfg.sign.tiers.flatMap((tier) => tier.rewards),
    ...cfg.online.tiers.flatMap((tier) => tier.rewards),
    ...cfg.online.logins.flatMap((login) => login.rewards),
  ].map((result) => result.id);
  for (const id of ids) assert.ok(catalog.has(id), `welfare reward id ${id} resolves`);
  const codes = require('../../data/rewards/giftcodes.json').codes;
  for (const [code, def] of Object.entries(codes))
    for (const item of def.items || [])
      assert.ok(catalog.has(item.id), `giftcode ${code} item ${item.id} resolves`);
});
