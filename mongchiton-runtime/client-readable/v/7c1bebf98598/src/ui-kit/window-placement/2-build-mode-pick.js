import "./1-build-left.js";
import { Dt, H, N, Vt, Y, getTouch, getTransform, gt, wt } from "./1-build-left.js";
var VALUE_34 = 34;
var Jt = 'button, input, textarea, select, a, label, [contenteditable="true"], .vsb, [data-nodrag]';
function Qt(c) {
  if (c.drag === "off" || (c.mode === "none" && c.drag !== "on")) {
    return false;
  }
  let band = c.band > 0 ? c.band : VALUE_34;
  return (
    !c.blocked &&
    c.offsetY >= 0 &&
    c.offsetY < band &&
    c.cursor !== "move" &&
    c.cursor !== "pointer"
  );
}
function Re(c, drag) {
  return c || drag === "on";
}
function buildPopVeil(element, target) {
  let g = (element) => {
      let parentNode = target;
      for (; parentNode && parentNode.parentNode !== element;) {
        parentNode = parentNode.parentNode;
      }
      return parentNode || null;
    },
    element2 = g(element);
  return element2 && element2.classList && element2.classList.contains("vl-pop-veil")
    ? g(element2)
    : element2;
}
function Wt(win) {
  let computedStyle = typeof getComputedStyle == "function" ? getComputedStyle(win) : null;
  return !computedStyle || typeof computedStyle.getPropertyValue != "function"
    ? { drag: "", band: 0 }
    : {
        drag: String(computedStyle.getPropertyValue("--vl-drag") || "").trim(),
        band: Number.parseFloat(computedStyle.getPropertyValue("--vl-drag-band")) || 0,
      };
}
function te(element, target, event) {
  if (
    !event ||
    typeof event.clientY != "number" ||
    (event.button !== undefined && event.button !== 0) ||
    event.pointerType === "touch" ||
    getTouch() ||
    typeof getComputedStyle != "function" ||
    typeof target.getBoundingClientRect != "function"
  ) {
    return false;
  }
  let target2 = event.target;
  if (!target2 || target2.nodeType !== 1 || (target2.closest && target2.closest(Jt))) {
    return false;
  }
  for (
    let parentNode = target2;
    parentNode && parentNode !== element && parentNode.nodeType === 1;
    parentNode = parentNode.parentNode
  ) {
    let cursor = getComputedStyle(parentNode).cursor;
    if (cursor === "move") {
      return true;
    }
    if (cursor === "pointer") {
      return false;
    }
    if (parentNode === target) {
      break;
    }
  }
  let rect = target.getBoundingClientRect(),
    u = target.offsetWidth > 0 ? rect.width / target.offsetWidth : 1;
  return Qt({
    ...Wt(target),
    mode: N(target).mode,
    offsetY: ((event.clientY || 0) - rect.top) / (u || 1),
    cursor: getComputedStyle(target2).cursor,
    blocked: false,
  });
}
function ee(element, d) {
  if (!element || typeof element.addEventListener != "function" || typeof window > "u") {
    return;
  }
  let record = null;
  element.addEventListener("pointerdown", (event) => {
    let target = event.target;
    if (
      event.button !== 0 ||
      event.pointerType === "touch" ||
      getTouch() ||
      (target && target.closest && target.closest(Jt))
    ) {
      return;
    }
    let win = buildPopVeil(element, event.target);
    if (!win || !Re(win.parentNode === element && d(win), Wt(win).drag)) {
      return;
    }
    let rect = win.getBoundingClientRect(),
      y = win.offsetWidth > 0 ? rect.width / win.offsetWidth : 1,
      own = Y(win);
    if (
      !Qt({
        ...Wt(win),
        mode: N(win).mode,
        offsetY: (event.clientY - rect.top) / (y || 1),
        cursor:
          typeof getComputedStyle == "function" && target.nodeType === 1
            ? getComputedStyle(target).cursor
            : "",
        blocked: false,
      })
    ) {
      return;
    }
    let E = (y || 1) / own;
    record = {
      win: win,
      dx: (event.clientX - rect.left) / E,
      dy: (event.clientY - rect.top) / E,
      k: E || 1,
      own: own,
      id: event.pointerId,
    };
    event.preventDefault();
  });
  window.addEventListener("pointermove", (event) => {
    if (!record || event.pointerId !== record.id) {
      return;
    }
    let rect = element.getBoundingClientRect(),
      clientWidth = element.clientWidth || 0,
      clientHeight = element.clientHeight || 0,
      B = (record.win.offsetWidth || 0) * record.own,
      E = (record.win.offsetHeight || 0) * record.own,
      x = (event.clientX - rect.left) / record.k - record.dx,
      y = (event.clientY - rect.top) / record.k - record.dy,
      P = H(x, y, clientWidth, clientHeight, B, E, true),
      style = record.win.style;
    style.left = Math.round(P.x) + "px";
    style.top = Math.round(P.y) + "px";
    style.right = "auto";
    style.bottom = "auto";
    style.margin = "0";
    style.transform = getTransform(record.own);
  });
  let h = (event) => {
    if (record && (!event || event.pointerId === record.id)) {
      record = null;
    }
  };
  window.addEventListener("pointerup", h);
  window.addEventListener("pointercancel", h);
}
var VALUE_40 = 40;
var VALUE_54 = 54;
var He = VALUE_54 - VALUE_40 + 1;
var VALUE_2000 = 2000;
var element4 = null;
var targets = [];
var map4 = new WeakMap();
var mutationObserver2 = null;
var ie = [];
var map5 = new WeakMap();
var map6 = new WeakMap();
var map7 = new WeakMap();
var X = null;
var record = null;
var target = null;
function Gt(c) {
  ie.push(c);
}
function ct() {
  for (let c of ie) {
    c(targets);
  }
  for (let record of records.slice()) {
    if (!targets.includes(record.owner)) {
      records.splice(records.indexOf(record), 1);
      record.fn();
    }
  }
}
function Yt() {
  return targets;
}
var records = [];
function cn(anchor) {
  for (let d = targets.length - 1; d >= 0; d--) {
    if (O(targets[d]) && (!anchor || targets[d].contains(anchor))) {
      return targets[d];
    }
  }
  return null;
}
function getHuyChoCua(owner, d) {
  if (!owner) {
    return () => {};
  }
  let record = { owner: owner, fn: d };
  records.push(record);
  return () => {
    let index = records.indexOf(record);
    if (index >= 0) {
      records.splice(index, 1);
    }
  };
}
function se(target) {
  let d = map4.get(target);
  if (d === undefined) {
    if (target.dataset && target.dataset.stack === "none") {
      map4.set(target, false);
      return false;
    }
    let int = Number.parseInt(getComputedStyle(target).zIndex, 10);
    if (Number.isNaN(int)) {
      return false;
    }
    d = int >= VALUE_40 && int <= VALUE_54;
    map4.set(target, d);
  }
  return d;
}
function O(root) {
  return (
    root.parentNode === element4 &&
    !root.classList.contains("hidden") &&
    root.style.display !== "none"
  );
}
function Z() {
  return typeof performance < "u" && typeof performance.now == "function"
    ? performance.now()
    : Date.now();
}
function Tt(target) {
  return !!(target.dataset && target.dataset.stack === "modal");
}
function Ae(root) {
  let d = map6.get(root) || map5.get(root);
  return d && d !== root && targets.includes(d) ? d : null;
}
function ne(root) {
  let d = map6.get(root);
  return d && d !== root && targets.includes(d) ? d : null;
}
function ce(root, win) {
  let root2 = ne(root);
  for (let index = 0; root2 && index < 64; index++) {
    if (root2 === win) {
      return true;
    }
    root2 = ne(root2);
  }
  return false;
}
function an(win, element) {
  if (element && element !== win) {
    map6.set(win, element);
  } else {
    map6.delete(win);
  }
}
function ln(win, d) {
  let g = (d || []).filter((item) => item && item !== win);
  if (g.length > 0) {
    map7.set(win, g);
  } else {
    map7.delete(win);
  }
}
function oe(root) {
  let list = [],
    g = Ae(root);
  if (g) {
    list.push(g);
  }
  for (let h of map7.get(root) || []) {
    if (!list.includes(h) && targets.includes(h)) {
      list.push(h);
    }
  }
  return list;
}
function _t(root, root2) {
  let set = new Set([root]),
    list = oe(root);
  for (let index = 0; list.length > 0 && index < 64; index++) {
    let list2 = [];
    for (let root of list) {
      if (root === root2) {
        return true;
      }
      if (!set.has(root)) {
        set.add(root);
        list2.push(...oe(root));
      }
    }
    list = list2;
  }
  return false;
}
function fe(target) {
  let d = record;
  if (
    !d ||
    !d.win ||
    d.win === target ||
    Z() - d.t > VALUE_2000 ||
    !targets.includes(d.win) ||
    (map7.get(d.win) || []).includes(target)
  ) {
    return;
  }
  let win = d.win;
  for (let index = 0; win && index < 64; index++) {
    let i = map5.get(win);
    if (i === target) {
      map5.delete(win);
      return;
    }
    win = i;
  }
  map5.set(target, d.win);
}
function Ve(target) {
  let className = typeof target.className == "string" ? target.className : "";
  return /(^|[\s-])menu(\s|$)/.test(className) && De(target);
}
function De(target) {
  if (typeof getComputedStyle != "function") {
    return false;
  }
  let int = Number.parseInt(getComputedStyle(target).zIndex, 10);
  return !Number.isNaN(int) && int > VALUE_54;
}
function ae(removedNode) {
  map5.delete(removedNode);
  for (let target of targets) {
    if (map5.get(target) === removedNode) {
      map5.delete(target);
    }
  }
}
function le(target, d = false) {
  let roots = [target];
  for (let root of targets) {
    if (root !== target && (d ? ce(root, target) : _t(root, target))) {
      roots.push(root);
    }
  }
  let roots2 = roots.slice(1),
    list = [target];
  for (; roots2.length > 0;) {
    let index = roots2.findIndex(
      (root) => !roots2.some((root2) => root2 !== root && _t(root, root2)),
    );
    list.push(...roots2.splice(Math.max(0, index), 1));
  }
  let targets2 = targets.filter((target) => !list.includes(target)).concat(list);
  if (targets2.some(Tt)) {
    targets2 = targets2.filter((target) => !Tt(target)).concat(targets2.filter(Tt));
  }
  return targets2.every((target, index) => target === targets[index])
    ? false
    : (targets.splice(0, targets.length, ...targets2), true);
}
function ft() {
  let c = Math.max(0, targets.length - He);
  for (let index = 0; index < targets.length; index++) {
    let zIndex = String(VALUE_40 + Math.max(0, index - c));
    if (targets[index].style.zIndex !== zIndex) {
      targets[index].style.zIndex = zIndex;
    }
  }
  if (c > 0) {
    qe(c + 1);
  }
}
function qe(c) {
  if (!(!element4 || typeof element4.insertBefore != "function")) {
    for (let index = 1; index < c; index++) {
      let target = targets[index - 1],
        target2 = targets[index];
      if (
        typeof target.compareDocumentPosition == "function" &&
        target.compareDocumentPosition(target2) & 2
      ) {
        element4.insertBefore(target2, target.nextSibling);
      }
    }
  }
}
function ue(target) {
  let index = targets.indexOf(target);
  if (O(target)) {
    if (index < 0 && se(target)) {
      targets.push(target);
      fe(target);
      le(target);
      ft();
      gt(target, targets);
      ct();
    }
  } else {
    if (index >= 0) {
      targets.splice(index, 1);
      ae(target);
      target.style.zIndex = "";
      ft();
      wt(target);
      ct();
      for (let root of targets.slice()) {
        if (map6.get(root) === target && O(root)) {
          let element = root.querySelector(D);
          if (element) {
            element.click();
          }
        }
      }
    }
  }
}
function re(addedNode) {
  if (addedNode.nodeType === 1) {
    if (mutationObserver2) {
      mutationObserver2.observe(addedNode, {
        attributes: true,
        attributeFilter: ["class", "style"],
      });
    }
    ue(addedNode);
  }
}
function Rt(target, d, g = false) {
  if (!element4 || !target || target.parentNode !== element4 || !O(target)) {
    return;
  }
  let index = targets.indexOf(target);
  if (!(index < 0 && !se(target))) {
    if (index < 0) {
      targets.push(target);
    }
    if (d) {
      fe(target);
    }
    if (!(!le(target, g) && index >= 0)) {
      ft();
      if (index < 0) {
        gt(target, targets);
      }
      ct();
    }
  }
}
function un(c) {
  if (!(c && c === target)) {
    Rt(c, true);
  }
}
function Kt(root) {
  if (!element4 || !root) {
    return false;
  }
  let index = targets.indexOf(root);
  if (index < 0 || !O(root)) {
    return false;
  }
  let g = (root) =>
      typeof root.getBoundingClientRect == "function" ? root.getBoundingClientRect() : null,
    h = g(root);
  for (let l = index + 1; l < targets.length; l++) {
    let root2 = targets[l];
    if (!O(root2) || _t(root2, root)) {
      continue;
    }
    let u = g(root2);
    if (
      !h ||
      !u ||
      (u.width > 0 &&
        u.height > 0 &&
        u.left < h.right &&
        u.right > h.left &&
        u.top < h.bottom &&
        u.bottom > h.top)
    ) {
      return true;
    }
  }
  return false;
}
var D = '[class$="-close"], [class*="-close "]';
function buildModePick() {
  if (
    !element4 ||
    element4.classList.contains("it-mode-pick") ||
    element4.classList.contains("it-mode-picker")
  ) {
    return false;
  }
  for (let c = targets.length - 1; c >= 0; c--) {
    let root = targets[c];
    if (!O(root)) {
      continue;
    }
    let element = root.querySelector(D);
    if (element) {
      element.click();
      return true;
    }
  }
  return false;
}
var Ct = null;
function dn(c) {
  Ct = c;
}
function pn() {
  return Ct && Ct() ? true : buildModePick();
}
var Be =
  ".eq-forge, .eq-synth, .eq-gem, .eq-repair, .am-refine, .am-inlay, .am-thanlong, .it-shop, .mch-cua-hang, .mch-sua, .it-depot, .sj-window, .pb-win-select, .sg-cannon, .mphao, .cp-reset, .tg-squirrel, .tg-gold, .tg-friend";
var Ge = ".tg-squirrel, .tg-gold, .tg-friend";
function mn(c) {
  if (!element4) {
    return 0;
  }
  let d = !c || c.tay !== false,
    g = 0;
  for (let root of targets.slice()) {
    if (
      !O(root) ||
      typeof root.matches != "function" ||
      !root.matches(Be) ||
      (root.dataset && root.dataset.giuKhiDi) ||
      (!d && root.matches(Ge))
    ) {
      continue;
    }
    let element = root.querySelector(D);
    if (element) {
      element.click();
      g++;
    }
  }
  return g;
}
function hn() {
  if (!element4) {
    return 0;
  }
  let c = 0;
  for (let root of targets.slice().reverse()) {
    if (!O(root)) {
      continue;
    }
    let element = root.querySelector(D);
    if (element) {
      element.click();
      c++;
    }
  }
  return c;
}
function Ye() {
  let d = X,
    offsetLeft = d.win.offsetLeft || 0,
    offsetTop = d.win.offsetTop || 0,
    l = offsetLeft - d.x,
    p = offsetTop - d.y;
  if (!(!l && !p)) {
    d.x = offsetLeft;
    d.y = offsetTop;
    for (let root of targets) {
      if (!ce(root, d.win) || !O(root)) {
        continue;
      }
      let float = Number.parseFloat(root.style.left),
        float2 = Number.parseFloat(root.style.top);
      if (
        Number.isFinite(float) &&
        Number.isFinite(float2) &&
        /px$/.test(root.style.left) &&
        /px$/.test(root.style.top)
      ) {
        Vt(root, float + l, float2 + p);
      }
    }
  }
}
function gn(element) {
  element4 = element;
  Dt(element4, () => targets);
  ee(element4, (g) => targets.includes(g));
  element4.addEventListener(
    "pointerdown",
    (event) => {
      let target2 = event.target;
      for (; target2 && target2.parentNode !== element4;) {
        target2 = target2.parentNode;
      }
      if (target2 && targets.includes(target2)) {
        record = { win: target2, t: Z() };
        let l = te(element4, target2, event);
        Rt(target2, false, l);
        target = target2;
        setTimeout(() => {
          target = null;
        }, 0);
        X = l ? { win: target2, x: target2.offsetLeft || 0, y: target2.offsetTop || 0 } : null;
        return;
      }
      let i = record;
      record = !!(target2 && i && i.win && targets.includes(i.win) && Ve(target2))
        ? { win: i.win, t: Z() }
        : { win: null, t: Z() };
      if (target2) {
        Rt(target2, false);
      }
    },
    true,
  );
  let ownerDocument = element4.ownerDocument || (typeof document < "u" ? document : null);
  if (ownerDocument && typeof ownerDocument.addEventListener == "function") {
    let g = () => {
      X = null;
    };
    ownerDocument.addEventListener("pointerup", g, true);
    ownerDocument.addEventListener("pointercancel", g, true);
    ownerDocument.addEventListener(
      "pointerdown",
      (event) => {
        if (!(
          event.target &&
          typeof element4.contains == "function" &&
          element4.contains(event.target)
        )) {
          record = null;
        }
      },
      true,
    );
    ownerDocument.addEventListener(
      "keydown",
      (event) => {
        let target = event.target;
        for (; target && target.parentNode !== element4;) {
          target = target.parentNode;
        }
        record = target && targets.includes(target) ? { win: target, t: Z() } : null;
      },
      true,
    );
  }
  if (typeof MutationObserver == "function") {
    mutationObserver2 = new MutationObserver((h) => {
      for (let l of h) {
        if (l.type === "attributes") {
          ue(l.target);
          if (X && l.target === X.win) {
            Ye();
          }
          continue;
        }
        for (let addedNode of l.addedNodes) {
          re(addedNode);
        }
        for (let removedNode of l.removedNodes) {
          let index = targets.indexOf(removedNode);
          if (index >= 0 && removedNode.parentNode !== element4) {
            targets.splice(index, 1);
            ae(removedNode);
            ft();
            wt(removedNode);
            ct();
          }
        }
      }
    });
    mutationObserver2.observe(element4, { childList: true });
    for (let addedNode of element4.children) {
      re(addedNode);
    }
  }
}
export { D, Gt, Kt, Yt, an, buildModePick, cn, dn, getHuyChoCua, gn, hn, ln, mn, pn, un };
