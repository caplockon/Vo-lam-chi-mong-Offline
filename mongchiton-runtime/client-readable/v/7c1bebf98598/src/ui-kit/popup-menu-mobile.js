import {
  A as getWin,
  F as buildNut,
  R as buildHopHoi,
  ea as getArea,
  p as g,
  q as h,
  r as buildChu,
} from "./mobile-window.js";
import "./art-loader.js";
import { a as XAC_NHAN, b as HUY_BO } from "./alert-dialog.js";
import "./window-placement.js";
import "./art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import { A as getHref } from "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
var VALUE_5 = 5,
  VALUE_3 = 3,
  dongCao = 42,
  VALUE_47 = 47,
  h2 = VALUE_3 * VALUE_47 - (VALUE_47 - dongCao),
  y = 275,
  VALUE_194 = 194,
  VALUE_10 = 10;
function et(cssMThanhTuuCss) {
  return new Promise((resolve) => {
    let link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = getHref(cssMThanhTuuCss);
    link.onload = () => resolve(true);
    link.onerror = () => resolve(false);
    document.head.appendChild(link);
  });
}
function F(p, buildSelected) {
  let s = false;
  new MutationObserver(() => {
    if (!s) {
      s = true;
      queueMicrotask(() => {
        s = false;
        buildSelected();
      });
    }
  }).observe(p, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ["class", "disabled", "style"],
  });
}
function u(className, textContent, numbers) {
  return h(g("div", className, textContent), numbers);
}
function buildSo(demElement, cap) {
  demElement.replaceChildren(
    ...String(cap)
      .split(/(\d+)/)
      .filter(Boolean)
      .map((item) => (/^\d+$/.test(item) ? g("span", "cmo-so", item) : item)),
  );
  return demElement;
}
function buildNen(p) {
  let r = (H) => p.querySelector(H),
    win = getWin({
      tieuDe: r(".pb-title").textContent,
      x: 199,
      y: 77,
      w: 870,
      h: 575,
      tieuDeW: 385,
      ten: "cmo",
      onDong: () => r(".pb-close").click(),
    }),
    vao = win.el;
  vao.append(g("div", "cmo-nen"), g("div", "cmo-ke"));
  let [textContent, second] = r(".pb-list-head").textContent.split(/\s{2,}/);
  vao.append(
    u("cmo-dau", textContent, { x: 239, y: 136.5, w: 280 }),
    u("cmo-dau", second || "", { x: 539, y: 136.5, w: 180 }),
  );
  let area = getArea({
    x: 229,
    y: 170,
    w: 500,
    h: 395,
    dongCao: 43,
    khe: 5,
    kieu: "tron",
    vao: vao,
    veDong(H, K, L) {
      L.classList.add("cmo-dong");
      L.classList.toggle("is-chon", H.chon);
      L.append(
        u("cmo-cot cmo-ten", H.ten, { x: 0, w: 300 }),
        buildSo(u("cmo-cot", "", { x: 300, w: 200 }), H.cap),
      );
      L.addEventListener("click", () => H.pc.click());
    },
  });
  area.el.classList.add("cmo-ds");
  vao.append(u("cmo-quy-tac", r(".pb-como-rule-label").textContent, { x: 771, y: 153, w: 236 }));
  let area2 = getArea({
    x: 752,
    y: 195,
    w: 303,
    h: 355,
    dongCao: 1,
    kieu: "tron",
    ds: [],
    vao: vao,
    veDong() {},
  });
  area2.el.classList.add("cmo-loi");
  let element = area2.el.querySelector(".mk-ds-noi"),
    E = r(".pb-como-enter");
  buildNut({
    chu: E.textContent,
    kieu: "nho-vang",
    x: 540,
    y: 582,
    w: 200,
    h: 40,
    vao: vao,
    onBam: () => E.click(),
  });
  function buildSelected() {
    if (p.classList.contains("hidden")) {
      win.an();
      return;
    }
    let H = [...r(".pb-como-list").children].map((item) => ({
      pc: item,
      chon: item.classList.contains("is-selected"),
      ten: item.querySelector(".pb-como-name").textContent,
      cap: (item.querySelector(".pb-como-grade").textContent.match(/\d+/g) || [])
        .map((item) => "Cấp " + item)
        .join(" - "),
    }));
    area.datDs(H, true);
    area.datChon(H.findIndex((item) => item.chon));
    let K = r(".pb-como-info .pb-info-des");
    element.replaceChildren(g("div", "cmo-loi-chu", K ? K.textContent : ""));
    area2.vs.update(element.firstChild.offsetHeight);
    if (!win.mo) {
      win.hien();
    }
  }
  F(p, buildSelected);
  buildSelected();
}
function buildNen2(p) {
  let z = (second) => p.querySelector(second),
    win = getWin({
      tieuDe: z(".pb-title").textContent,
      x: 163,
      y: 147,
      w: 562,
      h: 473,
      tieuDeW: 300,
      ten: "rum",
      onDong: () => z(".pb-close").click(),
    }),
    vao = win.el;
  vao.append(g("div", "rum-nen"));
  let daiDienElement = u("rum-dai-dien", "", { x: 218, y: 211, w: 51, h: 51 });
  vao.append(daiDienElement);
  let record = {};
  for (let [first, second, x, y, w] of [
    ["leader", ".pb-ask-l1", 300, 209, 195],
    ["level", ".pb-ask-l2", 500, 209, 180],
    ["guild", ".pb-ask-l3", 300, 236, 195],
    ["party", ".pb-ask-l4", 500, 236, 180],
  ]) {
    let truongElement = u("rum-truong", "", { x: x, y: y, w: w });
    truongElement.append(g("span", "rum-nhan-tt", z(second).textContent));
    record[first] = truongElement.appendChild(g("span", "rum-gia-tri"));
    vao.append(truongElement);
  }
  let moiElement = vao.appendChild(u("rum-moi", "", { x: 182, y: 293, w: 524 })),
    tenPbElement = vao.appendChild(u("rum-ten-pb", "", { x: 367, y: 338, w: 154 }));
  for (let [first, x, y, w] of [
    ["Cấp", 213, 375, 50],
    ["Số lần", 213, 410, 50],
    ["Trạng thái", 447, 376.5, 75],
    ["Thưởng", 447, 410, 70],
  ]) {
    let chu = buildChu(first, "cmo-nhan");
    h(chu, { x: x, y: y, w: w });
    chu.style.position = "absolute";
    vao.append(chu);
  }
  let giaTriElement = vao.appendChild(u("rum-gia-tri rum-so", "", { x: 264, y: 375, w: 154 })),
    giaTriElement2 = vao.appendChild(u("rum-gia-tri rum-so", "", { x: 264, y: 410, w: 154 })),
    list = [];
  for (let index = 0; index < VALUE_5; index++) {
    list.push(vao.appendChild(u("rum-sao", "", { x: 527 + index * 30.75, y: 411.7 })));
  }
  let kieuElement = g("button", "rum-kieu");
  kieuElement.type = "button";
  h(kieuElement, { x: 528, y: 375, w: 147, h: 30 });
  let kieuChuElement = kieuElement.appendChild(g("span", "rum-kieu-chu"));
  kieuElement.append(g("i", "rum-mui"));
  let menuElement = h(g("div", "rum-menu hidden"), { x: 528, y: 407, w: 147 });
  for (let aw of p.querySelectorAll(".pb-ask-mode-menu .pb-mode-item")) {
    let menuDongElement = menuElement.appendChild(g("button", "rum-menu-dong", aw.textContent));
    menuDongElement.type = "button";
    menuDongElement.addEventListener("click", () => {
      aw.click();
      menuElement.classList.add("hidden");
    });
  }
  kieuElement.addEventListener("click", () => menuElement.classList.toggle("hidden"));
  vao.append(kieuElement, menuElement);
  vao.appendChild(u("rum-hoi", z(".pb-ask-question").textContent, { x: 241, y: 478, w: 250 }));
  let aa = z(".pb-ask-count-label").textContent.replace("：", ":\x20"),
    demElement = vao.appendChild(u("rum-dem", "", { x: 583, y: 478, w: 120 })),
    nut = buildNut({
      chu: z(".pb-ask-agree").textContent,
      kieu: "vang",
      x: 270,
      y: 535,
      w: 150,
      h: 65,
      vao: vao,
      onBam: () => z(".pb-ask-agree").click(),
    });
  buildNut({
    chu: z(".pb-ask-refuse").textContent,
    kieu: "to",
    x: 460,
    y: 535,
    w: 150,
    h: 65,
    vao: vao,
    onBam: () => z(".pb-ask-refuse").click(),
  });
  let doiElement = g("div", "rum-doi");
  doiElement.style.height = y + h2 + VALUE_10 - VALUE_194 + "px";
  vao.append(doiElement, g("div", "rum-doi-tieu-de"));
  let chu = buildChu(p.querySelector(".pb-ask-side .pb-title").textContent, "tieu-de");
  vao.append(h(chu, { x: 830, y: 177, w: 268 }));
  chu.classList.add("rum-doi-chu");
  let list2 = [
    [747, 140],
    [887, 50],
    [937, 110],
    [1047, 100],
  ];
  z(".pb-ask-list-head")
    .textContent.split(/\s{2,}/)
    .forEach((textContent, index) =>
      vao.append(u("rum-dau", textContent, { x: list2[index][0], y: 238.5, w: list2[index][1] })),
    );
  let area = getArea({
    x: 747,
    y: y,
    w: 410,
    h: h2,
    dongCao: dongCao,
    khe: VALUE_47 - dongCao,
    kieu: "tron",
    rong: 400,
    vao: vao,
    thanh: { x: 385, y: 0, h: h2 },
    veDong(ay, az, aA) {
      aA.classList.add("rum-dong");
      ay.forEach((item, index) =>
        aA.append(
          u("rum-c rum-c" + (index + 1), item.chu, {
            x: list2[index][0] - 747,
            w: list2[index][1],
          }),
        ),
      );
      if (ay[3].st) {
        aA.lastChild.classList.add("rum-st" + ay[3].st);
      }
    },
  });
  area.el.classList.add("rum-ds");
  let text = "",
    firstChild = null;
  function buildTat() {
    if (p.classList.contains("hidden")) {
      text = "";
      firstChild = null;
      win.an();
      menuElement.classList.add("hidden");
      return;
    }
    daiDienElement.style.backgroundImage = z(".pb-ask-head").style.backgroundImage;
    for (let key of Object.keys(record)) {
      record[key].textContent = z(".pb-ask-" + key).textContent;
    }
    let firstChild2 = z(".pb-ask-invite").firstChild;
    if (firstChild2 !== firstChild) {
      firstChild = firstChild2;
      text = "";
    }
    let textContent = z(".pb-ask-invite").textContent;
    moiElement.textContent = textContent;
    tenPbElement.textContent = (/【(.*)】/.exec(textContent) || ["", ""])[1];
    let aA = [...z(".pb-ask-info").children].map((item) => item.textContent);
    giaTriElement.textContent = aA[0] || "";
    giaTriElement2.textContent = aA[1] || "";
    let count = ((aA[2] || "").match(/★/g) || []).length;
    list.forEach((item, index) => item.classList.toggle("is-tat", index >= count));
    kieuChuElement.textContent = z(".pb-ask-mode-value").textContent;
    kieuElement.disabled = z(".pb-ask-mode-btn").disabled;
    buildSo(demElement, aa + z(".pb-ask-count").textContent);
    nut.datTat(z(".pb-ask-agree").disabled);
    let aC = [...p.querySelectorAll(".pb-ask-row")].map((item) => {
        let match = /pb-ask-st(\d+)/.exec(item.querySelector(".pb-ask-c4").className);
        return [
          item.querySelector(".pb-ask-c1").textContent,
          item.querySelector(".pb-ask-c2").textContent.replace(/cấp$/, ""),
          item.querySelector(".pb-ask-c3").textContent,
          item.querySelector(".pb-ask-c4").textContent,
        ].map((chu, index) => ({ chu: chu, st: index === 3 && match ? match[1] : "" }));
      }),
      json = JSON.stringify(aC);
    if (json !== text) {
      area.datDs(aC, text !== "");
      text = json;
    }
    if (!win.mo) {
      menuElement.classList.add("hidden");
      win.hien();
    }
  }
  F(p, buildTat);
  buildTat();
}
async function buildAn(p) {
  await et("css/m/como.css");
  let r = (w, x) => {
      let element = p.ui.querySelector(w);
      if (element) {
        x(element);
        return;
      }
      let mutationObserver = new MutationObserver(() => {
        let element = p.ui.querySelector(w);
        if (element) {
          mutationObserver.disconnect();
          x(element);
        }
      });
      mutationObserver.observe(p.ui, { childList: true });
    },
    buildAn = (w) => {
      w.classList.add("cmo-an");
      return w;
    };
  r(".pb-como-win", (w) => buildNen(buildAn(w)));
  r(".pb-ask", (w) => buildNen2(buildAn(w)));
  let v = false;
  p.bus.on("instance:como-confirm", (payload) => {
    payload.handled = true;
    if (!v) {
      v = true;
      buildHopHoi({
        chu: payload.lines.join("\x0a"),
        dongY: XAC_NHAN,
        huy: HUY_BO,
        nutDongY: "vang",
      }).then((result) => {
        v = false;
        if (result) {
          payload.go();
        }
      });
    }
  });
}
export { buildAn as dung };
