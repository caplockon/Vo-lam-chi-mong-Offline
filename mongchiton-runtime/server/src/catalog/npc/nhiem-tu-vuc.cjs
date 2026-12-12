// Nhiễm Tư Vực (Bí Kíp), Tương Dương: the martial-arts books. They are the books in the publisher's
// shop list for the scene, with its prices; the NPC's nickname maps to no shop type of its own.
const { ITEM } = require('../item-ids.cjs');
const { SHOP_TYPE } = require('../shop-types.cjs');

module.exports = Object.freeze({
  id: 1650,
  name: 'Nhiễm Tư Vực',
  scene: 20002,
  shop: Object.freeze({
    shopType: SHOP_TYPE.THUOC,
    items: Object.freeze([
      ITEM.BI_KIP_LIEN_CHAU_TIEN,
      ITEM.DAN_DIEN_THO_NAP,
      ITEM.HUYEN_MON_THO_NAP,
      ITEM.KIM_LI_HANH_BA,
      ITEM.HUYEN_NGUYEN_CONG,
      ITEM.TIEU_VO_TUONG_CONG,
      ITEM.DIA_LINH_CHAN_KINH,
      ITEM.CHIEN_KHI_TAM_QUYET,
      ITEM.CACH_KHONG_DO_KHI,
      ITEM.TU_HANG_PHO_DO,
      ITEM.CHIEN_Y_KICH_NGANG,
      ITEM.VO_THAN_LAM_THE,
    ]),
  }),
});
