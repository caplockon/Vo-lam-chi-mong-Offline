// The item catalog: captured > publisher > original > local layers, resolved once at load.
const originalMall = require('../../../../../resolved-data/original-mall.json');
const { localDefs } = require('./local-items.cjs');

const originalIds = new Set(originalMall.items.map((item) => item.id));
const mountItems = require('../../../../../resolved-data/mount-items.json');
// Definitions generated from the captured tables (weapon/wedding/prestige/mentor) plus the ones the
// Độc Cô, Đan Điền and Cảnh giới modules need. Each source keeps its own provenance; see
// server/data/items/original-items.json and the PROTOCOL-*.md docs.
const systemItems = [
  ...require('../../../../data/items/original-items.json').items,
  ...require('../../martial-arts/dugu.cjs').items,
  ...require('../../../../data/martial-arts/dantian.json').items,
  ...require('../../../../data/martial-arts/jingjie.json').items,
  ...require('../../equipment/amulet.cjs').items,
];
const base = [
  ...localDefs.filter((localDefinition) => !originalIds.has(localDefinition.id)),
  ...originalMall.items,
  ...mountItems.filter(
    (mountItem) =>
      !originalIds.has(mountItem.id) &&
      !localDefs.some((localDefinition) => localDefinition.id === mountItem.id),
  ),
];
// First definition of an id wins, so nothing already in the catalog is silently replaced.
const taken = new Set(base.map((definition) => definition.id));
// Visuals and details read out of the client fill what the catalog lacks (src/catalog/items.cjs).
const itemAssets = require('../../../catalog/items.cjs');
// The project's own catalog: captured originals + system modules + item-assets visuals + local items.
const coreDefs = itemAssets.merge([
  ...base,
  ...systemItems.filter(
    (systemItem) => !taken.has(systemItem.id) && (taken.add(systemItem.id), true),
  ),
]);
// Optional authoritative PUBLISHER layer (docs/PUBLISHER-DATA.md). Precedence: task-items.json >
// goods.json > existing. A publisher definition overrides the project's fields for that id, and the
// 4299 ids the project lacked are added. item-assets fills the visual fields (quality/look/ground) the
// publisher does not carry, as the lowest layer. EXCEPTION: the project's own authored LOCAL items
// (`localDefs`: 900xxx plus the reused ids 1209/2011/2012/50719) are the local economy/gameplay layer and
// are NOT overridden — otherwise the publisher's buyPrice:0 on the guild token (1209) would make a
// guild impossible to found. When the layer is absent (a fresh clone) the project catalog is used as-is.
const publisher = require('../../../catalog/publisher.cjs');
// Optional CAPTURED layer (docs/ITEM-STATS-CAPTURE.md): S240 definitions the operator captured read-only
// from the original server with their own account. It sits above the publisher: captured > publisher >
// the project's own definitions.
const captured = require('../../../catalog/captured-items.cjs');
const { fillLocalStats } = require('../../../catalog/gear-tiers.cjs');
const { fillLocalPotions } = require('../../../catalog/potions.cjs');
const { withGearLooks } = require('../../../catalog/gear-looks.cjs');
const { fillLocalOptMax, migrateAttributeTypes } = require('../../../catalog/gear-options.cjs');
const localIds = new Set(localDefs.map((localDefinition) => localDefinition.id));
// The publisher's goods.json carries 0 in every stat column and no optMax for all of its 4492 rows (its
// dump was zeroed), and 0/'' for some icons/models/descs. A zero or empty there is "not supplied", never
// a real value, so it must not wipe what the project already holds from a capture or a client table
// (e.g. 114801 Hậu Nghệ Thần Cung attack 24546 / icon 7234, 60800 Thất Tịch Đối Bội attack 2500).
const KEEP_WHEN_EMPTY = [
  'attack',
  'defence',
  'crit',
  'dodge',
  'hp',
  'mp',
  'sp',
  'attackSpeed',
  'moveSpeed',
  'icon',
  'iconBig',
  'model',
  'desc',
  'optMax',
];
const isEmpty = (value) =>
  value == null || value === 0 || value === '' || (Array.isArray(value) && value.every((x) => !x));
// Builds the served catalog from the project's own definitions plus the optional layers. Pure, so the
// tests can feed it small catalogs. `asset(id)` gives the item-assets visuals for an id the project lacks.
function layerCatalog(
  core,
  {
    publisherCatalog = new Map(),
    capturedCatalog = new Map(),
    localIds: local = new Set(),
    asset = () => null,
  } = {},
) {
  const byId = new Map(core.map((definition) => [definition.id, definition]));
  const fillVisuals = (out) => {
    const visual = asset(out.id);
    if (visual) {
      if (out.quality == null && visual.quality != null) out.quality = visual.quality;
      if (out.look == null && visual.look) out.look = visual.look;
      if (out.ground == null && visual.ground) out.ground = visual.ground;
    }
  };
  for (const [id, pdef] of publisherCatalog) {
    if (local.has(id)) continue;
    const cur = byId.get(id);
    const out = cur ? { ...cur, ...pdef } : { ...pdef };
    if (cur) {
      for (const key of KEEP_WHEN_EMPTY)
        if (isEmpty(pdef[key]) && !isEmpty(cur[key])) out[key] = cur[key];
      // A drug behaviour the project assigned (drugType/drugValue) is a LOCAL rule layered on a captured
      // item — e.g. 2007 Lệnh Ân Sư grants exp via mentor.cjs, which the publisher's S240 dump marks as
      // drugType 0 (not a generic potion). Keep the project's behaviour so those systems still work.
      if (cur.drugType) {
        out.drugType = cur.drugType;
        out.drugValue = cur.drugValue;
      }
    } else fillVisuals(out);
    byId.set(id, out);
  }
  // Captured rows are the original server's own S240 answer, so their zeros are real (an item with no
  // defence really has 0) and they win field by field. Two guards only: an icon/model of 0 would draw
  // nothing, so a known one is kept, and the project's LOCAL drug behaviour stays (as above).
  for (const [id, cdef] of capturedCatalog) {
    if (local.has(id)) continue;
    const cur = byId.get(id);
    const out = cur ? { ...cur, ...cdef } : { ...cdef };
    if (cur) {
      for (const key of ['icon', 'iconBig', 'model'])
        if (!cdef[key] && cur[key]) out[key] = cur[key];
      if (!cdef.desc && cur.desc) out.desc = cur.desc;
      if (cur.drugType) {
        out.drugType = cur.drugType;
        out.drugValue = cur.drugValue;
      }
    } else fillVisuals(out);
    byId.set(id, out);
  }
  return [...byId.values()];
}
const layeredDefs =
  !publisher.present && !captured.present
    ? coreDefs
    : layerCatalog(coreDefs, {
        publisherCatalog: publisher.present ? publisher.catalog : new Map(),
        capturedCatalog: captured.catalog,
        localIds,
        asset: (id) => itemAssets.asset(id),
      });
// Level 20-120 gear has no real stats in any source: LOCAL ones fill the gap (data/items/local-gear-stats.json).
// So do the recovery potions above level 1 (data/items/local-potions.json).
// Weapon, Kỳ Binh and clothes are drawn on the character from their model (catalog/gear-looks.cjs).
const defs = withGearLooks(
  fillLocalOptMax(
    fillLocalStats(fillLocalPotions(layeredDefs, captured.catalog), captured.catalog),
    captured.catalog,
  ),
);
const defById = new Map(defs.map((definition) => [definition.id, definition]));
// The wire frame length is u16-capped (app.cjs send), so the full 4000+ catalog cannot ride one S240.
// The client merges defs by id (chunk-LTSCT4IL). The rest reach it through defineItems() before a bag,
// body or shop packet, or through C1663 (DefAsk) from the windows that ask. The first login S240 carries
// the project's core catalog (with publisher overrides applied), which keeps the login packet order
// protocol.test.cjs pins.
const loginDefs = defs.filter((definition) => taken.has(definition.id));
// An instance's colour byte (S241 record): its own quality, else the one the client tables give the item.
const qualityOf = (item) => item.quality ?? itemAssets.quality(item.id);

module.exports = {
  originalIds,
  coreDefs,
  migrateAttributeTypes,
  layerCatalog,
  defs,
  defById,
  loginDefs,
  qualityOf,
};
