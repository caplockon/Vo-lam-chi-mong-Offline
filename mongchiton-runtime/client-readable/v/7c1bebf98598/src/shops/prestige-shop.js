import { a as LABELS } from "./prestige-labels.js";
import {
  c as e,
  d as buildText,
  e as buildWin,
  h as buildArt,
} from "../social/mentor-window-frame.js";
import {
  a as getImage,
  c as getOkBtn,
  d as buildIconBtn,
  e as buildOff,
} from "../social/team-window-frame.js";
import { b as buildListRow } from "../core/list-row.js";
import { c as n, d as o } from "../ui-kit/item-tooltip-bindings.js";
import { W as q } from "../ui-kit/art-loader.js";
import { x as getSrc } from "../core/environment.js";
var PACKET = Object.freeze({ ShopList: 2160, ShopBuy: 2161 }),
  PACKET2 = Object.freeze({ ShopList: 2180, ShopBought: 2181 }),
  sale = 1,
  sale2 = 2,
  goods = 1,
  goods2 = 2,
  goods3 = 3,
  VALUE_999 = 999,
  VALUE_1 = 1;
function readRecord(reader) {
  let record = {
    sale: reader.u8(),
    goods: reader.u8(),
    balance: reader.i32(),
    hash: reader.u32(),
    same: false,
    rows: null,
  };
  record.same = (reader.u8() & VALUE_1) !== 0;
  if (!record.same) {
    record.rows = [];
    for (let z = reader.u8(); z > 0 && !reader.bad; z--) {
      record.rows.push({ id: reader.i32(), item: reader.i32(), price: reader.i32() });
    }
    for (let row of record.rows) {
      if (reader.bad || reader.left === 0) {
        break;
      }
      let ware = { bind: reader.u8() === 1, quality: reader.u8(), stars: [], opts: [] };
      for (let C = reader.u8(); C > 0 && !reader.bad; C--) {
        ware.stars.push(reader.u8());
      }
      for (let D = reader.u8(); D > 0 && !reader.bad; D--) {
        ware.opts.push({ type: reader.u8(), val: reader.i32() });
      }
      if (!reader.bad) {
        row.ware = ware;
      }
    }
  }
  return record;
}
function readRecord2(reader) {
  return { sale: reader.u8(), balance: reader.i32(), id: reader.i32(), count: reader.u16() };
}
var x = Object.freeze({
    [sale]: Object.freeze({
      title: LABELS["城战声望商店"],
      have: LABELS["当前城战声望："],
      hint: LABELS["等级达到60级后参加襄阳攻城战活动，可获得城战声望"],
      name: LABELS["城战声望"],
      total: LABELS["总计将花费城战声望："],
      left: LABELS["当前城战声望剩余："],
    }),
    [sale2]: Object.freeze({
      title: LABELS["论剑声望商店"],
      have: LABELS["当前论剑声望："],
      hint: LABELS["等级达到60级后参加跨服论剑台活动，可获得论剑声望"],
      name: LABELS["论剑声望"],
      total: LABELS["总计将花费论剑声望："],
      left: LABELS["当前论剑声望剩余："],
    }),
  }),
  pt = Object.freeze([
    Object.freeze({ goods: goods, label: LABELS["装备类"] }),
    Object.freeze({ goods: goods2, label: LABELS["商城道具类"] }),
    Object.freeze({ goods: goods3, label: LABELS["其他类"] }),
  ]);
function rt(image, iconBig) {
  image.style.backgroundImage =
    iconBig > 0
      ? 'url("' + getSrc("/res/data/ico_big/ico" + Math.floor(iconBig) + ".png") + "\x22)"
      : "";
  return image;
}
function yt(price, giaTri, balance) {
  let total = price * giaTri;
  return { total: total, lack: total > balance };
}
function St(u, map, z) {
  return u.map((item) => {
    let B = map.get(item.id),
      C = !B && z ? z.def(item.item) : undefined;
    return {
      id: item.id,
      item: item.item,
      price: item.price,
      ware: item.ware,
      name: B ? B.name : C ? C.name : String(item.item),
      iconBig: B ? B.iconBig : C ? C.iconBig : 0,
      desc: B ? B.desc : "",
      useDesc: B ? B.useDesc : "",
    };
  });
}
function ut(record, items) {
  let z = record.ware && items ? items.def(record.item) : undefined;
  if (!z) {
    return { id: record.item };
  }
  let durability = z.durability > 0 ? z.durability : 0,
    ware = record.ware,
    inst = {
      slot: 0,
      id: record.item,
      count: 1,
      quality: ware.quality,
      bind: ware.bind,
      dur: durability,
      innate: 0,
      stars: ware.stars,
      opts: ware.opts,
      durMax: durability,
      gems: [],
      cvType: 0,
      cvVal: 0,
      ascend: 0,
    };
  return { id: record.item, inst: inst };
}
function buildShop(pop, a1) {
  let frame = buildWin(pop, "mt-shop ps-shop", x[sale].title, "panel_btn"),
    body = frame.body,
    view = { sale: sale, goods: goods, balance: 0 },
    map = new Map(),
    map2 = new Map(),
    list = [],
    tabsElement = e(getImage("div", "tm-tabs ps-tabs"), 10, 2),
    a9 = pt.map((item) => {
      let okBtn = getOkBtn("tm-tab", "tabBarButton", item.label, () => aG(item.goods));
      tabsElement.append(okBtn);
      return okBtn;
    }),
    cRedElement = buildText(
      "mt-c-red ps-note",
      LABELS["请勿囤积声望，声望会在每周一0点定时清空"],
      250,
      6,
    );
  body.append(tabsElement, cRedElement, e(getImage("div", "mt-box mt-shop-box"), 10, 22));
  let listElement = e(getImage("div", "mt-list mt-scroll mt-shop-list"), 12, 24),
    cOrangeElement = buildText("mt-c-orange", "", 10, 407),
    cWhiteElement = buildText("mt-c-white", "0", 171, 407),
    cWhiteElement2 = buildText("mt-c-white", "", 210, 407);
  body.append(listElement, cOrangeElement, cWhiteElement, cWhiteElement2);
  let pop2 = getImage("div", "mt-pop hidden"),
    buyElement = buildWin(pop2, "mt-buy", LABELS["购买道具"], "sceondPanel_btn");
  buyElement.win.classList.remove("hidden");
  buyElement.close = () => {
    let flag = !pop2.classList.contains("hidden");
    pop2.classList.add("hidden");
    return flag;
  };
  pop.append(pop2);
  let body2 = buyElement.body,
    record = null,
    node = e(getImage("div", "mt-buy-icon"), 21, 7);
  o(node, () => (record && record.item > 0 ? ut(record, a1.items()) : null));
  let cBlueElement = buildText("mt-c-blue", "", 90, 10),
    cWhiteElement3 = buildText("mt-c-white", "", 137, 30),
    cWhiteElement4 = buildText("mt-c-white", "", 137, 50),
    textElement = e(getImage("div", "mt-text mt-c-green mt-buy-effect"), 16, 78),
    buyCountElement = e(getImage("input", "mt-buy-count"), 124, 128);
  buyCountElement.type = "text";
  buyCountElement.inputMode = "numeric";
  buyCountElement.maxLength = String(VALUE_999).length;
  buyCountElement.autocomplete = "off";
  let image = getImage("span", "mt-c-orange mt-buy-label", ""),
    image2 = getImage("span", "mt-buy-value", ""),
    image3 = getImage("span", "mt-c-orange mt-buy-label", ""),
    image4 = getImage("span", "mt-buy-value", ""),
    textElement2 = e(getImage("div", "mt-text mt-buy-row"), 16, 154);
  textElement2.append(image, image2);
  let textElement3 = e(getImage("div", "mt-text mt-buy-row"), 16, 175);
  textElement3.append(image3, image4);
  let cRedElement2 = buildText("mt-c-red hidden", "", 18, 207),
    okBtn = getOkBtn("tm-btn mt-buy-ok", "secondButton", LABELS["购买"], () => {
      let aI = ay();
      if (record && aI > 0) {
        a1.buy(record.id, aI);
      }
      buyElement.close();
    });
  body2.append(
    e(buildArt("mt-bg-buy"), 6, 2),
    node,
    cBlueElement,
    buildText("mt-c-orange", LABELS["声望类型："], 90, 30),
    cWhiteElement3,
    buildText("mt-c-orange", LABELS["所需声望："], 90, 50),
    cWhiteElement4,
    textElement,
    buildText("mt-c-orange", LABELS["购买数量："], 16, 126),
    e(
      buildIconBtn("mt-step", "subButton", "Bớt 1", () => aA(-1)),
      91,
      128,
    ),
    buyCountElement,
    e(
      buildIconBtn("mt-step", "sumButton", "Thêm 1", () => aA(1)),
      172,
      128,
    ),
    textElement2,
    textElement3,
    cRedElement2,
    okBtn,
  );
  function ay() {
    let int = Number.parseInt(buyCountElement.value, 10);
    return Number.isFinite(int) && int > 0 ? Math.min(int, VALUE_999) : 0;
  }
  function az() {
    if (!record) {
      return;
    }
    let aI = yt(record.price, ay(), view.balance);
    image2.textContent = String(aI.total);
    image4.textContent = String(view.balance);
    cRedElement2.classList.toggle("hidden", !aI.lack);
    buildOff(okBtn, !aI.lack);
  }
  function aA(aI) {
    buyCountElement.value = String(Math.max(0, Math.min(ay() + aI, VALUE_999)));
    az();
  }
  buyCountElement.addEventListener("input", () => {
    let aI = buyCountElement.value.replace(/[^0-9]/g, "");
    if (aI !== buyCountElement.value) {
      buyCountElement.value = aI;
    }
    az();
  });
  buyCountElement.addEventListener("keydown", (event) => event.stopPropagation());
  function aB(record2) {
    let aJ = x[view.sale];
    record = { id: record2.id, price: record2.price, item: record2.item, ware: record2.ware };
    rt(node, record2.iconBig);
    cBlueElement.textContent = record2.name;
    cWhiteElement3.textContent = aJ.name;
    cWhiteElement4.textContent = String(record2.price);
    textElement.textContent = record2.useDesc;
    image.textContent = aJ.total;
    image3.textContent = aJ.left;
    cRedElement2.textContent = LABELS["很抱歉，您的"] + aJ.name + LABELS["不足"];
    buyCountElement.value = "1";
    az();
    pop2.classList.remove("hidden");
  }
  function buildShopIcon(record) {
    let node = e(rt(getImage("div", "mt-shop-icon"), record.iconBig), 16, 4),
      quality = record.ware ? record.ware.quality : 1;
    if (quality >= 2 && quality <= 4) {
      let image = getImage("div", "mt-light mt-q" + quality);
      node.append(image);
      q(image, quality);
    }
    o(node, () => (record.item > 0 ? ut(record, a1.items()) : null));
    return node;
  }
  function buildShopRow(record) {
    let aJ = x[view.sale],
      shopRowElement = buildListRow(getImage("div", "mt-shop-row")),
      textElement = e(getImage("div", "mt-text ps-row-type"), 85, 31);
    textElement.append(
      getImage("span", "mt-c-orange", LABELS["声望类型："]),
      getImage("span", "mt-c-white", aJ.name),
    );
    let textElement2 = e(getImage("div", "mt-text mt-plain mt-shop-cost"), 85, 46);
    textElement2.append(
      getImage("span", "mt-c-orange", LABELS["所需声望："]),
      getImage("span", "mt-c-white", String(record.price)),
    );
    shopRowElement.append(
      e(buildArt("mt-shop-slot"), 14, 2),
      buildShopIcon(record),
      buildText("mt-c-white", record.name, 85, 15),
      buildText("mt-c-green", record.useDesc, 200, 0),
      e(getImage("div", "mt-text mt-c-white mt-shop-desc", record.desc), 200, 40),
      textElement,
      textElement2,
      e(
        getOkBtn("tm-small", "smallButton", LABELS["购买"], () => aB(record)),
        538,
        36,
      ),
      e(buildArt("mt-rule mt-shop-line"), 0, 100),
    );
    return shopRowElement;
  }
  function buildActive() {
    let aI = x[view.sale];
    frame.setTitle(aI.title);
    cOrangeElement.textContent = aI.have;
    cWhiteElement2.textContent = aI.hint;
    cWhiteElement.textContent = String(view.balance);
    for (let [key, entry] of pt.entries()) {
      a9[key].classList.toggle("is-active", entry.goods === view.goods);
      a9[key].classList.toggle("is-down", entry.goods === view.goods);
    }
  }
  function setBalance(sale, balance) {
    map2.set(sale, balance);
    if (sale === view.sale) {
      view.balance = balance;
      cWhiteElement.textContent = String(balance);
      if (!pop2.classList.contains("hidden")) {
        az();
      }
    }
  }
  function aG(goods) {
    view.goods = goods;
    buildActive();
    listElement.replaceChildren();
    a1.requestList(view.sale, goods);
  }
  let close = frame.close;
  frame.close = () => buyElement.close() || close();
  return {
    win: frame.win,
    frame: frame,
    rows: () => list,
    send: a1.buy,
    pop: pop2,
    isOpen: frame.isOpen,
    buyOpen: () => !pop2.classList.contains("hidden"),
    view: view,
    setData(data) {
      map = new Map(data.map((item) => [item.id, item]));
    },
    close: () => frame.close(),
    closeAll() {
      let aI = buyElement.close(),
        aJ = close();
      return aI || aJ;
    },
    open(sale) {
      return x[sale]
        ? ((frame.isOpen() && view.sale === sale) ||
            (buyElement.close(),
            (view.sale = sale),
            (view.balance = map2.get(sale) || 0),
            frame.open(),
            aG(goods)),
          true)
        : false;
    },
    setBalance: setBalance,
    setList(aI, aJ, aK) {
      if (!(aI !== view.sale || aJ !== view.goods || !frame.isOpen())) {
        list = St(aK, map, a1.items());
        listElement.replaceChildren(...list.map(buildShopRow));
        n(aK.map((item) => item.item));
      }
    },
    bought(sale, balance) {
      setBalance(sale, balance);
    },
  };
}
export {
  PACKET as a,
  PACKET2 as b,
  sale as c,
  sale2 as d,
  VALUE_999 as e,
  readRecord as f,
  readRecord2 as g,
  x as h,
  pt as i,
  yt as j,
  ut as k,
  buildShop as l,
};
