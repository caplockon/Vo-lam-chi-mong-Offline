const config = require('../../data/combat/skill-timing.json');
const skills = new Map(config.skills.map((skill) => [skill.id, skill]));
function attackSpeed(role) {
  let speed =
    100 + Math.max(0, Number.isSafeInteger(role.attackSpeedBonus) ? role.attackSpeedBonus : 0);
  if (role.mounts) speed += require('../gameplay/mounts/mounts.cjs').bonuses(role)[7];
  // 53019 and the ám khí status 5002 "Ám Khí Ma Mộc" (its 1.3 is a LOCAL value, weapon.cjs).
  const slowed = (id) => (role.combat?.effects?.[id]?.until || 0) > Date.now();
  if (slowed(53019) || slowed(5002)) speed /= 1.3;
  return Math.max(1, Math.min(65535, Math.floor(speed)));
}
function cooldown(role, def) {
  const skill = skills.get(def.id);
  if (config.overrides[def.id]) return config.overrides[def.id];
  if (!skill) return Math.max(1, def.cdOwn || 800);
  if (config.fixedTypes.includes(skill.type) || config.fixedIds.includes(skill.id))
    return skill.baseMs;
  return Math.max(1, Math.trunc(skill.baseMs / (1 + attackSpeed(role) / 1000) / 3));
}
// Shared action pacing scales alongside the client cooldown formula.
function actionDelay(role) {
  return Math.max(40, Math.trunc((800 * 1.1) / (1 + attackSpeed(role) / 1000)));
}
module.exports = { attackSpeed, cooldown, actionDelay };
