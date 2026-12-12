// Giả Ý Bính (Tiểu Nhị), the innkeeper of Tương Dương. The scene data marks him NPC type 2, not a
// merchant, but quest 5400 (Mua Đùi Gà) sends the player to buy the Đùi Gà Thơm Phức from him. The
// item and its price are in the publisher's shop list for the scene.
const { ITEM } = require('../item-ids.cjs');
const { SHOP_TYPE } = require('../shop-types.cjs');

module.exports = Object.freeze({
  id: 1090,
  name: 'Giả Ý Bính',
  scene: 20002,
  shop: Object.freeze({
    shopType: SHOP_TYPE.TAP_HOA,
    items: Object.freeze([ITEM.DUI_GA_THOM_PHUC]),
  }),
});
