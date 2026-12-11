import {
  b as buildT,
  c as buildSlab,
  e as i,
  f as j,
  g as buildAn,
} from "./equipment-popup-mobile-kit.js";
import "../activities/activity-mobile-kit.js";
import { c as l } from "../items/bag-mobile-kit.js";
import {
  A as getWin,
  F as buildNut,
  G as getTick,
  p as q,
  q as s,
} from "../ui-kit/mobile-window.js";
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
var LABELS = ["#青龙战纹攻击增强", "#朱雀战纹伤害反弹", "#白虎战纹忽视防御", "#玄武战纹伤害减免"];
function emitTutengMNoi(u) {
  let record = {};
  u.bus.emit("tuteng:m-noi", record);
  if (record.api) {
    buildDd(u, record.api);
  } else {
    u.bus.on("tuteng:ready", (api) => buildDd(u, api));
  }
}
function buildDd(u, api) {
  u.addStyle("css/m/ttb.css");
  let E = api.t,
    win = getWin({
      tieuDe: E("#图腾属性替换卡"),
      x: 399,
      y: 80,
      w: 450,
      h: 583,
      tieuDeW: 300,
      ten: "ttb-dd",
      onDong: () => api.win.close(),
    }),
    vao = win.el;
  vao.dataset.stack = "modal";
  l(win);
  let H = j(vao, 425, 150, 0),
    nut = buildNut({
      kieu: "nho-vang",
      x: 500,
      y: 160,
      w: 113,
      h: 40,
      khe: { y: 34 },
      vao: vao,
      onBam: () => api.onPut(),
    });
  buildT(vao, E("#请选择图腾战纹：").trim(), "ttb-cam", 630, 150, 210, 27);
  let vangElement = buildT(vao, "", "ttb-vang", 630, 182, 210, 27),
    slabElement = buildT(
      vao,
      LABELS.map((item) => E(item)).join("\x0a"),
      "ttb-slab ttb-dd-tac",
      415,
      225,
      420,
      100,
    );
  slabElement.style.whiteSpace = "pre-line";
  let M = api.kinds.map(([first, second], index) => {
      let tick = getTick({
        chu: E(second),
        x: index % 2 === 0 ? 425 : 640,
        y: 338 + Math.floor(index / 2) * 72,
        khe: { y: 40 },
        vao: vao,
        onDoi: () => {
          api.onPick(first);
          buildSelected();
        },
      });
      tick.el.style.setProperty("--mk-w", "200px");
      tick.el.dataset.kind = String(first);
      return tick;
    }),
    slab = buildSlab(vao, "ttb-dd-loi", 415, 446, 395, 125),
    keElement = s(q("div", "ttb-ke"), { x: 425, y: 576, w: 398, h: 1 });
  vao.append(keElement);
  let nut2 = buildNut({
    kieu: "to",
    chu: E("#确定"),
    x: 524,
    y: 584,
    vao: vao,
    onBam: () => api.onOk(),
  });
  function buildSelected() {
    let W = api.items(),
      slot = api.equip.slot > 0 && W ? W.store.slots.get(api.equip.slot) : null;
    H.dat(slot ? W.def(api.equip.id) : undefined, slot);
    nut.datChu(api.putBtn.textContent);
    nut2.datTat(api.okBtn.disabled);
    let kind = api.kinds.find(([first]) => first === api.pick);
    vangElement.textContent = E(kind ? kind[1] : "#请选择");
    M.forEach((item, index) => item.datBat(api.kinds[index][0] === api.pick));
    slab.noi.textContent = api.guide.textContent;
    if (win.mo) {
      slab.capNhat(true);
    }
  }
  let buildDdLui = () =>
    vao.classList.toggle("ttb-dd-lui", win.mo && u.ui.classList.contains("it-mode-pick"));
  new MutationObserver(buildDdLui).observe(u.ui, { attributes: true, attributeFilter: ["class"] });
  buildAn(
    api.win.root,
    () => api.win.visible,
    win,
    () => {
      buildSelected();
      buildDdLui();
    },
  );
  i(api.win.root, buildSelected);
}
export { emitTutengMNoi as dung };
