// Mã Lục (Thú Cưỡi), the mount merchant of Tương Dương. The publisher's shop list for the scene holds
// no mount goods, so without this file his shop is empty. He sells the mount feed: Cỏ Khô at its
// catalog price (500) and Sữa Ngựa at a LOCAL price, since its catalog buyPrice is 0; 500 matches the
// Cỏ Khô sold beside it.
const { ITEM } = require('../item-ids.cjs');
const { SHOP_TYPE } = require('../shop-types.cjs');

const SUA_NGUA_PRICE = 500; // LOCAL

module.exports = Object.freeze({
  id: 1647,
  name: 'Mã Lục',
  scene: 20002,
  shop: Object.freeze({
    shopType: SHOP_TYPE.THU_CUOI,
    items: Object.freeze([{ id: ITEM.SUA_NGUA, price: SUA_NGUA_PRICE }, ITEM.CO_KHO]),
  }),
});
