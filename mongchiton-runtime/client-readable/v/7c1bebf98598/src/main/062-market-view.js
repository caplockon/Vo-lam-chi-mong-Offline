import "./061-mine-view.js";
import {
  a as LABELS68,
  b as PACKET31,
  c as PACKET32,
  d as VALUE_2016,
  e as VALUE_991401,
  g as VALUE_1211,
  h as NUMBERS72,
  i as getTextContent3,
  k as Tx,
  l as StallStore,
} from "../shops/stall-store.js";
import { o as Buffer } from "../equipment/amulet-window.js";
import { a as a97 } from "../core/feature-registry.js";
import { g as buildAlert6 } from "../social/team-window-frame.js";
import { a as WindowView9 } from "../items/bag-window.js";
import { a as buildMwCompact } from "../ui-kit/window-bands.js";
import { e as afj } from "../social/friend-search.js";
import { k as buildSlot2, l as buildFilled } from "../items/item-descriptions.js";
import { o as VALUE_10014 } from "../equipment/equipment-attributes.js";
import { a as agG, b as agH, c as agI, d as agJ } from "../ui-kit/item-icon.js";
import { a as aif } from "../ui-kit/title-tooltip.js";
import { e as aiz, f as aiA, i as aiD } from "../core/hotkeys-and-open-events.js";
import { I as aiH } from "../core/core-packets.js";
import { v as ak7 } from "../ui-kit/window-placement.js";
import { TipView } from "./010-tip-view.js";
import { List2, Log, MineView, getKeyInput } from "./061-mine-view.js";
var OtherView = class extends WindowView9 {
  constructor(al1, book, hooks) {
    super(al1, {
      className: "st-other",
      title: LABELS68["随身摊位"],
      skin: "panel-btn",
      onClose: () => this.afterClose(),
    });
    this.book = book;
    this.hooks = hooks;
    let body = this.body,
      tabsElement = agG("div", "it-tabs st-tabs");
    tabsElement.appendChild(agH("it-tab is-down", LABELS68["出售中的物品"], "", () => {}));
    body.appendChild(tabsElement);
    this.list = new List2(body, {
      ...hooks,
      owner: () => (this.book.shop ? this.book.shop.ownerName : ""),
    });
    this.list.onSelect = () => this.renderButtons();
    this.buyBtn = agH("it-btn st-buy", LABELS68["购买"], "", () => {
      let al6 = this.list.current();
      if (al6) {
        hooks.tooltip.hide();
        hooks.askBuy(al6);
      }
    });
    this.list.root.appendChild(this.buyBtn);
    body.appendChild(agG("div", "st-log-title", LABELS68["出售记录"]));
    this.log = new Log(body);
    body.appendChild(agG("div", "st-name-bg st-name-bg-other it-skin"));
    this.nameText = agG("div", "st-name-text");
    body.appendChild(this.nameText);
    buildMwCompact(this.root);
  }
  show() {
    this.open();
    this.render();
  }
  afterClose() {
    this.hooks.tooltip.hide();
    this.hooks.closed();
  }
  render() {
    let shop = this.book.shop;
    this.list.setRows(shop ? shop.rows : []);
    this.nameText.textContent = shop ? Tx(shop.name) : LABELS68["无"];
    this.renderButtons();
    this.hooks.tooltip.hide();
  }
  renderButtons() {
    this.buyBtn.disabled = this.list.current() === null;
  }
};
var zF = [
  { id: NUMBERS72.Item, label: LABELS68["按物品名称"] },
  { id: NUMBERS72.Soul, label: LABELS68["按坐骑名称"] },
  { id: NUMBERS72.Seller, label: LABELS68["按出售人名称"] },
];
var MarketView = class extends WindowView9 {
  constructor(al1, book, hooks) {
    super(al1, { className: "st-market", title: LABELS68["随身摊位列表"], skin: "panel-btn" });
    this.warnEmpty = false;
    this.book = book;
    this.hooks = hooks;
    this.selected = -1;
    this.kind = zF[0];
    this.askKind = NUMBERS72.None;
    this.askKey = "";
    this.page = 1;
    let body = this.body;
    body.appendChild(agG("div", "st-market-bg"));
    body.appendChild(agG("div", "st-market-head", LABELS68["PlayerShopListPanel#摊位列表信息"]));
    this.rowsNode = agG("div", "st-market-rows");
    body.appendChild(this.rowsNode);
    body.appendChild(agG("div", "st-search-label", LABELS68["PlayerShopListPanel#摊位列表搜索"]));
    this.kindText = agG("div", "st-search-kind", this.kind.label);
    body.appendChild(this.kindText);
    body.appendChild(
      agH("st-ico st-ico-down st-search-open", "", "", () =>
        agI(this.menu, !this.menu.classList.contains("hidden")),
      ),
    );
    body.appendChild(agG("div", "st-search-bg it-skin"));
    this.keyInput = getKeyInput("st-search-key", VALUE_1211, () => this.search());
    body.appendChild(this.keyInput);
    body.appendChild(agH("it-btn st-search-go", LABELS68["搜索"], "", () => this.search()));
    this.totalText = agG("div", "st-total");
    body.appendChild(this.totalText);
    body.appendChild(agH("it-btn2 st-refresh", LABELS68["刷新"], "", () => this.refresh()));
    this.homeBtn = agH("it-btn st-home", LABELS68["首页"], "", () => this.turn(1));
    this.prevBtn = agH("st-ico st-ico-prev st-prev", "", "", () => this.turn(this.page - 1));
    this.pageText = agG("div", "st-page");
    this.nextBtn = agH("st-ico st-ico-next st-next", "", "", () => this.turn(this.page + 1));
    let tailElement = agG("div", "st-tail");
    this.endBtn = agH("it-btn st-end", LABELS68["尾页"], "", () =>
      this.turn(this.book.market.pages),
    );
    this.lookBtn = agH("it-btn2 st-look", LABELS68["查看摊位"], "", () => this.viewSelected());
    tailElement.appendChild(this.endBtn);
    tailElement.appendChild(this.lookBtn);
    this.infoBtn = agH("it-btn2 st-info", LABELS68["查看信息"], "", () => {
      let al6 = this.current();
      if (al6) {
        hooks.info(al6.id);
      }
    });
    for (let al6 of [
      this.homeBtn,
      this.prevBtn,
      this.pageText,
      this.nextBtn,
      tailElement,
      this.infoBtn,
    ]) {
      body.appendChild(al6);
    }
    this.buffer = new Buffer(body);
    this.bufferTimer = 0;
    this.menu = agG("div", "st-menu hidden");
    for (let kind of zF) {
      let menuRowElement = agG("div", "st-menu-row", kind.label);
      menuRowElement.addEventListener("click", () => {
        this.kind = kind;
        this.kindText.textContent = kind.label;
        agI(this.menu, true);
      });
      this.menu.appendChild(menuRowElement);
    }
    body.appendChild(this.menu);
  }
  current() {
    return this.book.market.rows[this.selected] || null;
  }
  show() {
    this.open();
    agI(this.menu, true);
    this.render();
    this.refresh();
  }
  refresh() {
    this.askKind = NUMBERS72.None;
    this.askKey = "";
    this.hooks.ask(this.page, this.askKind, this.askKey);
  }
  search() {
    let askKey = this.keyInput.value;
    if (askKey === "") {
      this.hooks.alert(LABELS68["请输入关键字"]);
      return;
    }
    this.askKind = this.kind.id;
    this.askKey = askKey;
    this.warnEmpty = this.askKind === NUMBERS72.Seller;
    this.page = 1;
    this.hooks.ask(this.page, this.askKind, this.askKey);
  }
  turn(al1) {
    this.page = Math.max(1, al1);
    this.hooks.ask(this.page, this.askKind, this.askKey);
    this.buffer.show();
  }
  viewSelected() {
    let al1 = this.current();
    if (al1) {
      this.hooks.view(al1.id);
    }
  }
  render() {
    let market = this.book.market;
    this.page = Math.max(1, market.page);
    clearTimeout(this.bufferTimer);
    this.bufferTimer = setTimeout(() => this.buffer.hide(), 1000);
    this.selected = market.rows.length > 0 ? 0 : -1;
    agJ(this.rowsNode);
    market.rows.forEach((row, index) => {
      let al5 = agG("div", "st-mrow" + (index === this.selected ? " is-selected" : ""));
      al5.style.top = index * 21 + "px";
      aif(al5, row.seller);
      al5.appendChild(agG("span", "st-mcol st-mcol-no", String((market.page - 1) * 10 + index)));
      al5.appendChild(agG("span", "st-mcol st-mcol-name", Tx(row.name)));
      al5.appendChild(agG("span", "st-mcol st-mcol-seller", Tx(row.seller)));
      al5.appendChild(agG("span", "st-mcol st-mcol-level", String(row.level)));
      al5.appendChild(agG("span", "st-mcol st-mcol-items", String(row.items)));
      al5.appendChild(agG("span", "st-mcol st-mcol-souls", String(row.souls)));
      let now = 0;
      al5.addEventListener("click", () => {
        let now2 = Date.now();
        if (this.selected === index && now2 - now < 500) {
          this.viewSelected();
        }
        now = now2;
        this.selected = index;
        for (let [key, entry] of [...this.rowsNode.children].entries()) {
          entry.classList.toggle("is-selected", key === index);
        }
      });
      this.rowsNode.appendChild(al5);
    });
    let al2 = market.rows.length > 0;
    if (this.warnEmpty) {
      this.warnEmpty = false;
      if (!al2 && this.hooks.notice) {
        this.hooks.notice(afj);
      }
    }
    this.lookBtn.disabled = !al2;
    this.infoBtn.disabled = !al2;
    this.pageText.textContent = market.page + "/" + market.pages;
    this.prevBtn.disabled = this.homeBtn.disabled = market.page === 1;
    this.endBtn.disabled = this.nextBtn.disabled = market.page === market.pages;
    this.totalText.textContent = LABELS68["总数"] + "：" + market.shown;
  }
};
var PromptView = class {
  constructor(al1, al2, textContent, hooks) {
    this.hooks = hooks;
    this.root = agG("div", "it-prompt st-prompt " + al2 + " hidden");
    let promptHeadElement = agG("div", "it-prompt-head it-skin");
    promptHeadElement.appendChild(agG("span", "it-prompt-title", textContent));
    promptHeadElement.appendChild(agH("it-close", "Đóng", "", () => this.hide()));
    this.root.appendChild(promptHeadElement);
    this.body = agG("div", "it-prompt-body it-skin");
    this.root.appendChild(this.body);
    al1.appendChild(this.root);
    this.visible = false;
    let body = this.body;
    body.appendChild(
      agG("div", "st-p-label st-p-name-label", LABELS68["PlayerShopItemBuyPopWindow#物品名称"]),
    );
    body.appendChild(agG("div", "st-p-name-bg it-skin"));
    this.nameText = agG("div", "st-p-name");
    body.appendChild(this.nameText);
    body.appendChild(agG("div", "st-p-slotbg"));
    this.slot = buildSlot2("st-p-slot");
    body.appendChild(this.slot.root);
    body.appendChild(agG("div", "st-p-label st-p-count-label", LABELS68["数量"] + "："));
    this.countText = agG("div", "st-p-count");
    body.appendChild(this.countText);
    body.appendChild(agG("div", "st-p-label st-p-total-label", LABELS68["总价"] + "："));
    body.appendChild(agG("div", "st-count-bg it-skin st-p-copper-bg"));
    body.appendChild(agG("div", "st-count-bg it-skin st-p-gold-bg"));
    body.appendChild(agG("div", "st-coin st-coin-copper st-p-copper-ico"));
    body.appendChild(agG("div", "st-coin st-coin-gold st-p-gold-ico"));
  }
  setItem(item) {
    let al2 = this.hooks.items(),
      def = al2 ? al2.def(item.id) : undefined;
    this.nameText.textContent = def ? def.name : "Vật phẩm " + item.id;
    this.countText.textContent = String(item.count);
    buildFilled(this.slot, def, item);
    this.slot.root.draggable = false;
  }
  reveal() {
    this.visible = true;
    agI(this.root, false);
    ak7(this.root);
  }
  hide() {
    if (this.visible) {
      this.visible = false;
      agI(this.root, true);
    }
  }
};
var PromptShowView = class extends PromptView {
  constructor(al1, al2) {
    super(al1, "st-prompt-show", LABELS68["物品上架"], al2);
    this.onOk = null;
    let getCopper = (al4) => {
      let al5 = agG("input", "st-p-input " + al4);
      al5.type = "text";
      al5.inputMode = "numeric";
      al5.maxLength = 9;
      al5.addEventListener("input", () => {
        let al6 = al5.value.replace(/\D/g, "");
        if (al6 !== al5.value) {
          al5.value = al6;
        }
      });
      al5.addEventListener("keydown", (event) => {
        event.stopPropagation();
        if (event.key === "Enter") {
          this.submit();
        } else {
          if (event.key === "Escape") {
            this.hide();
          }
        }
      });
      this.body.appendChild(al5);
      return al5;
    };
    this.copper = getCopper("st-p-copper");
    this.gold = getCopper("st-p-gold");
    this.body.appendChild(
      agH("it-btn2 st-p-ok", LABELS68["PlayerShopItemShowPopWindow#上架"], "", () => this.submit()),
    );
  }
  show(al1, onOk) {
    this.setItem(al1);
    this.copper.value = "0";
    this.gold.value = "0";
    this.onOk = onOk;
    this.reveal();
  }
  submit() {
    if (!this.visible) {
      return;
    }
    if (this.copper.value === "" && this.gold.value === "") {
      this.hooks.alert(YF(LABELS68["PlayerShopItemShowPopWindow#请输入物品总价"]));
      return;
    }
    let al1 = Math.floor(Number(this.copper.value)) || 0,
      al2 = Math.floor(Number(this.gold.value)) || 0;
    if (al1 === 0 && al2 === 0) {
      this.hooks.alert(YF(LABELS68["PlayerShopItemShowPopWindow#物品总价不能为"]));
      return;
    }
    let onOk = this.onOk;
    this.hide();
    if (onOk) {
      onOk(al1, al2);
    }
  }
  hide() {
    super.hide();
    this.onOk = null;
  }
};
function YF(al1) {
  return String(al1).replace(/<[^>]*>/g, "");
}
var PromptBuyView = class extends PromptView {
  constructor(al1, al2) {
    super(al1, "st-prompt-buy", LABELS68["物品购买"], al2);
    this.onOk = null;
    this.copperText = agG("div", "st-p-price st-p-copper");
    this.goldText = agG("div", "st-p-price st-p-gold");
    this.body.appendChild(this.copperText);
    this.body.appendChild(this.goldText);
    this.body.appendChild(
      agH("it-btn2 st-p-ok", LABELS68["购买"], "", () => {
        let onOk = this.onOk;
        this.hide();
        if (onOk) {
          onOk();
        }
      }),
    );
  }
  show(al1, onOk) {
    this.setItem(al1.item);
    this.copperText.textContent = getTextContent3(al1.copper);
    this.goldText.textContent = getTextContent3(al1.gold);
    this.onOk = onOk;
    this.reveal();
  }
  hide() {
    super.hide();
    this.onOk = null;
  }
};
var VALUE_3204 = 320;
var VALUE_5202 = 520;
a97({
  name: "stall",
  init(al1) {
    al1.addStyle("css/vscroll.css");
    al1.addStyle("css/stall.css");
    al1.addStyle("css/amulet.css");
    for (let [key, entry] of Object.entries(PACKET31)) {
      aiH[entry] = "C.Stall" + key;
    }
    for (let [key, entry] of Object.entries(PACKET32)) {
      aiH[entry] = "S.Stall" + key;
    }
    let { bus, socket } = al1,
      book = new StallStore(),
      al5 = () => (al1.game.self ? al1.game.self.id : 0),
      items = () => al1.game.items || null,
      api = { alert: null },
      alert = (alF) =>
        api.alert ? api.alert(alF) : buildAlert6(al1.ui, [alF], [{ label: "Xác nhận", run() {} }]),
      al9 = (alF, label, run) =>
        api.ask
          ? api.ask(alF, label, run)
          : buildAlert6(
              al1.ui,
              [alF],
              [
                { label: label, run: run },
                { label: "Hủy", run() {} },
              ],
            ),
      tooltip = new TipView(al1.ui),
      sendList = (slot, alG, alH) =>
        socket.send(PACKET31.List, (writer) => writer.i16(slot).i32(alG).i32(alH)),
      remove = (slot) => socket.send(PACKET31.Remove, (writer) => writer.i16(slot)),
      rename = (trim) => socket.send(PACKET31.Name, (writer) => writer.str(trim)),
      sendBuy = (owner, alG) =>
        socket.send(PACKET31.Buy, (writer) =>
          writer
            .i32(owner)
            .i16(alG.item.slot)
            .u32(alG.lot)
            .i32(alG.item.id)
            .i32(alG.copper)
            .i32(alG.gold)
            .i32(alG.item.count),
        );
    function alf(value320, alG) {
      let now = 0,
        timer = 0,
        alJ = null;
      return (...alK) => {
        alJ = alK;
        if (timer) {
          return;
        }
        let alL = Math.max(0, now + value320 - Date.now());
        timer = setTimeout(() => {
          timer = 0;
          now = Date.now();
          let alM = alJ;
          alJ = null;
          alG(...alM);
        }, alL);
      };
    }
    let alg = alf(VALUE_3204, (alF) => socket.send(PACKET31.View, (writer) => writer.i32(alF))),
      ask = alf(VALUE_5202, (slot, alG, trim) =>
        socket.send(PACKET31.Market, (writer) => writer.i16(slot).u8(alG).str(trim)),
      ),
      ali = false,
      owner = "stall",
      pickBag = (slot) => {
        if (!ali || slot < VALUE_10014) {
          return false;
        }
        let alG = items(),
          slot2 = alG && alG.store ? alG.store.slots.get(slot) : null;
        return slot2
          ? book.mine.rows.length >= book.mine.open
            ? (alert(alm()), true)
            : (showPrompt.show(slot2, (alI, alJ) => sendList(slot, alI, alJ)), true)
          : false;
      };
    function setPicking(alF) {
      alF = !!alF;
      let alG = items();
      if (alF && !alG) {
        alF = false;
      }
      if (alF && al1.game.jump && al1.game.jump.state && al1.game.jump.state.mode) {
        al1.game.jump.setMode(false);
        return;
      }
      ali = alF;
      al1.ui.classList.toggle("st-picking", alF);
      if (alG) {
        if (alF) {
          alG.picker.acquire(owner, pickBag, () => {
            ali = false;
            al1.ui.classList.remove("st-picking");
          });
        } else {
          alG.picker.release(owner);
        }
      }
    }
    let alm = () =>
      LABELS68["在售物品已经达到上限10件，请先下架部分货物!"].replace(
        "10",
        String(book.mine.open),
      ) +
      (book.mine.open < VALUE_2016
        ? " Dùng Bùa Mở Quầy để mở thêm ô (tối đa " + VALUE_2016 + ")."
        : "");
    function aln() {
      let alF = items(),
        second = null;
      if (alF && alF.store) {
        for (let [first, second2] of alF.store.slots) {
          if (
            second2 &&
            second2.id === VALUE_991401 &&
            first >= VALUE_10014 &&
            first < 400 &&
            (!second ||
              (second2.bind && !second.bind) ||
              (second2.bind === second.bind && first < second.slot))
          ) {
            second = second2;
          }
        }
      }
      return second;
    }
    function openMore() {
      let open = book.mine.open;
      if (open >= VALUE_2016) {
        alert("Gian hàng đã mở tối đa " + VALUE_2016 + " ô.");
        return;
      }
      let alG = aln();
      if (!alG) {
        al9(
          "Cần 1 Bùa Mở Quầy để mở thêm 1 ô bày bán (đang có " +
            open +
            " ô, tối đa " +
            VALUE_2016 +
            "). Mua ở Thương Thành?",
          "Mua",
          () => bus.emit("mall:quote", { itemId: VALUE_991401 }),
        );
        return;
      }
      al9(
        "Dùng 1 Bùa Mở Quầy (" +
          (alG.bind ? "khoá" : "không khoá") +
          ") để mở thêm 1 ô bày bán? (đang có " +
          open +
          " ô, tối đa " +
          VALUE_2016 +
          ")",
        "Đồng ý",
        () => {
          let alH = aln();
          if (!alH || alH.bind !== alG.bind) {
            openMore();
            return;
          }
          items().store.use(alH.slot, 1);
        },
      );
    }
    let showPrompt = new PromptShowView(al1.ui, { items: items, alert: alert }),
      buyPrompt = new PromptBuyView(al1.ui, { items: items }),
      market = new MarketView(al1.ui, book, {
        ask: ask,
        view: (id) => view(id),
        info: (id) => bus.emit("look:open", { id: id }),
        alert: alert,
        notice: (text) => bus.emit("notice", { type: 1, text: text }),
      }),
      mine = new MineView(al1.ui, book, {
        items: items,
        tooltip: tooltip,
        setPicking: setPicking,
        picking: () => ali,
        remove: remove,
        rename: rename,
        openList: () => market.show(),
        openMore: openMore,
      }),
      other = new OtherView(al1.ui, book, {
        items: items,
        tooltip: tooltip,
        askBuy: (alF) => {
          let shop = book.shop;
          if (shop) {
            buyPrompt.show(alF, () => sendBuy(shop.owner, alF));
          }
        },
        closed: () => {
          buyPrompt.hide();
          book.dropShop();
          al1.scene.pin("stall", []);
        },
      });
    function view(id) {
      if (id > 0) {
        if (!other.visible) {
          book.dropShop();
          other.show();
        }
        al1.scene.pin("stall", [id]);
        alg(id);
      }
    }
    function openMine() {
      mine.show();
      bus.emit("item:bag-open");
    }
    socket.on(PACKET32.Mine, (reader) => book.readMine(reader));
    socket.on(PACKET32.View, (reader) => book.readShop(reader));
    socket.on(PACKET32.Market, (reader) => book.readMarket(reader));
    socket.on(PACKET32.Sold, (reader) => book.readSold(reader));
    book.onChange((alF) => {
      if (alF === "mine" && mine.visible) {
        mine.renderItems();
        mine.renderName();
      } else {
        if (alF === "log" && mine.visible) {
          mine.renderLog();
        } else {
          if (alF === "shop" && other.visible) {
            buyPrompt.hide();
            other.render();
          } else {
            if (alF === "market" && market.visible) {
              market.render();
            }
          }
        }
      }
    });
    let alx = items();
    if (alx) {
      alx.onChange((alF) => {
        if (alF === "defs") {
          if (mine.visible) {
            mine.renderItems();
          }
          if (other.visible) {
            other.render();
          }
        }
      });
    }
    let element = al1.ui.querySelector(".it-bag"),
      element2 = element ? element.querySelector(".it-body") : null;
    if (element2) {
      let btnElement = agH(
          "it-btn st-bag-list",
          LABELS68["摊位列表"],
          "",
          () => aiD() || market.show(),
        ),
        btnElement2 = agH(
          "it-btn st-bag-mine",
          LABELS68["随身摊位"],
          "",
          () => aiD() || aiz() || openMine(),
        );
      element2.appendChild(btnElement);
      element2.appendChild(btnElement2);
      aiA((alH) => {
        btnElement.classList.toggle("hidden", alH);
        btnElement2.classList.toggle("hidden", alH);
      });
    }
    bus.on("social:name-menu", ({ id, items }) => {
      if (id > 0 && id !== al5() && Array.isArray(items)) {
        items.push({ label: LABELS68["看摊"], order: 7, run: () => view(id) });
      }
    });
    bus.on("stall:open", () => aiD() || aiz() || openMine());
    bus.on("stall:market", () => aiD() || market.show());
    bus.on("stall:view", (payload) => view(payload && payload.id));
    let alA = () => {
      setPicking(false);
      showPrompt.hide();
      buyPrompt.hide();
      tooltip.hide();
      book.reset();
      mine.close();
      other.close();
      market.close();
    };
    bus.on("self:info", alA);
    bus.on("net:state", ({ state }) => {
      if (state === "closed") {
        alA();
      }
    });
    al1.onKey("Escape", () => {
      if (showPrompt.visible) {
        showPrompt.hide();
      } else {
        if (buyPrompt.visible) {
          buyPrompt.hide();
        } else {
          if (ali) {
            setPicking(false);
          }
        }
      }
    });
    al1.game.stall = {
      book: book,
      openMine: openMine,
      openMarket: () => market.show(),
      view: view,
      panels: {
        mine: mine,
        other: other,
        market: market,
        showPrompt: showPrompt,
        buyPrompt: buyPrompt,
      },
      setPicking: setPicking,
      picking: () => ali,
      api: api,
    };
  },
});
