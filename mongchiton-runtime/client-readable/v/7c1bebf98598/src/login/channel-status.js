import { p as d, q as g } from "../ui-kit/mobile-window.js";
var LABELS = {
    fast: "nhanh",
    mid: "kha",
    busy: "dong",
    full: "day",
    closed: "bt",
    soon: "sap",
    bypass: "ip",
  },
  LABELS2 = { 1: "nhanh", 2: "kha", 3: "dong", 4: "day" },
  LABELS3 = { last: "vua", hot: "decu", new: "moi", inner: "noibo" },
  c = [
    ["nhanh", "Nhanh"],
    ["kha", "Khá"],
    ["dong", "Đông"],
    ["day", "Đầy"],
    ["bt", "Bảo trì"],
    ["sap", "Sắp mở"],
  ];
function buildThe(j) {
  let q = d(
    "button",
    "mkm-the mkm-" + j.lop + (j.chon ? " is-chon" : "") + (j.tat ? " is-tat" : ""),
  );
  q.type = "button";
  q.dataset.vlTap = "1";
  g(q, { x: j.x, y: j.y, w: j.w, h: j.h });
  let dong1Element = d("div", "mkm-dong1");
  dong1Element.append(d("span", "mkm-ten", j.ten), d("span", "mkm-tt", j.tt));
  q.append(d("span", "mkm-cham"), dong1Element);
  let duoi = d("div", "mkm-duoi"),
    nhanElement = d("span", "mkm-nhan");
  for (let A of j.nhan || []) {
    nhanElement.append(d("span", "mkm-n-" + A.lop, A.chu));
  }
  duoi.append(nhanElement);
  q.append(duoi);
  q.duoi = duoi;
  if (j.onBam) {
    q.addEventListener("click", j.onBam);
  }
  return q;
}
function k(cell, ...m) {
  cell.duoi.prepend(...m);
}
function buildNac(j) {
  let nacElement = d("span", "mkm-nac");
  for (let index = 1; index <= 4; index++) {
    nacElement.append(d("i", index <= j ? "is-on" : ""));
  }
  return nacElement;
}
function buildMat(key) {
  let matElement = d("span", "mkm-mat");
  if (key) {
    matElement.style.backgroundImage = "var(--mk-i-nv-p-" + key + ")";
  }
  return matElement;
}
function buildChuThich(numbers) {
  let chuThichElement = g(d("div", "mkm-chu-thich"), numbers);
  for (let [first, second] of c) {
    chuThichElement.append(d("span", "mkm-" + first, second));
  }
  return chuThichElement;
}
function buildGoiY(numbers, m, q) {
  let goiYElement = g(d("div", "mkm-goi-y"), numbers);
  goiYElement.append(m, d("b", "", "xanh"), q);
  return goiYElement;
}
export {
  LABELS as a,
  LABELS2 as b,
  LABELS3 as c,
  buildThe as d,
  k as e,
  buildNac as f,
  buildMat as g,
  buildChuThich as h,
  buildGoiY as i,
};
