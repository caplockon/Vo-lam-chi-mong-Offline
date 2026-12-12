// Attribute rows of a piece of gear ("Thuộc tính cộng thêm", 附加属性): the instance's `opts`, a list of
// {type, val}. The tooltip draws a row only when it knows the type, in the quality's colour, next to the
// definition's maximum for that stat ("Tối đa"). docs/PROTOCOL-REN-TRANG-BI.md.
const cfg = require('../../data/equipment/equip-upgrade.json');
const localStats = require('../../data/items/local-gear-stats.json').positions;

// The client's type codes (chunk-QG56HPWB F G H I J K L) in `optMax` order (chunk-JDZN5XQZ `rt`).
// 5 is attack speed, which no source gives as a row and this server does not model.
const ATTRIBUTES = Object.freeze([
  { type: 1, stat: 'atk', key: 'attack' },
  { type: 2, stat: 'def', key: 'defence' },
  { type: 3, stat: 'crit', key: 'crit' },
  { type: 4, stat: 'dodge', key: 'dodge' },
  { type: 7, stat: 'hp', key: 'hp' },
  { type: 8, stat: 'mp', key: 'mp' },
  { type: 9, stat: 'pp', key: 'sp' },
]);

// Rows per quality. Original: green has 4 (prestige.json "trang bị Lục thêm 4 dòng thuộc tính"), white has
// none to reroll (equip.json). Operator's rule: purple 5, gold 6. INFERRED from that sequence: blue 3.
const ROWS_BY_QUALITY = Object.freeze({ 0: 0, 1: 0, 2: 3, 3: 4, 4: 5, 5: 6, 6: 6 });

const EQUIPMENT = 2,
  LAST_BODY_POSITION = 18;
const isEmpty = (max) => !Array.isArray(max) || max.every((value) => !value);

// LOCAL maximum: the top of the reroll range, scaled by the piece's level.
const localMax = (definition, type) =>
  Math.round(
    cfg.reroll.valueByType[type][1] * (1 + (definition.limitGrade || 1) * cfg.reroll.gradeScale),
  );
// Gear no source gives an `optMax` gets the LOCAL one, or the tooltip would say "Tối đa 0". `captured`
// holds the ids whose definition came from the original server: their zeros are real.
function fillLocalOptMax(defs, captured = new Set()) {
  return defs.map((definition) =>
    definition.kind !== EQUIPMENT ||
    !(definition.position >= 1 && definition.position <= LAST_BODY_POSITION) ||
    captured.has(definition.id) ||
    !isEmpty(definition.optMax)
      ? definition
      : {
          ...definition,
          optMax: ATTRIBUTES.map((attribute) => localMax(definition, attribute.type)),
        },
  );
}

// The most one row of this type can hold on this piece; 0 when the piece cannot carry that stat.
const rowMax = (definition, type) =>
  isEmpty(definition?.optMax)
    ? localMax(definition || {}, type)
    : definition.optMax[ATTRIBUTES.findIndex((attribute) => attribute.type === type)] || 0;

// Full rows for a quality. Every row is the slot's main stat, as on the original Danh vọng gear ("4 dòng
// thuộc tính tấn công" on a weapon, "bạo kích" on a hat, "sinh lực" on a cloak).
function qualityRows(definition, quality) {
  const main =
    ATTRIBUTES.find((attribute) => attribute.key === localStats[definition.position]?.stat) ||
    ATTRIBUTES[0];
  return Array.from({ length: ROWS_BY_QUALITY[quality] || 0 }, () => ({
    type: main.type,
    val: rowMax(definition, main.type),
  }));
}

// `count` random rows, as Tẩy luyện rolls them (LOCAL ranges, equip-upgrade.json reroll). Only stats the
// piece can carry are drawn; a stat repeats only once every other one is used. Each value is a random
// share of the row maximum, from the range's low end up to the maximum itself.
function randomRows(definition, count, random = Math.random) {
  const { types, valueByType } = cfg.reroll;
  const allowed = types.filter((type) => rowMax(definition, type) > 0),
    out = [];
  let left = [];
  while (out.length < count && allowed.length) {
    if (!left.length) left = allowed.slice();
    const type = left.splice(Math.floor(random() * left.length), 1)[0];
    const [lo, hi] = valueByType[type],
      max = rowMax(definition, type);
    out.push({ type, val: Math.max(1, Math.round((max * (lo + random() * (hi - lo))) / hi)) });
  }
  return out;
}

// Saves made before the server used the client's codes hold 5 HP, 6 MP, 7 stamina. Rows equal to the
// definition's presets came from the original data and were always right.
const OLD_TYPES = Object.freeze({ 5: 7, 6: 8, 7: 9 });
const sameRows = (left, right) =>
  JSON.stringify(left.map((option) => [option.type, option.val])) ===
  JSON.stringify((right || []).map((option) => [option.type, option.val]));
function migrateAttributeTypes(item, definition) {
  const convert = (rows) => rows.map((row) => ({ ...row, type: OLD_TYPES[row.type] || row.type }));
  return {
    ...item,
    ...(item.opts && !sameRows(item.opts, definition?.presetOpts)
      ? { opts: convert(item.opts) }
      : {}),
    ...(item.gems ? { gems: convert(item.gems) } : {}),
  };
}

module.exports = {
  ATTRIBUTES,
  ROWS_BY_QUALITY,
  fillLocalOptMax,
  rowMax,
  qualityRows,
  randomRows,
  migrateAttributeTypes,
};
