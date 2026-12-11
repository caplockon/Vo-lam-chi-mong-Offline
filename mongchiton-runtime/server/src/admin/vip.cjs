// The admin "VIP" package and its building blocks, shared by server/scripts/accounts/make-vip.cjs and the
// admin panel. VIP stats are local balance, not original data.
const { MAX_LEVEL } = require('../gameplay/character/progression.cjs');
const growth = require('../gameplay/mounts/mount-growth.cjs');
const skills = require('../../data/combat/skills.json');
const meridianCfg = require('../../data/martial-arts/meridian.json');
const vipGear = require('../../data/items/vip-gear.json').items;
const { itemDefinitions } = require('../gameplay/items/inventory.cjs');

const MOUNTS = [12662, 20041, 20067, 20076, 30006]; // Long Lân (Truyền Thuyết), Thanh Long (Hiên Viên), Hỗn Độn, Bạch Trạch, Nghịch Thuỷ Thần
const MOUNT_SKILLS = [54004, 54005, 54006, 54007, 54008, 55002, 55005];
const BAG = [
  [1201, 999],
  [900001, 99],
  [900002, 99],
  [1010, 999],
  [1011, 999],
  [1007, 999],
  [1008, 999],
  [1009, 99],
  [1230, 99],
  [2022, 99],
];

// The skill window's own groups: tab 1 is 门派绝学 (phái), tab 2 is 江湖绝学 (Giang Hồ), the rest are
// 其他绝学 (khác: cơ bản, bang hội, tuyệt kỹ, Dịch Cân Kinh). Tab 5 is the couple pair, kept apart
// because casting those needs a spouse the local server has no data for.
const SKILL_GROUPS = [
  { key: 'party', name: 'phái', tabs: [1] },
  { key: 'jianghu', name: 'Giang Hồ', tabs: [2] },
  { key: 'other', name: 'khác', tabs: [3, 4, 9, 13, 14] },
  { key: 'couple', name: 'phu thê', tabs: [5] },
];

// Every skill a character may hold: its sect's plus the shared ones.
const grantable = (role) =>
  skills.filter((skill) => skill.party === 0 || skill.party === role.party);
// Skills a character may learn in bulk; couple skills stay out (see SKILL_GROUPS).
const learnable = (role) => grantable(role).filter((skill) => skill.tab !== 5);

// Both tiers opened, all eight Khí Hải done, Long Châu and Hộ Thể maxed.
function maxMeridian(role) {
  const award = (tier, branch) =>
    meridianCfg.nodes.find(
      (node) => node.tier === tier && node.branch === branch && node.id % 100 === 1,
    ).id;
  role.meridian = {
    tier: 1,
    process: Array.from({ length: 8 }, (_, i) => award(1, i + 1)),
    qihai: meridianCfg.qihai.map((qihai) => ({ done: true, zhufu: qihai.maxZhufu })),
    longChauUsed: meridianCfg.longChauMax,
    hoThe: true,
    nextActionAt: 0,
  };
}

// Fully grown, best quality, all mount skills. Keeps the mount's id, horseId, gear and any
// potential/aptitude it already earned, so maxing an existing mount never takes stats away.
function growMount(mount) {
  growth.prepare(mount);
  Object.assign(mount, {
    grade: growth.rules.maxGrade,
    exp: 0,
    quality: 3,
    savvy: growth.rules.maxSavvy,
    pots: Array(4).fill(growth.rules.maxPot),
    potMax: Array(4).fill(growth.rules.maxPot),
    dream: growth.rules.maxDream,
    spirit: 100,
    skills: MOUNT_SKILLS.slice(),
    skillVersion: 1,
  });
  return mount;
}

function makeVip(role) {
  // Level, attributes and currency.
  role.level = MAX_LEVEL;
  role.exp = 0;
  role.free =
    10 + 5 * (MAX_LEVEL - 1) - (role.points || []).reduce((total, point) => total + point, 0);
  role.copper = 999_999_999;
  role.wallet = { gold: 99_999_999, locked: 99_999_999 };
  role.zhenqi = { now: 1_000_000, max: 1_000_000 };

  role.known ||= {};
  for (const skill of learnable(role))
    role.known[skill.id] = { level: MAX_LEVEL, slot: role.known[skill.id]?.slot || 0 };

  maxMeridian(role);

  // Gear: worn slots get the VIP set, previous worn items move to the bag; bag gets consumables.
  role.inventory ||= { pages: 1, slots: [], cooldown: 0, originalCatalogVersion: 1 };
  const inv = role.inventory;
  inv.pages = 10;
  const wornGear = vipGear.filter((gear) => gear.position < 21);
  const displaced = inv.slots.filter((item) => item.slot < 100);
  inv.slots = inv.slots.filter(
    (item) => item.slot >= 100 && !vipGear.some((gear) => gear.id === item.id),
  );
  const free = () => {
    for (let index = 100; index < 100 + inv.pages * 30; index++)
      if (!inv.slots.some((item) => item.slot === index)) return index;
    throw Error('bag full');
  };
  for (const item of displaced)
    if (!vipGear.some((gear) => gear.id === item.id)) inv.slots.push({ ...item, slot: free() });
  for (const gear of wornGear) inv.slots.push({ slot: gear.position, id: gear.id, count: 1 });
  for (const [id, count] of BAG) {
    if (!itemDefinitions.some((itemDefinition) => itemDefinition.id === id)) continue;
    const have = inv.slots.find((item) => item.slot >= 100 && item.id === id);
    if (have) have.count = Math.max(have.count, count);
    else inv.slots.push({ slot: free(), id, count });
  }

  // Mounts: fully grown, best quality, VIP mount gear on each; ride the first.
  const mountGear = vipGear
    .filter((gear) => gear.position >= 21)
    .map((gear) => ({ slot: gear.position, id: gear.id, count: 1 }));
  const keep = (role.mounts?.list || []).filter((mount) => !MOUNTS.includes(mount.horseId));
  let nextId = Math.max(1, role.mounts?.nextId || 1, ...keep.map((mount) => mount.id + 1));
  const list = [...keep];
  for (const horseId of MOUNTS) {
    const mount = growMount({ id: nextId++, horseId, grade: 1 });
    mount.gear = mountGear.map((gear) => ({ ...gear }));
    list.push(mount);
  }
  role.mounts = {
    maxSlot: Math.max(growth.rules.maxSlots, list.length),
    rideId: list[keep.length].id,
    fightId: 0,
    nextId,
    list,
  };

  // Exclusive title, shown on the head (titles.cjs definition 3).
  role.vipTitle = true;
  role.titles = { showAll: true, hidden: [] };
  if (role.combat) {
    role.combat.hp = 1e9;
    role.combat.mp = 1e9;
  } // clamped to the new max on login
  return role;
}

module.exports = {
  makeVip,
  maxMeridian,
  growMount,
  learnable,
  grantable,
  SKILL_GROUPS,
  VIP_GEAR: vipGear,
};
