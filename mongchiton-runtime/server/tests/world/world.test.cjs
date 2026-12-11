const { test } = require('node:test');
const assert = require('node:assert/strict');
const { World } = require('../../src/world/world.cjs');
test('AOI enter/leave, late join, shared monster, scene isolation and removal', () => {
  const events = [];
  const world = new World({
    cellSize: 10,
    radius: 1,
    enter: (peer, entry) => events.push(['enter', peer, entry.id]),
    leave: (peer, entry) => events.push(['leave', peer, entry.id]),
  });
  const monster = { id: 500001, scene: 1, x: 10, y: 10 };
  const first = { id: 1, scene: 1, x: 10, y: 10, peer: 'a' },
    body = { id: 2, scene: 1, x: 12, y: 10, peer: 'b' };
  world.add(monster);
  world.add(first);
  world.add(body);
  assert.deepEqual(new Set(world.observers(monster)), new Set(['a', 'b']));
  assert.equal(world.instance(1).entities.get(500001), monster);
  world.move(body, 100, 100);
  assert.deepEqual(world.observers(monster), ['a']);
  assert.ok(events.some((event) => event.join() === 'leave,a,2'));
  assert.ok(events.some((event) => event.join() === 'leave,b,500001'));
  const current = { id: 3, scene: 2, x: 10, y: 10, peer: 'c' };
  world.add(current);
  assert.equal(world.observers(monster).includes('c'), false);
  world.move(body, 12, 10);
  assert.deepEqual(new Set(world.observers(monster)), new Set(['a', 'b']));
  events.length = 0;
  world.remove(body);
  world.remove(body);
  assert.equal(events.filter((event) => event.join() === 'leave,a,2').length, 1);
  assert.throws(() => world.add(monster));
  world.remove(current);
  assert.equal(world.instances.has(2), false);
});
test('a private entity is shown to its one owner observer only (quest-spawns.cjs)', () => {
  const events = [];
  const world = new World({
    cellSize: 10,
    radius: 1,
    enter: (peer, entry) => events.push(['enter', peer, entry.id]),
    leave: (peer, entry) => events.push(['leave', peer, entry.id]),
  });
  const first = { id: 1, scene: 1, x: 10, y: 10, peer: 'a' },
    body = { id: 2, scene: 1, x: 11, y: 10, peer: 'b' };
  world.add(first);
  world.add(body);
  const secret = { id: 9001, scene: 1, x: 10, y: 10, private: first }; // private to observer a
  world.add(secret);
  // Only a sees the private entity; b never gets it in its visible set.
  assert.deepEqual(world.observers(secret), ['a']);
  assert.equal(first.visible.has(secret), true);
  assert.equal(body.visible.has(secret), false);
  assert.ok(events.some((event) => event.join() === 'enter,a,9001'));
  assert.ok(!events.some((event) => event.join() === 'enter,b,9001'));
});
