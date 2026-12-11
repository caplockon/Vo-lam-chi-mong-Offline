import { b as buildChu, c as i } from "../items/bag-mobile-kit.js";
import { A as getWin, F as buildNut, p as m, q as o } from "../ui-kit/mobile-window.js";
import { c as p, d as q } from "../guild/siege-tax.js";
import { v as VALUE_1, w as VALUE_2 } from "./equipment-packets.js";
import { c as getTextContent, k as getTextContent2 } from "./upgrade-progress.js";
import "../guild/cannon-packets.js";
import "../items/expand-bag-prompt.js";
import "../items/item-menu.js";
import "../ui-kit/progress-bar.js";
import "../ui-kit/text-fit.js";
import "../ui-kit/tooltip-close-button.js";
import "../items/item-actions.js";
import "../items/item-store.js";
import "../items/item-descriptions.js";
import "./equipment-attributes.js";
import "../ui-kit/item-icon-url.js";
import "../ui-kit/item-icon.js";
import "../rewards/reward-text.js";
import "../ui-kit/item-tooltip-bindings.js";
import "../ui-kit/art-button.js";
import "../ui-kit/rich-text.js";
import "../ui-kit/ui-scale.js";
import "../ui-kit/title-tooltip.js";
import "../core/hotkeys-and-open-events.js";
import "../core/core-packets.js";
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
function C(y) {
  y.addStyle("css/m/hanh-ly.css");
  y.addStyle("css/m/thu-khoa.css");
  y.addStyle("css/m/cua-hang.css");
  let z = false,
    A = (equip) => {
      if (!(z || !equip || !equip.repair)) {
        z = true;
        buildSua(y, equip.repair);
      }
    };
  A(y.game && y.game.equip);
  y.bus.on("equip:ready", (equip) => A(equip));
}
function buildSua(y, repair) {
  let store = repair.store,
    win = getWin({
      tieuDe: getTextContent("#装备修理"),
      x: 389,
      y: 163,
      w: 450,
      h: 426,
      tieuDeW: 268,
      hoaVan: false,
      ten: "mch-sua",
      onDong: () => repair.close(),
    });
  win.el.dataset.stack = "modal";
  win.el.style.zIndex = "54";
  win.el.insertBefore(m("div", "mk-che"), win.el.firstChild);
  i(win);
  buildChu(
    win,
    getTextContent("#我将修理您身上和坐骑上的全部装备") +
      "\x0a" +
      getTextContent("#有不需要现在修理的装备，请提前脱下"),
    "mch-sua-note mhl-trai mch-sua-ngoc",
    452,
    203,
    322,
    50,
  );
  win.them(o(m("div", "mch-sua-nen"), { x: 431, y: 264, w: 366, h: 220 }));
  buildChu(
    win,
    getTextContent("#普通修理采用的工艺简便，费用低廉") +
      "\x0a" +
      getTextContent("#但修理后有可能减少装备的耐久度上限"),
    "mch-sua-note mhl-trai mch-sua-vang",
    451,
    274,
    326,
    50,
  );
  buildChu(
    win,
    "" + getTextContent("#特殊修理费用较贵，但不会减少耐久度上限"),
    "mch-sua-note mhl-trai mch-sua-vang",
    451,
    389,
    326,
    50,
  );
  let buildHopNhan = (textContent, N, x, y, w) => {
    let U = o(m("div", "mch-hop-nhan " + N, textContent), { x: x, y: y, w: w, h: 27 });
    win.them(U);
    return U;
  };
  buildHopNhan(getTextContent("#普修价格："), "", 451, 335.5, 90);
  buildHopNhan(getTextContent("#特修价格："), "", 451, 450.5, 90);
  let list = [
      buildHopNhan(getTextContent("#城主税收"), "mch-thue", 743, 335.5, 60),
      buildHopNhan(getTextContent("#城主税收"), "mch-thue", 743, 450.5, 60),
    ],
    buildHopSo = (y) => {
      let hopSoElement = o(m("div", "mch-hop-so"), { x: 546, y: y, w: 190, h: 22 });
      win.them(hopSoElement);
      return hopSoElement;
    },
    hopSo = buildHopSo(338),
    hopSo2 = buildHopSo(453);
  buildNut({
    kieu: "to",
    chu: getTextContent("#普通修理"),
    x: 409,
    y: 504,
    w: 200,
    vao: win.el,
    onBam: () => store.repair(VALUE_1, repair.npcId),
  });
  buildNut({
    kieu: "to",
    chu: getTextContent("#特殊修理"),
    x: 619,
    y: 504,
    w: 200,
    vao: win.el,
    onBam: () => store.repair(VALUE_2, repair.npcId),
  });
  function buildHopThue(M, N) {
    let O = p();
    for (let [first, price] of [
      [hopSo, M],
      [hopSo2, N],
    ]) {
      first.textContent = getTextContent2(price);
      if (O) {
        first.append(m("span", "mch-hop-thue", " + " + getTextContent2(q(price))));
      }
    }
    list.forEach((item) => item.classList.toggle("hidden", !O));
  }
  repair.showPrice = (M, N) => buildHopThue(M, N);
  repair.openAt = (npcId) => {
    repair.npcId = npcId;
    repair.visible = true;
    buildHopThue(0, 0);
    win.hien();
    store.repairInfo(npcId);
  };
  repair.close = () => {
    if (repair.visible) {
      repair.visible = false;
      win.an();
    }
  };
}
export { C as dung };
