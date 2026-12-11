import { a as NUMBERS, b as NUMBERS2 } from "./mall-mobile-kit.js";
import { A as getWin, p as h, q as j } from "../ui-kit/mobile-window.js";
import "./mall-store.js";
import "./mall-labels.js";
import "./mall-packets.js";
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
function buildWindow(k) {
  k.addStyle("css/m/nap-tich-luy.css");
  let naptichluy = k.game && k.game.naptichluy;
  if (naptichluy) {
    naptichluy.khung = (onDong) => {
      let win = getWin({ ...NUMBERS, tieuDe: "Nạp Tích Luỹ", ten: "mntl", onDong: onDong }),
        than = j(h("div", "ntl-window ntl-m mk-van"), NUMBERS2);
      win.them(than);
      return { root: win.el, than: than };
    };
  }
}
export { buildWindow as dung };
