import "./1-build-ren.js";
import {
  A as getWin,
  C as buildBang,
  E as buildMuc,
  F as buildNut,
  ea as getArea,
  p as m,
} from "../../ui-kit/mobile-window.js";
import { p as PACKET } from "../equipment-packets.js";
import { a as LABELS2, c as getTextContent2 } from "../upgrade-progress.js";
import {
  G,
  at,
  buildChe,
  buildCho,
  buildHoi,
  buildNhan,
  buildRen,
  et,
  getTextContent,
  nt,
  p,
  u,
} from "./1-build-ren.js";
function buildChon(H, choice) {
  let win = getWin({
      tieuDe: choice.titleText.textContent,
      x: 315,
      y: 154,
      w: 613,
      h: 442,
      tieuDeW: 268,
      hoaVan: false,
      ten: "mcg-chon",
      onDong: () => choice.close(),
    }),
    vao = win.el;
  buildHoi(win, true);
  u(vao, "mcg-anh mcg-chon-nen", 335, 192, 573, 253);
  let buildPill = (a6, textContent) => u(vao, "mcg-pill", a6 - 55, 192, 110, 27, textContent),
    pill = buildPill(460, ""),
    pill2 = buildPill(783, ""),
    buildCdTen = (x) =>
      getArea({
        x: x,
        y: 234,
        w: 233,
        h: 200,
        dongCao: 39,
        ds: [],
        vao: vao,
        veDong: (a7, a8, a9) => {
          a9.append(m("span", "mcg-cd-ten", a7.ten), m("span", "mcg-cd-gt", a7.gt));
        },
      }),
    cdTen = buildCdTen(345),
    cdTen2 = buildCdTen(668),
    chonLoiElement = u(vao, "mcg-chon-loi", 378, 464, 487, 27),
    nut = buildNut({
      kieu: "to",
      chu: "",
      x: 407,
      y: 511,
      w: 200,
      vao: vao,
      onBam: () => choice.answer(false),
    }),
    nut2 = buildNut({
      kieu: "to",
      chu: "",
      x: 637,
      y: 511,
      w: 200,
      vao: vao,
      onBam: () => choice.answer(true),
    }),
    a4 = (newNames, newValues) =>
      [...newNames.children].map((item, index) => ({
        ten: item.textContent,
        gt: newValues.children[index] ? newValues.children[index].textContent : "",
      })),
    a5 = choice.show.bind(choice);
  choice.show = (a6) => {
    a5(a6);
    pill.textContent = getTextContent2("EquipAttributeResetPanel#1");
    pill2.textContent = getTextContent2("EquipAttributeResetPanel#2");
    cdTen.datDs(a4(choice.oldNames, choice.oldValues));
    cdTen2.datDs(a4(choice.newNames, choice.newValues));
    chonLoiElement.textContent = choice.hint.textContent;
    nut.datChu(choice.keepBtn.textContent);
    nut2.datChu(choice.takeBtn.textContent);
  };
  at(choice, win);
  return win;
}
var VALUE_120 = 120;
var Gt = (color) => {
  let match = /rgb\((\d+),\s*(\d+),\s*(\d+)\)/.exec(color || "");
  return match
    ? "#" +
        [match[1], match[2], match[3]]
          .map((item) => Number(item).toString(16).padStart(2, "0"))
          .join("")
    : String(color || "").toLowerCase();
};
function buildTt(H, ascend) {
  let store = H.game.items.store,
    win = getWin({
      tieuDe: ascend.titleText.textContent,
      x: 29,
      y: 83,
      w: 603,
      h: 568,
      tieuDeW: 300,
      ten: "mcg-tt",
      onDong: () => ascend.close(),
    }),
    vao = win.el;
  buildBang({ x: 49, y: 133, w: 563, h: 140, vao: vao });
  let lhElement = u(vao, "mcg-lh mcg-tt-loi", 70, 141, 457, 125);
  {
    let element = ascend.body.querySelector(".eq-as-intro"),
      textContent = getTextContent2("#上古玄铁");
    for (let a7 of element ? [...element.children] : []) {
      let span = document.createElement("span");
      span.textContent = a7.textContent;
      let a9 = Gt(a7.style.color);
      span.style.color =
        a7.textContent === textContent || a9 === LABELS2.red ? "var(--mk-cam)" : "var(--mk-vang)";
      lhElement.append(span);
    }
    nt(lhElement, 125, 15, 25);
  }
  u(vao, "mcg-anh mcg-nen-tt-01", 47, 281, 567, 125);
  buildNhan(vao, 196.5, 298, G(getTextContent2("#原始装备：")), 140);
  buildNhan(vao, 464.5, 298, G(getTextContent2("#目标装备：")), 150);
  let V = p(vao, 166.5, 330),
    X = p(vao, 434.5, 330),
    ttTiendoElement = u(vao, "mcg-tt-tiendo", 237, 350, 190, 27);
  u(vao, "mcg-anh mcg-nen-tt-info", 49, 415, 563, 151);
  buildMuc({ chu: G(getTextContent2("#升级材料选择：")), x: 144, y: 425, w: 366, vao: vao });
  let a1 = p(vao, 167, 470, () =>
      ascend.choose(ascend.material === PACKET.AncientIron ? 0 : PACKET.AncientIron),
    ),
    a2 = p(vao, 435, 470, () =>
      ascend.choose(ascend.material === PACKET.DivineIron ? 0 : PACKET.DivineIron),
    );
  u(vao, "mcg-ke", 49, 575.5, 563, 1);
  let nut = buildNut({
    kieu: "nho",
    chu: getTextContent2("#确定"),
    x: 146,
    y: 591,
    w: 130,
    vao: vao,
    onBam: () => ascend.onStart(),
  });
  buildNut({
    kieu: "nho",
    chu: getTextContent2("#取消"),
    x: 380,
    y: 591,
    w: 130,
    vao: vao,
    onBam: () => ascend.close(),
  });
  let buildGrey = () => {
    let equipFace = ascend.equipFace,
      nextFace = ascend.nextFace;
    V.dat(equipFace.def, equipFace.inst);
    X.dat(nextFace.def, nextFace.inst);
    ttTiendoElement.textContent = ascend.progress.textContent;
    let buildGrey = (ad, divineFace, ancientIron) => {
      let count = store.countOf(ancientIron);
      ad.dat(
        divineFace.def,
        divineFace.def ? { count: count, quality: 1, bind: false } : null,
        count > 1 ? count : "",
        divineFace.root.classList.contains("eq-grey"),
        ascend.material === ancientIron,
      );
    };
    buildGrey(a1, ascend.ironFace, PACKET.AncientIron);
    buildGrey(a2, ascend.divineFace, PACKET.DivineIron);
    nut.datTat(ascend.okBtn.disabled);
  };
  for (let aa of ["renderFaces", "choose", "reset"]) {
    et(ascend, aa, buildGrey);
  }
  ascend.onStart = () => {
    if (ascend.material === 0 || ascend.slot === 0) {
      return;
    }
    ascend.okBtn.disabled = true;
    let ab = () => ascend.store.ascend(ascend.itemId, ascend.slot, ascend.material);
    if (ascend.deps.level() >= VALUE_120) {
      ab();
      return;
    }
    ascend.okBtn.disabled = false;
    buildGrey();
    let win = null,
      onBam = () => {
        if (win) {
          win.huy();
          win = null;
        }
      };
    win = buildChe(
      {
        tieuDe: getTextContent2("#升阶"),
        x: 428,
        y: 206,
        w: 444,
        h: 320,
        tieuDeW: 268,
        ten: "mcg-tt-hoi",
      },
      onBam,
    );
    buildHoi(win, false);
    u(
      win.el,
      "mcg-chu-hoi",
      459,
      255,
      394,
      54,
      getTextContent(getTextContent2("#你的等级不足120级，升阶后可能无法佩戴该道具，确定升阶吗？")),
    );
    buildNut({
      kieu: "to",
      chu: getTextContent2("#确定"),
      x: 445,
      y: 444,
      w: 200,
      vao: win.el,
      onBam: () => {
        onBam();
        ab();
      },
    });
    buildNut({
      kieu: "to",
      chu: getTextContent2("#取消"),
      x: 655,
      y: 444,
      w: 200,
      vao: win.el,
      onBam: onBam,
    });
    win.hien();
  };
  at(ascend, win, () => {
    buildGrey();
    H.game.items.bag.open();
  });
  buildGrey();
  return win;
}
function buildRen2(H) {
  if (!H.game || !H.game.items) {
    return;
  }
  H.addStyle("css/m/cuong-hoa.css");
  let I = false,
    buildRen2 = () => {
      let equip = H.game.equip;
      if (!(I || !equip || !equip.forge)) {
        I = true;
        buildCho(equip.wait);
        buildRen(H, equip.forge, "mcg-ren-1");
        buildRen(H, equip.refine, "mcg-ren-2");
        buildChon(H, equip.choice);
        buildTt(H, equip.ascend);
      }
    };
  buildRen2();
  H.bus.on("equip:ready", () => queueMicrotask(buildRen2));
}
export { buildRen2 };
