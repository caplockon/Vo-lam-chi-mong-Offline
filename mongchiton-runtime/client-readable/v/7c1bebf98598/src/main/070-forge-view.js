import "./069-send-leave.js";
import {
  a as PACKET25,
  b as PACKET26,
  c as sale,
  d as sale2,
  f as readRecord18,
  g as readRecord19,
  l as buildShop,
} from "../shops/prestige-shop.js";
import {
  a as PACKET51,
  e as NUMBERS79,
  p as PACKET55,
  r as VALUE_287,
  t as VALUE_358,
  u as VALUE_96,
} from "../equipment/equipment-packets.js";
import {
  a as LABELS92,
  c as getTextContent12,
  e as a68,
  g as FaceView,
  h as CheckView,
  i as buildCUp,
  k as getTextContent13,
  l as getCover,
  m as a6g,
} from "../equipment/upgrade-progress.js";
import { a as LABELS98 } from "../shops/prestige-labels.js";
import { a as a97 } from "../core/feature-registry.js";
import { a as WindowView9 } from "../items/bag-window.js";
import { a as agG, b as agH, c as agI, d as agJ } from "../ui-kit/item-icon.js";
import { b as aiv } from "../core/data-fetch.js";
import { a as akc } from "../ui-kit/art-cache.js";
var DATA_PRESTIGE_JSON = "data/prestige.json";
var VALUE_3502 = 350;
var qst = Object.freeze({ 30: sale2, 31: sale });
a97({
  name: "prestige",
  init(al1) {
    al1.addStyle("css/prestige.css");
    let { bus, socket } = al1,
      emitNotice = (text) => bus.emit("notice", { type: 1, text: text }),
      map = new Map(),
      al6 = (sale, goods) => sale + "|" + goods,
      record = null,
      now = -1 / 0,
      timer = 0;
    function sendShopList() {
      timer = 0;
      if (!record) {
        return;
      }
      let { sale, goods } = record;
      record = null;
      now = Date.now();
      let alf = map.get(al6(sale, goods));
      socket.send(PACKET25.ShopList, (writer) =>
        writer
          .u8(sale)
          .u8(goods)
          .u32(alf ? alf.hash : 0),
      );
    }
    let shop = buildShop(al1.ui, {
      items: () => al1.game.items,
      requestList(sale, goods) {
        let alf = map.get(al6(sale, goods));
        if (alf) {
          shop.setList(sale, goods, alf.rows);
        }
        record = { sale: sale, goods: goods };
        if (timer) {
          return;
        }
        let alg = VALUE_3502 - (Date.now() - now);
        if (alg > 0) {
          timer = setTimeout(sendShopList, alg);
        } else {
          sendShopList();
        }
      },
      buy: (ald, page) => socket.send(PACKET25.ShopBuy, (writer) => writer.i32(ald).u16(page)),
    });
    aiv(DATA_PRESTIGE_JSON)
      .then((result) => {
        shop.setData(Array.isArray(result.shop) ? result.shop : []);
        let ale = map.get(al6(shop.view.sale, shop.view.goods));
        if (ale) {
          shop.setList(shop.view.sale, shop.view.goods, ale.rows);
        }
      })
      .catch((error) =>
        akc.warn("prestige", "không nạp được " + DATA_PRESTIGE_JSON + ":\x20" + error.message),
      );
    function open(sale3) {
      return sale3 !== sale && sale3 !== sale2
        ? false
        : al1.game.xserver && al1.game.xserver.onHost
          ? (emitNotice(LABELS98["跨服服务器中，禁用此功能"]), true)
          : (shop.open(sale3), true);
    }
    socket.on(PACKET26.ShopList, (reader) => {
      let record = readRecord18(reader);
      if (reader.bad) {
        return;
      }
      let alf = al6(record.sale, record.goods);
      if (!record.same) {
        map.set(alf, { hash: record.hash, rows: record.rows });
      }
      shop.setBalance(record.sale, record.balance);
      let alg = map.get(alf);
      if (alg) {
        shop.setList(record.sale, record.goods, alg.rows);
      }
    });
    socket.on(PACKET26.ShopBought, (reader) => {
      let record = readRecord19(reader);
      if (!reader.bad) {
        shop.bought(record.sale, record.balance);
      }
    });
    bus.on("prestige:open", (payload) => {
      if (payload && open(payload.sale)) {
        payload.handled = true;
      }
    });
    bus.on("npc:function", (payload) => {
      let sale = payload ? qst[payload.func] : undefined;
      if (sale !== undefined && open(sale)) {
        payload.handled = true;
      }
    });
    bus.on("arena:shop", (payload) => {
      if (open(sale2) && payload) {
        payload.handled = true;
      }
    });
    bus.on("arena:prestige", (payload) => {
      if (payload && Number.isFinite(payload.value)) {
        shop.setBalance(sale2, payload.value);
      }
    });
    bus.on("attr:info", (payload) => {
      if (payload && Number.isFinite(payload.prestige)) {
        shop.setBalance(sale, payload.prestige);
      }
    });
    al1.onKey("Escape", () => {
      shop.close();
    });
    bus.on("net:state", ({ state }) => {
      if (state === "closed") {
        shop.closeAll();
        map.clear();
        record = null;
      }
    });
    al1.game.prestige = { shop: shop, open: open, lists: map };
  },
});
var LABELS32 = {
  1: "#攻击",
  2: "#防御",
  3: "#暴击",
  4: "#闪避",
  7: "#生命值上限",
  8: "#内力上限",
  9: "#体力值上限",
};
var $st = {
  1: ["#青龙战纹", "#攻击力增强"],
  2: ["#朱雀战纹", "#反弹伤害"],
  3: ["#白虎战纹", "#忽视防御"],
  4: ["#玄武战纹", "#伤害减免"],
};
var Kn = (al1, al2) => getTextContent12(al2, [al1]);
var tabs = [
  {
    key: "strengthen",
    op: NUMBERS79.Strengthen,
    code: PACKET51.Strengthen,
    label: "#装备强化",
    bg: "ui.equip.pudding.ui",
    mark: "ui.equip.pudding.ui.1",
    steps: () =>
      Kn(LABELS92.orange, "EquipStrengthenCanvas#0") +
      Kn(LABELS92.green, "EquipStrengthenCanvas#1"),
    notes: () =>
      Kn(LABELS92.orange, "EquipStrengthenCanvas#2") +
      Kn(LABELS92.green, "EquipStrengthenCanvas#3"),
    sum: "EquipStrengthenCanvas#4",
    material: PACKET55.Diamond,
    materialText: "BaseStrengthen#使用金刚石N颗",
    start: "EquipStrengthenCanvas#开始强化",
    wait: "EquipStrengthen#装备强化中",
    extra: "lucky",
    luckyLabel: "EquipStrengthenCanvas#5",
    reject: "EquipStrengthen#该物品不能强化",
  },
  {
    key: "restar",
    op: NUMBERS79.Restar,
    code: PACKET51.Restar,
    label: "#重置强化",
    bg: "ui.equip.pudding.ui",
    mark: "ui.equip.pudding.ui.2",
    steps: () =>
      Kn(LABELS92.orange, "ResetStrengthenLevelCanvas#强化等级重置步骤说明") +
      Kn(LABELS92.green, "ResetStrengthenLevelCanvas#洗炼石开始强化1"),
    notes: () =>
      Kn(LABELS92.orange, "ResetStrengthenLevelCanvas#洗成天生极品") +
      Kn(LABELS92.green, "ResetStrengthenLevelCanvas#降低装备的破碎"),
    sum: "ResetStrengthenLevelCanvas#强化等级清零",
    material: PACKET55.Wash,
    materialText: "BaseStrengthen#使用洗炼石N颗",
    start: "ResetAppendAttributeCanvas#开始重置",
    wait: "ResetStrengthenLevel#强化等级重置中",
    extra: "lucky",
    luckyLabel: "EquipStrengthenCanvas#5",
    reject: "ResetStrengthenLevel#该物品不能重置强化等级",
  },
  {
    key: "reroll",
    op: NUMBERS79.Reroll,
    code: PACKET51.Reroll,
    label: "#重置附加属性",
    bg: "ui.equip.pudding.ui",
    mark: "ui.equip.pudding.ui.3",
    steps: () =>
      Kn(LABELS92.orange, "ResetAppendAttributeCanvas#0") +
      Kn(LABELS92.green, "ResetAppendAttributeCanvas#精炼石"),
    notes: () =>
      Kn(LABELS92.orange, "ResetAppendAttributeCanvas#2") +
      Kn(LABELS92.green, "ResetAppendAttributeCanvas#3"),
    sum: "ResetAppendAttributeCanvas#4",
    material: PACKET55.Refine,
    materialText: "BaseStrengthen#使用精炼石N颗",
    start: "ResetAppendAttributeCanvas#开始重置",
    wait: "#附加属性重置中",
    extra: "lucky",
    luckyLabel: "EquipStrengthenCanvas#5",
    reject: "ResetAppendAttribute#该物品不能重置附加属性",
  },
  {
    key: "innate",
    op: NUMBERS79.Innate,
    code: PACKET51.Innate,
    label: "#天生属性强化",
    bg: "ui.equip.innate.attribute.streng.ui",
    mark: "ui.equip.innate.attribute.streng.text.1",
    steps: () =>
      Kn(LABELS92.orange, "EquipInnateAttributeStrengCanvas#0") +
      Kn(LABELS92.green, "EquipInnateAttributeStrengCanvas#1"),
    notes: () =>
      "<font color='" +
      LABELS92.orange +
      "\x27>" +
      getTextContent12("EquipInnateAttributeStrengCanvas#注意") +
      "<br></font>" +
      Kn(LABELS92.red, "EquipInnateAttributeStrengCanvas#2"),
    sum: "EquipInnateAttributeStrengCanvas#3",
    material: PACKET55.Innate,
    materialText: "BaseStrengthen#使用养天石N颗",
    start: "EquipInnateAttributeStrengCanvas#开始强化",
    wait: "#天生属性强化中",
    extra: "none",
    reject: "EquipStrengthenStrengthenLevel#该物品不能强化附加属性",
  },
];
var tabs2 = [
  {
    key: "rows",
    op: NUMBERS79.Rows,
    code: PACKET51.Rows,
    label: "#增删附加属性条数",
    bg: "ui.equip.puddingnew.ui",
    steps: () => Kn(LABELS92.green, "ModifyEquipAttributeCountCanvas#改变您装备的附加属性条数"),
    notes: () =>
      Kn(LABELS92.orange, "ModifyEquipAttributeCountCanvas#装备的附加属性最大") +
      Kn(LABELS92.green, "ModifyEquipAttributeCountCanvas#附加属性增删功能"),
    sum: "ModifyEquipAttributeCountCanvas#新增一条附加属性或者丢失",
    material: PACKET55.Mystic,
    materialText: "ZhanWenKeHua_Mediator#玄晶石数量",
    start: "#开始强化",
    wait: "ZhanWenKeHua_Mediator#属性生成中",
    extra: "lucky",
    luckyLabel: "#本次操作使用       个幸运晶",
    reject: "ZhanWenKeHua_Mediator#该物品不是装备",
  },
  {
    key: "values",
    op: NUMBERS79.Values,
    code: PACKET51.Values,
    label: "#重置附加属性数值",
    bg: "ui.equip.puddingnew.ui",
    steps: () => Kn(LABELS92.green, "ModifyEquipAttributeValueCanvas#改变您装备的附加属性"),
    notes: () => Kn(LABELS92.orange, "ModifyEquipAttributeValueCanvas#幸运晶将可以提高重置"),
    sum: "ModifyEquipAttributeValueCanvas#装备合附加属性数值",
    material: PACKET55.Mystic,
    materialText: "ZhanWenKeHua_Mediator#玄晶石数量",
    start: "#开始强化",
    wait: "ZhanWenKeHua_Mediator#属性生成中",
    extra: "lucky",
    luckyLabel: "#本次操作使用       个幸运晶",
    reject: "ZhanWenKeHua_Mediator#该物品不是装备",
  },
  {
    key: "engrave",
    op: NUMBERS79.Engrave,
    code: PACKET51.Engrave,
    label: "#战纹刻画",
    bg: "ui.equip.pudding.zanwen.ui",
    steps: () =>
      Kn(LABELS92.orange, "EquipZanWenKeHuaCanvas#战纹刻画步骤") +
      Kn(LABELS92.green, "EquipZanWenKeHuaCanvas#开始刻画战纹1"),
    notes: () =>
      Kn(LABELS92.red, "EquipZanWenKeHuaCanvas#战纹刻画失败") +
      Kn(LABELS92.green, "EquipZanWenKeHuaCanvas#战纹刻画成功") +
      Kn(LABELS92.red, "EquipZanWenKeHuaCanvas#成功装备绑定"),
    sum: "EquipZanWenKeHuaCanvas#异常强大的图腾战纹",
    material: PACKET55.Totem,
    materialText: "ZhanWenKeHua_Mediator#图腾战纹",
    start: "EquipZanWenKeHuaCanvas#开始纹刻",
    wait: "ZhanWenKeHua_Mediator#战纹刻画中",
    extra: "soul",
    luckyLabel: "EquipZanWenKeHuaCanvas#是否使用镇魂符",
    reject: "ZhanWenKeHua_Mediator#该物品不是装备",
  },
];
var ForgeView = class extends WindowView9 {
  constructor(al1, al2, tabs, deps) {
    super(al1, {
      className: "eq-forge " + al2,
      title: getTextContent12("#装备炼制"),
      skin: "panel-btn",
      onClose: () => this.afterClose(),
    });
    this.tabs = tabs;
    this.deps = deps;
    this.items = deps.items;
    this.store = deps.store;
    this.tab = 0;
    this.slot = 0;
    this.itemId = 0;
    this.info = null;
    this.lucky = 1;
    this.tabBar = agG("div", "it-tabs eq-tabs");
    this.body.appendChild(this.tabBar);
    this.canvas = agG("div", "eq-canvas");
    this.body.appendChild(this.canvas);
    this.bg = agG("div", "eq-c-bg");
    this.mark = agG("div", "eq-c-mark");
    this.putBtn = agH("it-btn eq-c-put", "", "", () => this.onPut());
    this.steps = agG("div", "eq-rich eq-c-steps");
    this.notes = agG("div", "eq-rich eq-c-notes");
    this.sum = agG("div", "eq-c-sum");
    this.cost = agG("div", "eq-rich eq-c-cost");
    this.equipFace = new FaceView("eq-c-equip", this.items);
    this.matFace = new FaceView("eq-c-mat", this.items);
    this.extraFace = new FaceView("eq-c-extra", this.items);
    this.check = new CheckView("eq-c-check", (magic) => this.onCheck(magic));
    this.checkLabel = agG("span", "eq-c-check-label");
    this.count = agG("span", "eq-c-count", "0");
    this.dropBtn = agH("eq-c-drop", "", "", () => buildCUp(this.list, this.dropBtn));
    this.list = agG("div", "eq-c-list it-skin hidden");
    for (let index = 1; index <= VALUE_96; index++) {
      this.list.appendChild(agH("eq-c-list-row", String(index), "", () => this.onPickLucky(index)));
    }
    this.startBtn = agH("it-btn2 eq-c-start", "", "", () => this.onStart());
    this.canvas.append(
      this.bg,
      this.mark,
      this.putBtn,
      this.steps,
      this.notes,
      this.sum,
      this.cost,
      this.equipFace.root,
      this.matFace.root,
      this.extraFace.root,
      this.check.root,
      this.checkLabel,
      this.count,
      this.dropBtn,
      this.list,
      this.startBtn,
    );
    this.cover = getCover();
    this.root.appendChild(this.cover);
    this.items.store.onChange((al6) => {
      if (this.visible && (al6 === "bag" || al6 === "self" || al6 === "defs")) {
        this.onBagChange();
      }
    });
    this.store.onChange((al6, al7) => this.onStore(al6, al7));
    this.showTab(0);
  }
  get def() {
    return this.tabs[this.tab];
  }
  open(al1 = 0) {
    super.open();
    this.showTab(al1);
    this.items.bag.open();
  }
  afterClose() {
    this.takeOut();
    this.items.pickOnce(null);
    this.items.tooltip.hide();
  }
  showTab(max) {
    this.tab = Math.min(Math.max(max, 0), this.tabs.length - 1);
    let def = this.def;
    agJ(this.tabBar);
    this.tabs.forEach((tab, index) => {
      this.tabBar.appendChild(
        agH(
          "it-tab" + (index === this.tab ? " is-down" : ""),
          getTextContent12(tab.label),
          "",
          () => {
            if (index !== this.tab && !this.store.busy()) {
              this.showTab(index);
            }
          },
        ),
      );
    });
    this.canvas.className = "eq-canvas eq-t-" + def.key;
    this.bg.dataset.art = def.bg;
    this.mark.dataset.art = def.mark || "";
    agI(this.mark, !def.mark);
    a68(this.steps, def.steps());
    a68(this.notes, def.notes());
    this.sum.textContent = getTextContent12(def.sum);
    this.startBtn.textContent = getTextContent12(def.start);
    let al3 = def.extra === "lucky";
    agI(this.check.root, def.extra === "none");
    agI(this.checkLabel, def.extra === "none");
    agI(this.extraFace.root, def.extra === "none");
    agI(this.count, !al3);
    agI(this.dropBtn, !al3);
    agI(this.list, true);
    this.checkLabel.textContent = def.luckyLabel ? getTextContent12(def.luckyLabel) : "";
    this.takeOut();
  }
  takeOut() {
    this.slot = 0;
    this.itemId = 0;
    this.info = null;
    this.lucky = 1;
    this.check.set(this.def.extra === "soul");
    this.render();
  }
  onPut() {
    if (!this.store.busy()) {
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
    if (!(!slot || !al3)) {
      if (al3.kind !== VALUE_287) {
        this.deps.notice(getTextContent12(this.def.reject));
        return;
      }
      this.slot = equip;
      this.itemId = slot.id;
      this.info = null;
      this.store.askInfo(this.def.op, equip, slot.id);
      this.render();
    }
  }
  onBagChange() {
    if (this.slot !== 0) {
      let slot = this.items.store.slots.get(this.slot);
      if (!slot || slot.id !== this.itemId) {
        this.takeOut();
        return;
      }
    }
    this.render();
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
        info.op === this.def.op &&
        info.slot === this.slot &&
        info.itemId === this.itemId
      ) {
        this.info = info;
        this.render();
      } else {
        if (al1 === "bar" && info.op === this.def.op) {
          this.setBusy(true);
          this.deps.wait.show(getTextContent12(this.def.wait), info.ms);
        } else {
          if (al1 === "result" && info.op === this.def.op) {
            this.setBusy(false);
            this.deps.wait.hide();
            if (this.slot !== 0) {
              this.store.askInfo(this.def.op, this.slot, this.itemId);
            }
            this.render();
          }
        }
      }
    }
  }
  setBusy(busy) {
    a6g(this.cover, !busy);
  }
  onCheck(magic) {
    if (this.def.extra === "soul") {
      this.render();
      return;
    }
    if (this.slot === 0) {
      this.check.set(false);
      this.deps.notice(getTextContent12("EquipStrengthenCanvas#请先放入装备"));
      return;
    }
    if (magic && this.items.store.countOf(PACKET55.Lucky) <= 0) {
      this.check.set(false);
      this.deps.notice(getTextContent12("EquipStrengthenCanvas#没有幸运晶无法提升"));
      return;
    }
    this.lucky = 1;
    agI(this.list, true);
    this.render();
  }
  onPickLucky(index) {
    agI(this.list, true);
    let count = this.items.store.countOf(PACKET55.Lucky);
    if (count < index) {
      index = count;
      this.deps.notice(
        getTextContent12("EquipStrengthenCanvas#抱歉背包只有") +
          index +
          getTextContent12("EquipStrengthenCanvas#个幸运晶"),
      );
    }
    this.lucky = Math.max(index, 1);
    this.render();
  }
  luckyCount() {
    return this.def.extra === "lucky" && this.check.on
      ? Math.min(this.lucky, this.items.store.countOf(PACKET55.Lucky), VALUE_96)
      : 0;
  }
  render() {
    let def = this.def,
      store = this.items.store,
      slot = this.slot !== 0 ? store.slots.get(this.slot) : null;
    this.putBtn.textContent =
      this.slot !== 0 ? getTextContent12("#取出装备") : getTextContent12("#放入装备");
    this.equipFace.set(slot ? store.def(slot.id) : undefined, slot || null);
    let info = this.info,
      max = info ? info.count : 0,
      al6 = info !== null && store.countOf(def.material) >= max;
    this.matFace.setMaterial(def.material, Math.max(max, 1));
    if (def.extra === "lucky") {
      this.extraFace.setMaterial(PACKET55.Lucky, 1);
      if (store.countOf(PACKET55.Lucky) <= 0 && this.check.on) {
        this.check.set(false);
      }
      this.count.textContent = String(this.check.on ? this.luckyCount() : 1);
      this.dropBtn.disabled = !this.check.on;
    } else {
      if (def.extra === "soul") {
        this.extraFace.setMaterial(PACKET55.SoulCharm, 1);
      }
    }
    let al7 = info ? Math.min(info.rate + this.luckyCount() * VALUE_358, 100) : 0,
      price = info ? info.cost : 0,
      textContent =
        this.slot === 0
          ? getTextContent12("#请先放入装备")
          : getTextContent12(def.materialText, [al6 ? LABELS92.green : LABELS92.red, max]),
      joined = "";
    if (def.op === NUMBERS79.Innate) {
      joined +=
        getTextContent12("EquipInnateAttributeStrengCanvas#4") + (info ? info.extra : 0) + "%<br>";
    }
    joined +=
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
      al7 +
      "%";
    a68(this.cost, joined);
    let alb = info !== null && info.rate === 0 && info.cost === 0 && info.count === 0;
    this.startBtn.disabled = !(slot && info && al6 && !alb);
  }
  onStart() {
    let def = this.def,
      store = this.items.store,
      slot = this.slot !== 0 ? store.slots.get(this.slot) : null;
    if (!slot || !this.info || this.store.busy()) {
      return;
    }
    if (this.info.cost > store.copper) {
      this.deps.notice(getTextContent12("#铜币不足"));
      return;
    }
    if (def.extra === "soul" && !this.check.on) {
      this.deps.notice(getTextContent12("ZanWenKeHuaTipCanvas#放入镇魂符").replace(/<[^>]*>/g, ""));
      return;
    }
    let onOk = () => {
      if (def.op === NUMBERS79.Innate) {
        this.store.innate(this.slot, this.itemId);
      } else {
        this.store.start(
          def.code,
          this.slot,
          this.itemId,
          def.extra === "soul" ? 1 : this.luckyCount(),
        );
      }
    };
    if (!slot.bind && def.op !== NUMBERS79.Innate) {
      this.items.prompt.confirm({
        title: getTextContent12(def.label),
        text: getTextContent12("EquipStrengthen#绑定提示").replace(/<[^>]*>/g, ""),
        wide: true,
        onOk: onOk,
      });
      return;
    }
    onOk();
  }
};
export { $st, ForgeView, LABELS32, tabs, tabs2 };
