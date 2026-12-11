// What the admin panel offers (items, gear sets, gear combos, upgrade materials), resolved once from
// the live catalogs so the lists cannot drift away from what gameplay accepts.
const growth = require('../gameplay/mounts/mount-growth.cjs');
const meridianCfg = require('../../data/martial-arts/meridian.json');
const { itemDefinitions, fits, bodyPosition } = require('../gameplay/items/inventory.cjs');
const { TIERS, tierPieces, bySlot } = require('../catalog/gear-tiers.cjs');
const equipUpgrade = require('../gameplay/equipment/equip-upgrade.cjs');
const { VIP_GEAR } = require('./vip.cjs');

// Worn character gear sits in slots 1..20; mount gear in 21..31 (inventory.mountGear).
const CHAR_SLOTS = 21;
const MOUNT_SLOT_MAX = 31;
const itemById = new Map(
  itemDefinitions.map((itemDefinition) => [itemDefinition.id, itemDefinition]),
);
// The VIP set, resolved through the item catalog so every piece carries its kind and position.
const vipSet = (range) =>
  VIP_GEAR.filter((gear) => range(gear.position))
    .map((gear) => itemById.get(gear.id))
    .filter(Boolean);
const charSet = vipSet((position) => position >= 1 && position < CHAR_SLOTS);
const mountSet = vipSet((position) => position >= CHAR_SLOTS && position <= MOUNT_SLOT_MAX);

// Wearable sets the catalog actually contains, each derived from it rather than listed by hand, so
// new definitions join their set on their own. One piece per slot: when a set offers several for the
// same slot, the strongest wins.
// Character body gear (positions 1-19, inventory.cjs bodyPosition). Bows and Động Tiêu also sit in 19 but
// are the weapon panel's items (equip-upgrade wearable() leaves them out), so no set wears them.
const wearable = (definition) =>
  definition.kind === 2 &&
  bodyPosition(definition.position) &&
  equipUpgrade.wearable({ id: definition.id });
// Danh vọng gear: exactly the character pieces the prestige shop sells (client-data/prestige.json,
// cấp 40). Its mount pieces 121301-124301 sit in 21-24 and belong to the mount tab.
const prestigeIds = new Set(
  require('../../../resolved-data/client-data/prestige.json').shop.map((row) => row.item),
);
const GEAR_SETS = [
  { key: 'vip', name: 'Chí Tôn', pick: () => charSet },
  {
    key: 'prestige',
    name: 'Danh vọng (cấp 40)',
    pick: (defs) =>
      bySlot(defs.filter((definition) => wearable(definition) && prestigeIds.has(definition.id))),
  },
  // Ngọc bội cưới: wedding.json's jades are the only definitions in slots 15 and 16.
  {
    key: 'jade',
    name: 'Ngọc bội phu thê',
    pick: (defs) =>
      bySlot(
        defs.filter(
          (definition) => definition.kind === 2 && [15, 16].includes(definition.position),
        ),
      ),
  },
  {
    key: 'starter',
    name: 'Tân thủ (local)',
    pick: (defs) =>
      bySlot(
        defs.filter((definition) => wearable(definition) && /\(local\)$/.test(definition.name)),
      ),
  },
  // A tier the catalog has no pieces for (no publisher layer) is left out.
  ...TIERS.filter((tier) => tierPieces(itemDefinitions, tier).length).map((tier) => {
    const pieces = tierPieces(itemDefinitions, tier);
    // `rows` (the catalog summary) is the set as a Thiếu Lâm (party 1) character sees it.
    const forRole = (role) =>
      bySlot(
        pieces.filter((piece) =>
          fits(piece, { level: Infinity, party: role.party || 0, sex: role.sex || 0 }),
        ),
      );
    return {
      key: `tier-${tier}`,
      name: `Trang bị cấp ${tier} (theo phái)`,
      pick: () => forRole({ party: 1 }),
      forRole,
    };
  }),
];
const gearSets = new Map(
  GEAR_SETS.map((gearSet) => [gearSet.key, { ...gearSet, rows: gearSet.pick(itemDefinitions) }]),
);

// The client's quality byte (S241 instance, chunk-JDZN5XQZ `I`); 0 also draws white and 6 also draws gold.
const GEAR_QUALITIES = [
  { value: 1, name: 'Trắng' },
  { value: 2, name: 'Xanh dương' },
  { value: 3, name: 'Xanh lá' },
  { value: 4, name: 'Tím' },
  { value: 5, name: 'Vàng' },
];
const STARTER_TIER = 1;
const COMBO_MAX_STARS = 10; // what the client calls full (chunk-JDZN5XQZ: 10 stars, "đầy sao")
// Item combos handed to the bag. Đồ Môn Phái: the same 12 pieces as the "theo phái" set of that tier.
const gearCombos = [
  {
    key: 'sect',
    name: 'Đồ Môn Phái',
    qualities: GEAR_QUALITIES,
    maxStars: COMBO_MAX_STARS,
    levels: TIERS.filter((tier) => tier !== STARTER_TIER && gearSets.has(`tier-${tier}`)),
    pick: (role, level) => gearSets.get(`tier-${level}`).forRole(role),
  },
];

// Vật phẩm nâng cấp: exactly the items this server consumes when a player upgrades by hand. Taken
// from the live configs, so the list cannot drift away from what gameplay actually accepts.
const upgradeItems = [
  ...new Set([
    // Kinh mạch (meridian.cjs): node rewards, luck stones, Long Châu, Chân Long Hộ Thể, Bế Quan.
    ...meridianCfg.items.map((i) => i.id),
    meridianCfg.itemLuck,
    meridianCfg.itemLuckDragon,
    meridianCfg.itemLongChau,
    meridianCfg.itemHoThe,
    // Thú cưỡi (mounts.cjs): practice materials, advance charm, luck stones, pills and feed.
    ...Object.values(growth.rules.materials),
    growth.rules.advanceCharm,
    growth.rules.luckyItem,
    growth.rules.spiritCraftItem,
    1218,
    1224,
    9120,
    1227,
    900020,
    900025,
    // Túi, độ bền, hồi thành (inventory.cjs).
    1013,
    9249,
    1018,
    1019,
    // Bang hội (guild.cjs): Bang Chủ Lệnh plus the four contribution tokens.
    1209,
    2031,
    2032,
    2033,
    2034,
    // Ấn Lăng Ba (jump-appearance.cjs) and the recovery drugs used by auto-supply.
    990403,
    990404,
    900001,
    900002,
    2014,
    2015,
    2016,
  ]),
]
  .map((id) => itemById.get(id))
  .filter(Boolean);
const itemName = (id) => itemById.get(id)?.name || `#${id}`;

module.exports = {
  CHAR_SLOTS,
  MOUNT_SLOT_MAX,
  itemById,
  mountSet,
  wearable,
  gearSets,
  gearCombos,
  upgradeItems,
  itemName,
};
