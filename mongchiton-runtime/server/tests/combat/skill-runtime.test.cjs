const { test } = require('node:test'),
  assert = require('node:assert/strict');
const { Effects } = require('../../src/combat/effects.cjs');
const { SkillRuntime, rules } = require('../../src/combat/skill-runtime.cjs');
const definitions = new Map(
  require('../../data/combat/skills.json').map((definition) => [definition.id, definition]),
);
function setup() {
  let now = 1000;
  const callbacks = [],
    packets = [],
    pulses = [];
  const effects = new Effects({
    world: { observers: () => ['a', 'b'] },
    send: (peer, id) => packets.push({ p: peer, id }),
    now: () => now,
    schedule: (callback) => {
      callbacks.push(callback);
      return callbacks.length;
    },
    cancel: () => {},
    onPulse: (target, entry, elapsed) => pulses.push(elapsed),
  });
  const runtime = new SkillRuntime({ effects, definitions, now: () => now, random: () => 0 });
  return { effects, runtime, callbacks, packets, pulses, time: (count) => (now = count) };
}
test('all eight utility states apply, resistance prevents them, and cleanse grants immunity', () => {
  const fixture = setup(),
    target = { id: 2, x: 0, y: 0 },
    caster = { id: 1, party: 1, combat: {}, known: {} };
  try {
    for (const id of [52002, 52003, 52004, 52005, 53019, 53021, 53023, 53025]) {
      caster.known[id] = { level: 100 };
      assert.equal(fixture.runtime.direct(caster, target, id), true);
      assert.ok(fixture.effects.has(target, id));
    }
    const resistant = {
      id: 3,
      x: 0,
      y: 0,
      peer: { role: { combat: {}, known: { 53014: { level: 100 } } } },
    };
    fixture.runtime.direct(caster, resistant, 52002);
    assert.equal(fixture.effects.has(resistant, 52002), false);
    fixture.effects.remove(target, 52003);
    fixture.runtime.emit(caster, target, 90001, { duration: 1000 });
    fixture.runtime.direct(caster, target, 52003);
    assert.equal(fixture.effects.has(target, 52003), false);
  } finally {
    fixture.effects.close();
  }
});
test('poison is one stream, prorates short duration, refresh cannot duplicate or lose elapsed damage', () => {
  const fixture = setup(),
    target = { id: 2, x: 0, y: 0 },
    caster = { id: 1, party: 1, combat: {}, known: { 53012: { level: 50 } } };
  try {
    fixture.runtime.onHit(caster, target, definitions.get(51013));
    assert.ok(fixture.effects.has(target, 53012));
    fixture.time(1500);
    fixture.runtime.onHit(caster, target, definitions.get(51013));
    assert.deepEqual(fixture.pulses, [500]);
    assert.equal(fixture.effects.timers.size, 1);
    fixture.time(2000);
    fixture.callbacks[0]();
    assert.deepEqual(fixture.pulses, [500]);
    fixture.callbacks.at(-1)();
    assert.deepEqual(fixture.pulses, [500, 500]);
    const entry = fixture.effects.state(target)[53012];
    entry.until = 2100;
    fixture.time(2100);
    fixture.callbacks.at(-1)();
    assert.deepEqual(fixture.pulses, [500, 500, 100]);
    assert.equal(fixture.effects.has(target, 53012), false);
  } finally {
    fixture.effects.close();
  }
});
test('blind and meridian suppression have real durations/cooldowns; extra strike never recurses', () => {
  const fixture = setup(),
    target = { id: 2, x: 0, y: 0 },
    caster = {
      id: 1,
      party: 1,
      combat: {},
      known: { 58003: { level: 1 }, 58004: { level: 1 }, 58006: { level: 1 } },
    };
  try {
    assert.equal(fixture.runtime.onHit(caster, target, definitions.get(51011)), true);
    assert.equal(fixture.effects.state(target)[58006].status, 5);
    assert.ok(fixture.effects.has(target, 58004));
    const old = fixture.effects.state(target)[58006];
    fixture.time(2000);
    fixture.runtime.onHit(caster, target, definitions.get(51011));
    assert.equal(fixture.effects.state(target)[58006], old);
    assert.equal(caster.combat.procs[58006], 61000);
    fixture.time(9000);
    fixture.callbacks[0]();
    fixture.callbacks[1]();
    assert.equal(fixture.effects.has(target, 58006), false);
  } finally {
    fixture.effects.close();
  }
});
test('critical and transfer validate resistance and eligible targets; rule set covers all definitions', () => {
  const fixture = setup(),
    caster = { party: 1, known: { 53008: { level: 50 } } };
  assert.equal(fixture.runtime.beforeHit(caster, {}, definitions.get(51011)), 2);
  assert.equal(
    fixture.runtime.beforeHit(
      caster,
      { peer: { role: { known: { 53009: { level: 50 } } } } },
      definitions.get(51011),
    ),
    1,
  );
  assert.equal(fixture.runtime.redirect({ known: { 58005: { level: 1 } } }, [], 100), null);
  assert.equal(
    fixture.runtime.redirect(
      { known: { 58005: { level: 1 } } },
      [{ validEnemy: true, distance: 11, alive: true }],
      100,
    ),
    null,
  );
  assert.equal(
    fixture.runtime.redirect(
      { known: { 58005: { level: 1 } } },
      [{ validEnemy: true, distance: 10, alive: true }],
      100,
    ).damage,
    100,
  );
  assert.equal(rules.size, definitions.size);
});
test('silence and stamina seal only block their own action and expire normally', () => {
  const fixture = setup(),
    target = { id: 2, x: 0, y: 0 },
    caster = {};
  try {
    fixture.runtime.emit(caster, target, 52002);
    assert.equal(fixture.effects.permits(target, 'cast'), false);
    assert.equal(fixture.effects.permits(target, 'walk'), true);
    assert.equal(fixture.effects.permits(target, 'jump'), true);
    fixture.runtime.emit(caster, target, 52003);
    assert.equal(fixture.effects.permits(target, 'jump'), false);
    fixture.time(4000);
    assert.equal(fixture.effects.permits(target, 'cast'), true);
    assert.equal(fixture.effects.permits(target, 'jump'), true);
  } finally {
    fixture.effects.close();
  }
});
