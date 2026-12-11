import { g as buildBo } from "../../character/character-details-mobile-kit.js";
import "../../activities/activity-mobile-kit.js";
import {
  M as buildLopChuGiai,
  T as buildThanh,
  ba as getHead,
  p as a0,
  q as a1,
  t as buildAn,
  u as getBuff,
} from "../../ui-kit/mobile-window.js";
import { c as LABELS, f as a8 } from "../ranking-window.js";
import "../../character/achievement-art.js";
import "../../character/formula-details.js";
import {
  Xa as ad,
  la as VALUE_21,
  ma as VALUE_22,
  na as VALUE_23,
  oa as VALUE_24,
} from "../../mounts/mount-window.js";
import "../../items/bag-window.js";
import "../ranking-equipment.js";
import { c as VALUE_16 } from "../../character/titles.js";
import "../../items/worn-equipment.js";
import { a as Figure } from "../../rendering/avatar-figure.js";
import "../../rendering/avatar-parts.js";
import "../../character/attribute-details.js";
import "../../rendering/canvas-image.js";
import "../../activities/activity-readers.js";
import "../../activities/activity-packets.js";
import "../../rewards/welfare-art.js";
import "../../ui-kit/shared-labels.js";
import "../../ui-kit/dom-helpers.js";
import { d as aq } from "../../ui-kit/progress-bar.js";
import "../../ui-kit/text-fit.js";
import "../../ui-kit/tooltip-close-button.js";
import "../../items/item-store.js";
import {
  g as ar,
  k as buildSlot,
  l as buildFilled,
  m as buildLv,
} from "../../items/item-descriptions.js";
import "../../equipment/equipment-attributes.js";
import { a as iconPath } from "../../ui-kit/item-icon-url.js";
import "../../ui-kit/item-icon.js";
import "../../rewards/reward-text.js";
import { d as ax } from "../../ui-kit/item-tooltip-bindings.js";
import "../../ui-kit/art-button.js";
import "../../ui-kit/rich-text.js";
import "../../ui-kit/ui-scale.js";
import "../../ui-kit/title-tooltip.js";
import "../../core/core-packets.js";
import "../../ui-kit/tooltip-placement.js";
import "../../ui-kit/art-loader.js";
import "../../ui-kit/alert-dialog.js";
import "../../ui-kit/window-placement.js";
import "../../ui-kit/art-cache.js";
import "../../core/browser-support.js";
import "../../core/event-bus.js";
import "../../core/environment.js";
import "../../core/resource-decryption.js";
import "../../rendering/swf-frame-reader.js";
import "../../core/export-namespace.js";
var b = (az) => LABELS["PlayerRankingListCanvas#" + az];
var B = (az) => LABELS["RideRankingListCanvas#" + az];
var map = B("名称悟性")
  .split(/[:：]/)
  .map((item) => item.trim())
  .filter(Boolean);
var VALUE_163 = 163;
var VALUE_41_8 = 41.8;
var h = 38;
var wt = {
  1: [782.5, 159],
  2: [782.5, 231],
  3: [782.5, 303],
  4: [782.5, 375],
  5: [782.5, 447],
  6: [782.5, 519],
  7: [1107.5, 159],
  8: [1107.5, 231],
  9: [1107.5, 303],
  10: [1107.5, 375],
  11: [1107.5, 447],
  12: [1107.5, 519],
  14: [873, 519],
  13: [945, 519],
};
var NUMBERS = [1017, 519];
var Tt = {
  [VALUE_21]: [792, 169],
  [VALUE_22]: [792, 261],
  [VALUE_23]: [1098, 169],
  [VALUE_24]: [1098, 261],
};
function buildI(bgNguoi, aA, x, y, w, h) {
  let aF = a1(a0("div", "mxh-i mxh-i-" + aA), { x: x, y: y, w: w, h: h });
  bgNguoi.append(aF);
  return aF;
}
function buildT(rideDetail, text, aB, x, y, w, h) {
  let aG = a1(a0("div", "mxh-t " + (aB || ""), text), { x: x, y: y, w: w, h: h });
  rideDetail.append(aG);
  return aG;
}
function buildNhom(vao) {
  let nhomElement = a0("div", "mxh-nhom");
  vao.append(nhomElement);
  return nhomElement;
}
function buildNut2(bgNguoi, aA, aB, x, y, w, h, aG, aH) {
  let aI = buildAn(getBuff(a0("button", "mxh-nut mxh-i-" + aA, aB), w, h));
  aI.type = "button";
  a1(aI, { x: x, y: y, w: w, h: h });
  if (aH) {
    aI.classList.add("mxh-nut-trang");
    aI.style.setProperty("--mxh-hl", aH[0]);
    aI.style.setProperty("--mxh-hr", aH[1]);
  }
  aI.addEventListener("click", () => aG());
  bgNguoi.append(aI);
  return aI;
}
function Bt(az) {
  return String(az || "")
    .split(/<br\s*\/?>/i)
    .map((item) =>
      item
        .replace(/<[^>]*>/g, "")
        .replace(/&nbsp;/g, "\x20")
        .trim(),
    )
    .filter(Boolean);
}
var Frame = class {
  constructor(items, aA, bgNguoi, aC) {
    this.items = items;
    this.worn = new Map();
    this.figure = new Figure();
    this.figureBox = a1(a0("div", "mxh-hinh-nv"), { x: 976 - 115 * 1.6, y: 505 - 260 * 1.6 });
    this.figureBox.append(this.figure.node);
    bgNguoi.append(this.figureBox);
    this.cells = new Map();
    let record = { ...wt, [VALUE_16]: NUMBERS };
    for (let [key, [x, y]] of Object.entries(record)) {
      let aI = Number(key);
      if (aI !== VALUE_16) {
        buildI(bgNguoi, "o-" + aI, x, y, 62, 62);
      }
      let view = buildSlot("mxh-o hidden");
      view.root.style.left = x + 1 + "px";
      view.root.style.top = y + 1 + "px";
      bgNguoi.append(view.root);
      let record = { view: view, it: null };
      ax(view.root, () => (record.it ? { id: record.it.id, inst: record.it } : null));
      this.cells.set(aI, record);
    }
    this.counts = [];
    this.bo = buildBo();
    let buff = getBuff(a0("button", "mxh-nut mxh-i-sao"), 58, 57);
    buff.type = "button";
    a1(buff, { x: 1038, y: 159, w: 58, h: 57 });
    buff.addEventListener("click", () => aC(this.bo, this.counts));
    bgNguoi.append(buff);
    this.star = buff;
  }
  hideTip() {
    this.bo.an();
    let az = this.items();
    if (az && az.tooltip) {
      az.tooltip.hide();
    }
  }
  clear() {
    this.worn.clear();
    this.figure.clear();
    this.hideTip();
    this.counts = [];
    this.render();
  }
  set(az) {
    this.worn.clear();
    for (let item of az.items) {
      this.worn.set(item.slot, item);
    }
    this.counts = Array.isArray(az.sets) ? az.sets : [];
    this.render();
    return this.figure.set("mid" + az.body, az.look);
  }
  render() {
    let az = this.items();
    for (let [first, second] of this.cells) {
      let aC = this.worn.get(first) || null,
        def = aC && az ? az.def(aC.id) : undefined;
      second.it = def ? aC : null;
      second.view.root.classList.toggle("hidden", !def);
      let store = az ? az.store : null,
        unfit = !!(
          def &&
          first !== VALUE_16 &&
          store &&
          !ar(def, store.level, store.sex, store.party)
        );
      buildFilled(
        second.view,
        def,
        def ? { count: 1, quality: aC.quality, bind: false, dur: aC.dur, durMax: aC.durMax } : null,
        { unfit: unfit },
      );
      buildLv(second.view, def && first !== VALUE_16 ? aC : null);
    }
  }
};
var RideFrameM = class {
  constructor(items, vao) {
    this.items = items;
    this.mount = null;
    this.gear = new Map();
    for (let [key, [x, y]] of Object.entries(Tt)) {
      buildI(vao, "tc-" + key, x, y, 62, 62);
      let view = buildSlot("mxh-o hidden");
      view.root.style.left = x + 1 + "px";
      view.root.style.top = y + 1 + "px";
      let box = a0("div", "zq-gear-lv hidden"),
        num = a0("span", "zq-gear-lv-num");
      box.append(num);
      view.root.append(box);
      vao.append(view.root);
      let record = { view: view, box: box, num: num, it: null };
      ax(view.root, () => (record.it ? { id: record.it.id, inst: record.it } : null));
      this.gear.set(Number(key), record);
    }
    this.dreamFill = a1(a0("div", "mxh-mong"), { x: 883, y: 307, w: 0, h: 8 });
    let buff = getBuff(a0("button", "mxh-nut"), 197, 23);
    buff.type = "button";
    a1(buff, { x: 877, y: 300, w: 197, h: 23 });
    buff.addEventListener("click", () => {
      let aJ = this.mount ? Bt(ad(this.mount, this.mount)) : [];
      if (aJ.length > 0) {
        buildLopChuGiai({
          neo: buff,
          w: 560,
          dong: aJ.map((chu, index) => ({
            chu: chu,
            mau: index === 0 ? "var(--mk-cam)" : undefined,
          })),
        });
      }
    });
    vao.append(this.dreamFill, buff);
    this.bars = [
      [877, 408.5],
      [1071, 408.5],
      [877, 455],
      [1071, 455],
    ].map(([x, y]) => buildThanh({ x: x, y: y, w: 89, giaTri: 0, toiDa: 100, vao: vao }));
    this.skillBox = buildNhom(vao);
  }
  set(mount) {
    this.mount = mount;
    let aA = this.items(),
      map = new Map((mount ? mount.gear : []).map((item) => [item.slot, item]));
    for (let [first, second] of this.gear) {
      let aF = map.get(first) || null,
        def = aF && aA ? aA.def(aF.id) : undefined;
      second.it = def ? aF : null;
      second.view.root.classList.toggle("hidden", !def);
      let store = aA ? aA.store : null;
      buildFilled(second.view, def, def ? { count: 1, quality: aF.quality, bind: false } : null, {
        unfit: !!(def && store && !ar(def, store.level, store.sex, store.party)),
      });
      let stars = def && Array.isArray(aF.stars) ? aF.stars : [],
        aJ = stars.filter((star) => star > 0).length >= 10;
      second.box.classList.toggle("hidden", stars.length === 0);
      second.box.classList.toggle("is-full", aJ);
      second.box.classList.toggle(
        "is-top",
        aJ && !!(mount && mount.inlay && mount.inlay.includes(first)),
      );
      second.num.textContent = aJ || stars.length === 0 ? "" : String(stars.length);
    }
    let aC = mount ? Math.min(Math.max(mount.dream, 0), 100) : 0;
    this.dreamFill.style.width = (186 * aC) / 100 + "px";
    this.bars.forEach((bar, index) => {
      let pot = mount ? mount.pots[index] : null;
      bar.datGiaTri(pot ? pot.now : 0, pot && pot.max > 0 ? pot.max : 100);
    });
    this.skillBox.textContent = "";
    (mount ? mount.skills : []).slice(0, 10).forEach((skill, index) => {
      let aM = aq(skill),
        head = getHead({
          x: 792 + 77 * (index % 5),
          y: 538 + 70 * Math.floor(index / 5),
          co: 60,
          vao: this.skillBox,
          hinh: aM && aM.icon > 0 ? iconPath(aM.icon) : "",
          onBam: () =>
            aM &&
            buildLopChuGiai({
              neo: head.el,
              w: 380,
              dong: [
                { chu: aM.name, mau: "var(--mk-cam)" },
                { kieu: "mo-ta", chu: a8(aM.desc) },
              ],
            }),
        });
    });
  }
  hide() {}
};
export {
  B,
  Frame,
  RideFrameM,
  VALUE_163,
  VALUE_41_8,
  b,
  buildI,
  buildNhom,
  buildNut2,
  buildT,
  h,
  map,
};
