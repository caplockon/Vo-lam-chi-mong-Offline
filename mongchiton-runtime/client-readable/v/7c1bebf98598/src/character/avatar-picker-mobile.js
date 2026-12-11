import {
  A as getWin,
  C as buildBang,
  F as buildNut,
  ba as getHead,
} from "../ui-kit/mobile-window.js";
import { a as getSrc } from "./avatar-picker.js";
import { a as LABELS } from "../ui-kit/shared-labels.js";
import "../ui-kit/dom-helpers.js";
import "../ui-kit/text-format.js";
import "../ui-kit/title-tooltip.js";
import "../ui-kit/tooltip-placement.js";
import "../ui-kit/art-loader.js";
import { c as VALUE_20, d } from "./avatar-head-url.js";
import "../ui-kit/alert-dialog.js";
import "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
function buildAn(q) {
  let record = {};
  q.bus.emit("attr:m-noi", record);
  let picker = record.picker;
  if (!picker) {
    return;
  }
  q.addStyle("css/m/kenh.css");
  picker.root.classList.add("mad-an");
  let win = getWin({
    tieuDe: LABELS["请选择头像"],
    w: 520,
    h: 330,
    tieuDeW: 300,
    ten: "mad-anh",
    onDong: () => picker.close(),
  });
  buildBang({ x: win.x + 20, y: win.y + 40, w: win.w - 40, h: 220, vao: win.el });
  let heads = [],
    B = 0;
  for (let index = 0; index < 10; index++) {
    heads.push(
      getHead({
        x: win.x + 40 + (index % 5) * 90,
        y: win.y + 60 + Math.floor(index / 5) * 100,
        co: 80,
        khe: 10,
        vao: win.el,
        onBam: () => picker.pick(B * 10 + index),
      }),
    );
  }
  let sex = -1,
    D = () => heads.forEach((head, index) => head.datDo({ hinh: getSrc(d(sex, B * 10 + index)) })),
    nut = buildNut({
      chu: "1 / 2",
      kieu: "nho",
      x: win.x + win.w / 2 - 65,
      y: win.y + 272,
      vao: win.el,
      onBam: () => {
        B = 1 - B;
        nut.datChu(B + 1 + " / " + VALUE_20 / 10);
        D();
      },
    }),
    F = () => {
      if (picker.visible && !win.mo) {
        if (picker.sex !== sex) {
          sex = picker.sex;
          B = 0;
          nut.datChu("1 / 2");
          D();
        }
        win.hien();
      } else {
        if (!picker.visible && win.mo) {
          win.an();
        }
      }
    };
  new MutationObserver(F).observe(picker.root, { attributes: true, attributeFilter: ["class"] });
  F();
}
export { buildAn as dung };
