// Shared pieces of the "Công pháp" panel's Dịch Cân Kinh (dich-can-kinh.cjs) and Giáng Long Thập Bát Chưởng
// (giang-long.cjs) tabs. Độc Cô Cửu Kiếm (dugu.cjs) predates this file and keeps its own copies.
// Wire constants are read out of the original client, build 7c1bebf98598 (chunk-TT4VHDC7: the
// opcode tables `L`/`gt`, the status constants H/P/V, the readers mt/xt/yt/vt); see
// docs/PROTOCOL-DOC-CO.md.
const data = require('../../../../resolved-data/client-data/kungfu.json');
const rules = require('../../../data/martial-arts/kungfu-rules.json');

const S_RESULT = 773; // gt.Result 0x305, shared by all three tabs
const S_LOOK = 774; // gt.Look   0x306
const C_GM = 775; // L.GM      0x307, the original server's dev op: `u8 manual · u8 grade`
const OP_LEARN = 1; // `$`, the only op a kungfu Result carries
const STATUS = { FAIL: 0, OK: 1, REFUSED: 2 }; // H / P / V
const MIX_SLOTS = 4; // `X`, the number of i32 mix fields in Gl18State and Look

const items = data.items || [];
const itemName = (id) => items.find((item) => item.id === id)?.name || 'vật phẩm';
// Bag slots only (slot >= 100); worn gear sits below 100, as in inventory.cjs and weapon.cjs.
const bag = (role) => (role.inventory?.slots || []).filter((item) => (item.slot || 0) >= 100);
const count = (role, id) =>
  id
    ? bag(role).reduce((total, item) => (item.id === id ? total + (item.count || 0) : total), 0)
    : 0;
// All or nothing: returns the refusal text and spends nothing, or spends and returns null.
// The Mộng Chí Tôn client defines no item-shortage text for either tab, so the wording is the
// closest original one: Võ Lâm Chi Mệnh notice-table id 68 "Số lượng [$0] của bạn không đủ"
// (resolved-data/volamcm-licensed/raw/bdb3a6e6/assets/notice-table.json).
function take(role, needed) {
  for (const [id, amount] of needed)
    if (count(role, id) < amount) return 'Số lượng [' + itemName(id) + '] của bạn không đủ';
  for (const [id, amount] of needed) {
    let left = amount;
    for (const item of bag(role))
      if (item.id === id && left > 0) {
        const used = Math.min(left, item.count || 0);
        item.count -= used;
        left -= used;
      }
  }
  if (role.inventory) role.inventory.slots = role.inventory.slots.filter((item) => item.count > 0);
  return null;
}
// Grants a skill the tab unlocks, or keeps the one already learned.
function grantSkill(role, id, level = 1) {
  role.known ||= {};
  if (role.known[id]) return false;
  role.known[id] = { level, slot: 0 };
  return true;
}

module.exports = {
  data,
  rules,
  items,
  itemName,
  count,
  take,
  grantSkill,
  S_RESULT,
  S_LOOK,
  C_GM,
  OP_LEARN,
  STATUS,
  MIX_SLOTS,
};
