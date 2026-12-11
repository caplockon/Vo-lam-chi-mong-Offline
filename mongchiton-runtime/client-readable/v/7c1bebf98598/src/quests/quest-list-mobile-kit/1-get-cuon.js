import "../quest-window-mobile-kit.js";
import { p as n, q as o } from "../../ui-kit/mobile-window.js";
import { G as s } from "../assassin-quest.js";
import { h as buildGo } from "../quest-tracker-art.js";
import { T as VALUE_1, f as VALUE_3 } from "../quest-dialog-text.js";
import "../daily-quest-labels.js";
import "../../ui-kit/item-tooltip-bindings.js";
import { U as a7, V as Scroll } from "../../ui-kit/art-loader.js";
var HIEN_KHUNG_THEO_DOI = "Hiện khung theo dõi";
var N = {
  MUC: "Mục tiêu",
  MOTA: "Mô tả",
  THUONG: "Phần thưởng",
  DI_TOI: "Đi tới",
  DI_TRA: "Đi trả",
  DI_NHAN: "Đi nhận",
  XEM: "Xem",
  TIM_DUONG: "Tìm đường",
  TRA: "Đi trả nhiệm vụ",
  NHAN: "Đi nhận nhiệm vụ",
  NHAN_O: "Nhận ở",
  KINH_NGHIEM: "Kinh nghiệm",
  DONG: "Đồng",
  TT: ["Nhận được", "Đang làm", "Xong"],
  CO_NHAN: (able) => ["Có ", String(able), " nhiệm vụ nhận được · "],
};
var Fn = {
  a: {
    win: { x: 204, y: 38, w: 867, h: 662 },
    bang: { x: 224, y: 119, w: 827, h: 561 },
    trai: { x: 234, y: 129, w: 299, h: 493, hinh: "nvu-trai-a" },
    cay: { x: 244, y: 316, w: 281, h: 306 },
    phai: { x: 541, y: 129, w: 502, h: 488 },
    dem: { x: 234, y: 140, w: 299 },
    tick: { x: 238, y: 636 },
    goi: { x: 242, y: 184, w: 283, h: 124 },
  },
  b: {
    win: { x: 149, y: 38, w: 977, h: 662 },
    bang: { x: 169, y: 119, w: 937, h: 561 },
    trai: { x: 181, y: 131, w: 297, h: 491, hinh: "nvu-trai-b" },
    cay: { x: 189, y: 269, w: 281, h: 314 },
    phai: { x: 491, y: 129, w: 610, h: 541 },
    dem: { x: 181, y: 588, w: 297 },
    tick: { x: 183, y: 636 },
    goi: { x: 186, y: 137, w: 287, h: 124 },
  },
};
function getCuon(a9) {
  let aa = o(n("div", a9.thanh ? "nvm-vs mk-ds" : "nvm-vs"), {
      x: a9.x,
      y: a9.y,
      w: a9.w,
      h: a9.h,
    }),
    viewport = n("div", "nvm-vs-nhin"),
    vsNoiElement = n("div", "nvm-vs-noi");
  viewport.append(vsNoiElement);
  aa.append(viewport);
  if (a9.thanh) {
    viewport.style.right = "29px";
  }
  let scroll = new Scroll({
    parent: aa,
    viewport: viewport,
    content: vsNoiElement,
    x: a9.thanh ? a9.w - 25 : a9.w,
    y: 0,
    height: a9.h,
  });
  if (a9.thanh) {
    viewport.addEventListener(
      "pointerdown",
      (event) => scroll.range > 0 && event.stopPropagation(),
    );
    let ae = scroll.update.bind(scroll);
    scroll.update = (af, ag) => {
      ae(af, ag);
      a7(scroll);
    };
  }
  return {
    el: aa,
    noi: vsNoiElement,
    vs: scroll,
    capNhat(af = false) {
      scroll.update(vsNoiElement.offsetHeight || vsNoiElement.scrollHeight || 0, af);
    },
  };
}
function R(element, aa, ab = 13) {
  let ac = aa;
  for (
    element.style.fontSize = ac + "px";
    element.scrollWidth > element.clientWidth + 1 && ac > ab;
  ) {
    ac -= 0.5;
    element.style.fontSize = ac + "px";
  }
  if (element.scrollWidth > element.clientWidth + 1) {
    element.classList.add("nvm-2");
  }
}
function X(hangElement, segs, ab) {
  hangElement.append(...buildGo(segs, ab));
}
function h(className, aa) {
  return n("div", className, aa);
}
function Vn(a9) {
  let clone = a9.cloneNode(true);
  clone.addEventListener("click", (event) => {
    let list = [];
    for (let target = event.target; target && target !== clone; target = target.parentNode) {
      list.unshift(Array.prototype.indexOf.call(target.parentNode.children, target));
    }
    let ad = a9;
    for (let af of list) {
      ad = ad && ad.children[af];
    }
    if (ad) {
      ad.click();
    }
  });
  return clone;
}
function buildCoXanh(type, aa, selectElement) {
  let ac;
  if (type === VALUE_1) {
    ac = ["nvu-co-xanh", "nvu-co-tim", "nvu-co-luc"][aa] || "nvu-co-xanh";
  } else {
    if (s(type)) {
      ac = type === VALUE_3 ? "nvu-cuon-ngay" : "nvu-cuon-tuan";
    } else {
      ac = "nvu-cuon-phu";
    }
  }
  return ac + (selectElement ? "" : "-mo");
}
export { Fn, HIEN_KHUNG_THEO_DOI, N, R, Vn, X, buildCoXanh, getCuon, h };
