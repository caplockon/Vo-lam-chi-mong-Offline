import {
  A as getWin,
  B as getThe,
  C as buildBang,
  D as getXem,
  F as buildNut,
  I as buildDien,
  L as getLuckSo,
  R as buildHopHoi,
  ba as getHead,
  ca as buildLuoi,
  p as m,
  q as n,
  u as getBuff,
} from "../ui-kit/mobile-window.js";
import { a as VALUE_731649, b as getTextContent, c as r } from "./expand-bag-prompt.js";
import { b as s } from "./item-menu.js";
import { e as getTextContent2 } from "../ui-kit/progress-bar.js";
import { e as VALUE_500 } from "./item-actions.js";
import { l as v } from "./item-store.js";
import { n as w } from "./item-descriptions.js";
import {
  B as y,
  a as LABELS,
  p as VALUE_30,
  q as VALUE_10,
  t as VALUE_2,
} from "../equipment/equipment-attributes.js";
import { a as iconPath } from "../ui-kit/item-icon-url.js";
import { d as G } from "../ui-kit/item-tooltip-bindings.js";
import { i as H } from "../core/hotkeys-and-open-events.js";
import { c as J, g as L } from "../ui-kit/alert-dialog.js";
import { j as M } from "../ui-kit/window-placement.js";
import { x as getSrc } from "../core/environment.js";
var Gt = [
  { chu: "Đồng", x: 673, y: 473, hinh: "/art/program526/skin/ui.tse/ui.ico.money.copper.png" },
  {
    chu: "TPoint",
    key: "gold",
    x: 868,
    y: 473,
    hinh: "/art/program526/skin/ui.tse/ui.ico.money.silver.png",
  },
  {
    chu: "TPoint khóa",
    key: "locked",
    x: 673,
    y: 533,
    hinh: "/art/program526/skin/ui.tse/ui.ico.money.lijin.png",
  },
];
function ae(lopThucDon, tooltip, R) {
  let element = lopThucDon.el.querySelector(":scope > .mk-che");
  if (!element) {
    return;
  }
  let V = () => {
      if (!element.isConnected) {
        mutationObserver.disconnect();
        return;
      }
      let rect = element.getBoundingClientRect(),
        Z = element.offsetWidth / (rect.width || 1),
        a0 = "M0 0H" + element.offsetWidth + "V" + element.offsetHeight + "H0Z";
      for (let a1 of [tooltip.root, tooltip.root2]) {
        let rect2 = a1.getBoundingClientRect();
        if (!a1.classList.contains("hidden") && rect2.width > 0) {
          a0 +=
            "M" +
            (rect2.left - rect.left) * Z +
            "\x20" +
            (rect2.top - rect.top) * Z +
            "h" +
            rect2.width * Z +
            "v" +
            rect2.height * Z +
            "h" +
            -rect2.width * Z +
            "Z";
        }
      }
      if (R && Date.now() < R.het) {
        let rect2 = R.el.getBoundingClientRect();
        if (rect2.width > 0) {
          a0 +=
            "M" +
            (rect2.left - rect.left) * Z +
            "\x20" +
            (rect2.top - rect.top) * Z +
            "h" +
            rect2.width * Z +
            "v" +
            rect2.height * Z +
            "h" +
            -rect2.width * Z +
            "Z";
        }
      }
      element.style.clipPath = "path(evenodd, '" + a0 + "\x27)";
    },
    mutationObserver = new MutationObserver(V);
  for (let X of [tooltip.root, tooltip.root2]) {
    mutationObserver.observe(X, {
      attributes: true,
      attributeFilter: ["style", "class"],
      childList: true,
    });
  }
  V();
  if (R) {
    setTimeout(V, Math.max(0, R.het - Date.now()) + 5);
  }
}
function buildChu(win, text, R, x, y, w, h) {
  let Z = n(m("div", "mhl-chu " + (R || ""), text), { x: x, y: y, w: w, h: h });
  win.them(Z);
  return Z;
}
function Et(win) {
  win.cs.insertBefore(
    getXem({ x: 0, y: 46, w: win.w, h: win.h - 46, kieu: "toi" }),
    win.cs.children[1],
  );
}
function buildHop() {
  let win = null,
    dongHop = () => {
      if (win) {
        win.huy();
        win = null;
      }
    };
  function cuaSoHoi(S) {
    dongHop();
    let win2 = getWin({
      ...S,
      hoaVan: false,
      ten: S.ten || "mhl-hop",
      onDong: () => {
        dongHop();
        if (S.onDong) {
          S.onDong();
        }
      },
    });
    win2.el.dataset.stack = "modal";
    win2.el.style.zIndex = "54";
    win2.el.insertBefore(m("div", "mk-che"), win2.el.firstChild);
    win = win2;
    return win2;
  }
  return { cuaSoHoi: cuaSoHoi, dongHop: dongHop };
}
function getHopVT(P) {
  let dx = P.dx || 0,
    dy = P.dy || 0,
    win = getWin({
      tieuDe: "",
      x: P.x != null ? P.x : 684,
      y: P.y != null ? P.y : 184,
      w: 450,
      h: P.h || 424,
      tieuDeW: 250,
      hoaVan: false,
      ten: P.ten || "mhl-mo-rong",
    });
  if (P.nenToi) {
    Et(win);
  }
  let V = (how, a8, a9, aa, w, h) => buildChu(win, how, a8, a9 + dx, aa + dy, w, h),
    chuVienElement = V("", "mhl-chu-vien", 704, 208, 410, 27);
  buildBang({ x: 725.5 + dx, y: 245 + dy, w: 123, h: 184, vao: win.el });
  let chuCamElement = V("", "mhl-chu-cam", 729.5, 245, 115, 54),
    head = getHead({ x: 757 + dx, y: 299 + dy, vao: win.el }),
    demElement = V("", "mhl-dem", 742, 362, 90, 15),
    record = { itemId: 0, have: 0 };
  G(head.el, () =>
    record.itemId > 0 ? { id: record.itemId, count: Math.max(record.have, 1) } : null,
  );
  let nut = buildNut({
    kieu: "nho",
    chu: P.text.buy,
    x: 736.5 + dx,
    y: 379 + dy,
    w: 100,
    vao: win.el,
    onBam: () => P.onMua(record.itemId),
  });
  V(P.text.how, "mhl-chu-cam", 858.5, 245, 234, 27);
  let chuNgocElement = V("", "mhl-chu-ngoc mhl-trai", 858.5, 277, 234, 108);
  win.them(n(m("div", "mhl-ke"), { x: 704 + dx, y: 438.5 + dy, w: 410, h: 1 }));
  let chuCamElement2 = V("", "mhl-chu-cam", 704, 449, 410, 27),
    chuXanhElement = V("", "mhl-chu-xanh", 704, 476, 410, 27),
    nut2 = buildNut({
      kieu: "to",
      chu: P.text.ok,
      x: 704 + dx,
      y: 523 + dy,
      w: 200,
      vao: win.el,
      onBam: () => P.onDongY(),
    });
  buildNut({
    kieu: "to",
    chu: P.text.cancel,
    x: 914 + dx,
    y: 523 + dy,
    w: 200,
    vao: win.el,
    onBam: () => P.onHuy(),
  });
  return {
    w: win,
    ve(a7) {
      record = a7;
      win.tieuDe(a7.title);
      chuVienElement.textContent = a7.need;
      chuVienElement.classList.toggle("is-thieu", !a7.enough);
      chuCamElement.textContent = a7.name;
      head.datDo({ hinh: a7.def ? iconPath(a7.def.icon) : "", tat: !a7.enough, nhan: a7.name });
      demElement.textContent = a7.have + "/" + a7.needN;
      nut.classList.toggle("hidden", a7.hideMua);
      chuNgocElement.textContent = a7.ways.join("\x0a");
      chuCamElement2.textContent = a7.ask;
      chuXanhElement.textContent = a7.gain;
      nut2.datTat(!a7.enough);
    },
  };
}
function buildUnfit(a0) {
  let items = a0.game && a0.game.items;
  if (!items || !items.bag || !items.store || !items.actions) {
    return;
  }
  a0.addStyle("css/m/hanh-ly.css");
  let { bus } = a0,
    bag = items.bag,
    store = items.store,
    actions = items.actions,
    tooltip = items.tooltip,
    prompt = items.prompt,
    expand = bag.ui.expand,
    record = { gold: 0, locked: 0 };
  bus.on("wallet:state", (payload) => {
    record.gold = Number(payload && payload.gold) || 0;
    record.locked = Number(payload && payload.locked) || 0;
    aB();
  });
  let page = 0,
    win = null,
    win2 = null,
    record2 = { slot: 0, el: null },
    slotOf = (aR) => store.pageStart(Math.floor(aR / VALUE_30)) + (aR % VALUE_30),
    ag = () => !!(items.picking && items.picking());
  function layDo(aR) {
    let slot = store.slots.get(slotOf(aR)),
      def = slot ? store.def(slot.id) : undefined;
    if (!slot || !def) {
      return {};
    }
    let aU = actions.unfit(def);
    return {
      hinh: iconPath(def.icon),
      so: slot.count,
      pc: slot.quality >= 2 ? slot.quality : "",
      khoa: !!slot.bind && !aU,
      nhan: def.name,
      hetHan: y(slot),
    };
  }
  function buildUnfit(aR) {
    let now = Date.now();
    aR.cells.forEach((cell, index) => {
      let aV = slotOf(aR.trang * VALUE_30 + index),
        slot = store.slots.get(aV),
        def = slot ? store.def(slot.id) : undefined;
      cell.el.dataset.slot = slot ? String(aV) : "";
      cell.el.classList.toggle("mhl-unfit", !!def && actions.unfit(def));
      cell.el.classList.toggle(
        "mhl-hong",
        !!(def && def.kind === VALUE_2 && slot.durMax > 0 && slot.dur <= 0),
      );
      let element = cell.el.querySelector(".mhl-cd"),
        duration = slot ? store.cooldownLeft(slot.id, now) : 0;
      if (element && element.anim) {
        element.anim.cancel();
        element.anim = null;
      }
      if (duration > 0) {
        if (!element) {
          element = m("div", "mhl-cd");
          cell.el.append(element);
        }
        let total = Math.max((store.cooldowns.get(slot.id) || {}).total || duration, duration);
        if (typeof element.animate == "function") {
          element.anim = element.animate(w((1 - duration / total) * 360), {
            duration: duration,
            easing: "linear",
          });
        }
      }
    });
  }
  function aj(aR, event, aT) {
    let slot = slotOf(aR);
    record2 = { slot: slot, el: aT };
    let bagView = bag.bagViews[0];
    bagView.slot = slot;
    bagView.root.dispatchEvent(
      new MouseEvent("click", {
        bubbles: true,
        cancelable: true,
        clientX: event.clientX,
        clientY: event.clientY,
      }),
    );
    aG();
    aF();
  }
  function ak(slot, anchor) {
    let slot2 = store.slots.get(slot);
    if (slot2) {
      tooltip.show(slot2.id, () => actions.describe(slot), 0, 0, {
        anchor: anchor,
        compare: () => actions.describeWorn(slot),
      });
    }
  }
  let al = (slot, aS) => (!v(slot) && bag.visible && win && win.mo ? win.cs : aS),
    am = actions.press.bind(actions);
  actions.press = (slot, aS, aT, aU = null) => {
    if (actions.now() < actions.dcUntil) {
      am(slot, aS, aT, aU);
      return;
    }
    actions.dcUntil = actions.now() + VALUE_500;
    let aV = record2.slot === slot && record2.el ? record2.el : aU;
    record2 = { slot: 0, el: null };
    let action = actions.at(slot);
    if (action) {
      tooltip.show(action.it.id, () => actions.describe(slot), 0, 0, {
        anchor: al(slot, aV),
        compare: () => actions.describeWorn(slot),
        actions: actions.menuEntries(slot),
      });
    }
  };
  let the = null,
    pages = -1,
    ap = null,
    nut = null,
    nut2 = null,
    diens = [];
  function buildHanhLy() {
    win = getWin({
      tieuDe: "Hành lý",
      x: 653,
      y: 87,
      w: 537,
      h: 569,
      tieuDeW: 327,
      ten: "mhl-hanh-ly",
      onDong: () => bag.close(),
    });
    buildBang({ x: 673, y: 128, w: 380, h: 342, vao: win.el });
    ap = az(678, 133, { x: 672, y: 443 }, win.el);
    for (let aT of Gt) {
      let nhanTienElement = n(m("div", "mhl-nhan-tien", aT.chu), {
        x: aT.x,
        y: aT.y,
        w: 185,
        h: 27,
      });
      win.them(nhanTienElement);
      diens.push(
        buildDien({
          x: aT.x,
          y: aT.y + 27,
          w: 184,
          h: 30,
          hinh: getSrc(aT.hinh),
          so: 0,
          vao: win.el,
        }),
      );
    }
    nut2 = buildNut({
      kieu: "nho",
      chu: aw(".mall-bag-withdraw", "Rút Tpoint"),
      x: 868,
      y: 540,
      w: 185,
      khe: { y: 11 },
      vao: win.el,
      onBam: () => bus.emit("mall:m-rut"),
    });
    nut2.classList.add("mhl-rut-nut");
    let w = 91.25;
    [
      ["Sắp xếp", (nut) => ax(nut)],
      ["Khóa", () => bus.emit("bagpass:m", { what: "mo" })],
      ["Bán hàng", () => ay()],
      ["Tách", () => items.pickOnce((slot) => actions.askSplit(slot))],
    ].forEach(([chu, second], index) => {
      let nut = buildNut({
        kieu: "nho",
        chu: chu,
        x: 673 + index * 96.25,
        y: 596,
        w: w,
        khe: { x: 5, y: 11, lap: [index === 0 ? 0 : 2.5, index === 3 ? 5 : 2.5] },
        vao: win.el,
        onBam: () => second(nut),
      });
      nut.classList.add("mhl-nut-hang");
    });
    nut = buildNut({
      kieu: "nho",
      chu: "Mở rộng",
      x: 1063,
      y: 596,
      w: 107,
      khe: { x: 10, y: 10, lap: [5, 0] },
      vao: win.el,
      onBam: () => expand.show(),
    });
    nut.classList.add("mhl-nut-hang");
    let withdraw = a0.game.withdraw;
    if (withdraw && typeof withdraw.onChange == "function") {
      withdraw.onChange(() => av());
    }
    av();
  }
  function av() {
    if (nut2) {
      let withdraw = a0.game.withdraw;
      nut2.classList.toggle("hidden", !(withdraw && withdraw.state && withdraw.state.available));
    }
  }
  function aw(aR, aS) {
    let element = bag.body.querySelector(aR);
    return element && element.textContent ? element.textContent : aS;
  }
  function ax(nut) {
    store.sort();
    nut.datTat(true);
    setTimeout(() => nut.datTat(false), 5000);
  }
  function ay() {
    let element = bag.body.querySelector(".st-bag-mine");
    if (element && !element.classList.contains("hidden")) {
      element.click();
    }
  }
  function az(x, y, dem, vao) {
    let luoi = buildLuoi({
      x: x,
      y: y,
      cot: 6,
      hang: 5,
      buocX: 62,
      buocY: 62,
      tong: store.pages * VALUE_30,
      dem: dem,
      layDo: layDo,
      vao: vao,
      onBam: (aW, event) => aj(aW, event, luoi.cells[aW % VALUE_30].el),
      onGiu: (aW) => ak(slotOf(aW), al(slotOf(aW), luoi.cells[aW % VALUE_30].el)),
      keo: {
        loai: "tui",
        slotOf: slotOf,
        duocKeo: () =>
          !ag() &&
          !actions.ui.sellMode() &&
          !(actions.ui.move && actions.ui.move.from() !== 0) &&
          !document.querySelector(".mk-frame.mdq-kham:not(.hidden)"),
        batDau: () => {
          tooltip.hideNow();
        },
        nhan: (aW, slot, slot2) => {
          if (aW === "tui") {
            actions.dropOn(slot, slot2);
          } else {
            if (aW === "kho" && a0.game.depot && a0.game.depot.store.slots.has(slot)) {
              a0.game.depot.store.fetch(slot, slot2);
            }
          }
        },
      },
      onTrang: (page2) => {
        page = page2;
        aF();
      },
    });
    return luoi;
  }
  function buildTheDau() {
    let pages2 = store.pages;
    if (pages2 !== pages) {
      pages = pages2;
      if (the) {
        the.nodes.forEach((node) => node.remove());
      }
      the = getThe({
        ds: Array.from({ length: pages2 }, (aS, aT) => String(aT + 1)),
        x: 1063,
        y: 128,
        kieu: "trang",
        vao: win.el,
        onChon: (aS) => {
          page = aS;
          aF();
        },
      });
      nut.classList.toggle("hidden", pages2 >= VALUE_10);
      the.nodes[0].classList.add("mhl-the-dau");
    }
    the.datChon(page);
  }
  function aB() {
    if (diens.length !== 0) {
      diens[0].datSo(store.copper);
      diens[1].datSo(record.gold);
      diens[2].datSo(record.locked);
    }
  }
  let aC = null,
    trangOElement = null;
  function buildChon() {
    win2 = getWin({
      tieuDe: "Chọn vật phẩm",
      x: 448,
      y: 139,
      w: 420,
      h: 439,
      tieuDeW: 327,
      ten: "mhl-chon",
      onDong: () => {
        items.pickOnce(null);
        bag.close();
      },
    });
    buildBang({ x: 468, y: 180, w: 380, h: 318, vao: win2.el });
    aC = az(473, 185, null, win2.el);
    let nut = buildNut({
      kieu: "nho",
      chu: "Sắp xếp",
      x: 468,
      y: 518,
      w: 97.5,
      vao: win2.el,
      onBam: () => ax(nut),
    });
    buildNut({
      kieu: "nho",
      chu: "Tách",
      x: 750.5,
      y: 518,
      w: 97.5,
      vao: win2.el,
      onBam: () => items.pickOnce((slot) => actions.askSplit(slot)),
    });
    let buildMui = (aT, x, aV) => {
      let neo = n(m("button", "mhl-mui " + aT), { x: x, y: 520.5, w: 17.5, h: 35 });
      neo.type = "button";
      neo.setAttribute("aria-label", aV < 0 ? "Trang trước" : "Trang sau");
      getBuff(neo, 17.5, 35, { x: 15 });
      neo.addEventListener("click", () => {
        page = Math.max(0, Math.min(store.pages - 1, page + aV));
        aF();
      });
      win2.them(neo);
    };
    buildMui("mhl-mui-trai", 585.5, -1);
    buildMui("mhl-mui-phai", 713, 1);
    trangOElement = n(m("div", "mhl-trang-o"), { x: 618, y: 523, w: 80, h: 30 });
    win2.them(trangOElement);
  }
  function aF() {
    if (bag.visible) {
      page = Math.max(0, Math.min(store.pages - 1, page));
      for (let aR of [ap, aC]) {
        if (aR) {
          aR.datTong(store.pages * VALUE_30);
          aR.sangTrang(page);
          buildUnfit(aR);
        }
      }
      if (win && win.mo) {
        buildTheDau();
        let aS = 0,
          aT = store.pageStart(page);
        for (let index = 0; index < VALUE_30; index++) {
          aS += store.slots.has(aT + index) ? 1 : 0;
        }
        ap.datDem(aS, VALUE_30);
        aB();
      }
      if (trangOElement) {
        trangOElement.textContent = page + 1 + "/" + store.pages;
      }
    }
  }
  function aG() {
    if (bag.visible) {
      if (ag()) {
        if (!win2) {
          buildChon();
        }
        if (win) {
          win.an();
        }
        win2.hien();
      } else {
        if (!win) {
          buildHanhLy();
        }
        if (win2) {
          win2.an();
        }
        win.hien();
      }
    }
  }
  bag.open = () => {
    if (!(!bag.visible && H())) {
      if (!bag.visible) {
        page = 0;
      }
      bag.visible = true;
      aG();
      aF();
    }
  };
  bag.close = () => {
    if (bag.visible) {
      bag.visible = false;
      if (win) {
        win.an();
      }
      if (win2) {
        win2.an();
      }
      bag.afterClose();
    }
  };
  bag.toggle = () => {
    let win3 = ag() ? win2 : win;
    if (bag.visible && win3 && win3.mo && !M(win3.el)) {
      bag.close();
    } else {
      bag.open();
    }
  };
  let pickOnce = items.pickOnce;
  items.pickOnce = (aR) => {
    pickOnce(aR);
    aG();
    aF();
  };
  store.onChange((aR) => {
    if (aR === "bag" || aR === "defs" || aR === "cooldown" || aR === "self" || aR === "expand") {
      aF();
    }
  });
  let { cuaSoHoi, dongHop } = buildHop(),
    aK = prompt.hide.bind(prompt);
  prompt.hide = () => {
    dongHop();
    aK();
  };
  prompt.ask = (aR) => {
    let max = Math.max(1, Math.floor(aR.max)),
      giaTri = Math.min(max, Math.max(1, Math.floor(aR.value || 1)));
    if (aR.stepMax != null) {
      let win = cuaSoHoi({ tieuDe: aR.title, x: 660, y: 268, w: 450, h: 228, tieuDeW: 220 });
      buildChu(win, aR.text, "mhl-chu-ngoc", 690, 315, 394, 27);
      let luckSo = getLuckSo({
        x: 777,
        y: 352,
        w: 110,
        khe: 10,
        min: 1,
        max: max,
        giaTri: giaTri,
        vao: win.el,
      });
      getBuff(luckSo.el.children[1], 110, 39, { x: 10, y: 40 });
      buildNut({
        kieu: "to",
        chu: "Đồng Ý",
        x: 682,
        y: 411,
        w: 200,
        khe: { x: 10, lap: [0, 5] },
        vao: win.el,
        onBam: () => {
          let giaTri = luckSo.giaTri;
          dongHop();
          aR.onOk(giaTri);
        },
      });
      buildNut({
        kieu: "to",
        chu: "Hủy",
        x: 892,
        y: 411,
        w: 200,
        khe: { x: 10, lap: [5, 0] },
        vao: win.el,
        onBam: () => dongHop(),
      });
      win.hien();
      return;
    }
    let win = cuaSoHoi({ tieuDe: aR.title, x: 450, y: 263, w: 450, h: 256, tieuDeW: 300 });
    buildBang({ x: 470, y: 302, w: 410, h: 111, vao: win.el });
    buildChu(win, aR.text, "mhl-chu-vang", 478, 305, 394, 44);
    let luckSo = getLuckSo({
      x: 565,
      y: 351,
      w: 110,
      khe: 10,
      min: 1,
      max: max,
      giaTri: giaTri,
      vao: win.el,
    });
    getBuff(luckSo.el.children[1], 110, 39, { x: 10, y: 40 });
    buildNut({
      kieu: "vang",
      chu: "Đồng ý",
      x: 505.5,
      y: 434,
      w: 150,
      vao: win.el,
      onBam: () => {
        let giaTri = luckSo.giaTri;
        dongHop();
        aR.onOk(giaTri);
      },
    });
    buildNut({
      kieu: "to",
      chu: "Hủy",
      x: 695.5,
      y: 434,
      w: 150,
      vao: win.el,
      onBam: () => dongHop(),
    });
    win.hien();
  };
  prompt.confirm = (aR) => {
    let win = cuaSoHoi({ tieuDe: aR.title, x: 404, y: 210, w: 473, h: 300, tieuDeW: 309 });
    Et(win);
    buildBang({ x: 424, y: 254, w: 433, h: 151, vao: win.el });
    buildChu(win, aR.text, "mhl-chu-vang", 434, 262, 413, 40);
    if (aR.item) {
      let chu = buildChu(win, aR.item.name, "", 434, 306, 413, 27);
      chu.style.color = aR.item.color || "";
    }
    if (aR.info) {
      buildChu(win, aR.info, "mhl-chu-xanh", 434, 340, 413, 54);
    }
    let aT = false,
      onBam = () => {
        if (!aT) {
          aT = true;
          dongHop();
          aR.onOk();
        }
      };
    if (aR.swap) {
      buildNut({
        kieu: "to",
        chu: "Hủy",
        x: 431,
        y: 425,
        w: 200,
        vao: win.el,
        onBam: () => dongHop(),
      });
      buildNut({ kieu: "vang", chu: "Đồng ý", x: 650, y: 425, w: 200, vao: win.el, onBam: onBam });
    } else {
      buildNut({ kieu: "vang", chu: "Đồng ý", x: 541, y: 425, w: 200, vao: win.el, onBam: onBam });
    }
    win.hien();
    if (aR.enterKey) {
      let aW = (event) => {
        if (!win.el.isConnected) {
          window.removeEventListener("keydown", aW, true);
          return;
        }
        let target = event.target;
        if (!(
          !(event.code === "Enter" || event.code === "NumpadEnter" || event.key === "Enter") ||
          L() > 0 ||
          (target &&
            (target.tagName === "INPUT" ||
              target.tagName === "TEXTAREA" ||
              target.isContentEditable === true))
        )) {
          event.preventDefault();
          event.stopImmediatePropagation();
          if (!event.repeat) {
            J(event.key);
            onBam();
          }
        }
      };
      window.addEventListener("keydown", aW, true);
    }
  };
  let destroyTip = actions.ui.destroyTip,
    hopHoi = null;
  destroyTip.show = (aR = s) => {
    destroyTip.setText(aR);
    destroyTip.visible = true;
    if (hopHoi) {
      return;
    }
    let hopHoi2 = buildHopHoi({
      tieuDe: "【" + LABELS["温馨提示"] + "】",
      chu: aR.split("<br>").join("\x0a"),
      huy: null,
      nenToi: true,
    });
    hopHoi = hopHoi2;
    hopHoi2.then(() => {
      if (hopHoi === hopHoi2) {
        hopHoi = null;
        destroyTip.visible = false;
      }
    });
  };
  let aN = destroyTip.hide.bind(destroyTip);
  destroyTip.hide = () => {
    let aR = hopHoi;
    hopHoi = null;
    if (aR) {
      aR.dong();
    }
    aN();
  };
  let aO = null;
  expand.show = () => {
    if (!aO) {
      aO = emitMallQuote();
    }
    aO.ve();
    aO.w.hien();
  };
  let aP = expand.hide.bind(expand);
  expand.hide = () => {
    if (aO) {
      aO.w.an();
    }
    aP();
  };
  store.onChange((aR) => {
    if (aO && aO.w.mo && (aR === "bag" || aR === "defs" || aR === "expand")) {
      aO.ve();
    }
  });
  function emitMallQuote() {
    let aR = r(store),
      hopVT = getHopVT({
        text: { buy: aR.text.buy, how: aR.text.how, ok: aR.text.ok, cancel: aR.text.cancel },
        onMua: (itemId) => bus.emit("mall:quote", { itemId: itemId }),
        onDongY: () => {
          if (r(store).enough) {
            expand.hide();
            store.expand();
          }
        },
        onHuy: () => expand.hide(),
      });
    return {
      w: hopVT.w,
      ve() {
        let aT = r(store),
          name = aT.def ? aT.def.name : "";
        hopVT.ve({
          title: aT.text.title,
          need: getTextContent(aT.text.need, [aT.page, aT.need, name]),
          name: name,
          def: aT.def,
          itemId: aT.itemId,
          have: aT.have,
          needN: aT.need,
          enough: aT.enough,
          hideMua: aT.itemId === VALUE_731649,
          ways: [aT.text.way1, aT.text.way2].concat(aT.normal ? [aT.text.way3] : []),
          ask: getTextContent(aT.text.ask, [aT.page]),
          gain: aT.text.gain,
        });
      },
    };
  }
  bus.on("mount:m-hoc", (payload) => {
    if (!payload || typeof payload.run != "function") {
      return;
    }
    let win = cuaSoHoi({
      tieuDe: getTextContent2("RideSkillStudyPanel#学习坐骑技能"),
      x: 83,
      y: 159,
      w: 444,
      h: 348,
      tieuDeW: 250,
    });
    buildChu(
      win,
      getTextContent2("RideSkillStudyPanel#坐骑学习技能"),
      "mhl-chu-ngoc",
      108,
      193,
      394,
      27,
    );
    buildBang({ x: 103, y: 230, w: 404, h: 83, vao: win.el });
    let aT = store.def(payload.id),
      head = getHead({
        x: 112.8,
        y: 240,
        hinh: aT ? iconPath(aT.icon) : "",
        nhan: aT ? aT.name : "",
        vao: win.el,
      });
    G(head.el, () => ({ id: payload.id, count: 1 }));
    buildChu(
      win,
      getTextContent2("RideSkillStudyPanel#确定坐骑学习技能"),
      "mhl-chu-xanh mhl-trai",
      182.8,
      256.5,
      314.5,
      27,
    );
    buildChu(
      win,
      getTextContent2("RideSkillStudyPanel#坐骑技能学习面板注意1"),
      "mhl-chu-cam mhl-trai",
      108,
      323,
      394,
      81,
    );
    buildNut({
      kieu: "to",
      chu: getTextContent2("#确定"),
      x: 100,
      y: 424,
      w: 200,
      vao: win.el,
      onBam: () => {
        dongHop();
        payload.run();
      },
    });
    buildNut({
      kieu: "to",
      chu: getTextContent2("#取消"),
      x: 310,
      y: 424,
      w: 200,
      vao: win.el,
      onBam: () => dongHop(),
    });
    win.hien();
  });
  bus.on("self:info", () => {
    record2 = { slot: 0, el: null };
  });
}
export { ae as a, buildChu as b, Et as c, buildHop as d, getHopVT as e, buildUnfit as f };
