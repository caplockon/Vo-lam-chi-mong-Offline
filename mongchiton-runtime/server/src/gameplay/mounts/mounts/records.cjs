// The saved mounts of a character, and which one is ridden.

const growth = require('../mount-growth.cjs');
const models = require('../../../../data/mounts/mount-models.json');
function init(role) {
  // Players acquire mounts by capturing wild horses on the map.
  role.mounts ||= { maxSlot: 3, rideId: 0, list: [] };
  role.mounts.fightId ??= 0;
  for (const mount of role.mounts.list) growth.prepare(mount);
  return role.mounts;
}
// Puts a new grade-1 mount of horseId in the stable; the caller checks there is room.
function addMount(role, horseId) {
  const state = init(role);
  const id = Math.max(state.nextId || 1, ...state.list.map((mount) => mount.id + 1));
  const mount = { id, horseId, grade: 1 };
  growth.prepare(mount);
  state.list.push(mount);
  state.nextId = id + 1;
  return mount;
}
// The tier the client shows for a mount: its name colour in the list and the "Cấp" label
// (1 Thường white, 2 Tốt blue, 3 Hiếm green, 4 Thần purple, 5 Truyền thuyết gold). A 12xxx mount id
// carries it in its tens digit (12131 Hắc Mã (Hiếm) -> 3); captured originals agree (12101 and 12111,
// Thường, arrive with quality 1). Ids outside that pattern keep their stored quality.
const LEGEND_TIER = 5;
function tier(mount) {
  const digit = Math.floor((mount.horseId % 100) / 10);
  const tiered = Math.floor(mount.horseId / 1000) === 12 && digit >= 1;
  return tiered ? Math.min(LEGEND_TIER, digit) : mount.quality;
}
function model(mount) {
  const [name, avatar, speed] = models[mount.horseId];
  return { name, avatar, speed: 150 + speed };
}
function ridden(role) {
  const state = init(role);
  return state.list.find((mount) => mount.id === state.rideId);
}

module.exports = { growth, models, init, addMount, tier, model, ridden };
