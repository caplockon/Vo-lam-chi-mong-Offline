import { e } from "../guild/siege-tax.js";
import { a as WindowView } from "../items/bag-window.js";
import { l as j } from "../items/item-store.js";
import {
  a as LABELS2,
  c as LABELS3,
  j as n,
  k as buildSlot,
  l as buildFilled,
} from "../items/item-descriptions.js";
import { a as q, b as r, d as s } from "../ui-kit/item-icon.js";
import { c as VALUE_500, d as VALUE_10 } from "../ui-kit/ui-scale.js";
var SHOP_TYPE_2 = 2,
  NUMBERS = [1, 2, 3, 4],
  LABELS = { 1: "Vũ khí", 3: "Trang sức", 4: "Thuốc", 5: "Tạp hóa" },
  VALUE_2 = 2,
  VALUE_105 = 105,
  VALUE_44 = 44,
  VALUE_800 = 800,
  ShopView = class extends WindowView {
    constructor(w, store, actions, F) {
      super(w, {
        className: "it-shop",
        title: "Giao dịch",
        skin: "panel-btn",
        onClose: () => this.afterClose(),
      });
      this.store = store;
      this.actions = actions;
      this.ui = F;
      this.party = 1;
      this.list = [];
      this.cells = [];
      this.tabs = q("div", "it-tabs it-shop-tabs");
      this.body.appendChild(this.tabs);
      let shopBoxElement = q("div", "it-shop-box it-skin");
      this.listBox = q("div", "it-shop-list");
      shopBoxElement.appendChild(this.listBox);
      this.body.appendChild(shopBoxElement);
      this.body.appendChild(
        r("it-btn2 it-shop-buy", "Mua", "Bấm vào một món hàng để mua", () => F.setMode("buy")),
      );
      this.body.appendChild(
        r("it-btn2 it-shop-sell", "Bán", "Bấm vào vật phẩm trong hành lý để bán", () =>
          F.setMode("sell"),
        ),
      );
      if (F.repair) {
        this.body.appendChild(
          r("it-btn2 it-shop-repair", "Sửa", "Sửa trang bị đang mặc", () => F.repair()),
        );
      }
      this.root.addEventListener("dragover", (event) => {
        if (F.drag.from !== 0) {
          event.preventDefault();
        }
      });
      this.root.addEventListener("drop", (event) => {
        event.preventDefault();
        let from = F.drag.from;
        F.drag.from = 0;
        if (from !== 0) {
          if (j(from)) {
            F.notice("Hãy tháo trang bị xuống hành lý rồi mới bán");
            return;
          }
          F.sell(from);
        }
      });
      store.onChange((I) => {
        if (I === "shop") {
          this.onShop();
        } else {
          if (this.visible && (I === "self" || I === "defs")) {
            this.render();
          }
        }
      });
    }
    onShop() {
      if (!this.store.shop) {
        super.close();
        return;
      }
      this.party = this.store.sex === 1 ? 3 : 1;
      this.buildTabs();
      this.open();
      this.render();
    }
    afterClose() {
      this.ui.tooltip.hide();
      this.ui.setMode("");
      this.store.closeShop();
    }
    buildTabs() {
      let shop = this.store.shop;
      s(this.tabs);
      if (!!shop) {
        if (shop.shopType === SHOP_TYPE_2) {
          for (let party of NUMBERS) {
            this.tabs.appendChild(
              r("it-tab" + (party === this.party ? " is-down" : ""), LABELS3[party], "", () => {
                this.party = party;
                this.buildTabs();
                this.render();
                this.listBox.scrollTop = 0;
              }),
            );
          }
        } else {
          if (LABELS[shop.shopType]) {
            this.tabs.appendChild(r("it-tab is-down", LABELS[shop.shopType], "", () => {}));
          }
        }
      }
    }
    buildList() {
      let store = this.store,
        shop = store.shop,
        items = [];
      if (!shop) {
        return items;
      }
      for (let item of shop.items) {
        let G = store.def(item.id);
        if (G) {
          if (!(shop.shopType === SHOP_TYPE_2 && G.party !== this.party)) {
            items.push(item);
          }
        }
      }
      items.sort((left, right) => {
        let K = store.def(left.id),
          N = store.def(right.id);
        return (
          K.limitGrade - N.limitGrade ||
          K.position - N.position ||
          K.party - N.party ||
          left.id - right.id
        );
      });
      return items;
    }
    makeCell(slot) {
      let slot2 = buildSlot("it-sslot");
      slot2.slot = slot;
      let cell = q("div", "it-shop-cell");
      cell.style.left = (slot % VALUE_2) * VALUE_105 + "px";
      cell.style.top = Math.floor(slot / VALUE_2) * VALUE_44 + "px";
      cell.appendChild(q("div", "it-shop-slot"));
      cell.appendChild(slot2.root);
      let name = q("span", "it-shop-name");
      cell.appendChild(name);
      cell.appendChild(q("span", "it-shop-price-bg it-skin"));
      cell.appendChild(q("span", "it-shop-coin"));
      let price = q("span", "it-shop-price");
      cell.appendChild(price);
      let record = { ...slot2, cell: cell, name: name, price: price };
      this.bindCell(record);
      this.listBox.appendChild(cell);
      return record;
    }
    render() {
      let store = this.store;
      for (this.list = this.buildList(); this.cells.length < this.list.length;) {
        this.cells.push(this.makeCell(this.cells.length));
      }
      for (let index = 0; index < this.cells.length; index++) {
        let cell = this.cells[index],
          F = this.list[index],
          def = F ? store.def(F.id) : undefined;
        cell.cell.classList.toggle("hidden", !def);
        buildFilled(cell, def, null, { unfit: !!def && this.actions.unfit(def) });
        cell.root.draggable = false;
        cell.name.textContent = def ? def.name : "";
        cell.price.textContent = F ? String(F.price) : "";
      }
    }
    buy(w) {
      let store = this.store,
        def = store.def(w.id);
      if (!def) {
        return;
      }
      let F = (J) => J * w.price + e(J * w.price);
      if (store.copper < F(1)) {
        this.ui.notice("Bạn không đủ tiền đồng!");
        return;
      }
      let G = Math.min(Math.floor(store.copper / w.price), 9999);
      for (; G > 1 && F(G) > store.copper;) {
        G--;
      }
      let I = Math.max(1, store.freeSlots()) * def.stack;
      this.ui.prompt.trade({
        title: "Mua hàng",
        name: def.name,
        color: LABELS2[1],
        def: def,
        price: w.price,
        total: (giaTri) => giaTri * w.price,
        tax: (giaTri) => e(giaTri * w.price),
        max: Math.max(1, Math.min(G, I, 9999)),
        value: 1,
        onOk: (J) => store.buy(w.id, J),
      });
    }
    bindCell(record) {
      let z = this.ui,
        D = () => this.list[record.slot],
        F = (K, event, actions) => {
          let shop = this.store.shop,
            item = {
              slot: shop ? shop.items.indexOf(K) : -1,
              id: K.id,
              count: 1,
              quality: 1,
              dur: 0,
              innate: 0,
              stars: [],
              opts: [],
              typeTip: 0,
            };
          z.tooltip.show(
            K.id,
            () => {
              let store = this.store,
                def = store.def(K.id);
              return !def || !store.shop
                ? null
                : n(def, item, {
                    level: store.level,
                    sex: store.sex,
                    party: store.party,
                    desc: store.desc(K.id),
                    where: "bag",
                  });
            },
            event.clientX,
            event.clientY,
            {
              anchor: record.root,
              actions: actions,
              compare: z.compareFor ? z.compareFor(item) : null,
            },
          );
        },
        emitShopItem = () => {
          let K = D();
          if (K) {
            z.tooltip.hide();
            this.buy(K);
            if (this.store.bus && typeof this.store.bus.emit == "function") {
              this.store.bus.emit("shop:item", { id: K.id });
            }
          }
        },
        I = null,
        now = -1000000000;
      record.cell.addEventListener("pointerdown", (event) => {
        I =
          event.pointerType === "touch"
            ? {
                id: event.pointerId,
                x: event.clientX,
                y: event.clientY,
                t: event.timeStamp,
                long: false,
              }
            : null;
      });
      record.cell.addEventListener("pointermove", (event) => {
        if (
          I &&
          event.pointerId === I.id &&
          Math.hypot(event.clientX - I.x, event.clientY - I.y) > VALUE_10
        ) {
          I = null;
        }
      });
      record.cell.addEventListener("pointercancel", () => {
        I = null;
      });
      record.cell.addEventListener("pointerup", (event) => {
        let N = I;
        I = null;
        if (
          N &&
          event.pointerId === N.id &&
          !N.long &&
          event.timeStamp - N.t < VALUE_500 &&
          Math.hypot(event.clientX - N.x, event.clientY - N.y) <= VALUE_10
        ) {
          now = performance.now();
          emitShopItem();
        }
      });
      record.cell.addEventListener("click", () => {
        if (!(performance.now() - now < VALUE_800)) {
          emitShopItem();
        }
      });
      record.cell.addEventListener("contextmenu", (event) => {
        if (event.pointerType !== "touch") {
          return;
        }
        event.preventDefault();
        if (I) {
          I.long = true;
        }
        let N = D();
        if (N) {
          F(N, event, [{ label: "Mua", action: () => this.buy(N) }]);
        }
      });
      record.root.addEventListener("pointerenter", (event) => {
        let N = D();
        if (N && z.drag.from === 0 && event.pointerType !== "touch") {
          F(N, event, null);
        }
      });
      record.root.addEventListener("pointermove", (event) =>
        z.tooltip.move(event.clientX, event.clientY),
      );
      record.root.addEventListener("pointerleave", () => z.tooltip.hide());
    }
  };
export { SHOP_TYPE_2 as a, NUMBERS as b, LABELS as c, ShopView as d };
