// Attack casts (C200) and plain attacks (C6): validation, cost, and the hits on each victim.
const { selectTargets } = require('../../combat/targets.cjs');
const timing = require('../../combat/timing.cjs');
const { support, attackSkill, learned } = require('../../combat/skill-rules.cjs');
const {
  PLAIN_ATTACK,
  STANCE_IMMUNITY,
  ACUPOINT_PROC,
  DAMAGING_UTILITY_SKILLS,
  byId,
  chuongMp,
} = require('./skill-catalog.cjs');
const { acupoint } = require('../../combat/effects.cjs');
const { drainAmount, level: skillLevel } = require('../../combat/skill-stats.cjs');
const { writeAttack } = require('../../combat/attack-packet.cjs');

function createCasting({ send, save, world, dummies, where, game }) {
  // C200 cast / C6 plain attack. Returns true: both packets belong here whatever the outcome.
  function handleCast(ws, id, body) {
    if (!ws.ready) return true;
    // C6 Attack: main.js sends u32 target (4 B); the fallback attack in chunk-RULH24N7.js sends
    // u32 target + u16 0 (6 B). Both carry the target first; the trailing u16 is ignored.
    if (id === 200 ? body.length !== 8 : body.length !== 4 && body.length !== 6)
      throw Error('cast length');
    const role = ws.role;
    const skill = id === 200 ? body.readInt32BE() : PLAIN_ATTACK;
    const target = body.readUInt32BE(id === 200 ? 4 : 0);
    const actor = castTarget(ws, target);
    const definition = byId.get(skill);
    if (actor && !actor.player) ws.mountTarget = actor.id;
    if (skill === STANCE_IMMUNITY && learned(role, definition)) {
      castStanceImmunity(ws, definition);
      return true;
    }
    if ([6004].includes(skill) && learned(role, definition)) {
      game.notice(ws, 'Kỹ năng cần dữ liệu phối ngẫu đã xác minh.');
      return true;
    }
    if (support[skill]) {
      game.supportCast(ws, skill, target);
      return true;
    }
    if (!canAttack(ws, definition, actor, target)) return true;
    const victims = selectTargets(role, actor, definition, [
      ...(dummies.get(where(ws))?.values() || []),
      ...game.pvp.candidates(ws),
    ]);
    if (!victims.length) {
      game.notice(ws, 'Không có mục tiêu trong phạm vi chiêu.');
      return true;
    }
    if (!payForCast(ws, skill, definition)) return true;
    showCast(ws, skill, victims);
    // Giáng Long tổ hợp: the skills in its open slots ride a cast of the learned chưởng.
    const mix = game.gl18.mix(role, skill);
    const attack = {
      skill,
      definition,
      mix,
      drains: skill === 52001 || mix.includes(52001),
      procDefinition: mix.includes(ACUPOINT_PROC)
        ? { ...definition, party: role.party, showOrder: 2 }
        : definition,
    };
    for (const victim of victims) strike(ws, victim, attack);
    game.anqiProc(ws, actor);
    save();
    return true;
  }
  // The named target, the nearest living monster for target 0, or a player who may be attacked.
  function castTarget(ws, target) {
    const role = ws.role;
    const monster = dummies.get(where(ws))?.get(target);
    if (monster) return monster;
    if (target !== 0) return game.pvp.victim(ws, target);
    const distance = (actor) => Math.hypot(actor.x - role.x, actor.y - role.y);
    return [...(dummies.get(where(ws))?.values() || [])]
      .filter((actor) => actor.hp > 0)
      .sort((left, right) => distance(left) - distance(right))[0];
  }
  function castStanceImmunity(ws, definition) {
    const role = ws.role;
    const stance = role.training?.dichCanKinhStance;
    const duration =
      game.runtime.rule(STANCE_IMMUNITY).parameters.duration_by_training_stance_ms[stance];
    if (!duration) {
      game.notice(ws, 'Chưa có dữ liệu thức Dịch Cân Kinh để xác minh thời gian miễn nhiễm.');
      return;
    }
    if (
      Date.now() < role.combat.castUntil ||
      Date.now() < (role.combat.cooldowns[STANCE_IMMUNITY] || 0) ||
      game.mana(ws) < 10
    )
      return;
    game.effects.remove(ws.entity, 52003);
    game.runtime.emit(role, ws.entity, STANCE_IMMUNITY, { duration });
    role.combat.mp -= 10;
    role.combat.cooldowns[STANCE_IMMUNITY] = Date.now() + timing.cooldown(role, definition);
    role.combat.castUntil = Date.now() + timing.actionDelay(role);
    game.state(ws);
    save();
  }
  // Tells the player why when the answer is no.
  function canAttack(ws, definition, actor, target) {
    const role = ws.role;
    if (
      !learned(role, definition) ||
      !attackSkill(definition) ||
      !actor ||
      (actor.id !== target && !(definition.mode === 0 && target === 0)) ||
      actor.hp <= 0 ||
      actor.respawning ||
      (ws.entity?.visible && !ws.entity.visible.has(actor.entity))
    ) {
      game.notice(ws, 'Chọn quái còn sống để tấn công.');
      return false;
    }
    if (actor.player) {
      const why = game.pvp.reason(ws, actor.player);
      if (why) {
        game.pvp.refuse(ws, actor.player, why);
        return false;
      }
    }
    if (Math.max(Math.abs(role.x - actor.x), Math.abs(role.y - actor.y)) > definition.range + 1) {
      game.notice(ws, 'Mục tiêu ở quá xa.');
      return false;
    }
    return true;
  }
  // Checks cooldowns and mana, then charges the cast and reports both to the client.
  function payForCast(ws, skill, definition) {
    const role = ws.role;
    const now = Date.now();
    if (now < (role.combat.castUntil || 0) || now < (role.combat.cooldowns?.[skill] || 0))
      return false;
    const cost = skill === PLAIN_ATTACK ? 0 : (chuongMp(skill, role.known?.[skill]?.level) ?? 10);
    if (game.mana(ws) < cost) {
      game.notice(ws, 'Không đủ nội lực.');
      return false;
    }
    role.combat.mp -= cost;
    role.combat.cooldowns ||= {};
    const cooldown = timing.cooldown(role, definition);
    role.combat.cooldowns[skill] = now + cooldown;
    role.combat.castUntil = now + timing.actionDelay(role);
    role.combat.inCombatUntil = now + 10000;
    send(ws, 212, (writer) => writer.i32(role.combat.mp).i32(game.stats(role).mp));
    game.info(ws);
    send(ws, 213, (writer) => writer.u8(1).i32(skill).u32(cooldown).u32(cooldown));
    return true;
  }
  // S214 to everyone who sees the caster's victims.
  function showCast(ws, skill, victims) {
    const viewers = new Set([ws]);
    for (const victim of victims)
      for (const peer of world.observers(victim.entity)) viewers.add(peer);
    for (const peer of viewers)
      send(peer, 214, (writer) => {
        writer.u32(ws.role.id).i32(skill).u8(victims.length);
        for (const victim of victims) writer.u32(victim.id).u16(200);
      });
  }
  function strike(ws, victim, attack) {
    const role = ws.role;
    const { skill, definition, mix } = attack;
    const utility = game.runtime.direct(role, victim.entity, skill);
    if (utility && !DAMAGING_UTILITY_SKILLS.includes(skill)) return;
    const damage = Math.floor(
      (game.stats(role).atk + skillLevel(role, skill) * 10) *
        game.runtime.beforeHit(role, victim.entity, definition) *
        game.runtime.mix(role, victim.entity, mix),
    );
    if (victim.player) strikePlayer(ws, victim, damage, attack);
    else strikeMonster(ws, victim, game.combo.damage(ws, victim, damage), attack);
  }
  function strikePlayer(ws, victim, damage, attack) {
    const role = ws.role;
    const removed = game.pvp.hit(ws, victim.player, damage, attack.skill);
    if (attack.drains) drain(ws, victim.player.role, removed);
    if (!(game.currentHp(victim.player.role) > 0 && removed)) return;
    if (game.runtime.onHit(role, victim.entity, attack.definition))
      game.pvp.hit(ws, victim.player, damage, attack.skill);
    tryAcupoint(role, victim, attack, () => game.currentHp(victim.player.role) > 0);
  }
  function strikeMonster(ws, victim, damage, attack) {
    const role = ws.role;
    game.monsterAI.engage(victim, ws);
    const removedHp = Math.min(victim.hp, damage);
    victim.hp = Math.max(0, victim.hp - damage);
    if (attack.drains) drain(ws, victim.entity.peer?.role, removedHp);
    showMonsterHit(role, victim, attack.skill, removedHp);
    if (victim.hp > 0) {
      if (game.runtime.onHit(role, victim.entity, attack.definition)) {
        const extra = Math.min(victim.hp, damage);
        victim.hp -= extra;
        showMonsterHit(role, victim, attack.skill, extra);
      }
      tryAcupoint(role, victim, attack, () => victim.hp > 0);
    }
    if (victim.hp === 0) game.killed(victim, role.id);
  }
  // Hút máu (52001): the caster heals by a share of the HP taken.
  function drain(ws, victimRole, removedHp) {
    const role = ws.role;
    role.combat.hp = Math.min(
      game.stats(role).hp,
      game.currentHp(role) + drainAmount(role, victimRole, removedHp),
    );
    game.self(ws);
  }
  function showMonsterHit(role, victim, skill, damage) {
    game.broadcast(victim, 109, (writer) =>
      writeAttack(writer, {
        attacker: role.id,
        target: victim.id,
        skill,
        dmg: damage,
        hp: victim.hp,
      }),
    );
    game.broadcast(victim, 110, (writer) => writer.u32(victim.id).i32(victim.hp).i32(victim.maxHp));
  }
  function tryAcupoint(role, victim, attack, stillAlive) {
    const proc = acupoint({
      caster: role,
      target: victim.entity,
      skill: attack.procDefinition,
      definitions: byId,
    });
    if (!proc || !stillAlive()) return;
    game.effects.apply(victim.entity, proc);
    game.broadcast(victim, 216, (writer) => writer.u32(victim.id).i32(ACUPOINT_PROC));
  }

  return { handleCast };
}

module.exports = { createCasting };
