// Numeric increments are transcribed from the shipped skill descriptions.
// A learned skill's level, plus the levels Dịch Cân Kinh (+N on Cách Không Độ Khí / Từ Hàng Phổ Độ),
// Giáng Long Thập Bát Chưởng ("Tầng võ học cộng thêm") and the worn Hộ Thân Phù (each embedded Xá
// Lợi's level on its võ công, thanLongAppend on all of them) add on top of it.
const kungfuBonus = (role, id) =>
  require('../gameplay/martial-arts/dich-can-kinh.cjs').skillBonus(role, id) +
  require('../gameplay/martial-arts/giang-long.cjs').skillBonus(role, id) +
  (require('../gameplay/equipment/amulet/state.cjs').skillLevels(role)[id] || 0);
const learned = (role, id) => {
  const level = role.known?.[id]?.level;
  return Number.isSafeInteger(level) && level > 0 ? level : 0;
};
// The levels a learned skill gets on top of its own: what S1406 Append shows as "+N".
const bonus = (role, id) => (learned(role, id) ? kungfuBonus(role, id) : 0);
function level(role, id) {
  const base = learned(role, id);
  return base ? base + kungfuBonus(role, id) : 0;
}
function passiveStats(role) {
  return {
    hp: level(role, 53001) * 12,
    mp: level(role, 53002) * 6,
    pp: level(role, 53003),
    atk: level(role, 53004) * 4,
    def: level(role, 53005) * 2.8,
    dodge: level(role, 53006) * 4,
    crit: level(role, 53007) * 1.2,
  };
}
function drainAmount(role, victim, damage) {
  const resistance = level(victim || {}, 53016) * 0.015;
  return Math.floor(
    Math.max(0, damage) * Math.min(1, Math.max(0, level(role, 52001) * 0.05 - resistance)),
  );
}
function roll(chance, random = Math.random) {
  return chance > 0 && random() < Math.min(1, chance);
}
module.exports = { level, bonus, passiveStats, drainAmount, roll };
