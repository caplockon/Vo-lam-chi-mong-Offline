import "./2-remove-attribute.js";
import { d as e, t as getSrc2, u as p } from "../art-cache.js";
import { n as T, o as Z, u as a4 } from "../../core/resource-decryption.js";
import { X, Xe, win } from "./1-win.js";
import { Bs, Qs, Ws, Y, ie, pt, zs } from "./2-remove-attribute.js";
function Xs(cssRules) {
  let map = new Map();
  for (let cssRule of cssRules) {
    if (!(!cssRule.style || typeof cssRule.selectorText != "string")) {
      for (let aa of (cssRule.style.getPropertyValue("animation-name") || "").split(",")) {
        let text = aa.trim();
        if (text && text !== "none") {
          map.set(
            text,
            map.has(text) ? map.get(text) + ",\x20" + cssRule.selectorText : cssRule.selectorText,
          );
        }
      }
    }
  }
  return map;
}
function vo(cssRules, a8) {
  let a9 = null;
  for (let cssRule of cssRules) {
    if (cssRule.cssRules) {
      let ad;
      if (
        typeof cssRule.name == "string" &&
        typeof CSSKeyframesRule < "u" &&
        cssRule instanceof CSSKeyframesRule
      ) {
        a9 = a9 || Xs(cssRules);
        ad = a9.get(cssRule.name);
      }
      vo(cssRule.cssRules, ad);
    }
    let style = cssRule.style;
    if (!style) {
      continue;
    }
    let props = null;
    for (let index = 0; index < style.length; index++) {
      let ag = style[index],
        propertyValue = style.getPropertyValue(ag);
      if (!Bs(propertyValue)) {
        continue;
      }
      let propertyPriority = style.getPropertyPriority(ag),
        ak = zs(propertyValue);
      Y.call(style, ag, ak.out, propertyPriority);
      if (!ak.ready) {
        (props || (props = [])).push([ag, propertyValue, propertyPriority]);
      }
    }
    if (props) {
      Qs(style, props, a8 !== undefined ? a8 : cssRule.selectorText);
    }
  }
}
var NUMBERS2 = { sheets: 0, ms: 0, held: 0, released: 0, mutMs: 0, flushMs: 0 };
function bo(sheet) {
  let cssRules = null;
  try {
    cssRules = sheet && sheet.cssRules;
  } catch {
    return;
  }
  if (cssRules) {
    let now = performance.now();
    vo(cssRules);
    NUMBERS2.sheets++;
    NUMBERS2.ms += performance.now() - now;
  }
}
function ae() {
  return a4("art") ? "on" : Z() ? (T("art") ? "on" : "off") : "wait";
}
var map11 = new Map();
function xo(addedNode) {
  if (!map11.has(addedNode)) {
    map11.set(addedNode, addedNode.media);
    addedNode.media = "not all";
  }
}
var map12 = new Map();
function Mo(addedNode) {
  if (map12.has(addedNode) || !At(addedNode)) {
    return;
  }
  let now = performance.now(),
    list = [],
    aa = (cssRules) => {
      for (let cssRule of cssRules) {
        if (cssRule.cssRules) {
          aa(cssRule.cssRules);
        }
        let style = cssRule.style;
        if (style) {
          for (let index = 0; index < style.length; index++) {
            let ag = style[index],
              propertyValue = style.getPropertyValue(ag);
            if (propertyValue.indexOf("url(") >= 0 && X(propertyValue)) {
              let propertyPriority = style.getPropertyPriority(ag);
              list.push([style, ag, propertyValue, propertyPriority]);
              Y.call(
                style,
                ag,
                propertyValue.replace(pt, (ak, al, propertyValue) =>
                  X(propertyValue) ? 'url("' + Xe + "\x22)" : ak,
                ),
                propertyPriority,
              );
            }
          }
        }
      }
    };
  aa(addedNode.sheet.cssRules);
  map12.set(addedNode, list);
  NUMBERS2.ms += performance.now() - now;
}
function ue(addedNode) {
  let a8 = map12.get(addedNode);
  if (a8) {
    map12.delete(addedNode);
    for (let [first, second, third, fourth] of a8) {
      Y.call(first, second, third, fourth);
    }
  }
}
function Yn(addedNode) {
  if (
    String(addedNode.rel).toLowerCase() === "stylesheet" &&
    !addedNode.isConnected &&
    !set7.has(addedNode) &&
    ae() !== "off"
  ) {
    xo(addedNode);
  }
}
function buildNoCors(a7, result) {
  if (!(
    a7.crossOrigin !== null ||
    a7.hasAttribute("data-no-cors") ||
    String(a7.rel).toLowerCase() !== "stylesheet"
  )) {
    try {
      if (new URL(String(result), document.baseURI).origin !== location.origin) {
        a7.crossOrigin = "anonymous";
      }
    } catch {}
  }
}
var Xn = false;
function Lo(addedNode) {
  set7.add(addedNode);
  ue(addedNode);
  Jt(addedNode);
  if (!Xn) {
    Xn = true;
    e(new Error("CSS ở nguồn khác không đọc được luật (CDN thiếu CORS): " + addedNode.href), {
      where: "style",
    });
  }
}
function kr(link) {
  if (link.sheet && !At(link)) {
    Lo(link);
  }
}
function Ar() {
  let a7 = 0;
  for (let key of map11.keys()) {
    if (key.isConnected && key.sheet) {
      a7++;
    }
  }
  return a7;
}
function Jt(addedNode) {
  let media = map11.get(addedNode);
  if (media !== undefined) {
    map11.delete(addedNode);
    addedNode.media = media;
  }
}
function At(addedNode) {
  try {
    return !!(addedNode.sheet && addedNode.sheet.cssRules);
  } catch {
    return false;
  }
}
var set7 = new WeakSet();
var set8 = new WeakSet();
function Qe(addedNode, a8) {
  if (!(addedNode.rel !== "stylesheet" || set7.has(addedNode))) {
    if (a8 === "off") {
      ue(addedNode);
      Jt(addedNode);
      return;
    }
    if (addedNode.sheet && !At(addedNode)) {
      Lo(addedNode);
      return;
    }
    if (At(addedNode)) {
      if (a8 === "on") {
        ue(addedNode);
        set7.add(addedNode);
        bo(addedNode.sheet);
      } else {
        Mo(addedNode);
      }
      Jt(addedNode);
      return;
    }
    xo(addedNode);
    if (!set8.has(addedNode) && !At(addedNode)) {
      set8.add(addedNode);
      addedNode.addEventListener(
        "load",
        () => {
          set8.delete(addedNode);
          Qe(addedNode, ae());
        },
        { once: true },
      );
      addedNode.addEventListener(
        "error",
        () => {
          set8.delete(addedNode);
          Jt(addedNode);
        },
        { once: true },
      );
    }
  }
}
function Vn(addedNode, a8) {
  if (!set7.has(addedNode)) {
    if (a8 === "wait") {
      Mo(addedNode);
      return;
    }
    ue(addedNode);
    if (a8 === "on") {
      set7.add(addedNode);
      bo(addedNode.sheet);
    }
  }
}
var De = null;
function Ue() {
  if (!ie || typeof document > "u") {
    return;
  }
  let a7 = ae();
  for (let addedNode of document.querySelectorAll('link[rel="stylesheet"]')) {
    Qe(addedNode, a7);
  }
  for (let addedNode of document.querySelectorAll("style")) {
    Vn(addedNode, a7);
  }
  if (a7 !== "off" && !De && typeof win.MutationObserver == "function") {
    De = new win.MutationObserver((aa) => {
      let ab = ae();
      for (let ac of aa) {
        for (let addedNode of ac.addedNodes) {
          if (addedNode.tagName === "LINK") {
            Qe(addedNode, ab);
          } else {
            if (addedNode.tagName === "STYLE") {
              Vn(addedNode, ab);
            }
          }
        }
      }
    });
    De.observe(document.head || document.documentElement, { childList: true });
  }
}
Ws();
var VALUE_30 = 30;
var VALUE_120 = 120;
var map13 = new Map([["cycle_stage", { ticks: 24, loopFrom: 12 }]]);
function _r(a7) {
  return ln(a7, "program526/skin/skin.tse", "cycle_stage", { mode: "tick" });
}
var map14 = new Map();
var map15 = new Map();
var map16 = new Map();
var set9 = new Set();
function Co(file, id, mode = "auto") {
  let aa = file + "|" + id + "|" + mode,
    ab = map14.get(aa);
  if (!ab) {
    ab = Promise.resolve()
      .then(() => p(file))
      .then((result) => {
        let entry = result.get(id);
        if (!entry || entry.error) {
          return null;
        }
        let frames = entry.frames > 1 ? entry.frames : 1,
          ag = entry.live ? map13.get(entry.name) : null,
          ticks = ag
            ? ag.ticks
            : entry.live && entry.live.ticks > 1 && entry.live.ticks <= VALUE_120
              ? entry.live.ticks
              : 0,
          mode2 = mode === "auto" ? (frames > 1 ? "frame" : ticks ? "tick" : "") : mode,
          urls = [];
        if (mode2 === "frame" && frames > 1) {
          for (let index = 1; index <= frames; index++) {
            urls.push(getSrc2(file, id, { frame: index, version: result.version }));
          }
          return {
            urls: urls,
            mode: "frame",
            entry: entry,
            box: { x: entry.x || 0, y: entry.y || 0, w: entry.w, h: entry.h },
          };
        }
        if (mode2 === "tick" && ticks) {
          for (let index = 0; index < ticks; index++) {
            urls.push(getSrc2(file, id, { tick: index, version: result.version }));
          }
          let live = entry.live;
          return {
            urls: urls,
            mode: "tick",
            entry: entry,
            box: { x: live.x, y: live.y, w: live.w, h: live.h },
            loopFrom: ag ? ag.loopFrom : 0,
          };
        }
        return null;
      })
      .catch(() => {
        map14.delete(aa);
        return null;
      });
    map14.set(aa, ab);
  }
  return ab;
}
function ti(src) {
  let a8 = map15.get(src);
  if (!a8) {
    let image = new Image();
    image.decoding = "async";
    image.src = src;
    map16.set(src, image);
    a8 = (
      typeof image.decode == "function"
        ? image.decode()
        : new Promise((resolve, reject) => {
            image.onload = () => resolve();
            image.onerror = reject;
          })
    )
      .then(
        () => true,
        () => image.complete && image.naturalWidth > 0,
      )
      .then((result) => {
        if (result) {
          set9.add(src);
        }
      });
    map15.set(src, a8);
  }
  return a8;
}
function Or(result) {
  return !!result && result.urls.every((url) => set9.has(url));
}
var map17 = new Map();
var map18 = new WeakMap();
var map19 = new WeakMap();
var ei = 1;
var frameRequest = 0;
var intersectionObserver = null;
function ni() {
  if (!intersectionObserver && typeof IntersectionObserver == "function") {
    intersectionObserver = new IntersectionObserver((a7) => {
      for (let a8 of a7) {
        let target = a8.target,
          aa = map17.get(target);
        if (aa) {
          aa.visible = a8.isIntersecting;
        } else {
          if (a8.isIntersecting && target.isConnected !== false && map18.has(target)) {
            let ab = map18.get(target);
            map18.delete(target);
            ab.visible = true;
            map17.set(target, ab);
            rn();
          }
        }
      }
    });
  }
  return intersectionObserver;
}
function pe(node, src) {
  if (node.tagName === "IMG") {
    node.src = src;
  } else {
    node.style.backgroundImage = 'url("' + src + "\x22)";
  }
}
var VALUE_48 = 48;
var si = 1000 / 15;
var ko = 0;
var now = 0;
function So(now2) {
  frameRequest = 0;
  let a8 = ko <= VALUE_48 || now2 - now >= si - 1;
  if (a8) {
    now = now2;
  }
  let a9 = 0;
  for (let aa of map17.values()) {
    if (aa.node.isConnected === false) {
      map17.delete(aa.node);
      if (aa.loop) {
        map18.set(aa.node, aa);
        if (intersectionObserver) {
          intersectionObserver.unobserve(aa.node);
          intersectionObserver.observe(aa.node);
        }
      } else {
        if (intersectionObserver) {
          intersectionObserver.unobserve(aa.node);
        }
      }
      continue;
    }
    let urlCount = aa.urls.length,
      shown = Math.max(0, Math.floor((now2 - aa.start) / aa.frameMs)),
      ad = false;
    if (aa.loop) {
      shown =
        shown < urlCount ? shown : aa.loopFrom + ((shown - aa.loopFrom) % (urlCount - aa.loopFrom));
    } else {
      if (shown >= urlCount - 1) {
        shown = urlCount - 1;
        ad = true;
      }
    }
    if (aa.visible) {
      a9++;
    }
    if (shown !== aa.shown && ((aa.visible && a8) || ad)) {
      aa.shown = shown;
      pe(aa.node, aa.urls[shown]);
    }
    if (ad) {
      cn(aa.node);
      if (aa.onDone) {
        aa.onDone();
      }
    }
  }
  ko = a9;
  rn();
}
function rn() {
  if (!frameRequest && map17.size > 0) {
    frameRequest =
      typeof requestAnimationFrame == "function"
        ? requestAnimationFrame(So)
        : setTimeout(() => So(performance.now()), 1000 / VALUE_30);
  }
}
function cn(node) {
  if ((map17.delete(node) || map18.delete(node)) && intersectionObserver) {
    intersectionObserver.unobserve(node);
  }
}
function ln(luck, file, id, aa = {}) {
  let loop = aa.loop !== false,
    key = file + "|" + id + "|" + (aa.mode || "auto") + "|" + (aa.fps || VALUE_30),
    ad = map19.get(luck);
  if (loop && ad && ad.loop && ad.key === key) {
    return ad.plan;
  }
  let seq = ei++;
  cn(luck);
  let from = Math.max(0, aa.from || 0);
  pe(luck, getSrc2(file, id, from > 0 ? { frame: from + 1 } : undefined));
  let plan = ii(luck, file, id, aa, seq, from);
  map19.set(luck, { seq: seq, key: key, loop: loop, plan: plan });
  return plan;
}
async function ii(node, file, id, aa, seq, from) {
  let ad = () => {
      let ak = map19.get(node);
      return !!(ak && ak.seq === seq);
    },
    af = await Co(file, id, aa.mode || "auto");
  if (!ad()) {
    return af;
  }
  if (!af) {
    map19.delete(node);
    if (aa.onDone) {
      aa.onDone();
    }
    return null;
  }
  let shown = Math.min(af.urls.length - 1, from);
  pe(node, af.urls[shown]);
  await Promise.all(af.urls.map(ti));
  if (!ad()) {
    return af;
  }
  let frameMs = 1000 / (aa.fps || VALUE_30);
  map17.set(node, {
    node: node,
    urls: af.urls,
    loopFrom: af.loopFrom || 0,
    frameMs: frameMs,
    start: performance.now() - shown * frameMs,
    shown: shown,
    loop: aa.loop !== false,
    onDone: aa.onDone,
    visible: true,
    seq: seq,
  });
  let aj = ni();
  if (aj) {
    aj.observe(node);
  }
  rn();
  return af;
}
function _o(a7, a8) {
  map19.delete(a7);
  cn(a7);
  if (a8 && a8.file && a8.name !== undefined) {
    pe(a7, getSrc2(a8.file, a8.name, { frame: a8.frame || 1 }));
  }
}
var map20 = new Map();
var integers = null;
function ri(bytes, a8, a9) {
  if (!integers) {
    integers = new Uint32Array(256);
    for (let index = 0; index < 256; index++) {
      let ac = index;
      for (let index = 0; index < 8; index++) {
        ac = ac & 1 ? 3988292384 ^ (ac >>> 1) : ac >>> 1;
      }
      integers[index] = ac >>> 0;
    }
  }
  let aa = 4294967295;
  for (let af = a8; af < a9; af++) {
    aa = integers[(aa ^ bytes[af]) & 255] ^ (aa >>> 8);
  }
  return (aa ^ 4294967295) >>> 0;
}
function ci(a7) {
  let list = [137, 80, 78, 71, 13, 10, 26, 10];
  if (a7.length < 8 || list.some((item, index) => a7[index] !== item)) {
    return null;
  }
  let list2 = [],
    view = new DataView(a7.buffer, a7.byteOffset, a7.byteLength),
    ab = 8;
  for (; ab + 12 <= a7.length;) {
    let uint32 = view.getUint32(ab),
      type = String.fromCharCode(a7[ab + 4], a7[ab + 5], a7[ab + 6], a7[ab + 7]);
    if (ab + 12 + uint32 > a7.length) {
      return null;
    }
    list2.push({ type: type, data: a7.subarray(ab + 8, ab + 8 + uint32) });
    ab += 12 + uint32;
    if (type === "IEND") {
      break;
    }
  }
  return list2;
}
function on(a7, data) {
  if (!a7 || !data) {
    return a7 === data;
  }
  if (a7.length !== data.length) {
    return false;
  }
  for (let index = 0; index < a7.length; index++) {
    if (a7[index] !== data[index]) {
      return false;
    }
  }
  return true;
}
function li(a7, a8, value30) {
  let aa = a7.map(ci);
  if (aa.length === 0 || aa.some((item) => !item)) {
    return null;
  }
  let ab = (av, aw) => {
      let ax = av.find((item) => item.type === aw);
      return ax ? ax.data : null;
    },
    data = ab(aa[0], "IHDR"),
    data2 = ab(aa[0], "PLTE"),
    data3 = ab(aa[0], "tRNS");
  if (!data || data.length !== 13) {
    return null;
  }
  for (let av of aa) {
    if (
      !on(ab(av, "IHDR"), data) ||
      !on(ab(av, "PLTE"), data2) ||
      !on(ab(av, "tRNS"), data3) ||
      !av.some((item) => item.type === "IDAT")
    ) {
      return null;
    }
  }
  let list = [{ type: "IHDR", data: data }],
    ah = (count) => [(count >>> 24) & 255, (count >>> 16) & 255, (count >>> 8) & 255, count & 255];
  list.push({ type: "acTL", data: new Uint8Array([...ah(aa.length), ...ah(0)]) });
  if (data2) {
    list.push({ type: "PLTE", data: data2 });
  }
  if (data3) {
    list.push({ type: "tRNS", data: data3 });
  }
  let aj = data.subarray(0, 4),
    ak = data.subarray(4, 8),
    al = 0;
  aa.forEach((item, index) => {
    list.push({
      type: "fcTL",
      data: new Uint8Array([
        ...ah(al++),
        ...aj,
        ...ak,
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        (a8 >>> 8) & 255,
        a8 & 255,
        (value30 >>> 8) & 255,
        value30 & 255,
        0,
        0,
      ]),
    });
    for (let ay of item) {
      if (ay.type === "IDAT") {
        if (index === 0) {
          list.push(ay);
        } else {
          let bytes = new Uint8Array(4 + ay.data.length);
          bytes.set(ah(al++), 0);
          bytes.set(ay.data, 4);
          list.push({ type: "fdAT", data: bytes });
        }
      }
    }
  });
  list.push({ type: "IEND", data: new Uint8Array(0) });
  let am = 8;
  for (let aw of list) {
    am += 12 + aw.data.length;
  }
  let bytes = new Uint8Array(am);
  bytes.set([137, 80, 78, 71, 13, 10, 26, 10], 0);
  let view = new DataView(bytes.buffer),
    au = 8;
  for (let ax of list) {
    view.setUint32(au, ax.data.length);
    for (let index = 0; index < 4; index++) {
      bytes[au + 4 + index] = ax.type.charCodeAt(index);
    }
    bytes.set(ax.data, au + 8);
    view.setUint32(au + 8 + ax.data.length, ri(bytes, au + 4, au + 8 + ax.data.length));
    au += 12 + ax.data.length;
  }
  return bytes;
}
export { Ar, Co, NUMBERS2, Or, Ue, VALUE_30, Yn, _o, _r, buildNoCors, kr, li, ln, map20 };
