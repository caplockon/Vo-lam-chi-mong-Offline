import "./071-gem-view.js";
import {
  e as NUMBERS79,
  p as PACKET55,
  r as VALUE_287,
  s as VALUE_622,
} from "../equipment/equipment-packets.js";
import {
  a as LABELS92,
  c as getTextContent12,
  e as a68,
  f as buildRich2,
  g as FaceView,
  h as CheckView,
  k as getTextContent13,
  l as getCover,
  m as a6g,
} from "../equipment/upgrade-progress.js";
import { a as WindowView9 } from "../items/bag-window.js";
import { a as agG, b as agH, c as agI, d as agJ } from "../ui-kit/item-icon.js";
var VALUE_5007 = 500;
var VALUE_30013 = 300;
var VALUE_300011 = 3000;
var T_ = [
  {
    key: "make",
    op: NUMBERS79.OrangeMake,
    reset: false,
    label: "#橙装打造",
    material: PACKET55.OrangeMake,
    start: "#开始打造",
    steps: () =>
      getTextContent12(
        "ChengZhuangDaZaoPanel#橙色装备打造提示请在左侧装备框放入要操作的装备请将传说装备打",
        [LABELS92.orange, LABELS92.green],
      ),
    notes: () =>
      getTextContent12(
        "ChengZhuangDaZaoPanel#注意只有级以上紫色满星装备可用于打造橙装橙色装备打造成功率为",
        [LABELS92.orange, LABELS92.red, LABELS92.red],
      ),
    sum: () =>
      getTextContent12("ChengZhuangDaZaoPanel#橙色装备打造成功后将随机获得一条传说属性", [
        LABELS92.orange,
      ]),
    cost: "ChengZhuangDaZaoPanel#本次操作消耗材料本次操作成功几率",
  },
  {
    key: "reset",
    op: NUMBERS79.OrangeReset,
    reset: true,
    label: "#橙装属性重置",
    material: PACKET55.OrangeReset,
    start: "#开始重置",
    steps: () =>
      getTextContent12(
        "ChengZhuangShuXingResetPanel#橙色装备传说属性重置提示请在左侧装备框放入要操作的装备准备好",
        [LABELS92.orange, LABELS92.green],
      ),
    notes: () =>
      getTextContent12(
        "ChengZhuangShuXingResetPanel#注意只有橙色装备才可重置传说属性传说属性重置成功率为",
        [LABELS92.orange],
      ),
    sum: () =>
      getTextContent12(
        "ChengZhuangShuXingResetPanel#传说属性重置成功后将随机获得一条新的传说属性",
        [LABELS92.orange],
      ),
    cost: "ChengZhuangShuXingResetPanel#本次操作消耗材料本次操作成功几率",
  },
];
var OrangeView = class extends WindowView9 {
  constructor(al1, deps) {
    super(al1, {
      className: "eq-orange",
      title: getTextContent12("#装备炼制"),
      skin: "panel-btn",
      onClose: () => this.afterClose(),
    });
    this.deps = deps;
    this.items = deps.items;
    this.store = deps.store;
    this.tab = 0;
    this.slot = 0;
    this.itemId = 0;
    this.timer = null;
    this.tabBar = agG("div", "it-tabs eq-tabs");
    this.body.appendChild(this.tabBar);
    this.canvas = agG("div", "eq-canvas eq-or");
    this.body.appendChild(this.canvas);
    this.mark = agG("div", "eq-or-mark");
    this.putBtn = agH("it-btn eq-c-put", "", "", () => this.onPut());
    this.steps = agG("div", "eq-rich eq-or-steps");
    this.notes = agG("div", "eq-rich eq-or-notes");
    this.sum = agG("div", "eq-rich eq-or-sum");
    this.cost = agG("div", "eq-rich eq-or-cost");
    this.equipFace = new FaceView("eq-c-equip", this.items);
    this.matFace = new FaceView("eq-or-mat", this.items);
    this.startBtn = agH("it-btn2 eq-c-start", "", "", () => this.onStart());
    this.canvas.append(
      agG("div", "eq-c-bg eq-or-bg"),
      this.mark,
      this.putBtn,
      this.steps,
      this.notes,
      this.sum,
      this.cost,
      this.equipFace.root,
      this.matFace.root,
      this.startBtn,
    );
    this.cover = getCover();
    this.root.appendChild(this.cover);
    this.items.store.onChange((al3) => {
      if (this.visible && (al3 === "bag" || al3 === "defs")) {
        this.render();
      }
    });
    this.store.onChange((al3, al4) => this.onStore(al3, al4));
    this.showTab(0);
  }
  get def() {
    return T_[this.tab];
  }
  open() {
    super.open();
    this.showTab(0);
    this.items.bag.open();
  }
  afterClose() {
    this.setBusy(false);
    this.takeOut();
    this.items.pickOnce(null);
    this.items.tooltip.hide();
  }
  showTab(max) {
    this.tab = Math.min(Math.max(max, 0), T_.length - 1);
    let def = this.def;
    agJ(this.tabBar);
    T_.forEach((item, index) => {
      this.tabBar.appendChild(
        agH(
          "it-tab" + (index === this.tab ? " is-down" : ""),
          getTextContent12(item.label),
          "",
          () => {
            if (index !== this.tab && this.cover.classList.contains("hidden")) {
              this.showTab(index);
            }
          },
        ),
      );
    });
    this.canvas.className = "eq-canvas eq-or eq-or-" + def.key;
    a68(this.steps, def.steps());
    a68(this.notes, def.notes());
    a68(this.sum, def.sum());
    this.startBtn.textContent = getTextContent12(def.start);
    this.takeOut();
    this.items.pickOnce(null);
  }
  takeOut() {
    this.slot = 0;
    this.itemId = 0;
    this.render();
  }
  onPut() {
    if (this.cover.classList.contains("hidden")) {
      if (this.slot !== 0) {
        this.takeOut();
        this.items.pickOnce(null);
        return;
      }
      this.items.pickOnce((equip) => this.setEquip(equip));
    }
  }
  setEquip(equip) {
    let slot = this.items.store.slots.get(equip),
      al3 = slot ? this.items.store.def(slot.id) : undefined;
    if (!slot || !al3) {
      this.deps.notice(getTextContent12("#请放入包裹中的物品"));
      return;
    }
    if (al3.kind !== VALUE_287) {
      this.deps.notice(getTextContent12("#您所放入的物品类型不是装备"));
      return;
    }
    this.slot = equip;
    this.itemId = slot.id;
    this.render();
  }
  onStore(al1, al2) {
    if (al1 === "reset") {
      this.setBusy(false);
      this.close();
      return;
    }
    if (!(
      !this.visible ||
      !al2 ||
      al2.op !== this.def.op ||
      this.cover.classList.contains("hidden")
    )) {
      if (al1 === "bar") {
        this.unlockAfter(al2.ms + VALUE_300011);
      } else {
        if (al1 === "result") {
          this.unlockAfter(VALUE_5007);
        }
      }
    }
  }
  unlockAfter(value3000) {
    this.clearTimer();
    this.timer = setTimeout(() => {
      this.timer = null;
      this.setBusy(false);
      this.render();
    }, value3000);
  }
  clearTimer() {
    if (this.timer !== null) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }
  setBusy(busy) {
    if (!busy) {
      this.clearTimer();
    }
    a6g(this.cover, !busy);
  }
  render() {
    let store = this.items.store,
      slot = this.slot !== 0 ? store.slots.get(this.slot) : null;
    if (this.slot !== 0 && (!slot || slot.id !== this.itemId)) {
      this.slot = 0;
      this.itemId = 0;
      slot = null;
    }
    let def = this.def;
    this.putBtn.textContent =
      this.slot !== 0 ? getTextContent12("#取出装备") : getTextContent12("#放入装备");
    this.equipFace.set(slot ? store.def(slot.id) : undefined, slot || null);
    let count = store.countOf(def.material);
    this.matFace.setMaterial(def.material, 1);
    a68(
      this.cost,
      getTextContent12(def.cost, [LABELS92.white, store.nameOf(def.material), LABELS92.white, 100]),
    );
    this.startBtn.disabled = count <= 0;
  }
  onStart() {
    if (!this.cover.classList.contains("hidden")) {
      return;
    }
    if (!(this.slot !== 0 ? this.items.store.slots.get(this.slot) : null)) {
      this.deps.notice(getTextContent12("#请放入包裹中的物品"));
      return;
    }
    if (!this.store.busy()) {
      this.store.orange(this.def.reset, this.slot);
      this.setBusy(true);
      this.unlockAfter(VALUE_300011);
    }
  }
};
var TopView = class extends WindowView9 {
  constructor(al1, deps) {
    super(al1, {
      className: "eq-top",
      title: getTextContent12("#顶级宝石合成"),
      skin: "panel-btn",
      onClose: () => this.afterClose(),
    });
    this.deps = deps;
    this.items = deps.items;
    this.store = deps.store;
    this.slot = 0;
    this.itemId = 0;
    this.info = null;
    this.timer = null;
    let body = this.body;
    body.appendChild(agG("div", "eq-top-bg"));
    let richElement = agG("div", "eq-rich eq-top-intro");
    a68(richElement, getTextContent12("TopStonePanel#通过“纯净碧玺”可以将", [LABELS92.orange]));
    this.tips = agG("div", "eq-rich eq-top-tips");
    let richElement2 = agG("div", "eq-rich eq-top-note");
    a68(richElement2, getTextContent12("TopStonePanel#每种尊七品宝石均已自带+100加成属性"));
    this.putBtn = agH("it-btn eq-top-put", "", "", () => this.onPut());
    this.stoneFace = new FaceView("eq-top-stone", this.items);
    this.nextFace = new FaceView("eq-top-next", this.items);
    this.jadeFace = new FaceView("eq-top-jade", this.items);
    this.startBtn = agH("it-btn2 eq-top-start", getTextContent12("#开始合成"), "", () =>
      this.onStart(),
    );
    body.append(
      richElement,
      this.tips,
      richElement2,
      this.putBtn,
      this.stoneFace.root,
      this.nextFace.root,
      this.jadeFace.root,
      this.startBtn,
    );
    this.cover = getCover();
    this.root.appendChild(this.cover);
    this.items.store.onChange((al6) => {
      if (this.visible && (al6 === "bag" || al6 === "defs")) {
        this.render();
      }
    });
    this.store.onChange((al6, al7) => this.onStore(al6, al7));
    this.render();
  }
  open() {
    super.open();
    this.items.bag.open();
    this.render();
  }
  afterClose() {
    this.setBusy(false);
    this.deps.wait.hide();
    this.takeOut();
    this.items.pickOnce(null);
    this.items.tooltip.hide();
  }
  takeOut() {
    this.slot = 0;
    this.itemId = 0;
    this.info = null;
    this.setCost(0, 0, "");
    this.render();
  }
  setCost(cost, rate, al3) {
    let al4 = this.deps.zhenqi(),
      red = al4 >= 0 && al4 < cost ? LABELS92.red : LABELS92.green,
      green = this.items.store.countOf(PACKET55.Jade) > 0 ? LABELS92.green : LABELS92.red;
    a68(
      this.tips,
      getTextContent12("#本次合成需要真气：") +
        "<font color='" +
        red +
        "\x27>" +
        cost +
        "</font><br>" +
        getTextContent12("#本次合成成功几率：") +
        rate +
        "%<br>" +
        getTextContent12("#本次合成需要：") +
        "<font color='" +
        green +
        "\x27>" +
        al3 +
        "</font>",
    );
  }
  onPut() {
    if (this.cover.classList.contains("hidden")) {
      if (this.slot !== 0) {
        this.takeOut();
        this.items.pickOnce(null);
        return;
      }
      this.items.pickOnce((stone) => this.setStone(stone));
    }
  }
  putFromBag(slot) {
    if (this.cover.classList.contains("hidden")) {
      this.setStone(slot);
    }
  }
  setStone(stone) {
    let slot = this.items.store.slots.get(stone),
      al3 = slot ? this.items.store.def(slot.id) : undefined;
    if (!slot || !al3) {
      this.deps.notice(getTextContent12("#请放入包裹中的物品"));
      return;
    }
    if (al3.kind !== VALUE_622) {
      this.deps.notice(getTextContent12("#该物品不是宝石"));
      return;
    }
    this.slot = stone;
    this.itemId = slot.id;
    this.info = null;
    this.store.askInfo(NUMBERS79.GemAdvance, stone, slot.id);
  }
  onStore(al1, info) {
    if (al1 === "reset") {
      this.setBusy(false);
      this.close();
      return;
    }
    if (this.visible) {
      if (
        al1 === "info" &&
        info.op === NUMBERS79.GemAdvance &&
        info.slot === this.slot &&
        info.itemId === this.itemId
      ) {
        if (info.reward === 0) {
          this.deps.notice(getTextContent12("#请放入6品宝石"));
          this.slot = 0;
          this.itemId = 0;
          this.info = null;
          this.render();
          this.items.pickOnce((stone) => this.setStone(stone));
          return;
        }
        this.info = info;
        this.setCost(
          info.cost,
          info.rate,
          getTextContent12("#使用纯净碧玺") + info.count + getTextContent12("#颗"),
        );
        this.render();
      } else {
        if (al1 === "bar" && info.op === NUMBERS79.GemAdvance) {
          this.setBusy(true);
          this.deps.wait.show(getTextContent12("#新宝石合成中"), info.ms);
          this.unlockAfter(info.ms + VALUE_300011);
        } else {
          if (al1 === "result" && info.op === NUMBERS79.GemAdvance) {
            this.deps.wait.hide();
            if (info.ok) {
              this.takeOut();
            }
            this.unlockAfter(VALUE_30013);
          }
        }
      }
    }
  }
  unlockAfter(value3000) {
    this.clearTimer();
    this.timer = setTimeout(() => {
      this.timer = null;
      this.setBusy(false);
      this.deps.wait.hide();
      this.render();
    }, value3000);
  }
  clearTimer() {
    if (this.timer !== null) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }
  setBusy(busy) {
    if (!busy) {
      this.clearTimer();
    }
    a6g(this.cover, !busy);
  }
  render() {
    let store = this.items.store,
      slot = this.slot !== 0 ? store.slots.get(this.slot) : null;
    if (this.slot !== 0 && (!slot || slot.id !== this.itemId)) {
      this.slot = 0;
      this.itemId = 0;
      this.info = null;
      slot = null;
    }
    let slot2 = slot && this.info ? slot : null;
    this.putBtn.textContent = slot2 ? getTextContent12("#取出宝石") : getTextContent12("#放入宝石");
    this.stoneFace.set(slot2 ? store.def(slot2.id) : undefined, slot2);
    let al4 = slot2 ? store.def(this.info.reward) : undefined;
    this.nextFace.set(al4, al4 ? { count: 1, quality: 1, bind: false } : null);
    this.jadeFace.setMaterial(PACKET55.Jade, 1);
  }
  onStart() {
    if (!this.cover.classList.contains("hidden") || this.store.busy()) {
      return;
    }
    if (!(this.slot !== 0 ? this.items.store.slots.get(this.slot) : null)) {
      this.deps.notice(getTextContent12("#请放入6品宝石"));
      return;
    }
    if (this.info) {
      this.store.gemAdvance(this.slot);
      this.setBusy(true);
      this.unlockAfter(VALUE_300011);
    }
  }
};
var SynthView = class extends WindowView9 {
  constructor(al1, deps) {
    super(al1, {
      className: "eq-synth",
      title: getTextContent12("#物品合成"),
      skin: "panel-btn",
      onClose: () => this.afterClose(),
    });
    this.deps = deps;
    this.items = deps.items;
    this.store = deps.store;
    this.slot = 0;
    this.itemId = 0;
    this.info = null;
    this.tabs = agG("div", "it-tabs eq-tabs");
    this.body.appendChild(this.tabs);
    this.pages = [];
    this.page = 0;
    let root = agG("div", "eq-canvas eq-sy");
    root.appendChild(agG("div", "eq-sy-bg"));
    root.appendChild(
      buildRich2(
        "eq-sy-intro",
        "<font color='" +
          LABELS92.orange +
          "\x27>" +
          getTextContent12("EquipSynthesizeCanvas#104") +
          "</font>",
      ),
    );
    root.appendChild(
      buildRich2("eq-sy-notes", getTextContent12("EquipSynthesizeCanvas#3", [LABELS92.orange])),
    );
    this.cost = agG("div", "eq-rich eq-sy-cost");
    this.putBtn = agH("it-btn eq-sy-put", "", "", () => this.onPut());
    this.equipFace = new FaceView("eq-sy-equip", this.items);
    this.nextFace = new FaceView("eq-sy-next", this.items);
    this.stoneFace = new FaceView("eq-sy-m0", this.items);
    this.starFace = new FaceView("eq-sy-m1", this.items);
    this.soulFace = new FaceView("eq-sy-m2", this.items);
    this.starCheck = new CheckView("eq-sy-check1", (al4) =>
      this.onCharm(this.starCheck, PACKET55.StarCharm, al4, 5, 6),
    );
    this.soulCheck = new CheckView("eq-sy-check2", (al4) =>
      this.onCharm(this.soulCheck, PACKET55.SoulCharm, al4, 7, 8),
    );
    this.startBtn = agH("it-btn2 eq-sy-start", getTextContent12("#开始合成"), "", () =>
      this.onStart(),
    );
    root.append(
      this.cost,
      this.putBtn,
      this.equipFace.root,
      this.nextFace.root,
      this.stoneFace.root,
      this.starFace.root,
      this.soulFace.root,
      this.starCheck.root,
      agG("span", "eq-sy-label1", getTextContent12("EquipSynthesizeCanvas#1")),
      this.soulCheck.root,
      agG("span", "eq-sy-label2", getTextContent12("EquipSynthesizeCanvas#2")),
      this.startBtn,
    );
    this.body.appendChild(root);
    this.cover = getCover();
    this.root.appendChild(this.cover);
    this.addTab(getTextContent12("#装备进阶合成"), {
      root: root,
      show: () => this.takeOut(),
      hide: () => this.takeOut(),
    });
    this.items.store.onChange((al4) => {
      if (this.visible && (al4 === "bag" || al4 === "self" || al4 === "defs")) {
        if (this.slot !== 0) {
          let slot = this.items.store.slots.get(this.slot);
          if (!slot || slot.id !== this.itemId) {
            this.takeOut();
            return;
          }
        }
        this.render();
      }
    });
    this.store.onChange((al4, al5) => this.onStore(al4, al5));
    this.render();
  }
  addTab(textContent, al2) {
    let pageCount = this.pages.length,
      tab = agH("it-tab", textContent, "", () => this.selectTab(pageCount));
    this.tabs.appendChild(tab);
    if (al2.root.parentNode !== this.body) {
      this.body.insertBefore(al2.root, this.cover.parentNode === this.body ? this.cover : null);
    }
    this.pages.push({ tab: tab, root: al2.root, show: () => al2.show(), hide: () => al2.hide() });
    tab.classList.toggle("is-down", pageCount === this.page);
    agI(al2.root, pageCount !== this.page);
  }
  selectTab(page) {
    if (!(page < 0 || page >= this.pages.length || this.store.busy())) {
      if (page !== this.page) {
        this.pages[this.page].hide();
      }
      this.page = page;
      this.pages.forEach((page2, index) => {
        page2.tab.classList.toggle("is-down", index === page);
        agI(page2.root, index !== page);
      });
      this.items.pickOnce(null);
      this.pages[page].show();
    }
  }
  open() {
    super.open();
    this.selectTab(0);
    this.items.bag.open();
  }
  afterClose() {
    for (let page of this.pages) {
      page.hide();
    }
    this.items.pickOnce(null);
    this.items.tooltip.hide();
  }
  takeOut() {
    this.slot = 0;
    this.itemId = 0;
    this.info = null;
    this.starCheck.set(false);
    this.soulCheck.set(false);
    this.render();
  }
  onPut() {
    if (!this.store.busy()) {
      if (this.slot !== 0) {
        this.takeOut();
        this.items.pickOnce(null);
        return;
      }
      this.items.pickOnce((slot) => {
        let slot2 = this.items.store.slots.get(slot),
          al3 = slot2 ? this.items.store.def(slot2.id) : undefined;
        if (!(!slot2 || !al3)) {
          if (al3.kind !== VALUE_287) {
            this.deps.notice(getTextContent12("equipSynthesize#该装备不能合成为更高级的装备"));
            return;
          }
          this.slot = slot;
          this.itemId = slot2.id;
          this.info = null;
          this.store.askInfo(NUMBERS79.Synth, slot, slot2.id);
          this.render();
        }
      });
    }
  }
  onCharm(soulCheck, soulCharm, al3, al4, al5) {
    if (this.slot === 0) {
      soulCheck.set(false);
      this.deps.notice(getTextContent12("EquipSynthesizeCanvas#4"));
      return;
    }
    if (al3 && this.items.store.countOf(soulCharm) <= 0) {
      soulCheck.set(false);
      this.deps.notice(getTextContent12("EquipSynthesizeCanvas#" + al5));
      return;
    }
    if (al3) {
      this.deps.notice(getTextContent12("EquipSynthesizeCanvas#" + al4));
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
        info.op === NUMBERS79.Synth &&
        info.slot === this.slot &&
        info.itemId === this.itemId
      ) {
        this.info = info;
        this.render();
      } else {
        if (al1 === "bar" && info.op === NUMBERS79.Synth) {
          a6g(this.cover, false);
          this.deps.wait.show(getTextContent12("equipSynthesize#新装备合成中"), info.ms);
        } else {
          if (al1 === "result" && info.op === NUMBERS79.Synth) {
            a6g(this.cover, true);
            this.deps.wait.hide();
            if (info.ok) {
              this.takeOut();
            } else {
              if (this.slot !== 0) {
                this.store.askInfo(NUMBERS79.Synth, this.slot, this.itemId);
              }
            }
          }
        }
      }
    }
  }
  render() {
    let store = this.items.store,
      slot = this.slot !== 0 ? store.slots.get(this.slot) : null,
      info = this.info;
    this.putBtn.textContent =
      this.slot !== 0 ? getTextContent12("#取出装备") : getTextContent12("#放入装备");
    this.equipFace.set(slot ? store.def(slot.id) : undefined, slot || null);
    let al4 = info ? store.def(info.reward) : undefined;
    this.nextFace.set(al4, al4 ? { count: 1, quality: 1, bind: false } : null);
    let max = info ? info.count : 0,
      al6 = info !== null && store.countOf(PACKET55.Upgrade) >= max;
    this.stoneFace.setMaterial(PACKET55.Upgrade, Math.max(max, 1));
    this.starFace.setMaterial(PACKET55.StarCharm, 1);
    this.soulFace.setMaterial(PACKET55.SoulCharm, 1);
    if (store.countOf(PACKET55.StarCharm) <= 0) {
      this.starCheck.set(false);
    }
    if (store.countOf(PACKET55.SoulCharm) <= 0) {
      this.soulCheck.set(false);
    }
    let price = info ? info.cost : 0,
      textContent =
        this.slot === 0
          ? getTextContent12("#请先放入装备")
          : getTextContent12("BaseSynthesize#生阶石数量", [
              al6 ? LABELS92.green : LABELS92.red,
              max,
            ]);
    a68(
      this.cost,
      getTextContent12("EquipStrengthenCanvas#本次操作消耗铜钱") +
        "：<font color='" +
        (store.copper < price ? LABELS92.red : LABELS92.green) +
        "\x27>" +
        getTextContent13(price) +
        "</font><br>" +
        getTextContent12("EquipStrengthenCanvas#本次操作消耗材料") +
        "：" +
        textContent +
        "<br>" +
        getTextContent12("EquipStrengthenCanvas#本次操作成功几率") +
        "：" +
        (info ? info.rate : 0) +
        "%",
    );
    this.startBtn.disabled = !(slot && info && al6);
  }
  onStart() {
    let store = this.items.store;
    if (!(this.slot !== 0 ? store.slots.get(this.slot) : null) || !this.info || this.store.busy()) {
      return;
    }
    if (this.info.cost > store.copper) {
      this.deps.notice(getTextContent12("#铜币不足"));
      return;
    }
    let onOk = () => this.store.synth(this.slot, this.itemId, this.starCheck.on, this.soulCheck.on);
    if (!this.starCheck.on && !this.soulCheck.on) {
      let al3 = [0, 1, 2, 3, 4, 5, 6].map((item) =>
        getTextContent12("EquipSynthesizeTipCanvas#" + item).replace(/<br\s*\/?>/gi, "\x20"),
      );
      this.items.prompt.confirm({
        title: getTextContent12("#装备进阶合成"),
        text: al3[6],
        info: al3[1] + "\x20" + al3[3],
        wide: true,
        modal: true,
        onOk: onOk,
      });
      return;
    }
    onOk();
  }
};
export { OrangeView, SynthView, TopView };
