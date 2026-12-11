import "./008-ground.js";
import {
  Q as VALUE_1107,
  R as VALUE_2112,
  S as VALUE_372,
  s as agC,
} from "../equipment/equipment-attributes.js";
import { a as iconPath2 } from "../ui-kit/item-icon-url.js";
import { a as agG, e as buildNoicon } from "../ui-kit/item-icon.js";
var Xg = class {
  constructor() {
    this.cur = null;
    this.onChange = null;
  }
  get cursorMode() {
    return this.cur !== null && this.cur.cursor;
  }
  changed() {
    if (this.onChange) {
      this.onChange();
    }
  }
  holder() {
    return this.cur ? this.cur.owner : null;
  }
  get fn() {
    return this.cur ? this.cur.fn : null;
  }
  acquire(owner, pickBag, onLost, al4) {
    let cur = this.cur,
      cursor = !(al4 && al4.cursor === false);
    if (cur && cur.owner === owner) {
      cur.fn = pickBag;
      cur.cursor = cursor;
      if (onLost) {
        cur.onLost = onLost;
      }
      this.changed();
      return;
    }
    this.cur = { owner: owner, fn: pickBag, onLost: onLost || null, cursor: cursor };
    this.changed();
    if (cur && cur.onLost) {
      try {
        cur.onLost();
      } catch (error) {
        console.error("items.picker: onLost của chủ cũ lỗi", error);
      }
    }
  }
  release(al1) {
    return this.cur && this.cur.owner === al1 ? ((this.cur = null), this.changed(), true) : false;
  }
  cancel() {
    let cur = this.cur;
    if (!cur || !cur.cursor) {
      return false;
    }
    this.cur = null;
    this.changed();
    if (cur.onLost) {
      try {
        cur.onLost();
      } catch (error) {
        console.error("items.picker: onLost của chủ lỗi khi thoát bằng ESC", error);
      }
    }
    return true;
  }
  dispatch(al1) {
    let cur = this.cur;
    return cur ? cur.fn(al1) === true : false;
  }
};
function buildModePicker(picker, al2) {
  picker.onChange = () => al2.classList.toggle("it-mode-picker", picker.cursorMode);
}
var LABELS2 = ["eq-gem", "eq-forge", "eq-synth", "eq-orange"];
function i5(picker, al2, al3) {
  return !(picker && picker.cursorMode) && !(al3 && al3.active())
    ? !!(al3 && al3.hold && al3.hold())
    : (z9(al2) || (picker && picker.cancel(), al3 && al3.reset()), true);
}
function z9(al1) {
  if (!al1 || typeof al1.querySelectorAll != "function") {
    return false;
  }
  for (let al2 of LABELS2) {
    let elements = al1.querySelectorAll("." + al2);
    for (let index = 0; index < elements.length; index++) {
      if (!elements[index].classList.contains("hidden")) {
        return true;
      }
    }
  }
  return false;
}
function pd(al1) {
  let element = document.querySelector(al1),
    rect = element && element.getBoundingClientRect();
  return rect && rect.width > 0 && rect.height > 0 ? rect : null;
}
function Vg() {
  let al1 = pd(".hud-fn-mail");
  if (al1) {
    return al1;
  }
  let al2 = pd(".mkh-sub .ev-m-thu:not(.mtt-thay):not(.hidden)"),
    al3 = al2 && pd(".mkh-sub-hang");
  return al3 && al2.left + al2.width / 2 >= al3.left && al2.left + al2.width / 2 <= al3.right
    ? al2
    : pd(".mkh-i-g-thu") || pd(".mkh-sub.is-thu ~ .mkh-sub-mui") || pd(".mkh-i-luoi");
}
var VALUE_25 = 25;
var VALUE_0_003 = 0.003;
var opacity = 0.35;
var VALUE_2002 = 200;
var VALUE_12_5 = 12.5;
var VALUE_7_5 = 7.5;
var easing = "cubic-bezier(0.25, 0.46, 0.45, 0.94)";
var VALUE_404 = 40;
function tY(al1, al2) {
  return Math.hypot(al2.x - al1.x, al2.y - al1.y) * VALUE_0_003 * 1000;
}
function l1(element, al2) {
  let element2 =
    element && typeof element.querySelector == "function" ? element.querySelector(al2) : null;
  if (
    !element2 ||
    element2.classList.contains("hidden") ||
    typeof element2.getBoundingClientRect != "function"
  ) {
    return null;
  }
  let rect = element2.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0
    ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
    : null;
}
function c1() {
  let innerWidth = (typeof window < "u" && window.innerWidth) || 0,
    innerHeight = (typeof window < "u" && window.innerHeight) || 0;
  return { x: innerWidth / 2, y: innerHeight / 2 };
}
function buildFly(ctx, store) {
  let queue = [],
    timer = 0;
  function al5(source) {
    if (source === VALUE_1107) {
      let scene = ctx.scene,
        main = scene && scene.main;
      if (main && Number.isFinite(main.px) && Number.isFinite(main.py)) {
        let zoom = scene.r && scene.r.zoom > 0 ? scene.r.zoom : 1;
        return { x: (main.px - (scene.camX || 0)) * zoom, y: (main.py - (scene.camY || 0)) * zoom };
      }
      return c1();
    }
    return source === VALUE_2112 || source === VALUE_372
      ? l1(ctx.ui, ".it-shop") ||
          l1(ctx.ui && ctx.ui.querySelector(".mch-cua-hang"), ".mk-cs") ||
          c1()
      : l1(ctx.ui, ".mall-window") || c1();
  }
  function al6(alb) {
    let element =
        ctx.ui && typeof ctx.ui.querySelector == "function" ? ctx.ui.querySelector(alb) : null,
      rect =
        element && typeof element.getBoundingClientRect == "function"
          ? element.getBoundingClientRect()
          : null;
    return rect && rect.width > 0 && rect.height > 0 ? rect : null;
  }
  function al7() {
    let alb = al6(".hud-fn-backpack");
    if (alb) {
      return { x: alb.left + VALUE_12_5, y: alb.top + VALUE_7_5 };
    }
    let alc = al6(".mkh-i-tui-do");
    return alc
      ? { x: alc.left + (alc.width - VALUE_25) / 2, y: alc.top + (alc.height - VALUE_25) / 2 }
      : null;
  }
  function al8() {
    let alb = Vg();
    return alb
      ? { x: alb.left + (alb.width - VALUE_25) / 2, y: alb.top + (alb.height - VALUE_25) / 2 }
      : null;
  }
  function buildFly(alb) {
    let alc = alb.source === VALUE_372 ? al8() : al7(),
      ald = store.def(alb.id);
    if (!alc || !ald) {
      return;
    }
    let ale = al5(alb.source),
      flyElement = agG("div", "it-fly"),
      icon = agG("div", "it-fly-icon");
    buildNoicon(icon, iconPath2(ald.icon));
    flyElement.appendChild(icon);
    flyElement.appendChild(agG("span", "it-fly-count", alb.count > 1 ? String(alb.count) : ""));
    flyElement.style.left = Math.round(ale.x) + "px";
    flyElement.style.top = Math.round(ale.y) + "px";
    ctx.ui.appendChild(flyElement);
    let duration = tY(ale, alc),
      ali = () => {
        if (flyElement.parentNode) {
          flyElement.parentNode.removeChild(flyElement);
        }
      };
    if (typeof flyElement.animate == "function" && duration > 0) {
      let alj = flyElement.animate(
        [
          { transform: "translate(0px, 0px)", opacity: 1 },
          {
            transform: "translate(" + (alc.x - ale.x) + "px, " + (alc.y - ale.y) + "px)",
            opacity: opacity,
          },
        ],
        { duration: duration, easing: easing, fill: "forwards" },
      );
      alj.onfinish = ali;
      alj.oncancel = ali;
    } else {
      setTimeout(ali, duration);
    }
  }
  function ala() {
    timer = 0;
    let alb = queue.shift();
    if (alb) {
      buildFly(alb);
      if (queue.length > 0) {
        timer = setTimeout(ala, VALUE_2002);
      }
    }
  }
  ctx.bus.on("item:gain", (payload) => {
    if (!(!payload || payload.id === agC || !(payload.count > 0))) {
      if (queue.length >= VALUE_404) {
        queue.shift();
      }
      queue.push({ id: payload.id, count: payload.count, source: payload.source });
      if (timer === 0) {
        timer = setTimeout(ala, 0);
      }
    }
  });
  return {
    queue: queue,
    clear() {
      queue.length = 0;
      if (timer !== 0) {
        clearTimeout(timer);
        timer = 0;
      }
      if (ctx.ui && typeof ctx.ui.querySelectorAll == "function") {
        for (let alb of ctx.ui.querySelectorAll(".it-fly")) {
          if (alb.parentNode) {
            alb.parentNode.removeChild(alb);
          }
        }
      }
    },
  };
}
var VALUE_16 = 16;
var offsetHeight = 10;
var VALUE_66 = 66;
var h5 = 14.5 / 18;
var VALUE_86 = 8;
var buildOn = () => {
  let documentElement = typeof document < "u" ? document.documentElement : null,
    float =
      documentElement && documentElement.classList.contains("mk-on")
        ? Number.parseFloat(documentElement.style.getPropertyValue("--mk-k"))
        : 0;
  if (!(float > 0)) {
    return null;
  }
  let al3 = (al4) => Number.parseFloat(documentElement.style.getPropertyValue(al4)) || 0;
  return {
    k: float,
    x: al3("--mk-x"),
    y: al3("--mk-y"),
    ex: al3("--mk-ex"),
    ey: al3("--mk-ey"),
    vs: al3("--vl-scale") > 0 ? al3("--vl-scale") : 1,
  };
};
function d1(root, al2) {
  let al3 = buildOn();
  if (!al3) {
    return false;
  }
  let al4 = h5 / al3.vs,
    al5 = (offsetHeight) => (offsetHeight * al4) / al3.k,
    al6 = al5(offsetHeight),
    al7 = root.map((item) => al5(item.offsetWidth || 335)),
    al8 = Math.max(...root.map((item) => al5(item.offsetHeight || 0))),
    al9 = al7.reduce((total, alk) => total + alk, 0) + al6 * (root.length - 1),
    ala = VALUE_86 / (al3.k * al3.vs),
    max = ala - al3.ex,
    alc = 1280 + al3.ex - ala - al9,
    max2 = ala - al3.ey,
    ale = 720 + al3.ey - ala - al8,
    alf = al2
      ? { x: (al2.left - al3.x) / al3.k, y: (al2.top - al3.y) / al3.k, w: (al2.width || 0) / al3.k }
      : { x: 640, y: 360 - al8 / 2, w: 0 },
    alg =
      al2 && typeof document < "u"
        ? [...document.querySelectorAll(".mk-thuc-don")].find(
            (item) => item.getClientRects().length,
          )
        : null;
  if (alg) {
    let rect = alg.getBoundingClientRect(),
      alk = (rect.left - al3.x) / al3.k,
      all = Math.max(alf.x + alf.w, alk + rect.width / al3.k);
    alf.x = Math.min(alf.x, alk);
    alf.w = all - alf.x;
  }
  let max3 = alf.x + alf.w + 6;
  if (max3 > alc) {
    max3 = alf.x - 6 - al9;
  }
  if (max3 < max) {
    max3 = Math.max(max, Math.min(alc, alf.x + (alf.w - al9) / 2));
  }
  let max4 = Math.max(max2, Math.min(ale, alf.y));
  root.forEach((item, index) => {
    item.style.transformOrigin = "0 0";
    item.style.scale = String(al4);
    item.style.left = Math.round(al3.x + max3 * al3.k) + "px";
    item.style.top = Math.round(al3.y + max4 * al3.k) + "px";
    max3 += al7[index] + al6;
  });
  return true;
}
var eY = /^(\S.*?)\s{2,}(\S.*)$/;
var regExp = /(\d+(?:[.,:/]\d+)*)/;
function buildTipSo(min) {
  let treeWalker = document.createTreeWalker(min, NodeFilter.SHOW_TEXT),
    list = [];
  for (let al4 = treeWalker.nextNode(); al4; al4 = treeWalker.nextNode()) {
    if (
      /\d/.test(al4.nodeValue) &&
      !(al4.parentElement && al4.parentElement.classList.contains("it-tip-so"))
    ) {
      list.push(al4);
    }
  }
  for (let al5 of list) {
    let fragment = document.createDocumentFragment();
    al5.nodeValue.split(regExp).forEach((textContent, index) => {
      if (textContent) {
        fragment.append(
          index % 2 ? agG("span", "it-tip-so", textContent) : document.createTextNode(textContent),
        );
      }
    });
    al5.replaceWith(fragment);
  }
}
var VALUE_35 = 35;
var VALUE_53 = 5;
var u1 = /^#[0-9a-f]{6}$/i;
var getShownAt = () =>
  typeof performance < "u" && typeof performance.now == "function" ? performance.now() : Date.now();
var VALUE_62 = 6;
function buildVan(min) {
  let al2 = null;
  min.addEventListener("pointerdown", (event) => {
    al2 =
      event.pointerType === "mouse" || min.classList.contains("mk-van")
        ? null
        : { id: event.pointerId, y: event.clientY, top: min.scrollTop, moved: false };
  });
  min.addEventListener("pointermove", (event) => {
    if (!al2 || event.pointerId !== al2.id) {
      return;
    }
    let float = Number.parseFloat(min.parentElement ? min.parentElement.style.scale : "") || 1,
      al6 = (event.clientY - al2.y) / float;
    if (!(!al2.moved && Math.abs(al6) < VALUE_62)) {
      al2.moved = true;
      min.scrollTop = al2.top - al6;
    }
  });
  let al3 = () => {
    al2 = null;
  };
  min.addEventListener("pointerup", al3);
  min.addEventListener("pointercancel", al3);
  min.addEventListener("lostpointercapture", al3);
}
var set6 = new Set();
export {
  VALUE_16,
  VALUE_35,
  VALUE_53,
  VALUE_66,
  VALUE_86,
  Vg,
  Xg,
  buildFly,
  buildModePicker,
  buildOn,
  buildTipSo,
  buildVan,
  d1,
  eY,
  getShownAt,
  h5,
  i5,
  offsetHeight,
  set6,
  u1,
};
