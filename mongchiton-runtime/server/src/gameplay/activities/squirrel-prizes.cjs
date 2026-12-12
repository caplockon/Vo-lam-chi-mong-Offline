// The 16 prizes of a Sóc Báu round, for every nut (squirrel-treasure.cjs runs the rounds).
//
// Each nut has a set of available items: `guaranteed` entries that are always among its prizes, and a
// `pool` the rest of the 16 is picked from at random, repeats allowed. The 16 are then shuffled. An entry
// is an item `{ id, count }` or a gear spec `{ gear: { stars, position? } }`, made into a purple piece
// the character can wear when the round is drawn.
//
// Sourced, from the nut descriptions (goods.json) and the client's panel text (twitchgift.json):
//   Thông Lam / Lục / Tím   purple gear 3-5 / 3-7 / 3-10 stars; tu vi đơn, bí kíp, trận pháp
//   Thông Vàng Kinh Nghiệm  16 Tu Vi Đơn, 8 of them Võ Tu Đơn
//   Thông Vàng Chân Khí     16 Chân Khí Đơn, 8 of them Võ Chân Khí
//   Thông Vàng Bí Kíp       16 complete bí kíp, any may appear
//   Thông Vàng Đá Quý       16 gems, every grade may appear
//   Thông Vàng Đầy Sao      16 purple 10-star pieces, 4 of them weapons
// LOCAL (no captured S1300): the counts, how many gear prizes a Thông Lam/Lục/Tím holds, which items
// fill the pools, and that gear is the character's own best wearable grade. All ids are real catalog
// items. The Thần Ngưu / Lang / Hổ mounts the descriptions promise have no item and are left out.
const skills = require('../../../data/combat/skills.json');
const { defs, defById, qualityOf } = require('../items/inventory/catalog.cjs');
const { fits } = require('../items/inventory/item-rules.cjs');
const { qualityRows } = require('../../catalog/gear-options.cjs');
const {
  THONG_LAM,
  THONG_LUC,
  THONG_TIM,
  THONG_VANG_KINH_NGHIEM,
  THONG_VANG_CHAN_KHI,
  THONG_VANG_BI_KIP,
  THONG_VANG_DA_QUY,
  THONG_VANG_DAY_SAO,
  SO_TU_DON,
  TRUNG_TU_DON,
  CAO_TU_DON,
  DAC_TU_DON,
  TON_TU_DON,
  VO_TU_DON,
  THIEN_TU_CHAN_KHI_DON,
  CHAN_KHI_DON,
  VO_CHAN_KHI,
  CHAN_KHI_DON_SU_THI,
  MANH_BI_KIP,
  MANH_TRAN_PHAP,
  HONG_NGOC_LOAI_1,
  HAC_NOAN_CAP_10,
} = require('../../catalog/item-ids.cjs').ITEM;

const PRIZE_SLOTS = 16;
const PURPLE = 4;
const EQUIPMENT = 2,
  WEAPON = 1,
  LAST_BASE_POSITION = 12;
const GEM_KIND = 6;

const item = (id, count = 1, hot = false) => ({ id, count, hot });
const gear = (stars, position) => ({ gear: { stars, position } });
const times = (count, entry) => Array(count).fill(entry);

// Skill books this character's sect can learn.
const learnableBooks = (role) => [
  ...new Set(
    skills
      .filter((skill) => skill.book > 0 && (!skill.party || skill.party === role.party))
      .map((skill) => skill.book),
  ),
];
// The graded gems: id 6GTT, G = grade 1-8 (8 = cấp 10), TT = colour. Other kind-6 rows are talent stones.
const gradedGems = () =>
  defs
    .filter((definition) => definition.kind === GEM_KIND)
    .filter((definition) => definition.id >= HONG_NGOC_LOAI_1 && definition.id <= HAC_NOAN_CAP_10)
    .map((definition) => definition.id);

// Nut id -> its available items. A pool given as a function is built for the character.
const NUT_PRIZES = Object.freeze({
  [THONG_LAM]: {
    guaranteed: times(6, gear([3, 5])),
    pool: [
      item(SO_TU_DON, 2),
      item(SO_TU_DON, 5),
      item(TRUNG_TU_DON, 1),
      item(TRUNG_TU_DON, 2),
      item(CHAN_KHI_DON, 2),
      item(CHAN_KHI_DON, 5),
      item(MANH_BI_KIP, 1),
      item(MANH_BI_KIP, 2),
      item(MANH_TRAN_PHAP, 1),
      item(MANH_TRAN_PHAP, 2),
    ],
  },
  [THONG_LUC]: {
    guaranteed: times(6, gear([3, 7])),
    pool: [
      item(TRUNG_TU_DON, 2),
      item(TRUNG_TU_DON, 5),
      item(CAO_TU_DON, 1),
      item(CAO_TU_DON, 2),
      item(CHAN_KHI_DON, 5),
      item(CHAN_KHI_DON, 10),
      item(MANH_BI_KIP, 2),
      item(MANH_BI_KIP, 5),
      item(MANH_TRAN_PHAP, 2),
      item(MANH_TRAN_PHAP, 5),
    ],
  },
  [THONG_TIM]: {
    guaranteed: times(6, gear([3, 10])),
    pool: [
      item(CAO_TU_DON, 2),
      item(CAO_TU_DON, 5),
      item(TRUNG_TU_DON, 5),
      item(TRUNG_TU_DON, 10),
      item(CHAN_KHI_DON, 10),
      item(CHAN_KHI_DON, 20),
      item(MANH_BI_KIP, 5),
      item(MANH_BI_KIP, 10),
      item(MANH_TRAN_PHAP, 5),
      item(MANH_TRAN_PHAP, 10),
    ],
  },
  [THONG_VANG_KINH_NGHIEM]: {
    guaranteed: times(8, item(VO_TU_DON, 1, true)),
    pool: [SO_TU_DON, TRUNG_TU_DON, CAO_TU_DON, DAC_TU_DON, TON_TU_DON].map((id) => item(id)),
  },
  [THONG_VANG_CHAN_KHI]: {
    guaranteed: times(8, item(VO_CHAN_KHI, 1, true)),
    pool: [THIEN_TU_CHAN_KHI_DON, CHAN_KHI_DON, CHAN_KHI_DON_SU_THI].map((id) => item(id)),
  },
  [THONG_VANG_BI_KIP]: {
    guaranteed: [],
    pool: (role) => learnableBooks(role).map((id) => item(id)),
  },
  [THONG_VANG_DA_QUY]: {
    guaranteed: [],
    pool: () => gradedGems().map((id) => item(id)),
  },
  [THONG_VANG_DAY_SAO]: {
    guaranteed: times(4, gear([10, 10], WEAPON)),
    pool: [gear([10, 10])],
  },
});

// The base gear the character can wear, at the highest limitGrade it can wear in each slot (sect and
// gender through fits()). Base gear ids spell the slot: 1PPxxx; the xx999 rows are the VIP Chí Tôn set.
function wearableGear(role) {
  const best = new Map();
  for (const definition of defs) {
    const { position, id } = definition;
    if (definition.kind !== EQUIPMENT || !(position >= 1 && position <= LAST_BASE_POSITION))
      continue;
    if (Math.floor(id / 1000) !== 100 + position || id % 1000 === 999 || !fits(definition, role))
      continue;
    const grade = definition.limitGrade || 0,
      top = best.get(position);
    if (!top || grade > top.grade) best.set(position, { grade, pieces: [definition] });
    else if (grade === top.grade) top.pieces.push(definition);
  }
  return [...best.values()].flatMap((slot) => slot.pieces);
}

const randomOf = (list, random) => list[Math.floor(random() * list.length)];
function shuffle(list, random) {
  return list
    .map((entry) => ({ entry, key: random() }))
    .sort((left, right) => left.key - right.key)
    .map(({ entry }) => entry);
}

function purplePiece(definition, [low, high], random) {
  const stars = low + Math.floor(random() * (high - low + 1)),
    durability = definition.durability || 0;
  return {
    id: definition.id,
    count: 1,
    quality: PURPLE,
    stars: Array(stars).fill(1),
    opts: qualityRows(definition, PURPLE),
    dur: durability,
    durMax: durability,
    hot: stars === high,
  };
}

// An entry made into a prize, or null when the catalog or the character's gear has nothing for it.
function makePrize(entry, wearable, random) {
  if (!entry.gear) {
    if (!defById.has(entry.id)) return null;
    return { ...entry, quality: qualityOf({ id: entry.id }) };
  }
  const { stars, position } = entry.gear;
  const pieces = position ? wearable.filter((piece) => piece.position === position) : wearable;
  return pieces.length ? purplePiece(randomOf(pieces, random), stars, random) : null;
}

// Picks `count` entries from the pool at random, repeats allowed.
const pickFrom = (pool, count, random) =>
  pool.length ? Array.from({ length: count }, () => randomOf(pool, random)) : [];

const isPrizeNut = (id) => Object.hasOwn(NUT_PRIZES, id);

// The 16 shuffled prizes of a nut, positioned 1-16; fewer only when the catalog lacks the items.
function nutPrizes(role, nutId, random = Math.random) {
  const { guaranteed, pool } = NUT_PRIZES[nutId];
  const wearable = wearableGear(role);
  const usable = (entries) => entries.filter((entry) => makePrize(entry, wearable, () => 0));
  const sure = usable(guaranteed).slice(0, PRIZE_SLOTS);
  const available = usable(typeof pool === 'function' ? pool(role) : pool);
  const picked = [...sure, ...pickFrom(available, PRIZE_SLOTS - sure.length, random)];
  return shuffle(picked, random)
    .map((entry) => makePrize(entry, wearable, random))
    .map((prize, i) => ({ ...prize, pos: i + 1 }));
}

module.exports = { NUT_PRIZES, isPrizeNut, nutPrizes, wearableGear };
