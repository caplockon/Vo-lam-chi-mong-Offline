import "../../hud/mobile-hud-layout.js";
import { c as getCuon } from "../../activities/activity-mobile-kit.js";
import {
  A as getWin,
  C as buildBang,
  F as buildNut,
  O as p,
  S as buildLopLoiBao,
  p as t,
  q as u,
  r as buildChu,
  t as buildAn,
  u as getBuff,
  z as buildFrame,
} from "../../ui-kit/mobile-window.js";
import { s as VALUE_12, t as VALUE_22, u as tab, v as TAB_4, w as TAB_5 } from "../skill-tree.js";
import { J as VALUE_4, K as VALUE_10, M as U } from "../../hud/skill-pad.js";
import "../../ui-kit/cross-server-mask.js";
import "../../ui-kit/art-loader.js";
import "../../ui-kit/window-placement.js";
import { x as getSrc4 } from "../../core/environment.js";
import { buildTa } from "./3-build-ta.js";
var getSrc = (icon) => getSrc4("/res/data/ico_jpg/icon_" + (icon | 0) + ".jpg");
var J = {
  mota: "Chọn ô kỹ năng tổ hợp ở bảng bên phải, sau đó chạm một biểu tượng kỹ năng đã học ở bảng bên trái để cài vào ô đó, thứ tự sử dụng kỹ năng sẽ như số trong bảng. Chạm lại ô đang chọn để bỏ kỹ năng.",
  gian: "Giãn cách sử dụng",
  giay: "giây",
  trang: "Trang",
  nhom: ["Phái", "Giang hồ", "Hành vi", "Học tập", "Hợp luyện", "Công pháp"],
  moO: { tieuDe: "Mở khóa ô", hoi: "Mở khóa thêm ô kỹ năng khi kích hoạt combo tự động?" },
  moTrang: {
    tieuDe: "Mở khóa trang",
    hoi: "Mở khóa thêm trang kỹ năng khi kích hoạt combo tự động?",
  },
  chiDienThoai: "Chỉ mở được trên điện thoại",
  phi: "Chi phí",
  mienPhi: "Miễn phí",
  dongY: "Đồng ý",
  huy: "Hủy",
  thoiGian: "Thời gian",
  gianHoi: "Giãn cách sử dụng kỹ năng",
  xoa: "Xoá",
};
var NUMBERS = [593, 724.1, 855.3, 986.4];
var NUMBERS2 = [349, 439, 529];
var NUMBERS3 = [673, 804.1, 935.3];
var NUMBERS4 = [671.5, 724.5, 777.5, 830.5];
var VALUE_999 = 999;
var NUMBERS5 = [88001, 88002, 88003, 90001];
var so = (index) => ({ x: NUMBERS[index % 4], y: NUMBERS2[Math.floor(index / 4)] });
function buildI(vao, a5, x, y, w, h) {
  let aa = u(t("div", "mvc-i mvc-i-" + a5), { x: x, y: y, w: w, h: h });
  vao.append(aa);
  return aa;
}
function buildT(vao, a5, a6, x, y, w, h) {
  let ab = u(t("div", "mvc-t " + (a6 || ""), a5), { x: x, y: y, w: w, h: h });
  vao.append(ab);
  return ab;
}
function buildTen(vao, a5, x, y, w) {
  let tenElement = u(t("div", "mvc-ten"), { x: x, y: y, w: w, h: 27 });
  tenElement.append(buildChu(a5, "the-chon"));
  vao.append(tenElement);
  return tenElement;
}
function buildChon(className, a5) {
  let a6 = t("span", className);
  a6.append(buildChu(a5, "the-chon"));
  return a6;
}
function lo(a4) {
  if (NUMBERS5.includes(a4.id)) {
    return 5;
  }
  if (a4.tab === VALUE_12) {
    return 0;
  }
  if (a4.tab === VALUE_22) {
    return 1;
  }
  if (a4.tab === tab || a4.tab === TAB_4 || a4.tab === TAB_5) {
    let a5 = a4.showOrder | 0;
    return a5 <= 8 ? 2 : a5 <= 16 ? 3 : a5 <= 20 ? 4 : -1;
  }
  return -1;
}
function st(a4) {
  let a5 = J.nhom.map(() => []);
  for (let a6 of a4) {
    let a7 = lo(a6);
    if (a7 >= 0) {
      a5[a7].push(a6);
    }
  }
  a5.forEach((item) =>
    item.sort((left, right) => left.showOrder - right.showOrder || left.id - right.id),
  );
  return a5;
}
function buildMuc(vao, a5) {
  let { ui: a6, model } = a5,
    list = [
      { x: 290, cot: 3, hang: 1 },
      { x: 220, cot: 4, hang: 2 },
      { x: 255, cot: 4, hang: 1 },
      { x: 255, cot: 4, hang: 1 },
      { x: 255, cot: 4, hang: 1 },
      { x: 255, cot: 4, hang: 1 },
    ],
    cuon = getCuon({
      x: 210,
      y: 144,
      w: 350,
      h: 524,
      thanh: { x: 322, y: 10, w: 25, h: 504 },
      vao: vao,
    });
  cuon.noi.style.position = "relative";
  function buildMuc(ab, y) {
    let mucElement = u(t("div", "mvcb-muc"), { x: 10, y: y, w: 330, h: 27 });
    mucElement.append(t("b", "mvcb-muc-chu", ab));
    cuon.noi.append(mucElement);
  }
  return (ab, ac) => {
    cuon.noi.textContent = "";
    let y = 21;
    ab.forEach((item, index) => {
      let ag = list[index];
      buildMuc(J.nhom[index], y);
      item.forEach((def, index) => {
        let neo = u(t("div", "mvc-o mvcb-ban"), {
          x: ag.x - 210 + 70 * (index % ag.cot),
          y: y + 47 + 60 * Math.floor(index / ag.cot),
          w: 50,
          h: 50,
        });
        neo.dataset.skill = String(def.id);
        neo.dataset.vlTap = "1";
        neo.append(t("div", "mvc-o-khung"));
        let oHinhElement = t("img", "mvc-o-hinh");
        oHinhElement.alt = def.name;
        oHinhElement.draggable = false;
        oHinhElement.src = getSrc(def.icon);
        neo.append(oHinhElement, t("div", "mvc-o-chon"));
        neo.classList.toggle("is-chon", ac.includes(def.id));
        getBuff(neo, 50, 50, 8);
        neo.addEventListener("click", () => a5.onCham(def.id));
        p(neo, (xuyen) => buildTa(neo, a6.tipModel(def, model.known.get(def.id) || null), xuyen));
        cuon.noi.append(neo);
      });
      y += 97 + 60 * (Math.max(ag.hang, Math.ceil(item.length / ag.cot)) - 1) + 12;
    });
    cuon.noi.style.height = y + "px";
    cuon.capNhat(true);
  };
}
function buildPane(a4) {
  let { win, ui: a6, game, bus, model } = a4,
    vao = t("div", "mvc-pane mvcb hidden");
  win.el.append(vao);
  let ab = (aI) => {
      let aJ = a4.pad();
      return aJ ? aJ.opt(aI) | 0 : 0;
    },
    ac = (aI, aJ) => {
      let aK = a4.pad();
      if (aK) {
        aK.setOpt(aI, aJ);
      }
    },
    ad = () => game.pkChain || null,
    index = 0,
    index2 = -1;
  buildBang({ x: 200, y: 134, w: 880, h: 544, vao: vao });
  buildI(vao, "cb-trai", 210, 144, 350, 524);
  vao.append(u(t("div", "mvcb-phai"), { x: 570, y: 144, w: 500, h: 524 }));
  buildI(vao, "cb-mota", 592, 163, 456, 132);
  buildT(vao, J.mota, "mvcb-mota", 603, 176, 430, 100);
  buildTen(vao, J.gian, 692, 305.5, 118);
  let buff = getBuff(
    buildAn(u(t("button", "mvcb-gian"), { x: 815, y: 304, w: 100, h: 30 })),
    100,
    30,
    8,
  );
  buff.type = "button";
  vao.append(buff);
  buildTen(vao, J.giay, 920, 305.5, 28);
  buff.addEventListener("click", () => aE());
  let list = [];
  for (let index2 = 0; index2 < 10; index2++) {
    let { x, y } = so(index2),
      neo = u(t("div", "mvcb-o"), { x: x, y: y, w: 60, h: 60 });
    neo.dataset.slot = String(index2);
    neo.dataset.vlTap = "1";
    let oHinhElement = t("img", "mvcb-o-hinh");
    oHinhElement.alt = "";
    oHinhElement.draggable = false;
    neo.append(
      t("div", "mvc-o-chon"),
      t("div", "mvcb-o-khung"),
      oHinhElement,
      buildChon("mvcb-o-so", String(index2 + 1)),
    );
    getBuff(neo, 60, 60, 6);
    neo.addEventListener("click", () => ay(index2));
    p(neo, (xuyen) => {
      let id = index2 < as(index) ? aq(index)[index2] : 0,
        def =
          id > 0 && game.skillBar && typeof game.skillBar.known == "function"
            ? (game.skillBar.known(id) || {}).def
            : null;
      return def ? buildTa(neo, a6.tipModel(def, model.known.get(def.id) || null), xuyen) : null;
    });
    vao.append(neo);
    list.push({ n: neo, ic: oHinhElement });
  }
  let list2 = [];
  for (let index = 0; index < 9; index++) {
    list2.push(
      index % 4 === 3
        ? null
        : buildI(vao, "cb-mx", NUMBERS3[index % 4], NUMBERS2[Math.floor(index / 4)] + 20, 31.1, 20),
    );
  }
  buildTen(vao, J.trang, 588, 612.5, 40);
  let aj = [-1, 1].map((item) => {
      let buff = getBuff(
        buildAn(
          u(t("button", "mvcb-mui mvcb-mui-" + (item < 0 ? "trai" : "phai")), {
            x: item < 0 ? 641 : 883.5,
            y: 608.5,
            w: 17.5,
            h: 35,
          }),
        ),
        17.5,
        35,
        12,
      );
      buff.type = "button";
      buff.addEventListener("click", () => ax(Math.max(0, Math.min(VALUE_4 - 1, index + item))));
      vao.append(buff);
      return buff;
    }),
    ak = NUMBERS4.map((x, index) => {
      let buff = getBuff(
        buildAn(u(t("button", "mvcb-trang"), { x: x, y: 606, w: 40, h: 40 })),
        40,
        40,
        6,
      );
      buff.type = "button";
      buff.dataset.trang = String(index);
      buff.append(buildChon("mvcb-trang-so", String(index + 1)));
      buff.addEventListener("click", () => ax(index));
      vao.append(buff);
      return buff;
    }),
    muc = buildMuc(vao, { ui: a6, model: model, onCham: (id) => az(id) }),
    am = (aO) => muc(aO, ar());
  function ap() {
    return st(
      model && model.known
        ? [...model.known.values()]
            .filter((item) => U(item) && item.def.icon > 0)
            .map((item) => item.def)
        : [],
    );
  }
  let aq = (index) => (ad() ? ad().ids(index) : new Array(VALUE_10).fill(0)),
    ar = () => aq(index).filter((item) => item > 0);
  function as(index) {
    let index2 = -1;
    aq(index).forEach((item, index) => {
      if (item > 0) {
        index2 = index;
      }
    });
    return Math.min(VALUE_10, Math.max(ab("padCU" + index), index2 + 1));
  }
  let au = (index) => index < 3 || ab("padCP") >= 4 || aq(3).some((item) => item > 0),
    av = () => (au(3) ? 4 : 3);
  function aw(aO) {
    if (ad()) {
      ad().set(index, aO);
    }
  }
  function ax(index3) {
    if (!au(index3)) {
      buildKhoa("trang");
      return;
    }
    index = index3;
    index2 = -1;
    if (ad()) {
      ad().select(index3);
    }
    buildKhoa2();
  }
  function ay(index3) {
    if (index3 >= as(index)) {
      buildKhoa("o");
      return;
    }
    let aP = aq(index);
    if (index2 === index3) {
      index2 = -1;
      if (aP[index3] > 0) {
        aP[index3] = 0;
        aw(aP);
      }
    } else {
      if (index2 >= 0 && aP[index2] > 0 && aP[index3] > 0) {
        [aP[index2], aP[index3]] = [aP[index3], aP[index2]];
        index2 = -1;
        aw(aP);
      } else {
        index2 = index3;
      }
    }
    buildKhoa2();
  }
  function az(id) {
    let aP = aq(index),
      index3 = aP.indexOf(id),
      aR = as(index),
      index4 = index2 >= 0 ? index2 : aP.findIndex((item, index) => item === 0 && index < aR);
    if (index4 < 0) {
      index4 = aR - 1;
    }
    if (index3 >= 0) {
      aP[index3] = aP[index4];
    }
    aP[index4] = id;
    index2 = -1;
    aw(aP);
    buildKhoa2();
  }
  let win2 = null;
  function buildKhoa(aO) {
    aC();
    let moTrang = aO === "trang" ? J.moTrang : J.moO,
      win = getWin({
        tieuDe: moTrang.tieuDe,
        x: 451,
        y: 218,
        w: 437,
        h: 273,
        tieuDeW: 202,
        hoaVan: false,
        ten: "mvcb-khoa",
        onDong: () => aC(),
      });
    win2 = win;
    win.el.dataset.stack = "modal";
    win.el.style.zIndex = "55";
    win.el.insertBefore(t("div", "mk-che"), win.el.firstChild);
    win.them(buildI(win.el, "cb-kh-nen", 469, 255, 401, 132));
    win.them(buildT(win.el, moTrang.hoi, "mvc-vang mvc-giua", 491, 268, 357, 27));
    win.them(buildTen(win.el, J.phi, 542, 336.5, 75));
    win.them(buildT(win.el, J.mienPhi, "mvcb-phi", 680, 339, 150, 22));
    win.them(
      buildNut({
        kieu: "vang",
        chu: J.dongY,
        x: 497.5,
        y: 406,
        w: 150,
        onBam: () => {
          if (aO === "trang") {
            ac("padCP", 4);
          } else {
            ac("padCU" + index, Math.min(VALUE_10, as(index) + 1));
          }
          aC();
          buildKhoa2();
        },
      }),
    );
    win.them(buildNut({ kieu: "to", chu: J.huy, x: 687.5, y: 406, w: 150, onBam: () => aC() }));
    win.hien();
  }
  function aC() {
    if (win2) {
      let aO = win2;
      win2 = null;
      aO.huy();
    }
  }
  let aD = null;
  function aE() {
    if (!aD) {
      aD = buildSo();
    }
    aD.mo(ab("padCG" + index));
  }
  function buildSo() {
    let vao = buildFrame({ ten: "mvcb-so", an: true });
    vao.dataset.stack = "none";
    vao.style.zIndex = "56";
    let soCheElement = u(t("div", "mvcb-so-che"), { x: 0, y: 0, w: 1280, h: 720 });
    soCheElement.addEventListener("pointerdown", () => aX());
    vao.append(soCheElement);
    buildI(vao, "cb-so-nen", 539.25, 200, 312.5, 411.5);
    buildI(vao, "cb-so-td", 590, 179, 212, 60);
    let soTdElement = u(t("div", "mvcb-so-td"), { x: 590, y: 179, w: 212, h: 60 });
    soTdElement.append(buildChu(J.thoiGian, "tieu-de"));
    vao.append(soTdElement);
    buildT(vao, J.gianHoi, "mvcb-ngoc mvc-giua", 565, 259, 261, 27);
    let soGtElement = u(t("div", "mvcb-so-gt", "0"), { x: 578, y: 306, w: 236, h: 39 });
    vao.append(soGtElement);
    let closeElement = buildAn(getBuff(t("button", "mk-close mvcb-so-dong"), 80, 80));
    closeElement.type = "button";
    closeElement.setAttribute("aria-label", "Đóng");
    u(closeElement, { x: 804, y: 175 });
    closeElement.addEventListener("click", () => aX());
    vao.append(closeElement);
    let text = "",
      aU = () => {
        soGtElement.textContent = text === "" ? "0" : text;
      },
      aV = (aY) => {
        let aZ = (text + aY).replace(/^0+/, "");
        text = aZ === "" ? "" : String(Math.min(Number(aZ), VALUE_999));
        aU();
      },
      buildPhim = (dongY, aZ, b0, b1, b2) => {
        let b3 = buildAn(
          getBuff(t("button", "mvcb-phim" + (b2 ? " mvcb-phim-so" : ""), dongY), 68, 39, {
            x: 16,
            y: 15,
          }),
        );
        b3.type = "button";
        u(b3, { x: 578 + 84 * aZ, y: 365 + 54 * b0, w: 68, h: 39 });
        b3.addEventListener("click", b1);
        vao.append(b3);
      };
    for (let index = 1; index <= 9; index++) {
      buildPhim(
        String(index),
        (index - 1) % 3,
        Math.floor((index - 1) / 3),
        () => aV(String(index)),
        true,
      );
    }
    buildPhim(
      J.xoa,
      0,
      3,
      () => {
        text = text.slice(0, -1);
        aU();
      },
      false,
    );
    buildPhim("0", 1, 3, () => aV("0"), true);
    buildPhim(
      J.dongY,
      2,
      3,
      () => {
        ac("padCG" + index, Math.min(VALUE_999, Number(text) || 0));
        aX();
        buildKhoa2();
      },
      false,
    );
    let aX = () => vao.classList.add("hidden");
    return {
      el: vao,
      mo(aZ) {
        text = aZ > 0 ? String(Math.min(aZ, VALUE_999)) : "";
        aU();
        vao.classList.remove("hidden");
      },
      an: aX,
    };
  }
  let json = "";
  function buildKhoa2() {
    if (vao.classList.contains("hidden")) {
      return;
    }
    let aO = aq(index),
      aP = as(index);
    list.forEach((item, index) => {
      let id = aO[index],
        aW =
          id > 0 && game.skillBar && typeof game.skillBar.known == "function"
            ? game.skillBar.known(id)
            : null,
        aX = index >= aP;
      item.n.classList.toggle("is-khoa", aX);
      item.n.classList.toggle("is-chon", index === index2);
      item.n.classList.toggle("is-co", !!(aW && aW.def) && !aX);
      if (aW && aW.def && !aX) {
        let src = getSrc(aW.def.icon);
        if (item.ic.getAttribute("src") !== src) {
          item.ic.src = src;
        }
        item.n.setAttribute("aria-label", "Ô\x20" + (index + 1) + ":\x20" + aW.def.name);
      } else {
        item.ic.removeAttribute("src");
        item.n.setAttribute(
          "aria-label",
          aX ? "Ô\x20" + (index + 1) + ": khóa" : "Ô\x20" + (index + 1) + ": trống",
        );
      }
    });
    list2.forEach((item, index) => {
      if (item) {
        item.classList.toggle("mvc-i-cb-mv", index + 1 < aP);
        item.classList.toggle("mvc-i-cb-mx", index + 1 >= aP);
      }
    });
    let aQ = av();
    ak.forEach((item, index2) => {
      item.classList.toggle("is-chon", index2 === index);
      item.classList.toggle("is-khoa", index2 >= aQ);
    });
    aj[0].classList.toggle("is-tat", index <= 0);
    aj[1].classList.toggle("is-tat", index >= VALUE_4 - 1);
    buff.textContent = String(ab("padCG" + index));
    let aR = ap(),
      json2 = JSON.stringify([aR.map((item) => item.map((item) => item.id)), ar()]);
    if (json2 !== json) {
      json = json2;
      am(aR);
    }
  }
  bus.on("pkchain:state", buildKhoa2);
  bus.on("skill:learned", buildKhoa2);
  bus.on("settings:locked", () => buildLopLoiBao(J.chiDienThoai));
  bus.on("settings:changed", (payload) => {
    if (payload && typeof payload.key == "string" && payload.key.startsWith("padC")) {
      buildKhoa2();
    }
  });
  return {
    el: vao,
    ve: buildKhoa2,
    mo(aO) {
      vao.classList.remove("hidden");
      index =
        Number.isInteger(aO) && aO >= 0 && aO < VALUE_4
          ? aO
          : Math.min(VALUE_4 - 1, Math.max(0, ab("padChain")));
      if (!au(index)) {
        index = 0;
      }
      index2 = -1;
      json = "";
      buildKhoa2();
    },
    an() {
      vao.classList.add("hidden");
      aC();
      if (aD) {
        aD.an();
      }
    },
    get dang() {
      return !vao.classList.contains("hidden");
    },
    get trang() {
      return index;
    },
    get chon() {
      return index2;
    },
  };
}
export { buildChon, buildI, buildMuc, buildPane, buildT, st };
