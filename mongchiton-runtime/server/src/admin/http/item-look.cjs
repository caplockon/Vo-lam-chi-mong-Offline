// How the panel draws an item: icon address and quality colour.
const { itemDefinitions } = require('../../gameplay/items/inventory.cjs');

const itemById = new Map(
  itemDefinitions.map((itemDefinition) => [itemDefinition.id, itemDefinition]),
);
// Icon URL (every catalog item has its small icon in the mirror) and the client's quality colour.
const itemAssets = require('../../catalog/items.cjs');
// White (0 and 1) is left out: it would not be readable on this page's light background.
const itemLook = (definition, quality = definition?.quality) => ({
  iconUrl: itemAssets.iconUrl(definition),
  color: quality > 1 ? itemAssets.assets.qualityColors[quality] : '',
});

module.exports = { itemById, itemLook };
