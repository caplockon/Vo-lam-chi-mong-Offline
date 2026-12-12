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
  C_RESTAR,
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
  OP_RESTAR,
  OP_REROLL,
  OP_INNATE,
  OP_ASCEND,
  OP_GEM_INLAY,
  SIZES,
} = require('./equip-upgrade/constants.cjs');
const {
  inventoryModule,
  defsById,
  TYPE_STAT,
  starSlots,
  litStars,
  highestEmpty,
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
const { createReroll, rerollRate } = require('./equip-upgrade/reroll.cjs');
const { createGems } = require('./equip-upgrade/gems.cjs');
const {
  createGemMerge,
  C_GEM_MERGE,
  OP_GEM_MERGE,
  OP_GEM_MERGE_ALL,
} = require('./equip-upgrade/gem-merge.cjs');
const { createProgressBar } = require('./progress-bar.cjs');

module.exports = function createEquipUpgrade({
  send,
  save,
  inventory,
  self,
  sheet,
  resources,
  onZhenqi,
  random = Math.random,
  schedule,
}) {
  const bar = createProgressBar({ send, schedule });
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
        level = Math.min(starSlots(item), strengthen.maxLevel);
      const max = level >= strengthen.maxLevel;
      return {
        rate: max ? 0 : strengthen.rate[level],
        cost: max ? 0 : strengthen.copper[level],
        material: strengthen.material,
        count: max ? 0 : strengthen.materialCount[level],
        extra: level,
      };
    }
    if (op === OP_RESTAR) {
      const restar = cfg.restar,
        at = highestEmpty(item);
      const none = at < 0;
      return {
        rate: none ? 0 : restar.rate[at],
        cost: none ? 0 : restar.copper[at],
        material: restar.material,
        count: none ? 0 : restar.materialCount[at],
        extra: starSlots(item),
      };
    }
    if (op === OP_REROLL) {
      return {
        rate: item ? rerollRate(inventoryModule.qualityOf(item)) : 0,
        cost: cfg.reroll.copper,
        material: cfg.reroll.material,
        count: cfg.reroll.materialCount,
        extra: (item?.opts || []).length,
      };
    }
    if (op === OP_INNATE) {
      const innate = cfg.innate,
        percent = Math.min(item?.innate || 0, innate.maxLevel),
        max = percent >= innate.maxLevel,
        band = innateBand(percent);
      return {
        rate: max ? 0 : innate.rate[band],
        cost: max ? 0 : innate.copper[band],
        material: innate.material,
        count: max ? 0 : innate.materialCount[band],
        extra: percent,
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

  // ---- Paying for one attempt (strengthen / innate / ascend) -----------------------------------
  // Refuses, with a notice and nothing spent, when the bag lacks the material or the copper.
  function canPay(ws, spec, level) {
    const role = ws.role,
      need = spec.materialCount[level],
      copper = spec.copper[level];
    if (bagCount(role, spec.material) < need) {
      notice(ws, `Không đủ ${spec.materialName} (cần ${need}).`);
      return false;
    }
    if ((role.copper || 0) < copper) {
      notice(ws, `Không đủ đồng (cần ${copper.toLocaleString('vi-VN')}).`);
      return false;
    }
    return true;
  }
  function pay(role, spec, level) {
    role.copper -= spec.copper[level];
    spend(role, spec.material, spec.materialCount[level]);
  }
  function finish(ws, op, ok, slot) {
    save();
    refresh(ws);
    result(ws, op, ok, slot);
    sendInfo(ws, slot, op);
  }
  function forgeable(ws, item, level, maxLevel) {
    if (!item || !wearable(item)) {
      notice(ws, cfg._putText || 'Hãy bỏ trang bị vào ô.');
      return false;
    }
    if (level >= maxLevel) {
      notice(ws, 'Trang bị đã đạt cấp tối đa.');
      return false;
    }
    return true;
  }

  // The Thiên sinh price band of a percent: 0-9 → 0, 10-19 → 1, ... (the last band also takes 100).
  const innateBand = (percent) =>
    Math.min(cfg.innate.rate.length - 1, Math.floor(percent / cfg.innate.bandSize));

  // Đá May Mắn to spend: what the player asked for, at most luckyMax and what the bag holds.
  const luckyFor = (role, asked) =>
    Math.min(asked, cfg.strengthen.luckyMax, bagCount(role, cfg.strengthen.luckyItem));

  // ---- Cường hóa: every attempt adds a star, full on success, empty on failure ---------------
  // The rate is a percent (the client shows `rate + lucky × 3`, capped at 100) and is picked by the
  // number of stars already on the item, full or empty. Đá May Mắn adds luckyBoost each, at most
  // luckyMax (the client picker offers 1-9).
  function strengthen(ws, slot, luckyCount) {
    const spec = cfg.strengthen,
      role = ws.role,
      item = itemAt(role, slot),
      used = starSlots(item);
    if (!forgeable(ws, item, used, spec.maxLevel) || !canPay(ws, spec, used)) return false;
    const lucky = luckyFor(role, luckyCount);
    const rate = Math.min(100, spec.rate[used] + lucky * spec.luckyBoost);
    pay(role, spec, used);
    if (lucky > 0) spend(role, spec.luckyItem, lucky);
    const ok = random() * 100 < rate;
    item.stars = [...(item.stars || []), ok ? 1 : 0];
    notice(
      ws,
      ok
        ? `Cường hóa thành công: ${litStars(item)} sao.`
        : 'Cường hóa thất bại, trang bị nhận một sao rỗng.',
    );
    finish(ws, OP_STRENGTHEN, ok, slot);
    return true;
  }

  // ---- Tái tạo cường hóa: remove the highest empty star ----------------------------------------
  // Priced and rated by that star's position, so a higher empty star costs more and succeeds less.
  function restar(ws, slot, luckyCount) {
    const spec = cfg.restar,
      role = ws.role,
      item = itemAt(role, slot),
      at = highestEmpty(item);
    if (!forgeable(ws, item, 0, 1)) return false;
    if (at < 0) {
      notice(ws, 'Trang bị không có sao rỗng để tái tạo.');
      return false;
    }
    if (!canPay(ws, spec, at)) return false;
    const lucky = luckyFor(role, luckyCount);
    const rate = Math.min(100, spec.rate[at] + lucky * cfg.strengthen.luckyBoost);
    pay(role, spec, at);
    if (lucky > 0) spend(role, cfg.strengthen.luckyItem, lucky);
    const ok = random() * 100 < rate;
    if (ok) {
      const stars = item.stars.filter((_, index) => index !== at);
      if (stars.length) item.stars = stars;
      else delete item.stars;
    }
    notice(
      ws,
      ok
        ? `Tái tạo cường hóa thành công: bỏ sao rỗng thứ ${at + 1}.`
        : 'Tái tạo cường hóa thất bại, các sao giữ nguyên.',
    );
    finish(ws, OP_RESTAR, ok, slot);
    return true;
  }

  // ---- Thiên sinh: a percent of the base stats, priced by its band of 10 ----------------------
  // A success adds gainMin..gainMax percent (capped at maxLevel = 100); a failure keeps it.
  function innate(ws, slot) {
    const spec = cfg.innate,
      role = ws.role,
      item = itemAt(role, slot),
      percent = item?.innate || 0,
      band = innateBand(percent);
    if (!forgeable(ws, item, percent, spec.maxLevel) || !canPay(ws, spec, band)) return false;
    pay(role, spec, band);
    const ok = random() * 100 < spec.rate[band];
    if (ok) {
      const gain = spec.gainMin + Math.floor(random() * (spec.gainMax - spec.gainMin + 1));
      item.innate = Math.min(spec.maxLevel, percent + gain);
      notice(ws, `Thiên sinh thành công: ${item.innate}% thuộc tính cơ bản.`);
    } else notice(ws, `Thiên sinh thất bại, giữ nguyên ${percent}%.`);
    finish(ws, OP_INNATE, ok, slot);
    return true;
  }

  // ---- Thăng cấp: rate in 1/10000, a failure keeps the level ----------------------------------
  function ascend(ws, slot) {
    const spec = cfg.ascend,
      role = ws.role,
      item = itemAt(role, slot),
      cur = item?.ascend || 0;
    if (!forgeable(ws, item, cur, spec.maxLevel) || !canPay(ws, spec, cur)) return false;
    pay(role, spec, cur);
    const ok = Math.floor(random() * 10000) < spec.rate[cur];
    if (ok) {
      item.ascend = cur + 1;
      notice(ws, `Thăng cấp thành công: ${cur + 1}.`);
    } else notice(ws, 'Thăng cấp thất bại, giữ nguyên cấp.');
    finish(ws, OP_ASCEND, ok, slot);
    return true;
  }
  const { reroll, agree } = createReroll({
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
  // Hợp thành bảo thạch shares the bar, so a forge start and a gem merge never overlap.
  const gemMerge = createGemMerge({
    send,
    save,
    inventory,
    notice,
    bar,
    onZhenqi,
    random,
    refresh,
  });

  // Cường hóa, Tái tạo cường hóa, Tái tạo thuộc tính and Thiên sinh play the progress bar first and
  // roll when it ends (progress-bar.cjs). An action that refuses then (the bag changed during the
  // bar) has sent its notice; strengthen, restar and innate send no result on refusal, so it is sent
  // here to clear the client's cover. A successful reroll answers with its confirm dialog instead of
  // a result. C704 has no lucky byte; innate() ignores the argument.
  const barredActions = {
    [C_STRENGTHEN]: { op: OP_STRENGTHEN, action: strengthen },
    [C_RESTAR]: { op: OP_RESTAR, action: restar },
    [C_REROLL]: { op: OP_REROLL, action: reroll },
    [C_INNATE]: { op: OP_INNATE, action: innate },
  };
  function startWithBar(ws, { op, action }, slot, luckyCount) {
    bar.play(ws, op, cfg.waitMs, () => {
      if (action(ws, slot, luckyCount) === false) result(ws, op, false, slot);
    });
  }

  function handle(ws, id, body) {
    if (id === C_INFO) {
      if (body.length !== 7) throw Error('equip info length');
      const op = body[0];
      if (op === OP_GEM_MERGE || op === OP_GEM_MERGE_ALL) {
        if (ws.ready) gemMerge.info(ws, op, body.readInt16BE(1), body.readInt32BE(3));
        return true;
      }
      if (![OP_STRENGTHEN, OP_RESTAR, OP_REROLL, OP_INNATE, OP_ASCEND, OP_GEM_INLAY].includes(op))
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
    if (!(id in SIZES)) return false; // the start packets this module owns
    if (body.length !== SIZES[id]) throw Error('equip packet length');
    if (!ws.ready) return true;
    if (id === C_ASCEND) {
      ascend(ws, body.readInt16BE(4));
      return true;
    }
    const slot = body.readInt16BE(0);
    if (id === C_GEM_MERGE) {
      gemMerge.start(ws, slot, body.readInt32BE(2), body[6] !== 0);
      return true;
    }
    const barred = barredActions[id];
    if (barred) {
      startWithBar(ws, barred, slot, body[6]);
      return true;
    }
    if (id === C_GEM_INLAY) gemInlay(ws, slot, body.readInt32BE(8), body.readInt16BE(6));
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
    starSlots,
    litStars,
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
module.exports.starSlots = starSlots;
module.exports.litStars = litStars;
module.exports.starBonus = starBonus;
module.exports.innateBonus = innateBonus;
module.exports.ascendBonus = ascendBonus;
module.exports.TYPE_STAT = TYPE_STAT;
module.exports.wearable = wearable;
module.exports.cfg = cfg;
module.exports.packets = {
  C_INFO,
  C_STRENGTHEN,
  C_RESTAR,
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
  OP_RESTAR,
  OP_REROLL,
  OP_INNATE,
  OP_ASCEND,
  OP_GEM_INLAY,
  sizes: SIZES,
};
