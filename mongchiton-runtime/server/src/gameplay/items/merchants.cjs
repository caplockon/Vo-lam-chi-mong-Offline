// Which NPCs are merchants, and the shop row of their S320 menu. Shared by inventory.cjs (the shop
// itself) and tasks.cjs (a merchant who also has quests shows the shop and the quests in one menu).
const { SHOP_TYPE_BY_NICKNAME } = require('../../catalog/shop-types.cjs');
// NPCs that sell a hand-set list of goods, by NPC id: one file per NPC in catalog/npc/.
const { NPC_SHOPS } = require('../../catalog/npc/index.cjs');
const MERCHANT_NPC_TYPE = 3;

// The item ids only this NPC sells, or null when its goods follow from its nickname.
const ownItems = (npc) => NPC_SHOPS[npc.id]?.items.map((entry) => entry.id) || null;

// A hand-set shop's goods rows: the catalog definition with the shop's price (its own `price`, else
// the catalog buyPrice). An item missing from the catalog or without any price is not sold.
const shopGoods = (items, defById) =>
  items
    .map(({ id, price }) => {
      const definition = defById.get(id);
      return definition && { ...definition, buyPrice: price ?? definition.buyPrice };
    })
    .filter((row) => row?.buyPrice);

// This NPC's goods rows, or null when its goods follow from its nickname.
const ownGoods = (npc, defById) =>
  NPC_SHOPS[npc.id] ? shopGoods(NPC_SHOPS[npc.id].items, defById) : null;

// The NPC's shopType, or 0 when it is not a merchant.
const shopType = (npc) =>
  NPC_SHOPS[npc.id]?.shopType ||
  (npc.type === MERCHANT_NPC_TYPE && SHOP_TYPE_BY_NICKNAME[npc.nickname]) ||
  0;

// NPC function rows that open one of the client's own windows, matched by the NPC's nickname or name.
// Function ids are the client's (main.js dispatches C320 rows through `npc:function`):
//   8  storage (chunk-E7EFUOWM), handled by depot.cjs. Lý Thủ Tài (1080, nickname) and 1732 (name).
//   6  the forge window "eq-forge-one" (equipment-packets `Forge`): tabs Cường hóa, Tẩy luyện and
//      Thiên sinh, served by equip-upgrade.cjs. Phạm Xảo Tượng (1709). Thăng cấp opens from the bag's
//      item menu of a grade-100 piece, not from the NPC.
//   5  the synthesis window "Vật phẩm ghép" (equipment-packets `Synth`), whose "Ghép NL&bí kíp" tab
//      combines fragments, served by fragment-merge.cjs. Lôi Đại Thiết (1708, nickname Ghép).
//   19 the gem window "eq-gem" (equipment-packets `Gem`, main/071-gem-view.js): tabs Hợp thành bảo
//      thạch (C700 info ops 8/16, C709 merge → S724), served by equip-upgrade/gem-merge.cjs, and
//      Khảm nạm & tháo gỡ, a help image only. Inlay itself runs from the equipment tooltip through
//      C710/C711 (gems.cjs).
//      Hòa Trác (1731, nickname Đá Quý).
//   20 the "Bùa hộ thân" window (main/065-inlay-view.js): Hộ Thân Phù and Xá Lợi upgrade, Xá Lợi
//      reset and inlay, and 21 the Thần Long refine window, both served by equipment/amulet.cjs on
//      packet 1090. Thiên Trúc Tăng (1120, nickname Xá Lợi Phù).
// The row names are LOCAL: the original S320 menus were not captured.
const NPC_FUNCTIONS = Object.freeze([
  { title: 'Thủ Khố', rows: [{ id: 8, name: 'Mở kho đồ' }] },
  { title: 'Cường Hóa', rows: [{ id: 6, name: 'Cường hóa trang bị' }] },
  { title: 'Ghép', rows: [{ id: 5, name: 'Ghép nguyên liệu & bí kíp' }] },
  { title: 'Đá Quý', rows: [{ id: 19, name: 'Công nghệ bảo thạch' }] },
  {
    title: 'Xá Lợi Phù',
    rows: [
      { id: 20, name: 'Chế tạo & thăng cấp bùa' },
      { id: 21, name: 'Tinh luyện Thần Long' },
    ],
  },
]);
const npcFunction = (npc) =>
  NPC_FUNCTIONS.find((entry) => npc.nickname === entry.title || npc.name === entry.title);

// The menu's function list: u8 n×{i32 id, str name, u8 kind (1 shop, 0 other)}. Empty for an NPC with
// neither a shop nor a function window.
function writeShopRows(writer, npc) {
  const entry = npcFunction(npc);
  if (entry) {
    writer.u8(entry.rows.length);
    for (const row of entry.rows) writer.i32(row.id).str(row.name).u8(0);
    return writer;
  }
  if (!shopType(npc)) return writer.u8(0);
  return writer.u8(1).i32(1).str('Mua bán vật phẩm').u8(1);
}

module.exports = { shopType, ownItems, ownGoods, shopGoods, writeShopRows };
