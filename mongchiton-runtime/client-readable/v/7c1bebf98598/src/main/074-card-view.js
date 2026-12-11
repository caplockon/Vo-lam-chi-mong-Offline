import "./073-ascend-view.js";
import { d as HuyiView, e as LegendView } from "../equipment/divine-weapon.js";
import {
  f as NUMBERS80,
  g as VALUE_171,
  h as VALUE_281,
  i as VALUE_524,
  j as panelText,
  k as VALUE_286,
  l as VALUE_113601,
  m as NUMBERS81,
  p as PACKET55,
  q as NUMBERS82,
  r as VALUE_287,
  s as VALUE_622,
} from "../equipment/equipment-packets.js";
import {
  a as LABELS90,
  d as NUMBERS83,
  h as VALUE_1228,
  k as VALUE_290,
  q as VALUE_426,
  s as LABELS91,
} from "../equipment/compose-labels.js";
import {
  a as LABELS92,
  b as a66,
  c as getTextContent12,
  e as a68,
  f as buildRich2,
  g as FaceView,
  h as CheckView,
  j as WaitView,
  l as getCover,
  m as a6g,
} from "../equipment/upgrade-progress.js";
import { a as a97 } from "../core/feature-registry.js";
import { a as WindowView9 } from "../items/bag-window.js";
import { a as agG, b as agH, c as agI } from "../ui-kit/item-icon.js";
import { b as aiv } from "../core/data-fetch.js";
import { a as buildTouch3 } from "../ui-kit/touch-mode.js";
import { ForgeView, tabs, tabs2 } from "./070-forge-view.js";
import { ChoiceView, GemView, PromptView2 } from "./071-gem-view.js";
import { OrangeView, SynthView, TopView } from "./072-synth-view.js";
import { AscendView, RepairView, pk } from "./073-ascend-view.js";
var VALUE_30014 = 300;
var mk = (orange, joined) => "<font color='" + orange + "\x27>" + joined + "</font>";
var WashView = class extends WindowView9 {
  constructor(al1, deps) {
    super(al1, {
      className: "eq-wash",
      title: getTextContent12("#神龙护身符洗炼"),
      skin: "panel-btn",
      onClose: () => this.afterClose(),
    });
    this.deps = deps;
    this.items = deps.items;
    this.store = deps.store;
    this.slot = 0;
    this.itemId = 0;
    this.mat = null;
    this.lastClick = -VALUE_30014;
    this.panel = panelText;
    let body = this.body;
    this.putBtn = agH("it-btn eq-wash-put", getTextContent12("#放入护符"), "", () => this.onPut());
    this.rules = agG("div", "eq-rich eq-wash-rules");
    this.notes = agG("div", "eq-rich eq-wash-notes");
    this.done = agG("div", "eq-wash-done hidden");
    this.equipFace = new FaceView("eq-wash-equip", this.items);
    this.matFace = new FaceView("eq-wash-mat", this.items);
    this.level = agG("div", "eq-wash-level");
    this.startBtn = agH("it-btn2 eq-wash-start", getTextContent12("#开始洗炼"), "", () =>
      this.onAct(this.panel === VALUE_286 ? VALUE_524 : VALUE_171),
    );
    this.restoreBtn = agH("it-btn2 eq-wash-restore", getTextContent12("#武功还原"), "", () =>
      this.onAct(VALUE_281),
    );
    this.matName = agG("div", "eq-wash-matname");
    body.append(
      agG("div", "eq-wash-bg"),
      this.putBtn,
      this.rules,
      this.notes,
      this.done,
      this.equipFace.root,
      this.matName,
      this.matFace.root,
      agG("div", "eq-wash-now", getTextContent12("#当前武功加成") + "："),
      this.level,
      this.startBtn,
      this.restoreBtn,
    );
    this.store.onChange((al4, al5) => this.onStore(al4, al5));
    this.setPanelText(panelText);
    this.renderEquip();
  }
  setPanelText(panelText2) {
    this.panel = panelText2 === VALUE_286 ? VALUE_286 : panelText;
    let al2 = this.panel === VALUE_286;
    this.setTitle(getTextContent12(al2 ? "#神龙护身符传说洗炼" : "#神龙护身符洗炼"));
    a68(
      this.rules,
      mk(LABELS92.orange, getTextContent12("#洗炼规则") + "：") +
        "<br>" +
        mk(
          LABELS92.white,
          [
            getTextContent12("#1.将神龙护身符放入洗炼框"),
            getTextContent12(al2 ? "#2.请将洗练道具放入包裹" : "#2.请将“辟邪剑谱”放入包裹"),
            getTextContent12("#3.点“开始洗炼”按钮即可开始洗炼操作"),
          ].join("<br>"),
        ),
    );
    a68(
      this.notes,
      al2
        ? ""
        : mk(LABELS92.orange, getTextContent12("#注意") + "：") +
            "<br>" +
            mk(
              LABELS92.white,
              [
                getTextContent12("#只有神龙护身符才可以洗炼，洗炼后的护身"),
                getTextContent12("#符的武功加成会随机发生变化，增加一层或"),
                getTextContent12("#减少一层") + "！",
                getTextContent12("#最低武功层数不低于10层，最高武功层数不"),
                getTextContent12("#高于20层"),
              ].join("<br>"),
            ),
    );
    this.matName.textContent = getTextContent12(al2 ? "#洗练道具" : "#辟邪剑谱");
    agI(this.restoreBtn, al2);
    this.root.classList.toggle("eq-wash-tt", al2);
  }
  afterClose() {
    this.slot = 0;
    this.itemId = 0;
    this.renderEquip();
    this.items.pickOnce(null);
    this.items.tooltip.hide();
  }
  ask(slot, panelText2 = panelText) {
    this.setDone(false, 0);
    if (panelText2 !== this.panel && this.slot !== 0) {
      this.slot = 0;
      this.itemId = 0;
      this.renderEquip();
    }
    this.setPanelText(panelText2);
    this.store.washInfo(slot, this.panel);
  }
  onStore(al1, al2) {
    if (al1 === "reset") {
      this.close();
    } else {
      if (al1 === "washInfo") {
        this.onInfo(al2);
      } else {
        if (al1 === "washResult") {
          this.onResult(al2);
        }
      }
    }
  }
  onInfo(al1) {
    if (!al1.ok) {
      this.close();
      return;
    }
    this.mat = { id: al1.material, count: al1.count };
    if (al1.panel !== this.panel) {
      this.setPanelText(al1.panel);
    }
    if (this.visible) {
      this.raise();
    } else {
      this.open();
    }
    this.renderMaterial();
    this.level.textContent =
      al1.level > 0
        ? getTextContent12("#所有武功层数") + "\x20+" + al1.level + getTextContent12("#层")
        : "";
  }
  onResult(al1) {
    if (!al1.ok || al1.slot < 0) {
      return;
    }
    this.setDone(al1.material > 0, al1.result);
    let slot = this.items.store.slots.get(al1.slot);
    if (slot) {
      this.slot = al1.slot;
      this.itemId = slot.id;
      this.renderEquip();
      if (this.panel === VALUE_286) {
        this.renderMaterial();
      } else {
        this.store.washInfo(al1.slot);
      }
    }
  }
  setDone(al1, result) {
    if (al1) {
      this.done.textContent =
        (result === VALUE_171
          ? getTextContent12("#恭喜您武功洗炼成功，增加了武功层数")
          : getTextContent12("#恭喜您的武功洗炼成功，恢复了武功层数")) + "！";
    }
    agI(this.done, !al1);
  }
  renderEquip() {
    let store = this.items.store,
      slot = this.slot !== 0 ? store.slots.get(this.slot) : null;
    if (this.slot !== 0 && (!slot || slot.id !== this.itemId)) {
      this.slot = 0;
      this.itemId = 0;
      slot = null;
    }
    this.equipFace.set(slot ? store.def(slot.id) : undefined, slot || null);
    this.putBtn.textContent =
      this.slot !== 0 ? getTextContent12("#取出护符") : getTextContent12("#放入护符");
  }
  renderMaterial() {
    let store = this.items.store,
      mat = this.mat,
      al3 = mat ? store.def(mat.id) : undefined,
      count = mat ? store.countOf(mat.id) : 0,
      al5 = this.slot !== 0,
      al6 = this.panel === VALUE_286 && al5 && this.itemId !== VALUE_113601,
      al7 = al5 && !!mat && count >= mat.count && !al6;
    this.matFace.set(al3, al3 ? { count: count, quality: 1, bind: false } : null, !al7);
    this.startBtn.disabled = !al7;
    this.restoreBtn.disabled = !al5;
  }
  onPut() {
    if (this.slot !== 0) {
      this.slot = 0;
      this.itemId = 0;
      this.items.pickOnce(null);
      this.renderEquip();
      this.renderMaterial();
      this.setDone(false, 0);
      return;
    }
    this.items.bag.open();
    this.items.pickOnce((al1) => this.place(al1));
  }
  place(slot) {
    let slot2 = this.items.store.slots.get(slot);
    if (!slot2) {
      this.deps.notice(getTextContent12("#请放入包裹中的物品"));
      return;
    }
    if (!NUMBERS81.includes(slot2.id)) {
      this.deps.notice(getTextContent12("#您所放入的物品类型不是神龙护身符"));
      return;
    }
    this.slot = slot;
    this.itemId = slot2.id;
    this.renderEquip();
    this.store.washInfo(slot, this.panel);
  }
  onAct(value2) {
    this.setDone(false, 0);
    if (this.slot === 0) {
      this.deps.notice(getTextContent12("#请放入包裹中的物品"));
      return;
    }
    let now = Date.now();
    if (!(now - this.lastClick < VALUE_30014)) {
      this.lastClick = now;
      this.store.wash(this.slot, value2);
    }
  }
};
var Xst = Object.freeze([
  ["KAI_GUANG", NUMBERS80.Open, "#开光"],
  ["LING_HUA", NUMBERS80.Spirit, "#灵化"],
  ["XI_LIAN", NUMBERS80.Wash, "#洗炼"],
  ["ZHUANGBEI_JI_HUO", NUMBERS80.Expand, "#激活"],
  ["SHISHIKAIFENG", NUMBERS80.Legend, "#史诗开封"],
]);
var DATA_EQUIP_JSON = "data/equip.json";
function jst(def) {
  return (
    def.kind === VALUE_287 &&
    ((def.position >= 1 && def.position <= 12) || (def.position >= 21 && def.position <= 24))
  );
}
function buildForgeOne(al1, store) {
  let items = al1.game.items,
    notice = (text) => al1.bus.emit("notice", { type: 1, text: text }),
    now = -1;
  al1.bus.on("zhenqi", (payload) => {
    if (payload && Number.isFinite(payload.now)) {
      now = payload.now;
    }
  });
  let wait = new WaitView(al1.ui),
    deps = {
      items: items,
      store: store,
      notice: notice,
      wait: wait,
      zhenqi: () => now,
      level: () => items.store.level,
    },
    forge = new ForgeView(al1.ui, "eq-forge-one", tabs, deps),
    refine = new ForgeView(al1.ui, "eq-forge-two", tabs2, deps),
    choice = new ChoiceView(al1.ui, store),
    gem = new GemView(al1.ui, deps),
    inlay = new PromptView2(al1.ui, deps),
    synth = new SynthView(al1.ui, deps),
    repair = new RepairView(al1.ui, deps),
    ascend = new AscendView(al1.ui, deps),
    orange = new OrangeView(al1.ui, deps),
    topGem = new TopView(al1.ui, deps),
    touch = buildTouch3(),
    huyi = touch
      ? {}
      : {
          open: new HuyiView(al1.ui, "open", deps),
          spirit: new HuyiView(al1.ui, "spirit", deps),
          wash: new HuyiView(al1.ui, "wash", deps),
          expand: new HuyiView(al1.ui, "expand", deps),
        },
    legend = touch ? null : new LegendView(al1.ui, deps),
    amuletWash = new WashView(al1.ui, deps);
  function alm(itemId) {
    let orange2 =
      itemId === PACKET55.OrangeMake || itemId === PACKET55.OrangeReset
        ? orange
        : itemId === PACKET55.Jade
          ? topGem
          : null;
    if (!(!orange2 || orange2.visible)) {
      for (let alq of [forge, refine, synth, inlay, orange, topGem]) {
        if (alq !== orange2) {
          alq.close();
        }
      }
      orange2.open();
    }
  }
  store.onChange((alo, alp) => {
    if (alo === "reset") {
      wait.hide();
    } else {
      if (alo === "panel") {
        alm(alp.itemId);
      }
    }
  });
  al1.bus.on("item:menu", (payload) => {
    if (!payload || !payload.def || !payload.inst || !Array.isArray(payload.entries)) {
      return;
    }
    let { slot, def, entries } = payload;
    if (jst(def)) {
      entries.push({ label: getTextContent12("#宝石镶嵌"), action: () => inlay.open(slot) });
      if (def.limitGrade === 100) {
        entries.push({ label: getTextContent12("#装备升阶"), action: () => ascend.ask(slot) });
      }
    } else {
      if (def.kind === VALUE_622) {
        if (inlay.accepts(slot)) {
          entries.push({ label: getTextContent12("#镶嵌"), action: () => inlay.inlay(slot) });
        }
        entries.push({ label: getTextContent12("#合成"), action: () => gem.open(slot) });
      }
    }
    if (def.kind === VALUE_287) {
      for (let [key, second, third] of Xst) {
        entries.push({
          key: key,
          label: getTextContent12(third),
          action: () => store.shenbingInfo(second, slot),
        });
      }
      entries.push({
        key: "HUSHEN_XI_LIAN",
        label: getTextContent12("#洗炼"),
        action: () => amuletWash.ask(slot),
      });
      entries.push({
        key: "CHUANSHUO_XI_LIAN",
        label: getTextContent12("#传说洗炼"),
        action: () => amuletWash.ask(slot, VALUE_286),
      });
    }
  });
  let aln = false;
  if (typeof document < "u") {
    document.addEventListener(
      "pointerdown",
      (event) => {
        aln = event.pointerType === "touch";
      },
      true,
    );
  }
  al1.bus.on("item:use", (payload) => {
    if (!(
      !(touch || aln) ||
      !payload ||
      payload.handled ||
      !payload.def ||
      payload.def.kind !== VALUE_622
    )) {
      if (inlay.accepts(payload.slot)) {
        inlay.inlay(payload.slot);
      } else {
        if (topGem.visible) {
          topGem.putFromBag(payload.slot);
        } else {
          if (gem.visible && gem.tab === 0) {
            gem.putFromBag(payload.slot);
          } else {
            return;
          }
        }
      }
      payload.handled = true;
    }
  });
  al1.bus.on("equip:repair-open", (payload) => {
    if (payload && Number.isFinite(payload.npcId)) {
      repair.openAt(payload.npcId);
    }
  });
  return {
    forge: forge,
    refine: refine,
    choice: choice,
    gem: gem,
    inlay: inlay,
    synth: synth,
    repair: repair,
    ascend: ascend,
    orange: orange,
    topGem: topGem,
    wait: wait,
    huyi: huyi,
    legend: legend,
    amuletWash: amuletWash,
    deps: deps,
    openFunction(func) {
      switch (func) {
        case NUMBERS82.Forge:
          refine.close();
          forge.open(0);
          return true;
        case NUMBERS82.Refine:
          forge.close();
          refine.open(0);
          return true;
        case NUMBERS82.Gem:
          gem.open();
          return true;
        case NUMBERS82.Synth:
          synth.open();
          return true;
        default:
          return false;
      }
    },
  };
}
a97({
  name: "equip",
  init(al1) {
    if (!al1.game.items) {
      return;
    }
    al1.addStyle("css/equip.css");
    let store = new pk(al1.socket);
    al1.bus.on("equip:m-noi", (payload) => {
      payload.store = store;
    });
    let forgeOne = null,
      func = 0;
    aiv(DATA_EQUIP_JSON)
      .then((result) => {
        a66(result && result.text);
        forgeOne = buildForgeOne(al1, store);
        al1.game.equip = forgeOne;
        al1.bus.emit("equip:ready", forgeOne);
        if (func !== 0) {
          forgeOne.openFunction(func);
          func = 0;
        }
      })
      .catch((error) => {
        al1.bus.emit("notice", {
          type: 1,
          text: "Không tải được dữ liệu luyện trang bị: " + error.message,
        });
      });
    al1.bus.on("equip:m-noi", (payload) => {
      payload.ui = forgeOne;
    });
    al1.bus.on("npc:function", (payload) => {
      if (!(
        !payload ||
        payload.handled ||
        !(
          payload.func === NUMBERS82.Forge ||
          payload.func === NUMBERS82.Refine ||
          payload.func === NUMBERS82.Gem ||
          payload.func === NUMBERS82.Synth
        )
      )) {
        payload.handled = true;
        if (forgeOne) {
          forgeOne.openFunction(payload.func);
        } else {
          func = payload.func;
        }
      }
    });
    al1.bus.on("self:info", () => store.reset());
    al1.bus.on("net:state", ({ state }) => {
      if (state === "closed") {
        store.reset();
      }
    });
  },
});
var VALUE_30015 = 300;
var VALUE_610 = 6;
var Zst = "#00c957";
var pr = (al1, al2) => "<font color='" + al1 + "\x27>" + al2 + "</font>";
var CardView = class extends WindowView9 {
  constructor(al1, deps) {
    super(al1, {
      className: "gm-card",
      title: LABELS90["梦幻属性卡"],
      skin: "panel-btn",
      onClose: () => this.afterClose(),
    });
    this.deps = deps;
    this.items = deps.items;
    this.store = deps.store;
    this.slot = 0;
    this.itemId = 0;
    this.rows = [];
    this.pick = 0;
    let tabsElement = agG("div", "it-tabs eq-tabs");
    tabsElement.appendChild(agH("it-tab is-down", LABELS90["附加属性数值梦幻重置"], "", () => {}));
    this.body.appendChild(tabsElement);
    let canvasElement = agG("div", "eq-canvas gm-cd");
    this.putBtn = agH("it-btn gm-cd-put", LABELS90["放入紫装"], "", () => this.onPut());
    this.equipFace = new FaceView("gm-cd-equip", this.items);
    this.cardFace = new FaceView("gm-cd-card", this.items);
    this.list = agG("div", "gm-cd-rows hidden");
    this.names = agG("div", "eq-rich gm-cd-names");
    this.maxes = agG("div", "eq-rich gm-cd-maxes");
    this.list.append(this.names, this.maxes);
    this.checks = [];
    for (let index = 0; index < VALUE_610; index++) {
      let checkView = new CheckView("gm-cd-check", () => this.onPick(index + 1));
      checkView.root.style.top = index * 19 + "px";
      this.checks.push(checkView);
      this.list.appendChild(checkView.root);
    }
    this.need = agG("div", "eq-rich gm-cd-need");
    this.preview = agG("div", "eq-rich gm-cd-preview");
    this.startBtn = agH("it-btn2 gm-cd-start", LABELS90["确定重置"], "", () => this.onStart());
    canvasElement.append(
      agG("div", "gm-cd-bg"),
      this.putBtn,
      buildRich2(
        "gm-cd-intro",
        pr(
          LABELS92.green,
          LABELS90["FujiaShuxingChongzhiCanvas#梦幻属性卡可以重置紫装附加属性数值到满值"],
        ) + pr(LABELS92.white, LABELS90["FujiaShuxingChongzhiCanvas#1：请放入一件紫色装备"]),
      ),
      this.list,
      buildRich2(
        "gm-cd-note",
        pr(LABELS92.orange, LABELS90["FujiaShuxingChongzhiCanvas#您所选定的属性"]),
      ),
      buildRich2(
        "gm-cd-labels",
        pr(LABELS92.white, LABELS90["FujiaShuxingChongzhiCanvas#本次操作消耗材料"]),
      ),
      this.need,
      this.preview,
      this.equipFace.root,
      this.cardFace.root,
      this.startBtn,
    );
    this.body.appendChild(canvasElement);
    this.cover = getCover();
    this.root.appendChild(this.cover);
    this.coverTimer = null;
    this.items.store.onChange((al7) => {
      if (this.visible && (al7 === "bag" || al7 === "defs")) {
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
    this.store.onChange((al7, al8) => {
      if (al7 === "reset") {
        this.uncover();
        this.close();
      } else {
        if (al7 === "cardInfo") {
          this.onInfo(al8);
        }
      }
    });
    deps.equipStore.onChange((al7, al8) => {
      if (!(!al8 || al8.op !== NUMBERS83.MaxOption)) {
        if (al7 === "bar" && this.visible) {
          a6g(this.cover, false);
          deps.wait.show(LABELS90["附加属性重置中"], al8.ms);
        } else {
          if (al7 === "result") {
            deps.wait.hide();
          }
        }
      }
    });
    this.render();
  }
  open() {
    super.open();
    this.items.bag.open();
    this.render();
  }
  afterClose() {
    this.slot = 0;
    this.itemId = 0;
    this.rows = [];
    this.pick = 0;
    this.items.pickOnce(null);
    this.items.tooltip.hide();
    this.render();
  }
  takeOut() {
    this.slot = 0;
    this.itemId = 0;
    this.rows = [];
    this.pick = 0;
    this.render();
  }
  uncover() {
    if (this.coverTimer !== null) {
      clearTimeout(this.coverTimer);
      this.coverTimer = null;
    }
    a6g(this.cover, true);
  }
  onPut() {
    if (!this.deps.equipStore.busy()) {
      if (this.slot !== 0) {
        this.items.pickOnce(null);
        this.takeOut();
        return;
      }
      this.items.pickOnce((al1) => this.place(al1));
    }
  }
  place(slot) {
    let store = this.items.store,
      slot2 = store.slots.get(slot),
      al4 = slot2 ? store.def(slot2.id) : undefined;
    if (!slot2 || !al4) {
      this.deps.notice(LABELS90["请放入包裹中的物品"]);
      return;
    }
    if (al4.kind === VALUE_290 && slot2.quality < VALUE_426) {
      this.deps.notice(LABELS90["只有紫装才能使用梦幻属性卡重置"]);
      return;
    }
    if (al4.kind !== VALUE_290) {
      this.deps.notice(LABELS90["您所放入的物品类型不是装备"]);
      return;
    }
    this.store.cardInfo(slot, slot2.id);
  }
  onInfo(al1) {
    if (!this.cover.classList.contains("hidden")) {
      if (this.coverTimer !== null) {
        clearTimeout(this.coverTimer);
      }
      this.coverTimer = setTimeout(() => this.uncover(), VALUE_30015);
    }
    if (!this.visible || !al1.ok) {
      return;
    }
    let slot = this.items.store.slots.get(al1.slot);
    if (slot) {
      this.slot = al1.slot;
      this.itemId = slot.id;
      this.rows = al1.rows.slice(0, VALUE_610);
      this.pick = 0;
      this.render();
    }
  }
  onPick(pick) {
    this.pick = pick;
    this.render();
  }
  onStart() {
    if (!(this.slot === 0 || this.deps.equipStore.busy())) {
      if (this.pick === 0) {
        this.deps.notice(LABELS90["请选择一条您希望提升至梦幻满值的属性"]);
        return;
      }
      a6g(this.cover, false);
      this.store.card(this.slot, this.pick);
    }
  }
  attrName(type) {
    return LABELS90[LABELS91[type]] || "";
  }
  render() {
    let store = this.items.store,
      slot = this.slot !== 0 ? store.slots.get(this.slot) : null;
    this.putBtn.textContent = this.slot !== 0 ? LABELS90["取出紫装"] : LABELS90["放入紫装"];
    this.equipFace.set(slot ? store.def(slot.id) : undefined, slot || null);
    let count = store.countOf(VALUE_1228),
      al4 = store.def(VALUE_1228);
    this.cardFace.set(al4, al4 ? { count: 1, quality: 1, bind: false } : null, count <= 0);
    a68(
      this.need,
      pr(count > 0 ? LABELS92.green : LABELS92.red, LABELS90["梦幻属性卡1张"]) + "<br>100%",
    );
    this.startBtn.disabled = count <= 0;
    let rows = slot ? this.rows : [];
    agI(this.list, rows.length === 0);
    a68(this.names, rows.map((row) => this.attrName(row.type) + "  +" + row.val).join("<br>"));
    a68(
      this.maxes,
      rows
        .map((row) =>
          row.val >= row.max
            ? pr(LABELS92.orange, LABELS90["【梦幻满值】"])
            : pr(Zst, LABELS90["FujiaShuxingChongzhiCanvas#最大可提升至+"] + row.max),
        )
        .join("<br>"),
    );
    this.checks.forEach((check, index) => {
      let row = rows[index];
      agI(check.root, !row || row.val >= row.max);
      check.set(this.pick === index + 1);
    });
    let row = this.pick > 0 ? rows[this.pick - 1] : undefined;
    a68(
      this.preview,
      row
        ? pr(LABELS92.purple, this.attrName(row.type) + "  +" + row.max) +
            pr(LABELS92.orange, "        " + LABELS90["【梦幻满值】"])
        : "",
    );
  }
};
export { CardView };
