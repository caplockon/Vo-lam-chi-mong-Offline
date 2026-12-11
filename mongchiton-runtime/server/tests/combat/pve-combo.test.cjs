const { test } = require('node:test'),
  assert = require('node:assert/strict');
const { createCombo, WINDOW_MS } = require('../../src/combat/pve-combo.cjs');
const { Writer } = require('../../src/network/codec.cjs');
test('PVE combo wire includes count, timer and victims; chains, expires, resets on scene/death', () => {
  let time = 1000;
  const packets = [];
  const combo = createCombo({
    now: () => time,
    send: (ws, id, callback) => {
      const writer = new Writer();
      callback(writer);
      packets.push({ ws, id, b: writer.bytes() });
    },
  });
  const first = { role: { scene: 20001, combat: { hp: 100 } } },
    body = { role: { scene: 20001 } };
  combo.kill(first, 123);
  let packet = packets.at(-1);
  assert.equal(packet.id, 0x94c);
  assert.equal(packet.b.length, 19);
  assert.equal(packet.b.readUInt32BE(), 1);
  assert.equal(packet.b.readUInt32BE(5), WINDOW_MS);
  assert.equal(packet.b.readUInt32BE(9), WINDOW_MS);
  assert.deepEqual([...packet.b.subarray(13, 15)], [1, 1]);
  assert.equal(packet.b.readUInt32BE(15), 123);
  time += 9000;
  combo.kill(first, 124);
  assert.equal(first.pveCombo.count, 2);
  assert.equal(first.role.pveBestCombo, 2);
  combo.kill(body, 125);
  assert.equal(body.pveCombo.count, 1);
  assert.equal(first.pveCombo.count, 2);
  time += WINDOW_MS;
  combo.tick(first);
  assert.equal(first.pveCombo, undefined);
  packet = packets.at(-1);
  assert.equal(packet.b.length, 15);
  assert.equal(packet.b.readUInt32BE(), 0);
  assert.equal(packet.b.readUInt32BE(9), 0);
  combo.kill(first, 126);
  assert.equal(first.pveCombo.count, 1);
  assert.equal(first.role.pveBestCombo, 2);
  first.role.scene = 20003;
  combo.tick(first);
  assert.equal(first.pveCombo, undefined);
  combo.kill(first, 127);
  first.role.combat.hp = 0;
  combo.tick(first);
  assert.equal(first.pveCombo, undefined);
});

test('real kills count once for the killer; dummy/guards do not count; DOT kills also count', (time) => {
  time.mock.timers.enable({ apis: ['setTimeout'] });
  const { World } = require('../../src/world/world.cjs');
  const world = new World({ enter: () => {}, leave: () => {} }),
    packets = [];
  const ws = { ready: true, role: { id: 1, level: 10, party: 1, scene: 20001, x: 90, y: 94 } },
    other = { ready: true, role: { id: 2, scene: 20001 } };
  const game = require('../../src/gameplay/gameplay.cjs')({
    send: (peer, id, callback) => {
      const writer = new Writer();
      callback(writer);
      packets.push({ peer, id, b: writer.bytes() });
    },
    world,
    clients: new Set([ws, other]),
    save: () => {},
  });
  try {
    game.init(ws.role);
    ws.entity = { id: 1, peer: ws, scene: 20001, x: 90, y: 94 };
    world.add(ws.entity);
    game.dummy(ws);
    const entity = world.instance(20001).entities.get(500001),
      actor = entity.actor,
      cmd = Buffer.alloc(4);
    cmd.writeUInt32BE(actor.id);
    actor.hp = actor.maxHp = 1;
    game.handle(ws, 6, cmd);
    assert.equal(ws.pveCombo, undefined, 'training dummy is excluded');
    time.mock.timers.tick(5000);
    actor.exp = 10;
    actor.copper = 1;
    ws.role.combat.castUntil = 0;
    ws.role.combat.cooldowns = {};
    game.handle(ws, 6, cmd);
    assert.equal(ws.pveCombo.count, 1);
    game.handle(ws, 6, cmd);
    assert.equal(ws.pveCombo.count, 1);
    assert.equal(
      packets.filter((packet) => packet.id === 0x94c && packet.peer === other).length,
      0,
    );
    time.mock.timers.tick(5000);
    let clock = 1000,
      callbacks = [];
    game.effects.now = () => clock;
    game.effects.schedule = (callback) => {
      callbacks.push(callback);
      return 1;
    };
    game.effects.cancel = () => {};
    game.effects.apply(entity, {
      id: 53012,
      icon: 1,
      name: 'Poison',
      desc: '',
      duration: 2000,
      tickMs: 1000,
      perSecond: 1,
      sourceId: 1,
    });
    clock += 1000;
    callbacks.at(-1)();
    assert.equal(actor.hp, 0);
    assert.equal(ws.pveCombo.count, 2, 'poison kill uses same authoritative death handler');
    time.mock.timers.tick(5000);
    actor.cfgId = 1000;
    actor.hp = actor.maxHp = 100000;
    ws.pveCombo = { count: 9, scene: 20001, until: Date.now() + WINDOW_MS };
    ws.role.combat.castUntil = 0;
    ws.role.combat.cooldowns = {};
    game.handle(ws, 6, cmd);
    assert.equal(actor.hp, 0, 'the tenth-kill finisher applies to actual combat damage');
    assert.equal(ws.pveCombo.count, 10);
  } finally {
    game.effects.close();
    game.jump.close();
  }
});

test('tenth combo finishes normal mobs, excludes bosses and clears aura on expiry', () => {
  let time = 1000,
    changes = 0;
  const combo = createCombo({
    now: () => time,
    send() {},
    changed() {
      changes++;
    },
  });
  const ws = { role: { scene: 20001, combat: { hp: 100 } } };
  const mob = { cfgId: 1000, exp: 10, hp: 10000 };
  for (let index = 0; index < 9; index++) combo.kill(ws, index + 1);
  assert.equal(ws.pveCombo.count, 9);
  assert.equal(changes, 1);
  assert.equal(combo.damage(ws, mob, 25), 10000);
  assert.equal(combo.damage(ws, { ...mob, boss: true }, 25), 25);
  assert.equal(combo.damage(ws, { ...mob, cfgId: 2456 }, 25), 25);
  assert.equal(combo.damage(ws, { ...mob, cfgId: 0 }, 25), 25);
  assert.equal(combo.damage(ws, mob, 0), 0);
  combo.kill(ws, 10);
  assert.equal(ws.pveCombo.count, 10);
  assert.equal(combo.damage(ws, mob, 25), 25);
  time += WINDOW_MS;
  combo.tick(ws);
  assert.equal(ws.role.pveComboUntil, undefined);
  assert.equal(changes, 2);
  assert.equal(combo.damage(ws, mob, 25), 25);
});

test('combo ground aura preserves existing appearance and disappears after reset', () => {
  const appearance = require('../../src/gameplay/character/appearance.cjs');
  const result = { pveComboUntil: Date.now() + 10000 };
  assert.deepEqual(
    appearance.entries(result).filter((entry) => entry.kind === 6),
    [{ kind: 6, avatar: 2882 }],
  );
  result.look = [{ kind: 6, avatar: 1234 }];
  assert.deepEqual(
    appearance.entries(result).filter((entry) => entry.kind === 6),
    [{ kind: 6, avatar: 1234 }],
  );
  delete result.look;
  delete result.pveComboUntil;
  assert.equal(
    appearance.entries(result).some((entry) => entry.kind === 6),
    false,
  );
});
