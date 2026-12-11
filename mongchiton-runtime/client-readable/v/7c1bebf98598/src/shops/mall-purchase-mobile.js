import { c, d as buildHop } from "../items/bag-mobile-kit.js";
import {
  C as buildBang,
  F as buildNut,
  H as getMoneyBox,
  I as buildDien,
  L as getLuckSo,
  ba as getHead,
  p as m,
  q as n,
} from "../ui-kit/mobile-window.js";
import { a as VALUE_5000 } from "./mall-purchase.js";
import "../ui-kit/money-icon.js";
import {
  A as p,
  k as MUA,
  s as MUA_DAO_CU,
  v as NAP,
  w as LABELS2,
  x as getTextContent,
  z as getTextContent2,
} from "./mall-labels.js";
import { g as VALUE_1, h as VALUE_2 } from "./mall-packets.js";
import "../items/expand-bag-prompt.js";
import "../items/item-menu.js";
import "../ui-kit/progress-bar.js";
import "../ui-kit/text-fit.js";
import "../ui-kit/tooltip-close-button.js";
import "../items/item-actions.js";
import "../items/item-store.js";
import "../items/item-descriptions.js";
import "../equipment/equipment-attributes.js";
import "../ui-kit/item-icon-url.js";
import "../ui-kit/item-icon.js";
import "../rewards/reward-text.js";
import { d as J } from "../ui-kit/item-tooltip-bindings.js";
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
import { x as getSrc } from "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
var LABELS = {
  [VALUE_1]: "/art/program526/skin/ui.tse/ui.ico.money.silver.png",
  [VALUE_2]: "/art/program526/skin/ui.tse/ui.ico.money.lijin.png",
};
function buildMuaChu(Q) {
  let mall = Q.game && Q.game.mall;
  if (!mall || !mall.buyPanel || !mall.store) {
    return;
  }
  Q.addStyle("css/m/hanh-ly.css");
  Q.addStyle("css/m/thu-khoa.css");
  let { buyPanel, store } = mall,
    { cuaSoHoi, dongHop } = buildHop(),
    a2 = null,
    buildDo = () => {},
    close = () => {
      a2 = null;
      buildDo = () => {};
      dongHop();
    },
    buildMuaChu = (win, a7, x, y, w, ab = "") => {
      let ac = n(m("div", "mtk-mua-chu " + ab, a7), { x: x, y: y, w: w, h: 27 });
      win.them(ac);
      return ac;
    };
  buyPanel.show = (a6) => {
    a2 = a6;
    let flashshop = Q.game.flashshop,
      [first, second] =
        (mall.win && mall.win.visible) || (flashshop && flashshop.isOpen()) ? [299, -12] : [0, 0],
      win = cuaSoHoi({
        tieuDe: MUA_DAO_CU,
        x: 90 + first,
        y: 191 + second,
        w: 454,
        h: 391,
        tieuDeW: 268,
        ten: "mtk-mua",
        onDong: () => {
          a2 = null;
          buildDo = () => {};
        },
      });
    c(win);
    buildBang({ x: 109 + first, y: 241 + second, w: 416, h: 141, vao: win.el });
    let head = getHead({
      x: 120 + first,
      y: 252 + second,
      hinh: a6.iconBig > 0 ? getSrc("/res/data/ico_big/ico" + Math.floor(a6.iconBig) + ".png") : "",
      nhan: a6.name,
      vao: win.el,
    });
    J(head.el, () => (a2 && a2.itemId > 0 ? { id: a2.itemId } : null));
    buildMuaChu(win, "Tên vật phẩm", 190 + first, 253.5 + second, 100);
    getMoneyBox({ x: 290 + first, y: 252 + second, w: 224, h: 30, chu: a6.name, vao: win.el });
    buildMuaChu(win, "Giá vật phẩm", 190 + first, 293.5 + second, 100);
    getMoneyBox({ x: 290 + first, y: 292 + second, w: 224, h: 30, chu: a6.price, vao: win.el });
    buildMuaChu(win, "Số lượng mua", 190 + first, 338 + second, 100);
    let luckSo = getLuckSo({
      x: 290 + first,
      y: 332 + second,
      w: 114,
      khe: 10,
      min: 0,
      max: VALUE_5000,
      giaTri: 1,
      vao: win.el,
      onDoi: () => buildDo(),
    });
    buildMuaChu(win, "Hiện có", 110 + first, 402 + second, 60);
    buildMuaChu(win, LABELS2[a6.money], 175 + first, 402 + second, 100, "mtk-vang");
    let dien = buildDien({
      x: (a6.money === VALUE_2 ? 275 : 230) + first,
      y: 400 + second,
      w: a6.money === VALUE_2 ? 140 : 185,
      h: 30,
      hinh: getSrc(LABELS[a6.money] || LABELS[VALUE_1]),
      so: 0,
      vao: win.el,
    });
    buildNut({
      kieu: "nho",
      chu: NAP,
      x: 421 + first,
      y: 395.5 + second,
      w: 103,
      vao: win.el,
      onBam: () => {
        close();
        Q.bus.emit("topup:open", {});
      },
    }).classList.add("mtk-nap");
    let muaChu = buildMuaChu(win, "", 110 + first, 447 + second, 414, "mtk-giua");
    buildMuaChu(
      win,
      a6.left >= 0 ? p(a6.left) : "",
      110 + first,
      470 + second,
      414,
      "mtk-giua",
    ).classList.toggle("hidden", a6.left < 0);
    let nut = buildNut({
      kieu: "to",
      chu: MUA,
      x: 217 + first,
      y: 497 + second,
      w: 200,
      vao: win.el,
      onBam: () => {
        let giaTri = luckSo.giaTri,
          ah = a2;
        close();
        if (ah) {
          if (ah.buy) {
            ah.buy(giaTri);
          } else {
            store.buy(ah.rowId, giaTri);
          }
        }
      },
    });
    buildDo = () => {
      if (!a2) {
        return;
      }
      let ag = store.balance(a2.money),
        ah = a2.price * luckSo.giaTri,
        ai = ah > ag;
      dien.el.lastElementChild.textContent = String(ag);
      muaChu.textContent = ai ? getTextContent2(a2.money) : getTextContent(a2.money) + ah;
      muaChu.classList.toggle("mtk-do", ai);
      nut.datTat(ai || luckSo.giaTri < 1);
    };
    buildDo();
    win.hien();
  };
  buyPanel.close = close;
  Object.defineProperty(buyPanel, "visible", { get: () => a2 !== null, configurable: true });
  Object.defineProperty(buyPanel, "offer", { get: () => a2, configurable: true });
  store.onChange((a6) => {
    if (a6 === "wallet") {
      buildDo();
    } else {
      if (a6 === "reset") {
        close();
      }
    }
  });
}
export { buildMuaChu as dung };
