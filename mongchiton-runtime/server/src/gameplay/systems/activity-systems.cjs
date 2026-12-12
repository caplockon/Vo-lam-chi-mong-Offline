// Builds arena, Hoa Sơn, economy, dungeons, the activity panel and the gear systems beside them.
const { reward } = require('../character/progression.cjs');
const { writeAttack } = require('../../combat/attack-packet.cjs');

function createActivitySystems({
  send,
  clients,
  save,
  world,
  collision,
  roles,
  scenes,
  transfer,
  dummies,
  game,
}) {
  const arena = require('../activities/arena.cjs')({
    send,
    clients,
    roles,
    save,
    writeItem: game.inventory.writeItem,
    snapshot: game.inventory.snapshot,
    self: game.self,
    sheet: game.sheet,
    resources: game.resources,
    transfer: (ws, scene) => transfer?.(ws, scene),
    // Solo play (data/social/solo-rules.json `arena`, LOCAL): bot opponents fought through the normal cast path.
    bots: game.solo.rules.arena,
    isStandIn: game.solo.isStandIn,
    world,
    collision,
    stats: game.stats,
    appearance: require('../character/appearance.cjs'),
    place: (scene) => {
      if (!dummies.has(scene)) dummies.set(scene, new Map());
      return dummies.get(scene);
    },
    hurt: (ws, amount, by) => {
      const before = game.currentHp(ws.role),
        hp = Math.max(0, before - amount);
      ws.role.combat.hp = hp;
      ws.role.combat.inCombatUntil = Date.now() + 10000;
      for (const peer of world.observers(ws.entity)) {
        send(peer, 109, (writer) =>
          writeAttack(writer, {
            attacker: by.id,
            target: ws.role.id,
            skill: 50000,
            dmg: before - hp,
            hp,
          }),
        );
        send(peer, 110, (writer) => writer.u32(ws.role.id).i32(hp).i32(game.stats(ws.role).hp));
        if (hp === 0) send(peer, 111, (writer) => writer.u32(ws.role.id).u32(by.id));
      }
      if (hp === 0) {
        game.auto.stop(ws);
        game.meditation.stop(ws);
        game.death.died(ws, by);
      }
      game.self(ws);
      game.resources(ws);
      save();
      return hp === 0;
    },
    revive: (ws) => game.death.revive(ws, 0, true),
  });
  const huashan = require('../activities/huashan.cjs')({
    send,
    clients,
    roles,
    save,
    world,
    transfer: (ws, scene) => transfer?.(ws, scene),
    earn: (role, gain) => {
      const arenaRecord = arena.state(role);
      arenaRecord.pending.exp += gain.exp || 0;
      arenaRecord.pending.prestige += gain.prestige || 0;
    },
    hurt: (ws, amount) => {
      const max = game.stats(ws.role);
      ws.role.combat.hp = Math.max(0, game.currentHp(ws.role) - amount);
      for (const peer of world.observers(ws.entity))
        send(peer, 110, (writer) => writer.u32(ws.role.id).i32(ws.role.combat.hp).i32(max.hp));
      if (ws.role.combat.hp === 0) {
        game.auto.stop(ws);
        game.meditation.stop(ws);
        game.death.died(ws, { id: 0, name: 'Hỏa Pháo Chiến Trường' });
      }
      game.self(ws);
      game.resources(ws);
      save();
    },
    maxHp: (ws) => game.stats(ws.role).hp,
    grant: (role, id, count) => game.inventory.grant(role, id, count),
  });
  // Giao dịch, Phi Cáp Truyền Thư, bày bán: economy.cjs.
  const economy = require('../economy/economy.cjs')({
    send,
    clients,
    roles,
    save,
    inventory: game.inventory,
    refresh: (ws) => {
      game.self(ws);
      game.sheet(ws);
    },
  });
  const instances = require('../activities/instances.cjs')({
    send,
    clients,
    save,
    world,
    scenes,
    collision,
    team: (ws) => game.social.team(ws),
    actors: (key) => dummies.get(key),
    alive: (ws) => game.currentHp(ws.role) > 0,
    stop: (ws) => {
      game.meditation.stop(ws);
      game.auto.stop(ws);
      game.jump.stop(ws);
    },
    reward: (role, exp, copper) => reward(role, exp, copper),
    drop: (key) => {
      for (const actor of dummies.get(key)?.values() || []) {
        game.effects.clear(actor.entity);
        world.remove(actor.entity);
      }
      dummies.delete(key);
      game.monsterAI.forget(key);
    },
  });
  const activity = require('../activities/activity.cjs')({
    send,
    clients,
    collision,
    actors: (key) => dummies.get(key),
  });
  // Hiệu ứng bay (newer build 29ee050459b0, fresh pair C 0xc9e / S 0xc9f). Dormant for the mirrored
  // build 7c1bebf98598, which has no such panel. See docs/BUILD-29ee050459b0.md.
  const flying = require('../newer-build/flying-effects.cjs')({ send, save });
  // Hộ Thân Phù, Yến tiệc, Thẻ may mắn — read out of the client; see docs/PROTOCOL-HO-PHU.md,
  // docs/PROTOCOL-YEN-TIEC.md, docs/PROTOCOL-THE-MAY-MAN.md.
  const amulet = require('../equipment/amulet.cjs')({
    send,
    save,
    inventory: game.inventory,
    onChange: game.refreshAll,
  });
  const feast = require('../social/feast.cjs')({
    send,
    save,
    roles,
    wedding: game.wedding,
    reward,
    onChange: (ws) => {
      game.sheet(ws);
      game.self(ws);
    },
    onZhenqi: (ws) => game.meridian.qi(ws),
  });
  const luckycard = require('../equipment/lucky-card.cjs')({
    send,
    save,
    inventory: game.inventory,
    onChange: (ws) => game.inventory.snapshot(ws),
  });
  // Sóc Báu / Tầm bảo: Thông Lam/Lục/Tím open the panel (squirrel-treasure.cjs).
  const squirrel = require('../activities/squirrel-treasure.cjs')({
    send,
    save,
    inventory: game.inventory,
  });
  // Rèn trang bị: cường hóa / khảm ngọc / tẩy luyện / thiên sinh / thăng cấp on an equipped item.
  // Mutates the instance record (stars/gems/opts/innate/ascend); bonuses() reaches combat via stats().
  const equipUpgrade = require('../equipment/equip-upgrade.cjs')({
    send,
    save,
    inventory: game.inventory,
    self: game.self,
    sheet: game.sheet,
    resources: game.resources,
    onZhenqi: (ws) => game.meridian.qi(ws), // Hợp thành bảo thạch spends chân khí
  });
  // Ghép NL & bí kíp at Lôi Đại Thiết: fragments into manuals, mount skill books and formations.
  const fragmentMerge = require('../items/fragment-merge.cjs')({
    send,
    save,
    inventory: game.inventory,
    onZhenqi: (ws) => game.meridian.qi(ws),
  });
  // Trang bị tổ hợp: S1214 counts for the character panel's combination list; stats() applies the effects.
  const equipSets = require('../equipment/equip-sets.cjs')({ send });

  return {
    arena,
    huashan,
    economy,
    instances,
    activity,
    flying,
    amulet,
    feast,
    luckycard,
    squirrel,
    equipUpgrade,
    fragmentMerge,
    equipSets,
  };
}

module.exports = { createActivitySystems };
