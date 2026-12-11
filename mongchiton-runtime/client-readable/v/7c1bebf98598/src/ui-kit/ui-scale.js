import { d } from "./title-tooltip.js";
var NUMBERS = [300, 1000],
  VALUE_100 = 100,
  VALUE_6 = 6,
  NUMBERS2 = Object.freeze({ l: 0, r: 0, t: 0, b: 0 });
function x(dipH, dipH2, safe = NUMBERS2) {
  if (!(dipH > 0) || !(dipH2 > 0)) {
    return 1;
  }
  let m = dipH - 2 * Math.max(safe.l, safe.r, 0),
    o = dipH2 - Math.max(safe.t, 0) - Math.max(safe.b, 0);
  if (!(m > 0) || !(o > 0)) {
    return 0.3;
  }
  let p = Math.min(1, m / 1000, o / 480);
  return Math.max(0.3, Math.floor(p * 1000 + 0.000001) / 1000);
}
function _(safe) {
  let f = Math.max(safe.t, safe.b),
    j = Math.max(safe.l, safe.r);
  return { l: f, r: f, t: 0, b: Math.min(j, safe.b > 0 ? safe.b : j) };
}
function A(dipW, dipH, safe = NUMBERS2) {
  let portrait = dipH > dipW,
    p = x(dipW, dipH, safe),
    q = portrait ? x(dipH, dipW, _(safe)) : p,
    needRotate = portrait,
    scale = needRotate ? q : p;
  return {
    scale: scale,
    needRotate: needRotate,
    portrait: portrait,
    layoutW: Math.round(dipW / scale),
    layoutH: Math.round(dipH / scale),
  };
}
function L(meta) {
  let f = String(Math.round(meta * 1000) / 1000);
  return (
    "width=device-width, initial-scale=" +
    f +
    ", minimum-scale=" +
    f +
    ", maximum-scale=" +
    f +
    ", user-scalable=no, viewport-fit=cover, interactive-widget=resizes-visual"
  );
}
function k(devicePixelRatio, applied) {
  return Math.max(1, (devicePixelRatio > 0 ? devicePixelRatio : 1) * applied);
}
function u(target) {
  return (
    target != null &&
    (target.tagName === "INPUT" ||
      target.tagName === "TEXTAREA" ||
      target.isContentEditable === true)
  );
}
var UiScale = class {
    constructor(e) {
      this.win = e.win;
      this.doc = e.doc;
      this.meta = e.meta;
      this.box = e.box || null;
      this.safe = e.safe || null;
      this.rotation = e.rotation || null;
      this.active = !!(e.active && e.meta);
      this.now = e.now || (() => Date.now());
      this.setTimer = e.setTimer || ((f, j) => setTimeout(f, j));
      this.warn = e.warn || (() => {});
      this.emulate = e.emulate > 0 && e.emulate <= 1 ? e.emulate : 0;
      this.applied = 1;
      this.pending = null;
      this.misses = 0;
      this.writes = [];
      this.stable = null;
      this.listeners = [];
      this.state = {
        active: this.active,
        scale: 1,
        layoutW: 0,
        layoutH: 0,
        dipW: 0,
        dipH: 0,
        portrait: false,
        needRotate: false,
        rotated: false,
        keyboard: false,
        failed: false,
      };
    }
    start() {
      if (!this.active) {
        return;
      }
      let e = () => this.refresh();
      this.win.addEventListener("resize", e);
      this.win.addEventListener("orientationchange", () => {
        e();
        for (let f of NUMBERS) {
          this.setTimer(e, f);
        }
      });
      this.win.addEventListener("pageshow", e);
      if (typeof this.doc.addEventListener == "function") {
        this.doc.addEventListener("visibilitychange", () => {
          if (this.doc.visibilityState !== "hidden") {
            e();
          }
        });
      }
      this.refresh();
    }
    onChange(e) {
      this.listeners.push(e);
    }
    emit() {
      let json = JSON.stringify(this.state);
      if (json !== this.sent) {
        this.sent = json;
        for (let listener of this.listeners) {
          listener(this.state);
        }
      }
    }
    get scale() {
      return this.applied;
    }
    measure() {
      if (this.rotation !== null) {
        return this.rotation.physical();
      }
      let documentElement = this.doc.documentElement,
        w =
          documentElement && documentElement.clientWidth > 0
            ? documentElement.clientWidth
            : this.win.innerWidth,
        h =
          documentElement && documentElement.clientHeight > 0
            ? documentElement.clientHeight
            : this.win.innerHeight;
      return { w: w, h: h };
    }
    frame() {
      let win = this.win;
      if (!this.active) {
        return { w: win.innerWidth, h: win.innerHeight, ratio: win.devicePixelRatio || 1 };
      }
      let record = this.box ? this.box() : null;
      if (!record || !(record.w > 0) || !(record.h > 0)) {
        record = this.measure();
        if (this.state.rotated) {
          record = { w: record.h, h: record.w };
        }
      }
      return { w: record.w, h: record.h, ratio: k(win.devicePixelRatio || 1, this.applied) };
    }
    setMeta(meta) {
      let f = this.misses > 0 ? ", shrink-to-fit=no" : "";
      this.meta.setAttribute("content", L(meta) + f);
    }
    giveUp(f) {
      this.warn("bỏ tỉ lệ giao diện: " + f);
      this.active = false;
      this.pending = null;
      this.applied = 1;
      if (this.rotation !== null) {
        this.rotation.set(false, 0, 0);
      }
      this.setMeta(1);
      let { w, h } = this.measure();
      this.state = {
        active: false,
        scale: 1,
        layoutW: w,
        layoutH: h,
        dipW: w,
        dipH: h,
        portrait: h > w,
        needRotate: false,
        rotated: false,
        keyboard: false,
        failed: true,
      };
      this.emit();
    }
    refresh() {
      if (!this.active) {
        return;
      }
      let now = this.now(),
        { w, h } = this.measure();
      if (!(w > 0) || !(h > 0)) {
        return;
      }
      if (this.emulate > 0) {
        this.applied = this.emulate;
        this.pending = null;
      }
      let pending = this.pending;
      if (pending) {
        let Y = pending.dipW / pending.scale;
        if (Math.abs(w - Y) <= Math.max(2, Y * 0.02)) {
          this.applied = pending.scale;
          this.pending = null;
          this.misses = 0;
        } else {
          if (now - pending.at < 400) {
            return;
          }
          if (Math.abs(w - pending.fromW) <= 2) {
            this.pending = null;
            if (++this.misses >= 2) {
              this.giveUp("trình duyệt không áp dụng thẻ viewport");
              return;
            }
          } else {
            this.applied = pending.scale;
            this.pending = null;
          }
        }
      }
      let dipW = w * this.applied,
        dipH = h * this.applied,
        activeElement = this.doc.activeElement,
        G = u(activeElement),
        stable = this.stable;
      if (G && stable && Math.abs(dipW - stable.dipW) <= 2 && dipH < stable.dipH - VALUE_100) {
        this.state.keyboard = true;
        this.state.layoutW = this.state.rotated ? h : w;
        this.state.layoutH = this.state.rotated ? w : h;
        this.emit();
        return;
      }
      if (
        G &&
        stable &&
        Math.abs(dipW - stable.dipW) > stable.dipW * 0.1 &&
        typeof activeElement.blur == "function"
      ) {
        activeElement.blur();
      }
      this.stable = { dipW: dipW, dipH: dipH };
      let safe = NUMBERS2;
      if (this.safe) {
        let Z = this.safe();
        if (Z) {
          safe = {
            l: (Z.l || 0) * this.applied,
            r: (Z.r || 0) * this.applied,
            t: (Z.t || 0) * this.applied,
            b: (Z.b || 0) * this.applied,
          };
        }
      }
      let Q = A(dipW, dipH, safe);
      if (
        this.emulate === 0 &&
        this.pending === null &&
        Math.abs(Q.scale - this.applied) / this.applied > 0.012
      ) {
        this.writes = this.writes.filter((write) => now - write < 3000);
        if (this.writes.length >= VALUE_6) {
          this.giveUp("tỉ lệ dao động liên tục");
          return;
        }
        this.writes.push(now);
        this.setMeta(Q.scale);
        this.pending = { scale: Q.scale, dipW: dipW, fromW: w, at: now };
        this.setTimer(() => this.refresh(), 450);
      }
      let rotated = Q.needRotate && this.rotation !== null;
      if (this.rotation !== null) {
        this.rotation.set(rotated, w, h);
      }
      this.state = {
        active: true,
        scale: this.pending ? this.pending.scale : this.applied,
        layoutW: rotated ? h : w,
        layoutH: rotated ? w : h,
        dipW: rotated ? dipH : dipW,
        dipH: rotated ? dipW : dipH,
        safe: safe,
        portrait: Q.portrait,
        needRotate: Q.needRotate && !rotated,
        rotated: rotated,
        keyboard: false,
        failed: false,
      };
      this.emit();
    }
  },
  VALUE_500 = 500,
  VALUE_350 = 350,
  VALUE_3502 = 350,
  VALUE_10 = 10,
  VALUE_30 = 30,
  VALUE_80 = 80,
  VALUE_700 = 700,
  VALUE_800 = 800,
  VALUE_60 = 60,
  VALUE_8002 = 800,
  VL_RAW = "vl-raw",
  VALUE_32 = 32;
function h(root, target) {
  return (
    root === target ||
    (root !== null &&
      target !== null &&
      typeof root.contains == "function" &&
      root.contains(target))
  );
}
var UiScale2 = class {
  constructor(e) {
    this.root = e.root;
    this.fire = e.fire;
    this.now = e.now || (() => Date.now());
    this.setTimer = e.setTimer || ((f, j) => setTimeout(f, j));
    this.clearTimer = e.clearTimer || ((f) => clearTimeout(f));
    this.scale = e.scale || (() => 1);
    this.active = e.active || (() => null);
    this.showTip = e.showTip || (() => {});
    this.hideTip = e.hideTip || (() => {});
    this.onDebug = e.onDebug || (() => {});
    this.press = null;
    this.longTimer = null;
    this.prevTap = null;
    this.lastTouchAt = -1000000000;
    this.clickGuardUntil = 0;
    this.nativeDblAt = -1000000000;
    this.synthDblAt = -1000000000;
    this.synthCtxAt = -1000000000;
    this.deferred = [];
    this.cancelledId = -1;
    this.fingers = new Set();
    this.debugTimer = null;
    this.extra = new Map();
    this.extraTap = null;
    this.synthClickAt = -1000000000;
    this.synthClickId = -1;
    this.sink = null;
    this.raw = new Set();
  }
  isRaw(target) {
    for (
      let parentNode = target;
      parentNode && parentNode !== this.root;
      parentNode = parentNode.parentNode
    ) {
      if (
        parentNode.classList &&
        typeof parentNode.classList.contains == "function" &&
        parentNode.classList.contains(VL_RAW)
      ) {
        return true;
      }
    }
    return false;
  }
  install(f, j) {
    let l = (m, o) => f.addEventListener(m, o, true);
    l("pointerdown", (event) => this.pointerDown(event));
    l("pointermove", (event) => this.pointerMove(event));
    l("pointerup", (event) => this.pointerUp(event));
    l("pointercancel", (event) => this.pointerCancel(event));
    l("pointerout", (event) => this.pointerLeave(event));
    l("pointerleave", (event) => this.pointerLeave(event));
    l("click", (event) => this.click(event));
    l("dblclick", (event) => this.dblClick(event));
    l("contextmenu", (event) => this.contextMenu(event));
    l("dragstart", (event) => this.dragStart(event));
    j.addEventListener("contextmenu", (event) => this.contextMenuAfter(event));
    for (let m of ["gesturestart", "gesturechange", "gestureend"]) {
      j.addEventListener(m, (event) => event.preventDefault(), { passive: false });
    }
    j.addEventListener("visibilitychange", () => {
      if (j.visibilityState === "hidden") {
        this.reset();
      }
    });
  }
  isTouch(event) {
    return event.pointerType === "touch";
  }
  fromTouch(event) {
    return event.pointerType === "touch"
      ? true
      : event.pointerType === "mouse" || event.pointerType === "pen"
        ? false
        : this.now() - this.lastTouchAt < VALUE_800;
  }
  slop(value10) {
    let f = this.scale();
    return value10 / (f > 0 ? f : 1);
  }
  cancelLong() {
    if (this.longTimer !== null) {
      this.clearTimer(this.longTimer);
      this.longTimer = null;
    }
  }
  cancelDebug() {
    if (this.debugTimer !== null) {
      this.clearTimer(this.debugTimer);
      this.debugTimer = null;
    }
  }
  reset() {
    this.cancelLong();
    this.cancelDebug();
    this.press = null;
    this.prevTap = null;
    this.fingers.clear();
    this.raw.clear();
    this.extra.clear();
    this.extraTap = null;
    this.flushHover(null, 0, 0);
    this.hideTip();
  }
  armDebug() {
    this.cancelDebug();
    if (this.fingers.size === 3) {
      this.debugTimer = this.setTimer(() => {
        this.debugTimer = null;
        if (this.fingers.size >= 3) {
          this.onDebug();
        }
      }, VALUE_8002);
    }
  }
  pointerDown(event) {
    if (!this.isTouch(event)) {
      if (this.deferred.length > 0) {
        this.flushHover(event.target, event.clientX, event.clientY);
      }
      return;
    }
    let now = this.now();
    this.lastTouchAt = now;
    if (this.isRaw(event.target)) {
      if (event.isPrimary !== false) {
        this.extra.clear();
        this.fingers.clear();
        this.raw.clear();
        this.cancelledId = -1;
        this.clickGuardUntil = 0;
        this.flushHover(event.target, event.clientX, event.clientY);
        this.hideTip();
        this.press = null;
      } else {
        if (this.press !== null) {
          this.press.multi = true;
        }
      }
      this.cancelLong();
      this.prevTap = null;
      this.fingers.add(event.pointerId);
      this.raw.add(event.pointerId);
      this.armDebug();
      this.blurOutside(event.target);
      return;
    }
    if (event.isPrimary === false) {
      event.stopImmediatePropagation();
      this.fingers.add(event.pointerId);
      this.cancelLong();
      if (this.press !== null) {
        this.press.multi = true;
      }
      this.prevTap = null;
      this.armDebug();
      this.blurOutside(event.target);
      let inUi = h(this.root, event.target);
      this.extra.set(event.pointerId, {
        target: event.target,
        x: event.clientX,
        y: event.clientY,
        t: now,
        moved: false,
        inUi: inUi,
      });
      if (!inUi && this.sink !== null) {
        this.sink("down", event);
      }
      return;
    }
    this.extra.clear();
    this.fingers.clear();
    this.raw.clear();
    this.fingers.add(event.pointerId);
    this.cancelDebug();
    this.cancelLong();
    this.cancelledId = -1;
    this.clickGuardUntil = 0;
    this.flushHover(event.target, event.clientX, event.clientY);
    this.hideTip();
    this.blurOutside(event.target);
    let inUi = h(this.root, event.target);
    this.press = {
      id: event.pointerId,
      target: event.target,
      x: event.clientX,
      y: event.clientY,
      t: now,
      moved: false,
      long: false,
      multi: false,
      inUi: inUi,
    };
    if (inUi && !u(event.target)) {
      this.longTimer = this.setTimer(() => {
        this.longTimer = null;
        this.longPress();
      }, VALUE_500);
    }
  }
  block(target) {
    for (let parentNode = target; parentNode; parentNode = parentNode.parentNode) {
      if (parentNode.parentNode === this.root) {
        return parentNode;
      }
    }
    return null;
  }
  blurOutside(target) {
    let target2 = this.active();
    if (!u(target2) || typeof target2.blur != "function") {
      return;
    }
    let l = this.block(target2),
      m = this.block(target);
    if (l !== null && m !== null && l !== m) {
      target2.blur();
    }
  }
  pointerMove(event) {
    if (!this.isTouch(event) || this.raw.has(event.pointerId)) {
      return;
    }
    if (event.isPrimary === false) {
      event.stopImmediatePropagation();
      let q = this.extra.get(event.pointerId);
      if (q === undefined) {
        return;
      }
      if (!q.moved) {
        let r = this.slop(VALUE_10);
        q.moved =
          (event.clientX - q.x) * (event.clientX - q.x) +
            (event.clientY - q.y) * (event.clientY - q.y) >
          r * r;
      }
      if (!q.inUi && this.sink !== null) {
        this.sink("move", event);
      }
      return;
    }
    let press = this.press;
    if (press === null || press.id !== event.pointerId || press.moved) {
      return;
    }
    let l = event.clientX - press.x,
      m = event.clientY - press.y,
      p = this.slop(VALUE_10);
    if (l * l + m * m > p * p) {
      press.moved = true;
      this.cancelLong();
    }
  }
  pointerUp(event) {
    if (!this.isTouch(event)) {
      return;
    }
    let now = this.now();
    this.lastTouchAt = now;
    this.fingers.delete(event.pointerId);
    this.cancelDebug();
    if (this.raw.delete(event.pointerId)) {
      return;
    }
    if (event.isPrimary === false) {
      event.stopImmediatePropagation();
      this.extraUp(event, now, false);
      return;
    }
    this.cancelLong();
    let press = this.press;
    this.press = null;
    if (press === null || press.id !== event.pointerId) {
      return;
    }
    if (press.long) {
      this.clickGuardUntil = now + VALUE_700;
      this.prevTap = null;
      return;
    }
    if (press.moved || press.multi || !press.inUi || now - press.t > VALUE_350) {
      this.prevTap = null;
      return;
    }
    let prevTap = this.prevTap,
      o = this.slop(VALUE_30);
    if (
      prevTap !== null &&
      now - prevTap.t <= VALUE_3502 &&
      (press.x - prevTap.x) * (press.x - prevTap.x) +
        (press.y - prevTap.y) * (press.y - prevTap.y) <=
        o * o &&
      (h(prevTap.target, press.target) || h(press.target, prevTap.target))
    ) {
      this.prevTap = null;
      this.setTimer(() => {
        if (this.nativeDblAt < now) {
          this.synthDblAt = this.now();
          this.fire(press.target, "dblclick", {
            clientX: press.x,
            clientY: press.y,
            button: 0,
            detail: 2,
          });
        }
      }, VALUE_80);
    } else {
      this.prevTap = { t: now, x: press.x, y: press.y, target: press.target };
    }
  }
  pointerCancel(event) {
    if (
      this.isTouch(event) &&
      (this.fingers.delete(event.pointerId), this.cancelDebug(), !this.raw.delete(event.pointerId))
    ) {
      if (event.isPrimary === false) {
        event.stopImmediatePropagation();
        this.extraUp(event, this.now(), true);
        return;
      }
      this.cancelLong();
      this.cancelledId = event.pointerId;
      this.press = null;
      this.prevTap = null;
    }
  }
  extraUp(event, now, l) {
    let m = this.extra.get(event.pointerId);
    if (m === undefined) {
      return;
    }
    this.extra.delete(event.pointerId);
    if (!m.inUi) {
      if (this.sink !== null) {
        this.sink("up", event);
      }
      return;
    }
    if (l || m.moved || now - m.t > VALUE_350 || u(m.target)) {
      return;
    }
    let extraTap = { target: m.target, x: m.x, y: m.y, t: now, id: event.pointerId, native: false };
    this.extraTap = extraTap;
    this.setTimer(() => {
      if (this.extraTap === extraTap) {
        this.extraTap = null;
      }
      if (!extraTap.native && extraTap.target.isConnected !== false) {
        this.synthClickAt = this.now();
        this.synthClickId = extraTap.id;
        this.fire(extraTap.target, "click", {
          clientX: extraTap.x,
          clientY: extraTap.y,
          button: 0,
          detail: 1,
          pointerType: "touch",
        });
      }
    }, VALUE_60);
  }
  pointerLeave(event) {
    if (
      !(event.isTrusted === false || !this.isTouch(event)) &&
      !(this.raw.has(event.pointerId) || this.isRaw(event.target))
    ) {
      if (event.isPrimary === false) {
        event.stopImmediatePropagation();
        return;
      }
      if (!(event.pointerId === this.cancelledId || !h(this.root, event.target))) {
        event.stopImmediatePropagation();
        if (this.deferred.length >= VALUE_32) {
          this.flushHover(null, event.clientX, event.clientY);
        }
        this.deferred.push({ type: event.type, target: event.target });
      }
    }
  }
  flushHover(target, clientX, clientY) {
    if (this.deferred.length === 0) {
      return;
    }
    let deferred = this.deferred;
    this.deferred = [];
    for (let o of deferred) {
      if (!(o.target.isConnected === false || (target !== null && h(o.target, target)))) {
        this.fire(o.target, o.type, {
          clientX: clientX,
          clientY: clientY,
          pointerType: "touch",
          bubbles: o.type === "pointerout",
        });
      }
    }
  }
  longPress() {
    let press = this.press;
    if (press === null || press.moved || press.multi || press.long) {
      return;
    }
    press.long = true;
    this.prevTap = null;
    this.synthCtxAt = this.now();
    if (
      !this.fire(press.target, "contextmenu", {
        clientX: press.x,
        clientY: press.y,
        button: 2,
        pointerType: "touch",
      })
    ) {
      this.titleTip(press.target, press.x, press.y);
    }
  }
  titleTip(target, clientX, clientY) {
    for (
      let ancestor = target;
      ancestor && ancestor !== this.root;
      ancestor = ancestor.parentNode
    ) {
      let vlTitle = ancestor.dataset ? ancestor.dataset.vlTitle : ancestor.vlTitle;
      if (typeof vlTitle == "string" && vlTitle !== "") {
        this.showTip(vlTitle, clientX, clientY, d(ancestor));
        return true;
      }
    }
    return false;
  }
  contextMenu(event) {
    if (event.isTrusted === false || !this.fromTouch(event) || u(event.target)) {
      return;
    }
    if (this.isRaw(event.target)) {
      event.stopImmediatePropagation();
      event.preventDefault();
      return;
    }
    let now = this.now(),
      press = this.press;
    if ((press !== null && press.long) || now - this.synthCtxAt < 1500) {
      event.stopImmediatePropagation();
      event.preventDefault();
      return;
    }
    this.cancelLong();
    this.prevTap = null;
    if (press !== null) {
      press.long = true;
    } else {
      this.clickGuardUntil = now + VALUE_700;
    }
  }
  contextMenuAfter(event) {
    if (!(
      event.isTrusted === false ||
      !this.fromTouch(event) ||
      u(event.target) ||
      event.defaultPrevented
    )) {
      event.preventDefault();
      if (h(this.root, event.target)) {
        this.titleTip(event.target, event.clientX, event.clientY);
      }
    }
  }
  click(event) {
    if (event.isTrusted === false || !this.fromTouch(event)) {
      return;
    }
    let now = this.now(),
      extraTap = this.extraTap;
    if (
      extraTap !== null &&
      h(extraTap.target, event.target) &&
      (event.pointerId === undefined || event.pointerId === extraTap.id)
    ) {
      extraTap.native = true;
      return;
    }
    if (
      now - this.synthClickAt < 400 &&
      event.pointerId !== undefined &&
      event.pointerId === this.synthClickId
    ) {
      this.synthClickAt = -1000000000;
      event.stopImmediatePropagation();
      event.preventDefault();
      return;
    }
    if (now < this.clickGuardUntil) {
      this.clickGuardUntil = 0;
      event.stopImmediatePropagation();
      event.preventDefault();
    }
  }
  dblClick(event) {
    if (event.isTrusted === false || !this.fromTouch(event)) {
      return;
    }
    let now = this.now();
    this.nativeDblAt = now;
    if (now - this.synthDblAt < 600) {
      event.stopImmediatePropagation();
      event.preventDefault();
    }
  }
  dragStart(event) {
    if (event.isTrusted !== false && this.fromTouch(event)) {
      this.cancelLong();
      this.prevTap = null;
    }
  }
};
export { u as a, UiScale as b, VALUE_500 as c, VALUE_10 as d, VL_RAW as e, UiScale2 as f };
