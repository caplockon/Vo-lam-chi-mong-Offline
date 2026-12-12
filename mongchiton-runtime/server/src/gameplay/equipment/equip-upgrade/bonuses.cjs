// What forging gives: stars, innate, ascend, gems and attribute rows, as stat bonuses and as edits
// on an item instance.
const { cfg } = require('./constants.cjs');
const { gemInfo } = require('./gem-catalog.cjs');

const inventoryModule = require('../../items/inventory.cjs');
const defsList = inventoryModule.itemDefinitions;
const defsById = new Map(defsList.map((definition) => [definition.id, definition]));

// opt / gem attribute type (the client's codes) -> the stat key this server adds in combat.
const { ATTRIBUTES, ROWS_BY_QUALITY, rowMax } = require('../../../catalog/gear-options.cjs');
const TYPE_STAT = Object.fromEntries(
  ATTRIBUTES.map((attribute) => [attribute.type, attribute.stat]),
);

const clampInt = (value, lo, hi) => Math.max(lo, Math.min(hi, Math.floor(Number(value) || 0)));
const cum = (arr, value) => {
  let sum = 0;
  for (let i = 0; i < value && i < arr.length; i++) sum += arr[i] || 0;
  return sum;
};
// Cường hóa stars: one byte per attempt, as the client reads them (item-descriptions `At`, the tooltip
// star row): a byte > 0 is a full star, 0 an empty star (`it-star-fail`) left by a failed attempt.
// Every star, full or empty, uses one of the item's maxLevel places and sets the next attempt's rate;
// only full stars raise the attributes.
const starSlots = (item) => (Array.isArray(item?.stars) ? item.stars.length : 0);
const litStars = (item) =>
  Array.isArray(item?.stars) ? item.stars.filter((star) => star > 0).length : 0;
// Index of the highest empty star, or -1 when the item has none.
const highestEmpty = (item) => (Array.isArray(item?.stars) ? item.stars.lastIndexOf(0) : -1);
// `level` full stars and no empty one (admin edits, generated gear).
const setStarLevel = (item, level) => {
  if (level > 0) item.stars = Array(level).fill(1);
  else delete item.stars;
};

// Bows and Động Tiêu carry position 19 in the original S240 but are the weapon panel's items, used up by
// weapon.use (inventory.cjs routes their C261 there); they are never worn, so never forged here.
const weaponTable = require('../../../../../resolved-data/client-data/weapon.json');
const WEAPON_PANEL_ITEMS = new Set(
  [...weaponTable.bow, ...weaponTable.dongxiao].map((row) => row.itemId),
);
function wearable(item) {
  const definition = defsById.get(item?.id);
  return (
    !!definition &&
    definition.kind === 2 &&
    definition.position > 0 &&
    definition.position < 21 &&
    !WEAPON_PANEL_ITEMS.has(definition.id)
  );
}

// ---- Stat bonuses that reach combat (gameplay.cjs stats() folds these into gear/passive) --------
// The client's tooltip (chunk-JDZN5XQZ $t) shows the Cường hóa gain of every base stat as
// trunc(base x stars x 0.291), stars = the lit stars of the instance. When the definition has real base
// stats (captured / project data, docs/ITEM-STATS-CAPTURE.md) the server grants exactly that, so what the
// tooltip shows is what combat uses. A definition whose base stats are all 0 (no capture yet) keeps the
// LOCAL curves of equip-upgrade.json, otherwise strengthening it would do nothing at all.
const BASE_KEYS = [
  ['attack', 'atk'],
  ['defence', 'def'],
  ['crit', 'crit'],
  ['dodge', 'dodge'],
  ['hp', 'hp'],
  ['mp', 'mp'],
  ['sp', 'pp'],
];
const STAR_FACTOR = 0.291;
const hasBase = (definition) => BASE_KEYS.some(([key]) => (definition?.[key] || 0) > 0);
function starBonus(definition, level) {
  const strengthen = cfg.strengthen,
    out = { atk: 0, def: 0, hp: 0, crit: 0, dodge: 0, mp: 0, pp: 0 };
  if (level <= 0) return out;
  if (hasBase(definition)) {
    for (const [key, stat] of BASE_KEYS)
      if ((definition[key] || 0) > 0) out[stat] = Math.trunc(definition[key] * level * STAR_FACTOR);
    return out;
  }
  // LOCAL fallback by slot, since there is no base stat to scale: weapons (1-2) take the attack track,
  // clothing (3-6) the defence track, and every piece the HP track.
  out.hp = cum(strengthen.hpInc, level);
  if (definition.position === 1 || definition.position === 2)
    out.atk = cum(strengthen.atkInc, level);
  else if (definition.position >= 3 && definition.position <= 6)
    out.def = cum(strengthen.defInc, level);
  return out;
}
// Thiên sinh is a percent of the base stats: the client tooltip's ceil(base x innate / 100) for each
// base stat > 0, so what the tooltip shows is what combat uses. Gear with no base stats gains nothing.
function innateBonus(definition, percent) {
  const out = { atk: 0, def: 0, hp: 0, crit: 0, dodge: 0, mp: 0, pp: 0 };
  if (percent <= 0) return out;
  for (const [key, stat] of BASE_KEYS)
    if ((definition?.[key] || 0) > 0) out[stat] = Math.ceil((definition[key] * percent) / 100);
  return out;
}
function ascendBonus(level) {
  const ascend = cfg.ascend;
  return {
    atk: cum(ascend.atkInc, level),
    def: cum(ascend.defInc, level),
    hp: cum(ascend.hpInc, level),
  };
}
function bonuses(role) {
  const out = { atk: 0, def: 0, hp: 0, crit: 0, dodge: 0, mp: 0, pp: 0 };
  const add = (type, val) => {
    const key = TYPE_STAT[type];
    if (key) out[key] += Math.max(0, val || 0);
  };
  for (const item of role?.inventory?.slots || []) {
    if (item.slot >= 100) continue; // worn gear only
    const definition = defsById.get(item.id);
    if (!definition || definition.kind !== 2) continue;
    const level = Math.min(litStars(item), cfg.strengthen.maxLevel);
    if (level > 0) {
      const gain = starBonus(definition, level);
      for (const key of Object.keys(gain)) out[key] += gain[key];
    }
    for (const option of item.opts || []) add(option.type, option.val);
    for (const gem of item.gems || []) add(gem.type, gem.val);
    const inn = Math.min(item.innate || 0, cfg.innate.maxLevel);
    if (inn > 0) {
      const gain = innateBonus(definition, inn);
      for (const key of Object.keys(gain)) out[key] += gain[key];
    }
    const asc = Math.min(item.ascend || 0, cfg.ascend.maxLevel);
    if (asc > 0) {
      const gain = ascendBonus(asc);
      out.atk += gain.atk;
      out.def += gain.def;
      out.hp += gain.hp;
    }
  }
  return out;
}

// ---- Pure helpers an admin edit (and these flows) write through ---------------------------------
function setStars(item, level) {
  if (!wearable(item)) return 'Vật phẩm không phải trang bị nhân vật.';
  setStarLevel(item, clampInt(level, 0, cfg.strengthen.maxLevel));
  return null;
}
function setInnate(item, level) {
  if (!wearable(item)) return 'Vật phẩm không phải trang bị nhân vật.';
  const innate = clampInt(level, 0, cfg.innate.maxLevel);
  if (innate > 0) item.innate = innate;
  else delete item.innate;
  return null;
}
function setAscend(item, level) {
  if (!wearable(item)) return 'Vật phẩm không phải trang bị nhân vật.';
  const ascend = clampInt(level, 0, cfg.ascend.maxLevel);
  if (ascend > 0) item.ascend = ascend;
  else delete item.ascend;
  return null;
}
function setOpts(item, lines) {
  if (!wearable(item)) return 'Vật phẩm không phải trang bị nhân vật.';
  if (!Array.isArray(lines)) return 'Danh sách thuộc tính không hợp lệ.';
  if (lines.length > 8) return 'Tối đa 8 dòng thuộc tính.';
  const out = [];
  for (const line of lines) {
    const type = Number(line?.type);
    if (!TYPE_STAT[type])
      return `Loại thuộc tính không hợp lệ (${Object.keys(TYPE_STAT).join(', ')}).`;
    out.push({ type, val: clampInt(line?.val, 0, 1_000_000) });
  }
  if (out.length) item.opts = out;
  else delete item.opts;
  return null;
}
function setGems(item, gems) {
  if (!wearable(item)) return 'Vật phẩm không phải trang bị nhân vật.';
  if (!Array.isArray(gems)) return 'Danh sách đá quý không hợp lệ.';
  if (gems.length > cfg.gems.maxSockets) return `Tối đa ${cfg.gems.maxSockets} đá quý.`;
  const out = [];
  for (const gem of gems) {
    const id = clampInt(gem?.id ?? gem, 1, 2 ** 31 - 1);
    const info = gemInfo(id);
    if (!info) return `Không phải đá quý khảm được (ví dụ 6101-6106, đến loại 6: 6601-6606).`;
    out.push({ id, type: info.type, val: info.val });
  }
  if (out.length) item.gems = out;
  else delete item.gems;
  return null;
}

module.exports = {
  inventoryModule,
  defsById,
  ROWS_BY_QUALITY,
  rowMax,
  TYPE_STAT,
  starSlots,
  litStars,
  highestEmpty,
  setStarLevel,
  wearable,
  starBonus,
  innateBonus,
  ascendBonus,
  bonuses,
  setStars,
  setInnate,
  setAscend,
  setOpts,
  setGems,
};
