import {
  A as getWin,
  C as buildBang,
  F as buildNut,
  J as getTextContent,
  Q as buildLopThucDon,
  W as buildKd,
  X as buildDs,
  Y as m,
  Z as buildKdRong,
  ea as getArea,
  n as q,
  p as r,
  q as s,
  t as buildAn,
} from "../ui-kit/mobile-window.js";
import { b as u, c as w } from "./mall-store.js";
import {
  a as CUA_HANG_NGUYEN_BAO,
  b as y,
  c as MOI_TRANG,
  f as NUMBERS4,
  i as GIA,
  k as MUA,
  m as TPOINT,
  o as name,
  p as J,
  q as getTextContent2,
  r as HET_LUOT,
  v as NAP,
  w as LABELS2,
} from "./mall-labels.js";
import { e as VALUE_5, g as VALUE_1, h as VALUE_2, i as V } from "./mall-packets.js";
import { c as W, d as X } from "../ui-kit/item-tooltip-bindings.js";
import { x as getSrc } from "../core/environment.js";
var LABELS = {
    [VALUE_1]: "/art/program526/skin/ui.tse/ui.ico.money.silver.png",
    [VALUE_2]: "/art/program526/skin/ui.tse/ui.ico.money.lijin.png",
  },
  VALUE_1000 = 1000,
  NUMBERS = [8, 347, 686],
  NUMBERS2 = { x: 89, y: 43, w: 1102, h: 646, tieuDeW: 385 },
  NUMBERS3 = { x: 109, y: 124, w: 1062, h: 500 };
function buildKe(Z) {
  let w = getWin({ ...NUMBERS2, tieuDe: Z.tieuDe, ten: Z.ten, onDong: Z.onDong });
  buildBang({ ...NUMBERS3, vao: w.el });
  let area = getArea({
    x: 111,
    y: 134,
    w: 1050,
    h: 431,
    dongCao: 137,
    khe: 10,
    kieu: "tron",
    ds: [],
    vao: w.el,
    veDong: Z.veDong,
  });
  w.them(s(r("div", "mnb-ke"), { x: 116, y: 574.5, w: 1048, h: 1 }));
  return { w: w, ds: area };
}
function buildThe(Z) {
  let theElement = s(r("div", "mnb-the"), { x: NUMBERS[Z.j], y: 0, w: 329, h: 137 });
  theElement.dataset.row = String(Z.id);
  theElement.append(
    s(r("div", "mnb-ten", Z.ten), { x: 20, y: 9, w: Z.gioiHan ? 150 : 289, h: 30 }),
  );
  if (Z.gioiHan) {
    let a4 = Z.gioiHan.length > 2,
      a5 = s(r("div", a4 ? "mnb-gioi-han mnb-ba-dong" : "mnb-gioi-han"), {
        x: 170,
        y: a4 ? 3 : 9,
        w: 147,
        h: a4 ? 36 : 30,
      });
    a5.append(
      ...Z.gioiHan.map((item, index) =>
        r("div", ["mnb-da-mua", "mnb-lam-moi", "mnb-moi-nguoi"][index] || "", item),
      ),
    );
    theElement.append(a5);
  }
  let node = s(r("div", "mnb-hinh"), { x: 10, y: 47, w: 80, h: 80 });
  if (Z.iconBig > 0) {
    node.style.backgroundImage =
      'url("' + getSrc("/res/data/ico_big/ico" + Math.floor(Z.iconBig) + ".png") + "\x22)";
  }
  X(node, Z.tip);
  theElement.append(node);
  if (Z.xiangou) {
    theElement.append(s(r("div", "mnb-xiangou"), { x: 0, y: 39, w: 73, h: 47 }));
  }
  if (Z.hot) {
    theElement.append(
      s(r("div", "mnb-nhan mnb-hot"), { x: -8, y: Z.giam ? 80 : 107, w: 100, h: 27 }),
    );
  }
  if (Z.giam) {
    theElement.append(s(r("div", "mnb-nhan mnb-giam"), { x: -8, y: 107, w: 100, h: 27 }));
  }
  let giaElement = s(r("div", "mnb-gia"), { x: 110, y: 47, w: 209, h: 30 });
  giaElement.append(r("span", "mhl-nhan-tien mnb-gia-nhan", GIA), r("i", "mnb-xu"));
  let lastChild = giaElement.lastChild;
  lastChild.style.backgroundImage = 'url("' + getSrc(LABELS[Z.tien] || LABELS[VALUE_1]) + "\x22)";
  if (Z.giam) {
    giaElement.append(r("span", "mnb-so mnb-so-goc", String(Z.goc)));
  }
  giaElement.append(r("span", "mnb-so", String(Z.gia)));
  theElement.append(giaElement);
  theElement.append(
    buildNut({
      kieu: Z.vang ? "nho-vang" : "nho",
      chu: Z.chuMua,
      x: 100,
      y: 87,
      w: 219,
      h: 40,
      tat: Z.tat,
      onBam: Z.onMua,
    }),
  );
  return theElement;
}
function buildCuaHang(Z) {
  let mall = Z.game && Z.game.mall;
  if (!mall || !mall.win || !mall.store) {
    return;
  }
  Z.addStyle("css/m/hanh-ly.css");
  Z.addStyle("css/m/nguyen-bao.css");
  let { store, win } = mall,
    { bus } = Z,
    tab = y[0].tab,
    page = 1,
    perPage = NUMBERS4[0],
    a7 = buildKd({
      tieuDe: CUA_HANG_NGUYEN_BAO,
      ten: "mnb-cua-hang mnb-kd",
      the: y.map((item) => item.label),
      onChon: (aE) => az(y[aE].tab),
      onDong: () => emitAudioPlay(),
    }),
    noi = m("mk-kd-bang mnb-vi", "", a7.duoiTrai),
    kdNhanElement = m("mk-kd-nhan", TPOINT, noi),
    noi2 = m("mk-kd-hang mnb-vi-so", "", noi),
    xuElement = r("i", "mnb-xu"),
    kdSoElement = m("mk-kd-so", "0", noi2);
  noi2.prepend(xuElement);
  let kdRong = buildKdRong({
      kieu: "vang",
      chu: NAP,
      rong: true,
      vao: a7.duoiTrai,
      onBam: () => bus.emit("topup:open", {}),
    }),
    noi3 = m("mk-kd-hang mk-kd-giua mnb-dau", "", a7.than),
    kdNhanElement2 = m("mk-kd-nhan mk-kd-mot", "", noi3),
    kdCamElement = m("mk-kd-cam mk-kd-mot mnb-lam-moi-chung", "", noi3),
    ah = buildDs({ vao: a7.than, ten: "mnb-luoi" }),
    noi4 = m("mk-kd-hang mk-kd-giua mnb-day", "", a7.than),
    noi5 = m("mk-kd-hang mk-kd-giua mk-kd-gian mnb-trang", "", noi4),
    noi6 = m("mk-kd-hang", "", noi5);
  m("mk-kd-nhan", MOI_TRANG, noi6);
  let neo = buildAn(r("button", "mk-dien mk-kd-tha mnb-moi-kd"));
  neo.type = "button";
  neo.setAttribute("aria-label", MOI_TRANG);
  let am = r("span", "", "");
  neo.append(am);
  noi6.append(neo);
  let ghiKdElement = m("mnb-ghi-kd", name, noi5);
  neo.addEventListener("click", () =>
    buildLopThucDon({
      neo: neo,
      w: Math.round((80 * q().hit) / 40),
      to: true,
      chon: NUMBERS4.indexOf(perPage),
      ds: NUMBERS4.map((item) => ({
        chu: String(item),
        onBam: () => {
          perPage = item;
          page = 1;
          buildLuoiNoi();
        },
      })),
    }),
  );
  let noi7 = m("mk-kd-hang", "", noi5),
    buildKdMui = (aE, aF, aG) => {
      let aH = buildAn(r("button", "mk-kd-mui " + aE));
      aH.type = "button";
      aH.setAttribute("aria-label", aG);
      aH.addEventListener("click", () => {
        page += aF;
        buildLuoiNoi();
      });
      return aH;
    },
    kdMui = buildKdMui("is-trai", -1, "Trang trước"),
    kdMui2 = buildKdMui("is-phai", 1, "Trang sau"),
    dienElement = m("mk-dien is-giua mnb-so-trang", "", noi7);
  noi7.prepend(kdMui);
  noi7.append(kdMui2);
  function buildKdBang(row, aF) {
    let limit = store.limitOf(tab, row.id),
      tat = !!limit && limit.left <= 0,
      vao = m("mk-kd-bang mnb-the-kd", "");
    vao.dataset.row = String(row.id);
    let noi = m("mk-o mk-kd-o-to mnb-hinh-kd", "", vao),
      oHinhElement = m("mk-o-hinh", "", noi);
    if (row.iconBig > 0) {
      oHinhElement.style.backgroundImage =
        'url("' + getSrc("/res/data/ico_big/ico" + Math.floor(row.iconBig) + ".png") + "\x22)";
    }
    X(noi, () => (row.itemId > 0 ? { id: row.itemId } : null));
    if (limit) {
      m("mnb-xiangou", "", noi);
    }
    if (row.hot) {
      m("mnb-nhan mnb-hot", "", noi);
    } else {
      if (row.off) {
        m("mnb-nhan mnb-giam", "", noi);
      }
    }
    let noi2 = m("mk-kd-cot mnb-the-cot", "", vao),
      kdTenElement = m("mk-kd-ten", row.name, vao);
    vao.prepend(kdTenElement);
    kdTenElement.title = row.name;
    let noi3 = m("mk-kd-hang mnb-gia-kd", "", noi2),
      xuElement = r("i", "mnb-xu");
    xuElement.style.backgroundImage = 'url("' + getSrc(LABELS[aF] || LABELS[VALUE_1]) + "\x22)";
    noi3.append(xuElement);
    if (row.off) {
      m("mk-kd-so mnb-so-goc", String(row.origin), noi3);
    }
    m("mk-kd-so", String(row.price), noi3);
    if (limit) {
      m("mk-kd-cam mnb-da-mua-kd", J(limit.bought, limit.limit), vao);
    }
    buildKdRong({
      kieu: row.hot || row.off ? "vang" : "to",
      chu: tat ? HET_LUOT : MUA,
      tat: tat,
      rong: true,
      vao: vao,
      onBam: () => av(row),
    }).classList.add("mnb-mua");
    return vao;
  }
  function av(row) {
    let limit = store.limitOf(tab, row.id);
    mall.buyPanel.show({
      rowId: row.id,
      itemId: row.itemId,
      name: row.name,
      iconBig: row.iconBig,
      price: row.price,
      effect: row.effect,
      money: V(tab),
      left: limit ? limit.left : -1,
    });
  }
  function aw() {
    let aE = tab === VALUE_5;
    ghiKdElement.classList.toggle("hidden", !aE);
    kdRong.classList.toggle("hidden", aE);
    kdNhanElement.textContent = aE ? LABELS2[VALUE_2] : TPOINT;
    xuElement.style.backgroundImage = 'url("' + getSrc(LABELS[aE ? VALUE_2 : VALUE_1]) + "\x22)";
    kdSoElement.textContent = getTextContent(aE ? store.wallet.locked : store.wallet.gold);
  }
  function ax() {
    let resetIn = -1;
    for (let row of store.rows(tab)) {
      let limit = store.limitOf(tab, row.id);
      if (limit && (resetIn < 0 || limit.resetIn < resetIn)) {
        resetIn = limit.resetIn;
      }
    }
    kdCamElement.textContent = resetIn >= 0 ? getTextContent2(resetIn) : "";
    return resetIn;
  }
  function buildLuoiNoi(aE = false) {
    if (!a7.mo) {
      return;
    }
    let index = y.findIndex((item) => item.tab === tab);
    a7.the.datChon(index);
    kdNhanElement2.textContent = y[index].label;
    let aG = u(store.rows(tab), page, perPage);
    page = aG.page;
    let rows = aG.rows;
    dienElement.textContent = aG.page + "/" + aG.total;
    let aI = w(aG.page, aG.total);
    kdMui.disabled = !aI.prev;
    kdMui2.disabled = !aI.next;
    am.textContent = String(perPage);
    let aJ = V(tab),
      luoiNoiElement = m("mnb-luoi-noi", "");
    luoiNoiElement.append(...rows.map((row) => buildKdBang(row, aJ)));
    ah.noi.replaceChildren(luoiNoiElement);
    ah.capNhat(aE);
    W(rows.map((row) => row.itemId));
    ax();
    aw();
  }
  function az(tab2) {
    if (y.some((item) => item.tab === tab2)) {
      if (tab2 !== tab) {
        tab = tab2;
        page = 1;
      }
      store.requestList(tab);
      buildLuoiNoi();
    }
  }
  let timer = 0;
  function aB() {
    if (ax() === 0) {
      store.requestList(tab);
    }
  }
  function open() {
    if (!a7.mo) {
      perPage = NUMBERS4[0];
      page = 1;
      tab = y[0].tab;
      a7.hien();
      timer = setInterval(aB, VALUE_1000);
      az(tab);
      bus.emit("audio:play", { id: "ui.open" });
    }
  }
  function emitAudioPlay() {
    clearInterval(timer);
    timer = 0;
    ah.noi.replaceChildren();
    bus.emit("audio:play", { id: "ui.close" });
  }
  win.open = open;
  win.close = () => a7.dong();
  win.toggle = () => (a7.mo ? a7.dong() : open());
  win.selectTab = (tab) => {
    if (a7.mo && y.some((item) => item.tab === tab)) {
      az(tab);
    }
  };
  win.root = a7.el;
  Object.defineProperty(win, "visible", { get: () => a7.mo, configurable: true });
  Object.defineProperty(win, "tab", { get: () => tab, configurable: true });
  store.onChange((aE, aF) => {
    if (a7.mo) {
      if ((aE === "list" || aE === "limits") && aF === tab) {
        buildLuoiNoi(aE === "limits");
      } else {
        if (aE === "wallet") {
          aw();
        } else {
          if (aE === "reset") {
            a7.dong();
          }
        }
      }
    }
  });
}
export { NUMBERS2 as a, NUMBERS3 as b, buildKe as c, buildThe as d, buildCuaHang as e };
