// Dịch Cân Kinh, the first tab of the client's "Công pháp" panel.
// Wire layout read out of the original client, build 7c1bebf98598: the opcode tables and the
// DckState reader `mt` are in chunk-TT4VHDC7; the page class `Ff` (rows[view - 1] for the thức on
// show, rows[state.grade] for the learn drawer, `DckLearn` = `u8 min(grade + 1, 255) · u8 direct`)
// is inline in main.js. Balance data is resolved-data/client-data/kungfu.json (`dichCanKinh`,
// `props.dck*`, `special.skillCachKhong/skillTuHang/skillHoatHuyet`, `items`); the numbers that
// table does not carry are in server/data/martial-arts/kungfu-rules.json. See docs/PROTOCOL-DOC-CO.md.
//
// The thức count is also the "Rèn luyện" stance skill 90001 (Dịch Cân Hoạt Huyết) reads from
// r.training.dichCanKinhStance in gameplay.cjs, so sync() keeps that field in step with r.dck.grade
// instead of keeping a second copy of the rule.
const {
  data,
  rules,
  itemName,
  count,
  take,
  grantSkill,
  S_RESULT,
  S_LOOK,
  C_GM,
  OP_LEARN,
  STATUS,
  MIX_SLOTS,
} = require('./kungfu-common.cjs');
const props = data.props || {};
const special = data.special || {};
const local = rules.dck;
// Twelve thức, ids 1..12, in client order.
const rows = (data.dichCanKinh || []).slice().sort((left, right) => left.id - right.id);

const C_VIEW = 760; // L.DckView  0x2f8, `u8 part` (1 = the learn drawer just opened)
const C_LEARN = 761; // L.DckLearn 0x2f9, `u8 grade · u8 direct`
const S_STATE = 770; // gt.DckState 0x302
const MANUAL = 2; // Bi[].manual for "dck"
const FLAG_BLESS = 1; // `Q`
const FLAG_HOAT_HUYET = 2; // `Z`
// props.dckHoatHuyetSeconds lists the immunity of thức 6..12, the range skill 90001's own text
// names ("Lĩnh ngộ Dịch Cân Kinh thức thứ 6: 1 giây … thức 12: 8 giây"); it ends at the last row.
const seconds = props.dckHoatHuyetSeconds || [];
const HOAT_HUYET_FROM = rows.length - seconds.length + 1;
const healSkills = [special.skillCachKhong, special.skillTuHang].filter(Boolean);

function init(role) {
  if (!role.dck) {
    role.dck = { grade: 0, lucky: 0, jiyuan: 0, bless: false };
    // A stance set before this tab existed (admin "Rèn luyện") becomes the learned thức count.
    const stance = role.training?.dichCanKinhStance;
    if (Number.isInteger(stance) && stance > 0) role.dck.grade = Math.min(rows.length, stance);
  }
  return role.dck;
}
const row = (grade) => rows.find((row) => row.id === grade);
const hoatHuyet = (progress) => progress.grade >= HOAT_HUYET_FROM && seconds.length > 0;
const hoatHuyetSeconds = (progress) =>
  hoatHuyet(progress) ? seconds[Math.min(progress.grade, rows.length) - HOAT_HUYET_FROM] | 0 : 0;
const flags = (progress) =>
  (progress.bless ? FLAG_BLESS : 0) | (hoatHuyet(progress) ? FLAG_HOAT_HUYET : 0);
// [atk, def, crit, dodge, hp, mp, pp], the vector order gameplay.cjs folds meridian.add into. A row
// is the total at that thức (the skill columns read "+1 … +15", which only make sense as totals).
function add(role) {
  const gradeRow = role.dck ? row(role.dck.grade) : null;
  return gradeRow
    ? [
        gradeRow.attack | 0,
        gradeRow.defence | 0,
        0,
        0,
        gradeRow.hp | 0,
        gradeRow.mp | 0,
        gradeRow.sp | 0,
      ]
    : Array(7).fill(0);
}
// Extra levels on Cách Không Độ Khí / Từ Hàng Phổ Độ ("Lĩnh ngộ thức này có kỹ năng sau: … :+N").
function skillBonus(role, id) {
  const gradeRow = role.dck ? row(role.dck.grade) : null;
  if (!gradeRow) return 0;
  if (id === special.skillCachKhong) return gradeRow.skillCachKhong | 0;
  if (id === special.skillTuHang) return gradeRow.skillTuHang | 0;
  return 0;
}
// Grants what the learned thức unlock and mirrors the stance. Returns true when r.known changed.
function sync(role) {
  const state = init(role);
  let changed = false;
  if (state.grade > 0) for (const id of healSkills) changed = grantSkill(role, id) || changed;
  const skillHoatHuyet = special.skillHoatHuyet;
  if (hoatHuyet(state)) {
    changed = grantSkill(role, skillHoatHuyet) || changed;
    role.training = { ...role.training, dichCanKinhStance: Math.min(state.grade, rows.length) };
  } else {
    // 90001 comes only from Dịch Cân Kinh (its own "[Cách nhận]" line).
    if (skillHoatHuyet && role.known?.[skillHoatHuyet]) {
      delete role.known[skillHoatHuyet];
      changed = true;
    }
    if (role.training) delete role.training.dichCanKinhStance;
  }
  return changed;
}
// Admin edit: a thức count, clamped to the table, with the bar of the next thức.
function setProgress(role, { grade, lucky, jiyuan } = {}) {
  const state = init(role);
  if (grade !== undefined) {
    if (grade !== state.grade) state.bless = false;
    state.grade = Math.max(0, Math.min(rows.length, grade | 0));
  }
  const next = row(state.grade + 1);
  if (lucky !== undefined) state.lucky = Math.max(0, Math.min(next?.luckyMax | 0, lucky | 0));
  else if (!next) state.lucky = 0;
  if (jiyuan !== undefined)
    state.jiyuan = Math.max(0, Math.min(props.dckJiyuanMax | 0, jiyuan | 0));
  return sync(role);
}

module.exports = function createDck({
  send,
  save,
  onChange = () => {},
  onSkills = () => {},
  random = Math.random,
}) {
  const notice = (ws, text) => send(ws, 112, (writer) => writer.u8(1).str(text));
  function state(ws) {
    const role = ws.role,
      state = init(role),
      need = row(state.grade + 1) || rows.at(-1);
    send(ws, S_STATE, (writer) =>
      writer
        .u8(Math.min(255, state.grade))
        .i32(state.lucky)
        .i32(state.jiyuan)
        .u8(flags(state))
        .i32(hoatHuyetSeconds(state))
        .i32(count(role, need?.item || 0)),
    );
  }
  function result(ws, status, lucky = 0, jiyuan = 0) {
    send(ws, S_RESULT, (writer) =>
      writer.u8(MANUAL).u8(OP_LEARN).u8(status).i32(lucky).i32(jiyuan),
    );
  }
  // S774 for an inspect path; mainSkill and mix are Giáng Long fields.
  function look(ws, target) {
    const state = init(target);
    send(ws, S_LOOK, (writer) => {
      writer
        .u8(MANUAL)
        .i32(target.id)
        .str(target.name || '')
        .u8(Math.min(255, state.grade))
        .u8(flags(state))
        .i32(0);
      for (let i = 0; i < MIX_SLOTS; i++) writer.i32(0);
    });
  }
  function changed(ws) {
    if (sync(ws.role)) onSkills(ws);
    save();
    state(ws);
    onChange(ws);
  }
  function refuse(ws, text) {
    notice(ws, text);
    result(ws, STATUS.REFUSED);
    state(ws);
  }
  function learn(ws, target, direct) {
    const role = ws.role,
      state = init(role);
    if ((role.level || 0) < (props.dckRequiredLevel || 0))
      return refuse(
        ws,
        'Xin lỗi, chỉ có người chơi đạt cấp ' +
          props.dckRequiredLevel +
          ' mới có thể tu luyện Dịch Cân Kinh.',
      );
    const want = row(state.grade + 1);
    if (!want) return refuse(ws, 'Đã lĩnh ngộ đủ ' + rows.length + ' thức Dịch Cân Kinh.');
    if (target !== want.id) return refuse(ws, 'Dịch Cân Kinh không thể lĩnh ngộ vượt cấp.');
    const max = props.dckJiyuanMax | 0;
    if (direct) {
      // "Lĩnh ngộ trực tiếp sẽ không tiêu hao bất kỳ đạo cụ, và nhất định thành công. Sau khi thành
      // công sẽ mất điểm cơ duyên và điểm chúc phúc hiện tại." (the drawer's own confirm text)
      if (!(max > 0 && state.jiyuan >= max)) return refuse(ws, 'Điểm cơ duyên chưa đạt giới hạn.');
      state.grade = want.id;
      state.lucky = 0;
      state.jiyuan = 0;
      state.bless = false;
      result(ws, STATUS.OK);
      return changed(ws);
    }
    const error = take(role, [[want.item, want.itemCount | 0]]);
    if (error) return refuse(ws, error);
    // Local: every attempt adds cơ duyên ("Lĩnh ngộ thành công hoặc thất bại, đều sẽ tăng điểm cơ
    // duyên"), the chance is the per-ten-thousand rate plus the blessing, and a full blessing bar is
    // a guaranteed lĩnh ngộ — the same reading dugu.cjs uses.
    const jiyuan = Math.max(0, Math.min(local.jiyuanPerAttempt | 0, max - state.jiyuan));
    state.jiyuan += jiyuan;
    const full = state.lucky >= (want.luckyMax | 0);
    if (full || random() * 10000 < Math.min(10000, (want.rateShow | 0) + state.lucky)) {
      state.grade = want.id;
      state.lucky = 0;
      state.bless = false;
      result(ws, STATUS.OK, 0, jiyuan);
    } else {
      const gain = Math.max(0, Math.min(local.luckyPerFail | 0, (want.luckyMax | 0) - state.lucky));
      state.lucky += gain;
      result(ws, STATUS.FAIL, gain, jiyuan);
    }
    changed(ws);
  }
  // Chúc Phúc Đơn-Dịch Cân: props.dckBlessLucky on the bar of the next thức.
  function use(ws, item) {
    if (item.id !== local.blessItem) return false;
    const role = ws.role,
      playerState = init(role),
      want = row(playerState.grade + 1);
    if ((role.level || 0) < (props.dckRequiredLevel || 0))
      notice(ws, 'Chưa đủ cấp tu luyện Dịch Cân Kinh.');
    else if (!want) notice(ws, 'Đã lĩnh ngộ đủ ' + rows.length + ' thức Dịch Cân Kinh.');
    else if (playerState.lucky >= (want.luckyMax | 0)) notice(ws, 'Điểm chúc phúc đã đầy.');
    else {
      const gain = Math.min(props.dckBlessLucky | 0, (want.luckyMax | 0) - playerState.lucky);
      item.count--;
      playerState.lucky += gain;
      playerState.bless = true;
      send(ws, 112, (writer) => writer.u8(0).str('Chúc phúc Dịch Cân Kinh +' + gain + '.'));
      save();
      state(ws);
    }
    return true;
  }
  function handle(ws, id, body) {
    if (id === C_GM) {
      // The original server's dev grant. Not answered here, whatever the tab.
      if (body.length !== 2) throw Error('kungfu packet length');
      return true;
    }
    if (id !== C_VIEW && id !== C_LEARN) return false;
    if (body.length !== (id === C_VIEW ? 1 : 2)) throw Error('dck packet length');
    if (!ws.ready) return true;
    init(ws.role);
    if (id === C_VIEW) {
      // A thức count that arrived without a learn (saved state, admin) gets its skills here.
      if (sync(ws.role)) {
        save();
        onSkills(ws);
      }
      state(ws);
    } else learn(ws, body[0], body[1] !== 0);
    return true;
  }
  return { init, add, sync, handle, state, look, use, login: (ws) => state(ws) };
};
module.exports.init = init;
module.exports.add = add;
module.exports.sync = sync;
module.exports.set = setProgress;
module.exports.skillBonus = skillBonus;
module.exports.rows = rows;
module.exports.itemName = itemName;
module.exports.HOAT_HUYET_FROM = HOAT_HUYET_FROM;
module.exports.packets = {
  C_VIEW,
  C_LEARN,
  C_GM,
  S_STATE,
  S_RESULT,
  S_LOOK,
  MANUAL,
  STATUS,
  FLAG_BLESS,
  FLAG_HOAT_HUYET,
  sizes: { [C_VIEW]: 1, [C_LEARN]: 2, [C_GM]: 2 },
};
