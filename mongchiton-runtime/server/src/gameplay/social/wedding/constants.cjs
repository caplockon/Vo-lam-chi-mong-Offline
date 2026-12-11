// Kết hôn packet ids, limits and the jade table.

const data = require('../../../../../resolved-data/client-data/wedding.json');

// Client -> server.
const CLIENT_PACKET = {
  Propose: 880,
  ShopList: 882,
  Buy: 884,
  Send: 885,
  Answer: 887,
  Refresh: 889,
  Whisper: 891,
  Jade: 893,
  Divorce: 895,
  SongPhi: 897,
};
// Server -> client.
const SERVER_PACKET = {
  Propose: 881,
  Shop: 883,
  Affirm: 886,
  Success: 888,
  Info: 890,
  Whisper: 892,
  Swap: 894,
  Divorce: 896,
  Self: 898,
};
// The Self flags byte. Bit 2 is emitted by the client as `dongChu` but nothing in this build
// reads it, so the module never sets it rather than guessing a meaning.
const FLAG_ONLINE = 1;
const FLAG_RECLAIM = 4;

const WHISPER_MAX_LEN = 200; // the textarea's maxLength (0xc8)
const WHISPER_MAX = 20; // local balance: how many lines a couple keeps
const PROPOSE_SECONDS = 60; // local balance: the u16 the affirm tip counts down
const DIVORCE_FEE = data.divorceFee; // 2,000,000 copper
const COUPLE_TYPE = 5;
const JADE_TYPE = 6;
// `cn` / `dn`, skills[].wugongType
const SONGPHI_MIN = 6101;
const SONGPHI_MAX = 6107;
// `Mtt` / `Ntt` in main.js
// Favor thresholds the marriage-success panel quotes for the three banquet tiers.
const FEAST_FAVOR = [250, 2500, 25000];
const message = (key) => data.text[key] || '';
const jades = data.jades;
const jadeOf = (id) => jades.find((j) => j.id === id || j.good1 === id || j.good2 === id) || null;
const gradeOf = (id) => {
  const i = jades.findIndex((j) => j.id === id);
  return i < 0 ? 0 : i + 1;
};
const pairItems = new Set(jades.map((j) => j.id));
const inbound = new Set(Object.values(CLIENT_PACKET));

module.exports = {
  data,
  CLIENT_PACKET,
  SERVER_PACKET,
  FLAG_ONLINE,
  FLAG_RECLAIM,
  WHISPER_MAX_LEN,
  WHISPER_MAX,
  PROPOSE_SECONDS,
  DIVORCE_FEE,
  COUPLE_TYPE,
  SONGPHI_MIN,
  SONGPHI_MAX,
  FEAST_FAVOR,
  message,
  jades,
  jadeOf,
  gradeOf,
  pairItems,
  inbound,
};
