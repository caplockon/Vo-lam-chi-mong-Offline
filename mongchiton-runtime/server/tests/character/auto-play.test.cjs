const { test } = require('node:test'),
  assert = require('node:assert/strict');
const { Writer } = require('../../src/network/codec.cjs');
const {
  createAuto,
  defaults,
  writeConfig,
  readConfig,
  configSize,
} = require('../../src/gameplay/character/auto-play.cjs');
function setup() {
  let time = 1000,
    saved = 0,
    packets = [],
    casts = [];
  const ws = {
    ready: true,
    readyState: 1,
    role: {
      scene: 20001,
      x: 85,
      y: 92,
      party: 1,
      known: { 51011: { slot: 1 }, 50000: { slot: 2 } },
    },
  };
  const target = { id: 500001, x: 91, y: 94, hp: 2000000000 };
  const auto = createAuto({
    send: (ws, id, callback) => {
      let writer = new Writer();
      callback(writer);
      packets.push({ id, b: writer.bytes() });
    },
    save: () => saved++,
    definitions: require('../../data/combat/skills.json'),
    targets: () => [target],
    cast: (...args) => casts.push(args),
    mana: () => 500,
    now: () => time,
  });
  return {
    a: auto,
    ws,
    target,
    packets,
    casts,
    advance: (count) => (time += count),
    saved: () => saved,
  };
}
test('auto config matches client wire fields and persists settings/sliders', () => {
  let fixture = setup(),
    current = defaults();
  current.charSkill = 51011;
  let writer = new Writer();
  writeConfig(writer, current);
  assert.equal(writer.bytes().length, configSize);
  assert.deepEqual(readConfig(writer.bytes()), current);
  assert.throws(() => readConfig(Buffer.alloc(1)));
  fixture.a.handle(fixture.ws, 1120, writer.bytes());
  assert.equal(fixture.saved(), 1);
  assert.equal(fixture.ws.role.autoConfig.charSkill, 51011);
  assert.equal(fixture.packets.at(-1).id, 1132);
  assert.equal(fixture.packets.at(-1).b[0], 0);
  fixture.a.handle(fixture.ws, 1122, Buffer.from([90, 70, 50]));
  assert.equal(fixture.ws.role.autoConfig.hpCount, 90);
  assert.equal(fixture.packets.at(-1).b[0], 1);
});
test('auto selects target, asks original client to walk, casts repeatedly and stops', () => {
  let fixture = setup();
  fixture.a.handle(fixture.ws, 1121, Buffer.from([1]));
  assert.equal(fixture.packets[0].id, 1131);
  fixture.a.tick(fixture.ws);
  assert.ok(
    fixture.packets.some(
      (packet) => packet.id === 1134 && packet.b.readUInt32BE() === fixture.target.id,
    ),
  );
  assert.ok(fixture.packets.some((packet) => packet.id === 1135));
  assert.equal(fixture.casts.length, 0);
  fixture.ws.role.x = 88;
  fixture.ws.role.y = 94;
  fixture.advance(2000);
  fixture.a.tick(fixture.ws);
  assert.equal(fixture.casts.length, 1);
  assert.equal(fixture.casts[0][2].readInt32BE(), 51011);
  fixture.advance(1000);
  fixture.a.tick(fixture.ws);
  assert.equal(fixture.casts.length, 2);
  fixture.a.handle(fixture.ws, 1121, Buffer.from([0]));
  fixture.advance(1000);
  fixture.a.tick(fixture.ws);
  assert.equal(fixture.casts.length, 2);
  assert.equal(fixture.ws.auto, null);
});
test('auto honors single skill, range, pause/resume, expiry and scene change', () => {
  let fixture = setup();
  fixture.ws.role.autoConfig = { ...defaults(), charSkill: 51011, afkRangeCount: 2 };
  fixture.a.handle(fixture.ws, 1121, Buffer.from([1]));
  fixture.a.tick(fixture.ws);
  assert.equal(fixture.casts.length, 0);
  assert.equal(fixture.packets.filter((packet) => packet.id === 1135).length, 0);
  fixture.ws.role.autoConfig.afkRangeCount = 20;
  fixture.a.handle(fixture.ws, 1121, Buffer.from([2]));
  fixture.a.tick(fixture.ws);
  assert.equal(fixture.packets.filter((packet) => packet.id === 1135).length, 0);
  fixture.a.handle(fixture.ws, 1121, Buffer.from([1]));
  fixture.ws.role.x = 89;
  fixture.ws.role.y = 94;
  fixture.a.tick(fixture.ws);
  assert.equal(fixture.casts[0][2].readInt32BE(), 51011);
  fixture.advance(3600001);
  fixture.a.tick(fixture.ws);
  assert.equal(fixture.ws.auto, null);
  fixture.a.handle(fixture.ws, 1121, Buffer.from([1]));
  fixture.ws.role.scene = 20002;
  fixture.a.tick(fixture.ws);
  assert.equal(fixture.ws.auto, null);
});
test('guild area skill is selectable; passive and foreign-faction skills are rejected', () => {
  const fixture = setup();
  fixture.ws.role.known[53021] = { level: 1, slot: 3 };
  let current = { ...defaults(), charSkill: 53021 };
  let writer = new Writer();
  writeConfig(writer, current);
  fixture.a.handle(fixture.ws, 1120, writer.bytes());
  assert.equal(fixture.ws.role.autoConfig.charSkill, 53021);
  fixture.ws.role.x = 89;
  fixture.ws.role.y = 94;
  fixture.a.handle(fixture.ws, 1121, Buffer.from([1]));
  fixture.a.tick(fixture.ws);
  assert.equal(fixture.casts[0][2].readInt32BE(), 53021);
  for (const id of [53020, 51021]) {
    fixture.ws.role.known[id] = { level: 1, slot: 0 };
    writer = new Writer();
    writeConfig(writer, { ...current, charSkill: id });
    fixture.a.handle(fixture.ws, 1120, writer.bytes());
    assert.equal(fixture.ws.role.autoConfig.charSkill, 53021);
  }
});
test('support checkbox casts on self, waits for buff expiry and skips healing at full HP', () => {
  const fixture = setup();
  fixture.ws.role.id = 100001;
  fixture.ws.role.x = 89;
  fixture.ws.role.y = 94;
  fixture.ws.role.known[52008] = { level: 1, slot: 0 };
  fixture.ws.role.known[52006] = { level: 1, slot: 0 };
  fixture.ws.role.autoConfig = {
    ...defaults(),
    isAutoUseZhanYiJiAng: 1,
    isAutoUseGeKongDuQi: 1,
  };
  fixture.a.handle(fixture.ws, 1121, Buffer.from([1]));
  fixture.a.tick(fixture.ws);
  assert.equal(fixture.casts[0][2].readInt32BE(), 52008);
  assert.equal(fixture.casts[0][2].readUInt32BE(4), 100001);
  fixture.ws.role.combat = { buffs: { 52008: { until: 10000 } } };
  fixture.advance(1000);
  fixture.a.tick(fixture.ws);
  assert.equal(fixture.casts[1][2].readInt32BE(), 51011);
  fixture.advance(10000);
  fixture.a.tick(fixture.ws);
  assert.equal(fixture.casts[2][2].readInt32BE(), 52008);
});
test('guild auto resumes exactly when cooldown ends, without 250ms polling delay', () => {
  const fixture = setup();
  fixture.ws.role.known[53021] = { level: 1, slot: 3 };
  fixture.ws.role.attackSpeedBonus = 2000;
  fixture.ws.role.autoConfig = { ...defaults(), charSkill: 53021 };
  fixture.ws.role.x = 89;
  fixture.ws.role.y = 94;
  fixture.a.handle(fixture.ws, 1121, Buffer.from([1]));
  fixture.a.tick(fixture.ws);
  assert.equal(fixture.casts.length, 1);
  fixture.ws.role.combat = { cooldowns: { 53021: 1860 }, castUntil: 1283 };
  fixture.advance(300);
  fixture.a.tick(fixture.ws);
  fixture.advance(559);
  fixture.a.tick(fixture.ws);
  assert.equal(fixture.casts.length, 1);
  fixture.advance(1);
  fixture.a.tick(fixture.ws);
  assert.equal(fixture.casts.length, 2);
});
test('auto casts as soon as it enters range, before estimated walking timeout', () => {
  const fixture = setup();
  fixture.ws.role.autoConfig = { ...defaults(), charSkill: 51011 };
  fixture.a.handle(fixture.ws, 1121, Buffer.from([1]));
  fixture.a.tick(fixture.ws);
  assert.ok(fixture.ws.auto.moveUntil > 1050);
  fixture.ws.role.x = 89;
  fixture.ws.role.y = 94;
  fixture.advance(50);
  fixture.a.tick(fixture.ws);
  assert.equal(fixture.casts.length, 1);
  assert.equal(fixture.ws.auto.moveUntil, 0);
});
test('auto waits for current action to finish without attempting a rejected cast', () => {
  const fixture = setup();
  fixture.ws.role.x = 89;
  fixture.ws.role.y = 94;
  fixture.ws.role.combat = { castUntil: 1200 };
  fixture.a.handle(fixture.ws, 1121, Buffer.from([1]));
  fixture.a.tick(fixture.ws);
  assert.equal(fixture.casts.length, 0);
  fixture.advance(200);
  fixture.a.tick(fixture.ws);
  assert.equal(fixture.casts.length, 1);
});
