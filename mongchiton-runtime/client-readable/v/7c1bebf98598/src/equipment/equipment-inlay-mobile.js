import {
  a as buildI,
  b as buildT,
  c as buildSlab,
  d,
  e as m,
  f as n,
  g as buildAn,
} from "./equipment-popup-mobile-kit.js";
import "../activities/activity-mobile-kit.js";
import { A as getWin, B as getThe, F as buildNut } from "../ui-kit/mobile-window.js";
import { c as getTextContent, d as s } from "./upgrade-progress.js";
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
function emitEquipMNoi(u) {
  let record = {};
  u.bus.emit("equip:m-noi", record);
  let w = (x) => x && x.orange && buildCam(u, x.orange);
  if (record.ui) {
    w(record.ui);
  } else {
    u.bus.on("equip:ready", w);
  }
}
function buildCam(w, orange) {
  w.addStyle("css/m/ttb.css");
  let win = getWin({
      tieuDe: getTextContent("#装备炼制"),
      x: 64,
      y: 35,
      w: 544,
      h: 677,
      tieuDeW: 300,
      ten: "ttb-cam",
      onDong: () => orange.close(),
    }),
    vao = win.el;
  buildI(vao, "cam-nen", 93, 139, 504, 492);
  let the = getThe({
    ds: ["", ""],
    x: 102,
    y: 76,
    buoc: 239,
    vao: vao,
    onChon: (a4) => {
      if (orange.cover.classList.contains("hidden")) {
        orange.showTab(a4);
      }
      buildSelected();
    },
  });
  the.nodes[1].style.width = "223px";
  the.nodes.forEach((node) => {
    node.classList.add("ttb-tab");
    node.style.setProperty("--mk-khe-y", "0px");
  });
  let slab = buildSlab(vao, "", 113, 154, 457, 50),
    slab2 = buildSlab(vao, "", 238, 239, 341, 125),
    noi = buildT(vao, "", "ttb-giua ttb-sum", 150, 450, 390, 27),
    nut = buildNut({
      kieu: "nho",
      x: 111,
      y: 235,
      w: 102,
      h: 35,
      khe: { y: 15 },
      vao: vao,
      onBam: () => orange.onPut(),
    }),
    T = n(vao, 132, 285),
    nhanElement = buildT(vao, "", "ttb-nhan ttb-giua", 127, 508, 70, 27),
    V = n(vao, 132, 535),
    ngocElement = buildT(vao, "", "ttb-ngoc", 217, 529.5, 114, 27),
    soElement = buildT(vao, "", "ttb-so ttb-giua", 341, 531, 222, 22),
    ngocElement2 = buildT(vao, "", "ttb-ngoc", 217, 564.5, 115, 27),
    soElement2 = buildT(vao, "", "ttb-so ttb-giua", 342, 566, 221, 22),
    nut2 = buildNut({ kieu: "to", x: 233, y: 637, vao: vao, onBam: () => orange.onStart() });
  function buildSelected() {
    let def = orange.def;
    the.datChon(orange.tab);
    the.datChu(0, getTextContent("#橙装打造"));
    the.datChu(1, getTextContent("#橙装属性重置"));
    d(slab.noi, s(def.notes()), true);
    d(slab2.noi, s(def.steps()));
    slab.capNhat(true);
    slab2.capNhat(true);
    d(noi, s(def.sum()), true, false);
    nut.datChu(orange.putBtn.textContent);
    let store = orange.items.store;
    T.dat(orange.equipFace.def, orange.equipFace.inst);
    nhanElement.textContent = orange.tab === 0 ? "Tinh luyện" : "";
    let count = store.countOf(def.material),
      a7 = store.def(def.material);
    V.dat(a7, a7 ? { count: count, quality: 1 } : null, count <= 0);
    let parts = s(getTextContent(def.cost, ["", store.nameOf(def.material), "", 100]))
        .map((item) => item.text)
        .join("")
        .split("\x0a"),
      a9 = (part, ngocElement, soElement) => {
        let index = (part || "").indexOf(":");
        ngocElement.textContent = index < 0 ? part || "" : part.slice(0, index);
        soElement.textContent = index < 0 ? "" : part.slice(index + 1).trim();
      };
    a9(parts[0], ngocElement, soElement);
    a9(parts[1], ngocElement2, soElement2);
    let disabled = !orange.cover.classList.contains("hidden");
    nut2.datChu(orange.startBtn.textContent);
    nut2.datTat(orange.startBtn.disabled || disabled);
    nut.datTat(disabled);
  }
  buildAn(orange.root, () => orange.visible, win, buildSelected);
  m(orange.root, buildSelected);
}
export { emitEquipMNoi as dung };
