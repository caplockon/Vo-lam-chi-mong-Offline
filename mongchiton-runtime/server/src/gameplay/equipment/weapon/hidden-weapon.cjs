// Ám khí operations (C op byte): upgrade, mastery, attribute, hide.
const {
  props,
  ITEM,
  HIDDEN_TOO_LOW,
  BIA_THAN_KY,
  BIA_THAN_KY_GRADE,
  UNSEAL_ITEM,
  UNSEAL_GRADE,
  HIDDEN_LUCK_STEP,
  HIDDEN_NOTICE,
} = require('./tables.cjs');
const { init } = require('./state.cjs');
const { itemName, shortOf, pay, bagCount } = require('./payment.cjs');
const {
  hiddenRoll,
  hiddenRow,
  hiddenNext,
  hiddenNeedsUpgrade,
  hiddenRoom,
  addHiddenProgress,
} = require('./progress.cjs');

function createHiddenWeapon({
  roleById,
  random,
  notice,
  bag,
  hiddenState,
  hiddenResult,
  hiddenView,
  changed,
  throttled,
  levelOk,
}) {
  // --- Ám khí ------------------------------------------------------------------- 780
  // Payment of one upgrade attempt: copper, chân khí and upGoodsCount of the row's material, which
  // "Nguyên liệu cao cấp" (9298) may stand in for (the panel counts the two together). From grade 3 up
  // one Bia Thần Kỳ replaces the material when the two are short (LOCAL reading of its item text).
  function hiddenCost(role, row) {
    const needs = row.upGoodsId ? [[[row.upGoodsId, ITEM.advanced], row.upGoodsCount]] : [];
    const short = shortOf(role, row.upCopper, row.upZhenqi, needs);
    if (short?.why === 'item' && row.grade >= BIA_THAN_KY_GRADE && bagCount(role, BIA_THAN_KY) >= 1)
      return { needs: [[[BIA_THAN_KY], 1]], short: null };
    return { needs, short };
  }
  // Body sizes of C780 per op (the store writers in main.js): a wrong size closes the socket even
  // when the op would be refused anyway.
  const HIDDEN_LENGTH = { 2: 2, 3: 2, 4: 2, 5: 1, 6: 1, 7: 5 };
  function hidden(ws, body) {
    const state = init(ws.role),
      op = body[0];
    if (HIDDEN_LENGTH[op] && body.length !== HIDDEN_LENGTH[op]) throw Error('weapon hidden length');
    if (op === 1) {
      bag(ws);
      hiddenState(ws);
      return true;
    }
    if (op === 7) {
      if (body.length !== 5) throw Error('weapon hidden view length');
      const role = roleById?.(body.readInt32BE(1));
      if (role) hiddenView(ws, role);
      return true;
    }
    // Refusals with an original text show it; the rest only get S782 status 2 (the client prints
    // nothing for it) rather than an invented message.
    const refuse = (text, value = 0) => {
      if (text) notice(ws, text);
      hiddenResult(ws, op, 2, 0, value);
      hiddenState(ws);
      return true;
    };
    // The page's GM-only "Thử nghiệm" button (shown only when env.gm). This server has no GM session
    // on the game socket, so it is refused; the admin panel grants ám khí instead.
    if (op === 100) return refuse(null);
    if (!levelOk(ws, 'hidden')) return refuse(HIDDEN_TOO_LOW);
    const row = hiddenRow(state);
    if (!row) return refuse(null);
    if (op === 2) {
      if (body.length !== 2) throw Error('weapon hidden use length');
      state.hidden.use = body[1] === 1;
      hiddenResult(ws, op, 1, 0, state.hidden.use ? 1 : 0);
      hiddenState(ws);
      changed(ws);
      return true;
    }
    if (op === 5) {
      // One-way activation of the hidden attack (+1000, the client's attrOk). No button of this
      // client build sends it and its original condition was not captured.
      if (body.length !== 1) throw Error('weapon hidden attr length');
      if (state.hidden.attr) return refuse(null, 1);
      state.hidden.attr = true;
      hiddenResult(ws, op, 1, 0, 1);
      hiddenState(ws);
      changed(ws);
      return true;
    }
    if (op === 6) {
      // Đá Mở Khóa Ám Khí: only a grade-7 (Khổng Tước Linh) ám khí can be unsealed.
      if (body.length !== 1) throw Error('weapon hidden unseal length');
      if (state.hidden.unsealed || row.grade < UNSEAL_GRADE) return refuse(null);
      if (throttled(state.hidden)) return refuse(null);
      const err = pay(ws.role, 0, 0, [[[UNSEAL_ITEM], 1]]);
      if (err) return refuse(err.text);
      state.hidden.unsealed = true;
      hiddenResult(ws, op, 1, 0, 1);
      hiddenState(ws);
      changed(ws);
      return true;
    }
    if (op === 3) {
      // The train window's "Tăng tốc" sends 1 (one Đá Ám Khí, +50 độ luyện, its trainHint) and "Dùng
      // tất cả" sends 2 (as many as the grade's bottleneck still takes). Progress carries over from a
      // filled row to the next row of the same grade.
      if (body.length !== 2) throw Error('weapon hidden train length');
      const room = hiddenRoom(state);
      if (room <= 0) return refuse(HIDDEN_NOTICE.trainFull);
      if (throttled(state.hidden)) return refuse(null);
      const stock = bagCount(ws.role, ITEM.hiddenStone);
      const need = Math.ceil(room / props.xiaoStonePoints);
      const count = Math.min(body[1] === 2 ? stock : 1, need);
      if (count < 1 || stock < count) return refuse(HIDDEN_NOTICE.item(itemName(ITEM.hiddenStone)));
      const err = pay(ws.role, 0, 0, [[[ITEM.hiddenStone], count]]);
      if (err) return refuse(err.text);
      const name = row.name;
      const step = addHiddenProgress(state, count * props.xiaoStonePoints);
      hiddenResult(ws, op, 1, 0, state.hidden.progress);
      notice(ws, HIDDEN_NOTICE.trained(name, step.added, count));
      hiddenState(ws);
      changed(ws);
      return true;
    }
    if (op !== 4) return refuse(null);
    if (body.length !== 2) throw Error('weapon hidden upgrade length');
    const next = hiddenNext(state);
    if (!next) return refuse(HIDDEN_NOTICE.top);
    if (!hiddenNeedsUpgrade(state)) return refuse(HIDDEN_NOTICE.notFull);
    if (throttled(state.hidden)) return refuse(null, state.hidden.luck);
    const cost = hiddenCost(ws.role, row);
    if (cost.short) return refuse(cost.short.text, state.hidden.luck);
    pay(ws.role, row.upCopper, row.upZhenqi, cost.needs);
    if (hiddenRoll(row, state.hidden.luck, random)) {
      state.hidden.id = next.id;
      state.hidden.progress = 0;
      state.hidden.luck = 0;
      // The page prints its own upOk ("Thăng cấp Ám Khí thành công") on status 1.
      hiddenResult(ws, op, 1, 0, next.id);
    } else {
      state.hidden.luck += HIDDEN_LUCK_STEP;
      // next = 2 lets the panel's auto-upgrade try again 500 ms later; anything else stops it.
      const again = !hiddenCost(ws.role, row).short;
      hiddenResult(ws, op, 0, again ? 2 : 0, state.hidden.luck);
      notice(ws, HIDDEN_NOTICE.failed);
    }
    hiddenState(ws);
    changed(ws);
    return true;
  }

  return { hidden };
}

module.exports = { createHiddenWeapon };
