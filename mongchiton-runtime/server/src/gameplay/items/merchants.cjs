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

// The storekeepers of Tương Dương, by nickname (Lý Thủ Tài, 1080) or name (1732). Function 8 is the
// client's own storage function (chunk-E7EFUOWM); the storage itself is depot.cjs.
const STOREKEEPER = 'Thủ Khố';
const DEPOT_FUNCTION = 8;
const isStorekeeper = (npc) => npc.nickname === STOREKEEPER || npc.name === STOREKEEPER;

// The menu's function list: u8 n×{i32 id, str name, u8 kind (1 shop, 0 other)}. Empty for an NPC with
// neither a shop nor the storage.
function writeShopRows(writer, npc) {
  if (isStorekeeper(npc)) return writer.u8(1).i32(DEPOT_FUNCTION).str('Mở kho đồ').u8(0);
  if (!shopType(npc)) return writer.u8(0);
  return writer.u8(1).i32(1).str('Mua bán vật phẩm').u8(1);
}

module.exports = { shopType, ownItems, ownGoods, shopGoods, writeShopRows };
