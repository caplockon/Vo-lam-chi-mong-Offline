import { a as getCuon, b as e } from "../quest-list-mobile-kit.js";
import "../quest-window-mobile-kit.js";
import {
  ba as getHead,
  p,
  q as s,
  t as buildAn,
  u as getBuff,
  z as buildFrame,
} from "../../ui-kit/mobile-window.js";
import "../escort-window.js";
import "../assassin-quest.js";
import "../quest-tracker-art.js";
import "../quest-dialog-text.js";
import "../daily-quest-labels.js";
import { qb as az } from "../escort-labels.js";
import { d as aO } from "../../ui-kit/item-tooltip-bindings.js";
import "../../ui-kit/art-button.js";
import "../../ui-kit/ui-scale.js";
import "../../ui-kit/title-tooltip.js";
import "../../ui-kit/tooltip-placement.js";
import "../../ui-kit/art-loader.js";
import "../../ui-kit/alert-dialog.js";
import { i as aQ } from "../../ui-kit/window-placement.js";
import "../../ui-kit/art-cache.js";
import "../../core/browser-support.js";
import "../../core/event-bus.js";
import { A as getHref, x as getSrc } from "../../core/environment.js";
import "../../core/resource-decryption.js";
import "../../core/export-namespace.js";
var LABELS = ["self", "guild", "upgrade"];
var NUMBERS = [330, 330, 184];
var promise = null;
function ae() {
  if (!promise) {
    promise = new Promise((resolve) => {
      let link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = getHref("css/m/van-tieu.css");
      link.onload = () => resolve(true);
      link.onerror = () => resolve(false);
      document.head.appendChild(link);
    });
  }
  return promise;
}
var _ = (aT) => String(aT).replace(/[:：\s]+$/, "");
var q = (aT) => az(aT);
var iconPath = (good) =>
  good.icon > 0 ? getSrc("/res/data/ico_jpg/icon_" + Math.floor(good.icon) + ".jpg") : "";
function getDem(paneElement, text, aV, x, y, w, h) {
  let b0 = s(p("div", "vtm-t " + (aV || ""), text), { x: x, y: y, w: w, h: h });
  paneElement.append(b0);
  return b0;
}
function buildI(paneElement, aU, x, y, w, h) {
  let aZ = s(p("div", "vtm-i vtm-i-" + aU), { x: x, y: y, w: w, h: h });
  paneElement.append(aZ);
  return aZ;
}
function getVll(paneElement, aU, aV, aW, y, w) {
  return getDem(paneElement, aU, "vtm-giua " + (aV || ""), aW - w / 2, y, w, 27);
}
function buildO(paneElement, x, y, w, h, aY, aZ, b0 = "") {
  let b1 = s(p("div", "vtm-o " + b0), { x: x, y: y, w: w, h: h }),
    oNhanElement = p("span", "vtm-o-nhan", aY),
    oSoElement = p("span", "vtm-o-so", aZ == null ? "" : String(aZ));
  b1.append(oNhanElement, oSoElement);
  paneElement.append(b1);
  return {
    e: b1,
    l: oNhanElement,
    v: oSoElement,
    dat: (b4) => (oSoElement.textContent = String(b4)),
  };
}
function Nt(mon, good, x, y, onBam) {
  let head = getHead({
    x: x,
    y: y,
    hinh: iconPath(good),
    so: good.count > 1 ? good.count : "",
    nhan: good.name,
    onBam: onBam,
  });
  aO(head.el, () => good);
  mon.append(head.el);
  return head;
}
function se(win) {
  let element = win.el.querySelector(".mk-cs-tieu-de .mk-chu");
  if (element) {
    e(element, 28, 16);
  }
}
function buildChe2(aT, x, y, aW) {
  let frame = buildFrame({ ten: "vtm " + aT, an: true });
  frame.dataset.stack = "modal";
  frame.style.zIndex = "54";
  frame.append(p("div", "mk-che"));
  let closeElement = buildAn(getBuff(p("button", "mk-close"), 80, 80));
  closeElement.type = "button";
  closeElement.setAttribute("aria-label", "Đóng");
  s(closeElement, { x: x, y: y, w: 80, h: 80 });
  let record = {
    el: frame,
    get mo() {
      return !frame.classList.contains("hidden");
    },
    hien() {
      frame.classList.remove("hidden");
      aQ(frame);
    },
    an() {
      if (record.mo) {
        frame.classList.add("hidden");
        if (aW) {
          aW();
        }
      }
    },
    gan(...b0) {
      frame.append(...b0);
      frame.append(closeElement);
    },
  };
  closeElement.addEventListener("click", () => record.an());
  return record;
}
function buildGiaTri(paneElement, aU) {
  let dem = getDem(paneElement, "", "vtm-gia-tri", aU.val.x, aU.val.y, aU.val.w, 27),
    hitElement = s(p("button", "vtm-hit"), aU.hit);
  hitElement.type = "button";
  paneElement.append(hitElement);
  let dsElement = s(p("div", "vtm-ds hidden"), { x: aU.ds.x, y: aU.ds.y, w: aU.ds.w, h: 138 }),
    cuon = getCuon({ x: 0, y: 0, w: aU.ds.w, h: 138 });
  dsElement.append(cuon.el);
  let aZ = () => !dsElement.classList.contains("hidden"),
    dong = () => dsElement.classList.add("hidden");
  hitElement.addEventListener("click", () => {
    dsElement.classList.toggle("hidden");
    if (aZ()) {
      cuon.capNhat();
    }
  });
  return {
    val: dem,
    ds: dsElement,
    dong: dong,
    mo: aZ,
    dat(b1, b2) {
      dong();
      cuon.noi.textContent = "";
      b1.forEach((item, index) => {
        let b5 = p(
          "button",
          "vtm-ds-dong" + (item.dim ? " is-dim" : "") + (index === b2 ? " is-chon" : ""),
          item.label,
        );
        b5.type = "button";
        b5.addEventListener("click", () => {
          dong();
          aU.onChon(index);
        });
        cuon.noi.append(b5);
      });
      dem.textContent = b1[b2] ? b1[b2].label : "";
    },
  };
}
export {
  LABELS,
  NUMBERS,
  Nt,
  _,
  ae,
  buildChe2,
  buildGiaTri,
  buildI,
  buildO,
  getDem,
  getVll,
  q,
  se,
};
