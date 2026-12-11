import { a as buildI, b as buildT, f as buildVua } from "./meridian-mobile-kit.js";
import {
  A as getWin,
  B as getThe,
  F as buildNut,
  T as buildThanh,
  ba as getHead,
} from "../ui-kit/mobile-window.js";
import "./progress-labels.js";
import "../ui-kit/drawer-controls.js";
import "../ui-kit/text-format.js";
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
var VALUE_10000 = 10000,
  J = { inject: [9101, 9102], extract: [9102, 9103], super: [9102, 9115] };
function Z(o) {
  let p = 0,
    q = () => {
      let doll = o.game && o.game.dazuo && o.game.dazuo.doll;
      if (doll && doll.pages) {
        o.addStyle("css/m/kinh-mach.css");
        buildQd(doll);
      } else {
        if (++p < 120) {
          setTimeout(q, 500);
        }
      }
    };
  q();
}
function U(node) {
  let list = [],
    list2 = [];
  for (let childNode of node.childNodes) {
    if (childNode.nodeName === "BR") {
      list.push(list2);
      list2 = [];
    } else {
      list2.push(childNode);
    }
  }
  list.push(list2);
  return list.filter(
    (item) =>
      item.length &&
      item
        .map((item) => item.textContent)
        .join("")
        .trim() !== "",
  );
}
function buildCGreen(qdMotaElement, node, q, u) {
  let v = U(node);
  if (u) {
    v = u(v);
  }
  qdMotaElement.replaceChildren();
  if (q === "tip" && v[0] && v[0].every((item) => item.nodeType === 3)) {
    let span = document.createElement("span");
    span.className = "dz-c-green";
    span.textContent = v[0].map((item) => item.textContent).join("");
    v[0] = [span];
  }
  v.forEach((item, index) => {
    if (index > 0) {
      qdMotaElement.append(q === "tip" && index === 1 ? document.createElement("br") : "\x20");
    }
    for (let B of item) {
      qdMotaElement.append(B.cloneNode(true));
    }
  });
}
function buildQd(doll) {
  let { win, sup, pages, item } = doll,
    list = [...win.root.querySelectorAll(".dz-tab")],
    textContent = (win.root.querySelector(".mr-window-title") || {}).textContent || "Quán đỉnh",
    win2 = getWin({
      tieuDe: textContent,
      x: 53,
      y: 77,
      w: 518,
      h: 592,
      tieuDeW: 300,
      ten: "mkm-qd",
      onDong: () => {
        win.close();
        sup.close();
      },
    }),
    napElement = buildI(win2.el, "qd-nap", 71, 155, 482, 431.5),
    rutElement = buildI(win2.el, "qd-rut", 71, 155, 482, 431.5),
    the = getThe({
      ds: list.map((item) => (item.textContent || "").trim()),
      x: 131.5,
      y: 109,
      kieu: "ngang",
      vao: win2.el,
      onChon: (ai) => {
        if (ai === 0 && sup.visible && !win.visible) {
          win.open();
          sup.close();
        }
        if (win.visible) {
          list[ai].click();
        }
        buildGray();
      },
    }),
    nhan = buildT(win2.el, "", "mkm-ngoc mkm-qd-nhan", 88, 172, 164, 27),
    qdMotaElement = buildT(win2.el, "", "mkm-qd-mota", 83, 209, 458, 100),
    head = getHead({ x: 158.3, y: 364, vao: win2.el, onBam: () => ae().put.click() }),
    head2 = getHead({ x: 405.7, y: 364, vao: win2.el }),
    nhan2 = buildT(win2.el, "", "mkm-ngoc mkm-giua mkm-qd-nhan", 101, 429, 175, 27),
    nhan3 = buildT(win2.el, "", "mkm-ngoc mkm-giua mkm-qd-nhan", 348.5, 429, 175, 27),
    ngocElement = buildT(win2.el, "Chân khí", "mkm-ngoc", 137.5, 461, 70, 27),
    thanh = buildThanh({ x: 206, y: 470, w: 280, h: 8, chu: "so", vao: win2.el }),
    qdLoiElement = buildT(win2.el, "", "mkm-qd-loi", 83, 493, 458, 81),
    nut = buildNut({
      kieu: "to",
      chu: "",
      x: 212,
      y: 594,
      onBam: () => ae().start.click(),
      vao: win2.el,
    }),
    buildDown = () =>
      sup.visible && !win.visible
        ? "super"
        : list[1] && list[1].classList.contains("is-down")
          ? "extract"
          : "inject",
    ae = () => pages[buildDown()],
    af = (slot1) => {
      let element = slot1.root.querySelector("img");
      return element && !element.classList.contains("hidden") ? element.getAttribute("src") : "";
    };
  function buildGray() {
    if (!win2.mo) {
      return;
    }
    let down = buildDown(),
      page = pages[down],
      ak = down !== "inject",
      [first, second] = J[down],
      an = page.dollSlot >= 0;
    napElement.classList.toggle("hidden", ak);
    rutElement.classList.toggle("hidden", !ak);
    the.datChon(ak ? 1 : 0);
    nhan.textContent = ak ? (item(second) || {}).name || "" : "Búp bê";
    buildVua(nhan);
    if (down === "super") {
      buildCGreen(qdMotaElement, page.intro.node, "", (aq) => {
        let index = aq.findIndex((item) =>
          /^Thao tác/.test(
            item
              .map((item) => item.textContent)
              .join("")
              .trim(),
          ),
        );
        return aq.slice(1, index > 0 ? index : undefined);
      });
    } else {
      buildCGreen(qdMotaElement, page.intro.node, "");
    }
    let hinh = af(page.slot1),
      hinh2 = af(page.slot2);
    head.datDo({ hinh: hinh, nhan: (item(first) || {}).name });
    head2.datDo({
      hinh: hinh2,
      tat: page.slot2.root.classList.contains("mr-gray"),
      nhan: (item(second) || {}).name,
    });
    nhan2.textContent = (an && (item(first) || {}).name) || "";
    nhan3.textContent = an ? (ak ? (item(second) || {}).name || "" : "Sau khi nạp") : "";
    buildVua(nhan2);
    buildVua(nhan3);
    ngocElement.classList.toggle("hidden", !an);
    thanh.el.classList.toggle("hidden", !an);
    thanh.datGiaTri(doll.state.zhenqi, VALUE_10000);
    qdLoiElement.classList.toggle("hidden", !an);
    if (an) {
      buildCGreen(qdLoiElement, page.tip.node, "tip");
    }
    nut.datChu(page.start.textContent);
    nut.datTat(page.start.disabled);
  }
  function buildAnQd() {
    win.root.classList.toggle("mkm-an-qd", win.visible);
    sup.root.classList.toggle("mkm-an-qd", sup.visible);
    if (win.visible || sup.visible) {
      if (!win2.mo) {
        win2.hien();
      }
      buildGray();
    } else {
      if (win2.mo) {
        win2.an();
      }
    }
  }
  for (let ai of [win.root, sup.root]) {
    new MutationObserver(buildAnQd).observe(ai, { attributes: true, attributeFilter: ["class"] });
  }
  for (let aj of [win.body, sup.body]) {
    new MutationObserver(buildGray).observe(aj, {
      attributes: true,
      subtree: true,
      childList: true,
      characterData: true,
    });
  }
}
export { Z as dung };
