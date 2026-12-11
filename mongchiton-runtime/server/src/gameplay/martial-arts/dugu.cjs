// Độc Cô Cửu Kiếm (Dugu Jiujian), the second tab of the client's "Công pháp" panel.
// Wire layout read out of the original client, build 7c1bebf98598: the outbound/inbound opcode
// tables (`L`, `gt`) and the three readers (`kt` DuguState, `yt` Result, `vt` Look) are in
// chunk-TT4VHDC7; the page class `Gf`, the per-system `manual` discriminators (`Bi`) and the
// request writers are inline in main.js. Balance data is the shipped table
// resolved-data/client-data/kungfu.json (`dugu`, `props`, `special`, `items`).
// See docs/PROTOCOL-DOC-CO.md.
const data = require('../../../../resolved-data/client-data/kungfu.json');
const props = data.props || {};
const special = data.special || {};
// The seven kungfu.json items (all three tabs). The table gives id, name and icon; the rest is the
// shape the original mall gives the three of them it sells (1231, 2042, 9408): a stackable
// material (kind 1, stack 99999, flags 11). inventory.cjs splices these into its catalog, and the
// mall's own rows win where both exist.
const items = (data.items || []).map((item) => ({
  kind: 1,
  stack: 99999,
  flags: 11,
  limitGrade: 0,
  iconBig: item.icon,
  ...item,
}));
// Nine chiêu, ids 1..9, in client order.
const rows = (data.dugu || []).slice().sort((left, right) => left.id - right.id);

// Client opcodes. C = client -> server, S = server -> client.
const C_VIEW = 762; // L.DuguView   0x2fa
const C_LEARN = 763; // L.DuguLearn  0x2fb
const C_HIDDEN = 764; // L.DuguHidden 0x2fc
const C_AURA = 765; // L.DuguAura   0x2fd
const S_STATE = 771; // gt.DuguState 0x303
const S_RESULT = 773; // gt.Result    0x305
const S_LOOK = 774; // gt.Look      0x306

const MANUAL = 3; // Bi[].manual for "dugu" (dck = 2, gl18 = 1)
const OP_LEARN = 1; // the only op the kungfu Result carries (gl18 checks `op === 1`)
const STATUS = { FAIL: 0, OK: 1, REFUSED: 2 }; // chunk-TT4VHDC7 H / P / V
const FLAG_HIDDEN = 1; // `tt`
const FLAG_AURA = 2; // `it`
const FLAG_CAN_AURA = 4; // `et`
// Local balance: the blessing a failed attempt grants is not in the shipped table. The only
// blessing granularity the table names is props.dckBlessLucky (100, what one Chúc Phúc Đơn is
// worth for Dịch Cân Kinh), so a failure is worth the same step here.
const LUCKY_STEP = Number.isInteger(props.dckBlessLucky) ? props.dckBlessLucky : 100;

function init(role) {
  // Same default as meridian.cjs, which owns the chân khí packet (751).
  role.zhenqi ||= { now: 1000, max: 1000000 };
  role.dugu ||= { grade: 0, lucky: 0, hidden: false, aura: false, hiddenPoints: [0, 0, 0, 0] };
  const dugu = role.dugu;
  if (!Array.isArray(dugu.hiddenPoints) || dugu.hiddenPoints.length !== 4)
    dugu.hiddenPoints = [0, 0, 0, 0];
  return dugu;
}
const row = (grade) => rows.find((row) => row.id === grade);
const next = (progress) => row(progress.grade + 1);
const complete = (progress) => progress.grade >= rows.length;
// [atk, def, crit, dodge, hp, mp, pp], the vector order gameplay.cjs folds meridian.add into.
function add(role) {
  const state = init(role),
    sum = Array(7).fill(0);
  for (const row of rows)
    if (row.id <= state.grade) {
      sum[0] += row.attack | 0;
      sum[1] += row.defence | 0;
      sum[4] += row.hp | 0;
      sum[5] += row.mp | 0;
      sum[6] += row.sp | 0;
    }
  // The 999 hidden attribute points convert with gameplay.cjs's own weights for r.points.
  if (state.hidden) {
    const hiddenPoints = state.hiddenPoints;
    sum[0] += hiddenPoints[0] * 2;
    sum[1] += hiddenPoints[1] * 2;
    sum[2] += hiddenPoints[2];
    sum[3] += hiddenPoints[2] * 2;
    sum[4] += hiddenPoints[3] * 8;
    sum[5] += hiddenPoints[3] * 4;
    sum[6] += hiddenPoints[3];
  }
  return sum;
}
const itemName = (id) => items.find((item) => item.id === id)?.name || 'vật phẩm';
// Bag slots only (slot >= 100); worn gear sits below 100, as in inventory.cjs and weapon.cjs.
const bag = (role) => (role.inventory?.slots || []).filter((item) => (item.slot || 0) >= 100);
const count = (role, id) =>
  id
    ? bag(role).reduce((total, item) => (item.id === id ? total + (item.count || 0) : total), 0)
    : 0;

module.exports = function createDugu({
  send,
  save,
  onChange = () => {},
  onZhenqi = () => {},
  random = Math.random,
}) {
  const notice = (ws, text) => send(ws, 112, (writer) => writer.u8(1).str(text));
  function flags(progress) {
    return (
      (progress.hidden ? FLAG_HIDDEN : 0) |
      (progress.aura ? FLAG_AURA : 0) |
      // Inference: the panel only enables the "Hiển thị ngoài" box once the ninth chiêu is in.
      (complete(progress) ? FLAG_CAN_AURA : 0)
    );
  }
  function state(ws) {
    const role = ws.role,
      state = init(role),
      need = next(state) || rows.at(-1);
    send(ws, S_STATE, (writer) =>
      writer
        .u8(Math.min(255, state.grade))
        .i32(state.lucky)
        .u8(flags(state))
        .i32(count(role, need?.item || 0))
        .i32(role.zhenqi.now)
        .i32(count(role, special.ticketUp))
        .i32(count(role, special.ticketDown)),
    );
  }
  function result(ws, status, lucky = 0, jiyuan = 0) {
    send(ws, S_RESULT, (writer) =>
      writer.u8(MANUAL).u8(OP_LEARN).u8(status).i32(lucky).i32(jiyuan),
    );
  }
  // S774, for an inspect path. mainSkill / mix are Giáng Long fields and stay 0 here.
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
      for (let i = 0; i < 4; i++) writer.i32(0);
    });
  }
  function changed(ws) {
    save();
    state(ws);
    onZhenqi(ws);
    onChange(ws);
  }
  // Spends chân khí and bag items, or returns a Vietnamese reason.
  function consume(role, zhenqi, needed) {
    if (role.zhenqi.now < zhenqi) return 'Không đủ chân khí.';
    for (const [id, amount] of needed)
      if (count(role, id) < amount) return 'Không đủ ' + itemName(id) + '.';
    role.zhenqi.now -= zhenqi;
    for (const [id, amount] of needed) {
      let left = amount;
      for (const item of bag(role))
        if (item.id === id && left > 0) {
          const take = Math.min(left, item.count || 0);
          item.count -= take;
          left -= take;
        }
    }
    if (role.inventory)
      role.inventory.slots = role.inventory.slots.filter((item) => item.count > 0);
    return null;
  }
  function learn(ws, target) {
    const role = ws.role,
      playerState = init(role);
    if ((role.level || 0) < (props.duguRequiredLevel || 0)) {
      notice(
        ws,
        'Chỉ người chơi cấp ' +
          props.duguRequiredLevel +
          ' trở lên mới luyện được Độc Cô Cửu Kiếm.',
      );
      result(ws, STATUS.REFUSED);
      return;
    }
    const want = next(playerState);
    if (!want) {
      notice(ws, 'Đã lĩnh ngộ đủ chín thức Độc Cô Cửu Kiếm.');
      result(ws, STATUS.REFUSED);
      return;
    }
    if (target !== want.id) {
      notice(ws, 'Độc Cô Cửu Kiếm không thể lĩnh ngộ vượt cấp.');
      result(ws, STATUS.REFUSED);
      return;
    }
    const error = consume(role, want.zhenqi | 0, [[want.item, want.itemCount | 0]]);
    if (error) {
      notice(ws, error);
      result(ws, STATUS.REFUSED);
      state(ws);
      return;
    }
    // Local progression: the blessing adds to the captured per-ten-thousand rate, and a full
    // blessing bar is a guaranteed lĩnh ngộ, the rule the panel's own help text describes.
    const full = playerState.lucky >= (want.luckyMax | 0);
    if (full || random() * 10000 < Math.min(10000, (want.rateShow | 0) + playerState.lucky)) {
      playerState.grade = want.id;
      playerState.lucky = 0;
      result(ws, STATUS.OK);
    } else {
      const gain = Math.max(1, Math.min(LUCKY_STEP, (want.luckyMax | 0) - playerState.lucky));
      playerState.lucky += gain;
      result(ws, STATUS.FAIL, gain);
    }
    changed(ws);
  }
  function hidden(ws) {
    const role = ws.role,
      playerState = init(role);
    if (!complete(playerState)) {
      notice(ws, 'Lĩnh ngộ đủ chín thức Độc Cô Cửu Kiếm mới kích hoạt được thuộc tính ẩn.');
      state(ws);
      return;
    }
    if (playerState.hidden) {
      notice(ws, 'Thuộc tính ẩn đã kích hoạt.');
      state(ws);
      return;
    }
    const need = props.duguTicketNeed | 0,
      error = consume(role, 0, [
        [special.ticketUp, need],
        [special.ticketDown, need],
      ]);
    if (error) {
      notice(ws, error);
      state(ws);
      return;
    }
    // Local balance: props.duguHiddenPoints (999) is the pool, and the panel text says the
    // points land at random. The roll is stored once so the bonus stays stable.
    const pool = Math.max(0, props.duguHiddenPoints | 0),
      points = [0, 0, 0, 0];
    for (let i = 0; i < pool; i++) points[Math.min(3, Math.floor(random() * 4))]++;
    playerState.hiddenPoints = points;
    playerState.hidden = true;
    changed(ws);
  }
  function aura(ws, on) {
    const playerState = init(ws.role);
    if (!complete(playerState)) {
      notice(ws, 'Chưa lĩnh ngộ đủ chín thức, không thể hiển thị ngoài.');
      state(ws);
      return;
    }
    playerState.aura = !!on;
    changed(ws);
  }
  function handle(ws, id, body) {
    if (id !== C_VIEW && id !== C_LEARN && id !== C_HIDDEN && id !== C_AURA) return false;
    const want = id === C_HIDDEN ? 0 : 1;
    if (body.length !== want) throw Error('dugu packet length');
    if (!ws.ready) return true;
    init(ws.role);
    if (id === C_VIEW) state(ws);
    else if (id === C_LEARN) learn(ws, body[0]);
    else if (id === C_HIDDEN) hidden(ws);
    else aura(ws, body[0] !== 0);
    return true;
  }
  return {
    init,
    add,
    handle,
    state,
    look,
    login: (ws) => state(ws),
  };
};
module.exports.init = init;
module.exports.add = add;
module.exports.rows = rows;
module.exports.items = items;
module.exports.packets = {
  C_VIEW,
  C_LEARN,
  C_HIDDEN,
  C_AURA,
  S_STATE,
  S_RESULT,
  S_LOOK,
  MANUAL,
  STATUS,
  sizes: { [C_VIEW]: 1, [C_LEARN]: 1, [C_HIDDEN]: 0, [C_AURA]: 1 },
};
