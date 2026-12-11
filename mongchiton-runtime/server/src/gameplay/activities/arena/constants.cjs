// Đấu trường packet ids, result codes, opening hours and the LOCAL balance table.

const CLIENT_PACKET = {
  register: 900,
  reply: 901,
  capture: 902,
  charm: 903,
  exit: 904,
  rank: 905,
  myRank: 906,
  top10: 907,
  bag: 908,
  claim: 909,
  bagMove: 910,
};
const SERVER_PACKET = {
  confirm: 920,
  status: 921,
  captureBar: 922,
  captureResult: 923,
  infoFlag: 924,
  resultFlag: 925,
  flags: 926,
  infoPk: 927,
  resultPk: 928,
  team: 929,
  charm: 930,
  charmGone: 931,
  rank: 932,
  myRank: 933,
  bag: 934,
  prestige: 936,
  countdown: 937,
};
const SIZES = { 900: 1, 901: 2, 902: 4, 903: 4, 904: 0, 905: 1, 906: 0, 908: 0, 909: 0, 910: 5 };
const KIND = 1; // the activity id the client puts in C900/C901 (`wq`)
const YELLOW = 1;
const BLUE = 2;
// client M / j
const LOSE = 0;
const WIN = 1;
const DRAW = 2;
// client Ht / jt / Ft, the `mine` field of S928
const PENDING = 0;
const AGREED = 1;
const REFUSED = 2;
// Confirm roster `state`, client 0 / Pt / Ft
const SLOT_FIRST = 400;
const SLOT_LAST = 429;
// cross-server bag slots, client `ut()`
const TO_BAG = 2;
const TO_CROSS = 6;
// C910 destinations, client $t / ct
const ARENA_SCENE = 20215; // the 3v3 floor (client Yt); 20222 (Dt) is the flag battlefield
const MIN_LEVEL = 20; // client Nf.arena
const CONFIRM_MS = 15000; // the ConfirmPanel's own 15 s countdown
const ZHENQI_MAX = 32767; // S934 writes chân khí as i16
// Daily open hours as minutes of day, from arena.json `#LienDauGio`
// ("01:00-02:00, 09:00-12:00, 14:00-17:00 và 22:30-23:30").
const HOURS = [
  [60, 120],
  [540, 720],
  [840, 1020],
  [1350, 1410],
];

// --- Local balance -----------------------------------------------------------------
// The original reward tables and matchmaking rules live on the cross-server backend and
// are not in the client, so these are local formulas, like EXP and coin drops elsewhere.
const balance = {
  perSide: 3, // 3v3; lower it for a small server
  matchMs: 600000, // 10 minutes a match
  warmup: 5, // seconds of S937 countdown before the teleport
  expPerLevel: 50, // EXP per minute = level × this
  qiPerLevel: 5, // chân khí per minute = level × this
  killScore: 1, // team points per kill
  killPrestige: 2, // DV Luận Kiếm per kill
  winPrestige: 20, // DV Luận Kiếm for the winning side
  consolePrestige: 8, // "phần thưởng an ủi" for a loss or a draw
  dailyMatches: 6, // how many matches' worth a day's caps allow
  lockoutMs: 3600000, // "#分出胜负前强制退出者未来1小时内将无法再次进场" — 1 h ban on a forced exit
  pageSize: 10, // rank rows per page
  topRank: 10,
  topReward: 2, // "Top 10 nhận 2 Thông Tím mỗi ngày" (mailed; not implemented here)
  matchEvery: 10000, // how often matchmaking looks at the queue
  resultMs: 60000, // how long the result panel is left up before a forced return
};
// -----------------------------------------------------------------------------------

// Monday 00:00, when DV Luận Kiếm clears ("#胜率每周一0:00准时清空").
const weekKey = (timestamp) => {
  const date = new Date(timestamp);
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  return date.getTime();
};
// Daily counters roll at 06:00 ("#Reset6h").
const dayKey = (timestamp) => {
  const date = new Date(timestamp - 6 * 3600000);
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
};
const openAt = (timestamp) => {
  const date = new Date(timestamp),
    minuteOfDay = date.getHours() * 60 + date.getMinutes();
  return HOURS.some(([from, until]) => minuteOfDay >= from && minuteOfDay < until);
};

module.exports = {
  CLIENT_PACKET,
  SERVER_PACKET,
  SIZES,
  KIND,
  YELLOW,
  BLUE,
  LOSE,
  WIN,
  DRAW,
  PENDING,
  AGREED,
  REFUSED,
  SLOT_FIRST,
  SLOT_LAST,
  TO_BAG,
  TO_CROSS,
  ARENA_SCENE,
  MIN_LEVEL,
  CONFIRM_MS,
  ZHENQI_MAX,
  HOURS,
  balance,
  weekKey,
  dayKey,
  openAt,
};
