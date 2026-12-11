// Outgoing Binh khí packets: own state, operation results, and the view of another player.
const { init } = require('./state.cjs');
const {
  hiddenRow,
  xiaoRow,
  gradeLast,
  hiddenNeedsUpgrade,
  xiaoFull,
  xiaoNext,
} = require('./progress.cjs');

function createWeaponPackets({ send, statsOf, now }) {
  // S781/S783 level and levelMax. The page draws "Cấp luyện: level/levelMax" and enables "Nâng cấp"
  // only when level === levelMax, progress === mastery and level < data.hidden.length (28); the
  // upgrade window itself then needs needUpgrade and hiddenNext (chunk-X7RXBXQZ nt.renderLevel / et).
  // That guard only makes sense with level = the row id and levelMax = the last row id of the grade
  // (INFERRED: the train window labels the same pair "Độ luyện", and no capture exists).
  const levelPair = (weapons, row) => (row ? [row.id, gradeLast(row)] : [0, 0]);
  function hiddenState(ws) {
    const state = init(ws.role),
      row = hiddenRow(state),
      [level, levelMax] = levelPair(state, row);
    ws.hiddenStateAt = now();
    send(ws, 781, (writer) =>
      writer
        .u8(row ? 1 : 0)
        .i32(state.hidden.id)
        .i32(state.hidden.progress)
        .i32(level)
        .i32(levelMax)
        .i32(state.hidden.luck)
        .u8(state.hidden.use ? 1 : 0)
        .u8(state.hidden.attr ? 1 : 0)
        .u8(state.hidden.unsealed ? 1 : 0)
        .u8(0) // nowKf: no khí công state for ám khí on this server
        .i32(row ? row.skillId : 0)
        .u8(hiddenNeedsUpgrade(state) ? 1 : 0),
    );
  }
  function hiddenResult(ws, op, status, next = 0, value = 0) {
    send(ws, 782, (writer) => writer.u8(op).u8(status).u8(next).i32(value));
  }
  function bowState(ws) {
    const state = init(ws.role);
    send(ws, 785, (writer) => {
      writer
        .i32(state.bow.id)
        .u8(state.bow.use ? 1 : 0)
        .u8(state.bow.visible ? 1 : 0)
        .i32(state.bow.lucky)
        .u8(state.bow.books.length);
      for (const id of state.bow.books) writer.i32(id);
      for (const slot of state.bow.slots) writer.i32(slot.item).i32(slot.count);
    });
  }
  function bowResult(ws, op, status, value = 0) {
    send(ws, 786, (writer) => writer.u8(op).u8(status).i32(value));
  }
  function xiaoState(ws) {
    const state = init(ws.role),
      row = xiaoRow(state);
    send(ws, 789, (writer) =>
      writer
        .u8(state.xiao.id)
        .i32(state.xiao.progress)
        .i32(state.xiao.luck)
        .u8(state.xiao.use ? 1 : 0)
        .u8(state.xiao.visible ? 1 : 0)
        // 0 none, 1 đang tu luyện, 2 độ luyện đã đầy (the panel only opens the upgrade window on 2)
        .u8(!row ? 0 : xiaoFull(state) ? 2 : 1)
        .u8(xiaoNext(state) ? 2 : 0),
    );
  }
  function xiaoResult(ws, op, status, value = 0) {
    send(ws, 790, (writer) => writer.u8(op).u8(status).i32(value));
  }
  function hiddenView(ws, role) {
    const state = init(role),
      row = hiddenRow(state),
      [level, levelMax] = levelPair(state, row);
    let atk = 0;
    try {
      atk = Math.max(0, Math.floor(statsOf(role)?.atk || 0));
    } catch {
      atk = 0;
    }
    send(ws, 783, (writer) =>
      writer
        .u32(role.id)
        .str(role.name || '')
        .i32(state.hidden.id)
        .i32(state.hidden.progress)
        .i32(level)
        .i32(levelMax)
        .u8(state.hidden.use ? 1 : 0)
        .u8(state.hidden.attr ? 1 : 0)
        .u8(state.hidden.unsealed ? 1 : 0)
        // The inspected character's attack: the page shows At(atk, coef) like the owner's own page.
        .i32(atk),
    );
  }
  function bowView(ws, role) {
    const state = init(role);
    send(ws, 787, (writer) => {
      writer
        .u32(role.id)
        .str(role.name || '')
        .i32(state.bow.id)
        .u8(state.bow.use ? 1 : 0)
        .u8(state.bow.books.length);
      for (const id of state.bow.books) writer.i32(id);
      for (const slot of state.bow.slots) writer.i32(slot.item).i32(slot.count);
    });
  }
  function xiaoView(ws, role) {
    const state = init(role);
    send(ws, 791, (writer) =>
      writer
        .u32(role.id)
        .str(role.name || '')
        .u8(state.xiao.id)
        .i32(state.xiao.progress)
        .u8(state.xiao.use ? 1 : 0),
    );
  }

  return {
    hiddenState,
    hiddenResult,
    bowState,
    bowResult,
    xiaoState,
    xiaoResult,
    hiddenView,
    bowView,
    xiaoView,
  };
}

module.exports = { createWeaponPackets };
