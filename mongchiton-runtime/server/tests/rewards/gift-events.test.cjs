// The "Nhận quà" event-bar panel (gameplay/rewards/gift-events.cjs) over the real welfare rules. The readers
// below mirror the client's chunk-HGOYDMSI (`zt` List, `Qt` Info, `ee` Dots).
const { test } = require('node:test'),
  assert = require('node:assert/strict');
const createWelfare = require('../../src/gameplay/rewards/welfare.cjs'),
  createGifts = require('../../src/gameplay/rewards/gift-events.cjs');
const { Writer, validate } = require('../../src/network/codec.cjs');
const { C: CLIENT_PACKET, S: SERVER_PACKET, EVENT, VIEW } = createGifts;

const CONFIG = {
  sign: {},
  online: {
    tiers: [{ minutes: 15, rewards: [{ id: 900001, count: 10 }] }],
    logins: [
      { day: 1, rewards: [{ id: 900025, count: 3 }] },
      { day: 3, rewards: [{ id: 9318, count: 5 }] },
    ],
  },
};

function reader(body) {
  let options = 0;
  const take = (message, count) => () => {
    const value = body[message](options);
    options += count;
    return value;
  };
  const reader = {
    u8: take('readUInt8', 1),
    u16: take('readUInt16BE', 2),
    i32: take('readInt32BE', 4),
    u32: take('readUInt32BE', 4),
    str() {
      const count = reader.u16(),
        text = body.toString('utf8', options, options + count);
      options += count;
      return text;
    },
    get left() {
      return body.length - options;
    },
  };
  return reader;
}
const times = (count, callback) => Array.from({ length: count }, callback);
const awardsOf = (role) =>
  times(role.u8(), () => ({
    id: role.i32(),
    count: role.i32(),
    name: role.str(),
    icon: role.i32(),
    bind: role.u8(),
  }));
function parseList(body) {
  const packetReader = reader(body),
    definition = {
      tab: packetReader.i32(),
      desc: packetReader.str(),
      events: times(packetReader.u16(), () => ({
        id: packetReader.i32(),
        name: packetReader.str(),
        isNew: packetReader.u8(),
      })),
    };
  assert.equal(packetReader.left, 0);
  return definition;
}
function parseInfo(body) {
  const packetReader = reader(body),
    definition = { id: packetReader.i32(), contents: [] };
  definition.contents = times(packetReader.u16(), () => {
    const current = {
      eventId: packetReader.i32(),
      view: packetReader.u8(),
      text: packetReader.str(),
    };
    if (current.view === 3)
      return {
        ...current,
        awards: awardsOf(packetReader),
        order: packetReader.i32(),
        btn: packetReader.str(),
      };
    if (current.view === 62) return { ...current, awards: awardsOf(packetReader) };
    assert.equal(current.view, 64, 'known view');
    const code = {
      id: packetReader.i32(),
      desc: packetReader.str(),
      howTo: packetReader.str(),
      timeText: packetReader.str(),
      start: packetReader.u32(),
      end: packetReader.u32(),
      now: packetReader.u32(),
      claimed: packetReader.u8(),
      hourText: packetReader.str(),
    };
    return { ...current, code, awards: awardsOf(packetReader) };
  });
  if (packetReader.left) {
    assert.equal(packetReader.u8(), 0, 'no span');
    assert.equal(packetReader.u16(), 0, 'no timed items');
    for (const time of times(packetReader.u16(), () => ({
      i: packetReader.u16(),
      func: packetReader.i32(),
      state: packetReader.u8(),
      cur: packetReader.i32(),
      need: packetReader.i32(),
    })))
      definition.contents[time.i].state = time.state;
  }
  assert.equal(packetReader.left, 0);
  return definition;
}
function parseDots(body) {
  const packetReader = reader(body),
    ids = times(packetReader.u16(), () => packetReader.i32());
  packetReader.u8();
  assert.equal(packetReader.left, 0);
  return ids;
}

function setup({ full = false } = {}) {
  const packets = [],
    granted = [];
  const send = (ws, id, callback) => {
    const writer = new Writer();
    callback(writer);
    packets.push({ id, b: writer.bytes() });
  };
  const role = { id: 1, account: 'acc' },
    ws = { ready: true, role };
  let gifts;
  const welfare = createWelfare({
    send,
    save() {},
    config: CONFIG,
    codes: { SECRET: { copper: 1 } },
    onHint: (state) => gifts.dots(state),
    grant: (role, id, count) => {
      if (full) return false;
      granted.push({ id, count });
      return true;
    },
  });
  gifts = createGifts({ send, welfare });
  welfare.login(ws);
  const last = (id) => packets.filter((packet) => packet.id === id).at(-1).b;
  const call = (id, ...args) => {
    const writer = new Writer();
    for (const arg of args) writer.i32(arg);
    validate(id, writer.bytes());
    return gifts.handle(ws, id, writer.bytes());
  };
  return { ws, role, gifts, welfare, granted, packets, last, call };
}

test('the panel lists the login and online gifts', () => {
  const env = setup();
  assert.equal(env.call(CLIENT_PACKET.List, 1), true);
  const list = parseList(env.last(SERVER_PACKET.List));
  assert.equal(list.tab, 1, 'the client shows the description only on tab 1');
  assert.deepEqual(
    list.events.map((event) => event.id),
    [EVENT.login, EVENT.online],
  );
});

test('a reached login gift is claimed once, and the red dot goes away', () => {
  const env = setup();
  assert.deepEqual(parseDots(env.last(SERVER_PACKET.Dots)), [EVENT.login], 'login pushes the dot');
  env.call(CLIENT_PACKET.Info, EVENT.login);
  const before = parseInfo(env.last(SERVER_PACKET.Info));
  assert.deepEqual(
    before.contents.map((content) => [content.view, content.order, content.state]),
    [
      [VIEW.claim, 1, 1],
      [VIEW.claim, 3, 0],
    ],
  );

  env.call(CLIENT_PACKET.Claim, EVENT.login, VIEW.claim, 1);

  assert.deepEqual(env.granted, [{ id: 900025, count: 3 }]);
  assert.deepEqual(
    parseInfo(env.last(SERVER_PACKET.Info)).contents.map((content) => content.state),
    [2, 0],
    'the panel refreshes itself',
  );
  assert.deepEqual(parseDots(env.last(SERVER_PACKET.Dots)), []);
  env.call(CLIENT_PACKET.Claim, EVENT.login, VIEW.claim, 1);
  assert.equal(env.granted.length, 1, 'no second grant');
});

test('unreached, unknown and foreign claims grant nothing', () => {
  const env = setup();
  for (const [event, order] of [
    [EVENT.login, 3],
    [EVENT.login, 99],
    [EVENT.online, 15],
    [777, 1],
  ])
    env.call(CLIENT_PACKET.Claim, event, VIEW.claim, order);
  assert.equal(env.granted.length, 0);
});

test('a full bag keeps the login gift claimable', () => {
  const env = setup({ full: true });
  env.call(CLIENT_PACKET.Claim, EVENT.login, VIEW.claim, 1);
  assert.equal(parseInfo(env.last(SERVER_PACKET.Info)).contents[0].state, 1);
});

test('the online event shows rewards without a claim button', () => {
  const env = setup();
  env.role.welfare.online.seconds = 300;
  env.call(CLIENT_PACKET.Info, EVENT.online);
  const [entry] = parseInfo(env.last(SERVER_PACKET.Info)).contents;
  assert.equal(entry.view, VIEW.rewards);
  assert.match(entry.text, /5\/15 phút/);
  assert.deepEqual(
    entry.awards.map((award) => [award.id, award.count]),
    [[900001, 10]],
  );
});

test('the Giftcode tab gets a code entry that never reveals a code', () => {
  const env = setup();
  env.call(CLIENT_PACKET.Info, EVENT.code);
  const info = parseInfo(env.last(SERVER_PACKET.Info));
  assert.equal(info.id, EVENT.code);
  assert.equal(info.contents.length, 1);
  assert.equal(info.contents[0].view, VIEW.code);
  assert.equal(info.contents[0].code.claimed, 0);
  assert.equal(env.last(SERVER_PACKET.Info).includes('SECRET'), false);
});

test('an unknown event answers empty; other packets fall through; wrong sizes are refused', () => {
  const env = setup();
  env.call(CLIENT_PACKET.Info, 555);
  assert.deepEqual(parseInfo(env.last(SERVER_PACKET.Info)), { id: 555, contents: [] });
  assert.equal(env.gifts.handle(env.ws, 1243, Buffer.alloc(8)), false);
  assert.throws(() => validate(CLIENT_PACKET.Claim, Buffer.alloc(8)));
  assert.throws(() => env.gifts.handle(env.ws, CLIENT_PACKET.Info, Buffer.alloc(2)));
});
