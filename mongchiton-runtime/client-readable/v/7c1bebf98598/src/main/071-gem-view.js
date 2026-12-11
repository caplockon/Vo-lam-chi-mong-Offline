import "./070-forge-view.js";
import { e as NUMBERS79, r as VALUE_287, s as VALUE_622 } from "../equipment/equipment-packets.js";
import {
  a as LABELS92,
  c as getTextContent12,
  f as buildRich2,
  g as FaceView,
  h as CheckView,
  k as getTextContent13,
  l as getCover,
  m as a6g,
} from "../equipment/upgrade-progress.js";
import { a as WindowView9 } from "../items/bag-window.js";
import { a as agG, b as agH, c as agI, d as agJ } from "../ui-kit/item-icon.js";
import { x as getSrc8 } from "../core/environment.js";
import { $st, LABELS32 } from "./070-forge-view.js";
var ChoiceView = class extends WindowView9 {
  constructor(al1, store) {
    super(al1, {
      className: "eq-choice",
      title: getTextContent12("#属性重置"),
      skin: "panel-btn",
      onClose: () => this.answer(false),
    });
    this.store = store;
    this.op = 0;
    this.slot = 0;
    this.pending = false;
    this.body.appendChild(agG("div", "eq-choice-bg"));
    this.oldNames = agG("div", "eq-choice-col eq-choice-old-name");
    this.oldValues = agG("div", "eq-choice-col eq-choice-old-val");
    this.newNames = agG("div", "eq-choice-col eq-choice-new-name");
    this.newValues = agG("div", "eq-choice-col eq-choice-new-val");
    this.hint = agG("div", "eq-choice-hint");
    this.keepBtn = agH("it-btn2 eq-choice-keep", "", "", () => this.answer(false));
    this.takeBtn = agH("it-btn2 eq-choice-take", "", "", () => this.answer(true));
    this.body.append(
      this.oldNames,
      this.oldValues,
      this.newNames,
      this.newValues,
      this.hint,
      this.keepBtn,
      this.takeBtn,
    );
    store.onChange((al3, al4) => {
      if (al3 === "confirm") {
        this.show(al4);
      } else {
        if (al3 === "reset") {
          this.pending = false;
          this.close();
        }
      }
    });
  }
  show(al1) {
    this.op = al1.op;
    this.slot = al1.slot;
    this.pending = true;
    let al2 = (newNames, newValues, fresh) => {
      agJ(newNames);
      agJ(newValues);
      for (let al6 of fresh) {
        if (al1.op === NUMBERS79.Engrave) {
          let al7 = $st[al6.type];
          newNames.appendChild(
            agG("div", "", al7 ? getTextContent12(al7[0]) + "\x20" + getTextContent12(al7[1]) : ""),
          );
          newValues.appendChild(agG("div", "", "+" + al6.val + "%"));
        } else {
          newNames.appendChild(agG("div", "", getTextContent12(LABELS32[al6.type] || "")));
          newValues.appendChild(agG("div", "", "+" + al6.val));
        }
      }
    };
    al2(this.oldNames, this.oldValues, al1.old);
    al2(this.newNames, this.newValues, al1.fresh);
    if (al1.op === NUMBERS79.Rows) {
      this.hint.textContent = getTextContent12(
        "ModifyEquipAttibuteCountConfirmPanel#新增附加属性成功",
      );
      this.keepBtn.textContent = getTextContent12(
        "ModifyEquipAttibuteCountConfirmPanel#保留老属性",
      );
      this.takeBtn.textContent = getTextContent12(
        "ModifyEquipAttibuteCountConfirmPanel#使用新属性",
      );
    } else {
      if (al1.op === NUMBERS79.Values) {
        this.hint.textContent = getTextContent12(
          "ModifyEquipAttributeValueConfirmPanel#装备附加属性重置",
        );
        this.keepBtn.textContent = getTextContent12(
          "ModifyEquipAttibuteCountConfirmPanel#保留老属性",
        );
        this.takeBtn.textContent = getTextContent12(
          "ModifyEquipAttibuteCountConfirmPanel#使用新属性",
        );
      } else {
        this.hint.textContent = getTextContent12("EquipAttributeResetPanel#0");
        this.keepBtn.textContent = getTextContent12("EquipAttributeResetPanel#1");
        this.takeBtn.textContent = getTextContent12("EquipAttributeResetPanel#2");
      }
    }
    this.open();
  }
  answer(al1) {
    if (this.pending) {
      this.pending = false;
      this.store.agree(this.op, this.slot, al1);
      this.close();
    }
  }
};
var src25 = getSrc8("/res/ui/stoneHelpBg.png");
var GemView = class extends WindowView9 {
  constructor(al1, deps) {
    super(al1, {
      className: "eq-gem",
      title: getTextContent12("#宝石工艺"),
      skin: "panel-btn",
      onClose: () => this.afterClose(),
    });
    this.deps = deps;
    this.items = deps.items;
    this.store = deps.store;
    this.tab = 0;
    this.slot = 0;
    this.itemId = 0;
    this.info = null;
    this.tabBar = agG("div", "it-tabs eq-tabs");
    this.body.appendChild(this.tabBar);
    this.make = agG("div", "eq-canvas eq-gm");
    this.make.appendChild(agG("div", "eq-gm-bg"));
    this.make.appendChild(
      buildRich2("eq-gm-intro", getTextContent12("StoneMakeCanvas#宝石合成说明", [LABELS92.blue])),
    );
    this.make.appendChild(
      agG(
        "div",
        "eq-gm-head eq-gm-head-result",
        getTextContent12("StoneMakeCanvas#合成结果").replace(/\\n/g, "\x0a"),
      ),
    );
    this.make.appendChild(
      agG("div", "eq-gm-head eq-gm-head-ok", getTextContent12("StoneMakeCanvas#合成成功")),
    );
    this.make.appendChild(agG("div", "eq-gm-head eq-gm-head-back", getTextContent12("#退返")));
    this.make.appendChild(agG("div", "eq-gm-head eq-gm-head-remain", getTextContent12("#剩余")));
    this.make.appendChild(
      buildRich2("eq-gm-note", getTextContent12("StoneMakeCanvas#六品宝石为最高品级宝石")),
    );
    this.make.appendChild(
      buildRich2(
        "eq-gm-cost",
        getTextContent12("StoneMakeCanvas#宝石合成需要真气", [LABELS92.white]),
      ),
    );
    this.zhenqi = agG("span", "eq-gm-zhenqi", "0");
    this.rate = agG("span", "eq-gm-rate", "0%");
    this.putBtn = agH("it-btn eq-gm-put", "", "", () => this.onPut());
    this.stoneFace = new FaceView("eq-gm-stone", this.items);
    this.nextFace = new FaceView("eq-gm-next", this.items);
    this.results = [
      new FaceView("eq-gm-r0", this.items),
      new FaceView("eq-gm-r1", this.items),
      new FaceView("eq-gm-r2", this.items),
    ];
    this.allBox = agG("div", "eq-gm-all hidden");
    this.allState = agG("span", "eq-gm-all-state");
    this.allFace = new FaceView("eq-gm-all-face", this.items);
    this.allCheck = new CheckView("eq-gm-all-check", () => this.askInfo());
    this.allLabel = agG("span", "eq-gm-all-label");
    this.allBox.append(
      this.allState,
      agG("div", "eq-gm-all-slot"),
      this.allFace.root,
      this.allCheck.root,
      this.allLabel,
    );
    this.startBtn = agH("it-btn2 eq-gm-start", getTextContent12("#开始合成"), "", () =>
      this.onStart(),
    );
    this.make.append(
      this.zhenqi,
      this.rate,
      this.putBtn,
      this.stoneFace.root,
      this.nextFace.root,
      ...this.results.map((result) => result.root),
      this.allBox,
      this.startBtn,
    );
    this.body.appendChild(this.make);
    this.help = agG("div", "eq-canvas eq-gm-help hidden");
    let gmHelpImgElement = agG("img", "eq-gm-help-img");
    gmHelpImgElement.alt = getTextContent12("#宝石镶嵌与摘除");
    gmHelpImgElement.draggable = false;
    gmHelpImgElement.src = src25;
    this.help.appendChild(gmHelpImgElement);
    this.body.appendChild(this.help);
    this.cover = getCover();
    this.root.appendChild(this.cover);
    this.items.store.onChange((al4) => {
      if (this.visible && (al4 === "bag" || al4 === "defs")) {
        this.onBagChange();
      }
    });
    this.store.onChange((al4, al5) => this.onStore(al4, al5));
    this.showTab(0);
  }
  open(stone = 0) {
    super.open();
    this.showTab(0);
    this.items.bag.open();
    if (stone !== 0) {
      this.setStone(stone);
    }
  }
  afterClose() {
    this.takeOut();
    this.items.pickOnce(null);
    this.items.tooltip.hide();
  }
  showTab(tab) {
    this.tab = tab;
    agJ(this.tabBar);
    ["#宝石合成", "#宝石镶嵌与摘除"].forEach((item, index) => {
      this.tabBar.appendChild(
        agH("it-tab" + (index === this.tab ? " is-down" : ""), getTextContent12(item), "", () => {
          if (!this.store.busy()) {
            this.showTab(index);
          }
        }),
      );
    });
    agI(this.make, this.tab !== 0);
    agI(this.help, this.tab !== 1);
    this.render();
  }
  takeOut() {
    this.slot = 0;
    this.itemId = 0;
    this.info = null;
    this.allCheck.set(false);
    for (let result of this.results) {
      result.set(undefined, null);
    }
    this.render();
  }
  onPut() {
    if (!this.store.busy()) {
      if (this.slot !== 0) {
        this.takeOut();
        this.items.pickOnce(null);
        return;
      }
      this.items.pickOnce((stone) => this.setStone(stone));
    }
  }
  putFromBag(slot) {
    if (!this.store.busy()) {
      this.setStone(slot);
    }
  }
  setStone(stone) {
    let slot = this.items.store.slots.get(stone),
      al3 = slot ? this.items.store.def(slot.id) : undefined;
    if (!(!slot || !al3)) {
      if (al3.kind !== VALUE_622) {
        this.deps.notice(getTextContent12("UI_MainCharStoneMediator#该物品不是宝石"));
        return;
      }
      this.slot = stone;
      this.itemId = slot.id;
      this.info = null;
      this.allCheck.set(false);
      this.askInfo();
      this.render();
    }
  }
  askInfo() {
    if (this.slot !== 0) {
      this.store.askInfo(
        this.allCheck.on ? NUMBERS79.GemMergeAll : NUMBERS79.GemMerge,
        this.slot,
        this.itemId,
      );
    }
  }
  onBagChange() {
    if (this.slot !== 0) {
      let slot = this.items.store.slots.get(this.slot);
      if (!slot || slot.id !== this.itemId) {
        this.slot = 0;
        this.itemId = 0;
        this.info = null;
      }
    }
    this.render();
  }
  onStore(al1, info) {
    if (al1 === "reset") {
      a6g(this.cover, true);
      this.close();
      return;
    }
    if (this.visible) {
      if (
        al1 === "info" &&
        info.op === NUMBERS79.GemMerge &&
        info.slot === this.slot &&
        info.itemId === this.itemId
      ) {
        this.info = info;
        this.render();
      } else {
        if (al1 === "bar" && info.op === NUMBERS79.GemMerge) {
          a6g(this.cover, false);
          this.deps.wait.show(getTextContent12("#新宝石合成中"), info.ms);
        } else {
          if (al1 === "gemMerge") {
            a6g(this.cover, true);
            this.deps.wait.hide();
            this.showResult(info);
          }
        }
      }
    }
  }
  showResult(al1) {
    let store = this.items.store,
      al3 = (result, itemId, count) => {
        let al9 = count > 0 ? store.def(itemId) : undefined;
        result.set(al9, al9 ? { count: count, quality: 1, bind: false } : null);
      };
    if (al1.ok) {
      al3(this.results[0], al1.reward, al1.made);
      al3(this.results[1], al1.itemId, al1.back);
      al3(this.results[2], al1.itemId, al1.remain);
    }
    let slot = store.slots.get(al1.slot),
      al5 = slot ? store.def(slot.id) : undefined;
    if (al1.ok && slot && al5 && al5.kind === VALUE_622) {
      this.slot = al1.slot;
      this.itemId = slot.id;
      this.info = null;
      this.askInfo();
    } else {
      if (al1.ok) {
        this.slot = 0;
        this.itemId = 0;
        this.info = null;
      }
    }
    this.render();
  }
  render() {
    let store = this.items.store,
      slot = this.slot !== 0 ? store.slots.get(this.slot) : null;
    this.putBtn.textContent =
      this.slot !== 0 ? getTextContent12("#取出宝石") : getTextContent12("#放入宝石");
    this.stoneFace.set(slot ? store.def(slot.id) : undefined, slot || null);
    let info = this.info,
      al4 = info ? store.def(info.reward) : undefined;
    this.nextFace.set(al4, al4 ? { count: 1, quality: 1, bind: false } : null);
    this.zhenqi.textContent = getTextContent13(info ? info.cost : 0);
    this.rate.textContent = (info ? info.rate : 0) + "%";
    let count = slot ? store.countOf(slot.id) - slot.count : 0;
    agI(this.allBox, !(slot && count > 0));
    if (slot && count > 0) {
      this.allFace.set(store.def(slot.id), { count: count, quality: 1, bind: !slot.bind });
      this.allState.textContent = slot.bind
        ? getTextContent12("#非绑定")
        : getTextContent12("#绑定");
      this.allLabel.textContent = slot.bind
        ? getTextContent12("UI_MainCharStoneMediator#背包中同类型的非绑定宝石同时参与合成")
        : getTextContent12("UI_MainCharStoneMediator#背包中同类型的绑定宝石同时参与合成");
    }
    this.startBtn.disabled = !(slot && info);
  }
  onStart() {
    let store = this.items.store,
      slot = this.slot !== 0 ? store.slots.get(this.slot) : null;
    if (this.store.busy()) {
      return;
    }
    if (!slot || !this.info) {
      this.deps.notice(getTextContent12("UI_MainCharStoneMediator#请放入宝石"));
      return;
    }
    let al3 = this.deps.zhenqi();
    if (al3 >= 0 && this.info.cost > al3) {
      this.deps.notice(getTextContent12("#真气不足"));
      return;
    }
    if ((this.allCheck.on ? store.countOf(slot.id) : slot.count) < Math.max(this.info.count, 1)) {
      this.deps.notice(getTextContent12("UI_MainCharStoneMediator#宝石不足3颗"));
      return;
    }
    for (let result of this.results) {
      result.set(undefined, null);
    }
    this.store.gemMerge(this.slot, this.itemId, this.allCheck.on);
  }
};
var PromptView2 = class {
  constructor(al1, deps) {
    this.deps = deps;
    this.items = deps.items;
    this.store = deps.store;
    this.visible = false;
    this.slot = 0;
    this.itemId = 0;
    this.slots = -1;
    this.root = agG("div", "it-prompt eq-inlay hidden");
    let promptHeadElement = agG("div", "it-prompt-head it-skin");
    promptHeadElement.appendChild(
      agG("span", "it-prompt-title", getTextContent12("#宝石镶嵌与取出")),
    );
    promptHeadElement.appendChild(agH("it-close", "Đóng", "", () => this.close()));
    this.root.appendChild(promptHeadElement);
    let promptBodyElement = agG("div", "it-prompt-body it-skin");
    promptBodyElement.appendChild(agG("div", "eq-inlay-bg"));
    promptBodyElement.appendChild(
      buildRich2(
        "eq-inlay-how",
        "<font color='" +
          LABELS92.orange +
          "\x27>" +
          getTextContent12("StoneOptionSmallPanel#宝石镶嵌", [
            "</font><font color='" + LABELS92.white + "\x27>",
          ]) +
          "<br></font><font color='" +
          LABELS92.orange +
          "\x27>" +
          getTextContent12("StoneOptionSmallPanel#宝石取出", [
            "</font><font color='" + LABELS92.white + "\x27>",
          ]) +
          "</font>",
      ),
    );
    this.tray = agG("div", "eq-inlay-tray");
    promptBodyElement.appendChild(this.tray);
    promptBodyElement.appendChild(
      buildRich2(
        "eq-inlay-free",
        "<font color='" +
          LABELS92.green +
          "\x27>" +
          getTextContent12("#宝石镶嵌与取出不消耗任何费用") +
          "<br>" +
          getTextContent12("#成功率为100%") +
          "</font>",
      ),
    );
    this.root.appendChild(promptBodyElement);
    al1.appendChild(this.root);
    this.faces = [];
    this.root.addEventListener("dragover", (event) => {
      if (this.items.drag.from !== 0) {
        event.preventDefault();
      }
    });
    this.root.addEventListener("drop", (event) => {
      event.preventDefault();
      let from = this.items.drag.from;
      this.items.drag.from = 0;
      if (from !== 0) {
        this.inlay(from);
      }
    });
    this.items.store.onChange((al5) => {
      if (this.visible && (al5 === "bag" || al5 === "defs")) {
        let slot = this.items.store.slots.get(this.slot);
        if (!slot || slot.id !== this.itemId) {
          this.close();
        } else {
          this.render();
        }
      }
    });
    this.store.onChange((al5, al6) => {
      if (al5 === "reset") {
        this.close();
      } else {
        if (
          al5 === "info" &&
          al6.op === NUMBERS79.GemInlay &&
          al6.slot === this.slot &&
          al6.itemId === this.itemId
        ) {
          this.slots = al6.extra;
          if (!this.visible) {
            this.visible = true;
            agI(this.root, false);
            this.items.bag.open();
          }
          this.render();
        }
      }
    });
  }
  open(slot) {
    let slot2 = this.items.store.slots.get(slot),
      al3 = slot2 ? this.items.store.def(slot2.id) : undefined;
    if (!(!slot2 || !al3 || al3.kind !== VALUE_287)) {
      this.close();
      this.slot = slot;
      this.itemId = slot2.id;
      this.slots = -1;
      this.store.askInfo(NUMBERS79.GemInlay, slot, slot2.id);
    }
  }
  close() {
    if (this.visible) {
      this.visible = false;
      agI(this.root, true);
      this.items.tooltip.hide();
    }
    this.slot = 0;
    this.itemId = 0;
  }
  accepts(slot) {
    let slot2 = this.items.store.slots.get(slot),
      al3 = slot2 ? this.items.store.def(slot2.id) : undefined;
    return this.visible && !!al3 && al3.kind === VALUE_622;
  }
  inlay(equip) {
    let store = this.items.store,
      slot = store.slots.get(this.slot),
      slot2 = store.slots.get(equip),
      al5 = slot2 ? store.def(slot2.id) : undefined;
    if (!this.visible || !slot || this.slots < 0) {
      this.deps.notice(getTextContent12("#该物品不能镶嵌"));
      return;
    }
    if (!slot2 || !al5 || al5.kind !== VALUE_622) {
      this.deps.notice(getTextContent12("#该物品不是宝石"));
      return;
    }
    let onOk = () => this.store.gemInlay(this.slot, this.itemId, equip, slot2.id);
    if (!slot.bind) {
      this.items.prompt.confirm({
        title: getTextContent12("#镶嵌"),
        wide: true,
        onOk: onOk,
        text: getTextContent12("UI_MainCharEasyEquipAddStoneMediator#绑定提示")
          .replace(/<br\s*\/?>/gi, "\x20")
          .replace(/<[^>]*>/g, ""),
      });
      return;
    }
    onOk();
  }
  render() {
    let store = this.items.store,
      slot = store.slots.get(this.slot),
      gems = slot && slot.gems ? slot.gems : [];
    agJ(this.tray);
    this.faces = [];
    gems.forEach((gem, index) => {
      let faceView = new FaceView("eq-inlay-gem", this.items),
        al7 = store.def(gem.id);
      faceView.set(al7, al7 ? { count: 1, quality: 1, bind: false } : null);
      faceView.root.style.left = index * 40 + "px";
      faceView.root.addEventListener("click", () => {
        this.items.tooltip.hide();
        this.store.gemRemove(this.slot, this.itemId, index);
      });
      this.tray.appendChild(faceView.root);
      this.faces.push(faceView);
    });
  }
};
export { ChoiceView, GemView, PromptView2 };
