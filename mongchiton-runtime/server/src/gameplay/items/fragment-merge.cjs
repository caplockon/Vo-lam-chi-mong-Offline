// Ghép NL & bí kíp — Lôi Đại Thiết (NPC 1708, nickname Ghép, Tương Dương) combines the fragments
// (Mảnh …) of a manual, a mount skill book or a formation into the finished item.
//
// The client's window: NPC function 5 (equipment-packets Synth) opens the "Vật phẩm ghép" window,
// whose "Ghép NL&bí kíp" tab (main/075-canvas-view.js CanvasView) takes a kind-9 item as op 6
// MergeBook and sends:
//   C2202 MergeInfo  u8 op · i16 slot · i32 itemId
//   C2203 Merge      i16 slot · i32 itemId · u8 lucky count
// and reads:
//   S2213 MergeInfo  u8 op · i16 slot · i32 itemId · i32 price (chân khí) · i32 rate (percent)
//                    · u8 merge · u8 failed (sub pieces; the bag must hold failed + 1) · i32 reward
//   S721  Bar        u8 op · i32 ms (the equipment store's progress bar: "Đang ghép nguyên liệu…")
//   S722  Result     u8 op · u8 ok · i16 slot (the equipment store's shared result packet)
// An attempt that can start plays the bar for cfg.waitMs; the roll happens when it ends.
// docs/PROTOCOL-GHEP.md has the full notes.
//
// Which fragments he takes comes from the original item data: every fragment whose description
// names Lôi Đại Thiết makes the item 100 ids below it. The rules are LOCAL, the operator's
// (server/data/items/fragment-merge.json): every recipe takes 3 pieces, a failure loses 2, and the
// rate and chân khí cost depend on the result's group (tâm pháp below mount skill books). A client
// patch (merge-piece-count) shows the 3 in the material slot.
const cfg = require('../../../data/items/fragment-merge.json');
const { itemDefinitions } = require('./inventory.cjs');

const C_MERGE_INFO = 2202;
const C_MERGE = 2203;
const S_MERGE_INFO = 2213;
const S_BAR = 721;
const S_RESULT = 722;
const S_NOTICE = 112;
const SYNTH_FUNCTION = 5;
const SIZES = { [C_MERGE_INFO]: 7, [C_MERGE]: 7 };
const FRAGMENT_KIND = 9;
const RESULT_ID_OFFSET = 100;
const NPC_NAME = 'Lôi Đại Thiết';
const GROUP_SIZE = 1000; // a result's group is its id / 1000: 52 bí kíp, 53 tâm pháp, …
const NOT_MATERIAL = 'Vật phẩm này không phải nguyên liệu ghép';
const SOCKET_OPEN = 1;
// S722 slot of a refused attempt (nothing rolled, nothing spent). A failed roll keeps the real slot,
// which the patched "Ghép SL lớn" reads: it goes on after a failure and stops on a refusal.
const REFUSED_SLOT = -1;
const defaultSchedule = (callback, ms) => setTimeout(callback, ms).unref();
// A test socket has no readyState; a real one must still be open when the bar ends.
const connected = (ws) =>
  ws.ready && (ws.readyState === undefined || ws.readyState === SOCKET_OPEN);

// fragment id → { result, group }, read once from the catalog. group is its fragment-merge.json row.
function buildRecipes(definitions) {
  const byId = new Map(definitions.map((definition) => [definition.id, definition]));
  const entries = definitions
    .filter(
      (definition) =>
        definition.kind === FRAGMENT_KIND && (definition.desc || '').includes(NPC_NAME),
    )
    .map((definition) => {
      const result = definition.id - RESULT_ID_OFFSET;
      return [definition.id, { result, group: cfg.groups[Math.floor(result / GROUP_SIZE)] }];
    })
    .filter(([, recipe]) => byId.has(recipe.result) && recipe.group);
  return new Map(entries);
}
const recipes = buildRecipes(itemDefinitions);

const bagItems = (role) => (role.inventory?.slots || []).filter((item) => item.slot >= 100);
const bagCount = (role, id) =>
  bagItems(role)
    .filter((item) => item.id === id)
    .reduce((total, item) => total + item.count, 0);
// Takes `count` of `id` from the bag, the given slot first. The caller checked the count.
function spend(role, id, count, firstSlot) {
  const stacks = bagItems(role)
    .filter((item) => item.id === id)
    .sort((a, b) => (b.slot === firstSlot) - (a.slot === firstSlot));
  let left = count;
  for (const item of stacks) {
    const used = Math.min(item.count, left);
    item.count -= used;
    left -= used;
  }
  role.inventory.slots = role.inventory.slots.filter((item) => item.count > 0);
}

module.exports = function createFragmentMerge({
  send,
  save,
  inventory,
  onZhenqi,
  random = Math.random,
  schedule = defaultSchedule,
}) {
  const busy = new WeakSet(); // sockets whose progress bar is running
  const notice = (ws, text) => send(ws, S_NOTICE, (writer) => writer.u8(1).str(text));
  const result = (ws, ok, slot) =>
    send(ws, S_RESULT, (writer) =>
      writer
        .u8(cfg.op)
        .u8(ok ? 1 : 0)
        .i16(slot),
    );
  const recipeAt = (role, slot, itemId) => {
    const item = bagItems(role).find((entry) => entry.slot === slot);
    return item && item.id === itemId ? recipes.get(itemId) : undefined;
  };

  function mergeInfo(ws, op, slot, itemId) {
    const recipe = recipeAt(ws.role, slot, itemId);
    if (!recipe) return notice(ws, NOT_MATERIAL);
    send(ws, S_MERGE_INFO, (writer) =>
      writer
        .u8(op)
        .i16(slot)
        .i32(itemId)
        .i32(recipe.group.zhenqi)
        .i32(recipe.group.rate)
        .u8(1)
        .u8(cfg.pieces - 1)
        .i32(recipe.result),
    );
  }

  // Why the attempt cannot start, or null. Nothing is spent when it cannot.
  function refusal(role, recipe, itemId) {
    if (!recipe) return NOT_MATERIAL;
    if (bagCount(role, itemId) < cfg.pieces)
      return `Nguyên liệu không đủ (cần ${cfg.pieces} mảnh).`;
    if ((role.zhenqi?.now || 0) < recipe.group.zhenqi) return 'Chân khí không đủ';
    return null;
  }

  function refuse(ws, reason) {
    notice(ws, reason);
    result(ws, false, REFUSED_SLOT);
  }

  // Starts the progress bar, or refuses at once. The bar is cosmetic: nothing is decided or spent
  // until it ends, so leaving mid-bar costs nothing. Another start while it runs is ignored (the
  // client blocks it too, until the result or ms + 3 s).
  function start(ws, slot, itemId, askedLucky) {
    if (busy.has(ws)) return;
    const reason = refusal(ws.role, recipeAt(ws.role, slot, itemId), itemId);
    if (reason) return refuse(ws, reason);
    busy.add(ws);
    send(ws, S_BAR, (writer) => writer.u8(cfg.op).i32(cfg.waitMs));
    schedule(() => {
      busy.delete(ws);
      if (connected(ws)) merge(ws, slot, itemId, askedLucky);
    }, cfg.waitMs);
  }

  // Success spends every piece and gives the result; failure loses failLoss pieces. The chân khí and
  // the Đá May Mắn are spent either way. A full bag undoes the whole attempt. The bag is checked
  // again here, since it may have changed while the bar ran.
  function merge(ws, slot, itemId, askedLucky) {
    const role = ws.role,
      recipe = recipeAt(role, slot, itemId),
      reason = refusal(role, recipe, itemId);
    if (reason) return refuse(ws, reason);
    const rule = recipe.group,
      lucky = Math.min(askedLucky, cfg.luckyMax, bagCount(role, cfg.luckyItem)),
      rate = Math.min(100, rule.rate + lucky * cfg.luckyBoost),
      ok = random() * 100 < rate,
      before = { slots: role.inventory.slots.map((item) => ({ ...item })), qi: role.zhenqi.now };
    spend(role, itemId, ok ? cfg.pieces : cfg.failLoss, slot);
    if (lucky > 0) spend(role, cfg.luckyItem, lucky);
    role.zhenqi.now -= rule.zhenqi;
    if (ok && !inventory.grant(role, recipe.result, 1)) {
      role.inventory.slots = before.slots;
      role.zhenqi.now = before.qi;
      return refuse(ws, 'Túi đã đầy, hãy dọn bớt túi rồi ghép lại.');
    }
    save();
    inventory.snapshot?.(ws);
    onZhenqi?.(ws);
    notice(ws, ok ? 'Ghép thành công!' : `Ghép thất bại, mất ${cfg.failLoss} mảnh.`);
    return result(ws, ok, slot);
  }

  function handle(ws, id, body) {
    if (!(id in SIZES)) return false;
    if (body.length !== SIZES[id]) throw Error('fragment merge length');
    if (!ws.ready) return true;
    if (id === C_MERGE_INFO) mergeInfo(ws, body[0], body.readInt16BE(1), body.readInt32BE(3));
    else start(ws, body.readInt16BE(0), body.readInt32BE(2), body[6]);
    return true;
  }

  return { handle };
};

module.exports.recipes = recipes;
module.exports.SIZES = SIZES;
module.exports.C_MERGE_INFO = C_MERGE_INFO;
module.exports.C_MERGE = C_MERGE;
module.exports.S_MERGE_INFO = S_MERGE_INFO;
module.exports.S_BAR = S_BAR;
module.exports.S_RESULT = S_RESULT;
module.exports.REFUSED_SLOT = REFUSED_SLOT;
module.exports.SYNTH_FUNCTION = SYNTH_FUNCTION;
