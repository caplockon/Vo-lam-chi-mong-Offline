// The static lists the panel loads once: items, skills, titles, quests, mounts, scenes.
const { MAX_LEVEL } = require('../../gameplay/character/progression.cjs');
const { itemDefinitions } = require('../../gameplay/items/inventory.cjs');
const skills = require('../../../data/combat/skills.json');
const mountModels = require('../../../data/mounts/mount-models.json');
const growth = require('../../gameplay/mounts/mount-growth.cjs');
const { definitions: titleDefinitions } = require('../../gameplay/character/titles.cjs');
const meridianCfg = require('../../../data/martial-arts/meridian.json');
const itemBuffRules = require('../../combat/item-buffs.cjs');
const {
  TRAINING_STANCES,
  upgradeItems,
  POINT_NAMES,
  HEAD_MIN,
  HEAD_MAX,
  GUILD_RANKS,
  taskDefinitions,
  gearSets,
  gearCombos,
} = require('../actions.cjs');
const { SKILL_GROUPS } = require('../vip.cjs');
const { itemById, itemLook } = require('./item-look.cjs');

function createAdminCatalog({ scenes }) {
  const catalog = {
    maxLevel: MAX_LEVEL,
    items: itemDefinitions.map((itemDefinition) => ({
      id: itemDefinition.id,
      name: itemDefinition.name,
      kind: itemDefinition.kind ?? 1,
      position: itemDefinition.position || 0,
      stack: itemDefinition.stack || 99,
      limitGrade: itemDefinition.limitGrade ?? 1,
      icon: itemDefinition.iconBig ?? itemDefinition.icon,
      ...itemLook(itemDefinition),
    })),
    skills: skills.map((skill) => ({
      id: skill.id,
      name: skill.name,
      party: skill.party,
      tab: skill.tab,
    })),
    skillGroups: SKILL_GROUPS.map((group) => ({
      key: group.key,
      name: group.name,
      tabs: group.tabs,
    })),
    upgradeItems: upgradeItems.map((upgradeItem) => upgradeItem.id),
    gearSets: [...gearSets.values()].map((gearSet) => ({
      key: gearSet.key,
      name: gearSet.name,
      slots: gearSet.rows.length,
    })),
    gearCombos: gearCombos.map(({ key, name, levels, qualities, maxStars }) => ({
      key,
      name,
      levels,
      qualities,
      maxStars,
    })),
    titles: titleDefinitions.map((titleDefinition) => ({
      id: titleDefinition.id,
      name: titleDefinition.name,
      kind: titleDefinition.value ? 'ranked' : titleDefinition.earned ? 'earned' : 'granted',
    })),
    pointNames: POINT_NAMES,
    head: { min: HEAD_MIN, max: HEAD_MAX },
    guildRanks: GUILD_RANKS,
    tasks: taskDefinitions.map((taskDefinition) => ({
      id: taskDefinition.id,
      name: taskDefinition.name,
      level: taskDefinition.level,
      objectives: taskDefinition.objectives.length,
    })),
    buffs: Object.entries(itemBuffRules.rules).map(([id, rule]) => ({
      id: Number(id),
      name: itemById.get(Number(id))?.name || `#${id}`,
      duration: rule.duration,
    })),
    mounts: Object.entries(mountModels).map(([id, [name]]) => ({ id: Number(id), name })),
    mountSlotMax: growth.rules.maxSlots,
    mountGrade: growth.rules.maxGrade,
    trainingStances: TRAINING_STANCES,
    longChauMax: meridianCfg.longChauMax,
    scenes: [...scenes.values()]
      .map((scene) => ({ id: scene.id, name: scene.name }))
      .sort((left, right) => left.id - right.id),
  };

  return { catalog };
}

module.exports = { createAdminCatalog };
