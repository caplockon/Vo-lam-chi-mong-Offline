const approved = require('../../config/skill-effects.json');
const { level, roll } = require('./skill-stats.cjs');
const rules = new Map(approved.skills.map((skill) => [skill.id, skill]));
const direct = new Set([52002, 52003, 52004, 52005, 53019, 53021, 53023, 53025]);
class SkillRuntime {
  constructor({ effects, definitions, now = Date.now, random = Math.random, knock = () => false }) {
    Object.assign(this, { effects, definitions, now, random, knock });
  }
  rule(id) {
    return rules.get(id);
  }
  emit(caster, target, id, extra = {}) {
    const rule = rules.get(id),
      parameters = rule.parameters,
      definition = this.definitions.get(id);
    const role = target.peer?.role || {};
    if (id === 52003 && this.effects.has(target, 90001)) return false;
    if ([58004, 58006].includes(id) && level(role, 58008) && roll(0.05, this.random)) return false;
    const status = id === 53010 ? 1 : id === 58006 ? 5 : 0;
    const duration = extra.duration ?? parameters.duration_ms;
    this.effects.apply(target, {
      id,
      icon: definition.icon,
      name: definition.name,
      desc: definition.desc,
      status,
      duration,
      kind: rule.effect,
      ...extra,
    });
    return true;
  }
  chance(caster, target, id) {
    const parameters = rules.get(id).parameters;
    return Math.max(
      0,
      level(caster, id) * (parameters.chance_per_level || 0) -
        level(target.peer?.role || {}, parameters.resist_id) * (parameters.resist_per_level || 0),
    );
  }
  direct(caster, target, id) {
    if (!direct.has(id)) return false;
    if (roll(this.chance(caster, target, id), this.random)) this.emit(caster, target, id);
    return true; // Utility casts do not manufacture HP damage even if resisted.
  }
  beforeHit(caster, target, skill) {
    return skill.party === caster.party && skill.showOrder === 1 ? this.kimCang(caster, target) : 1;
  }
  // Đại Kim Cang Lực (53008): knock back and a damage multiplier.
  kimCang(caster, target) {
    if (level(caster, 53008) && roll(this.chance(caster, target, 53008), this.random)) {
      this.knock(caster, target, 1);
      return rules.get(53008).parameters.damage_multiplier;
    }
    return 1;
  }
  // Ngũ Độc Kỳ Kinh (53012): poison.
  poison(caster, target) {
    if (level(caster, 53012) && roll(this.chance(caster, target, 53012), this.random)) {
      const parameters = rules.get(53012).parameters;
      this.emit(caster, target, 53012, {
        duration: Math.min(
          parameters.max_duration_ms,
          level(caster, 53012) * parameters.duration_per_level_ms,
        ),
        tickMs: parameters.tick_interval_ms,
        perSecond: parameters.max_hp_damage_per_second,
        sourceId: caster.id,
      });
    }
  }
  // Giáng Long Thập Bát Chưởng's tổ hợp: each skill in an open slot fires with the chưởng, on its
  // own level and chance, the way it fires off the party skill it normally rides. Returns the
  // damage multiplier. Hấp Tinh Đại Pháp (52001) and Điểm Huyệt Tiệt Mạch (53010) are applied by
  // gameplay.cjs, which owns HP and the 216 proc broadcast.
  mix(caster, target, ids) {
    let multiplier = 1;
    for (const id of ids) {
      if (direct.has(id)) this.direct(caster, target, id);
      else if (id === 53008) multiplier *= this.kimCang(caster, target);
      else if (id === 53012) this.poison(caster, target);
    }
    return multiplier;
  }
  redirect(victim, candidates, damage) {
    if (!level(victim, 58005) || !roll(0.01, this.random)) return null;
    const target = candidates.find(
      (candidate) => candidate.validEnemy && candidate.distance <= 10 && candidate.alive,
    );
    if (!target) return null;
    if (target.role && level(target.role, 58008) && roll(0.05, this.random)) return null;
    return { target, damage };
  }
  onHit(caster, target, skill) {
    if (skill.party === caster.party && skill.showOrder === 3) this.poison(caster, target);
    caster.combat.procs ||= {};
    for (const id of [58004, 58006]) {
      const parameters = rules.get(id).parameters;
      if (
        !level(caster, id) ||
        this.now() < (caster.combat.procs[id] || 0) ||
        !roll(parameters.chance, this.random)
      )
        continue;
      caster.combat.procs[id] = this.now() + parameters.cooldown_ms;
      this.emit(caster, target, id);
    }
    return level(caster, 58003) > 0 && roll(0.08, this.random);
  }
}
module.exports = { SkillRuntime, rules, direct };
