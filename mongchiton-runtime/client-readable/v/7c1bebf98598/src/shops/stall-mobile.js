import {
  A as getWin,
  F as buildNut,
  R as buildHopHoi,
  S as buildLopLoiBao,
  ba as getHead,
  ea as getArea,
  ga as j,
  p as k,
  q as l,
} from "../ui-kit/mobile-window.js";
import {
  a as LABELS2,
  f as VALUE_18,
  g as VALUE_12,
  h as NUMBERS2,
  i as getTextContent,
  j as s,
  k as t,
} from "./stall-store.js";
import { o as Buffer } from "../equipment/amulet-window.js";
import "../items/item-store.js";
import "../equipment/equipment-attributes.js";
import { a as iconPath } from "../ui-kit/item-icon-url.js";
import "../core/core-packets.js";
import "../ui-kit/art-loader.js";
import "../ui-kit/alert-dialog.js";
import "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
var Q = [
    { id: NUMBERS2.Item, label: LABELS2["按物品名称"] },
    { id: NUMBERS2.Seller, label: LABELS2["按出售人名称"] },
  ],
  NUMBERS = [49, 270, 190, 60, 126],
  LABELS = ["STT", "Tên", "Người bán", "Cấp", "Số hàng"];
function buildDsCs(w, stall, C) {
  let { book } = stall,
    market = stall.panels.market,
    dsCs = null;
  function buildDsCs() {
    let win = C.cuaSo({
        tieuDe: LABELS2["随身摊位列表"],
        x: 253,
        y: 92,
        w: 754,
        h: 487,
        tieuDeW: 327,
        ten: "mbb-ds-cs",
      }),
      element = C.bang({ x: 272, y: 145, w: 717, h: 292, vao: win.el });
    market.buffer = new Buffer(element);
    let joined = NUMBERS.map((item) => item + "px").join("\x20"),
      dongElement = C.dat(C.tao("div", "mk-dong mbb-ds-dong mbb-ds-dau"), {
        x: 282,
        y: 154,
        w: 695,
        h: 37,
      });
    dongElement.style.gridTemplateColumns = joined;
    LABELS.forEach((item) => dongElement.append(C.tao("span", "mbb-ds-o", item)));
    win.them(dongElement);
    let dsCuonElement = C.dat(C.tao("div", "mbb-ds-cuon"), { x: 282, y: 192, w: 695, h: 235 });
    win.them(dsCuonElement);
    let [first, second] = LABELS2["PlayerShopListPanel#摊位列表搜索"]
      .split(/\s{2,}/)
      .map((item) => item.trim());
    win.them(C.dat(C.tao("div", "mbb-ds-nhan", first), { x: 272, y: 438, w: 200, h: 27 }));
    win.them(C.dat(C.tao("div", "mbb-ds-nhan", second), { x: 674, y: 438, w: 200, h: 27 }));
    let kind = Q[0],
      dienElement = C.dat(C.tao("button", "mk-dien mbb-chon"), { x: 272, y: 469, w: 259, h: 30 });
    dienElement.type = "button";
    C.cham(dienElement, 259, 30, { y: 3 });
    let chonChuElement = C.tao("span", "mbb-chon-chu", kind.label);
    dienElement.append(chonChuElement, C.tao("span", "mbb-chon-mui"));
    win.them(dienElement);
    let dienElement2 = C.dat(C.tao("div", "mk-dien mbb-tha hidden"), {
        x: 272,
        y: 502,
        w: 259,
        h: 75,
      }),
      a8 = Q.map((item, index) => {
        let thaMucElement = C.dat(C.tao("button", "mbb-tha-muc", item.label), {
          x: 0,
          y: 5.5 + index * 37,
          w: 259,
          h: 27,
        });
        thaMucElement.type = "button";
        thaMucElement.addEventListener("click", () => {
          kind = item;
          chonChuElement.textContent = item.label;
          dienElement2.classList.add("hidden");
          buildChon();
        });
        dienElement2.append(thaMucElement);
        return thaMucElement;
      }),
      thaKeElement = C.dat(C.tao("div", "mbb-tha-ke"), { x: 10, y: 37, w: 239, h: 0.5 });
    dienElement2.append(thaKeElement);
    dienElement.addEventListener("click", () => dienElement2.classList.toggle("hidden"));
    let buildChon = () =>
      a8.forEach((item, index) => item.classList.toggle("is-chon", Q[index] === kind));
    buildChon();
    let ab = C.oNhap({
      x: 674,
      y: 469,
      w: 209,
      h: 30,
      khe: { y: 3 },
      vao: win.el,
      onXong: () => onBam(),
    });
    ab.input.addEventListener("input", () => {
      let ao = s(ab.input.value, VALUE_12);
      if (ao !== ab.input.value) {
        ab.input.value = ao;
      }
    });
    ab.input.addEventListener("keydown", (event) => event.stopPropagation());
    let onBam = () => {
      market.keyInput.value = ab.input.value;
      market.kind = kind;
      dienElement2.classList.add("hidden");
      market.search();
    };
    C.nut({
      kieu: "nho",
      chu: LABELS2["搜索"],
      x: 888,
      y: 465,
      w: 100,
      khe: { y: 15 },
      vao: win.el,
      onBam: onBam,
    });
    let dsTongElement = C.dat(C.tao("div", "mbb-ds-tong"), { x: 382, y: 526, w: 120, h: 27 });
    win.them(dsTongElement);
    C.nut({
      kieu: "nho",
      chu: LABELS2["刷新"],
      x: 272,
      y: 520,
      w: 100,
      vao: win.el,
      onBam: () => market.refresh(),
    });
    let af = C.nut({
        kieu: "nho",
        chu: LABELS2["首页"],
        x: 510,
        y: 520,
        w: 48,
        khe: { x: 10 },
        vao: win.el,
        onBam: () => market.turn(1),
      }),
      buildMui = (ao, x, aq, ar, as) => {
        let at = C.dat(C.tao("button", "mbb-mui " + ao), { x: x, y: 523, w: 17.5, h: 35 });
        at.type = "button";
        at.setAttribute("aria-label", aq);
        C.cham(at, 17.5, 35, ar);
        at.addEventListener("click", as);
        win.them(at);
        return at;
      },
      mui = buildMui("mbb-mui-trai", 568, "Trang trước", { x: 10 }, () =>
        market.turn(market.page - 1),
      ),
      dsTrangElement = C.dat(C.tao("div", "mbb-ds-trang"), { x: 600, y: 525, w: 80, h: 30 });
    win.them(dsTrangElement);
    let mui2 = buildMui("mbb-mui-phai", 695, "Trang sau", { x: 11 }, () =>
        market.turn(market.page + 1),
      ),
      ak = C.nut({
        kieu: "nho",
        chu: LABELS2["尾页"],
        x: 724,
        y: 520,
        w: 44,
        khe: { x: 11 },
        vao: win.el,
        onBam: () => market.turn(book.market.pages),
      }),
      al = C.nut({
        kieu: "nho",
        chu: LABELS2["查看摊位"],
        x: 783,
        y: 520,
        w: 100,
        khe: { x: 5 },
        vao: win.el,
        onBam: () => market.viewSelected(),
      }),
      am = C.nut({
        kieu: "nho",
        chu: LABELS2["查看信息"],
        x: 888,
        y: 520,
        w: 99,
        khe: { x: 5, y: 15 },
        vao: win.el,
        onBam: () => {
          let ao = market.current();
          if (ao) {
            market.hooks.info(ao.id);
          }
        },
      }),
      record = {
        win: win,
        ve() {
          let market2 = book.market;
          dsCuonElement.textContent = "";
          market2.rows.forEach((row, index) => {
            let as = C.tao(
              "div",
              "mk-dong mbb-ds-dong" + (index === market.selected ? " is-chon" : ""),
            );
            as.style.gridTemplateColumns = joined;
            as.dataset.vlTap = "1";
            for (let au of [
              String((market2.page - 1) * 10 + index),
              t(row.name),
              t(row.seller),
              String(row.level),
              String(row.items),
            ]) {
              as.append(C.tao("span", "mbb-ds-o", au));
            }
            let now = 0;
            as.addEventListener("click", () => {
              let now2 = Date.now();
              if (market.selected === index && now2 - now < 500) {
                market.viewSelected();
              }
              now = now2;
              market.selected = index;
              [...dsCuonElement.children].forEach((item, index2) =>
                item.classList.toggle("is-chon", index2 === index),
              );
            });
            dsCuonElement.append(as);
          });
          dsCuonElement.scrollTop = 0;
          let ap = market2.rows.length > 0;
          al.datTat(!ap);
          am.datTat(!ap);
          dsTrangElement.textContent = market2.page + "/" + market2.pages;
          af.datTat(market2.page === 1);
          mui.disabled = market2.page === 1;
          ak.datTat(market2.page === market2.pages);
          mui2.disabled = market2.page === market2.pages;
          dsTongElement.textContent = LABELS2["总数"] + "：" + market2.shown;
        },
        dongTha: () => dienElement2.classList.add("hidden"),
      };
    win.them(dienElement2);
    return record;
  }
  let I = () => dsCs || (dsCs = buildDsCs()),
    K = market.render.bind(market);
  Object.defineProperty(market, "visible", {
    get: () => !!(dsCs && dsCs.win.mo),
    set() {},
    configurable: true,
  });
  market.show = () => {
    I().win.hien();
    dsCs.dongTha();
    market.render();
    market.refresh();
  };
  market.close = () => {
    if (dsCs) {
      dsCs.win.dong();
    }
  };
  market.render = () => {
    K();
    if (dsCs) {
      dsCs.ve();
    }
  };
}
var le = (w) => String(w).replace(/<[^>]*>/g, "");
function ce(dongO, x) {
  dongO.type = "text";
  dongO.inputMode = "numeric";
  dongO.maxLength = 9;
  dongO.autocomplete = "off";
  dongO.addEventListener("input", () => {
    let y = dongO.value.replace(/\D/g, "");
    if (y !== dongO.value) {
      dongO.value = y;
    }
  });
  dongO.addEventListener("keydown", (event) => {
    event.stopPropagation();
    if (event.key === "Enter") {
      dongO.blur();
      x();
    }
  });
  dongO.addEventListener("focus", () => dongO.select());
}
function buildGiaO(x, y, w, h, E) {
  let giaOElement = l(k("div", "mbb-gia-o"), { x: x, y: y, w: w, h: h });
  giaOElement.append(k("span", "mbb-gia-ico mbb-ico-" + E));
  return giaOElement;
}
function buildChon(w) {
  let stall = w.game && w.game.stall,
    items = w.game && w.game.items;
  if (!stall || !stall.panels || !items) {
    return;
  }
  w.addStyle("css/m/ban-hang.css");
  let { book } = stall,
    { mine, other, market, showPrompt, buyPrompt } = stall.panels,
    tooltip = items.tooltip;
  stall.api.alert = (a4) => buildLopLoiBao(a4);
  stall.api.ask = (chu, dongY, a6) =>
    buildHopHoi({ tieuDe: LABELS2["随身摊位"], chu: chu, dongY: dongY, huy: "Hủy" }).then(
      (result) => result && a6(),
    );
  let T = (item) => items.def(item.id);
  function buildChon(vao, a5, a6, a7) {
    let rows = [],
      index = -1,
      list = [],
      buildChon = () =>
        list.forEach((item, index2) => {
          let ag = index2 === index;
          item.classList.toggle("is-chon", ag);
        }),
      area = getArea({
        x: 51,
        y: 110,
        w: 568,
        h: 323,
        dongCao: 110,
        kieu: "tron",
        vao: vao,
        veDong(ad, af, ag) {
          ad.forEach((item, index2) => {
            let aj = af * 2 + index2,
              item2 = item.item,
              al = T(item2),
              vao = l(k("div", "mbb-mon"), { x: index2 * 274, y: 7, w: 257, h: 94 });
            vao.dataset.vlTap = "0";
            let an = () => {
              if (index !== aj) {
                index = aj;
                buildChon();
                a5();
              }
            };
            vao.addEventListener("click", an);
            vao.append(
              k("div", "mbb-mon-nen"),
              k("div", "mbb-mon-ten", al ? al.name : "Vật phẩm " + item2.id),
            );
            let head = getHead({
              x: 0,
              y: 32.2,
              hinh: al ? iconPath(al.icon) : "",
              so: item2.count,
              pc: item2.quality >= 2 ? item2.quality : "",
              khoa: !!item2.bind,
              nhan: al ? al.name : "",
              vao: vao,
            });
            vao.addEventListener("pointerenter", (event) =>
              tooltip.show(
                item2.id,
                () => items.describe(item2, "bag", a6 ? a6() : undefined),
                event.clientX,
                event.clientY,
                {
                  anchor: head.el,
                  actions: a7 ? a7(item) : null,
                  compare: items.compareFor ? items.compareFor(item2) : null,
                },
              ),
            );
            vao.addEventListener("pointermove", (event) =>
              tooltip.move(event.clientX, event.clientY),
            );
            vao.addEventListener("pointerleave", () => tooltip.hide());
            for (let [y, second, copper] of [
              [39.3, "dong", item.copper],
              [71, "vang", item.gold],
            ]) {
              let as = l(k("div", "mbb-mon-ico mbb-ico-" + second), {
                  x: 130,
                  y: y,
                  w: 20.1,
                  h: 14,
                }),
                at = l(
                  k(
                    "div",
                    "mbb-mon-so" + (getTextContent(copper).length > 9 ? " mbb-mon-so--dai" : ""),
                    getTextContent(copper),
                  ),
                  { x: 155.1, y: y - 4, w: 98, h: 22 },
                );
              vao.append(as, at);
            }
            list[aj] = vao;
            ag.append(vao);
          });
        },
      });
    area.el.classList.add("mbb-ds");
    return {
      current: () => rows[index] || null,
      setRows(rows2) {
        let row = rows[index] || null;
        rows = rows2;
        index = rows2.length > 0 ? 0 : -1;
        if (row) {
          let index2 = rows2.findIndex(
            (row2) => row2.lot === row.lot && row2.item.slot === row.item.slot,
          );
          if (index2 >= 0) {
            index = index2;
          }
        }
        list.length = 0;
        let rows3 = [];
        for (let ai = 0; ai < rows2.length; ai += 2) {
          rows3.push(rows2.slice(ai, ai + 2));
        }
        area.datDs(rows3, !!row);
        buildChon();
      },
    };
  }
  function buildNk(a4) {
    let nkElement = k("div", "mbb-nk"),
      a6 = (h) => String(h).padStart(2, "0");
    nkElement.append(k("span", "mbb-nk-gio", a6(a4.h) + ":" + a6(a4.m) + ":" + a6(a4.s) + "\x20"));
    for (let a7 of LABELS2["Item_MsgReceivedProxy#挂售信息"].split(/(\$[0-3])/)) {
      if (a7 === "$0") {
        nkElement.append(k("span", "mbb-nk-xanh", a4.buyer));
      } else {
        if (a7 === "$1") {
          nkElement.append(k("span", "mbb-nk-xanh", a4.item));
        } else {
          if (a7 === "$2" || a7 === "$3") {
            nkElement.append(k("span", "mbb-nk-cam", String(a7 === "$2" ? a4.copper : a4.gold)));
          } else {
            if (a7 !== "") {
              nkElement.append(k("span", "mbb-nk-trang", a7));
            }
          }
        }
      }
    }
    return nkElement;
  }
  function buildBan(a4) {
    let a5 = a4 === "mine",
      mine2 = a5 ? mine : other,
      hooks = mine2.hooks,
      win = getWin({
        tieuDe: LABELS2["随身摊位"],
        x: 16,
        y: 30,
        w: 628,
        h: 613,
        tieuDeW: 300,
        ten: "mbb-ban mbb-" + a4,
        onDong: () => {
          tooltip.hideNow();
          mine2.afterClose();
        },
      });
    win.them(l(k("div", "mbb-nen"), { x: 34, y: 63, w: 592, h: 561 }));
    win.them(l(k("div", "mbb-ten-quan"), { x: 16, y: 653, w: 628, h: 57 }));
    win.them(
      l(k("div", "mbb-nhan mbb-nhan--tren", LABELS2["出售中的物品"]), {
        x: 266,
        y: 65,
        w: 128,
        h: 27,
      }),
    );
    win.them(
      l(k("div", "mbb-nhan mbb-nhan--duoi", LABELS2["出售记录"]), {
        x: 272,
        y: 510,
        w: 116,
        h: 27,
      }),
    );
    let record = {},
      chon = buildChon(
        win.el,
        () => ah(),
        a5 ? null : () => (book.shop ? book.shop.ownerName : ""),
        a5 ? null : (aj) => [{ label: LABELS2["购买"], action: () => hooks.askBuy(aj) }],
      ),
      ab = a5 ? l(k("div", "mbb-so-o"), { x: 56, y: 65, w: 200, h: 27 }) : null;
    if (ab) {
      win.them(ab);
      record.them = buildNut({
        kieu: "nho",
        chu: "Thêm ô",
        x: 244,
        y: 455,
        w: 104,
        vao: win.el,
        onBam: () => hooks.openMore(),
      });
    }
    if (a5) {
      record.xem = buildNut({
        kieu: "nho",
        chu: LABELS2["查看他人摊位"],
        x: 36,
        y: 455,
        w: 200,
        vao: win.el,
        onBam: () => hooks.openList(),
      });
      record.ban = buildNut({
        kieu: "nho",
        chu: LABELS2["PlayerShopItemCanvas#物品上架"],
        x: 354,
        y: 455,
        w: 130,
        khe: { x: 10 },
        vao: win.el,
        onBam: () => hooks.setPicking(!hooks.picking()),
      });
      record.cat = buildNut({
        kieu: "nho",
        chu: LABELS2["PlayerShopItemCanvas#物品下架"],
        x: 494,
        y: 455,
        w: 130,
        khe: { x: 10 },
        vao: win.el,
        onBam: () => {
          let aj = chon.current();
          if (aj) {
            tooltip.hideNow();
            hooks.remove(aj.item.slot);
          }
        },
      });
    } else {
      record.mua = buildNut({
        kieu: "nho",
        chu: LABELS2["购买"],
        x: 494,
        y: 455,
        w: 130,
        vao: win.el,
        onBam: () => {
          let aj = chon.current();
          if (aj) {
            tooltip.hideNow();
            hooks.askBuy(aj);
          }
        },
      });
    }
    let nkCuonElement = l(k("div", "mbb-nk-cuon"), { x: 46, y: 538, w: 570, h: 84 });
    win.them(nkCuonElement);
    let tenElement = l(k("div", "mbb-ten"), { x: 36, y: 668, w: 450, h: 27 });
    tenElement.append(k("span", "mbb-ten-nhan", "Tên cửa hàng:"));
    let tenOElement = null,
      tenChuElement = null;
    if (a5) {
      tenOElement = k("input", "mbb-ten-o");
      tenOElement.type = "text";
      tenOElement.spellcheck = false;
      tenOElement.autocomplete = "off";
      tenOElement.placeholder = LABELS2["请输入摊位名字"];
      let onBam = () => {
        hooks.rename(tenOElement.value);
        tenOElement.blur();
      };
      tenOElement.addEventListener("input", () => {
        let ak = s(tenOElement.value, VALUE_18);
        if (ak !== tenOElement.value) {
          tenOElement.value = ak;
        }
      });
      tenOElement.addEventListener("keydown", (event) => {
        event.stopPropagation();
        if (event.key === "Enter") {
          onBam();
        }
      });
      tenElement.append(tenOElement);
      win.them(tenElement);
      buildNut({
        kieu: "nho",
        chu: "Sửa tên",
        x: 504,
        y: 661.5,
        w: 130,
        vao: win.el,
        onBam: onBam,
      });
    } else {
      tenChuElement = k("span", "mbb-ten-chu");
      tenElement.append(tenChuElement);
      win.them(tenElement);
    }
    function ah() {
      let ak = chon.current() !== null;
      if (ab) {
        ab.textContent = "Ô bày: " + book.mine.rows.length + "/" + book.mine.open;
      }
      if (record.cat) {
        record.cat.datTat(!ak);
      }
      if (record.mua) {
        record.mua.datTat(!ak);
      }
    }
    let record2 = {
      win: win,
      renderItems() {
        chon.setRows(a5 ? book.mine.rows : book.shop ? book.shop.rows : []);
        ah();
        tooltip.hideNow();
      },
      renderName() {
        if (a5) {
          if (document.activeElement !== tenOElement) {
            tenOElement.value = t(book.mine.name);
          }
        } else {
          tenChuElement.textContent = book.shop ? t(book.shop.name) : LABELS2["无"];
        }
      },
      renderLog() {
        nkCuonElement.textContent = "";
        if (a5) {
          for (let ak of book.log) {
            nkCuonElement.append(buildNk(ak));
          }
          nkCuonElement.scrollTop = nkCuonElement.scrollHeight;
        }
      },
      render() {
        record2.renderItems();
        record2.renderName();
        record2.renderLog();
      },
    };
    if (a5) {
      let buildAn = () => record.ban.classList.toggle("is-an", hooks.picking());
      new MutationObserver(buildAn).observe(w.ui, { attributes: true, attributeFilter: ["class"] });
      buildAn();
    }
    return record2;
  }
  function a2(mine, a5) {
    let ban = null,
      a7 = () => ban || (ban = buildBan(a5));
    Object.defineProperty(mine, "visible", {
      get: () => !!(ban && ban.win.mo),
      set() {},
      configurable: true,
    });
    mine.show = () => {
      a7().win.hien();
      ban.render();
    };
    mine.close = () => {
      if (ban) {
        ban.win.dong();
      }
    };
    mine.render = () => ban && ban.win.mo && ban.render();
    mine.renderItems = () => ban && ban.renderItems();
    mine.renderName = () => ban && ban.renderName();
    mine.renderLog = () => ban && ban.renderLog();
  }
  a2(mine, "mine");
  a2(other, "other");
  function buildGia(buyPrompt, a5) {
    let record = null,
      buildGia = () => {
        if (record) {
          return record;
        }
        let win = getWin({
          tieuDe: a5 ? LABELS2["物品购买"] : LABELS2["物品上架"],
          x: 105,
          y: 206,
          w: 454,
          h: 263,
          tieuDeW: 268,
          hoaVan: false,
          ten: "mbb-gia " + (a5 ? "mbb-gia-mua" : "mbb-gia-ban"),
          onDong: () => hide(),
        });
        win.el.dataset.stack = "modal";
        win.el.style.zIndex = "54";
        win.el.insertBefore(k("div", "mk-che"), win.el.firstChild);
        win.them(l(k("div", "mbb-hop-nen"), { x: 124, y: 249, w: 416, h: 116 }));
        let ten = l(k("div", "mbb-mon-ten mbb-hop-ten"), { x: 145, y: 260, w: 265, h: 27 }),
          hopSlElement = l(k("div", "mbb-hop-sl"), { x: 415, y: 260, w: 114, h: 27 }),
          head = getHead({ x: 135, y: 292.2, vao: win.el });
        head.el.dataset.vlTap = "0";
        head.el.addEventListener(
          "pointerenter",
          (event) =>
            record &&
            record.item &&
            tooltip.show(
              record.item.id,
              () => items.describe(record.item, "bag", record.chu),
              event.clientX,
              event.clientY,
              { anchor: head.el, compare: items.compareFor ? items.compareFor(record.item) : null },
            ),
        );
        head.el.addEventListener("pointermove", (event) =>
          tooltip.move(event.clientX, event.clientY),
        );
        head.el.addEventListener("pointerleave", () => tooltip.hide());
        let giaO = buildGiaO(270, 291.5, 258, 29, "dong"),
          giaO2 = buildGiaO(270, 323.5, 258, 30, "vang"),
          dongO,
          vangO;
        if (a5) {
          dongO = k("span", "mbb-gia-so");
          vangO = k("span", "mbb-gia-so");
        } else {
          dongO = k("input", "mbb-gia-nhap");
          vangO = k("input", "mbb-gia-nhap");
          ce(dongO, () => record.gui());
          ce(vangO, () => record.gui());
        }
        giaO.append(dongO);
        giaO2.append(vangO);
        win.them(ten, hopSlElement, giaO, giaO2);
        let aj = null,
          nutOk = buildNut({
            kieu: "to",
            chu: a5 ? LABELS2["购买"] : LABELS2["PlayerShopItemShowPopWindow#上架"],
            x: 232,
            y: 384,
            w: 200,
            vao: win.el,
            onBam: () => record.gui(),
          });
        record = {
          w: win,
          o: head,
          ten: ten,
          sl: hopSlElement,
          dongO: dongO,
          vangO: vangO,
          gui() {
            if (!aj || !win.mo) {
              return;
            }
            if (!a5) {
              if (dongO.value === "" && vangO.value === "") {
                stall.api.alert(le(LABELS2["PlayerShopItemShowPopWindow#请输入物品总价"]));
                return;
              }
              if (
                (Math.floor(Number(dongO.value)) || 0) === 0 &&
                (Math.floor(Number(vangO.value)) || 0) === 0
              ) {
                stall.api.alert(le(LABELS2["PlayerShopItemShowPopWindow#物品总价不能为"]));
                return;
              }
            }
            let al = aj,
              am = Math.floor(Number(dongO.value)) || 0,
              an = Math.floor(Number(vangO.value)) || 0;
            hide();
            if (a5) {
              al();
            } else {
              al(am, an);
            }
          },
          datOk: (al) => {
            aj = al;
          },
          nutOk: nutOk,
        };
        return record;
      };
    function buildHopSlSo(item, ab, ac) {
      let gia = buildGia();
      gia.item = item;
      gia.chu = a5 && book.shop ? book.shop.ownerName : undefined;
      let af = T(item);
      gia.ten.textContent = af ? af.name : "Vật phẩm " + item.id;
      gia.sl.textContent = "";
      gia.sl.append(LABELS2["数量"] + ":\x20");
      gia.sl.append(k("span", "mbb-hop-sl-so", String(item.count)));
      gia.o.datDo({
        hinh: af ? iconPath(af.icon) : "",
        so: item.count,
        pc: item.quality >= 2 ? item.quality : "",
        khoa: !!item.bind,
        nhan: af ? af.name : "",
      });
      if (a5) {
        gia.dongO.textContent = getTextContent(ab.copper);
        gia.vangO.textContent = getTextContent(ab.gold);
      } else {
        gia.dongO.value = "0";
        gia.vangO.value = "0";
      }
      gia.datOk(ac);
      gia.w.hien();
    }
    function hide() {
      if (record && record.w.mo) {
        record.w.an();
        record.datOk(null);
        let activeElement = document.activeElement;
        if (activeElement && activeElement.blur) {
          activeElement.blur();
        }
      }
    }
    Object.defineProperty(buyPrompt, "visible", {
      get: () => !!(record && record.w.mo),
      set() {},
      configurable: true,
    });
    buyPrompt.hide = hide;
    buyPrompt.show = a5
      ? (aa, ab) => buildHopSlSo(aa.item, aa, ab)
      : (item, ab) => buildHopSlSo(item, null, ab);
  }
  buildGia(showPrompt, false);
  buildGia(buyPrompt, true);
  buildDsCs(w, stall, j);
}
export { buildChon as dung };
