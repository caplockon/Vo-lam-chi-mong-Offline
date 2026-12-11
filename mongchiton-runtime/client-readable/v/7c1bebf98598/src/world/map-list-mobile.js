import {
  A as getWin,
  C as buildBang,
  E as buildMuc,
  F as buildNut,
  G as getTick,
  ea as getArea,
  p as k,
  q as l,
  r as buildChu,
} from "../ui-kit/mobile-window.js";
import "../ui-kit/art-loader.js";
import "../ui-kit/alert-dialog.js";
import "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import { A as getHref } from "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
var NUMBERS = { x: 229, y: 170, w: 500, h: 402, row: 43, gap: 5 },
  NUMBERS2 = { x: 749, y: 212, w: 280, h: 259 },
  NUMBERS3 = { x: 883, y: 497, w: 146, h: 31, row: 36 },
  VALUE_5 = 5;
function Z(cssMThanhTuuCss) {
  return new Promise((resolve) => {
    let link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = getHref(cssMThanhTuuCss);
    link.onload = () => resolve(true);
    link.onerror = () => resolve(false);
    document.head.appendChild(link);
  });
}
function F(textContent, x, y, w) {
  let chu = buildChu(textContent, "nhan");
  l(chu, { x: x, y: y, w: w });
  chu.style.position = "absolute";
  return chu;
}
function buildCot(p, q, r, v) {
  let w = k("span", "pbm-cot " + q, p);
  w.style.left = r + "px";
  w.style.width = v + "px";
  return w;
}
function buildSelected(p) {
  let element = p.querySelector(".pb-col-name"),
    element2 = element.querySelector("span");
  return {
    pc: p,
    chon: p.classList.contains("is-selected"),
    ten: element.firstChild ? element.firstChild.textContent : "",
    tag: element2 ? element2.textContent : "",
    mauTag: element2 ? element2.style.color : "",
    cap: p.querySelector(".pb-col-level").textContent.replace(/cấp$/, ""),
    nhom: p.querySelector(".pb-col-team").textContent,
    lan: p.querySelector(".pb-col-count").textContent.replace(/lần$/, ""),
  };
}
function O(popVeil, q, buildOff) {
  let v = false;
  new MutationObserver(() => {
    if (!v) {
      v = true;
      queueMicrotask(() => {
        v = false;
        buildOff();
      });
    }
  }).observe(popVeil, q);
}
function buildNen(q, popVeil) {
  let B = (af) => popVeil.querySelector(af),
    win = getWin({
      tieuDe: "Truyền tống phó bản",
      x: 199,
      y: 77,
      w: 870,
      h: 575,
      tieuDeW: 385,
      ten: "pbm",
      onDong: () => B(".pb-close").click(),
    }),
    vao = win.el;
  buildBang({ x: 219, y: 122, w: 830, h: 510, vao: vao });
  vao.append(k("div", "pbm-nen"));
  for (let [first, x, w] of [
    ["Tên", 239, 180],
    ["Cấp", 439, 80],
    ["Nhóm", 558.5, 41],
    ["Số lần", 658.5, 41],
  ]) {
    let dauElement = k("div", "pbm-dau", first);
    l(dauElement, { x: x, y: 136.5, w: w });
    vao.append(dauElement);
  }
  let area = getArea({
    x: NUMBERS.x,
    y: NUMBERS.y,
    w: NUMBERS.w,
    h: NUMBERS.h,
    dongCao: NUMBERS.row,
    khe: NUMBERS.gap,
    kieu: "tron",
    vao: vao,
    veDong(aj, ak, al) {
      al.classList.add("pbm-dong");
      al.classList.toggle("is-chon", aj.chon);
      let cot = buildCot(aj.ten, "pbm-ten", 10, 90),
        cot2 = buildCot(aj.tag, "pbm-tag", 100, 100);
      if (aj.mauTag && !aj.chon) {
        cot2.style.color = aj.mauTag;
      }
      al.append(
        cot,
        cot2,
        buildCot(aj.cap, "pbm-so", 200, 100),
        buildCot(aj.nhom, "pbm-nhom", 300, 100),
        buildCot(aj.lan, "pbm-so", 400, 100),
      );
      al.addEventListener("click", () => aj.pc.click());
    },
  });
  area.el.classList.add("pbm-ds");
  let tick = getTick({
      chu: "",
      x: 229,
      y: 590,
      khe: { x: 40 },
      bat: false,
      onDoi: () => B(".pb-check").click(),
      vao: vao,
    }),
    a0 = F(B(".pb-check-label").textContent, 264, 592.5, 300);
  a0.addEventListener("click", () => tick.el.click());
  vao.append(a0);
  let nut = buildNut({
    chu: B(".pb-rank-btn").textContent,
    kieu: "nho",
    x: 599,
    y: 582,
    w: 130,
    h: 40,
    vao: vao,
    khe: { x: 20 },
    onBam: () => B(".pb-rank-btn").click(),
  });
  vao.append(l(k("div", "pbm-do-kho", "Độ khó phó bản"), { x: 838, y: 137, w: 103 }));
  let list = [];
  for (let index = 0; index < VALUE_5; index++) {
    let saoElement = k("span", "pbm-sao");
    saoElement.style.left = 821 + index * 29 + "px";
    list.push(saoElement);
    vao.append(saoElement);
  }
  let area2 = getArea({
    x: NUMBERS2.x,
    y: NUMBERS2.y,
    w: NUMBERS2.w,
    h: NUMBERS2.h,
    dongCao: 1,
    kieu: "tron",
    ds: [],
    vao: vao,
    veDong() {},
  });
  area2.el.classList.add("pbm-info");
  let element = area2.el.querySelector(".mk-ds-noi"),
    buildTat = () => {
      let count = (B(".pb-stars").textContent.match(/★/g) || []).length;
      list.forEach((item, index) => item.classList.toggle("is-tat", index >= count));
      element.textContent = "";
      let list2 = [...popVeil.querySelectorAll(".pb-info-reward")],
        an = B(".pb-info-des"),
        noiElement = k("div", "pbm-noi");
      if (list2.length || an) {
        let muc = buildMuc({ chu: "Thưởng qua ải", x: 0, y: 0, w: 245 });
        muc.el.style.position = "relative";
        noiElement.append(muc.el);
        for (let ar of list2) {
          let element = ar.querySelector(".pb-link"),
            thuongElement = k("div", "pbm-thuong"),
            linkElement = k("button", "pbm-link", element.textContent);
          linkElement.type = "button";
          linkElement.dataset.vlTap = "1";
          linkElement.addEventListener("click", (event) =>
            element.dispatchEvent(
              new MouseEvent("click", {
                bubbles: true,
                clientX: event.clientX,
                clientY: event.clientY,
              }),
            ),
          );
          thuongElement.append(
            linkElement,
            k(
              "span",
              "pbm-so-luong",
              ar.textContent.slice(element.textContent.length).replace("×", "x"),
            ),
          );
          noiElement.append(thuongElement);
        }
        let muc2 = buildMuc({ chu: "Hướng dẫn", x: 0, y: 0, w: 245 });
        muc2.el.style.position = "relative";
        muc2.el.style.marginTop = "6px";
        noiElement.append(muc2.el, k("div", "pbm-des", an ? an.textContent : ""));
      }
      element.append(noiElement);
      area2.vs.update(noiElement.offsetHeight);
    };
  vao.append(F("Trạng thái", 747, 547, 146));
  let oElement = k("button", "pbm-o");
  oElement.type = "button";
  l(oElement, { x: 747, y: 579, w: 146, h: 31 });
  let oChuElement = k("span", "pbm-o-chu", "");
  oElement.append(oChuElement, k("i", "pbm-o-mui"));
  vao.append(oElement);
  let menuElement = k("div", "pbm-menu hidden");
  l(menuElement, { x: 747, y: 612, w: 146, h: 76 });
  [...popVeil.querySelectorAll(".pb-mode-item")].map((item, index) => {
    let menuDongElement = k("button", "pbm-menu-dong", item.textContent);
    menuDongElement.type = "button";
    menuDongElement.style.top = index * 36 + 3 + "px";
    menuDongElement.addEventListener("click", () => {
      item.click();
      menuElement.classList.add("hidden");
    });
    menuElement.append(menuDongElement);
    return menuDongElement;
  });
  vao.append(menuElement);
  oElement.addEventListener("click", () => {
    ad();
    menuElement.classList.toggle("hidden");
  });
  let nut2 = buildNut({
    chu: B(".pb-enter-btn").textContent,
    kieu: "vang",
    x: 898,
    y: 547,
    w: 131,
    h: 65,
    vao: vao,
    onBam: () => B(".pb-enter-btn").click(),
  });
  vao.append(F("Độ khó", 749, NUMBERS3.y + 4, 120));
  let oElement2 = k("button", "pbm-o pbm-muc-o");
  oElement2.type = "button";
  l(oElement2, { x: NUMBERS3.x, y: NUMBERS3.y, w: NUMBERS3.w, h: NUMBERS3.h });
  let oChuElement2 = k("span", "pbm-o-chu", "");
  oElement2.append(oChuElement2, k("i", "pbm-o-mui"));
  vao.append(oElement2);
  let menuElement2 = k("div", "pbm-menu pbm-muc-menu hidden");
  vao.append(menuElement2);
  let ad = () => {
    menuElement2.classList.add("hidden");
    let al = B(".pb-muc-menu");
    if (al && !al.classList.contains("hidden")) {
      B(".pb-muc-btn").click();
    }
  };
  oElement2.addEventListener("click", () => {
    if (!menuElement2.classList.contains("hidden")) {
      ad();
      return;
    }
    menuElement.classList.add("hidden");
    if (B(".pb-muc-menu").classList.contains("hidden")) {
      B(".pb-muc-btn").click();
    }
    let list = [...popVeil.querySelectorAll(".pb-muc-item")],
      float =
        parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--mk-hit")) || 40,
      row = Math.max(NUMBERS3.row, Math.ceil(float * 0.85));
    menuElement2.style.setProperty("--pbm-buoc", row + "px");
    menuElement2.replaceChildren(
      ...list.map((item, index) => {
        let lockedElement = item.classList.contains("is-locked"),
          as = k(
            "button",
            "pbm-menu-dong pbm-muc-dong" + (lockedElement ? " is-khoa" : ""),
            lockedElement ? item.textContent + " · cấp " + item.dataset.minLevel : item.textContent,
          );
        as.type = "button";
        as.style.top = index * row + 3 + (row - NUMBERS3.row) / 2 + "px";
        as.addEventListener("click", () => {
          item.click();
          if (!lockedElement) {
            menuElement2.classList.add("hidden");
          }
        });
        return as;
      }),
    );
    let h = list.length * row + 4;
    l(menuElement2, { x: NUMBERS3.x, y: NUMBERS3.y - h - 2, w: NUMBERS3.w, h: h });
    menuElement2.classList.remove("hidden");
  });
  function buildOn() {
    if (!!popVeil.classList.contains("hidden")) {
      win.an();
      menuElement.classList.add("hidden");
      menuElement2.classList.add("hidden");
      return;
    }
    let al = [...B(".pb-list").children].map(buildSelected);
    area.datDs(al, true);
    area.datChon(al.findIndex((item) => item.chon));
    tick.datBat(B(".pb-check").classList.contains("is-on"));
    nut.datTat(B(".pb-rank-btn").disabled || B(".pb-rank-btn").classList.contains("is-disabled"));
    oChuElement.textContent = B(".pb-mode-value").textContent;
    oChuElement2.textContent = B(".pb-muc-value").textContent;
    if (B(".pb-muc-menu").classList.contains("hidden")) {
      menuElement2.classList.add("hidden");
    }
    nut2.datTat(B(".pb-enter-btn").disabled);
    buildTat();
    if (!win.mo) {
      menuElement.classList.add("hidden");
      win.hien();
    }
  }
  O(
    popVeil,
    {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["class", "disabled"],
    },
    buildOn,
  );
  buildOn();
}
function buildNen2(p, popVeil) {
  let v = (E) => popVeil.querySelector(E),
    win = getWin({
      tieuDe: "Phó bản lệnh",
      x: 386,
      y: 212,
      w: 530,
      h: 364,
      tieuDeW: 309,
      ten: "plm",
      onDong: () => v(".pb-close").click(),
    }),
    vao = win.el;
  vao.append(k("div", "plm-nen"));
  let doElement = k("div", "plm-do");
  l(doElement, { x: 440, y: 276, w: 422 });
  let vangElement = k("div", "plm-vang");
  l(vangElement, { x: 456, y: 343, w: 390 });
  vao.append(doElement, vangElement);
  buildNut({
    chu: v(".pb-lenh-ok").textContent,
    kieu: "vang",
    x: 551,
    y: 491,
    w: 200,
    h: 65,
    vao: vao,
    onBam: () => v(".pb-lenh-ok").click(),
  });
  function buildOff() {
    if (!!popVeil.classList.contains("hidden")) {
      win.an();
      return;
    }
    let textContent = v(".pb-lenh-head").textContent,
      index = textContent.indexOf("Lần này");
    doElement.textContent = index > 0 ? textContent.slice(0, index).trim() : textContent;
    vangElement.textContent = [
      index > 0 ? textContent.slice(index).trim() : "",
      v(".pb-lenh-note").textContent,
      v(".pb-lenh-ask").textContent,
    ]
      .filter(Boolean)
      .join("\x20");
    if (!win.mo) {
      win.hien();
    }
  }
  O(
    popVeil,
    {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["class"],
    },
    buildOff,
  );
  buildOff();
}
var LABELS = {
    text: ".pb-revive-text > div",
    tip: ".pb-revive-tip",
    item: ".pb-revive-item",
    here: ".pb-revive-here",
    town: ".pb-revive-town",
  },
  LABELS2 = {
    text: ".pk-rv-text > div",
    tip: ".pk-rv-tip",
    item: ".pk-rv-item",
    here: ".pk-rv-here",
    town: ".pk-rv-town",
    close: ".pk-rv-close",
  };
function buildChe(p, popVeil, labels) {
  let w = (U) => popVeil.querySelector(U),
    win = getWin({
      tieuDe: "Hồi sinh",
      x: 450,
      y: 190,
      w: 380,
      h: 340,
      tieuDeW: 202,
      dong: !!labels.close,
      ten: labels.close ? "hsm hsm-pk" : "hsm hsm-pb",
      onDong: labels.close ? () => w(labels.close).click() : undefined,
    }),
    vao = win.el;
  vao.prepend(k("div", "mk-che"));
  let itemElement = k("div", "hsm-item");
  l(itemElement, { x: 590, y: 245, w: 100, h: 60 });
  let loiElement = k("div", "hsm-loi");
  l(loiElement, { x: 480, y: 318, w: 320 });
  let tipElement = k("div", "hsm-tip");
  l(tipElement, { x: 480, y: 425, w: 320 });
  vao.append(itemElement, loiElement, tipElement);
  let nut = buildNut({
      chu: w(labels.here).textContent,
      kieu: "nho-vang",
      x: 470,
      y: 462,
      w: 160,
      h: 40,
      vao: vao,
      khe: { x: 10 },
      onBam: () => w(labels.here).click(),
    }),
    nut2 = buildNut({
      chu: w(labels.town).textContent,
      kieu: "nho",
      x: 650,
      y: 462,
      w: 160,
      h: 40,
      vao: vao,
      khe: { x: 10 },
      onBam: () => w(labels.town).click(),
    });
  function buildOff() {
    if (popVeil.classList.contains("hidden")) {
      win.an();
      return;
    }
    loiElement.replaceChildren(
      ...[...popVeil.querySelectorAll(labels.text)].map((item) => k("div", "", item.textContent)),
    );
    tipElement.textContent = w(labels.tip).textContent;
    let U = w(labels.item);
    itemElement.style.backgroundImage =
      U.tagName === "IMG" ? 'url("' + U.src + "\x22)" : getComputedStyle(U).backgroundImage;
    itemElement.classList.toggle("is-off", U.classList.contains("is-off"));
    itemElement.classList.toggle("hidden", U.classList.contains("hidden"));
    nut.classList.toggle("hidden", w(labels.here).classList.contains("hidden"));
    nut.datTat(w(labels.here).disabled);
    nut2.datChu(w(labels.town).textContent);
    if (!win.mo) {
      win.hien();
    }
  }
  O(
    popVeil,
    {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["class", "disabled", "src"],
    },
    buildOff,
  );
  buildOff();
}
async function buildPopVeil(p) {
  await Z("css/m/bando.css");
  let q = (v, w) => {
      let element = p.ui.querySelector(v);
      if (element) {
        w(element);
        return;
      }
      let mutationObserver = new MutationObserver(() => {
        let element = p.ui.querySelector(v);
        if (element) {
          mutationObserver.disconnect();
          w(element);
        }
      });
      mutationObserver.observe(p.ui, { childList: true });
    },
    buildPopVeil = (v) => {
      v.style.display = "none";
      if (v.parentElement && v.parentElement.classList.contains("vl-pop-veil")) {
        v.parentElement.style.display = "none";
      }
      return v;
    };
  q(".pb-list-win", (v) => buildNen(p, buildPopVeil(v)));
  q(".pb-lenh", (v) => buildNen2(p, buildPopVeil(v)));
  q(".pb-revive", (v) => buildChe(p, buildPopVeil(v), LABELS));
  q(".pk-revive", (v) => buildChe(p, buildPopVeil(v), LABELS2));
}
export { buildPopVeil as dung };
