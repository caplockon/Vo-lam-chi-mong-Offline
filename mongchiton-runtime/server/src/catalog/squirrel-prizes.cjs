// The 16 prizes of a Sóc Báu round, for every nut (squirrel-treasure.cjs runs the rounds).
//
// Each nut has a set of available items: `guaranteed` entries that are always among its prizes, and a
// `pool` the rest of the 16 is picked from at random, repeats allowed. The 16 are then shuffled. An entry
// is an item `{ id, count }`, `{ oneOf: [entries] }` (one of them, picked at random), or a gear
// spec `{ gear: { stars, position? } }`, made into a purple piece the character can wear when the
// round is drawn.
//
// Sourced, from the nut descriptions (goods.json) and the client's panel text (twitchgift.json):
//   Thông Lam / Lục / Tím   purple gear 3-5 / 3-7 / 3-10 stars; tu vi đơn, bí kíp, trận pháp
//   Thông Vàng Kinh Nghiệm  16 Tu Vi Đơn, 8 of them Võ Tu Đơn
//   Thông Vàng Chân Khí     16 Chân Khí Đơn, 8 of them Võ Chân Khí
//   Thông Vàng Bí Kíp       16 complete bí kíp, any may appear
//   Thông Vàng Đá Quý       16 gems, every grade may appear
//   Thông Vàng Đầy Sao      16 purple 10-star pieces, 4 of them weapons
// LOCAL, the operator's rule: Thông Lam / Lục gear is green or purple at random (the descriptions
// say purple).
// LOCAL (no captured S1300): the counts, how many gear prizes a Thông Lam/Lục/Tím holds, which
// items fill the pools (the tâm pháp, bí kíp and trận pháp pieces in Thông Lam / Lục and the
// complete books in Thông Tím among them), that gear is the highest base tier the character's level
// reaches (its own sect), and that its rows are random, as Tẩy luyện rolls them
// (gear-generator.cjs). All ids are real catalog items. The Thần Ngưu / Lang / Hổ mounts the
// descriptions promise have no item and are left out.
const skills = require('../../data/combat/skills.json');
const { defs, defById, qualityOf } = require('../gameplay/items/inventory/catalog.cjs');
const { TIERS } = require('./gear-tiers.cjs');
const { generateEquipment } = require('../gameplay/equipment/gear-generator.cjs');
const { ITEM } = require('./item-ids.cjs');

const PRIZE_SLOTS = 16;
const GREEN = 3; // instance colour byte (chunk-JDZN5XQZ: 2 blue, 3 green, 4 purple)
const PURPLE = 4;
const WEAPON = 1;
const GEM_KIND = 6;
const MIN_PIECE_PRIZES = 3; // Thông Lam / Lục: at least this many tâm pháp, bí kíp or trận pháp pieces
const MIN_BOOK_PRIZES = 4; // Thông Tím: at least this many complete books

// The tâm pháp pieces (Mảnh Đan Điền Thổ Nạp … Mảnh Chiến Tâm Quyết, 53101-53126).
const TAM_PHAP_PIECES = [
  ITEM.MANH_DAN_DIEN_THO_NAP,
  ITEM.MANH_HUYEN_MON_THO_NAP,
  ITEM.MANH_KIM_LI_HANH_BA,
  ITEM.MANH_HUYEN_NGUYEN_CONG,
  ITEM.MANH_TIEU_VO_TUONG_CONG,
  ITEM.MANH_DIA_LINH_CHAN_KINH,
  ITEM.MANH_CHIEN_KHI_TAM_QUYET,
  ITEM.MANH_DAI_KIM_CANG_LUC,
  ITEM.MANH_TU_DI_SON_LUC,
  ITEM.MANH_DIEM_HUYET_TIET_MACH,
  ITEM.MANH_BE_QUAN_PHONG_HUYET,
  ITEM.MANH_DOC_KY_KINH,
  ITEM.MANH_DUONG_MON_DUOC_KY,
  ITEM.MANH_LI_HOP_QUYET,
  ITEM.MANH_LUONG_NGHI_QUYET,
  ITEM.MANH_CO_BAN,
  ITEM.MANH_GIAP_COT_CONG,
  ITEM.MANH_ON_NHAN_QUYET,
  ITEM.MANH_THAC_COT_PHAN_CAN,
  ITEM.MANH_CU_LINH_TAM_QUYET,
  ITEM.MANH_SU_TU_HONG,
  ITEM.MANH_NHU_PHONG_TU_BE,
  ITEM.MANH_THIEN_HOAN_CHUONG,
  ITEM.MANH_THINH_THANH_BIEN_VI,
  ITEM.MANH_THAT_SAT_CHUONG,
  ITEM.MANH_CHIEN_TAM_QUYET,
];

// The bí kíp pieces: Mảnh Ý Chí … Mảnh Phá Quân (54101-54127) and Mảnh Mã Nãi … Mảnh Hồi Phục
// (55101-55107).
const BI_KIP_PIECES = [
  ITEM.MANH_Y_CHI,
  ITEM.MANH_KHAI_THONG,
  ITEM.MANH_HOAT_LUC,
  ITEM.MANH_CUONG_CONG_54104,
  ITEM.MANH_PHONG_NGU,
  ITEM.MANH_BAO_KICH,
  ITEM.MANH_NE_TRANH,
  ITEM.MANH_TAT_BON,
  ITEM.MANH_TRUY_ANH,
  ITEM.MANH_SUNG_BAI,
  ITEM.MANH_TU_LUC,
  ITEM.MANH_DUNG_MANH,
  ITEM.MANH_CUONG_CONG_54113,
  ITEM.MANH_MIEN_THUONG,
  ITEM.MANH_CUONG_BAO,
  ITEM.MANH_LINH_XAO,
  ITEM.MANH_CACH_NHAN,
  ITEM.MANH_LIET_GIAP,
  ITEM.MANH_LANH_TINH,
  ITEM.MANH_MANG_MUC,
  ITEM.MANH_THUONG_CAN,
  ITEM.MANH_THU_PHOC,
  ITEM.MANH_TOI_DOC,
  ITEM.MANH_TRAM_TICH,
  ITEM.MANH_CUONG_HONG,
  ITEM.MANH_DINH_THAN,
  ITEM.MANH_PHA_QUAN,
  ITEM.MANH_MA_NAI,
  ITEM.MANH_VO_NHAN,
  ITEM.MANH_PHONG_MANG,
  ITEM.MANH_CUU_THIEN,
  ITEM.MANH_HOI_SINH,
  ITEM.MANH_HOI_XUAN,
  ITEM.MANH_HOI_PHUC,
];

// The trận pháp pieces (Mảnh Lưỡng Nghi … Mảnh Phục Hi, 56101-56108).
const TRAN_PHAP_PIECES = [
  ITEM.MANH_LUONG_NGHI,
  ITEM.MANH_TAM_TAI,
  ITEM.MANH_HO_DUC,
  ITEM.MANH_THAI_AT,
  ITEM.MANH_PHONG_THI,
  ITEM.MANH_LUU_VAN,
  ITEM.MANH_THIEN_CANH,
  ITEM.MANH_PHUC_HI,
];

// Complete books, for Thông Tím. Tâm pháp books (Tu Di Sơn Lực … Chiến Tâm Quyết, 53009-53026).
const TAM_PHAP_BOOKS = [
  ITEM.TU_DI_SON_LUC,
  ITEM.DIEM_HUYET_TIET_MACH,
  ITEM.BE_QUAN_PHONG_HUYET,
  ITEM.NGU_DOC_KY_KINH,
  ITEM.DUONG_MON_DUOC_KY,
  ITEM.LI_HOP_QUYET,
  ITEM.LUONG_NGHI_QUYET,
  ITEM.CO_BAN_BOI_NGUYEN,
  ITEM.GIAP_COT_CONG,
  ITEM.ON_NHAN_QUYET,
  ITEM.THAC_COT_PHAN_CAN,
  ITEM.CU_LINH_TAM_QUYET,
  ITEM.SU_TU_HONG,
  ITEM.NHU_PHONG_TU_BE,
  ITEM.THIEN_HOAN_CHUONG,
  ITEM.THINH_THANH_BIEN_VI,
  ITEM.THAT_SAT_CHUONG,
  ITEM.CHIEN_TAM_QUYET,
];

// Mount skill books: Ý Chí … Phá Quân (54001-54027) and Vô Nhẫn … Hồi Phục (55002-55007).
const MOUNT_SKILL_BOOKS = [
  ITEM.Y_CHI,
  ITEM.KHAI_THONG,
  ITEM.HOAT_LUC,
  ITEM.CUONG_CONG_54004,
  ITEM.PHONG_NGU,
  ITEM.BAO_KICH,
  ITEM.NE_TRANH,
  ITEM.TAT_BON,
  ITEM.TRUY_ANH,
  ITEM.SUNG_BAI_54010,
  ITEM.TU_LUC,
  ITEM.DUNG_MANH,
  ITEM.CUONG_CONG_54013,
  ITEM.MIEN_THUONG,
  ITEM.CUONG_BAO,
  ITEM.LINH_XAO,
  ITEM.CACH_NHAN,
  ITEM.LIET_GIAP,
  ITEM.LANH_TINH,
  ITEM.MANG_MUC,
  ITEM.THUONG_CAN,
  ITEM.THU_PHOC,
  ITEM.TOI_DOC,
  ITEM.TRAM_TICH,
  ITEM.CUONG_HONG,
  ITEM.DINH_THAN,
  ITEM.PHA_QUAN_54027,
  ITEM.VO_NHAN,
  ITEM.PHONG_MANG,
  ITEM.CUU_THIEN,
  ITEM.HOI_SINH,
  ITEM.HOI_XUAN,
  ITEM.HOI_PHUC,
];

// Trận pháp books (Lưỡng Nghi Trận … Phục Hi Trận, 56001-56008).
const TRAN_PHAP_BOOKS = [
  ITEM.LUONG_NGHI_TRAN,
  ITEM.TAM_TAI_TRAN,
  ITEM.HO_DUC_TRAN,
  ITEM.THAI_AT_TRAN,
  ITEM.PHONG_THI_TRAN,
  ITEM.LUU_VAN_TRAN,
  ITEM.THIEN_CANH_TRAN,
  ITEM.PHUC_HI_TRAN,
];

// Archery books (Bí Kíp Liên Châu Tiễn … Bí Kíp Cung Hậu Nghệ, 57001-57007) and martial-arts books
// (Phá Huyết Cuồng Sát … Long Tượng Bát Nhã Công, 58001-58008).
const SKILL_BOOKS = [
  ITEM.BI_KIP_LIEN_CHAU_TIEN,
  ITEM.BI_KIP_XUYEN_THICH_TIEN,
  ITEM.BI_KIP_DU_DAO_TIEN,
  ITEM.BI_KIP_AM_PHONG_TIEN,
  ITEM.BI_KIP_LIET_HOA_TIEN,
  ITEM.BI_KIP_TRAM_THUY_TIEN,
  ITEM.BI_KIP_CUNG_HAU_NGHE,
  ITEM.PHA_HUYET_CUONG_SAT,
  ITEM.NGUNG_HUYET_LI_HON,
  ITEM.TA_HUU_HO_BAC,
  ITEM.DAN_CHI_THAN_THONG,
  ITEM.CAN_KHON_DAI_NA_DI,
  ITEM.AM_NHIEN_TIEU_HON_CHUONG,
  ITEM.LANG_BA_VI_BO,
  ITEM.LONG_TUONG_BAT_NHA_CONG,
];

const item = (id, count = 1, hot = false) => ({ id, count, hot });
// A gear piece: its star range, a position when it must be one, and its quality range (purple).
const gear = (stars, { position, quality = [PURPLE, PURPLE] } = {}) => ({
  gear: { stars, position, quality },
});
const times = (count, entry) => Array(count).fill(entry);
// One of the entries, picked at random when the round is drawn.
const oneOf = (entries) => ({ oneOf: entries });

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
    .filter(
      (definition) =>
        definition.id >= ITEM.HONG_NGOC_LOAI_1 && definition.id <= ITEM.HAC_NOAN_CAP_10,
    )
    .map((definition) => definition.id);

const PIECES = [...TAM_PHAP_PIECES, ...BI_KIP_PIECES, ...TRAN_PHAP_PIECES];
const BOOKS = [...TAM_PHAP_BOOKS, ...MOUNT_SKILL_BOOKS, ...TRAN_PHAP_BOOKS, ...SKILL_BOOKS];
const lamPieces = PIECES.map((id) => item(id, 2));
const lucPieces = PIECES.map((id) => item(id, 5));
const timBooks = BOOKS.map((id) => item(id));

// Nut id -> its available items. A pool given as a function is built for the character.
const NUT_PRIZES = Object.freeze({
  [ITEM.THONG_LAM]: {
    guaranteed: [
      ...times(6, gear([3, 5], { quality: [GREEN, PURPLE] })),
      ...times(MIN_PIECE_PRIZES, oneOf(lamPieces)),
    ],
    pool: [
      item(ITEM.SO_TU_DON, 2),
      item(ITEM.SO_TU_DON, 5),
      item(ITEM.TRUNG_TU_DON, 1),
      item(ITEM.TRUNG_TU_DON, 2),
      item(ITEM.CHAN_KHI_DON, 2),
      item(ITEM.CHAN_KHI_DON, 5),
      ...lamPieces,
    ],
  },
  [ITEM.THONG_LUC]: {
    guaranteed: [
      ...times(6, gear([3, 7], { quality: [GREEN, PURPLE] })),
      ...times(MIN_PIECE_PRIZES, oneOf(lucPieces)),
    ],
    pool: [
      item(ITEM.TRUNG_TU_DON, 2),
      item(ITEM.TRUNG_TU_DON, 5),
      item(ITEM.CAO_TU_DON, 1),
      item(ITEM.CAO_TU_DON, 2),
      item(ITEM.CHAN_KHI_DON, 5),
      item(ITEM.CHAN_KHI_DON, 10),
      ...lucPieces,
    ],
  },
  [ITEM.THONG_TIM]: {
    guaranteed: [...times(6, gear([3, 10])), ...times(MIN_BOOK_PRIZES, oneOf(timBooks))],
    pool: [
      item(ITEM.CAO_TU_DON, 2),
      item(ITEM.CAO_TU_DON, 5),
      item(ITEM.TRUNG_TU_DON, 5),
      item(ITEM.TRUNG_TU_DON, 10),
      item(ITEM.CHAN_KHI_DON, 10),
      item(ITEM.CHAN_KHI_DON, 20),
      ...timBooks,
    ],
  },
  [ITEM.THONG_VANG_KINH_NGHIEM]: {
    guaranteed: times(8, item(ITEM.VO_TU_DON, 1, true)),
    pool: [
      ITEM.SO_TU_DON,
      ITEM.TRUNG_TU_DON,
      ITEM.CAO_TU_DON,
      ITEM.DAC_TU_DON,
      ITEM.TON_TU_DON,
    ].map((id) => item(id)),
  },
  [ITEM.THONG_VANG_CHAN_KHI]: {
    guaranteed: times(8, item(ITEM.VO_CHAN_KHI, 1, true)),
    pool: [ITEM.THIEN_TU_CHAN_KHI_DON, ITEM.CHAN_KHI_DON, ITEM.CHAN_KHI_DON_SU_THI].map((id) =>
      item(id),
    ),
  },
  [ITEM.THONG_VANG_BI_KIP]: {
    guaranteed: [],
    pool: (role) => learnableBooks(role).map((id) => item(id)),
  },
  [ITEM.THONG_VANG_DA_QUY]: {
    guaranteed: [],
    pool: () => gradedGems().map((id) => item(id)),
  },
  [ITEM.THONG_VANG_DAY_SAO]: {
    guaranteed: times(4, gear([10, 10], { position: WEAPON })),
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

const inRange = ([low, high], random) => low + Math.floor(random() * (high - low + 1));

// A piece with random rows (gear-generator.cjs) at a random quality and star in its ranges, from the
// character's set at its prize tier; in `position` when the entry asks for one. Hot when it rolled
// the top of its star range.
function gearPiece(role, { stars, position, quality: qualities }, random) {
  const star = inRange(stars, random);
  const quality = inRange(qualities, random);
  const set = generateEquipment(
    { role, quality, star, limitGrade: prizeTier(role), maximumRowAttribute: false },
    { defs, random },
  );
  const pieces = position
    ? set.filter((piece) => defById.get(piece.id).position === position)
    : set;
  return pieces.length ? { ...randomOf(pieces, random), hot: star === stars[1] } : null;
}

// An entry made into a prize, or null when the catalog or the character's gear has nothing for it.
function makePrize(entry, role, random) {
  if (entry.oneOf) return makePrize(randomOf(entry.oneOf, random), role, random);
  if (entry.gear) return gearPiece(role, entry.gear, random);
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
