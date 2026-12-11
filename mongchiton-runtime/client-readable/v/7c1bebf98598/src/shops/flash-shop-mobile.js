import { c as buildKe, d as buildThe } from "./mall-mobile-kit.js";
import { H as getMoneyBox, R as buildHopHoi, p as j, q as l } from "../ui-kit/mobile-window.js";
import {
  a as LABELS,
  b as TRAN_PHAM,
  c as name,
  d as DAT_LAI_LUC_0_GIO_CON,
  e as DA_BAN_HET,
  f as t,
  g as u,
  h as w,
  i as x,
  j as z,
  k,
  l as getTextContent,
} from "./flash-shop.js";
import "../ui-kit/money-icon.js";
import "./mall-store.js";
import { k as MUA, q as getTextContent2, r as HET_LUOT } from "./mall-labels.js";
import "./mall-packets.js";
import "../social/mentor-window-frame.js";
import "../core/feature-registry.js";
import "../social/team-window-frame.js";
import "../social/team-art.js";
import "../core/list-row.js";
import "../ui-kit/window-bands.js";
import { c as J } from "../ui-kit/item-tooltip-bindings.js";
import "../ui-kit/art-button.js";
import "../ui-kit/ui-scale.js";
import "../ui-kit/title-tooltip.js";
import "../hud/hud-frame.js";
import "../core/data-fetch.js";
import "../core/hotkeys-and-open-events.js";
import "../core/core-packets.js";
import "../ui-kit/tooltip-placement.js";
import "../ui-kit/art-loader.js";
import "../login/character-creation.js";
import "../character/avatar-head-url.js";
import "../ui-kit/touch-mode.js";
import "../ui-kit/alert-dialog.js";
import "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
function buildTranPham(K) {
  let flashshop = K.game && K.game.flashshop;
  if (!flashshop || !flashshop.frame || typeof flashshop.rows != "function") {
    return;
  }
  K.addStyle("css/m/hanh-ly.css");
  K.addStyle("css/m/nguyen-bao.css");
  let frame = flashshop.frame,
    onClose = frame.onClose,
    { w: w2, ds: W } = buildKe({
      tieuDe: TRAN_PHAM,
      ten: "mtp-tran-pham",
      onDong: () => frame.onClose(),
      veDong: veDong,
    });
  w2.them(l(j("div", "mnb-ghi", name), { x: 240, y: 587, w: 800, h: 27 }));
  w2.them(
    l(j("div", "mhl-nhan-tien", DAT_LAI_LUC_0_GIO_CON.trim()), { x: 109, y: 639.5, w: 200, h: 27 }),
  );
  let moneyBox = getMoneyBox({ x: 314, y: 636.5, w: 120, h: 30, chu: "", vao: w2.el });
  function veDong(a3, a4, a5) {
    a3.forEach((item, index) => {
      let a8 = item.origin > item.price,
        a9 = item.left <= 0,
        aa = item.perRole > 0 && item.roleLeft <= 0,
        ab = w(item),
        gioiHan =
          item.total > 0
            ? [t(item.total - item.left, item.total), getTextContent2(flashshop.resetMs())]
            : ab
              ? [x(item.roleLeft, item.perRole, true)]
              : [u(item.saleLeft, item.saleTotal)];
      if (item.total > 0 && item.saleTotal > 0) {
        gioiHan.push(u(item.saleLeft, item.saleTotal));
      }
      if (item.perRole > 0 && !ab) {
        gioiHan.push(x(item.roleLeft, item.perRole));
      }
      a5.append(
        buildThe({
          j: index,
          id: item.id,
          ten: item.hours > 0 ? item.name + "\x20(" + k(item.hours) + ")" : item.name,
          iconBig: item.iconBig,
          tip: () => (item.item > 0 ? { id: item.item, hours: item.hours } : null),
          gioiHan: gioiHan,
          giam: a8,
          goc: item.origin,
          gia: item.price,
          tien: item.money,
          chuMua: a9 ? DA_BAN_HET : aa ? HET_LUOT : MUA,
          tat: a9 || aa,
          vang: a8,
          onMua: () => flashshop.buy(item),
        }),
      );
    });
  }
  function a0() {
    let resetIn = flashshop.resetMs();
    moneyBox.datChu(getTextContent(resetIn / 1000));
    let set = new Set(
      flashshop
        .rows()
        .filter((row) => row.total > 0)
        .map((row) => String(row.id)),
    );
    W.el.querySelectorAll(".mnb-lam-moi").forEach((item) => {
      let ancestor = item.closest(".mnb-the");
      if (ancestor && set.has(ancestor.dataset.row)) {
        item.textContent = getTextContent2(resetIn);
      }
    });
  }
  let timer = 0;
  frame.isOpen = () => w2.mo;
  frame.open = () => {
    w2.hien();
    clearInterval(timer);
    timer = setInterval(a0, 1000);
    a0();
  };
  let hopHoi = null;
  frame.onClose = () => {
    if (hopHoi) {
      hopHoi.dong();
      hopHoi = null;
    }
    w2.an();
    clearInterval(timer);
    timer = 0;
    W.datDs([]);
    if (onClose) {
      onClose();
    }
  };
  flashshop.render = () => {
    if (!w2.mo) {
      return;
    }
    let a3 = flashshop.rows(),
      list = [];
    for (let a5 = 0; a5 < a3.length; a5 += 3) {
      list.push(a3.slice(a5, a5 + 3));
    }
    W.datDs(list, true);
    J(a3.map((item) => item.item));
    a0();
  };
  flashshop.ask = (a3, a4, tieuDe = TRAN_PHAM) => {
    if (!(a4 > 0)) {
      return;
    }
    if (hopHoi) {
      hopHoi.dong();
    }
    let hopHoi2 = buildHopHoi({
      tieuDe: tieuDe,
      chu: z(a3, a4),
      dongY: LABELS["确定"],
      huy: LABELS["取消"],
    });
    hopHoi = hopHoi2;
    hopHoi2.then((result) => {
      if (hopHoi === hopHoi2) {
        hopHoi = null;
      }
      if (result) {
        flashshop.send(a3, a4);
      }
    });
  };
}
export { buildTranPham as dung };
