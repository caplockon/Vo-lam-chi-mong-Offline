// Sư đồ packet ids, limits and reward steps.

const data = require('../../../../../resolved-data/client-data/mentor.json');

const FIRST_CLIENT_PACKET = 878;
const OUT = 879;

// Client ops: `v` in chunk-QKOR3L2W.js.
const CLIENT_PACKET = {
  List: 1,
  Candidates: 2,
  Request: 3,
  Answer: 4,
  Leave: 5,
  Kick: 6,
  AutoConfirm: 7,
  MasterClaim: 8,
  RewardList: 9,
  ClaimExp: 10,
  ClaimPrestige: 11,
  CraftMedicine: 12,
  TakeMedicine: 13,
  UseAnSu: 14,
  SetTitle: 15,
  Info: 16,
  ShopList: 17,
  ShopBuy: 18,
};
// Server ops: `lt` in chunk-QKOR3L2W.js.
const SERVER_PACKET = {
  Members: 1,
  Candidates: 2,
  Ask: 3,
  Recommend: 5,
  Claimed: 8,
  Rewards: 9,
  AnSuTip: 14,
  Self: 15,
  Info: 16,
  Shop: 17,
  Bought: 18,
};
const FLAG_AUTO = 1;
const FLAG_ANSU = 2;
// `ft` / `ht`, tested against the Self flags byte
const LEVEL_MIN = 15; // `Ust` in main.js, matches text "#等级不到15级"
const TITLE_MAX = 8; // `ot`, the SetTitle input's maxLength
const SHOP_KIND = 3; // `K`; also mentor.json shop[].type
const PAGE_MAX = 20; // the client asks for 10 (`bt`); cap what we honour
const MAX_DISCIPLES = data.maxSlot; // 3
const ANSU_ID = data.anSu.id; // 2007 "Lệnh Ân Sư"
const REWARD_STEP = 5; // the panel text: rewards every 5 disciple levels
const ASK_MS = 60000; // local balance: how long a bái sư/thu đồ ask lives
// Cường Thân Dược (ops 12/13). mentor.json carries no item or buff id for the tonic, so the
// id is a local one from server/data/items/original-items.json and overridable by the host. The
// prestige the master earns for handing it out is local balance too.
const MEDICINE_ID_DEFAULT = 900003;
const MEDICINE_PRESTIGE = 10;
const message = (key) => data.text[key] || '';
const day = () => new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);

module.exports = {
  data,
  FIRST_CLIENT_PACKET,
  OUT,
  CLIENT_PACKET,
  SERVER_PACKET,
  FLAG_AUTO,
  FLAG_ANSU,
  LEVEL_MIN,
  TITLE_MAX,
  SHOP_KIND,
  PAGE_MAX,
  MAX_DISCIPLES,
  ANSU_ID,
  REWARD_STEP,
  ASK_MS,
  MEDICINE_ID_DEFAULT,
  MEDICINE_PRESTIGE,
  message,
  day,
};
