const { test } = require('node:test'),
  assert = require('node:assert/strict');
const create = require('../../src/gameplay/quests/tasks.cjs'),
  { Writer } = require('../../src/network/codec.cjs');
const npc = { id: 7, name: 'NPC', sceneId: 1, sceneName: 'Map', x: 10, y: 10 },
  base = {
    id: 100,
    type: 1,
    name: 'Fixture',
    level: 5,
    canAbandon: true,
    acceptNpc: npc,
    endNpc: npc,
    objectives: [{ kind: 1, id: 90, need: 2, sceneId: 1 }],
    rewards: [],
    exp: 50,
    copper: 10,
  };
const action = (npc, id) => new Writer().i32(npc).i32(id).bytes();
function setup(definitions = [base]) {
  const packets = [],
    ws = { ready: true, role: { level: 5, party: 1, scene: 1, x: 10, y: 10, copper: 0 } },
    fixture = create({
      definitions,
      send: (ws, id, callback) => {
        const writer = new Writer();
        callback(writer);
        packets.push({ id, b: writer.bytes() });
      },
      save: () => {},
      scenes: new Map([[1, { npcs: [npc] }]]),
      reward: (role, entry, current) => {
        role.exp = (role.exp || 0) + entry;
        role.copper += current;
      },
      onChange: () => {},
      inventory: { grant: () => false, snapshot: () => {} },
    });
  return { t: fixture, ws, packets };
}
test('tasks enforce level, range, sequence and objective map, reward exactly once and persist', () => {
  const { t: time, ws } = setup([base, { ...base, id: 101, premise: 100 }]);
  time.login(ws);
  assert.equal(ws.role.tasks.active[100], undefined);
  ws.role.level = 1;
  time.handle(ws, 302, action(7, 100));
  assert.equal(ws.role.tasks.active[100], undefined);
  ws.role.level = 5;
  ws.role.x = 100;
  time.handle(ws, 302, action(7, 100));
  assert.equal(ws.role.tasks.active[100], undefined);
  ws.role.x = 10;
  time.handle(ws, 302, action(7, 101));
  assert.equal(ws.role.tasks.active[101], undefined);
  time.handle(ws, 302, action(7, 100));
  assert.ok(ws.role.tasks.active[100]);
  time.event(ws, 1, 90, 2);
  assert.equal(ws.role.tasks.active[100].counts[0], 0);
  time.event(ws, 1, 90, 1);
  time.handle(ws, 304, action(7, 100));
  assert.equal(ws.role.copper, 0);
  time.event(ws, 1, 90, 1);
  time.handle(ws, 304, action(7, 100));
  assert.equal(ws.role.copper, 10);
  assert.equal(ws.role.exp, 50);
  time.handle(ws, 304, action(7, 100));
  assert.equal(ws.role.copper, 10);
  time.handle(ws, 302, action(7, 101));
  assert.ok(ws.role.tasks.active[101]);
  const copy = JSON.parse(JSON.stringify(ws.role));
  assert.ok(copy.tasks.completed[100]);
  assert.ok(copy.tasks.active[101]);
  time.handle(ws, 305, new Writer().i32(101).bytes());
  assert.equal(ws.role.tasks.active[101], undefined);
  assert.throws(() => time.handle(ws, 302, Buffer.alloc(0)), /length/);
});
test('task reward failure leaves turn-in items and task untouched', () => {
  const { t: time, ws } = setup([
    { ...base, objectives: [{ kind: 3, id: 22, need: 2 }], rewards: [{ id: 33, count: 1 }] },
  ]);
  ws.role.inventory = { pages: 1, slots: [{ id: 22, slot: 100, count: 2 }] };
  time.handle(ws, 302, action(7, 100));
  time.handle(ws, 304, action(7, 100));
  assert.equal(ws.role.inventory.slots[0].count, 2);
  assert.equal(ws.role.copper, 0);
  assert.ok(ws.role.tasks.active[100]);
});
test('talk objective and mount objective read actual owned state', () => {
  const { t: time, ws } = setup([
    {
      ...base,
      objectives: [
        { kind: 2, id: 7, need: 1 },
        { kind: 8, id: 12111, need: 1 },
      ],
    },
  ]);
  time.handle(ws, 302, action(7, 100));
  time.handle(ws, 303, action(7, 100));
  assert.equal(ws.role.tasks.active[100].counts[0], 1);
  time.handle(ws, 304, action(7, 100));
  assert.equal(ws.role.copper, 0);
  ws.role.mounts = { list: [{ id: 1, horseId: 12111 }] };
  time.handle(ws, 304, action(7, 100));
  assert.equal(ws.role.copper, 10);
});

// Readers mirror the client's parsers in chunk-2VQ6R7QO (ce = TaskInfo, ae = TaskUpdate, pe = Menu, ie = Result).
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
    i16: num('readInt16BE', 2),
    i32: num('readInt32BE', 4),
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
const npcOf = (role) => ({
  id: role.i32(),
  name: role.str(),
  sceneId: role.i32(),
  sceneName: role.str(),
  x: role.i16(),
  y: role.i16(),
});
function parseInfo(body) {
  const packetReader = reader(body),
    definition = {
      id: packetReader.i32(),
      type: packetReader.u8(),
      name: packetReader.str(),
      level: packetReader.u16(),
      upLevel: packetReader.u16(),
      endLevel: packetReader.u16(),
      canAbandon: (packetReader.u8() & 1) !== 0,
      premise: packetReader.i32(),
      acceptNpc: npcOf(packetReader),
      endNpc: npcOf(packetReader),
      exp: packetReader.f64(),
      copper: packetReader.f64(),
      rewards: [],
      objectives: [],
      dialogs: [],
    };
  for (let count = packetReader.u8(); count > 0; count--)
    definition.rewards.push({
      id: packetReader.i32(),
      count: packetReader.i32(),
      party: packetReader.u8(),
      name: packetReader.str(),
      icon: packetReader.i32(),
    });
  for (let count = packetReader.u8(); count > 0; count--)
    definition.objectives.push({
      kind: packetReader.u8(),
      id: packetReader.i32(),
      need: packetReader.i32(),
      name: packetReader.str(),
      sceneId: packetReader.i32(),
      sceneName: packetReader.str(),
      x: packetReader.i16(),
      y: packetReader.i16(),
    });
  for (const key of ['publishDes', 'unEndDes', 'endDes', 'targetDes'])
    definition[key] = packetReader.str();
  for (let count = packetReader.u8(); count > 0; count--) {
    const group = { type: packetReader.u8(), npcId: packetReader.i32(), pages: [] };
    for (let message = packetReader.u8(); message > 0; message--)
      group.pages.push({
        speakerId: packetReader.i32(),
        speakerName: packetReader.str(),
        speakerIcon: packetReader.i32(),
        text: packetReader.str(),
        reply: packetReader.str(),
      });
    definition.dialogs.push(group);
  }
  assert.equal(packetReader.bad, false);
  assert.equal(packetReader.left, 0);
  return definition;
}
function parseUpdate(body) {
  const packetReader = reader(body),
    unit = { id: packetReader.i32(), state: packetReader.u8(), counts: [] };
  for (let count = packetReader.u8(); count > 0; count--) unit.counts.push(packetReader.i32());
  assert.equal(packetReader.left, 0);
  return unit;
}
function parseMenu(body) {
  const packetReader = reader(body),
    message = {
      npcId: packetReader.i32(),
      bigIcon: packetReader.i32(),
      shopType: packetReader.i32(),
      funcs: [],
      tasks: [],
      trans: [],
    };
  for (let count = packetReader.u8(); count > 0; count--)
    message.funcs.push({
      id: packetReader.i32(),
      name: packetReader.str(),
      kind: packetReader.u8(),
    });
  for (let count = packetReader.u8(); count > 0; count--)
    message.tasks.push({ id: packetReader.i32(), state: packetReader.u8() });
  assert.equal(packetReader.u8(), 0);
  message.face = packetReader.u8() === 1;
  message.shopNeed = packetReader.u8() === 1;
  assert.equal(packetReader.left, 0);
  return message;
}
const parseResult = (body) => {
  const packetReader = reader(body);
  return {
    act: packetReader.u8(),
    taskId: packetReader.i32(),
    ok: packetReader.u8() === 1,
    npcId: packetReader.i32(),
  };
};
const last = (packets, id) => packets.filter((packet) => packet.id === id).at(-1);
const talk = (npc) => new Writer().i32(npc).bytes();

test('the shipped catalog passes validation and every definition round-trips through the client TaskInfo parser', () => {
  const defs = require('../../data/quests/tasks.json');
  create.validate(defs);
  for (const definition of defs) {
    const writer = new Writer();
    create.writeInfo(writer, definition);
    const info = parseInfo(writer.bytes());
    assert.equal(info.id, definition.id);
    assert.equal(info.name, definition.name);
    assert.deepEqual(
      info.objectives.map((objective) => objective.kind),
      definition.objectives.map((objective) => objective.kind),
    );
    assert.deepEqual(
      info.dialogs.map((dialog) => dialog.pages.length),
      (definition.dialogs || []).map((dialog) => dialog.pages.length),
    );
  }
});
test('validation rejects kinds the client does not know, unknown premises and bad dialog types', () => {
  assert.throws(
    () => create.validate([{ ...base, objectives: [{ kind: 4, id: 1, need: 1 }] }]),
    /kind 4/,
  );
  assert.throws(() => create.validate([{ ...base, premise: 999 }]), /premise 999/);
  assert.throws(() => create.validate([base, { ...base }]), /duplicate/);
  assert.throws(
    () => create.validate([{ ...base, dialogs: [{ type: 5, npcId: 7, pages: [] }] }]),
    /dialog type 5/,
  );
  assert.doesNotThrow(() =>
    create.validate([
      {
        ...base,
        objectives: [1, 2, 3, 8, 9, 51, 52, 53].map((kind) => ({ kind, id: 1, need: 1 })),
      },
    ]),
  );
});
test('Tỉnh Mộng plays as the client expects: talk state, act 2 chain, hand-in dialog, act 3 and removal', () => {
  const [definition] = require('../../data/quests/tasks.json').filter((value) => value.id === 4010),
    acceptNpc = definition.acceptNpc;
  const packets = [],
    npcs = [{ id: acceptNpc.id, x: acceptNpc.x, y: acceptNpc.y, icon: 2145 }],
    ws = {
      ready: true,
      role: {
        level: 1,
        party: 1,
        scene: acceptNpc.sceneId,
        x: acceptNpc.x,
        y: acceptNpc.y,
        copper: 0,
      },
    };
  const fixture = create({
    definitions: [definition],
    send: (ws, id, callback) => {
      const writer = new Writer();
      callback(writer);
      packets.push({ id, b: writer.bytes() });
    },
    save: () => {},
    scenes: new Map([[acceptNpc.sceneId, { npcs }]]),
    reward: (role, entry, current) => {
      role.exp = (role.exp || 0) + entry;
      role.copper += current;
    },
    onChange: () => {},
    inventory: { grant: () => true, snapshot: () => {} },
  });
  fixture.login(ws);
  assert.equal(parseUpdate(last(packets, 322).b).state, 0);
  fixture.handle(ws, 300, talk(acceptNpc.id));
  assert.deepEqual(parseMenu(last(packets, 320).b).tasks, [{ id: 4010, state: 0 }]);
  fixture.handle(ws, 302, action(acceptNpc.id, 4010));
  assert.deepEqual(parseResult(last(packets, 324).b), {
    act: 1,
    taskId: 4010,
    ok: true,
    npcId: acceptNpc.id,
  });
  // The kind-2 objective names the same NPC, so the menu offers the talk row (dialog type 3) first.
  fixture.handle(ws, 300, talk(acceptNpc.id));
  assert.deepEqual(parseMenu(last(packets, 320).b).tasks, [{ id: 4010, state: 3 }]);
  fixture.handle(ws, 303, action(acceptNpc.id, 4010));
  assert.deepEqual(parseResult(last(packets, 324).b), {
    act: 2,
    taskId: 4010,
    ok: true,
    npcId: acceptNpc.id,
  });
  fixture.handle(ws, 300, talk(acceptNpc.id));
  assert.deepEqual(parseMenu(last(packets, 320).b).tasks, [{ id: 4010, state: 2 }]);
  fixture.handle(ws, 304, action(acceptNpc.id, 4010));
  assert.deepEqual(parseResult(last(packets, 324).b), {
    act: 3,
    taskId: 4010,
    ok: true,
    npcId: acceptNpc.id,
  });
  assert.ok(packets.some((packet) => packet.id === 322 && parseUpdate(packet.b).state === 3));
  assert.equal(ws.role.exp, definition.exp);
  fixture.handle(ws, 304, action(acceptNpc.id, 4010));
  assert.equal(parseResult(last(packets, 324).b).ok, false);
  assert.equal(ws.role.exp, definition.exp);
});
test('accept and hand-in level gates follow the client: level..upLevel to accept, endLevel to hand in', () => {
  const {
    t: time,
    ws,
    packets,
  } = setup([{ ...base, level: 5, upLevel: 6, endLevel: 8, objectives: [] }]);
  ws.role.level = 7;
  time.handle(ws, 302, action(7, 100));
  assert.equal(ws.role.tasks.active[100], undefined);
  ws.role.level = 6;
  time.handle(ws, 302, action(7, 100));
  assert.ok(ws.role.tasks.active[100]);
  time.handle(ws, 304, action(7, 100));
  assert.ok(ws.role.tasks.active[100]);
  assert.match(last(packets, 112).b.toString(), /cấp 8/);
  time.handle(ws, 300, talk(7));
  assert.deepEqual(parseMenu(last(packets, 320).b).tasks, [{ id: 100, state: 1 }]);
  ws.role.level = 8;
  time.refresh(ws);
  assert.equal(parseUpdate(last(packets, 322).b).state, 2);
  time.handle(ws, 304, action(7, 100));
  assert.equal(ws.role.copper, 10);
});
test('premise chains: completing a quest offers the follow-up at the same NPC as acceptable', () => {
  const {
    t: time,
    ws,
    packets,
  } = setup([
    { ...base, objectives: [] },
    { ...base, id: 101, premise: 100, objectives: [] },
    { ...base, id: 102, premise: 101, objectives: [] },
  ]);
  time.login(ws);
  assert.deepEqual(
    packets.filter((packet) => packet.id === 321).map((packet) => parseInfo(packet.b).id),
    [100],
  );
  time.handle(ws, 302, action(7, 100));
  time.handle(ws, 304, action(7, 100));
  time.handle(ws, 300, talk(7));
  assert.deepEqual(parseMenu(last(packets, 320).b).tasks, [{ id: 101, state: 0 }]);
  assert.equal(parseInfo(packets.filter((packet) => packet.id === 321).at(-1).b).premise, 100);
  time.handle(ws, 302, action(7, 102));
  assert.equal(ws.role.tasks.active[102], undefined);
});
test('abandon answers act 4 and removes the quest with update state 4', () => {
  const { t: time, ws, packets } = setup();
  time.handle(ws, 302, action(7, 100));
  time.handle(ws, 305, new Writer().i32(100).bytes());
  assert.deepEqual(parseResult(last(packets, 324).b), { act: 4, taskId: 100, ok: true, npcId: 0 });
  assert.ok(
    packets.some(
      (packet) =>
        packet.id === 322 && parseUpdate(packet.b).id === 100 && parseUpdate(packet.b).state === 4,
    ),
  );
  const locked = setup([{ ...base, canAbandon: false }]);
  locked.t.handle(locked.ws, 302, action(7, 100));
  locked.t.handle(locked.ws, 305, new Writer().i32(100).bytes());
  assert.ok(locked.ws.role.tasks.active[100]);
  assert.equal(parseResult(last(locked.packets, 324).b).ok, false);
});
test('kill, drop-collect, buy, reach and generic objectives progress and report counts', () => {
  const objectives = [
    { kind: 1, id: 90, need: 2 },
    { kind: 3, id: 22, need: 2, drop: { monsters: [90], chance: 0.5 } },
    { kind: 9, id: 23, need: 1, name: '5#23#Bình' },
    { kind: 52, id: 1, need: 1, reach: { sceneId: 1, x: 40, y: 40, radius: 2 } },
    { kind: 53, id: 77, need: 1 },
  ];
  const packets = [],
    role = {
      level: 5,
      party: 1,
      scene: 1,
      x: 10,
      y: 10,
      copper: 0,
      inventory: { pages: 1, slots: [] },
    },
    ws = { ready: true, role };
  let roll = 0.9;
  const grant = (role, id, count) => {
    role.inventory.slots.push({ slot: 100 + role.inventory.slots.length, id, count: count });
    return true;
  };
  const fixture = create({
    definitions: [{ ...base, objectives }],
    random: () => roll,
    send: (ws, id, callback) => {
      const writer = new Writer();
      callback(writer);
      packets.push({ id, b: writer.bytes() });
    },
    save: () => {},
    scenes: new Map([[1, { npcs: [npc] }]]),
    reward: (role, entry, current) => {
      role.copper += current;
    },
    onChange: () => {},
    inventory: { grant, snapshot: () => {} },
  });
  fixture.handle(ws, 302, action(7, 100));
  fixture.event(ws, 1, 90, 1);
  assert.deepEqual(parseUpdate(last(packets, 322).b).counts, [1, 0, 0, 0, 0]);
  roll = 0.1;
  fixture.event(ws, 1, 90, 1);
  fixture.event(ws, 1, 90, 1);
  fixture.event(ws, 1, 90, 1);
  assert.deepEqual(parseUpdate(last(packets, 322).b).counts, [2, 2, 0, 0, 0]);
  grant(role, 23, 1);
  role.x = 41;
  role.y = 39;
  fixture.refresh(ws);
  assert.deepEqual(parseUpdate(last(packets, 322).b).counts, [2, 2, 1, 1, 0]);
  role.x = 10;
  role.y = 10;
  fixture.handle(ws, 304, action(7, 100));
  assert.ok(role.tasks.active[100]);
  fixture.event(ws, 53, 77, 1);
  assert.equal(parseUpdate(last(packets, 322).b).state, 2);
  fixture.handle(ws, 304, action(7, 100));
  assert.equal(role.copper, 10);
  // Collected quest items are taken, bought ones stay.
  assert.deepEqual(
    role.inventory.slots.map((item) => item.id),
    [23],
  );
});
test('daily quests reopen after local midnight; one-off quests never do', () => {
  let clock = new Date(2026, 0, 1, 12).getTime();
  const packets = [],
    ws = { ready: true, role: { level: 5, party: 1, scene: 1, x: 10, y: 10, copper: 0 } };
  const fixture = create({
    now: () => clock,
    definitions: [
      { ...base, objectives: [], repeat: 'daily' },
      { ...base, id: 101, objectives: [] },
    ],
    send: (ws, id, callback) => {
      const writer = new Writer();
      callback(writer);
      packets.push({ id, b: writer.bytes() });
    },
    save: () => {},
    scenes: new Map([[1, { npcs: [npc] }]]),
    reward: (role, entry, current) => {
      role.copper += current;
    },
    onChange: () => {},
    inventory: { grant: () => true, snapshot: () => {} },
  });
  for (const id of [100, 101]) {
    fixture.handle(ws, 302, action(7, id));
    fixture.handle(ws, 304, action(7, id));
  }
  assert.equal(ws.role.copper, 20);
  fixture.handle(ws, 302, action(7, 100));
  assert.equal(ws.role.tasks.active[100], undefined);
  clock += 24 * 3600e3;
  fixture.handle(ws, 302, action(7, 100));
  fixture.handle(ws, 304, action(7, 100));
  fixture.handle(ws, 302, action(7, 101));
  assert.equal(ws.role.copper, 30);
  assert.equal(ws.role.tasks.active[101], undefined);
});
test('sync drops quests the client still shows after an admin clear', () => {
  const { t: time, ws, packets } = setup([{ ...base, level: 1 }]);
  time.login(ws);
  time.handle(ws, 302, action(7, 100));
  ws.role.tasks = { active: {}, completed: { 100: 1 } };
  packets.length = 0;
  time.sync(ws);
  assert.deepEqual(
    packets.filter((packet) => packet.id === 322).map((packet) => parseUpdate(packet.b)),
    [{ id: 100, state: 3, counts: [0] }],
  );
});
