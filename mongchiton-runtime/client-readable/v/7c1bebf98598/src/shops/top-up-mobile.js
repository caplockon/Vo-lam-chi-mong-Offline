import { A as getWin, F as buildNut, p as k, q as m } from "../ui-kit/mobile-window.js";
import {
  a as NAP,
  b as q,
  c as DI_TOI,
  d as SAO_CHEP_LINK,
  e as DA_SAO_CHEP,
  f,
  g as x,
} from "./top-up-places.js";
import "../ui-kit/art-loader.js";
import { e as z } from "./discord-link.js";
import "../ui-kit/touch-mode.js";
import "../ui-kit/alert-dialog.js";
import "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import { A as getHref } from "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
function buildM(B) {
  B.addStyle("css/m/nap.css");
  let C = null;
  function buildM() {
    let win = getWin({ tieuDe: NAP, x: 210, y: 110, w: 860, h: 500, tieuDeW: 202 });
    win.el.classList.add("nap-m");
    f.forEach((item, index) => {
      let x2 = 245 + index * 420,
        absElement = m(k("div", "mk-abs nap-m-the"), { x: x2, y: 190, w: 370, h: 300 }),
        mIcoElement = k("img", "nap-m-ico");
      mIcoElement.src = getHref("img/brand/nap-the.webp");
      mIcoElement.alt = "";
      absElement.append(
        mIcoElement,
        k("b", "nap-m-ten", item.name),
        k("span", "nap-m-host", item.host),
      );
      win.el.append(absElement);
      buildNut({
        kieu: "nho-vang",
        chu: DI_TOI,
        x: x2 + 20,
        y: 435,
        w: 150,
        vao: win.el,
        onBam: () => x(item.url),
      });
      let nut = buildNut({
        kieu: "nho",
        chu: SAO_CHEP_LINK,
        x: x2 + 190,
        y: 435,
        w: 160,
        vao: win.el,
        onBam: () => z(window, document, item.url, () => nut.datChu(DA_SAO_CHEP), win.el),
      });
    });
    win.el.append(m(k("p", "mk-abs nap-m-note", q), { x: 210, y: 506, w: 860, h: 40 }));
    return win;
  }
  B.bus.on("nap:m", (payload) => {
    C = C || buildM();
    if (payload.toggle && C.mo) {
      C.dong();
    } else {
      C.hien();
    }
    payload.done = true;
  });
}
export { buildM as dung };
