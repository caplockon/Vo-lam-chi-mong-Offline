// Tẩy luyện: rolling new attribute rows and asking the player to keep or drop them.
const { cfg, S_CONFIRM, OP_REROLL } = require('./constants.cjs');
const { inventoryModule, defsById, ROWS_BY_QUALITY, rowMax, wearable } = require('./bonuses.cjs');

function createReroll({
  send,
  save,
  random,
  notice,
  itemAt,
  bagCount,
  spend,
  refresh,
  result,
  sendInfo,
}) {
  // ---- Tẩy luyện (reroll opts): roll -> S723 Confirm -> C708 Agree ------------------------------
  // A coloured piece keeps the row count of its quality; one without a colour rolls rr.lines. Only stats
  // the piece can carry (its optMax) are drawn. A stat repeats only once every other one is used.
  function rollOpts(definition, quality) {
    const reroll = cfg.reroll,
      allowed = reroll.types.filter((type) => rowMax(definition, type) > 0),
      out = [];
    const value =
      ROWS_BY_QUALITY[quality] ||
      reroll.lines.min + Math.floor(random() * (reroll.lines.max - reroll.lines.min + 1));
    let types = [];
    while (out.length < value && allowed.length) {
      if (!types.length) types = allowed.slice();
      const type = types.splice(Math.floor(random() * types.length), 1)[0];
      const [lo, hi] = reroll.valueByType[type],
        max = rowMax(definition, type);
      out.push({ type, val: Math.max(1, Math.round((max * (lo + random() * (hi - lo))) / hi)) });
    }
    return out;
  }
  function confirm(ws, slot, definition, oldOpts, newOpts) {
    const list = (writer, opts) => {
      writer.u8(opts.length);
      for (const option of opts)
        writer.u8(option.type).i32(option.val).i32(rowMax(definition, option.type));
    };
    send(ws, S_CONFIRM, (writer) => {
      writer.u8(OP_REROLL).i16(slot);
      list(writer, oldOpts);
      list(writer, newOpts);
    });
  }
  function reroll(ws, slot) {
    const role = ws.role,
      item = itemAt(role, slot);
    ws.equipReroll = null;
    if (!item || !wearable(item)) {
      notice(ws, 'Hãy bỏ trang bị vào ô.');
      result(ws, OP_REROLL, 0, slot);
      return;
    }
    const reroll = cfg.reroll;
    if (bagCount(role, reroll.material) < reroll.materialCount) {
      notice(ws, `Không đủ ${reroll.materialName} (cần ${reroll.materialCount}).`);
      result(ws, OP_REROLL, 0, slot);
      return;
    }
    if ((role.copper || 0) < reroll.copper) {
      notice(ws, `Không đủ đồng (cần ${reroll.copper.toLocaleString('vi-VN')}).`);
      result(ws, OP_REROLL, 0, slot);
      return;
    }
    role.copper -= reroll.copper;
    spend(role, reroll.material, reroll.materialCount);
    const definition = defsById.get(item.id),
      fresh = rollOpts(definition, inventoryModule.qualityOf(item));
    ws.equipReroll = { slot, id: item.id, opts: fresh };
    save();
    confirm(ws, slot, definition, item.opts || [], fresh);
  }
  function agree(ws, slot, yes) {
    const equipReroll = ws.equipReroll;
    ws.equipReroll = null;
    const item = itemAt(ws.role, slot);
    let applied = false;
    if (
      equipReroll &&
      equipReroll.slot === slot &&
      item &&
      item.id === equipReroll.id &&
      wearable(item)
    ) {
      if (yes) {
        item.opts = equipReroll.opts;
        applied = true;
        notice(ws, 'Tẩy luyện thành công, đã đổi thuộc tính mới.');
      } else notice(ws, 'Giữ lại thuộc tính cũ.');
      save();
      refresh(ws);
    }
    result(ws, OP_REROLL, applied ? 1 : 0, slot);
    sendInfo(ws, slot, OP_REROLL);
  }

  return { reroll, agree };
}

module.exports = { createReroll };
