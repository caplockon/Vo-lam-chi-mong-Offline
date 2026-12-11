// Hoa Sơn Luận Kiếm packet ids, schedule and the LOCAL balance table.

const data = require('../../../../data/activities/huashan.json');
const CLIENT_PACKET = {
  lines: 2600,
  ask: 2601,
  enter: 2602,
  pull: 2603,
  cannonInfo: 2604,
  cannonBuy: 2605,
  cannonFire: 2606,
  rank: 2607,
  myRank: 2608,
  honor: 2609,
  leave: 2610,
};
const SERVER_PACKET = {
  lines: 2620,
  confirm: 2621,
  hud: 2622,
  guilds: 2623,
  state: 2624,
  lock: 2625,
  cannonInfo: 2626,
  cannonBuy: 2627,
  cannonResult: 2628,
  rank: 2629,
  myRank: 2630,
};
// C2607 Rank carries a `str` (always '' in this build), so its length is checked in handle() instead.
// C2609 Honor is declared in `To` but never sent by this build, like arena's C907.
const SIZES = { 2600: 0, 2601: 1, 2602: 1, 2603: 4, 2604: 4, 2605: 8, 2606: 8, 2608: 0, 2610: 0 };
const SCENE = data.scene; // client `cy` = 20197 "Chiến trường liên server"
const REGISTRAR = data.registrar; // client `g$` / `b$`: NPC 1680 "Ngự Sứ", function 29
const MIN_LEVEL = data.minLevel; // "#（只有60级以上可以进入跨服论剑台）"
const ASK_PLAIN = 1;
const ASK_LEADER_ELSEWHERE = 2;
const ASK_LEADER_WENT = 3;
// S2621 kind; client vC / TC are 2 / 3
const PULL_RANGE = data.pullRange; // client `xC` = 3 tiles
const CANNON_RANGE = data.cannonRange; // client approaches to `Qlt`+1 = 3 tiles
const LOCK_GRACE = data.interactMs; // the lock bar hides itself after 15 s on its own

// --- Local balance ------------------------------------------------------------------
// The original scoring curve, cannon prices and zone coefficients live on the cross-server backend and
// are not in the client. Everything here is sampled local balance, flagged the same way as the EXP and
// respawn formulas elsewhere, and overridable through `options`.
const balance = { ...data.balance };
// ------------------------------------------------------------------------------------

// The schedule is captured: "Cấp 60 trở lên, 21:00-22:00 thứ Hai và thứ Năm hàng tuần"
// (arena.json `KuafuLunjianCanvas#等级60级以上`).
const DAYS = data.schedule.days;
const FROM = data.schedule.from;
const CLOSE_TIME = data.schedule.to;

const openAt = (timestamp) => {
  const date = new Date(timestamp);
  return (
    DAYS.includes(date.getDay()) &&
    date.getHours() * 60 + date.getMinutes() >= FROM &&
    date.getHours() * 60 + date.getMinutes() < CLOSE_TIME
  );
};
// End of the window the timestamp sits in, so a session knows when to close.
const closesAt = (timestamp) => {
  const date = new Date(timestamp);
  date.setHours(0, 0, 0, 0);
  return date.getTime() + CLOSE_TIME * 60000;
};
// Community-sourced: the top 8 by accumulated score enter a final on the 28th, so a season runs from the
// 28th to the 27th. Shifting back 27 days turns that into a plain YYYYMM key.
const seasonKey = (timestamp) => {
  const date = new Date(timestamp - 27 * 86400000);
  return date.getFullYear() * 100 + date.getMonth() + 1;
};
const dayKey = (timestamp) => {
  const date = new Date(timestamp);
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
};
const cheb = (ax, ay, bx, by) => Math.max(Math.abs(ax - bx), Math.abs(ay - by)); // client `hy`

module.exports = {
  data,
  CLIENT_PACKET,
  SERVER_PACKET,
  SIZES,
  SCENE,
  REGISTRAR,
  MIN_LEVEL,
  ASK_PLAIN,
  ASK_LEADER_ELSEWHERE,
  ASK_LEADER_WENT,
  PULL_RANGE,
  CANNON_RANGE,
  LOCK_GRACE,
  balance,
  DAYS,
  FROM,
  CLOSE_TIME,
  openAt,
  closesAt,
  seasonKey,
  dayKey,
  cheb,
};
