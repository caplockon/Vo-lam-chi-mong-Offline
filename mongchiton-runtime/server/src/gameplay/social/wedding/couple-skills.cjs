// Couple skills: learned from the jade grade and character level, forgotten on divorce.
const { data, COUPLE_TYPE, jadeOf, gradeOf } = require('./constants.cjs');

function createCoupleSkills({ state }) {
  // Couple skills: wedding.json rows with wugongType 5 carry charLevel 30/40/50/60 while the
  // tooltip says "đạt cấp 3/4/5/6", i.e. the jade grade. Both readings are honoured, so a skill
  // needs the character level AND the jade grade (charLevel / 10). The jade's own skill1/skill2
  // (Song Phi / Liên Chi tiers, wugongType 6) come straight from the jades row.
  function coupleSkills(role) {
    const playerState = state(role);
    if (!playerState.spouse) return [];
    const grade = gradeOf(playerState.jade),
      j = jadeOf(playerState.jade),
      out = [];
    for (const skill of data.skills)
      if (
        skill.wugongType === COUPLE_TYPE &&
        (role.level || 1) >= skill.charLevel &&
        grade >= Math.floor(skill.charLevel / 10)
      )
        out.push(skill.id);
    if (j) out.push(j.skill1, j.skill2);
    return out;
  }
  function learn(role) {
    role.known ??= {};
    const owned = coupleSkills(role);
    for (const skill of data.skills)
      if (skill.wugongType === COUPLE_TYPE && owned.includes(skill.id))
        role.known[skill.id] ??= { level: 1, slot: 0 };
  }
  function forget(role) {
    if (!role.known) return;
    for (const skill of data.skills)
      if (skill.wugongType === COUPLE_TYPE) delete role.known[skill.id];
  }

  return { coupleSkills, learn, forget };
}

module.exports = { createCoupleSkills };
