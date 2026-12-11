import { A as getWin, F as buildNut, p as h, q as j } from "../ui-kit/mobile-window.js";
import "../ui-kit/art-loader.js";
import "../ui-kit/alert-dialog.js";
import "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import { A as getHref } from "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
var NUMBERS = [239.5, 279.5, 319.5, 359.5, 399.5, 439.5];
function g(cssMThanhTuuCss) {
  return new Promise((resolve) => {
    let link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = getHref(cssMThanhTuuCss);
    link.onload = () => resolve(true);
    link.onerror = () => resolve(false);
    document.head.appendChild(link);
  });
}
async function buildNen(l) {
  await g("css/m/bando.css");
  let element = null,
    win = null,
    list = [],
    list2 = [],
    loiElement = null,
    nut = null,
    nut2 = null;
  function buildNen(element2) {
    element = element2;
    element.style.display = "none";
    let J = (N) => element.querySelector(N);
    win = getWin({
      tieuDe: "Truyền tống",
      x: 430,
      y: 181,
      w: 430,
      h: 442,
      tieuDeW: 288,
      ten: "ttm",
      onDong: () => J(".iu-portal-close").click(),
    });
    win.el.append(h("div", "ttm-nen"));
    list = NUMBERS.map((y) =>
      win.el.appendChild(j(h("div", "ttm-nhan"), { x: 490, y: y, w: 100 })),
    );
    list2 = NUMBERS.map((y) =>
      win.el.appendChild(j(h("div", "ttm-gia-tri"), { x: 600, y: y, w: 200 })),
    );
    loiElement = win.el.appendChild(j(h("div", "ttm-loi"), { x: 493, y: 483, w: 289, h: 54 }));
    nut = buildNut({
      chu: J(".iu-portal-pay").textContent,
      kieu: "nho-vang",
      x: 486,
      y: 567,
      w: 149,
      h: 40,
      vao: win.el,
      onBam: () => J(".iu-portal-pay").click(),
    });
    nut2 = buildNut({
      chu: J(".iu-portal-walk").textContent,
      kieu: "nho",
      x: 655,
      y: 567,
      w: 148,
      h: 40,
      vao: win.el,
      onBam: () => J(".iu-portal-walk").click(),
    });
    let K = false,
      M = () => {
        if (!K) {
          K = true;
          queueMicrotask(() => {
            K = false;
            buildSo();
          });
        }
      };
    new MutationObserver(M).observe(element, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["class", "disabled"],
    });
    buildSo();
  }
  function buildSo() {
    if (!!element.classList.contains("hidden")) {
      win.an();
      return;
    }
    let list3 = [...element.querySelectorAll(".iu-portal-keys .iu-portal-line")],
      list4 = [...element.querySelectorAll(".iu-portal-vals .iu-portal-line")];
    NUMBERS.forEach((item, index) => {
      list[index].textContent = list3[index] ? list3[index].textContent : "";
      let textContent = list4[index] ? list4[index].textContent : "";
      list2[index].textContent = textContent;
      list2[index].classList.toggle("ttm-so", /^[\d:;, ]+$/.test(textContent.trim()));
    });
    loiElement.textContent = element.querySelector(".iu-portal-tip").textContent;
    nut.datTat(element.querySelector(".iu-portal-pay").disabled);
    if (!win.mo) {
      win.hien();
    }
  }
  let element2 = l.ui.querySelector(".iu-portal");
  if (element2) {
    buildNen(element2);
    return;
  }
  let mutationObserver = new MutationObserver(() => {
    let element = l.ui.querySelector(":scope > .iu-portal");
    if (element) {
      mutationObserver.disconnect();
      buildNen(element);
    }
  });
  mutationObserver.observe(l.ui, { childList: true });
}
export { buildNen as dung };
