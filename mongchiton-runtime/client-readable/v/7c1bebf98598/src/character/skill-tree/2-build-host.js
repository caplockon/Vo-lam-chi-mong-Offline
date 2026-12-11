import "./1-track-view.js";
import { f as buildLine } from "../../ui-kit/text-format.js";
import { x as getSrc } from "../../core/environment.js";
import {
  LABELS,
  MODE_2,
  TrackView,
  VALUE_250,
  VALUE_300,
  VALUE_8,
  buildY,
  set3,
  z,
} from "./1-track-view.js";
function buildHost(ownerDocument = document) {
  let map = new Map();
  if (
    !ownerDocument ||
    !ownerDocument.styleSheets ||
    typeof getComputedStyle != "function" ||
    typeof ownerDocument.querySelectorAll != "function"
  ) {
    return { scan: () => 0, bars: map, stop: () => {} };
  }
  let map2 = new Map(),
    text = "",
    map3 = new WeakMap(),
    a5 = (host) => host.className + "|" + (host.getAttribute("style") || "");
  if (typeof window < "u" && typeof window.addEventListener == "function") {
    window.addEventListener("resize", () => {
      map3 = new WeakMap();
    });
  }
  function a6() {
    for (let styleSheet of ownerDocument.styleSheets) {
      let ownerNode = styleSheet.ownerNode || styleSheet.href,
        aj = map2.get(ownerNode),
        cssRules = null;
      try {
        cssRules = styleSheet.cssRules;
      } catch {
        cssRules = null;
      }
      if (cssRules) {
        if (!aj || aj.n !== cssRules.length) {
          map2.set(ownerNode, { n: cssRules.length, set: z(cssRules, new Set()) });
          text = "";
          map3 = new WeakMap();
          ad = true;
        }
      } else {
        if (
          !aj &&
          styleSheet.href &&
          typeof fetch == "function" &&
          typeof CSSStyleSheet == "function"
        ) {
          map2.set(ownerNode, { n: -1, set: new Set() });
          fetch(styleSheet.href)
            .then((response) => response.text())
            .then((result) => {
              let cSSStyleSheet = new CSSStyleSheet();
              cSSStyleSheet.replaceSync(result.replace(/@import[^;]*;/g, ""));
              map2.set(ownerNode, { n: -1, set: z(cSSStyleSheet.cssRules, new Set()) });
              text = "";
              ad = true;
            })
            .catch(() => {});
        }
      }
    }
  }
  function a7() {
    if (!text) {
      let set = new Set(["textarea", '[style*="overflow"]']);
      for (let { set: set2 } of map2.values()) {
        for (let aj of set2) {
          set.add(aj);
        }
      }
      text = [...set]
        .filter((item) => {
          try {
            ownerDocument.querySelector(item);
            return true;
          } catch {
            return false;
          }
        })
        .join(",");
    }
    return text;
  }
  function buildHost(host) {
    if (host.closest("#debug-overlay, .vsb-none") || !(host instanceof HTMLElement)) {
      return false;
    }
    if (!map.has(host)) {
      let ai = a5(host);
      if (map3.get(host) === ai) {
        return false;
      }
      let computedStyle = getComputedStyle(host);
      if (!buildY(computedStyle) || computedStyle.getPropertyValue("scrollbar-width") === "none") {
        map3.set(host, ai);
        return false;
      }
      host.classList.add("vsb-host");
      map.set(host, new TrackView(host));
    }
    return true;
  }
  function a9(ah, ai) {
    return ah.matches(ai) ? [ah, ...ah.querySelectorAll(ai)] : [...ah.querySelectorAll(ai)];
  }
  function scan(ah) {
    a6();
    let set2 = new Set(),
      aj = a7(),
      ak = ah && typeof ah.querySelectorAll == "function" ? ah : null;
    if (!ak) {
      ad = false;
      set.clear();
    }
    if (aj) {
      for (let host of ak ? a9(ak, aj) : ownerDocument.querySelectorAll(aj)) {
        if (buildHost(host)) {
          set2.add(host);
        }
      }
    }
    for (let [first, second] of map) {
      if (!(ak && !ak.contains(first))) {
        if (!set2.has(first) || !second.measure()) {
          second.destroy();
          map.delete(first);
        }
      }
    }
    return map.size;
  }
  function ab() {
    a6();
    let ah = a7(),
      set2 = [...set].filter((item) => item.isConnected);
    set.clear();
    if (ah && set2.length > 0) {
      for (let aj of set2) {
        for (let host of a9(aj, ah)) {
          buildHost(host);
        }
      }
      for (let [first, second] of map) {
        if (set2.some((item) => item.contains(first)) && !first.matches(ah)) {
          second.destroy();
          map.delete(first);
        }
      }
    }
    for (let [first, second] of map) {
      if (!second.measure()) {
        second.destroy();
        map.delete(first);
      }
    }
  }
  let set = new Set(),
    ad = true;
  if (typeof MutationObserver == "function" && ownerDocument.documentElement) {
    new MutationObserver((ah) => {
      if (!ad) {
        for (let ai of ah) {
          if (ai.type === "childList") {
            for (let addedNode of ai.addedNodes) {
              if (addedNode.nodeType === 1) {
                set.add(addedNode);
              }
            }
          } else {
            set.add(ai.target);
          }
        }
        if (set.size > VALUE_300) {
          ad = true;
          set.clear();
        }
      }
    }).observe(ownerDocument.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class"],
    });
  }
  let af = 0,
    timer = setInterval(() => {
      if (ownerDocument.visibilityState !== "hidden") {
        let ah = ++af % VALUE_8 === 0;
        if (ah) {
          map3 = new WeakMap();
        }
        if (ad || ah) {
          scan();
        } else {
          ab();
        }
      }
    }, VALUE_250);
  scan();
  set3.add(scan);
  return {
    scan: scan,
    bars: map,
    stop: () => {
      clearInterval(timer);
      set3.delete(scan);
    },
  };
}
var src = getSrc("/art/program526/skin/ui.tse/");
var VALUE_23 = 2;
function D(panel, a1, a2 = false) {
  buildLine(panel, a1, undefined, a2);
  let max = VALUE_23 - Math.floor(a1.leading / 2);
  panel.style.paddingTop = Math.max(max, 0) + "px";
  panel.style.marginTop = Math.min(max, 0) + "px";
  return panel;
}
var VALUE_16 = 1;
var VALUE_24 = 2;
var tab = 3;
var TAB_4 = 4;
var TAB_5 = 5;
var VALUE_17 = 1;
var id = 2;
var id2 = 3;
var NUMBERS5 = [100, 250, 450, 700, 1000, 1400, 1900];
var src2 = getSrc("/art/program526/skin/sceneRes.tse/");
function Je(a0) {
  return {
    id: a0.id,
    name: a0.name,
    desc: a0.desc !== undefined ? a0.desc : a0.des || "",
    iconBig: a0.iconBig || 0,
    tab: tab,
    mode: a0.useway === 1 ? 0 : MODE_2,
    skillType: 2,
    book: a0.book || 0,
    needLevel: 0,
    cdOwn: a0.coolMs || 0,
    depParam: a0.depParam || 0,
    depValue: a0.depValue || 0,
    bookName: a0.bookName || "",
  };
}
var ID_50000 = 50000;
var ID_90001 = 90001;
var VALUE_100 = 100;
var pos = [
  null,
  [125, 16],
  [125, 135],
  [125, 254],
  [23, 62],
  [68, 102],
  [23, 181],
  [68, 221],
  [23, 300],
  [68, 340],
  [196, 13],
  [196, 68],
  [196, 123],
  [196, 178],
  [196, 233],
  [196, 288],
  [196, 343],
];
var pos2 = [
  null,
  [125, 13],
  [125, 84],
  [125, 155],
  [125, 226],
  [125, 297],
  [23, 59],
  [23, 130],
  [23, 201],
  [23, 272],
  [23, 343],
  [196, 48],
  [196, 120],
  [196, 190],
  [196, 262],
];
var pos3 = [
  null,
  [34, 32],
  [83, 32],
  [132, 32],
  [181, 32],
  [34, 72],
  [83, 72],
  [132, 72],
  [181, 72],
  [34, 169],
  [83, 169],
  [132, 169],
  [181, 169],
  [34, 243],
  [83, 243],
  [132, 243],
  [181, 243],
  [33, 329],
  [82, 329],
  [131, 329],
  [180, 329],
];
var lines = [
  { src: src + "ui.kungfu.tree.line.light.4.png", x: 132, y: 53, order: 2 },
  { src: src + "ui.kungfu.tree.line.light.4.png", x: 132, y: 172, order: 3 },
  { src: src + "ui.kungfu.tree.line.light.5.png", x: 30, y: 26, order: 4 },
  { src: src + "ui.kungfu.tree.line.light.2.png", x: 60, y: 70, order: 5 },
  { src: src + "ui.kungfu.tree.line.light.5.png", x: 30, y: 146, order: 6 },
  { src: src + "ui.kungfu.tree.line.light.2.png", x: 60, y: 190, order: 7 },
  { src: src + "ui.kungfu.tree.line.light.5.png", x: 30, y: 264, order: 8 },
  { src: src + "ui.kungfu.tree.line.light.2.png", x: 60, y: 308, order: 9 },
  { src: src + "ui.kungfu.tree.line.light.1.png", x: 203, y: 50, order: 11 },
  { src: src + "ui.kungfu.tree.line.light.1.png", x: 203, y: 105, order: 12 },
  { src: src + "ui.kungfu.tree.line.light.1.png", x: 203, y: 160, order: 13 },
  { src: src + "ui.kungfu.tree.line.light.1.png", x: 203, y: 215, order: 14 },
  { src: src + "ui.kungfu.tree.line.light.1.png", x: 203, y: 270, order: 15 },
  { src: src + "ui.kungfu.tree.line.light.1.png", x: 203, y: 325, order: 16 },
];
var lines2 = [
  { src: src + "ui.kungfu.tree.line.light.7.png", x: 132, y: 50, order: 2 },
  { src: src + "ui.kungfu.tree.line.light.7.png", x: 132, y: 121, order: 3 },
  { src: src + "ui.kungfu.tree.line.light.7.png", x: 132, y: 192, order: 4 },
  { src: src + "ui.kungfu.tree.line.light.7.png", x: 132, y: 263, order: 5 },
  { src: src + "ui.kungfu.tree.line.light.5.png", x: 31, y: 24, order: 6 },
  { src: src + "ui.kungfu.tree.line.light.5.png", x: 31, y: 95, order: 7 },
  { src: src + "ui.kungfu.tree.line.light.5.png", x: 31, y: 166, order: 8 },
  { src: src + "ui.kungfu.tree.line.light.5.png", x: 31, y: 237, order: 9 },
  { src: src + "ui.kungfu.tree.line.light.5.png", x: 31, y: 308, order: 10 },
  { src: src + "ui.kungfu.tree.line.light.7.png", x: 203, y: 85, order: 12 },
  { src: src + "ui.kungfu.tree.line.light.7.png", x: 203, y: 227, order: 14 },
];
var lines3 = [
  { src: src + "ui.kungfu.other.title1.png", x: 13, y: 13, order: 0 },
  { src: src + "ui.kungfu.other.title3.png", x: 13, y: 137, order: 0 },
  { src: src + "ui.kungfu.other.title4.png", x: 13, y: 309, order: 0 },
  { src: src + "ui.kungfu.tree.line.light.7.png", x: 41, y: 205, order: 13 },
  { src: src + "ui.kungfu.tree.line.light.7.png", x: 91, y: 205, order: 14 },
  { src: src + "ui.kungfu.tree.line.light.7.png", x: 140, y: 205, order: 15 },
  { src: src + "ui.kungfu.tree.line.light.7.png", x: 189, y: 205, order: 16 },
];
var J = [
  { id: VALUE_17, label: LABELS["门派绝学"], cls: "is-party", pos: pos, lines: lines },
  { id: id, label: LABELS["江湖绝学"], cls: "is-jianghu", pos: pos2, lines: lines2 },
  { id: id2, label: LABELS["其他绝学"], cls: "is-other", pos: pos3, lines: lines3 },
];
var src3 = src + "ui.kungfu.ico.fit.png";
var src4 = src + "ui.kungfu.ico.add.png";
var VALUE_60 = 60;
var fixeds = [];
for (let index = 0; index <= VALUE_60; index++) {
  fixeds.push((index / VALUE_60).toFixed(4));
}
function getSrc2(icon) {
  return getSrc("/res/data/ico_jpg/icon_" + (icon | 0) + ".jpg");
}
function pe(a0) {
  return a0 < 6 ? (a0 - 1) * 39 : 109 + (a0 - 1) * 39;
}
function Tt(def) {
  switch (def.tab) {
    case VALUE_16:
      return VALUE_17;
    case VALUE_24:
      return id;
    case tab:
    case TAB_4:
    case TAB_5:
      return id2;
    default:
      return 0;
  }
}
function p(a0, className, textContent) {
  let element = document.createElement(a0);
  element.className = className;
  if (textContent !== undefined) {
    element.textContent = textContent;
  }
  return element;
}
function I(src, x, y, className) {
  let a4 = p("img", className);
  a4.alt = "";
  a4.draggable = false;
  a4.src = src;
  a4.style.left = x + "px";
  a4.style.top = y + "px";
  return a4;
}
export {
  D,
  I,
  ID_50000,
  ID_90001,
  J,
  Je,
  NUMBERS5,
  TAB_4,
  TAB_5,
  Tt,
  VALUE_100,
  VALUE_16,
  VALUE_17,
  VALUE_24,
  VALUE_60,
  buildHost,
  fixeds,
  getSrc2,
  id,
  id2,
  p,
  pe,
  src,
  src2,
  src3,
  src4,
  tab,
};
