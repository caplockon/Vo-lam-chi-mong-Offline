// Attribute rows of a piece of gear ("Thuộc tính cộng thêm", 附加属性): the instance's `opts`, a list of
// {type, val}. The tooltip draws a row only when it knows the type, in the quality's colour, next to the
// definition's maximum for that stat ("Tối đa"). docs/PROTOCOL-REN-TRANG-BI.md.
const cfg = require('../../data/equip-upgrade.json');
const localStats = require('../../data/local-gear-stats.json').positions;

// The client's type codes (chunk-QG56HPWB F G H I J K L) in `optMax` order (chunk-JDZN5XQZ `rt`).
// 5 is attack speed, which no source gives as a row and this server does not model.
const ATTRIBUTES = Object.freeze([
  { type: 1, stat: 'atk', key: 'attack' }, { type: 2, stat: 'def', key: 'defence' }, { type: 3, stat: 'crit', key: 'crit' },
  { type: 4, stat: 'dodge', key: 'dodge' }, { type: 7, stat: 'hp', key: 'hp' }, { type: 8, stat: 'mp', key: 'mp' }, { type: 9, stat: 'pp', key: 'sp' },
]);

// Rows per quality. Original: green has 4 (prestige.json "trang bị Lục thêm 4 dòng thuộc tính"), white has
// none to reroll (equip.json). Operator's rule: purple 5, gold 6. INFERRED from that sequence: blue 3.
const ROWS_BY_QUALITY = Object.freeze({ 0: 0, 1: 0, 2: 3, 3: 4, 4: 5, 5: 6, 6: 6 });

const EQUIPMENT = 2, LAST_BODY_POSITION = 18;
const isEmpty = (max) => !Array.isArray(max) || max.every((v) => !v);

// LOCAL maximum: the top of the reroll range, scaled by the piece's level.
const localMax = (d, type) => Math.round(cfg.reroll.valueByType[type][1] * (1 + (d.limitGrade || 1) * cfg.reroll.gradeScale));
// Gear no source gives an `optMax` gets the LOCAL one, or the tooltip would say "Tối đa 0". `captured`
// holds the ids whose definition came from the original server: their zeros are real.
function fillLocalOptMax(defs, captured = new Set()) {
  return defs.map((d) => (d.kind !== EQUIPMENT || !(d.position >= 1 && d.position <= LAST_BODY_POSITION) || captured.has(d.id) || !isEmpty(d.optMax)
    ? d : { ...d, optMax: ATTRIBUTES.map((a) => localMax(d, a.type)) }));
}

// The most one row of this type can hold on this piece; 0 when the piece cannot carry that stat.
const rowMax = (d, type) => (isEmpty(d?.optMax) ? localMax(d || {}, type) : d.optMax[ATTRIBUTES.findIndex((a) => a.type === type)] || 0);

// Full rows for a quality. Every row is the slot's main stat, as on the original Danh vọng gear ("4 dòng
// thuộc tính tấn công" on a weapon, "bạo kích" on a hat, "sinh lực" on a cloak).
function qualityRows(d, quality) {
  const main = ATTRIBUTES.find((a) => a.key === localStats[d.position]?.stat) || ATTRIBUTES[0];
  return Array.from({ length: ROWS_BY_QUALITY[quality] || 0 }, () => ({ type: main.type, val: rowMax(d, main.type) }));
}

// Saves made before the server used the client's codes hold 5 HP, 6 MP, 7 stamina. Rows equal to the
// definition's presets came from the original data and were always right.
const OLD_TYPES = Object.freeze({ 5: 7, 6: 8, 7: 9 });
const sameRows = (a, b) => JSON.stringify(a.map((o) => [o.type, o.val])) === JSON.stringify((b || []).map((o) => [o.type, o.val]));
function migrateAttributeTypes(it, d) {
  const convert = (rows) => rows.map((o) => ({ ...o, type: OLD_TYPES[o.type] || o.type }));
  return {
    ...it,
    ...(it.opts && !sameRows(it.opts, d?.presetOpts) ? { opts: convert(it.opts) } : {}),
    ...(it.gems ? { gems: convert(it.gems) } : {}),
  };
}

module.exports = { ATTRIBUTES, ROWS_BY_QUALITY, fillLocalOptMax, rowMax, qualityRows, migrateAttributeTypes };
