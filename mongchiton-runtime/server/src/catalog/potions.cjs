// The publisher's goods.json has drugType and drugValue 0 for every recovery potion above level 1, so
// "Sử dụng" could not tell they were potions. LOCAL amounts fill the gap (data/items/local-potions.json).
const { potions } = require('../../data/items/local-potions.json');

// `captured` holds the ids whose definition came from the original server: their zeros are real.
function fillLocalPotions(defs, captured = new Set()) {
  return defs.map((definition) => {
    const local = potions[definition.id];
    return !local || definition.drugType || captured.has(definition.id)
      ? definition
      : { ...definition, ...local };
  });
}

module.exports = { fillLocalPotions };
