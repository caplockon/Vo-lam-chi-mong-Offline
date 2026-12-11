// Trang bị tổ hợp — S1214 "Sets" (chunk-EPVNXJQC `E.Sets = 0x4be`, reader O(): u8 n, n x u8 count).
//
// The character panel's star badge opens "[Danh sách trang bị tổ hợp tự động kích hoạt]" (chunk-E7IVD3HZ).
// The client holds the five effect texts and their parameters itself and renders each line from the
// count the server sends: an effect is on ("[Đã mở rộng]") when its count reaches g = 12, otherwise it
// shows "[Chưa mở rộng  Tiến độ $0/12]". Parameters y (verbatim from the client, $0/$1/$2):
//   0 同阶   [12,5,5]  "Hiệu quả trang bị cùng cấp "     12 pieces of the same level: Né tránh +5%, thể lực tối đa +5%
//   1 全紫   [12,5,5]  "Hiệu quả bộ trang bị Tím"        12 purple pieces:           Bạo kích +5%, Sinh lực +5%
//   2 满星   [12,5,5]  "Hiệu quả trang bị đầy sao"       12 full-star pieces:        Tấn công +5%, Phòng thủ +5%
//   3 满镶嵌 [12,5,5]  "Hiệu quả trang bị khảm đầy　"    12 pieces with 5 gems of loại 5+: nội lực tối đa +5%
//   4 满天生 [12,10,5] "Hiệu quả trang bị đầy thiên sinh" 12 pieces at 100% innate: every stat +5%, Sinh lực +10%,
//                                                       attack speed and move speed excluded
// The texts are the client's own; this module only computes the counts and applies the effects.
//
// INFERRED (the original computes the counts server-side and they were never captured):
//   • which worn pieces count: positions 1-12 (the base gear; 12 = the client's g), each worn in its own slot;
//   • "same level": the largest group of those pieces sharing one limitGrade;
//   • "purple": the instance colour byte (S241 quality) is 4 or more — the item tooltip's colour scale
//     (chunk-JDZN5XQZ I[]: 4 = #9933fa purple, 5/6 gold); a better-than-purple piece counts too;
//   • "full stars": the Cường hóa level reached this server's strengthen maxLevel (equip-upgrade.json);
//   • "full inlay": 5 gems whose item name says "(loại N)" with N >= 5 (the client's own gem naming);
//   • "100% innate": the Thiên sinh level reached this server's innate maxLevel (the LOCAL top level
//     stands for the client's 100%);
//   • the percentages apply to the final stat, additively when two effects raise the same stat.
const upgrade = require('./equip-upgrade.cjs');
const inventoryModule = require('../items/inventory.cjs');

const S_SETS = 1214;
const NEED = 12; // the client's g
const SET_POSITIONS = 12; // positions 1..12
const QUALITY_PURPLE = 4;
const GEMS_FULL = 5,
  GEM_TIER = 5;
// Per effect, the percentage each stat gains once active (the client's $1/$2 numbers above).
const EFFECTS = [
  { dodge: 5, pp: 5 },
  { crit: 5, hp: 5 },
  { atk: 5, def: 5 },
  { mp: 5 },
  { hp: 10, atk: 5, def: 5, crit: 5, dodge: 5, mp: 5, pp: 5 },
];

const defById = new Map(
  inventoryModule.itemDefinitions.map((itemDefinition) => [itemDefinition.id, itemDefinition]),
);
const gemTier = (id) => {
  const match = /\(loại (\d+)\)/.exec(defById.get(id)?.name || '');
  return match ? Number(match[1]) : 0;
};

// The five counts for a role, in the client's order.
function counts(role, { defs = defById, quality = inventoryModule.qualityOf } = {}) {
  const worn = (role?.inventory?.slots || []).filter((item) => {
    if (!(item.slot >= 1 && item.slot <= SET_POSITIONS)) return false;
    const definition = defs.get(item.id);
    return !!definition && definition.kind === 2 && definition.position === item.slot;
  });
  const tiers = new Map();
  for (const item of worn) {
    const limitGrade = defs.get(item.id).limitGrade || 0;
    tiers.set(limitGrade, (tiers.get(limitGrade) || 0) + 1);
  }
  const sameTier = Math.max(0, ...tiers.values());
  const purple = worn.filter((item) => (quality(item) || 0) >= QUALITY_PURPLE).length;
  const stars = worn.filter(
    (item) => upgrade.starLevel(item) >= upgrade.cfg.strengthen.maxLevel,
  ).length;
  const inlay = worn.filter(
    (item) =>
      Array.isArray(item.gems) &&
      item.gems.filter((gem) => gemTier(gem.id) >= GEM_TIER).length >= GEMS_FULL,
  ).length;
  const innate = worn.filter((item) => (item.innate || 0) >= upgrade.cfg.innate.maxLevel).length;
  return [sameTier, purple, stars, inlay, innate];
}

// Percentage gain per stat from the active effects.
function percents(list) {
  const out = { atk: 0, def: 0, crit: 0, dodge: 0, hp: 0, mp: 0, pp: 0 };
  list.forEach((amount, i) => {
    if (amount >= NEED) for (const [key, entry] of Object.entries(EFFECTS[i])) out[key] += entry;
  });
  return out;
}

// Applies the active effects to a computed stat block ({hp, mp, pp, atk, def, crit, dodge}).
function apply(role, stats, opts) {
  const bonus = percents(counts(role, opts));
  const out = { ...stats };
  for (const [key, entry] of Object.entries(bonus))
    if (entry && typeof out[key] === 'number')
      out[key] = Math.floor((out[key] * (100 + entry)) / 100);
  return out;
}

module.exports = function createEquipSets({ send }) {
  // S1214 is pushed once the scene is ready and again whenever the counts change. A role whose counts
  // are all zero gets nothing: that is exactly what the client shows before any S1214 arrives.
  function sync(ws) {
    if (!ws?.ready || !ws.role) return;
    const list = counts(ws.role),
      key = list.join(',');
    if ((ws.equipSetsKey ?? '0,0,0,0,0') === key) return;
    ws.equipSetsKey = key;
    send(ws, S_SETS, (writer) => {
      writer.u8(list.length);
      for (const amount of list) writer.u8(Math.min(255, amount));
    });
  }
  return { sync, counts, apply };
};
module.exports.counts = counts;
module.exports.percents = percents;
module.exports.apply = apply;
module.exports.EFFECTS = EFFECTS;
module.exports.S_SETS = S_SETS;
module.exports.NEED = NEED;
