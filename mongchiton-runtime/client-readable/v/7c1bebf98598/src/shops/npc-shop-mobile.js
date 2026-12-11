import { b as buildChu, c as e, d as buildHop } from "../items/bag-mobile-kit.js";
import {
  A as getWin,
  B as getThe,
  C as buildBang,
  F as buildNut,
  L as getLuckSo,
  ba as getHead,
  ea as getArea,
  p,
  q as s,
  u as getBuff,
} from "../ui-kit/mobile-window.js";
import { a as SHOP_TYPE_2, b as NUMBERS2, c as LABELS } from "./npc-shop.js";
import "../guild/siege-tax.js";
import "../items/bag-window.js";
import "../guild/cannon-packets.js";
import "../items/expand-bag-prompt.js";
import "../items/item-menu.js";
import "../ui-kit/progress-bar.js";
import "../ui-kit/text-fit.js";
import "../ui-kit/tooltip-close-button.js";
import "../items/item-actions.js";
import "../items/item-store.js";
import { a as LABELS2, c as LABELS3, j as E } from "../items/item-descriptions.js";
import "../equipment/equipment-attributes.js";
import { a as iconPath } from "../ui-kit/item-icon-url.js";
import "../ui-kit/item-icon.js";
import "../rewards/reward-text.js";
import { d as H } from "../ui-kit/item-tooltip-bindings.js";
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
  w = 267,
  h = 70,
  NUMBERS = [0, 277],
  dongCao = 70,
  VALUE_10 = 10,
  getTextContent = (price) => {
    let price2 = Math.floor(price),
      T = String(price2).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return price > price2 ? T + ",5" : T;
  };
function buildCuaHang(O) {
  let items = O.game && O.game.items,
    shop = items && items.shop;
  if (!items || !shop || !items.prompt) {
    return;
  }
  O.addStyle("css/m/hanh-ly.css");
  O.addStyle("css/m/thu-khoa.css");
  O.addStyle("css/m/cua-hang.css");
  let store = items.store,
    prompt = items.prompt,
    { cuaSoHoi, dongHop } = buildHop(),
    win = getWin({
      tieuDe: "Giao dịch",
      x: 12,
      y: 29,
      w: 628,
      h: 679,
      tieuDeW: 300,
      ten: "mch-cua-hang",
      onDong: () => shop.close(),
    }),
    the = null,
    joined = "";
  buildBang({ x: 32, y: 111, w: 588, h: 517, vao: win.el });
  let area = getArea({
      x: 42,
      y: 121,
      w: 573,
      h: 497,
      dongCao: dongCao,
      khe: VALUE_10,
      kieu: "tron",
      vao: win.el,
      veDong: (al, am, an) => al.forEach((item, index) => an.append(buildO(item, index))),
    }),
    nut = buildNut({
      kieu: "nho",
      chu: "Bán",
      x: 66,
      y: 648,
      w: 150,
      vao: win.el,
      onBam: () => buildMode("sell"),
    }),
    nut2 = buildNut({
      kieu: "nho-vang",
      chu: "Mua",
      x: 256,
      y: 648,
      w: 150,
      vao: win.el,
      onBam: () => buildMode("buy"),
    });
  buildNut({
    kieu: "nho",
    chu: "Sửa đồ",
    x: 446,
    y: 648,
    w: 150,
    vao: win.el,
    onBam: () => shop.ui.repair && shop.ui.repair(),
  });
  function buildMode(al) {
    let am = O.ui.classList.contains("it-mode-" + al);
    shop.ui.setMode(am ? "" : al);
    buildAn();
  }
  function buildAn() {
    nut2.classList.toggle("is-an", O.ui.classList.contains("it-mode-buy"));
    nut.classList.toggle("is-an", O.ui.classList.contains("it-mode-sell"));
  }
  if (typeof MutationObserver == "function") {
    new MutationObserver(buildAn).observe(O.ui, { attributes: true, attributeFilter: ["class"] });
  }
  function buildO(item, index) {
    let def = store.def(item.id),
      vao = s(p("div", "mch-o"), { x: NUMBERS[index], y: 0, w: w, h: h });
    vao.dataset.vlTap = "1";
    getBuff(vao, w, h, { x: 0, y: VALUE_10 });
    let aq = !!def && shop.actions.unfit(def);
    getHead({
      x: 5,
      y: 5,
      hinh: def ? iconPath(def.icon) : "",
      nhan: def ? def.name : "",
      vao: vao,
    }).el.classList.toggle("mhl-unfit", aq);
    vao.append(
      s(p("div", "mch-ten", def ? def.name : ""), { x: 85, y: 5, w: 177, h: 27 }),
      s(p("div", "mhl-nhan-tien", "Đồng"), { x: 85, y: 36.5, w: 45, h: 27 }),
    );
    let xuElement = s(p("span", "mch-xu"), { x: 135, y: 43, w: 20, h: 14 });
    xuElement.style.backgroundImage = 'url("' + src + "\x22)";
    vao.append(
      xuElement,
      s(p("div", "mch-gia", String(item.price)), { x: 160, y: 39, w: 100, h: 22 }),
    );
    vao.addEventListener("click", () => emitShopItem(item));
    vao.addEventListener("contextmenu", (event) => {
      event.preventDefault();
      ae(item, vao);
    });
    return vao;
  }
  function emitShopItem(item) {
    items.tooltip.hide();
    shop.buy(item);
    if (store.bus && typeof store.bus.emit == "function") {
      store.bus.emit("shop:item", { id: item.id });
    }
  }
  function ae(item, anchor) {
    let item2 = {
      slot: store.shop ? store.shop.items.indexOf(item) : -1,
      id: item.id,
      count: 1,
      quality: 1,
      dur: 0,
      innate: 0,
      stars: [],
      opts: [],
      typeTip: 0,
    };
    items.tooltip.show(
      item.id,
      () => {
        let def = store.def(item.id);
        return !def || !store.shop
          ? null
          : E(def, item2, {
              level: store.level,
              sex: store.sex,
              party: store.party,
              desc: store.desc(item.id),
              where: "bag",
            });
      },
      0,
      0,
      {
        anchor: anchor,
        actions: [{ label: "Mua", action: () => shop.buy(item) }],
        compare: items.compareFor ? items.compareFor(item2) : null,
      },
    );
  }
  function af() {
    let shop2 = store.shop,
      am = shop2
        ? shop2.shopType === SHOP_TYPE_2
          ? NUMBERS2.map((item) => LABELS3[item])
          : LABELS[shop2.shopType]
            ? [LABELS[shop2.shopType]]
            : []
        : [],
      chon =
        shop2 && shop2.shopType === SHOP_TYPE_2 ? Math.max(0, NUMBERS2.indexOf(shop.party)) : 0,
      joined2 = am.join("|");
    if (joined2 !== joined) {
      joined = joined2;
      if (the) {
        the.nodes.forEach((node) => node.remove());
      }
      the = getThe({
        ds: am,
        x: 32,
        y: 61,
        buoc: 147.3,
        vao: win.el,
        chon: chon,
        onChon: (aq) => {
          if (store.shop && store.shop.shopType === SHOP_TYPE_2) {
            shop.party = NUMBERS2[aq];
            shop.render();
            area.vs.setOffset(0);
          }
        },
      });
      the.nodes.forEach((node) => {
        node.style.width = "146.3px";
      });
    }
    if (the) {
      the.datChon(chon);
    }
  }
  function ag() {
    if (!win.mo) {
      return;
    }
    af();
    let list = shop.buildList(),
      lists = [];
    for (let an = 0; an < list.length; an += 2) {
      lists.push(list.slice(an, an + 2));
    }
    area.datDs(lists, true);
  }
  shop.open = () => {
    shop.visible = true;
    win.hien();
    area.vs.setOffset(0);
  };
  let ah = shop.afterClose.bind(shop);
  shop.afterClose = () => {
    win.an();
    dongHop();
    ah();
  };
  let ai = shop.render.bind(shop);
  shop.render = () => {
    ai();
    ag();
  };
  store.onChange((al) => {
    if (al === "shop" && !store.shop) {
      dongHop();
    }
  });
  let aj = prompt.hide.bind(prompt);
  prompt.hide = () => {
    dongHop();
    aj();
  };
  let ak = prompt.trade.bind(prompt);
  prompt.trade = (al) => {
    if (!al || !al.def) {
      ak(al);
      return;
    }
    let win = cuaSoHoi({
      tieuDe: al.title,
      x: 409,
      y: 226,
      w: 444,
      h: 320,
      tieuDeW: 268,
      ten: "mch-hop",
    });
    e(win);
    win.them(s(p("div", "mch-hop-nen"), { x: 439, y: 280, w: 394, h: 151 }));
    let head = getHead({ x: 439, y: 312, hinh: iconPath(al.def.icon), nhan: al.name, vao: win.el });
    H(head.el, () => ({ id: al.def.id }));
    let chu = buildChu(win, al.name, "mhl-trai mch-hop-ten", 449, 280, 374, 27);
    chu.style.color = al.color && al.color !== LABELS2[1] ? al.color : "";
    for (let [first, y] of [
      ["Giá", 313.5],
      ["Tổng", 353.5],
      ["Số lượng", 398],
    ]) {
      win.them(s(p("div", "mch-hop-nhan", first), { x: 509, y: y, w: 70, h: 27 }));
    }
    let buildHopSo = (y) => {
        let hopSoElement = s(p("div", "mch-hop-so"), { x: 589, y: y, w: 233, h: 22 });
        win.them(hopSoElement);
        return hopSoElement;
      },
      buildHopThue = (hopSo, price, price2) => {
        hopSo.textContent = getTextContent(price);
        if (price2 > 0) {
          let hopThueElement = p("span", "mch-hop-thue", " + " + getTextContent(price2));
          hopSo.append(hopThueElement);
        }
      },
      hopSo = buildHopSo(316),
      hopSo2 = buildHopSo(356);
    buildHopThue(hopSo, al.price, al.tax ? al.tax(1) : 0);
    let max = Math.max(1, Math.floor(al.max)),
      onDoi = (giaTri) => buildHopThue(hopSo2, al.total(giaTri), al.tax ? al.tax(giaTri) : 0),
      luckSo = getLuckSo({
        x: 579,
        y: 392,
        w: 132,
        khe: 10,
        min: 1,
        max: max,
        giaTri: Math.min(max, Math.max(1, Math.floor(al.value || 1))),
        vao: win.el,
        onDoi: onDoi,
      });
    getBuff(luckSo.el.children[1], 132, 39, { x: 10, y: 40 });
    onDoi(luckSo.giaTri);
    buildNut({
      kieu: "to",
      chu: "Đồng ý",
      x: 425,
      y: 461,
      w: 200,
      vao: win.el,
      onBam: () => {
        let giaTri = luckSo.giaTri;
        dongHop();
        al.onOk(giaTri);
      },
    });
    buildNut({
      kieu: "to",
      chu: "Hủy",
      x: 635,
      y: 461,
      w: 200,
      vao: win.el,
      onBam: () => dongHop(),
    });
    win.hien();
  };
  store.onChange((al) => {
    if (al === "defs" || al === "self") {
      ag();
    }
  });
}
export { buildCuaHang as dung };
