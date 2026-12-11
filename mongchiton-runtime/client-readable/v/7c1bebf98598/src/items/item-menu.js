import { a as LABELS2 } from "../equipment/equipment-attributes.js";
import { a as iconPath } from "../ui-kit/item-icon-url.js";
import { a as j, b as l, c as o, d as p, e as buildNoicon } from "../ui-kit/item-icon.js";
import { d as r } from "../ui-kit/item-tooltip-bindings.js";
import { c as s, g as t, h as getVeil, i as y } from "../ui-kit/alert-dialog.js";
import { r as VALUE_2_2, u as A, v as D } from "../ui-kit/window-placement.js";
var VALUE_5 = 5,
  LABELS = ["left", "top", "right", "bottom", "margin", "transform"],
  MenuView = class {
    constructor(F) {
      this.root = j("div", "it-menu it-skin hidden");
      this.list = j("div", "it-menu-list");
      this.root.appendChild(this.list);
      F.appendChild(this.root);
      this.visible = false;
      document.addEventListener(
        "pointerdown",
        (event) => {
          if (this.visible && !this.root.contains(event.target)) {
            this.hide();
          }
        },
        true,
      );
    }
    show(F, G, H) {
      if (H.length === 0) {
        this.hide();
        return;
      }
      p(this.list);
      for (let X of H) {
        let menuItemElement = l("it-menu-item", X.label, "", () => {
          this.hide();
          X.action();
        });
        if (X.key) {
          menuItemElement.dataset.key = X.key;
        }
        this.list.appendChild(menuItemElement);
      }
      this.visible = true;
      o(this.root, false);
      let offsetWidth = this.root.offsetWidth || 0,
        offsetHeight = this.root.offsetHeight || 0,
        innerWidth = typeof window < "u" ? window.innerWidth : 0,
        innerHeight = typeof window < "u" ? window.innerHeight : 0,
        V =
          innerWidth > 0 && F + VALUE_5 + offsetWidth > innerWidth
            ? F - VALUE_5 - offsetWidth
            : F + VALUE_5,
        W =
          innerHeight > 0 && G + VALUE_5 + offsetHeight > innerHeight
            ? G - VALUE_5 - offsetHeight
            : G + VALUE_5;
      this.root.style.left = Math.max(0, V) + "px";
      this.root.style.top = Math.max(0, W) + "px";
      A(this.root, null, { dip: VALUE_2_2 });
    }
    hide() {
      if (this.visible) {
        this.visible = false;
        o(this.root, true);
      }
    }
  },
  L = LABELS2["对不起，这件装备镶嵌了宝石或战魂，避免造成你的损失，请移除后再进行该操作。"],
  DestroyTipView = class {
    constructor(F) {
      this.root = j("div", "it-destroy-tip it-skin hidden");
      this.root.appendChild(l("it-close", "Đóng", "", () => this.hide()));
      let destroyTipTextElement = j("div", "it-destroy-tip-text");
      destroyTipTextElement.appendChild(
        j("div", "it-destroy-tip-title", "【" + LABELS2["温馨提示"] + "】"),
      );
      destroyTipTextElement.appendChild(j("div", "it-destroy-tip-gap"));
      this.lines = j("div", "it-destroy-tip-lines");
      destroyTipTextElement.appendChild(this.lines);
      this.setText(L);
      this.root.appendChild(destroyTipTextElement);
      this.veil = getVeil(F, this.root);
      this.visible = false;
      y(() => this.visible);
    }
    setText(text) {
      this.lines.textContent = "";
      for (let textContent of text.split("<br>")) {
        this.lines.appendChild(j("div", "it-destroy-tip-line", textContent));
      }
    }
    show(F = L) {
      this.setText(F);
      this.visible = true;
      o(this.veil, false);
      o(this.root, false);
    }
    hide() {
      if (this.visible) {
        this.visible = false;
        o(this.root, true);
        o(this.veil, true);
      }
    }
  };
function getTextContent(price) {
  let price2 = Math.floor(price),
    H = String(price2).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return price > price2 ? H + ",5" : H;
}
function buildTradeTax(tradePrice, price, price2) {
  tradePrice.textContent = getTextContent(price);
  if (price2 > 0) {
    tradePrice.appendChild(j("span", "it-trade-tax", "+" + getTextContent(price2)));
  }
}
var PromptView = class {
  constructor(F) {
    this.root = j("div", "it-prompt hidden");
    let promptHeadElement = j("div", "it-prompt-head it-skin");
    this.title = j("span", "it-prompt-title");
    promptHeadElement.appendChild(this.title);
    promptHeadElement.appendChild(l("it-close", "Đóng", "", () => this.hide()));
    this.root.appendChild(promptHeadElement);
    let promptBodyElement = j("div", "it-prompt-body it-skin");
    this.text = j("div", "it-prompt-text");
    promptBodyElement.appendChild(this.text);
    this.item = j("div", "it-prompt-item");
    this.itemName = j("div", "it-prompt-item-name");
    this.itemIcon = j("div", "it-prompt-item-icon");
    this.item.appendChild(this.itemName);
    this.item.appendChild(j("div", "it-prompt-item-slot"));
    this.item.appendChild(this.itemIcon);
    this.tipItem = null;
    r(this.itemIcon, () => this.tipItem);
    promptBodyElement.appendChild(this.item);
    this.tradeBox = j("div", "it-trade");
    let buildTradeRow = (textContent, U, V) => {
      let W = j("div", "it-trade-row " + U);
      W.appendChild(j("span", "it-trade-label", textContent));
      if (V) {
        W.appendChild(j("span", "it-trade-coin"));
      }
      let tradeValueElement = j("span", "it-trade-value");
      W.appendChild(tradeValueElement);
      this.tradeBox.appendChild(W);
      return tradeValueElement;
    };
    this.tradeName = buildTradeRow("Vật phẩm:", "it-trade-name", false);
    this.tradePrice = buildTradeRow("Giá:", "it-trade-price", true);
    this.tradeTotal = buildTradeRow("Tổng:", "it-trade-total", true);
    let tradeRowElement = j("div", "it-trade-row it-trade-count");
    tradeRowElement.appendChild(j("span", "it-trade-label", "Số lượng:"));
    this.tradeBox.appendChild(tradeRowElement);
    promptBodyElement.appendChild(this.tradeBox);
    this.row = j("div", "it-prompt-row");
    this.subBtn = l("it-step it-step-sub", "Bớt", "Bớt 1", () => this.step(-1));
    this.input = j("input", "it-prompt-input");
    this.input.type = "text";
    this.input.inputMode = "numeric";
    this.input.maxLength = 6;
    this.sumBtn = l("it-step it-step-sum", "Thêm", "Thêm 1", () => this.step(1));
    this.row.appendChild(this.subBtn);
    this.row.appendChild(j("div", "it-prompt-input-bg"));
    this.row.appendChild(this.input);
    this.row.appendChild(this.sumBtn);
    promptBodyElement.appendChild(this.row);
    this.info = j("div", "it-prompt-info");
    promptBodyElement.appendChild(this.info);
    this.okBtn = l("it-btn2 it-prompt-ok", "Đồng ý", "", () => this.submit());
    promptBodyElement.appendChild(this.okBtn);
    promptBodyElement.appendChild(l("it-btn2 it-prompt-cancel", "Hủy", "", () => this.hide()));
    this.root.appendChild(promptBodyElement);
    this.veil = getVeil(F, this.root);
    this.visible = false;
    this.modal = false;
    this.enterKey = false;
    if (typeof window < "u" && typeof window.addEventListener == "function") {
      window.addEventListener("keydown", (event) => this.onConfirmKey(event), true);
    }
    y(() => this.visible && this.modal);
    this.max = 1;
    this.stepMax = 1;
    this.mode = "confirm";
    this.total = null;
    this.onOk = null;
    this.input.addEventListener("input", () => {
      let R = String(this.input.value).replace(/\D/g, "");
      if (R !== this.input.value) {
        this.input.value = R;
      }
      this.update();
    });
    this.input.addEventListener("keydown", (event) => {
      event.stopPropagation();
      if (event.key === "Enter") {
        this.submit();
      }
    });
  }
  onConfirmKey(event) {
    if (!this.visible || (this.modal && !this.enterKey) || this.mode !== "confirm" || t() > 0) {
      return;
    }
    let target = event.target;
    if (
      target &&
      (target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable === true)
    ) {
      return;
    }
    let H = event.code === "Enter" || event.code === "NumpadEnter" || event.key === "Enter",
      J = event.code === "Escape" || event.key === "Escape";
    if (!(!H && !J)) {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (!event.repeat) {
        if (event.key) {
          s(event.key);
        }
        if (H) {
          this.submit();
        } else {
          this.hide();
        }
      }
    }
  }
  value() {
    let F = Math.floor(Number(this.input.value));
    return !Number.isFinite(F) || F < 1 ? 1 : Math.min(F, this.max);
  }
  step(F) {
    let G = this.value();
    if (!(F > 0 && G >= this.stepMax)) {
      this.input.value = String(Math.min(Math.max(G + F, 1), this.max));
      this.update();
    }
  }
  update() {
    if (this.total) {
      let giaTri = this.value();
      buildTradeTax(this.tradeTotal, this.total(giaTri), this.tax ? this.tax(giaTri) : 0);
    }
  }
  ask(F) {
    this.present("count", F);
    this.setCount(F.max, F.value);
    if (F.stepMax !== undefined) {
      this.stepMax = Math.max(1, Math.min(this.max, Math.floor(F.stepMax)));
    }
  }
  confirm(F) {
    this.present("confirm", { ...F, onOk: () => F.onOk() });
    this.max = 1;
    let item = F.item || null;
    o(this.item, !item);
    if (item) {
      this.itemName.textContent = item.name;
      this.itemName.style.color = item.color;
      buildNoicon(this.itemIcon, iconPath(item.def.icon));
    }
    this.tipItem = item ? { id: item.def.id, inst: item.inst } : null;
    let float =
        (typeof getComputedStyle == "function" &&
          parseFloat(getComputedStyle(this.text).lineHeight)) ||
        14,
      J = item ? Math.max(0, Math.round((this.text.offsetHeight - float) / float)) * float : 0;
    if (this.root.style.setProperty) {
      this.root.style.setProperty("--it-ex", J + "px");
    }
  }
  trade(F) {
    this.present("trade", { ...F, text: "", info: F.note || "" });
    this.tradeName.textContent = F.name;
    this.tradeName.style.color = F.color || "";
    this.tax = F.tax || null;
    buildTradeTax(this.tradePrice, F.price, this.tax ? this.tax(1) : 0);
    this.total = F.total;
    this.setCount(F.max, F.value);
  }
  setCount(max, G) {
    this.max = Math.max(1, Math.floor(max));
    this.stepMax = this.max;
    this.input.dataset.max = String(this.max);
    this.input.value = String(Math.min(Math.max(1, Math.floor(G || 1)), this.max));
    this.update();
    if (typeof this.input.focus == "function") {
      this.input.focus();
      if (typeof this.input.select == "function") {
        this.input.select();
      }
    }
  }
  present(mode, G) {
    let style = this.root.style;
    if (this.mode === "trade" && mode !== "trade") {
      this.tradeSpot = LABELS.map((item) => style[item]);
      LABELS.forEach((item) => {
        style[item] = "";
      });
    } else {
      if (this.mode !== "trade" && mode === "trade" && this.tradeSpot) {
        LABELS.forEach((item, index) => {
          style[item] = this.tradeSpot[index];
        });
      }
    }
    this.mode = mode;
    this.modal = mode !== "confirm" || !!G.modal;
    this.enterKey = mode === "confirm" && !!G.enterKey;
    this.root.classList.toggle("it-prompt-count", mode === "count");
    this.root.classList.toggle("it-prompt-confirm", mode === "confirm");
    this.root.classList.toggle("it-prompt-trade", mode === "trade");
    this.root.classList.toggle("it-prompt-wide", mode === "confirm" && !!G.wide);
    this.root.classList.toggle("it-prompt-swap", mode === "confirm" && !!G.swap);
    this.root.classList.toggle("it-prompt-item-info", mode === "confirm" && !!(G.item && G.info));
    this.title.textContent = G.title;
    this.text.textContent = G.text || "";
    o(this.text, !G.text);
    this.info.textContent = G.info || "";
    o(this.info, !G.info);
    o(this.item, true);
    o(this.tradeBox, mode !== "trade");
    o(this.row, mode === "confirm");
    this.total = null;
    this.tax = null;
    this.onOk = G.onOk;
    this.visible = true;
    o(this.veil, false);
    o(this.root, false);
    D(this.root);
  }
  submit() {
    if (!this.visible) {
      return;
    }
    let F = this.mode === "confirm" ? 1 : this.value(),
      onOk = this.onOk;
    this.hide();
    if (onOk) {
      onOk(F);
    }
  }
  hide() {
    if (this.visible) {
      this.visible = false;
      this.onOk = null;
      this.total = null;
      o(this.root, true);
      o(this.veil, true);
      if (typeof this.input.blur == "function") {
        this.input.blur();
      }
    }
  }
};
export { MenuView as a, L as b, DestroyTipView as c, PromptView as d };
