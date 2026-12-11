import "./123-rot-view.js";
import { P as buildLabel } from "../game/network-and-world.js";
import { c as artButton } from "../ui-kit/art-button.js";
import { f as getReconnect } from "../core/session-guard.js";
import { c as buildStore } from "../chat/chat-box.js";
import { a as aib, b as UiScale, f as UiScale2 } from "../ui-kit/ui-scale.js";
import { b as aig, e as aih } from "../ui-kit/title-tooltip.js";
import { c as getWake } from "../core/keep-screen-awake.js";
import { a as RotView2 } from "../core/screen-orientation.js";
import { A as ak9, a as akc, s as LABELS122 } from "../ui-kit/art-cache.js";
import { b as aku, h as akv, m as akA } from "../core/browser-support.js";
import { B7, Fy, H7, Hy, R7, RotView, getPinch, textContent4 } from "./123-rot-view.js";
var NUMBERS65 = [2745, 2746];
var Rut = [];
var VALUE_40006 = 4000;
var VALUE_200008 = 20000;
function hE(al1, touchScale) {
  let al3 = al1.scene && al1.scene.r;
  if (
    al3 &&
    typeof al3.setTouchScale == "function" &&
    al3.setTouchScale(touchScale) &&
    typeof al1.scene.snapCamera == "function"
  ) {
    al1.scene.snapCamera();
  }
}
function Zc(doc, al2, className, textContent) {
  let element = doc.createElement(al2);
  element.className = className;
  if (textContent) {
    element.textContent = textContent;
  }
  return element;
}
function buildTouch8(al1) {
  let win = al1.win || window,
    doc = al1.doc || document,
    al4 = al1.ui,
    documentElement = doc.documentElement,
    platform = aku(win);
  if (platform.touchPrimary) {
    documentElement.classList.add("vl-touch");
  }
  let safeProbeElement = Zc(doc, "div", "vl-safe-probe");
  doc.body.append(safeProbeElement);
  let al8 = (alv) => Number.parseFloat(alv) || 0,
    al9 =
      typeof win.getComputedStyle == "function"
        ? () => {
            let computedStyle = win.getComputedStyle(safeProbeElement);
            return computedStyle
              ? {
                  l: al8(computedStyle.paddingLeft),
                  r: al8(computedStyle.paddingRight),
                  t: al8(computedStyle.paddingTop),
                  b: al8(computedStyle.paddingBottom),
                }
              : null;
          }
        : undefined,
    rotation = platform.touchPrimary && doc.body && doc.body.style ? new RotView2(win, doc) : null;
  if (rotation !== null) {
    rotation.install();
  }
  let emulate = 0;
  try {
    emulate =
      Number(new URLSearchParams(win.location ? win.location.search : "").get("emuscale")) || 0;
  } catch {}
  let viewport = new UiScale({
      win: win,
      doc: doc,
      rotation: rotation,
      emulate: emulate,
      meta: doc.querySelector('meta[name="viewport"]'),
      active: platform.touchPrimary,
      safe: platform.touchPrimary ? al9 : undefined,
      box: al1.canvas
        ? () => ({ w: al1.canvas.clientWidth, h: al1.canvas.clientHeight })
        : undefined,
      now: () => performance.now(),
      warn: (tag) => akc.warn("mobile", tag),
    }),
    storage = null;
  try {
    storage = win.localStorage || null;
  } catch {}
  let enabled = platform.touchPrimary && !platform.standalone;
  try {
    if (new URLSearchParams(win.location ? win.location.search : "").get("fullscreen") === "0") {
      enabled = false;
    }
  } catch {}
  let alf = (alv) => {
      if (win.parent && win.parent !== win && typeof win.parent.postMessage == "function") {
        win.parent.postMessage(alv, win.location.origin);
      }
    },
    sim = null;
  try {
    if (new URLSearchParams(win.location ? win.location.search : "").get("locksim") === "1") {
      let alv = false,
        alw = () => setTimeout(() => doc.dispatchEvent(new win.Event("fullscreenchange")), 0);
      sim = {
        request: () => {
          alv = true;
          alw();
          return Promise.resolve();
        },
        exit: () => {
          alv = false;
          alw();
          return Promise.resolve();
        },
        lock: () => {
          alf({ type: "vl-locksim" });
          return Promise.resolve();
        },
        active: () => alv,
      };
    }
  } catch {}
  let fullscreen = new Hy({
      win: win,
      doc: doc,
      storage: storage,
      enabled: enabled,
      sim: sim,
      rotated: () => rotation !== null && rotation.on,
    }),
    enterLandscape = () => fullscreen.enter();
  if (enabled && fullscreen.supported) {
    fullscreen.install();
    doc.addEventListener("click", (event) => fullscreen.tap(event), true);
    doc.addEventListener(
      "pointerup",
      (event) => {
        if (event.pointerType === "touch") {
          fullscreen.tap(event);
        }
      },
      true,
    );
  }
  let hintElement = null;
  if (
    platform.touchPrimary &&
    !akv(win.navigator && win.navigator.userAgent) &&
    R7(platform, storage)
  ) {
    hintElement = Zc(doc, "div", "vl-hint");
    let hintCloseElement = Zc(doc, "div", "vl-hint-close");
    hintCloseElement.setAttribute("role", "button");
    hintCloseElement.setAttribute("aria-label", "Đóng");
    let aly = () => {
      if (hintElement !== null) {
        hintElement.remove();
        hintElement = null;
      }
    };
    hintCloseElement.addEventListener("click", aly);
    hintElement.append(Zc(doc, "div", "vl-hint-text", textContent4), hintCloseElement);
    hintElement.style.visibility = "hidden";
    hintElement.addEventListener("animationstart", () => B7(storage));
    doc.body.append(hintElement);
    setTimeout(aly, VALUE_200008);
  }
  let scale = 0;
  viewport.onChange((alz) => {
    documentElement.style.setProperty("--vl-scale", String(alz.scale));
    documentElement.classList.toggle(
      "vl-low",
      alz.active === true && alz.layoutH > 0 && alz.layoutH <= 640,
    );
    if (alz.rotated) {
      documentElement.style.setProperty("--vl-vw", alz.layoutW + "px");
    } else {
      if (typeof documentElement.style.removeProperty == "function") {
        documentElement.style.removeProperty("--vl-vw");
      }
    }
    if (alz.active && alz.scale !== scale) {
      scale = alz.scale;
      akc.info(
        "mobile",
        "màn hình " +
          Math.round(alz.dipW) +
          "x" +
          Math.round(alz.dipH) +
          ", tỉ lệ giao diện " +
          alz.scale +
          ", khung trang " +
          alz.layoutW +
          "x" +
          alz.layoutH,
      );
    }
  });
  let element = Zc(doc, "div", "vl-tip hidden");
  al4.append(element);
  let timer = 0;
  function hideTip() {
    if (timer) {
      clearTimeout(timer);
      timer = 0;
      element.classList.add("hidden");
    }
  }
  function showTip(textContent, alA, alB, alC) {
    hideTip();
    aih(element, textContent, alC);
    element.classList.remove("hidden");
    let offsetWidth = element.offsetWidth || 0,
      offsetHeight = element.offsetHeight || 0,
      alF = 28 / (viewport.scale > 0 ? viewport.scale : 1),
      alG = Math.max(4, Math.min(alA - offsetWidth / 2, win.innerWidth - offsetWidth - 4)),
      alH = alB - alF - offsetHeight >= 4 ? alB - alF - offsetHeight : alB + alF;
    element.style.left = alG + "px";
    element.style.top = alH + "px";
    timer = setTimeout(hideTip, VALUE_40006);
  }
  aig(showTip);
  let gestures = new UiScale2({
    root: al4,
    now: () => performance.now(),
    scale: () => viewport.scale,
    active: () => doc.activeElement,
    showTip: showTip,
    hideTip: hideTip,
    fire(alz, alA, alB) {
      let record = { bubbles: true, cancelable: true, composed: true, view: win, ...alB },
        alD =
          alA === "dblclick"
            ? new win.MouseEvent(alA, record)
            : new win.PointerEvent(alA, { ...record, isPrimary: true });
      return !alz.dispatchEvent(alD);
    },
    onDebug: () =>
      doc.dispatchEvent(new win.KeyboardEvent("keydown", { key: "F2", code: "F2", bubbles: true })),
  });
  if (typeof win.PointerEvent == "function") {
    gestures.install(win, doc);
    artButton.install(win, {
      root: al4,
      now: () => performance.now(),
      scale: () => viewport.scale,
    });
  }
  let keyboard = new RotView({ win: win, doc: doc, scale: () => viewport.scale });
  if (platform.touchPrimary) {
    keyboard.install();
  }
  let alr = false;
  try {
    alr =
      platform.touchPrimary &&
      new URLSearchParams(win.location ? win.location.search : "").get("kbsim") === "1";
  } catch {}
  let landscape =
    rotation !== null
      ? new Fy({ doc: doc, rotated: () => rotation.on, fullscreen: enabled ? fullscreen : null })
      : null;
  if (landscape !== null) {
    landscape.install();
  }
  if (alr) {
    H7({
      win: win,
      doc: doc,
      onChange: (fraction) => alf({ type: "vl-kbsim", fraction: fraction }),
    });
  }
  viewport.start();
  if (platform.touchPrimary) {
    doc.addEventListener("selectstart", (event) => {
      if (!aib(event.target) && typeof event.preventDefault == "function") {
        event.preventDefault();
      }
    });
  }
  let record = {
    platform: platform,
    viewport: viewport,
    gestures: gestures,
    keyboard: keyboard,
    fullscreen: fullscreen,
    rotation: rotation,
    landscape: landscape,
    pad: null,
    reconnect: null,
    wake: null,
    scale: () => viewport.scale,
    frame: () => viewport.frame(),
    onChange: (alz) => viewport.onChange(alz),
    enterLandscape: enterLandscape,
    attach(alz) {
      record.reconnect = getReconnect({
        game: alz.game,
        socket: alz.socket,
        bus: alz.bus,
        doc: doc,
        win: win,
      });
      alz.bus.on("settings:changed", (payload) => {
        if (viewport.active && payload && payload.key === "renderScale") {
          viewport.emit();
        }
      });
      let pointer = alz.keys.pointer;
      if (pointer) {
        gestures.sink = (alH, alI) => {
          if (alI.target === alz.canvas) {
            let jump = alz.game.jump;
            if (jump && alH === "down" && typeof jump.noteDown == "function") {
              jump.noteDown(false);
            }
            pointer[alH](alI);
            if (jump && alH === "up" && typeof jump.release == "function") {
              jump.release();
            }
          }
        };
      }
      let alB = akA(alz.canvas);
      if (alB) {
        akc.info(
          "mobile",
          "MAX_TEXTURE_SIZE " + alB.maxTextureSize + " (tài nguyên gốc cần " + 4096 + ")",
        );
        if (!alB.ok) {
          alz.bus.emit("notice", {
            type: 1,
            text:
              "Máy này chỉ nhận ảnh tới " +
              alB.maxTextureSize +
              " điểm ảnh mỗi cạnh, một số nhân vật lớn sẽ không hiện đúng",
          });
        }
      }
      if (!platform.touchPrimary) {
        if (alz.socket && typeof alz.socket.on == "function") {
          NUMBERS65.forEach((item) => alz.socket.on(item, () => {}));
        }
        return;
      }
      let pad = buildLabel({
        doc: doc,
        win: win,
        ui: al4,
        game: alz.game,
        scene: alz.scene,
        bus: alz.bus,
        keys: alz.keys,
        scale: () => viewport.scale,
        storage: storage,
        setTextScale: (textScale) => {
          if (alz.labels && typeof alz.labels.setTextScale == "function") {
            alz.labels.setTextScale(textScale);
          }
        },
        setViewZoom: (viewZoom) => hE(alz, viewZoom),
      });
      record.pad = pad;
      record.pinch = getPinch({
        doc: doc,
        isScene: (target) =>
          target === alz.canvas ||
          !!(target && target.classList && target.classList.contains("vl-stick")),
        scale: () => viewport.scale,
        current: () => {
          let alH = alz.scene && alz.scene.r;
          return alH && alH.touchScale > 0 ? alH.touchScale : 1;
        },
        preview: (touchScale) => hE(alz, touchScale),
        commit: (alH) => {
          let settings = alz.game.settings;
          if (settings && typeof settings.set == "function") {
            settings.set("mobZoom", alH);
          }
          hE(alz, alH / 100);
        },
        release: () => {
          pad.releaseAll();
          if (alz.keys.pointer && typeof alz.keys.pointer.release == "function") {
            alz.keys.pointer.release();
          }
        },
      });
      record.wake = getWake({
        win: win,
        doc: doc,
        bus: alz.bus,
        game: alz.game,
        warn: (tag) => akc.warn("mobile", tag),
      });
      let alD = (state) => pad.fit(state.dipW, state.dipH);
      viewport.onChange(alD);
      alD(viewport.state);
      if (alz.socket && typeof alz.socket.on == "function") {
        NUMBERS65.forEach((item) => alz.socket.on(item, () => {}));
      }
      let virtualKeys = alz.virtualKeys || Rut,
        keysElement = Zc(doc, "div", "vl-keys hidden");
      for (let virtualKey of virtualKeys) {
        let inlayBtn = Zc(doc, "div", "vl-key vl-btn", virtualKey.label);
        inlayBtn.setAttribute("role", "button");
        inlayBtn.addEventListener("click", () => alz.keys.press(virtualKey.code));
        keysElement.append(inlayBtn);
        ak9(inlayBtn, LABELS122.UI, { button: virtualKey.art }).then((result) => {
          if (result) {
            inlayBtn.textContent = "";
            inlayBtn.classList.add("has-art");
          }
        });
      }
      if (virtualKeys.length > 0) {
        al4.append(keysElement);
        alz.bus.on("scene:enter", () => keysElement.classList.remove("hidden"));
      }
      let alG = false;
      doc.addEventListener("visibilitychange", () => {
        let audio = win.vlcm && win.vlcm.audio,
          ctx = audio && audio.ctx;
        if (!(!ctx || typeof ctx.suspend != "function")) {
          if (doc.visibilityState === "hidden") {
            if (ctx.state === "running") {
              alG = true;
              Promise.resolve(ctx.suspend()).catch(() => {});
            }
          } else {
            if (alG) {
              alG = false;
              Promise.resolve(ctx.resume()).catch(() => {});
            }
          }
        }
      });
    },
  };
  return record;
}
var Hut = 7 * 3600 * 1000;
var q7 = 600 * 1000;
var VALUE_50019 = 500;
var LABELS60 = { good: "ns-good", warn: "ns-warn", bad: "ns-bad" };
var Sp = (al1) => (al1 < 10 ? "0" + al1 : String(al1));
function Fut(al1) {
  let date = new Date(al1 + Hut);
  return (
    Sp(date.getUTCDate()) +
    "/" +
    Sp(date.getUTCMonth() + 1) +
    "/" +
    date.getUTCFullYear() +
    "\x20" +
    Sp(date.getUTCHours()) +
    ":" +
    Sp(date.getUTCMinutes()) +
    ":" +
    Sp(date.getUTCSeconds())
  );
}
function Gut(al1) {
  return al1 >= 50 ? "good" : al1 >= 30 ? "warn" : "bad";
}
function qut(al1) {
  return al1 < 100 ? "good" : al1 < 200 ? "warn" : "bad";
}
function buildStat(element, al2) {
  let element2 = document.createElement("div");
  element2.className = "net-stat";
  let element3 = document.createElement("div"),
    element4 = document.createElement("div"),
    span = document.createElement("span"),
    span2 = document.createElement("span");
  element4.append(span, "\x20", span2);
  element2.append(element3, element4);
  element.append(element2);
  let now = al2.now || (() => Date.now()),
    fetchDate = al2.fetchDate || buildStore,
    ala = 0,
    now2 = -1 / 0;
  function alc() {
    let now3 = now();
    now2 = now3;
    fetchDate()
      .then((result) => {
        let alj = (now3 + now()) / 2;
        ala = result + 500 - alj;
      })
      .catch(() => {
        now2 = now() - q7 + 30000;
      });
  }
  let record = { time: "", fps: "", fpsCls: "", ping: "", pingCls: "" };
  function ale(span, ali, textContent, alk, className) {
    if (record[ali] !== textContent) {
      record[ali] = textContent;
      span.textContent = textContent;
    }
    if (alk && record[alk] !== className) {
      record[alk] = className;
      span.className = className;
    }
  }
  function tick() {
    let now3 = now();
    if (now3 - now2 >= q7) {
      alc();
    }
    ale(element3, "time", Fut(now3 + ala));
    let ali = Math.round(al2.fps());
    ale(span, "fps", "FPS " + ali, "fpsCls", LABELS60[Gut(ali)]);
    let alj = al2.online(),
      alk = Math.round(al2.rtt());
    if (alj) {
      if (al2.measured ? !al2.measured() : alk <= 0) {
        ale(span2, "ping", "Ping --", "pingCls", LABELS60.good);
      } else {
        ale(span2, "ping", "Ping " + Math.max(1, alk) + " ms", "pingCls", LABELS60[qut(alk)]);
      }
    } else {
      ale(span2, "ping", "Ping --", "pingCls", LABELS60.bad);
    }
  }
  tick();
  let timer = setInterval(tick, VALUE_50019);
  return { root: element2, tick: tick, stop: () => clearInterval(timer) };
}
var set14 = new Set(["Equal", "Minus", "Digit0", "NumpadAdd", "NumpadSubtract", "Numpad0"]);
export { buildStat, buildTouch8, set14 };
