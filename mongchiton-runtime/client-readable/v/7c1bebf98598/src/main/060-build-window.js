import "./059-build-on.js";
import {
  a as LABELS86,
  b as RUT_TPOINT,
  c as HUONG_DAN,
  d as NHAP_TPOINT_CAN_RUT,
  e as VALUE_1013,
  f as getTextContent10,
  g as a3y,
  h as getTextContent11,
  i as a3A,
  j as a3B,
  k as a3C,
  l as WithdrawTpoint,
} from "../shops/withdraw-tpoint.js";
import { b as buildPop } from "../shops/mall-purchase.js";
import {
  a as LABELS87,
  b as a3V,
  c as a3W,
  d as getOk,
  e as a3Y,
  f as a3Z,
  g as a40,
  h as a41,
  i as a42,
} from "../ui-kit/money-icon.js";
import { a as MallStore, b as a44, c as a45 } from "../shops/mall-store.js";
import {
  a as CUA_HANG_NGUYEN_BAO,
  b as a70,
  c as MOI_TRANG,
  d as text15,
  e as NUMBERS88,
  g as TRUOC,
  h as SAU,
  i as GIA,
  j as GOC,
  k as MUA,
  l as NAP_THE,
  m as TPOINT,
  n as TPOINT_KHOA_HIEN_CO,
  o as name3,
  p as a7d,
  q as getTextContent14,
  r as HET_LUOT,
} from "../shops/mall-labels.js";
import { e as VALUE_525, i as a7i } from "../shops/mall-packets.js";
import { a as a97 } from "../core/feature-registry.js";
import { a as WindowView9 } from "../items/bag-window.js";
import { b as buildListRow } from "../core/list-row.js";
import { a as agG, b as agH, c as agI } from "../ui-kit/item-icon.js";
import { c as agM, d as agN } from "../ui-kit/item-tooltip-bindings.js";
import { e as aiz } from "../core/hotkeys-and-open-events.js";
import { f as getBox } from "../ui-kit/alert-dialog.js";
import { i as ajU, s as buildMwBack } from "../ui-kit/window-placement.js";
import { qF } from "./059-build-on.js";
var SO_TPOINT_CO_THE_RUT = "Số TPoint có thể rút";
var TOI_THIEU = "Tối thiểu";
var TAT_CA = "Tất cả";
var VALUE_100003 = 10000;
var Alert = class {
  constructor(root) {
    this.root = root;
    this.box = null;
  }
  get isOpen() {
    return this.box !== null && this.box.isOpen;
  }
  show(text, al2 = null) {
    this.close();
    let buttons = [{ label: LABELS86["确定"], cls: "mall-wd-alert-ok", run: al2 || undefined }];
    if (al2) {
      buttons.push({ label: LABELS86["取消"], cls: "mall-wd-alert-cancel" });
    }
    this.box = getBox({ root: this.root, cls: "mall-wd-alert", text: text, buttons: buttons });
  }
  answer(al1) {
    let box = this.box;
    this.box = null;
    if (box && al1) {
      box.answer(0);
    } else {
      if (box) {
        box.close();
      }
    }
  }
  close() {
    if (this.box) {
      this.box.close();
      this.box = null;
    }
  }
};
var WdView = class extends WindowView9 {
  constructor(root, store, al3 = {}) {
    super(root, {
      className: "mall-wd",
      title: RUT_TPOINT,
      skin: "panel",
      onClose: () => this.alert.close(),
    });
    this.store = store;
    this.onHelp = al3.onHelp || null;
    this.alert = new Alert(root);
    this.statusUntil = 0;
    let body = this.body,
      wdBalElement = body.appendChild(agG("div", "mall-wd-bal"));
    wdBalElement.appendChild(agG("span", "mall-wd-coin"));
    let wdBalTextElement = wdBalElement.appendChild(agG("div", "mall-wd-bal-text"));
    wdBalTextElement.appendChild(agG("div", "mall-wd-bal-label", SO_TPOINT_CO_THE_RUT));
    let wdBalLineElement = wdBalTextElement.appendChild(agG("div", "mall-wd-bal-line"));
    this.title = wdBalLineElement.appendChild(agG("span", "mall-wd-title"));
    wdBalLineElement.appendChild(agG("span", "mall-wd-bal-unit", "TPoint"));
    wdBalElement.appendChild(
      agH("it-btn2 mall-wd-reload", LABELS86["取出金币5"], "", () => this.refresh()),
    );
    body.appendChild(agG("div", "mall-wd-label", NHAP_TPOINT_CAN_RUT));
    let wdInrowElement = body.appendChild(agG("div", "mall-wd-inrow")),
      wdInputElement = agG("input", "mall-wd-input");
    wdInputElement.type = "text";
    wdInputElement.inputMode = "numeric";
    wdInputElement.autocomplete = "off";
    wdInputElement.maxLength = VALUE_1013;
    wdInputElement.setAttribute("aria-label", NHAP_TPOINT_CAN_RUT);
    wdInputElement.value = "0";
    wdInputElement.addEventListener("input", () => this.onInput());
    wdInputElement.addEventListener("focus", () => wdInputElement.select());
    wdInputElement.addEventListener("keydown", (event) => {
      event.stopPropagation();
      if (event.key === "Enter") {
        this.submit();
      } else {
        if (event.key === "Escape") {
          this.close();
        }
      }
    });
    this.input = wdInrowElement.appendChild(wdInputElement);
    this.minBtn = wdInrowElement.appendChild(
      agH("it-btn2 mall-wd-qmin", TOI_THIEU, "", () => this.fill(this.store.state.min)),
    );
    wdInrowElement.appendChild(
      agH("it-btn2 mall-wd-qall", TAT_CA, "", () => this.fill(this.store.state.tpoint)),
    );
    this.minLine = body.appendChild(agG("div", "mall-wd-min"));
    let actions = body.appendChild(agG("div", "mall-wd-actions"));
    this.actions = actions;
    this.submitBtn = actions.appendChild(
      agH("mall-wd-submit", RUT_TPOINT, "", () => this.submit()),
    );
    if (this.onHelp) {
      actions.appendChild(agH("it-btn2 mall-wd-help", HUONG_DAN, "", () => this.onHelp()));
    }
    this.status = body.appendChild(agG("div", "mall-wd-status"));
    store.onChange((alb) => {
      if (alb === "balance" && this.visible) {
        this.render(true);
      } else {
        if (alb === "reset") {
          this.close();
        }
      }
    });
    if (al3.bus) {
      al3.bus.on("notice", (payload) => this.onNotice(payload));
    }
  }
  show() {
    this.alert.close();
    this.setStatus("", false);
    this.render(true);
    this.open();
  }
  render(al1) {
    let state = this.store.state;
    this.title.textContent = getTextContent10(Math.floor(Math.max(0, state.tpoint)));
    this.title.setAttribute("aria-label", getTextContent11(state.tpoint));
    this.minLine.textContent = state.min > 0 ? a3A(state.min) : "";
    agI(this.minLine, !(state.min > 0));
    agI(this.minBtn, !(state.min > 0));
    if (al1) {
      this.input.value = "0";
    }
  }
  onInput() {
    let al1 = a3B(this.input.value, this.store.state.tpoint);
    if (this.input.value !== al1) {
      this.input.value = al1;
    }
  }
  fill(min) {
    this.input.value = String(Math.max(0, Math.floor(min || 0)));
    this.onInput();
  }
  refresh() {
    this.statusUntil = Date.now() + VALUE_100003;
    this.store.refresh();
  }
  submit() {
    let state = this.store.state,
      al2 = a3C(this.input.value, state.tpoint, state.min);
    if ("error" in al2) {
      this.alert.show(al2.error);
      return;
    }
    let { amount } = al2;
    this.alert.show(al2.confirm, () => {
      this.setStatus("", false);
      this.statusUntil = Date.now() + VALUE_100003;
      this.store.withdraw(amount);
    });
  }
  onNotice(al1) {
    if (!(!this.visible || !al1 || !al1.srv || !al1.text || Date.now() > this.statusUntil)) {
      this.statusUntil = 0;
      this.setStatus(a3y(al1.text), al1.type === 1);
    }
  }
  setStatus(textContent, al2) {
    this.status.textContent = textContent;
    this.status.classList.toggle("is-error", !!al2);
  }
  close() {
    this.alert.close();
    super.close();
  }
};
var VALUE_10006 = 1000;
function buildWindow5(al1, store, al3) {
  let root = a3V("div", "mall-window hidden"),
    headElement = a3V("div", "mall-head mall-skin");
  headElement.append(a3V("span", "mall-title-text", CUA_HANG_NGUYEN_BAO));
  let ok = getOk("mall-close", "", () => alF(false));
  ok.setAttribute("aria-label", "Đóng");
  headElement.append(ok);
  let bodyElement = a3V("div", "mall-body mall-skin");
  root.append(headElement, bodyElement);
  a42(headElement, root);
  let al8 = false,
    tab = a70[0].tab,
    page = 1,
    perPage = NUMBERS88[NUMBERS88.length - 1],
    tabsElement = a3V("div", "mall-tabs"),
    ald = a70.map((item) => {
      let ok = getOk("mall-tab", item.label, () => selectTab(item.tab));
      tabsElement.append(ok);
      return ok;
    });
  bodyElement.append(tabsElement);
  let boxElement = a3V("div", "mall-box mall-skin"),
    image = a3V("div", "mall-list");
  boxElement.append(image);
  bodyElement.append(boxElement);
  let drop = a3V("div", "mall-pager");
  drop.append(a3W(a3V("span", "mall-label", MOI_TRANG), 0, 2));
  drop.append(a3W(a3V("div", "mall-input-bg mall-perpage-bg"), 58, 0));
  let labelElement = a3W(a3V("span", "mall-label mall-perpage-text", ""), 60, 0);
  drop.append(labelElement);
  let drop2 = a3W(a3V("div", "mall-drop mall-skin hidden"), 57, 18),
    dropBtnElement = a3W(
      getOk("mall-drop-btn", "", () => a3Y(drop2, !drop2.classList.contains("hidden"))),
      102,
      0,
    );
  dropBtnElement.setAttribute("aria-label", MOI_TRANG);
  drop.append(dropBtnElement);
  let alk = NUMBERS88.map((item) => {
      let ok = getOk("mall-drop-item", item + text15, () => {
        perPage = item;
        page = 1;
        a3Y(drop2, true);
        buildDown();
      });
      drop2.append(ok);
      return ok;
    }),
    btn2Element = a3W(
      getOk("mall-btn2 mall-prev", TRUOC, () => {
        page -= 1;
        buildDown();
      }),
      127,
      -1,
    ),
    labelElement2 = a3W(a3V("span", "mall-label mall-page-text", ""), 166, 2),
    btn2Element2 = a3W(
      getOk("mall-btn2 mall-next", SAU, () => {
        page += 1;
        buildDown();
      }),
      201,
      -1,
    );
  drop.append(btn2Element, labelElement2, btn2Element2, drop2);
  let inputBgElement = a3W(a3V("div", "mall-input-bg mall-gold-bg"), 459, 0);
  drop.append(inputBgElement);
  bodyElement.append(drop);
  let drop3 = a3V("div", "mall-tip mall-tip-gold"),
    ok2 = getOk("mall-link mall-topup", NAP_THE, () => al3.onTopup()),
    tipLabelElement = a3V("span", "mall-tip-label", TPOINT + ":\x20"),
    tipValueElement = a3V("span", "mall-tip-value", "0");
  drop3.append(ok2, tipLabelElement, tipValueElement);
  let drop4 = a3V("div", "mall-tip mall-tip-locked hidden"),
    tipNameElement = a3V("span", "mall-tip-name", TPOINT_KHOA_HIEN_CO + "："),
    tipNumElement = a3V("span", "mall-tip-num", "0"),
    tipNoteElement = a3V("span", "mall-tip-note", name3);
  drop4.append(tipNameElement, tipNumElement, tipNoteElement);
  bodyElement.append(drop3, drop4);
  al1.append(root);
  function buildRow(row) {
    let alH = a7i(tab),
      listRow = buildListRow(a3V("div", row.off ? "mall-row is-off" : "mall-row"));
    listRow.dataset.row = String(row.id);
    let icon = a3V("div", "mall-row-icon");
    a40(icon, row.iconBig);
    agN(icon, () => (row.itemId > 0 ? { id: row.itemId } : null));
    let image = a3V("div", "mall-row-desc");
    a41(image, row.desc);
    listRow.append(
      a3V("div", "mall-row-slot"),
      icon,
      a3V("div", "mall-row-line"),
      a3V("span", "mall-label mall-row-name", row.name),
      a3V("span", "mall-label mall-row-effect", row.effect),
      a3V("span", "mall-label mall-row-price-label", GIA),
      a3V("span", "mall-ico mall-row-ico " + LABELS87[alH]),
      a3V("span", "mall-label mall-row-price", String(row.price)),
      image,
    );
    if (row.off) {
      listRow.append(a3V("span", "mall-row-origin", GOC + "：" + row.origin));
      listRow.append(a3V("div", "mall-row-off"));
    }
    if (row.hot) {
      listRow.append(a3V("div", "mall-row-hot"));
    }
    let ok = getOk("mall-btn mall-row-buy", MUA, () => al3.onBuyClick(tab, row));
    listRow.append(ok);
    let limit = store.limitOf(tab, row.id);
    if (limit) {
      listRow.classList.add("is-limited");
      listRow.append(
        a3V("div", "mall-row-limit"),
        a3V("span", "mall-label mall-row-bought", a7d(limit.bought, limit.limit)),
        a3V("span", "mall-label mall-row-reset", getTextContent14(limit.resetIn)),
      );
      if (limit.left <= 0) {
        ok.disabled = true;
        ok.textContent = HET_LUOT;
      }
    }
    return listRow;
  }
  let timer = 0;
  function tickLimits() {
    if (!al8) {
      return;
    }
    let alG = false;
    for (let alH of image.querySelectorAll(".mall-row")) {
      if (!alH.classList.contains("is-limited")) {
        continue;
      }
      let limit = store.limitOf(tab, Number(alH.dataset.row)),
        element = alH.querySelector(".mall-row-reset");
      if (limit && element) {
        element.textContent = getTextContent14(limit.resetIn);
        alG = alG || limit.resetIn <= 0;
      }
    }
    if (alG) {
      store.requestList(tab);
    }
  }
  function alB(alG) {
    if (alG && !timer) {
      timer = setInterval(tickLimits, VALUE_10006);
    } else {
      if (!alG && timer) {
        clearInterval(timer);
        timer = 0;
      }
    }
  }
  function alC() {
    let alG = tab === VALUE_525;
    a3Y(drop, alG);
    a3Y(drop3, alG);
    a3Y(drop4, !alG);
    if (alG) {
      tipNameElement.textContent = TPOINT_KHOA_HIEN_CO + "：";
      tipNumElement.textContent = String(store.wallet.locked);
      tipNoteElement.textContent = name3;
    } else {
      tipValueElement.textContent = String(store.wallet.gold);
    }
  }
  function buildDown() {
    if (!al8) {
      return;
    }
    ald.forEach((item, index) => item.classList.toggle("is-down", a70[index].tab === tab));
    let rows = store.rows(tab),
      rows2 = rows;
    if (tab !== VALUE_525) {
      let alI = a44(rows, page, perPage);
      page = alI.page;
      rows2 = alI.rows;
      labelElement2.textContent = alI.page + "/" + alI.total;
      let alJ = a45(alI.page, alI.total);
      btn2Element.disabled = !alJ.prev;
      btn2Element2.disabled = !alJ.next;
    }
    labelElement.textContent = perPage + text15;
    alk.forEach((item, index) => item.classList.toggle("is-down", NUMBERS88[index] === perPage));
    a3Z(image);
    for (let row of rows2) {
      image.append(buildRow(row));
    }
    agM(rows2.map((row) => row.itemId));
    image.scrollTop = 0;
    alC();
  }
  function selectTab(tab2) {
    if (a70.some((item) => item.tab === tab2)) {
      if (tab2 !== tab) {
        tab = tab2;
        page = 1;
      }
      a3Y(drop2, true);
      store.requestList(tab);
      buildDown();
    }
  }
  function alF(alG) {
    if (al8 !== alG) {
      al8 = alG;
      a3Y(root, !al8);
      alB(al8);
      if (al8) {
        perPage = NUMBERS88[NUMBERS88.length - 1];
        page = 1;
        selectTab(a70[0].tab);
      } else {
        a3Y(drop2, true);
        a3Z(image);
      }
      if (al3.sound) {
        al3.sound(al8 ? "ui.open" : "ui.close");
      }
    }
  }
  root.__api = { store: store, tickLimits: tickLimits };
  store.onChange((alG, alH) => {
    if (al8) {
      if ((alG === "list" || alG === "limits") && alH === tab) {
        let scrollTop = image.scrollTop;
        buildDown();
        image.scrollTop = alG === "limits" ? scrollTop : 0;
      } else {
        if (alG === "wallet") {
          alC();
        } else {
          if (alG === "reset") {
            alF(false);
          }
        }
      }
    }
  });
  return {
    root: root,
    get visible() {
      return al8;
    },
    get tab() {
      return tab;
    },
    open: () => alF(true),
    close: () => alF(false),
    toggle: () => alF(!al8),
    selectTab: selectTab,
  };
}
a97({
  name: "mall",
  init(al1) {
    let { bus } = al1;
    al1.addStyle("css/mall.css");
    let store = new MallStore(al1.socket, bus);
    al1.game.wallet = {
      get gold() {
        return store.wallet.gold;
      },
      get locked() {
        return store.wallet.locked;
      },
    };
    let onTopup = () => {
        buyPanel.close();
        bus.emit("topup:open", {});
      },
      buyPanel = buildPop(al1.ui, store, { onTopup: onTopup });
    al1.game.mall = {
      buyPanel: buyPanel,
      store: store,
      showBuy(alf) {
        return store.wallet.known && alf && typeof alf.buy == "function"
          ? (buyPanel.show({ rowId: 0, left: -1, ...alf }), true)
          : false;
      },
    };
    let win = buildWindow5(al1.ui, store, {
      onTopup: onTopup,
      sound: (id) => bus.emit("audio:play", { id: id }),
      onBuyClick(tab, row) {
        let limit = store.limitOf(tab, row.id);
        buyPanel.show({
          rowId: row.id,
          itemId: row.itemId,
          name: row.name,
          iconBig: row.iconBig,
          price: row.price,
          effect: row.effect,
          money: a7i(tab),
          left: limit ? limit.left : -1,
        });
      },
    });
    al1.game.mall.win = win;
    let withdraw = new WithdrawTpoint(al1.socket),
      wdView = new WdView(al1.ui, withdraw, { bus: bus, onHelp: () => guide.replay() }),
      guide = qF(al1, withdraw);
    withdraw.guide = guide;
    let element = al1.ui.querySelector(".it-bag"),
      element2 = element ? element.querySelector(".it-body") : null,
      alc = element2
        ? agH("it-btn mall-bag-withdraw hidden", RUT_TPOINT, "", () => wdView.show())
        : null;
    if (alc) {
      element2.appendChild(alc);
    }
    withdraw.onChange(() => {
      if (alc) {
        agI(alc, !withdraw.state.available);
      }
    });
    al1.game.withdraw = withdraw;
    store.onChange((alf, alg) => {
      if (alf === "quote") {
        buyPanel.show({
          rowId: alg.rowId,
          itemId: alg.itemId,
          name: alg.name,
          iconBig: alg.iconBig,
          price: alg.price,
          effect: alg.effect,
          money: a7i(alg.tab),
          left: alg.left > 0 ? alg.left : -1,
        });
      }
    });
    function ald() {
      buyPanel.close();
      win.close();
      wdView.close();
    }
    bus.on("self:info", () => {
      ald();
      store.reset();
      withdraw.reset();
    });
    bus.on("net:state", ({ state }) => {
      if (state === "closed") {
        ald();
        withdraw.reset();
      }
    });
    bus.on("mall:open", (payload) => {
      if (store.wallet.known) {
        win.open();
        ajU(win.root);
        if (payload && payload.tab) {
          win.selectTab(payload.tab);
        }
      }
    });
    bus.on("mall:quote", (payload) => {
      if (store.wallet.known && payload && Number.isInteger(payload.itemId)) {
        store.quote(payload.itemId, payload.count);
      }
    });
    al1.onKey("KeyO", () => {
      if (store.wallet.known && !buyPanel.visible) {
        if (!win.visible && aiz()) {
          return;
        }
        if (win.visible && buildMwBack(win.root)) {
          ajU(win.root);
        } else {
          win.toggle();
        }
      }
    });
    al1.onKey("Escape", () => {
      if (wdView.alert.isOpen) {
        wdView.alert.close();
      } else {
        if (wdView.visible) {
          wdView.close();
        } else {
          if (buyPanel.visible) {
            buyPanel.close();
          } else {
            win.close();
          }
        }
      }
    });
    let element3 = al1.ui.querySelector(".key-hints");
    if (element3) {
      element3.textContent += " · O cửa hàng";
    }
  },
});
