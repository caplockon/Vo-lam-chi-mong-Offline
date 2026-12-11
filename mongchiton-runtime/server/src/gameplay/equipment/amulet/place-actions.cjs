// Actions of the upgrade furnace: advancing amulets and relics, resetting a relic, refining.
const {
  rules,
  RELICS,
  SKILLS,
  RELIC_IDS,
  RELIC_BY_GRADE,
  MAX_GRADE,
  LUCK_PCT,
  LUCK_MAX,
  MAT,
  KIND,
} = require('./tables.cjs');
const { init, skillName, randomSkill } = require('./state.cjs');

function createPlaceActions({
  inventory,
  random,
  notice,
  bag,
  slotOf,
  takeItems,
  relicSkill,
  result,
  changed,
  refuse,
}) {
  function advanceAmulet(ws) {
    const role = ws.role,
      state = init(role);
    if (state.grade < 1) return refuse(ws, KIND.AMULET, 'Hãy đeo Hộ Thân Phù trước khi thăng cấp.');
    if (state.grade >= MAX_GRADE)
      return refuse(ws, KIND.AMULET, 'Hộ Thân Phù đã đạt cấp cao nhất.');
    const step = rules.amuletAdvance,
      grade = state.grade;
    const err = takeItems(role, [[MAT.tuLinhChau, step.need[grade] | 0]]);
    if (err) return refuse(ws, KIND.AMULET, err);
    if ((role.copper || 0) < (step.copper[grade] | 0))
      return refuse(ws, KIND.AMULET, 'Không đủ đồng.');
    role.copper -= step.copper[grade] | 0;
    const rate = Math.min(100, (step.rate[grade] | 0) + state.luck);
    if (random() * 100 < rate) {
      state.grade = grade + 1;
      state.luck = 0;
      notice(ws, 'Hộ Thân Phù thăng cấp thành ' + state.grade + '.');
      result(ws, KIND.AMULET, true);
    } else {
      state.luck = Math.min(step.luckCap, state.luck + step.luckGain);
      result(ws, KIND.AMULET, false);
    }
    changed(ws);
  }
  function advanceRelic(ws, id, slot) {
    const role = ws.role,
      item = slotOf(role, slot);
    if (!item || item.id !== id || !RELIC_IDS.has(id))
      return refuse(ws, KIND.RELIC, 'Hãy bỏ Xá Lợi Tử vào.');
    const grade = RELIC_IDS.get(id);
    if (grade >= RELICS.length) return refuse(ws, KIND.RELIC, 'Xá Lợi Tử đã đạt cấp cao nhất.');
    const step = rules.relicAdvance,
      skill = relicSkill(item);
    if ((role.copper || 0) < (step.copper[grade] | 0))
      return refuse(ws, KIND.RELIC, 'Không đủ đồng.');
    const err = takeItems(role, [
      [MAT.tuLinhChau, step.need[grade] | 0],
      [id, 1],
    ]);
    if (err) return refuse(ws, KIND.RELIC, err);
    role.copper -= step.copper[grade] | 0;
    if (random() * 100 < (step.rate[grade] | 0)) {
      const nextId = RELIC_BY_GRADE.get(grade + 1);
      inventory.grant(role, nextId, 1);
      // Relics are stack:1, so the grant lands in its own slot; carry the reroll type up with it.
      const gained = bag(role)
        .filter((x) => x.id === nextId)
        .sort((x, y) => y.slot - x.slot)[0];
      if (gained) gained.amuletSkill = skill;
      notice(ws, 'Xá Lợi Tử thăng cấp thành ' + (grade + 1) + '.');
      result(ws, KIND.RELIC, true);
    } else {
      inventory.grant(role, id, 1); // a miss returns the Xá Lợi; only the material is spent
      result(ws, KIND.RELIC, false);
    }
    changed(ws);
  }
  function resetRelic(ws, id, slot, luckStones) {
    const role = ws.role,
      item = slotOf(role, slot);
    if (!item || item.id !== id || !RELIC_IDS.has(id))
      return refuse(ws, KIND.RESET, 'Hãy bỏ Xá Lợi Tử vào.');
    const stones = Math.max(0, Math.min(LUCK_MAX, luckStones | 0));
    if ((role.copper || 0) < rules.relicReset.copper)
      return refuse(ws, KIND.RESET, 'Không đủ đồng.');
    const needs = [[MAT.daTinhLuyen, rules.relicReset.daTinhLuyen]];
    if (stones > 0) needs.push([MAT.daMayMan, stones]);
    const err = takeItems(role, needs);
    if (err) return refuse(ws, KIND.RESET, err);
    role.copper -= rules.relicReset.copper;
    const rate = Math.min(100, rules.relicReset.rate + stones * LUCK_PCT);
    if (random() * 100 < rate) {
      let next = relicSkill(item),
        guard = 0;
      while (next === item.amuletSkill && SKILLS.length > 1 && guard++ < 20)
        next = randomSkill(random);
      item.amuletSkill = next;
      notice(ws, 'Tái tạo võ công Xá Lợi Tử thành ' + skillName(next) + '.');
      result(ws, KIND.RESET, true);
    } else result(ws, KIND.RESET, false);
    changed(ws);
  }
  function refineThanLong(ws) {
    const role = ws.role,
      state = init(role);
    if (state.grade < MAX_GRADE)
      return refuse(ws, KIND.THANLONG, 'Chỉ Thần Long Phù (cấp cao nhất) mới luyện được.');
    if (state.legend) return refuse(ws, KIND.THANLONG, 'Thần Long Phù đã luyện truyền thuyết.');
    // "Thánh Long Phù khảm đủ 5 Xá Lợi (loại 10) mới có thể tạo ra hộ phù cấp cao nhất".
    const top = state.relics.filter((x) => x.level >= RELICS.length).length;
    if (top < 5)
      return refuse(ws, KIND.THANLONG, 'Cần khảm đủ 5 Xá Lợi Tử cấp ' + RELICS.length + '.');
    state.legend = true;
    notice(ws, 'Thần Long Phù đã luyện thành truyền thuyết.');
    result(ws, KIND.THANLONG, true);
    changed(ws);
  }

  return { advanceAmulet, advanceRelic, resetRelic, refineThanLong };
}

module.exports = { createPlaceActions };
