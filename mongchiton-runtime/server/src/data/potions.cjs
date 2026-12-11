// The publisher's goods.json has drugType and drugValue 0 for every recovery potion above level 1, so
// "Sử dụng" could not tell they were potions. LOCAL amounts fill the gap (data/local-potions.json).
const { potions } = require('../../data/local-potions.json');

// `captured` holds the ids whose definition came from the original server: their zeros are real.
function fillLocalPotions(defs, captured = new Set()) {
  return defs.map((d) => {
    const local = potions[d.id];
    return !local || d.drugType || captured.has(d.id) ? d : { ...d, ...local };
  });
}

module.exports = { fillLocalPotions };
