// The saved amulet state of a character and the stats it gives.
const {
  rules,
  SKILLS,
  RELIC_IDS,
  MAX_GRADE,
  THANLONG_APPEND,
  THANLONG_LEGEND,
} = require('./tables.cjs');

function init(role) {
  role.amulet ||= { grade: 0, legend: false, luck: 0, relics: [] };
  const amulet = role.amulet;
  amulet.grade = Math.max(0, Math.min(MAX_GRADE, amulet.grade | 0));
  amulet.legend = !!amulet.legend && amulet.grade >= MAX_GRADE;
  amulet.luck = Math.max(0, amulet.luck | 0);
  if (!Array.isArray(amulet.relics)) amulet.relics = [];
  // Keep only well-formed embedded relics the table still knows.
  amulet.relics = amulet.relics
    .filter((x) => x && RELIC_IDS.has(x.id) && SKILLS.some((skill) => skill.id === x.skill))
    .slice(0, 5)
    .map((x) => ({ id: x.id, skill: x.skill, level: Math.max(1, x.level | 0) }));
  return amulet;
}

const capacity = (grade) => rules.capacity[grade] || 0;
const skillName = (id) => SKILLS.find((skill) => skill.id === id)?.name || '';
const randomSkill = (random) =>
  SKILLS[Math.floor(random() * SKILLS.length)]?.id || SKILLS[0]?.id | 0;

// [atk,def,crit,dodge,hp,mp,pp], the shape gameplay.cjs folds alongside meridian.add. All numbers
// are LOCAL (amulet-rules.json); amulet.json carries none. The legend line is the one captured one.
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
  for (const relic of state.relics) {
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
  if (state.legend) {
    const legend = rules.stat.legend;
    out[0] += legend.atk;
    out[1] += legend.def;
    out[2] += legend.crit;
    out[3] += legend.dodge;
    out[4] += legend.hp;
  }
  return out;
}

// All võ công +N levels the amulet grants (thanLongAppend at grade 8, thanLongLegendAppend once
// legendary) plus each embedded relic's own skill at +level. A skill-level map, exposed for any
// consumer; the stat vector above is what the character sheet uses today.
function skillLevels(role) {
  const state = init(role);
  const out = {};
  const all = state.legend ? THANLONG_LEGEND : state.grade >= MAX_GRADE ? THANLONG_APPEND : 0;
  if (all > 0) for (const skill of SKILLS) out[skill.id] = (out[skill.id] || 0) + all;
  for (const relic of state.relics) out[relic.skill] = (out[relic.skill] || 0) + relic.level;
  return out;
}

module.exports = { init, capacity, skillName, randomSkill, add, skillLevels };
