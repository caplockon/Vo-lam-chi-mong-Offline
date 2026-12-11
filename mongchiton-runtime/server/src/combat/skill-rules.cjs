// Client mode 2 is passive; mode 0 includes self support AND enemy area casts.
const support = {
  52006: { flag: 'isAutoUseGeKongDuQi', kind: 'heal' },
  52007: { flag: 'isAutoUsePuDuCiHang', kind: 'heal' },
  52008: { flag: 'isAutoUseZhanYiJiAng', kind: 'attack' },
  52009: { flag: 'isAutoUseWuShenLinTi', kind: 'defense' },
  6003: { flag: 'isAutoUseFuQiShouHu', kind: 'guard' },
  58001: { flag: 'isAutoUsePoXueKuangSha', kind: 'berserk' },
  58002: { flag: 'isAutoUseNingXueLiHun', kind: 'vitality' },
};
function attackSkill(skill) {
  return !!skill && (skill.mode === 1 || (skill.mode === 0 && (skill.flags & 4) !== 0));
}
function learned(role, skill) {
  return !!(skill && role.known?.[skill.id] && (!skill.party || skill.party === role.party));
}
module.exports = { support, attackSkill, learned };
