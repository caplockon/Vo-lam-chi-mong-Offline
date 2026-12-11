import "./1-win.js";
import { g as result, h as g, i as h } from "../art-cache.js";
import { x as getSrc3 } from "../../core/environment.js";
import { g as J, n as T, p as a0, u as a4 } from "../../core/resource-decryption.js";
import {
  As,
  Je,
  LABELS,
  NUMBERS,
  Q,
  Qt,
  Tt,
  X,
  Xe,
  Ze,
  _e,
  co,
  elements,
  ks,
  map7,
  ps,
  set,
  so,
  win,
} from "./1-win.js";
import { NUMBERS2, Ue, Yn, buildNoCors } from "./3-build-no-cors.js";
var Be = null;
var setAttribute = null;
var getAttribute = null;
var removeAttribute = null;
var Is = /^(https?:)?\/\//i;
function Gt(a7, result) {
  if (a7.crossOrigin === null && typeof result == "string" && Is.test(result)) {
    let a9 = false;
    try {
      a9 = new URL(result, document.baseURI).origin !== win.location.origin;
    } catch {
      a9 = false;
    }
    if (a9) {
      a7.crossOrigin = "anonymous";
    }
  }
  Be.set.call(a7, result);
}
function $n(a7, result2) {
  let url = String(result2);
  if (g(url)) {
    map7.delete(a7);
    h(url, a7.id || a7.className || "");
    Gt(a7, result);
    return;
  }
  let rel = X(url) ? Q(url) : null;
  if (rel === null) {
    map7.delete(a7);
    Gt(a7, result2);
    return;
  }
  let now = performance.now(),
    record = { value: url };
  map7.set(a7, record);
  let result3 = Tt(rel);
  if (result3) {
    Gt(a7, result3);
    NUMBERS.cpuMs += performance.now() - now;
    return;
  }
  removeAttribute.call(a7, "src");
  record.wait = Je(rel).then((result) => {
    if (map7.get(a7) === record) {
      let now = performance.now();
      Gt(a7, result);
      NUMBERS.cpuMs += performance.now() - now;
    }
  });
  Ze(rel.k, { el: a7, tests: [] });
  so(rel.k, a7);
  NUMBERS.cpuMs += performance.now() - now;
}
var pt = /url\(\s*(['"]?)([^'")]*)\1\s*\)/g;
var map8 = new WeakMap();
function Xt(style, lowerCase, record) {
  let map = map8.get(style);
  if (!map) {
    if (record === null) {
      return;
    }
    map = new Map();
    map8.set(style, map);
  }
  if (record === null) {
    map.delete(lowerCase);
  } else {
    map.set(lowerCase, record);
  }
}
function kt(style, lowerCase, propertyValue, aa) {
  if (typeof propertyValue != "string" || propertyValue.indexOf("url(") < 0 || !X(propertyValue)) {
    Xt(style, lowerCase, null);
    aa(propertyValue);
    return;
  }
  let now = performance.now();
  try {
    Rs(style, lowerCase, propertyValue, aa);
  } finally {
    NUMBERS.cpuMs += performance.now() - now;
  }
}
function Rs(style, lowerCase, propertyValue, aa) {
  let rels = [],
    ac = propertyValue.replace(pt, (ak, al, url) => {
      let rel = Q(url);
      return rel === null ? ak : (rels.push(rel), 'url("' + (Tt(rel) || Xe) + "\x22)");
    });
  if (rels.length === 0) {
    Xt(style, lowerCase, null);
    aa(propertyValue);
    return;
  }
  let rels2 = rels.filter((rel) => Tt(rel) === "");
  if (rels2.length === 0) {
    Xt(style, lowerCase, null);
    aa(ac);
    return;
  }
  let record = {};
  Xt(style, lowerCase, record);
  aa(ac);
  let ag = Zt;
  Promise.all(rels2.map((rel) => Je(rel, ag))).then(() => (ag ? Hs(aj) : aj()));
  let ah = map9.get(style);
  if (ah) {
    for (let rel of rels2) {
      Ze(rel.k, { el: ah, tests: [] });
      so(rel.k, ah);
    }
  }
  function aj() {
    let al = map8.get(style);
    if (!al || al.get(lowerCase) !== record) {
      return;
    }
    al.delete(lowerCase);
    let cssText = "";
    try {
      cssText = lowerCase === "cssText" ? style.cssText : style.getPropertyValue(lowerCase);
    } catch {
      cssText = "";
    }
    if (cssText.indexOf(ps) < 0) {
      return;
    }
    let now = performance.now();
    aa(
      propertyValue.replace(pt, (aq, au, url) => {
        let rel = Q(url);
        return rel === null ? aq : 'url("' + (Tt(rel) || Qt(rel)) + "\x22)";
      }),
    );
    NUMBERS.cpuMs += performance.now() - now;
  }
}
var VALUE_250 = 250;
var list2 = [];
var timer2 = 0;
function Hs(a7) {
  list2.push(a7);
  if (!timer2) {
    timer2 = setTimeout(() => {
      timer2 = 0;
      let a8 = list2;
      list2 = [];
      for (let a9 of a8) {
        a9();
      }
    }, VALUE_250);
  }
}
function Ps(a7) {
  let a8 = a7.replace(/[A-Z]/g, (a9) => "-" + a9.toLowerCase());
  return a8.startsWith("webkit-") ? "-" + a8 : a8;
}
var LABELS2 = [
  "background",
  "backgroundImage",
  "borderImage",
  "borderImageSource",
  "cursor",
  "listStyleImage",
  "content",
  "maskImage",
  "webkitMaskImage",
];
var Y = null;
var ho = null;
var set4 = new WeakSet();
var map9 = new WeakMap();
var $e = 0;
function Gn(style) {
  set4.add(style);
  for (let a8 of LABELS2) {
    let lowerCase = Ps(a8);
    try {
      Object.defineProperty(style, a8, {
        configurable: true,
        enumerable: true,
        get() {
          return ho.call(this, lowerCase);
        },
        set(propertyValue) {
          $e++;
          kt(this, lowerCase, propertyValue, (ab) =>
            Y.call(this, lowerCase, ab == null ? "" : String(ab), ""),
          );
        },
      });
    } catch {}
  }
}
var Vt = null;
var Kt = false;
function Ge(target) {
  let propertyValue = getAttribute.call(target, "style");
  if (!propertyValue || propertyValue.indexOf("url(") < 0 || !X(propertyValue)) {
    return;
  }
  let style = target.style;
  if (style) {
    map9.set(style, target);
    for (let index = 0; index < style.length; index++) {
      let lowerCase = style[index],
        propertyValue = style.getPropertyValue(lowerCase);
      if (propertyValue.indexOf("url(") >= 0 && X(propertyValue)) {
        let propertyPriority = style.getPropertyPriority(lowerCase);
        kt(style, lowerCase, propertyValue, (af) => Y.call(style, lowerCase, af, propertyPriority));
      }
    }
  }
}
function mo(body) {
  if (body.nodeType === 1 && (Ge(body), body.firstElementChild)) {
    for (let target of body.querySelectorAll('[style*="url("]')) {
      Ge(target);
    }
  }
}
function Ds(a7) {
  for (let a8 of a7) {
    if (a8.type === "attributes") {
      Ge(a8.target);
    } else {
      for (let addedNode of a8.addedNodes) {
        mo(addedNode);
      }
    }
  }
}
function Us() {
  for (let a7 of [...set, "art"]) {
    if (a4(a7) || T(a7)) {
      return true;
    }
  }
  return false;
}
var Ke = false;
function Fe() {
  Ke = Us();
  if (!Vt) {
    return;
  }
  let a7 = Ke;
  if (a7 && !Kt) {
    Kt = true;
    Vt.observe(document, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["style"],
    });
    if (document.body) {
      mo(document.body);
    }
  } else {
    if (!a7 && Kt) {
      Kt = false;
      Vt.disconnect();
    }
  }
}
var ie = false;
var text = "";
function ut(prototypeOf, a8) {
  for (let owner = prototypeOf; owner; owner = Object.getPrototypeOf(owner)) {
    let ownPropertyDescriptor = Object.getOwnPropertyDescriptor(owner, a8);
    if (ownPropertyDescriptor) {
      return { owner: owner, d: ownPropertyDescriptor };
    }
  }
  return null;
}
function Ws() {
  if (
    ie ||
    typeof win.HTMLImageElement != "function" ||
    typeof win.HTMLElement != "function" ||
    typeof win.Element != "function" ||
    typeof document > "u"
  ) {
    return;
  }
  let a7 = ut(win.HTMLImageElement.prototype, "src"),
    a8 = ut(win.HTMLElement.prototype, "style"),
    style = document.createElement("div").style,
    prototypeOf = Object.getPrototypeOf(style),
    ab = ut(prototypeOf, "setProperty"),
    ac = ut(prototypeOf, "getPropertyValue");
  if (
    !a7 ||
    typeof a7.d.set != "function" ||
    !a8 ||
    typeof a8.d.get != "function" ||
    !ab ||
    typeof ab.d.value != "function" ||
    !ac ||
    typeof ac.d.value != "function"
  ) {
    return;
  }
  ie = true;
  Be = a7.d;
  Y = ab.d.value;
  ho = ac.d.value;
  Object.defineProperty(win.HTMLImageElement.prototype, "src", {
    configurable: true,
    enumerable: a7.d.enumerable,
    get() {
      let aj = map7.get(this);
      if (aj) {
        try {
          return new URL(aj.value, document.baseURI).href;
        } catch {
          return aj.value;
        }
      }
      return Be.get.call(this);
    },
    set(result) {
      $n(this, result);
    },
  });
  let decode = win.HTMLImageElement.prototype.decode;
  if (typeof decode == "function") {
    win.HTMLImageElement.prototype.decode = function () {
      let aj = map7.get(this);
      return aj && aj.wait ? aj.wait.then(() => decode.call(this)) : decode.call(this);
    };
  }
  let af = win.Element.prototype;
  setAttribute = af.setAttribute;
  getAttribute = af.getAttribute;
  removeAttribute = af.removeAttribute;
  af.setAttribute = function (aj, result) {
    if (typeof aj == "string") {
      let lowerCase = aj.toLowerCase();
      if (lowerCase === "src" && this instanceof win.HTMLImageElement) {
        $n(this, result);
        return;
      }
      if (lowerCase === "style" && this.style) {
        kt(this.style, "cssText", String(result), (am) => setAttribute.call(this, "style", am));
        return;
      }
      if (lowerCase === "href" && this instanceof win.HTMLLinkElement) {
        buildNoCors(this, result);
        setAttribute.call(this, aj, result);
        Yn(this);
        return;
      }
    }
    setAttribute.call(this, aj, result);
  };
  af.getAttribute = function (aj) {
    if (
      this instanceof win.HTMLImageElement &&
      typeof aj == "string" &&
      aj.toLowerCase() === "src"
    ) {
      let ak = map7.get(this);
      if (ak) {
        return ak.value;
      }
    }
    return getAttribute.call(this, aj);
  };
  af.removeAttribute = function (aj) {
    if (typeof aj == "string") {
      let lowerCase = aj.toLowerCase();
      if (lowerCase === "src") {
        map7.delete(this);
      } else {
        if (lowerCase === "style" && this.style) {
          map8.delete(this.style);
        }
      }
    }
    removeAttribute.call(this, aj);
  };
  let ag =
    typeof win.HTMLLinkElement == "function" ? ut(win.HTMLLinkElement.prototype, "href") : null;
  if (ag && typeof ag.d.set == "function") {
    Object.defineProperty(ag.owner, "href", {
      configurable: true,
      enumerable: ag.d.enumerable,
      get: ag.d.get,
      set(result) {
        buildNoCors(this, result);
        ag.d.set.call(this, result);
        Yn(this);
      },
    });
  }
  let ah = ut(prototypeOf, "cssText");
  if (ah && typeof ah.d.set == "function") {
    let aj = ah.d;
    Object.defineProperty(ah.owner, "cssText", {
      configurable: true,
      enumerable: aj.enumerable,
      get: aj.get,
      set(propertyValue) {
        kt(this, "cssText", propertyValue, (al) => aj.set.call(this, al));
      },
    });
  }
  ab.owner.setProperty = function (ak, propertyValue, am) {
    if (typeof propertyValue != "string" || typeof ak != "string") {
      return Y.call(this, ak, propertyValue, am);
    }
    let lowerCase = ak.startsWith("--") ? ak : ak.toLowerCase();
    kt(this, lowerCase, propertyValue, (aq) => Y.call(this, ak, aq, am === undefined ? "" : am));
  };
  Gn(style);
  $e = 0;
  style.backgroundImage = "none";
  if ($e > 0 && style.getPropertyValue("background-image") === "none") {
    text = "accessor";
    let get = a8.d.get;
    Object.defineProperty(win.HTMLElement.prototype, "style", {
      configurable: true,
      enumerable: a8.d.enumerable,
      get() {
        let style = get.call(this);
        if (Ke && style && !set4.has(style)) {
          Gn(style);
          map9.set(style, this);
        }
        return style;
      },
      set(cssText) {
        get.call(this).cssText = cssText;
      },
    });
  } else {
    if (typeof win.MutationObserver == "function") {
      text = "observer";
      Vt = new win.MutationObserver(Ds);
    }
  }
  Fe();
  if (typeof location < "u" && typeof fetch == "function") {
    _e();
  }
  a0().then(() => {
    Fe();
    Ue();
  });
  jn();
  Ue();
  J(() => {
    Fe();
    jn();
    Ue();
  });
}
function jn() {
  if (!ie) {
    return;
  }
  let style = document.documentElement.style;
  for (let [key, entry] of Object.entries(LABELS)) {
    style.setProperty(key, 'url("' + getSrc3("/res/" + entry) + "\x22)");
  }
}
function Bs(propertyValue) {
  if (propertyValue.indexOf("url(") < 0 || !X(propertyValue)) {
    return false;
  }
  for (let a8 of propertyValue.matchAll(pt)) {
    if (Q(a8[2]) !== null) {
      return true;
    }
  }
  return false;
}
function zs(propertyValue) {
  let ready = true;
  return {
    out: propertyValue.replace(pt, (a9, aa, url) => {
      let rel = Q(url);
      if (rel === null) {
        return a9;
      }
      let ad = Tt(rel);
      if (ad) {
        co(rel.k);
      } else {
        ready = false;
      }
      return 'url("' + (ad || Xe) + "\x22)";
    }),
    ready: ready,
  };
}
function qs(a7) {
  let text = "";
  for (let a9 = 0; a9 < a7.length;) {
    let aa = a7[a9];
    if (aa === "\x5c") {
      text += a7.slice(a9, a9 + 2);
      a9 += 2;
    } else {
      if (aa === "[" || aa === ":") {
        if (aa === ":") {
          for (a9 += a7[a9 + 1] === ":" ? 2 : 1; a9 < a7.length && /[\w-]/.test(a7[a9]);) {
            a9++;
          }
          if (a7[a9] !== "(") {
            continue;
          }
        }
        let ab = a7[a9],
          ac = ab === "[" ? "]" : ")";
        for (let ad = 0; a9 < a7.length; a9++) {
          if (a7[a9] === ab) {
            ad++;
          } else {
            if (a7[a9] === ac && --ad === 0) {
              a9++;
              break;
            }
          }
        }
      } else {
        text += aa;
        a9++;
      }
    }
  }
  return text.split(",").map((item) => {
    item = item.trim();
    return item === "" || /[>+~]$/.test(item) ? (item + "\x20*").trim() : item;
  });
}
var Zt = false;
var go = /[.#](?:\\.|[\w-])+/g;
var map10 = new Map();
var je = 0;
var ht = null;
function yo(record, set) {
  for (let test of record.tests) {
    try {
      for (let aa of set) {
        if (aa.nodeType === 1 && aa.matches(test)) {
          return aa;
        }
        let element = aa.querySelector(test);
        if (element) {
          return element;
        }
      }
    } catch {
      return true;
    }
  }
  return null;
}
var list3 = [];
function wo(record, a8) {
  list3.push([record, a8]);
  if (list3.length === 1) {
    queueMicrotask($s);
  }
}
function $s() {
  let a7 = list3;
  list3 = [];
  let a8 = a7.map(
      ([, second]) =>
        second !== true && !!second && second.isConnected && second.getClientRects().length > 0,
    ),
    a9 = elements.length > 0 && !a8.every(Boolean) ? ks() : null;
  a7.forEach(([first, second], index) =>
    Gs(first, second, a8[index] ? "hi" : a9 && As(first, second, a9) ? "soon" : true),
  );
}
function Gs(first, second = null, a9 = true) {
  if (!first.done) {
    first.done = true;
    if (first.held) {
      je--;
      for (let key of first.keys) {
        let ab = map10.get(key);
        if (ab) {
          ab.delete(first);
          if (ab.size === 0) {
            map10.delete(key);
          }
        }
      }
    }
    Zt = a9;
    try {
      for (let [first2, second2, third] of first.props) {
        first.style.setProperty(first2, second2, third);
        for (let ag of second2.matchAll(pt)) {
          let rel = Q(ag[2]);
          if (rel !== null) {
            Je(rel, Zt).then(() => co(rel.k));
            Ze(rel.k, { el: second && second !== true ? second : null, tests: first.tests });
          }
        }
      }
    } finally {
      Zt = false;
    }
    NUMBERS2.released++;
    if (je === 0 && ht) {
      ht.disconnect();
      ht = null;
    }
  }
}
var set5 = new Set();
var set6 = new Set();
var timer3 = 0;
var VALUE_64 = 64;
function js(a7) {
  let now = performance.now(),
    a9 = (target) => {
      if (target.id) {
        set5.add("#" + target.id);
      }
      let classList = target.classList;
      if (classList) {
        for (let index = 0; index < classList.length; index++) {
          set5.add("." + classList[index]);
        }
      }
    };
  for (let aa of a7) {
    if (aa.type === "attributes") {
      a9(aa.target);
      set6.add(aa.target);
      continue;
    }
    for (let addedNode of aa.addedNodes) {
      if (
        addedNode.nodeType === 1 &&
        (a9(addedNode), set6.add(addedNode), addedNode.firstElementChild)
      ) {
        for (let target of addedNode.querySelectorAll("[class],[id]")) {
          a9(target);
        }
      }
    }
  }
  if (!timer3) {
    timer3 = setTimeout(Ys, 50);
  }
  NUMBERS2.mutMs += performance.now() - now;
}
function Ys() {
  timer3 = 0;
  let now = performance.now(),
    set = [...set6].filter((item) => item.isConnected);
  if (set.length > VALUE_64) {
    set = [document];
  }
  let list = [...set5];
  set5.clear();
  set6.clear();
  let set2 = new Set();
  for (let ab of list) {
    let ac = map10.get(ab);
    if (ac) {
      for (let record of [...ac]) {
        if (!set2.has(record)) {
          set2.add(record);
          let af = yo(record, set);
          if (af) {
            wo(record, af);
          }
        }
      }
    }
  }
  NUMBERS2.flushMs += performance.now() - now;
}
function Qs(style, props, a9) {
  let tests = typeof a9 == "string" ? qs(a9) : [],
    set = new Set(),
    ac = tests.length === 0;
  for (let test of tests) {
    let match = test.match(go);
    if (match) {
      match.forEach((item) => set.add(item.replace(/\\(.)/g, "$1")));
    } else {
      ac = true;
    }
  }
  let record = {
      style: style,
      props: props,
      tests: tests,
      keys: ac ? [] : [...set],
      held: false,
      done: false,
    },
    af = ac ? true : yo(record, [document]);
  if (af) {
    wo(record, af);
    return;
  }
  record.held = true;
  je++;
  NUMBERS2.held++;
  for (let key of record.keys) {
    let set = map10.get(key);
    if (!set) {
      set = new Set();
      map10.set(key, set);
    }
    set.add(record);
  }
  if (!ht && typeof win.MutationObserver == "function") {
    ht = new win.MutationObserver(js);
    ht.observe(document, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["class", "id"],
    });
  }
}
export { Bs, Qs, Ws, Y, go, ie, pt, zs };
