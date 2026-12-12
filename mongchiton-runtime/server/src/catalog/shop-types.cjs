// The shopType values of the NPC shop window (S320 menu, S246 shop list), and the tabs the client
// draws for each. Taken from the readable client: the tab table `LABELS` of shops/npc-shop.js (shared
// by npc-shop-mobile.js) and, for MON_PHAI, the first four sect names of items/item-descriptions.js,
// where each tab shows only the goods of that sect (the item's `party`).
// Any other value opens the same window with no tab. The title ("Giao dịch") and the buttons
// (Mua / Bán / Sửa) are the same for every type.
const SHOP_TYPE = Object.freeze({
  VU_KHI: 1,
  MON_PHAI: 2,
  TRANG_SUC: 3,
  THUOC: 4,
  TAP_HOA: 5,
  // LOCAL: not a client type, so the window shows no tab. The server uses it for the pet/mount goods
  // of the Luyện Ngựa and Thú Cưỡi merchants (inventory/shop.cjs).
  THU_CUOI: 6,
});

// Merchant NPC nickname (scene data, NPC type 3) -> its shopType. gameplay/items/merchants.cjs.
const SHOP_TYPE_BY_NICKNAME = Object.freeze({
  Thuốc: SHOP_TYPE.THUOC,
  'Tạp Hóa': SHOP_TYPE.TAP_HOA,
  'Thợ Rèn': SHOP_TYPE.VU_KHI,
  'Gấm Vóc': SHOP_TYPE.TRANG_SUC,
  'Trang Sức': SHOP_TYPE.TRANG_SUC,
  'Luyện Ngựa': SHOP_TYPE.THU_CUOI,
  'Thú Cưỡi': SHOP_TYPE.THU_CUOI,
});

// shopType -> the tab names the client shows, in order.
const SHOP_TYPE_TABS = Object.freeze({
  [SHOP_TYPE.VU_KHI]: Object.freeze(['Vũ khí']),
  [SHOP_TYPE.MON_PHAI]: Object.freeze(['Thiếu Lâm', 'Toàn Chân', 'Cổ Mộ', 'Đào Hoa']),
  [SHOP_TYPE.TRANG_SUC]: Object.freeze(['Trang sức']),
  [SHOP_TYPE.THUOC]: Object.freeze(['Thuốc']),
  [SHOP_TYPE.TAP_HOA]: Object.freeze(['Tạp hóa']),
});
const NO_TABS = Object.freeze([]);

// The tabs the client shows for a shopType; none for a type it does not know.
const shopTypeTabs = (shopType) => SHOP_TYPE_TABS[shopType] || NO_TABS;

module.exports = { SHOP_TYPE, SHOP_TYPE_BY_NICKNAME, SHOP_TYPE_TABS, shopTypeTabs };
