// Vạn Bảo Các (gem-appraisal betting) — ported from newer build 29ee050459b0, module m-van-bao.
//   Panel strings: src/chunk-PZPPDXP5.js; packets + readers (Vtt/ztt) are inline in main.js.
//   C 0xbfe (3070) Op:  op1 -> u8(1) (info request)
//                       op2 -> u8(2), u8 count, count*(u8 group, u8 cell, i32 lệnh)  (submit picks)
//   S 0xbff (3071) Info:  i32 left(ms, -1=chờ), i32 price, i32 token(held), u8 groupCount,
//                         groupCount*(u16 mult*10, u8 cellCount,
//                                     cellCount*(u8 gemCount, gemCount*i32 gemId, i32 mine))
//   S 0xc00 (3072) SubmitAck: u8 ok
//   S 0xc01 (3073) Reveal:    i32 gem, u32 mob
// ADD-SAFE: 3070-3073 are a fresh range the mirrored build 7c1bebf98598 never uses -> dormant for it.
// The reward groups / lệnh price / round timing are LOCAL (server/data/newer-build/van-bao.json). A round is
// per-role: the first pick starts a roundMs timer; when it expires (checked on tick / info) the server
// reveals a gem (S 0xc01) and locks the TPoint reward for any winning pick. Correction to the delta
// doc: the real ids are 0xbfe-0xc01, not 0xc4f-0xc51 (those are m-tinh-linh). See docs/PROTOCOL-VAN-BAO.md.
const rules = require('../../../data/newer-build/van-bao.json');

const C_OP = 0xbfe;
const S_INFO = 0xbff,
  S_ACK = 0xc00,
  S_REVEAL = 0xc01;
const GROUPS = Array.isArray(rules.groups) ? rules.groups : [];
const ALL_GEMS = GROUPS.flatMap((group) => group.cells.flatMap((cellRow) => cellRow.gems || []));

function init(role) {
  role.vanbao ||= { picks: [], startedAt: 0, revealed: false };
  const vanbao = role.vanbao;
  if (!Array.isArray(vanbao.picks)) vanbao.picks = [];
  return vanbao;
}
const bag = (role) => (role.inventory?.slots || []).filter((item) => (item.slot || 0) >= 100);
const count = (role, id) =>
  id
    ? bag(role).reduce((total, item) => (item.id === id ? total + (item.count || 0) : total), 0)
    : 0;
function spend(role, id, amount) {
  if (count(role, id) < amount) return false;
  let left = amount;
  for (const item of bag(role))
    if (item.id === id && left > 0) {
      const taken = Math.min(left, item.count || 0);
      item.count -= taken;
      left -= taken;
    }
  if (role.inventory) role.inventory.slots = role.inventory.slots.filter((item) => item.count > 0);
  return true;
}
const cell = (group, cellIndex) => GROUPS[group] && GROUPS[group].cells[cellIndex];
const mineOn = (value, group, cellIndex) =>
  value.picks
    .filter((pick) => pick.group === group && pick.cell === cellIndex)
    .reduce((total, pick) => total + pick.lenh, 0);

module.exports = function createVanBao({ send, save = () => {}, mail = null }) {
  const notice = (ws, text) => send(ws, 112, (writer) => writer.u8(1).str(text));

  function info(ws) {
    const role = ws.role,
      state = init(role);
    const left = state.picks.length
      ? Math.max(0, state.startedAt + rules.roundMs - Date.now())
      : -1;
    send(ws, S_INFO, (writer) => {
      writer
        .i32(left)
        .i32(rules.price | 0)
        .i32(count(role, rules.token));
      writer.u8(Math.min(255, GROUPS.length));
      for (let index = 0; index < GROUPS.length; index++) {
        const grp = GROUPS[index];
        writer.u16(Math.round((grp.mult || 0) * 10)).u8(Math.min(255, grp.cells.length));
        for (let cellIndex = 0; cellIndex < grp.cells.length; cellIndex++) {
          const gems = grp.cells[cellIndex].gems || [];
          writer.u8(Math.min(255, gems.length));
          for (const id of gems) writer.i32(id | 0);
          writer.i32(mineOn(state, index, cellIndex));
        }
      }
    });
  }

  // Reveal the Khoáng Thạch once the round timer is up: draw a gem, pay winning picks (TPoint-locked),
  // and reset the round. Called from tick() and lazily from info().
  function reveal(ws) {
    const role = ws.role,
      state = init(role);
    if (!state.picks.length || Date.now() < state.startedAt + rules.roundMs) return false;
    const gem = ALL_GEMS.length ? ALL_GEMS[Math.floor(Math.random() * ALL_GEMS.length)] : 0;
    const mob = 1 + Math.floor(Math.random() * 1000);
    let reward = 0;
    for (const pick of state.picks) {
      const cellRow = cell(pick.group, pick.cell);
      if (cellRow && (cellRow.gems || []).includes(gem))
        reward += (rules.price | 0) * pick.lenh * (GROUPS[pick.group].mult || 0);
    }
    state.picks = [];
    state.startedAt = 0;
    state.revealed = true;
    if (reward > 0 && role.wallet) {
      role.wallet.locked = (role.wallet.locked || 0) + reward;
      send(ws, 850, (writer) =>
        writer
          .f64(role.wallet.gold || 0)
          .f64(role.wallet.locked || 0)
          .f64(0),
      );
      if (typeof mail === 'function') {
        try {
          mail(role, reward);
        } catch {
          /* best-effort */
        }
      }
    }
    save();
    send(ws, S_REVEAL, (writer) => writer.i32(gem).u32(mob));
    if (reward > 0)
      notice(ws, 'Giám bảo trúng thưởng! Nhận ' + reward.toLocaleString('vi-VN') + ' TPoint khóa.');
    return true;
  }

  function submit(ws, picks) {
    const role = ws.role,
      state = init(role);
    if (reveal(ws)) {
      /* an overdue round resolved first */
    }
    // Validate every pick, then spend one Giám Bảo Lệnh per lệnh placed.
    let need = 0;
    for (const pick of picks) {
      if (!cell(pick.group, pick.cell) || pick.lenh <= 0) {
        notice(ws, 'Lựa chọn giám bảo không hợp lệ.');
        send(ws, S_ACK, (writer) => writer.u8(0));
        return;
      }
      need += pick.lenh;
    }
    if (need <= 0) {
      send(ws, S_ACK, (writer) => writer.u8(0));
      return;
    }
    if (!spend(role, rules.token, need)) {
      notice(ws, 'Không đủ Giám Bảo Lệnh.');
      send(ws, S_ACK, (writer) => writer.u8(0));
      return;
    }
    if (!state.picks.length) {
      state.startedAt = Date.now();
      state.revealed = false;
    }
    for (const pick of picks)
      state.picks.push({ group: pick.group, cell: pick.cell, lenh: pick.lenh });
    save();
    send(ws, S_ACK, (writer) => writer.u8(1));
    info(ws);
  }

  function handle(ws, id, body) {
    if (id !== C_OP) return false;
    if (!body.length) throw Error('vanbao length');
    const op = body[0];
    if (!ws.ready) return true;
    if (op === 1) {
      if (body.length !== 1) throw Error('vanbao length');
      init(ws.role);
      reveal(ws);
      info(ws);
    } else if (op === 2) {
      const choice = body.length >= 2 ? body[1] : 0;
      if (body.length !== 2 + choice * 6) throw Error('vanbao length');
      const picks = [];
      for (let i = 0; i < choice; i++) {
        const off = 2 + i * 6;
        picks.push({ group: body[off], cell: body[off + 1], lenh: body.readInt32BE(off + 2) });
      }
      submit(ws, picks);
    } else {
      throw Error('vanbao op');
    }
    return true;
  }
  function tick(ws) {
    if (ws.ready && ws.role && init(ws.role).picks.length) reveal(ws);
  }
  // Dormant for the mirror: only push if the role has an open giám-bảo round.
  function login(ws) {
    if (init(ws.role).picks.length) info(ws);
  }

  return {
    init,
    handle,
    login,
    tick,
    info,
    packets: { C_OP, S_INFO, S_ACK, S_REVEAL, sizes: {} },
  };
};
module.exports.init = init;
module.exports.packets = { C_OP, S_INFO, S_ACK, S_REVEAL, sizes: {} };
module.exports.rules = rules;
