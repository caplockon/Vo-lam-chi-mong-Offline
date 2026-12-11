// Bag contents: single items, gear combos, upgrade materials, mall limits.
const { presetTail } = require('../../gameplay/items/inventory.cjs');
const { qualityRows } = require('../../catalog/gear-options.cjs');
const equipUpgrade = require('../../gameplay/equipment/equip-upgrade.cjs');
const { MAX_COUNT, AdminError, int } = require('../input.cjs');
const { itemById, wearable, gearCombos, upgradeItems, itemName } = require('../catalogs.cjs');
const { bagEnd, freeSlot, room, toBag } = require('../bag-room.cjs');

// Into the bag (stacking like a purchase), or worn directly for character gear.
function addItem(role, input, { grant }) {
  const item = itemById.get(int(input.itemId, 1, 2 ** 31 - 1, 'Mã vật phẩm'));
  if (!item) throw new AdminError('Không có vật phẩm này trong danh mục.');
  if (input.equip) {
    if (!wearable(item))
      throw new AdminError(`${item.name} không phải trang bị nhân vật, không mặc trực tiếp được.`);
    const old = role.inventory.slots.find((worn) => worn.slot === item.position);
    if (old) {
      const slot = freeSlot(role);
      if (slot === null) throw new AdminError('Túi đầy, không còn chỗ cho trang bị đang mặc.');
      old.slot = slot;
    }
    role.inventory.slots.push({ slot: item.position, id: item.id, count: 1, ...presetTail(item) });
    return `Đã mặc ${item.name}${old ? `; ${itemName(old.id)} chuyển vào túi` : ''}.`;
  }
  const count = int(input.count ?? 1, 1, MAX_COUNT, 'Số lượng');
  if (!grant(role, item.id, count)) throw new AdminError('Túi đồ không đủ chỗ.');
  return `Đã thêm ${count} × ${item.name} vào túi.`;
}

// A whole combo into the bag at one level, quality and Cường hóa level. The quality is the instance's own
// colour and sets its attribute rows (catalog/gear-options.cjs); base stats stay the definition's. Admin
// override: the character's level is not checked.
function addGearCombo(role, input) {
  const combo = gearCombos.find((gearCombo) => gearCombo.key === input.type);
  if (!combo) throw new AdminError('Loại combo không hợp lệ.');
  if (!combo.levels.includes(input.level))
    throw new AdminError(`Cấp: chọn một trong ${combo.levels.join(', ')}.`);
  const quality = combo.qualities.find((quality) => quality.value === input.quality);
  if (!quality)
    throw new AdminError(
      `Chất lượng: chọn một trong ${combo.qualities.map((quality) => quality.name).join(', ')}.`,
    );
  const stars = int(input.stars, 0, combo.maxStars, 'Cường hóa');
  const rows = combo.pick(role, input.level);
  if (room(role) < rows.length)
    throw new AdminError(`Túi cần ${rows.length} ô trống, hiện còn ${room(role)}.`);
  for (const row of rows) {
    const item = toBag(role, { id: row.id, count: 1, ...presetTail(row), quality: quality.value });
    equipUpgrade.setStars(item, stars);
    equipUpgrade.setOpts(item, qualityRows(row, quality.value));
    role.inventory.slots.push(item);
  }
  return `Đã thêm ${rows.length} món ${combo.name} cấp ${input.level} (${quality.name}, +${stars}) vào túi.`;
}

// Fills the bag with every upgrade material, so the player can do the upgrading by hand in game.
function addMaterials(role, input, { grant }) {
  const asked = input.count === undefined ? 0 : int(input.count, 1, MAX_COUNT, 'Số lượng');
  const given = [],
    missing = [];
  for (const upgradeItem of upgradeItems) {
    const count = Math.min(asked || upgradeItem.stack || 99, MAX_COUNT);
    if (grant(role, upgradeItem.id, count)) given.push(upgradeItem);
    else missing.push(upgradeItem);
  }
  if (!given.length) throw new AdminError('Túi đồ không còn chỗ cho vật phẩm nâng cấp.');
  return (
    `Đã thêm ${given.length} loại vật phẩm nâng cấp vào túi` +
    (missing.length
      ? `; túi hết chỗ cho ${missing.length} loại (${missing
          .slice(0, 3)
          .map((item) => item.name)
          .join(', ')}${missing.length > 3 ? '…' : ''})`
      : '') +
    '.'
  );
}

// Remove a bag or worn item, or only `count` of a stack.
function removeItem(role, input) {
  const slot = int(input.slot, 0, 10_000, 'Ô');
  const item = role.inventory.slots.find((entry) => entry.slot === slot);
  if (!item) throw new AdminError('Ô này đang trống.');
  const count =
    input.count === undefined ? item.count : int(input.count, 1, item.count, 'Số lượng');
  item.count -= count;
  if (item.count <= 0) role.inventory.slots = role.inventory.slots.filter((slot) => slot !== item);
  return `Đã xóa ${count} × ${itemName(item.id)}.`;
}

// Remove several whole bag slots at once: `items` is [{slot, id}]. The id must still match, because the
// player may have moved things since the page was drawn; if any slot differs, nothing is removed.
function removeItems(role, input) {
  if (!Array.isArray(input.items) || !input.items.length)
    throw new AdminError('Chọn ít nhất một vật phẩm trong túi.');
  const picked = new Map(
    input.items.map((item) => [int(item?.slot, 100, bagEnd(role) - 1, 'Ô'), item.id]),
  );
  const found = role.inventory.slots.filter(
    (item) => picked.has(item.slot) && picked.get(item.slot) === item.id,
  );
  if (found.length !== picked.size)
    throw new AdminError('Túi đồ đã thay đổi, chưa xóa gì. Hãy mở lại nhân vật rồi chọn lại.');
  role.inventory.slots = role.inventory.slots.filter((item) => !found.includes(item));
  return `Đã xóa vật phẩm ở ${found.length} ô.`;
}

function resetMall(role) {
  if (!role.mallPurchases) throw new AdminError('Nhân vật chưa mua gì ở Kỳ Trân Các hôm nay.');
  const rows = Object.keys(role.mallPurchases.rows || {}).length;
  delete role.mallPurchases;
  return `Đã đặt lại giới hạn mua Kỳ Trân Các trong ngày (${rows} mục đã mua được trả về 0).`;
}

module.exports = { addItem, addGearCombo, addMaterials, removeItem, removeItems, resetMall };
