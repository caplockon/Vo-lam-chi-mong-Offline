import { a as c, b as buildChe } from "./quest-window-mobile-kit.js";
import {
  A as getWin,
  C as buildBang,
  F as buildNut,
  ba as getHead,
  p as l,
  q as m,
} from "../ui-kit/mobile-window.js";
import { a as VALUE_1, b as VALUE_2 } from "./cycle-task-tip.js";
import "./quest-tracker-art.js";
import "./daily-quest-labels.js";
import "../ui-kit/text-fit.js";
import { d as p } from "../ui-kit/item-tooltip-bindings.js";
import "../ui-kit/art-button.js";
import "../ui-kit/rich-text.js";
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
var getTextContent = (element) => (element ? element.textContent : "");
function H(item) {
  let element = item.querySelector("img"),
    element2 = item.querySelector(".lt-prize-icon");
  return (element && element.src) || (element2 && element2.dataset.src) || "";
}
function buildChon(nopLuoiElement, item, x, y, onBam) {
  let head = getHead({
    x: x,
    y: y,
    hinh: H(item),
    so:
      Number(getTextContent(item.querySelector(".lt-prize-count"))) > 1
        ? getTextContent(item.querySelector(".lt-prize-count"))
        : "",
    onBam: onBam,
  });
  if (item.vlItemTip) {
    p(head.el, item.vlItemTip.get, item.vlItemTip.api);
  }
  head.el.classList.toggle("is-chon", item.classList.contains("is-select"));
  nopLuoiElement.append(head.el);
  return head;
}
async function U(q) {
  let loopTask = q.game && q.game.loopTask;
  if (!(!loopTask || !loopTask.cyc || !loopTask.popups)) {
    await c();
    buildVongNen(q, loopTask.cyc);
    buildPopMask(q, loopTask.popups);
  }
}
function buildVongNen(q, cyc) {
  cyc.box.style.display = "none";
  let win = getWin({
    tieuDe: getTextContent(cyc.box.querySelector(".lt-title-text")) || "Nhiệm vụ tuần hoàn",
    x: 339,
    y: 26,
    w: 598,
    h: 688,
    tieuDeW: 385,
    ten: "nvm nvm-vong",
    onDong: () => cyc.close(),
  });
  buildBang({ x: 359, y: 65, w: 558, h: 564, vao: win.el });
  let vongNenElement = m(l("div", "nvm-vong-nen"), { x: 369, y: 75, w: 540, h: 544 });
  win.el.append(vongNenElement);
  let buildV = (af, x, y, w, aj = "") => {
      let ak = m(l("div", "nvm-v " + af, aj), { x: x, y: y, w: w });
      win.el.append(ak);
      return ak;
    },
    M = buildV("nvm-v--ngoc", 374, 80, 520),
    Q = [
      [".lt-c-target-head", 220],
      [".lt-c-prize-head", 354],
      [".lt-c-append-head", 545],
    ].map(([sel, y]) => ({ sel: sel, e: buildV("nvm-v--dai", 548, y, 180) })),
    X = buildV("nvm-v--nhan", 369, 123, 110),
    Y = buildV("nvm-v--so", 482, 125.5, 90),
    Z = buildV("nvm-v--nhan", 369, 156, 110),
    a0 = buildV("nvm-v--so", 482, 160, 90),
    a1 = buildV("nvm-v--ngoc", 599, 123, 305),
    a2 = buildV("nvm-v--ngoc", 599, 156, 305),
    a3 = buildV("nvm-v--ngoc", 599, 183, 305);
  buildV(
    "nvm-v--ngoc",
    379,
    268.5,
    90,
    getTextContent(cyc.box.querySelector(".lt-c-diff-head")).replace(/[:：]\s*$/, ""),
  );
  let a4 = buildV("nvm-v--so", 474, 262, 260);
  buildV("nvm-v--ngoc", 379, 312, 90, "Mục tiêu");
  let a5 = buildV("nvm-v--muc", 474, 312, 270);
  buildV(
    "nvm-v--ngoc",
    379,
    396,
    90,
    getTextContent(cyc.box.querySelector(".lt-c-lv-head")).replace(/[:：]\s*$/, ""),
  );
  let a6 = buildV("nvm-v--so", 474, 396, 260),
    a7 = [0, 1, 2].map((item) => ({
      ten: buildV("nvm-v--ngoc", 379 + 179.4 * item, 433, 90),
      tri: buildV("nvm-v--cam", 474 + 179.4 * item, 433, 90),
    })),
    vLuoiElement = m(l("div", "nvm-v-luoi"), { x: 369, y: 475, w: 360, h: 60 });
  win.el.append(vLuoiElement);
  let a9 = buildV("nvm-v--them", 369, 585, 520),
    nut = buildNut({
      kieu: "nho",
      chu: getTextContent(cyc.easierBtn),
      x: 742,
      y: 262,
      w: 160,
      onBam: () => cyc.easierBtn.click(),
      vao: win.el,
    }),
    nut2 = buildNut({
      kieu: "nho",
      chu: getTextContent(cyc.richerBtn),
      x: 742,
      y: 485,
      w: 160,
      onBam: () => cyc.richerBtn.click(),
      vao: win.el,
    }),
    nut3 = buildNut({
      kieu: "vang",
      chu: getTextContent(cyc.box.querySelector(".lt-c-ok")),
      x: 542,
      y: 639,
      w: 200,
      onBam: () => cyc.box.querySelector(".lt-c-ok").click(),
      vao: win.el,
    });
  function buildVDong() {
    if (!cyc.isOpen) {
      win.an();
      return;
    }
    M.textContent = getTextContent(cyc.box.querySelector(".lt-c-head")).replace(/[:：]\s*$/, "");
    for (let ag of Q) {
      ag.e.textContent = getTextContent(cyc.box.querySelector(ag.sel))
        .replace(/[:：]\s*$/, "")
        .trim();
      ag.e.style.fontSize = "18px";
      let ah = 18;
      for (; ag.e.scrollWidth > ag.e.clientWidth + 1 && ah > 12;) {
        ah -= 0.5;
        ag.e.style.fontSize = ah + "px";
      }
    }
    X.textContent = getTextContent(cyc.lb1).replace(/[:：]\s*$/, "");
    Z.textContent = getTextContent(cyc.lb3).replace(/[:：]\s*$/, "");
    a1.textContent = getTextContent(cyc.lb2);
    a2.textContent = getTextContent(cyc.lb4);
    a3.textContent = getTextContent(cyc.lb5);
    Y.textContent = getTextContent(cyc.acceptEl);
    a0.textContent = getTextContent(cyc.completeEl);
    a4.textContent =
      getTextContent(cyc.diffEl) +
      "\x20" +
      getTextContent(cyc.box.querySelector(".lt-c-diff-note"));
    a6.textContent =
      getTextContent(cyc.prizeLvEl) +
      "\x20" +
      getTextContent(cyc.box.querySelector(".lt-c-lv-note"));
    a5.textContent = "";
    for (let ai of cyc.targetEl.children) {
      let vDongElement = l("div", "nvm-v-dong");
      [...ai.children].forEach((item) => {
        let al = l("span", item.className, item.textContent);
        al.addEventListener("click", () => item.click());
        vDongElement.append(al);
      });
      a5.append(vDongElement);
    }
    let map = getTextContent(cyc.prizeTextEl)
      .split(",")
      .map((item) => /^\s*(.*?)\s+(\d+)\s*$/.exec(item))
      .filter(Boolean);
    a7.forEach((item, index) => {
      item.ten.textContent = map[index] ? map[index][1] : "";
      item.tri.textContent = map[index] ? map[index][2] : "";
    });
    vLuoiElement.textContent = "";
    [...cyc.prizeEl.children]
      .slice(0, 5)
      .forEach((item, index) => buildChon(vLuoiElement, item, index * 70, 0));
    a9.textContent = getTextContent(cyc.appendEl);
    nut.datTat(cyc.easierBtn.disabled);
    nut2.datTat(cyc.richerBtn.disabled);
    if (!win.mo) {
      win.hien();
    }
  }
  let ae = false;
  new MutationObserver(() => {
    if (!ae) {
      ae = true;
      queueMicrotask(() => {
        ae = false;
        buildVDong();
      });
    }
  }).observe(cyc.box, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ["class", "disabled"],
  });
  buildVDong();
}
function buildPopMask(q, popups) {
  let u = 0,
    v = popups.tip.bind(popups);
  popups.tip = (Q, ...X) => {
    u = Q;
    v(Q, ...X);
  };
  let nopLuoi = null,
    G = () => {
      if (nopLuoi) {
        nopLuoi.huy();
        nopLuoi = null;
      }
    },
    I = popups.mount.bind(popups);
  popups.mount = (Q) => {
    G();
    I(Q);
    Q.style.display = "none";
    if (Q.classList.contains("lt-pop-mask")) {
      nopLuoi = K(Q, u);
    } else {
      if (Q.classList.contains("lt-submit-item")) {
        nopLuoi = buildNopLuoi(Q);
      }
    }
  };
  let J = popups.close.bind(popups);
  popups.close = () => {
    G();
    J();
  };
  function K(Q, X) {
    let lines = [{ text: getTextContent(Q.querySelector(".lt-tip-text")) }],
      textContent = getTextContent(Q.querySelector(".lt-tip-warn"));
    if (textContent) {
      lines.push({ text: textContent, do: true });
    }
    let element = Q.querySelector(".lt-tip-ok") || Q.querySelector(".lt-tip-shop"),
      element2 = Q.querySelector(".lt-tip-cancel");
    return buildChe({
      tieu: X === VALUE_1 ? "Điều chỉnh phần thưởng" : "Điều chỉnh độ khó",
      lines: lines,
      nuts: [
        { chu: getTextContent(element), onBam: () => element.click() },
        { chu: getTextContent(element2), onBam: () => element2.click() },
      ],
      onDong: () => element2.click(),
    });
  }
  function buildNopGhi(Q, X) {
    let win = getWin({
      tieuDe: getTextContent(Q.querySelector(".lt-submit-title")),
      x: 385,
      y: 203,
      w: 510,
      h: 340,
      tieuDeW: 385,
      hoaVan: false,
      ten: "nvm nvm-nop",
      onDong: () => Q.querySelector(".lt-submit-cancel").click(),
    });
    buildBang({ x: 405, y: 252, w: 470, h: 186, vao: win.el });
    win.them(
      m(l("div", "nvm-nop-ghi", getTextContent(Q.querySelector(".lt-submit-note"))), {
        x: 405,
        y: 262,
        w: 470,
      }),
    );
    X(win);
    let map = [".lt-submit-ok", ".lt-submit-info", ".lt-submit-cancel"]
        .map((item) => Q.querySelector(item))
        .filter(Boolean),
      a0 = (map.length === 3, 160),
      a1 = 385 + (510 - (map.length * 150 + (map.length - 1) * 10)) / 2;
    map.forEach((element, index) => {
      let nut = buildNut({
        kieu: "to",
        chu: getTextContent(element),
        x: a1 + index * a0,
        y: 458,
        w: 150,
        onBam: () => element.click(),
        vao: win.el,
      });
      nut.datTat(element.disabled);
      new MutationObserver(() => nut.datTat(element.disabled)).observe(element, {
        attributes: true,
        attributeFilter: ["disabled"],
      });
    });
    win.hien();
    return win;
  }
  function buildNopLuoi(Q) {
    let list = [...Q.querySelectorAll(".lt-submit-face")];
    return buildNopGhi(Q, (Y) => {
      let nopLuoiElement = m(l("div", "nvm-nop-luoi"), { x: 470, y: 297, w: 340, h: 130 });
      list.forEach((item, index) => {
        let chon = buildChon(
          nopLuoiElement,
          item,
          (index % 5) * 70,
          Math.floor(index / 5) * 70,
          () => {
            item.click();
            list.forEach((item2, index) =>
              nopLuoiElement.children[index].classList.toggle("is-chon", item2 === item),
            );
          },
        );
      });
      Y.them(nopLuoiElement);
    });
  }
}
export { U as dung };
