// Builds guild, teams and friends, solo play, duels, PK and meditation.

function createSocialSystems({
  send,
  clients,
  save,
  world,
  collision,
  roles,
  scenes,
  createRole,
  where,
  game,
}) {
  const guild = require('../social/guild.cjs')({
    send,
    clients,
    roles,
    save,
    changed: (ws) => {
      game.self(ws);
      game.inventory.snapshot(ws);
    },
  });
  // Solo play: offline consent, stand-ins and arena bots. Every rule is in data/social/solo-rules.json (LOCAL).
  const solo = require('../social/solo-play.cjs')({
    clients,
    roles,
    save,
    createRole,
    init: (role) => game.init(role),
  });
  const social = require('../social/teams-and-friends.cjs')({
    send,
    clients,
    roles,
    save,
    scenes,
    stats: game.stats,
    solo,
  });
  // Tỷ võ (1v1 consent duel): server-driven, no real death (death-notice mode 3 then revive in place).
  const duel = require('../../combat/duel.cjs')({
    send,
    clients,
    world,
    save,
    notice: game.notice,
    hp: (role) => game.currentHp(role),
    maxHp: (role) => game.stats(role).hp,
    placeKey: (ws) => where(ws),
    revive: (ws) => game.death.revive(ws, 0, true),
    restore: (ws) => {
      const role = ws.role;
      role.combat.hp = game.stats(role).hp;
      role.combat.mp = game.stats(role).mp;
      delete role.combat.inCombatUntil;
      if (ws.entity)
        for (const peer of world.observers(ws.entity))
          send(peer, 110, (writer) =>
            writer.u32(role.id).i32(role.combat.hp).i32(game.stats(role).hp),
          );
      game.self(ws);
      game.resources(ws);
    },
  });
  const pvp = require('../../combat/pvp.cjs')({
    send,
    clients,
    world,
    scenes,
    roles,
    save,
    notice: game.notice,
    members: (id) => social.members(id),
    hp: (role) => game.currentHp(role),
    maxHp: (role) => game.stats(role).hp,
    locked: (ws) => game.arena.pkLocked(ws),
    def: (role) => game.stats(role).def,
    flying: (ws) => game.jump.flying(ws),
    duelOpp: (ws, id) => duel.isOpp(ws, id),
    duelMatch: (ws, peer) => duel.inMatch(ws, peer),
    onDuelDeath: (peer) => duel.onDeath(peer),
    arenaMatch: (ws, peer) => game.arena.inArena(ws) && game.arena.inArena(peer),
    died: (ws, killer, mode = 0) => {
      game.auto.stop(ws);
      meditation.stop(ws);
      game.death.died(ws, killer, mode);
      const by = [...clients].find((client) => client.ready && client.role?.id === killer.id);
      if (by && !game.arena.kill(by, ws)) game.huashan.kill(by, ws);
    },
    refresh: (ws) => {
      game.self(ws);
      game.resources(ws);
      game.sheet(ws);
    },
  });
  const meditation = require('../character/meditation.cjs')({
    send,
    world,
    auto: game.auto,
    notice: game.notice,
    allowed: (ws) =>
      game.currentHp(ws.role) > 0 &&
      !game.jump.flying(ws) &&
      !game.effects.blocked(ws.entity) &&
      !require('../mounts/mounts.cjs').ridden(ws.role) &&
      !(
        (collision?.maps?.get(ws.role.scene)?.cells[
          ws.role.y * collision.maps.get(ws.role.scene).w + ws.role.x
        ] || 0) & 8
      ),
  });

  return { guild, solo, social, duel, pvp, meditation };
}

module.exports = { createSocialSystems };
