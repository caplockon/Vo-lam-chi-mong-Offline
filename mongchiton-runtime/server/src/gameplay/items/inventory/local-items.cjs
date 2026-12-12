// Items this project adds itself because no captured record exists. Comments say which fields are
// sourced and which are local.

const gear = [
  { id: 900101, name: 'Kiếm Tân Thủ (local)', position: 1, attack: 20, icon: 3138, buyPrice: 1000 },
  { id: 900102, name: 'Áo Tân Thủ (local)', position: 3, defence: 12, icon: 3312, buyPrice: 800 },
  { id: 900103, name: 'Nhẫn Tân Thủ (local)', position: 9, hp: 150, icon: 4000, buyPrice: 600 },
  {
    id: 2011,
    name: 'Kiếm Tinh Luyện (local)',
    position: 1,
    attack: 40,
    icon: 3138,
    mallPrice: 100,
  },
  { id: 2012, name: 'Áo Tinh Luyện (local)', position: 3, defence: 25, icon: 3312, mallPrice: 80 },
].map((definition) => ({
  ...definition,
  kind: 2,
  stack: 1,
  drugType: 0,
  value: 0,
  salePrice: 100,
  shopType: definition.position === 1 ? 1 : 3,
}));
const vipGear = require('../../../../data/items/vip-gear.json').items.map((item) => ({
  ...item,
  kind: 2,
  stack: 1,
  party: 0,
  limitGrade: 1,
  durability: 0,
  drugType: 0,
  value: 0,
  salePrice: 0,
  flags: 0,
}));
const localDefs = [
  ...gear,
  ...vipGear,
  ...require('../newbie-bags.cjs').definitions,
  ...[
    [900021, 21, 'Yên Ngựa'],
    [900022, 22, 'Giáp Ngựa'],
    [900023, 23, 'Móng Ngựa'],
    [900024, 24, 'Dây Cương'],
  ].map(([id, position, name]) => ({
    id,
    position,
    name: name + ' (local)',
    icon: 4003,
    kind: 2,
    stack: 1,
    attack: position === 21 ? 10 : 0,
    defence: position === 22 ? 10 : 0,
    hp: position === 24 ? 50 : 0,
    moveSpeed: position === 23 ? 5 : 0,
    drugType: 0,
    value: 0,
  })),
  {
    id: 900025,
    name: 'Sữa Ngựa (local)',
    icon: 4003,
    kind: 1,
    stack: 99,
    drugType: 16,
    value: 300,
  },
  {
    id: 900020,
    name: 'Cỏ Thú Cưỡi (local)',
    icon: 4003,
    kind: 1,
    stack: 99,
    buyPrice: 100,
    shopType: 6,
    drugType: 0,
    value: 100,
  },
  ...require('../../../../data/martial-arts/meridian.json').items.map((item) => ({
    ...item,
    drugType: 0,
    value: 0,
  })),
  { id: 900013, name: 'Bùa Mở Rương (local, ngừng dùng)', icon: 4003, drugType: 0, value: 0 },
  {
    id: 900001,
    name: 'Kim Sang Dược (local)',
    icon: 4003,
    drugType: 16,
    value: 300,
    buyPrice: 100,
    salePrice: 20,
  },
  {
    id: 900002,
    name: 'Nội Lực Đan (local)',
    icon: 4003,
    drugType: 17,
    value: 150,
    buyPrice: 80,
    salePrice: 16,
  },
  // Bang Chủ Lệnh: guild.cjs requires it in the bag to found a guild, but no captured record defines it.
  // The name is the client's own (the guild panel's token list); the icon is inferred from the lệnh-bài
  // family (2031-2034 use small 3887-3890, big 3891-3894; Bang Chủ Lệnh's own icon was never captured);
  // stack, flags and the general-store price are local.
  {
    id: 1209,
    name: 'Bang Chủ Lệnh',
    icon: 3890,
    iconBig: 3894,
    kind: 1,
    stack: 99,
    flags: 11,
    drugType: 0,
    value: 0,
    buyPrice: 100000,
    salePrice: 0,
  },
  // Bùa May Mắn (lucky-card.cjs): the client's 属性打造卡 forging card. Its name is the client's own
  // (luckycard.json #属性打造卡); the id, icon and the general-store price are local (no captured record).
  {
    id: 900031,
    name: 'Bùa May Mắn',
    icon: 4003,
    kind: 1,
    stack: 99,
    drugType: 0,
    value: 0,
    buyPrice: 200000,
    salePrice: 0,
  },
];

module.exports = { localDefs };
