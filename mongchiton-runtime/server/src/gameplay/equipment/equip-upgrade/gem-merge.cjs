// Hợp thành bảo thạch: the merge tab of the gem window (NPC Hòa Trác, function 19;
// client-readable main/071-gem-view.js GemView, store in main/073-ascend-view.js).
//   C700 Info   u8 op (8, or 16 with "merge all" ticked) · i16 slot · i32 itemId
//   C709 Merge  i16 slot · i32 itemId · u8 all
//   S720 Info   u8 op · i16 slot · i32 itemId · i32 rate (percent) · i32 cost (chân khí) · i32 material
//               · i32 count (gems an attempt needs) · i32 reward (the gem it makes) · i32 extra
//               The window reads op-8 replies only, so a merge-all query is answered as op 8 too.
//   S721 Bar    u8 op 8 · i32 ms ("#新宝石合成中")
//   S724 Result u8 ok · i32 reward · i16 made · i32 itemId · i16 back · i16 remain · i16 slot
// The rules are LOCAL (equip-upgrade.json `gemMerge`); docs/PROTOCOL-REN-TRANG-BI.md has the notes.
const { cfg, C_GEM_MERGE, S_INFO } = require('./constants.cjs');
const { gemInfo, tierOf, nextGem } = require('./gem-catalog.cjs');

const rule = cfg.gemMerge;
const S_GEM_MERGE = 724;
const OP_GEM_MERGE = rule.op; // 8
const OP_GEM_MERGE_ALL = rule.opAll; // 16
const I16_MAX = 0x7fff;
const FIRST_BAG_SLOT = 100;

const bagStacks = (role, id) =>
  (role.inventory?.slots || []).filter((item) => item.slot >= FIRST_BAG_SLOT && item.id === id);
const bagCount = (role, id) => bagStacks(role, id).reduce((total, item) => total + item.count, 0);

// Takes `count` of `id`, the chosen slot first. The caller checked there are enough.
function spendFrom(role, id, count, firstSlot) {
  const stacks = bagStacks(role, id).sort(
    (a, b) => (b.slot === firstSlot) - (a.slot === firstSlot),
  );
  let left = count;
  for (const item of stacks) {
    const used = Math.min(item.count, left);
    item.count -= used;
    left -= used;
  }
  role.inventory.slots = role.inventory.slots.filter((item) => item.count > 0);
}

// The gem at `slot` and what merging it makes, or { error }.
function recipeAt(role, slot, itemId) {
  const stack = bagStacks(role, itemId).find((item) => item.slot === slot);
  if (!stack) return { error: 'Hãy đặt bảo thạch vào ô.' };
  if (!tierOf(itemId)) return { error: 'Vật phẩm này không phải bảo thạch.' };
  const reward = nextGem(itemId);
  if (!reward) return { error: 'Bảo thạch loại 6 là loại cao nhất, không thể hợp thành thêm.' };
  return { stack, reward, tier: rule.tiers[String(tierOf(itemId))] };
}

// How many attempts one start makes: one from the chosen stack, or every one the bag allows.
const attemptsFor = (role, recipe, all) =>
  all
    ? Math.floor(bagCount(role, recipe.stack.id) / rule.pieces)
    : Math.min(1, Math.floor(recipe.stack.count / rule.pieces));

// Why a start cannot go ahead, or null.
function refusal(role, recipe, attempts) {
  if (recipe.error) return recipe.error;
  if (attempts < 1) return `Cần ${rule.pieces} viên bảo thạch cùng loại.`;
  if ((role.zhenqi?.now || 0) < attempts * recipe.tier.zhenqi) return 'Chân khí không đủ';
  return null;
}

// The bag slot the window should keep: the chosen stack if it still holds the gem, else another
// stack of it, else the stack of the new gem (the window then shows that one).
function slotAfter(role, slot, itemId, reward) {
  const left = bagStacks(role, itemId);
  if (left.some((item) => item.slot === slot)) return slot;
  return (left[0] || bagStacks(role, reward)[0])?.slot ?? slot;
}

function createGemMerge({ send, save, inventory, notice, bar, onZhenqi, random, refresh }) {
  const reply = (ws, outcome) =>
    send(ws, S_GEM_MERGE, (writer) =>
      writer
        .u8(outcome.ok ? 1 : 0)
        .i32(outcome.reward)
        .i16(outcome.made)
        .i32(outcome.itemId)
        .i16(outcome.back)
        .i16(Math.min(I16_MAX, outcome.remain))
        .i16(outcome.slot),
    );
  const refuse = (ws, reason, slot, itemId) => {
    notice(ws, reason);
    reply(ws, { ok: false, reward: 0, made: 0, itemId, back: 0, remain: 0, slot });
  };

  function info(ws, op, slot, itemId) {
    const role = ws.role,
      recipe = recipeAt(role, slot, itemId);
    if (recipe.error) return notice(ws, recipe.error);
    const attempts = Math.max(1, attemptsFor(role, recipe, op === OP_GEM_MERGE_ALL));
    send(ws, S_INFO, (writer) =>
      writer
        .u8(OP_GEM_MERGE)
        .i16(slot)
        .i32(itemId)
        .i32(recipe.tier.rate)
        .i32(attempts * recipe.tier.zhenqi)
        .i32(0)
        .i32(rule.pieces)
        .i32(recipe.reward)
        .i32(0),
    );
  }

  // Plays the bar, or refuses at once. Nothing is decided or spent until the bar ends.
  function start(ws, slot, itemId, all) {
    if (bar.busy(ws)) return;
    const role = ws.role,
      recipe = recipeAt(role, slot, itemId),
      reason = refusal(role, recipe, recipe.error ? 0 : attemptsFor(role, recipe, all));
    if (reason) return refuse(ws, reason, slot, itemId);
    bar.play(ws, OP_GEM_MERGE, cfg.waitMs, () => merge(ws, slot, itemId, all));
  }

  // Rolls each attempt: a success turns `pieces` gems into the next loại, a failure loses failLoss
  // of them. The chân khí is spent either way. A full bag undoes everything. The bag is checked again
  // here, since it may have changed while the bar ran.
  function merge(ws, slot, itemId, all) {
    const role = ws.role,
      recipe = recipeAt(role, slot, itemId),
      attempts = recipe.error ? 0 : attemptsFor(role, recipe, all),
      reason = refusal(role, recipe, attempts);
    if (reason) return refuse(ws, reason, slot, itemId);
    const rolls = Array.from({ length: attempts }, () => random() * 100 < recipe.tier.rate);
    const made = rolls.filter(Boolean).length,
      failed = attempts - made,
      before = { slots: role.inventory.slots.map((item) => ({ ...item })), qi: role.zhenqi.now };
    spendFrom(role, itemId, made * rule.pieces + failed * rule.failLoss, slot);
    role.zhenqi.now -= attempts * recipe.tier.zhenqi;
    if (made > 0 && !inventory.grant(role, recipe.reward, made)) {
      role.inventory.slots = before.slots;
      role.zhenqi.now = before.qi;
      return refuse(ws, 'Túi đã đầy, hãy dọn bớt túi rồi hợp thành lại.', slot, itemId);
    }
    save();
    refresh(ws);
    onZhenqi?.(ws);
    notice(ws, summary(made, failed, recipe.reward));
    reply(ws, {
      ok: made > 0,
      reward: recipe.reward,
      made,
      itemId,
      back: failed * (rule.pieces - rule.failLoss),
      remain: bagCount(role, itemId),
      slot: slotAfter(role, slot, itemId, recipe.reward),
    });
  }

  const summary = (made, failed, reward) => {
    const lost = failed > 0 ? ` ${failed} lần thất bại, mất ${failed * rule.failLoss} viên.` : '';
    if (made === 0) return `Hợp thành thất bại, mất ${failed * rule.failLoss} viên bảo thạch.`;
    return `Hợp thành thành công ${made} viên ${gemInfo(reward).name}.${lost}`;
  };

  return { info, start };
}

module.exports = { createGemMerge, C_GEM_MERGE, S_GEM_MERGE, OP_GEM_MERGE, OP_GEM_MERGE_ALL };
