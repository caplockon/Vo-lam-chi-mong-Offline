// NPCs the server gives behaviour the scene data does not, one file per NPC. Each file exports
// { id, name, scene, shop? }: `id`, `name` and `scene` identify the NPC in resolved-data/scene/<scene>.json
// (npcs.test.cjs checks they match), and `shop` is its hand-set shop (gameplay/items/merchants.cjs).
// Add a new NPC file to NPCS below.
//
// A shop is { shopType, items }. An item is an id, sold at its catalog buyPrice, or { id, price } to
// sell it at `price` in this shop only. Each id is listed once: the buy packet carries only the id.
const NPCS = Object.freeze([
  require('./gia-y-binh.cjs'),
  require('./ma-luc.cjs'),
  require('./nhiem-tu-vuc.cjs'),
]);

const MAX_PRICE = 2 ** 31 - 1; // S246 sends the price as an i32

// The shop's items as [{ id, price? }]; throws on a malformed entry so a bad file fails at load.
function normalizeItems(npcId, items) {
  const fail = (message) => {
    throw Error('catalog/npc: NPC ' + npcId + ' shop: ' + message);
  };
  if (!Array.isArray(items) || !items.length) fail('items must be a non-empty list');
  const seen = new Set();
  return Object.freeze(
    items.map((entry) => {
      const { id, price } = typeof entry === 'object' && entry !== null ? entry : { id: entry };
      if (!Number.isInteger(id)) fail('item ' + JSON.stringify(id) + ' is not an integer id');
      if (seen.has(id)) fail('item ' + id + ' is listed twice');
      seen.add(id);
      if (price === undefined) return Object.freeze({ id });
      if (!Number.isInteger(price) || price < 1 || price > MAX_PRICE)
        fail('item ' + id + ' has an invalid price ' + JSON.stringify(price));
      return Object.freeze({ id, price });
    }),
  );
}

const byId = new Map();
for (const npc of NPCS) {
  if (byId.has(npc.id)) throw Error('catalog/npc: NPC ' + npc.id + ' is defined twice');
  byId.set(npc.id, npc);
}

// NPC id -> its hand-set shop { shopType, items: [{ id, price? }] }.
const NPC_SHOPS = Object.freeze(
  Object.fromEntries(
    NPCS.filter((npc) => npc.shop).map((npc) => [
      npc.id,
      Object.freeze({ shopType: npc.shop.shopType, items: normalizeItems(npc.id, npc.shop.items) }),
    ]),
  ),
);

module.exports = { NPCS, NPC_SHOPS, normalizeItems };
