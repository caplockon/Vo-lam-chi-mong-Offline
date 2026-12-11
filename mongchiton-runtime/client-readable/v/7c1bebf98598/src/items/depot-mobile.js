import { a as e, b as buildChu, c as h, d as buildHop, e as getHopVT } from "./bag-mobile-kit.js";
import {
  A as getWin,
  B as getThe,
  C as buildBang,
  D as getXem,
  F as buildNut,
  I as buildDien,
  Q as buildLopThucDon,
  S as buildLopLoiBao,
  ca as buildLuoi,
  ea as getArea,
  p as w,
  q as x,
  t as buildAn,
  u as getBuff,
} from "../ui-kit/mobile-window.js";
import { g as VALUE_30 } from "./depot-packets.js";
import { a as LABELS2, c as E } from "./depot-expansion.js";
import "./expand-bag-prompt.js";
import "./item-menu.js";
import "../ui-kit/progress-bar.js";
import "../ui-kit/text-fit.js";
import "../ui-kit/tooltip-close-button.js";
import "./item-actions.js";
import "./item-store.js";
import { g as F } from "./item-descriptions.js";
import { B as G, t as VALUE_2 } from "../equipment/equipment-attributes.js";
import { a as iconPath } from "../ui-kit/item-icon-url.js";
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
import { x as getSrc } from "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
var src = getSrc("/art/program526/skin/ui.tse/ui.ico.money.copper.png"),
  src2 = getSrc("/art/program526/skin/ui.tse/ui.ride.state.qi.png"),
  LABELS = {
    title: "Thủ khố",
    theVatPham: "Kho vật phẩm",
    theThu: "Kho Thú",
    moRong: "Mở rộng",
    toiDa: "Rương thủ khố đã mở rộng tối đa",
    danhSach: "Danh sách thú cưỡi",
    viTriMoi: "Thêm vị trí mới",
    max: "Max",
  },
  oe = (dien, copper) => {
    dien.el.lastElementChild.textContent = String(Math.floor(copper));
  };
function buildThuKhoa(V) {
  let depot = V.game && V.game.depot,
    items = V.game && V.game.items;
  if (!depot || !items || !depot.copperPrompt || !depot.expandPrompt) {
    return;
  }
  V.addStyle("css/m/hanh-ly.css");
  V.addStyle("css/m/thuoc-tinh.css");
  V.addStyle("css/m/thu-khoa.css");
  let { store, window: a3, ride, copperPrompt, expandPrompt } = depot,
    tooltip = items.tooltip,
    { cuaSoHoi, dongHop } = buildHop(),
    record = { vp: [], thu: [] },
    ab = (aP, ...aQ) => record[aP].push(...aQ),
    win = getWin({
      tieuDe: LABELS.title,
      x: 27,
      y: 60,
      w: 587,
      h: 634,
      tieuDeW: 327,
      ten: "mtk-thu-khoa",
      onDong: () => {
        a3.close();
        ride.close();
      },
    });
  buildBang({ x: 42, y: 142, w: 552, h: 530, vao: win.el });
  let the = getThe({
      ds: [LABELS.theVatPham, LABELS.theThu],
      x: 138,
      y: 92,
      vao: win.el,
      onChon: (aP) => (aP === 0 ? depot.open() : depot.openRide()),
    }),
    record2 = { slot: 0, el: null },
    slotOf = (aP) => store.pageStart(Math.floor(aP / VALUE_30)) + (aP % VALUE_30),
    layDo = (aP) => {
      let slot = store.slots.get(slotOf(aP)),
        def = slot ? items.def(slot.id) : undefined;
      if (!slot || !def) {
        return {};
      }
      let flag = !F(def, items.store.level, items.store.sex, items.store.party);
      return {
        hinh: iconPath(def.icon),
        so: slot.count,
        pc: slot.quality >= 2 ? slot.quality : "",
        khoa: !!slot.bind && !flag,
        nhan: def.name,
        hetHan: G(slot),
      };
    },
    buildUnfit = () =>
      luoi.cells.forEach((cell, index) => {
        let slot = store.slots.get(slotOf(luoi.trang * VALUE_30 + index)),
          def = slot ? items.def(slot.id) : undefined;
        cell.el.classList.toggle(
          "mhl-unfit",
          !!def && !F(def, items.store.level, items.store.sex, items.store.party),
        );
        cell.el.classList.toggle(
          "mhl-hong",
          !!(def && def.kind === VALUE_2 && slot.durMax > 0 && slot.dur <= 0),
        );
      });
  buildBang({ x: 204, y: 152, w: 380, h: 394, vao: win.el });
  ab("vp", win.el.lastElementChild);
  let luoi = buildLuoi({
    x: 209,
    y: 158,
    cot: 6,
    hang: 5,
    buocX: 62,
    buocY: 62,
    tong: store.pages * VALUE_30,
    dem: { x: 203, y: 468 },
    layDo: layDo,
    vao: win.el,
    onBam: (aP, event) => au(aP, event),
    onGiu: (aP) => at(slotOf(aP), luoi.cells[aP % VALUE_30].el),
    keo: {
      loai: "kho",
      slotOf: slotOf,
      duocKeo: () => depot.mode() === "" && a3.act.moving() === 0,
      batDau: () => tooltip.hideNow(),
      nhan: (aP, aQ, aR) => a3.dropOn(aQ, aR),
    },
    onTrang: (page) => {
      a3.page = page;
      a3.renderSlots();
      av();
    },
  });
  ab("vp", luoi.el, luoi.dem);
  let area = getArea({
    x: 51,
    y: 152,
    w: 155,
    h: 504,
    dongCao: 52,
    kieu: "tron",
    vao: win.el,
    veDong: (aP, aQ, aR) => {
      if (aP.trang == null) {
        aR.append(
          buildNut({
            kieu: "nho",
            chu: aP.chu,
            x: 37,
            y: 0,
            w: 107,
            khe: { y: 10 },
            onBam: () => buildToida(),
          }),
        );
        return;
      }
      let neo = w(
        "button",
        "mk-the mk-the--trang" + (aP.trang === a3.page ? " is-chon" : ""),
        aP.chu,
      );
      neo.type = "button";
      x(neo, { x: 37, y: 0 });
      getBuff(neo, 107, 42, { y: 10 });
      neo.addEventListener("click", () => luoi.sangTrang(aP.trang));
      aR.append(neo);
    },
  });
  area.vs.node.style.left = "0px";
  ab("vp", area.el);
  let nut = buildNut({
      kieu: "nho",
      chu: LABELS2["DepotPanel#整理仓库"],
      x: 209,
      y: 500,
      w: 182,
      khe: { x: 6, lap: [0, 3] },
      vao: win.el,
      onBam: () => a3.sort(),
    }),
    nut2 = buildNut({
      kieu: "nho",
      chu: LABELS2["DepotPanel#批量存取"],
      x: 397,
      y: 500,
      w: 182,
      khe: { x: 6, lap: [3, 0] },
      vao: win.el,
      onBam: () => {
        a3.act.onBatch();
        buildAn2();
        if (depot.mode() === "batch") {
          buildLopLoiBao(LABELS2["DepotPanel#批量存取按钮可让存取更加简便"], { giu: true });
        }
      },
    }),
    nhanTienElement = x(w("div", "mhl-nhan-tien", LABELS2["DepotPanel#仓库中铜钱"]), {
      x: 201,
      y: 562,
      w: 80,
      h: 27,
    });
  win.them(nhanTienElement);
  let dien = buildDien({ x: 283, y: 561, w: 301, h: 30, hinh: src, so: 0, vao: win.el }),
    nut3 = buildNut({
      kieu: "vang",
      chu: LABELS2["DepotPanel#存钱"],
      x: 204,
      y: 600,
      w: 184,
      khe: { x: 12, lap: [0, 6] },
      vao: win.el,
      onBam: () => a3.act.onSave(),
    }),
    nut4 = buildNut({
      kieu: "vang",
      chu: LABELS2["DepotPanel#取钱"],
      x: 400,
      y: 600,
      w: 184,
      khe: { x: 12, lap: [6, 0] },
      vao: win.el,
      onBam: () => a3.act.onTake(),
    });
  ab("vp", nut, nut2, nhanTienElement, dien.el, nut3, nut4);
  function buildAn2() {
    nut2.classList.toggle("is-an", depot.mode() === "batch");
  }
  if (typeof MutationObserver == "function") {
    new MutationObserver(buildAn2).observe(V.ui, { attributes: true, attributeFilter: ["class"] });
  }
  function buildToida() {
    if (store.pages >= store.maxPages) {
      let win = cuaSoHoi({ tieuDe: "", x: 222, y: 279, w: 334, h: 125, ten: "mtk-toida" });
      h(win);
      buildChu(win, LABELS.toiDa, "mtk-do", 272, 329, 234, 25);
      win.hien();
      return;
    }
    a3.act.onExpand();
  }
  function at(slot, aQ) {
    let slot2 = store.slots.get(slot);
    if (slot2) {
      tooltip.show(slot2.id, () => items.describe(store.slots.get(slot) || slot2, "bag"), 0, 0, {
        anchor: win.cs,
        compare: items.compareFor ? items.compareFor(slot2) : null,
      });
    }
  }
  function au(aP, event) {
    let aR = aP % VALUE_30;
    record2 = { slot: slotOf(aP), el: luoi.cells[aR].el };
    a3.views[aR].root.dispatchEvent(
      new MouseEvent("click", {
        bubbles: true,
        cancelable: true,
        clientX: event.clientX,
        clientY: event.clientY,
      }),
    );
    av();
  }
  a3.menu.show = (aP, aQ, aR) => {
    if (aR.length === 0) {
      return;
    }
    at(record2.slot, record2.el);
    let lopThucDon = buildLopThucDon({
      neo: record2.el,
      trong: win.cs,
      ds: aR.map((item) => ({ chu: item.label, onBam: item.action })),
      cao: true,
      onAn: () => tooltip.hideNow(),
    });
    if (tooltip.visible) {
      tooltip.place();
    }
    let rect = lopThucDon.el.querySelector(".mk-thuc-don").getBoundingClientRect();
    if (
      [tooltip.root, tooltip.root2].some((item) => {
        let rect2 = item.getBoundingClientRect();
        return (
          !item.classList.contains("hidden") &&
          rect2.width > 0 &&
          rect2.left < rect.right + 4 &&
          rect2.right > rect.left - 4 &&
          rect2.top < rect.bottom + 4 &&
          rect2.bottom > rect.top - 4
        );
      })
    ) {
      tooltip.hideNow();
    } else {
      e(lopThucDon, tooltip);
    }
  };
  function av() {
    if (!win.mo || !a3.visible) {
      return;
    }
    a3.page = Math.max(0, Math.min(store.pages - 1, a3.page));
    luoi.datTong(store.pages * VALUE_30);
    if (luoi.trang !== a3.page) {
      luoi.sangTrang(a3.page);
      return;
    }
    luoi.ve();
    buildUnfit();
    let aP = 0,
      aQ = store.pageStart(a3.page);
    for (let index = 0; index < VALUE_30; index++) {
      aP += store.slots.has(aQ + index) ? 1 : 0;
    }
    luoi.datDem(aP, VALUE_30);
    let from = Array.from({ length: store.pages }, (aT, trang) => ({
      chu: String(trang + 1),
      trang: trang,
    })).concat([{ chu: LABELS.moRong }]);
    area.datDs(from, true);
    oe(dien, store.copper);
    buildAn2();
  }
  let xem = getXem({ x: 245, y: 155, w: 336, h: 506, kieu: "sang", vao: win.el }),
    dsElement = x(w("div", "mtk-ds"), { x: 255, y: 161, w: 316, h: 465 });
  win.them(dsElement);
  let demElement = x(w("div", "mtk-dem"), { x: 255, y: 636, w: 316, h: 15 });
  demElement.append(
    x(w("i", "mtk-nua"), { x: 0 }),
    x(w("i", "mtk-vuong"), { x: 86 }),
    w("i", "mtk-vien"),
    x(w("i", "mtk-vuong"), { x: 224 }),
    x(w("i", "mtk-nua"), { x: 234 }),
  );
  let soElement = w("div", "mtk-so");
  demElement.append(soElement);
  win.them(demElement);
  let the2 = getThe({
    ds: [LABELS.danhSach, LABELS2["查看"], LABELS2["取出"]],
    x: 52,
    y: 152,
    kieu: "trai",
    chon: -1,
    vao: win.el,
    onChon: (aP) => {
      if (aP === 0) {
        ride.showBagList();
      } else {
        if (aP === 1) {
          aB(store.mounts.find((mount) => mount.id === ride.selected));
        } else {
          if (ride.selected > 0) {
            store.takeMount(ride.selected);
          }
        }
      }
      the2.datChon(win2.mo ? 0 : -1);
    },
  });
  the2.nodes[0].classList.add("mtk-dai");
  ab("thu", xem, dsElement, demElement, ...the2.nodes);
  let aB = (bagMount) => {
    if (bagMount) {
      ride.act.onLook(bagMount);
    }
  };
  function buildHang() {
    if (!win.mo || !ride.visible) {
      return;
    }
    let aP = ride.rows();
    if (ride.selectedRow >= aP.length) {
      ride.selectedRow = 0;
    }
    dsElement.textContent = "";
    aP.forEach((item, index) => {
      let y = index * 47.5;
      if (item.id === -1) {
        dsElement.append(
          buildNut({
            kieu: "nho",
            chu: LABELS.viTriMoi,
            x: 0,
            y: y - 2.5,
            w: 316,
            onBam: () => {
              ride.selectedRow = index;
              ride.render();
              ride.act.onExpand();
              buildHang();
            },
          }),
        );
        return;
      }
      let aT = x(w("div", "mtk-hang" + (index === ride.selectedRow ? " is-chon" : "")), { y: y });
      aT.dataset.vlTap = "1";
      if (item.mount) {
        let tenElement = w("span", "mtk-ten", item.mount.name);
        aT.append(tenElement, w("span", "mtk-cap", item.mount.grade + LABELS2["级"]));
      } else {
        aT.append(w("span", "mtk-ten", LABELS2["RideDepotListRender#0"]));
      }
      aT.addEventListener("click", () => {
        ride.selectedRow = index;
        ride.render();
        buildHang();
      });
      dsElement.append(aT);
    });
    soElement.textContent = store.mounts.length + "/" + store.mountSlots;
  }
  let win2 = getWin({
    tieuDe: LABELS.danhSach,
    x: 624,
    y: 119,
    w: 330,
    h: 422,
    tieuDeW: 252,
    hoaVan: false,
    ten: "mtk-ds-thu",
    onDong: () => the2.datChon(-1),
  });
  buildBang({ x: 644, y: 168, w: 290, h: 303, vao: win2.el });
  let aE = 0,
    area2 = getArea({
      x: 654,
      y: 178,
      w: 273,
      h: 283,
      dongCao: 43,
      khe: 5,
      vao: win2.el,
      veDong: (aP, aQ, aR) => {
        let thuElement = w("div", "mtk-thu");
        if (aP.state === 1) {
          let qiElement = w("span", "mtk-qi");
          qiElement.style.backgroundImage = 'url("' + src2 + "\x22)";
          thuElement.append(qiElement);
        }
        thuElement.append(w("span", "mtk-ten", aP.name), w("span", "", aP.grade + LABELS2["级"]));
        aR.append(thuElement);
      },
      onChon: (aP, aQ) => {
        aE = aQ;
      },
    });
  buildNut({
    kieu: "nho",
    chu: LABELS2["查看"],
    x: 644,
    y: 481,
    w: 128,
    vao: win2.el,
    onBam: () => aB(store.bagMounts[aE]),
  });
  buildNut({
    kieu: "nho",
    chu: LABELS2["RideListPanel#存入"],
    x: 806,
    y: 481,
    w: 128,
    vao: win2.el,
    onBam: () => {
      let bagMount = store.bagMounts[aE];
      if (bagMount) {
        store.saveMount(bagMount.id);
      }
    },
  });
  function aG() {
    if (win2.mo) {
      aE = Math.max(0, Math.min(store.bagMounts.length - 1, aE));
      area2.datDs(store.bagMounts, true);
      area2.datChon(aE);
    }
  }
  ride.showBagList = () => {
    store.refreshMounts();
    aE = 0;
    win2.hien();
    aG();
    the2.datChon(0);
  };
  let aH = ride.afterClose.bind(ride);
  ride.afterClose = () => {
    win2.an();
    aH();
  };
  function aI() {
    if (!(a3.visible || ride.visible)) {
      win.an();
      return;
    }
    let visible = a3.visible;
    the.datChon(visible ? 0 : 1);
    record.vp.forEach((item) => item.classList.toggle("hidden", !visible));
    record.thu.forEach((item) => item.classList.toggle("hidden", visible));
    if (!win.mo) {
      win.hien();
    }
  }
  a3.open = () => {
    a3.page = 0;
    store.request();
    a3.visible = true;
    a3.render();
    win.hien();
    aI();
    av();
  };
  a3.close = () => {
    if (a3.visible) {
      a3.visible = false;
      a3.afterClose();
      aI();
    }
  };
  ride.open = () => {
    store.request();
    ride.visible = true;
    ride.selectedRow = 0;
    ride.render();
    win.hien();
    aI();
    buildHang();
  };
  ride.close = () => {
    if (ride.visible) {
      ride.visible = false;
      ride.afterClose();
      aI();
    }
  };
  store.onChange((aP) => {
    if (aP === "slots" || aP === "state") {
      av();
    }
    if (aP === "mounts" || aP === "state") {
      buildHang();
      aG();
    }
  });
  items.onChange((aP) => {
    if (aP === "defs" || aP === "self" || aP === "bag") {
      av();
    }
  });
  let win3 = null,
    aK = () => {
      if (win3) {
        win3.huy();
        win3 = null;
      }
    },
    aL = () => {
      aK();
      dongHop();
    };
  function buildPhim(copper, copper2, aR) {
    aK();
    let win = getWin({
      tieuDe: "",
      x: 564,
      y: 238,
      w: 305,
      h: 281,
      hoaVan: false,
      ten: "mtk-phim",
      onDong: () => aK(),
    });
    win.el.dataset.stack = "modal";
    win.el.style.zIndex = "55";
    h(win);
    let aT = copper > 0 ? String(copper) : "",
      aU = (aX) => {
        aT = aX === "" ? "" : String(Math.min(Number(aX), copper2));
        aR(Number(aT) || 0);
      },
      buildPhim = (aX, x2, y, b0) => {
        let b1 = buildAn(
          getBuff(w("button", "mnv-phim" + (/^\d$/.test(aX) ? " mnv-phim-so" : ""), aX), 68, 39, {
            x: 16,
            y: 15,
          }),
        );
        b1.type = "button";
        x(b1, { x: x2, y: y, w: 68, h: 39 });
        b1.addEventListener("click", b0);
        win.them(b1);
      },
      list = [599, 683, 767];
    for (let index = 1; index <= 9; index++) {
      buildPhim(String(index), list[(index - 1) % 3], 278 + 54 * Math.floor((index - 1) / 3), () =>
        aU((aT + index).replace(/^0+/, "")),
      );
    }
    buildPhim("Xoá", list[0], 440, () => aU(aT.slice(0, -1)));
    buildPhim("0", list[1], 440, () => {
      if (aT !== "") {
        aU(aT + "0");
      }
    });
    buildPhim(LABELS2["确定"], list[2], 440, () => aK());
    win.hien();
    win3 = win;
  }
  copperPrompt.open = (aP) => {
    let win = cuaSoHoi({
      tieuDe: aP.take ? LABELS2["取钱"] : LABELS2["存钱"],
      x: 101,
      y: 232,
      w: 454,
      h: 287,
      tieuDeW: 268,
    });
    h(win);
    let copper = Math.max(0, Math.floor(aP.total)),
      copper2 = 0;
    buildBang({ x: 121, y: 276, w: 414, h: 139, vao: win.el });
    buildChu(
      win,
      LABELS2[aP.take ? "GetPanel#0" : "SavePanel#0"].trim(),
      "mhl-chu-ngoc mtk-phai",
      124,
      277,
      166,
      48,
    );
    let dien = buildDien({ x: 300, y: 286, w: 225, h: 30, hinh: src, so: 0, vao: win.el });
    oe(dien, copper);
    buildChu(
      win,
      LABELS2[aP.take ? "GetPanel#1" : "SavePanel#1"].trim(),
      "mhl-chu-vang mtk-phai",
      124,
      316,
      170,
      50,
    );
    let dien2 = buildDien({ x: 299, y: 325.5, w: 226, h: 30, hinh: src, so: 0, vao: win.el });
    dien2.el.dataset.vlTap = "1";
    let aV = (copper3) => {
      copper2 = Math.min(Math.max(0, Math.floor(copper3)), copper);
      oe(dien2, copper2);
    };
    aV(0);
    dien2.el.addEventListener("click", () => buildPhim(copper2, copper, aV));
    buildNut({
      kieu: "nho",
      chu: LABELS.max,
      x: 421,
      y: 365,
      w: 103,
      vao: win.el,
      onBam: () => {
        aV(copper);
        aK();
      },
    });
    buildNut({
      kieu: "to",
      chu: LABELS2["确定"],
      x: 123,
      y: 434,
      w: 200,
      vao: win.el,
      onBam: () => {
        let aW = copper2;
        aL();
        aP.onOk(aW);
      },
    });
    buildNut({
      kieu: "to",
      chu: LABELS2["取消"],
      x: 333,
      y: 434,
      w: 200,
      vao: win.el,
      onBam: () => aL(),
    });
    win.hien();
  };
  copperPrompt.hide = () => aL();
  let hopVT = null,
    aO = null;
  expandPrompt.open = (aP) => {
    if (!hopVT) {
      hopVT = getHopVT({
        ten: "mtk-mo-rong",
        x: 674,
        y: 188,
        h: 434,
        dx: -10,
        dy: 14,
        nenToi: true,
        text: {
          buy: LABELS2["购买"],
          how: LABELS2["获得途径"],
          ok: LABELS2["确定"],
          cancel: LABELS2["取消"],
        },
        onMua: (itemId) => V.bus.emit("mall:quote", { itemId: itemId }),
        onDongY: () => {
          if (aO && aO.have >= aO.need) {
            let onOk = aO.onOk;
            expandPrompt.hide();
            onOk();
          }
        },
        onHuy: () => expandPrompt.hide(),
      });
    }
    aO = aP;
    let aQ = E(aP);
    hopVT.ve({
      title: LABELS2["格数扩展"],
      need: aQ.need,
      name: aQ.itemName,
      def: aP.def,
      itemId: aP.itemId,
      have: aP.have,
      needN: aP.need,
      enough: aP.have >= aP.need,
      hideMua: false,
      ways: aQ.plain ? aQ.ways : aQ.ways.slice(0, 2),
      ask: aQ.ask,
      gain: aQ.note,
    });
    hopVT.w.hien();
  };
  expandPrompt.hide = () => {
    aO = null;
    if (hopVT) {
      hopVT.w.an();
    }
  };
}
export { buildThuKhoa as dung };
