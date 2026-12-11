import {
  A as getWin,
  F as buildNut,
  ba as getHead,
  p as g,
  q as i,
} from "../ui-kit/mobile-window.js";
import { a as LABELS, e as VALUE_9606, f as VALUE_9231, g as NUMBERS } from "./compose-labels.js";
import { e as n } from "./upgrade-progress.js";
import { e as getTextContent } from "../ui-kit/progress-bar.js";
import "../ui-kit/text-fit.js";
import "../ui-kit/tooltip-close-button.js";
import { j as p } from "../items/item-descriptions.js";
import "./equipment-attributes.js";
import { a as iconPath } from "../ui-kit/item-icon-url.js";
import "../ui-kit/item-icon.js";
import "../rewards/reward-text.js";
import "../ui-kit/rich-text.js";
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
function buildNen(t) {
  let items = t.game && t.game.items,
    record = {};
  t.bus.emit("gems:m-noi", record);
  let store = record.store;
  if (!items || !store) {
    return;
  }
  t.addStyle("css/m/hanh-ly.css");
  t.addStyle("css/m/than-binh.css");
  let store2 = items.store,
    emitNotice = (text) => t.bus.emit("notice", { type: 1, text: text }),
    id = 0,
    slot = 0,
    id2 = 0,
    a0 = false,
    holes = -1,
    w = null,
    oMon = null,
    oDa = null,
    giaTri = null,
    chuDa = null,
    record2 = {};
  function buildNen() {
    if (id === VALUE_9231) {
      buildBg();
      return;
    }
    w = getWin({
      tieuDe: LABELS["神器打孔"],
      x: 10,
      y: 168,
      w: 630,
      h: 394,
      tieuDeW: 385,
      ten: "mthb",
      onDong: () => ac(),
    });
    w.them(i(g("div", "mthb-nen mthb-nen-duclo"), { x: 30, y: 210, w: 590, h: 331 }));
    w.them(i(g("div", "mthb-so-nhan", LABELS["已打孔数："]), { x: 266, y: 227, w: 81, h: 27 }));
    giaTri = i(g("div", "mthb-so-tri"), { x: 313, y: 227, w: 70, h: 27 });
    chuDa = i(g("div", "mthb-duc-chu"), { x: 62, y: 371, w: 534, h: 75 });
    w.them(giaTri, chuDa);
    oMon = getHead({
      x: 132.5,
      y: 289,
      co: 60,
      vao: w.el,
      onBam: () => ab(),
      onGiu: () => aa("mon"),
    });
    oDa = getHead({
      x: 452.5,
      y: 289,
      co: 60,
      vao: w.el,
      onBam: () => aa("da"),
      onGiu: () => aa("da"),
    });
    buildNut({
      kieu: "to",
      chu: LABELS["确定"],
      x: 125,
      y: 466,
      w: 200,
      vao: w.el,
      onBam: () => ag(),
    });
    buildNut({
      kieu: "to",
      chu: getTextContent("#取消"),
      x: 335,
      y: 466,
      w: 200,
      vao: w.el,
      onBam: () => w.dong(),
    });
    record2.hd = { w: w, oMon: oMon, oDa: oDa, giaTri: giaTri, chuDa: chuDa };
  }
  function buildBg() {
    w = getWin({
      tieuDe: LABELS["神龙护身符"],
      x: 120,
      y: 130,
      w: 460,
      h: 452,
      tieuDeW: 300,
      ten: "mthb mxl-cs",
      onDong: () => ac(),
    });
    w.them(i(g("div", "mxl-bg mxl-i-duc-nen"), { x: 139, y: 105, w: 478, h: 457 }));
    giaTri = i(g("div", "mdq-so is-giua mxl-duc-so"), { x: 250, y: 344, w: 200, h: 26 });
    chuDa = i(g("div", "mdq-doan is-giua mxl-duc-chu"), { x: 150, y: 382, w: 400, h: 75 });
    w.them(giaTri, chuDa);
    oMon = getHead({
      x: 246,
      y: 227,
      co: 60,
      vao: w.el,
      onBam: () => ab(),
      onGiu: () => aa("mon"),
    });
    oDa = getHead({
      x: 396,
      y: 227,
      co: 60,
      vao: w.el,
      onBam: () => aa("da"),
      onGiu: () => aa("da"),
    });
    buildNut({
      kieu: "to",
      chu: LABELS["确定"],
      x: 250,
      y: 497,
      w: 200,
      vao: w.el,
      onBam: () => ag(),
    });
    record2.tl = { w: w, oMon: oMon, oDa: oDa, giaTri: giaTri, chuDa: chuDa };
  }
  function aa(aj) {
    let slot2 = aj === "mon" && slot !== 0 && a0 ? store2.slots.get(slot) : null,
      def = aj === "mon" ? (slot2 ? store2.def(slot2.id) : undefined) : store2.def(id),
      anchor = aj === "mon" ? oMon.el : oDa.el;
    if (def) {
      items.tooltip.show(
        def.id,
        () =>
          slot2 && slot !== 0
            ? items.actions.describe(slot)
            : p(def, null, {
                level: store2.level,
                sex: store2.sex,
                party: store2.party,
                desc: store2.desc(def.id),
                where: "bag",
                nameOf: (an) => store2.nameOf(an),
                iconOf: (an) => store2.iconOf(an),
              }),
        0,
        0,
        { anchor: anchor },
      );
    }
  }
  function ab() {
    let slot = items.moving ? items.moving() : 0;
    if (slot !== 0) {
      items.endMove();
      af(slot);
    } else {
      if (a0) {
        ad();
      } else {
        if (id !== 0) {
          items.pickOnce((slot) => af(slot));
        }
      }
    }
  }
  function ac() {
    items.pickOnce(null);
    slot = 0;
    id2 = 0;
    a0 = false;
    holes = -1;
    items.tooltip.hide();
    ai();
  }
  function ad() {
    slot = 0;
    id2 = 0;
    a0 = false;
    holes = -1;
    items.tooltip.hide();
    ai();
  }
  function ae(itemId) {
    let ak = itemId === VALUE_9231 ? "tl" : "hd",
      al = w;
    if (!record2[ak]) {
      id = itemId;
      buildNen();
    }
    if (al && al !== record2[ak].w && al.mo) {
      al.an();
    }
    ({ w, oMon, oDa, giaTri, chuDa } = record2[ak]);
    id = itemId;
    ad();
    w.tieuDe(id === VALUE_9231 ? LABELS["神龙护身符"] : LABELS["神器打孔"]);
    ah();
    w.hien();
    items.bag.open();
  }
  function af(slot2) {
    let slot3 = store2.slots.get(slot2);
    if (!(!w || !w.mo || id === 0 || !slot3)) {
      slot = slot2;
      id2 = slot3.id;
      a0 = false;
      holes = -1;
      ai();
      store.holeInfo(slot2, id);
    }
  }
  function ag() {
    if (slot !== 0) {
      store.holeDrill(slot, id);
    }
  }
  function ah() {
    if (id === 0) {
      chuDa.textContent = "";
      return;
    }
    let aj =
      id === VALUE_9231
        ? LABELS[
            "神龙打孔石可以用来打造神龙护身符，打孔后，玩家都将可以将任意品级的宝石镶嵌入神龙护身符内，让强大的神龙护身符如虎添翼！"
          ]
        : store2.desc(id) || "";
    n(
      chuDa,
      "<font color='" + (id === VALUE_9231 ? "#ffba2f" : "#f4ed8a") + "\x27>" + aj + "</font>",
    );
  }
  function ai() {
    if (!w) {
      return;
    }
    let slot2 = slot !== 0 && a0 ? store2.slots.get(slot) : null,
      ak = slot2 ? store2.def(slot2.id) : undefined;
    oMon.datDo({
      hinh: ak ? iconPath(ak.icon) : "",
      pc: slot2 && slot2.quality >= 2 ? slot2.quality : "",
      khoa: !!(slot2 && slot2.bind),
      nhan: ak ? ak.name : "",
    });
    let al = id !== 0 ? store2.def(id) : undefined,
      am = al ? store2.countOf(id) : 0;
    oDa.datDo({ hinh: al ? iconPath(al.icon) : "", so: am > 1 ? am : "", nhan: al ? al.name : "" });
    let holes2 = slot2 && Number.isInteger(slot2.holes) ? slot2.holes : holes;
    giaTri.textContent =
      slot2 && holes2 >= 0
        ? (id === VALUE_9231 ? LABELS["已打孔数："] + "\x20" : "") + holes2 + "\x20" + LABELS["个"]
        : "";
  }
  store2.onChange((aj, ak) => {
    if (!(!w || !w.mo)) {
      if (aj === "bag" || aj === "defs") {
        if (slot !== 0) {
          let slot2 = store2.slots.get(slot);
          if (!slot2 || slot2.id !== id2) {
            ad();
            return;
          }
        }
        ai();
      } else {
        if (aj === "desc" && ak === id) {
          ah();
        }
      }
    }
  });
  store.onChange((aj, ak) => {
    if (aj === "reset") {
      if (w) {
        w.dong();
      }
      return;
    }
    if (aj === "panel") {
      if (ak.itemId === VALUE_9606 || ak.itemId === VALUE_9231 || NUMBERS.includes(ak.itemId)) {
        ae(ak.itemId);
      }
      return;
    }
    if (!(!w || !w.mo)) {
      if (aj === "holeInfo") {
        if (ak.stone !== id) {
          let al = store2.def(id);
          emitNotice(
            id === VALUE_9231
              ? LABELS["请放入神龙护身符！"]
              : LABELS["请放入跟"] + (al ? al.name : "") + LABELS["相符合的神兵！"],
          );
          return;
        }
        if (slot === 0 || ak.slot !== slot) {
          return;
        }
        a0 = true;
        holes = ak.holes;
        ai();
      } else {
        if (aj === "holeResult" && ak.status === 1) {
          let slot2 = store2.slots.get(ak.slot);
          if (!slot2) {
            return;
          }
          slot = ak.slot;
          id2 = slot2.id;
          a0 = true;
          ai();
          store.holeInfo(ak.slot, ak.stone);
        }
      }
    }
  });
}
export { buildNen as dung };
