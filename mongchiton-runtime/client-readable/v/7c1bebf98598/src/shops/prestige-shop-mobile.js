import { c, d as buildHop } from "../items/bag-mobile-kit.js";
import {
  A as getWin,
  B as getThe,
  C as buildBang,
  F as buildNut,
  H as getMoneyBox,
  L as getLuckSo,
  ba as getHead,
  ea as getArea,
  p as r,
  q as s,
} from "../ui-kit/mobile-window.js";
import { e as VALUE_999, h as u, i as w, j as x, k as y } from "./prestige-shop.js";
import { a as LABELS } from "./prestige-labels.js";
import "../social/mentor-window-frame.js";
import "../social/team-window-frame.js";
import "../social/team-art.js";
import "../core/list-row.js";
import "../ui-kit/window-bands.js";
import "../items/expand-bag-prompt.js";
import "../items/item-menu.js";
import "../ui-kit/progress-bar.js";
import "../ui-kit/text-fit.js";
import "../ui-kit/tooltip-close-button.js";
import "../items/item-actions.js";
import "../items/item-store.js";
import "../items/item-descriptions.js";
import "../equipment/equipment-attributes.js";
import "../ui-kit/item-icon-url.js";
import "../ui-kit/item-icon.js";
import "../rewards/reward-text.js";
import { d as B } from "../ui-kit/item-tooltip-bindings.js";
import "../ui-kit/art-button.js";
import "../ui-kit/rich-text.js";
import "../ui-kit/ui-scale.js";
import "../ui-kit/title-tooltip.js";
import "../core/hotkeys-and-open-events.js";
import "../core/core-packets.js";
import "../ui-kit/tooltip-placement.js";
import "../ui-kit/art-loader.js";
import "../character/avatar-head-url.js";
import "../ui-kit/alert-dialog.js";
import "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import { x as getSrc } from "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
var ot = LABELS["请勿囤积声望，声望会在每周一0点定时清空"].replace(
    "Đứng tích điểmDanh",
    "Đừng tích điểm Danh",
  ),
  icoPath = (iconBig) =>
    iconBig > 0 ? getSrc("/res/data/ico_big/ico" + Math.floor(iconBig) + ".png") : "",
  getTextContent = (L) => String(L).replace(/[\s:：]+$/, "");
function sendId(L) {
  let prestige = L.game && L.game.prestige,
    shop = prestige && prestige.shop;
  if (!shop || !shop.frame || typeof shop.rows != "function") {
    return;
  }
  L.addStyle("css/m/hanh-ly.css");
  L.addStyle("css/m/thu-khoa.css");
  L.addStyle("css/m/cua-hang.css");
  let view = shop.view,
    { cuaSoHoi, dongHop } = buildHop(),
    frame = shop.frame,
    win = getWin({
      tieuDe: u[view.sale].title,
      x: 86,
      y: 34,
      w: 1108,
      h: 675,
      tieuDeW: 385,
      ten: "mdv-cua-hang",
      onDong: () => shop.close(),
    }),
    the = getThe({
      ds: w.map((item) => item.label),
      x: 369,
      y: 67,
      vao: win.el,
      onChon: (ah) => {
        let ai = shop.win.querySelectorAll(".tm-tab")[ah];
        if (ai) {
          ai.click();
        }
        area.datDs([]);
        area.vs.setOffset(0);
      },
    });
  buildBang({ x: 106, y: 115, w: 1068, h: 534, vao: win.el });
  let area = getArea({
    x: 116,
    y: 125,
    w: 1048,
    h: 487,
    dongCao: 130,
    khe: 10,
    kieu: "tron",
    vao: win.el,
    veDong: (record, ai, vao) => buildHangNen(record, vao),
  });
  win.them(s(r("div", "mdv-luu"), { x: 391, y: 617, w: 550, h: 27 }));
  let luuChuElement = s(r("div", "mdv-luu-chu", ot), { x: 401, y: 617, w: 530, h: 27 });
  win.them(luuChuElement);
  let nhanTienElement = s(r("div", "mhl-nhan-tien mdv-nhan", ""), {
    x: 106,
    y: 660.5,
    w: 152,
    h: 27,
  });
  win.them(nhanTienElement);
  let moneyBox = getMoneyBox({ x: 268, y: 659, w: 154, h: 30, chu: "0", vao: win.el });
  moneyBox.el.classList.add("mdv-so", "mdv-so-co");
  let goiYElement = s(r("div", "mdv-goi-y", ""), { x: 615, y: 659, w: 559, h: 27 });
  win.them(goiYElement);
  function buildHangNen(record, vao) {
    let aj = u[view.sale];
    vao.append(
      s(r("div", "mdv-hang-nen"), { x: 0, y: 0, w: 1013, h: 130 }),
      s(r("div", "mdv-ke"), { x: 753, y: 10, w: 1, h: 104 }),
    );
    let head = getHead({
      x: 10,
      y: 10,
      hinh: icoPath(record.iconBig),
      pc: record.ware && record.ware.quality >= 2 ? record.ware.quality : "",
      nhan: record.name,
      vao: vao,
    });
    B(head.el, () => (record.item > 0 ? y(record, L.game.items) : null));
    let al = (className, ao, x, y, w, h) =>
      vao.append(s(r("div", className, ao), { x: x, y: y, w: w, h: h }));
    al("mdv-ten", record.name, 80, 10, 673, 27);
    al("mdv-dung", record.useDesc, 80, 37, 673, 27);
    al("mdv-mota", record.desc, 80, 64, 673, 50);
    al("mhl-nhan-tien mdv-nhan", getTextContent(LABELS["声望类型："]), 763, 11.5, 106, 27);
    vao.append(getMoneyBox({ x: 879, y: 10, w: 124, h: 30, chu: aj.name }).el);
    al("mhl-nhan-tien mdv-nhan", getTextContent(LABELS["所需声望："]), 763, 46.5, 106, 27);
    let am = getMoneyBox({ x: 879, y: 45, w: 124, h: 30, chu: String(record.price) }).el;
    am.classList.add("mdv-so");
    vao.append(am);
    vao.append(
      buildNut({
        kieu: "nho",
        chu: LABELS["购买"],
        x: 879,
        y: 80,
        w: 124,
        onBam: () => sendId(record),
      }),
    );
  }
  function ac() {
    if (!win.mo) {
      return;
    }
    let ah = u[view.sale];
    win.tieuDe(ah.title);
    nhanTienElement.textContent = getTextContent(ah.have);
    moneyBox.datChu(String(view.balance));
    goiYElement.textContent = ah.hint;
    let index = w.findIndex((item) => item.goods === view.goods);
    the.datChon(index < 0 ? 0 : index);
    area.datDs(shop.rows(), true);
    af();
  }
  frame.isOpen = () => win.mo;
  frame.open = () => win.hien();
  frame.onClose = () => {
    win.an();
    dongHop();
    record = null;
  };
  for (let ah of ["setList", "setBalance", "bought"]) {
    let ai = shop[ah].bind(shop);
    shop[ah] = (...aj) => {
      ai(...aj);
      if (ah === "setList") {
        area.vs.setOffset(0);
      }
      ac();
    };
  }
  let ad = shop.closeAll.bind(shop);
  shop.closeAll = () => {
    dongHop();
    record = null;
    return ad();
  };
  let record = null,
    af = () => {};
  function sendId(record2) {
    let ak = u[view.sale];
    record = record2;
    let win = cuaSoHoi({
      tieuDe: LABELS["购买道具"],
      x: 403,
      y: 77,
      w: 454,
      h: 534,
      tieuDeW: 268,
      ten: "mdv-mua",
      onDong: () => {
        record = null;
      },
    });
    c(win);
    win.el.firstChild.classList.add("mdv-che");
    win.them(s(r("div", "mdv-mua-nen"), { x: 423, y: 128, w: 414, h: 351 }));
    let head = getHead({
      x: 435,
      y: 140,
      hinh: icoPath(record2.iconBig),
      pc: record2.ware && record2.ware.quality >= 2 ? record2.ware.quality : "",
      nhan: record2.name,
      vao: win.el,
    });
    B(head.el, () => (record && record.item > 0 ? y(record, L.game.items) : null));
    let an = (textContent, x, y, w, className) =>
        win.them(s(r("div", className, textContent), { x: x, y: y, w: w, h: 27 })),
      ao = (name, x, y, w, className) =>
        win.them(s(r("div", className, name), { x: x, y: y, w: w, h: 27 }));
    an("Tên vật phẩm", 503, 138, 110, "mch-hop-nhan");
    ao(record2.name, 624, 138, 195, "mdv-gt");
    an(getTextContent(LABELS["声望类型："]), 503, 179, 110, "mch-hop-nhan");
    ao(ak.name, 624, 179, 195, "mdv-gt");
    an(getTextContent(LABELS["所需声望："]), 503, 220, 110, "mch-hop-nhan");
    ao(String(record2.price), 629, 222, 190, "mdv-gt mdv-gt-so");
    win.them(
      s(r("div", "mdv-mota mdv-mua-mota", record2.useDesc), { x: 433, y: 267.5, w: 394, h: 54 }),
    );
    an(getTextContent(LABELS["购买数量："]), 433, 347.5, 181, "mhl-nhan mdv-nhan-phai");
    let luckSo = getLuckSo({
      x: 624,
      y: 341.5,
      w: 93,
      khe: 10,
      min: 0,
      max: VALUE_999,
      giaTri: 1,
      vao: win.el,
      onDoi: () => af(),
    });
    an(getTextContent(ak.total), 433, 391.5, 181, "mhl-nhan mdv-nhan-phai");
    an(getTextContent(ak.left), 433, 430.5, 181, "mhl-nhan mdv-nhan-phai");
    let gtElement = s(r("div", "mdv-gt mdv-gt-so"), { x: 629, y: 393, w: 190, h: 27 }),
      gtElement2 = s(r("div", "mdv-gt mdv-gt-so"), { x: 629, y: 432, w: 190, h: 27 }),
      thieuElement = s(r("div", "mdv-thieu", LABELS["很抱歉，您的"] + ak.name + LABELS["不足"]), {
        x: 503,
        y: 489,
        w: 275,
        h: 27,
      });
    win.them(gtElement, gtElement2, thieuElement);
    let nut = buildNut({
      kieu: "to",
      chu: LABELS["购买"],
      x: 530,
      y: 526,
      w: 200,
      vao: win.el,
      onBam: () => {
        let giaTri = luckSo.giaTri,
          aw = record;
        record = null;
        dongHop();
        if (aw && giaTri > 0) {
          shop.send(aw.id, giaTri);
        }
      },
    });
    af = () => {
      if (!record) {
        return;
      }
      let av = x(record.price, luckSo.giaTri, view.balance);
      gtElement.textContent = String(av.total);
      gtElement2.textContent = String(view.balance);
      thieuElement.classList.toggle("hidden", !av.lack);
      nut.datTat(av.lack);
    };
    af();
    win.hien();
  }
  L.bus.on("net:state", ({ state }) => {
    if (state === "closed") {
      dongHop();
      record = null;
    }
  });
}
export { sendId as dung };
