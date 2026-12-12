// Sóc Báu prizes (squirrel-prizes.cjs): every nut gives 16 shuffled prizes from its own set, and gear
// is the best the character's level and sect can wear.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const publisher = require('../../src/catalog/publisher.cjs');
const { defById } = require('../../src/gameplay/items/inventory/catalog.cjs');
const { fits } = require('../../src/gameplay/items/inventory/item-rules.cjs');
const prizes = require('../../src/gameplay/activities/squirrel-prizes.cjs');
const { ITEM } = require('../../src/catalog/item-ids.cjs');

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

test('gear is the highest grade the character can wear, for its sect', options, () => {
  for (const who of [role, { level: 95, party: 2, sex: 0 }, { level: 45, party: 3, sex: 1 }]) {
    const wearable = prizes.wearableGear(who);
    for (const prize of prizes.nutPrizes(who, ITEM.THONG_VANG_DAY_SAO)) {
      const definition = defById.get(prize.id);
      assert.ok(fits(definition, who), `${prize.id} fits ${JSON.stringify(who)}`);
      const top = Math.max(
        ...wearable
          .filter((piece) => piece.position === definition.position)
          .map((p) => p.limitGrade),
      );
      assert.equal(definition.limitGrade, top);
      assert.ok(definition.limitGrade <= who.level);
      assert.equal(prize.stars.length, 10);
      assert.equal(prize.quality, 4);
    }
  }
  const low = prizes.wearableGear({ level: 10, party: 3, sex: 0 });
  assert.ok(
    low.every((piece) => piece.id % 1000 !== 999),
    'no VIP Chí Tôn pieces',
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
