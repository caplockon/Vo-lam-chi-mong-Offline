import {
  A as getWin,
  F as buildNut,
  p as f,
  q as h,
  r as buildChu,
} from "../ui-kit/mobile-window.js";
import { a as LABELS } from "./friend-labels.js";
import "../ui-kit/art-loader.js";
import "../ui-kit/alert-dialog.js";
import "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
var x = 140,
  y = 371;
function buildWin(m) {
  let flowerM = m.game && m.game.flowerM;
  if (!flowerM) {
    return;
  }
  m.addStyle("css/m/hon-nhan.css");
  let win = getWin({
      tieuDe: LABELS["赠送鲜花"],
      x: 82,
      y: 219,
      w: 522,
      h: 337,
      tieuDeW: 300,
      ten: "hn-win",
      onDong: () => flowerM.pc.huy(),
    }),
    vao = win.el;
  vao.append(h(f("div", "hn-i hn-i-th-nen"), { x: 102, y: 262, w: 482, h: 199 }));
  let tElement = h(f("div", "hn-t hn-giua hn-chu-18"), { x: 193, y: 273.5, w: 80, h: 27 });
  tElement.append(
    buildChu(String(LABELS["LargessFlowerPanel#受赠人"]).replace(/[:：]\s*$/, ""), "the-chon"),
  );
  vao.append(tElement);
  let tElement2 = h(f("div", "hn-t hn-ngoc hn-giua hn-cat hn-nhe"), {
    x: 288,
    y: 273.5,
    w: 94,
    h: 27,
  });
  vao.append(tElement2);
  vao.append(h(f("div", "hn-t hn-vang hn-giua hn-nhieu"), { x: 154, y: 312, w: 377, h: 27 }));
  vao.lastChild.textContent = LABELS["LargessFlowerPanel#0"];
  let nut = buildNut({
      chu: LABELS["LargessFlowerPanel#选择花朵"],
      kieu: "to",
      x: 98,
      y: 471,
      w: 150,
      h: 65,
      vao: vao,
      khe: { x: 20 },
      onBam: () => flowerM.pc.pick(),
    }),
    nut2 = buildNut({
      chu: LABELS["LargessFlowerPanel#赠出"],
      kieu: "vang",
      x: 268,
      y: 471,
      w: 150,
      h: 65,
      vao: vao,
      khe: { x: 20 },
      onBam: () => flowerM.pc.submit(),
    });
  buildNut({
    chu: LABELS["LargessFlowerPanel#取消"],
    kieu: "to",
    x: 438,
    y: 471,
    w: 150,
    h: 65,
    vao: vao,
    khe: { x: 20 },
    onBam: () => flowerM.pc.huy(),
  });
  let E = false;
  flowerM.gan({
    mo(textContent) {
      if (!E) {
        let box = flowerM.pc.box;
        box.className = "hn-hoa-box";
        h(box, { x: x, y: y, w: 410, h: 60 });
        vao.append(box);
        E = true;
      }
      tElement2.textContent = textContent;
      win.hien();
    },
    an: () => win.an(),
    isOpen: () => win.mo,
    ve: (F) => nut2.datTat(F === 0),
  });
  nut2.datTat(true);
}
export { buildWin as dung };
