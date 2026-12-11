import {
  a as buildI,
  b as buildT,
  c as buildSlab,
  e as j,
  f as k,
  g as buildAn,
} from "./equipment-popup-mobile-kit.js";
import "../activities/activity-mobile-kit.js";
import {
  A as getWin,
  F as buildNut,
  Q as buildLopThucDon,
  T as buildThanh,
  p as s,
  q as t,
  u as getBuff,
} from "../ui-kit/mobile-window.js";
import { d as v } from "./upgrade-progress.js";
import "../activities/activity-readers.js";
import "../activities/activity-packets.js";
import "../rewards/welfare-art.js";
import "../items/item-descriptions.js";
import "./equipment-attributes.js";
import "../ui-kit/item-icon-url.js";
import "../ui-kit/item-icon.js";
import "../rewards/reward-text.js";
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
var U = "QianchuiBailianPanel#宝剑锋从磨砺出，梅花香自苦寒来";
function H(w) {
  w.bus.on("twitchgift:hammer", (payload) => buildChuy(w, payload));
}
function buildChuy(z, payload) {
  z.addStyle("css/m/ttb.css");
  let K = payload.env.t,
    win = getWin({
      tieuDe: K("#千锤百炼"),
      x: 53,
      y: 77,
      w: 518,
      h: 592,
      tieuDeW: 300,
      ten: "ttb-chuy",
      onDong: () => payload.win.close(),
    }),
    vao = win.el;
  buildI(vao, "chuy-nen", 73, 116, 478, 468);
  let trangElement = buildT(
    vao,
    v(K(U))
      .map((item) => item.text)
      .join(""),
    "ttb-trang ttb-giua ttb-slab",
    83,
    144,
    458,
    75,
  );
  payload.movie.node.classList.add("ttb-bua");
  t(payload.movie.node, { x: 188 - 87.5, y: 361 - 92.5 });
  vao.append(payload.movie.node);
  let X = k(vao, 158, 315),
    nut = buildNut({
      kieu: "nho",
      x: 124,
      y: 398,
      w: 126,
      h: 40,
      khe: { y: 20 },
      vao: vao,
      onBam: () => payload.onPut(),
    }),
    a0 = (ab) =>
      String(ab || "")
        .replace(/[:：]\s*$/, "")
        .trim();
  buildT(vao, K("#选择锻造项"), "ttb-nhan", 301.5, 261, 94, 27);
  buildT(vao, K("#选择锻造锤"), "ttb-nhan", 301.5, 295, 94, 27);
  let camElement = buildT(vao, "", "ttb-cam ttb-giua ttb-nho ttb-cat", 400.5, 261, 100, 27),
    camElement2 = buildT(vao, "", "ttb-cam ttb-giua ttb-nho ttb-cat", 400.5, 295, 100, 27);
  buildI(vao, "mui", 502.5, 269.5, 20, 10);
  buildI(vao, "mui", 502.5, 303.5, 20, 10);
  let buildOChon = (y, hammerBtn, hammerList, ae) => {
    let neo = t(s("button", "ttb-o-chon"), { x: 400.5, y: y, w: 130, h: 30 });
    neo.type = "button";
    getBuff(neo, 130, 30, { y: 4 });
    neo.addEventListener("click", () => {
      if (hammerBtn.disabled) {
        return;
      }
      let list = [...hammerList.querySelectorAll("button")];
      buildLopThucDon({
        neo: neo,
        ds: list.map((item) => ({ chu: item.textContent, onBam: () => item.click() })),
        chon: list.findIndex((item) => item.textContent === ae()),
      });
    });
    vao.append(neo);
    return neo;
  };
  buildOChon(259.5, payload.opBtn, payload.list, () => camElement.textContent);
  buildOChon(293.5, payload.hammerBtn, payload.hammerList, () => camElement2.textContent);
  let a4 = k(vao, 385.5, 339),
    ngocElement = buildT(vao, "", "ttb-ngoc ttb-giua ttb-cat", 328.5, 404, 174, 27);
  buildT(vao, a0(K("#锻造成功几率：")), "ttb-ngoc", 302.5, 438, 105, 27);
  let thanh = buildThanh({ x: 417.5, y: 447, w: 112, h: 8, chu: "phan-tram", vao: vao }),
    slab = buildSlab(vao, "ttb-vang ttb-giua", 83, 503, 458, 54),
    nut2 = buildNut({
      kieu: "to",
      chu: "Đúc tạo",
      x: 103,
      y: 594,
      vao: vao,
      onBam: () => payload.onForge(),
    }),
    nut3 = buildNut({ kieu: "to", x: 323, y: 594, vao: vao, onBam: () => payload.onAuto() });
  function buildSelected() {
    let ab = payload.env.items();
    nut.datChu(payload.putBtn.textContent);
    let slot = payload.equip && payload.shown && ab ? ab.store.slots.get(payload.equip.slot) : null;
    X.dat(slot ? ab.def(slot.id) : undefined, slot);
    camElement.textContent = payload.opLabel.textContent;
    camElement2.textContent = payload.hammerLabel.textContent;
    let ad = ab ? ab.def(payload.hammer) : undefined,
      count = ab && payload.hammer > 0 ? ab.store.countOf(payload.hammer) : 0;
    a4.dat(ad, ad ? { count: count, quality: 1 } : null, count <= 0);
    ngocElement.textContent = payload.nameText.textContent;
    let element = payload.rate.node.querySelector(".tg-bar-num");
    thanh.datGiaTri(parseInt(element ? element.textContent : "0", 10) || 0, 100);
    slab.noi.textContent = payload.help.textContent.replace(/\s+/g, "\x20");
    slab.capNhat(true);
    nut2.datTat(payload.forgeBtn.disabled);
    nut3.datChu(payload.autoBtn.textContent);
    nut3.datTat(payload.autoBtn.disabled);
    nut.datTat(false);
  }
  buildAn(payload.win.root, () => payload.visible, win, buildSelected);
  j(payload.win.root, buildSelected);
}
export { H as dung };
