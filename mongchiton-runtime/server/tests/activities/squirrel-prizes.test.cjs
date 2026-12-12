// Sóc Báu prizes (squirrel-prizes.cjs): every nut gives 16 shuffled prizes from its own set, and gear
// is a piece (green or purple in Thông Lam / Lục, purple elsewhere) with random rows at the best base
// tier the character's level and sect can wear.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const publisher = require('../../src/catalog/publisher.cjs');
const { defById } = require('../../src/gameplay/items/inventory/catalog.cjs');
const { fits } = require('../../src/gameplay/items/inventory/item-rules.cjs');
const prizes = require('../../src/catalog/squirrel-prizes.cjs');
const { ITEM } = require('../../src/catalog/item-ids.cjs');
const { ROWS_BY_QUALITY, rowMax } = require('../../src/catalog/gear-options.cjs');

const options = { skip: !publisher.present };
const ALL_NUTS = [
  ITEM.THONG_LAM,
  ITEM.THONG_LUC,
  ITEM.THONG_TIM,
  ITEM.THONG_VANG_KINH_NGHIEM,
  ITEM.THONG_VANG_CHAN_KHI,
  ITEM.THONG_VANG_BI_KIP,
  ITEM.THONG_VANG_DA_QUY,
  ITEM.THONG_VANG_DAY_SAO,
];
const role = { level: 60, party: 1, sex: 0 };
const ids = (nut, who = role) => prizes.nutPrizes(who, nut).map((prize) => prize.id);

test('every nut gives 16 known prizes positioned 1-16', options, () => {
  for (const nut of ALL_NUTS) {
    const list = prizes.nutPrizes(role, nut);
    assert.equal(list.length, 16, `nut ${nut}`);
    assert.deepEqual(
      list.map((prize) => prize.pos),
      Array.from({ length: 16 }, (_, i) => i + 1),
    );
    assert.ok(list.every((prize) => defById.has(prize.id) && prize.count > 0));
  }
});

test('the guaranteed prizes are always there, the rest come from the pool', options, () => {
  assert.equal(
    ids(ITEM.THONG_VANG_KINH_NGHIEM).filter((id) => id === ITEM.VO_TU_DON).length >= 8,
    true,
  );
  assert.equal(
    ids(ITEM.THONG_VANG_CHAN_KHI).filter((id) => id === ITEM.VO_CHAN_KHI).length >= 8,
    true,
  );
  assert.ok(
    ids(ITEM.THONG_VANG_DA_QUY).every(
      (id) => id >= ITEM.HONG_NGOC_LOAI_1 && id <= ITEM.HAC_NOAN_CAP_10,
    ),
  );
  const tim = prizes.nutPrizes(role, ITEM.THONG_TIM);
  assert.equal(tim.filter((prize) => prize.stars).length, 6);
  assert.ok(
    tim.filter((prize) => prize.stars).every((p) => p.stars.length >= 3 && p.stars.length <= 10),
  );
});

test('the 16 are shuffled', options, () => {
  // Thông Vàng Đầy Sao lists its 4 weapons first; a fixed sequence of randoms must move them.
  let seed = 7;
  const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const list = prizes.nutPrizes(role, ITEM.THONG_VANG_DAY_SAO, random);
  const weaponPlaces = list.filter((prize) => defById.get(prize.id).position === 1);
  assert.ok(weaponPlaces.length >= 4);
  assert.notDeepEqual(
    weaponPlaces.slice(0, 4).map((prize) => prize.pos),
    [1, 2, 3, 4],
  );
});

test('gear is the highest base tier the character can wear, for its sect', options, () => {
  const cases = [
    [role, 60],
    [{ level: 95, party: 2, sex: 0 }, 80],
    [{ level: 45, party: 3, sex: 1 }, 40],
    [{ level: 10, party: 3, sex: 0 }, 1],
  ];
  for (const [who, tier] of cases) {
    assert.equal(prizes.prizeTier(who), tier, `level ${who.level}`);
    for (const prize of prizes.nutPrizes(who, ITEM.THONG_VANG_DAY_SAO)) {
      const definition = defById.get(prize.id);
      assert.ok(fits(definition, who), `${prize.id} fits ${JSON.stringify(who)}`);
      assert.equal(definition.limitGrade, tier);
      assert.ok(prize.id % 1000 !== 999, 'no VIP Chí Tôn pieces');
      assert.equal(prize.stars.length, 10);
      assert.equal(prize.quality, 4);
    }
  }
});

test('gear prizes carry random purple rows, not all at their maximum', options, () => {
  let seed = 11;
  const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const gear = prizes
    .nutPrizes(role, ITEM.THONG_VANG_DAY_SAO, random)
    .map((prize) => ({ prize, definition: defById.get(prize.id) }));
  for (const { prize, definition } of gear) {
    assert.equal(prize.opts.length, ROWS_BY_QUALITY[4]);
    for (const row of prize.opts)
      assert.ok(row.val >= 1 && row.val <= rowMax(definition, row.type));
  }
  assert.ok(
    gear.some(({ prize, definition }) =>
      prize.opts.some((row) => row.val < rowMax(definition, row.type)),
    ),
  );
});

test('bí kíp are books the character sect can learn', options, () => {
  const skills = require('../../data/combat/skills.json');
  const books = new Map(skills.filter((skill) => skill.book > 0).map((s) => [s.book, s]));
  for (const id of ids(ITEM.THONG_VANG_BI_KIP)) {
    const skill = books.get(id);
    assert.ok(skill && (!skill.party || skill.party === role.party), `book ${id}`);
  }
});

test('Thông Lam / Lục hold at least 3 pieces and Thông Tím at least 4 books', options, () => {
  // A random of 0 makes every pool pick its first entry (a tu vi đơn), so only the guarantee counts.
  const firstEntries = () => 0;
  const isPiece = (id) => id >= ITEM.MANH_DAN_DIEN_THO_NAP && id <= ITEM.MANH_PHUC_HI;
  const isBook = (id) => id >= ITEM.TU_DI_SON_LUC && id <= ITEM.LONG_TUONG_BAT_NHA_CONG;
  const count = (nut, check, random) =>
    prizes.nutPrizes(role, nut, random).filter((prize) => check(prize.id)).length;
  for (const nut of [ITEM.THONG_LAM, ITEM.THONG_LUC]) {
    assert.equal(count(nut, isPiece, firstEntries), 3, `nut ${nut}`);
    for (let round = 0; round < 50; round++) assert.ok(count(nut, isPiece) >= 3, `nut ${nut}`);
  }
  assert.equal(count(ITEM.THONG_TIM, isBook, firstEntries), 4);
  for (let round = 0; round < 50; round++) assert.ok(count(ITEM.THONG_TIM, isBook) >= 4);
});

test(
  'Thông Lam / Lục gear is green or purple at random, Thông Tím gear always purple',
  options,
  () => {
    const GREEN = 3;
    const PURPLE = 4;
    const gearOf = (nut) =>
      Array.from({ length: 30 }, () => prizes.nutPrizes(role, nut))
        .flat()
        .filter((prize) => prize.stars);
    for (const nut of [ITEM.THONG_LAM, ITEM.THONG_LUC]) {
      const gear = gearOf(nut);
      const qualities = new Set(gear.map((prize) => prize.quality));
      assert.deepEqual([...qualities].sort(), [GREEN, PURPLE], `nut ${nut}`);
      for (const prize of gear) assert.equal(prize.opts.length, ROWS_BY_QUALITY[prize.quality]);
    }
    assert.ok(gearOf(ITEM.THONG_TIM).every((prize) => prize.quality === PURPLE));
  },
);
