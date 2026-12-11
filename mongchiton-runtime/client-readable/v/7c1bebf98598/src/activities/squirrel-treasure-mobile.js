import {
  a as buildI,
  b as buildT,
  e,
  f,
  g as buildAn,
} from "../equipment/equipment-popup-mobile-kit.js";
import "./activity-mobile-kit.js";
import {
  A as getWin,
  C as buildBang,
  D as getXem,
  F as buildNut,
  G as getTick,
  M as buildLopChuGiai,
  T as buildThanh,
  p,
  q,
  u as getBuff,
} from "../ui-kit/mobile-window.js";
import { a as joined, b as t, c as u, d as w } from "./squirrel-treasure.js";
import { G as y, c as B, h as C, l as D } from "./treasure-window-frame.js";
import "./activity-readers.js";
import "./activity-packets.js";
import "../rewards/welfare-art.js";
import "../ui-kit/item-icon-url.js";
import "../ui-kit/item-tooltip-bindings.js";
import "../ui-kit/art-button.js";
import "../ui-kit/ui-scale.js";
import "../ui-kit/title-tooltip.js";
import "../ui-kit/tooltip-placement.js";
import "../ui-kit/art-loader.js";
import "../ui-kit/alert-dialog.js";
import "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
var LABELS = {
    "#ff9912": "#ffba2f",
    "#ffff00": "#f4ed8a",
    "#00ff00": "#38ff26",
    "#ff0000": "#ff3a3a",
    "#1e90ff": "#5ca8ff",
    "#9933fa": "#e02fff",
    "#ffffff": "#ffba2f",
    "#fbf992": "#f4ed8a",
  },
  ct = (color) => {
    let icon = document.createElement("i");
    icon.style.color = color;
    return icon.style.color;
  },
  map = new Map(Object.entries(LABELS).map(([key, entry]) => [ct(key), entry]));
function ut(E, guo) {
  E.textContent = "";
  for (let I of guo.children) {
    let L = p("span", "", I.textContent),
      color = map.get(I.style.color);
    if (color) {
      L.style.color = color;
    }
    E.append(L);
  }
}
function yt(E) {
  E.bus.on("twitchgift:squirrel", (payload) => buildBieuTuong(E, payload, false));
  E.bus.on("twitchgift:gold", (payload) => buildBieuTuong(E, payload, true));
  E.bus.on("twitchgift:friend", (payload) => buildChe(E, payload));
}
function buildBieuTuong(G, payload, hoaVan) {
  G.addStyle("css/m/ttb.css");
  G.addStyle("css/m/tb.css");
  let V = payload.env.t,
    win = getWin({
      tieuDe: V("#寻宝"),
      x: hoaVan ? 29 : 28,
      y: 83,
      w: hoaVan ? 603 : 605,
      h: 568,
      tieuDeW: 300,
      hoaVan: hoaVan,
      ten: hoaVan ? "tb tb-vang" : "tb tb-chinh",
      neCan: true,
      onDong: () => payload.win.close(),
    }),
    vao = win.el;
  if (hoaVan) {
    getXem({ x: 49, y: 130, w: 563, h: 150, kieu: "toi", vao: vao });
    buildBang({ x: 49, y: 298, w: 253, h: 253, vao: vao });
    getXem({ x: 416, y: 298, w: 196, h: 187, kieu: "toi", vao: vao });
    buildI(vao, "tb-bieu-tuong", 412, 286, 197, 197);
    [449, 494, 539].forEach((x, index) => {
      let ah = f(vao, x, 439, 5, 40);
      ah.dat(undefined, null);
      ah.o.el.classList.toggle("ttb-sang-nho", index === 0);
    });
  } else {
    let nenChinhElement = buildI(win.cs, "tb-nen-chinh", 0, -15, 605, 583);
    win.cs.prepend(nenChinhElement);
    buildT(vao, V("#寻宝流程"), "ttb-giua tb-vien", 249, 118, 163, 27);
    let buocElement = q(p("div", "tb-buoc"), { x: 76, y: 166, w: 489, h: 27 });
    V(joined)
      .split("→")
      .forEach((item, index) => {
        if (index > 0) {
          buocElement.append(p("span", "tb-mui", "→"));
        }
        buocElement.append(p("span", "", item));
      });
    vao.append(buocElement);
  }
  let socElement = D(q(B("div", "tb-soc"), { x: 429, y: 293, w: 157.6, h: 154.9 }), "squirrel", {
    fit: false,
  });
  vao.append(socElement);
  let a2 = hoaVan ? p("div") : buildT(vao, "", "ttb-cam tb-wrap", 69, 224, 523, 54),
    vangElement = null,
    xanhElement = null,
    camElement = null;
  if (hoaVan) {
    vangElement = buildT(vao, "", "ttb-vang ttb-giua tb-wrap", 73, 135, 516, 27);
    xanhElement = buildT(vao, "", "ttb-xanh ttb-giua tb-wrap", 73, 162, 516, 27);
    camElement = buildT(vao, "", "ttb-cam ttb-giua tb-wrap", 73, 194, 516, 81);
  }
  buildT(vao, "Thông", "ttb-nhan ttb-giua", 327, 288, 60, 27);
  buildT(vao, "Quà", "ttb-nhan ttb-giua", 327, 397, 60, 27);
  let a6 = f(vao, 327, 315, 1),
    a7 = f(vao, 327, 424, 1),
    list = [];
  for (let index = 0; index < 16; index++) {
    let x = 54 + 61 * (index % 4),
      y = 303 + 61 * Math.floor(index / 4),
      ak = f(vao, x, y, 1),
      hot = D(q(B("div", "tb-hot hidden"), { x: x + 2, y: y + 2 }), "hot");
    vao.append(hot);
    list.push({ o: ak, hot: hot, sig: "" });
  }
  let record = {};
  if (!hoaVan) {
    [
      [3100, 449],
      [3200, 494],
      [3300, 539],
    ].forEach(([first, x]) => {
      let ao = f(vao, x, 439, 5, 40);
      ao.o.el.dataset.vlTap = "1";
      ao.o.el.addEventListener("click", () => payload.pineBtns[first].click());
      record[first] = ao;
    });
  }
  let aa = () =>
      [payload.showBtn, payload.startBtn, payload.stopBtn, payload.takeBtn]
        .filter((item) => !item.classList.contains("hidden"))
        .pop(),
    nut = buildNut({
      kieu: "to",
      x: 413,
      y: 490,
      vao: vao,
      onBam: () => {
        let am = aa();
        if (am) {
          am.click();
        }
      },
    }),
    tick = null,
    tick2 = null;
  if (!hoaVan) {
    buildNut({
      kieu: "nho",
      chu: V("#友好度"),
      x: 49,
      y: 591,
      vao: vao,
      khe: { x: 20 },
      onBam: () => payload.friendBtn.click(),
    });
    tick = getTick({
      chu: V("#兑换后自动领走宝物"),
      x: 189,
      y: 595,
      vao: vao,
      onDoi: () => payload.check1.node.click(),
    });
    tick2 = getTick({
      chu: V("#领宝后自动开始下轮兑换"),
      x: 400,
      y: 595,
      vao: vao,
      onDoi: () => payload.check2.node.click(),
    });
    tick.el.classList.add("tb-tick");
    tick2.el.classList.add("tb-tick");
  }
  payload.dig.node.classList.add("ttb-bua");
  q(payload.dig.node, { x: 245, y: 454 - 94.5 });
  vao.append(payload.dig.node);
  function buildSelected() {
    let am = payload.env.items(),
      an = aa();
    nut.datChu(an ? an.textContent : "");
    nut.datTat(!an || an.disabled);
    if (hoaVan) {
      let parts = payload.guo.textContent.split("\x0a");
      vangElement.textContent = "";
      (parts[0] || "").split(/(\[[^\]]*\])/).forEach((item) => {
        let aw = p("span", "", item);
        if (/^\[/.test(item)) {
          aw.style.color = "#38ff26";
        }
        vangElement.append(aw);
      });
      xanhElement.textContent = parts.slice(1).join("\x20");
      camElement.textContent = payload.steps.textContent;
    } else {
      ut(a2, payload.guo);
    }
    let index = payload.faces.findIndex((face) => face.classList.contains("is-selected"));
    list.forEach((item, index2) => {
      let award = payload.awards[index2],
        ay = award && am ? am.def(award.id) : undefined,
        sig = award
          ? award.id +
            ":" +
            award.count +
            ":" +
            award.quality +
            ":" +
            award.stars +
            ":" +
            (ay ? 1 : 0)
          : "";
      if (sig !== item.sig) {
        item.sig = sig;
        item.o.dat(ay, award && ay ? y(award, ay) : null);
        item.hot.classList.toggle("hidden", !(award && award.hot));
      }
      item.o.o.el.classList.toggle("ttb-sang", index === index2);
    });
    let prize = payload.prize,
      aq = prize && am ? am.def(prize.id) : undefined;
    a7.dat(aq, prize && aq ? y(prize, aq) : null);
    let giftType = payload.giftType,
      as = am && giftType ? am.def(giftType) : undefined,
      at = w(am, giftType);
    a6.dat(as, as ? { count: at > 0 ? at : 1, quality: 1 } : null, at <= 0);
    for (let [key, entry] of Object.entries(record)) {
      let ax = am ? am.def(Number(key)) : undefined;
      entry.dat(ax, ax ? { count: 1, quality: 1 } : null, payload.pineBtns[key].disabled);
      entry.o.el.classList.toggle(
        "ttb-sang-nho",
        Number(key) === giftType && !payload.mark.classList.contains("hidden"),
      );
    }
    if (tick) {
      tick.datBat(payload.check1.checked);
      tick2.datBat(payload.check2.checked);
    }
  }
  buildAn(payload.win.root, () => payload.visible, win, buildSelected);
  e(payload.win.root, buildSelected);
  return win;
}
function buildChe(G, payload) {
  G.addStyle("css/m/ttb.css");
  G.addStyle("css/m/tb.css");
  let U = payload.env.t,
    win = getWin({
      tieuDe: U("#寻宝鼠友好度").replace("hão hữu", "hảo hữu"),
      x: 252,
      y: 94,
      w: 756,
      h: 528,
      tieuDeW: 300,
      hoaVan: false,
      ten: "tb tb-hh",
      onDong: () => payload.win.close(),
    }),
    vao = win.el;
  vao.insertBefore(p("div", "mk-che tb-den"), vao.firstChild);
  win.cs.prepend(buildI(win.cs, "tb-nen-hh", 0, 0, 756, 528));
  buildI(vao, "tb-hop-cao", 268, 140, 116, 459);
  buildI(vao, "tb-thong", 278, 161, 96, 419);
  buildI(vao, "tb-tablet", 398, 141, 590, 306);
  buildI(vao, "tb-bang", 408, 150, 570, 290);
  buildI(vao, "tb-hop-rong", 398, 459, 590, 143);
  let a0 = () => G.game.items,
    list = [
      [3100, "#蓝榛子", "tb-lam", 163, 190, 1],
      [3200, "#绿榛子", "ttb-xanh", 306, 333, 2],
      [3300, "#紫榛子", "ttb-tim", 449, 476, 3],
    ],
    list2 = [];
  for (let [first, second, third, y, y2, sixth] of list) {
    buildT(vao, U(second), third + " ttb-giua", 278, y, 96, 27);
    list2.push([first, f(vao, 300, y2, 1)]);
    buildT(vao, "", "ttb-cam ttb-giua tb-wrap tb-cong", 278, y + 87, 96, 46).append(
      p("span", "", U("#每颗增加友好度") + "\x20"),
      p("span", "tb-so20", "+" + sixth),
    );
  }
  buildT(vao, "", "ttb-vang tb-nho18", 408, 153, 570, 27).append(
    ...lt(U("#当与寻宝鼠友好度达到对应数值时，她会送您对应的金榛子"), [
      ["Sóc Báu", "#ffba2f"],
      ["Thông vàng", "#ffba2f"],
    ]),
  );
  let list3 = [
    [408, 120, U("#幸运值")],
    [528, 150, "Thông Vàng"],
    [678, 300, U("#对应奖励")],
  ];
  for (let [x, w, text] of list3) {
    buildT(vao, text, "ttb-ngoc ttb-giua", x, 194.5, w, 27);
  }
  t.forEach(([first, second, third], index) => {
    let am = 226 + 36 * index;
    buildT(vao, first.trim(), "ttb-so ttb-giua", 408, am + 7, 120, 22);
    buildT(vao, ht(U(second)), "ttb-vang ttb-giua tb-nho18", 528, am + 4.5, 150, 27);
    buildT(vao, U(third), "ttb-vang ttb-giua tb-nho16", 684, am + 4.5, 288, 27);
  });
  buildT(
    vao,
    U("#当友好度达到1500时，可以领取总计：五颗不同的金榛子"),
    "ttb-xanh tb-nho18",
    408,
    416,
    570,
    27,
  );
  buildT(vao, U("#当前友好度") + ":", "ttb-ngoc", 408, 469, 135, 27);
  let soElement = buildT(vao, "", "ttb-so ttb-xanh", 551, 471.5, 166, 22);
  buildT(
    vao,
    U("#注意：友好度将在每晚24点固定清零，重新计数，请及时领走奖励").trim(),
    "ttb-cam ttb-giua tb-nho18",
    725,
    469,
    253,
    27,
  );
  buildT(vao, U("#可领数量"), "ttb-ngoc", 408, 524, 100, 27);
  let thanh = buildThanh({ x: 488, y: 506, w: 406, h: 8, chu: "khong", vao: vao }),
    list4 = [],
    lopChuGiai = null;
  u.forEach(([, second, third, fourth], index) => {
    let x = [509, 542, 598, 717, 881][index],
      neo = D(q(B("div", "tb-qua-vang"), { x: x, y: 499.4 }), "pineGold");
    getBuff(neo, 17, 22, { x: 14, y: 20 });
    neo.dataset.vlTap = "1";
    neo.addEventListener("click", () => {
      if (lopChuGiai) {
        lopChuGiai.an();
      }
      lopChuGiai = buildLopChuGiai({
        neo: neo,
        dong: [
          { chu: "[" + U(third) + "]", mau: "#ffba2f" },
          { chu: C(U("SquirrelGiftYouhaoduPanel#与寻宝鼠的友好度"), [second]), mau: "#38ff26" },
          { chu: U(fourth), mau: "#ff3a3a" },
          { chu: "[" + U("#双击金榛子可以打开兑奖界面") + "]", mau: "#5ca8ff" },
        ],
      });
    });
    vao.append(neo);
    list4.push(buildT(vao, "0", "ttb-so ttb-xanh ttb-giua", x + 3, 526.5, 11, 22));
  });
  buildNut({
    kieu: "nho",
    chu: U("#领取金榛子"),
    x: 628,
    y: 552,
    vao: vao,
    onBam: () => payload.claimBtn.click(),
  });
  function buildSelected() {
    let { points, awards } = payload.state;
    soElement.textContent = points + "/1500";
    thanh.datGiaTri(points % 1501, 1500);
    list4.forEach((item, index) => {
      item.textContent = String(awards[index] === undefined ? 0 : awards[index]);
    });
    for (let [first, second] of list2) {
      let am = a0() ? a0().def(first) : undefined;
      second.dat(am, am ? { count: 1, quality: 1 } : null);
    }
  }
  buildAn(payload.win.root, () => payload.visible, win, buildSelected);
  e(payload.win.root, buildSelected);
  return win;
}
function ht(E) {
  let text =
    E.replace(/^Thông vàng\s*/i, "")
      .replace(/^\((.*)\)$/, "$1")
      .trim() || E;
  return text.charAt(0).toUpperCase() + text.slice(1);
}
function lt(E, G) {
  let regExp = new RegExp(
    "(" + G.map(([first]) => first.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")",
    "i",
  );
  return E.split(regExp)
    .filter(Boolean)
    .map((item) => {
      let N = p("span", "", item),
        S = G.find(([first]) => first.toLowerCase() === item.toLowerCase());
      if (S) {
        N.style.color = S[1];
      }
      return N;
    });
}
export { yt as dung };
