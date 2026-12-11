import "./041-build-win.js";
import { a as a97 } from "../core/feature-registry.js";
import {
  A as abQ,
  B as abR,
  C as abS,
  E as LABELS104,
  a as THIET_LAP,
  b as THIET_LAP2,
  c as PHIM_TAT,
  d as GUI_BUG,
  e as HIEN_THI,
  j as abZ,
  k as lines,
  l as AM_THANH,
  m as lines2,
  n as ac3,
  o as ac4,
  p as ac5,
  q as lines3,
  r as lines4,
  s as LABELS105,
  t as ac9,
  u as DONG_Y,
  v as HUY,
  w as text16,
  x as VALUE_624,
  y as VALUE_4014,
  z as VALUE_1205,
} from "../settings/settings-labels.js";
import { c as SettingsStore } from "../settings/settings-store.js";
import { a as NUMBERS96, c as PACKET81, t as kind5, v as VALUE_374 } from "../core/core-packets.js";
import { H as type6 } from "../ui-kit/art-loader.js";
import { a as ajr } from "../core/keep-screen-awake.js";
import { a as buildTouch3 } from "../ui-kit/touch-mode.js";
import { f as getBox } from "../ui-kit/alert-dialog.js";
import { i as ajU, s as buildMwBack } from "../ui-kit/window-placement.js";
import { PACKET5, PACKET6 } from "./037-eid.js";
import { getGuide } from "./039-build-hold.js";
import { getPcGuides } from "./040-get-pc-guides.js";
import { VALUE_1000, Ys, mb, yx } from "./041-build-win.js";
function yo(className, al2, al3) {
  let al4 = Ys("button", className, al2);
  al4.type = "button";
  al4.addEventListener("click", () => {
    al4.blur();
    al3();
  });
  return al4;
}
function buildLine5(className, al2, al3, lines, al5) {
  let al6 = Ys("div", className);
  al6.style.left = al2 + "px";
  al6.style.top = al3 + "px";
  lines.forEach((line, index) =>
    al6.append(Ys("div", index > 0 && al5 ? "set-line " + al5 : "set-line", line)),
  );
  return al6;
}
function buildWindow3(al1, settings, opts) {
  let windowElement = Ys("div", "set-window hidden"),
    titleElement = Ys("div", "set-title");
  titleElement.append(Ys("span", "set-title-text", THIET_LAP));
  let canvasElement = Ys("div", "set-canvas"),
    closeElement = yo("set-close", "", () => alz(false));
  closeElement.setAttribute("aria-label", "Đóng");
  windowElement.append(titleElement, canvasElement, closeElement);
  let al8 = false,
    list = [],
    tabsElement = Ys("div", "set-tabs"),
    list2 = [],
    list3 = [];
  function buildActive(count) {
    list2.forEach((item, index) => item.classList.toggle("hidden", index !== count));
    list3.forEach((item, index) => item.classList.toggle("is-active", index === count));
  }
  function buildPage(alA, alB) {
    let count = list2.length,
      alD = Ys("div", "set-page " + alB);
    list2.push(alD);
    let tabElement = yo("set-tab", alA, () => buildActive(count));
    list3.push(tabElement);
    tabsElement.append(tabElement);
    canvasElement.append(alD);
    return alD;
  }
  canvasElement.append(tabsElement);
  function buildCheck(x, y, name, alD = {}) {
    let store = alD.store || settings,
      alF = store.byName.get(name),
      checkElement = yo("set-check", "", () => {
        let alH = store.toggle(name),
          alI = ac3[name];
        if (alI) {
          opts.notice(alI[alH ? 0 : 1], type6);
        }
      });
    checkElement.style.left = x + "px";
    checkElement.style.top = y + "px";
    checkElement.setAttribute("role", "checkbox");
    if (alD.off || (alF && alF.locked)) {
      checkElement.disabled = true;
      checkElement.classList.add("is-disabled");
    }
    list.push(() => {
      let alH = store.on(name) !== !!alD.invert;
      checkElement.classList.toggle("is-on", alH);
      checkElement.setAttribute("aria-checked", String(alH));
    });
    return checkElement;
  }
  let page = buildPage(THIET_LAP2, "set-page-setup");
  for (let alA of abZ) {
    let line = buildLine5("set-label", alA.x + 25, alA.y + 2, alA.lines, "is-sub");
    if (alA.off) {
      line.classList.add("is-disabled");
    }
    page.append(buildCheck(alA.x, alA.y, alA.name, alA), line);
  }
  page.append(buildLine5("set-label set-hint", 28, 58, lines, ""));
  if (opts.openSound) {
    let btnElement = yo("set-btn set-sound-btn", AM_THANH, () => opts.openSound());
    page.append(btnElement, buildLine5("set-label set-sound-label", 241, 46, lines2, "is-sub"));
  }
  if (opts.leave) {
    page.append(
      yo("set-btn set-thoat-char", LABELS104.char, () => opts.leave("char")),
      yo("set-btn set-thoat-logout", LABELS104.logout, () => opts.leave("logout")),
    );
  }
  let page2 = buildPage(PHIM_TAT, "set-page-keys"),
    buildKeys = (alD, alE, alF) => {
      let keysElement = Ys("div", "set-keys");
      keysElement.style.left = alE + "px";
      let keysElement2 = Ys("div", "set-keys");
      keysElement2.style.left = alF + "px";
      for (let [first, second, third] of alD) {
        for (let [first2, textContent] of [
          [keysElement, first],
          [keysElement2, second],
        ]) {
          let keyLineElement = Ys("div", "set-key-line", textContent);
          keyLineElement.style.color = third || "";
          first2.append(keyLineElement);
        }
      }
      page2.append(keysElement, keysElement2);
    };
  buildKeys(ac4, 12, 117);
  buildKeys(ac5, 337, 387);
  let page3 = buildPage(GUI_BUG, "set-page-bug");
  page3.append(buildLine5("set-label set-bug-intro", 12, 18, lines3, ""));
  page3.append(buildLine5("set-label set-bug-labels", 12, 141, lines4, ""));
  let chon = 0,
    list4 = [];
  [52, 132, 210, 273].forEach((item, index) => {
    let radioElement = yo("set-radio", "", () => {
      chon = index;
      buildOn();
    });
    radioElement.style.left = item + "px";
    radioElement.style.top = "142px";
    radioElement.setAttribute("role", "radio");
    list4.push(radioElement);
    let labelElement = Ys("div", "set-label", LABELS105[index]);
    labelElement.style.left = item + 16 + "px";
    labelElement.style.top = "141px";
    page3.append(radioElement, labelElement);
  });
  let inputElement = Ys("input", "set-input set-bug-title");
  inputElement.type = "text";
  inputElement.maxLength = VALUE_4014;
  inputElement.autocomplete = "off";
  let inputElement2 = Ys("textarea", "set-input set-bug-content");
  inputElement2.maxLength = VALUE_1205;
  inputElement2.placeholder = ac9;
  let now = 0,
    disabled = false,
    btnElement = yo("set-btn set-bug-ok", DONG_Y, () => {
      let now2 = Date.now(),
        text = inputElement.value.trim(),
        text2 = inputElement2.value.trim();
      if (!(
        disabled ||
        now2 - now < VALUE_1000 ||
        [...text].length < VALUE_624 ||
        [...text2].length < VALUE_624
      )) {
        now = now2;
        if (opts.sendBug(chon, text, text2)) {
          disabled = true;
          buildOn();
        }
      }
    }),
    btnElement2 = yo("set-btn set-bug-cancel", HUY, () => alv());
  page3.append(inputElement, inputElement2, btnElement, btnElement2);
  let buildRec = null;
  if (opts.rec) {
    let rec = opts.rec,
      line = buildLine5("set-label set-rec-hint", 12, 63, [abQ.hint], ""),
      btnElement = yo("set-btn set-rec-btn", abQ.start, () => rec.toggle()),
      btnElement2 = yo("set-btn set-rec-save", abQ.save, () => rec.download()),
      labelElement = Ys("div", "set-label set-rec-status");
    page3.append(line, btnElement, btnElement2, labelElement);
    if (!rec.supported) {
      btnElement.disabled = true;
      btnElement2.disabled = true;
      page3.append(buildLine5("set-label set-rec-note", 200, 88, [abQ.unsupported], ""));
    }
    buildRec = (alI) => {
      let alJ = alI.state === "rec";
      btnElement.textContent = alJ ? abQ.stop : abQ.start;
      btnElement.disabled =
        !rec.supported || (alI.state !== "idle" && alI.state !== "done" && !alJ);
      btnElement2.disabled = alI.state !== "done";
      labelElement.classList.toggle("is-rec", alJ);
      labelElement.textContent = alJ
        ? abQ.recording(alI.clock)
        : alI.state === "done"
          ? abQ.recorded(alI.clock)
          : "";
    };
    buildRec({ state: "idle", clock: "00:00" });
  }
  function buildOn() {
    list4.forEach((item, index) => {
      item.classList.toggle("is-on", index === chon);
      item.setAttribute("aria-checked", String(index === chon));
    });
    btnElement.disabled = disabled;
    btnElement2.disabled = disabled;
  }
  function alv() {
    chon = 0;
    inputElement.value = "";
    inputElement2.value = "";
    disabled = false;
    buildOn();
  }
  buildOn();
  let page4 = buildPage(HIEN_THI, "set-page-view");
  abR.forEach((item, index) => {
    let y = 20 + index * 42;
    page4.append(
      buildCheck(15, y, item.name, { store: item.may ? opts.may : null }),
      buildLine5("set-label", 40, y + 2, [item.label], ""),
    );
  });
  let alx = 20;
  abS.forEach((item) => {
    let alJ = alx;
    alx += 30 + item.options.length * 18;
    page4.append(buildLine5("set-label", 241, alJ + 2, [item.label], ""));
    item.options.forEach(([first, textContent], index) => {
      let radioElement = yo("set-radio", "", () => settings.set(item.name, first));
      radioElement.style.left = "246px";
      radioElement.style.top = alJ + 25 + index * 18 + "px";
      radioElement.setAttribute("role", "radio");
      let labelElement = Ys("div", "set-label", textContent);
      labelElement.style.left = "264px";
      labelElement.style.top = alJ + 24 + index * 18 + "px";
      page4.append(radioElement, labelElement);
      list.push(() => {
        let setting =
          item.name === "effects" && settings.get(item.name) === 1 ? 2 : settings.get(item.name);
        radioElement.classList.toggle("is-on", setting === first);
        radioElement.setAttribute("aria-checked", String(setting === first));
      });
    });
  });
  al1.append(windowElement);
  buildActive(0);
  function sync() {
    if (al8) {
      for (let alI of list) {
        alI();
      }
    }
  }
  function alz(alI) {
    if (al8 !== alI) {
      al8 = alI;
      windowElement.classList.toggle("hidden", !al8);
      if (al8) {
        buildActive(0);
        sync();
        opts.sound("ui.open");
      } else {
        let activeElement = document.activeElement;
        if (
          activeElement &&
          typeof activeElement.blur == "function" &&
          windowElement.contains(activeElement)
        ) {
          activeElement.blur();
        }
        opts.sound("ui.close");
      }
    }
  }
  return {
    el: windowElement,
    get open() {
      return al8;
    },
    toggle: () => alz(!al8),
    openTab(tab) {
      let alJ = { setup: 0, keys: 1, bug: 2, view: 3 }[tab || "setup"];
      alz(true);
      buildActive(alJ !== undefined && alJ >= 0 ? alJ : 0);
      ajU(windowElement);
    },
    close: () => alz(false),
    sync: sync,
    bugSent: () => alv(),
    bugUnlock: () => {
      disabled = false;
      buildOn();
    },
    recSync: (alI) => {
      if (buildRec) {
        buildRec(alI);
      }
    },
  };
}
var VLCM_TREO_NHE = "vlcm.treoNhe";
var TREO_NHE = "treoNhe";
function emitSettingsChanged({ bus, scene, ui: al3 = null, win: win = window }) {
  let al5 = 0;
  try {
    al5 = win.localStorage.getItem(VLCM_TREO_NHE) === "1" ? 1 : 0;
  } catch {
    al5 = 0;
  }
  let flag = false,
    flag2 = false,
    now = -1 / 0,
    timer = 0;
  function ala(lite) {
    if (scene.lite !== lite) {
      scene.lite = lite;
      if (al3) {
        al3.style.visibility = lite ? "hidden" : "";
      }
    }
  }
  function alb() {
    ala(al5 !== 0 && (flag || flag2) && performance.now() - now >= 15000);
  }
  let record = { name: TREO_NHE, key: -1, def: 0, values: [0, 1] },
    record2 = {
      byName: new Map([[TREO_NHE, record]]),
      get: (alf) => (alf === TREO_NHE ? al5 : undefined),
      on: (alf) => alf === TREO_NHE && al5 !== 0,
      set(alf, alg) {
        if (alf !== TREO_NHE || (alg !== 0 && alg !== 1)) {
          return false;
        }
        if (alg !== al5) {
          al5 = alg;
          try {
            win.localStorage.setItem(VLCM_TREO_NHE, String(alg));
          } catch {}
          alb();
          bus.emit("settings:changed", { key: TREO_NHE, value: alg });
        }
        return true;
      },
      toggle(alf) {
        record2.set(alf, record2.on(alf) ? 0 : 1);
        return record2.on(alf);
      },
    };
  bus.on("auto:state", (payload) => {
    flag = !!(payload && payload.on);
    alb();
  });
  bus.on("trochien:status", (payload) => {
    flag2 = !!(payload && payload.status && payload.status.isRunning);
    alb();
  });
  let ale = () => {
    now = performance.now();
    ala(false);
    clearTimeout(timer);
    timer = setTimeout(alb, 15000);
  };
  for (let alf of ["keydown", "wheel"]) {
    win.addEventListener(alf, ale, { capture: true, passive: true });
  }
  win.addEventListener(
    "pointerdown",
    (event) => {
      if (scene.lite) {
        event.stopPropagation();
        event.preventDefault();
      }
      ale();
    },
    { capture: true },
  );
  return record2;
}
var VALUE_80002 = 8000;
var NUMBERS16 = { char: 1, logout: 2 };
function sendLeaveGame({ bus, socket, ui: root }, notice) {
  let record = null,
    emitLeaveAllow = (mode) => {
      socket.close();
      bus.emit("leave:allow");
      bus.emit("account:left", { mode: mode });
    };
  socket.on(PACKET81.LeaveGame, (reader) => {
    let al8 = reader.u8() === 1,
      al9 = reader.left > 0 ? reader.str() : "";
    if (!record) {
      return;
    }
    let { mode, timer } = record;
    clearTimeout(timer);
    record = null;
    if (al8) {
      emitLeaveAllow(mode);
    } else {
      if (al9) {
        notice(al9);
      }
    }
  });
  bus.on("account:leave", (payload) => {
    let mode = payload && payload.mode === "logout" ? "logout" : "char";
    if (!record) {
      getBox({
        root: root,
        cls: "set-thoat-alert",
        text: mode === "logout" ? LABELS104.askLogout : LABELS104.askChar,
        buttons: [
          {
            label: "Xác nhận",
            cls: "set-thoat-ok",
            run: () => {
              if (!record) {
                if (!socket.open) {
                  emitLeaveAllow(mode);
                  return;
                }
                socket.send(NUMBERS96.LeaveGame, (writer) => writer.u8(NUMBERS16[mode]));
                socket.flush();
                record = {
                  mode: mode,
                  timer: setTimeout(() => {
                    record = null;
                    notice(LABELS104.slow);
                  }, VALUE_80002),
                };
              }
            },
          },
          { label: "Hủy bỏ", cancel: true },
        ],
      });
    }
  });
}
function buildTouch6() {
  let documentElement = typeof document < "u" ? document.documentElement : null;
  return !!(
    documentElement &&
    documentElement.classList &&
    documentElement.classList.contains("vl-touch")
  );
}
var VALUE_114 = 1;
var VALUE_213 = 2;
var VALUE_40002 = 4000;
a97({
  name: "settings",
  init(al1) {
    let { bus, socket, scene, renderer } = al1;
    al1.addStyle("css/settings.css");
    let win = null;
    function al7() {
      let alj =
          (settings.on("hidePlayers") ? VALUE_114 : 0) | (settings.on("hideNames") ? VALUE_213 : 0),
        VALUE_2 = settings.on("hideMonsterNames") ? VALUE_213 : 0;
      if (alj === 0 && VALUE_2 === 0) {
        scene.hideMask = null;
        return;
      }
      scene.hideMask = (alm) =>
        alm.isSelf || alm.alwaysShow
          ? 0
          : alm.kind === kind5
            ? alj
            : alm.kind === VALUE_374
              ? VALUE_2
              : 0;
      let target = scene.target;
      if (target && (scene.hideMask(target) & VALUE_114) !== 0) {
        al1.game.setTarget(null);
      }
    }
    function buildHideTasktrack(key, fxLevel) {
      switch (key) {
        case "hidePlayers":
        case "hideNames":
        case "hideMonsterNames":
          al7();
          break;
        case "fpsCap":
          renderer.minFrameMs = fxLevel > 0 ? 1000 / fxLevel : renderer.autoFrameMs || 0;
          break;
        case "renderScale":
          renderer.maxDpr = fxLevel / 100;
          window.dispatchEvent(new Event("resize"));
          break;
        case "effects":
          scene.fxLevel = fxLevel;
          break;
        case "hideTaskTrack":
          al1.ui.classList.toggle("set-hide-tasktrack", fxLevel !== 0);
          break;
        case "hideTeamInfo":
          al1.ui.classList.toggle("set-hide-teaminfo", fxLevel !== 0);
          break;
        default:
          break;
      }
    }
    let settings = new SettingsStore({
      onChange(key, fxLevel) {
        buildHideTasktrack(key, fxLevel);
        bus.emit("settings:changed", { key: key, value: fxLevel });
        if (win) {
          win.sync();
        }
      },
      send: (alj, alk) => socket.send(PACKET5.Set, (writer) => writer.u8(alj).i32(alk)),
    });
    al1.game.settings = settings;
    let notice = (text, type = 0) => bus.emit("notice", { type: type, text: text }),
      element = al1.ui.querySelector(".audio-btn"),
      timer = 0,
      mobile = buildTouch6(),
      element2 = null,
      element3 = null,
      alg = new mb({
        win: window,
        doc: document,
        canvas: () =>
          typeof document.getElementById == "function" ? document.getElementById("game") : null,
        mobile: mobile,
        tapAudio: () => {
          let record = { stream: null };
          bus.emit("audio:tap", record);
          return record.stream;
        },
        untapAudio: () => bus.emit("audio:untap"),
        notice: (text) => notice(text),
        confirm: (text, run) =>
          getBox({
            root: al1.ui,
            cls: "set-rec-alert",
            text: text,
            buttons: [
              { label: abQ.confirmOk, run: run },
              { label: abQ.confirmCancel, cancel: true },
            ],
          }),
        changed: () => {
          let alj = yx(alg.elapsed());
          if (win) {
            win.recSync({ state: alg.state, clock: alj });
          }
          let alk = alg.state === "rec";
          if (alk && !mobile && !element2) {
            element2 = document.createElement("div");
            element2.className = "set-rec-badge";
            let element = document.createElement("div");
            element.className = "set-rec-dot";
            element3 = document.createElement("div");
            element3.className = "set-rec-clock";
            element2.append(element, element3);
            element2.addEventListener("click", () => alg.stop("user"));
            al1.ui.append(element2);
          } else {
            if (!alk && element2) {
              element2.remove();
              element2 = null;
              element3 = null;
            }
          }
          if (element3) {
            element3.textContent = alj;
          }
        },
        text: abQ,
      });
    bus.on("net:state", (payload) => {
      if (payload && payload.state === "closed") {
        alg.stop("net");
      }
    });
    bus.on("kick", () => alg.stop("net"));
    let opts = {
      notice: notice,
      openSound: element ? () => element.click() : null,
      sendBug(chon, text, text2) {
        return socket.open
          ? (socket.send(PACKET5.BugReport, (writer) => writer.u8(chon).str(text).str(text2)),
            clearTimeout(timer),
            (timer = setTimeout(() => win && win.bugUnlock(), VALUE_40002)),
            true)
          : false;
      },
      sound: (id) => bus.emit("audio:play", { id: id }),
      mobile: mobile,
      wake: ajr(typeof window < "u" ? window : null),
      rec: {
        supported: alg.support.ok,
        toggle: () => alg.toggle(),
        download: () => alg.download(),
      },
      may: emitSettingsChanged({ bus: bus, scene: scene, ui: al1.ui }),
      leave: (mode) => bus.emit("account:leave", { mode: mode }),
    };
    if (buildTouch3()) {
      bus.on("settings:m", (payload) => {
        payload.opts = opts;
        win = payload.win;
      });
    } else {
      win = buildWindow3(al1.ui, settings, opts);
    }
    bus.on("settings:open", (payload) => win && win.openTab(payload && payload.tab));
    sendLeaveGame(al1, notice);
    socket.on(PACKET6.List, (reader) => {
      for (let alk = reader.u8(); alk > 0 && !reader.bad; alk--) {
        let key = reader.u8(),
          alm = reader.i32();
        if (!reader.bad) {
          settings.applyServer(key, alm);
        }
      }
    });
    socket.on(PACKET6.Set, (reader) => {
      let key = reader.u8(),
        all = reader.i32(),
        alm = reader.u8();
      if (!reader.bad) {
        settings.applyServer(key, all);
        if (alm === 3 && key >= 197 && key <= 201) {
          bus.emit("settings:locked", { key: key });
        }
      }
    });
    socket.on(PACKET6.BugReportOk, () => {
      clearTimeout(timer);
      if (win) {
        win.bugSent();
      }
      notice(text16, type6);
    });
    al1.onKey("KeyS", () => win && (win.open && buildMwBack(win.el) ? ajU(win.el) : win.toggle()));
    al1.onKey("Escape", () => win && win.close());
    for (let [event, second] of [
      ["KeyE", "hidePlayers"],
      ["KeyI", "hideNames"],
    ]) {
      al1.onKey(event, () => notice(ac3[second][settings.toggle(second) ? 0 : 1], type6));
    }
    bus.on("ui:players", (payload) => {
      let flag = !!(payload && payload.hide);
      for (let aln of ["hidePlayers", "hideNames"]) {
        if (settings.on(aln) !== flag) {
          settings.set(aln, flag ? 1 : 0);
          notice(ac3[aln][flag ? 0 : 1], type6);
        }
      }
    });
    let element4 = al1.ui.querySelector(".key-hints");
    if (element4) {
      element4.textContent += " · S thiết lập";
    }
    al1.game.guide = getGuide(al1, settings);
    al1.game.pcGuides = getPcGuides(al1);
  },
});
