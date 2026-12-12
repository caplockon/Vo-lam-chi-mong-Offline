const { test } = require('node:test'),
  assert = require('node:assert/strict');
const {
  MAX_PAGES,
  costOf,
  costList,
  held,
  pay,
} = require('../../src/gameplay/items/page-expansion.cjs');
const { defById } = require('../../src/gameplay/items/inventory/catalog.cjs');

const RETIRED_PAGE_ITEM = 900013;
const role = (slots) => ({ inventory: { pages: 1, slots } });

test('every bag and storage tab 2-10 costs a real item, never the retired free charm', () => {
  for (const kind of ['bag', 'depot']) {
    const pages = costList(kind).map(([page]) => page);
    assert.deepEqual(pages, [2, 3, 4, 5, 6, 7, 8, 9, 10]);
    for (const [page, cost] of costList(kind)) {
      assert.ok(
        defById.has(cost.itemId),
        `${kind} tab ${page}: item ${cost.itemId} is not defined`,
      );
      assert.notEqual(cost.itemId, RETIRED_PAGE_ITEM);
      assert.ok(cost.count >= 1);
    }
  }
  assert.equal(costOf('bag', 1), null);
  assert.equal(costOf('bag', MAX_PAGES + 1), null);
});

test('pay takes the count across bag stacks, ignoring worn slots', () => {
  const { itemId, count } = costOf('bag', 3);
  const character = role([
    { slot: 100, id: itemId, count: 1 },
    { slot: 105, id: itemId, count: count + 1 },
    { slot: 5, id: itemId, count: 50 },
  ]);
  assert.equal(held(character, itemId), count + 2);
  assert.equal(pay(character, 'bag', 3), null);
  assert.equal(held(character, itemId), 2);
});

test('pay refuses in Vietnamese and takes nothing when the bag holds too few', () => {
  const { itemId, count } = costOf('depot', 10);
  const character = role([{ slot: 100, id: itemId, count: count - 1 }]);
  const refusal = pay(character, 'depot', 10);
  assert.match(refusal, /^Mở trang 10 cần \d+ .+ trong túi\.$/);
  assert.equal(held(character, itemId), count - 1);
  assert.match(pay(character, 'depot', MAX_PAGES + 1), /Không mở được/);
});
