import { a as LABELS } from "../equipment/equipment-attributes.js";
import { a as iconPath } from "../ui-kit/item-icon-url.js";
import { a as j, b as n, c, e as buildNoicon } from "../ui-kit/item-icon.js";
import { d as p } from "../ui-kit/item-tooltip-bindings.js";
import { v as q } from "../ui-kit/window-placement.js";
var VALUE_1013 = 1013,
  VALUE_9249 = 9249,
  VALUE_731649 = 731649;
function g(page) {
  return page > 7 ? VALUE_731649 : page > 5 ? VALUE_9249 : VALUE_1013;
}
function getTextContent(ask, t) {
  let z = ask;
  t.forEach((item, index) => {
    z = z.replace("$" + index, String(item));
  });
  return z;
}
var text = Object.freeze({
  title: LABELS["BackpackExpandPanel#格数扩展"],
  need: LABELS["BackpackExpandPanel#激活行囊X需要在背包中有X个“扩展符”"],
  ask: LABELS["BackpackExpandPanel#请问您是要激活行囊X吗"],
  how: LABELS["获得途径"],
  way1: LABELS["1.参与线上活动获得"],
  way2: LABELS["2.通过商城付费购买"],
  way3: LABELS["3.击杀野外BOSS获得"],
  gain: LABELS["激活后您将获得额外30个物品存储格"],
  buy: LABELS["购买"],
  ok: LABELS["确定"],
  cancel: LABELS["取消"],
});
function w(store) {
  let page = store.pages + 1,
    expandCost = store.expandCosts.get(page),
    itemId = expandCost ? expandCost.itemId : g(page),
    need = expandCost ? expandCost.count : page > 5 ? 1 : 0,
    have = store.countOf(itemId),
    def = store.def(itemId);
  if (!def) {
    store.askDefs([itemId]);
  }
  return {
    page: page,
    itemId: itemId,
    need: need,
    have: have,
    enough: have >= need,
    def: def,
    normal: itemId === VALUE_1013,
    text: text,
  };
}
var PromptView = class {
  constructor(r, store, env) {
    this.store = store;
    this.env = env;
    this.visible = false;
    this.page = 0;
    this.itemId = 0;
    this.root = j("div", "it-prompt it-expand hidden");
    let promptHeadElement = j("div", "it-prompt-head it-skin");
    promptHeadElement.appendChild(j("span", "it-prompt-title", text.title));
    promptHeadElement.appendChild(n("it-close", "Đóng", "", () => this.hide()));
    this.root.appendChild(promptHeadElement);
    let promptBodyElement = j("div", "it-prompt-body it-expand-body it-skin");
    this.tip = j("div", "it-expand-l it-expand-need");
    this.name = j("div", "it-expand-l it-expand-name");
    promptBodyElement.appendChild(this.tip);
    promptBodyElement.appendChild(this.name);
    promptBodyElement.appendChild(j("div", "it-expand-l it-expand-how", text.how));
    promptBodyElement.appendChild(j("div", "it-expand-slot"));
    this.icon = j("div", "it-expand-icon");
    this.count = j("div", "it-expand-count");
    p(this.icon, () =>
      this.itemId > 0 ? { id: this.itemId, count: Math.max(store.countOf(this.itemId), 1) } : null,
    );
    promptBodyElement.appendChild(this.icon);
    promptBodyElement.appendChild(this.count);
    promptBodyElement.appendChild(j("div", "it-expand-l it-expand-way it-expand-way1", text.way1));
    promptBodyElement.appendChild(j("div", "it-expand-l it-expand-way it-expand-way2", text.way2));
    this.way3 = j("div", "it-expand-l it-expand-way it-expand-way3", text.way3);
    promptBodyElement.appendChild(this.way3);
    this.buyBtn = n("it-btn it-expand-buy", text.buy, "", () => this.env.quote(this.itemId));
    promptBodyElement.appendChild(this.buyBtn);
    this.ask = j("div", "it-expand-l it-expand-ask");
    promptBodyElement.appendChild(this.ask);
    promptBodyElement.appendChild(j("div", "it-expand-l it-expand-gain", text.gain));
    this.okBtn = n("it-btn2 it-expand-ok", text.ok, "", () => this.submit());
    promptBodyElement.appendChild(this.okBtn);
    promptBodyElement.appendChild(
      n("it-btn2 it-expand-cancel", text.cancel, "", () => this.hide()),
    );
    this.root.appendChild(promptBodyElement);
    r.appendChild(this.root);
    store.onChange((E) => {
      if (this.visible && (E === "bag" || E === "defs" || E === "expand")) {
        this.render();
      }
    });
  }
  show() {
    this.visible = true;
    c(this.root, false);
    this.render();
    q(this.root);
  }
  render() {
    let { page, itemId, need, have, enough, def, normal } = w(this.store);
    this.page = page;
    this.itemId = itemId;
    this.tip.textContent = getTextContent(text.need, [page, need, def ? def.name : ""]);
    this.tip.classList.toggle("is-lack", !enough);
    this.name.textContent = def ? def.name : "";
    this.name.classList.toggle("is-wide", !normal);
    buildNoicon(this.icon, def ? iconPath(def.icon) : "");
    this.icon.classList.toggle("is-lack", !enough);
    this.count.textContent = have > 0 ? String(have) : "";
    c(this.way3, !normal);
    c(this.buyBtn, itemId === VALUE_731649);
    this.ask.textContent = getTextContent(text.ask, [page]);
    this.okBtn.disabled = !enough;
  }
  submit() {
    if (!(!this.visible || this.okBtn.disabled)) {
      this.hide();
      this.store.expand();
    }
  }
  hide() {
    if (this.visible) {
      this.visible = false;
      c(this.root, true);
    }
  }
};
export { VALUE_731649 as a, getTextContent as b, w as c, PromptView as d };
