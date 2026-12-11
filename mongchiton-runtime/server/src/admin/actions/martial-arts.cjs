// Skills, buffs, meridians and the kungfu panels.
const { MAX_LEVEL } = require('../../gameplay/character/progression.cjs');
const meridianState = require('../../gameplay/martial-arts/meridian.cjs');
const dckState = require('../../gameplay/martial-arts/dich-can-kinh.cjs');
const duguState = require('../../gameplay/martial-arts/dugu.cjs');
const gl18State = require('../../gameplay/martial-arts/giang-long.cjs');
const biguanState = require('../../gameplay/martial-arts/biguan.cjs');
const kungfuTable = require('../../../../resolved-data/client-data/kungfu.json');
const itemBuffRules = require('../../combat/item-buffs.cjs');
const skills = require('../../../data/combat/skills.json');
const { maxMeridian, learnable, grantable, SKILL_GROUPS } = require('../vip.cjs');
const { AdminError, int } = require('../input.cjs');
const { itemById, itemName } = require('../catalogs.cjs');

// Verified stances of the Dịch Cân Kinh training table (server/config/skill-effects.json, 90001).
const TRAINING_STANCES = [6, 7, 8, 9, 10, 11, 12];

const skillById = new Map(skills.map((skill) => [skill.id, skill]));

const groupByKey = new Map(SKILL_GROUPS.map((group) => [group.key, group]));

// One whole group of skills at one level (default: every group but phu thê), one skill's level, or
// forget one skill (level 0).
function setSkills(role, input) {
  if (input.skillId === undefined) {
    const level = int(input.level ?? MAX_LEVEL, 1, MAX_LEVEL, 'Cấp kỹ năng');
    const key = input.group === undefined ? 'all' : String(input.group);
    const group = groupByKey.get(key);
    if (!group && key !== 'all') throw new AdminError('Nhóm kỹ năng không hợp lệ.');
    const list = group
      ? grantable(role).filter((skill) => group.tabs.includes(skill.tab))
      : learnable(role);
    if (!list.length) throw new AdminError('Nhóm này không có kỹ năng nào cho nhân vật.');
    for (const skill of list)
      role.known[skill.id] = { level, slot: role.known[skill.id]?.slot || 0 };
    return `Đã học ${list.length} kỹ năng ${group ? group.name : 'phái, Giang Hồ và khác'} ở cấp ${level}.`;
  }
  const skill = skillById.get(int(input.skillId, 1, 2 ** 31 - 1, 'Mã kỹ năng'));
  if (!skill || !grantable(role).includes(skill))
    throw new AdminError('Kỹ năng này không thuộc phái của nhân vật.');
  const level = int(input.level, 0, MAX_LEVEL, 'Cấp kỹ năng');
  if (level === 0) {
    delete role.known[skill.id];
    return `Đã xóa kỹ năng ${skill.name}.`;
  }
  role.known[skill.id] = { level, slot: role.known[skill.id]?.slot || 0 };
  return `${skill.name} → cấp ${level}.`;
}

// Buff vật phẩm: the durations and effects come from item-buffs.cjs, which reads them off the role,
// so writing the expiry here is exactly what using the item in game does.
function buffs(role, input) {
  role.combat ||= { cooldowns: {}, castUntil: 0 };
  const state = (role.combat.effects ||= {});
  if (input.clear) {
    const ids = Object.keys(state).filter((id) => itemBuffRules.rules[id]);
    if (!ids.length) throw new AdminError('Nhân vật không có buff vật phẩm nào đang chạy.');
    for (const id of ids) delete state[id];
    return `Đã gỡ ${ids.length} buff vật phẩm.`;
  }
  if (input.all) {
    const now = Date.now();
    for (const [id, rule] of Object.entries(itemBuffRules.rules)) {
      const item = itemById.get(Number(id));
      state[id] = {
        ...state[id],
        id: Number(id),
        icon: item?.icon || 0,
        name: item?.name || `#${id}`,
        desc: '',
        duration: rule.duration,
        status: 0,
        flags: 5,
        itemBuff: true,
        until: now + rule.duration,
      };
    }
    return `Đã bật ${Object.keys(itemBuffRules.rules).length} buff vật phẩm (hết hạn theo đúng thời lượng gốc của từng thuốc).`;
  }
  const id = int(input.itemId, 1, 2 ** 31 - 1, 'Mã vật phẩm');
  const rule = itemBuffRules.rules[id];
  if (!rule) throw new AdminError('Vật phẩm này không có hiệu ứng buff trên server local.');
  const item = itemById.get(id);
  if (input.on === false) {
    delete state[id];
    return `Đã gỡ buff ${itemName(id)}.`;
  }
  state[id] = {
    ...state[id],
    id,
    icon: item?.icon || 0,
    name: item?.name || `#${id}`,
    desc: '',
    duration: rule.duration,
    status: 0,
    flags: 5,
    itemBuff: true,
    until: Date.now() + rule.duration,
  };
  return `Đã bật buff ${itemName(id)} trong ${Math.round(rule.duration / 1000)} giây.`;
}

function meridian(role, input) {
  if (input.reset) {
    delete role.meridian;
    meridianState.init(role);
    return 'Đã xóa toàn bộ kinh mạch, Khí Hải, Long Châu và Hộ Thể.';
  }
  maxMeridian(role);
  return 'Đã mở toàn bộ kinh mạch và Khí Hải.';
}

// Rèn luyện: the Dịch Cân Kinh stance. Only this field of the training system is read by gameplay
// (skill 90001 Dịch Cân Hoạt Huyết), and only the stances with observed durations are accepted.
// The stance is the Dịch Cân Kinh thức count (dich-can-kinh.cjs keeps the two in step), so this sets that.
function training(role, input) {
  if (input.stance === 0) {
    dckState.set(role, { grade: 0 });
    return 'Đã xóa thức Dịch Cân Kinh.';
  }
  const stance = int(
    input.stance,
    TRAINING_STANCES[0],
    TRAINING_STANCES.at(-1),
    'Thức Dịch Cân Kinh',
  );
  dckState.set(role, { grade: stance });
  return `Thức Dịch Cân Kinh → ${stance} (Dịch Cân Hoạt Huyết miễn nhiễm Miên Cốt Đại Pháp).`;
}

// Công pháp: the three tabs' learned thức/chiêu and their bars. Each module clamps the bar to the
// next row's luckyMax and grants or takes back the skills the new count gives.
const KUNGFU = {
  dck: { name: 'Dịch Cân Kinh', max: dckState.rows.length, set: dckState.set },
  dugu: { name: 'Độc Cô Cửu Kiếm', max: duguState.rows.length },
  gl18: { name: 'Giáng Long Thập Bát Chưởng', max: gl18State.TOP, set: gl18State.set },
};
function kungfu(role, input) {
  const sys = KUNGFU[input.system];
  if (!sys) throw new AdminError('Không có công pháp này.');
  const grade = int(input.grade, 0, sys.max, `Số thức ${sys.name}`);
  const lucky = input.lucky === undefined ? undefined : int(input.lucky, 0, 1e6, 'Điểm chúc phúc');
  if (input.system === 'dugu') {
    const dugu = duguState.init(role);
    dugu.grade = grade;
    dugu.lucky = Math.min(
      lucky ?? dugu.lucky,
      duguState.rows.find((row) => row.id === grade + 1)?.luckyMax || 0,
    );
    if (input.hidden === true && grade < sys.max)
      throw new AdminError('Thuộc tính ẩn cần đủ chín thức Độc Cô Cửu Kiếm.');
    if (grade < sys.max || input.hidden === false) {
      dugu.hidden = false;
      dugu.hiddenPoints = [0, 0, 0, 0];
    }
    if (grade < sys.max) dugu.aura = false;
    if (input.hidden === true && !dugu.hidden) {
      // Same roll as the in-game activation: props.duguHiddenPoints spread over the four attributes.
      dugu.hiddenPoints = [0, 0, 0, 0];
      for (let i = 0; i < kungfuTable.props.duguHiddenPoints; i++)
        dugu.hiddenPoints[Math.floor(Math.random() * 4)]++;
      dugu.hidden = true;
    }
  } else {
    const jiyuan =
      input.jiyuan === undefined
        ? undefined
        : int(input.jiyuan, 0, kungfuTable.props.dckJiyuanMax, 'Điểm cơ duyên');
    sys.set(role, { grade, lucky, jiyuan });
  }
  return `${sys.name} → ${grade} / ${sys.max} thức.`;
}
function kungfuSummary(role) {
  const dichCanKinh = dckState.init(role),
    duguProgress = duguState.init(role),
    giangLong = gl18State.init(role);
  return {
    dck: {
      grade: dichCanKinh.grade,
      max: dckState.rows.length,
      lucky: dichCanKinh.lucky,
      jiyuan: dichCanKinh.jiyuan,
      jiyuanMax: kungfuTable.props.dckJiyuanMax,
    },
    dugu: {
      grade: duguProgress.grade,
      max: duguState.rows.length,
      lucky: duguProgress.lucky,
      hidden: duguProgress.hidden === true,
    },
    gl18: {
      grade: giangLong.grade,
      max: gl18State.TOP,
      lucky: giangLong.lucky,
      mix: giangLong.mix.map((id) => (id ? skillById.get(id)?.name || `#${id}` : '')),
    },
  };
}

// Bế Quan (biguan): set how much seclusion time has accrued, or reset the accumulator. The reward
// (exp + chân khí) is derived from the accrued seconds at claim time, so this is the one lever.
function biguan(role, input) {
  if (input.reset === true) {
    delete role.biguan;
    return 'Đã đặt lại Bế Quan (chưa tích lũy).';
  }
  const max = biguanState.packets.MAX_SECONDS;
  const sec = input.full === true ? max : int(input.seconds, 0, max, 'Số giây bế quan');
  biguanState.init(role).startAt = Date.now() - sec * 1000;
  return `Bế Quan → đã tích lũy ${sec}/${max} giây.`;
}

module.exports = {
  TRAINING_STANCES,
  setSkills,
  buffs,
  meridian,
  training,
  kungfu,
  kungfuSummary,
  biguan,
};
