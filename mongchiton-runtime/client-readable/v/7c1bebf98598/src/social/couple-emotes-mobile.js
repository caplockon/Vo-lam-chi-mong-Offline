import { a as c, b as buildI, c as buildT, e as g } from "./friends-mobile-kit.js";
import {
  A as getWin,
  F as buildNut,
  ea as getArea,
  p as l,
  q as m,
  r as buildChu,
  s as o,
  u as getBuff,
} from "../ui-kit/mobile-window.js";
import "./player-readers.js";
import { b as getTextContent } from "./team-art.js";
import { b as r } from "./friend-panels.js";
import "../ui-kit/art-loader.js";
import "../character/avatar-head-url.js";
import "../ui-kit/alert-dialog.js";
import "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
var maxLength = 12,
  VALUE_5 = 5;
function buildGt(vao, t) {
  let u = t === 1,
    gtElement = l("div", "msx-gt");
  m(gtElement, { x: 0, y: 0, w: 1280, h: 720 });
  gtElement.append(
    m(l("div", "msx-nen msx-nen--" + (u ? "song-tu" : "tri-lieu")), {
      x: 126,
      y: 180,
      w: 360,
      h: u ? 388 : 338,
    }),
  );
  let tieuElement = m(l("div", "msx-tieu"), { x: 206, y: 156, w: 200, h: 60 }),
    firstChild = buildChu("", "tieu-de");
  tieuElement.append(firstChild);
  gtElement.append(tieuElement);
  let slabElement = m(l("div", "msx-slab msx-vang"), { x: 146, y: 227, w: 320.5, h: 50 }),
    slabElement2 = m(l("div", "msx-slab msx-xanh"), { x: 146, y: 299, w: 320.5, h: 50 });
  gtElement.append(slabElement, slabElement2);
  gtElement.append(
    m(l("div", "msx-gach" + (u ? " msx-gach--hinh" : "")), { x: 146, y: 287.5, w: 320.5, h: 1 }),
  );
  gtElement.append(m(l("div", "msx-gach"), { x: 146, y: 359.5, w: 320.5, h: 1 }));
  let chuyElement = m(l("div", "msx-chuy"), { x: 146, y: 371, w: 320.5, h: 27 }),
    area = getArea({
      x: 146,
      y: 398,
      w: 346,
      h: u ? 150 : 100,
      rong: 320.5,
      dongCao: 25,
      kieu: "tron",
      ds: [],
      veDong(N, O, R) {
        R.classList.add("msx-muc-dong");
        R.style.height = "auto";
        R.style.alignItems = "flex-start";
        R.append(l("span", "msx-muc-so", O + 1 + "."), l("span", "msx-muc-chu", N));
      },
    });
  area.el.classList.add("msx-muc");
  gtElement.append(chuyElement, area.el);
  vao.append(gtElement);
  return {
    el: gtElement,
    ve(N) {
      let gioiThieu = N.gioiThieu;
      o(firstChild, gioiThieu.tieuDe);
      slabElement.textContent = gioiThieu.y1;
      slabElement2.textContent = gioiThieu.y2;
      chuyElement.textContent = gioiThieu.chuY;
      gtElement.classList.toggle("is-mo", !!N.gtMo);
    },
    noi(panels) {
      area.datDs(panels.gioiThieu.muc);
    },
  };
}
function buildTu(u) {
  let panels = null,
    z = u === 1,
    win = getWin({
      tieuDe: "",
      x: 495,
      y: 94,
      w: 510,
      h: 548,
      tieuDeW: 288,
      ten: "mhh msx msx-" + (z ? "song-tu" : "tri-lieu"),
      onDong: () => panels && panels.dong(),
    }),
    vao = win.el,
    F = buildGt(vao, u);
  buildI(vao, "nen-tim", 515, 144, 470, 418);
  let tenAnhElement = buildT(vao, "", "mhh-ten-anh", 540, 160.5, 96),
    input = m(l("input", "mhh-tam-trang mhh-o-nhap"), { x: 646, y: 160, w: 209, h: 28 });
  input.type = "text";
  input.maxLength = maxLength;
  g(input);
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && panels) {
      input.blur();
      panels.tim(input.value);
    }
  });
  vao.append(input);
  let nut = buildNut({
      chu: "",
      kieu: "nho",
      x: 865,
      y: 154,
      w: 96,
      h: 40,
      vao: vao,
      onBam: () => panels && panels.tim(input.value),
    }),
    V = [
      [535, 180],
      [735, 80],
      [825, 150],
    ].map(([x, w]) => buildT(vao, "", "mhh-ngoc mhh-giua", x, 228.5, w)),
    list = [];
  for (let index = 0; index < VALUE_5; index++) {
    let row = m(l("div", "mhh-dong mhh-tim-dong hidden"), {
        x: 525,
        y: 262 + index * 48,
        w: 450,
        h: 43,
      }),
      cells = [
        [0, 200],
        [200, 100],
        [300, 150],
      ].map(([x, w]) => {
        let oElement = m(l("div", "mhh-o"), { x: x, w: w }),
          ae = l("span", "mhh-t mhh-cat" + (x === 200 ? " mhh-so" : ""));
        oElement.append(ae);
        row.append(oElement);
        return ae;
      });
    row.dataset.vlTap = "1";
    row.addEventListener("click", () => panels && panels.rows[index] && panels.chon(index));
    vao.append(row);
    list.push({ row: row, cells: cells });
  }
  let muiElement = m(l("button", "mhh-mui mhh-mui--trai"), { x: 677.5, y: 517 }),
    muiElement2 = m(l("button", "mhh-mui mhh-mui--phai"), { x: 805, y: 517 });
  for (let [neo, second] of [
    [muiElement, -1],
    [muiElement2, 1],
  ]) {
    neo.type = "button";
    getBuff(neo, 17.5, 35, { x: 15 });
    neo.addEventListener("click", () => panels && panels.lat(second));
    vao.append(neo);
  }
  buildI(vao, "o-trang", 710, 519.5, 80, 30);
  let soElement = buildT(vao, "1", "mhh-so mhh-ngoc mhh-giua", 710, 523.5, 80, 22),
    nut2 = buildNut({
      chu: "",
      kieu: "nho",
      x: 515,
      y: 582,
      w: 148,
      h: 40,
      vao: vao,
      khe: { x: 10 },
      onBam: () => panels && panels.xem(),
    }),
    nut3 = z
      ? buildNut({
          chu: "",
          kieu: "nho",
          x: 673,
          y: 582,
          w: 149,
          h: 40,
          vao: vao,
          khe: { x: 10 },
          onBam: () => panels && panels.doiGT(),
        })
      : null,
    nut4 = buildNut({
      chu: "",
      kieu: "nho-vang",
      x: 832,
      y: 582,
      w: 149,
      h: 40,
      vao: vao,
      khe: { x: 10 },
      onBam: () => panels && panels.batDau(),
    }),
    a6 = false;
  function buildChon(panels2) {
    panels = panels2;
    if (!a6) {
      a6 = true;
      let nhan = panels2.nhan;
      win.tieuDe(panels2.tieuDe);
      tenAnhElement.textContent = nhan.ten;
      input.placeholder = nhan.goiY;
      nut.datChu(nhan.tra);
      V.forEach((item, index) => {
        item.textContent = nhan.cot[index];
      });
      nut2.datChu(nhan.xem);
      if (nut3) {
        nut3.datChu(nhan.gt);
      }
      nut4.datChu(nhan.batDau);
    }
    F.ve(panels2);
    list.forEach((item, index) => {
      let row = panels2.rows[index];
      item.row.classList.toggle("hidden", !row);
      item.row.classList.toggle("is-chon", !!row && index === panels2.selected);
      if (row) {
        item.cells[0].textContent = row.name;
        item.cells[1].textContent = String(row.level);
        item.cells[2].textContent = getTextContent(row.party);
      }
    });
    let disabled = panels2.rows.length === 0;
    nut2.datTat(disabled);
    nut4.datTat(disabled);
    soElement.textContent = String(panels2.page);
    muiElement.classList.toggle("is-tat", panels2.page <= 1);
  }
  return {
    w: win,
    mo(panels) {
      input.value = panels.ten;
      buildChon(panels);
      win.hien();
      F.noi(panels);
    },
    ve: buildChon,
    dong() {
      win.an();
    },
  };
}
function Q(s) {
  c(s);
  s.addStyle("css/m/song-tu.css");
  let record = { 1: buildTu(1), 2: buildTu(2) };
  r.dazuo = {
    mo: (u, w) => record[u].mo(w),
    ve: (u, w) => record[u].ve(w),
    dong: (u) => record[u].dong(),
    goc: (kind) => record[kind].w.el,
  };
}
export { Q as dung };
