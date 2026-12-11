import "./1-send-lock.js";
import { b as c } from "../../character/character-panel-mobile-kit.js";
import {
  A as getWin,
  F as buildNut,
  p,
  q,
  r as buildChu,
  t as buildAn,
  u as getBuff,
  z as buildFrame,
} from "../../ui-kit/mobile-window.js";
import { a as LABELS } from "../war-soul-window.js";
import { buildI, buildMc, buildT, nt, tt } from "./1-send-lock.js";
function buildQuy(record) {
  let { rules } = record,
    frame = buildFrame({ ten: "mchh-quy", an: true }),
    O = () => {
      rules.win.classList.add("hidden");
      frame.classList.add("hidden");
    };
  frame.append(p("div", "mchh-chan"));
  buildI(frame, "qt-nen", 415, 121, 450, 528);
  buildI(frame, "qt-td", 506, 105, 268, 42);
  let absElement = q(p("div", "mchh-abs"), { x: 506, y: 103, w: 268, h: 41 });
  absElement.append(buildChu(LABELS["战魂规则"], "tieu-de"));
  absElement.classList.add("mchh-giua");
  frame.append(absElement);
  let qtElement = q(p("div", "mchh-qt"), { x: 445, y: 164, w: 390, h: 456 });
  frame.append(qtElement);
  let closeElement = buildAn(getBuff(p("button", "mk-close"), 80, 80));
  closeElement.type = "button";
  closeElement.setAttribute("aria-label", "Đóng");
  q(closeElement, { x: 836, y: 90 });
  closeElement.addEventListener("click", O);
  frame.append(closeElement);
  let T = rules.open.bind(rules);
  rules.open = () => {
    T();
    qtElement.textContent = "";
    let qtDongElement = null;
    for (let X of rules.win.querySelectorAll(".chp-rules-text > div")) {
      if (X.classList.contains("chp-rules-gap")) {
        qtDongElement = null;
        qtElement.append(p("div", "mchh-qt-cach"));
      } else {
        if (X.classList.contains("chp-rules-head")) {
          qtDongElement = null;
          qtElement.append(p("div", "mchh-qt-dau", X.textContent));
        } else {
          if (qtDongElement) {
            qtDongElement.textContent += "\x20" + X.textContent;
          } else {
            qtDongElement = p("div", "mchh-qt-dong", X.textContent);
            qtElement.append(qtDongElement);
          }
        }
      }
    }
    frame.classList.remove("hidden");
  };
}
function buildShop(record) {
  let { shop } = record,
    win = getWin({
      tieuDe: LABELS["战魂兑换"],
      x: 195,
      y: 60,
      w: 890,
      h: 600,
      tieuDeW: 292,
      ten: "mchh-shop",
      onDong: () => shop.win.classList.add("hidden"),
    });
  win.el.prepend(p("div", "mchh-che"));
  buildI(win.el, "ch-nen", 215, 99, 850, 550);
  let shopLuoiElement = q(p("div", "mchh-shop-luoi"), { x: 225, y: 109, w: 830, h: 420 });
  win.el.append(shopLuoiElement);
  buildT(win.el, LABELS["战魂宝石数量"], "mchh-nhan", 465, 540, 200, 27);
  let soElement = buildT(win.el, "0", "mchh-so", 713.5, 542.5, 120, 22),
    xanhElement = buildT(win.el, "", "mchh-xanh", 378, 590, 533, 72);
  xanhElement.style.whiteSpace = "normal";
  let a1 = [LABELS["兑换宝石"], LABELS["兑换战魂"]].map((chu, index) =>
      buildNut({
        chu: chu,
        kieu: "nho",
        x: 225,
        y: 574 + 44 * index,
        w: 145,
        vao: win.el,
        khe: { y: 4 },
        onBam: () => shop.tabs[index].click(),
      }),
    ),
    nut = buildNut({
      chu: "‹",
      kieu: "nho",
      x: 915,
      y: 590,
      w: 45,
      vao: win.el,
      nhan: "Trang trước",
      onBam: () => shop.prev.click(),
    }),
    soElement2 = buildT(win.el, "", "mchh-so mchh-giua", 960, 599, 45, 22),
    nut2 = buildNut({
      chu: "›",
      kieu: "nho",
      x: 1005,
      y: 590,
      w: 45,
      vao: win.el,
      nhan: "Trang sau",
      onBam: () => shop.next.click(),
    }),
    list = [
      [
        "点击兑换按钮，则可将对应的战魂转换为战魂宝石",
        "战魂宝石可以兑换各种稀有战魂",
        "每个战魂可以兑换战魂宝石2颗",
      ],
      ["点击兑换按钮，可以使用战魂宝石兑换对应的战魂。", "兑换战魂，需要2颗战魂宝石。"],
    ],
    a6 = 0,
    list2 = [[], []],
    list3 = [0, 0],
    a9 = 1,
    aa = 1,
    ab = nt(() => {
      shopLuoiElement.textContent = "";
      list2[a6].forEach((holeGem, index) => {
        let x = 170 * (index % 5),
          y = 220 * Math.floor(index / 5),
          vao = q(p("div", "mchh-the"), { x: x, y: y, w: 150, h: 200 }),
          neo = q(p("div", "mchh-o mchh-o-60"), { x: 45, y: 20, w: 60, h: 60 });
        neo.dataset.vlTap = "1";
        let color = buildMc(neo, holeGem, 60, { ten: false });
        neo.addEventListener("contextmenu", (event) => {
          event.preventDefault();
          tt(neo, holeGem, holeGem.price);
        });
        let dienElement = q(p("div", "mchh-dien"), { x: 12, y: 85, w: 125, h: 44 }),
          dienTenElement = p("div", "mchh-dien-ten", holeGem.name);
        dienTenElement.style.color = color;
        dienElement.append(dienTenElement, p("div", "mchh-dien-lv", "Lv. " + holeGem.level));
        vao.append(neo, dienElement);
        if (a6 === 0) {
          vao.append(
            q(p("div", "mchh-xanh mchh-t mchh-giua", "x1"), { x: 100, y: 55, w: 40, h: 27 }),
          );
        }
        buildNut({
          chu: LABELS["兑换"],
          kieu: "nho-vang",
          x: 12,
          y: 144,
          w: 125,
          vao: vao,
          onBam: () =>
            a6 === 0
              ? shop.hooks.onToStone(holeGem.id, holeGem.count)
              : shop.hooks.onToGem(holeGem.id),
        });
        shopLuoiElement.append(vao);
      });
      soElement.textContent = String(list3[a6]);
      xanhElement.textContent = "";
      list[a6].forEach((item) => xanhElement.append(p("div", "", LABELS[item])));
      a1.forEach((item, index) => item.classList.toggle("mchh-the-chon", index === a6));
      soElement2.textContent = a6 === 0 ? a9 + "/" + aa : "";
      for (let ad of [nut, nut2, soElement2]) {
        ad.classList.toggle("hidden", a6 !== 0);
      }
      nut.datTat(a9 <= 1);
      nut2.datTat(a9 >= aa);
    });
  c(shop, "select", (ad) => {
    a6 = ad;
    ab();
  });
  c(shop, "setList", (ad, ae, af, ag, ah) => {
    list2[ad] = ae.slice();
    list3[ad] = af;
    if (ad === 0) {
      a9 = ag;
      aa = ah === 0 ? 1 : ah;
    }
    ab();
  });
  let ac = shop.open.bind(shop);
  shop.open = () => {
    ac();
    win.hien();
    ab();
  };
}
export { buildQuy, buildShop };
