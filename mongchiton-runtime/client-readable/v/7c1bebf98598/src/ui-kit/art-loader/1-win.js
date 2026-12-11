import "../alert-dialog.js";
import "../window-placement.js";
import { d as e, k as getSrc, n as k, o as l, p as m } from "../art-cache.js";
import { a as r } from "../../core/browser-support.js";
import "../../core/event-bus.js";
import {
  I as t,
  K as u,
  L as flag,
  v as split,
  w as build,
  x as getSrc3,
  y as A,
  z as C,
} from "../../core/environment.js";
import {
  d as F,
  f as I,
  l as O,
  m as S,
  n as T,
  r as a1,
  s as a2,
  t as a3,
  u as a4,
  v as a5,
  w as a6,
} from "../../core/resource-decryption.js";
import { go } from "./2-remove-attribute.js";
var VALUE_1500 = 1500;
var Wn = /^[0-9A-Za-z._-]{1,32}$/;
var Ce = null;
function fs() {
  if (split) {
    S(flag ? ["*"] : []);
    return Promise.resolve(Wn.test(build) ? build : "");
  }
  let a7;
  try {
    a7 = fetch(u("boot.json")).then((response) => (response.ok ? response.json() : null));
    O(a7.then((result) => !!(result && result.dataEnc)));
    S(a7.then((result) => (result && Array.isArray(result.resEnc) ? result.resEnc : [])));
  } catch {
    return Promise.resolve("");
  }
  return a7
    .then((result) =>
      result && typeof result.clientBuild == "string" && Wn.test(result.clientBuild)
        ? result.clientBuild
        : "",
    )
    .catch(() => "");
}
function _e() {
  if (!Ce) {
    Ce = fs();
  }
  return Promise.race([Ce, new Promise((resolve) => setTimeout(() => resolve(""), VALUE_1500))]);
}
function lr(a7, a8) {
  return a8 ? a7 + (a7.includes("?") ? "&" : "?") + "b=" + encodeURIComponent(a8) : a7;
}
function us() {
  try {
    let localStorage = globalThis.localStorage,
      item = localStorage.getItem("vlcm_did");
    if (!item) {
      let bytes = new Uint8Array(12);
      globalThis.crypto.getRandomValues(bytes);
      item = Array.from(bytes, (aa) => aa.toString(16).padStart(2, "0")).join("");
      localStorage.setItem("vlcm_did", item);
    }
    return item;
  } catch {
    return "";
  }
}
function ar(a7) {
  let a8 = us();
  return a8 ? a7 + (a7.includes("?") ? "&" : "?") + "d=" + a8 : a7;
}
if (typeof location < "u" && typeof fetch == "function") {
  _e();
}
var $ = null;
var Oe = false;
var hs = 0;
var map = new Map();
var zt = false;
function Bn(message) {
  Oe = true;
  if ($) {
    $.terminate();
    $ = null;
  }
  for (let a8 of map.values()) {
    a8(null);
  }
  map.clear();
  if (!zt) {
    zt = true;
    e(new Error("cổng ảnh: worker không chạy được (" + message + "), tải ở luồng chính"), {
      where: "resgate",
    });
  }
}
function ds() {
  if ($ || Oe) {
    return $;
  }
  if (typeof Worker != "function") {
    Oe = true;
    return null;
  }
  try {
    $ = t(new URL("../../res/resgate.worker.js", import.meta.url));
  } catch (error) {
    Bn(String(error && error.message ? error.message : error));
    return null;
  }
  $.onmessage = (a8) => {
    for (let a9 of (a8.data && a8.data.results) || []) {
      let aa = map.get(a9.id);
      if (aa) {
        map.delete(a9.id);
        aa(a9);
      }
    }
  };
  $.onerror = (event) => {
    if (event && event.preventDefault) {
      event.preventDefault();
    }
    Bn((event && event.message) || "lỗi");
  };
  return $;
}
function zn(rel, a8 = false) {
  return Ie(getSrc3("/" + a6(rel)), getSrc(rel), rel, a8);
}
function Ie(url, plain, what = url, aa = false) {
  let ab = a1(),
    ac = ab ? ds() : null;
  if (!ac) {
    return Promise.resolve(null);
  }
  let id = ++hs;
  return new Promise((resolve) => {
    map.set(id, (ag) => {
      if (!ag) {
        resolve(null);
        return;
      }
      let data = ag.ok && ag.buf ? new Uint8Array(ag.buf, ag.off, ag.len) : null;
      if (ag.why && !zt) {
        zt = true;
        e(
          new Error("tài nguyên mã hoá hỏng (" + ag.why + "), thử đường trần"),
          { where: "resgate", what: what },
          { text: "Mạng chập chờn, đang tải lại…" },
        );
      }
      resolve({
        ok: !!data,
        status: ag.status,
        data: data,
        enc: !!ag.enc,
        why: ag.why,
        workerMs: ag.ms || 0,
      });
    });
    ac.postMessage({ id: id, url: url, plain: plain, k: ab.k, g: ab.g, hi: aa });
  });
}
var set = new Set(["ico", "ui", "map"]);
var Xe = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
var ps = "R0lGODlhAQABAIAAAAAAAP";
var win = globalThis;
var Jn = r(win);
var ms = Jn ? 600 : 2000;
var gs = (Jn ? 16 : 48) << 20;
var VALUE_6 = 6;
var VALUE_30000 = 30000;
var LABELS = Object.freeze({
  "--res-ui-shu": "ui/xiangyangzhanchang/shu.png",
  "--res-ui-qz-up": "ui/button/mengzhiqianzhuang_up.png",
  "--res-ui-qz-over": "ui/button/mengzhiqianzhuang_over.png",
  "--res-ui-qz-down": "ui/button/mengzhiqianzhuang_down.png",
  "--res-ui-zp-up": "ui/button/20170510/zhenpinshangdian_up.png",
  "--res-ui-zp-over": "ui/button/20170510/zhenpinshangdian_over.png",
  "--res-ui-zp-down": "ui/button/20170510/zhenpinshangdian_down.png",
  "--res-ico-2446": "data/ico_big/ico2446.png",
  "--res-ui-world": "ui/world.jpg",
  "--res-ui-party-help": "ui/partyHelpBg.png",
});
var map2 = new Map();
var te = 0;
var map3 = new Map();
var vs = 0;
var map4 = new Map();
var map5 = new Map();
var D = [];
var et = [];
var W = [];
var K = 0;
var NUMBERS = {
  hits: 0,
  loads: 0,
  fails: 0,
  evicted: 0,
  waits: 0,
  maxQueue: 0,
  loadMs: 0,
  loadMaxMs: 0,
  cpuMs: 0,
  workerMs: 0,
  hiN: 0,
  hiWaitMs: 0,
  hiRunMs: 0,
  hiRunMax: 0,
};
function bs(rel) {
  let lowerCase = rel.toLowerCase();
  return lowerCase.endsWith(".png")
    ? "image/png"
    : lowerCase.endsWith(".gif")
      ? "image/gif"
      : "image/jpeg";
}
function xs() {
  for (; map2.size > 0 && (map2.size > ms || te > gs);) {
    let [first, second] = map2.entries().next().value;
    map2.delete(first);
    te -= second.bytes;
    NUMBERS.evicted++;
    setTimeout(() => URL.revokeObjectURL(second.url), 10000);
  }
}
function Ve(a7) {
  let a8 = map3.get(a7);
  if (a8) {
    NUMBERS.hits++;
    return a8.url;
  }
  let a9 = map2.get(a7);
  return a9 ? (map2.delete(a7), map2.set(a7, a9), NUMBERS.hits++, a9.url) : "";
}
var VALUE_2 = 2;
var VALUE_62 = 6;
var Yt = 0;
var Re = false;
function ee() {
  for (; K < VALUE_6 + VALUE_62 && et.length > 0;) {
    K++;
    et.pop().run("hi");
  }
  for (; K < VALUE_6 && D.length > 0;) {
    K++;
    D.pop().run(false);
  }
  if (W.length > 0 && D.length === 0 && et.length === 0 && K < VALUE_6 && Yt < VALUE_2 && !Re) {
    Re = true;
    let a7 = () => {
      for (Re = false; D.length === 0 && W.length > 0 && K < VALUE_6 && Yt < VALUE_2;) {
        K++;
        Yt++;
        W.pop().run(true);
      }
    };
    if (typeof win.requestIdleCallback == "function") {
      win.requestIdleCallback(a7, { timeout: 1000 });
    } else {
      setTimeout(a7, 0);
    }
  }
}
var map6 = new Map();
var VALUE_500 = 500;
var timer = 0;
function no(test) {
  let parts = test.trim().split(/[\s>+~]+/),
    match = parts[parts.length - 1].match(go);
  if (!match) {
    return "";
  }
  let aa = match[0].replace(/\\(.)/g, "$1");
  return aa[0] === "." ? aa.slice(1) : aa;
}
function Ts(a7, set) {
  let map = new Map();
  for (let ac of a7) {
    if (!set.has(ac)) {
      for (let ad of map6.get(ac.k) || []) {
        for (let test of ad.tests) {
          let ag = no(test);
          if (ag) {
            let ah = map.get(ag);
            if (ah) {
              ah.push([ac, test]);
            } else {
              map.set(ag, [[ac, test]]);
            }
          }
        }
      }
    }
  }
  if (map.size === 0) {
    return;
  }
  let aa = (element, ak) => {
      if (element.getClientRects().length !== 0) {
        for (let [first, second] of ak) {
          try {
            if (!set.has(first) && element.matches(second)) {
              set.add(first);
            }
          } catch {}
        }
      }
    },
    elementsByTagName = document.getElementsByTagName("*");
  for (let index = 0; index < elementsByTagName.length; index++) {
    let element = elementsByTagName[index],
      classList = element.classList;
    for (let index = 0; index < classList.length; index++) {
      let ap = map.get(classList[index]);
      if (ap) {
        aa(element, ap);
      }
    }
    if (element.id) {
      let aq = map.get("#" + element.id);
      if (aq) {
        aa(element, aq);
      }
    }
  }
}
function Ze(a7, a8) {
  if (!map4.has(a7)) {
    return;
  }
  let a9 = map6.get(a7) || [];
  a9.push(a8);
  map6.set(a7, a9);
}
function oo(second) {
  return !!second && second.isConnected && second.getClientRects().length > 0;
}
var list = [];
var set2 = new Set();
var set3 = new Set();
var elements = [];
function Lr(element) {
  if (element && !elements.includes(element)) {
    elements.push(element);
  }
}
function ks() {
  let set = new Set();
  for (let element of elements) {
    for (let a9 of element.querySelectorAll("[class],[id]")) {
      a9.classList.forEach((item) => set.add(item));
      if (a9.id) {
        set.add("#" + a9.id);
      }
    }
  }
  return set;
}
function As(first, second, a9) {
  return second && second !== true && elements.some((element) => element.contains(second))
    ? true
    : first.tests.some((test) => {
        let ab = no(test);
        return (
          (!ab || a9.has(ab)) &&
          elements.some((element) => {
            try {
              return !!element.querySelector(test);
            } catch {
              return false;
            }
          })
        );
      });
}
function so(a7, a8) {
  list.push([a7, a8]);
  if (list.length === 1) {
    queueMicrotask(Ss);
  }
}
function Ss() {
  let a7 = list;
  list = [];
  let a8 = false;
  for (let [first, second] of a7) {
    if (map4.has(first) && oo(second)) {
      set2.add(first);
      a8 = ro(first, "hi") || a8;
    }
  }
  if (a8) {
    ee();
  }
}
function io() {
  if (!(timer || (W.length === 0 && D.length === 0))) {
    timer = setTimeout(() => {
      timer = 0;
      document.documentElement.getBoundingClientRect();
      let a7 = W.concat(D),
        set = new Set();
      for (let aa of a7) {
        let ab = map6.get(aa.k);
        if (ab && ab.some((item) => oo(item.el))) {
          set.add(aa);
        }
      }
      let now = performance.now();
      Ts(a7, set);
      NUMBERS.shownChecks = (NUMBERS.shownChecks || 0) + a7.length;
      NUMBERS.shownMs = (NUMBERS.shownMs || 0) + performance.now() - now;
      if (set.size > 0) {
        for (let ac of [W, D]) {
          for (let ad = ac.length - 1; ad >= 0; ad--) {
            if (set.has(ac[ad])) {
              et.unshift(ac.splice(ad, 1)[0]);
            }
          }
        }
        NUMBERS.shownMoved = (NUMBERS.shownMoved || 0) + set.size;
        ee();
      }
      io();
    }, VALUE_500);
  }
}
function ro(first, a8) {
  for (let a9 of a8 === "hi" ? [W, D] : [W]) {
    let index = a9.findIndex((item) => item.k === first);
    if (index >= 0) {
      (a8 === "hi" ? et : D).push(a9.splice(index, 1)[0]);
      return true;
    }
  }
  return false;
}
function co(a7) {
  let a8 = map2.get(a7);
  if (a8) {
    map2.delete(a7);
    te -= a8.bytes;
    map3.set(a7, a8);
    vs += a8.bytes;
  }
}
function Es(a7, a8 = "", a9 = false) {
  if (a9 !== "hi" && set2.has(a8)) {
    a9 = "hi";
  } else {
    if (a9 === "soon" || (a9 === true && set3.has(a8))) {
      a9 = false;
    }
  }
  return new Promise((resolve) => {
    let now = performance.now(),
      run = (ad) => {
        let now2 = performance.now();
        a7(ad)
          .then(resolve, () => resolve(null))
          .finally(() => {
            if (ad === "hi") {
              let now3 = performance.now();
              NUMBERS.hiN++;
              NUMBERS.hiWaitMs += now2 - now;
              NUMBERS.hiRunMs += now3 - now2;
              NUMBERS.hiRunMax = Math.max(NUMBERS.hiRunMax, now3 - now2);
            }
            K--;
            if (ad === true) {
              Yt--;
            }
            ee();
          });
      };
    (a9 === "hi" ? et : a9 ? W : D).push({ k: a8, run: run });
    if (a9 !== "hi") {
      io();
    }
    NUMBERS.maxQueue = Math.max(NUMBERS.maxQueue, D.length + W.length + et.length);
    ee();
  });
}
function Qt(rel) {
  return rel.kind === "res" ? getSrc(rel.rel) : rel.url;
}
async function Cs(rel) {
  let key = a3();
  if (key) {
    try {
      let response = await fetch(getSrc3("/" + a5(rel.file, rel.leaf)));
      if (response.ok) {
        return { ok: true, status: response.status, data: F(key, await response.arrayBuffer()) };
      }
    } catch {}
  }
  let response = await fetch(rel.url);
  return response.ok
    ? { ok: true, status: response.status, data: new Uint8Array(await response.arrayBuffer()) }
    : { ok: false, status: response.status, data: null };
}
async function lo(rel, a8 = false) {
  NUMBERS.loads++;
  let now = performance.now(),
    aa = await Es(
      async (ac) => {
        let ad = ac === "hi",
          af =
            rel.kind === "res"
              ? await zn(rel.rel, ad)
              : await Ie(
                  getSrc3("/" + a5(rel.file, rel.leaf)),
                  rel.url,
                  rel.file + "/" + rel.leaf,
                  ad,
                );
        return af
          ? ((NUMBERS.workerMs += af.workerMs || 0), af)
          : rel.kind === "res"
            ? m(rel.rel)
            : Cs(rel);
      },
      rel.k,
      a8,
    ),
    ab = performance.now() - now;
  NUMBERS.loadMs += ab;
  NUMBERS.loadMaxMs = Math.max(NUMBERS.loadMaxMs, ab);
  return !aa || !aa.ok ? (NUMBERS.fails++, map5.set(rel.k, performance.now()), null) : aa.data;
}
async function _s(rel, a8) {
  let a9 = await lo(rel, a8);
  if (!a9) {
    return "";
  }
  let now = performance.now(),
    objectURL = URL.createObjectURL(
      new Blob([a9], { type: rel.kind === "art" ? "image/png" : bs(rel.rel) }),
    );
  map2.set(rel.k, { url: objectURL, bytes: a9.byteLength });
  te += a9.byteLength;
  xs();
  NUMBERS.cpuMs += performance.now() - now;
  return objectURL;
}
function ao(rel) {
  return rel.kind === "res" ? k(rel.rel) : l("art");
}
function Je(rel, a8 = false) {
  let rel2 = typeof rel == "string" ? uo(rel) : rel,
    ticket = Ve(rel2.k);
  if (ticket) {
    return Promise.resolve(ticket);
  }
  let ab = map4.get(rel2.k);
  if (ab) {
    if (a8 !== true) {
      (a8 === "hi" ? set2 : set3).add(rel2.k);
      ro(rel2.k, a8);
    }
    return ab;
  }
  let ac = map5.get(rel2.k);
  return ac !== undefined && performance.now() - ac < VALUE_30000
    ? Promise.resolve(Qt(rel2))
    : (NUMBERS.waits++,
      (ab = ao(rel2)
        .then((result) => (result === "enc" ? _s(rel2, a8) : ""))
        .then(
          (result) => result || Qt(rel2),
          () => Qt(rel2),
        )
        .finally(() => {
          map4.delete(rel2.k);
          map6.delete(rel2.k);
          set2.delete(rel2.k);
          set3.delete(rel2.k);
        })),
      map4.set(rel2.k, ab),
      ab);
}
async function fo(url) {
  let rel = Q(url);
  if (rel && (await ao(rel)) === "enc") {
    return lo(rel);
  }
  let response = await fetch(url);
  return response.ok ? new Uint8Array(await response.arrayBuffer()) : null;
}
function uo(rel) {
  return { k: "r:" + rel.toLowerCase(), kind: "res", rel: rel, url: getSrc(rel) };
}
function Os(leaf) {
  let a8 = leaf.slice(leaf.lastIndexOf("/") + 1).replace(/\.png$/, "");
  a8 = a8
    .replace(/@t\d+$/, "")
    .replace(/@(over|down)$/, "")
    .replace(/@\d+$/, "");
  return a8;
}
function Q(url) {
  if (url.indexOf("art/") >= 0) {
    let aa = C(url);
    if (aa && !aa.skin) {
      return !(a4("art") || T("art")) || I(aa.file, Os(aa.leaf))
        ? null
        : {
            k: "a:" + aa.file + "\x00" + aa.leaf,
            kind: "art",
            url: url,
            file: aa.file,
            leaf: aa.leaf,
          };
    }
  }
  let rel = A(url);
  if (rel === "") {
    return null;
  }
  let a9 = a2(rel);
  return set.has(a9) && (a4(a9) || T(a9)) ? uo(rel) : null;
}
function Tr(src) {
  let a8 = X(src) ? Q(src) : null;
  return !!a8 && !Ve(a8.k) && T(a8.kind === "art" ? "art" : a2(a8.rel));
}
function Tt(rel) {
  return Ve(rel.k);
}
function X(propertyValue) {
  return (
    typeof propertyValue == "string" &&
    (propertyValue.indexOf("res/") >= 0 || propertyValue.indexOf("art/") >= 0)
  );
}
var map7 = new WeakMap();
export {
  As,
  Je,
  LABELS,
  Lr,
  NUMBERS,
  Q,
  Qt,
  Tr,
  Tt,
  X,
  Xe,
  Ze,
  _e,
  ar,
  co,
  elements,
  fo,
  ks,
  lr,
  map7,
  ps,
  set,
  so,
  win,
};
