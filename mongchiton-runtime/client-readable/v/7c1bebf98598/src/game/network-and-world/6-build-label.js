import "./5-emit-notice.js";
import { b as def, d as e } from "../../settings/settings-store.js";
import {
  B as g,
  C as VALUE_640,
  E as j,
  H as m,
  I as n,
  J as VALUE_44,
  K as VALUE_104,
  L as q,
  N as emitNotice,
  O as s,
  b as x,
  f as B,
  g as VALUE_5,
  h as D,
  i as E,
  j as VALUE_105,
  k as G,
  l as H,
  m as I,
  o as K,
  p as L,
  q as M,
  r as O,
  s as P,
  t as Q,
  u as R,
  w as T,
  y as VALUE_520,
  z as VALUE_16,
} from "../../hud/skill-pad.js";
import { j as VALUE_502 } from "../../rendering/texture-atlas.js";
import { e as VL_RAW } from "../../ui-kit/ui-scale.js";
import { d as ay, e as az, g as emitHudButton } from "../../hud/hud-frame.js";
import { t as kind } from "../../core/core-packets.js";
import { x as getSrc3 } from "../../core/environment.js";
import { VALUE_15 } from "./2-network-and-world.js";
import { aa, buildIco, emitNotice2 } from "./3-emit-notice.js";
import { buildBtn } from "./4-build-btn.js";
import {
  AN_HIEN_O_KY_NANG,
  Ai,
  BO_KHOA_MUC_TIEU,
  BUFF,
  CHAT_NHANH,
  CHE_DO_PK_AN_GIAO_DIEN,
  CHIEU_THU,
  CHON_NHANH_MUC_TIEU,
  CHUA_HOC_VO_CONG_HO_TRO_NAO,
  CHUOI_CHIEU,
  CHUYEN_TRANG_GIAO_DIEN,
  CUOI_NGUA,
  DA_KHOA_MUC_TIEU,
  Ea,
  HANH_DONG,
  HANH_TRANG,
  HUY,
  KHINH_CONG,
  KHOA_MUC_TIEU,
  KHONG_CO_CHO_DAP,
  KHONG_CO_MUC_TIEU_O_PHIA_DO,
  LABELS5,
  MOI_CHUC_NANG,
  Ma,
  NGOI_THIEN,
  NHAT_NHANH,
  NUMBERS,
  NetworkAndWorld2,
  PHAN_CONG,
  PHI_CAP_TOI,
  PHI_CAP_TRUYEN_THU,
  PK_TU_DANH_MOI_KY_NANG_PHIM_TAT,
  Pa,
  QUAY_LAI_MAN_CHOI,
  TAN_CONG,
  TRANG,
  TRANG_CHIEU,
  TRO_CHIEN,
  TU_DANH,
  VALUE_100,
  VALUE_10002,
  VALUE_14,
  VALUE_15003,
  VALUE_20,
  VALUE_220,
  VALUE_2500,
  VALUE_2502,
  VALUE_3311,
  VALUE_3312,
  VALUE_3315,
  VALUE_3318,
  VALUE_350,
  VALUE_40,
  VALUE_4003,
  VALUE_450,
  VALUE_50001,
  VALUE_60002,
  VALUE_60003,
  VALUE_700,
  VALUE_9000,
  Wc,
  Yc,
  bi,
  emitNotice3,
  getSrc,
  href,
  href2,
  jc,
  max,
  mc,
  src,
  src2,
  src3,
  src4,
  src5,
  src6,
  src7,
  src8,
  src9,
  text7,
  text8,
  yi,
} from "./5-emit-notice.js";
function buildLabel2(b8) {
  let { doc, win, ui: bd, game, scene, bus, keys } = b8,
    scale = b8.scale || (() => 1),
    storage = b8.storage || null,
    documentElement = doc.documentElement,
    bq = (fourth, event, index) => {
      if (typeof b8.menu == "function") {
        b8.menu(fourth, event, index);
      }
    },
    record = {
      padMove: 0,
      padStick: 0,
      padJump: 14,
      padHold: 1,
      padHand: 0,
      padPreset: 0,
      padPkAfk: 0,
      padPkPath: 1,
      padPkLock: 1,
      mobText: 100,
      mobFocus: 0,
      mobAutoHide: 1,
      mobHideTask: 0,
      mobHideEvents: 1,
      mobHideChat: 0,
      mobHideMap: 0,
      mobHideInfo: 0,
      mobHideTeam: 0,
      padPage: 0,
      padPot0: 0,
      padPot1: 0,
      padPot2: 0,
      mobZoom: def,
    };
  for (let index = 0; index < 10; index++) {
    record["padX" + index] = 0;
  }
  for (let index = 0; index < VALUE_44; index++) {
    for (let index2 = 0; index2 < VALUE_104; index2++) {
      record[q(index, index2)] = 0;
    }
    record["padCG" + index] = 0;
    record["padCU" + index] = 4;
  }
  record.padCP = 3;
  record.padChain = 0;
  record.padChainBasic = 1;
  function opt(eU) {
    let settings = game.settings,
      setting = settings && typeof settings.get == "function" ? settings.get(eU) : undefined;
    return typeof setting == "number" ? setting : record[eU];
  }
  function setOpt(eU, eV) {
    record[eU] = eV;
    let settings = game.settings;
    if (!(settings && typeof settings.set == "function" && settings.set(eU, eV))) {
      e5();
    }
  }
  let account = "",
    id = 0,
    bz = O(storage, account, id),
    bA = 1,
    editing = false,
    record2 = null,
    bD = null,
    bE = () => Math.min(bz.presets.length - 1, Math.max(0, opt("padPreset"))),
    bF = () => (record2 !== null ? record2.ctl : bz.presets[bE()]),
    bG = () => bz.blocks[bE()],
    save = () =>
      record2 !== null
        ? bD !== null && typeof bD.save == "function"
          ? bD.save() !== false
          : false
        : P(storage, account, bz, id),
    flip = () => opt("padHand") === 1,
    page = () => Math.min(3, Math.max(0, opt("padPage") | 0)),
    bK = Array.from({ length: 10 }, (eU, eV) => "padX" + eV),
    bL = bK.map(() => ({ known: null }));
  function bM(index) {
    let eV = K(page(), index),
      skillBar = game.skillBar;
    if (eV.bar >= 0) {
      return (skillBar && skillBar.bar && skillBar.bar[eV.bar]) || null;
    }
    let id = opt(bK[eV.extra]),
      known = id > 0 && skillBar && typeof skillBar.known == "function" ? skillBar.known(id) : null;
    if (!known) {
      return null;
    }
    let eZ = bL[eV.extra];
    eZ.known = known;
    return eZ;
  }
  function use(index) {
    let eV = K(page(), index),
      skillBar = game.skillBar;
    if (skillBar) {
      if (eV.bar >= 0) {
        skillBar.use(eV.bar);
      } else {
        let eX = bM(index);
        if (eX && eX.known) {
          skillBar.cast(eX.known);
        }
      }
    }
  }
  function getNum(className, attribute) {
    let element = doc.createElement("div");
    element.className = className;
    if (attribute) {
      element.setAttribute("role", "button");
      element.setAttribute("aria-label", attribute);
    }
    return element;
  }
  function bP(documentElement, eV, eW) {
    if (typeof documentElement.style.setProperty == "function") {
      documentElement.style.setProperty(eV, eW);
    } else {
      documentElement.style[eV] = eW;
    }
  }
  function bQ(num, id) {
    return typeof num.hasPointerCapture != "function" || num.hasPointerCapture(id);
  }
  function bR(currentTarget, pointerId) {
    if (typeof currentTarget.setPointerCapture == "function") {
      try {
        currentTarget.setPointerCapture(pointerId);
      } catch {}
    }
  }
  function bS(event) {
    if (typeof event.preventDefault == "function") {
      event.preventDefault();
    }
  }
  let bT = () => {
    let eU = scale();
    return eU > 0 ? eU : 1;
  };
  function bU(currentTarget, event) {
    let rect = currentTarget.getBoundingClientRect(),
      eX = VALUE_14 / bT();
    return (
      event.clientX >= rect.left - eX &&
      event.clientX <= rect.left + rect.width + eX &&
      event.clientY >= rect.top - eX &&
      event.clientY <= rect.top + rect.height + eX
    );
  }
  let record3 = { kind: "" };
  function emitPadAct(kind) {
    record3.kind = kind;
    bus.emit("pad:act", record3);
  }
  function notice(text, type = 1) {
    bus.emit("notice", { type: type, text: text });
  }
  let num = getNum("vl-pad hidden"),
    num2 = getNum("vl-stick hidden " + VL_RAW),
    num3 = getNum("vl-pad-cancel");
  num3.textContent = HUY;
  let ctl = {},
    list = [];
  function buildCtl(id, eV, eW, src) {
    let num2 = getNum("vl-ctl " + eV + "\x20" + VL_RAW, eW),
      record = {
        id: id,
        el: num2,
        img: null,
        cd: null,
        num: null,
        lbl: null,
        icon: 0,
        step: 0,
        code: 0,
        far: false,
        queued: false,
        empty: false,
        skill: 0,
        item: 0,
        count: -1,
        level: -1,
        pic: src === undefined ? 0 : src,
        tap: null,
        pin: false,
        dot: null,
        dotOn: false,
      };
    if (typeof src == "string" && !src.includes("/")) {
      let ico = buildIco(doc, src);
      if (ico !== null) {
        num2.append(ico);
      }
    } else {
      if (src !== undefined) {
        record.img = doc.createElement("img");
        record.img.className = "vl-ctl-ico";
        record.img.alt = "";
        record.img.draggable = false;
        if (typeof src == "string") {
          record.img.src = src;
          record.img.classList.add("is-art");
        } else {
          if (src > 0) {
            record.icon = src;
            record.img.src = getSrc(src);
          }
        }
        num2.append(record.img);
      }
    }
    if (yi[id]) {
      record.lbl = getNum("vl-ctl-lbl");
      record.lbl.textContent = yi[id];
      num2.append(record.lbl);
    }
    ctl[id] = record;
    num.append(num2);
    return record;
  }
  let ctl2 = buildCtl("joy", "vl-joy"),
    num4 = getNum("vl-stick-knob");
  ctl2.el.append(num4);
  let c6 = 0;
  bus.on("zhenqi", (payload) => {
    let eV = payload ? az(payload.now, payload.max) : 0;
    if (eV > 0 && eV !== c6) {
      c6 = eV;
      num4.style.backgroundImage = 'url("' + getSrc3(ay + "?frame=" + eV) + "\x22)";
    }
  });
  let record4 = { stopAt: -1000000000, wait: false, dx: 0, dy: 0 },
    stick = new NetworkAndWorld2({
      scale: scale,
      setKeys(dx, dy) {
        if (typeof game.setKeys != "function") {
          return;
        }
        let nowMs = game.nowMs || 0;
        if (dx === 0 && dy === 0) {
          record4.wait = false;
          if (game.keyWalking === true) {
            record4.stopAt = nowMs;
          }
          game.setKeys(0, 0);
        } else {
          if (nowMs - record4.stopAt < VALUE_502) {
            record4.wait = true;
            record4.dx = dx;
            record4.dy = dy;
          } else {
            record4.wait = false;
            game.setKeys(dx, dy);
          }
        }
      },
      setVector(steerX, steerY) {
        if (typeof game.setSteer == "function") {
          game.setSteer(steerX, steerY);
        }
      },
    }),
    record5 = { x: 0, y: 0 },
    nowMs = 0,
    cd = 0,
    cg = 0,
    ch = 0,
    cj = 0;
  function buildActive() {
    let active = stick.active;
    ctl2.el.classList.toggle("is-active", active);
    let eV = active ? Math.round(stick.cx - record5.x) : 0,
      eW = active ? Math.round(stick.cy - record5.y) : 0,
      eX = active ? Math.round(stick.vx) : 0,
      eY = active ? Math.round(stick.vy) : 0;
    if (eV !== ch || eW !== cj) {
      ch = eV;
      cj = eW;
      ctl2.el.style.transform = eV === 0 && eW === 0 ? "" : "translate(" + eV + "px, " + eW + "px)";
    }
    if (eX !== cd || eY !== cg) {
      cd = eX;
      cg = eY;
      num4.style.transform = eX === 0 && eY === 0 ? "" : "translate(" + eX + "px, " + eY + "px)";
    }
  }
  function cm(clientX, left, eW) {
    return clientX < left ? left : clientX > eW ? eW : clientX;
  }
  let cp = () => (game.jump && typeof game.jump.jumpToward == "function" ? game.jump : null),
    cq = () => {
      let eU = cp();
      return eU !== null && eU.state && eU.state.mode === true;
    },
    cu = () => cq() && e();
  function cv(event) {
    if (editing) {
      if (event.currentTarget === ctl2.el) {
        panels.editStart(ctl2, event);
      }
      return;
    }
    if (
      stick.active &&
      (event.pointerId === stick.id || (!bQ(num2, stick.id) && !bQ(ctl2.el, stick.id)))
    ) {
      eP();
    }
    if (stick.active || (event.button !== undefined && event.button !== 0)) {
      return;
    }
    bS(event);
    bR(event.currentTarget || num2, event.pointerId);
    ctl2.el.style.transform = "";
    ch = cj = 0;
    let rect = num2.getBoundingClientRect(),
      rect2 = ctl2.el.getBoundingClientRect(),
      eX = rect2.width / 2;
    record5.x = rect2.left + eX;
    record5.y = rect2.top + eX;
    let eY = opt("padStick") === 0 && rect.width > 0 && rect.height > 0,
      x = eY ? cm(event.clientX, rect.left, rect.left + rect.width) : record5.x,
      y = eY ? cm(event.clientY, rect.top, rect.top + rect.height) : record5.y,
      f1 = eY
        ? { x0: rect.left, y0: rect.top, x1: rect.left + rect.width, y1: rect.top + rect.height }
        : { x0: record5.x, y0: record5.y, x1: record5.x, y1: record5.y };
    if (keys.pointer && typeof keys.pointer.release == "function") {
      keys.pointer.release();
    }
    nowMs = game.nowMs || 0;
    stick.aimOnly = record2 !== null && cu();
    record6.lands = false;
    stick.start(event.pointerId, event.clientX, event.clientY, x, y, f1);
    game.stickHeld = stick.steering;
    eH = -1;
    buildActive();
  }
  function cw(event) {
    if (editing) {
      panels.editMove(event);
      return;
    }
    if (stick.move(event.pointerId, event.clientX, event.clientY)) {
      game.stickHeld = stick.steering;
      buildActive();
      if (stick.aimOnly) {
        cY();
      }
    }
  }
  let event = {
    button: 0,
    pointerType: "touch",
    pointerId: 0,
    isPrimary: true,
    clientX: 0,
    clientY: 0,
    shiftKey: false,
    ctrlKey: false,
    target: null,
  };
  function cy(event2, eV) {
    if (editing) {
      panels.editEnd(event2);
      return;
    }
    if (event2.pointerId !== stick.id) {
      return;
    }
    if (stick.aimOnly) {
      let pushed = stick.pushed;
      stick.end(event2.pointerId);
      stick.aimOnly = false;
      game.stickHeld = false;
      buildActive();
      if (aim.on && record6.fn === cT) {
        buildShow2();
      }
      if (!eV && cu()) {
        cX(pushed);
      }
      return;
    }
    let eW = !eV && !stick.pushed && (game.nowMs || 0) - nowMs <= VALUE_220,
      pushed = stick.pushed;
    stick.end(event2.pointerId);
    game.stickHeld = false;
    nowMs3 = -1;
    buildActive();
    if (pushed && !eV) {
      combat.stickReleased();
    }
    if (eW && keys.pointer && typeof keys.pointer.down == "function") {
      event.pointerId = event2.pointerId;
      event.clientX = event2.clientX;
      event.clientY = event2.clientY;
      let jump = game.jump;
      if (jump && typeof jump.noteDown == "function") {
        jump.noteDown(false);
      }
      keys.pointer.down(event);
      keys.pointer.up(event);
      if (jump && typeof jump.release == "function") {
        jump.release();
      }
    }
  }
  for (let eU of [num2, ctl2.el]) {
    eU.addEventListener("pointerdown", cv);
    eU.addEventListener("pointermove", cw);
    eU.addEventListener("pointerup", (event) => cy(event, false));
    eU.addEventListener("pointercancel", (event) => cy(event, true));
    eU.addEventListener("lostpointercapture", (event) => editing || cy(event, true));
  }
  function cz() {
    if (stick.steering && game.keyWalking) {
      game.keyWalking = false;
      nowMs3 = game.nowMs || 0;
      eJ = -1;
      eK = false;
    }
  }
  if (keys.pointer) {
    keys.pointer.steering = () => stick.steering && !cu();
    keys.pointer.stickHeld = () => stick.active;
    keys.pointer.beforeInteract = cz;
  }
  let combat = emitNotice2({
      game: game,
      scene: scene,
      bus: bus,
      steering: () => stick.steering,
      steerX: () => (stick.steering ? stick.ux : 0),
      steerY: () => (stick.steering ? stick.uy : 0),
      pause: cz,
      holdOn: () => opt("padHold") === 1,
      entry: bM,
      use: use,
      driving: () => (chain !== null && chain.state.on) || (cC !== null && cC.state.on),
      flash: () => (record2 !== null ? { lock: lock } : null),
    }),
    chain = null,
    cC = null,
    aim = m(),
    record6 = { fn: null, dx: 0, dy: 0, d: 0, tx: 0, ty: 0, lands: false },
    record7 = { x: 0, y: 0, ok: false, moved: false, lands: false },
    cG = false;
  function buildShow() {
    aim.on = true;
    aim.cancel = false;
    cG = false;
    num3.classList.add("is-show");
    emitPadAct("aim");
  }
  function buildShow2() {
    aim.on = false;
    aim.cancel = false;
    aim.cand = null;
    record6.fn = null;
    cG = false;
    num3.classList.remove("is-show", "is-hot");
  }
  function cJ(event) {
    let rect = num3.getBoundingClientRect(),
      eX = rect.width / 2 + 10 / bT();
    return (
      Math.hypot(
        event.clientX - (rect.left + rect.width / 2),
        event.clientY - (rect.top + rect.height / 2),
      ) <= eX
    );
  }
  let list2 = [];
  function cL(ctl, h) {
    ctl.h = h;
    buildDown(ctl.el, ctl, h);
  }
  function buildDown(currentTarget, ctl, h) {
    let pointerId = -1,
      eZ = 0,
      f0 = 0,
      f1 = false,
      record = { at: -1, fired: false, run: () => h.hold() };
    if (currentTarget === ctl.el) {
      ctl.tap = h.tap || null;
    }
    currentTarget.addEventListener("pointerdown", (event) => {
      if (editing) {
        panels.editStart(ctl, event);
        return;
      }
      if (pointerId !== -1 || (event.button !== undefined && event.button !== 0)) {
        return;
      }
      pointerId = event.pointerId;
      bR(currentTarget, pointerId);
      bS(event);
      let rect = currentTarget.getBoundingClientRect();
      eZ = rect.left + rect.width / 2;
      f0 = rect.top + rect.height / 2;
      f1 = false;
      currentTarget.classList.add("is-down");
      record.fired = false;
      if (h.hold) {
        record.at = game.nowMs || 0;
        list2.push(record);
      }
      if (h.down) {
        h.down(event);
      }
    });
    currentTarget.addEventListener("pointermove", (event) => {
      if (editing) {
        panels.editMove(event);
        return;
      }
      if (event.pointerId !== pointerId) {
        return;
      }
      let dx = event.clientX - eZ,
        dy = event.clientY - f0,
        f7 = Math.hypot(dx, dy) * bT();
      if (record.at >= 0 && f7 > VALUE_16) {
        record.at = -1;
      }
      if (!!h.aim && (!f1 && f7 > VALUE_16 && ((f1 = true), buildShow()), f1)) {
        let f8 = cJ(event);
        aim.cancel = f8 || (h.centerCancel === true && f7 <= VALUE_16);
        if (f8 !== cG) {
          cG = f8;
          num3.classList.toggle("is-hot", cG);
        }
        record6.fn = h.aim;
        record6.dx = dx;
        record6.dy = dy;
        record6.d = f7;
        h.aim(dx, dy, f7);
      }
    });
    let buildDown = (event, f5) => {
      if (editing) {
        panels.editEnd(event);
        return;
      }
      if (event.pointerId !== pointerId) {
        return;
      }
      pointerId = -1;
      currentTarget.classList.remove("is-down");
      let f6 = f1,
        f7 = f5 || aim.cancel;
      f1 = false;
      record.at = -1;
      if (h.up) {
        h.up(event);
      }
      if (f6) {
        if (!f7 && h.release) {
          h.release();
        }
        buildShow2();
      } else {
        if (!f5 && !record.fired && h.tap && (h.aim || bU(currentTarget, event))) {
          h.tap(event);
        }
      }
    };
    currentTarget.addEventListener("pointerup", (event) => buildDown(event, false));
    currentTarget.addEventListener("pointercancel", (event) => buildDown(event, true));
    list.push(() => {
      record.at = -1;
      if (pointerId !== -1) {
        pointerId = -1;
        currentTarget.classList.remove("is-down");
        if (f1) {
          f1 = false;
          buildShow2();
        }
        if (h.up) {
          h.up(null);
        }
      }
    });
  }
  cL(buildCtl("attack", "vl-ctl-attack", TAN_CONG, src), {
    down() {
      emitPadAct("attack");
      combat.attackDown();
    },
    up: () => combat.attackUp(),
  });
  let record8 = { x: 0, y: 0 },
    cO = (eV) => {
      game.tayDi++;
      try {
        eV();
      } finally {
        game.tayDi--;
      }
    },
    ctl3 = buildCtl("jump", "vl-ctl-jump", KHINH_CONG, src2),
    num5 = getNum("vl-ctl-pp");
  ctl3.el.append(num5);
  let cR = () => Math.min(1, (Math.hypot(stick.vx, stick.vy) * bT()) / VALUE_40) * max;
  function cS(dx, dy, eX) {
    let eY = cp();
    if (eY !== null) {
      cU(dx, dy, j(eX, eY.maxDis), eY.maxDis);
    }
  }
  function cT(dx, dy, eX) {
    cU(dx, dy, Math.min(1, eX / VALUE_40) * max, max);
  }
  function cU(dx, dy, eX, max) {
    let eZ = cp(),
      main = scene.main,
      distance = Math.hypot(dx, dy);
    if (!(eZ === null || !main || !(distance > 0))) {
      record6.tx = main.tx + Math.round(((dx / distance) * eX) / 25);
      record6.ty = main.ty + Math.round(((dy / distance) * eX) / 25);
      eZ.preview(record6.tx, record6.ty, record7);
      record6.lands = record7.lands;
      aim.kind = "jump";
      aim.x = record7.x * 25;
      aim.y = record7.y * 25;
      aim.ok = record7.ok;
      aim.moved = record7.moved;
      aim.max = max;
    }
  }
  function cV() {
    let eV = cp();
    if (!(eV === null || !scene.main)) {
      emitPadAct("jump");
      if (!record6.lands) {
        notice(KHONG_CO_CHO_DAP);
        return;
      }
      cO(() => eV.tryJump(record6.tx, record6.ty));
    }
  }
  function cW(eV) {
    let eW = cp(),
      main = scene.main;
    if (eW === null || !main || (eV === true && eW.isFlying(main))) {
      return false;
    }
    emitPadAct("jump");
    let eY = false;
    if (eW.isFlying(main)) {
      Ea(main.dir, record8);
      cO(() => {
        eY = eW.jumpToward(record8.x, record8.y, 75) === true;
      });
    } else {
      cO(() => {
        eY = eW.tryJump(main.tx, main.ty) === true;
      });
    }
    return eY;
  }
  function cX(pushed) {
    if (pushed) {
      cV();
    } else {
      cW();
    }
  }
  function cY() {
    let eV = Math.hypot(stick.vx, stick.vy) * bT();
    if (stick.sector === -1 || !(eV > 0)) {
      if (aim.on && record6.fn === cT) {
        buildShow2();
      }
      return;
    }
    if (!aim.on) {
      aim.on = true;
      aim.cancel = false;
    }
    record6.fn = cT;
    record6.dx = stick.vx;
    record6.dy = stick.vy;
    record6.d = eV;
    cT(record6.dx, record6.dy, record6.d);
  }
  function buildMode() {
    let eV = cp();
    if (eV !== null && typeof eV.setMode == "function") {
      emitPadAct("jump-mode");
      eV.setMode(!(eV.state && eV.state.mode === true));
    }
  }
  cL(ctl3, {
    get centerCancel() {
      return record2 === null;
    },
    get aim() {
      return record2 === null ? cS : null;
    },
    get release() {
      return record2 === null ? cV : null;
    },
    down() {
      if (record2 !== null) {
        buildMode();
      }
    },
    tap(eV) {
      if (record2 !== null) {
        if (eV && eV.stowed === true) {
          buildMode();
        }
        return;
      }
      let eW = cp(),
        main = scene.main;
      if (eW === null || !main) {
        return;
      }
      emitPadAct("jump");
      let eY = opt("padJump") * 25;
      if (stick.steering) {
        cO(() => eW.jumpToward(stick.ux, stick.uy, eY));
      } else {
        Ea(main.dir, record8);
        cO(() => eW.jumpToward(record8.x, record8.y, eY));
      }
    },
  });
  bus.on("jump:mode", (payload) => ctl3.el.classList.toggle("is-on", !!(payload && payload.on)));
  bus.on("jump:mode", (payload) => {
    let aimOnly = !!(payload && payload.on) && e();
    if (!(record2 === null || !stick.active || stick.aimOnly === aimOnly)) {
      stick.aimOnly = aimOnly;
      if (aimOnly) {
        game.setKeys(0, 0);
        game.setSteer(0, 0);
        game.stickHeld = false;
        cY();
        return;
      }
      if (aim.on && record6.fn === cT) {
        buildShow2();
      }
      stick.dx = stick.sector === -1 ? 0 : Ma[stick.sector];
      stick.dy = stick.sector === -1 ? 0 : Pa[stick.sector];
      game.stickHeld = stick.steering;
      if (stick.steering) {
        if (stick.free && (stick.ux !== 0 || stick.uy !== 0)) {
          game.setSteer(stick.ux, stick.uy);
        } else {
          eL();
        }
      }
    }
  });
  function buildCtlSkill(known) {
    let ctl = buildCtl("s" + known, "vl-ctl-skill is-empty", "Chiêu " + (known + 1), 0);
    ctl.empty = true;
    ctl.cd = getNum("vl-ctl-cd");
    ctl.num = getNum("vl-ctl-num is-level");
    ctl.el.append(ctl.cd, ctl.num);
    function eX(eY, eZ) {
      let f0 = bM(known),
        def = f0 && f0.known ? f0.known.def : null;
      aim.kind = "skill";
      aim.range = def ? Math.max(def.range, 1) * 25 : 25;
      let f2 = def && (def.mode === 1 || (def.mode === 0 && (def.flags & 4) !== 0));
      aim.cand = f2 ? g(scene, game, Math.atan2(eZ, eY), def.range * 25) : null;
    }
    cL(ctl, {
      get aim() {
        return record2 === null ? eX : null;
      },
      release() {
        let eY = bM(known),
          def = eY && eY.known ? eY.known.def : null;
        emitPadAct("skill");
        if (def && def.mode === 1 && !aim.cand) {
          notice(KHONG_CO_MUC_TIEU_O_PHIA_DO);
          return;
        }
        combat.cast(known, aim.cand);
      },
      tap() {
        emitPadAct("skill");
        ctl.el.classList.remove("is-bam");
        ctl.el.offsetWidth;
        ctl.el.classList.add("is-bam");
        combat.cast(known, null);
      },
      hold() {
        let eY = bM(known),
          skillBar = game.skillBar;
        if (eY && skillBar && typeof skillBar.showEntryTip == "function") {
          skillBar.showEntryTip(ctl.el, eY);
        }
      },
    });
    return ctl;
  }
  for (let index = 0; index < 5; index++) {
    buildCtlSkill(index);
  }
  function d1() {
    for (let index = 5; index < VALUE_105; index++) {
      if (!ctl["s" + index]) {
        let ctlSkill = buildCtlSkill(index);
        num.insertBefore(ctlSkill.el, ctl.s0.el.nextSibling);
      }
    }
  }
  let ctl4 = buildCtl("tab", "vl-ctl-tab", CHON_NHANH_MUC_TIEU, "target");
  function d3() {
    if (record2 !== null) {
      let target = aa(scene, game);
      if (target) {
        game.setTarget(target);
      }
      return;
    }
    let main = scene.main;
    if (!main) {
      return;
    }
    let target = scene.target,
      distance = target ? Math.hypot(target.px - main.px, target.py - main.py) : -1,
      char = null,
      distance2 = 1 / 0,
      char2 = null,
      distance3 = 1 / 0;
    for (let char3 of scene.chars.values()) {
      if (char3 === target || !game.canAttack(char3)) {
        continue;
      }
      let distance4 = Math.hypot(char3.px - main.px, char3.py - main.py);
      if (!(distance4 > Math.min(VALUE_520, VALUE_15 * 25))) {
        if (distance4 < distance3) {
          distance3 = distance4;
          char2 = char3;
        }
        if (distance4 > distance && distance4 < distance2) {
          distance2 = distance4;
          char = char3;
        }
      }
    }
    let target2 = char || char2;
    if (target2) {
      game.setTarget(target2);
    }
  }
  cL(ctl4, {
    tap() {
      emitPadAct("tab");
      db.release();
      if (record2 !== null || stick.steering) {
        d3();
      } else {
        if (typeof game.tabSelect == "function") {
          game.tabSelect();
        }
      }
    },
    get hold() {
      return record2 === null ? d4 : null;
    },
  });
  function d4() {
    emitPadAct("tab");
    d5();
  }
  function d5() {
    if (combat.lock.on) {
      combat.unlock();
      db.release();
      notice(BO_KHOA_MUC_TIEU);
      return;
    }
    let target = scene.target;
    if (target && !target.dead && game.canAttack(target)) {
      combat.lockOn(target);
      notice(DA_KHOA_MUC_TIEU);
    } else {
      notice(KHONG_CO_MUC_TIEU_O_PHIA_DO);
    }
  }
  let ctl5 = buildCtl("lock", "vl-ctl-small vl-ctl-lock", KHOA_MUC_TIEU, src6),
    lock = false;
  if (Array.isArray(game.targetHolds)) {
    game.targetHolds.push((eW) => lock && record2 !== null && scene.target === eW);
  }
  cL(ctl5, {
    tap() {
      emitPadAct("lock");
      if (record2 === null) {
        d5();
        return;
      }
      if (lock) {
        lock = false;
      } else {
        if (!scene.target || scene.target.dead) {
          d3();
        }
        lock = !!(scene.target && !scene.target.dead);
      }
      ctl5.el.classList.toggle("is-on", lock);
    },
    hold() {
      notice(text7);
    },
  });
  let ctl6 = buildCtl("pk", "vl-ctl-pk", mc);
  ctl6.pic = src5;
  let num6 = getNum("vl-ctl-txt");
  ctl6.el.append(num6);
  let db = emitNotice3({
    game: game,
    scene: scene,
    bus: bus,
    combat: combat,
    opt: opt,
    steering: () => stick.steering,
    steerX: () => (stick.steering ? stick.ux : 0),
    steerY: () => (stick.steering ? stick.uy : 0),
    onAlert(error) {
      ctl6.el.classList.toggle("is-alert", error);
      num6.textContent = error ? PHAN_CONG : "";
      if (error) {
        emitPadAct("pk-alert");
      }
    },
  });
  cL(ctl6, {
    aim(dx, dy) {
      aim.kind = "skill";
      aim.range = VALUE_640;
      aim.cand = db.aimAt(Math.atan2(dy, dx));
    },
    release() {
      emitPadAct("pk");
      if (aim.cand) {
        db.engage(aim.cand);
      } else {
        notice(KHONG_CO_MUC_TIEU_O_PHIA_DO);
      }
    },
    tap() {
      emitPadAct("pk");
      db.tap();
    },
  });
  cL(buildCtl("counter", "vl-ctl-small vl-ctl-counter", PHAN_CONG, src7), {
    tap() {
      emitPadAct("pk");
      db.tap();
    },
  });
  chain = emitNotice({
    game: game,
    scene: scene,
    bus: bus,
    combat: combat,
    opt: opt,
    setOpt: setOpt,
    steering: () => stick.steering,
    notice: notice,
  });
  let ctl7 = buildCtl("chain", "vl-ctl-chain", CHUOI_CHIEU, 0);
  ctl7.num = getNum("vl-ctl-num vl-ctl-chain-no");
  ctl7.el.append(getNum("vl-ctl-ring"), ctl7.num);
  cL(ctl7, {
    tap() {
      emitPadAct("chain");
      chain.toggle();
    },
    hold() {
      emitPadAct("chain");
      bus.emit("pkchain:open", {});
    },
  });
  cC = emitNotice({
    game: game,
    scene: scene,
    bus: bus,
    combat: combat,
    opt: opt,
    setOpt: setOpt,
    steering: () => stick.steering,
    notice: notice,
    full: true,
    jump: () => cW(false),
    askAllies: askAllies,
  });
  let ctl8 = buildCtl("pkf", "vl-ctl-pkf", PK_TU_DANH_MOI_KY_NANG_PHIM_TAT);
  cL(ctl8, {
    tap() {
      emitPadAct("pkf");
      cC.toggle();
    },
    hold() {
      emitPadAct("pkf");
      bus.emit("pkf:guide", {});
    },
  });
  bus.on("pkfull:state", (payload) => {
    ctl8.el.classList.toggle("is-on", !!(payload && payload.on));
    if (payload && payload.on && chain.state.on) {
      chain.stop();
    }
  });
  bus.on("pkchain:state", (payload) => {
    if (payload && payload.on && cC.state.on) {
      cC.stop();
    }
  });
  game.pkFull = {
    state: cC.state,
    toggle: () => cC.toggle(),
    start: () => cC.start(),
    stop: () => cC.stop(),
    learned: () => cC.learned(),
  };
  game.pkChain = {
    state: chain.state,
    ids: chain.ids,
    set: chain.set,
    select: chain.select,
    learned: chain.learned,
    nextSlot: chain.nextSlot,
    toggle: (eW) => chain.toggle(eW),
    start: (eW) => chain.start(eW),
    stop: () => chain.stop(),
    open: (chain) => bus.emit("pkchain:open", { chain: chain }),
    close: () => bus.emit("pkchain:close", {}),
  };
  let record9 = { on: false, no: -1, icon: -1, next: 0 };
  function buildOn(eW) {
    let state = chain.state;
    if (state.on !== record9.on) {
      record9.on = state.on;
      ctl7.el.classList.toggle("is-on", state.on);
      ctl7.el.classList.toggle("is-run", state.on);
    }
    if (state.chain !== record9.no) {
      record9.no = state.chain;
      ctl7.num.textContent = String(state.chain + 1);
    }
    let index = state.on ? chain.nextSlot(eW) : -1,
      id = index >= 0 ? opt(q(state.chain, index)) : 0,
      skillBar = game.skillBar && typeof game.skillBar.known == "function" ? game.skillBar : null,
      f1 = id > 0 && skillBar ? skillBar.known(id) : null;
    for (let index = 0; !f1 && skillBar && index < VALUE_104; index++) {
      let id = opt(q(state.chain, index));
      f1 = id > 0 ? skillBar.known(id) : null;
    }
    let icon = f1 ? f1.def.icon | 0 : 0;
    if (icon !== record9.icon) {
      record9.icon = icon;
      ctl7.icon = icon;
      ctl7.el.classList.toggle("is-empty", !(icon > 0));
      if (icon > 0) {
        ctl7.img.src = getSrc(icon);
      } else {
        ctl7.img.removeAttribute("src");
      }
    }
    record9.next = id;
    for (let index = 0; index < 5; index++) {
      let f6 = bM(index);
      ctl["s" + index].el.classList.toggle(
        "is-chain",
        id > 0 && !!(f6 && f6.known && f6.known.def.id === id),
      );
    }
  }
  bus.on("skill:learned", () => {
    record9.icon = -1;
  });
  let record10 = { slot: -1, until: 0 },
    nowMs2 = -1000000000;
  bus.on("combat:swing", (payload) => {
    let id = game.self ? game.self.id : 0;
    if (
      !(!payload || id === 0 || payload.attackerId !== id) &&
      ((nowMs2 = game.nowMs || 0), record10.slot >= 0)
    ) {
      let slot = record10.slot;
      record10.slot = -1;
      let mountFight = game.mountFight;
      if (
        mountFight &&
        typeof mountFight.useSlot == "function" &&
        (game.nowMs || 0) <= record10.until
      ) {
        mountFight.useSlot(slot);
      }
    }
  });
  function dm(slot) {
    let mountFight = game.mountFight;
    if (!mountFight || typeof mountFight.useSlot != "function") {
      return;
    }
    emitPadAct("mount");
    let skill = typeof mountFight.slotSkill == "function" ? mountFight.slotSkill(slot) : 0,
      eZ = skill !== 0 && typeof mountFight.isAttack == "function" && mountFight.isAttack(skill),
      nowMs = game.nowMs || 0,
      target = scene.target,
      f2 = nowMs - nowMs2 < VALUE_9000 && target && !target.dead && game.canAttack(target),
      f3 =
        skill !== 0 && typeof mountFight.skillCd == "function" ? mountFight.skillCd(skill) : null,
      text = eZ && target && typeof game.noHitReason == "function" ? game.noHitReason(target) : "";
    if (text) {
      notice(text);
      return;
    }
    if (!eZ || f2 || (f3 && f3.end > nowMs) || !scene.main || !game.canAct) {
      mountFight.useSlot(slot);
      return;
    }
    if (combat.attack(null, false)) {
      record10.slot = slot;
      record10.until = nowMs + VALUE_2500;
    } else {
      mountFight.useSlot(slot);
    }
  }
  for (let index = 0; index < VALUE_5; index++) {
    let ctl = buildCtl("m" + index, "vl-ctl-mount hidden", CHIEU_THU + (index + 1), 0);
    ctl.cd = getNum("vl-ctl-cd");
    ctl.num = getNum("vl-ctl-num");
    ctl.num.textContent = String(index + 1);
    ctl.el.append(ctl.cd, ctl.num);
    cL(ctl, { tap: () => dm(index) });
  }
  for (let [id, second, src, fourth] of [
    ["pick", NHAT_NHANH, VALUE_3312, "Space"],
    ["auto", TU_DANH, VALUE_3315, "KeyZ"],
    ["ride", CUOI_NGUA, VALUE_3318, "KeyW"],
    ["sit", NGOI_THIEN, VALUE_3311, "KeyX"],
    ["bag", HANH_TRANG, src3, "KeyB"],
  ]) {
    cL(buildCtl(id, "vl-ctl-small vl-ctl-" + id, second, src), {
      tap() {
        emitPadAct(id);
        keys.press(fourth);
      },
    });
  }
  let ctl9 = buildCtl("kc", "vl-ctl-kc", KHINH_CONG, 0);
  cL(ctl9, {
    tap() {
      let f2 = cp();
      ctl9.el.classList.remove("is-bam");
      ctl9.el.offsetWidth;
      ctl9.el.classList.add("is-bam");
      if (f2 !== null && f2.state && f2.state.mode === true && typeof f2.setMode == "function") {
        emitPadAct("jump-mode");
        f2.setMode(false);
        return;
      }
      if (f2 !== null && stick.steering && scene.main) {
        emitPadAct("jump");
        cO(() => f2.jumpToward(stick.ux, stick.uy, cR()));
      } else {
        cW(true);
      }
    },
  });
  function buildEmpty() {
    if (ctl9.icon !== 0 || !ctl9.img) {
      return;
    }
    let model = game.skills && game.skills.model,
      def = model && model.defs && model.defs.get(VALUE_50001);
    if (def && def.icon > 0) {
      ctl9.icon = def.icon;
      ctl9.img.src = getSrc(def.icon);
      ctl9.el.classList.remove("is-empty");
    }
  }
  let ctl10 = buildCtl("tuchoi", "vl-ctl-small vl-ctl-tuchoi", "Tự chơi");
  cL(ctl10, { tap: () => bus.emit("tuchoi:bam", {}) });
  bus.on("tuchoi:state", (payload) =>
    ctl10.el.classList.toggle("is-on", !!(payload && payload.on)),
  );
  let ctl11 = buildCtl("fly", "vl-ctl-small vl-ctl-fly", KHINH_CONG, src2);
  cL(ctl11, {
    tap() {
      let f2 = cp();
      if (f2 !== null && typeof f2.setMode == "function") {
        emitPadAct("jump-mode");
        f2.setMode(!(f2.state && f2.state.mode === true));
      }
    },
  });
  bus.on("jump:mode", (payload) => ctl11.el.classList.toggle("is-on", !!(payload && payload.on)));
  for (let [id, second, src, fourth] of [
    ["grid", MOI_CHUC_NANG, "grid", "grid"],
    ["chat", CHAT_NHANH, "chat", "chat"],
    ["act", HANH_DONG, "action", "action"],
  ]) {
    let ctl = buildCtl(id, "vl-ctl-small vl-ctl-" + id, second, src);
    cL(ctl, {
      tap() {
        emitPadAct(id);
        bq(fourth, ctl.el);
      },
    });
  }
  let ctl12 = buildCtl("tc", "vl-ctl-small vl-ctl-tc", TRO_CHIEN, href2);
  cL(ctl12, {
    tap() {
      emitPadAct("tc");
      emitHudButton("trochien");
    },
  });
  let ctl13 = buildCtl("mail", "vl-ctl-small vl-ctl-mail", PHI_CAP_TRUYEN_THU, href),
    num7 = getNum("vl-ctl-note");
  num7.textContent = PHI_CAP_TOI;
  ctl13.el.append(num7);
  cL(ctl13, {
    tap() {
      emitPadAct("mail");
      keys.press("KeyH");
    },
  });
  bus.on("mail:attention", (payload) =>
    ctl13.el.classList.toggle("is-new", !!(payload && payload.on)),
  );
  let ctl14 = buildCtl("eye", "vl-ctl-small vl-ctl-eye", CHE_DO_PK_AN_GIAO_DIEN);
  ctl14.pic = src4;
  cL(ctl14, { tap: () => setOpt("mobFocus", opt("mobFocus") === 1 ? 0 : 1) });
  let buff = { on: false, until: 0, next: 0, idx: 0 },
    ctl15 = buildCtl("buff", "vl-ctl-small vl-ctl-buff", BUFF, "buff");
  cL(ctl15, {
    tap() {
      emitPadAct("buff");
      let skillBar = game.skillBar;
      if (!(
        skillBar &&
        typeof skillBar.known == "function" &&
        NUMBERS.some((id) => skillBar.known(id))
      )) {
        notice(CHUA_HOC_VO_CONG_HO_TRO_NAO);
        return;
      }
      let nowMs = game.nowMs || 0;
      buff.on = true;
      buff.until = nowMs + VALUE_60003;
      buff.next = nowMs;
      buff.idx = 0;
    },
  });
  function dD(f7) {
    if (!buff.on || f7 < buff.next) {
      return;
    }
    let skillBar = game.skillBar,
      main = scene.main;
    if (f7 > buff.until || !skillBar || buff.idx >= NUMBERS.length) {
      buff.on = false;
      return;
    }
    if (
      !main ||
      !game.canAct ||
      combat.busy(main) ||
      (typeof skillBar.pending == "function" && skillBar.pending())
    ) {
      return;
    }
    let fb = skillBar.known(NUMBERS[buff.idx]);
    buff.idx++;
    if (fb && f7 >= fb.cdEnd) {
      combat.castKnown(fb, null, -1);
      buff.next = f7 + VALUE_350;
    }
  }
  for (let index = 0; index < Ai.length; index++) {
    let ctl = buildCtl("p" + index, "vl-ctl-potion is-empty", LABELS5[index], 0);
    ctl.cd = getNum("vl-ctl-cd");
    ctl.num = getNum("vl-ctl-num is-count");
    ctl.el.append(ctl.cd, ctl.num);
    cL(ctl, {
      tap() {
        emitPadAct("potion");
        let skillBar = game.skillBar;
        if (ctl.item > 0 && skillBar && typeof skillBar.useItem == "function") {
          skillBar.useItem(ctl.item);
        } else {
          bq("potion", ctl.el, index);
        }
      },
      hold() {
        emitPadAct("potion");
        bq("potion", ctl.el, index);
      },
    });
  }
  let ctl16 = buildCtl("pages", "vl-ctl-pages", TRANG_CHIEU),
    nums = [];
  for (let index = 0; index < 4; index++) {
    let num = getNum("vl-ctl-page");
    num.textContent = String(index + 1);
    num.setAttribute("aria-label", TRANG + (index + 1));
    nums.push(num);
    ctl16.el.append(num);
  }
  cL(ctl16, {
    tap(event) {
      let rect = ctl16.el.getBoundingClientRect(),
        fg = rect.width > 0 ? Math.floor(((event.clientX - rect.left) / rect.width) * 4) : -1;
      if (fg >= 0 && fg < 4 && fg !== page()) {
        emitPadAct("page");
        combat.queue.on = false;
        setOpt("padPage", fg);
      }
    },
  });
  let ctl17 = buildCtl("spage", "vl-ctl-small vl-ctl-spage", AN_HIEN_O_KY_NANG);
  cL(ctl17, {
    tap() {
      emitPadAct("page");
      combat.queue.on = false;
      bus.emit("pad:chuyen-cum", {});
    },
  });
  let ctl18 = buildCtl("pgsw", "vl-ctl-small vl-ctl-pgsw", CHUYEN_TRANG_GIAO_DIEN, src9);
  ctl18.lbl = getNum("vl-ctl-lbl");
  ctl18.el.append(ctl18.lbl);
  cL(ctl18, {
    tap() {
      emitPadAct("pgsw");
      if (bD !== null && typeof bD.tap == "function") {
        bD.tap(ctl18);
      }
    },
    hold() {
      emitPadAct("pgsw");
      if (bD !== null && typeof bD.hold == "function") {
        bD.hold(ctl18);
      }
    },
  });
  cL(buildCtl("back", "vl-ctl-small vl-ctl-back", QUAY_LAI_MAN_CHOI, src8), {
    tap() {
      emitPadAct("back");
      if (bD !== null && typeof bD.back == "function") {
        bD.back();
      }
    },
  });
  num.append(num3);
  bd.append(num2, num);
  let dI = null,
    map = new Map();
  function dK(id) {
    return dI !== null ? dI.entry(id.slice("g:".length)) : null;
  }
  function buildCtlSmall(id) {
    let ctl = map.get(id);
    if (ctl) {
      return ctl;
    }
    let fg = dK(id),
      textContent = fg ? fg.label : id.slice("g:".length),
      pic = fg ? fg.pic : 0;
    ctl = buildCtl(
      id,
      "vl-ctl-small vl-ctl-pin",
      textContent,
      typeof pic == "number" || typeof pic == "string" ? pic : 0,
    );
    ctl.lbl = getNum("vl-ctl-lbl");
    ctl.lbl.textContent = textContent;
    ctl.el.append(ctl.lbl);
    ctl.pin = true;
    ctl.shown = true;
    map.set(id, ctl);
    cL(ctl, {
      tap() {
        emitPadAct("pin:" + id.slice("g:".length));
        let fk = dK(id);
        if (fk) {
          fk.run();
        }
      },
    });
    return ctl;
  }
  function buildCtlDot(grid, dotOn) {
    if (dotOn !== !!grid.dotOn) {
      grid.dotOn = dotOn;
      if (!grid.dot) {
        grid.dot = getNum("vl-ctl-dot");
        grid.el.append(grid.dot);
      }
      grid.el.classList.toggle("has-dot", dotOn);
    }
  }
  function refreshPins() {
    let dotOn = false;
    for (let [id, grid] of map) {
      let fh = dK(id),
        shown = !!fh && (!fh.visible || fh.visible());
      if (shown !== grid.shown) {
        grid.shown = shown;
        grid.el.classList.toggle("is-gone", !shown);
      }
      buildCtlDot(grid, shown && !!fh.dot && fh.dot());
    }
    if (dI !== null && typeof dI.anyDot == "function") {
      dotOn = dI.anyDot();
    }
    buildCtlDot(ctl.grid, dotOn);
  }
  function place(ctlSmall) {
    let pos = bF()[ctlSmall.id];
    buildOff(ctlSmall.el, ctlSmall.id, pos);
    if (record2 !== null || ctlSmall.lblSet) {
      buildCtlLbl(ctlSmall.el, ctlSmall, record2 !== null && pos ? pos.label : "");
    }
  }
  function buildCtlLbl(fd, ctlSmall, label) {
    let lbl = fd === ctlSmall.el ? ctlSmall.lbl : fd.querySelector(".vl-ctl-lbl"),
      textContent =
        label || (ctlSmall.lbl0 !== undefined ? ctlSmall.lbl0 : lbl ? lbl.textContent : "");
    if (fd === ctlSmall.el && ctlSmall.lbl0 === undefined) {
      ctlSmall.lbl0 = lbl ? lbl.textContent : "";
    }
    if (!lbl) {
      if (!textContent) {
        return;
      }
      lbl = getNum("vl-ctl-lbl");
      fd.append(lbl);
      if (fd === ctlSmall.el) {
        ctlSmall.lbl = lbl;
      }
    }
    if (lbl.textContent !== textContent) {
      lbl.textContent = textContent;
    }
    if (fd === ctlSmall.el) {
      ctlSmall.lblSet = !!label;
    }
  }
  function buildOff(documentElement, id, pos) {
    if (!pos) {
      documentElement.classList.add("is-off");
      return;
    }
    documentElement.classList.toggle("is-off", pos.on === false);
    let fh = R(pos, flip()),
      fj = pos.anchor[0] === "t";
    documentElement.classList.toggle("is-l", fh);
    documentElement.classList.toggle("is-r", !fh);
    documentElement.classList.toggle("is-t", fj);
    documentElement.classList.toggle("is-b", !fj);
    bP(documentElement, "--x", String(pos.x));
    bP(documentElement, "--y", String(pos.y));
    let fk = Q(id, pos, bA);
    bP(documentElement, "--s", String(fk));
    bP(documentElement, "--w", String(fk * (B[id] || 1)));
    bP(documentElement, "--a", String(pos.alpha));
  }
  let map2 = new Map(),
    mutationObserver =
      typeof globalThis.MutationObserver == "function" ? globalThis.MutationObserver : null,
    record11 = {
      attributes: true,
      attributeFilter: ["class", "src", "style"],
      childList: true,
      subtree: true,
      characterData: true,
    };
  function buildDown2(id, record) {
    record.queued = false;
    let ctlSmall = ctl[id];
    if (!ctlSmall || !record.on) {
      buildOff(record.el, id, null);
      return;
    }
    let downElement = record.el.classList.contains("is-down");
    record.el.replaceChildren(
      ...[...ctlSmall.el.childNodes].map((childNode) => childNode.cloneNode(true)),
    );
    record.el.className = ctlSmall.el.className;
    record.el.classList.add("vl-ctl-dup");
    record.el.classList.toggle("is-down", downElement);
    buildOff(record.el, id, record.pos);
    buildCtlLbl(record.el, ctlSmall, record.pos.label || "");
  }
  function buildLabel(id) {
    let ctl2 = ctl[id],
      num2 = getNum(ctl2.el.className + " vl-ctl-dup", ctl2.el.getAttribute("aria-label") || "");
    num.insertBefore(num2, num3);
    let record = { el: num2, pos: null, on: false, obs: null, queued: false };
    if (ctl2.h) {
      buildDown(num2, ctl2, ctl2.h);
    }
    if (mutationObserver !== null) {
      record.obs = new mutationObserver(() => {
        if (!record.queued) {
          record.queued = true;
          Promise.resolve().then(() => buildDown2(id, record));
        }
      });
    }
    return record;
  }
  function dW(fd) {
    let map = new Map();
    for (let fg of fd) {
      let fh = ctl[fg.id];
      if (!fh || fg.id === "joy") {
        continue;
      }
      let list = map2.get(fg.id);
      if (!list) {
        list = [];
        map2.set(fg.id, list);
      }
      let fk = map.get(fg.id) || 0;
      map.set(fg.id, fk + 1);
      if (!list[fk]) {
        list[fk] = buildLabel(fg.id);
      }
      let record = list[fk];
      record.pos = fg.pos;
      if (!record.on && record.obs) {
        record.obs.observe(fh.el, record11);
      }
      record.on = true;
      buildDown2(fg.id, record);
    }
    for (let [id, second] of map2) {
      for (let fq = map.get(id) || 0; fq < second.length; fq++) {
        let fv = second[fq];
        if (fv.on && fv.obs) {
          fv.obs.disconnect();
        }
        fv.on = false;
        buildOff(fv.el, id, null);
      }
    }
  }
  function dX() {
    for (let [id, second] of map2) {
      if (G(id)) {
        for (let fg of second) {
          if (fg.obs) {
            fg.obs.disconnect();
          }
          fg.el.remove();
        }
        map2.delete(id);
      }
    }
  }
  let dY = -1,
    map3 = new Map();
  function applyBlocks() {
    if (record2 !== null) {
      return;
    }
    let fd = bG();
    for (let ff of x) {
      let fg = fd[ff.id],
        fh = fg.dx + "," + fg.dy + "," + fg.scale + "," + fg.alpha;
      if (map3.get(ff.id) !== fh) {
        map3.set(ff.id, fh);
        bP(documentElement, "--mb-" + ff.id + "-x", String(fg.dx));
        bP(documentElement, "--mb-" + ff.id + "-y", String(fg.dy));
        bP(documentElement, "--mb-" + ff.id + "-s", String(fg.scale));
        bP(documentElement, "--mb-" + ff.id + "-a", String(fg.alpha));
      }
    }
  }
  function applyLayout() {
    for (let fg of D) {
      place(ctl[fg]);
    }
    for (let fh of E) {
      if (ctl[fh]) {
        place(ctl[fh]);
      }
    }
    place(ctl.p2);
    let fd = bF();
    for (let key of Object.keys(fd)) {
      if (G(key) && fd[key].on !== false && !map.has(key)) {
        buildCtlSmall(key);
      }
    }
    for (let ctlSmall of map.values()) {
      place(ctlSmall);
    }
    for (let [id, second] of map2) {
      for (let fp of second) {
        buildOff(fp.el, id, fp.on && record2 !== null ? fp.pos : null);
      }
    }
    applyBlocks();
    let ff = page();
    if (ff !== dY) {
      dY = ff;
      for (let index = 0; index < nums.length; index++) {
        nums[index].classList.toggle("is-on", index === ff);
      }
    }
    num2.classList.toggle("is-nojoy", record2 !== null && !record2.joy);
    num2.classList.toggle("is-r", flip());
    num3.classList.toggle("is-l", flip());
    documentElement.classList.toggle("vl-pad-lefty", flip());
  }
  let textScale = 1,
    viewZoom = 0;
  function buildFocus() {
    let viewZoom2 = Math.max(0.5, Math.min(1.5, (opt("mobZoom") || def) / 100));
    if (viewZoom2 !== viewZoom) {
      viewZoom = viewZoom2;
      if (typeof b8.setViewZoom == "function") {
        b8.setViewZoom(viewZoom2);
      }
    }
    for (let index = 0; index < bi.length; index++) {
      documentElement.classList.toggle(bi[index][1], opt(bi[index][0]) === 1);
    }
    let ff = opt("mobFocus") === 1;
    documentElement.classList.toggle("vl-focus", ff);
    ctl14.el.classList.toggle("is-on", ff);
    let textScale2 = Math.max(1, Math.min(1.5, opt("mobText") / 100));
    if (textScale2 !== textScale) {
      textScale = textScale2;
      bP(documentElement, "--vl-text-k", String(textScale2));
      if (typeof b8.setTextScale == "function") {
        b8.setTextScale(textScale2);
      }
    }
  }
  function e5() {
    let free = opt("padMove") === 0;
    if (stick.free !== free) {
      releaseAll();
      stick.free = free;
    }
    applyLayout();
    buildFocus();
    panels.sync();
  }
  function layoutPoint(fd, ff) {
    let rect = num.getBoundingClientRect(),
      fh = (scale() > 0 ? scale() : 1) / (bA > 0 ? bA : 1);
    return {
      x: (fd - rect.left) * fh,
      y: (ff - rect.top) * fh,
      w: rect.width * fh,
      h: rect.height * fh,
    };
  }
  function showAt(fd, ff, fg) {
    let fh = bF(),
      id = "";
    if (typeof fd == "string" && fd.startsWith("pad:") && D.includes(fd.slice(4))) {
      id = fd.slice(4);
    } else {
      id = H(fd);
      if (!id) {
        return null;
      }
      if (!fh[id]) {
        if (Object.keys(fh).filter(G).length >= 24) {
          notice(text8);
          return null;
        }
        fh[id] = { anchor: "tr", x: 220, y: 150, scale: 1, alpha: 0.92, on: true };
      }
    }
    let fk = fh[id];
    fk.on = true;
    if (Number.isFinite(ff) && Number.isFinite(fg)) {
      let fn = layoutPoint(ff, fg);
      T(fk, fn.x, fn.y, fn.w, fn.h, flip());
    }
    let ctlSmall = G(id) ? buildCtlSmall(id) : ctl[id];
    place(ctlSmall);
    save();
    return ctlSmall;
  }
  function hide(id) {
    let ff = bF();
    if (!I(id) || !ff[id]) {
      return false;
    }
    if (G(id)) {
      delete ff[id];
      let fg = map.get(id);
      if (fg) {
        fg.el.classList.add("is-off");
      }
    } else {
      ff[id].on = false;
      place(ctl[id]);
    }
    save();
    return true;
  }
  function stowed() {
    let fd = bF(),
      list = [];
    for (let id of D) {
      if (
        I(id) &&
        fd[id] &&
        fd[id].on === false &&
        !(id.length === 2 && id[0] === "m") &&
        !(record2 !== null && id === "pages")
      ) {
        let fh = ctl[id];
        list.push({ id: id, label: yi[id] || fh.el.getAttribute("aria-label") || id, pic: fh.pic });
      }
    }
    return list;
  }
  function pressStowed(fd) {
    let ff = ctl[fd];
    if (ff && typeof ff.tap == "function") {
      let rect = ctl.grid.el.getBoundingClientRect();
      event2.clientX = rect.left + rect.width / 2;
      event2.clientY = rect.top + rect.height / 2;
      ff.tap(event2);
    }
  }
  let event2 = { clientX: 0, clientY: 0, pointerId: -1, pointerType: "touch", stowed: true },
    panels = buildBtn({
      doc: doc,
      ui: bd,
      layer: num,
      game: game,
      bus: bus,
      scale: scale,
      openPageEditor: () =>
        record2 !== null && bD !== null && typeof bD.edit == "function"
          ? bD.edit() !== false
          : false,
      ctl: ctl,
      opt: opt,
      setOpt: setOpt,
      page: page,
      layout: () => bF(),
      blocks: () => bG(),
      flip: flip,
      fit: () => bA,
      place: place,
      applyLayout: applyLayout,
      applyBlocks: applyBlocks,
      hide: hide,
      pins: () => [...map.values()],
      save: save,
      resetPreset() {
        if (record2 !== null && bD !== null && typeof bD.reset == "function") {
          bD.reset();
          return;
        }
        bz.presets[bE()] = L();
        bz.blocks[bE()] = M();
        save();
        for (let fd of map.values()) {
          fd.el.classList.add("is-off");
        }
        applyLayout();
      },
      setEditing(editing2) {
        if (editing2 !== editing) {
          releaseAll();
          editing = editing2;
          documentElement.classList.toggle("vl-pad-editing", editing2);
          emitPadAct(editing2 ? "pad-edit" : "pad-play");
          bus.emit("pad:editing", { on: editing2 });
        }
      },
    });
  function eh(itemId) {
    let items = game.items,
      fg = items && typeof items.def == "function" ? items.def(itemId) : null;
    return fg && fg.icon > 0 ? fg.icon : 0;
  }
  function buildCd(fd, ff, cdTotal) {
    let fh = ff > 0 && cdTotal > VALUE_15003,
      step = fh ? Math.min(VALUE_20, Math.ceil((ff / cdTotal) * VALUE_20)) : 0;
    if (step !== fd.step) {
      if ((step === 0) != (fd.step === 0)) {
        fd.el.classList.toggle("is-cd", step !== 0);
      }
      fd.step = step;
      bP(fd.cd, "--cd", String((step * 100) / VALUE_20));
    }
    let code = fh ? (ff >= 1000 ? Math.ceil(ff / 1000) * 10 : Math.max(1, Math.ceil(ff / 100))) : 0;
    if (code !== fd.code) {
      fd.code = code;
      fd.cd.textContent = code === 0 ? "" : Yc(code);
    }
  }
  let ek = false,
    em = 0,
    ep = false,
    eq = false,
    eu = 0,
    ev = false,
    ew = 0;
  function buildOn2(fd) {
    let mountFight = game.mountFight,
      fg = false;
    for (let index = 0; index < VALUE_5; index++) {
      let fn = ctl["m" + index],
        skill =
          mountFight && typeof mountFight.slotSkill == "function" ? mountFight.slotSkill(index) : 0;
      if (skill !== fn.skill) {
        fn.skill = skill;
        fn.el.classList.toggle("hidden", skill === 0);
        let icon = skill !== 0 ? mountFight.skillIcon(skill) : 0;
        if (icon > 0) {
          fn.img.src = getSrc(icon);
        }
      }
      if (skill !== 0) {
        fg = true;
        let fw = mountFight.skillCd(skill);
        buildCd(fn, fw ? fw.end - fd : 0, fw ? fw.total : 0);
      }
      let queued =
        skill !== 0 &&
        typeof mountFight.mainSkill == "function" &&
        mountFight.mainSkill() === skill;
      if (queued !== fn.queued) {
        fn.queued = queued;
        fn.el.classList.toggle("is-on", queued);
      }
    }
    if (fg !== ek) {
      ek = fg;
      documentElement.classList.toggle("vl-mf", fg);
    }
    if (fd >= em) {
      em = fd + 1000;
      refreshPins();
    }
    db.update(fd);
    if (combat.lock.on !== ep) {
      ep = combat.lock.on;
      ctl6.el.classList.toggle("is-on", ep);
    }
    let fh = opt("mobAutoHide") === 1,
      fj = fh && (fd < ew || combat.lock.on || db.alert),
      fk = fh && (fj || fd < eu);
    if (fk !== eq) {
      eq = fk;
      documentElement.classList.toggle("vl-fight", fk);
    }
    if (fj !== ev) {
      ev = fj;
      documentElement.classList.toggle("vl-pk", fj);
    }
  }
  function ey(fd) {
    let id = game.self ? game.self.id : 0;
    if (fd && id !== 0 && (fd.attackerId === id || fd.targetId === id)) {
      eu = (game.nowMs || 0) + VALUE_60002;
      let char = scene.chars.get(fd.attackerId === id ? fd.targetId : fd.attackerId);
      if (char && char.kind === kind && char !== scene.main) {
        ew = eu;
      }
    }
  }
  bus.on("combat:hit", ey);
  bus.on("combat:swing", ey);
  function ez(fd, level) {
    if (level !== fd.level) {
      fd.level = level;
      fd.num.textContent = level < 0 ? "" : String(level);
    }
  }
  function eA(item) {
    let items = game.items,
      store = items && items.store;
    return store && typeof store.countOf == "function" ? store.countOf(item) : 0;
  }
  function eB(itemId) {
    let store = game.items && game.items.store;
    return store && typeof store.quickCountOf == "function"
      ? store.quickCountOf(itemId)
      : eA(itemId);
  }
  function buildEmpty2(fd) {
    let queue = combat.queue;
    for (let index = 0; index < VALUE_105; index++) {
      let fm = ctl["s" + index];
      if (
        index >= 5 &&
        (!fm || record2 === null || !record2.ctl[fm.id] || !record2.ctl[fm.id].on)
      ) {
        continue;
      }
      let fn = bM(index),
        known = fn && fn.known ? fn.known : null,
        icon = known ? known.def.icon | 0 : fn ? eh(fn.itemId) : 0;
      if (icon !== fm.icon || fm.empty !== !fn) {
        fm.icon = icon;
        fm.empty = !fn;
        fm.el.classList.toggle("is-empty", !fn);
        if (icon > 0) {
          fm.img.src = getSrc(icon);
        }
      }
      ez(
        fm,
        known ? (known.level > 0 && !known.couple ? known.level : -1) : fn ? eB(fn.itemId) : -1,
      );
      let fv = 0,
        cdTotal = 0;
      if (known) {
        fv = known.cdEnd - fd;
        cdTotal = known.cdTotal;
      } else {
        if (fn) {
          let items = game.items,
            cooldown =
              items && items.store && items.store.cooldowns
                ? items.store.cooldowns.get(fn.itemId)
                : undefined;
          if (cooldown) {
            fv = cooldown.until - Date.now();
            cdTotal = cooldown.total;
          }
        }
      }
      buildCd(fm, fv, cdTotal);
      let far = combat.far(index);
      if (far !== fm.far) {
        fm.far = far;
        fm.el.classList.toggle("is-far", far);
      }
      let queued = queue.on && queue.slot === index;
      if (queued !== fm.queued) {
        fm.queued = queued;
        fm.el.classList.toggle("is-queued", queued);
      }
    }
    let attack = ctl.attack,
      queued = queue.on && queue.slot === -1;
    if (queued !== attack.queued) {
      attack.queued = queued;
      attack.el.classList.toggle("is-queued", queued);
    }
    buildEmpty3();
    buildEmpty();
    let queued2 = combat.lock.on;
    if (queued2 !== ctl.tab.queued) {
      ctl.tab.queued = queued2;
      ctl.tab.el.classList.toggle("is-on", queued2);
      if (record2 === null) {
        ctl5.el.classList.toggle("is-on", queued2);
      }
    }
  }
  function buildEmpty3() {
    let items = game.items,
      store = items && items.store,
      level = game.attr && game.attr.level > 0 ? game.attr.level : 1;
    for (let index = 0; index < Ai.length; index++) {
      let fj = ctl["p" + index],
        item = opt("padPot" + index);
      if (!(item > 0) && store && store.slots) {
        item = jc(index, store.slots.values(), (fv) => store.def(fv), level);
      }
      let fm = item > 0 ? eA(item) : 0,
        icon = item > 0 ? eh(item) : 0;
      if (item !== fj.item || icon !== fj.icon) {
        fj.item = item;
        fj.icon = icon;
        fj.el.classList.toggle("is-empty", !(icon > 0));
        if (icon > 0) {
          fj.img.src = getSrc(icon);
        }
      }
      let far = item > 0 && fm === 0;
      if (far !== fj.far) {
        fj.far = far;
        fj.el.classList.toggle("is-out", far);
      }
      ez(fj, item > 0 ? fm : -1);
      let cooldown = item > 0 && store && store.cooldowns ? store.cooldowns.get(item) : undefined;
      buildCd(fj, cooldown ? cooldown.until - Date.now() : 0, cooldown ? cooldown.total : 0);
    }
  }
  function askAllies() {
    if (typeof game.askFriends == "function") {
      game.askFriends();
    }
    if (game.mentor && typeof game.mentor.askMembers == "function") {
      game.mentor.askMembers();
    }
  }
  bus.on("scene:loading", releaseAll);
  bus.on("scene:enter", () => {
    releaseAll();
    num2.classList.remove("hidden");
    num.classList.remove("hidden");
    eu = 0;
    ew = 0;
    askAllies();
    let fd = game.pk;
    if (fd && typeof fd.askEnemies == "function" && !eF) {
      eF = true;
      fd.askEnemies();
    }
  });
  let eF = false;
  bus.on("self:info", () => {
    eF = false;
  });
  bus.on("auto:state", (payload) =>
    ctl.auto.el.classList.toggle("is-on", !!(payload && payload.on)),
  );
  bus.on("self:pp", (payload) => {
    let ppMax = payload && payload.ppMax > 0 ? payload.ppMax : 0,
      fg = ppMax > 0 ? Math.round(Math.max(0, Math.min(1, payload.pp / ppMax)) * 100) : 0;
    bP(num5, "--pp", String(fg));
    let fh = cp();
    ctl3.el.classList.toggle("is-far", fh !== null && !fh.state.free && payload.pp < fh.cost);
  });
  bus.on("settings:changed", (payload) => {
    if (
      payload &&
      typeof payload.key == "string" &&
      (payload.key.startsWith("pad") || payload.key.startsWith("mob"))
    ) {
      record[payload.key] = payload.value;
      e5();
    }
  });
  function buildOff2() {
    bz = O(storage, account, id);
    for (let fd of map.values()) {
      fd.el.classList.add("is-off");
    }
    applyLayout();
    panels.sync();
  }
  bus.on("login:account", (payload) => {
    account = (payload && payload.account) || "";
    id = 0;
    buildOff2();
  });
  bus.on("self:info", (payload) => {
    let id2 = payload && payload.id > 0 ? payload.id : 0;
    if (id2 !== id) {
      id = id2;
      buildOff2();
    }
  });
  let eH = -1,
    nowMs3 = -1,
    eJ = -1,
    eK = false;
  function eL() {
    eH = -1;
    nowMs3 = -1;
    eJ = -1;
    eK = false;
    if (!(game.steerWait === true || record4.wait)) {
      if (stick.free) {
        game.stepKeys();
      } else {
        game.setKeys(0, 0);
        game.setKeys(stick.dx, stick.dy);
      }
    }
  }
  let eM = 0,
    eN = 0;
  function update(fd) {
    if (record4.wait && fd - record4.stopAt >= VALUE_502) {
      record4.wait = false;
      if (stick.steering && !stick.free) {
        game.setKeys(record4.dx, record4.dy);
      }
    }
    let main = scene.main,
      fg = cp();
    if (fg !== null && fg.state) {
      let stickAim = record2 !== null && e();
      fg.state.stickAim = stickAim;
      fg.state.thoatKhiHetPp = record2 !== null && !stickAim;
    }
    let fh = fg !== null && main ? fg.isFlying(main) : false;
    if (stick.steering && main && game.canAct && !game.keyWalking && !fh) {
      let fk = stick.takeNudge();
      if (nowMs3 >= 0) {
        if (
          game.autoAttack ||
          (game.skillBar && typeof game.skillBar.pending == "function" && game.skillBar.pending())
        ) {
          eK = true;
          eJ = -1;
          if (fd - nowMs3 >= VALUE_700) {
            game.autoAttack = false;
            game.pursueId = 0;
            eL();
          }
        } else {
          if (eK) {
            if (eJ < 0) {
              eJ = fd;
            }
            if (fd - eJ >= VALUE_2502) {
              eL();
            }
          } else {
            eL();
          }
        }
      } else {
        if (main.moving) {
          eH = -1;
        } else {
          if (eH < 0) {
            eH = fd;
          }
        }
        if (fk || (eH >= 0 && !game.autoAttack && fd - eH >= VALUE_4003)) {
          eL();
        }
      }
    } else {
      eH = -1;
      stick.nudged = false;
      if (game.keyWalking) {
        nowMs3 = -1;
      }
    }
    combat.update(fd);
    chain.update(fd);
    cC.update(fd);
    if (aim.on && record6.fn !== null) {
      record6.fn(record6.dx, record6.dy, record6.d);
    }
    for (let fm = list2.length - 1; fm >= 0; fm--) {
      let fn = list2[fm];
      if (fn.at < 0) {
        list2.splice(fm, 1);
      } else {
        if (fd - fn.at >= VALUE_450) {
          fn.at = -1;
          fn.fired = true;
          list2.splice(fm, 1);
          fn.run();
        }
      }
    }
    dD(fd);
    if (fd >= eM) {
      eM = fd + VALUE_100;
      if (fd >= eN) {
        eN = fd + VALUE_10002;
        s(game.skillBar, opt, setOpt);
      }
      buildEmpty2(fd);
      buildOn2(fd);
      buildOn(fd);
    }
  }
  if (scene.hooks && Array.isArray(scene.hooks.update)) {
    scene.hooks.update.push(update);
  }
  if (scene.hooks && Array.isArray(scene.hooks.drawOver)) {
    scene.hooks.drawOver.push((fd) => {
      n(fd, aim, scene.main);
      db.draw(fd);
    });
  }
  function eP() {
    let id = stick.id;
    if (stick.active || stick.steering) {
      stick.reset();
      buildActive();
    }
    if (aim.on && record6.fn === cT) {
      buildShow2();
    }
    game.stickHeld = false;
    nowMs3 = -1;
    for (let num of [num2, ctl2.el]) {
      if (id !== -1 && typeof num.releasePointerCapture == "function" && bQ(num, id)) {
        try {
          num.releasePointerCapture(id);
        } catch {}
      }
    }
  }
  function releaseAll() {
    eP();
    for (let fd of list) {
      fd();
    }
  }
  if (win && typeof win.addEventListener == "function") {
    win.addEventListener("blur", releaseAll);
  }
  doc.addEventListener("visibilitychange", () => {
    if (doc.visibilityState === "hidden") {
      releaseAll();
    }
  });
  stick.free = opt("padMove") === 0;
  applyLayout();
  buildFocus();
  return {
    stick: stick,
    combat: combat,
    pk: db,
    chain: chain,
    aim: aim,
    layer: num,
    zone: num2,
    ctl: ctl,
    panels: panels,
    update: update,
    releaseAll: releaseAll,
    slotEntry: bM,
    page: page,
    buff: buff,
    opt: opt,
    setOpt: setOpt,
    setMenu(menu) {
      b8.menu = menu;
    },
    fit(fd, ff) {
      let fg = Wc(fd, ff);
      if (fg !== bA) {
        bA = fg;
        bP(documentElement, "--vl-fit", String(fg));
        applyLayout();
      }
      return fg;
    },
    layouts: () => bz,
    role: () => id,
    setCatalog(catalog) {
      dI = catalog || null;
      dX();
      for (let [first, second] of map) {
        second.el.remove();
        delete ctl[first];
      }
      map.clear();
      applyLayout();
      refreshPins();
    },
    showAt: showAt,
    hide: hide,
    stowed: stowed,
    pressStowed: pressStowed,
    layoutPoint: layoutPoint,
    refreshPins: refreshPins,
    usePage(record) {
      releaseAll();
      record2 = record && record.ctl ? record : null;
      if (record2 !== null) {
        d1();
      }
      if (record2 === null) {
        map3.clear();
      }
      for (let ff of map.values()) {
        ff.el.classList.add("is-off");
      }
      documentElement.classList.toggle("vl-pg", record2 !== null);
      applyLayout();
      dW(record2 !== null && Array.isArray(record.dups) ? record.dups : []);
      refreshPins();
      panels.sync();
    },
    mirrors(fd) {
      return (map2.get(fd) || []).filter((item) => item.on).map((item) => item.el);
    },
    setPageHooks(pageHooks) {
      bD = pageHooks || null;
    },
    setPageFace(textContent, pic) {
      if (ctl18.lbl.textContent !== textContent) {
        ctl18.lbl.textContent = textContent;
        ctl18.el.setAttribute("aria-label", CHUYEN_TRANG_GIAO_DIEN + ":\x20" + textContent);
      }
      if (ctl18.img && pic && ctl18.pic !== pic) {
        ctl18.pic = pic;
        ctl18.img.src = getSrc3(pic);
        ctl18.img.classList.add("is-art");
      }
    },
    getCatalog() {
      return dI;
    },
    get pageMode() {
      return record2 !== null;
    },
    get editing() {
      return editing;
    },
  };
}
export { buildLabel2 };
