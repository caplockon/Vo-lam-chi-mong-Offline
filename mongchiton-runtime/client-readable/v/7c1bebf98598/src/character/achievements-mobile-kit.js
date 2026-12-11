import {
  F as buildNut,
  T as buildThanh,
  ba as getHead,
  p,
  q as i,
  r as buildChu,
  u as getBuff,
} from "../ui-kit/mobile-window.js";
import { c as getSrc } from "./achievement-art.js";
import { d as o } from "../ui-kit/item-tooltip-bindings.js";
var CSS_M_THANH_TUU_CSS = "css/m/thanh-tuu.css";
function buildI(noi, r, x, y, w, h) {
  let A = i(p("div", "mtt-i mtt-i-" + r), { x: x, y: y, w: w, h: h });
  noi.append(A);
  return A;
}
function buildT(vao, r, s, x, y, w, h) {
  let B = /mtt-nhan-vang/.test(s || ""),
    C = i(p("div", "mtt-t " + (s || ""), B ? "" : r), { x: x, y: y, w: w, h: h });
  if (B) {
    C.append(buildChu(r, "mtt-nhan"));
  }
  vao.append(C);
  return C;
}
function l(vao, className, x, y, w, h) {
  let A = i(p("div", className), { x: x, y: y, w: w, h: h });
  vao.append(A);
  return A;
}
function buildTrangNut(q) {
  let r = q.kieu === "tim" ? "tim-" : "trang-",
    buildTrangNut = (A, x, C, onSau) => {
      let buff = getBuff(
        i(p("button", "mtt-trang-nut mtt-i-" + r + A), { x: x, y: q.y, w: 17.5, h: 35 }),
        17.5,
        35,
        { x: 15 },
      );
      buff.type = "button";
      buff.setAttribute("aria-label", C);
      buff.addEventListener("click", onSau);
      q.vao.append(buff);
      return buff;
    },
    truoc = buildTrangNut("trai", q.x, "Trước", q.onTruoc);
  if (q.kieu === "tim") {
    buildI(q.vao, "tim-o", q.x + 32.5, q.y + 2.5, 80, 30);
  } else {
    l(q.vao, "mtt-o-dien is-vien", q.x + 32.5, q.y + 2.5, 80, 30);
  }
  let soElement = buildT(q.vao, "1/1", "mtt-so mtt-ngoc mtt-giua", q.x + 32.5, q.y + 7, 80, 22),
    sau = buildTrangNut("phai", q.x + 127.5, "Sau", q.onSau);
  return {
    truoc: truoc,
    sau: sau,
    datSo(A, pages) {
      soElement.textContent = pages == null ? String(A) : A + "/" + pages;
    },
  };
}
function S(vao, x, y, giaTri, toiDa) {
  return buildThanh({ x: x, y: y, w: 108, h: 8, giaTri: giaTri, toiDa: toiDa, vao: vao });
}
function buildTheDong(noi, x, y, B) {
  let { def, xong } = B,
    chu = B.chu,
    vao = l(noi, "mtt-the-dong" + (xong ? "" : " is-xam"), x, y, 570, 208);
  vao.dataset.id = String(def.id);
  let J = xong ? "" : "mtt-xam";
  buildT(vao, def.name, J + " mtt-cat", 10, 5, 437, 27);
  S(vao, 452, 14.5, B.tienDo, def.count);
  l(vao, "mtt-ke" + (xong ? "" : " is-xam"), 10, 36.5, 550, 1);
  buildI(vao, xong ? "o-80" : "o-80-xam", 10, 42, 80, 80);
  let iElement = i(p("img", "mtt-i"), { x: 18, y: 50, w: 64, h: 64 });
  iElement.alt = "";
  iElement.draggable = false;
  iElement.src = getSrc(def.ico);
  if (!xong) {
    iElement.style.filter = "grayscale(1)";
  }
  vao.append(iElement);
  if (xong) {
    buildI(vao, "dat", 18, 123, 68, 78);
  }
  let buildPill = (O, y) => {
    l(vao, "mtt-pill" + (xong ? "" : " is-xam"), 100, y, 100, 27);
    buildT(vao, O, "mtt-giua " + (xong ? "mtt-ngoc" : "mtt-xam2"), 100, y, 100, 27);
  };
  buildPill(chu.reward, 42);
  buildT(vao, def.title || "", (xong ? "mtt-xanh" : "mtt-xam") + " mtt-cat", 210, 42, 350, 27);
  buildPill(chu.goal, 79);
  buildT(vao, def.desc || "", J + " mtt-xuong mtt-cat", 210, 79, 350, 54).style.maxHeight = "54px";
  buildPill(chu.special, 143);
  let x2 = 210;
  if (def.goodId > 0) {
    let head = getHead({
      x: x2,
      y: 143,
      co: 60,
      hinh: B.itemIcon(def.goodId),
      nhan: def.goodName,
      vao: vao,
    });
    o(head.el, () => ({ id: def.goodId, count: 1 }));
    if (B.ghiO) {
      buildT(head.el, B.ghiO, "mtt-cam mtt-giua mtt-giu-lai", 0, 33, 60, 27);
    }
    x2 += 70;
  }
  if (def.point > 0) {
    let w = (B.onNhan ? 430 : 560) - x2;
    buildT(vao, "Tpoint khóa: " + def.point, J + " mtt-cat mtt-tpoint", x2, 143, w, 27).prepend(
      p("span", "mtt-tien-khoa"),
    );
    buildT(vao, "Sinh lực: " + def.point, J + " mtt-cat", x2, 172, w, 27);
  }
  if (B.onNhan) {
    buildNut({
      chu: chu.claim,
      kieu: "nho",
      x: 440,
      y: 155,
      w: 120,
      h: 40,
      onBam: B.onNhan,
      vao: vao,
    });
  }
  return vao;
}
export {
  CSS_M_THANH_TUU_CSS as a,
  buildI as b,
  buildT as c,
  l as d,
  buildTrangNut as e,
  buildTheDong as f,
};
