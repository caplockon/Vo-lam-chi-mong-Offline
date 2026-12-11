import { a as e, b as buildI, c as buildT, d as buildAnh } from "../social/friends-mobile-kit.js";
import { A as getWin, F as buildNut, p as m, q as n } from "./mobile-window.js";
import { a as o, b as p } from "../social/friend-panels.js";
import { a as LABELS } from "../social/friend-labels.js";
import "./art-loader.js";
import "./alert-dialog.js";
import "./window-placement.js";
import "./art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
var A = [
    [500, 276, 195],
    [700, 276, 192],
    [500, 303, 195],
    [700, 303, 192],
  ],
  X = {
    y: 214,
    h: 286,
    nutY: 415,
    loi: [447, 348, 394, 50],
    nen: [["nen-moi", 382, 252, 524, 154]],
  },
  $ = {
    y: 181,
    h: 371,
    nutY: 467,
    loi: [419, 327, 451, 100],
    nen: [
      ["sx-hop-nen", 383, 220, 522, 227],
      ["sx-hop-trang", 396, 233, 496, 74],
    ],
  };
function buildT2(tieuDe, F, onDong) {
  let win = getWin({
      tieuDe: tieuDe,
      x: 363,
      y: F.y,
      w: 562,
      h: F.h,
      tieuDeW: 300,
      ten: "mhh mhh-hop-moi",
      onDong: onDong,
    }),
    vao = win.el,
    K = F.y - 214;
  F.nen.forEach(([first, x, y, w, h]) => buildI(vao, first, x, y, w, h));
  let anh = buildAnh(vao, 416, 276 + K),
    N = A.map(([x, second, w]) => {
      let tElement = n(m("div", "mhh-t mhh-cat"), { x: x, y: second + K, w: w });
      vao.append(tElement);
      return tElement;
    }),
    loi = buildT(vao, "", "mhh-slab mhh-moi-loi", ...F.loi);
  return { w: win, el: vao, anh: anh, o: N, loi: loi };
}
function buildMoiNhan(item, s) {
  item.replaceChildren();
  if (s) {
    item.append(m("span", "mhh-moi-nhan", s[0]), m("span", "mhh-moi-gt", ":\x20" + (s[1] || "")));
  }
}
function b(r) {
  e(r);
  buildTu();
  buildDo();
}
function buildTu() {
  let s = null,
    t = null,
    z = (I) => {
      let J = (Q) => {
          let R = s;
          s = null;
          h.w.an();
          if (R && Q) {
            Q(R);
          }
        },
        h = buildT2("", I, () => J((Q) => Q.onHuy())),
        M = (kieu, x, onBam) =>
          buildNut({
            chu: "",
            kieu: kieu,
            x: x,
            y: I.nutY,
            w: 150,
            h: 65,
            vao: h.el,
            onBam: onBam,
          }),
        nutXem = M("to", 379, () => s && s.onXem && s.onXem()),
        nutDongY = M("vang", 569, () => J((Q) => Q.onDongY())),
        nutHuy = M("to", 759, () => J((Q) => Q.onHuy()));
      return { h: h, nutXem: nutXem, nutDongY: nutDongY, nutHuy: nutHuy };
    },
    F = z(X),
    G = z($);
  o.mo = (I) => {
    if (s && s !== I && (s.loai === "song-tu" || s.loai === "tri-lieu")) {
      let P = s;
      s = null;
      P.onHuy();
    }
    s = I;
    if (t) {
      t.h.w.an();
    }
    let { h, nutXem, nutDongY, nutHuy } = (t =
      I.loai === "song-tu" || I.loai === "tri-lieu" ? G : F);
    h.w.tieuDe(I.tieuDe || "");
    h.anh.datAnh(I.anh || "");
    h.o.forEach((item, index) => buildMoiNhan(item, I.dong[index]));
    if (I.loiDoan) {
      h.loi.replaceChildren(m("div", "", ""));
      h.loi.firstChild.append(
        ...I.loiDoan.map(([first, second]) => m("span", second ? "mhh-moi-xanh" : "", first)),
      );
    } else {
      h.loi.textContent = I.loi;
    }
    let flag = !!(I.xem && I.onXem);
    nutXem.classList.toggle("hidden", !flag);
    nutXem.datChu(I.xem || "");
    nutDongY.datChu(I.dongY);
    nutDongY.datTat(!!I.tatDongY);
    nutHuy.datChu(I.huy);
    n(nutDongY, { x: flag ? 569 : 472 });
    n(nutHuy, { x: flag ? 759 : 662 });
    h.w.hien();
    return true;
  };
}
function buildDo() {
  let s = null,
    t = buildT2(
      LABELS["打探玩家"],
      { ...X, nen: [["nen-do", 382, 252, 524, 154]] },
      () => s && s.dong(),
    );
  buildNut({
    chu: LABELS["SnoopEnemyPanel#打探"],
    kieu: "vang",
    x: 472,
    y: 415,
    w: 150,
    h: 65,
    vao: t.el,
    onBam: () => s && s.thamDo(),
  });
  buildNut({
    chu: LABELS["取消"],
    kieu: "to",
    x: 662,
    y: 415,
    w: 150,
    h: 65,
    vao: t.el,
    onBam: () => s && s.dong(),
  });
  let z = String(LABELS["SnoopEnemyPanel#玩家所在坐标"])
      .split("\x0a")
      .map((item) => item.replace(/[:\s　]+$/u, "")),
    buildDo = (G) => {
      s = G;
      t.anh.datAnh(G.anh);
      buildMoiNhan(t.o[0], [z[0], (G.ten + "\x20" + G.cap).trim()]);
      buildMoiNhan(t.o[1], null);
      buildMoiNhan(t.o[2], [z[1], G.banDo]);
      buildMoiNhan(t.o[3], [z[2], G.toaDo]);
      t.loi.textContent = G.lyDo || LABELS["SnoopEnemyPanel#打探玩家当前所在"];
      t.loi.classList.toggle("mhh-do", !!G.lyDo);
    };
  p.doTim = {
    mo(G) {
      buildDo(G);
      t.w.hien();
    },
    ve: buildDo,
    dong() {
      t.w.an();
    },
  };
}
export { b as dung };
