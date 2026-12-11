import { U as d, V as Scroll } from "../art-loader.js";
import "../alert-dialog.js";
import { c as i } from "../window-placement.js";
import { d as n } from "../art-cache.js";
import "../../core/event-bus.js";
import { A as getHref } from "../../core/environment.js";
import { a as r } from "../../core/export-namespace.js";
import {
  VALUE_56,
  buildBang,
  buildDien,
  buildFrame,
  buildLopChuGiai,
  buildMuc,
  buildNut,
  getInput,
  getLuckSo,
  getMoneyBox,
  getTextContent,
  getThe,
  getTick,
  getWin,
  getXem,
} from "./2-get-luck-so.js";
import { Ft, buildHopHoi, buildLopLoiBao, buildLopMeo, buildLopThucDon, mt } from "./3-dung.js";
import {
  buildAbs,
  buildDien2,
  buildDs,
  buildKd,
  buildKdRong,
  buildLuoi,
  buildSao,
  buildThanh,
  cn,
  getHead,
  hn,
  rn,
} from "./4-build-luoi.js";
import { Pn, VALUE_252, getArea } from "./5-get-area.js";
var Nn = {};
r(Nn, {
  HINH: () => LABELS,
  THANH_CUON_W: () => VALUE_252,
  TOP_H: () => VALUE_56,
  TOUCH_DIP: () => VALUE_40,
  ZH: () => VALUE_720,
  ZW: () => VALUE_1280,
  anXuong: () => buildAn,
  bang: () => buildBang,
  cham: () => getBuff,
  chamGiai: () => Ft,
  chu: () => buildChu,
  chuGiai: () => buildLopChuGiai,
  clampNumber: () => q,
  cuaSo: () => getWin,
  cuaSoDoc: () => buildKd,
  dangChay: () => dang,
  danhSach: () => getArea,
  dat: () => v,
  datChu: () => B,
  datDichKeo: () => hn,
  dayThe: () => getThe,
  dinhSo: () => getTextContent,
  goc: () => V,
  hangSao: () => buildAbs,
  heSo: () => H,
  hinhUrl: () => getSrc,
  hop: () => getXem,
  hopHoi: () => buildHopHoi,
  kd: () => rn,
  khoiDong: () => Pn,
  khung: () => buildFrame,
  loiBao: () => buildLopLoiBao,
  luoiDo: () => buildLuoi,
  meo: () => buildLopMeo,
  moGiai: () => mt,
  nut: () => buildNut,
  nutKd: () => buildKdRong,
  oDo: () => getHead,
  oGiaTri: () => getMoneyBox,
  oNhap: () => getInput,
  oSo: () => getLuckSo,
  oTick: () => getTick,
  oTien: () => buildDien,
  pageCount: () => W,
  pageToZeplin: () => Z,
  placeBeside: () => _,
  sao: () => buildSao,
  tao: () => h,
  thaKd: () => buildDien2,
  thanhKd: () => cn,
  thanhTienDo: () => buildThanh,
  theoDoiHeSo: () => Q,
  thieuArt: () => buildThieuArt,
  thucDon: () => buildLopThucDon,
  tieuDeMuc: () => buildMuc,
  vungCuon: () => buildDs,
  zeplinFit: () => $,
  zeplinToPage: () => Et,
});
var wt =
  ".npc-lead-text, .mr-lead-text, .sg-lead-text, .tg-lead-tip, .fe-lead-text, .it-tip-scroll, .ntl-m .ntl-desc";
var VALUE_25 = 25;
function buildVanNoi(element) {
  if (element.dataset.mkVan) {
    return;
  }
  element.dataset.mkVan = "1";
  let element2 = document.createElement("div");
  element2.className = "mk-van-noi";
  element2.append(...element.childNodes);
  element.append(element2);
  element.classList.add("mk-van");
  let scroll = new Scroll({
    parent: element,
    viewport: element,
    content: element2,
    x: 0,
    y: 0,
    height: element.clientHeight,
  });
  scroll.node.addEventListener("pointerdown", (event) => event.stopPropagation());
  let x = scroll.update.bind(scroll);
  scroll.update = (C, D) => {
    x(C, D);
    d(scroll);
  };
  let buildVanCoThanh = () => {
    if (element.clientHeight) {
      scroll.node.style.left = Math.max(0, element.clientWidth - VALUE_25) + "px";
      scroll.update(element2.offsetHeight, true);
      if (scroll.range > 0) {
        element.classList.add("mk-van-co-thanh");
      }
    }
  };
  if (typeof ResizeObserver == "function") {
    let resizeObserver = new ResizeObserver(buildVanCoThanh);
    resizeObserver.observe(element);
    resizeObserver.observe(element2);
  }
  buildVanCoThanh();
}
function Lt(element) {
  let u = (element) => {
    if (element.nodeType === 1) {
      if (element.matches(wt)) {
        buildVanNoi(element);
      }
      element.querySelectorAll(wt).forEach(buildVanNoi);
    }
  };
  u(element);
  if (typeof MutationObserver == "function") {
    new MutationObserver((w) => w.forEach((item) => item.addedNodes.forEach(u))).observe(element, {
      childList: true,
      subtree: true,
    });
  }
}
var VALUE_1280 = 1280;
var VALUE_720 = 720;
var VALUE_40 = 40;
var I = (s, u) => Math.round(s * u) / u;
function $(record, u = 1) {
  let w = record && record.w > 0 ? record.w : 1280,
    h = record && record.h > 0 ? record.h : 720,
    y = I(Math.min(w / 1280, h / 720), 100000),
    C = u > 0 ? u : 1,
    D = 1 / (y * C);
  return {
    k: y,
    x: I(((record && record.x) || 0) + (w - 1280 * y) / 2, 100),
    y: I(((record && record.y) || 0) + (h - 720 * y) / 2, 100),
    ex: I(Math.max(0, (w / y - 1280) / 2), 100),
    ey: I(Math.max(0, (h / y - 720) / 2), 100),
    u: I(D, 10000),
    hit: I(40 * D, 100),
  };
}
function Z(s, left, top) {
  return { x: (left - s.x) / s.k, y: (top - s.y) / s.k };
}
function Et(s, u, w) {
  return { x: s.x + u * s.k, y: s.y + w * s.k };
}
function _(neo, record, y = {}) {
  let C = y.ex || 0,
    D = y.ey || 0,
    gap = y.gap === undefined ? 6 : y.gap,
    max = -C,
    O = 1280 + C - record.w,
    max2 = -D,
    a0 = 720 + D - record.h,
    x = neo.x + neo.w + gap;
  if (x > O) {
    x = neo.x - gap - record.w;
  }
  if (x < max) {
    x = Math.max(max, Math.min(O, neo.x + (neo.w - record.w) / 2));
  }
  let y2 = Math.max(max2, Math.min(a0, neo.y));
  return { x: x, y: y2 };
}
function W(tong, u) {
  return Math.max(1, Math.ceil(Math.max(0, tong) / Math.max(1, u)));
}
function q(s, max, max2) {
  let x = Math.floor(Number(String(s).replace(/[^\d-]/g, "")));
  return Number.isFinite(x) ? Math.max(max, Math.min(max2, x)) : max;
}
var LABELS = [
  "top",
  "than",
  "hoa-van",
  "tieu-de",
  "dong",
  "dong-an",
  "the-ngang",
  "the-ngang-chon",
  "the-trai",
  "the-trai-chon",
  "nut",
  "nut-an",
  "nut-vang",
  "nut-nho",
  "nut-nho-an",
  "nut-nho-tat",
  "nut-nho-vang",
  "nut-trang",
  "nut-trang-an",
  "cong",
  "cong-an",
  "tru",
  "x-nho",
  "x-nho-an",
  "tick",
  "tick-bat",
  "o",
  "o-chon",
  "o-khoa",
  "luoi-dem",
  "dong-chon",
  "sao-nho",
  "sao-nho-bat",
  "sao-1",
  "sao-2",
  "sao-3",
  "sao-4",
  "sao-5",
  "sao-6",
  "sao-7",
  "mui-len",
  "mui-xuong",
  "mui-trai",
  "mui-phai",
  "chu-giai",
  "meo",
  "thuc-don",
  "o-dien",
  "thanh",
  "muc-trai",
  "muc-phai",
  "muc",
  "nv-nen",
  "nv-be",
  "nv-18",
  "nv-p-shaolin",
  "nv-ps-shaolin",
  "nv-p-quanzhen",
  "nv-ps-quanzhen",
  "nv-p-taohua",
  "nv-ps-taohua",
  "nv-p-gumu",
  "nv-ps-gumu",
  "nv-tao",
  "nv-thanh-ten",
  "nv-tieu-nv",
  "nv-tieu-phai",
  "nv-tieu-anh",
  "nv-o-ten",
  "nv-hop",
  "nv-bang",
  "nv-dong-chon",
  "nv-dong",
  "npc-nut",
  "npc-nut-roi",
  "npc-nv-chinh",
  "npc-nv-phu",
  "npc-nv-ngay",
  "npc-nv-tuan",
  "nvu-nhom",
  "nvu-nhom-mo",
  "nvu-dong",
  "nvu-dong-chon",
  "nvu-co-xanh",
  "nvu-co-tim",
  "nvu-co-luc",
  "nvu-co-xanh-mo",
  "nvu-co-tim-mo",
  "nvu-co-luc-mo",
  "nvu-cuon-phu",
  "nvu-cuon-phu-mo",
  "nvu-cuon-ngay",
  "nvu-cuon-ngay-mo",
  "nvu-cuon-tuan",
  "nvu-cuon-tuan-mo",
  "nvu-nut",
  "nvu-nut-tat",
  "nvu-nut-vang",
  "nvu-nut-vang-40",
  "nvu-npc",
  "nvu-npc-toi",
  "nvu-npc-cam",
  "nvu-trai-a",
  "nvu-trai-b",
  "nvu-vong-nen",
  "nvu-a-hop1",
  "nvu-a-mota",
  "nvu-a-nv",
  "nvu-a-thuong",
  "nvu-b-o",
  "vt-nen-ca",
  "vt-nen-nc",
  "vt-o-chon",
  "vt-mui-vang",
  "vt-mui-ngoc",
  "vt-o-nc",
  "vt-ds",
  "vt-ink",
  "vt-o-thuong",
  "vt-hop-nho",
  "vt-tieu-nho",
  "vt-nen-moi",
  "vt-nen-thuong",
  "nut-tat",
  "nut-vang-tat",
  "nut-vang-an",
  "nut-nho-vang-an",
  "tru-an",
  "cong-tat",
  "tru-tat",
  "tick-tat",
  "tick-bat-tat",
  "o-tat",
  "o-pc-trang",
  "o-pc-lam",
  "o-pc-luc",
  "o-pc-tim",
  "o-pc-cam",
  "thanh-vang",
  "thanh-do",
  "loi-bao",
  "bd-nen",
  "bd-nen-gioi",
  "bd-dong",
  "bd-dong-chon",
  "truyen-nen",
  "pb-nen",
  "pb-dong",
  "pb-dong-chon",
  "pb-o-chon",
  "pb-menu",
  "pb-menu-chon",
  "pb-mui",
  "pb-sao",
  "pb-sao-tat",
  "pl-nen",
  "tai-nen",
  "tai-thanh",
  "tai-day",
  "dn-nen",
  "dn-bia",
  "dn-o",
  "dn-nut",
  "dn-nut-an",
  "dn-may",
  "dn-may-an",
  "dn-tk",
  "dn-o-may",
  "dn-o-may-chon",
];
var LABELS2 = ["css/m/font.css", "css/m/kit.css"];
var LABELS3 = [
  '500 18px "MK Grenze"',
  '600 28px "MK Grenze"',
  '600 16px "MK Manrope"',
  '500 15px "MK Roboto Slab"',
  '500 12px "MK Inter"',
  '500 18px "MK IBM Plex Sans"',
];
function getSrc(s) {
  return new URL(getHref("img/brand/m-" + s + ".webp"), document.baseURI).href;
}
var record = null;
function dang() {
  return record !== null;
}
function V() {
  return record ? record.ui : null;
}
function H() {
  return record && record.fit ? record.fit : $({ x: 0, y: 0, w: 1280, h: 720 }, 1);
}
function Q(s) {
  return record ? (record.listeners.add(s), () => record && record.listeners.delete(s)) : () => {};
}
function ht(documentElement) {
  let float = Number.parseFloat(documentElement.style.getPropertyValue("--vl-scale"));
  return float > 0 ? float : 1;
}
function K() {
  if (!record) {
    return;
  }
  let probe = record.probe,
    record2 = {
      x: probe.offsetLeft,
      y: probe.offsetTop,
      w: probe.offsetWidth,
      h: probe.offsetHeight,
    };
  if (!(record2.w > 0) || !(record2.h > 0)) {
    return;
  }
  let documentElement = document.documentElement,
    fit = $(record2, ht(documentElement)),
    fit2 = record.fit;
  if (
    fit2 &&
    fit2.k === fit.k &&
    fit2.x === fit.x &&
    fit2.y === fit.y &&
    fit2.u === fit.u &&
    documentElement.style.getPropertyValue("--mk-k") !== ""
  ) {
    return;
  }
  record.fit = fit;
  let style = documentElement.style;
  style.setProperty("--mk-k", String(fit.k));
  style.setProperty("--mk-x", fit.x + "px");
  style.setProperty("--mk-y", fit.y + "px");
  style.setProperty("--mk-ex", String(fit.ex));
  style.setProperty("--mk-ey", String(fit.ey));
  style.setProperty("--mk-hit", fit.hit + "px");
  for (let listener of record.listeners) {
    listener(fit);
  }
}
function buildKit(cssMThanhTuuCss, u) {
  return new Promise((resolve) => {
    let buildKit = (href, C) => {
      let link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = href;
      if (u) {
        link.media = "print";
      }
      link.onload = () => {
        link.media = "all";
        resolve(true);
      };
      link.onerror = () => {
        link.remove();
        if (C) {
          buildKit(href + (href.includes("?") ? "&" : "?") + "retry=1", false);
        } else {
          n(new Error("không nạp được " + cssMThanhTuuCss), { where: "m-kit" });
          resolve(false);
        }
      };
      document.head.appendChild(link);
    };
    buildKit(getHref(cssMThanhTuuCss), true);
  });
}
var F = null;
function buildOn(w) {
  if (F) {
    return F;
  }
  let element = w && w.ui ? w.ui : document.getElementById("ui");
  if (!element) {
    return Promise.reject(new Error("bộ khung điện thoại: không thấy #ui"));
  }
  let documentElement = document.documentElement;
  documentElement.classList.add("mk-on");
  i((a1) => documentElement.classList.toggle("mk-co-cua-so", a1.length > 0));
  Lt(element);
  for (let a1 of LABELS) {
    documentElement.style.setProperty("--mk-i-" + a1, 'url("' + getSrc(a1) + "\x22)");
  }
  let C = w && w.trang === "web-login",
    D = LABELS2.map((cssMThanhTuuCss) =>
      C && cssMThanhTuuCss.endsWith("/font.css")
        ? void buildKit(cssMThanhTuuCss, true)
        : buildKit(cssMThanhTuuCss),
    ),
    element2 = document.createElement("div");
  element2.className = "mk-do";
  element2.dataset.stack = "none";
  element2.style.cssText =
    "position:absolute;left:var(--vl-safe-x,0px);right:var(--vl-safe-x,0px);top:var(--vl-safe-t,0px);bottom:0;visibility:hidden;pointer-events:none;z-index:-1";
  element.appendChild(element2);
  record = { ui: element, fit: null, probe: element2, listeners: new Set() };
  K();
  window.addEventListener("resize", K);
  window.addEventListener("orientationchange", K);
  let N = false,
    O = () => {
      if (!N) {
        N = true;
        requestAnimationFrame(() => {
          N = false;
          K();
        });
      }
    };
  if (typeof ResizeObserver == "function") {
    new ResizeObserver(O).observe(element2);
  }
  if (typeof MutationObserver == "function") {
    new MutationObserver(O).observe(documentElement, {
      attributes: true,
      attributeFilter: ["style", "class"],
    });
  }
  let Y = () =>
      document.fonts && typeof document.fonts.load == "function"
        ? Promise.all(LABELS3.map((item) => document.fonts.load(item).catch(() => null)))
        : Promise.resolve(),
    promise = new Promise((resolve) => setTimeout(resolve, 6000));
  F = Promise.race([Promise.all(D).then(C ? null : Y), promise]).then(() => {
    K();
  });
  return F;
}
function h(s, className, w) {
  let element = document.createElement(s);
  if (className) {
    element.className = className;
  }
  if (w != null) {
    element.textContent = String(w);
  }
  return element;
}
function v(s, numbers) {
  if (!numbers) {
    return s;
  }
  let style = s.style;
  if (numbers.x != null) {
    style.left = numbers.x + "px";
  }
  if (numbers.y != null) {
    style.top = numbers.y + "px";
  }
  if (numbers.w != null) {
    style.width = numbers.w + "px";
  }
  if (numbers.h != null) {
    style.height = numbers.h + "px";
  }
  return s;
}
function buildChu(s, u) {
  let firstChild = h("span", "mk-chu mk-chu--" + u);
  B(firstChild, s);
  return firstChild;
}
function B(firstChild, textContent) {
  firstChild.textContent = String(textContent);
  firstChild.dataset.t = String(textContent);
}
function buildAn(buff) {
  let buildAn = () => buff.classList.remove("is-an");
  buff.addEventListener("pointerdown", (event) => {
    if ((event.button || 0) === 0 && !buff.disabled && !buff.classList.contains("is-tat")) {
      buff.classList.add("is-an");
    }
  });
  buff.addEventListener("pointerup", buildAn);
  buff.addEventListener("pointercancel", buildAn);
  buff.addEventListener("pointerleave", buildAn);
  return buff;
}
function getBuff(neo, w, h, khe) {
  neo.classList.add("mk-cham");
  if (khe && typeof khe == "object" && khe.lap) {
    neo.classList.add("mk-cham--lap");
    if (Array.isArray(khe.lap)) {
      neo.style.setProperty("--mk-lap-l", khe.lap[0] + "px");
      neo.style.setProperty("--mk-lap-r", khe.lap[1] + "px");
    }
  }
  neo.style.setProperty("--mk-w", w + "px");
  neo.style.setProperty("--mk-h", h + "px");
  let khe2 = typeof khe == "number" ? khe : khe && khe.x,
    khe3 = typeof khe == "number" ? khe : khe && khe.y;
  if (khe2 != null) {
    neo.style.setProperty("--mk-khe-x", khe2 + "px");
  }
  if (khe3 != null) {
    neo.style.setProperty("--mk-khe-y", khe3 + "px");
  }
  return neo;
}
function buildThieuArt(s, u) {
  let thieuArtElement = h("span", "mk-thieu-art", "THIẾU ART: " + s);
  thieuArtElement.hidden = !/[?&]thieuart/.test(location.search);
  if (u) {
    u.append(thieuArtElement);
  }
  return thieuArtElement;
}
function yn(s) {
  let { bar, cs: w, dong, vung, k: C } = s,
    right = dong ? dong.right : w.right,
    E = w.right - w.left <= vung.right - vung.left;
  return {
    x0: vung.left - (E ? w.left : bar.left),
    x1: vung.right - right,
    y0: vung.top - bar.top,
    y1: vung.bottom - (w.top + 56 * C),
  };
}
var Bt = ".mk-cs-top, .mk-cs-tieu-de, .mk-cs-keo, [data-keo]";
function At(frame, translate) {
  frame.style.translate = translate;
  let float = parseFloat(getComputedStyle(frame).getPropertyValue("--mk-k")) || 1;
  for (let x of frame.querySelectorAll(":scope > .mk-che")) {
    x.style.translate =
      translate &&
      translate
        .split("\x20")
        .map((item) => -parseFloat(item) / float + "px")
        .join("\x20");
  }
}
export {
  $,
  At,
  B,
  Bt,
  Et,
  H,
  LABELS,
  Nn,
  Q,
  V,
  VALUE_1280,
  VALUE_40,
  VALUE_720,
  W,
  Z,
  _,
  buildAn,
  buildChu,
  buildOn,
  buildThieuArt,
  dang,
  getBuff,
  getSrc,
  h,
  ht,
  q,
  v,
  yn,
};
