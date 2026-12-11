import {
  a as buildI,
  b as buildT,
  e as j,
  f as l,
  g as buildAn,
} from "./equipment-popup-mobile-kit.js";
import "../activities/activity-mobile-kit.js";
import { c as o } from "../items/bag-mobile-kit.js";
import { A as getWin, F as buildNut, p as r, q as s } from "../ui-kit/mobile-window.js";
import "../activities/activity-readers.js";
import "../activities/activity-packets.js";
import "../rewards/welfare-art.js";
import "../items/expand-bag-prompt.js";
import "../items/item-menu.js";
import "../ui-kit/progress-bar.js";
import "../ui-kit/text-fit.js";
import "../ui-kit/tooltip-close-button.js";
import "../items/item-actions.js";
import "../items/item-store.js";
import "../items/item-descriptions.js";
import "./equipment-attributes.js";
import "../ui-kit/item-icon-url.js";
import "../ui-kit/item-icon.js";
import "../rewards/reward-text.js";
import "../ui-kit/item-tooltip-bindings.js";
import "../ui-kit/art-button.js";
import "../ui-kit/rich-text.js";
import "../ui-kit/ui-scale.js";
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
import "../core/export-namespace.js";
function emitLuckycardMNoi(x) {
  let record = {};
  x.bus.emit("luckycard:m-noi", record);
  if (record.api) {
    buildBua(x, record.api);
  } else {
    x.bus.on("luckycard:ready", (api) => buildBua(x, api));
  }
}
function buildBua(x, api) {
  x.addStyle("css/m/ttb.css");
  let A = api.t,
    win = getWin({
      tieuDe: A("#属性打造卡"),
      x: 399,
      y: 164,
      w: 450,
      h: 257,
      tieuDeW: 250,
      ten: "ttb-bua",
      onDong: () => api.win.close(),
    }),
    vao = win.el;
  vao.dataset.stack = "modal";
  o(win);
  buildI(vao, "bua-o", 441.5, 201, 134, 128);
  let G = l(vao, 478.5, 211, 0),
    nut = buildNut({
      kieu: "nho-vang",
      x: 452,
      y: 279,
      w: 113,
      h: 40,
      khe: { y: 8 },
      vao: vao,
      onBam: () => api.onPut(),
    }),
    buaChuElement = buildT(vao, "", "ttb-bua-chu", 587.5, 213.5, 219, 101),
    keElement = s(r("div", "ttb-ke"), { x: 425, y: 336.5, w: 398, h: 1 });
  vao.append(keElement);
  buildNut({ kieu: "to", chu: A("#确定"), x: 524, y: 347, vao: vao, onBam: () => api.onOk() });
  function buildSelected() {
    let M = api.items(),
      slot = api.equip.slot > 0 && M ? M.store.slots.get(api.equip.slot) : null;
    G.dat(slot ? M.def(api.equip.id) : undefined, slot);
    nut.datChu(api.putBtn.textContent);
    let element = api.win.canvas.querySelector(".lk-guide");
    buaChuElement.textContent = element ? element.textContent : "";
  }
  let buildBuaLui = () =>
    vao.classList.toggle("ttb-bua-lui", win.mo && x.ui.classList.contains("it-mode-pick"));
  new MutationObserver(buildBuaLui).observe(x.ui, { attributes: true, attributeFilter: ["class"] });
  buildAn(
    api.win.root,
    () => api.win.visible,
    win,
    () => {
      buildSelected();
      buildBuaLui();
    },
  );
  j(api.win.root, buildSelected);
}
export { emitLuckycardMNoi as dung };
