// Who can wear an item, and the wire tail of an item instance.

// Preset forge state carried by a catalog definition (task-items.json): a shop-bought/granted weapon
// arrives already starred/opted/innate. Reuses the existing instance stars/opts/innate fields.
function presetTail(definition) {
  const tail = {};
  if (Array.isArray(definition.presetStars) && definition.presetStars.length)
    tail.stars = definition.presetStars.map((presetStar) => presetStar | 0);
  if (Array.isArray(definition.presetOpts) && definition.presetOpts.length)
    tail.opts = definition.presetOpts.map((presetOption) => ({
      type: presetOption.type || 0,
      val: presetOption.val || 0,
    }));
  if (definition.presetInnate) tail.innate = definition.presetInnate | 0;
  return tail;
}
// The client's own "can this role wear it" rule, Ut() in chunk-JDZN5XQZ (it greys out unfit gear but
// still sends C261): too high a limitGrade fails; a sect-bound piece (party > 0) needs the same sect,
// and a role without a sect falls back to at(): parties 1, 2, 6, 7, 8 are wearable when sex !== 1.
const { isMaleSect } = require('../../../catalog/gender.cjs');
function fits(definition, role) {
  if ((definition.limitGrade || 0) > (role.level || 1)) return false;
  if (!(definition.party > 0)) return true;
  return (role.party || 0) > 0
    ? definition.party === role.party
    : isMaleSect(definition.party) === (role.sex !== 1);
}
// Character body positions (client et[]: 1-12 base gear, 13 特殊, 14 神器, 15/16 玉佩, 17 游龙之刃,
// 18 轩辕剑, 19 弓). 0 is "not equipment" and 20 has no slot; 21-24 are mount gear (mountGear()).
const bodyPosition = (position) => Number.isInteger(position) && position >= 1 && position <= 19;

// The amulet block of an item record (items/item-store.js readRecord4): when the flags byte has bit
// AMULET_BLOCK, `i32 skill · u8 level · u8 n · n × (i32 id, i32 skill, u8 level)` follows the tail.
// A Xá Lợi sends its võ công and level (its grade), which its tooltip shows as "+level tầng"; a Hộ Thân
// Phù sends skill 0 and the Xá Lợi embedded in it. Both fields are LOCAL item fields, see
// gameplay/equipment/amulet/state.cjs.
const { AMULET_IDS, RELIC_IDS } = require('../../equipment/amulet/tables.cjs');
const { cleanRelics } = require('../../equipment/amulet/state.cjs');
const BOUND = 1,
  AMULET_BLOCK = 2; // equipment-attributes.js VALUE_23
const isRelic = (item) => RELIC_IDS.has(item.id);
const hasAmuletBlock = (item) =>
  isRelic(item) ? (item.amuletSkill | 0) > 0 : AMULET_IDS.has(item.id);
// The record's flags byte: the bind bit and, for a Xá Lợi or Hộ Thân Phù, the amulet block bit.
const itemFlags = (item, bound = true) =>
  (bound ? BOUND : 0) | (hasAmuletBlock(item) ? AMULET_BLOCK : 0);
function writeAmuletBlock(writer, item) {
  if (isRelic(item))
    return writer
      .i32(item.amuletSkill | 0)
      .u8(RELIC_IDS.get(item.id))
      .u8(0);
  const relics = cleanRelics(item.amuletRelics);
  writer.i32(0).u8(0).u8(relics.length);
  for (const relic of relics)
    writer
      .i32(relic.id)
      .i32(relic.skill)
      .u8(relic.level & 0xff);
  return writer;
}
// Variable-length instance tail (chunk-LTSCT4IL `I`): dur, innate, stars[], opts[], durMax, gems[],
// cvFlags, cvVal, ascend, then the amulet block when itemFlags says so. Byte-identical to the previous fixed tail for an item with no upgrades, and
// the one place stars/opts/gems/innate/ascend reach the wire so the equip-upgrade systems show up
// (gameplay/equipment/equip-upgrade.cjs, docs/PROTOCOL-REN-TRANG-BI.md). cvType/cvVal still carry Đồ Đằng.
function writeInstanceTail(writer, item) {
  writer.i32(item.dur || 0).u8(item.innate || 0);
  const stars = Array.isArray(item.stars) ? item.stars : [];
  writer.u8(stars.length);
  for (const star of stars) writer.u8((star || 0) & 0xff);
  const opts = Array.isArray(item.opts) ? item.opts : [];
  writer.u8(opts.length);
  for (const option of opts) writer.u8((option.type || 0) & 0xff).i32(option.val || 0);
  writer.i32(item.durMax || 0);
  const gems = Array.isArray(item.gems) ? item.gems : [];
  writer.u8(gems.length);
  for (const gem of gems)
    writer
      .i32(gem.id || 0)
      .u8((gem.type || 0) & 0xff)
      .i32(gem.val || 0);
  writer
    .u8((item.cvType || 0) & 0x3f)
    .u8(item.cvVal || 0)
    .u8(item.ascend || 0);
  // Read only when the flags byte has AMULET_BLOCK, so it must follow itemFlags exactly.
  if (hasAmuletBlock(item)) writeAmuletBlock(writer, item);
}

module.exports = { presetTail, fits, bodyPosition, itemFlags, writeInstanceTail };
