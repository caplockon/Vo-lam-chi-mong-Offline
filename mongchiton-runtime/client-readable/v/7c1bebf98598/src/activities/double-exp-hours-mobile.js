import { P as buildLopMeo } from "../ui-kit/mobile-window.js";
import { a as d } from "./double-exp-hours.js";
import "./activity-packets.js";
import "../ui-kit/art-loader.js";
import "../ui-kit/alert-dialog.js";
import "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
function r(e) {
  let lopMeo = null,
    g = null;
  g = d(e, {
    hien(h) {
      if (lopMeo) {
        lopMeo.noiDung.textContent = h;
        return;
      }
      let lopMeo2 = buildLopMeo({
        x: 340,
        y: 6,
        w: 600,
        chu: h,
        mau: "var(--mk-vang)",
        onDong: () => {
          if (lopMeo === lopMeo2) {
            lopMeo = null;
            g.tat();
          }
        },
      });
      lopMeo = lopMeo2;
    },
    an() {
      if (lopMeo) {
        let h = lopMeo;
        lopMeo = null;
        h.dong();
      }
    },
  });
}
export { r as dung };
