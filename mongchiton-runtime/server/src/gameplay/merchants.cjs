// Which NPCs are merchants, and the shop row of their S320 menu. Shared by inventory.cjs (the shop
// itself) and tasks.cjs (a merchant who also has quests shows the shop and the quests in one menu).
const MERCHANT_NPC_TYPE = 3;
// NPC nickname -> the client's shopType.
const SHOP_TYPES = Object.freeze({
  'Thuốc': 4, 'Tạp Hóa': 5, 'Thợ Rèn': 1, 'Gấm Vóc': 3, 'Trang Sức': 3, 'Luyện Ngựa': 6, 'Thú Cưỡi': 6,
});

// The NPC's shopType, or 0 when it is not a merchant.
const shopType = (npc) => (npc.type === MERCHANT_NPC_TYPE && SHOP_TYPES[npc.nickname]) || 0;

// The storekeepers of Tương Dương, by nickname (Lý Thủ Tài, 1080) or name (1732). Function 8 is the
// client's own storage function (chunk-E7EFUOWM); the storage itself is depot.cjs.
const STOREKEEPER = 'Thủ Khố';
const DEPOT_FUNCTION = 8;
const isStorekeeper = (npc) => npc.nickname === STOREKEEPER || npc.name === STOREKEEPER;

// The menu's function list: u8 n×{i32 id, str name, u8 kind (1 shop, 0 other)}. Empty for an NPC with
// neither a shop nor the storage.
function writeShopRows(w, npc) {
  if (isStorekeeper(npc)) return w.u8(1).i32(DEPOT_FUNCTION).str('Mở kho đồ').u8(0);
  if (!shopType(npc)) return w.u8(0);
  return w.u8(1).i32(1).str('Mua bán vật phẩm').u8(1);
}

module.exports = { shopType, writeShopRows };
