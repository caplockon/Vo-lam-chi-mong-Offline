import {
  a as buildI,
  b as buildT,
  e as g,
  f as h,
  g as buildAn,
} from "./equipment-popup-mobile-kit.js";
import "../activities/activity-mobile-kit.js";
import {
  A as getWin,
  F as buildNut,
  G as getTick,
  p as r,
  q as s,
  r as buildChu,
} from "../ui-kit/mobile-window.js";
import { a as LABELS, h as VALUE_1228 } from "./compose-labels.js";
import { d as x } from "./upgrade-progress.js";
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
var VALUE_6 = 6;
function emitGemsMNoi(y) {
  let record = {};
  y.bus.emit("gems:m-noi", record);
  let D = (F) => F && F.card && buildThe(y, F.card);
  if (record.ui) {
    D(record.ui);
  } else {
    y.bus.on("gems:ready", D);
  }
}
var l = (joined) =>
  x(joined)
    .map((item) => item.text)
    .join("");
function buildThe(y, card) {
  y.addStyle("css/m/ttb.css");
  let win = getWin({
      tieuDe: LABELS["梦幻属性卡"],
      x: 64,
      y: 35,
      w: 544,
      h: 677,
      tieuDeW: 385,
      ten: "ttb-the",
      onDong: () => card.close(),
    }),
    vao = win.el;
  buildI(vao, "the-tab", 189, 67, 295, 50);
  let tElement = s(r("div", "ttb-t ttb-giua"), { x: 189, y: 78, w: 295, h: 33 });
  tElement.append(buildChu(LABELS["附加属性数值梦幻重置"], "the"));
  vao.append(tElement);
  buildI(vao, "the-nen", 84, 115, 504, 515);
  let nut = buildNut({
      kieu: "nho-vang",
      x: 104.5,
      y: 135,
      w: 113,
      h: 40,
      khe: { y: 20 },
      vao: vao,
      onBam: () => card.onPut(),
    }),
    L = h(vao, 132, 198);
  buildT(
    vao,
    l(LABELS["FujiaShuxingChongzhiCanvas#梦幻属性卡可以重置紫装附加属性数值到满值"]),
    "ttb-xanh ttb-giua",
    252.5,
    132,
    303,
    27,
  );
  let trangElement = buildT(
    vao,
    l(LABELS["FujiaShuxingChongzhiCanvas#1：请放入一件紫色装备"]),
    "ttb-trang",
    244,
    164,
    320,
    81,
  );
  trangElement.style.whiteSpace = "pre-line";
  let list = [];
  for (let index = 0; index < VALUE_6; index++) {
    let record = {
      ten: buildT(vao, "", "ttb-tim ttb-giua", 252, 258.5, 117, 27),
      max: buildT(vao, "", "ttb-xanh ttb-giua", 409, 258.5, 82, 27),
      tick: getTick({
        chu: "",
        x: 531,
        y: 257,
        khe: { y: 5 },
        vao: vao,
        onDoi: () => {
          card.onPick(index + 1);
          buildXanh();
        },
      }),
    };
    record.tick.el.classList.add("ttb-tick");
    record.tick.el.style.setProperty("--mk-w", "30px");
    list.push(record);
  }
  buildT(
    vao,
    l(LABELS["FujiaShuxingChongzhiCanvas#您所选定的属性"]),
    "ttb-cam ttb-giua ttb-nho",
    154,
    470,
    371,
    27,
  );
  buildT(vao, "Cần có", "ttb-nhan ttb-giua", 132, 502, 60, 27);
  let U = h(vao, 132, 529),
    X = l(LABELS["FujiaShuxingChongzhiCanvas#本次操作消耗材料"])
      .split("\x0a")
      .map((item) => item.replace(/[:：]\s*$/, "").trim());
  buildT(vao, X[0] || "", "ttb-ngoc", 246, 506.5, 150, 27);
  buildT(vao, X[1] || "", "ttb-ngoc", 246, 542.5, 150, 27);
  buildT(vao, X[2] || "", "ttb-ngoc", 246, 578.5, 112, 27);
  let xanhElement = buildT(vao, "", "ttb-xanh ttb-giua", 404, 506.5, 164, 27);
  buildT(vao, "100%", "ttb-xanh ttb-phai", 358, 542.5, 200, 27);
  let timElement = buildT(vao, "", "ttb-tim", 363, 578.5, 143, 27),
    camElement = buildT(vao, "", "ttb-cam ttb-giua", 511, 578.5, 56, 27),
    nut2 = buildNut({ kieu: "to", x: 233, y: 637, vao: vao, onBam: () => card.onStart() });
  function buildXanh() {
    let store = card.items.store;
    nut.datChu(card.putBtn.textContent);
    L.dat(card.equipFace.def, card.equipFace.inst);
    let rows = card.slot !== 0 ? card.rows : [],
      a7 = rows.length > 5 ? 31 : 37;
    list.forEach((item, index) => {
      let row = rows[index],
        af = 258.5 + index * a7;
      for (let ah of [item.ten, item.max]) {
        ah.style.top = af + "px";
        ah.style.display = row ? "" : "none";
      }
      item.tick.el.style.top = af - 1.5 + "px";
      let ag = row && row.val >= row.max;
      item.tick.el.style.display = row && !ag ? "" : "none";
      item.tick.datBat(card.pick === index + 1);
      if (row) {
        item.ten.textContent = card.attrName(row.type) + "\x20+" + row.val;
        item.max.textContent = ag
          ? LABELS["【梦幻满值】"]
          : LABELS["FujiaShuxingChongzhiCanvas#最大可提升至+"] + row.max;
        item.max.classList.toggle("ttb-xanh", !ag);
        item.max.classList.toggle("ttb-cam", ag);
      }
    });
    let a8 = store.countOf(VALUE_1228) > 0,
      a9 = store.def(VALUE_1228);
    U.dat(a9, a9 ? { count: 1, quality: 1 } : null, !a8);
    xanhElement.textContent = LABELS["梦幻属性卡1张"];
    xanhElement.classList.toggle("ttb-xanh", a8);
    xanhElement.classList.toggle("ttb-do", !a8);
    let row = card.pick > 0 ? rows[card.pick - 1] : undefined;
    timElement.textContent = row ? card.attrName(row.type) + "\x20+" + row.max : "";
    camElement.textContent = row ? LABELS["【梦幻满值】"] : "";
    let disabled = !card.cover.classList.contains("hidden");
    nut2.datChu(card.startBtn.textContent);
    nut2.datTat(card.startBtn.disabled || disabled);
    nut.datTat(disabled);
  }
  buildAn(card.root, () => card.visible, win, buildXanh);
  g(card.root, buildXanh);
}
export { emitGemsMNoi as dung };
