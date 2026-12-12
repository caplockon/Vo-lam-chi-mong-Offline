// The saved amulet state of a character and the stats it gives.
const {
  rules,
  SKILLS,
  AMULET_IDS,
  AMULET_BY_GRADE,
  RELIC_IDS,
  THANLONG_APPEND,
  THANLONG_LEGEND,
  THAN_LONG_IDS,
  LEGEND_THAN_LONG,
  GHEP_IDS,
  THANH_LONG_PHU,
} = require('./tables.cjs');

// A Hộ Thân Phù is ordinary equipment (kind 2, position 13): inventory.cjs wears it at slot 13, and
// the forge frame upgrades the item itself. So the grade is never stored: it is the worn item's.
const WORN_SLOT = 13;
const isAmuletSlot = (slot) => slot === WORN_SLOT || slot >= 100;

// The Hộ Thân Phù at `slot` (worn or in the bag), or undefined.
const amuletAt = (role, slot) =>
  isAmuletSlot(slot)
    ? (role.inventory?.slots || []).find((item) => item.slot === slot && AMULET_IDS.has(item.id))
    : undefined;
const wornGrade = (role) => AMULET_IDS.get(amuletAt(role, WORN_SLOT)?.id) || 0;

const MAX_RELICS = 5; // "tối đa là 5 Xá Lợi"

// Only well-formed embedded relics the table still knows.
const cleanRelics = (list) =>
  (Array.isArray(list) ? list : [])
    .filter((x) => x && RELIC_IDS.has(x.id) && SKILLS.some((skill) => skill.id === x.skill))
    .slice(0, MAX_RELICS)
    .map((x) => ({ id: x.id, skill: x.skill, level: Math.max(1, x.level | 0) }));

// How many Xá Lợi the Hộ Thân Phù `id` holds: its grade, as the client's tooltip "Có thể khảm Xá Lợi
// [$0]" fills in (main/065-inlay-view.js buildSlots), capped at the panel's "tối đa là 5 Xá Lợi". The
// tooltip offers it only for the Ghép grades: a Thần Long-tier amulet holds none (its five went into
// the recipe) and takes gems instead.
const capacity = (id) => Math.min(GHEP_IDS.get(id) || 0, MAX_RELICS);

// The Xá Lợi embedded in one Hộ Thân Phù item, as in the original, where the inlay is per instance.
// Kept on the item as `amuletRelics` (a LOCAL field, like a Xá Lợi's `amuletSkill`), so it travels
// with the amulet through equipping, upgrades and the storage. Normalised in place.
function relicsOf(item) {
  if (!item) return [];
  // Never more than the amulet holds: a Thần Long Phù made before the recipe consumed its Xá Lợi
  // drops them here.
  item.amuletRelics = cleanRelics(item.amuletRelics).slice(0, capacity(item.id));
  return item.amuletRelics;
}
const wornRelics = (role) => relicsOf(amuletAt(role, WORN_SLOT));

// `grade` is refreshed from the worn item on every call. The Thần Long tier is the worn item too
// (Thần Long Phù and above), so nothing about it is stored on the character.
function init(role) {
  role.amulet ||= { luck: 0 };
  const amulet = role.amulet;
  amulet.grade = wornGrade(role);
  delete amulet.legend; // older saves: a flag from before the tier was the item
  amulet.luck = Math.max(0, amulet.luck | 0);
  // Saves from before the inlay moved onto the item kept it here: hand it to the worn amulet.
  if ('relics' in amulet) {
    const worn = amuletAt(role, WORN_SLOT);
    if (worn && !relicsOf(worn).length) worn.amuletRelics = cleanRelics(amulet.relics);
    if (worn || !cleanRelics(amulet.relics).length) delete amulet.relics;
  }
  return amulet;
}

const wornId = (role) => amuletAt(role, WORN_SLOT)?.id;
// Ghép advances the `amulets` grades below Thánh Long Phù, the highest one it makes.
const canGhep = (id) => GHEP_IDS.has(id) && id !== THANH_LONG_PHU;
// Why this amulet cannot go into Thần Long, or null when it can: the captured recipe wants a Thánh
// Long Phù holding `relics` Xá Lợi of `relicGrade` (rules.thanLong).
function thanLongBlocker(amulet) {
  const recipe = rules.thanLong;
  if (amulet?.id !== THANH_LONG_PHU) return 'Chỉ Thánh Long Phù mới đúc được Thần Long Phù.';
  const top = relicsOf(amulet).filter((relic) => relic.level >= recipe.relicGrade).length;
  if (top < recipe.relics)
    return `Thánh Long Phù cần khảm đủ ${recipe.relics} Xá Lợi (loại ${recipe.relicGrade}).`;
  return null;
}
const isThanLong = (id) => THAN_LONG_IDS.has(id);
// "Tất cả võ công +N" of the worn amulet, as the client's tooltip computes it (main/065-inlay-view.js
// buildSlots): thanLongAppend for the Thần Long tier, plus thanLongLegendAppend for 113701 alone.
const allSkillBonus = (id) =>
  isThanLong(id) ? THANLONG_APPEND + (id === LEGEND_THAN_LONG ? THANLONG_LEGEND : 0) : 0;

// Admin: wear a Hộ Thân Phù of `grade` at slot 13 in place of the worn one; 0 takes it off.
function wear(role, grade) {
  role.inventory ||= { slots: [] };
  const worn = amuletAt(role, WORN_SLOT);
  const slots = role.inventory.slots.filter((item) => item.slot !== WORN_SLOT);
  const id = AMULET_BY_GRADE.get(grade);
  // A grade change keeps the worn amulet's embedded Xá Lợi, the way an upgrade does.
  const amulet = { slot: WORN_SLOT, id, count: 1, amuletRelics: relicsOf(worn) };
  role.inventory.slots = id ? [...slots, amulet] : slots;
  return init(role);
}

// How many Xá Lợi a Hộ Thân Phù holds: its grade, as the client's own tooltip "Có thể khảm Xá Lợi
// [$0]" fills in (main/065-inlay-view.js buildSlots), capped at the panel's "tối đa là 5 Xá Lợi".

const skillName = (id) => SKILLS.find((skill) => skill.id === id)?.name || '';
const randomSkill = (random) =>
  SKILLS[Math.floor(random() * SKILLS.length)]?.id || SKILLS[0]?.id | 0;

// A Xá Lợi carries one võ công per instance in the original. This server keeps it on the item as
// `amuletSkill` (LOCAL) and picks one at random the first time the relic is seen. Returns true when
// it had to pick, so the caller saves it.
function ensureRelicSkill(item, random = Math.random) {
  if (!RELIC_IDS.has(item?.id)) return false;
  if (SKILLS.some((skill) => skill.id === item.amuletSkill)) return false;
  item.amuletSkill = randomSkill(random);
  return true;
}

// [atk,def,crit,dodge,hp,mp,pp], the shape gameplay.cjs folds alongside meridian.add. All numbers
// are LOCAL (amulet-rules.json); amulet.json carries none. The Thần Long Phù line is captured.
function add(role) {
  const state = init(role);
  const out = [0, 0, 0, 0, 0, 0, 0];
  if (state.grade <= 0) return out;
  const perGrade = rules.stat.perGrade;
  const base = [
    perGrade.atk,
    perGrade.def,
    perGrade.crit,
    perGrade.dodge,
    perGrade.hp,
    perGrade.mp,
    perGrade.pp,
  ].map((value) => value * state.grade);
  for (let i = 0; i < 7; i++) out[i] += base[i] | 0;
  const relicPerLevel = rules.stat.relicPerLevel;
  for (const relic of wornRelics(role)) {
    const relicValues = [
      relicPerLevel.atk,
      relicPerLevel.def,
      relicPerLevel.crit,
      relicPerLevel.dodge,
      relicPerLevel.hp,
      relicPerLevel.mp,
      relicPerLevel.pp,
    ];
    for (let i = 0; i < 7; i++) out[i] += (relicValues[i] | 0) * relic.level;
  }
  if (isThanLong(wornId(role))) {
    const thanLong = rules.stat.thanLong;
    out[0] += thanLong.atk;
    out[1] += thanLong.def;
    out[2] += thanLong.crit;
    out[3] += thanLong.dodge;
    out[4] += thanLong.hp;
  }
  return out;
}

// The võ công levels the worn amulet adds: its Thần Long tier's "Tất cả võ công +N" on every amulet
// võ công, plus each embedded Xá Lợi's level on its own. combat/skill-stats.cjs level() adds these.
function skillLevels(role) {
  init(role);
  const out = {};
  const all = allSkillBonus(wornId(role));
  if (all > 0) for (const skill of SKILLS) out[skill.id] = (out[skill.id] || 0) + all;
  for (const relic of wornRelics(role)) out[relic.skill] = (out[relic.skill] || 0) + relic.level;
  return out;
}

module.exports = {
  WORN_SLOT,
  MAX_RELICS,
  amuletAt,
  cleanRelics,
  relicsOf,
  wornRelics,
  init,
  isThanLong,
  canGhep,
  thanLongBlocker,
  wear,
  capacity,
  skillName,
  randomSkill,
  ensureRelicSkill,
  add,
  skillLevels,
};
