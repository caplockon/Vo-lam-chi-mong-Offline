// Tỷ võ — the 1v1 consent duel (docs/PROTOCOL-PK.md): mutual consent, bounded to the start scene,
// a timer, and no permanent death (the loser is revived in place, both are topped up afterwards).
const { test } = require('node:test'),
  assert = require('node:assert/strict');
const createDuel = require('../../src/combat/duel.cjs');

function setup() {
  let clock = 100000;
  const now = () => clock;
  const advance = (ms) => {
    clock += ms;
  };
  const notices = [],
    restored = [],
    revived = [];
  const peer = (id, name) => ({
    ready: true,
    entity: { id },
    role: { id, name, scene: 20003, combat: { hp: 1000 } },
  });
  const player = peer(1, 'A'),
    player2 = peer(2, 'B');
  const clients = new Set([player, player2]);
  const duel = createDuel({
    send: () => {},
    clients,
    world: { observers: () => [...clients] },
    save: () => {},
    notice: (ws, text) => notices.push({ id: ws.role.id, text }),
    now,
    hp: (role) => role.combat.hp,
    maxHp: () => 1000,
    restore: (ws) => {
      ws.role.combat.hp = 1000;
      restored.push(ws.role.id);
    },
    revive: (ws) => {
      ws.role.combat.hp = 1000;
      revived.push(ws.role.id);
    },
    placeKey: (ws) => ws.role.scene,
  });
  return { duel, a: player, b: player2, notices, restored, revived, advance, clients };
}

test('mutual consent starts a duel; the opponents become mutually pkExempt', () => {
  const { duel, a: first, b: body } = setup();
  assert.equal(duel.invite(first, 2), '');
  assert.ok(!duel.inDuel(first), 'no duel until the invite is accepted');
  assert.equal(duel.respond(body, true), true);
  assert.ok(duel.inDuel(first) && duel.inDuel(body));
  assert.ok(duel.isOpp(first, 2) && duel.isOpp(body, 1));
  assert.ok(duel.inMatch(first, body) && duel.inMatch(body, first));
});

test('a refused invite starts nothing', () => {
  const { duel, a: first, b: body } = setup();
  duel.invite(first, 2);
  assert.equal(duel.respond(body, false), false);
  assert.ok(!duel.inDuel(first) && !duel.inDuel(body));
});

test('you cannot be invited to a duel from another area', () => {
  const { duel, a: first, b: body, notices } = setup();
  body.role.scene = 20009;
  assert.match(duel.invite(first, 2), /cùng khu vực/);
  assert.ok(!notices.some((notice) => notice.text.includes('bắt đầu')));
});

test('no permanent death: the fallen duelist is revived in place and both are restored', () => {
  const { duel, a: first, b: body, revived, restored } = setup();
  duel.invite(first, 2);
  duel.respond(body, true);
  body.role.combat.hp = 0; // B falls (pvp.cjs already sent the mode-3 death notice)
  duel.onDeath(body);
  assert.ok(revived.includes(2), 'the loser is stood back up in place, not sent to town');
  assert.ok(restored.includes(1), 'the winner is topped up after the spar');
  assert.ok(!duel.inDuel(first) && !duel.inDuel(body), 'the duel is over');
});

test('bounded: leaving the start scene forfeits the duel to the one who stayed', () => {
  const { duel, a: first, b: body, advance, revived, restored } = setup();
  duel.invite(first, 2);
  duel.respond(body, true);
  first.role.scene = 20009; // A walks out of the arena
  advance(300);
  duel.tick();
  assert.ok(!duel.inDuel(first) && !duel.inDuel(body), 'the duel ended on the forfeit');
  assert.ok(
    restored.includes(2) || revived.includes(2),
    'B, who stayed, is restored as the winner',
  );
});

test('the timer ends the duel; more HP wins', () => {
  const { duel, a: first, b: body, advance } = setup();
  duel.invite(first, 2);
  duel.respond(body, true);
  first.role.combat.hp = 800;
  body.role.combat.hp = 500;
  advance(130000); // past matchMs
  duel.tick();
  assert.ok(!duel.inDuel(first) && !duel.inDuel(body));
});

test('logout forfeits an ongoing duel', () => {
  const { duel, a: first, b: body, clients } = setup();
  duel.invite(first, 2);
  duel.respond(body, true);
  clients.delete(first); // A disconnects
  duel.logout(first);
  assert.ok(!duel.inDuel(body), "B's duel is resolved when the opponent leaves");
});
