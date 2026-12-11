// Admin edits on one character. Each action validates its input, mutates the role in place and
// returns a Vietnamese summary for the panel. Every action is `live`: app.cjs's refresh() re-pushes
// every state packet the client holds, using the same pushes each subsystem already makes when the
// player changes that thing themselves, so an edit lands in a running game. Only an action that sets
// ctx.relogin still kicks — today that is a rename alone, because the client caches entity names.
// Callers run gameplay.init(role) first, then persist with save() and refresh or kick the client.
const { MONEY_MAX, MAX_COUNT, AdminError, int } = require('./input.cjs');
const {
  POINT_NAMES,
  HEAD_MIN,
  HEAD_MAX,
  basic,
  resetPoints,
  setPoints,
  appearance,
  vip,
  title,
  achievement,
  welfare,
  sect,
} = require('./actions/character.cjs');

const { gearSets, gearCombos, upgradeItems } = require('./catalogs.cjs');
const {
  TRAINING_STANCES,
  setSkills,
  buffs,
  meridian,
  training,
  kungfu,
  kungfuSummary,
  biguan,
} = require('./actions/martial-arts.cjs');

const { GUILD_RANKS, guild } = require('./actions/guild.cjs');

const { taskDefinitions, task } = require('./actions/quests.cjs');

const {
  addItem,
  addGearCombo,
  addMaterials,
  removeItem,
  removeItems,
  resetMall,
} = require('./actions/items.cjs');

const {
  charGear,
  seals,
  equipForge,
  amulet,
  amuletSummary,
  weapon,
  weaponSummary,
} = require('./actions/equipment.cjs');
const {
  addMountGear,
  removeMountGear,
  maxMount,
  mountState,
  setMountSlots,
  addMount,
  removeMount,
} = require('./actions/mounts.cjs');
const {
  feast,
  honHoan,
  lucLong,
  thienPhu,
  yuanpan,
  vanBao,
  voice,
} = require('./actions/activities.cjs');

const ACTIONS = {
  basic: { run: basic, live: true },
  weapon: { run: weapon, live: true },
  biguan: { run: biguan, live: true },
  voice: { run: voice, live: true },
  sect: { run: sect, live: true },
  'hon-hoan': { run: honHoan, live: true },
  'luc-long': { run: lucLong, live: true },
  'thien-phu': { run: thienPhu, live: true },
  yuanpan: { run: yuanpan, live: true },
  'van-bao': { run: vanBao, live: true },
  amulet: { run: amulet, live: true },
  feast: { run: feast, live: true },
  'points-reset': { run: resetPoints, live: true },
  points: { run: setPoints, live: true },
  'item-add': { run: addItem, live: true },
  'item-remove': { run: removeItem, live: true },
  'item-remove-many': { run: removeItems, live: true },
  'equip-forge': { run: equipForge, live: true },
  'material-pack': { run: addMaterials, live: true },
  'gear-set': { run: charGear, live: true },
  'gear-combo': { run: addGearCombo, live: true },
  buffs: { run: buffs, live: true },
  'mall-reset': { run: resetMall, live: true },
  skills: { run: setSkills, live: true },
  meridian: { run: meridian, live: true },
  training: { run: training, live: true },
  kungfu: { run: kungfu, live: true },
  appearance: { run: appearance, live: true },
  task: { run: task, live: true },
  guild: { run: guild, live: true },
  seals: { run: seals, live: true },
  'mount-add': { run: addMount, live: true },
  'mount-remove': { run: removeMount, live: true },
  'mount-max': { run: maxMount, live: true },
  'mount-slots': { run: setMountSlots, live: true },
  'mount-state': { run: mountState, live: true },
  'mount-gear-add': { run: addMountGear, live: true },
  'mount-gear-remove': { run: removeMountGear, live: true },
  vip: { run: vip, live: true },
  title: { run: title, live: true },
  achievement: { run: achievement, live: true },
  welfare: { run: welfare, live: true },
};

module.exports = {
  ACTIONS,
  AdminError,
  int,
  MONEY_MAX,
  MAX_COUNT,
  TRAINING_STANCES,
  upgradeItems,
  kungfuSummary,
  amuletSummary,
  weaponSummary,
  POINT_NAMES,
  HEAD_MIN,
  HEAD_MAX,
  GUILD_RANKS,
  taskDefinitions,
  gearSets,
  gearCombos,
};
