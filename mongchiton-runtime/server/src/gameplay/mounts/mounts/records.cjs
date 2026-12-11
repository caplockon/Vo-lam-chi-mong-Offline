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
function model(mount) {
  const [name, avatar, speed] = models[mount.horseId];
  return { name, avatar, speed: 150 + speed };
}
function ridden(role) {
  const state = init(role);
  return state.list.find((mount) => mount.id === state.rideId);
}

module.exports = { growth, models, init, model, ridden };
