import { c as getCuon } from "../activities/activity-mobile-kit.js";
import {
  A as getWin,
  F as buildNut,
  X as buildDs,
  Y as h,
  Z as buildKdRong,
  p as j,
  q as k,
  r as buildChu,
  t as buildAn,
} from "../ui-kit/mobile-window.js";
import { b as n, g as o } from "./feast-window-frame.js";
var NUMBERS = { x: 229, y: 38, w: 786, h: 670 };
function buildWin(q) {
  let feastM = q.game && q.game.feastM;
  if (!feastM) {
    return;
  }
  q.addStyle("css/m/hon-nhan.css");
  let win = null,
    list = [],
    list2 = [];
  function buildWin() {
    let C = feastM.api.t;
    win = getWin({ tieuDe: C("#举办婚宴"), ...NUMBERS, tieuDeW: 327, ten: "hn-win" });
    let vao = win.el,
      list3 = [
        [249, "tc-luc-t", "tc-anh-1", "Tiệc thường", "MarriageWeddingPanel#婚宴信息", false, 298],
        [501, "tc-cam", "tc-anh-2", "Tiệc Phú Quý", "MarriageWeddingPanel#婚宴信息2", true, 549],
        [
          753,
          "tc-luc-p",
          "tc-anh-3",
          "Tiệc Quyền Thế",
          "MarriageWeddingPanel#婚宴信息3",
          false,
          808,
        ],
      ];
    list = [];
    list2 = [];
    list3.forEach(([x, second, third, fourth, fifth, sixth, x2], index) => {
      let a1 = k(j("div", "hn-i hn-i-tc-" + second.slice(3)), {
        x: x,
        y: 82,
        w: 242,
        h: sixth ? 468 : 467,
      });
      vao.append(a1);
      let a2 = k(j("div", "hn-t hn-giua hn-tieu-de-cot" + (sixth ? " is-cam" : "")), {
        x: x,
        y: 93,
        w: 242,
        h: 33,
      });
      a2.append(buildChu(fourth, sixth ? "the-chon" : "the"));
      vao.append(a2);
      vao.append(
        k(j("div", "hn-i hn-i-tc-anh-" + (index + 1)), { x: x + 21, y: 142, w: 201, h: 127.9 }),
      );
      let a3 = n(C(fifth)),
        cuon = getCuon({ x: x + 10, y: 272, w: 225, h: 222, khongThanh: true, vao: vao });
      cuon.noi.classList.add("hn-slab", "hn-cot-chu");
      cuon.noi.classList.toggle("is-cam", sixth);
      a3.forEach((item, index) => {
        cuon.noi.append(
          j("div", "hn-doan" + (index === 0 || index === a3.length - 1 ? " hn-cuoi" : ""), item),
        );
      });
      list2.push(cuon);
      list.push(
        buildNut({
          chu: C("#申请举办"),
          kieu: "nho",
          x: x2,
          y: 499,
          w: 134,
          h: 40,
          vao: vao,
          khe: { x: 20 },
          onBam: () => feastM.api.send(1160, (writer) => writer.u8(index + 1)),
        }),
      );
    });
    vao.append(k(j("div", "hn-i hn-i-tc-hd"), { x: 249, y: 554, w: 749, h: 143 }));
    vao.append(k(j("div", "hn-i hn-i-tc-hd-td"), { x: 264, y: 557, w: 291, h: 27 }));
    let H = n(C("MarriageWeddingPanel#婚宴信息4")),
      buildT = (J, x, w) => {
        let tElement = k(j("div", "hn-t hn-slab hn-nhieu"), { x: x, y: 588, w: w, h: 100 });
        J.forEach((item) => H[item] !== undefined && tElement.append(j("div", "hn-doan", H[item])));
        vao.append(tElement);
      };
    buildT([0, 1, 4], 266.5, 329);
    buildT([2, 3, 5], 621, 369);
  }
  function z(C) {
    if (!win) {
      buildWin();
    }
    for (let E of list) {
      E.classList.toggle("hidden", !C);
    }
    win.hien();
    list2.forEach((item) => item.capNhat(true));
  }
  feastM.gan({
    mo: z,
    doi() {
      if (win && win.mo) {
        win.an();
      } else {
        z(false);
      }
    },
    dong: () => win && win.an(),
    isOpen: () => !!win && win.mo,
  });
}
var NUMBERS2 = [1.1, 1.3, 1.3, 1.4, 1.4, 0.7];
function buildKdCuon(q, vao, C) {
  let api = q.game.feastM.api,
    G = () => q.game.feast.list().act,
    parts = api
      .t("WeddingList#婚宴规模")
      .trim()
      .split(/\s{2,}/),
    I = buildDs({ vao: vao, ten: "mtd-kd-cuon" });
  vao.capNhat = () => I.capNhat(true);
  C.dongKd(I.noi, NUMBERS2, parts, false, "mtd-dong-dau");
  let kdCotElement = h("mk-kd-cot mtd-kd-ds", "", I.noi),
    page = 1,
    max = 1,
    vao2 = h("mk-kd-hang mtd-kd-trang", "", vao),
    buildKdMui = (a0, a1, a2) => {
      let a3 = buildAn(j("button", "mk-kd-mui " + a0));
      a3.type = "button";
      a3.setAttribute("aria-label", a2);
      a3.addEventListener("click", a1);
      vao2.append(a3);
      return a3;
    };
  buildKdRong({
    chu: api.t("WeddingList#婚宴帮助"),
    kieu: "vang",
    vao: vao2,
    onBam: () => G().help(),
  });
  let kdMui = buildKdMui("is-trai", () => G().goto(Math.max(1, page - 1)), "Trang trước"),
    kdSoElement = h("mk-kd-so mtd-kd-so-trang", "0/0", vao2),
    kdMui2 = buildKdMui(
      "is-phai",
      () => G().goto(Math.min(Math.max(max, 1), page + 1)),
      "Trang sau",
    ),
    kdRong = buildKdRong({
      chu: api.t("WeddingList#送上红包"),
      vao: vao2,
      onBam: () => G().give(),
    });
  buildKdRong({ chu: api.t("WeddingList#领取红包"), vao: vao2, onBam: () => G().take() });
  api.onList = (a0, a1) => {
    kdCotElement.replaceChildren();
    page = a0.page;
    max = a0.pages;
    kdSoElement.textContent = (a0.pages > 0 ? a0.page : 0) + "/" + a0.pages;
    kdMui.disabled = !(a0.page > 1);
    kdMui2.disabled = !(a0.page < a0.pages);
    kdRong.datTat(a0.rows.length === 0);
    a0.rows.forEach((row, index) => {
      let a4 = C.dongKd(
        kdCotElement,
        NUMBERS2,
        [
          api.typeName(row.type),
          o(row.start),
          a1[row.state] || "",
          row.groom,
          row.bride,
          String(row.channel),
        ],
        index === a0.selected,
      );
      a4.dataset.vlTap = "1";
      a4.addEventListener("click", () => G().select(index));
    });
    I.capNhat(true);
  };
}
export { buildWin as a, buildKdCuon as b };
