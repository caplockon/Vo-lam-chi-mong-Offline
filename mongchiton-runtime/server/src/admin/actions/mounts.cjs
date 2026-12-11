// Mounts, their growth state and their gear.
const growth = require('../../gameplay/mounts/mount-growth.cjs');
const mountModels = require('../../../data/mounts/mount-models.json');
const { growMount } = require('../vip.cjs');
const { AdminError, int } = require('../input.cjs');
const { CHAR_SLOTS, MOUNT_SLOT_MAX, itemById, mountSet } = require('../catalogs.cjs');
const { mountName, needRoom, toBag, findMount } = require('../bag-room.cjs');

// Mount gear: one piece straight from the catalog, or the whole Chí Tôn mount set.
function addMountGear(role, input) {
  const mount = findMount(role, input.mountId);
  const pieces = input.set
    ? mountSet
    : [itemById.get(int(input.itemId, 1, 2 ** 31 - 1, 'Mã trang bị thú'))];
  if (pieces.some((piece) => !piece)) throw new AdminError('Không có vật phẩm này trong danh mục.');
  if (
    pieces.some(
      (piece) =>
        piece.kind !== 2 || !(piece.position >= CHAR_SLOTS && piece.position <= MOUNT_SLOT_MAX),
    )
  )
    throw new AdminError('Vật phẩm này không phải trang bị thú cưỡi.');
  const pending = pieces.filter(
    (piece) => mount.gear.find((value) => value.slot === piece.position)?.id !== piece.id,
  );
  needRoom(
    role,
    pending.filter((definition) => mount.gear.some((value) => value.slot === definition.position))
      .length,
  );
  let put = 0,
    moved = 0;
  for (const definition of pending) {
    const old = mount.gear.find((value) => value.slot === definition.position);
    if (old) {
      mount.gear = mount.gear.filter((value) => value !== old);
      role.inventory.slots.push(toBag(role, { ...old }));
      moved++;
    }
    mount.gear.push({ slot: definition.position, id: definition.id, count: 1 });
    put++;
  }
  if (!put) throw new AdminError(`${mountName(mount.horseId)} đã mang đủ bộ trang bị này.`);
  return `Đã gắn ${put} trang bị cho ${mountName(mount.horseId)}${moved ? `; ${moved} món cũ về túi` : ''}.`;
}

function removeMountGear(role, input) {
  const mount = findMount(role, input.mountId);
  const gear = input.all
    ? mount.gear.slice()
    : mount.gear.filter(
        (value) => value.slot === int(input.slot, CHAR_SLOTS, MOUNT_SLOT_MAX, 'Ô trang bị thú'),
      );
  if (!gear.length) throw new AdminError('Thú cưỡi này không có trang bị ở ô đã chọn.');
  needRoom(role, gear.length);
  for (const item of gear) role.inventory.slots.push(toBag(role, { ...item }));
  mount.gear = mount.gear.filter((value) => !gear.includes(value));
  return `Đã tháo ${gear.length} trang bị của ${mountName(mount.horseId)} vào túi.`;
}

// Grows one mount, or every mount in the stable, to the ceiling of the local growth rules.
function maxMount(role, input) {
  const list = input.all ? role.mounts.list : [findMount(role, input.mountId)];
  if (!list.length) throw new AdminError('Chuồng thú đang trống.');
  for (const mount of list) growMount(mount);
  return input.all
    ? `Đã nuôi tối đa ${list.length} thú cưỡi (cấp ${growth.rules.maxGrade}, phẩm Thần, tư chất và kỹ năng đầy đủ).`
    : `Đã nuôi tối đa ${mountName(list[0].horseId)} (cấp ${growth.rules.maxGrade}, phẩm Thần, tư chất và kỹ năng đầy đủ).`;
}

// Which mount is ridden or fighting, and the illusion skins. guild/mount packets are only resent on
// login, so these are relogin actions like the rest of the stable edits.
function mountState(role, input) {
  const mounts = role.mounts,
    done = [];
  if (input.rideId !== undefined) {
    const id = int(input.rideId, 0, 2 ** 31 - 1, 'Mã thú cưỡi');
    if (id === 0) {
      mounts.rideId = 0;
      done.push('xuống ngựa');
    } else {
      const mount = findMount(role, id);
      if (mounts.fightId === mount.id) mounts.fightId = 0;
      mounts.rideId = mount.id;
      done.push(`đang cưỡi ${mountName(mount.horseId)}`);
    }
  }
  if (input.fightId !== undefined) {
    const id = int(input.fightId, 0, 2 ** 31 - 1, 'Mã thú trợ chiến');
    if (id === 0) {
      mounts.fightId = 0;
      done.push('cất thú trợ chiến');
    } else {
      const mount = findMount(role, id);
      if (mounts.rideId === mount.id) mounts.rideId = 0;
      mounts.fightId = mount.id;
      done.push(`trợ chiến ${mountName(mount.horseId)}`);
    }
  }
  if (input.unlockSkins === true) {
    mounts.skins ||= {};
    for (const id of Object.keys(mountModels)) mounts.skins[id] = true;
    done.push(`mở khóa ${Object.keys(mountModels).length} ảo hóa thú`);
  }
  for (const [key, label] of [
    ['rideSkin', 'ảo hóa khi cưỡi'],
    ['fightSkin', 'ảo hóa khi trợ chiến'],
  ]) {
    if (input[key] === undefined) continue;
    const id = int(input[key], 0, 2 ** 31 - 1, 'Mã ảo hóa');
    if (id && !mountModels[id]) throw new AdminError('Không có mẫu thú này để ảo hóa.');
    if (id) {
      mounts.skins ||= {};
      mounts.skins[id] = true;
    }
    mounts[key] = id;
    done.push(`${label} → ${id ? mountName(id) : 'tắt'}`);
  }
  if (!done.length) throw new AdminError('Không có thay đổi nào.');
  return 'Đã cập nhật thú cưỡi: ' + done.join(', ') + '.';
}

function setMountSlots(role, input) {
  const slots = int(input.slots, 1, growth.rules.maxSlots, 'Số ô chuồng thú');
  if (slots < role.mounts.list.length)
    throw new AdminError(`Chuồng đang có ${role.mounts.list.length} thú, không thu nhỏ được.`);
  role.mounts.maxSlot = slots;
  return `Chuồng thú → ${slots} ô.`;
}

function addMount(role, input) {
  const horseId = int(input.horseId, 1, 2 ** 31 - 1, 'Mã thú cưỡi');
  if (!mountModels[horseId]) throw new AdminError('Không có thú cưỡi này.');
  const mounts = role.mounts;
  if (mounts.list.length >= mounts.maxSlot)
    throw new AdminError(`Chuồng thú đã đầy (${mounts.maxSlot} con).`);
  const id = Math.max(mounts.nextId || 1, ...mounts.list.map((mount) => mount.id + 1));
  const mount = { id, horseId, grade: 1, gear: [] };
  growth.prepare(mount);
  if (input.max) growMount(mount);
  mounts.list.push(mount);
  mounts.nextId = id + 1;
  return `Đã thêm thú cưỡi ${mountModels[horseId][0]}${input.max ? ' (tối đa)' : ''}.`;
}

function removeMount(role, input) {
  const mounts = role.mounts,
    mount = mounts.list.find((value) => value.id === int(input.mountId, 1, 2 ** 31 - 1, 'Mã thú'));
  if (!mount) throw new AdminError('Không tìm thấy thú cưỡi này.');
  const gear = mount.gear || [];
  needRoom(role, gear.length);
  for (const item of gear) role.inventory.slots.push(toBag(role, { ...item }));
  mounts.list = mounts.list.filter((value) => value !== mount);
  if (mounts.rideId === mount.id) mounts.rideId = 0;
  if (mounts.fightId === mount.id) mounts.fightId = 0;
  return `Đã xóa thú cưỡi ${mountModels[mount.horseId]?.[0] || mount.horseId}${gear.length ? `; ${gear.length} trang bị thú về túi` : ''}.`;
}

module.exports = {
  addMountGear,
  removeMountGear,
  maxMount,
  mountState,
  setMountSlots,
  addMount,
  removeMount,
};
