// Original client: LOOK_REALM=52, thresholds from chunk-YK442HTZ; EntityLook=116.
const { wornLook } = require('../../catalog/gear-looks.cjs');
const thresholds = [100, 250, 450, 700, 1000, 1400, 1900];
function realm(role) {
  const total = Object.values(role.known || {}).reduce(
    (sum, key) => sum + (Number.isSafeInteger(key.level) && key.level > 0 ? key.level : 0),
    0,
  );
  return thresholds.filter((threshold) => total >= threshold).length;
}
function entries(role) {
  const look = (role.look || []).filter((part) => part.kind !== 52 && part.kind !== 7);
  const level = realm(role);
  if (level) look.push({ kind: 52, avatar: level });
  // Local full-meridian aura uses the existing looping eid2882 effect asset.
  if (
    role.meridian?.tier === 1 &&
    role.meridian?.hoThe &&
    role.meridian.process?.every((id, i) => id === (i + 1) * 100 + 1)
  ) {
    const auraIndex = look.findIndex((part) => part.kind === 6);
    if (auraIndex >= 0) look.splice(auraIndex, 1);
    look.push({ kind: 6, avatar: 2882 });
  }
  const mount = require('../mounts/mounts.cjs').ridden(role);
  const mountIndex = look.findIndex((part) => part.kind === 2);
  if (mountIndex >= 0) look.splice(mountIndex, 1);
  if (mount)
    look.push({
      kind: 2,
      avatar: require('../mounts/mounts.cjs').model({
        ...mount,
        horseId: role.mounts.rideSkin || mount.horseId,
      }).avatar,
    });
  // Reuse the shipped ground aura; a full-meridian aura already occupies this slot.
  if (role.pveComboUntil > Date.now() && !look.some((part) => part.kind === 6))
    look.push({ kind: 6, avatar: 2882 });
  const fighting = role.mounts?.list.find((mount) => mount.id === role.mounts.fightId);
  const fightingIndex = look.findIndex((part) => part.kind === 30);
  if (fightingIndex >= 0) look.splice(fightingIndex, 1);
  if (fighting) look.push({ kind: 30, avatar: fighting.horseId });
  const skinIndex = look.findIndex((part) => part.kind === 56);
  if (skinIndex >= 0) look.splice(skinIndex, 1);
  if (fighting && role.mounts.fightSkin) look.push({ kind: 56, avatar: role.mounts.fightSkin });
  const langba = require('../../movement/jump-appearance.cjs').flags(role);
  const footstepIndex = look.findIndex((part) => part.kind === 53);
  if (footstepIndex >= 0) look.splice(footstepIndex, 1);
  if (langba) look.push({ kind: 53, avatar: langba });
  // Hoa Sơn Luận Kiếm: the client marks a sword carrier by looking for one of the four avatars in
  // look kind 1 (chunk-IHQ6HGSG `_` = 1, read by main.js's carrier check `wC`). role.huashan.sword
  // holds the sword type, 0 when empty.
  const carried =
    role.huashan?.sword &&
    require('../../../data/activities/huashan.json').swords.find(
      (sword) => sword.type === role.huashan.sword,
    );
  const weaponIndex = look.findIndex((part) => part.kind === 1);
  if (weaponIndex >= 0) look.splice(weaponIndex, 1);
  if (carried) look.push({ kind: 1, avatar: carried.look });
  // Worn gear and the binh-khí weapons (cung/ống tiêu) whose model the client tables name
  // (server/data/items/item-assets.json `look`, merged into the catalog by src/catalog/items.cjs) fill the
  // look kind they draw in, unless something above already holds that kind. Gear without a known
  // model leaves the look unchanged.
  for (const part of [...gearLooks(role), ...weaponLooks(role)])
    if (!look.some((value) => value.kind === part.kind)) look.push(part);
  if (role.meditating) look.push({ kind: 7, avatar: 1 });
  return look;
}
function gearLooks(role) {
  const defs = gearDefs();
  return (role.inventory?.slots || [])
    .filter((item) => item.slot < 100)
    .map((item) => defs.get(item.id))
    .filter((definition) => definition?.look?.kind > 0 && definition.look.avatar > 0)
    .map((definition) => wornLook(definition.look, role));
}
// A cung (bow) or ống tiêu (flute) lives in role.weapon (gameplay/equipment/weapon.cjs), not an equip slot.
// When the player has one active and set visible, the client should wear its avatar: the bow/flute
// item's catalog look (kind 5, see item-assets.json). The bow takes the one kind-5 back slot when
// both are visible. A cung/flute with no catalog look (none populated) draws nothing.
function weaponLooks(role) {
  const weapon = role.weapon;
  if (!weapon) return [];
  const maps = weaponLookMaps();
  const out = [];
  const add = (look) => {
    if (look?.kind > 0 && look.avatar > 0 && !out.some((part) => part.kind === look.kind))
      out.push({ kind: look.kind, avatar: look.avatar });
  };
  if (weapon.bow?.use && weapon.bow?.visible && weapon.bow?.id) add(maps.bow.get(weapon.bow.id));
  if (weapon.xiao?.use && weapon.xiao?.visible && weapon.xiao?.id)
    add(maps.xiao.get(weapon.xiao.id));
  return out;
}
let defsById = null;
const gearDefs = () =>
  (defsById ??= new Map(
    require('../items/inventory.cjs').itemDefinitions.map((itemDefinition) => [
      itemDefinition.id,
      itemDefinition,
    ]),
  ));
// Binh-khí step id -> the catalog look of the item it grants (weapon.json bow[].itemId / dongxiao[].itemId).
let weaponLookCache = null;
function weaponLookMaps() {
  return (weaponLookCache ??= (() => {
    const defs = gearDefs(),
      weaponData = require('../../../../resolved-data/client-data/weapon.json');
    const build = (rows) =>
      new Map(
        rows
          .map((row) => [row.id, defs.get(row.itemId)?.look])
          .filter(([, weaponLook]) => weaponLook?.kind > 0 && weaponLook.avatar > 0),
      );
    return { bow: build(weaponData.bow), xiao: build(weaponData.dongxiao) };
  })());
}
function write(writer, role) {
  const look = entries(role);
  writer.u8(look.length);
  for (const part of look) writer.u8(part.kind).i32(part.avatar);
  return writer;
}
module.exports = { realm, entries, write, gearLooks, weaponLooks };
