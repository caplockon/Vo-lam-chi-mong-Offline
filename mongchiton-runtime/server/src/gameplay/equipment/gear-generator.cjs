// Makes a character's base gear set (positions 1-12) at one tier: the strongest piece per slot that the
// character's sect and gender can wear (fits()), as fresh item instances ready for the bag.
//
// Inputs:
//   role                 the character ({ party, sex }); its level is ignored, as for admin combos
//   quality              the instance colour byte 0-6 (chunk-JDZN5XQZ I[]: 4 purple, 5/6 gold); it sets
//                        how many attribute rows the piece has (gear-options ROWS_BY_QUALITY)
//   star                 Cường hóa level, 0 to the strengthen maxLevel (equip-upgrade.json)
//   limitGrade           a base tier: 1, 20, 40, 60, 80, 100, 120
//   maximumRowAttribute  true: every row is the slot's main stat at its maximum (qualityRows);
//                        false: random rows as Tẩy luyện rolls them (randomRows)
// LOCAL: the pieces carry no gems, innate or ascend; durability is full.
const { defs: catalogDefs } = require('../items/inventory/catalog.cjs');
const { fits, presetTail } = require('../items/inventory/item-rules.cjs');
const { TIERS, tierPieces, bySlot } = require('../../catalog/gear-tiers.cjs');
const { ROWS_BY_QUALITY, qualityRows, randomRows } = require('../../catalog/gear-options.cjs');
const { cfg } = require('./equip-upgrade/constants.cjs');

const isWholeIn = (value, lo, hi) => Number.isInteger(value) && value >= lo && value <= hi;

function validate({ role, quality, star, limitGrade }) {
  if (!role || typeof role !== 'object') throw new TypeError('role must be a character object');
  if (!Object.hasOwn(ROWS_BY_QUALITY, quality) || !Number.isInteger(quality))
    throw new RangeError(`quality must be one of ${Object.keys(ROWS_BY_QUALITY).join(', ')}`);
  if (!isWholeIn(star, 0, cfg.strengthen.maxLevel))
    throw new RangeError(`star must be a whole number from 0 to ${cfg.strengthen.maxLevel}`);
  if (!TIERS.includes(limitGrade)) throw new RangeError(`limitGrade must be one of ${TIERS}`);
}

function makePiece(definition, { quality, star, maximumRowAttribute }, random) {
  const durability = definition.durability || 0;
  return {
    id: definition.id,
    count: 1,
    ...presetTail(definition),
    quality,
    stars: Array(star).fill(1),
    opts: maximumRowAttribute
      ? qualityRows(definition, quality)
      : randomRows(definition, ROWS_BY_QUALITY[quality], random),
    dur: durability,
    durMax: durability,
  };
}

// The set as item instances, one per slot the catalog has a fitting piece for. `defs` and `random` are
// for tests; the served catalog and Math.random by default.
function generateEquipment(input, { defs = catalogDefs, random = Math.random } = {}) {
  validate(input);
  const { role, limitGrade } = input;
  const wearer = { level: Infinity, party: role.party || 0, sex: role.sex || 0 };
  const pieces = bySlot(tierPieces(defs, limitGrade).filter((piece) => fits(piece, wearer)));
  return pieces.map((definition) => makePiece(definition, input, random));
}

module.exports = { generateEquipment };
