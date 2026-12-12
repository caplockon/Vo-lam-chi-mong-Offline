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
// fill the pools, that gear is the highest base tier the character's level reaches (its own sect), and
// that its rows are random, as Tẩy luyện rolls them (gear-generator.cjs). All ids are real catalog
// items. The Thần Ngưu / Lang / Hổ mounts the descriptions promise have no item and are left out.
const skills = require('../../../data/combat/skills.json');
const { defs, defById, qualityOf } = require('../items/inventory/catalog.cjs');
const { TIERS } = require('../../catalog/gear-tiers.cjs');
const { generateEquipment } = require('../equipment/gear-generator.cjs');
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
const WEAPON = 1;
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

// The base gear tier a prize piece is made at: the highest one the character's level reaches.
const prizeTier = (role) => TIERS.filter((tier) => tier <= (role.level || 1)).at(-1) ?? TIERS[0];

const randomOf = (list, random) => list[Math.floor(random() * list.length)];
function shuffle(list, random) {
  return list
    .map((entry) => ({ entry, key: random() }))
    .sort((left, right) => left.key - right.key)
    .map(({ entry }) => entry);
}

// A purple piece with random rows (gear-generator.cjs), from the character's set at its prize tier; in
// `position` when the entry asks for one. Hot when it rolled the top of its star range.
function purplePiece(role, { stars: [low, high], position }, random) {
  const star = low + Math.floor(random() * (high - low + 1));
  const set = generateEquipment(
    { role, quality: PURPLE, star, limitGrade: prizeTier(role), maximumRowAttribute: false },
    { defs, random },
  );
  const pieces = position
    ? set.filter((piece) => defById.get(piece.id).position === position)
    : set;
  return pieces.length ? { ...randomOf(pieces, random), hot: star === high } : null;
}

// An entry made into a prize, or null when the catalog or the character's gear has nothing for it.
function makePrize(entry, role, random) {
  if (entry.gear) return purplePiece(role, entry.gear, random);
  if (!defById.has(entry.id)) return null;
  return { ...entry, quality: qualityOf({ id: entry.id }) };
}

// Picks `count` entries from the pool at random, repeats allowed.
const pickFrom = (pool, count, random) =>
  pool.length ? Array.from({ length: count }, () => randomOf(pool, random)) : [];

const isPrizeNut = (id) => Object.hasOwn(NUT_PRIZES, id);

// The 16 shuffled prizes of a nut, positioned 1-16; fewer only when the catalog lacks the items.
function nutPrizes(role, nutId, random = Math.random) {
  const { guaranteed, pool } = NUT_PRIZES[nutId];
  const usable = (entries) => entries.filter((entry) => makePrize(entry, role, () => 0));
  const sure = usable(guaranteed).slice(0, PRIZE_SLOTS);
  const available = usable(typeof pool === 'function' ? pool(role) : pool);
  const picked = [...sure, ...pickFrom(available, PRIZE_SLOTS - sure.length, random)];
  return shuffle(picked, random)
    .map((entry) => makePrize(entry, role, random))
    .map((prize, i) => ({ ...prize, pos: i + 1 }));
}

module.exports = { NUT_PRIZES, isPrizeNut, nutPrizes, prizeTier };
