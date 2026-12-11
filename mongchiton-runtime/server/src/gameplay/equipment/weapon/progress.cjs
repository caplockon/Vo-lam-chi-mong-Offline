// Growth rules of the three weapons (ám khí, cung, ống tiêu): rows, grades, luck and progress.
// Pure functions over the saved weapon state.
const { table, HIDDEN, BOW, XIAO, HIDDEN_LUCK_STEP } = require('./tables.cjs');

// Bow and flute luck. The captured rows give the numbers but not the formula, so this is a local
// reading of them, documented in docs/PROTOCOL-BINH-KHI.md: luck is a straight bonus to the
// per-ten-thousand success rate, grows on every failed attempt and is kept until the upgrade lands.
//   Cung     rate rate      gain upMin      cap upMax
//   Ống Tiêu rate realRate  gain minLucky   cap maxLucky      (successRate * 100 is only displayed)
// Ám khí follows its own luck bar instead, see HIDDEN_LUCK_STEP and hiddenRoll.
const luckRules = {
  bow: (row) => ({ rate: row.rate, gain: row.upMin, cap: row.upMax }),
  xiao: (row) => ({ rate: row.realRate, gain: row.minLucky, cap: row.maxLucky }),
};
const chanceOf = (rule, luck) => Math.min(10000, rule.rate + Math.min(luck, rule.cap));
const nextLuck = (rule, luck) => Math.min(rule.cap, luck + Math.max(1, rule.gain));

// One ám khí upgrade attempt under the count-based luck reading (HIDDEN_LUCK_STEP).
function hiddenRoll(row, luck, random) {
  const failures = Math.floor((luck || 0) / HIDDEN_LUCK_STEP);
  if (failures < row.upMinCnt) return false;
  if (failures >= row.upMaxCnt) return true;
  return random() * 10000 < row.upRate;
}

const hiddenRow = (weapons) => HIDDEN.get(weapons.hidden.id) || null;
const bowRow = (weapons) => BOW.get(weapons.bow.id) || null;
const xiaoRow = (weapons) => XIAO.get(weapons.xiao.id) || null;
// The ám khí table is 7 grades × 4 rows (the name changes with the grade; the client's hiddenGrades
// keeps the first row of each name). Training walks the rows of one grade; the grade's last row is
// the bottleneck the "Nâng cấp" window breaks through.
const gradeLast = (row) =>
  row
    ? table.hidden.reduce(
        (last, value) => (value.grade === row.grade ? Math.max(last, value.id) : last),
        row.id,
      )
    : 0;
// The client's hiddenNext (chunk-X7RXBXQZ class Bt): the FIRST row of grade + 1, not id + 1.
const firstOfGrade = (grade) => table.hidden.find((value) => value.grade === grade) || null;
const hiddenNextRow = (row) => (row ? firstOfGrade(row.grade + 1) : null);
const hiddenNext = (weapons) => hiddenNextRow(hiddenRow(weapons));
// S781 needUpgrade: the grade's last row is fully trained and a next grade exists.
const hiddenNeedsUpgrade = (weapons) => {
  const row = hiddenRow(weapons);
  return (
    !!row &&
    row.id === gradeLast(row) &&
    weapons.hidden.progress >= row.mastery &&
    !!hiddenNextRow(row)
  );
};
const hiddenFull = (weapons) => {
  const row = hiddenRow(weapons);
  return !!row && row.id === gradeLast(row) && weapons.hidden.progress >= row.mastery;
};
// Training points left until the grade's bottleneck.
function hiddenRoom(weapons) {
  const row = hiddenRow(weapons);
  if (!row) return 0;
  let room = Math.max(0, row.mastery - weapons.hidden.progress);
  for (let id = row.id + 1; id <= gradeLast(row); id++) room += HIDDEN.get(id)?.mastery || 0;
  return room;
}
// Adds training points with carry-over: a filled row moves on to the next row of the same grade with
// the rest; at the grade's last row the progress stops at mastery (the bottleneck).
function addHiddenProgress(weapons, points) {
  let row = hiddenRow(weapons);
  const out = { added: 0, levelUp: false, full: false };
  if (!row) return out;
  const last = gradeLast(row);
  let left = Math.max(0, points | 0);
  for (;;) {
    if (weapons.hidden.progress >= row.mastery && row.id < last) {
      weapons.hidden.progress -= row.mastery;
      weapons.hidden.id = row.id + 1;
      row = HIDDEN.get(weapons.hidden.id);
      out.levelUp = true;
      continue;
    }
    const room = row.mastery - weapons.hidden.progress;
    if (left <= 0 || room <= 0) break;
    const step = Math.min(room, left);
    weapons.hidden.progress += step;
    left -= step;
    out.added += step;
  }
  out.full = row.id === last && weapons.hidden.progress >= row.mastery;
  return out;
}
// Older saves: progress clamped to the row's mastery, a filled non-last row carried forward.
function normaliseHidden(weapons) {
  const row = hiddenRow(weapons);
  if (!row) {
    weapons.hidden.progress = 0;
    return;
  }
  weapons.hidden.progress = Math.max(0, Math.min(row.mastery, weapons.hidden.progress | 0));
  weapons.hidden.luck = Math.max(0, weapons.hidden.luck | 0);
  addHiddenProgress(weapons, 0);
}
const xiaoFull = (weapons) => {
  const row = xiaoRow(weapons);
  return !!row && weapons.xiao.progress >= row.mastery;
};
const xiaoNext = (weapons) => {
  const row = xiaoRow(weapons);
  return row && row.realRate > 0 ? XIAO.get(row.id + 1) || null : null;
};
const bowNext = (weapons) => {
  const row = bowRow(weapons);
  return row && row.rate > 0 ? BOW.get(row.id + 1) || null : null;
};

// The proc damage the panel promises: At(atk, coef) = Math.round(atk * coef / 0x2710) in
// chunk-X7RXBXQZ, "N% lực tấn công của nhân vật" with N = coef / 100.
const hiddenDamage = (atk, coef) => Math.round((atk * coef) / 10000);

module.exports = {
  luckRules,
  chanceOf,
  nextLuck,
  hiddenRoll,
  hiddenRow,
  bowRow,
  xiaoRow,
  gradeLast,
  hiddenNextRow,
  hiddenNext,
  hiddenNeedsUpgrade,
  hiddenFull,
  hiddenRoom,
  addHiddenProgress,
  normaliseHidden,
  xiaoFull,
  xiaoNext,
  bowNext,
  hiddenDamage,
};
