// What an upgrade costs: counting and spending bag items, copper and zhenqi.
const { table, HIDDEN_NOTICE } = require('./tables.cjs');

function itemName(id) {
  return (
    require('../../items/inventory.cjs').itemDefinitions.find(
      (itemDefinition) => itemDefinition.id === id,
    )?.name ||
    table.items.find((item) => item.id === id)?.name ||
    'nguyên liệu'
  );
}

// What pay() would refuse, or null: { why: 'copper' | 'zhenqi' | 'item', id, text }. `text` is the
// original notice [66] / [67] / [68] (HIDDEN_NOTICE), shown by all three pages.
function shortOf(role, copper, zhenqi, needs) {
  if ((role.copper || 0) < copper) return { why: 'copper', id: 0, text: HIDDEN_NOTICE.copper };
  if (zhenqi > 0 && role.zhenqi && role.zhenqi.now < zhenqi)
    return { why: 'zhenqi', id: 0, text: HIDDEN_NOTICE.zhenqi };
  for (const [ids, count] of needs)
    if (ids.reduce((total, id) => total + bagCount(role, id), 0) < count)
      return { why: 'item', id: ids[0], text: HIDDEN_NOTICE.item(itemName(ids[0])) };
  return null;
}

// Follows mount-growth.pay: bag slots only (slot >= 100), all-or-nothing, empty stacks compacted.
// `needs` entries are [acceptedItemIds, count]; the client counts the upgrade material plus
// "Nguyên liệu cao cấp" together, so each need can be met from more than one id. Returns null when
// paid, else the shortOf() record (its `text` is what the bow and flute pages show).
function pay(role, copper, zhenqi, needs) {
  const short = shortOf(role, copper, zhenqi, needs);
  if (short) return short;
  const bag = role.inventory?.slots || [];
  role.copper -= copper;
  if (zhenqi > 0 && role.zhenqi) role.zhenqi.now -= zhenqi;
  for (const [ids, count] of needs) {
    let left = count;
    for (const id of ids)
      for (const item of bag)
        if (left > 0 && item.slot >= 100 && item.id === id) {
          const used = Math.min(left, item.count);
          item.count -= used;
          left -= used;
        }
  }
  if (role.inventory) role.inventory.slots = bag.filter((item) => item.count > 0);
  return null;
}

function bagCount(role, id) {
  return (role.inventory?.slots || [])
    .filter((item) => item.slot >= 100 && item.id === id)
    .reduce((total, item) => total + item.count, 0);
}

module.exports = { itemName, shortOf, pay, bagCount };
