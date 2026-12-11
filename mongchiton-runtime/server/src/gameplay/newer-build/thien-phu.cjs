// Thiên Phú (talents: đoán mệnh / khảm nạm / hoàn tinh / ghép) — newer build 29ee050459b0, m-thien-phu.
//   Panel + store/packets: src/chunk-ETJ6J24R.js (enums `J`/`Z`; readers `st`/`ot`; wiring in main.js).
//   C 0xe38b (58251) View:       (empty)
//   C 0xe38d (58253) Refresh:    (empty)                 -- làm mới (đổi hệ đoán)
//   C 0xe38f (58255) Guess:      (empty)                 -- đoán mệnh (quay)
//   C 0xe393 (58259) Claim:      (empty)                 -- nhận thiên phú vừa đoán
//   C 0xe3bd (58301) InlayView:  (empty)
//   C 0xe3bf (58303) Forget:     u8 slot
//   C 0xe3c1 (58305) Wake:       u8 slot, u8 flag
//   C 0xe3c3 (58307) Inlay:      op0 -> u8(0),i32 id,i16 slot,u8 flag ; op1 -> u8(1),u8 from,u8 to
//   C 0xe3d5 (58325) Fuse:       u8 count, count*i32 id
//   S 0xe38c (58252) Info:       u8 flags, i32 doanFree, i32 nghichLan, i32 moiFree, i32 moiGia,
//                                i32 cho, u8 choO, u8 vongCount, vongCount*(i32 id,u8 hot),
//                                i64 hp, i64 mp, i64 pp, i64 atk, i64 crit, i64 def, i64 dodge,
//                                i32 pctMp, i32 pctPp, i32 strong, i64 tang
//   S 0xe390 (58256) Guess:      u8 result, i32 (ignored)
//   S 0xe3be (58302) Inlay:      i32 hoanTinh, i32 soHoanTinh, u8 oCount,
//                                oCount*(u8 he,i32 id,u8 state,i64 gia,u32 han,i32 dong,i32 khi,i32 tang)
//   S 0xe3d8 (58328) Fuse:       u8 ok, i32 (ignored)
//   (S 0xe394/0xe3c0 Claim/Result are declared in the client enum but have NO on() handler, so the
//    server never emits them: it re-pushes Info / Inlay after each action instead.)
// ADD-SAFE: 58251-58328 are a fresh range above the core max; the mirrored build 7c1bebf98598 has no
// Thiên Phú panel and never sends these -> dormant. Talent ids are derived from the captured bases;
// the stat magnitudes, fortune odds and fuse recipe are LOCAL (server/data/newer-build/thien-phu.json). The i64
// fields are written big-endian via Buffer.writeBigInt64BE. See docs/PROTOCOL-THIEN-PHU.md.
const rules = require('../../../data/newer-build/thien-phu.json');

const C_VIEW = 0xe38b,
  C_REFRESH = 0xe38d,
  C_GUESS = 0xe38f,
  C_CLAIM = 0xe393,
  C_INLAYVIEW = 0xe3bd,
  C_FORGET = 0xe3bf,
  C_WAKE = 0xe3c1,
  C_INLAY = 0xe3c3,
  C_FUSE = 0xe3d5;
const S_INFO = 0xe38c,
  S_GUESS = 0xe390,
  S_INLAY = 0xe3be,
  S_FUSE = 0xe3d8;
const FLAG_INLAY = 0x1; // Wm in the client: enables the khảm-nạm sub-panel
const ATTR_KEY = { 1: 'atk', 2: 'def', 3: 'crit', 4: 'dodge', 5: 'hp', 6: 'pp', 7: 'mp' };

function talentInfo(id) {
  const { permBase, tempBase, heOrder } = rules;
  let base, perm;
  if (id >= permBase && id < permBase + heOrder.length * rules.loaiPerHe) {
    base = permBase;
    perm = true;
  } else if (id >= tempBase && id < tempBase + heOrder.length * rules.loaiPerHe) {
    base = tempBase;
    perm = false;
  } else return null;
  const off = id - base;
  return {
    he: heOrder[Math.floor(off / rules.loaiPerHe)],
    loai: (off % rules.loaiPerHe) + 1,
    perm,
  };
}
function talentId(branch, loai, perm) {
  const i = rules.heOrder.indexOf(branch);
  if (i < 0) return 0;
  return (perm ? rules.permBase : rules.tempBase) + i * rules.loaiPerHe + (loai - 1);
}

function init(role) {
  role.thienphu ||= { talents: [], inlay: [], free: {}, curHe: rules.heOrder[0], pending: 0 };
  const thienphu = role.thienphu;
  if (!Array.isArray(thienphu.talents)) thienphu.talents = [];
  if (!Array.isArray(thienphu.inlay)) thienphu.inlay = [];
  if (!thienphu.free || typeof thienphu.free !== 'object') thienphu.free = {};
  if (thienphu.free.doan === undefined) thienphu.free.doan = rules.fortune.doanFree | 0;
  if (thienphu.free.moi === undefined) thienphu.free.moi = rules.fortune.moiFree | 0;
  if (!thienphu.curHe) thienphu.curHe = rules.heOrder[0];
  return thienphu;
}
const owns = (talentState) => talentState.talents.length > 0 || talentState.inlay.length > 0;
// Clamp to a safe 53-bit range before BigInt so display totals never throw.
const i64 = (writer, value) =>
  writer.num('writeBigInt64BE', 8, BigInt(Math.trunc(Math.max(-9e15, Math.min(9e15, value || 0)))));

module.exports = function createThienPhu({ send, save = () => {} }) {
  function stats(talentState) {
    const sums = { atk: 0, def: 0, crit: 0, dodge: 0, hp: 0, pp: 0, mp: 0 };
    for (const talent of talentState.talents) {
      const info = talentInfo(talent.id);
      if (!info) continue;
      const key = ATTR_KEY[info.he];
      if (key) sums[key] += rules.statPerTalent[key] || 0;
    }
    return sums;
  }
  function info(ws) {
    const state = init(ws.role),
      totals = stats(state);
    const tang =
      totals.atk + totals.def + totals.crit + totals.dodge + totals.hp + totals.pp + totals.mp;
    send(ws, S_INFO, (writer) => {
      writer.u8(FLAG_INLAY);
      writer
        .i32(state.free.doan | 0)
        .i32(0)
        .i32(state.free.moi | 0)
        .i32(rules.fortune.moiGia | 0)
        .i32(0)
        .u8(0);
      writer.u8(Math.min(255, state.talents.length));
      for (const talent of state.talents.slice(0, 255))
        writer.i32(talent.id).u8(talent.hot ? 1 : 0);
      i64(writer, totals.hp);
      i64(writer, totals.mp);
      i64(writer, totals.pp);
      i64(writer, totals.atk);
      i64(writer, totals.crit);
      i64(writer, totals.def);
      i64(writer, totals.dodge);
      writer.i32(0).i32(0).i32(0);
      i64(writer, tang);
    });
  }
  function inlayState(ws) {
    const state = init(ws.role);
    send(ws, S_INLAY, (writer) => {
      writer.i32(state.hoanTinh | 0).i32(state.inlay.length);
      writer.u8(Math.min(255, state.inlay.length));
      for (const inlay of state.inlay.slice(0, 255))
        writer
          .u8(inlay.he | 0)
          .i32(inlay.id | 0)
          .u8(inlay.state | 0)
          .num('writeBigInt64BE', 8, BigInt(Math.trunc(inlay.gia || 0)))
          .u32(inlay.han >>> 0)
          .i32(inlay.dong | 0)
          .i32(inlay.khi | 0)
          .i32(inlay.tang | 0);
    });
  }

  function refresh(ws) {
    const state = init(ws.role);
    const order = rules.heOrder,
      i = order.indexOf(state.curHe);
    state.curHe = order[(i + 1) % order.length];
    if (state.free.moi > 0) state.free.moi -= 1;
    save();
    info(ws);
  }
  function guess(ws) {
    const state = init(ws.role);
    const result = Math.floor(Math.random() * rules.fortune.segments);
    const perm = Math.random() * 10000 < rules.fortune.permChance;
    state.pending = talentId(state.curHe, result + 1, perm);
    if (state.free.doan > 0) state.free.doan -= 1;
    save();
    send(ws, S_GUESS, (writer) => writer.u8(result).i32(0));
  }
  function claim(ws) {
    const state = init(ws.role);
    if (state.pending) {
      if (!state.talents.some((talent) => talent.id === state.pending))
        state.talents.push({ id: state.pending, hot: false });
      state.pending = 0;
      save();
    }
    info(ws);
  }
  function forget(ws, slot) {
    const state = init(ws.role);
    if (slot >= 0 && slot < state.inlay.length) {
      state.inlay.splice(slot, 1);
      save();
    }
    inlayState(ws);
  }
  function wake(ws, slot) {
    const state = init(ws.role);
    if (slot >= 0 && slot < state.inlay.length) {
      const inlay = state.inlay[slot];
      inlay.state = inlay.state ? 0 : 1;
      save();
    }
    inlayState(ws);
  }
  function inlay(ws, id, slot) {
    const state = init(ws.role),
      info2 = talentInfo(id);
    // Inlay a talent the role owns into the given slot.
    if (info2 && state.talents.some((talent) => talent.id === id)) {
      const entry = { he: info2.he, id, state: 1, gia: 0, han: 0, dong: 0, khi: 0, tang: 0 };
      if (slot >= 0 && slot < state.inlay.length) state.inlay[slot] = entry;
      else state.inlay.push(entry);
      save();
    }
    inlayState(ws);
  }
  function moveInlay(ws, from, to) {
    const state = init(ws.role);
    if (from >= 0 && from < state.inlay.length && to >= 0 && to < state.inlay.length) {
      const tmp = state.inlay[from];
      state.inlay[from] = state.inlay[to];
      state.inlay[to] = tmp;
      save();
    }
    inlayState(ws);
  }
  function fuse(ws, ids) {
    const state = init(ws.role);
    let ok = false;
    if (ids.length >= rules.fuse.need) {
      const infos = ids.map(talentInfo);
      const branch = infos[0] && infos[0].he;
      const allSame = infos.every((x) => x && x.he === branch);
      const owned = ids.every((id) => state.talents.some((talent) => talent.id === id));
      if (allSame && owned) {
        for (const id of ids.slice(0, rules.fuse.need)) {
          const idx = state.talents.findIndex((talent) => talent.id === id);
          if (idx >= 0) state.talents.splice(idx, 1);
        }
        const loai = Math.min(rules.loaiPerHe, (infos[0].loai || 1) + 1);
        state.talents.push({ id: talentId(branch, loai, infos[0].perm), hot: false });
        ok = true;
        save();
      }
    }
    send(ws, S_FUSE, (writer) => writer.u8(ok ? 1 : 0).i32(0));
    info(ws);
  }

  function handle(ws, id, body) {
    switch (id) {
      case C_VIEW:
        if (body.length !== 0) throw Error('tp view length');
        if (ws.ready) info(ws);
        return true;
      case C_INLAYVIEW:
        if (body.length !== 0) throw Error('tp inlayview length');
        if (ws.ready) inlayState(ws);
        return true;
      case C_REFRESH:
        if (body.length !== 0) throw Error('tp refresh length');
        if (ws.ready) refresh(ws);
        return true;
      case C_GUESS:
        if (body.length !== 0) throw Error('tp guess length');
        if (ws.ready) guess(ws);
        return true;
      case C_CLAIM:
        if (body.length !== 0) throw Error('tp claim length');
        if (ws.ready) claim(ws);
        return true;
      case C_FORGET:
        if (body.length !== 1) throw Error('tp forget length');
        if (ws.ready) forget(ws, body[0]);
        return true;
      case C_WAKE:
        if (body.length !== 2) throw Error('tp wake length');
        if (ws.ready) wake(ws, body[0]);
        return true;
      case C_INLAY:
        if (!body.length) throw Error('tp inlay length');
        if (body[0] === 0) {
          if (body.length !== 8) throw Error('tp inlay length');
          if (ws.ready) inlay(ws, body.readInt32BE(1), body.readInt16BE(5));
        } else {
          if (body.length !== 3) throw Error('tp inlay length');
          if (ws.ready) moveInlay(ws, body[1], body[2]);
        }
        return true;
      case C_FUSE: {
        if (!body.length) throw Error('tp fuse length');
        const operation = body[0];
        if (body.length !== 1 + operation * 4) throw Error('tp fuse length');
        if (ws.ready) {
          const ids = [];
          for (let i = 0; i < operation; i++) ids.push(body.readInt32BE(1 + i * 4));
          fuse(ws, ids);
        }
        return true;
      }
      default:
        return false;
    }
  }
  // Dormant for the mirror: only push if the role actually has talents.
  function login(ws) {
    if (owns(init(ws.role))) info(ws);
  }

  return {
    init,
    handle,
    login,
    info,
    inlayState,
    talentId,
    talentInfo,
    packets: {
      C_VIEW,
      C_REFRESH,
      C_GUESS,
      C_CLAIM,
      C_INLAYVIEW,
      C_FORGET,
      C_WAKE,
      C_INLAY,
      C_FUSE,
      S_INFO,
      S_GUESS,
      S_INLAY,
      S_FUSE,
      sizes: {
        [C_VIEW]: 0,
        [C_REFRESH]: 0,
        [C_GUESS]: 0,
        [C_CLAIM]: 0,
        [C_INLAYVIEW]: 0,
        [C_FORGET]: 1,
        [C_WAKE]: 2,
      },
    },
  };
};
module.exports.init = init;
module.exports.talentInfo = talentInfo;
module.exports.talentId = talentId;
module.exports.packets = {
  C_VIEW,
  C_REFRESH,
  C_GUESS,
  C_CLAIM,
  C_INLAYVIEW,
  C_FORGET,
  C_WAKE,
  C_INLAY,
  C_FUSE,
  S_INFO,
  S_GUESS,
  S_INLAY,
  S_FUSE,
  sizes: {
    [C_VIEW]: 0,
    [C_REFRESH]: 0,
    [C_GUESS]: 0,
    [C_CLAIM]: 0,
    [C_INLAYVIEW]: 0,
    [C_FORGET]: 1,
    [C_WAKE]: 2,
  },
};
module.exports.rules = rules;
