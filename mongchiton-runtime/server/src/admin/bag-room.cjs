// Bag and mount lookups shared by the actions that move items.
const growth = require('../gameplay/mounts/mount-growth.cjs');
const mountModels = require('../../data/mounts/mount-models.json');
const { AdminError, int } = require('./input.cjs');

const bagEnd = (role) => 100 + role.inventory.pages * 30;
function freeSlot(role) {
  for (let index = 100; index < bagEnd(role); index++)
    if (!role.inventory.slots.some((item) => item.slot === index)) return index;
  return null;
}

const mountName = (horseId) => mountModels[horseId]?.[0] || `#${horseId}`;
// Free bag slots. Checked before a multi-piece move so a full bag cannot leave it half done.
const room = (role) =>
  bagEnd(role) - 100 - role.inventory.slots.filter((item) => item.slot >= 100).length;
function needRoom(role, count) {
  if (room(role) < count) throw new AdminError(`Túi cần ${count} ô trống để nhận trang bị cũ.`);
}
// Moves an item to the first free bag slot. Throws when the bag has no room left.
function toBag(role, item) {
  const slot = freeSlot(role);
  if (slot === null) throw new AdminError('Túi đầy, không còn chỗ để nhận vật phẩm.');
  item.slot = slot;
  return item;
}
function findMount(role, value, label = 'Mã thú') {
  const mount = role.mounts.list.find(
    (candidate) => candidate.id === int(value, 1, 2 ** 31 - 1, label),
  );
  if (!mount) throw new AdminError('Không tìm thấy thú cưỡi này.');
  growth.prepare(mount);
  return mount;
}

module.exports = { bagEnd, freeSlot, mountName, room, needRoom, toBag, findMount };
