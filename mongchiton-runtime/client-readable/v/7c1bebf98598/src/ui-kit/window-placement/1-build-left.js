import { D, Gt, Kt, Yt } from "./2-build-mode-pick.js";
var element = null;
var map = new WeakMap();
var map2 = new WeakMap();
var set = new WeakSet();
var resizeObserver = null;
var C = null;
function At(c) {
  C = c;
}
function de() {
  let clientWidth =
      (element && element.clientWidth) || (typeof window < "u" && window.innerWidth) || 0,
    clientHeight =
      (element && element.clientHeight) || (typeof window < "u" && window.innerHeight) || 0;
  return { w: clientWidth, h: clientHeight };
}
function at(propertyValue) {
  let text = String(propertyValue || "").trim();
  return text.length >= 2 &&
    (text[0] === "\x22" || text[0] === "\x27") &&
    text[text.length - 1] === text[0]
    ? text.slice(1, -1)
    : text;
}
function N(win) {
  let dataset = win.dataset || {},
    place = dataset.place || "",
    placePair = dataset.placePair || "",
    dx = 0,
    dy = 0,
    recenter = false,
    gap = 0,
    grow = 0,
    computedStyle = typeof getComputedStyle == "function" ? getComputedStyle(win) : null;
  if (computedStyle && typeof computedStyle.getPropertyValue == "function") {
    place = place || at(computedStyle.getPropertyValue("--vl-place"));
    placePair = placePair || at(computedStyle.getPropertyValue("--vl-pair"));
    dx = Number.parseFloat(computedStyle.getPropertyValue("--vl-place-dx")) || 0;
    dy = Number.parseFloat(computedStyle.getPropertyValue("--vl-place-dy")) || 0;
    recenter = at(computedStyle.getPropertyValue("--vl-place-reopen")) === "center";
    gap = Number.parseFloat(computedStyle.getPropertyValue("--vl-pair-gap")) || 0;
    grow = Number.parseFloat(computedStyle.getPropertyValue("--vl-place-grow")) || 0;
  }
  return {
    mode: place || "center",
    dx: dx,
    dy: dy,
    pair: placePair,
    recenter: recenter,
    gap: gap,
    grow: grow,
  };
}
function buildLeft(c, w, h2, h, l, p = l, gap = 0) {
  return c === "pair-left"
    ? { x: w / 2 - gap / 2 - h, y: h2 / 2 - l / 2 }
    : c === "pair-right"
      ? { x: w / 2 + gap / 2, y: h2 / 2 - p / 2 }
      : { x: w / 2 - h / 2, y: h2 / 2 - l / 2 };
}
function H(x2, y2, w, h, u, v, moved = false) {
  let x = Math.max(0, w - u),
    y = Math.max(0, moved ? h - 34 : h - v);
  return { x: Math.min(Math.max(x2, 0), x), y: Math.min(Math.max(y2, 0), y) };
}
function pe(float, float2, w2, h, p, u) {
  let v = Math.min(float + p, w2) - Math.max(float, 0),
    w = Math.min(float2 + u, h) - Math.max(float2, 0);
  return v >= 50 && w >= 50;
}
function ut(w, h, offsetWidth, offsetHeight, grow = 0) {
  if (!(offsetWidth > 0 && offsetHeight > 0 && w > 0 && h > 0)) {
    return 1;
  }
  let p = Math.min((w - 4) / offsetWidth, (h - 4) / offsetHeight);
  if (offsetWidth <= w && offsetHeight <= h) {
    let grow2 = Math.min(grow, (w * 0.9) / offsetWidth, (h * 0.82) / offsetHeight);
    return grow2 > 1 ? Math.floor(grow2 * 1000) / 1000 : 1;
  }
  return Math.max(0.6, Math.floor(p * 1000) / 1000);
}
function Y(win) {
  return map.get(win) || 1;
}
function getTransform(own) {
  return own !== 1 ? "scale(" + own + ")" : "none";
}
function j(win, x, y, own = 1) {
  let style = win.style;
  style.left = Math.round(x) + "px";
  style.top = Math.round(y) + "px";
  style.right = "auto";
  style.bottom = "auto";
  style.margin = "0";
  style.transform = getTransform(own);
  style.transformOrigin = own !== 1 ? "0 0" : "";
  if (own !== 1) {
    map.set(win, own);
  } else {
    map.delete(win);
  }
  let p = map2.get(win) || { left: "", top: "", moved: false, w: 0, h: 0 };
  p.left = style.left;
  p.top = style.top;
  p.w = win.offsetWidth || 0;
  p.h = win.offsetHeight || 0;
  map2.set(win, p);
  return p;
}
function Vt(root, d, g) {
  let style = root.style;
  style.left = Math.round(d) + "px";
  style.top = Math.round(g) + "px";
  let i = map2.get(root);
  if (i) {
    i.left = style.left;
    i.top = style.top;
  }
}
function pt(win, d) {
  if (win.style.left !== d.left || win.style.top !== d.top) {
    d.moved = true;
    d.left = win.style.left;
    d.top = win.style.top;
  }
  return d.moved;
}
function Q(win) {
  return (
    win.parentNode === element && !win.classList.contains("hidden") && win.style.display !== "none"
  );
}
function buildLeft2(win, targets) {
  if (typeof win.matches != "function") {
    return null;
  }
  for (let win2 of targets) {
    if (win2 === win || !Q(win2)) {
      continue;
    }
    let h = N(win2);
    if (h.mode === "pair-left" && h.pair && win.matches(h.pair)) {
      return win2;
    }
  }
  return null;
}
function he(c) {
  if (!c.pair || !element || typeof element.querySelector != "function") {
    return null;
  }
  let win = null;
  try {
    win = element.querySelector(":scope > " + c.pair);
  } catch {
    win = null;
  }
  return win && Q(win) ? win : null;
}
function buildLeft3(win, targets, a0) {
  if (!element || set.has(win) || (C !== null && C(win))) {
    return;
  }
  let { w, h } = de();
  if (!(w > 0 && h > 0)) {
    return;
  }
  let a3 = N(win);
  if (a3.mode === "none") {
    return;
  }
  let a4 = map2.get(win);
  if (!a4 && win.style.left && win.style.top) {
    set.add(win);
    return;
  }
  let offsetWidth = win.offsetWidth || 0,
    offsetHeight = win.offsetHeight || 0,
    own = C === null ? ut(w, h, offsetWidth, offsetHeight, a3.grow) : 1,
    a8 = offsetWidth * own,
    a9 = offsetHeight * own,
    win2 = a3.mode !== "pair-left" ? buildLeft2(win, targets) : null;
  if (a4) {
    let moved = pt(win, a4),
      float = Number.parseFloat(win.style.left) || 0,
      float2 = Number.parseFloat(win.style.top) || 0,
      moved2 = false;
    if (a0 === "show") {
      moved2 =
        !(a3.mode === "pair-left" || win2 !== null) &&
        !a3.recenter &&
        pe(float, float2, w, h, a8, a9) &&
        (moved || (a4.w === a8 && a4.h === a9));
    } else {
      if (a0 === "resize") {
        moved2 = moved && false;
      } else {
        moved2 = moved;
      }
    }
    if (moved2) {
      let al = H(float, float2, w, h, a8, a9, moved);
      if (al.x !== float || al.y !== float2 || Y(win) !== own) {
        j(win, al.x, al.y, own).moved = moved;
      }
      return;
    }
  }
  let ab = a3.mode === "pair-left" ? "pair-left" : "center",
    ac = a9,
    gap = a3.mode === "pair-left" ? a3.gap : 0;
  if (win2) {
    ab = "pair-right";
    ac = (win2.offsetHeight || 0) * Y(win2) || a9;
    gap = N(win2).gap;
  }
  let left = buildLeft(ab, w, h, a8, a9, ac, gap),
    ag = H(left.x + a3.dx, left.y + a3.dy, w, h, a8, a9);
  a4 = j(win, ag.x, ag.y, own);
  a4.moved = false;
  if ((win.offsetWidth || 0) !== offsetWidth || (win.offsetHeight || 0) !== offsetHeight) {
    let own = C === null ? ut(w, h, win.offsetWidth || 0, win.offsetHeight || 0, a3.grow) : 1,
      ao = (win.offsetWidth || 0) * own,
      ap = (win.offsetHeight || 0) * own,
      left = buildLeft(ab, w, h, ao, ap, win2 ? ac : ap, gap),
      ar = H(left.x + a3.dx, left.y + a3.dy, w, h, ao, ap);
    j(win, ar.x, ar.y, own).moved = false;
  }
  if (a3.mode === "pair-left" && a0 !== "size") {
    let win2 = he(a3);
    if (win2 && !set.has(win2) && N(win2).mode !== "none") {
      let own =
          C === null ? ut(w, h, win2.offsetWidth || 0, win2.offsetHeight || 0, N(win2).grow) : 1,
        av = (win2.offsetWidth || 0) * own,
        aw = (win2.offsetHeight || 0) * own,
        left = buildLeft(
          "pair-right",
          w,
          h,
          av,
          aw,
          (win.offsetHeight || 0) * Y(win) || a9,
          a3.gap,
        ),
        ay = H(left.x, left.y, w, h, av, aw),
        az = map2.get(win2);
      if (a0 === "resize" && az) {
        pt(win2, az);
      }
      j(win2, ay.x, ay.y, own).moved = false;
    }
  }
}
function gt(target, targets) {
  if (element) {
    buildLeft3(target, targets, "show");
    if (resizeObserver && !set.has(target)) {
      resizeObserver.observe(target);
    }
  }
}
function wt(removedNode) {
  if (resizeObserver) {
    resizeObserver.unobserve(removedNode);
  }
}
function ge(targets) {
  for (let win of targets) {
    if (Q(win)) {
      buildLeft3(win, targets, "resize");
    }
  }
}
function Dt(element2, d) {
  element = element2;
  if (typeof ResizeObserver == "function") {
    let set = new Set(),
      h = () => {
        let targets = d();
        for (let win of set) {
          let u = map2.get(win);
          if (u && Q(win) && !pt(win, u) && (u.w !== win.offsetWidth || u.h !== win.offsetHeight)) {
            buildLeft3(win, targets, "size");
          }
        }
        set.clear();
      };
    resizeObserver = new ResizeObserver((l) => {
      if (set.size === 0) {
        requestAnimationFrame(h);
      }
      for (let p of l) {
        set.add(p.target);
      }
    });
  }
  if (typeof window < "u" && typeof window.addEventListener == "function") {
    window.addEventListener("resize", () => ge(d()));
  }
}
var VALUE_1_6 = 1.6;
var VALUE_1_3 = 1.3;
var VALUE_2_2 = 2.2;
var max = 0.5;
var VALUE_4 = 4;
var VALUE_26 = 26;
var VALUE_19 = 19;
var VALUE_640 = 640;
var VALUE_8 = 8;
function kt(d) {
  let w2 = Math.max(1, d.w),
    h = Math.max(1, d.h),
    fit = Math.min(d.availW / w2, d.availH / h),
    p = (d.dip || VALUE_1_6) / (d.scale > 0 ? d.scale : 1),
    max2 = d.max > 0 ? d.max : 1 / 0,
    base = Math.max(max, Math.min(fit, p, max2)),
    w = Math.floor(base * Math.max(1, d.textK || 1) * 1000) / 1000;
  return { k: w, base: base, fit: fit, over: w2 * w > d.availW + 0.5 || h * w > d.availH + 0.5 };
}
function qt(x, h2, g, h = "start") {
  if (g <= h2) {
    let p = x + (h2 - g) / 2;
    return { at: p, lo: p, hi: p };
  }
  let l = x + h2 - g;
  return { at: h === "end" ? l : x, lo: l, hi: x };
}
function getPx(x, x2) {
  return Math.min(x2.hi, Math.max(x2.lo, x));
}
var W = false;
var element2 = null;
var documentElement = null;
var element3 = null;
var textK = 1;
var set2 = new Set();
var list = [];
var map3 = new WeakMap();
var resizeObserver2 = null;
var mutationObserver = null;
var frameRequest = 0;
var joined = "";
function Me(item) {
  return (
    item.parentNode === element2 &&
    !item.classList.contains("hidden") &&
    item.style.display !== "none"
  );
}
function zt(propertyValue) {
  let text = String(propertyValue || "").trim();
  return text.length >= 2 &&
    (text[0] === "\x22" || text[0] === "\x27") &&
    text[text.length - 1] === text[0]
    ? text.slice(1, -1)
    : text;
}
function ot(win) {
  let computedStyle = getComputedStyle(win),
    mode = zt(computedStyle.getPropertyValue("--vl-mw"));
  if (mode !== "fit" && mode !== "float" && mode !== "none") {
    mode = N(win).mode === "none" ? "none" : "fit";
  }
  let float = Number.parseFloat(computedStyle.getPropertyValue("--vl-mw-max")) || 0;
  return { mode: mode, max: float, hit: zt(computedStyle.getPropertyValue("--vl-mw-hit")) };
}
var float = 0;
function V() {
  if (float > 0) {
    return float;
  }
  let float2 = Number.parseFloat(
    documentElement ? documentElement.style.getPropertyValue("--vl-scale") : "",
  );
  return float2 > 0 ? float2 : 1;
}
function rt() {
  let float = Number.parseFloat(
    documentElement ? documentElement.style.getPropertyValue("--vl-text-k") : "",
  );
  return float >= 1 ? Math.min(float, 1.5) : 1;
}
function Lt() {
  let clientWidth = element2.clientWidth || window.innerWidth,
    clientHeight = element2.clientHeight || window.innerHeight,
    float = 0,
    float2 = 0;
  if (element3) {
    let computedStyle = getComputedStyle(element3);
    float = Number.parseFloat(computedStyle.paddingLeft) || 0;
    float2 = Number.parseFloat(computedStyle.paddingTop) || 0;
  }
  return {
    x: float + VALUE_4,
    y: float2 + VALUE_4,
    w: Math.max(50, clientWidth - 2 * (float + VALUE_4)),
    h: Math.max(50, clientHeight - float2 - 2 * VALUE_4),
  };
}
function buildLeft4(win, wins) {
  let g = N(win);
  if (g.mode === "pair-left" && g.pair) {
    for (let win2 of wins) {
      if (win2 !== win && win2.matches(g.pair)) {
        return [win, win2];
      }
    }
    return null;
  }
  for (let win2 of [...wins].reverse()) {
    if (win2 === win) {
      continue;
    }
    let l = N(win2);
    if (l.mode === "pair-left" && l.pair && win.matches(l.pair)) {
      return [win2, win];
    }
  }
  return null;
}
function Zt(win, px, py, max) {
  let style = win.style,
    left = Math.round(px) + "px",
    top = Math.round(py) + "px";
  if (style.left !== left) {
    style.left = left;
  }
  if (style.top !== top) {
    style.top = top;
  }
  style.right = "auto";
  style.bottom = "auto";
  style.setProperty("margin", "0px", "important");
  style.transform = "none";
  style.transformOrigin = "0 0";
  let scale = String(max);
  if (style.scale !== scale) {
    style.scale = scale;
    style.setProperty("--vl-mw-k", scale);
    let y = Math.min(1.8, Math.max(1, VALUE_26 / (VALUE_19 * max * V())));
    style.setProperty("--vl-mw-close", String(Math.round(y * 100) / 100));
  }
}
function buildMwClose(win, hit) {
  for (let element of win.querySelectorAll(D)) {
    element.classList.add("vl-mw-close");
    buildMwHit(element);
  }
  if (!hit) {
    return;
  }
  let elements = [];
  try {
    elements = win.querySelectorAll(hit);
  } catch {
    return;
  }
  for (let element of elements) {
    buildMwHit(element);
  }
}
function buildMwHit(element) {
  if (!element.classList.contains("vl-mw-hit")) {
    element.classList.add("vl-mw-hit");
    if (getComputedStyle(element).position === "static") {
      element.classList.add("vl-mw-rel");
    }
  }
}
function buildMwOn(win) {
  win.classList.remove("vl-mw-on", "vl-mw-back");
}
function buildMwCompact() {
  if (!W || !element2) {
    return;
  }
  frameRequest = 0;
  textK = rt();
  documentElement.classList.toggle(
    "vl-mw-compact",
    (element2.clientHeight || window.innerHeight) <= VALUE_640,
  );
  let e = Math.round(1000 / V()) / 1000 + "px";
  if (documentElement.style.getPropertyValue("--vl-mw-u") !== e) {
    documentElement.style.setProperty("--vl-mw-u", e);
  }
  let a0 = Yt().filter((item) => Me(item)),
    map = new Map(),
    wins = [];
  for (let win of a0) {
    let a9 = ot(win);
    if (a9.mode === "none") {
      buildMwOn(win);
      win.style.scale = "";
      continue;
    }
    map.set(win, a9);
    wins.push(win);
  }
  let set = new Set(),
    list2 = [];
  for (let aa = wins.length - 1; aa >= 0; aa--) {
    let win = wins[aa];
    if (set.has(win)) {
      continue;
    }
    let left = buildLeft4(win, wins) || [win];
    for (let ad of left) {
      set.add(ad);
    }
    list2.push(left);
    if (map.get(win).mode !== "float") {
      break;
    }
  }
  for (let win of wins) {
    win.classList.add("vl-mw-on");
    win.classList.toggle("vl-mw-back", !set.has(win));
  }
  set2 = set;
  let a5 = Lt(),
    scale = V(),
    list3 = [];
  for (let els of list2.reverse()) {
    let widths = els.map((item) => item.offsetWidth || 0),
      ai = els.map((item) => item.offsetHeight || 0),
      w = widths.reduce((total, width) => total + width, 0),
      h = Math.max(...ai);
    if (!(w > 0 && h > 0)) {
      continue;
    }
    let max = 0;
    for (let ax of els) {
      let max2 = map.get(ax).max;
      if (max2 > 0) {
        max = max > 0 ? Math.min(max, max2) : max2;
      }
    }
    let am = kt({ availW: a5.w, availH: a5.h, w: w, h: h, scale: scale, textK: textK, max: max }),
      ao = am.k,
      x = qt(a5.x, a5.w, w * ao, "end"),
      y = qt(a5.y, a5.h, h * ao, "start"),
      ar = els[0],
      px = x.at,
      py = y.at,
      av = map3.get(ar);
    if (av && am.over) {
      px = getPx(av.x, x);
      py = getPx(av.y, y);
    } else {
      map3.delete(ar);
    }
    let record = { els: els, k: ao, x: x, y: y, px: px, py: py, widths: widths, over: am.over };
    list3.push(record);
    jt(record);
    for (let win of els) {
      buildMwClose(win, map.get(win).hit);
    }
  }
  list = list3;
  Le();
}
function jt(record) {
  let px = record.px;
  for (let index = 0; index < record.els.length; index++) {
    Zt(record.els[index], px, record.py, record.k);
    px += record.widths[index] * record.k;
  }
}
function ke(c) {
  return list.find((item) => item.els.includes(c)) || null;
}
function Le() {
  let joined2 = [...set2].map((item) => item.className).join("|");
  if (joined2 !== joined) {
    joined = joined2;
    if (resizeObserver2) {
      resizeObserver2.disconnect();
      for (let d of set2) {
        resizeObserver2.observe(d);
      }
    }
    if (mutationObserver) {
      mutationObserver.disconnect();
      for (let g of set2) {
        mutationObserver.observe(g, { childList: true, subtree: true });
      }
    }
  }
}
function yt() {
  if (!(!W || frameRequest)) {
    frameRequest = requestAnimationFrame(() => buildMwCompact());
  }
}
function buildMwBack(root) {
  return root ? (W ? root.classList.contains("vl-mw-back") : Kt(root)) : false;
}
function getTouch() {
  return W;
}
function je(root, rect = null, x = {}) {
  if (!W || !element2 || !root) {
    return;
  }
  let B = (Array.isArray(root) ? root : [root]).filter(
    (item) => item && (item.offsetWidth || 0) > 0,
  );
  if (B.length === 0) {
    return;
  }
  let E = B.map((item) => item.offsetWidth || 0),
    w = E.reduce((total, a6) => total + a6, 0),
    h = Math.max(...B.map((item) => item.offsetHeight || 0)),
    P = Lt(),
    R = kt({
      availW: P.w,
      availH: P.h,
      w: w,
      h: h,
      scale: V(),
      textK: rt(),
      dip: x.dip || VALUE_1_3,
    }),
    max2 = Math.max(max, Math.floor(Math.min(Math.max(1, R.k), R.fit) * 1000) / 1000),
    a1 = w * max2,
    a2 = h * max2,
    max3,
    max4;
  if (rect) {
    max3 = rect.right + VALUE_4 + a1 <= P.x + P.w ? rect.right + VALUE_4 : rect.left - VALUE_4 - a1;
    max4 = rect.top;
  } else {
    max3 = Number.parseFloat(B[0].style.left) || 0;
    max4 = Number.parseFloat(B[0].style.top) || 0;
  }
  max3 = Math.min(Math.max(max3, P.x), P.x + P.w - a1);
  max4 = Math.min(Math.max(max4, P.y), P.y + P.h - a2);
  for (let index = 0; index < B.length; index++) {
    let style = B[index].style;
    style.transformOrigin = "0 0";
    style.scale = String(max2);
    style.left = Math.round(max3) + "px";
    style.top = Math.round(max4) + "px";
    max3 += E[index] * max2;
  }
}
function Je(win) {
  if (!W || !element2 || !win) {
    return;
  }
  let left = win.style ? win.style.left : undefined;
  if (left === "" || (typeof left == "string" && left.endsWith("%"))) {
    win.style.left = "0px";
  }
  let offsetWidth = win.offsetWidth || 0,
    offsetHeight = win.offsetHeight || 0;
  if (!(offsetWidth > 0 && offsetHeight > 0)) {
    return;
  }
  let l = Lt(),
    p = kt({ availW: l.w, availH: l.h, w: offsetWidth, h: offsetHeight, scale: V(), textK: rt() }),
    max2 = Math.max(max, Math.floor(Math.min(p.k, p.fit) * 1000) / 1000);
  Zt(win, l.x + (l.w - offsetWidth * max2) / 2, l.y + (l.h - offsetHeight * max2) / 2, max2);
  buildMwClose(win, ot(win).hit);
}
var set3 = new Set(["BUTTON", "INPUT", "TEXTAREA", "SELECT", "A", "LABEL", "OPTION"]);
var set4 = new Set(["button", "checkbox", "radio", "tab", "slider", "link", "menuitem"]);
var set5 = new Set(["pointer", "grab", "grabbing"]);
function Ie(target) {
  let parentNode = target;
  for (; parentNode && parentNode.parentNode !== element2;) {
    parentNode = parentNode.parentNode;
  }
  return parentNode && parentNode.nodeType === 1 ? parentNode : null;
}
function buildSwipe(target, d) {
  let kind = "pan";
  for (
    let scroller = target;
    scroller && scroller !== d && scroller.nodeType === 1;
    scroller = scroller.parentNode
  ) {
    if (scroller.classList.contains("vl-swipe")) {
      return { kind: "control", scroller: null };
    }
    let computedStyle = getComputedStyle(scroller);
    if (kind === "pan") {
      if (
        set3.has(scroller.tagName) ||
        set4.has(scroller.getAttribute("role")) ||
        set5.has(computedStyle.cursor)
      ) {
        kind = "control";
      } else {
        if (computedStyle.cursor === "move") {
          return { kind: "head", scroller: null };
        }
      }
    }
    if (
      (computedStyle.overflowY === "auto" || computedStyle.overflowY === "scroll") &&
      scroller.scrollHeight > scroller.clientHeight + 1
    ) {
      return { kind: kind, scroller: scroller };
    }
  }
  return { kind: kind, scroller: null };
}
function Pe() {
  let record = null,
    d = 0;
  element2.addEventListener(
    "pointerdown",
    (event) => {
      if (!W || (event.button !== undefined && event.button > 0)) {
        return;
      }
      let u = Ie(event.target);
      if (!u || !set2.has(u)) {
        return;
      }
      let swipe = buildSwipe(event.target, u);
      if (swipe.kind === "head") {
        event.stopPropagation();
      }
      let w = ke(u),
        scroller = swipe.scroller && event.pointerType !== "touch" ? swipe.scroller : null;
      if (!(!scroller && !(w && w.over && !swipe.scroller && swipe.kind !== "control"))) {
        record = {
          id: event.pointerId,
          x0: event.clientX,
          y0: event.clientY,
          moved: false,
          g: w,
          scroller: scroller,
          px: w ? w.px : 0,
          py: w ? w.py : 0,
          top: scroller ? scroller.scrollTop : 0,
          k: w ? w.k : 1,
        };
      }
    },
    true,
  );
  let g = (event) => {
      if (!record || event.pointerId !== record.id) {
        return;
      }
      let p = event.clientX - record.x0,
        u = event.clientY - record.y0;
      if (!record.moved && Math.hypot(p, u) < VALUE_8) {
        return;
      }
      record.moved = true;
      if (record.scroller) {
        record.scroller.scrollTop = record.top - u / record.k;
        return;
      }
      let record2 = record.g;
      record2.px = getPx(record.px + p, record2.x);
      record2.py = getPx(record.py + u, record2.y);
      map3.set(record2.els[0], { x: record2.px, y: record2.py });
      jt(record2);
    },
    h = (event) => {
      if (!(!record || event.pointerId !== record.id)) {
        if (record.moved) {
          d = performance.now() + 400;
        }
        record = null;
      }
    };
  document.addEventListener("pointermove", g);
  document.addEventListener("pointerup", h);
  document.addEventListener("pointercancel", h);
  element2.addEventListener(
    "click",
    (event) => {
      if (performance.now() < d) {
        d = 0;
        event.stopPropagation();
        event.preventDefault();
      }
    },
    true,
  );
}
function buildTouch(element) {
  if (
    typeof document > "u" ||
    !document.documentElement ||
    !document.documentElement.classList.contains("vl-touch")
  ) {
    return false;
  }
  try {
    let searchParams = new URLSearchParams(window.location.search);
    if (searchParams.get("mw") === "0") {
      return false;
    }
    let float2 = Number.parseFloat(searchParams.get("vlscale") || "");
    float = float2 >= 0.3 && float2 <= 1 ? float2 : 0;
  } catch {}
  W = true;
  element2 = element;
  documentElement = document.documentElement;
  documentElement.classList.add("vl-mw");
  documentElement.classList.toggle(
    "vl-mw-compact",
    (element2.clientHeight || window.innerHeight) <= VALUE_640,
  );
  documentElement.style.setProperty("--vl-mw-u", Math.round(1000 / V()) / 1000 + "px");
  element3 = document.createElement("div");
  element3.className = "vl-mw-probe";
  document.body.append(element3);
  At((win) => win.classList.contains("vl-mw-on") || ot(win).mode !== "none");
  Gt(() => buildMwCompact());
  window.addEventListener("resize", yt);
  if (typeof MutationObserver == "function") {
    new MutationObserver(() => {
      if (rt() !== textK) {
        joined = "";
      }
      yt();
    }).observe(documentElement, { attributes: true, attributeFilter: ["style", "class"] });
    let frameRequest = 0;
    mutationObserver = new MutationObserver(() => {
      if (!frameRequest) {
        frameRequest = requestAnimationFrame(() => {
          frameRequest = 0;
          for (let win of set2) {
            buildMwClose(win, ot(win).hit);
          }
        });
      }
    });
  }
  if (typeof ResizeObserver == "function") {
    resizeObserver2 = new ResizeObserver(() => yt());
  }
  Pe();
  return true;
}
export {
  Dt,
  H,
  Je,
  N,
  VALUE_1_3,
  VALUE_2_2,
  Vt,
  Y,
  buildMwBack,
  buildTouch,
  getTouch,
  getTransform,
  gt,
  je,
  wt,
};
