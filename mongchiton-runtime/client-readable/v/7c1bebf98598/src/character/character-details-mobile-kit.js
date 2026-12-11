import {
  B as getThe,
  D as getXem,
  F as buildNut,
  T as buildThanh,
  U as buildSao,
  da as VALUE_25,
  ea as getArea,
  p as l,
  q as m,
  r as buildChu,
  s as o,
  t as buildAn,
  u as getBuff,
  z as buildFrame,
} from "../ui-kit/mobile-window.js";
import { b as getTextContent, d as buildFdetailHead } from "./formula-details.js";
import { a as LABELS, b as v, c as w } from "./attribute-details.js";
import { a as LABELS2 } from "../ui-kit/shared-labels.js";
import { i as F } from "../ui-kit/window-placement.js";
var J = (() => {
    let record = {};
    for (let index = 0; index < 6; index++) {
      record[1 + index] = [304.5, 152 + 72 * index];
      record[7 + index] = [629.5, 152 + 72 * index];
    }
    record[13] = [468.5, 512];
    record[14] = [360.5, 584.5];
    return record;
  })(),
  VALUE_1_6 = 1.6;
function buildI(vao, Y, x, y, w, h) {
  let a4 = m(l("div", "mnv-i mnv-i-" + Y), { x: x, y: y, w: w, h: h });
  vao.append(a4);
  return a4;
}
function buildT(xem, item, a0, x, y, w, h) {
  let a5 = m(l("div", "mnv-t " + (a0 || ""), item), { x: x, y: y, w: w, h: h });
  xem.append(a5);
  return a5;
}
function buildHinh(vao) {
  buildI(vao, "nen", 293, 141, 880, 516);
  buildI(vao, "trai", 293, 141, 404, 516);
  let hinhNv = m(l("div", "mnv-hinh"), {
    x: 498 - 115 * VALUE_1_6,
    y: 480 - 260 * VALUE_1_6,
    w: 0,
    h: 0,
  });
  hinhNv.style.transform = "scale(" + VALUE_1_6 + ")";
  let trangBi = m(l("div", "mnv-trang-bi"), { x: 0, y: 0, w: 0, h: 0 });
  vao.append(hinhNv, trangBi);
  return { hinhNv: hinhNv, trangBi: trangBi };
}
function buildDong(vao, x, a0, a1 = {}) {
  let list = [],
    dongCao = a1.dongCao || 37;
  getArea({
    x: x,
    y: a1.y || 229,
    w: 225 + VALUE_25 + 4,
    h: a1.h || 222,
    dongCao: dongCao,
    ds: a0,
    vao: vao,
    veDong: (a4, a5, vao) => {
      vao.classList.add("mnv-dong");
      let dongNhanElement = l("span", "mnv-dong-nhan", a4.nhan);
      vao.append(dongNhanElement);
      if (a4.kieu === "thanh") {
        let thanh = buildThanh({
          x: a1.thanhX || 112,
          y: (dongCao - 8) / 2,
          giaTri: 0,
          toiDa: 1,
          vao: vao,
        });
        list[a5] = { datChu: () => {}, thanh: thanh };
      } else {
        let dongGtElement = l("span", "mnv-dong-gt");
        vao.append(dongGtElement);
        list[a5] = {
          el: dongGtElement,
          datChu: (textContent, ab) => {
            dongGtElement.textContent = textContent;
            dongGtElement.dataset.mau = ab || a4.kieu || "chu";
          },
        };
      }
    },
  });
  return list;
}
function buildSo(V) {
  let frame = buildFrame({ ten: "mnv-so", an: true }),
    vao = m(l("div", "mnv-abs"), { x: V.x, y: V.y, w: 305, h: 421 });
  frame.append(vao);
  buildI(vao, "so-nen", -3.75, 0, 312.5, 421);
  buildI(vao, "so-tieu-de", 47, 0, 212, 60);
  let soTdElement = m(l("div", "mnv-so-td"), { x: 47, y: 9, w: 212, h: 42 }),
    firstChild = buildChu("Tăng sức mạnh", "tieu-de");
  soTdElement.append(firstChild);
  vao.append(soTdElement);
  let ngocElement = buildT(vao, "", "mnv-ngoc mnv-giua", 0, 80, 305, 27),
    soGtElement = buildT(vao, "0", "mnv-so-gt mnv-giua", 35, 133, 236, 27),
    closeElement = buildAn(getBuff(l("button", "mk-close mnv-so-dong"), 80, 80));
  closeElement.type = "button";
  closeElement.setAttribute("aria-label", "Đóng");
  m(closeElement, { x: 261, y: -4 });
  vao.append(closeElement);
  let text = "",
    a7 = 0,
    a8 = () => {
      soGtElement.textContent = text === "" ? "0" : text;
    },
    a9 = () => frame.classList.add("hidden");
  closeElement.addEventListener("click", a9);
  let buildPhim = (ac, x, y, af) => {
      let ag = buildAn(
        getBuff(l("button", "mnv-phim" + (/^\d$/.test(ac) ? " mnv-phim-so" : ""), ac), 68, 39, {
          x: 16,
          y: 15,
        }),
      );
      ag.type = "button";
      m(ag, { x: x, y: y, w: 68, h: 39 });
      ag.addEventListener("click", af);
      vao.append(ag);
    },
    list = [35, 119, 203];
  for (let index = 1; index <= 9; index++) {
    buildPhim(String(index), list[(index - 1) % 3], 186 + 54 * Math.floor((index - 1) / 3), () => {
      let ad = (text + index).replace(/^0+/, "");
      text = String(Math.min(Number(ad), a7));
      a8();
    });
  }
  buildPhim("Xoá", list[0], 348, () => {
    text = text.slice(0, -1);
    a8();
  });
  buildPhim("0", list[1], 348, () => {
    if (text !== "") {
      text = String(Math.min(+(text + "0"), a7));
      a8();
    }
  });
  buildPhim(LABELS2["确定"], list[2], 348, () => {
    a9();
    V.onDongY(Number(text) || 0);
  });
  return {
    el: frame,
    mo(ad, ae, af = 0, textContent = "") {
      if (textContent) {
        o(firstChild, textContent);
      }
      ngocElement.textContent = "";
      ngocElement.append(l("span", "", ad + ":\x20"), l("span", "mnv-vang", String(ae)));
      a7 = Math.max(0, ae);
      text = af > 0 ? String(Math.min(af, a7)) : "";
      a8();
      frame.classList.remove("hidden");
      F(frame);
    },
    an: a9,
  };
}
function buildKhac(V) {
  let frame = buildFrame({ ten: "mnv-khac", an: true });
  frame.dataset.stack = "none";
  frame.style.zIndex = "56";
  let absElement = m(l("div", "mnv-abs"), { x: 0, y: 0, w: 1280, h: 720 });
  absElement.addEventListener("pointerdown", () => frame.classList.add("hidden"));
  frame.append(absElement);
  let xem = getXem({ x: 645, y: 163, w: 350, h: 542, kieu: "toi", vao: frame });
  xem.addEventListener("pointerdown", (event) => event.stopPropagation());
  let a2 = (a9) => a9 - 645,
    a3 = (a9) => a9 - 163,
    buildKhacDong = (a9, h = 27) => {
      let khacDongElement = m(l("div", "mnv-khac-dong"), { x: a2(665), y: a3(a9), w: 310, h: h });
      xem.append(khacDongElement);
    };
  buildT(xem, LABELS2["战纹属性"], "mnv-ngoc", a2(665), a3(173), 310, 27);
  let list = [];
  ["攻击增强比例", "伤害反弹比例", "忽视防御比例", "伤害减免比例"].forEach((item, index) => {
    let ab = 200 + 27 * index;
    buildKhacDong(ab, index === 3 ? 54 : 27);
    buildT(xem, LABELS2[item], "mnv-cam", a2(665), a3(ab), 170, 27);
    list.push([
      buildT(xem, "", "mnv-trang mnv-phai mnv-so", a2(835), a3(ab), 55, 27),
      buildT(xem, "", "mnv-xanh mnv-phai mnv-so", a2(890), a3(ab), 55, 27),
    ]);
  });
  buildT(xem, LABELS2["抵抗加成"], "mnv-ngoc", a2(665), a3(345), 310, 27);
  let a6 = [
    "爆击伤害减免比例",
    "暗器伤害减免比例",
    "抵抗对方暗器几率",
    "抵抗对方弓箭几率",
    "抵抗丹田武学几率",
  ].map((item, index) => {
    let ab = 372 + 27 * index;
    buildKhacDong(ab);
    buildT(xem, LABELS2[item], "mnv-cam", a2(665), a3(ab), 170, 27);
    return buildT(xem, "", "mnv-trang mnv-phai mnv-so", a2(835), a3(ab), 55, 27);
  });
  buildT(xem, LABELS2["拥有声望点数"], "mnv-ngoc", a2(665), a3(517), 310, 27);
  buildKhacDong(544);
  buildT(xem, LABELS2["襄阳城战声望"], "mnv-cam", a2(665), a3(544), 170, 27);
  let trangElement = buildT(xem, "", "mnv-trang mnv-phai mnv-so", a2(835), a3(544), 110, 27);
  buildNut({
    kieu: "nho",
    chu: LABELS2["城战声望商店"],
    x: a2(665),
    y: a3(645),
    w: 150,
    tat: !V.onShop,
    khe: { x: 10 },
    onBam: () => V.onShop && V.onShop(),
    vao: xem,
  });
  let nut = buildNut({
    kieu: "nho",
    chu: LABELS2["MyConsort#弹出详细资料"],
    x: a2(825),
    y: a3(645),
    w: 150,
    khe: { x: 10 },
    onBam: () => V.onDetail && V.onDetail(),
    vao: xem,
  });
  if (!V.onDetail) {
    nut.classList.add("hidden");
  }
  return {
    el: frame,
    get mo() {
      return !frame.classList.contains("hidden");
    },
    dat(a9, aa, ab) {
      list.forEach(([first, second], index) => {
        first.textContent = a9 && a9[2 * index] > 0 ? "+" + a9[2 * index] + "%" : "";
        second.textContent = a9 && a9[2 * index + 1] > 0 ? "+" + a9[2 * index + 1] + "%" : "";
      });
      a6.forEach((item, index) => (item.textContent = getTextContent((aa || [])[index] || 0)));
      trangElement.textContent = String(ab || 0);
    },
    hien() {
      frame.classList.remove("hidden");
    },
    an() {
      frame.classList.add("hidden");
    },
  };
}
function buildBo() {
  let frame = buildFrame({ ten: "mnv-bo", an: true });
  frame.dataset.stack = "none";
  frame.style.zIndex = "56";
  let absElement = m(l("div", "mnv-abs"), { x: 0, y: 0, w: 1280, h: 720 });
  absElement.addEventListener("pointerdown", () => frame.classList.add("hidden"));
  frame.append(absElement);
  let xem = getXem({ x: 667, y: 10, w: 470, h: 700, kieu: "toi", vao: frame });
  xem.addEventListener("pointerdown", (event) => event.stopPropagation());
  buildT(xem, LABELS["【组合套装自动激活效果列表】"], "mnv-cam mnv-giua", 20, 10, 430, 27);
  let area = getArea({
    x: 20,
    y: 47,
    w: 430 + VALUE_25 + 4,
    h: 643,
    dongCao: 27,
    kieu: "tron",
    ds: [],
    vao: xem,
    veDong: (a2, a3, a4) => {
      a4.classList.add("mnv-bo-dong");
      for (let a5 of a2) {
        let a6 = l("span", "", a5.text);
        a6.dataset.mau = a5.mau;
        a4.append(a6);
      }
    },
  });
  area.el.classList.add("mnv-bo-ds");
  return {
    el: frame,
    hien(counts) {
      let list = [],
        a4 = false;
      for (let a5 of w(counts)) {
        let color = a5[0].color;
        if (a5.length === 2) {
          let a7 = color === "#ffff00";
          list.push([
            { text: a5[0].text, mau: a7 ? "vang" : "ngoc" },
            { text: "\x20" + a5[1].text, mau: a7 ? "xanh" : "xam" },
          ]);
        } else {
          if (color === "#b0e0e6") {
            list.push([{ text: a5[0].text, mau: a4 ? "vang" : "cam" }]);
            a4 = true;
          } else {
            list.push([{ text: a5[0].text, mau: color === "#5c5c5c" ? "toi" : "xanh" }]);
          }
        }
      }
      area.datDs(list);
      frame.classList.remove("hidden");
    },
    an() {
      frame.classList.add("hidden");
    },
  };
}
var NUMBERS = {
    "cp-fdetail-head": 38,
    "cp-fdetail-note": 34,
    "cp-fdetail-line": 34,
    "cp-fdetail-none": 32,
  },
  VALUE_10 = 10;
function buildCt(detail) {
  let Y = 0,
    frame = buildFrame({ ten: "mnv-ct", an: true });
  frame.dataset.stack = "none";
  frame.style.zIndex = "57";
  let absElement = m(l("div", "mnv-abs"), { x: 0, y: 0, w: 1280, h: 720 });
  absElement.addEventListener("pointerdown", () => detail.close());
  frame.append(absElement);
  let xem = getXem({ x: 330, y: 10, w: 620, h: 700, kieu: "toi", vao: frame });
  xem.addEventListener("pointerdown", (event) => event.stopPropagation());
  buildT(xem, LABELS2["MyConsort#弹出详细资料"], "mnv-cam mnv-giua", 20, 10, 530, 27);
  let closeElement = buildAn(getBuff(l("button", "mk-close mnv-ct-nut"), 80, 80));
  closeElement.type = "button";
  closeElement.setAttribute("aria-label", "Đóng");
  m(closeElement, { x: 576, y: -4 });
  closeElement.addEventListener("click", () => detail.close());
  xem.append(closeElement);
  let area = getArea({
    x: 20,
    y: 60,
    w: 580 + VALUE_25,
    h: 630,
    rong: 552,
    thanh: { x: 580, y: 20, h: 610 },
    dongCao: 34,
    kieu: "tron",
    ds: [],
    vao: xem,
    veDong: (a5, a6, a7) => {
      a7.classList.add("mnv-ct-dong", ...a5.cls.replace(/cp-fdetail-/g, "mnv-ct-").split("\x20"));
      a7.classList.toggle("mnv-ct-cuoi", !!a5.cuoi);
      a7.classList.toggle(
        "mnv-ct-tiep",
        a5.cls === "cp-fdetail-line" &&
          area.rows.length > 0 &&
          area.rows[area.rows.length - 1].classList.contains("mnv-ct-line"),
      );
      let a8 =
        NUMBERS[a5.cls] +
        (a5.cls === "cp-fdetail-line" && a5.sub ? 20 : 0) +
        (a5.cuoi ? VALUE_10 : 0);
      a7.style.height = a8 + "px";
      a7.append(l("span", "mnv-ct-trai", a5.left));
      if (a5.sub) {
        a7.append(l("span", "mnv-ct-phu", a5.sub));
      }
      if (a5.right !== undefined) {
        a7.append(l("span", "mnv-ct-phai", a5.right));
      }
      Y += a8;
    },
  });
  area.el.classList.add("mnv-ct-ds");
  return {
    el: frame,
    get mo() {
      return !frame.classList.contains("hidden");
    },
    hien() {
      Y = 0;
      area.datDs(buildFdetailHead(detail.lines), true);
      area.vs.update(Y, true);
      frame.classList.remove("hidden");
      F(frame);
    },
    an() {
      frame.classList.add("hidden");
    },
  };
}
function buildAn2(detail) {
  let Y = buildCt(detail),
    a0 = (a1, a2) => {
      let a3 = detail[a1].bind(detail);
      detail[a1] = (...a4) => {
        let a5 = a3(...a4);
        a2();
        return a5;
      };
    };
  a0("render", () => {
    if (detail.visible) {
      detail.root.classList.add("mnv-an");
      Y.hien();
    }
  });
  a0("close", () => Y.an());
  return Y;
}
function buildSaoCham(vao, Y) {
  let sao = buildSao({ x: 560, y: 151, cap: 1, vao: vao });
  sao.el.dataset.vlTap = "1";
  sao.el.classList.add("mnv-sao-cham");
  getBuff(sao.el, 58, 57, { x: 10, y: 6 });
  sao.el.addEventListener("click", Y);
  return { el: sao.el, dat: (counts) => sao.datCap(v(counts) + 1) };
}
function buildThe(V, Y, a0, a1) {
  let vao = m(l("div", "mnv-the"), { x: 0, y: 0, w: 0, h: 0 });
  V.append(vao);
  let a3 = (a5) => (a5.textContent || "").trim(),
    buoc = 70;
  return {
    get buoc() {
      return buoc;
    },
    dung() {
      vao.textContent = "";
      let a5 = Y().filter((item) => !item.classList.contains("hidden")),
        a6 = a0().filter((item) => !item.classList.contains("hidden")),
        the = getThe({
          ds: a5.length ? a5.map(a3) : [LABELS2["基础"]],
          x: 104,
          y: 142,
          kieu: "trai",
          vao: vao,
          onChon: (a9) => {
            a1(a5[a9]);
            the.datChon(0);
          },
        });
      buoc = the.buoc;
      let the2 = getThe({
        ds: a6.length ? a6.map(a3) : [LABELS2["角色"]],
        x: a6.length > 2 ? 369 : 459.5,
        y: 84,
        kieu: "ngang",
        vao: vao,
        onChon: (a9) => {
          a1(a6[a9]);
          the2.datChon(0);
        },
      });
    },
  };
}
export {
  buildI as a,
  buildT as b,
  buildHinh as c,
  buildDong as d,
  buildSo as e,
  buildKhac as f,
  buildBo as g,
  buildAn2 as h,
  buildSaoCham as i,
  buildThe as j,
};
