import { c as VALUE_500, d as VALUE_10, e as VL_RAW } from "./ui-scale.js";
var VALUE_450 = 450,
  m = VALUE_500 + 1500,
  VALUE_64 = 64,
  set = new Set(["pointerover", "pointerenter"]),
  set2 = new Set(["mouseover", "mouseenter", "mousemove"]);
function I(node, n = true) {
  if (node && node.dataset) {
    node.dataset.vlTap = n ? "1" : "0";
  }
  return node;
}
function y(target) {
  for (
    let parentNode = target;
    parentNode && typeof parentNode.tagName == "string";
    parentNode = parentNode.parentNode
  ) {
    let vlTap = parentNode.dataset ? parentNode.dataset.vlTap : undefined;
    if (vlTap === "1") {
      return true;
    }
    if (vlTap === "0") {
      return false;
    }
    if (parentNode.tagName === "BUTTON") {
      return true;
    }
  }
  return false;
}
function T(target) {
  for (
    let parentNode = target;
    parentNode && typeof parentNode.tagName == "string";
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
var ArtButton = class {
    constructor(l = {}) {
      this.now = () => Date.now();
      this.setTimer = (n, o) => setTimeout(n, o);
      this.clearTimer = (n) => clearTimeout(n);
      this.scale = () => 1;
      this.root = null;
      this.replay = () => {};
      this.configure(l);
      this.press = null;
      this.timer = null;
      this.releasing = false;
      this.installed = false;
      this.mouseIn = null;
    }
    configure(l) {
      for (let n of ["now", "setTimer", "clearTimer", "scale", "replay"]) {
        if (typeof l[n] == "function") {
          this[n] = l[n];
        }
      }
      if (l.root !== undefined) {
        this.root = l.root;
      }
    }
    install(view, n = {}) {
      this.configure({
        replay(q, v, x) {
          let pointerEvent = v.startsWith("pointer") ? view.PointerEvent : view.MouseEvent;
          q.dispatchEvent(
            new pointerEvent(v, { cancelable: true, composed: true, view: view, ...x }),
          );
        },
        ...n,
      });
      if (this.installed) {
        return;
      }
      this.installed = true;
      let o = (q, v) => view.addEventListener(q, v, true);
      for (let q of [...set, ...set2]) {
        o(q, (event) => this.hover(event));
      }
      o("pointerdown", (event) => this.pointerDown(event));
      o("pointermove", (event) => this.pointerMove(event));
      o("pointerup", (event) => this.pointerUp(event));
      o("pointercancel", (r) => this.cancel(r));
      o("dragstart", (r) => this.cancel(r));
      o("contextmenu", (event) => this.contextMenu(event));
      o("click", (event) => this.click(event));
    }
    clearTimerNow() {
      if (this.timer !== null) {
        this.clearTimer(this.timer);
        this.timer = null;
      }
    }
    reset() {
      this.clearTimerNow();
      this.press = null;
    }
    inUi(target) {
      let root = this.root;
      return (
        !root || root === target || (typeof root.contains == "function" && root.contains(target))
      );
    }
    begin(event) {
      let press = this.press;
      return press !== null && press.id === event.pointerId && !press.up
        ? press
        : (this.reset(),
          this.mouseOut(event.target, event.clientX, event.clientY),
          T(event.target) || !this.inUi(event.target)
            ? null
            : ((this.press = {
                id: event.pointerId,
                target: event.target,
                x: event.clientX,
                y: event.clientY,
                t: this.now(),
                moved: false,
                long: false,
                up: false,
                clicked: false,
                dismissed: false,
                held: [],
              }),
              this.press));
    }
    holding() {
      let press = this.press;
      return press === null || this.releasing || press.long || press.clicked
        ? false
        : press.up || this.now() - press.t <= m;
    }
    hover(event) {
      if (event.isTrusted === false || this.releasing) {
        return;
      }
      if (set.has(event.type)) {
        if (event.pointerType !== "touch") {
          if (event.pointerType === "mouse" || event.pointerType === "pen") {
            this.reset();
            if (event.type === "pointerover") {
              this.mouseOut(event.target, event.clientX, event.clientY);
            }
          }
          return;
        }
        if (event.isPrimary === false) {
          return;
        }
        let press = event.type === "pointerover" ? this.begin(event) : this.press;
        if (press === null || press.id !== event.pointerId || press.up || !this.holding()) {
          return;
        }
        this.hold(press, event, {
          pointerId: event.pointerId,
          pointerType: "touch",
          isPrimary: true,
        });
        return;
      }
      let press = this.press;
      if (!(press === null || !press.up || !this.holding())) {
        this.hold(press, event, {});
      }
    }
    hold(l, event, o) {
      event.stopImmediatePropagation();
      if (!l.moved && l.held.length < VALUE_64) {
        l.held.push({
          kind: "event",
          type: event.type,
          target: event.target,
          init: {
            bubbles: event.bubbles,
            clientX: event.clientX,
            clientY: event.clientY,
            screenX: event.screenX,
            screenY: event.screenY,
            button: 0,
            buttons: 0,
            ...o,
          },
        });
      }
    }
    pointerDown(event) {
      if (!(
        event.pointerType !== "touch" ||
        event.isPrimary === false ||
        event.isTrusted === false
      )) {
        this.begin(event);
      }
    }
    pointerMove(event) {
      let press = this.press;
      if (
        press === null ||
        event.pointerType !== "touch" ||
        event.pointerId !== press.id ||
        press.up ||
        press.moved
      ) {
        return;
      }
      let q = this.scale(),
        v = VALUE_10 / (q > 0 ? q : 1),
        x = event.clientX - press.x,
        z = event.clientY - press.y;
      if (x * x + z * z > v * v) {
        press.moved = true;
        press.held = [];
      }
    }
    pointerUp(event) {
      let press = this.press;
      if (!(
        press === null ||
        event.pointerType !== "touch" ||
        event.pointerId !== press.id ||
        event.isTrusted === false
      )) {
        if (press.long) {
          this.reset();
          return;
        }
        press.up = true;
        this.clearTimerNow();
        this.timer = this.setTimer(() => {
          this.timer = null;
          if (this.press === press && !press.clicked) {
            this.press = null;
            this.release(press);
          }
        }, VALUE_450);
      }
    }
    cancel(event) {
      let press = this.press;
      if (
        press !== null &&
        (event.type === "dragstart" ||
          (event.pointerType === "touch" && event.pointerId === press.id))
      ) {
        this.reset();
      }
    }
    contextMenu(event) {
      let press = this.press;
      if (!(
        press === null ||
        press.up ||
        press.moved ||
        press.long ||
        (event.pointerType !== undefined && event.pointerType !== "touch")
      )) {
        press.long = true;
        this.setTimer(() => {
          if (this.press === press) {
            this.run(press, true);
          }
        }, 0);
      }
    }
    click(event) {
      let press = this.press;
      if (!(
        press === null ||
        !press.up ||
        press.clicked ||
        event.pointerType === "mouse" ||
        event.pointerType === "pen"
      )) {
        press.clicked = true;
        this.clearTimerNow();
        this.setTimer(() => {
          if (this.press === press) {
            this.press = null;
          }
          this.release(press);
        }, 0);
      }
    }
    release(l) {
      if (l.moved || l.dismissed || y(l.target) || l.target.isConnected === false) {
        l.held = [];
        return;
      }
      this.run(l);
    }
    run(l, n = false) {
      let held = l.held;
      l.held = [];
      this.releasing = true;
      try {
        let set = new Set();
        for (let v of held) {
          if (v.kind === "call") {
            v.fn();
            continue;
          }
          if (v.target.isConnected !== false) {
            this.replay(v.target, v.type, v.init);
            if (v.type === "pointerenter") {
              set.add(v.target);
            }
          }
        }
        if (n && l.target.isConnected !== false) {
          this.hoverChain(l, set);
        }
      } finally {
        this.releasing = false;
      }
    }
    hoverChain(l, set) {
      let enters = [];
      for (
        let target = l.target;
        target && target !== this.root && typeof target.tagName == "string";
        target = target.parentNode
      ) {
        enters.unshift(target);
      }
      let record = { clientX: l.x, clientY: l.y, button: 0, buttons: 0 },
        record2 = { ...record, pointerId: l.id, pointerType: "touch", isPrimary: true };
      if (!set.has(l.target)) {
        this.replay(l.target, "pointerover", { ...record2, bubbles: true });
        for (let enter of enters) {
          if (!set.has(enter)) {
            this.replay(enter, "pointerenter", { ...record2, bubbles: false });
          }
        }
      }
      this.replay(l.target, "mouseover", { ...record, bubbles: true });
      for (let enter of enters) {
        this.replay(enter, "mouseenter", { ...record, bubbles: false });
      }
      this.mouseIn = { over: l.target, enters: enters };
    }
    mouseOut(target, clientX, clientY) {
      let mouseIn = this.mouseIn;
      if (mouseIn === null) {
        return;
      }
      this.mouseIn = null;
      let z = (enter) => target && typeof enter.contains == "function" && enter.contains(target),
        record = { clientX: clientX, clientY: clientY, button: 0, buttons: 0 };
      this.releasing = true;
      try {
        if (
          mouseIn.over !== null &&
          mouseIn.over !== target &&
          mouseIn.over.isConnected !== false
        ) {
          this.replay(mouseIn.over, "mouseout", { ...record, bubbles: true });
        }
        for (let enter of mouseIn.enters.slice().reverse()) {
          if (!z(enter) && enter.isConnected !== false) {
            this.replay(enter, "mouseleave", { ...record, bubbles: false });
          }
        }
      } finally {
        this.releasing = false;
      }
    }
    defer(l) {
      let press = this.press;
      return this.holding()
        ? (!press.moved && press.held.length < VALUE_64 && press.held.push({ kind: "call", fn: l }),
          true)
        : false;
    }
    dismiss() {
      let press = this.press;
      if (press !== null && press.clicked) {
        press.dismissed = true;
      }
    }
  },
  artButton = new ArtButton();
export { I as a, y as b, artButton as c };
