// Self-support skills (heals and buffs) and the automatic use of potions.
const timing = require('../../combat/timing.cjs');
const { support, learned } = require('../../combat/skill-rules.cjs');
const { byId } = require('./skill-catalog.cjs');
const itemBuffRules = require('../../combat/item-buffs.cjs');
const { level: skillLevel } = require('../../combat/skill-stats.cjs');

function createSupportCast({ send, save, world, game }) {
  function supply(ws, config) {
    const role = ws.role,
      max = game.stats(role);
    if (game.currentHp(role) <= 0 || game.effects.blocked(ws.entity)) return;
    const plans = [
      [
        'hp',
        'isSupplyHP',
        'hpCount',
        'hpType',
        [
          [900001, 300],
          [2014, 30000],
        ],
      ],
      [
        'mp',
        'isSupplyMP',
        'mpCount',
        'mpType',
        [
          [900002, 150],
          [2015, 30000],
        ],
      ],
      ['pp', 'isSupplySP', 'spCount', 'spType', [[2016, 1000]]],
    ];
    for (const [key, flag, threshold, order, choices] of plans) {
      const current =
        key === 'hp' ? game.currentHp(role) : key === 'mp' ? game.mana(ws) : game.jump.pp(ws);
      if (!config[flag] || !config[threshold] || current * 100 >= max[key] * config[threshold])
        continue;
      if (choices.some(([id]) => itemBuffRules.active(role, id))) continue;
      const ordered = [...choices].sort((left, right) =>
        config[order] === 1 ? left[1] - right[1] : right[1] - left[1],
      );
      const item = ordered
        .map(([id]) =>
          role.inventory.slots.find((item) => item.id === id && item.slot >= 100 && item.count > 0),
        )
        .find(Boolean);
      if (!item) continue;
      const packet = Buffer.alloc(10);
      packet.writeInt32BE(item.id);
      packet.writeInt16BE(item.slot, 4);
      packet.writeInt32BE(1, 6);
      game.inventory.handle(ws, 260, packet);
    }
  }

  function supportCast(ws, skill, target) {
    const role = ws.role,
      skillRow = byId.get(skill),
      rule = support[skill],
      now = Date.now();
    if (!learned(role, skillRow) || (target !== role.id && target !== 0)) return;
    if (skill === 6003) {
      game.notice(ws, 'Thủ Hộ cần phối ngẫu và hệ thống hồi sinh phối ngẫu; chưa thể kích hoạt.');
      return;
    }
    const cost = skill === 58001 ? 1000 : 10;
    const parameters = game.runtime.rule(skill)?.parameters || {};
    if (now < role.combat.castUntil || now < (role.combat.cooldowns[skill] || 0)) return;
    if (game.mana(ws) < cost) {
      game.notice(ws, 'Không đủ nội lực: kỹ năng cần ' + cost + ' NL.');
      return;
    }
    if (rule.kind === 'heal' && game.currentHp(role) >= game.stats(role).hp) return;
    role.combat.mp -= cost;
    role.combat.castUntil = now + timing.actionDelay(role);
    const cooldown = timing.cooldown(role, skillRow);
    role.combat.cooldowns[skill] = now + cooldown;
    if (rule.kind === 'heal')
      role.combat.hp = Math.min(
        game.stats(role).hp,
        game.currentHp(role) +
          Math.max(
            1,
            Math.floor(
              game.stats(role).hp *
                Math.min(1, skillLevel(role, skill) * (parameters.max_hp_ratio_per_level || 0)),
            ),
          ),
      );
    else {
      if (skill === 58002) role.combat.hp = game.currentHp(role);
      const duration =
        parameters.duration_ms ||
        Math.min(
          parameters.max_duration_ms || 120000,
          (parameters.duration_per_level_ms || 1000) * (skillLevel(role, skill) || 1),
        );
      role.combat.buffs[skill] = { until: now + duration };
      if (ws.entity)
        game.effects.apply(ws.entity, {
          id: skill,
          icon: skillRow.icon,
          name: skillRow.name,
          desc: skillRow.desc,
          duration,
          status: 0,
        });
    }
    for (const peer of world.observers(ws.entity))
      send(peer, 214, (writer) => writer.u32(role.id).i32(skill).u8(1).u32(role.id).u16(0));
    send(ws, 213, (writer) => writer.u8(1).i32(skill).u32(cooldown).u32(cooldown));
    send(ws, 212, (writer) => writer.i32(role.combat.mp).i32(game.stats(role).mp));
    send(ws, 112, (writer) => writer.u8(0).str('Đã dùng ' + skillRow.name));
    game.sheet(ws);
    game.self(ws);
    save();
  }

  return { supply, supportCast };
}

module.exports = { createSupportCast };
