// The cross-server bag: moving items between it and the normal bag, and claiming rewards.
const { reward } = require('../../character/progression.cjs');
const {
  SERVER_PACKET,
  SLOT_FIRST,
  SLOT_LAST,
  TO_BAG,
  TO_CROSS,
  ZHENQI_MAX,
} = require('./constants.cjs');

function createArenaBag({
  send,
  save,
  writeItem,
  snapshot,
  resources,
  self,
  sheet,
  notice,
  state,
  prestige,
}) {
  function bag(ws) {
    const playerState = state(ws.role);
    send(ws, SERVER_PACKET.bag, (writer) => {
      writer
        .u8(playerState.line || 1)
        .f64(playerState.pending.exp)
        .i32(playerState.pending.prestige)
        .i32(playerState.pending.copper)
        .i16(Math.min(ZHENQI_MAX, playerState.pending.zhenqi))
        .u16(playerState.bag.length);
      for (const item of playerState.bag) writeItem(writer, item);
    });
  }

  // --- cross-server bag -------------------------------------------------------------
  const free = (list) => {
    for (let slot = SLOT_FIRST; slot <= SLOT_LAST; slot++)
      if (!list.some((item) => item.slot === slot)) return slot;
    return 0;
  };
  function move(ws, from, where, to) {
    const role = ws.role,
      playerState = state(role),
      inv = role.inventory;
    if (!inv) return;
    const cross = (slot) => slot >= SLOT_FIRST && slot <= SLOT_LAST;
    const pages = (slot) => slot >= 100 && slot < 100 + (inv.pages || 1) * 30;
    if (where === TO_CROSS) {
      const slot = cross(to) ? to : free(playerState.bag);
      if (!slot || playerState.bag.some((item) => item.slot === slot)) {
        notice(ws, 'Túi Liên Đấu đã đầy.');
        return;
      }
      if (cross(from)) {
        const item = playerState.bag.find((value) => value.slot === from);
        if (item) item.slot = slot;
      } else {
        if (!pages(from)) return;
        const item = inv.slots.find((slot) => slot.slot === from);
        if (!item) return;
        inv.slots = inv.slots.filter((slot) => slot !== item);
        playerState.bag.push({ ...item, slot });
        snapshot(ws);
      }
    } else if (where === TO_BAG) {
      if (!cross(from)) return;
      const item = playerState.bag.find((value) => value.slot === from);
      if (!item) return;
      let slot = pages(to) ? to : 0;
      if (!slot || inv.slots.some((entry) => entry.slot === slot))
        for (let index = 100; index < 100 + (inv.pages || 1) * 30; index++)
          if (!inv.slots.some((slot) => slot.slot === index)) {
            slot = index;
            break;
          }
      if (!slot || inv.slots.some((entry) => entry.slot === slot)) {
        notice(ws, 'Hành trang đã đầy.');
        return;
      }
      playerState.bag = playerState.bag.filter((value) => value !== item);
      inv.slots.push({ ...item, slot });
      snapshot(ws);
    } else return;
    save();
    bag(ws);
  }
  function claim(ws) {
    const playerState = state(ws.role),
      pending = playerState.pending;
    if (!(pending.exp > 0 || pending.prestige > 0 || pending.copper > 0 || pending.zhenqi > 0)) {
      notice(ws, 'Chưa có lợi ích nào để nhận.');
      return;
    }
    const levels = reward(ws.role, pending.exp, pending.copper);
    ws.role.zhenqi ||= { now: 1000, max: 1000000 };
    ws.role.zhenqi.now = Math.min(ws.role.zhenqi.max, (ws.role.zhenqi.now || 0) + pending.zhenqi);
    playerState.prestige += pending.prestige;
    notice(
      ws,
      `Đã nhận: ${pending.exp} EXP, ${pending.prestige} DV Luận Kiếm, ${pending.copper} đồng, ${pending.zhenqi} chân khí.` +
        (levels ? ` Đạt cấp ${ws.role.level}!` : ''),
      0,
    );
    playerState.pending = { exp: 0, prestige: 0, copper: 0, zhenqi: 0 };
    save();
    self(ws);
    sheet(ws);
    resources(ws);
    bag(ws);
    prestige(ws);
  }

  return { bag, move, claim };
}

module.exports = { createArenaBag };
