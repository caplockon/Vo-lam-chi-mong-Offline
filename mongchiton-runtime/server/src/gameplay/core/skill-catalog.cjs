// The skill table by id, and the mana cost of the Giáng Long chưởng tiers.

const definitions = require('../../../data/combat/skills.json');
const DUMMY_MAX_HP = 2_000_000_000;
const PLAIN_ATTACK = 50000;
// Dịch Cân Kinh: immunity whose length depends on the trained stance.
const STANCE_IMMUNITY = 90001;
const ACUPOINT_PROC = 53010;
// Skills with a utility effect that still deal their damage.
const DAMAGING_UTILITY_SKILLS = [53019, 53021, 53023, 53025];
const byId = new Map(definitions.map((definition) => [definition.id, definition]));
// MP cost of the Giáng Long chưởng tiers (88001-88003, giang-long.cjs), which have no skill-runtime
// rule: the original client's tooltip formula, chunk-YK442HTZ `ut` = round(10 + res.depValue *
// level / 10) (the client uses it when the server's mpCost is 0). The chưởng's level is the thức
// count, so 16..21 (88001), 106..146 (88002), 1054 (88003). S211 sends it and a cast charges it,
// so the tooltip and the deduction agree. null for every other skill.
const CHUONG = new Set(
  require('../martial-arts/giang-long.cjs')
    .rows.map((row) => row.skill)
    .filter(Boolean),
);
const chuongMp = (id, level) =>
  CHUONG.has(id) ? Math.round(10 + ((byId.get(id)?.depValue || 0) * (level || 0)) / 10) : null;

module.exports = {
  definitions,
  DUMMY_MAX_HP,
  PLAIN_ATTACK,
  STANCE_IMMUNITY,
  ACUPOINT_PROC,
  DAMAGING_UTILITY_SKILLS,
  byId,
  chuongMp,
};
