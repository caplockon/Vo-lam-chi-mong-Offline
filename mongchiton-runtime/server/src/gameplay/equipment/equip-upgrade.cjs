// Rèn trang bị — the equipment-upgrade systems the mirrored client (build 7c1bebf98598) drives:
//   • Cường hóa  (strengthen,  op 1,  C701)  → the instance `stars` array
//   • Tẩy luyện  (reroll opts, op 3,  C703 + Agree C708)
//   • Khảm ngọc  (gem inlay/remove, C710/C711) → the instance `gems` array
//   • Thiên sinh (innate,      op 15, C704)  → the instance `innate` byte
//   • Thăng cấp  (ascend,      op 17, C717)  → the instance `ascend` byte
//
// All of these share the equip packet family that chunk-XO7GRDPU.js defines and that the Đồ Đằng
// engrave (tuteng.cjs, op 14) already uses. The mirror panels that send them are m-cuong-hoa
// (strengthen/reroll/innate/ascend), m-da-quy (gems). Packet ids, op numbers, material ids and the
// wire bodies are decoded in docs/PROTOCOL-REN-TRANG-BI.md; the item instance record (`I` reader,
// chunk-LTSCT4IL) carries stars/opts/gems/innate/ascend as variable-length blocks that
// inventory.cjs `writeInstanceTail` now emits. Balance lives in server/data/equipment/equip-upgrade.json and
// is LOCAL (the original formulas are server-side and were not captured).
const {
  cfg,
  C_INFO,
  C_STRENGTHEN,
  C_REROLL,
  C_INNATE,
  C_AGREE,
  C_GEM_INLAY,
  C_GEM_REMOVE,
  C_ASCEND,
  S_INFO,
  S_RESULT,
  S_CONFIRM,
  OP_STRENGTHEN,
  OP_REROLL,
  OP_INNATE,
  OP_ASCEND,
  OP_GEM_INLAY,
  SIZES,
} = require('./equip-upgrade/constants.cjs');
const {
  defsById,
  TYPE_STAT,
  starLevel,
  setStarLevel,
  wearable,
  starBonus,
  innateBonus,
  ascendBonus,
  bonuses,
  setStars,
  setInnate,
  setAscend,
  setOpts,
  setGems,
} = require('./equip-upgrade/bonuses.cjs');
const { createReroll } = require('./equip-upgrade/reroll.cjs');
const { createGems } = require('./equip-upgrade/gems.cjs');

module.exports = function createEquipUpgrade({
  send,
  save,
  inventory,
  self,
  sheet,
  resources,
  random = Math.random,
}) {
  const notice = (ws, sum) => send(ws, 112, (writer) => writer.u8(1).str(sum));
  const bag = (role) => role.inventory?.slots || [];
  const itemAt = (role, slot) => bag(role).find((item) => item.slot === slot);
  const bagCount = (role, id) =>
    bag(role)
      .filter((item) => item.slot >= 100 && item.id === id)
      .reduce((total, item) => total + (item.count || 0), 0);
  function spend(role, id, count) {
    let left = count;
    for (const item of bag(role)) {
      if (item.slot < 100 || item.id !== id || left <= 0) continue;
      const value = Math.min(item.count, left);
      item.count -= value;
      left -= value;
    }
    role.inventory.slots = bag(role).filter((item) => item.count > 0);
    return left === 0;
  }
  const refresh = (ws) => {
    inventory?.snapshot?.(ws);
    inventory?.body?.(ws);
    self?.(ws);
    sheet?.(ws);
    resources?.(ws);
  };
  const result = (ws, op, ok, slot) =>
    send(ws, S_RESULT, (writer) =>
      writer
        .u8(op)
        .u8(ok ? 1 : 0)
        .i16(slot),
    );

  // ---- S720 Info: what the panel shows for the loaded item -------------------------------------
  function infoFor(item, op) {
    const definition = item && defsById.get(item.id);
    if (op === OP_STRENGTHEN) {
      const strengthen = cfg.strengthen,
        level = Math.min(starLevel(item), strengthen.maxLevel);
      const max = level >= strengthen.maxLevel;
      return {
        rate: max ? 0 : strengthen.rate[level],
        cost: max ? 0 : strengthen.copper[level],
        material: strengthen.material,
        count: max ? 0 : strengthen.materialCount[level],
        extra: level,
      };
    }
    if (op === OP_REROLL) {
      return {
        rate: 10000,
        cost: cfg.reroll.copper,
        material: cfg.reroll.material,
        count: cfg.reroll.materialCount,
        extra: (item?.opts || []).length,
      };
    }
    if (op === OP_INNATE) {
      const innate = cfg.innate,
        level = Math.min(item?.innate || 0, innate.maxLevel),
        max = level >= innate.maxLevel;
      return {
        rate: max ? 0 : innate.rate[level],
        cost: max ? 0 : innate.copper[level],
        material: innate.material,
        count: max ? 0 : innate.materialCount[level],
        extra: level,
      };
    }
    if (op === OP_ASCEND) {
      const ascend = cfg.ascend,
        level = Math.min(item?.ascend || 0, ascend.maxLevel),
        max = level >= ascend.maxLevel;
      return {
        rate: max ? 0 : ascend.rate[level],
        cost: max ? 0 : ascend.copper[level],
        material: ascend.material,
        count: max ? 0 : ascend.materialCount[level],
        extra: level,
      };
    }
    if (op === OP_GEM_INLAY) {
      return { rate: 10000, cost: 0, material: 0, count: 0, extra: (item?.gems || []).length };
    }
    void definition;
    return null;
  }
  function sendInfo(ws, slot, op) {
    const item = itemAt(ws.role, slot),
      info = infoFor(item, op);
    if (!info) return;
    send(ws, S_INFO, (writer) =>
      writer
        .u8(op)
        .i16(slot)
        .i32(item && wearable(item) ? item.id : 0)
        .i32(info.rate)
        .i32(info.cost)
        .i32(info.material)
        .i32(info.count)
        .i32(0)
        .i32(info.extra),
    );
  }

  // ---- A levelled upgrade (strengthen / innate / ascend) --------------------------------------
  function levelled(ws, slot, op, spec, luckyCount) {
    const role = ws.role,
      item = itemAt(role, slot);
    if (!item || !wearable(item)) {
      notice(ws, cfg._putText || 'Hãy bỏ trang bị vào ô.');
      return false;
    }
    const cur =
      op === OP_STRENGTHEN
        ? starLevel(item)
        : op === OP_INNATE
          ? item.innate || 0
          : item.ascend || 0;
    if (cur >= spec.maxLevel) {
      notice(ws, 'Trang bị đã đạt cấp tối đa.');
      return false;
    }
    const need = spec.materialCount[cur],
      copper = spec.copper[cur];
    if (bagCount(role, spec.material) < need) {
      notice(ws, `Không đủ ${spec.materialName} (cần ${need}).`);
      return false;
    }
    if ((role.copper || 0) < copper) {
      notice(ws, `Không đủ đồng (cần ${copper.toLocaleString('vi-VN')}).`);
      return false;
    }
    // Đá May Mắn (strengthen only) raises the success rate.
    let lucky = 0,
      rate = spec.rate[cur];
    if (op === OP_STRENGTHEN && luckyCount > 0) {
      lucky = Math.min(
        luckyCount,
        cfg.strengthen.luckyMax,
        bagCount(role, cfg.strengthen.luckyItem),
      );
      rate = Math.min(10000, rate + lucky * cfg.strengthen.luckyBoost);
    }
    role.copper -= copper;
    spend(role, spec.material, need);
    if (lucky > 0) spend(role, cfg.strengthen.luckyItem, lucky);
    const ok = Math.floor(random() * 10000) < rate;
    if (ok) {
      if (op === OP_STRENGTHEN) setStarLevel(item, cur + 1);
      else if (op === OP_INNATE) item.innate = cur + 1;
      else item.ascend = cur + 1;
      notice(ws, upgradeName(op) + ' thành công: ' + (cur + 1) + '.');
    } else if (op === OP_STRENGTHEN && cur >= cfg.strengthen.safeLevel) {
      // High-level failure: a Hồn Phù holds the level, otherwise it drops one.
      if (bagCount(role, cfg.strengthen.protectItem) > 0) {
        spend(role, cfg.strengthen.protectItem, 1);
        notice(
          ws,
          `${upgradeName(op)} thất bại; ${cfg.strengthen.protectName} giữ nguyên cấp ${cur}.`,
        );
      } else {
        setStarLevel(item, cur - 1);
        notice(ws, `${upgradeName(op)} thất bại, tụt xuống cấp ${cur - 1}.`);
      }
    } else {
      notice(ws, upgradeName(op) + ' thất bại, giữ nguyên cấp.');
    }
    save();
    refresh(ws);
    result(ws, op, ok, slot);
    sendInfo(ws, slot, op);
    return true;
  }
  const upgradeName = (op) =>
    op === OP_STRENGTHEN
      ? 'Cường hóa'
      : op === OP_INNATE
        ? 'Thiên sinh'
        : op === OP_ASCEND
          ? 'Thăng cấp'
          : 'Nâng cấp';
  const { reroll, agree } = createReroll({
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
  });
  const { gemInlay, gemRemove } = createGems({
    save,
    inventory,
    notice,
    itemAt,
    spend,
    refresh,
    result,
  });

  function handle(ws, id, body) {
    if (id === C_INFO) {
      if (body.length !== 7) throw Error('equip info length');
      const op = body[0];
      if (![OP_STRENGTHEN, OP_REROLL, OP_INNATE, OP_ASCEND, OP_GEM_INLAY].includes(op))
        return false;
      if (ws.ready) sendInfo(ws, body.readInt16BE(1), op);
      return true;
    }
    if (id === C_AGREE) {
      if (body.length !== 4) throw Error('equip agree length');
      if (body[0] !== OP_REROLL) return false; // op 14 belongs to tuteng; others unused here
      if (ws.ready) agree(ws, body.readInt16BE(1), body[3] !== 0);
      return true;
    }
    if (![C_STRENGTHEN, C_REROLL, C_INNATE, C_ASCEND, C_GEM_INLAY, C_GEM_REMOVE].includes(id))
      return false;
    if (body.length !== SIZES[id]) throw Error('equip packet length');
    if (!ws.ready) return true;
    if (id === C_ASCEND) {
      levelled(ws, body.readInt16BE(4), OP_ASCEND, cfg.ascend, 0);
      return true;
    }
    const slot = body.readInt16BE(0);
    if (id === C_STRENGTHEN) levelled(ws, slot, OP_STRENGTHEN, cfg.strengthen, body[6]);
    else if (id === C_INNATE) levelled(ws, slot, OP_INNATE, cfg.innate, 0);
    else if (id === C_REROLL) reroll(ws, slot);
    else if (id === C_GEM_INLAY) gemInlay(ws, slot, body.readInt32BE(8), body.readInt16BE(6));
    else if (id === C_GEM_REMOVE) gemRemove(ws, slot, body[6]);
    return true;
  }

  return {
    handle,
    bonuses,
    login(ws) {
      void ws;
    }, // the panels are opened by the client; nothing to push at login
    // direct hooks for admin / tests
    setStars,
    setInnate,
    setAscend,
    setOpts,
    setGems,
    starLevel,
    costOf: (op, level) =>
      infoFor({ stars: Array(level || 0).fill(1), innate: level || 0, ascend: level || 0 }, op),
  };
};

// Pure exports (admin, tests, codec, docs read the same numbers).
module.exports.bonuses = bonuses;
module.exports.setStars = setStars;
module.exports.setInnate = setInnate;
module.exports.setAscend = setAscend;
module.exports.setOpts = setOpts;
module.exports.setGems = setGems;
module.exports.starLevel = starLevel;
module.exports.starBonus = starBonus;
module.exports.innateBonus = innateBonus;
module.exports.ascendBonus = ascendBonus;
module.exports.TYPE_STAT = TYPE_STAT;
module.exports.wearable = wearable;
module.exports.cfg = cfg;
module.exports.packets = {
  C_INFO,
  C_STRENGTHEN,
  C_REROLL,
  C_INNATE,
  C_AGREE,
  C_GEM_INLAY,
  C_GEM_REMOVE,
  C_ASCEND,
  S_INFO,
  S_RESULT,
  S_CONFIRM,
  OP_STRENGTHEN,
  OP_REROLL,
  OP_INNATE,
  OP_ASCEND,
  OP_GEM_INLAY,
  sizes: SIZES,
};
