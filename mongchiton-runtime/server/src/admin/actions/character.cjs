// Level, money, potential points, gender, look, titles, achievements, sect and welfare.
const { MAX_LEVEL, requiredExp } = require('../../gameplay/character/progression.cjs');
const { sexOfSect, lookAs } = require('../../catalog/gender.cjs');
const partyChangeRules = require('../../../data/newer-build/party-change.json');
const { definitions: titleDefinitions } = require('../../gameplay/character/titles.cjs');
const {
  loadCatalog: loadAchievementCatalog,
} = require('../../gameplay/character/achievements.cjs');
const { makeVip } = require('../vip.cjs');
const { MONEY_MAX, AdminError, int } = require('../input.cjs');

const MAX_PAGES = 10;
// The four potential points, named for what gameplay/progression actually spends them on, because
// the original attribute names are not in the captured data.
const POINT_NAMES = [
  'tấn công',
  'phòng thủ',
  'chí mạng và né tránh',
  'sinh lực, nội lực và thể lực',
];
const HEAD_MIN = 10;
const HEAD_MAX = 39;

const pointsAllowance = (level) => 10 + 5 * (level - 1);

// Level, experience, potential points, money, zhenqi, bag pages, name.
function basic(role, input, ctx) {
  const { roles } = ctx,
    done = [];
  if (input.name !== undefined) {
    const name = String(input.name).trim();
    if (!name || name.length > 24 || /[\u0000-\u001f\u007f]/.test(name))
      throw new AdminError('Tên: 1–24 ký tự, không chứa ký tự điều khiển.');
    if (name !== role.name) {
      if (
        roles().some((other) => other !== role && other.name.toLowerCase() === name.toLowerCase())
      )
        throw new AdminError(`Tên "${name}" đã có nhân vật khác dùng.`);
      role.name = name;
      done.push(`tên → ${name}`);
      ctx.relogin = true; // the client caches its own name and other players' names
    }
  }
  if (input.level !== undefined) {
    const level = int(input.level, 1, MAX_LEVEL, 'Cấp');
    if (level !== role.level) {
      role.level = level;
      // Potential points follow the level: 10 at level 1, +5 per level. Spent points survive unless the
      // new level cannot pay for them.
      const spent = role.points.reduce((total, point) => total + point, 0),
        allowance = pointsAllowance(level);
      if (spent > allowance) {
        role.points = [0, 0, 0, 0];
        role.free = allowance;
        done.push('điểm tiềm năng đã phân bổ được trả lại');
      } else role.free = allowance - spent;
      done.push(`cấp → ${level}`);
    }
    role.exp = Math.min(role.exp || 0, requiredExp(role.level));
  }
  if (input.exp !== undefined) {
    role.exp = int(input.exp, 0, requiredExp(role.level), 'EXP');
    done.push(`EXP → ${role.exp}`);
  }
  if (input.free !== undefined) {
    role.free = int(input.free, 0, 1_000_000, 'Điểm tiềm năng');
    done.push(`điểm tiềm năng → ${role.free}`);
  }
  if (input.copper !== undefined) {
    role.copper = int(input.copper, 0, MONEY_MAX, 'Đồng');
    done.push(`đồng → ${role.copper}`);
  }
  if (input.gold !== undefined) {
    role.wallet.gold = int(input.gold, 0, MONEY_MAX, 'TPoint');
    done.push(`TPoint → ${role.wallet.gold}`);
  }
  if (input.locked !== undefined) {
    role.wallet.locked = int(input.locked, 0, MONEY_MAX, 'TPoint khóa');
    done.push(`TPoint khóa → ${role.wallet.locked}`);
  }
  if (input.zhenqi !== undefined) {
    role.zhenqi.now = int(input.zhenqi, 0, role.zhenqi.max, 'Chân khí');
    done.push(`chân khí → ${role.zhenqi.now}`);
  }
  if (input.pages !== undefined) {
    const pages = int(input.pages, 1, MAX_PAGES, 'Số trang túi');
    const last = Math.max(99, ...role.inventory.slots.map((item) => item.slot));
    if (100 + pages * 30 <= last)
      throw new AdminError('Không thu nhỏ túi được: còn vật phẩm ở các trang sau.');
    role.inventory.pages = pages;
    done.push(`túi → ${pages} trang`);
  }
  if (!done.length) throw new AdminError('Không có thay đổi nào.');
  return 'Đã cập nhật: ' + done.join(', ') + '.';
}

function resetPoints(role) {
  role.points = [0, 0, 0, 0];
  role.free = pointsAllowance(role.level);
  return `Đã trả lại toàn bộ điểm tiềm năng (${role.free} điểm).`;
}

// Spend the four potential points directly instead of only handing them back.
function setPoints(role, input) {
  if (!Array.isArray(input.points) || input.points.length !== 4)
    throw new AdminError('Cần đủ 4 giá trị điểm tiềm năng.');
  const allowance = pointsAllowance(role.level);
  const values = input.points.map((point, i) => int(point, 0, allowance, `Điểm ${POINT_NAMES[i]}`));
  const total = values.reduce((total, points) => total + points, 0);
  if (total > allowance)
    throw new AdminError(
      `Cấp ${role.level} chỉ có ${allowance} điểm tiềm năng, đã phân bổ ${total}.`,
    );
  role.points = values;
  role.free = allowance - total;
  return `Điểm tiềm năng → ${values.map((points, i) => `${POINT_NAMES[i]} ${points}`).join(', ')}; còn ${role.free} chưa dùng.`;
}

// Ngoại hình: the head avatar the client accepts (packet 1200) and the character's sex.
// The client learns its own gender only at login, so a change sends an online player back in.
function setGender(role, sex, ctx) {
  if (sex === (role.sex || 0)) return false;
  Object.assign(role, lookAs(role, sex));
  if (ctx) ctx.relogin = true;
  return true;
}
function appearance(role, input, ctx) {
  const done = [];
  if (input.head !== undefined) {
    role.head = int(input.head, HEAD_MIN, HEAD_MAX, 'Kiểu đầu');
    done.push(`kiểu đầu → ${role.head}`);
  }
  if (input.sex !== undefined) {
    const sex = int(input.sex, 0, 1, 'Giới tính');
    if (setGender(role, sex, ctx)) {
      done.push(`giới tính → ${sex === 0 ? 'nam' : 'nữ'}`);
    }
  }
  if (!done.length) throw new AdminError('Không có thay đổi nào.');
  return 'Đã cập nhật ngoại hình: ' + done.join(', ') + '.';
}

function vip(role) {
  makeVip(role);
  return 'Đã trao gói VIP: cấp tối đa, kỹ năng, kinh mạch, trang bị VIP, 5 thú cưỡi, danh hiệu và tiền.';
}

// Danh hiệu: hand any title to the character or take it back, and set what shows above the head.
// Võ Lâm Chí Tôn keeps using role.vipTitle, the flag make-vip.cjs and the VIP package already set;
// the ranking titles use role.titlesGranted, which titles.cjs treats as holding them outright.
function title(role, input) {
  const done = [];
  const def = (id) => {
    const titleDefinition = titleDefinitions.find(
      (titleDefinition) => titleDefinition.id === int(id, 1, 2 ** 31 - 1, 'Mã danh hiệu'),
    );
    if (!titleDefinition) throw new AdminError('Không có danh hiệu này.');
    return titleDefinition;
  };
  if (input.vip !== undefined) {
    role.vipTitle = input.vip === true;
    done.push(role.vipTitle ? 'đã trao Võ Lâm Chí Tôn' : 'đã gỡ Võ Lâm Chí Tôn');
  }
  if (input.owned !== undefined) {
    const title = def(input.titleId),
      owned = input.owned === true;
    if (title.flag)
      role[title.flag] = owned; // Võ Lâm Chí Tôn keeps its own long-standing field
    else {
      role.titlesGranted = (role.titlesGranted || []).filter((id) => id !== title.id);
      if (owned) role.titlesGranted.push(title.id);
    }
    done.push(`${title.name} → ${owned ? 'đã trao' : 'đã gỡ'}`);
  }
  if (input.all !== undefined) {
    const grant = input.all === true;
    for (const titleDefinition of titleDefinitions)
      if (titleDefinition.flag) role[titleDefinition.flag] = grant;
    role.titlesGranted = grant
      ? titleDefinitions
          .filter((titleDefinition) => !titleDefinition.flag)
          .map((titleDefinition) => titleDefinition.id)
      : [];
    done.push(
      grant
        ? `đã trao cả ${titleDefinitions.length} danh hiệu`
        : 'đã gỡ mọi danh hiệu quản trị trao',
    );
  }
  if (input.showAll !== undefined) {
    const titles = (role.titles ||= { showAll: true, hidden: [] });
    titles.showAll = input.showAll === true;
    done.push(titles.showAll ? 'hiện danh hiệu trên đầu' : 'ẩn toàn bộ danh hiệu trên đầu');
  }
  if (input.shown !== undefined) {
    const titles = (role.titles ||= { showAll: true, hidden: [] });
    titles.hidden = (titles.hidden || []).filter((id) => id !== def(input.titleId).id);
    if (input.shown !== true) titles.hidden.push(def(input.titleId).id);
    done.push(`${def(input.titleId).name} → ${input.shown === true ? 'hiện' : 'ẩn'}`);
  }
  if (!done.length) throw new AdminError('Không có thay đổi nào.');
  return 'Đã cập nhật danh hiệu: ' + done.join(', ') + '.';
}

// Thành tựu (achievement system, achievements.cjs). Grant a single achievement (award its points and
// record its reward title, granting the matching head danh-hiệu when one exists), unlock them all, or
// clear progress. Reward ITEMS are not fabricated here — the player claims those in the Thành tựu panel
// (packet 573), exactly as for a normally-earned achievement.
let achCatalogCache = null;
const achievementCatalog = () => (achCatalogCache ||= loadAchievementCatalog().rows);
function achievement(role, input) {
  const cat = achievementCatalog();
  if (!cat.length) throw new AdminError('Danh mục thành tựu trống.');
  const achievements = (role.achievements ||= {
    points: 0,
    completed: [],
    claimed: [],
    titles: [],
    onlineSeconds: 0,
  });
  achievements.completed ||= [];
  achievements.claimed ||= [];
  achievements.titles ||= [];
  achievements.points ||= 0;
  const give = (row) => {
    if (achievements.completed.includes(row.id)) return false;
    achievements.completed.push(row.id);
    achievements.points += row.point || 0;
    if (row.title && !achievements.titles.includes(row.title)) {
      achievements.titles.push(row.title);
      const def = titleDefinitions.find((titleDefinition) => titleDefinition.name === row.title);
      if (def) {
        role.titlesGranted ||= [];
        if (!role.titlesGranted.includes(def.id)) role.titlesGranted.push(def.id);
      }
    }
    return true;
  };
  if (input.clearAll) {
    role.achievements = {
      points: 0,
      completed: [],
      claimed: [],
      titles: [],
      onlineSeconds: achievements.onlineSeconds || 0,
    };
    return 'Đã xóa toàn bộ tiến trình thành tựu.';
  }
  if (input.unlockAll) {
    let granted = 0;
    for (const row of cat) if (give(row)) granted++;
    return `Đã mở khóa ${granted} thành tựu (tổng ${achievements.points} điểm thành tựu). Phần thưởng vật phẩm nhận trong bảng Thành tựu.`;
  }
  const row = cat.find((x) => x.id === int(input.id, 1, 2 ** 31 - 1, 'Mã thành tựu'));
  if (!row)
    throw new AdminError(`Không có thành tựu này trong danh mục (${cat.length} thành tựu).`);
  if (String(input.state || '') === 'clear') {
    const had = achievements.completed.includes(row.id);
    achievements.completed = achievements.completed.filter((id) => id !== row.id);
    achievements.claimed = achievements.claimed.filter((id) => id !== row.id);
    if (had) achievements.points = Math.max(0, achievements.points - (row.point || 0));
    return `Đã gỡ thành tựu ${row.name}.`;
  }
  if (!give(row)) throw new AdminError(`Nhân vật đã có thành tựu ${row.name}.`);
  return `Đã trao thành tựu ${row.name} (+${row.point || 0} điểm${row.title ? `, danh hiệu "${row.title}"` : ''}). Thưởng vật phẩm nhận trong bảng Thành tựu.`;
}

// Phúc lợi: inspect/reset the persistent welfare state on the role (role.welfare). Operators can
// reset điểm danh (so the player may check in again this month), reset the quà-online accumulator,
// clear every redeemed giftcode, or clear one code so it can be redeemed again. Nothing here grants
// items; the player claims through the normal welfare packets afterwards.
function welfare(role, input) {
  const welfare = (role.welfare ||= {
    sign: { month: '', mask: 0, claimed: {} },
    online: { day: '', seconds: 0, tiers: {}, loginDate: '', loginTotal: 0, logins: {} },
    codes: {},
  });
  const done = [];
  if (input.resetSign === true) {
    welfare.sign = { month: '', mask: 0, claimed: {} };
    done.push('đã đặt lại điểm danh');
  }
  if (input.resetOnline === true) {
    welfare.online = { day: '', seconds: 0, tiers: {}, loginDate: '', loginTotal: 0, logins: {} };
    done.push('đã đặt lại quà online');
  }
  if (input.clearCodes === true) {
    welfare.codes = {};
    done.push('đã xóa toàn bộ giftcode đã nhận');
  }
  if (typeof input.clearCode === 'string' && input.clearCode.trim()) {
    const code = input.clearCode.trim().toUpperCase();
    if (welfare.codes) delete welfare.codes[code];
    done.push(`đã mở lại giftcode ${code}`);
  }
  if (!done.length) throw new AdminError('Không có thay đổi phúc lợi nào.');
  return 'Phúc lợi: ' + done.join(', ') + '.';
}

// Đổi phái (newer build m-doi-phai): set the character's môn phái. The sect skill conversion is the
// same the in-game change does; refresh() re-pushes the skill sheet so a running client updates.
function sect(role, input, ctx) {
  const party = int(input.party, 1, 6, 'Môn phái');
  const rule = partyChangeRules.parties.find((rulePart) => rulePart.party === party);
  if (!rule) throw new AdminError('Không có môn phái này.');
  role.party = party;
  setGender(role, sexOfSect(party), ctx);
  return `Đã đổi môn phái → ${rule.name} (${party}).`;
}

module.exports = {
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
};
