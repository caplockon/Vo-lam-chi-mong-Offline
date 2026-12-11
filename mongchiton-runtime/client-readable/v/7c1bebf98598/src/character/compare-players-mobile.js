import { b as f } from "./character-panel-mobile-kit.js";
import "./character-details-mobile-kit.js";
import {
  A as getWin,
  B as getThe,
  C as buildBang,
  p as l,
  q as m,
} from "../ui-kit/mobile-window.js";
import "./potential-points.js";
import "./character-window.js";
import "./other-attributes.js";
import "./formula-details.js";
import "../ui-kit/cross-server-mask.js";
import "../ui-kit/stat-bar.js";
import "../rendering/avatar-figure.js";
import "../rendering/avatar-parts.js";
import "./attribute-details.js";
import "../rendering/canvas-image.js";
import "../guild/guild-art.js";
import "../ui-kit/shared-labels.js";
import "../ui-kit/dom-helpers.js";
import "../ui-kit/text-format.js";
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
import "../rendering/swf-frame-reader.js";
import "../core/export-namespace.js";
function buildAn(p) {
  let compare = p.game && p.game.compare,
    other = compare && compare.window;
  if (!other) {
    return;
  }
  p.addStyle("css/m/so-sanh.css");
  other.root.classList.add("mss-an");
  let win = getWin({
    tieuDe: "So sánh",
    x: 86,
    y: 51,
    w: 1108,
    h: 625,
    tieuDeW: 385,
    ten: "mss",
    onDong: () => other.close(),
  });
  buildBang({ x: 96, y: 132, w: 1088, h: 534, vao: win.el });
  let the = getThe({
      ds: ["Lực chiến", "Trang bị"],
      x: 104,
      y: 142,
      kieu: "trai",
      vao: win.el,
      onChon: (A) => other.setTab(A === 1 ? "equip" : "power"),
    }),
    noiElement = m(l("div", "mss-noi"), { x: 300, y: 144, w: 870, h: 516 });
  other.view.root.classList.add("cmp--m");
  noiElement.append(other.view.root);
  win.them(noiElement);
  f(other, "setTab", () => the.datChon(other.view.tab === "equip" ? 1 : 0));
  function z() {
    if (other.visible && !win.mo) {
      the.datChon(other.view.tab === "equip" ? 1 : 0);
      win.hien();
    } else {
      if (!other.visible && win.mo) {
        win.an();
      }
    }
  }
  new MutationObserver(z).observe(other.root, { attributes: true, attributeFilter: ["class"] });
  f(other, "open", () => {
    z();
    win.hien();
  });
  z();
}
export { buildAn as dung };
