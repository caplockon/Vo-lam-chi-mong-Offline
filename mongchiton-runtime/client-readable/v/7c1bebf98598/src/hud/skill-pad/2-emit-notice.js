import "./1-vlcm-pad-v.js";
import { t as kind } from "../../core/core-packets.js";
import { VALUE_100, VALUE_16, VALUE_96, W, et, kt } from "./1-vlcm-pad-v.js";
function $n(d, maxDis) {
  let g = Math.min(1, Math.max(0, (d - VALUE_16) / (VALUE_96 - VALUE_16)));
  return VALUE_100 + g * Math.max(0, maxDis - VALUE_100);
}
var VALUE_144 = 144;
var floats = new Float32Array(VALUE_144);
var floats2 = new Float32Array(VALUE_144);
for (let index = 0; index < VALUE_144; index++) {
  floats[index] = Math.cos((index * 2 * Math.PI) / VALUE_144);
  floats2[index] = Math.sin((index * 2 * Math.PI) / VALUE_144);
}
var VALUE_9231615 = 9231615;
var VALUE_7929760 = 7929760;
var VALUE_16768110 = 16768110;
var VALUE_16734800 = 16734800;
var VALUE_16765550 = 16765550;
var VALUE_7923455 = 7923455;
function J(d, f, g, height, value16734800, value03) {
  let l = height / 2;
  d.fillRect(f - l - 1, g - l - 1, height + 2, height + 2, 0, value03 * 0.5);
  d.fillRect(f - l, g - l, height, height, value16734800, value03);
}
function F(d, px, py, max, max2, k, value03, m, height) {
  for (let x = 0; x < VALUE_144; x += m) {
    J(d, px + floats[x] * max, py + floats2[x] * max2, height, k, value03);
  }
}
function Qn(d, px, py, value16727088) {
  F(d, px, py, 26, 13, value16727088, 0.95, 6, 3);
}
function vn(d, px, py, px2, py2, value16727088) {
  let m = px2 - px,
    w = py2 - py,
    distance = Math.hypot(m, w);
  if (!(distance < 150)) {
    for (let index = 0; index < 4; index++) {
      let A = (52 + index * 14) / distance;
      J(d, px + m * A, py - 18 + w * A, 3 + index, value16727088, 0.95);
    }
  }
}
function te() {
  return {
    on: false,
    cancel: false,
    kind: "",
    x: 0,
    y: 0,
    ok: false,
    moved: false,
    max: 0,
    range: 0,
    cand: null,
  };
}
function ne(d, aim, main) {
  if (!aim.on || aim.cancel || !main) {
    return;
  }
  let px = main.px,
    py = main.py;
  if (aim.kind === "jump") {
    F(d, px, py, aim.max, aim.max, VALUE_9231615, 0.45, 2, 3);
    let VALUE_167348002 = aim.ok ? (aim.moved ? VALUE_16768110 : VALUE_7929760) : VALUE_16734800,
      m = (px + aim.x) / 2,
      w = (py + aim.y) / 2 - 120;
    for (let index = 1; index < 30; index++) {
      if (index % 3 === 0) {
        continue;
      }
      let A = index / 30,
        C = (1 - A) * (1 - A),
        G = 2 * A * (1 - A),
        I = A * A;
      J(d, C * px + G * m + I * aim.x, C * (py - 20) + G * w + I * aim.y, 4, VALUE_167348002, 0.95);
    }
    for (let L = -2; L <= 2; L++) {
      let M = 20 * Math.sqrt(1 - ((L * 4) / 11) * ((L * 4) / 11));
      d.fillRect(aim.x - M, aim.y + L * 4 - 2, M * 2, 4, VALUE_167348002, 0.25);
    }
    F(d, aim.x, aim.y, 20, 11, VALUE_167348002, 0.95, 6, 3);
  } else {
    if (aim.kind === "skill") {
      F(d, px, py, aim.range, aim.range, VALUE_16765550, 0.6, aim.range > 150 ? 2 : 4, 3);
      let cand = aim.cand;
      if (cand) {
        let P = cand.px - px,
          S = cand.py - 14 - (py - 18),
          T = Math.max(2, Math.min(60, Math.round(Math.hypot(P, S) / 9)));
        for (let index = 1; index < T; index++) {
          J(d, px + (P * index) / T, py - 18 + (S * index) / T, 3, VALUE_7923455, 0.95);
        }
        F(d, cand.px, cand.py, 22, 11, VALUE_7923455, 0.95, 6, 3);
      }
    }
  }
}
var VALUE_4 = 4;
var VALUE_102 = 10;
var VALUE_8 = 8;
var VALUE_1002 = 100;
var max3 = 350;
var VALUE_1500 = 1500;
var VALUE_3000 = 3000;
var VALUE_300 = 300;
var ID_50000 = 50000;
var MODE_0 = 0;
var MODE_1 = 1;
var VALUE_42 = 4;
var REASON_3 = 3;
var VALUE_3 = 3;
var VALUE_15002 = 1500;
var VALUE_30002 = 3000;
var LABELS3 = Object.freeze({
  USER: "user",
  NO_TARGET: "none",
  DEAD: "dead",
  BLOCKED: "blocked",
  NO_MP: "mp",
  SCENE: "scene",
  SELF: "self",
  EMPTY: "empty",
  AUTO: "auto",
});
var LABELS4 = Object.freeze({
  on: "Chuỗi chiêu %: bắt đầu",
  off: "Chuỗi chiêu: đã dừng",
  needTarget: "Cần chọn mục tiêu mới có thể xuất chiêu",
  lost: "Mất mục tiêu: chuỗi chiêu dừng",
  dead: "Mục tiêu đã ngã: chuỗi chiêu dừng",
  mp: "Điểm NL không đủ: chuỗi chiêu dừng",
  empty: "Chuỗi chiêu % chưa có chiêu nào",
  auto: "Đang Tự Đánh: chuỗi chiêu dừng",
  autoOff: "Đã tắt Tự Đánh để chạy chuỗi chiêu",
});
var LABELS5 = Object.freeze({
  on: "PK: bật — đánh người chơi trong màn hình trước, tự nhảy, xoay mọi kỹ năng phím tắt",
  off: "PK: đã tắt",
  auto: "Đang Tự Đánh: PK đã tắt",
  autoOff: "Đã tắt Tự Đánh để bật PK",
});
function _n(d) {
  let def = d && d.def;
  return (
    !!def &&
    def.id !== ID_50000 &&
    (def.mode === MODE_1 || (def.mode === MODE_0 && (def.flags & VALUE_42) !== 0))
  );
}
function In(d, opt) {
  let list = [];
  for (let index = 0; index < 10; index++) {
    list.push(d(index) | 0);
  }
  for (let index = 0; index < 10; index++) {
    list.push(opt("padX" + index) | 0);
  }
  return list;
}
function rt(chain, index) {
  return chain < 3 && index < VALUE_8
    ? "padC" + (chain * VALUE_8 + index)
    : "padCE" +
        (chain < 3
          ? chain * (VALUE_102 - VALUE_8) + (index - VALUE_8)
          : 3 * (VALUE_102 - VALUE_8) + index);
}
function Sn(opt, chain) {
  return Math.max(max3, Math.max(0, opt("padCG" + chain) | 0) * 1000);
}
function Mn(item) {
  return (
    !!(item && item.def) &&
    (item.def.mode === MODE_0 || item.def.mode === MODE_1) &&
    item.def.id !== ID_50000
  );
}
function Nn(d) {
  let list = [];
  for (let g of Array.isArray(d) ? d : []) {
    let h = Number(g);
    if (
      Number.isInteger(h) &&
      h > 0 &&
      h <= 999999 &&
      !list.includes(h) &&
      list.length < VALUE_102
    ) {
      list.push(h);
    }
  }
  for (; list.length < VALUE_102;) {
    list.push(0);
  }
  return list;
}
function Tt(list, ptr, g) {
  let count = list.length;
  for (let index = 0; index < count; index++) {
    let j = (ptr + index) % count;
    if (g(list[j])) {
      return j;
    }
  }
  return -1;
}
function Ct(list, nowMs, g) {
  let map = list
      .map((item, index) => index)
      .sort((left, right) => list[left].sentAt - list[right].sentAt || left - right),
    grps = [];
  for (let k of map) {
    let l = list[k];
    if (!(l.grp && grps.includes(l.grp))) {
      if (g(l)) {
        return k;
      }
      if (l.grp && l.def.cdOwn > 0 && nowMs < l.cdEnd && nowMs >= l.sentAt + l.def.cdOwn) {
        grps.push(l.grp);
      }
    }
  }
  return -1;
}
function emitNotice(d) {
  let { game, scene, bus, combat } = d,
    notice = d.notice || ((text, type = 1) => bus.emit("notice", { type: type, text: text })),
    P = d.full === true,
    a0 = P ? "pkfull" : "pkchain",
    LABELS = P ? { ...LABELS4, ...LABELS5 } : LABELS4,
    state = {
      on: false,
      chain: 0,
      ptr: 0,
      rounds: 0,
      casts: 0,
      last: 0,
      reason: "",
      nextAt: 0,
      waitUntil: 0,
    },
    record = { k: null, at: 0, cdEnd: 0, heard: -1 },
    list = [],
    indexs = [],
    record2 = { on: false, chain: 0, reason: "" },
    record3 = { chain: 0, slot: 0, id: 0 },
    target = null,
    target2 = null,
    record4 = { n: 0, at: 0, restUntil: 0 },
    heard = -1,
    getHeard = () => game.nowMs || 0,
    ad = () => game.skillBar || null,
    ae = () => (game.skills && game.skills.model ? game.skills.model.mp : 0);
  function getChain() {
    let aA = d.opt("padChain") | 0;
    return aA >= 0 && aA < VALUE_4 ? aA : 0;
  }
  state.chain = getChain();
  function ids(chain) {
    let list = [];
    for (let index = 0; index < VALUE_102; index++) {
      list.push(d.opt(rt(chain, index)) | 0);
    }
    return list;
  }
  let ah = (aA) => {
    let aB = ad() && ad().bar ? ad().bar[aA] : null;
    return aB && aB.known ? aB.known.def.id : 0;
  };
  function ai(chain) {
    list.length = 0;
    indexs.length = 0;
    let aB = ad();
    if (!aB || typeof aB.known != "function") {
      return list;
    }
    if (P) {
      let aC = In(ah, d.opt);
      for (let index = 0; index < aC.length; index++) {
        let aE = aC[index] > 0 ? aB.known(aC[index]) : null;
        if (_n(aE) && !list.includes(aE)) {
          list.push(aE);
          indexs.push(index);
        }
      }
      return list;
    }
    for (let index = 0; index < VALUE_102; index++) {
      let id = d.opt(rt(chain, index)) | 0,
        item = id > 0 ? aB.known(id) : null;
      if (Mn(item)) {
        list.push(item);
        indexs.push(index);
      }
    }
    return list;
  }
  function aj() {
    record2.on = state.on;
    record2.chain = state.chain;
    record2.reason = state.reason;
    bus.emit(a0 + ":state", record2);
  }
  function ak(main, aB, aC) {
    let aD = Math.max(aC.def.range, 1) * 25,
      aE = aB.px - main.px,
      aF = aB.py - main.py;
    return aE * aE + aF * aF <= aD * aD;
  }
  function al() {
    let target = scene.target,
      aB = !!target && !target.dead && game.canAttack(target) && !et(game, target);
    if (aB && target.kind === kind && (target !== target2 || W(scene, target))) {
      return target;
    }
    let aC = kt(scene, game);
    return aC && (aC.kind === kind || !aB || (target === target2 && !W(scene, target)))
      ? aC
      : aB
        ? target
        : null;
  }
  function am(heard, main, target) {
    let jump = game.jump;
    if (typeof d.jump != "function" || !jump || !jump.state || target.kind !== kind) {
      return;
    }
    if (record4.n > 0 && heard - record4.at > VALUE_15002) {
      record4.n = 0;
      record4.restUntil = record4.at + VALUE_30002;
    }
    let state = jump.state;
    if (
      heard < record4.restUntil ||
      !game.canAct ||
      !state.permit ||
      (!state.free && state.pp < (jump.cost || 0))
    ) {
      return;
    }
    if (typeof jump.isFlying == "function" && jump.isFlying(main)) {
      let flight =
        jump.flights && typeof jump.flights.get == "function"
          ? jump.flights.get(main.id)
          : undefined;
      if (
        record4.n > 0 &&
        record4.n < VALUE_3 &&
        state.second &&
        flight &&
        !flight.second &&
        jump.progress(main, heard) >= 0.5 &&
        d.jump()
      ) {
        record4.n++;
        record4.at = heard;
      }
      return;
    }
    let aF = ad();
    if (!(
      combat.busy(main) ||
      (aF && typeof aF.pending == "function" && aF.pending()) ||
      ax(heard)
    )) {
      if (record4.n >= VALUE_3) {
        record4.n = 0;
        record4.restUntil = heard + VALUE_30002;
        return;
      }
      if (d.jump()) {
        record4.n++;
        record4.at = heard;
      } else {
        record4.n = 0;
        record4.restUntil = heard + VALUE_30002;
      }
    }
  }
  function ao() {
    let target = scene.target;
    if (target && !target.dead && game.canAttack(target)) {
      return target;
    }
    if (P) {
      return al();
    }
    let aB =
      game.hitSkill && typeof game.hitSkill.reachPx == "function" ? game.hitSkill.reachPx() : 75;
    return typeof combat.pick == "function" ? combat.pick(aB) : null;
  }
  function ap(reason, aB) {
    return state.on
      ? ((state.on = false), (state.reason = reason), aB && notice(aB), aj(), true)
      : false;
  }
  function start(chain) {
    if (Number.isInteger(chain) && chain >= 0 && chain < VALUE_4 && chain !== state.chain) {
      select(chain);
    }
    if (!scene.main || !game.canAct) {
      return false;
    }
    if (!P && ai(state.chain).length === 0) {
      bus.emit(a0 + ":open", { chain: state.chain });
      return false;
    }
    if (P && typeof d.askAllies == "function") {
      d.askAllies();
    }
    let target3 = ao();
    if (!target3 && !P) {
      let target = scene.target,
        aF = target && typeof game.noHitReason == "function" ? game.noHitReason(target) : "";
      notice(aF || LABELS.needTarget, aF ? 1 : 5);
      return false;
    }
    let aC = P && !!target3 && scene.target !== target3;
    if (target3 && scene.target !== target3) {
      game.setTarget(target3);
    }
    let auto = game.auto;
    heard = -1;
    if (auto && auto.state && auto.state.isStart && typeof auto.stop == "function") {
      auto.stop();
      heard = getHeard();
      notice(LABELS.autoOff);
    }
    state.on = true;
    state.reason = "";
    target = target3;
    state.ptr = 0;
    state.rounds = 0;
    state.casts = 0;
    state.last = 0;
    state.nextAt = 0;
    state.waitUntil = 0;
    record.k = null;
    target2 = aC ? target3 : null;
    record4.n = 0;
    record4.restUntil = 0;
    notice(P ? LABELS.on : LABELS.on.replace("%", String(state.chain + 1)));
    aj();
    update(getHeard());
    return true;
  }
  function select(chain) {
    return !Number.isInteger(chain) || chain < 0 || chain >= VALUE_4
      ? false
      : (chain !== getChain() && d.setOpt("padChain", chain),
        (state.chain = chain),
        (state.ptr = 0),
        aj(),
        true);
  }
  function set(chain, aB) {
    if (!Number.isInteger(chain) || chain < 0 || chain >= VALUE_4) {
      return false;
    }
    let aC = Nn(aB),
      aD = ids(chain);
    for (let index = 0; index < VALUE_102; index++) {
      if (aC[index] !== aD[index]) {
        d.setOpt(rt(chain, index), aC[index]);
      }
    }
    if (chain === state.chain) {
      state.ptr = 0;
    }
    aj();
    return true;
  }
  function au(aA, nowMs, main, aD, steering) {
    if (nowMs < aA.cdEnd || nowMs - aA.sentAt < VALUE_300 || aA.mpCost > ae()) {
      return false;
    }
    let aF = aA.def.mode === MODE_1 || (aA.def.mode === MODE_0 && (aA.def.flags & VALUE_42) !== 0);
    return !(steering && aF && aD && !ak(main, aD, aA));
  }
  let record5 = { nowMs: 0, main: null, t: null, steering: false },
    aw = (aA) => au(aA, record5.nowMs, record5.main, record5.t, record5.steering);
  function ax(heard) {
    let aB = record.k;
    if (aB === null) {
      return false;
    }
    let sentAt = aB.sentAt >= record.at ? aB.sentAt : -1;
    if (sentAt < 0) {
      if (heard - record.at > VALUE_1500) {
        record.k = null;
        return false;
      }
      let aD = ad();
      return aD && typeof aD.pending == "function" && aD.pending()
        ? true
        : ((record.k = null), false);
    }
    return aB.cdEnd !== record.cdEnd || record.heard >= sentAt || heard - sentAt > VALUE_1500
      ? ((record.k = null), false)
      : true;
  }
  function update(heard2) {
    if (!state.on || heard2 < state.nextAt) {
      return;
    }
    state.nextAt = heard2 + VALUE_1002;
    let main = scene.main;
    if (!main || main.dead) {
      ap(LABELS3.SELF, "");
      return;
    }
    let auto = game.auto;
    if (auto && auto.state && auto.state.isStart) {
      if (heard >= 0 && heard2 - heard < VALUE_3000) {
        return;
      }
      ap(LABELS3.AUTO, LABELS.auto);
      return;
    }
    heard = -1;
    let target3 = scene.target;
    if (P) {
      target3 = al();
      if (!target3) {
        return;
      }
      if (target3 !== scene.target) {
        target2 = target3;
        game.setTarget(target3);
      }
    }
    if (!target3) {
      if (target !== null && target.dead) {
        ap(LABELS3.DEAD, LABELS.dead);
      } else {
        ap(LABELS3.NO_TARGET, LABELS.lost);
      }
      target = null;
      return;
    }
    target = target3;
    if (target3.dead) {
      ap(LABELS3.DEAD, LABELS.dead);
      return;
    }
    if (!game.canAttack(target3)) {
      let aH = typeof game.noHitReason == "function" ? game.noHitReason(target3) : "";
      ap(aH ? LABELS3.BLOCKED : LABELS3.NO_TARGET, aH || LABELS.lost);
      return;
    }
    if (ai(state.chain).length === 0 && !P) {
      ap(LABELS3.EMPTY, LABELS.empty.replace("%", String(state.chain + 1)));
      return;
    }
    let aE = ae();
    if (!P && list.every((item) => item.mpCost > aE)) {
      ap(LABELS3.NO_MP, LABELS.mp);
      return;
    }
    if (P) {
      am(heard2, main, target3);
    }
    let aF = ad();
    if (
      !game.canAct ||
      combat.busy(main) ||
      (aF && typeof aF.pending == "function" && aF.pending()) ||
      heard2 < state.waitUntil ||
      ax(heard2)
    ) {
      return;
    }
    if (state.ptr >= list.length) {
      state.ptr = 0;
    }
    record5.nowMs = heard2;
    record5.main = main;
    record5.t = target3;
    record5.steering = d.steering();
    let aG = P ? Ct(list, heard2, aw) : Tt(list, state.ptr, aw);
    if (aG >= 0) {
      let aI = list[aG],
        cdEnd = aI.cdEnd;
      if (combat.castKnown(aI, target3, -1)) {
        if (aG + 1 >= list.length) {
          state.rounds++;
        }
        state.ptr = (aG + 1) % list.length;
        state.casts++;
        state.last = aI.def.id;
        state.waitUntil = heard2 + (P ? max3 : Sn(d.opt, state.chain));
        record.k = aI;
        record.at = heard2;
        record.cdEnd = cdEnd;
        record3.chain = state.chain;
        record3.slot = indexs[aG];
        record3.id = aI.def.id;
        bus.emit(a0 + ":cast", record3);
      }
      return;
    }
    if (
      (P || d.opt("padChainBasic") === 1) &&
      !game.autoAttack &&
      game.hitSkill &&
      !(typeof game.hitSkill.cooling == "function" && game.hitSkill.cooling())
    ) {
      combat.attack(target3, true);
    }
  }
  function nextSlot(nowMs) {
    let main = scene.main,
      target = scene.target;
    if (!state.on || !main || !target || ai(state.chain).length === 0) {
      return -1;
    }
    record5.nowMs = nowMs;
    record5.main = main;
    record5.t = target;
    record5.steering = d.steering();
    let aD = P ? Ct(list, nowMs, aw) : Tt(list, state.ptr < list.length ? state.ptr : 0, aw);
    return aD >= 0 ? indexs[aD] : -1;
  }
  bus.on("scene:enter", () => ap(LABELS3.SCENE, ""));
  bus.on("combat:swing", (payload) => {
    if (record.k !== null && payload && game.self && payload.attackerId === game.self.id) {
      record.heard = getHeard();
    }
  });
  bus.on("skill:fail", (payload) => {
    if (record.k !== null) {
      record.heard = getHeard();
    }
    if (
      state.on &&
      !P &&
      payload &&
      payload.reason === REASON_3 &&
      list.some((item) => item.def.id === payload.id)
    ) {
      ap(LABELS3.NO_MP, LABELS.mp);
    }
  });
  bus.on(a0 + ":toggle", (aA) => {
    let chain = aA && Number.isInteger(aA.chain) ? aA.chain : -1;
    if (state.on && (chain < 0 || chain === state.chain)) {
      ap(LABELS3.USER, LABELS.off);
    } else {
      start(chain >= 0 ? chain : undefined);
    }
  });
  bus.on("settings:changed", (payload) => {
    if (!P) {
      if (payload && payload.key === "padChain") {
        let chain = getChain();
        if (chain !== state.chain) {
          state.chain = chain;
          state.ptr = 0;
          aj();
        }
      } else {
        if (
          payload &&
          typeof payload.key == "string" &&
          payload.key.startsWith("padC") &&
          payload.key !== "padChainBasic"
        ) {
          aj();
        }
      }
    }
  });
  return {
    state: state,
    ids: ids,
    set: set,
    select: select,
    start: start,
    stop: () => ap(LABELS3.USER, LABELS.off),
    toggle(aA) {
      bus.emit(a0 + ":toggle", { chain: Number.isInteger(aA) ? aA : -1 });
      return state.on;
    },
    update: update,
    nextSlot: nextSlot,
    learned(aA) {
      return ai(Number.isInteger(aA) ? aA : state.chain).map((item) => item.def.id);
    },
  };
}
export { $n, Mn, Qn, VALUE_102, VALUE_4, emitNotice, ne, rt, te, vn };
