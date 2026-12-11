import "./072-synth-view.js";
import { c as pu, d as pZ } from "../guild/siege-tax.js";
import {
  a as PACKET51,
  b as PACKET52,
  c as PACKET53,
  d as PACKET54,
  p as PACKET55,
  v as VALUE_174,
  w as VALUE_288,
  x as VALUE_289,
  y as VALUE_752,
  z as VALUE_175,
} from "../equipment/equipment-packets.js";
import {
  a as LABELS92,
  c as getTextContent12,
  e as a68,
  f as buildRich2,
  g as FaceView,
  h as CheckView,
  k as getTextContent13,
} from "../equipment/upgrade-progress.js";
import { a as WindowView9 } from "../items/bag-window.js";
import { c as readRecord181 } from "../items/item-store.js";
import { a as agG, b as agH, c as agI } from "../ui-kit/item-icon.js";
import { I as aiH } from "../core/core-packets.js";
var RepairView = class extends WindowView9 {
  constructor(al1, deps) {
    super(al1, { className: "eq-repair", title: getTextContent12("#装备修理"), skin: "panel-btn" });
    this.store = deps.store;
    this.npcId = 0;
    let body = this.body;
    body.appendChild(agG("div", "eq-rp-bg"));
    body.appendChild(
      buildRich2(
        "eq-rp-all",
        "<font color='" +
          LABELS92.white +
          "\x27>" +
          getTextContent12("#我将修理您身上和坐骑上的全部装备") +
          "<br>" +
          getTextContent12("#有不需要现在修理的装备，请提前脱下") +
          "</font>",
      ),
    );
    body.appendChild(
      buildRich2(
        "eq-rp-normal-note",
        "<font color='" +
          LABELS92.orange +
          "\x27>" +
          getTextContent12("#普通修理采用的工艺简便，费用低廉") +
          "<br>" +
          getTextContent12("#但修理后有可能减少装备的耐久度上限") +
          "</font>",
      ),
    );
    body.appendChild(
      agG("span", "eq-rp-label eq-rp-normal-label", getTextContent12("#普修价格：")),
    );
    body.appendChild(agG("span", "eq-rp-coin eq-rp-normal-coin"));
    this.normal = agG("span", "eq-rp-price eq-rp-normal-price", "0");
    body.appendChild(this.normal);
    this.taxTips = [
      agG("span", "eq-rp-tax eq-rp-normal-tax", getTextContent12("#城主税收")),
      agG("span", "eq-rp-tax eq-rp-special-tax", getTextContent12("#城主税收")),
    ];
    body.appendChild(this.taxTips[0]);
    body.appendChild(
      agG(
        "span",
        "eq-rp-special-note",
        getTextContent12("#特殊修理费用较贵，但不会减少耐久度上限"),
      ),
    );
    body.appendChild(
      agG("span", "eq-rp-label eq-rp-special-label", getTextContent12("#特修价格：")),
    );
    body.appendChild(agG("span", "eq-rp-coin eq-rp-special-coin"));
    this.special = agG("span", "eq-rp-price eq-rp-special-price", "0");
    body.appendChild(this.special);
    body.appendChild(this.taxTips[1]);
    body.appendChild(agG("span", "eq-rp-ask", getTextContent12("#请问您需要哪种修理方式？")));
    body.appendChild(
      agH("it-btn2 eq-rp-btn-normal", getTextContent12("#普通修理"), "", () =>
        this.store.repair(VALUE_174, this.npcId),
      ),
    );
    body.appendChild(
      agH("it-btn2 eq-rp-btn-special", getTextContent12("#特殊修理"), "", () =>
        this.store.repair(VALUE_288, this.npcId),
      ),
    );
    this.store.onChange((al4, al5) => {
      if (al4 === "repairInfo") {
        this.showPrice(al5.normal, al5.special);
      } else {
        if (al4 === "repairDone" || al4 === "reset") {
          this.close();
        }
      }
    });
  }
  showPrice(normal, special) {
    let al3 = pu();
    for (let [first, price] of [
      [this.normal, normal],
      [this.special, special],
    ]) {
      if (al3) {
        a68(
          first,
          getTextContent13(price) +
            "<font color='" +
            LABELS92.yellow +
            "'>+" +
            getTextContent13(pZ(price)) +
            "</font>",
        );
      } else {
        first.textContent = getTextContent13(price);
      }
    }
    for (let taxTip of this.taxTips) {
      agI(taxTip, !al3);
    }
  }
  openAt(npcId) {
    this.npcId = npcId;
    this.normal.textContent = "0";
    this.special.textContent = "0";
    for (let taxTip of this.taxTips) {
      agI(taxTip, !pu());
    }
    this.open();
    this.store.repairInfo(npcId);
  }
};
var AscendView = class extends WindowView9 {
  constructor(al1, deps) {
    super(al1, {
      className: "eq-ascend",
      title: getTextContent12("#快速升阶"),
      skin: "panel-btn",
      onClose: () => this.reset(),
    });
    this.deps = deps;
    this.items = deps.items;
    this.store = deps.store;
    this.slot = 0;
    this.itemId = 0;
    this.reward = 0;
    this.material = 0;
    this.lastPercent = -1;
    this.preview = null;
    let body = this.body;
    body.appendChild(agG("div", "eq-as-top it-skin"));
    body.appendChild(agG("div", "eq-as-mid it-skin"));
    body.appendChild(
      buildRich2(
        "eq-as-intro",
        "<font color='" +
          LABELS92.green +
          "\x27>" +
          getTextContent12("#将装备由级快速提升至级。") +
          "<br></font><font color='" +
          LABELS92.green +
          "\x27>" +
          getTextContent12("#使用") +
          "</font><font color='" +
          LABELS92.yellow +
          "\x27>" +
          getTextContent12("#上古玄铁") +
          "</font><font color='" +
          LABELS92.green +
          "\x27>" +
          getTextContent12("#可以提升装备进阶度。") +
          "<br>" +
          getTextContent12("#当进阶度为时，装备由原先的级提升至级。") +
          "<br></font><font color='" +
          LABELS92.yellow +
          "\x27>" +
          getTextContent12("#当装备进度时") +
          "，" +
          getTextContent12("#使用活动道具") +
          "</font><font color='" +
          LABELS92.red +
          "\x27>" +
          getTextContent12("#神锻玄铁") +
          "</font><font color='" +
          LABELS92.yellow +
          "'><br>" +
          getTextContent12("#可以以极为优惠的价格直接提升至级") +
          "</font>",
      ),
    );
    body.appendChild(agG("span", "eq-as-label eq-as-from", getTextContent12("#原始装备：")));
    body.appendChild(agG("span", "eq-as-label eq-as-to", getTextContent12("#目标装备：")));
    this.progress = agG("span", "eq-as-progress");
    body.appendChild(this.progress);
    body.appendChild(agG("span", "eq-as-label eq-as-pick", getTextContent12("#升级材料选择：")));
    for (let al4 of ["eq-as-slot1", "eq-as-slot2", "eq-as-slot3", "eq-as-slot4"]) {
      body.appendChild(agG("div", "eq-as-slot " + al4));
    }
    this.equipFace = new FaceView("eq-as-f1", this.items);
    this.nextFace = new FaceView("eq-as-f2", this.items);
    this.ironFace = new FaceView("eq-as-f3", this.items);
    this.divineFace = new FaceView("eq-as-f4", this.items);
    this.check1 = new CheckView("eq-as-check1", (al5) =>
      this.choose(al5 ? PACKET55.AncientIron : 0),
    );
    this.check2 = new CheckView("eq-as-check2", (al5) =>
      this.choose(al5 ? PACKET55.DivineIron : 0),
    );
    this.okBtn = agH("it-btn2 eq-as-ok", getTextContent12("#确定"), "", () => this.onStart());
    body.append(
      this.equipFace.root,
      this.nextFace.root,
      this.ironFace.root,
      this.divineFace.root,
      this.check1.root,
      this.check2.root,
      this.okBtn,
      agH("it-btn2 eq-as-cancel", getTextContent12("#取消"), "", () => this.close()),
    );
    this.items.store.onChange((al5) => {
      if (this.visible && (al5 === "bag" || al5 === "defs")) {
        this.renderFaces();
      }
    });
    this.store.onChange((al5, al6) => {
      if (al5 === "reset") {
        this.close();
      } else {
        if (al5 === "ascendInfo" && al6.slot === this.slot && al6.itemId === this.itemId) {
          this.reward = al6.reward;
          this.progress.textContent = getTextContent12("#阶段进度：") + al6.percent + "%";
          if (al6.percent === VALUE_752 && this.lastPercent !== al6.percent) {
            this.items.prompt.confirm({
              title: getTextContent12("#快速升阶"),
              text: getTextContent12("#升阶进度已达到，您已经可以使用神锻玄铁进行升阶了"),
              wide: true,
              onOk: () => {},
            });
          }
          this.lastPercent = al6.percent;
          let onFly = this.visible ? this.material : 0;
          if (
            al6.percent >= VALUE_752
              ? onFly === PACKET55.AncientIron
              : onFly === PACKET55.DivineIron
          ) {
            onFly = 0;
          }
          this.choose(onFly);
          this.renderFaces();
          this.open();
          this.store.ascendTip(this.slot);
        } else {
          if (
            al5 === "ascendTip" &&
            al6.kind === VALUE_175 &&
            al6.slot === this.slot &&
            al6.inst.id === this.reward
          ) {
            this.preview = al6.inst;
            if (this.visible) {
              this.renderFaces();
            }
          } else {
            if (al5 === "ascendResult" && al6.slot === this.slot && al6.itemId === this.itemId) {
              if (al6.status === VALUE_289) {
                this.close();
              } else {
                this.store.ascendInfo(this.itemId, this.slot);
              }
            }
          }
        }
      }
    });
    this.reset();
  }
  ask(slot) {
    let slot2 = this.items.store.slots.get(slot);
    if (slot2) {
      if (this.visible && (this.slot !== slot || this.itemId !== slot2.id)) {
        this.close();
      }
      this.slot = slot;
      this.itemId = slot2.id;
      this.lastPercent = -1;
      this.preview = null;
      this.store.ascendInfo(slot2.id, slot);
    }
  }
  reset() {
    this.slot = 0;
    this.itemId = 0;
    this.reward = 0;
    this.material = 0;
    this.lastPercent = -1;
    this.preview = null;
    this.check1.set(false);
    this.check2.set(false);
    this.progress.textContent = getTextContent12("#阶段进度：");
    this.okBtn.disabled = true;
  }
  choose(material) {
    this.material = material;
    this.check1.set(material === PACKET55.AncientIron);
    this.check2.set(material === PACKET55.DivineIron);
    this.okBtn.disabled = material === 0 || this.slot === 0;
  }
  renderFaces() {
    let store = this.items.store,
      slot = store.slots.get(this.slot);
    if (!slot || slot.id !== this.itemId) {
      if (this.visible) {
        this.close();
      }
      return;
    }
    this.equipFace.set(store.def(slot.id), slot);
    let al3 = store.def(this.reward),
      preview = this.preview && this.preview.id === this.reward ? this.preview : null;
    this.nextFace.set(al3, al3 ? preview || { count: 1, quality: 1, bind: false } : null);
    this.ironFace.setMaterial(PACKET55.AncientIron, 1);
    this.divineFace.setMaterial(PACKET55.DivineIron, 1);
  }
  onStart() {
    if (this.material === 0 || this.slot === 0) {
      return;
    }
    this.okBtn.disabled = true;
    let onOk = () => this.store.ascend(this.itemId, this.slot, this.material);
    if (this.deps.level() < 120) {
      this.items.prompt.confirm({
        title: getTextContent12("#升阶"),
        text: getTextContent12("#你的等级不足120级，升阶后可能无法佩戴该道具，确定升阶吗？"),
        wide: true,
        onOk: onOk,
      });
      this.okBtn.disabled = false;
      return;
    }
    onOk();
  }
};
function readRecord198(reader) {
  let list = [];
  for (let al3 = reader.u8(); al3 > 0 && !reader.bad; al3--) {
    list.push({ type: reader.u8(), val: reader.i32(), max: reader.i32() });
  }
  return list;
}
var pk = class {
  constructor(socket) {
    this.socket = socket;
    this.wait = null;
    this.listeners = [];
    for (let [key, entry] of Object.entries(PACKET52)) {
      aiH[entry] = "S.Equip" + key;
    }
    for (let [key, entry] of Object.entries(PACKET51)) {
      aiH[entry] = "C.Equip" + key;
    }
    for (let [key, entry] of Object.entries(PACKET54)) {
      aiH[entry] = "S.Shenbing" + key;
    }
    for (let [key, entry] of Object.entries(PACKET53)) {
      aiH[entry] = "C.Shenbing" + key;
    }
    this.bindPackets();
  }
  onChange(al1) {
    this.listeners.push(al1);
  }
  emit(al1, al2) {
    for (let listener of this.listeners) {
      listener(al1, al2);
    }
  }
  reset() {
    this.wait = null;
    this.emit("reset");
  }
  busy(main = Date.now()) {
    if (this.wait && this.wait.until <= main) {
      this.wait = null;
    }
    return this.wait !== null;
  }
  bindPackets() {
    let socket = this.socket;
    socket.on(PACKET52.Info, (reader) => {
      let record = {
        op: reader.u8(),
        slot: reader.i16(),
        itemId: reader.i32(),
        rate: reader.i32(),
        cost: reader.i32(),
        material: reader.i32(),
        count: reader.i32(),
        reward: reader.i32(),
        extra: reader.i32(),
      };
      if (!reader.bad) {
        this.emit("info", record);
      }
    });
    socket.on(PACKET52.Bar, (reader) => {
      let al3 = reader.u8(),
        max = reader.i32();
      if (!reader.bad) {
        this.wait = {
          op: al3,
          until: Date.now() + Math.max(max, 0) + 3000,
          total: Math.max(max, 0),
        };
        this.emit("bar", { op: al3, ms: Math.max(max, 0) });
      }
    });
    socket.on(PACKET52.Result, (reader) => {
      let record = { op: reader.u8(), ok: reader.u8() === 1, slot: reader.i16() };
      if (!reader.bad) {
        if (this.wait && this.wait.op === record.op) {
          this.wait = null;
        }
        this.emit("result", record);
      }
    });
    socket.on(PACKET52.Confirm, (reader) => {
      let record = {
        op: reader.u8(),
        slot: reader.i16(),
        old: readRecord198(reader),
        fresh: readRecord198(reader),
      };
      if (!reader.bad) {
        this.emit("confirm", record);
      }
    });
    socket.on(PACKET52.GemMerge, (reader) => {
      let record = {
        ok: reader.u8() === 1,
        reward: reader.i32(),
        made: reader.i16(),
        itemId: reader.i32(),
        back: reader.i16(),
        remain: reader.i16(),
        slot: reader.i16(),
      };
      if (!reader.bad) {
        this.wait = null;
        this.emit("gemMerge", record);
      }
    });
    socket.on(PACKET52.RepairInfo, (reader) => {
      let record = { normal: reader.i32(), special: reader.i32() };
      if (!reader.bad) {
        this.emit("repairInfo", record);
      }
    });
    socket.on(PACKET52.RepairDone, (reader) => {
      if (reader.u8() === 1 && !reader.bad) {
        this.emit("repairDone");
      }
    });
    socket.on(PACKET52.AscendInfo, (reader) => {
      let record = {
        itemId: reader.i32(),
        slot: reader.i16(),
        percent: reader.u8(),
        reward: reader.i32(),
        count: reader.i32(),
      };
      if (!reader.bad) {
        this.emit("ascendInfo", record);
      }
    });
    socket.on(PACKET52.AscendResult, (reader) => {
      let record = { itemId: reader.i32(), slot: reader.i16(), status: reader.u8() };
      if (!reader.bad) {
        this.emit("ascendResult", record);
      }
    });
    socket.on(PACKET52.AscendTip, (reader) => {
      let record = { slot: reader.i16(), kind: reader.u8(), inst: readRecord181(reader) };
      if (!reader.bad) {
        this.emit("ascendTip", record);
      }
    });
    socket.on(PACKET54.Info, (reader) => {
      let record = { op: reader.u8(), slot: reader.i16(), mats: [], itemId: 0, kind: 0, value: 0 };
      for (let al4 = reader.u8(); al4 > 0 && !reader.bad; al4--) {
        record.mats.push({ id: reader.i32(), count: reader.i16() });
      }
      record.itemId = reader.i32();
      record.kind = reader.u8();
      record.value = reader.i32();
      if (!reader.bad) {
        this.emit("shenbingInfo", record);
      }
    });
    socket.on(PACKET54.Result, (reader) => {
      let record = { op: reader.u8(), status: reader.u8(), slot: reader.i16() };
      if (!reader.bad) {
        this.emit("shenbingResult", record);
      }
    });
    socket.on(PACKET54.WashInfo, (reader) => {
      let record = { ok: reader.u8() === 1, material: 0, count: 0, level: 0, panel: 0 };
      if (record.ok) {
        reader.u8();
        record.material = reader.i32();
        record.count = reader.i16();
        record.level = reader.i32();
      }
      record.panel = reader.u8();
      if (!reader.bad) {
        this.emit("washInfo", record);
      }
    });
    socket.on(PACKET54.WashResult, (reader) => {
      let record = { ok: reader.u8() === 1, slot: -1, result: 0, material: 0, panel: 0 };
      if (record.ok) {
        record.slot = reader.i16();
        record.result = reader.u8();
        record.material = reader.i32();
      }
      record.panel = reader.u8();
      if (!reader.bad) {
        this.emit("washResult", record);
      }
    });
    socket.on(PACKET52.Panel, (reader) => {
      let record = { itemId: reader.i32() };
      if (!reader.bad) {
        this.emit("panel", record);
      }
    });
  }
  askInfo(synth, slot, id) {
    this.socket.send(PACKET51.Info, (writer) => writer.u8(synth).i16(slot).i32(id));
  }
  start(al1, slot, al3, al4 = 0) {
    this.socket.send(al1, (writer) => writer.i16(slot).i32(al3).u8(al4));
  }
  innate(slot, itemId) {
    this.socket.send(PACKET51.Innate, (writer) => writer.i16(slot).i32(itemId));
  }
  agree(al1, slot, al3) {
    this.socket.send(PACKET51.Agree, (writer) =>
      writer
        .u8(al1)
        .i16(slot)
        .u8(al3 ? 1 : 0),
    );
  }
  gemMerge(slot, itemId, al3) {
    this.socket.send(PACKET51.GemMerge, (writer) =>
      writer
        .i16(slot)
        .i32(itemId)
        .u8(al3 ? 1 : 0),
    );
  }
  gemInlay(slot, itemId, equip, id) {
    this.socket.send(PACKET51.GemInlay, (writer) =>
      writer.i16(slot).i32(itemId).i16(equip).i32(id),
    );
  }
  gemRemove(slot, itemId, index) {
    this.socket.send(PACKET51.GemRemove, (writer) => writer.i16(slot).i32(itemId).u8(index));
  }
  gemAdvance(slot) {
    this.socket.send(PACKET51.GemAdvance, (writer) => writer.i16(slot));
  }
  synth(slot, itemId, al3, al4) {
    this.socket.send(PACKET51.Synth, (writer) =>
      writer
        .i16(slot)
        .i32(itemId)
        .u8(al3 ? 1 : 0)
        .u8(al4 ? 1 : 0),
    );
  }
  repairInfo(npcId) {
    this.socket.send(PACKET51.RepairInfo, (writer) => writer.i32(npcId));
  }
  repair(value1, npcId) {
    this.socket.send(PACKET51.Repair, (writer) => writer.u8(value1).i32(npcId));
  }
  ascendInfo(id, slot) {
    this.socket.send(PACKET51.AscendInfo, (writer) => writer.i32(id).i16(slot));
  }
  ascend(itemId, slot, material) {
    this.socket.send(PACKET51.Ascend, (writer) => writer.i32(itemId).i16(slot).i32(material));
  }
  ascendTip(slot) {
    this.socket.send(PACKET51.AscendTip, (writer) => writer.i16(slot).u8(VALUE_175));
  }
  shenbingInfo(second, slot) {
    this.socket.send(PACKET53.Info, (writer) => writer.u8(second).i16(slot));
  }
  shenbingStart(legend, slot) {
    this.socket.send(PACKET53.Start, (writer) => writer.u8(legend).i16(slot));
  }
  washInfo(slot, panel = 0) {
    this.socket.send(PACKET53.WashInfo, (writer) => writer.i16(slot).u8(panel));
  }
  wash(slot, value2) {
    this.socket.send(PACKET53.Wash, (writer) => writer.i16(slot).u8(value2));
  }
  orange(reset, slot) {
    this.socket.send(reset ? PACKET51.OrangeReset : PACKET51.OrangeMake, (writer) =>
      writer.i16(slot),
    );
  }
};
export { AscendView, RepairView, pk };
