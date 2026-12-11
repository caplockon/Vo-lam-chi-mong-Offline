import "./085-pill-view.js";
import { d as te } from "../activities/squirrel-treasure.js";
import {
  a as LABELS96,
  b as a84,
  c as a85,
  d as a86,
  f as a87,
  g as a88,
  h as a89,
  i as getHelp,
  j as getBtn,
  k as buildIconBtn,
  l as a8d,
  m as a8e,
  o as buildAbs4,
  p as a8g,
  r as getBar3,
  s as AbsView4,
  u as Win4,
  y as VALUE_296,
} from "../activities/treasure-window-frame.js";
import { d as agN } from "../ui-kit/item-tooltip-bindings.js";
import { a as ajM, c as ajO, i as ajU, t as getTouch } from "../ui-kit/window-placement.js";
import { LABELS36, LABELS37, Nk } from "./085-pill-view.js";
var HammerView = class {
  constructor(ctx, env) {
    this.env = env;
    let al3 = env.t;
    this.win = new Win4(ctx.ui, {
      title: al3("#千锤百炼"),
      width: 392,
      height: 363,
      className: "tg-hammer",
      onClose: () => this.onClose(),
    });
    let canvas = this.win.canvas;
    canvas.append(a8d(a86(a85("div", "tg-abs"), 10, 2), "hammerBg"));
    canvas.append(
      getHelp(
        a86(a85("div", "tg-abs tg-text tg-orange"), 52, 8),
        al3("QianchuiBailianPanel#宝剑锋从磨砺出，梅花香自苦寒来"),
      ),
    );
    this.movie = new AbsView4("", a84.hammer);
    a86(this.movie.node, 90 - a84.hammer.w / 2, 170 - a84.hammer.h / 2);
    canvas.append(this.movie.node);
    canvas.append(a86(a85("div", "tg-abs tg-text tg-blue20", al3("#选择锻造项")), 193, 67));
    canvas.append(a86(a85("div", "tg-abs tg-text tg-blue20", al3("#选择锻造锤")), 193, 91));
    this.opLabel = a86(a85("div", "tg-abs tg-text", al3(Nk[0].label)), 279, 67);
    this.opBtn = a86(
      buildIconBtn("tg-abs tg-drop", LABELS96.drop, al3("#选择锻造项"), () =>
        a87(this.list, !this.list.classList.contains("hidden")),
      ),
      354,
      68,
    );
    this.hammerLabel = a86(a85("div", "tg-abs tg-text", al3(LABELS37[3])), 279, 90);
    this.hammerBtn = a86(
      buildIconBtn("tg-abs tg-drop", LABELS96.drop, al3("#选择锻造锤"), () =>
        a87(this.hammerList, !this.hammerList.classList.contains("hidden")),
      ),
      354,
      91,
    );
    a88(this.hammerBtn, false);
    this.nameText = a86(a85("div", "tg-abs tg-text"), 193, 113);
    canvas.append(this.opLabel, this.opBtn, this.hammerLabel, this.hammerBtn, this.nameText);
    canvas.append(a86(a85("div", "tg-abs tg-text tg-blue20", al3("#锻造成功几率：")), 193, 129));
    this.rate = getBar3("barRed", 62, 5, { number: true, percent: true });
    canvas.append(a86(this.rate.node, 307, 137));
    this.putBtn = a86(
      getBtn("tg-abs tg-second", al3("#放入装备"), LABELS96.second, () => this.onPut()),
      70,
      225,
    );
    this.goodsText = a86(a85("div", "tg-abs tg-text tg-orange"), 200, 173);
    this.forgeBtn = a86(
      buildIconBtn("tg-abs tg-forge", LABELS96.forge, al3("#千锤百炼"), () => this.onForge()),
      315,
      190,
    );
    this.autoBtn = a86(
      getBtn("tg-abs tg-second", al3("#自动锻造"), LABELS96.second, () => this.onAuto()),
      282,
      235,
    );
    this.help = getHelp(a86(a85("div", "tg-abs tg-text tg-green"), 30, 265), al3(Nk[0].help));
    this.equipHost = a86(a85("div", "tg-abs"), 88, 141);
    this.hammerHost = a86(a85("div", "tg-abs"), 214, 195);
    canvas.append(
      this.putBtn,
      this.goodsText,
      this.forgeBtn,
      this.autoBtn,
      this.help,
      this.equipHost,
      this.hammerHost,
    );
    this.list = a8e(
      a86(a85("div", "tg-abs tg-list hidden"), 274, 85, 92, Nk.length * 20 + 4),
      LABELS96.tip,
      { mode: "slice" },
    );
    Nk.forEach((item, index) => {
      let absElement = a86(
        a85("button", "tg-abs tg-list-row tg-text", al3(item.label)),
        5,
        2 + index * 20,
        82,
        20,
      );
      absElement.type = "button";
      absElement.addEventListener("click", () => {
        absElement.blur();
        this.selectOp(item);
      });
      this.list.append(absElement);
    });
    canvas.append(this.list);
    this.hammerList = a8e(
      a86(a85("div", "tg-abs tg-list hidden"), 274, 108, 92, LABELS37.length * 20 + 4),
      LABELS96.tip,
      { mode: "slice" },
    );
    LABELS37.forEach((item, index) => {
      let absElement = a86(
        a85("button", "tg-abs tg-list-row tg-text", al3(item)),
        5,
        2 + index * 20,
        82,
        20,
      );
      absElement.type = "button";
      absElement.style.color = LABELS36[index];
      absElement.addEventListener("click", () => {
        absElement.blur();
        this.selectHammer(index);
      });
      this.hammerList.append(absElement);
    });
    canvas.append(this.hammerList);
    this.hammer = 0;
    this.equip = null;
    this.shown = false;
    this.auto = false;
    this.op = 0;
    this.status = 0;
    this.testStatus = 0;
    this.picking = false;
    this.autoTimer = 0;
    a88(this.forgeBtn, false);
    this.rate.set(0, 100);
  }
  get visible() {
    return this.win.visible;
  }
  open(hammer) {
    this.hammer = hammer;
    this.win.open();
    this.resetPreview();
    this.env.send.open(hammer);
    a88(this.forgeBtn, false);
  }
  onOpenStatus(status) {
    this.status = status;
    if (status === 0) {
      return;
    }
    let index = this.env.hammers.indexOf(this.hammer);
    this.setOpEnabled(true);
    a88(this.autoBtn, true);
    if (index >= 0) {
      this.hammerLabel.textContent = this.env.t(LABELS37[index]);
      this.hammerLabel.style.color = LABELS36[index];
    }
    this.movie.show(1);
    this.refreshHammer();
  }
  refreshHammer() {
    let al1 = this.env.items(),
      al2 = al1 ? al1.def(this.hammer) : undefined;
    if (!al2 && al1 && this.hammer > 0 && typeof al1.askDefs == "function") {
      al1.askDefs([this.hammer]);
    }
    let count = te(al1, this.hammer);
    this.hammerHost.textContent = "";
    let node = buildAbs4(al2, { count: count });
    node.classList.toggle("tg-gray", count <= 0);
    let hammer = this.hammer;
    agN(node, () => (hammer > 0 ? { id: hammer, count: Math.max(count, 1) } : null));
    this.hammerHost.append(a86(node, 0, 0));
    let textContent = al2 ? al2.name : "";
    this.goodsText.textContent = textContent;
    this.nameText.textContent = textContent;
    let index = this.env.hammers.indexOf(this.hammer);
    this.nameText.style.color = LABELS36[index >= 0 ? index : 0];
  }
  resetPreview() {
    this.rate.set(0, 100);
    a88(this.forgeBtn, false);
  }
  setAutoLabel(autoLabel) {
    this.autoBtn.textContent = this.env.t(autoLabel ? "#自动锻造" : "#停止锻造");
  }
  request() {
    return { slot: this.equip.slot, id: this.equip.id, op: this.op, hammer: this.hammer };
  }
  preview() {
    if (!this.equip) {
      this.resetPreview();
      this.setOpEnabled(true);
      this.setAutoLabel(true);
      return;
    }
    this.env.send.preview(this.request());
  }
  forge() {
    if (!this.equip) {
      this.setOpEnabled(true);
      a88(this.forgeBtn, true);
      this.setAutoLabel(true);
      return;
    }
    this.status = 3;
    this.env.send.forge(this.request());
  }
  setOpEnabled(opEnabled) {
    a88(this.opBtn, opEnabled);
    a88(this.hammerBtn, opEnabled);
  }
  selectHammer(index) {
    this.hammerLabel.textContent = this.env.t(LABELS37[index]);
    this.hammerLabel.style.color = LABELS36[index];
    a87(this.hammerList, true);
    let hammer = this.env.hammers[index];
    if (!(!hammer || hammer === this.hammer)) {
      this.hammer = hammer;
      this.resetPreview();
      this.refreshHammer();
      this.env.send.open(hammer);
      this.preview();
    }
  }
  selectOp(item) {
    this.opLabel.textContent = this.env.t(item.label);
    a87(this.list, true);
    this.op = item.id;
    this.resetPreview();
    this.preview();
    getHelp(this.help, this.env.t(item.help));
  }
  onPut() {
    let al1 = this.env.items();
    if (al1) {
      if (!this.shown) {
        let al2 = () => {
          this.picking = true;
          al1.pickOnce((slot) => {
            this.picking = false;
            if (!this.itemToPanel(slot) && this.visible) {
              al2();
            }
          });
        };
        al2();
        return;
      }
      this.stopPicking();
      this.takeOut();
      this.rate.set(0, 100);
      this.equip = null;
      this.auto = false;
      this.setOpEnabled(true);
      a88(this.forgeBtn, false);
      this.setAutoLabel(true);
    }
  }
  stopPicking() {
    if (this.picking) {
      this.picking = false;
      let al1 = this.env.items();
      if (al1) {
        al1.pickOnce(null);
      }
    }
  }
  takeOut() {
    this.equipHost.textContent = "";
    this.shown = false;
    this.putBtn.textContent = this.env.t("#放入装备");
    let al1 = this.env.items();
    if (al1 && al1.tooltip) {
      al1.tooltip.hide();
    }
  }
  itemToPanel(slot) {
    let al2 = this.env.items(),
      slot2 = al2 ? al2.store.slots.get(slot) : undefined,
      al4 = slot2 ? al2.def(slot2.id) : undefined;
    if (!slot2 || !al4) {
      return false;
    }
    if (slot < 100) {
      this.env.notice(this.env.t("#请放入包裹中的物品"));
      return false;
    }
    if (al4.kind !== VALUE_296) {
      this.env.notice(this.env.t("#您所放入的物品类型不是装备"));
      return false;
    }
    let al5 = this.equip !== null && this.equip.id === slot2.id && this.equip.slot === slot;
    this.equip = { slot: slot, id: slot2.id };
    if (!al5) {
      this.resetPreview();
    }
    this.preview();
    this.testStatus = this.status;
    this.status = 3;
    return true;
  }
  onPreview(rate) {
    this.status = this.testStatus;
    if (rate <= 0) {
      this.stopAuto();
      this.setOpEnabled(true);
      this.rate.set(0, 100);
      a88(this.forgeBtn, false);
      return;
    }
    this.rate.set(rate, 100);
    this.drawEquip();
    a88(this.forgeBtn, this.equip !== null);
  }
  drawEquip() {
    let al1 = this.env.items();
    this.equipHost.textContent = "";
    this.shown = false;
    if (!this.equip || !al1) {
      return;
    }
    let { slot, id } = this.equip,
      slot2 = al1.store.slots.get(slot),
      al5 = al1.def(id);
    if (!slot2 || slot2.id !== id || !al5) {
      return;
    }
    let anchor = buildAbs4(al5, { quality: slot2.quality });
    a8g(anchor, this.env.items, id, () => al1.describeSlot(slot));
    this.equipHost.append(a86(anchor, 0, 0));
    this.shown = true;
    this.putBtn.textContent = this.env.t("#取出装备");
  }
  needsBindConfirm() {
    let al1 = this.env.items();
    if (!al1 || !this.equip) {
      return false;
    }
    let slot = al1.store.slots.get(this.equip.slot);
    if (!slot || slot.bind) {
      return false;
    }
    for (let [first, second] of al1.store.slots) {
      if (first >= 100 && second && second.id === this.hammer && second.bind) {
        return true;
      }
    }
    return false;
  }
  onForge() {
    this.playHammer();
    if (!this.equip) {
      this.env.notice(this.env.t("#请放入装备"));
      return;
    }
    let al1 = () => {
      this.setOpEnabled(false);
      this.forge();
    };
    if (this.needsBindConfirm()) {
      this.env.confirm(
        this.env.t("#您使用了绑定材料，操作成功后装备将与您绑定。要继续本操作吗？"),
        al1,
      );
    } else {
      al1();
    }
  }
  playHammer() {
    if (!this.movie.timer) {
      this.movie.play(() => this.movie.show(1));
    }
  }
  onAuto() {
    if (this.auto) {
      this.stopAuto();
      this.setOpEnabled(true);
      a88(this.forgeBtn, this.equip !== null);
      return;
    }
    if (this.status === 0) {
      return;
    }
    if (!this.equip) {
      this.env.notice(this.env.t("#请放入装备"));
      return;
    }
    let al1 = this.env.items(),
      al2 = al1 ? al1.def(this.hammer) : undefined,
      name = al2 ? al2.name : "",
      al4 = () => {
        this.env.confirm(
          a89(
            this.env.t(
              "QianChuiBaiLian_Mediator#您希望使用自动锻造功能吗使用自动锻造功能后系统将会为您自动使用背包中的全部锤1",
            ),
            [name, name],
          ),
          () => {
            if (this.status === 1) {
              this.forge();
              this.playHammer();
            }
            this.setOpEnabled(false);
            a88(this.forgeBtn, false);
            this.setAutoLabel(false);
            this.auto = true;
          },
        );
      };
    if (this.needsBindConfirm()) {
      this.env.confirm(
        this.env.t("#您使用了绑定材料，操作成功后装备将与您绑定。要继续本操作吗？"),
        al4,
      );
    } else {
      al4();
    }
  }
  stopAuto() {
    this.auto = false;
    this.setAutoLabel(true);
    if (this.autoTimer) {
      clearTimeout(this.autoTimer);
      this.autoTimer = 0;
    }
  }
  onResult(al1) {
    if (!al1.accepted) {
      this.status = 1;
      this.stopAuto();
      this.setOpEnabled(true);
      a88(this.forgeBtn, true);
      return;
    }
    this.status = 1;
    this.setOpEnabled(true);
    a88(this.forgeBtn, true);
    if (this.equip) {
      this.itemToPanel(al1.win && al1.slot > 0 ? al1.slot : this.equip.slot);
    }
    this.refreshHammer();
    if (this.auto) {
      this.setOpEnabled(false);
      a88(this.forgeBtn, false);
      this.autoTimer = setTimeout(() => {
        this.autoTimer = 0;
        if (this.auto && this.status === 1 && this.visible) {
          this.forge();
          this.playHammer();
        }
      }, 1000);
    }
  }
  onBagChange() {
    if (this.visible) {
      this.refreshHammer();
    }
  }
  onDefs() {
    if (!this.visible || !(this.hammer > 0)) {
      return;
    }
    let al1 = this.env.items();
    if (al1 && al1.def(this.hammer) && !this.nameText.textContent) {
      this.refreshHammer();
    }
  }
  onClose() {
    this.stopAuto();
    this.stopPicking();
    this.takeOut();
    this.movie.stop();
    this.equip = null;
    this.hammer = 0;
    this.status = 0;
    a87(this.list, true);
    a87(this.hammerList, true);
    a88(this.hammerBtn, false);
    this.resetPreview();
  }
};
var width2 = 210;
var height4 = 298;
var PackView = class {
  constructor(ctx, env) {
    this.env = env;
    this.ui = ctx.ui;
    this.bag = null;
    this.bagWatch = null;
    this.detached = false;
    let al3 = env.t;
    this.win = new Win4(ctx.ui, {
      title: al3("XingShouLiBaoPanel#傲剑有礼"),
      width: width2,
      height: height4,
      className: "tg-pack",
      canvas: LABELS96.canvasBtn,
      canDrag: () => !getTouch(),
      onDragStart: () => this.detach(),
      onClose: () => this.unfollow(),
    });
    ajO((al5) => {
      if (this.win.visible && this.bag) {
        let index = al5.indexOf(this.win.root);
        if (index >= 0 && al5.indexOf(this.bag) > index) {
          ajU(this.win.root);
        }
      }
    });
    let canvas = this.win.canvas;
    canvas.append(a8d(a86(a85("div", "tg-abs"), 10, 2), "packBg"));
    canvas.append(a86(a85("div", "tg-abs tg-text", al3("XingShouLiBaoPanel#打开等级")), 12, 6));
    this.level = a86(a85("div", "tg-abs tg-text"), 76, 6);
    this.slots = a86(a85("div", "tg-abs tg-pack-slots"), 31, 36, 166, 111);
    canvas.append(this.level, this.slots);
    canvas.append(
      a86(a85("div", "tg-abs tg-text tg-orange", al3("XingShouLiBaoPanel#铜钱")), 20, 157),
    );
    canvas.append(
      a86(a85("div", "tg-abs tg-text tg-orange", al3("XingShouLiBaoPanel#礼金")), 20, 180),
    );
    canvas.append(
      a8d(a86(a85("div", "tg-abs"), 76, 157), "copper"),
      a8d(a86(a85("div", "tg-abs"), 76, 180), "locked"),
    );
    this.copper = a86(a85("div", "tg-abs tg-text"), 105, 157);
    this.locked = a86(a85("div", "tg-abs tg-text"), 105, 180);
    this.tip = a86(
      a85("div", "tg-abs tg-text tg-red", al3("XingShouLiBaoPanel#等级不足")),
      40,
      203,
    );
    this.btn = getBtn(
      "tg-abs tg-second tg-pack-btn",
      al3("XingShouLiBaoPanel#打开礼包"),
      LABELS96.second,
      () => {
        let { box, slot } = this;
        this.win.close();
        env.send.take(box, slot);
      },
    );
    this.btn.style.top = "234px";
    canvas.append(this.copper, this.locked, this.tip, this.btn);
    this.box = 0;
    this.slot = 0;
  }
  follow() {
    let bag =
        this.ui && typeof this.ui.querySelector == "function"
          ? this.ui.querySelector(".it-bag")
          : null,
      style = this.win.root.style;
    if (!bag || getTouch() || bag.classList.contains("hidden")) {
      this.unfollow();
      return;
    }
    this.bag = bag;
    this.detached = false;
    this.win.root.dataset.place = "none";
    this.place();
    if (!this.bagWatch && typeof MutationObserver == "function") {
      this.bagWatch = new MutationObserver(() => this.win.visible && this.place());
      this.bagWatch.observe(bag, { attributes: true, attributeFilter: ["style"] });
    }
    style.right = "auto";
    style.bottom = "auto";
  }
  place() {
    let bag = this.bag;
    if (!bag) {
      return;
    }
    let al2 = ajM(bag),
      al3 = (Number.parseFloat(bag.style.left) || 0) + ((bag.offsetWidth - width2) / 2) * al2,
      al4 = (Number.parseFloat(bag.style.top) || 0) + ((bag.offsetHeight - height4) / 2) * al2,
      style = this.win.root.style;
    style.left = Math.round(al3) + "px";
    style.top = Math.round(al4) + "px";
    style.margin = "0";
    style.transform = al2 < 1 ? "scale(" + al2 + ")" : "none";
    style.transformOrigin = al2 < 1 ? "0 0" : "";
  }
  detach() {
    if (this.bagWatch) {
      this.bagWatch.disconnect();
      this.bagWatch = null;
    }
    if (this.bag) {
      this.bag = null;
      this.detached = true;
    }
  }
  unfollow() {
    if (this.bagWatch) {
      this.bagWatch.disconnect();
      this.bagWatch = null;
    }
    if (this.bag || this.detached) {
      this.bag = null;
      this.detached = false;
      delete this.win.root.dataset.place;
      let style = this.win.root.style;
      style.left = "";
      style.top = "";
      style.transform = "";
      style.transformOrigin = "";
    }
  }
  show(al1) {
    this.box = al1.box;
    this.slot = al1.slot;
    this.level.textContent = String(al1.level);
    this.slots.textContent = "";
    this.slots.scrollTop = 0;
    let items = this.env.items;
    al1.items.forEach((item, index) => {
      let al6 = items() ? items().def(item.id) : undefined,
        anchor = buildAbs4(al6, { count: item.count, quality: item.quality });
      a8g(anchor, items, item.id, () =>
        items() && al6
          ? items().describe({
              slot: 0,
              id: item.id,
              count: item.count,
              quality: item.quality,
              bind: item.bind,
              dur: 0,
              innate: 0,
              stars: [],
              opts: [],
              typeTip: 1,
            })
          : null,
      );
      this.slots.append(a86(anchor, (index % 4) * 38, Math.floor(index / 4) * 38));
    });
    this.copper.textContent = String(al1.copper);
    this.locked.textContent = String(al1.locked);
    let opEnabled = this.env.level() >= al1.level;
    a87(this.tip, opEnabled);
    a88(this.btn, opEnabled);
    this.follow();
    this.win.open();
  }
};
export { HammerView, PackView };
