import "./122-build-nhap.js";
import { L as u } from "../game/network-and-world.js";
import { b as buildLpignore } from "../items/bag-password-window.js";
import { a as values } from "../settings/settings-store.js";
import { q as buildHost } from "../character/skill-tree.js";
import { c as buildPanel } from "../arena/arena-hud.js";
import { a as emitNotice, c as agR, d as buildTipScene } from "../login/loading-screen.js";
import { e as buildScreen } from "../login/login-scene-3d.js";
import { a as ah1, b as ah2 } from "../chat/chat-box.js";
import { a as aib } from "../ui-kit/ui-scale.js";
import { f as buildTip2 } from "../ui-kit/title-tooltip.js";
import { m as buildTip4, n as ais } from "../hud/hud-frame.js";
import { Q as buildRight, d as ajh, t as buildPanel2, u as ajp } from "../ui-kit/art-loader.js";
import { P as ajB, Q as ajC } from "../login/character-creation.js";
import { p as ak1, w as buildTouch4 } from "../ui-kit/window-placement.js";
import { a as akC } from "../core/event-bus.js";
import { buildKick, buildOk } from "./122-build-nhap.js";
var LABELS59 = [".it-icon", "img"];
var map6 = new Map();
var VALUE_644 = 64;
function xut(al1) {
  let match = /url\(\s*(['"]?)(.*?)\1\s*\)/.exec(String(al1 || ""));
  return match ? match[2] : "";
}
function S7(al1, al2) {
  if (!al1 || typeof al1.querySelector != "function") {
    return null;
  }
  let al3 =
    al2 ||
    ((al4) =>
      (al4.style && al4.style.backgroundImage) ||
      (typeof getComputedStyle == "function" ? getComputedStyle(al4).backgroundImage : ""));
  for (let al4 of LABELS59) {
    let al5 = typeof al1.querySelectorAll == "function" ? [...al1.querySelectorAll(al4)] : [];
    if (al1.matches && al1.matches(al4)) {
      al5.unshift(al1);
    }
    for (let al6 of al5) {
      let url = al6.tagName === "IMG" ? al6.currentSrc || al6.src || "" : xut(al3(al6));
      if (url && !(al6.classList && al6.classList.contains("hidden"))) {
        return { url: url, el: al6 };
      }
    }
  }
  return null;
}
function lE(src, image) {
  if (map6.size >= VALUE_644) {
    map6.delete(map6.keys().next().value);
  }
  map6.set(src, image);
  return image;
}
function cE(src) {
  return map6.get(src) || lE(src, Object.assign(new Image(), { src: src }));
}
function A7(url, al2) {
  let al3 = cE(url),
    src = url + "#" + al2,
    al5 = map6.get(src);
  if (al5) {
    return al5.complete && al5.naturalWidth > 0 ? al5 : null;
  }
  if (!al3.complete || !(al3.naturalWidth > 0) || typeof document > "u") {
    return null;
  }
  try {
    let canvas = document.createElement("canvas");
    canvas.width = al2;
    canvas.height = al2;
    canvas.getContext("2d").drawImage(al3, 0, 0, al2, al2);
    lE(src, Object.assign(new Image(), { src: canvas.toDataURL() }));
  } catch {
    lE(src, new Image());
  }
  return null;
}
function L7(al1, naturalWidth) {
  let rect = al1.el.getBoundingClientRect ? al1.el.getBoundingClientRect() : null,
    al4 = rect ? Math.round(Math.min(rect.width, rect.height)) : 0;
  return al4 >= 8 && al4 <= 256 && Math.abs(al4 - naturalWidth) > naturalWidth * 0.1 ? al4 : 0;
}
var I7 = (target) =>
  target && typeof target.closest == "function" ? target.closest('[draggable="true"]') : null;
function M7(ownerDocument) {
  if (!ownerDocument || typeof ownerDocument.addEventListener != "function") {
    return;
  }
  let al2 = (al3) => {
    let al4 = S7(I7(al3.target));
    if (al4) {
      let al5 = cE(al4.url),
        al6 = () => {
          let al7 = L7(al4, al5.naturalWidth || 35);
          if (al7) {
            A7(al4.url, al7);
          }
        };
      if (al5.complete) {
        al6();
      } else {
        al5.addEventListener("load", al6, { once: true });
      }
    }
  };
  ownerDocument.addEventListener("pointerdown", al2, true);
  ownerDocument.addEventListener("touchstart", al2, { capture: true, passive: true });
  ownerDocument.addEventListener("dragstart", (event) => {
    let dataTransfer = event.dataTransfer;
    if (event.defaultPrevented || !dataTransfer || typeof dataTransfer.setDragImage != "function") {
      return;
    }
    let al5 = S7(I7(event.target) || event.target);
    if (!al5) {
      return;
    }
    let al6 = cE(al5.url);
    if (!al6.complete || !(al6.naturalWidth > 0)) {
      return;
    }
    let al7 = L7(al5, al6.naturalWidth),
      al8 = (al7 && A7(al5.url, al7)) || al6;
    dataTransfer.setDragImage(
      al8,
      Math.round(al8.naturalWidth / 2),
      Math.round(al8.naturalHeight / 2),
    );
  });
  ownerDocument.addEventListener("dragover", (event) => {
    if (
      event.defaultPrevented &&
      event.dataTransfer &&
      /move|all|uninitialized/i.test(String(event.dataTransfer.effectAllowed || ""))
    ) {
      try {
        event.dataTransfer.dropEffect = "move";
      } catch {}
    }
  });
}
function N7(element) {
  ak1(element);
  buildTouch4(element);
  buildHost(element.ownerDocument || document);
  buildTip2(element);
  M7(element.ownerDocument || document);
  buildRight(element);
  buildKick(element);
  buildOk(element, { bus: akC });
  let boot = (overlay, holdMs) =>
    emitNotice(
      element,
      [
        async (al6) => {
          ah2();
          let al7 = await ah1();
          u(al7 && al7.scenes);
          al6(1);
        },
        agR(ajB()),
        agR(ajC()),
      ],
      { overlay: overlay, holdMs: holdMs },
    );
  buildLpignore(element);
  let screen = buildScreen(element, { boot: boot });
  buildTipScene(element);
  buildTip4(element);
  buildPanel2(element);
  buildPanel(element);
  for (let al4 of [".hud", ".chat-panel", ".minimap-panel"]) {
    ajh(element.querySelector(al4));
  }
  akC.on("scene:enter", () => {
    ais();
    ajp();
  });
  screen.start();
}
var VLCM_IOS_HOMESCREEN = "vlcm.ios.homescreen";
var textContent4 = "Bấm Chia sẻ, chọn Thêm vào MH chính để chơi toàn màn hình";
function _ut(storage, vlcmIosHomescreen) {
  try {
    return storage ? storage.getItem(vlcmIosHomescreen) : null;
  } catch {
    return null;
  }
}
function Cut(storage, vlcmIosHomescreen, al3) {
  try {
    if (storage) {
      storage.setItem(vlcmIosHomescreen, al3);
    }
  } catch {}
}
var Hy = class {
  constructor(al1) {
    this.win = al1.win;
    this.doc = al1.doc;
    this.storage = al1.storage || null;
    this.enabled = al1.enabled !== false;
    this.onChange = al1.onChange || (() => {});
    this.rotated = al1.rotated || (() => false);
    this.sim = al1.sim || null;
    this.lockFailed = false;
    this.busy = false;
    this.requests = 0;
  }
  requester() {
    if (this.sim) {
      return () => this.sim.request();
    }
    let documentElement = this.doc.documentElement;
    return documentElement
      ? typeof documentElement.requestFullscreen == "function"
        ? (al2) => documentElement.requestFullscreen(al2)
        : typeof documentElement.webkitRequestFullscreen == "function"
          ? () => documentElement.webkitRequestFullscreen()
          : null
      : null;
  }
  get supported() {
    return this.requester() !== null;
  }
  get active() {
    if (this.sim) {
      return this.sim.active();
    }
    let doc = this.doc;
    return !!(doc.fullscreenElement || doc.webkitFullscreenElement);
  }
  get lockable() {
    if (this.sim) {
      return true;
    }
    let orientation = this.win.screen ? this.win.screen.orientation : null;
    return !!(orientation && typeof orientation.lock == "function");
  }
  get canLock() {
    return this.enabled && this.supported && this.lockable && !this.lockFailed;
  }
  enter() {
    let al1 = this.requester();
    if (al1 === null || this.busy || this.active) {
      return Promise.resolve(this.active);
    }
    this.busy = true;
    this.requests++;
    let al2;
    try {
      al2 = Promise.resolve(al1({ navigationUI: "hide" }));
    } catch {
      al2 = Promise.reject(new Error("bị từ chối"));
    }
    return al2.then(
      () => {
        this.busy = false;
        this.lock();
        return true;
      },
      () => {
        this.busy = false;
        return false;
      },
    );
  }
  lock() {
    let orientation = this.win.screen ? this.win.screen.orientation : null,
      al2 = this.sim
        ? () => this.sim.lock()
        : orientation && typeof orientation.lock == "function"
          ? () => orientation.lock("landscape")
          : null,
      al3 = () => {
        this.lockFailed = true;
      };
    if (al2 === null) {
      al3();
      return;
    }
    try {
      Promise.resolve(al2()).catch(al3);
    } catch {
      al3();
    }
  }
  exit() {
    if (this.sim) {
      return Promise.resolve(this.sim.exit());
    }
    let doc = this.doc,
      exitFullscreen = doc.exitFullscreen || doc.webkitExitFullscreen;
    if (typeof exitFullscreen != "function" || !this.active) {
      return Promise.resolve();
    }
    try {
      return Promise.resolve(exitFullscreen.call(doc)).catch(() => {});
    } catch {
      return Promise.resolve();
    }
  }
  tap(al1) {
    return !this.enabled ||
      this.busy ||
      this.active ||
      !this.supported ||
      (!this.rotated() && (aib(al1 && al1.target) || aib(this.doc.activeElement)))
      ? false
      : (this.enter(), true);
  }
  install() {
    let al1 = () => this.onChange(this.active);
    this.doc.addEventListener("fullscreenchange", al1);
    this.doc.addEventListener("webkitfullscreenchange", al1);
  }
};
function R7(platform, storage) {
  return !platform.ios || platform.standalone ? false : _ut(storage, VLCM_IOS_HOMESCREEN) !== "1";
}
function B7(storage) {
  Cut(storage, VLCM_IOS_HOMESCREEN, "1");
}
var VALUE_804 = 80;
var VALUE_824 = 8;
var VL_KB_SELF = "vl-kb-self";
function Lut(activeElement) {
  for (let parentNode = activeElement; parentNode; parentNode = parentNode.parentNode) {
    if (
      parentNode.classList &&
      typeof parentNode.classList.contains == "function" &&
      parentNode.classList.contains(VL_KB_SELF)
    ) {
      return true;
    }
  }
  return false;
}
function Iut(al1) {
  let al2 = al1.vvTop + al1.vvHeight,
    inset = Math.max(0, Math.round(al1.layoutH - al2)),
    al4 = al1.layoutH - al1.vvHeight;
  if (al1.focus === null || al4 < al1.minInset) {
    return { open: false, inset: al1.focus === null ? 0 : inset, lift: 0 };
  }
  let al5 = al1.focus.bottom + al1.margin - al2,
    al6 = al1.focus.top - al1.vvTop - al1.margin,
    lift = Math.max(0, Math.round(Math.min(al5, Math.max(0, al6))));
  return { open: true, inset: inset, lift: lift };
}
var RotView = class {
  constructor(al1) {
    this.win = al1.win;
    this.doc = al1.doc;
    this.scale = al1.scale || (() => 1);
    this.setTimer = al1.setTimer || ((al2, al3) => setTimeout(al2, al3));
    this.onChange = al1.onChange || (() => {});
    this.state = { open: false, inset: 0, lift: 0 };
  }
  install() {
    let doc = this.doc,
      visualViewport = this.win.visualViewport;
    doc.addEventListener("focusin", (event) => {
      if (aib(event.target)) {
        this.update();
        this.setTimer(() => this.update(), 150);
        this.setTimer(() => this.update(), 450);
      }
    });
    doc.addEventListener("focusout", () => {
      this.setTimer(() => this.update(), 0);
    });
    if (visualViewport) {
      visualViewport.addEventListener("resize", () => this.update());
      visualViewport.addEventListener("scroll", () => this.update());
    }
  }
  update() {
    let doc = this.doc,
      win = this.win,
      visualViewport = win.visualViewport,
      activeElement = doc.activeElement,
      al5 = aib(activeElement),
      documentElement = doc.documentElement,
      al7 = this.scale() > 0 ? this.scale() : 1,
      flag = !!(documentElement.classList && documentElement.classList.contains("vl-rot")),
      state = { open: false, inset: 0, lift: 0 };
    if (al5 && visualViewport) {
      let rect = activeElement.getBoundingClientRect(),
        lift = this.state.lift;
      state = Iut({
        layoutH: flag
          ? documentElement.clientWidth || win.innerWidth
          : documentElement.clientHeight || win.innerHeight,
        vvTop: visualViewport.offsetTop,
        vvHeight: visualViewport.height,
        focus: flag
          ? { top: rect.left + lift, bottom: rect.right + lift }
          : { top: rect.top + lift, bottom: rect.bottom + lift },
        minInset: VALUE_804 / al7,
        margin: VALUE_824 / al7,
      });
      if (Lut(activeElement)) {
        state.lift = 0;
      }
    }
    let state2 = this.state;
    if (state.open === state2.open && state.inset === state2.inset && state.lift === state2.lift) {
      return;
    }
    this.state = state;
    let transform =
      state.lift > 0 ? "translate" + (flag ? "X" : "Y") + "(" + -state.lift + "px)" : "";
    for (let ale of ["game", "ui"]) {
      let element = typeof doc.getElementById == "function" ? doc.getElementById(ale) : null;
      if (element) {
        element.style.transform = transform;
      }
    }
    if (state2.open && !state.open) {
      if (typeof win.scrollTo == "function") {
        win.scrollTo(0, 0);
      }
      if (doc.body) {
        doc.body.scrollTop = 0;
      }
      documentElement.scrollTop = 0;
    }
    this.onChange(state);
  }
};
var VALUE_0_43 = 0.4;
var Fy = class {
  constructor(al1) {
    this.doc = al1.doc;
    this.rotated = al1.rotated;
    this.fullscreen = al1.fullscreen || null;
    this.locksFromInput = 0;
  }
  canLock() {
    return !!(this.fullscreen && this.fullscreen.canLock);
  }
  install() {
    this.doc.addEventListener(
      "touchend",
      (event) => {
        if (this.rotated() && this.canLock() && aib(event.target)) {
          if (typeof event.preventDefault == "function" && event.cancelable !== false) {
            event.preventDefault();
          }
          if (typeof event.target.blur == "function") {
            event.target.blur();
          }
          this.locksFromInput++;
          this.fullscreen.enter();
        }
      },
      { capture: true, passive: false },
    );
  }
};
function H7(al1) {
  let { win, doc } = al1,
    visualViewport = win.visualViewport;
  if (!visualViewport) {
    return null;
  }
  let prototypeOf = Object.getPrototypeOf(visualViewport),
    ownPropertyDescriptor = Object.getOwnPropertyDescriptor(prototypeOf, "height");
  if (!ownPropertyDescriptor || typeof ownPropertyDescriptor.get != "function") {
    return null;
  }
  let record = { open: false };
  Object.defineProperty(visualViewport, "height", {
    configurable: true,
    get() {
      let al9 = ownPropertyDescriptor.get.call(visualViewport);
      return record.open ? al9 * (1 - VALUE_0_43) : al9;
    },
  });
  let al8 = (open) => {
    if (open !== record.open) {
      record.open = open;
      if (typeof visualViewport.dispatchEvent == "function" && typeof win.Event == "function") {
        visualViewport.dispatchEvent(new win.Event("resize"));
      }
      if (al1.onChange) {
        al1.onChange(open ? VALUE_0_43 : 0);
      }
    }
  };
  doc.addEventListener("focusin", (event) => al8(aib(event.target)));
  doc.addEventListener("focusout", () => win.setTimeout(() => al8(aib(doc.activeElement)), 0));
  return record;
}
var VALUE_2425 = 24;
function Nut(al1) {
  let al2 = al1 * 100,
    al3 = values[0];
  for (let al4 of values) {
    if (Math.abs(al4 - al2) < Math.abs(al3 - al2)) {
      al3 = al4;
    }
  }
  return al3;
}
function Out(al1, al2, al3) {
  let max = values[0] / 100,
    al5 = values[values.length - 1] / 100,
    al6 = al2 > 0 && al3 > 0 ? al1 * (al3 / al2) : al1;
  return Math.max(max, Math.min(al5, al6));
}
function getPinch(al1) {
  let doc = al1.doc;
  if (!doc || typeof doc.addEventListener != "function") {
    return null;
  }
  let record = null,
    al4 = (event, event2) =>
      Math.hypot(event.clientX - event2.clientX, event.clientY - event2.clientY),
    al5 = (touches, al9) => {
      for (let index = 0; index < touches.length; index++) {
        if (touches[index].identifier === al9) {
          return touches[index];
        }
      }
      return null;
    },
    al6 = (touch) => !!touch && al1.isScene(touch.target);
  doc.addEventListener(
    "touchstart",
    (event) => {
      let touches = event.touches || [];
      if (record === null && touches.length === 2 && al6(touches[0]) && al6(touches[1])) {
        let ala = al1.current();
        record = {
          a: touches[0].identifier,
          b: touches[1].identifier,
          d0: al4(touches[0], touches[1]),
          k0: ala,
          k: ala,
          on: false,
        };
      }
    },
    { passive: true },
  );
  doc.addEventListener(
    "touchmove",
    (event) => {
      if (record === null) {
        return;
      }
      let touches = event.touches || [],
        event2 = al5(touches, record.a),
        event3 = al5(touches, record.b);
      if (!event2 || !event3) {
        return;
      }
      let alc = al4(event2, event3),
        ald = al1.scale() > 0 ? al1.scale() : 1;
      if (!record.on && Math.abs(alc - record.d0) * ald < VALUE_2425) {
        return;
      }
      if (!record.on) {
        record.on = true;
        record.d0 = alc;
        if (al1.release) {
          al1.release();
        }
        return;
      }
      let ale = Out(record.k0, record.d0, alc);
      if (Math.abs(ale - record.k) > 0.005) {
        record.k = ale;
        al1.preview(ale);
      }
    },
    { passive: true },
  );
  let al7 = (al8) => {
    if (record === null) {
      return;
    }
    let touches = al8.touches || [];
    if (al5(touches, record.a) && al5(touches, record.b)) {
      return;
    }
    let ala = record;
    record = null;
    if (ala.on) {
      al1.commit(Nut(ala.k));
    }
  };
  doc.addEventListener("touchend", al7, { passive: true });
  doc.addEventListener("touchcancel", al7, { passive: true });
  return {
    get active() {
      return record !== null && record.on;
    },
  };
}
export { B7, Fy, H7, Hy, N7, R7, RotView, getPinch, textContent4 };
