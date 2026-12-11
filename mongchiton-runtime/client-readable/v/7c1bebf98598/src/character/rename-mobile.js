import { b as d } from "./character-panel-mobile-kit.js";
import { a as buildI, b as buildT } from "./character-details-mobile-kit.js";
import {
  A as getWin,
  F as buildNut,
  G as getTick,
  H as getMoneyBox,
  K as getInput,
  R as buildHopHoi,
} from "../ui-kit/mobile-window.js";
import "./potential-points.js";
import { a as LABELS, b as LABELS2 } from "../items/bag-password-labels.js";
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
function buildDoiTen(u) {
  let record = {};
  u.bus.emit("bagpass:m-noi", record);
  if (!(!record.rename && !record.guildRename)) {
    u.addStyle("css/m/thuoc-tinh.css");
    for (let [other, ten] of [
      [record.rename, "mnv-doi-ten"],
      [record.guildRename, "mnv-doi-ten-bang"],
    ]) {
      if (other) {
        buildTen(other, ten);
      }
    }
  }
}
function buildTen(other, ten) {
  let B = (L) => String(L || "").replace(/[:：]\s*$/, ""),
    C = other.keepBox ? 86 : 0,
    win = getWin({
      tieuDe: other.titleText.textContent,
      x: 418,
      y: 164 - C / 2,
      w: 444,
      h: 371 + C,
      tieuDeW: 327,
      ten: ten,
      onDong: () => other.close(),
    }),
    E = -C / 2;
  buildI(win.el, "doi-ten", 436, 207.75 + E, 408, 223.5);
  let vangElement = buildT(
    win.el,
    other.note.textContent + (other.keepNote ? "\x0a" + other.keepNote.textContent : ""),
    "mnv-vang",
    458,
    214 + E,
    364,
    102,
  );
  vangElement.style.whiteSpace = other.keepNote ? "pre-line" : "normal";
  vangElement.style.textAlign = "justify";
  buildT(win.el, B(LABELS2["当前名称："]), "mnv-ngoc", 490, 351.5 + E, 85, 27);
  let moneyBox = getMoneyBox({ x: 575, y: 350 + E, w: 215, h: 30, giua: true, vao: win.el });
  moneyBox.el.classList.add("mnv-ten-hien");
  buildT(win.el, B(LABELS2["新名称："]), "mnv-ngoc", 490, 391.5 + E, 85, 27);
  let input = getInput({ x: 575, y: 390 + E, w: 215, h: 30, khe: { y: 36 }, vao: win.el });
  input.el.classList.add("mnv-ten-o");
  input.input.addEventListener("keydown", (event) => event.stopPropagation());
  let tick = other.keepBox
    ? getTick({
        chu: LABELS.tick,
        x: 470,
        y: 462 + E,
        khe: { y: 50 },
        vao: win.el,
        onDoi: (keep) => other.setKeep(keep),
      })
    : null;
  if (tick) {
    tick.el.classList.add("mnv-giu-ten");
  }
  buildNut({
    kieu: "to",
    chu: LABELS2["确定"],
    x: 435,
    y: 450 + C + E,
    vao: win.el,
    onBam: () => {
      if (input.giaTri === "") {
        buildHopHoi({ tieuDe: LABELS2["提示"], chu: LABELS2["新名称不可为空！"], huy: null });
        return;
      }
      other.input.value = input.giaTri;
      other.submit();
    },
  });
  buildNut({
    kieu: "to",
    chu: LABELS2["取消"],
    x: 645,
    y: 450 + C + E,
    vao: win.el,
    onBam: () => other.close(),
  });
  let buildVang = () => moneyBox.datChu(other.current.textContent || "");
  d(other, "setName", buildVang);
  function buildAn() {
    let visible = other.visible;
    other.root.classList.toggle("mnv-an", visible);
    if (visible && !win.mo) {
      input.datGiaTri(other.input.value);
      if (tick) {
        tick.datBat(other.keep);
      }
      buildVang();
      win.hien();
    } else {
      if (!visible && win.mo) {
        other.input.value = input.giaTri;
        win.an();
      }
    }
  }
  new MutationObserver(buildAn).observe(other.root, {
    attributes: true,
    attributeFilter: ["class"],
  });
  buildAn();
}
export { buildDoiTen as dung };
