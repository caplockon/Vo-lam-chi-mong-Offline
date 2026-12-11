// Binh khí tables and constants: the client's own weapon.json rows plus the LOCAL rules the server adds.

const table = require('../../../../../resolved-data/client-data/weapon.json');
const props = table.props;
const HIDDEN = new Map(table.hidden.map((row) => [row.id, row]));
const BOW = new Map(table.bow.map((row) => [row.id, row]));
const XIAO = new Map(table.dongxiao.map((row) => [row.id, row]));
const ARROWS = new Map(table.arrows.map((row) => [row.id, row]));
const BOW_SKILLS = new Map(table.bowSkills.map((row) => [row.id, row]));

// Object.freeze({hiddenStone:0x2391,advanced:0x2452,godTendon:0x24b1,xiaoStone:0x23b5}) in chunk-X7RXBXQZ.
const ITEM = Object.freeze({ hiddenStone: 9105, advanced: 9298, godTendon: 9393, xiaoStone: 9141 });
// se = {anqi:0xe,bow:0x3c} in chunk-X7RXBXQZ; the flute reads props.xiaoLevel (68).
const NEED_LEVEL = Object.freeze({ hidden: 14, bow: 60, xiao: props.xiaoLevel || 68 });
// The original hands the first ám khí and the first bow out through Trưởng Lão's side quests (the
// panel's anqiTip / bowTip: "Hoàn thành nhiệm vụ phụ tuyến cấp 14 / cấp 60 ..."): quest 508
// "Sát thủ bóng tối" (level 14) and quest 509 "Thần Tiễn Xạ Nhật" (level 60) of the publisher
// catalog, both with rewards:[] because the reward is the weapon itself.
const QUEST = Object.freeze({ hidden: 508, bow: 509 });
// jt/Tn = 7 in the client: below step 7 "Nguyên liệu cao cấp" substitutes for the upgrade material.
const BOW_PURE_STEP = 7;
// The client's auto-upgrade loop re-sends 500 ms after a result ($t = 0x1f4 in chunk-X7RXBXQZ), so the
// throttle has to stay under that.
const ACTION_MS = 400;
// The client's own translation of the original server's refusal ('很抱歉，只有14级以上玩家才可以获得暗器',
// chunk-TSEFZ7XH string 0x32c), the only ám khí refusal text the client carries.
const HIDDEN_TOO_LOW = 'Người chơi cấp 14 trở lên mới có thể nhận được Ám Khí';
// The client's attrOk: "Ám khí đã kích hoạt thành công thuộc tính tấn công ẩn +1000". The +1000 is
// added to the character attack the proc damage is computed from.
const HIDDEN_ATTR_ATK = 1000;
// Bia Thần Kỳ (9107): "Khi nâng cấp ám khí tầng 3 trở lên, chỉ cần 1 [Bia Thần Kỳ] là có thể thay thế
// rất nhiều Bia thường" (captured item text). LOCAL reading: one piece replaces the whole Bia cost of
// one attempt from grade 3 up, spent only when Bia Ám Khí + Nguyên liệu cao cấp are short. The client
// panel counts only upGoodsId + 9298 when it colours the cost, so it still shows red in that case.
const BIA_THAN_KY = 9107;
const BIA_THAN_KY_GRADE = 3;

// Đá Mở Khóa Ám Khí (9654): "Người chơi có ám khí đạt cấp 7 (Khổng Tước Linh) có thể dùng [Đá Mở Khóa
// Ám Khí] kích hoạt Khổng Tước Linh, tăng thuộc tính Cuồng Phong!" (captured item text). The size of
// "Cuồng Phong" was never captured: LOCAL +10% ám khí damage.
const UNSEAL_ITEM = 9654;
const UNSEAL_GRADE = 7;
const UNSEAL_SCALE = 1.1;

// Luck, as the upgrade window draws it: luckBar.set(min(luck, upMaxCnt*5), upMaxCnt*5). INFERRED
// count-based reading (no capture of the original server): every failed attempt adds 5 luck, so the bar
// counts failures; no attempt succeeds before upMinCnt failures, the one after upMaxCnt failures (a full
// bar) always does, and the ones in between roll upRate / 10000. The bow page says the same of its own
// bar ("May mắn đạt 2500 sẽ thành công"). Luck is kept across sessions (the window's luckKept text).
const HIDDEN_LUCK_STEP = 5;
// Original server notices for ám khí. The Mộng Chí Tôn client carries none of them (only the level
// refusal above and its own upOk/attrOk), so they come from the closest original source, Võ Lâm Chi
// Mệnh's notice table (resolved-data/volamcm-licensed/raw/bdb3a6e6/assets/notice-table.json, id in
// brackets).
const HIDDEN_NOTICE = Object.freeze({
  top: 'Ám khí đã đạt cấp cao nhất không thể nâng cấp', // [62]
  trainFull: 'Độ luyện đã đạt tối đa không thể tăng tốc', // [63]
  trained: (name, points, stones) =>
    `Tiến độ luyện ám khí [${name}] đã tăng ${points} điểm, tiêu hao ${stones} Đá Ám khí`, // [65]
  copper: 'Đồng của bạn không đủ', // [66]
  zhenqi: 'Chân Khí của bạn không đủ', // [67]
  item: (name) => `Số lượng [${name}] của bạn không đủ`, // [68]
  acquired: (who, name) => `[${who}] đã tu luyện ám khí thành công, sử dụng được [${name}]`, // [70]
  failed: 'Thất bại nhưng điểm may mắn nâng cấp tăng, tỷ lệ thành công cũng tăng', // [71]
  notFull: 'Ám khí chưa luyện đến giới hạn, không thể nâng cấp', // [72]
  bottleneck: 'Ám khí đã đạt giới hạn, hãy mở giao diện ám khí lên nâng cấp!', // [170]
  levelUp: 'Cấp luyện của ám khí đã tăng, uy lực sẽ mạnh hơn.', // [171]
});
// Bow notices. notArrow is the client's own (chunk-X7RXBXQZ notArrow, also notice-table [1747]); the
// rest come from the same notice table, id in brackets. The client prints its own upOk ("Thăng cấp cung
// tiễn thành công!") for an upgrade's status 1, so the server sends no success notice for it.
const BOW_NOTICE = Object.freeze({
  none: 'Bạn không có cung tiễn', // [1739]
  top: 'Cung này đã đạt cấp cao nhất', // [1742]
  notArrow: 'Vật phẩm này không phải cung tiễn', // client notArrow, [1747]
  bagFull: 'Thêm vật phẩm thất bại. Hãy kiểm tra túi.', // [1738]
  noBowBook: 'Bạn không có Cung, không thể dùng bí kíp tiễn thuật', // [1463]
  bookKnown: 'Tiễn thuật này đã mở rộng, không thể mở rộng tiếp', // [1465]
  bookOk: 'Mở rộng tiễn thuật thành công, bỏ cung tiễn vào có thể bắn tiễn', // [1466]
  bowTooLow: 'Cấp Cung Tiễn quá thấp không thể học tiễn thuật này, hãy tăng cấp trước', // [3785]
  received: (name) => `Bạn nhận được ${name}`, // [1746]
});
// Ám khí status effects (weapon.json buffs 5001-5006: name, icon and text are captured; the client says
// "thời gian duy trì tương đối dài" and "tỉ lệ mất máu liên quan đến lực tấn công" but gives no
// numbers). Durations, the slow factors (applied in gameplay.movementSpeed / combat/timing.cjs) and the
// damage-over-time share of the proc damage per second are LOCAL constants.
const HIDDEN_BUFF_RULES = Object.freeze({
  5001: { duration: 4000 }, // Ám Khí Trì: movement x0.7
  5002: { duration: 4000 }, // Ám Khí Ma Mộc: attack speed / 1.3
  5003: { duration: 5000, dot: 0.05 },
  5004: { duration: 5000, dot: 0.07 },
  5005: { duration: 5000, dot: 0.09 },
  5006: { duration: 5000, dot: 0.11 },
});
const HIDDEN_BUFFS = new Map(table.buffs.map((row) => [row.id, row]));
// How often the panel state is re-sent while firing only moves the progress counter.
const HIDDEN_STATE_MS = 2000;
// Item ids packet 794 reports counts for, so the panel can grey out costs it cannot pay.
const BAG_IDS = [
  ...new Set([
    1201,
    1227,
    9104,
    9105,
    9107,
    9141,
    9142,
    9298,
    9393,
    9654,
    ...table.hidden.map((row) => row.upGoodsId),
    ...table.bow.map((row) => row.goodsId),
    ...table.dongxiao.map((row) => row.goodsId),
    ...table.arrows.map((row) => row.id),
    ...table.bowSkills.map((row) => row.id),
  ]),
].filter((id) => id > 0);

module.exports = {
  table,
  props,
  HIDDEN,
  BOW,
  XIAO,
  ARROWS,
  BOW_SKILLS,
  ITEM,
  NEED_LEVEL,
  QUEST,
  BOW_PURE_STEP,
  ACTION_MS,
  HIDDEN_TOO_LOW,
  HIDDEN_ATTR_ATK,
  BIA_THAN_KY,
  BIA_THAN_KY_GRADE,
  UNSEAL_ITEM,
  UNSEAL_GRADE,
  UNSEAL_SCALE,
  HIDDEN_LUCK_STEP,
  HIDDEN_NOTICE,
  BOW_NOTICE,
  HIDDEN_BUFF_RULES,
  HIDDEN_BUFFS,
  HIDDEN_STATE_MS,
  BAG_IDS,
};
