// Tái tạo thuộc tính (Tẩy luyện, op 3): rebuild the attribute rows of a coloured piece.
//   roll (percent, by the piece's quality, + Đá May Mắn)
//   success → rebuild every row; below purple one more row (and one quality step) may be won;
//             S723 shows old vs new and C708 keeps one of them
//   failure → applied at once: the last row and one quality step are lost, never below blue
// The quality byte is the instance colour the client draws (tooltip scale: 2 blue, 3 green, 4 purple,
// 5/6 gold); its row count is ROWS_BY_QUALITY (gear-options.cjs), so a row and a quality step move
// together.
const { cfg, S_CONFIRM, OP_REROLL } = require('./constants.cjs');
const { inventoryModule, defsById, ROWS_BY_QUALITY, rowMax, wearable } = require('./bonuses.cjs');
const { randomRows } = require('../../../catalog/gear-options.cjs');

// The floor a failure cannot go under, and the top a success cannot rise above.
const QUALITY_BLUE = 2,
  QUALITY_PURPLE = 4;

// The success rate in percent for this quality, or 0 when the piece has no rows to rebuild (white).
const rerollRate = (quality) => cfg.reroll.rateByQuality[quality] || 0;

function createReroll({
  send,
  save,
  random,
  notice,
  itemAt,
  bagCount,
  spend,
  luckyFor,
  refresh,
  result,
  sendInfo,
}) {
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
  const refuse = (ws, slot, text) => {
    notice(ws, text);
    result(ws, OP_REROLL, 0, slot);
  };
  // What the player can pay for, or a refusal text.
  function refusal(role, item, quality) {
    const reroll = cfg.reroll;
    if (!item || !wearable(item)) return 'Hãy bỏ trang bị vào ô.';
    if (!rerollRate(quality)) return 'Trang bị trắng không có thuộc tính để tái tạo.';
    if (bagCount(role, reroll.material) < reroll.materialCount)
      return `Không đủ ${reroll.materialName} (cần ${reroll.materialCount}).`;
    if ((role.copper || 0) < reroll.copper)
      return `Không đủ đồng (cần ${reroll.copper.toLocaleString('vi-VN')}).`;
    return null;
  }
  // A success: fresh rows for this quality, or for the next one when the extra row is won.
  function offer(ws, slot, item, quality) {
    const raised =
      quality < QUALITY_PURPLE && random() * 100 < cfg.reroll.addRowChance ? quality + 1 : quality;
    const definition = defsById.get(item.id),
      fresh = randomRows(definition, ROWS_BY_QUALITY[raised], random);
    ws.equipReroll = { slot, id: item.id, opts: fresh, quality: raised };
    save();
    confirm(ws, slot, definition, item.opts || [], fresh);
  }
  // A failure: one row and one quality step fewer, never below blue.
  function lose(ws, slot, item, quality) {
    if (quality > QUALITY_BLUE) {
      item.quality = quality - 1;
      const kept = (item.opts || []).slice(0, ROWS_BY_QUALITY[item.quality]);
      if (kept.length) item.opts = kept;
      else delete item.opts;
      notice(ws, 'Tái tạo thuộc tính thất bại, trang bị mất một dòng thuộc tính.');
    } else notice(ws, 'Tái tạo thuộc tính thất bại, thuộc tính giữ nguyên.');
    save();
    refresh(ws);
    result(ws, OP_REROLL, 0, slot);
    sendInfo(ws, slot, OP_REROLL);
  }
  function reroll(ws, slot, luckyCount) {
    const role = ws.role,
      item = itemAt(role, slot),
      quality = item ? inventoryModule.qualityOf(item) : 0;
    ws.equipReroll = null;
    const text = refusal(role, item, quality);
    if (text) return refuse(ws, slot, text);
    const lucky = luckyFor(role, luckyCount);
    const rate = Math.min(100, rerollRate(quality) + lucky * cfg.strengthen.luckyBoost);
    role.copper -= cfg.reroll.copper;
    spend(role, cfg.reroll.material, cfg.reroll.materialCount);
    if (lucky > 0) spend(role, cfg.strengthen.luckyItem, lucky);
    if (random() * 100 < rate) offer(ws, slot, item, quality);
    else lose(ws, slot, item, quality);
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
        item.quality = equipReroll.quality;
        applied = true;
        notice(ws, 'Tái tạo thuộc tính thành công, đã đổi thuộc tính mới.');
      } else notice(ws, 'Giữ lại thuộc tính cũ.');
      save();
      refresh(ws);
    }
    result(ws, OP_REROLL, applied ? 1 : 0, slot);
    sendInfo(ws, slot, OP_REROLL);
  }

  return { reroll, agree };
}

module.exports = { createReroll, rerollRate };
