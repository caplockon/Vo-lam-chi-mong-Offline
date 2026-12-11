// Cung tên operations: forge, mastery, arrows, skills, hide.
const {
  ARROWS,
  BOW_SKILLS,
  ITEM,
  BOW_PURE_STEP,
  HIDDEN_NOTICE,
  BOW_NOTICE,
} = require('./tables.cjs');
const { init } = require('./state.cjs');
const { itemName, pay, bagCount } = require('./payment.cjs');
const { luckRules, chanceOf, nextLuck, bowRow, bowNext } = require('./progress.cjs');

function createBow({
  inventory,
  roleById,
  random,
  notice,
  bag,
  bowState,
  bowResult,
  bowView,
  changed,
  throttled,
  levelOk,
  tooLow,
}) {
  // --- Cung + tên --------------------------------------------------------------- 784
  function bow(ws, body) {
    const state = init(ws.role),
      op = body[0];
    if (op === 1) {
      bag(ws);
      bowState(ws);
      return true;
    }
    if (op === 7) {
      if (body.length !== 5) throw Error('weapon bow view length');
      const role = roleById?.(body.readInt32BE(1));
      if (role) bowView(ws, role);
      return true;
    }
    // GM-only "Thử nghiệm" button: refused without an invented message (no GM game session here).
    if (op === 100) {
      bowResult(ws, op, 2);
      return true;
    }
    // Refusals with an original text show it; LOCAL marks the few with no original counterpart, and
    // the rest (only a malformed client sends them) get the bare status 2.
    const refuse = (text) => {
      if (text) notice(ws, text);
      bowResult(ws, op, 2);
      bowState(ws);
      return true;
    };
    if (!levelOk(ws, 'bow')) return refuse(tooLow('bow'));
    const row = bowRow(state);
    if (op === 3) {
      if (body.length !== 2) throw Error('weapon bow use length');
      if (!row) return refuse(BOW_NOTICE.none);
      state.bow.use = body[1] === 1;
      state.bow.visible = state.bow.use;
      bowResult(ws, op, 1, state.bow.use ? 1 : 0);
      bowState(ws);
      changed(ws);
      return true;
    }
    if (op === 4) {
      if (body.length !== 6) throw Error('weapon bow install length');
      const slot = body[1],
        arrow = body.readInt32BE(2);
      if (!row) return refuse(BOW_NOTICE.none);
      if (slot !== 1 && slot !== 2) return refuse(null);
      if (!ARROWS.has(arrow)) return refuse(BOW_NOTICE.notArrow);
      const target = state.bow.slots[slot - 1];
      if (target.count > 0) return refuse('Hãy tháo tiễn trong ô này trước.'); // LOCAL
      if (state.bow.slots.some((item) => item.item === arrow && item.count > 0))
        return refuse('Loại tiễn này đã được lắp.'); // LOCAL
      if (throttled(state.bow)) return true;
      const count = bagCount(ws.role, arrow);
      if (count < 1) return refuse(HIDDEN_NOTICE.item(itemName(arrow)));
      const err = pay(ws.role, 0, 0, [[[arrow], count]]);
      if (err) return refuse(err.text);
      target.item = arrow;
      target.count = count;
      bowResult(ws, op, 1, arrow);
      bowState(ws);
      changed(ws);
      return true;
    }
    if (op === 5) {
      if (body.length !== 2) throw Error('weapon bow uninstall length');
      const slot = body[1];
      if (slot !== 1 && slot !== 2) return refuse(null);
      const target = state.bow.slots[slot - 1];
      if (target.count < 1) return refuse(null);
      if (throttled(state.bow)) return true;
      if (inventory && !inventory.grant(ws.role, target.item, target.count))
        return refuse(BOW_NOTICE.bagFull);
      const given = target.item;
      target.item = 0;
      target.count = 0;
      bowResult(ws, op, 1, given);
      bowState(ws);
      changed(ws);
      return true;
    }
    if (op === 6) {
      if (body.length !== 5) throw Error('weapon bow learn length');
      // The panel sends the bí kíp's item id; the captured table has no book item ids, so the
      // local server uses the skill id for both (noted in docs/PROTOCOL-BINH-KHI.md).
      const skill = BOW_SKILLS.get(body.readInt32BE(1));
      if (!row) return refuse(BOW_NOTICE.noBowBook);
      if (!skill) return refuse(null);
      if (state.bow.books.includes(skill.id)) return refuse(BOW_NOTICE.bookKnown);
      if (state.bow.books.length >= row.maxSkill) return refuse(BOW_NOTICE.bowTooLow);
      if (throttled(state.bow)) return true;
      const err = pay(ws.role, 0, 0, [[[skill.id], 1]]);
      if (err) return refuse(HIDDEN_NOTICE.item(skill.bookName));
      state.bow.books.push(skill.id);
      bowResult(ws, op, 1, skill.id);
      bowState(ws);
      changed(ws);
      notice(ws, BOW_NOTICE.bookOk); // the page prints nothing for op 6 itself
      return true;
    }
    if (op !== 2) return refuse(null);
    if (body.length !== 2) throw Error('weapon bow upgrade length');
    const next = bowNext(state);
    if (!row) return refuse(BOW_NOTICE.none);
    if (!next) return refuse(BOW_NOTICE.top);
    if (throttled(state.bow)) return true;
    // lucky 0 is the plain upgrade; the panel's "dùng Thần" button sends 2, which spends
    // Long Thú Cân (Thần) instead. The table carries no cost for it, so 1 piece for a
    // guaranteed step is this server's own balance.
    if (body[1] === 2) {
      const err = pay(ws.role, row.copper, 0, [[[ITEM.godTendon], 1]]);
      if (err) return refuse(err.text);
      state.bow.id = next.id;
      state.bow.lucky = 0;
      bowResult(ws, op, 1, next.id);
      bowState(ws);
      changed(ws);
      return true;
    }
    const pure = row.id >= BOW_PURE_STEP;
    const err = pay(ws.role, row.copper, 0, [
      [pure ? [row.goodsId] : [row.goodsId, ITEM.advanced], row.goodsCount],
    ]);
    if (err) return refuse(err.text);
    const rule = luckRules.bow(row);
    if (random() * 10000 < chanceOf(rule, state.bow.lucky)) {
      state.bow.id = next.id;
      state.bow.lucky = 0;
      bowResult(ws, op, 1, next.id);
    } else {
      state.bow.lucky = nextLuck(rule, state.bow.lucky);
      bowResult(ws, op, 0, state.bow.lucky);
    }
    bowState(ws);
    changed(ws);
    return true;
  }

  return { bow };
}

module.exports = { createBow };
