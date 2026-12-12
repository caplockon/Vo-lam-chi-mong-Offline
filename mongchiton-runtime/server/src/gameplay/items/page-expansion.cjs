'use strict';
// What opening a bag or storage tab costs. The table is data/items/page-expansion.json (a LOCAL
// rule): tab -> { itemId, count }, paid from the bag. The client shows the same cost in its expand
// dialog: S1441 lists the bag's tabs (items/item-store.js), S1470 carries the storage's next tab.
const table = require('../../../data/items/page-expansion.json');
const { defById } = require('./inventory/catalog.cjs');

const FIRST_PAID_PAGE = 2,
  MAX_PAGES = 10,
  FIRST_BAG_SLOT = 100;
const KINDS = ['bag', 'depot'];

function readTable(kind) {
  const pages = table[kind];
  if (!pages) throw Error(`page-expansion.json: missing "${kind}"`);
  const costs = new Map();
  for (let page = FIRST_PAID_PAGE; page <= MAX_PAGES; page++) {
    const cost = pages[page];
    if (!cost || !Number.isInteger(cost.itemId) || !Number.isInteger(cost.count) || cost.count < 1)
      throw Error(
        `page-expansion.json: ${kind} tab ${page} needs an itemId and a count of 1 or more`,
      );
    costs.set(page, Object.freeze({ itemId: cost.itemId, count: cost.count }));
  }
  return costs;
}
const COSTS = Object.fromEntries(KINDS.map((kind) => [kind, readTable(kind)]));

const costOf = (kind, page) => COSTS[kind].get(page) || null;
// [page, cost] for every paid tab, in order.
const costList = (kind) => [...COSTS[kind]];
const itemName = (itemId) => defById.get(itemId)?.name || `vật phẩm #${itemId}`;

const bagStacks = (role, itemId) =>
  role.inventory.slots.filter((item) => item.slot >= FIRST_BAG_SLOT && item.id === itemId);
const held = (role, itemId) => bagStacks(role, itemId).reduce((sum, item) => sum + item.count, 0);

// Takes the cost of `page` from the bag. Returns null when paid, or the refusal text.
function pay(role, kind, page) {
  const cost = costOf(kind, page);
  if (!cost) return `Không mở được trang ${page}.`;
  if (held(role, cost.itemId) < cost.count)
    return `Mở trang ${page} cần ${cost.count} ${itemName(cost.itemId)} trong túi.`;
  let left = cost.count;
  for (const item of bagStacks(role, cost.itemId)) {
    const taken = Math.min(item.count, left);
    item.count -= taken;
    left -= taken;
  }
  role.inventory.slots = role.inventory.slots.filter((item) => item.count > 0);
  return null;
}

module.exports = { MAX_PAGES, costOf, costList, held, pay };
