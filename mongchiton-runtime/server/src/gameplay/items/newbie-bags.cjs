// Túi Tân Thủ: a chain of LOCAL level bags (1, 5, 10, ... 60). The table, and what is local about it,
// is server/data/items/newbie-bags.json; item-use.cjs opens the bags.
const { icon, iconBig, bags } = require('../../../data/items/newbie-bags.json');
const { TIERS, tierPieces, bySlot } = require('../../catalog/gear-tiers.cjs');

const GIFT_KIND = 11;
// S240 flags as captured items carry them: 1, plus 8 = the client asks for the description text.
const HAS_DESCRIPTION = 9;
const indexById = new Map(bags.map((bag, i) => [bag.id, i]));

const describe = (bag, next) =>
  [
    `Cấp ${bag.level} mới có thể mở. Mở ra nhận được:`,
    ...(TIERS.includes(bag.level) ? [`    Bộ trang bị cấp ${bag.level} theo môn phái`] : []),
    '    Đơn dược hỗ trợ',
    ...(next ? [`    Túi Tân Thủ cấp ${next.level}`] : []),
  ].join('\n');

// Catalog definitions, added to the local items of inventory.cjs.
const definitions = bags.map((bag, i) => ({
  id: bag.id,
  name: `Túi Tân Thủ (cấp ${bag.level})`,
  desc: describe(bag, bags[i + 1]),
  icon,
  iconBig,
  kind: GIFT_KIND,
  stack: 99,
  limitGrade: bag.level,
  flags: HAS_DESCRIPTION,
  drugType: 0,
  value: 0,
}));

const has = (id) => indexById.has(id);

// What the bag gives this character: [{id, count}]. `defs` is the served catalog and `fits` the wear
// rule (inventory.cjs). Ids the catalog lacks (no publisher layer) are left out.
function contents(id, role, { defs, fits }) {
  const i = indexById.get(id),
    bag = bags[i],
    next = bags[i + 1];
  const known = new Set(defs.map((definition) => definition.id));
  const gear = bySlot(tierPieces(defs, bag.level).filter((tierPiece) => fits(tierPiece, role)));
  return [
    ...gear.map((definition) => ({ id: definition.id, count: 1 })),
    ...bag.items
      .filter((item) => known.has(item.id))
      .map(({ id: itemId, count }) => ({ id: itemId, count })),
    ...(next ? [{ id: next.id, count: 1 }] : []),
  ];
}

// The bag a new character starts with (app.cjs).
const STARTER_BAG = bags[0].id;

module.exports = { definitions, has, contents, STARTER_BAG };
