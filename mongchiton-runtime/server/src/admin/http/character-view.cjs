// What the panel shows of a character: the list row and the full detail.
const { requiredExp } = require('../../gameplay/character/progression.cjs');
const mountModels = require('../../../data/mounts/mount-models.json');
const {
  definitions: titleDefinitions,
  holders: titleHolders,
} = require('../../gameplay/character/titles.cjs');
const itemBuffRules = require('../../combat/item-buffs.cjs');
const { kungfuSummary, weaponSummary } = require('../actions.cjs');
const { grantable } = require('../vip.cjs');
const { itemById, itemLook } = require('./item-look.cjs');

function createCharacterView({ skillById, roles, init, online, scenes }) {
  function summary(role) {
    return {
      id: role.id,
      name: role.name,
      account: role.account,
      party: role.party,
      level: role.level || 1,
      scene: role.scene,
      online: !!online(role),
      vipTitle: role.vipTitle === true,
    };
  }
  function itemRow(item) {
    const itemDefinition = itemById.get(item.id);
    return {
      slot: item.slot,
      id: item.id,
      count: item.count || 1,
      name: itemDefinition?.name || `#${item.id}`,
      kind: itemDefinition?.kind ?? 1,
      position: itemDefinition?.position || 0,
      icon: itemDefinition ? (itemDefinition.iconBig ?? itemDefinition.icon) : 0,
      ...itemLook(itemDefinition, item.quality ?? itemDefinition?.quality),
    };
  }
  // The guild this character belongs to, read the same way guild.cjs reads it.
  function guildOf(role) {
    const guild = roles()
      .map((role) => role.guildData)
      .filter(Boolean)
      .find((guild) => guild.members.some((member) => member.id === role.id));
    if (!guild) return null;
    const self = guild.members.find((member) => member.id === role.id);
    const leader = roles().find(
      (role) => role.id === guild.members.find((member) => member.rank === 1)?.id,
    );
    return {
      id: guild.id,
      name: guild.name,
      notice: guild.notice || '',
      flagName: guild.flagName || '',
      autoJoin: guild.autoJoin === true,
      members: guild.members.length,
      copper: guild.copper || 0,
      leader: leader?.name || '',
      rank: self.rank,
      title: self.title || '',
      gong: self.gong || 0,
    };
  }
  function detail(role) {
    init(role);
    const inv = role.inventory;
    return {
      ...summary(role),
      head: role.head,
      sex: role.sex,
      exp: role.exp || 0,
      expNext: requiredExp(role.level || 1),
      free: role.free,
      points: role.points,
      copper: role.copper,
      gold: role.wallet.gold,
      locked: role.wallet.locked || 0,
      zhenqi: role.zhenqi,
      sceneName: scenes.get(role.scene)?.name || '',
      x: role.x,
      y: role.y,
      pages: inv.pages,
      worn: inv.slots
        .filter((item) => item.slot < 100)
        .sort((left, right) => left.slot - right.slot)
        .map(itemRow),
      bag: inv.slots
        .filter((item) => item.slot >= 100)
        .sort((left, right) => left.slot - right.slot)
        .map(itemRow),
      skills: Object.entries(role.known)
        .map(([id, entry]) => ({
          id: Number(id),
          level: entry.level,
          name: skillById.get(Number(id))?.name || `#${id}`,
        }))
        .sort((left, right) => left.id - right.id),
      learnable: grantable(role).map((skill) => skill.id),
      mounts: role.mounts.list.map((mount) => ({
        id: mount.id,
        horseId: mount.horseId,
        name: mountModels[mount.horseId]?.[0] || `#${mount.horseId}`,
        grade: mount.grade,
        quality: mount.quality,
        savvy: mount.savvy,
        dream: mount.dream,
        skillCount: (mount.skills || []).length,
        riding: role.mounts.rideId === mount.id,
        fighting: role.mounts.fightId === mount.id,
        gear: (mount.gear || []).map(itemRow),
      })),
      mountSlots: role.mounts.maxSlot,
      mountSkins: {
        unlocked: Object.keys(role.mounts.skins || {}).length,
        ride: role.mounts.rideSkin || 0,
        fight: role.mounts.fightSkin || 0,
      },
      meridian: {
        tier: role.meridian.tier,
        qihaiDone: role.meridian.qihai.filter((qihai) => qihai.done).length,
        qihaiTotal: role.meridian.qihai.length,
        longChauUsed: role.meridian.longChauUsed || 0,
        hoThe: role.meridian.hoThe === true,
      },
      training: { stance: role.training?.dichCanKinhStance || 0 },
      kungfu: kungfuSummary(role),
      weapon: weaponSummary(role),
      tasks: {
        active: Object.keys(role.tasks?.active || {}).map(Number),
        completed: Object.keys(role.tasks?.completed || {}).map(Number),
      },
      guild: guildOf(role),
      guilds: roles()
        .map((role) => role.guildData)
        .filter(Boolean)
        .map((guild) => ({ id: guild.id, name: guild.name, members: guild.members.length })),
      buffs: Object.entries(role.combat?.effects || {})
        .filter(([id]) => itemBuffRules.rules[id])
        .map(([id, effect]) => ({
          id: Number(id),
          name: itemById.get(Number(id))?.name || `#${id}`,
          until: effect.until || 0,
        })),
      seals: {
        foot: role.langbaSeals?.footUntil || 0,
        mount: role.langbaSeals?.mountUntil || 0,
        learned: !!role.known?.[58007],
      },
      mall: {
        day: role.mallPurchases?.day || '',
        rows: Object.keys(role.mallPurchases?.rows || {}).length,
      },
      titleShowAll: role.titles?.showAll !== false,
      // `owned` is what the game shows (ranking, earned or granted); `granted` is the hand-out itself.
      titles: titleDefinitions.map((titleDefinition) => ({
        id: titleDefinition.id,
        name: titleDefinition.name,
        kind: titleDefinition.value ? 'ranked' : titleDefinition.earned ? 'earned' : 'granted',
        owned: titleHolders(titleDefinition, roles()).has(role.id),
        granted: titleDefinition.flag
          ? role[titleDefinition.flag] === true
          : (role.titlesGranted || []).includes(titleDefinition.id),
        hidden: (role.titles?.hidden || []).includes(titleDefinition.id),
      })),
    };
  }

  return { summary, detail };
}

module.exports = { createCharacterView };
