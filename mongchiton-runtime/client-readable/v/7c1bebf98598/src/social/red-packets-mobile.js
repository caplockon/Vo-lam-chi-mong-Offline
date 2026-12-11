import { c as getCuon } from "../activities/activity-mobile-kit.js";
import {
  A as getWin,
  F as buildNut,
  M as buildLopChuGiai,
  p as i,
  q as j,
  r as buildChu,
  t as buildAn,
  u as getBuff,
} from "../ui-kit/mobile-window.js";
import { b as emitSocialSendFlower } from "./red-packets.js";
import { b as q } from "./feast-window-frame.js";
import "./team-window-frame.js";
import "./team-art.js";
import "../activities/activity-readers.js";
import "../activities/activity-packets.js";
import "../rewards/welfare-art.js";
import "../ui-kit/window-bands.js";
import "../ui-kit/item-tooltip-bindings.js";
import "../ui-kit/art-button.js";
import "./friend-labels.js";
import "../chat/chat-window-frame.js";
import "../chat/emotes.js";
import "../ui-kit/ui-scale.js";
import "../ui-kit/title-tooltip.js";
import "../ui-kit/tooltip-placement.js";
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
var VALUE_10 = 10,
  k = (r) => q(r).flatMap((item) => String(item).split(/<br\s*\/?>/i));
function buildSize(r, clientWidth, name) {
  r.style.removeProperty("font-size");
  let computedStyle = getComputedStyle(r),
    context = document.createElement("canvas").getContext("2d"),
    float = parseFloat(computedStyle.fontSize) || 18;
  for (
    ;
    float > 13 &&
    ((context.font = computedStyle.fontWeight + "\x20" + float + "px " + computedStyle.fontFamily),
    !(context.measureText(name).width <= clientWidth));
    float -= 0.5
  ) {}
  r.style.fontSize = float + "px";
}
function buildT(vao, name, x, y, clientWidth) {
  let tElement = j(i("div", "hn-t"), { x: x, y: y, h: 27 }),
    chu = buildChu(name, "hn-vang");
  tElement.append(chu);
  vao.append(tElement);
  buildSize(chu, clientWidth, name);
  return tElement;
}
function buildT2(vao, s, x, y, w, h, name = "") {
  let C = j(i("div", "hn-t " + s, name), { x: x, y: y, w: w, h: h });
  vao.append(C);
  return C;
}
function buildTa(neo, s) {
  neo.addEventListener("contextmenu", (event) => {
    event.preventDefault();
    buildLopChuGiai({ neo: neo, dong: s().map((chu) => ({ chu: chu, kieu: "mo-ta" })) });
  });
}
function Z(r) {
  let feastM = r.game && r.game.feastM;
  if (feastM) {
    r.addStyle("css/m/hon-nhan.css");
    feastM.khiCo((u) => {
      buildWin(r, feastM.api, u.gifts);
      buildWin2(feastM.api, u.give);
      buildWin3(feastM.api, u.dine);
    });
  }
}
function buildWin(w, api, gifts) {
  let G = api.t,
    win = null,
    absElement = null,
    soElement = null,
    mui = null,
    mui2 = null,
    slabElement = null,
    list = [],
    record = { page: 1, pages: 1 };
  function buildWin() {
    win = getWin({
      tieuDe: G("#红包列表"),
      x: 367,
      y: 53,
      w: 510,
      h: 655,
      tieuDeW: 288,
      ten: "hn-win",
    });
    let vao = win.el;
    vao.append(j(i("div", "hn-i hn-i-hb-nen"), { x: 367, y: 53, w: 510, h: 645 }));
    buildT2(vao, "hn-ngoc hn-giua", 407, 103.5, 180, 27, G("#宾客名称"));
    buildT2(vao, "hn-ngoc hn-giua", 607, 103.5, 80, 27, G("#等级"));
    buildT2(vao, "hn-ngoc hn-giua", 737, 103.5, 70, 27, G("#红包数额"));
    absElement = j(i("div", "mk-abs"), { x: 397, y: 135, w: 450, h: 350 });
    vao.append(absElement);
    let buildMui = (a9, x, ab, ac) => {
      let ad = buildAn(
        getBuff(j(i("button", "hn-mui " + a9), { x: x, y: 496, w: 17.5, h: 35 }), 17.5, 35, {
          x: 16,
        }),
      );
      ad.type = "button";
      ad.setAttribute("aria-label", ac);
      ad.addEventListener("click", () => a4(ab));
      vao.append(ad);
      return ad;
    };
    mui = buildMui("", 549, -1, G("#上一页"));
    mui2 = buildMui("hn-mui--phai", 676.5, 1, G("#下一页"));
    soElement = buildT2(vao, "hn-so hn-ngoc hn-giua hn-hb-dem", 582.5, 502, 79.5, 25.8);
    slabElement = buildT2(vao, "hn-slab hn-c-trang hn-cat", 702, 501, 150, 25);
    [
      [G("#总参与人次"), 398, 543, 545.5],
      [G("#总红包收益"), 397, 577, 579.5],
      [G("#剩余未领取"), 397, 610.8, 613.3],
    ].forEach(([name, x, y, y2]) => {
      buildT(vao, name, x, y, 140);
      list.push(buildT2(vao, "hn-so hn-vang", 547, y2, 290, 22));
    });
    let neo = buildNut({
      chu: G("#领取"),
      kieu: "nho-vang",
      x: 545,
      y: 658,
      w: 149,
      h: 40,
      vao: vao,
      onBam: () => {
        win.an();
        api.send(1165);
      },
    });
    buildTa(neo, () => [G("#婚宴结束后结婚双方可各自领走一半红包")]);
    buildT2(
      vao,
      "hn-slab hn-c-do hn-do-nho",
      397,
      487,
      140,
      54,
      G("#婚宴结束后结婚双方可各自领走一半红包"),
    );
  }
  function buildHbDong(a6) {
    soElement.textContent = record.page + "/" + record.pages;
    mui.disabled = !(record.page > 1);
    mui2.disabled = !(record.page < record.pages);
    absElement.replaceChildren();
    a6.rows.slice(0, VALUE_10).forEach((row, index) => {
      let vao = j(i("div", "hn-hb-dong"), { x: 0, y: index * 35, w: 450, h: 35 });
      vao.dataset.vlTap = "1";
      vao.append(
        j(i("div", "hn-hb-cot"), { x: 0, y: 0, w: 200, h: 35 }),
        j(i("div", "hn-hb-cot"), { x: 200, y: 1.5, w: 100, h: 32 }),
      );
      buildT2(
        vao,
        "hn-giua hn-cat " + (row.online ? "hn-ngoc" : "hn-c-xam"),
        6,
        4,
        188,
        27,
        row.name,
      );
      buildT2(vao, "hn-so hn-ngoc hn-giua", 200, 6.5, 100, 22, String(row.level));
      vao.append(j(i("div", "hn-xu"), { x: 311, y: 10.5, w: 20, h: 14 }));
      buildT2(vao, "hn-so hn-vang", 341, 6.5, 105, 22, String(row.copper));
      vao.addEventListener("click", (event) =>
        emitSocialSendFlower(w, row, event.clientX, event.clientY),
      );
      absElement.append(vao);
    });
    slabElement.textContent = a6.name;
    [a6.count, a6.sum, a6.mine].forEach((item, index) => (list[index].textContent = String(item)));
  }
  function a4(a6) {
    let page = record.page + a6;
    if (page >= 1 && page <= record.pages) {
      record.page = page;
      api.send(1161, (writer) => writer.u8(page));
    }
  }
  let isOpen = () => !!win && win.mo;
  gifts.isOpen = isOpen;
  gifts.open = () => {
    if (!win) {
      buildWin();
    }
    let flag = !win.mo;
    win.hien();
    if (flag) {
      record.page = 1;
      record.pages = 1;
      buildHbDong({ name: "", count: 0, sum: 0, mine: 0, rows: [] });
      api.send(1161, (writer) => writer.u8(1));
    }
  };
  gifts.close = () => win && win.an();
  gifts.toggle = () => (isOpen() ? gifts.close() : gifts.open());
  gifts.update = (a6) => {
    if (!(!isOpen() || a6.page !== record.page)) {
      record.pages = Math.max(a6.pages, 1);
      buildHbDong(a6);
    }
  };
}
function buildWin2(api, give) {
  let w = api.t,
    win = null,
    slabElement = null,
    iElement = null,
    soElement = null,
    oSoElement = null,
    feastId = 0;
  function buildWin() {
    win = getWin({
      tieuDe: w("#参加婚宴"),
      x: 367,
      y: 53,
      w: 510,
      h: 568,
      tieuDeW: 288,
      ten: "hn-win",
    });
    let vao = win.el;
    vao.append(j(i("div", "hn-i hn-i-lx-nen"), { x: 386, y: 88, w: 472, h: 474 }));
    slabElement = buildT2(vao, "hn-slab hn-c-trang hn-giua hn-cat", 408, 107.5, 430, 25);
    iElement = j(i("div", "hn-i"), { x: 521, y: 160, w: 201, h: 127.9 });
    vao.append(iElement);
    let slabElement2 = buildT2(vao, "hn-slab hn-ngoc hn-nhieu", 429, 314, 388, 106);
    slabElement2.textContent = k(w("MarriageGiveCashGiftPanel#赠送红包")).join("\x20");
    buildT(vao, w("#今日累计赠出红包数"), 407, 460, 175);
    soElement = buildT2(vao, "hn-so hn-vang", 596, 462.5, 140, 22);
    buildT(
      vao,
      w("#请输入您要赠送的红包铜钱数额")
        .replace(/^\s*Nhập\s+/i, "")
        .replace(/^./, (X) => X.toUpperCase()),
      407,
      509,
      175,
    );
    oSoElement = j(i("input", "hn-o-so"), { x: 587, y: 508, w: 152, h: 30 });
    oSoElement.type = "text";
    oSoElement.inputMode = "numeric";
    oSoElement.maxLength = 10;
    oSoElement.autocomplete = "off";
    oSoElement.addEventListener("input", () => {
      oSoElement.value = oSoElement.value.replace(/[^0-9]/g, "");
    });
    vao.append(oSoElement);
    buildNut({
      chu: "Nhập",
      kieu: "nho",
      x: 743,
      y: 502.5,
      w: 94,
      h: 40,
      khe: { x: 4 },
      vao: vao,
      onBam: () => {
        oSoElement.focus();
        oSoElement.select();
      },
    });
    let neo = buildNut({
      chu: w("#送上红包"),
      kieu: "nho-vang",
      x: 545,
      y: 571,
      w: 149,
      h: 40,
      vao: vao,
      onBam: () => {
        let X = Math.min(Number(oSoElement.value) || 0, 900000000);
        if (feastId > 0) {
          api.send(1163, (writer) => writer.i32(feastId).i32(X));
          api.closeTablePanels();
        }
      },
    });
    buildTa(neo, () => k(w("MarriageGiveCashGiftPanel#红包信息1")));
  }
  give.isOpen = () => !!win && win.mo;
  give.close = () => win && win.an();
  give.show = (O) => {
    api.closeTablePanels();
    if (!win) {
      buildWin();
    }
    feastId = O.feastId;
    slabElement.textContent = O.name;
    iElement.className = "hn-i hn-i-tc-anh-" + Math.min(Math.max(O.type || 1, 1), 3);
    soElement.textContent = String(O.gifts);
    oSoElement.value = String(O.minCopper);
    win.hien();
  };
}
function buildWin3(api, dine) {
  let y = api.t,
    win = null,
    vangElement = null,
    doanElement = null,
    cuon = null,
    soElement = null,
    soElement2 = null,
    tableId = 0;
  function buildWin() {
    win = getWin({
      tieuDe: y("#参加婚宴"),
      x: 367,
      y: 166,
      w: 510,
      h: 412,
      tieuDeW: 288,
      ten: "hn-win",
    });
    let vao = win.el;
    vao.append(j(i("div", "hn-i hn-i-dt-nen"), { x: 386, y: 201, w: 472, h: 297 }));
    vangElement = buildT2(vao, "hn-vang hn-nhe hn-giua", 400, 220.5, 444, 27);
    cuon = getCuon({ x: 412, y: 276, w: 422, h: 87, vao: vao });
    cuon.noi.classList.add("hn-slab", "hn-giua");
    doanElement = i("div", "hn-doan hn-mot-dong hn-c-trang");
    cuon.noi.append(doanElement);
    for (let Y of k(y("MarriageDinePanel#婚宴信息"))) {
      cuon.noi.append(i("div", "hn-vang", Y));
    }
    for (let a0 of k(y("MarriageDinePanel#婚宴信息2"))) {
      cuon.noi.append(i("div", "hn-xanh", a0));
    }
    buildT(vao, y("#今日食用婚宴所获得经验"), 427, 396, 210);
    buildT(vao, y("#今日食用婚宴所获得真气"), 427, 435, 210);
    soElement = buildT2(vao, "hn-so hn-cam", 646, 399, 130, 22);
    soElement2 = buildT2(vao, "hn-so hn-cam", 646, 440, 130, 22);
    let nut = buildNut({
      chu: y("#食用餐桌上的菜肴"),
      kieu: "nho-vang",
      x: 545,
      y: 518,
      w: 149,
      h: 40,
      vao: vao,
      onBam: () => {
        let a1 = tableId;
        api.closeTablePanels();
        api.send(1164, (writer) => writer.i32(a1));
      },
    });
    buildSize(nut, 135, y("#食用餐桌上的菜肴"));
  }
  dine.isOpen = () => !!win && win.mo;
  dine.close = () => win && win.an();
  dine.show = (S) => {
    api.closeTablePanels();
    if (!win) {
      buildWin();
    }
    tableId = S.tableId;
    vangElement.textContent = y("#本餐桌上现在食物人数") + ":\x20" + S.left;
    doanElement.textContent = S.name;
    soElement.textContent = String(S.exp);
    soElement2.textContent = String(S.zhenqi);
    win.hien();
    buildSize(doanElement, doanElement.clientWidth, S.name);
    cuon.capNhat();
  };
}
export { Z as dung };
