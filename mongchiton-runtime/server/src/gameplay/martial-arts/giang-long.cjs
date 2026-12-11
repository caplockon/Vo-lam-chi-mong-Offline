// Giáng Long Thập Bát Chưởng, the third tab of the client's "Công pháp" panel.
// Wire layout read out of the original client, build 7c1bebf98598, chunk-TT4VHDC7: the opcode
// tables, the Gl18State reader `xt` and the page class `z` (Gl18Learn = `u8 rows[grade].show`,
// Gl18Mix = `u8 slot + 1 · i32 skillId`, a drag between two slots sends two Mix packets, the first
// of which names a skill still held by the other slot). Balance data is
// resolved-data/client-data/kungfu.json (`gl18`, `props.gl18*`, `special.mixSkills`, `skills`);
// what that table does not carry is in server/data/martial-arts/kungfu-rules.json. See docs/PROTOCOL-DOC-CO.md.
//
// Row semantics, from the client: rows[state.grade] (its `grade` field equals the learned count) is
// the thức being learned — cost, rate, bar — and the state after it: `mixUnlock` (the Look reader
// qJ looks it up by `grade`) and the chưởng's skill id. The "Thuộc tính thêm" / "Tầng võ học cộng
// thêm" a learned thức gives is the row whose `show` is the learned count (the page renders
// rows.find(show === view)). Row 18 repeats row 17's numbers with skill 88003 and mixUnlock 3: it is
// the state after the last thức, and is never learned itself.
const {
  data,
  rules,
  itemName,
  count,
  take,
  S_RESULT,
  S_LOOK,
  OP_LEARN,
  STATUS,
  MIX_SLOTS,
} = require('./kungfu-common.cjs');
const props = data.props || {};
const special = data.special || {};
const local = rules.gl18;
const rows = (data.gl18 || []).slice().sort((left, right) => left.grade - right.grade);
const TOP = rows.length ? rows.at(-1).grade : 0; // 18 thức
const mixSkills = special.mixSkills || [];
const chuong = new Set(rows.map((row) => row.skill).filter(Boolean)); // 88001, 88002, 88003

const C_VIEW = 766; // L.Gl18View  0x2fe, `u8 part`
const C_LEARN = 767; // L.Gl18Learn 0x2ff, `u8 show`
const C_MIX = 768; // L.Gl18Mix   0x300, `u8 slot (1-based) · i32 skillId` (0 clears)
const S_STATE = 772; // gt.Gl18State 0x304
const MANUAL = 1; // Bi[].manual for "gl18"
// The chưởng is learned at thức 6: the skill text ("Tu luyện chưởng pháp đến thức thứ 6 sẽ học
// được") and the page, which greys the main icon while grade < 6.
const MAIN_FROM = 6;

function init(role) {
  role.gl18 ||= { grade: 0, lucky: 0, mix: Array(MIX_SLOTS).fill(0) };
  const gl18 = role.gl18;
  if (!Array.isArray(gl18.mix) || gl18.mix.length !== MIX_SLOTS)
    gl18.mix = Array.from(
      { length: MIX_SLOTS },
      (_, i) => (Array.isArray(gl18.mix) && gl18.mix[i]) | 0,
    );
  return gl18;
}
const stateRow = (progress) => rows.find((row) => row.grade === progress.grade);
const shown = (progress) =>
  progress.grade > 0 ? rows.find((row) => row.show === progress.grade) : null;
const unlock = (progress) => Math.max(0, Math.min(MIX_SLOTS, stateRow(progress)?.mixUnlock | 0));
const mainSkill = (progress) => stateRow(progress)?.skill | 0;
const learnedMain = (progress) => progress.grade >= MAIN_FROM;
// [atk, def, crit, dodge, hp, mp, pp], the order gameplay.cjs folds meridian.add into.
function add(role) {
  const shownRow = role.gl18 ? shown(role.gl18) : null;
  return shownRow
    ? [
        shownRow.attack | 0,
        shownRow.defence | 0,
        shownRow.crit | 0,
        shownRow.dodge | 0,
        shownRow.hp | 0,
        shownRow.mp | 0,
        shownRow.sp | 0,
      ]
    : Array(7).fill(0);
}
// "Tầng võ học cộng thêm": the page prints the same skillGrade for Võ học môn phái, giang hồ and
// khác, so it adds to every learned skill but the chưởng itself (whose level is the thức count)
// and the basic attack.
function skillBonus(role, id) {
  const shownRow = role.gl18 ? shown(role.gl18) : null;
  if (!shownRow || id === 50000 || chuong.has(id)) return 0;
  return shownRow.skillGrade | 0;
}
// The tổ hợp skills that fire with a cast of `skill`: only the learned chưởng carries them.
function mix(role, skill) {
  const gl18 = role.gl18;
  if (!gl18 || !learnedMain(gl18) || skill !== mainSkill(gl18)) return [];
  const open = unlock(gl18);
  return gl18.mix.filter((id, i) => id && i < open && role.known?.[id]);
}
// Holds the chưởng tier the thức count gives (88001 → 88002 at 12 → 88003 at 18), carrying the
// shortcut slot over, and clears tổ hợp slots past the unlocked count. True when r.known changed.
function sync(role) {
  const state = init(role);
  role.known ||= {};
  const held = [...chuong].filter((id) => role.known[id]);
  const want = learnedMain(state) ? mainSkill(state) : 0;
  let changed = false;
  const slot = held.map((id) => role.known[id].slot).find((takenSlot) => takenSlot) || 0;
  for (const id of held)
    if (id !== want) {
      delete role.known[id];
      changed = true;
    }
  if (want) {
    const key = role.known[want];
    if (!key) {
      role.known[want] = { level: state.grade, slot };
      changed = true;
    } else if (key.level < state.grade) {
      key.level = state.grade;
      changed = true;
    }
  }
  const open = unlock(state);
  state.mix = state.mix.map((id, i) => (i < open ? id : 0));
  return changed;
}
function setProgress(role, { grade, lucky } = {}) {
  const state = init(role);
  if (grade !== undefined) state.grade = Math.max(0, Math.min(TOP, grade | 0));
  const next = state.grade < TOP ? stateRow(state) : null;
  if (lucky !== undefined) state.lucky = Math.max(0, Math.min(next?.luckyMax | 0, lucky | 0));
  else if (!next) state.lucky = 0;
  return sync(role);
}

module.exports = function createGl18({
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
      need = stateRow(state) || rows.at(-1);
    send(ws, S_STATE, (writer) => {
      writer
        .u8(Math.min(255, state.grade))
        .i32(state.lucky)
        .u8(unlock(state))
        .i32(mainSkill(state));
      for (let i = 0; i < MIX_SLOTS; i++) writer.i32(state.mix[i] | 0);
      // `ready` is read but never drawn by this build; 1 once the chưởng is learned.
      writer.u8(learnedMain(state) ? 1 : 0).i32(count(role, need?.item || 0));
    });
  }
  function result(ws, status, lucky = 0) {
    send(ws, S_RESULT, (writer) => writer.u8(MANUAL).u8(OP_LEARN).u8(status).i32(lucky).i32(0));
  }
  function look(ws, target) {
    const state = init(target);
    send(ws, S_LOOK, (writer) => {
      writer
        .u8(MANUAL)
        .i32(target.id)
        .str(target.name || '')
        .u8(Math.min(255, state.grade))
        .u8(0)
        .i32(mainSkill(state));
      for (let i = 0; i < MIX_SLOTS; i++) writer.i32(state.mix[i] | 0);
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
  // Player-visible texts. Where the Mộng Chí Tôn client defines the wording it is copied verbatim
  // (main.js `Bi[]` gl18 `low`, chunk-TT4VHDC7 a.skip / a.already). The client has no server
  // notice table, so the rest come from the closest original source, the Võ Lâm Chi Mệnh notice
  // table (resolved-data/volamcm-licensed/raw/bdb3a6e6/assets/notice-table.json, id in brackets).
  // The max-thức and skip/already lines are backstops: the page checks both itself (openLearn)
  // and always sends rows[grade].show, so only a stale or forged C767 reaches them.
  function learn(ws, target) {
    const role = ws.role,
      state = init(role);
    if ((role.level || 0) < (props.gl18RequiredLevel || 0))
      // main.js Bi[] gl18 `low`; the client's text carries the literal 70 = props.gl18RequiredLevel.
      return refuse(
        ws,
        'Xin lỗi, chỉ có người chơi trên cấp ' +
          props.gl18RequiredLevel +
          ' mới có thể luyện Giáng Long Thập Bát Chưởng',
      );
    const want = state.grade < TOP ? stateRow(state) : null;
    if (!want) return refuse(ws, 'Giáng Long Thập Bát Chưởng đạt cấp cao nhất!'); // notice-table [1917]
    // chunk-TT4VHDC7 a.skip ("past the next thức") / a.already ("this thức is already learned").
    if (target > want.show) return refuse(ws, 'Không thể lĩnh ngộ vượt cấp thức này');
    if (target !== want.show) return refuse(ws, 'Đã lĩnh ngộ thức này');
    const copper = want.copper | 0;
    if ((role.copper || 0) < copper) return refuse(ws, 'Không đủ đồng'); // notice-table [1671]
    const error = take(role, [[want.item, want.itemCount | 0]]); // notice-table [68], kungfu-common.cjs
    if (error) return refuse(ws, error);
    role.copper -= copper;
    // Same reading as dugu.cjs: per-ten-thousand rate plus the blessing, a full bar guarantees it,
    // the cost is spent either way. The per-failure step is local (kungfu-rules.json).
    const max = want.luckyMax | 0;
    if (
      state.lucky >= max ||
      random() * 10000 < Math.min(10000, (want.rateShow | 0) + state.lucky)
    ) {
      state.grade = want.grade + 1;
      state.lucky = 0;
      result(ws, STATUS.OK);
      // notice-table [1920] "Lĩnh ngộ [$0] Thành công!", $0 = the thức just learned. A failure
      // stays silent: the page floats its own "Chúc phúc +N" from the Result's lucky field.
      notice(ws, 'Lĩnh ngộ [' + want.name + '] Thành công!');
    } else {
      const step = Math.max(1, Math.ceil(max * local.luckyPerFailRatio));
      const gain = Math.max(0, Math.min(step, max - state.lucky));
      state.lucky += gain;
      result(ws, STATUS.FAIL, gain);
    }
    changed(ws);
  }
  function place(ws, slot, skill) {
    const role = ws.role,
      playerState = init(role),
      i = slot - 1;
    // A closed slot: the page gates every send on mixOpen(p) = p < unlock and defines no text for
    // it, nor does any original notice, so the state is resent without one.
    if (i < 0 || i >= unlock(playerState)) return state(ws);
    if (skill !== 0) {
      if (skill < 0 || !mixSkills.includes(skill)) {
        notice(
          ws,
          'Không thể kéo vào: Kỹ năng này không thể kết hợp với Giáng Long Thập Bát Chưởng',
        ); // notice-table [1919]
        return state(ws);
      }
      if (local.mixNeedsLearned && !role.known?.[skill]) {
        notice(ws, 'Bạn chưa học kỹ năng này!'); // notice-table [2493]
        return state(ws);
      }
      // A skill already in another slot moves: that is how the page swaps two slots.
      playerState.mix = playerState.mix.map((id, j) => (j !== i && id === skill ? 0 : id));
    }
    playerState.mix[i] = skill;
    save();
    state(ws);
  }
  function handle(ws, id, body) {
    if (id !== C_VIEW && id !== C_LEARN && id !== C_MIX) return false;
    if (body.length !== (id === C_MIX ? 5 : 1)) throw Error('gl18 packet length');
    if (!ws.ready) return true;
    init(ws.role);
    if (id === C_VIEW) {
      // A thức count that arrived without a learn (saved state, admin) gets its chưởng here.
      if (sync(ws.role)) {
        save();
        onSkills(ws);
      }
      state(ws);
    } else if (id === C_LEARN) learn(ws, body[0]);
    else place(ws, body[0], body.readInt32BE(1));
    return true;
  }
  return { init, add, sync, mix, handle, state, look, login: (ws) => state(ws) };
};
module.exports.init = init;
module.exports.add = add;
module.exports.sync = sync;
module.exports.set = setProgress;
module.exports.mix = mix;
module.exports.skillBonus = skillBonus;
module.exports.rows = rows;
module.exports.TOP = TOP;
module.exports.MAIN_FROM = MAIN_FROM;
module.exports.itemName = itemName;
module.exports.packets = {
  C_VIEW,
  C_LEARN,
  C_MIX,
  S_STATE,
  S_RESULT,
  S_LOOK,
  MANUAL,
  STATUS,
  sizes: { [C_VIEW]: 1, [C_LEARN]: 1, [C_MIX]: 5 },
};
