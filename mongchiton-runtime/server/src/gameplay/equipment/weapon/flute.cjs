// Ống tiêu (Động Tiêu) operations: forge, mastery, hide.
const { props, ITEM } = require('./tables.cjs');
const { init } = require('./state.cjs');
const { pay } = require('./payment.cjs');
const { luckRules, chanceOf, nextLuck, xiaoRow, xiaoFull, xiaoNext } = require('./progress.cjs');

function createFlute({
  roleById,
  random,
  notice,
  bag,
  xiaoState,
  xiaoResult,
  xiaoView,
  changed,
  throttled,
  levelOk,
  tooLow,
}) {
  // --- Ống Tiêu ----------------------------------------------------------------- 788
  function xiao(ws, body) {
    const state = init(ws.role),
      op = body[0];
    if (op === 1) {
      bag(ws);
      xiaoState(ws);
      return true;
    }
    if (op === 6) {
      if (body.length !== 5) throw Error('weapon xiao view length');
      const role = roleById?.(body.readInt32BE(1));
      if (role) xiaoView(ws, role);
      return true;
    }
    // GM-only "Thử nghiệm" button: refused without an invented message (no GM game session here).
    if (op === 100) {
      xiaoResult(ws, op, 2);
      return true;
    }
    const refuse = (text) => {
      notice(ws, text);
      xiaoResult(ws, op, 2);
      xiaoState(ws);
      return true;
    };
    if (!levelOk(ws, 'xiao')) return refuse(tooLow('xiao'));
    const row = xiaoRow(state);
    if (op === 4 || op === 5) {
      if (body.length !== 2) throw Error('weapon xiao use length');
      if (!row) return refuse('Chưa có ống tiêu để sử dụng.');
      if (op === 4) {
        state.xiao.use = body[1] === 1;
        if (!state.xiao.use) state.xiao.visible = false;
      } else state.xiao.visible = body[1] === 1 && state.xiao.use;
      xiaoResult(ws, op, 1, (op === 4 ? state.xiao.use : state.xiao.visible) ? 1 : 0);
      xiaoState(ws);
      changed(ws);
      return true;
    }
    if (op === 2) {
      if (body.length !== 5) throw Error('weapon xiao train length');
      if (!row) return refuse('Chưa có ống tiêu để tu luyện.');
      if (state.xiao.progress >= row.mastery) return refuse('Độ luyện ống tiêu đã đầy.');
      if (throttled(state.xiao)) return true;
      const want = Math.max(1, body.readInt32BE(1));
      const need = Math.ceil((row.mastery - state.xiao.progress) / props.xiaoStonePoints);
      const count = Math.min(want, need);
      const err = pay(ws.role, 0, 0, [[[ITEM.xiaoStone], count]]);
      if (err) return refuse(err.text);
      state.xiao.progress = Math.min(
        row.mastery,
        state.xiao.progress + count * props.xiaoStonePoints,
      );
      xiaoResult(ws, op, 1, state.xiao.progress);
      xiaoState(ws);
      changed(ws);
      return true;
    }
    if (op !== 3) return refuse('Thao tác ống tiêu không hợp lệ.');
    if (body.length !== 2) throw Error('weapon xiao upgrade length');
    const next = xiaoNext(state);
    if (!row) return refuse('Chưa có ống tiêu để nâng đoạn.');
    if (!next) return refuse('Ống tiêu đã đạt đoạn cao nhất.');
    if (!xiaoFull(state)) return refuse('Độ luyện chưa đầy, chưa thể nâng đoạn.');
    if (throttled(state.xiao)) return true;
    const err = pay(ws.role, row.copper, 0, [[[row.goodsId, ITEM.advanced], row.goodsCount]]);
    if (err) return refuse(err.text);
    const rule = luckRules.xiao(row);
    if (random() * 10000 < chanceOf(rule, state.xiao.luck)) {
      state.xiao.id = next.id;
      state.xiao.progress = 0;
      state.xiao.luck = 0;
      xiaoResult(ws, op, 1, next.id);
      notice(ws, 'Ống tiêu đã nâng đoạn: ' + next.name + '.');
    } else {
      state.xiao.luck = nextLuck(rule, state.xiao.luck);
      xiaoResult(ws, op, 0, state.xiao.luck);
    }
    xiaoState(ws);
    changed(ws);
    return true;
  }

  return { xiao };
}

module.exports = { createFlute };
