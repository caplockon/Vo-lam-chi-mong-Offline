import { a as NUMBERS, b as NUMBERS2 } from "../shops/mall-mobile-kit.js";
import { A as getWin, p as j, q as k } from "../ui-kit/mobile-window.js";
import "../shops/mall-store.js";
import "../shops/mall-labels.js";
import "../shops/mall-packets.js";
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
function buildWindow(l) {
  l.addStyle("css/m/tieu-phi.css");
  let tieuphi = l.game && l.game.tieuphi;
  if (tieuphi) {
    tieuphi.khung = (onDong) => {
      let win = getWin({ ...NUMBERS, tieuDe: "Tích Tiêu", ten: "mtp", onDong: onDong }),
        than = k(j("div", "tpv-window tpv-m mk-van"), NUMBERS2);
      win.them(than);
      return { root: win.el, than: than };
    };
  }
}
export { buildWindow as dung };
