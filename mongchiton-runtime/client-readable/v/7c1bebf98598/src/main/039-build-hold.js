import "./038-build-lead-icon.js";
import { G as acl, K as SkillTree } from "../character/skill-tree.js";
import { b as aiv } from "../core/data-fetch.js";
import { f as aiA, h as aiC } from "../core/hotkeys-and-open-events.js";
import { d as ajP } from "../ui-kit/window-placement.js";
import { a as akc } from "../ui-kit/art-cache.js";
import { If, PACKET5, PACKET6, readRecord191 } from "./037-eid.js";
import {
  DATA_GUIDE_JSON,
  HUONG_DAN_TAN_THU,
  VALUE_192,
  VALUE_232,
  VALUE_262,
  VALUE_4004,
  VALUE_407,
  VALUE_8000,
  XU,
  buildGlowLon,
  buildLeadIcon,
  buildOn2,
  buildStep,
  buildTouch,
  cx,
  fx,
  hx,
  zU,
} from "./038-build-lead-icon.js";
var NUMBERS13 = { 11: 13, 15: 16 };
function dQ(al1) {
  return String(al1)
    .replace(/Nhấp chuột/g, "Chạm")
    .replace(/nhấp chuột/g, "chạm");
}
var VALUE_103 = 10;
var KIND_32 = 3;
var VALUE_6004 = 600;
var ACT_1 = 1;
var ACT_3 = 3;
var id = 0;
function rx(al1, al2) {
  for (let al3 of al1.querySelectorAll(".skill-slot")) {
    if (al3.dataset && al3.dataset.slot === String(al2)) {
      return al3;
    }
  }
  return null;
}
function find(al1) {
  let al2 = (al5) => al5.offsetWidth > 0 && al5.offsetHeight > 0,
    al3 = (al5) => [...al1.querySelectorAll(al5)].find(al2),
    al4 = al3(".nvm-hangs") || al3(".nvm-a-npc, .nvm-npc-bar") || al1.querySelector(".tp-tip");
  return al4 ? al4.querySelector(".q-go") || al4 : null;
}
var gQ = {
  1: { sel: ".npc-col-task", side: "bottom", dx: 30, at: 30, gap: 60 },
  2: { sel: ".npc-under-next", side: "bottom", dx: 30, at: 30, gap: 60 },
  3: { sel: ".npc-col-task", side: "bottom", dx: 30, at: 30, gap: 60 },
  19: { sel: ".npc-col-func", side: "left" },
  4: { sel: ".task-tracker", side: "left", link: true },
  11: { sel: ".task-tracker", side: "left", link: true },
  15: { sel: ".task-tracker", side: "bottom", link: true, dx: 40, at: 40, gap: 47 },
  5: { sel: ".hud-fn-task", side: "top" },
  6: { find: find, side: "bottom", dx: 35, at: 35, gap: 50, maxH: 15 },
  8: { find: find, side: "bottom", dx: 35, at: 35, gap: 50, maxH: 15 },
  9: { sel: ".hud-fn-backpack", side: "top" },
  12: { sel: ".jump-btn", side: "top" },
  10: { sel: () => (id > 0 ? '.it-bslot[data-item="' + id + "\x22]" : ""), side: "left" },
  14: { sel: ".hud-shortcuts", side: "top" },
  17: { sel: ".hud-fn-ride", side: "top" },
  18: { sel: ".hud-fn-ride", side: "top" },
  20: { sel: ".it-shop-list", side: "left" },
  21: { sel: ".chat-input", side: "top" },
  22: { sel: ".chat-input", side: "top" },
  23: { sel: ".chat-input", side: "top" },
  24: { find: (al1) => rx(al1, 10), side: "top" },
  25: { find: (al1) => rx(al1, 9), side: "top" },
  26: { find: (al1) => rx(al1, 8), side: "top" },
};
var lx = (element) => (element && element.getClientRects().length > 0 ? element : null);
var bQ = {
  5: { sel: ".mkh-i-g-nhiem-vu", side: "left" },
  9: { sel: ".mkh-i-tui-do", side: "top" },
  12: { sel: ".mkh-dk-jump", side: "top" },
  14: { sel: ".mkh-dk-s0", side: "top" },
  21: {
    find: (al1) => lx(al1.querySelector(".chat-input")) || al1.querySelector(".mkh-i-chat-nut"),
    side: "top",
  },
  22: {
    find: (al1) => lx(al1.querySelector(".chat-input")) || al1.querySelector(".mkh-i-chat-nut"),
    side: "top",
  },
  23: {
    find: (al1) => lx(al1.querySelector(".chat-input")) || al1.querySelector(".mkh-i-chat-nut"),
    side: "top",
  },
  24: { sel: ".mkh-dk-s9", side: "left" },
  25: { sel: ".mkh-dk-s8", side: "left" },
  26: { sel: ".mkh-dk-s7", side: "left" },
};
var set9 = new Set([17, 18]);
function buildOn8(key) {
  return (
    (typeof document < "u" &&
      document.documentElement &&
      document.documentElement.classList.contains("mk-on") &&
      bQ[key]) ||
    gQ[key]
  );
}
function fs(al1, className, textContent) {
  let element = document.createElement(al1);
  element.className = className;
  if (textContent !== undefined) {
    element.textContent = textContent;
  }
  return element;
}
function buildLine4(textElement, al2) {
  for (let al3 of acl(al2)) {
    let lineElement = fs("div", "lead-line");
    for (let al5 of al3) {
      let al6 = fs("span", "", al5.text);
      if (al5.color) {
        al6.style.color = al5.color;
      }
      lineElement.append(al6);
    }
    if (al3.length === 0) {
      lineElement.append(fs("span", "", "\u00a0"));
    }
    textElement.append(lineElement);
  }
}
function Mf(fragmentShader, element) {
  let rect = element.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) {
    return null;
  }
  let rect2 = fragmentShader.getBoundingClientRect(),
    al5 =
      fragmentShader.offsetWidth > 0 && rect2.width > 0
        ? rect2.width / fragmentShader.offsetWidth
        : 1,
    al6 =
      fragmentShader.offsetHeight > 0 && rect2.height > 0
        ? rect2.height / fragmentShader.offsetHeight
        : 1;
  return {
    x: (rect.left - rect2.left) / al5,
    y: (rect.top - rect2.top) / al6,
    w: rect.width / al5,
    h: rect.height / al6,
  };
}
var VL_STICK_VL_JOY = ".vl-stick, .vl-joy";
var LABELS20 = [
  "pointerdown",
  "pointerup",
  "pointercancel",
  "mousedown",
  "mouseup",
  "click",
  "dblclick",
  "contextmenu",
];
function vQ(tip, box) {
  let set = new Set(),
    al4 = false,
    al5 = (event) => {
      event.stopImmediatePropagation();
      if (event.cancelable) {
        event.preventDefault();
      }
    },
    al6 = (event) => {
      let target = event.target;
      if (
        !(target instanceof Element) ||
        tip.contains(target) ||
        target.closest(VL_STICK_VL_JOY) ||
        (target.tagName === "CANVAS" && !target.closest("#ui")) ||
        getComputedStyle(tip).visibility === "hidden"
      ) {
        return false;
      }
      let rect = box.getBoundingClientRect();
      return (
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom
      );
    },
    al7 = (event) => {
      switch (event.type) {
        case "pointerdown":
          al4 = al6(event);
          if (al4) {
            set.add(event.pointerId);
            al5(event);
          }
          return;
        case "pointerup":
        case "pointercancel":
          if (set.delete(event.pointerId) && event.type === "pointerup") {
            al5(event);
          }
          return;
        case "mousedown":
          al4 = al6(event);
          break;
        default:
          if (!al4) {
            return;
          }
      }
      if (al6(event)) {
        al5(event);
      }
    };
  for (let al8 of LABELS20) {
    window.addEventListener(al8, al7, true);
  }
  return () => LABELS20.forEach((item) => window.removeEventListener(item, al7, true));
}
function buildHold(fragmentShader, al2, al3) {
  let map = new Map(),
    timer = 0,
    al6 = null;
  function al7(key) {
    let ali = map.get(key);
    return (ali && ali.def) || buildOn8(key);
  }
  function al8(key) {
    let ali = al7(key),
      alj = ali && ali.sel ? (typeof ali.sel == "function" ? ali.sel() : ali.sel) : "";
    return ali && ali.find
      ? ali.find(fragmentShader)
      : alj
        ? fragmentShader.querySelector(alj)
        : null;
  }
  function al9(key) {
    let ali = al8(key),
      alj = ajP();
    return !!ali && alj.length > alj.findIndex((item) => item.contains(ali)) + 1;
  }
  function ala(key) {
    let ali = al7(key);
    if (ali && ali.rect) {
      return ali.rect(fragmentShader);
    }
    let element = al8(key),
      alk = element ? Mf(fragmentShader, element) : null;
    return !alk || !ali.link ? alk : alb(element, alk) || alk;
  }
  function alb(element, ali) {
    let element2 = element.querySelector(".tt-body"),
      alk = element2 ? Mf(fragmentShader, element2) : ali;
    if (!alk) {
      return null;
    }
    for (let element2 of element.querySelectorAll(".q-go")) {
      let alm = Mf(fragmentShader, element2);
      if (alm && alm.y >= alk.y - 1 && alm.y + alm.h <= alk.y + alk.h + 1) {
        return { x: ali.x, y: alm.y, w: Math.min(alm.x + alm.w, alk.x + alk.w) - ali.x, h: alm.h };
      }
    }
    return null;
  }
  function alc(key) {
    let ali = map.get(key),
      alj = ala(key);
    if (!ali || !alj) {
      return false;
    }
    if (ali.mk) {
      if (al8(key)) {
        ald(ali.tip, al8(key));
      }
      fx(
        fragmentShader,
        ali.tip,
        alj,
        ali.box,
        ali.arrow,
        ali.glow,
        ali.def && ali.def.prefer
          ? ali.def.prefer
          : !ali.def && al7(key).side === "bottom"
            ? ["bottom", "top", "right", "left"]
            : null,
      );
      return true;
    }
    let offsetWidth = ali.box.offsetWidth,
      offsetHeight = ali.box.offsetHeight,
      x,
      y,
      alo,
      alp,
      side =
        al7(key).side === "left" && buildTouch() && alj.x < fragmentShader.offsetWidth / 2
          ? "right"
          : al7(key).side;
    if (
      side === "bottom" &&
      buildTouch() &&
      alj.y +
        Math.min(alj.h, al7(key).maxH || alj.h) +
        (al7(key).gap || VALUE_262 * 2) +
        offsetHeight >
        fragmentShader.offsetHeight
    ) {
      side = "top";
    }
    if (side === "bottom") {
      let alr = al7(key),
        als = alj.x + (alr.dx === "mid" ? alj.w / 2 : Math.min(alr.dx || 0, alj.w)),
        alu = alj.y + Math.min(alj.h, alr.maxH || alj.h);
      x = als - (alr.at || 0);
      y = alu + (alr.gap || VALUE_262 * 2);
      alo = als;
      alp = alu + (y - alu) / 2;
      ali.arrow.style.transform = "rotate(180deg)";
    } else {
      if (side === "right") {
        alo = alj.x + alj.w + VALUE_262;
        alp = alj.y + Math.min(alj.h / 2, 48);
        x = alo + VALUE_262;
        y = alp - offsetHeight / 2;
        ali.arrow.style.transform = "rotate(90deg)";
      } else {
        if (side === "left") {
          alo = alj.x - VALUE_262;
          alp = alj.y + Math.min(alj.h / 2, 48);
          x = alo - VALUE_262 - offsetWidth;
          y = alp - offsetHeight / 2;
          ali.arrow.style.transform = "rotate(-90deg)";
        } else {
          alo = alj.x + alj.w / 2;
          alp = alj.y - VALUE_262;
          x = alo - offsetWidth / 2;
          y = alp - VALUE_262 - offsetHeight;
          ali.arrow.style.transform = "";
        }
      }
    }
    x = Math.max(0, Math.min(x, fragmentShader.offsetWidth - offsetWidth));
    y = Math.max(0, y);
    if (buildTouch()) {
      [x, y] = hx(
        x,
        y,
        offsetWidth,
        offsetHeight,
        fragmentShader.offsetWidth,
        fragmentShader.offsetHeight,
        6,
        XU(fragmentShader),
        { x: alj.x - 12, y: alj.y - 14, w: alj.w + 24, h: alj.h + 28 },
      );
    }
    ali.box.style.left = Math.round(x) + "px";
    ali.box.style.top = Math.round(y) + "px";
    ali.arrow.style.left = Math.round(alo - VALUE_192) + "px";
    ali.arrow.style.top = Math.round(alp - VALUE_232) + "px";
    if (ali.glow) {
      let alv = zU(alj, cx(fragmentShader)) || Math.max(alj.w + 24, alj.h + 28) > 52.5,
        [first, second] = alv ? [3, 3] : [12, 14];
      buildGlowLon(
        ali.glow,
        { x: alj.x - first, y: alj.y - second, w: alj.w + 2 * first, h: alj.h + 2 * second },
        alv,
      );
    }
    if (al8(key)) {
      ald(ali.tip, al8(key));
    }
    return true;
  }
  function ald(tip, ali) {
    if (typeof getComputedStyle != "function") {
      return;
    }
    let parentNode = ali;
    for (; parentNode.parentNode && parentNode.parentNode !== fragmentShader;) {
      parentNode = parentNode.parentNode;
    }
    let int = Number.parseInt(getComputedStyle(parentNode).zIndex, 10);
    if (!(int >= VALUE_407)) {
      tip.style.zIndex = "";
      return;
    }
    tip.style.zIndex = String(int);
    if (parentNode.compareDocumentPosition(tip) & 2) {
      fragmentShader.append(tip);
    }
  }
  function buildHold() {
    let flag = !!fragmentShader.querySelector(".tci-wrap"),
      ali = buildTouch() && [...map.values()].some((item) => item.steps);
    for (let key of [...map.keys()]) {
      let alk = map.get(key);
      if (!alc(key)) {
        if (alk.hold && alk.hold()) {
          alk.tip.classList.add("lead-hold");
        } else {
          (alk.onLost || al2)(key);
        }
      } else {
        let touch =
          (flag && (buildTouch() || alk.steps)) ||
          !!(alk.hold && alk.hold()) ||
          (ali && !alk.steps);
        alk.tip.classList.toggle("lead-hold", touch);
        if (!touch && al3) {
          al3(key);
        }
      }
    }
  }
  function alf() {
    if (map.size > 0 && !timer) {
      timer = setInterval(buildHold, VALUE_4004);
      window.addEventListener("resize", buildHold);
    } else {
      if (map.size === 0 && timer) {
        clearInterval(timer);
        timer = 0;
        if (typeof window.removeEventListener == "function") {
          window.removeEventListener("resize", buildHold);
        }
      }
    }
  }
  function closeLevelTip() {
    if (al6) {
      al6.remove();
      al6 = null;
    }
  }
  return {
    skip(alh) {
      return buildOn2() && set9.has(alh);
    },
    canShow(lastId) {
      let ali = al8(lastId),
        ancestor = ali && ali.closest ? ali.closest(".mkh-nvu") : null;
      if (ancestor && ancestor.matches(".is-pk-di, .is-pk")) {
        ancestor.dispatchEvent(new CustomEvent("m-man-hd"));
      }
      return ala(lastId) !== null;
    },
    mustShow(lastId) {
      let ali = al8(lastId);
      return !!(ali && ali.closest && ali.closest(".mkh-nvu, .mkh-dk, .mkh-luoi"));
    },
    show(key, ali, alj = {}) {
      this.hide(key);
      let alk = buildOn2(),
        steps = !!alj.title,
        tip = fs(
          "div",
          "lead-tip" +
            (steps ? " lead-steps" : "") +
            (alk ? " lead-mk" : "") +
            (alj.xuyen ? " lead-xuyen" : ""),
        );
      tip.dataset.stack = "none";
      let box = fs("div", "lead-box"),
        textElement = fs("div", "lead-text");
      if (alk) {
        textElement.append(...buildStep(alj.title || HUONG_DAN_TAN_THU, alj.no, alj.total));
      } else {
        if (steps) {
          textElement.append(fs("div", "lead-step", alj.title + " · Bước " + alj.no));
        }
      }
      buildLine4(textElement, ali);
      let alp = () => (alj.onClose || al2)(key),
        closeElement = fs("button", "lead-close");
      closeElement.type = "button";
      closeElement.setAttribute("aria-label", "Đóng");
      closeElement.addEventListener("click", alp);
      box.append(textElement, closeElement);
      if (alj.buttons && alj.buttons.length) {
        let btnsElement = fs("div", "lead-btns");
        for (let button of alj.buttons) {
          let className = alk
              ? button.label === "Bỏ qua"
                ? "lead-btn"
                : "lead-btn lead-vang"
              : "it-btn2 lead-btn",
            alz = fs("button", className, button.label);
          alz.type = "button";
          alz.addEventListener("click", (event) => {
            event.stopPropagation();
            button.run();
          });
          btnsElement.append(alz);
        }
        box.append(btnsElement);
      } else {
        if (buildTouch()) {
          box.addEventListener("click", alp);
        }
      }
      let arrow = fs("div", "lead-arrow"),
        glow = alj.glow || alk ? fs("div", "lead-glow") : null;
      if (glow) {
        tip.append(glow);
      }
      tip.append(box, arrow);
      fragmentShader.append(tip);
      let alu = alk && steps ? () => al9(key) : null,
        hold = alj.hold ? () => alj.hold() || !!(alu && alu()) : alu;
      map.set(key, {
        tip: tip,
        box: box,
        arrow: arrow,
        glow: glow,
        mk: alk,
        def: alj.anchor || null,
        onLost: alj.onLost || null,
        steps: steps,
        hold: hold,
        bo: alj.xuyen ? vQ(tip, box) : null,
      });
      alc(key);
      alf();
      buildHold();
    },
    held(lastId) {
      let ali = map.get(lastId);
      return !!ali && ali.tip.classList.contains("lead-hold");
    },
    hide(alh) {
      let ali = map.get(alh);
      if (ali) {
        if (ali.bo) {
          ali.bo();
        }
        ali.tip.remove();
        map.delete(alh);
        alf();
      }
    },
    showLevelTip(alh) {
      closeLevelTip();
      al6 = fs("div", buildOn2() ? "lead-level lead-mk" : "lead-level");
      let boxElement = fs("div", "lead-box"),
        textElement = fs("div", "lead-text");
      buildLine4(textElement, alh);
      let closeElement = fs("button", "lead-close");
      closeElement.type = "button";
      closeElement.setAttribute("aria-label", "Đóng");
      closeElement.addEventListener("click", closeLevelTip);
      boxElement.append(textElement, closeElement);
      al6.append(boxElement);
      fragmentShader.append(al6);
      if (buildOn2()) {
        let all = cx(fragmentShader);
        al6.style.setProperty("--lp", String(all));
        boxElement.style.width =
          Math.round(Math.min(300, fragmentShader.offsetWidth / all - 24) * all) + "px";
      }
      if (buildTouch()) {
        let alm = al6;
        boxElement.addEventListener("click", closeLevelTip);
        setTimeout(() => {
          if (al6 === alm) {
            closeLevelTip();
          }
        }, VALUE_8000);
      }
    },
    closeLevelTip: closeLevelTip,
    get count() {
      return map.size;
    },
  };
}
function getGuide(al1, settings) {
  let { bus, socket, game } = al1,
    skillTree = null,
    records = null,
    view = buildHold(
      al1.ui,
      (all) => skillTree && skillTree.close(all),
      (all) => skillTree && skillTree.seen(all),
    );
  buildLeadIcon(al1, settings);
  let save = (all) =>
    socket.send(PACKET5.GuideSave, (writer) =>
      writer
        .u8(all.type)
        .u8(all.done ? 1 : 0)
        .u8(all.id)
        .u8(all.count),
    );
  aiv(DATA_GUIDE_JSON)
    .then((result) => {
      let alm = (alo) => ((result.steps || []).find((step) => step.id === alo) || {}).content || "",
        view2 = {
          canShow: (lastId) => view.canShow(lastId),
          mustShow: (lastId) => view.mustShow(lastId),
          skip: (alo) => view.skip(alo),
          held: (lastId) => view.held(lastId),
          show: (alo, alp) =>
            view.show(alo, buildTouch() ? dQ((NUMBERS13[alo] && alm(NUMBERS13[alo])) || alp) : alp),
          hide: (alo) => view.hide(alo),
        };
      skillTree = new SkillTree(result, {
        view: view2,
        save: save,
        enabled: () => !settings.on("guideOff") && !aiC(),
      });
      if (records) {
        skillTree.load(records);
        records = null;
      }
    })
    .catch((error) => {
      akc.warn(
        "guide",
        "không nạp được " + DATA_GUIDE_JSON + ", hướng dẫn tân thủ tắt: " + error.message,
      );
    });
  aiA((all) => {
    if (all && skillTree) {
      skillTree.closeAll();
    }
  });
  socket.on(PACKET6.GuideList, (reader) => {
    let records2 = [];
    for (let aln = reader.u8(); aln > 0 && !reader.bad; aln--) {
      records2.push(readRecord191(reader));
    }
    if (!reader.bad) {
      if (skillTree) {
        skillTree.reset();
        skillTree.load(records2);
      } else {
        records = records2;
      }
    }
  });
  socket.on(PACKET6.GuideState, (reader) => {
    let record = readRecord191(reader);
    if (!reader.bad && skillTree) {
      skillTree.sync(record);
    }
  });
  let ala = (attackerId) => !!game.self && attackerId === game.self.id,
    alb = (all) => {
      if (skillTree) {
        all(skillTree);
      }
    },
    list = [],
    ald = (all, id2) => {
      let aln = game.items && typeof game.items.def == "function" ? game.items.def(id2) : undefined;
      if (!aln || !(aln.position >= 1 && aln.position <= 12)) {
        return false;
      }
      id = id2;
      let element = al1.ui.querySelector(".it-bslot");
      all.onTaskPrizeEquip(!!(element && element.getBoundingClientRect().width > 0));
      return true;
    };
  bus.on("item:gain", (payload) => {
    if (payload && payload.source === 0 && payload.id > 0) {
      let now = Date.now();
      list = list.filter((item) => now - item.at < 2000);
      list.push({ id: payload.id, at: now });
    }
  });
  bus.on("task:result", (payload) =>
    alb((alm) => {
      if (!(!payload || !payload.ok)) {
        if (payload.act === ACT_3) {
          let now = Date.now(),
            list2 = list.filter((item) => now - item.at < 2000);
          list = [];
          list2.some((item) => ald(alm, item.id));
        }
        if (payload.act === ACT_1) {
          setTimeout(() => alm.onTaskAccepted(payload.targetKind || ""), 0);
        } else {
          if (payload.act === ACT_3) {
            alm.onTaskHandedIn();
          }
        }
      }
    }),
  );
  bus.on("travel:started", () => alb((all) => all.onAutoPath()));
  bus.on("task:link", () => alb((all) => all.onAutoPath()));
  bus.on("task:init", (payload) =>
    alb((alm) => alm.onTaskInit((payload && payload.targetKind) || "")),
  );
  let record = { 0: "accept", 1: "doing", 2: "handin", 3: "talk" };
  bus.on("npc:guide", (payload) =>
    alb((alm) => {
      if (payload) {
        if (payload.kind === "menu") {
          alm.onNpcMenu(payload);
        } else {
          if (payload.kind === "task") {
            alm.onNpcTask(record[payload.state] || "");
          } else {
            if (payload.kind === "page") {
              alm.onNpcPage(record[payload.state] || "");
            } else {
              if (payload.kind === "func") {
                alm.onNpcFunction();
              }
            }
          }
        }
      }
    }),
  );
  bus.on("task:panel", (payload) =>
    alb((alm) => {
      if (payload) {
        if (payload.kind === "tab" && payload.tab === "able") {
          alm.onTaskPanelAble();
        } else {
          if (payload.kind === "select") {
            alm.onTaskPanelSelect(payload.state === 2);
          } else {
            if (payload.kind === "open" && !payload.open) {
              alm.onTaskPanelClose();
            }
          }
        }
      }
    }),
  );
  bus.on("npc:need-jump", () => alb((all) => all.onNeedJump()));
  bus.on("jump:mode", (payload) => {
    if (payload && payload.on) {
      alb((alm) => alm.onJumpButton());
    }
  });
  bus.on("mount:caught", () => alb((all) => all.onMountCaught()));
  bus.on("mount:ride", () => alb((all) => all.onMountRide()));
  bus.on("mount:level-up", () => alb((all) => all.onMountLevelUp()));
  bus.on("shop:item", () => alb((all) => all.onShopItem()));
  let alf = false,
    alg = () => {
      let items = game.items;
      if (!(alf || !items || typeof items.onChange != "function")) {
        alf = true;
        items.onChange((alm, aln) => {
          if (alm !== "added" || !Array.isArray(aln)) {
            return;
          }
          let skills = game.skills,
            level = game.attr ? game.attr.level : 0;
          if (!(!skills || typeof skills.slotUsed != "function" || level > VALUE_103)) {
            for (let alq of aln) {
              let alr = items.def(alq.id),
                als = alr && alr.kind === KIND_32 ? If(alq.id) : 0;
              if (als) {
                alb((alu) => {
                  let dragFrom = alu.onFirstDrug(als, (alw) => skills.slotUsed(alw));
                  if (dragFrom > 0) {
                    skills.setItemSlot(alq.slot, dragFrom);
                    if (buildOn2()) {
                      setTimeout(() => alu.onFirstDrugPlaced(als), VALUE_6004);
                    } else {
                      alu.onFirstDrugPlaced(als);
                    }
                  }
                });
              }
            }
          }
        });
      }
    };
  alg();
  bus.on("scene:enter", alg);
  let alh = (name) => {
      if (name === "backpack") {
        setTimeout(() => alb((alm) => alm.onFunction(name)), 0);
      } else {
        alb((alm) => alm.onFunction(name));
      }
    },
    ali = false;
  bus.on("ui:function", (payload) => {
    ali = true;
    Promise.resolve().then(() => {
      ali = false;
    });
    alh(payload.name);
  });
  for (let [event, name] of [
    ["KeyQ", "task"],
    ["KeyB", "backpack"],
    ["KeyN", "ride"],
  ]) {
    al1.onKey(event, () => {
      if (!ali) {
        alh(name);
      }
    });
  }
  bus.on("combat:hit", (payload) =>
    alb((alo) => {
      if (ala(payload.attackerId)) {
        alo.onSelfAttack();
      }
    }),
  );
  bus.on("skill:cast", (payload) =>
    alb((alo) => {
      if (ala(payload.casterId)) {
        alo.onSelfSkill();
      }
    }),
  );
  bus.on("shop:open", () => alb((aln) => setTimeout(() => aln.onShopOpened(), 300)));
  let level = 0;
  bus.on("self:info", () => {
    level = 0;
  });
  bus.on("self:attr", (payload) => {
    let alo = level;
    level = payload.level;
    if (alo > 0 && payload.level > alo) {
      alb((alp) => {
        let alq = alp.levelTip(payload.level);
        if (alq) {
          view.showLevelTip(alq);
        }
      });
    }
  });
  let alk = () => {
    alb((aln) => aln.closeAll());
    view.closeLevelTip();
  };
  bus.on("scene:loading", ({ progress }) => {
    if (progress < 1) {
      alk();
    }
  });
  bus.on("settings:changed", ({ key, value: alo }) => {
    if (key === "guideOff" && alo) {
      alk();
    }
  });
  return {
    view: view,
    get book() {
      return skillTree;
    },
  };
}
export { Mf, fs, getGuide };
