import "./1-position.js";
import {
  d as THAO_XA_LOI_TRUOC_KHI_HUY,
  f as o,
  g as r,
  i as s,
  j as t,
  k as A,
  l as E,
} from "../item-store.js";
import { a as LABELS, g as O, j as a1 } from "../item-descriptions.js";
import {
  B as a2,
  O as VALUE_42,
  a as LABELS2,
  t as VALUE_22,
} from "../../equipment/equipment-attributes.js";
import { t as getTouch } from "../../ui-kit/window-placement.js";
import {
  ID_1018,
  ID_113601,
  ID_113701,
  ID_113801,
  NUMBERS,
  NUMBERS10,
  NUMBERS11,
  NUMBERS12,
  NUMBERS13,
  NUMBERS14,
  NUMBERS15,
  NUMBERS16,
  NUMBERS17,
  NUMBERS18,
  NUMBERS19,
  NUMBERS2,
  NUMBERS20,
  NUMBERS21,
  NUMBERS22,
  NUMBERS23,
  NUMBERS24,
  NUMBERS25,
  NUMBERS26,
  NUMBERS27,
  NUMBERS3,
  NUMBERS4,
  NUMBERS5,
  NUMBERS6,
  NUMBERS7,
  NUMBERS8,
  NUMBERS9,
  POSITION_14,
  POSITION_2704,
  R,
  VALUE_119101,
  VALUE_119102,
  VALUE_119201,
  VALUE_119301,
  VALUE_119302,
  VALUE_119401,
  VALUE_17,
  VALUE_18,
  VALUE_309406,
  VALUE_309407,
  VALUE_372235,
  VALUE_372236,
  VALUE_52,
  f,
  f0,
} from "./1-position.js";
var L0 = Object.freeze([3838]);
var NUMBERS28 = Object.freeze([
  308974, 308975, 308976, 308977, 308978, 308979, 308980, 308981, 371923, 371924,
]);
var VALUE_1 = 1;
var VALUE_9 = 9;
var VALUE_19 = 19;
var m0 = Object.freeze([728005]);
var VALUE_12 = 1;
var VALUE_2 = 2;
var VALUE_4 = 4;
var VALUE_8 = 8;
var VALUE_16 = 16;
var VALUE_32 = 32;
var VALUE_64 = 64;
var VALUE_128 = 128;
var VALUE_256 = 256;
var VALUE_512 = 512;
var VALUE_1024 = 1024;
var VALUE_2048 = 2048;
var Z = Object.freeze({
  USE: LABELS2["使用"],
  USE2: LABELS2["佩戴"],
  USE3: LABELS2["坐骑佩戴"],
  UNLOAD: LABELS2["卸下"],
  DESTROY: LABELS2["销毁"],
  SPLIT: LABELS2["拆分"],
  MOVE: LABELS2["移动"],
  USE_MULTIPLE: "Dùng nhiều",
  MOVE_TO_CHAT: LABELS2["发到聊天框"],
  ADD_STONE: LABELS2["宝石镶嵌"],
  SYNTHESIS_STONE: LABELS2["合成"],
  ADD_SHELIZI: LABELS2["镶嵌舍利子"],
  KAI_GUANG: LABELS2["虎翼开光"],
  LING_HUA: LABELS2["虎翼灵化"],
  XI_LIAN: LABELS2["虎翼洗炼"],
  LONGYIN_KAI_GUANG: LABELS2["龙吟开光"],
  KUAISU_SHEGNJIE: LABELS2["装备升阶"],
  SELECT_EQUIP: LABELS2["切换武器外观"],
  YN_SELECT_SBTR_EQUIP: LABELS2["切换装备"],
  ZHUANGBEI_JI_HUO: LABELS2["激活"],
  HUSHEN_XI_LIAN: LABELS2["护身符洗炼"],
  CHUANSHUO_XI_LIAN: LABELS2["传说洗炼"],
  ZHUANGBEI_YANGCHENG: LABELS2["装备养成"],
  XUNZHANG_DUANZAO: LABELS2["强化"],
  ZUOQI_DAZAO: LABELS2["打造"],
  MENU_XIANGQIAN: LABELS2["镶嵌"],
  MENU_XUNZHANGXIANGQIAN: LABELS2["勋章镶嵌"],
  SHISHIKAIFENG: LABELS2["史诗开封"],
  TISHENGPINZHI: LABELS2["提升品质"],
  SHENGDAN_XUNZHANG_SHENGJI: LABELS2["升级1"],
  XUNZHANG_XILIAN: LABELS2["勋章洗练1"],
  DUOXUAN_QIANGHUA: LABELS2["多选强化"],
  SHENQI_JINHUA: LABELS2["进化"],
  TIANSHANGZHIHUN_SHENGJIE: LABELS2["升星"],
  YNAOJIAN_ZHIZAO: LABELS2["制造"],
  YNFENJIE: LABELS2["分解"],
  WUFANGQIANGHUA: LABELS2["武防强化"],
  YN_DUANLIAN: LABELS2["锻炼"],
});
var KIND_6 = 6;
var KIND_11 = 11;
var KIND_13 = 13;
var KIND_50 = 50;
var v0 = [
  [723238, 723238],
  [728726, 728735],
  [728736, 728745],
  [728762, 728771],
  [728772, 728781],
  [728939, 728948],
  [729046, 729055],
  [729056, 729065],
];
var VALUE_723238 = 723238;
var NUMBERS29 = [727217, 725550, 40771, 40772, 40773, 40774, 40775];
var NUMBERS30 = [350251, 350271];
var VALUE_370171 = 370171;
var VALUE_3537 = 3537;
function n2(position) {
  return position >= NUMBERS12[0] && position <= NUMBERS12[1];
}
function S(def) {
  return def.stack !== 1;
}
function o2(def) {
  if (
    def.position === POSITION_2704 ||
    def.id === ID_113601 ||
    def.id === ID_113701 ||
    def.id === ID_113801 ||
    NUMBERS13.includes(def.position)
  ) {
    return 0;
  }
  let menu = def.menu || 0;
  return menu & VALUE_1024 ? 1 : menu & VALUE_2048 ? 2 : 0;
}
function N2(def, a8) {
  let list = ["USE3", "MOVE", "DESTROY", "MOVE_TO_CHAT"];
  if (a8 === 1) {
    list.push("ADD_SHELIZI");
  } else {
    if (a8 === 2) {
      list.push("ADD_STONE");
    }
  }
  if (NUMBERS15.includes(def.position)) {
    if (def.id >= NUMBERS16[0] && def.id <= NUMBERS16[1]) {
      list.push("XUNZHANG_DUANZAO");
    } else {
      if (!NUMBERS17.includes(def.id)) {
        list.push(NUMBERS18.includes(def.id) ? "TIANSHANGZHIHUN_SHENGJIE" : "ZUOQI_DAZAO");
      }
    }
  }
  if ((def.menu || 0) & VALUE_2) {
    list.push("SHENGDAN_XUNZHANG_SHENGJI");
  }
  return list;
}
function _2(def) {
  let { id, position } = def,
    menu = def.menu || 0,
    grade = def.grade || 0,
    ac = NUMBERS.includes(id) ? ["MOVE", "MOVE_TO_CHAT"] : ["USE2", "MOVE", "MOVE_TO_CHAT"];
  if (!NUMBERS14.includes(position)) {
    ac.push("DESTROY");
  }
  if (id === ID_113601 || id === ID_113701) {
    ac.push("ADD_STONE", "HUSHEN_XI_LIAN");
  }
  if (id === ID_113601) {
    ac.push("CHUANSHUO_XI_LIAN");
  }
  if (id === ID_113801) {
    ac.push("HUSHEN_XI_LIAN");
  }
  if (NUMBERS7.includes(id) || NUMBERS10.includes(id)) {
    ac.push("YNAOJIAN_ZHIZAO");
  }
  if (NUMBERS8.includes(position) && !NUMBERS9.includes(id)) {
    ac.push("YNAOJIAN_ZHIZAO");
  }
  if (NUMBERS11.includes(id)) {
    ac.push("SHISHIKAIFENG");
  }
  if (id === VALUE_119201) {
    ac.push("KAI_GUANG", "LING_HUA", "XI_LIAN", "ADD_STONE", "SHISHIKAIFENG");
  }
  if (id === VALUE_119401) {
    ac.push("LING_HUA", "XI_LIAN", "ADD_STONE", "SHISHIKAIFENG");
  }
  if (id === VALUE_372235 || id === VALUE_372236) {
    ac.push("ADD_STONE");
  }
  if (menu & VALUE_2 && id !== VALUE_370171) {
    ac.push("SHENGDAN_XUNZHANG_SHENGJI");
  }
  if (menu & VALUE_4) {
    ac.push("MENU_XUNZHANGXIANGQIAN");
  }
  if (menu & VALUE_8) {
    ac.push("MENU_XIANGQIAN");
  }
  if (menu & VALUE_256) {
    ac.push("SHISHIKAIFENG");
  }
  if (R.includes(id)) {
    ac.push("YN_DUANLIAN");
  }
  if (NUMBERS23.includes(position)) {
    ac.push("WUFANGQIANGHUA");
  }
  if (menu & VALUE_16) {
    ac.push("XUNZHANG_DUANZAO");
  }
  if (menu & VALUE_32) {
    ac.push("XUNZHANG_XILIAN");
  }
  if (menu & VALUE_64) {
    ac.push("DUOXUAN_QIANGHUA");
  }
  if (menu & VALUE_128) {
    ac.push("SHENQI_JINHUA");
  }
  if (id === VALUE_119101) {
    ac.push("LONGYIN_KAI_GUANG", "ADD_STONE", "SHISHIKAIFENG");
  }
  if (id === VALUE_119102) {
    ac.push("ADD_STONE", "SHISHIKAIFENG");
  }
  if (id === VALUE_119301 || id === VALUE_119302 || id === VALUE_309406 || id === VALUE_309407) {
    ac.push("SHISHIKAIFENG");
  }
  if (NUMBERS24.includes(position) && grade <= VALUE_1) {
    ac.push("XUNZHANG_DUANZAO");
  }
  if (NUMBERS25.includes(position) && grade <= VALUE_1) {
    ac.push("XUNZHANG_DUANZAO");
  }
  if (NUMBERS26.includes(position) && grade <= VALUE_9) {
    ac.push("XUNZHANG_DUANZAO");
  }
  if (
    NUMBERS27.includes(position) &&
    !NUMBERS21.includes(id) &&
    grade <= VALUE_19 &&
    !m0.includes(id)
  ) {
    ac.push("XUNZHANG_DUANZAO");
  }
  if (f0.includes(id)) {
    ac.push("XUNZHANG_DUANZAO");
  }
  if (NUMBERS19.includes(id)) {
    ac.push("TIANSHANGZHIHUN_SHENGJIE");
  }
  if (
    !ac.includes("ADD_STONE") &&
    NUMBERS13.includes(position) &&
    position !== 59 &&
    position !== 52 &&
    position !== 54 &&
    !NUMBERS22.includes(position)
  ) {
    ac.push("ADD_STONE");
  }
  if (NUMBERS3.includes(id)) {
    ac.push("ZHUANGBEI_JI_HUO");
  }
  return ac;
}
function r2(def) {
  let { id, position } = def,
    menu = def.menu || 0,
    ab = NUMBERS4.includes(id) || NUMBERS5.includes(id) || f.includes(id),
    ac = NUMBERS6.includes(id),
    list = ["USE2", "MOVE", "MOVE_TO_CHAT"];
  if (menu & VALUE_8) {
    list.push("MENU_XIANGQIAN");
  } else {
    if (!ab && !ac && !NUMBERS22.includes(position)) {
      list.push("ADD_STONE");
    }
  }
  if (menu & VALUE_256) {
    list.push("SHISHIKAIFENG");
  }
  if (menu & VALUE_2) {
    list.push("SHENGDAN_XUNZHANG_SHENGJI");
  }
  list.push(menu & VALUE_4 ? "MENU_XUNZHANGXIANGQIAN" : "DESTROY");
  if (R.includes(id)) {
    list.push("YN_DUANLIAN");
  }
  if (NUMBERS23.includes(position)) {
    list.push("WUFANGQIANGHUA");
  }
  if (menu & VALUE_16) {
    list.push("XUNZHANG_DUANZAO");
  }
  if (menu & VALUE_32) {
    list.push("XUNZHANG_XILIAN");
  }
  if (menu & VALUE_64) {
    list.push("DUOXUAN_QIANGHUA");
  }
  if (menu & VALUE_128) {
    list.push("SHENQI_JINHUA");
  }
  for (let ae of [NUMBERS4, NUMBERS5, f, NUMBERS6]) {
    if (ae.includes(id)) {
      list.push("MENU_XIANGQIAN");
    }
  }
  if (id === VALUE_119201) {
    list.push("KAI_GUANG", "LING_HUA", "XI_LIAN", "ZHUANGBEI_JI_HUO", "SHISHIKAIFENG");
  } else {
    if (id === VALUE_119401) {
      list.push("LING_HUA", "XI_LIAN", "ZHUANGBEI_JI_HUO", "SHISHIKAIFENG");
    }
  }
  return list;
}
function I2(def) {
  let position = def.position,
    a9 = o2(def),
    list;
  if (n2(position)) {
    list = N2(def, a9);
  } else {
    if (a9 === 0) {
      list = _2(def);
    } else {
      if (a9 === 1) {
        list = ["USE2", "MOVE", "DESTROY", "MOVE_TO_CHAT", "ADD_SHELIZI"];
      } else {
        list = r2(def);
      }
    }
  }
  let ab = (position >= 1 && position <= 12) || (position > 20 && position < 25);
  if (def.limitGrade === 100 && def.party !== 5 && def.party !== 6 && ab) {
    list.push("KUAISU_SHEGNJIE");
  }
  if ((def.menu || 0) & VALUE_512) {
    list.push("YNFENJIE");
  }
  let grade = def.grade || 0;
  if (
    (position <= 12 ||
      (position > 20 && position < 25) ||
      position === VALUE_3537 ||
      L0.includes(position)) &&
    (grade === 8 || grade === 9)
  ) {
    list.push("ZHUANGBEI_YANGCHENG");
  }
  if (NUMBERS30.includes(def.id)) {
    list.push("SPLIT");
  }
  return list;
}
function D(def) {
  return def.flags & VALUE_42 ? ["USE", "USE_MULTIPLE"] : ["USE"];
}
function K0(def) {
  let id = def.id;
  if (def.kind === VALUE_22) {
    return I2(def);
  }
  if (def.kind === KIND_6) {
    let list = [...D(def), "MOVE", "DESTROY", "MOVE_TO_CHAT"];
    if (S(def) && id !== VALUE_723238) {
      list.push("SPLIT");
    }
    if (!v0.some(([first, second]) => id >= first && id <= second)) {
      list.push("SYNTHESIS_STONE");
    }
    return list;
  }
  if (def.kind === KIND_50) {
    return [
      ...D(def),
      "MOVE",
      ...(S(def) ? ["SPLIT"] : []),
      "DESTROY",
      "MOVE_TO_CHAT",
      "TISHENGPINZHI",
    ];
  }
  if (def.kind === KIND_11) {
    return [...D(def), "MOVE", ...(S(def) ? ["SPLIT"] : []), "DESTROY", "MOVE_TO_CHAT"];
  }
  if (def.kind === KIND_13 && NUMBERS20.includes(id)) {
    return [...D(def), "MOVE", "DESTROY", "MOVE_TO_CHAT", "XUNZHANG_DUANZAO"];
  }
  let a9 = S(def)
    ? ["MOVE", "SPLIT", "DESTROY", "MOVE_TO_CHAT"]
    : ["MOVE", "DESTROY", "MOVE_TO_CHAT"];
  return NUMBERS2.includes(id) && !(S(def) && NUMBERS29.includes(id)) ? a9 : [...D(def), ...a9];
}
function k0(def, weaponLookSlotCount = 0) {
  if (def.kind !== VALUE_22) {
    return [];
  }
  let a9 = def.position === POSITION_14 && NUMBERS28.includes(def.id);
  return [POSITION_14, VALUE_17, VALUE_18, VALUE_52].includes(def.position) &&
    weaponLookSlotCount > 1
    ? a9
      ? ["SELECT_EQUIP", "MOVE_TO_CHAT"]
      : ["SELECT_EQUIP", "UNLOAD", "MOVE_TO_CHAT"]
    : a9
      ? ["MOVE_TO_CHAT"]
      : ["UNLOAD", "MOVE_TO_CHAT"];
}
function D2(def) {
  if (def.kind === VALUE_22) {
    return ["USE2", "MOVE", "DESTROY"];
  }
  let a8 = S(def) ? ["MOVE", "SPLIT", "DESTROY"] : ["MOVE", "DESTROY"];
  return NUMBERS2.includes(def.id) ? a8 : ["USE", ...a8];
}
function C(a7, record, entries, aa) {
  let entries2 = entries.slice(),
    list = [];
  for (let key of a7) {
    let label = Z[key],
      index = entries2.findIndex((entry) => entry.replace === true && entry.key === key);
    if (index >= 0) {
      list.push({ key: key, label: label, action: entries2[index].action });
      entries2.splice(index, 1);
      continue;
    }
    if (record[key]) {
      list.push({ key: key, label: label, action: record[key] });
      continue;
    }
    let index2 = entries2.findIndex((entry) => entry.key === key);
    if (index2 < 0) {
      index2 = entries2.findIndex((entry) => !entry.key && entry.label === label);
    }
    if (index2 >= 0) {
      list.push({ key: key, label: label, action: entries2[index2].action });
      entries2.splice(index2, 1);
    } else {
      list.push({ key: key, label: label, action: () => aa(key) });
    }
  }
  for (let entry of entries2) {
    if (!entry.key) {
      list.push({ key: "", label: entry.label, action: entry.action });
    }
  }
  return list;
}
var VALUE_500 = 500;
var A2 = "Hệ thống chưa hỗ trợ tính năng này!";
var CAC_VIEN_KHAM_SE_MAT_THEO_MON = "Các viên khảm sẽ mất theo món.";
var V0 = "Ô vừa đổi món, thử lại sau giây lát";
var c2 = (count) => String(Math.floor(count)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
var ItemActions = class {
  constructor(store, a8) {
    this.store = store;
    this.ui = a8;
    this.dcUntil = 0;
  }
  now() {
    return this.ui.now ? this.ui.now() : Date.now();
  }
  notice(a7) {
    if (this.ui.notice) {
      this.ui.notice(a7);
    }
  }
  unfit(def) {
    return !O(def, this.store.level, this.store.sex, this.store.party);
  }
  describe(slot) {
    let store = this.store,
      slot2 = store.slots.get(slot),
      aa = slot2 ? store.def(slot2.id) : undefined;
    return !slot2 || !aa ? null : this.describeInst(slot2, E(slot) ? "body" : "bag");
  }
  describeInst(slot, where) {
    let store = this.store,
      def = store.def(slot.id);
    return def
      ? a1(def, slot, {
          level: store.level,
          sex: store.sex,
          party: store.party,
          desc: store.desc(slot.id),
          where: where,
          shopOpen: !!store.shop,
          owner: this.ui.selfName ? this.ui.selfName() : "",
          nameOf: (ab) => store.nameOf(ab),
          iconOf: (ab) => store.iconOf(ab),
        })
      : null;
  }
  describeWorn(slot) {
    let slot2 = this.store.slots.get(slot),
      slot3 = slot2 && this.ui.wornFor ? this.ui.wornFor(slot2) : null;
    return slot3 ? this.describeInst(slot3, "body") : null;
  }
  at(slot) {
    let slot2 = this.store.slots.get(slot),
      def = slot2 ? this.store.def(slot2.id) : undefined;
    return slot2 && def ? { it: slot2, def: def } : null;
  }
  askUseMultiple(slot) {
    let a8 = this.at(slot);
    if (a8) {
      this.ui.prompt.ask({
        title: Z.USE_MULTIPLE,
        text: a8.def.name,
        max: a8.it.count,
        value: 1,
        onOk: (a9) => this.store.use(slot, a9),
      });
    }
  }
  askSplit(slot, slot2 = null) {
    let a9 = slot2 || this.store.slots.get(slot);
    if (!a9) {
      return;
    }
    let aa = Math.max(1, a9.count - 1);
    this.ui.prompt.ask({
      title: LABELS2["ItemSplitPanel#物品拆分"],
      text: LABELS2["ItemSplitPanel#物品拆分数量"],
      max: aa,
      value: aa,
      stepMax: aa - 1,
      onOk: (ab) => this.store.split(slot, ab),
    });
  }
  askDestroy(slot, a8 = null) {
    let a9 = a8 || this.at(slot);
    if (!a9) {
      return;
    }
    let { it: inst, def } = a9;
    if (this.store.touchedRecently(slot)) {
      this.notice(V0);
      return;
    }
    if (s(inst)) {
      if (this.ui.destroyTip) {
        this.ui.destroyTip.show(a2(inst) && !r(inst) ? o : A(inst, THAO_XA_LOI_TRUOC_KHI_HUY));
      }
      return;
    }
    let ac = t(inst);
    if (ac || (def.menu || 0) & VALUE_12) {
      this.ui.prompt.confirm({
        title: LABELS2["ItemDestroyPanel#物品摧毁"],
        text: "Hủy " + c2(inst.count) + "\x20" + def.name + "?",
        modal: true,
        swap: true,
        enterKey: true,
        item: { name: def.name, color: LABELS[inst.quality] || LABELS[1], def: def, inst: inst },
        info: ac ? CAC_VIEN_KHAM_SE_MAT_THEO_MON : undefined,
        onOk: () => {
          let inst2 = a8 ? inst : this.at(slot) && this.at(slot).it;
          if (!inst2 || inst2.id !== inst.id || this.store.touchedRecently(slot)) {
            this.notice(V0);
            return;
          }
          this.store.destroy(slot);
        },
      });
    } else {
      this.store.destroy(slot);
    }
  }
  useOne(slot) {
    let a8 = this.at(slot);
    if (a8 && a8.it.id === ID_1018 && this.ui.alert) {
      this.ui.alert(LABELS2["确定使用打磨石？"], () => this.store.use(slot, 1));
      return;
    }
    let bus = this.store.bus;
    if (a8 && bus && typeof bus.emit == "function") {
      let record = {
        slot: slot,
        inst: a8.it,
        def: a8.def,
        handled: false,
        confirm: (ab) => {
          if (this.ui.alert) {
            this.ui.alert(ab, () => this.store.use(slot, 1));
          } else {
            this.store.use(slot, 1);
          }
        },
      };
      bus.emit("item:use", record);
      if (record.handled) {
        return;
      }
    }
    this.store.use(slot, 1);
  }
  menuEntries(slot) {
    let store = this.store,
      a9 = this.at(slot);
    if (!a9) {
      return [];
    }
    let aa = () => this.notice(A2),
      moveToChat = () => (this.ui.toChat ? this.ui.toChat(slot) : aa());
    if (E(slot)) {
      let record = {
        UNLOAD: () => store.unequip(slot),
        MOVE_TO_CHAT: moveToChat,
        SELECT_EQUIP: () => (this.ui.selectWeapon ? this.ui.selectWeapon() : aa()),
      };
      return C(k0(a9.def, store.weaponLookSlots().length), record, [], aa);
    }
    let entries = [];
    if (this.ui.extendMenu) {
      this.ui.extendMenu(slot, entries);
    }
    let record = {
      USE: () => this.useOne(slot),
      USE2: () => store.equip(slot),
      USE3: () => store.equipMount(slot),
      USE_MULTIPLE: () => this.askUseMultiple(slot),
      MOVE: () => (this.ui.move ? this.ui.move.start(slot) : aa()),
      DESTROY: () => this.askDestroy(slot),
      SPLIT: () => this.askSplit(slot),
      MOVE_TO_CHAT: moveToChat,
    };
    return C(K0(a9.def), record, entries, aa);
  }
  dropOn(slot, slot2) {
    let store = this.store;
    if (!(slot === slot2 || !store.slots.has(slot))) {
      if (E(slot)) {
        if (!E(slot2)) {
          store.unequip(slot, slot2);
        }
      } else {
        if (E(slot2)) {
          store.equip(slot);
        } else {
          store.move(slot, slot2);
        }
      }
    }
  }
  press(slot, a8, a9, anchor = null) {
    let ab = this.ui,
      now = this.now();
    ab.tooltip.hide();
    if (now < this.dcUntil) {
      ab.menu.hide();
      if (ab.tooltip.hideNow) {
        ab.tooltip.hideNow();
      }
      this.doubleClick(slot);
      return;
    }
    this.dcUntil = now + VALUE_500;
    let ad = this.at(slot);
    if (anchor && ad && getTouch()) {
      ab.menu.hide();
      ab.tooltip.show(ad.it.id, () => this.describe(slot), a8, a9, {
        anchor: anchor,
        compare: () => this.describeWorn(slot),
        actions: this.menuEntries(slot),
      });
      return;
    }
    ab.menu.show(a8, a9, this.menuEntries(slot));
  }
  doubleClick(slot) {
    let a8 = this.at(slot);
    if (a8) {
      if (this.store.cooldownLeft(a8.it.id, this.now()) > 0) {
        this.notice(LABELS2["该道具处于冷却时间内"]);
        return;
      }
      if (!NUMBERS2.includes(a8.it.id)) {
        if (a8.def.kind !== VALUE_22) {
          this.useOne(slot);
          return;
        }
        this.store.activate(slot);
      }
    }
  }
  bind(a7) {
    let root = a7.root,
      a9 = this.ui,
      store = this.store,
      ab = (event) => {
        let slot = store.slots.get(a7.slot);
        if (slot) {
          a9.tooltip.show(slot.id, () => this.describe(a7.slot), event.clientX, event.clientY, {
            anchor: root,
            compare: () => this.describeWorn(a7.slot),
          });
        }
      };
    root.addEventListener("click", (event) => {
      let ad = store.slots.has(a7.slot),
        once = a9.pickOnce ? a9.pickOnce() : null;
      if (once) {
        if (!E(a7.slot) && ad) {
          a9.tooltip.hide();
          once(a7.slot);
        }
        return;
      }
      if (a9.pick && !E(a7.slot) && ad && a9.pick(a7.slot)) {
        a9.tooltip.hide();
        return;
      }
      if (a9.sellMode()) {
        if (!E(a7.slot) && ad) {
          a9.tooltip.hide();
          a9.sell(a7.slot);
        }
        return;
      }
      let af = a9.move ? a9.move.from() : 0;
      if (af !== 0) {
        a9.move.end();
        a9.tooltip.hide();
        this.dropOn(af, a7.slot);
        return;
      }
      if (ad) {
        this.press(a7.slot, event.clientX, event.clientY, root);
      }
    });
    root.addEventListener("contextmenu", (event) => {
      event.preventDefault();
      if (event.pointerType === "touch") {
        a9.menu.hide();
        ab(event);
        return;
      }
      if (!(a9.sellMode() || (a9.pickOnce && a9.pickOnce()) || (a9.move && a9.move.from() !== 0))) {
        a9.tooltip.hide();
        a9.menu.show(event.clientX, event.clientY, this.menuEntries(a7.slot));
      }
    });
    root.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "touch" && a9.drag.from === 0 && !a9.menu.visible) {
        ab(event);
      }
    });
    root.addEventListener("pointermove", (event) => a9.tooltip.move(event.clientX, event.clientY));
    root.addEventListener("pointerleave", () => a9.tooltip.hide());
    root.addEventListener("dragstart", (event) => {
      if (!store.slots.has(a7.slot)) {
        event.preventDefault();
        return;
      }
      a9.drag.from = a7.slot;
      a9.tooltip.hide();
      a9.menu.hide();
      if (event.dataTransfer) {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", "vlcm-item:" + a7.slot);
      }
    });
    root.addEventListener("dragend", () => {
      a9.drag.from = 0;
    });
    root.addEventListener("dragover", (event) => {
      if (a9.drag.from !== 0) {
        event.preventDefault();
      }
    });
    root.addEventListener("drop", (event) => {
      event.preventDefault();
      let from = a9.drag.from;
      a9.drag.from = 0;
      if (from !== 0) {
        this.dropOn(from, a7.slot);
      }
    });
  }
};
export { C, D2, ItemActions, VALUE_500, Z };
