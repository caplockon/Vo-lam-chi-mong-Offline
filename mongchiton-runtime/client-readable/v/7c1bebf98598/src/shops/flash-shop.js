import { a as LABELS3, d as getOk, g as e, h as f } from "../ui-kit/money-icon.js";
import { i as GIA, j as GOC, k as MUA, q as getTextContent, r as HET_LUOT } from "./mall-labels.js";
import {
  c as n,
  d as buildText,
  e as buildWin,
  g as buildAlert,
} from "../social/mentor-window-frame.js";
import { a as s } from "../core/feature-registry.js";
import { a as getImage } from "../social/team-window-frame.js";
import { b as buildListRow } from "../core/list-row.js";
import { c as v, d as y } from "../ui-kit/item-tooltip-bindings.js";
import { h as buildEvent } from "../hud/hud-frame.js";
var LABELS = Object.freeze({
    确定购买: "Đồng ý mua",
    确定: "Đồng ý",
    取消: "Hủy",
    购买: "Mua",
    "价格：": "Giá:",
  }),
  PACKET = Object.freeze({ List: 2840, Buy: 2841 }),
  PACKET2 = Object.freeze({ List: 2850, On: 2851 }),
  LABELS2 = Object.freeze({ 1: "TPoint", 2: "TPoint khóa" });
function readRecord(reader) {
  let resetIn = reader.u32(),
    rows = [];
  for (let L = reader.u16(); L > 0 && !reader.bad; L--) {
    rows.push({
      id: reader.i32(),
      item: reader.i32(),
      name: reader.str(),
      iconBig: reader.i32(),
      money: reader.u8(),
      price: reader.i32(),
      total: reader.i32(),
      left: reader.i32(),
      hours: reader.i32(),
      perRole: reader.i32(),
      roleLeft: reader.i32(),
      bind: reader.u8() !== 0,
      origin: reader.i32(),
      saleTotal: reader.i32(),
      saleLeft: reader.i32(),
      hidden: false,
    });
  }
  if (!reader.bad && reader.left > 0) {
    for (let N = reader.u16(); N > 0 && !reader.bad; N--) {
      let O = reader.i32();
      rows.forEach((row) => {
        row.hidden = row.hidden || row.id === O;
      });
    }
  }
  return { resetIn: resetIn, rows: rows };
}
var TRAN_PHAM = "Trân Phẩm",
  pe = "Cửa hàng hạn giờ — mỗi ngày bán số lượng có hạn",
  name = "Mỗi ngày mỗi món chỉ bán số lượng có hạn cho cả máy chủ, ai mua trước được trước.",
  DAT_LAI_LUC_0_GIO_CON = "Đặt lại lúc 0 giờ, còn: ",
  VALUE_5000 = 5000,
  DA_BAN_HET = "Đã bán hết",
  VALUE_200 = 200,
  VALUE_532 = 532;
function xe(max, total) {
  return "Hôm nay đã bán: " + Math.max(max, 0) + "/" + total;
}
function oe(saleLeft, saleTotal) {
  return "Cả đợt còn: " + Math.max(saleLeft, 0) + "/" + saleTotal;
}
function ye(item) {
  return item.perRole > 0 && !(item.total > 0) && !(item.saleTotal > 0);
}
function le(roleLeft, perRole, H = false) {
  return "Mỗi người " + (H ? "cả đợt" : "mỗi ngày") + " còn: " + roleLeft + "/" + perRole;
}
function Le(B, D) {
  return (
    LABELS["确定购买"] +
    "\x20" +
    B.name +
    "\x20x" +
    D +
    ",\x20" +
    LABELS["价格："] +
    "\x20" +
    B.price * D +
    "\x20" +
    (LABELS2[B.money] || "") +
    "?"
  );
}
function Oe(hours) {
  return hours > 0 ? (hours % 24 === 0 ? hours / 24 + " ngày" : hours + " giờ") : "Vĩnh viễn";
}
function getTextContent2(resetIn) {
  let resetIn2 = Math.max(0, Math.floor(resetIn)),
    H = (I) => String(I).padStart(2, "0");
  return (
    H(Math.floor(resetIn2 / 3600)) +
    ":" +
    H(Math.floor((resetIn2 % 3600) / 60)) +
    ":" +
    H(resetIn2 % 60)
  );
}
s({
  name: "flashshop",
  init(D) {
    D.addStyle("css/flashshop.css");
    let { bus, socket } = D,
      frame = buildWin(D.ui, "mt-shop fs-shop", TRAN_PHAM, "panel_btn"),
      body = frame.body,
      text = buildText("mt-c-red fs-note", name, 10, 4),
      listElement = n(getImage("div", "mt-list mt-scroll mt-shop-list"), 12, 24),
      text2 = buildText("mt-c-orange fs-reset", DAT_LAI_LUC_0_GIO_CON, 10, 407),
      text3 = buildText("mt-c-white fs-reset", "", 175, 407);
    body.append(text, n(getImage("div", "mt-box mt-shop-box"), 10, 22), listElement, text2, text3);
    let rows = [],
      a7 = 0,
      timer = 0,
      now = 0,
      alert = null;
    function sendList() {
      now = performance.now();
      socket.send(PACKET.List, () => {});
    }
    function ac() {
      let resetIn = (a7 - performance.now()) / 1000;
      text3.textContent = getTextContent2(resetIn);
      for (let ao of listElement.querySelectorAll(".mall-row-reset")) {
        ao.textContent = getTextContent(resetIn * 1000);
      }
      if (resetIn <= 0 || performance.now() - now >= VALUE_5000) {
        sendList();
      }
    }
    function ask(an, ao, title = TRAN_PHAM) {
      if (alert) {
        alert.close();
      }
      if (ao > 0) {
        alert = buildAlert(
          D.ui,
          title,
          [Le(an, ao)],
          [
            { label: LABELS["确定"], run: () => flashshop.send(an, ao) },
            { label: LABELS["取消"], run: () => {} },
          ],
        );
      }
    }
    function buy(item, ao = TRAN_PHAM) {
      let mall = D.game.mall,
        left = item.perRole > 0 ? Math.min(item.left, item.roleLeft) : item.left;
      if (!(
        mall &&
        typeof mall.showBuy == "function" &&
        mall.showBuy({
          itemId: item.item,
          name: item.name,
          iconBig: item.iconBig,
          price: item.price,
          effect: "",
          money: item.money,
          left: left,
          buy: (ar) => flashshop.ask(item, ar, ao),
        }) === true
      )) {
        flashshop.ask(item, 1, ao);
      }
    }
    function buildRow(item) {
      let ao = item.origin > item.price,
        listRow = buildListRow(
          getImage("div", ao ? "mall-row is-limited is-off" : "mall-row is-limited"),
        ),
        image = getImage("div", "mall-row-icon");
      e(image, item.iconBig);
      y(image, () => (item.item > 0 ? { id: item.item, hours: item.hours } : null));
      let image2 = getImage("div", "mall-row-desc"),
        items = D.game.items;
      f(image2, (items && items.store && items.store.desc(item.item)) || "");
      let at = ye(item);
      if (item.perRole > 0 && !at) {
        image2.prepend(getImage("div", "fs-row-role", le(item.roleLeft, item.perRole)));
      }
      let title = item.hours > 0 ? item.name + "\x20(" + Oe(item.hours) + ")" : item.name,
        image3 = getImage("span", "mall-label mall-row-name", title);
      image3.title = title;
      listRow.append(
        getImage("div", "mall-row-slot"),
        image,
        getImage("div", "mall-row-line"),
        image3,
        getImage("span", "mall-label mall-row-price-label", GIA),
        getImage("span", "mall-ico mall-row-ico " + (LABELS3[item.money] || "")),
        getImage("span", "mall-label mall-row-price", String(item.price)),
        getImage(
          "span",
          "mall-label mall-row-bought",
          item.total > 0
            ? xe(item.total - item.left, item.total)
            : at
              ? le(item.roleLeft, item.perRole, true)
              : oe(item.saleLeft, item.saleTotal),
        ),
        ...(item.total > 0
          ? [getImage("span", "mall-label mall-row-reset", getTextContent(a7 - performance.now()))]
          : []),
        image2,
      );
      if (item.total > 0 && item.saleTotal > 0) {
        image2.prepend(getImage("div", "fs-row-role", oe(item.saleLeft, item.saleTotal)));
      }
      if (ao) {
        listRow.append(
          getImage("span", "mall-row-origin", GOC + "：" + item.origin),
          getImage("div", "mall-row-off"),
        );
      }
      let aw = item.left <= 0,
        ax = item.perRole > 0 && item.roleLeft <= 0,
        ok = getOk("mall-btn mall-row-buy", aw ? DA_BAN_HET : ax ? HET_LUOT : MUA, () => buy(item));
      ok.disabled = aw || ax;
      listRow.append(ok);
      return listRow;
    }
    function buildRowPrice(an) {
      let element = an.querySelector(".mall-row-desc"),
        ap = element.offsetTop + 33,
        max = 0,
        max2 = 1 / 0,
        max3 = 0;
      for (let av of ["mall-row-price", "mall-row-origin", "mall-row-bought", "mall-row-reset"]) {
        let element = an.querySelector("." + av);
        if (element && element.offsetLeft + element.offsetWidth > VALUE_200) {
          max = Math.max(max, element.offsetLeft + element.offsetWidth);
          max2 = Math.min(max2, element.offsetTop + 4);
          max3 = Math.max(max3, element.offsetTop + element.offsetHeight - 2);
        }
      }
      if (max === 0) {
        return;
      }
      let image = getImage("div", "fs-desc-gap");
      image.style.height = Math.max(0, max2 - ap) + "px";
      let image2 = getImage("div", "fs-desc-wrap");
      image2.style.width = Math.min(max + 6, VALUE_532) - VALUE_200 - 2 + "px";
      image2.style.height = max3 - Math.max(max2, ap) + "px";
      element.prepend(image, image2);
    }
    function render() {
      let an = rows.map(buildRow);
      listElement.replaceChildren(...an);
      an.forEach(buildRowPrice);
      v(rows.map((row) => row.item));
    }
    let aj = false;
    function open() {
      let items = D.game.items;
      if (!aj && items && typeof items.onChange == "function") {
        aj = true;
        items.onChange((ao) => {
          if ((ao === "desc" || ao === "defs") && frame.isOpen() && rows.length > 0) {
            flashshop.render();
          }
        });
      }
      frame.open();
      listElement.replaceChildren();
      sendList();
      clearInterval(timer);
      timer = setInterval(ac, 1000);
    }
    frame.onClose = () => {
      clearInterval(timer);
      timer = 0;
      if (alert) {
        alert.close();
        alert = null;
      }
    };
    let event = buildEvent({
      key: "flashshop",
      order: 2.5,
      className: "ev-flashshop",
      label: TRAN_PHAM,
      tip: () => pe,
      onClick: () => (frame.isOpen() ? frame.close() : open()),
    });
    socket.on(PACKET2.On, (reader) => {
      let ao = reader.u8() !== 0;
      if (!reader.bad) {
        event.show(ao);
        if (!ao) {
          frame.close();
        }
      }
    });
    socket.on(PACKET2.List, (reader) => {
      let record = readRecord(reader);
      if (!reader.bad) {
        bus.emit("flashshop:list", record.rows);
        if (frame.isOpen()) {
          rows = record.rows.filter((row) => !row.hidden);
          a7 = performance.now() + record.resetIn * 1000;
          text3.textContent = getTextContent2(record.resetIn);
          flashshop.render();
        }
      }
    });
    D.onKey("Escape", () => frame.close());
    bus.on("net:state", ({ state }) => {
      if (state === "closed") {
        frame.close();
        event.show(false);
      }
    });
    let flashshop = {
      open: open,
      list: () => socket.send(PACKET.List, () => {}),
      win: frame.win,
      frame: frame,
      rows: () => rows,
      isOpen: () => frame.isOpen(),
      resetMs: () => a7 - performance.now(),
      buy: buy,
      render: render,
      ask: ask,
      send: (an, ao) =>
        socket.send(PACKET.Buy, (writer) => writer.i32(an.id).u16(Math.min(ao, 65535))),
    };
    D.game.flashshop = flashshop;
  },
});
export {
  LABELS as a,
  TRAN_PHAM as b,
  name as c,
  DAT_LAI_LUC_0_GIO_CON as d,
  DA_BAN_HET as e,
  xe as f,
  oe as g,
  ye as h,
  le as i,
  Le as j,
  Oe as k,
  getTextContent2 as l,
};
