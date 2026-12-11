import "./074-card-view.js";
import {
  a as LABELS90,
  d as NUMBERS83,
  f as VALUE_9231,
  i as VALUE_10112,
  l as VALUE_97,
  m as VALUE_2810,
  n as NUMBERS86,
  o as VALUE_359,
  p as VALUE_98,
  r as VALUE_50020,
} from "../equipment/compose-labels.js";
import {
  a as LABELS92,
  e as a68,
  f as buildRich2,
  g as FaceView,
  h as CheckView,
  i as buildCUp,
  k as getTextContent13,
  m as a6g,
} from "../equipment/upgrade-progress.js";
import { a as WindowView9 } from "../items/bag-window.js";
import { a as agG, b as agH, c as agI, d as agJ } from "../ui-kit/item-icon.js";
var DrillView = class extends WindowView9 {
  constructor(al1, deps) {
    super(al1, {
      className: "gm-drill",
      title: LABELS90["神龙护身符"],
      skin: "panel-btn",
      onClose: () => this.afterClose(),
    });
    this.deps = deps;
    this.items = deps.items;
    this.store = deps.store;
    this.stone = 0;
    this.slot = 0;
    this.itemId = 0;
    this.shown = false;
    this.holes = -1;
    let body = this.body;
    this.drop = agG("div", "gm-drill-drop");
    this.equipFace = new FaceView("gm-drill-equip", this.items);
    this.drop.appendChild(this.equipFace.root);
    this.stoneFace = new FaceView("gm-drill-stone", this.items);
    this.count = agG("div", "gm-drill-count");
    this.text = agG("div", "eq-rich gm-drill-text");
    this.okBtn = agH("it-btn2 gm-drill-ok", LABELS90["确定"], "", () => this.onOk());
    body.append(
      agG("div", "gm-drill-top it-skin"),
      agG("div", "gm-drill-slot gm-drill-slot1"),
      agG("div", "gm-drill-slot gm-drill-slot2"),
      this.drop,
      this.stoneFace.root,
      agG("div", "gm-drill-count-bg it-skin"),
      this.count,
      this.text,
      this.okBtn,
    );
    this.drop.addEventListener("dragover", (event) => {
      if (this.items.drag.from !== 0) {
        event.preventDefault();
      }
    });
    this.drop.addEventListener("drop", (event) => {
      event.preventDefault();
      let from = this.items.drag.from;
      this.items.drag.from = 0;
      if (from !== 0) {
        this.place(from);
      }
    });
    this.drop.addEventListener("click", () => {
      let al4 = this.items.moving ? this.items.moving() : 0;
      if (al4 !== 0) {
        this.items.endMove();
        this.place(al4);
      } else {
        if (this.shown) {
          this.takeOut();
        }
      }
    });
    this.items.store.onChange((al4, al5) => {
      if (this.visible) {
        if (al4 === "bag" || al4 === "defs") {
          if (this.slot !== 0) {
            let slot = this.items.store.slots.get(this.slot);
            if (!slot || slot.id !== this.itemId) {
              this.takeOut();
              return;
            }
          }
          this.render();
        } else {
          if (al4 === "desc" && al5 === this.stone) {
            this.renderText();
          }
        }
      }
    });
    this.store.onChange((al4, al5) => this.onStore(al4, al5));
    this.render();
  }
  openFor(stone) {
    this.stone = stone;
    this.takeOut();
    this.setTitle(stone === VALUE_9231 ? LABELS90["神龙护身符"] : LABELS90["神器打孔"]);
    this.renderText();
    this.open();
    this.items.bag.open();
  }
  afterClose() {
    this.slot = 0;
    this.itemId = 0;
    this.shown = false;
    this.holes = -1;
    this.items.tooltip.hide();
    this.render();
  }
  takeOut() {
    this.slot = 0;
    this.itemId = 0;
    this.shown = false;
    this.holes = -1;
    this.items.tooltip.hide();
    this.render();
  }
  place(slot) {
    let slot2 = this.items.store.slots.get(slot);
    if (!(!this.visible || this.stone === 0 || !slot2)) {
      this.slot = slot;
      this.itemId = slot2.id;
      this.shown = false;
      this.holes = -1;
      this.render();
      this.store.holeInfo(slot, this.stone);
    }
  }
  onStore(al1, al2) {
    if (al1 === "reset") {
      this.close();
      return;
    }
    if (this.visible) {
      if (al1 === "holeInfo") {
        if (al2.stone !== this.stone) {
          let al3 = this.items.store.def(this.stone);
          this.deps.notice(
            this.stone === VALUE_9231
              ? LABELS90["请放入神龙护身符！"]
              : LABELS90["请放入跟"] + (al3 ? al3.name : "") + LABELS90["相符合的神兵！"],
          );
          return;
        }
        if (this.slot === 0 || al2.slot !== this.slot) {
          return;
        }
        this.shown = true;
        this.holes = al2.holes;
        this.render();
      } else {
        if (al1 === "holeResult" && al2.status === 1) {
          let slot = this.items.store.slots.get(al2.slot);
          if (!slot) {
            return;
          }
          this.slot = al2.slot;
          this.itemId = slot.id;
          this.shown = true;
          this.render();
          this.store.holeInfo(al2.slot, al2.stone);
        }
      }
    }
  }
  onOk() {
    if (this.slot !== 0) {
      this.store.holeDrill(this.slot, this.stone);
    }
  }
  renderText() {
    if (this.stone === 0) {
      this.text.textContent = "";
      return;
    }
    let al1 =
      this.stone === VALUE_9231
        ? LABELS90[
            "神龙打孔石可以用来打造神龙护身符，打孔后，玩家都将可以将任意品级的宝石镶嵌入神龙护身符内，让强大的神龙护身符如虎添翼！"
          ]
        : this.items.store.desc(this.stone) || "";
    a68(this.text, "<font color='" + LABELS92.orange + "\x27>" + al1 + "</font>");
  }
  render() {
    let store = this.items.store,
      slot = this.slot !== 0 && this.shown ? store.slots.get(this.slot) : null;
    this.equipFace.set(slot ? store.def(slot.id) : undefined, slot || null);
    let al3 = this.stone !== 0 ? store.def(this.stone) : undefined;
    this.stoneFace.set(
      al3,
      al3 ? { count: store.countOf(this.stone), quality: 1, bind: false } : null,
    );
    let holes = slot && Number.isInteger(slot.holes) ? slot.holes : this.holes;
    this.count.textContent =
      slot && holes >= 0 ? LABELS90["已打孔数："] + holes + LABELS90["个"] : LABELS90["已打孔数："];
  }
};
var tp = (orange, al2) => "<font color='" + orange + "\x27>" + al2 + "</font>";
var x_ = (al1, al2) =>
  al2.reduce((total, al4, al5) => total.replace("$" + al5, String(al4)), String(al1));
var CanvasView = class {
  constructor(deps) {
    this.deps = deps;
    this.items = deps.items;
    this.store = deps.store;
    this.slot = 0;
    this.itemId = 0;
    this.op = 0;
    this.info = null;
    this.lucky = 1;
    this.auto = false;
    this.running = false;
    let root = agG("div", "eq-canvas gm-mt hidden");
    this.root = root;
    this.putBtn = agH("it-btn gm-mt-put", LABELS90["放入材料"], "", () => this.onPut());
    this.cost = agG("div", "eq-rich gm-mt-cost");
    this.mainFace = new FaceView("gm-mt-main", this.items);
    this.nextFace = new FaceView("gm-mt-next", this.items);
    this.subFace = new FaceView("gm-mt-sub", this.items);
    this.luckyFace = new FaceView("gm-mt-lucky", this.items);
    this.check = new CheckView("eq-c-check gm-mt-check", (magic) => this.onCheck(magic));
    this.count = agG("span", "eq-c-count gm-mt-count", "1");
    this.dropBtn = agH("eq-c-drop gm-mt-drop", "", "", () => buildCUp(this.list, this.dropBtn));
    this.list = agG("div", "eq-c-list gm-mt-list it-skin hidden");
    for (let index = 1; index <= VALUE_98; index++) {
      this.list.appendChild(agH("eq-c-list-row", String(index), "", () => this.onPickLucky(index)));
    }
    this.startBtn = agH("it-btn2 gm-mt-start", LABELS90["开始合成"], "", () => this.startPlay());
    this.batchBtn = agH("it-btn2 gm-mt-batch", LABELS90["批量合成"], "", () => this.onBatch());
    root.append(
      agG("div", "gm-mt-bg"),
      agG("div", "gm-mt-mark"),
      buildRich2("gm-mt-intro", tp(LABELS92.orange, LABELS90["MaterialSynthesizeCanvas#102"])),
      buildRich2("gm-mt-notes", tp(LABELS92.orange, LABELS90["MaterialSynthesizeCanvas#1"])),
      this.cost,
      this.putBtn,
      this.mainFace.root,
      this.nextFace.root,
      this.subFace.root,
      this.luckyFace.root,
      this.check.root,
      agG("span", "eq-c-check-label gm-mt-check-label", LABELS90["本次操作使用个幸运晶"]),
      this.count,
      this.dropBtn,
      this.list,
      this.startBtn,
      this.batchBtn,
    );
    this.items.store.onChange((al4) => {
      if (this.active() && (al4 === "bag" || al4 === "defs")) {
        this.render();
      }
    });
    this.store.onChange((al4, al5) => {
      if (al4 === "reset") {
        this.reset();
      } else {
        if (
          al4 === "mergeInfo" &&
          this.active() &&
          al5.op === this.op &&
          al5.slot === this.slot &&
          al5.itemId === this.itemId
        ) {
          this.onInfo(al5);
        }
      }
    });
    deps.equipStore.onChange((al4, al5) => {
      if (this.isMyOp(al5 && al5.op)) {
        if (al4 === "bar" && this.active()) {
          a6g(deps.window.cover, false);
          deps.wait.show(LABELS90["materialSynthesize#新材料合成中"], al5.ms);
        } else {
          if (al4 === "result") {
            a6g(deps.window.cover, true);
            deps.wait.hide();
            if (this.active()) {
              this.onResult(al5.ok);
            } else {
              this.running = false;
              this.auto = false;
            }
          }
        }
      }
    });
    this.render();
  }
  isMyOp(al1) {
    return al1 === NUMBERS83.MergeBook || al1 === NUMBERS83.MergeArrow;
  }
  active() {
    return this.deps.window.visible && !this.root.classList.contains("hidden");
  }
  show() {
    this.reset();
  }
  hide() {
    this.reset();
  }
  reset() {
    this.slot = 0;
    this.itemId = 0;
    this.op = 0;
    this.info = null;
    this.auto = false;
    this.running = false;
    this.lucky = 1;
    this.check.set(false);
    agI(this.list, true);
    this.render();
  }
  onPut() {
    if (!this.deps.equipStore.busy()) {
      if (this.slot !== 0 && this.info) {
        this.items.pickOnce(null);
        this.reset();
        return;
      }
      this.reset();
      this.items.pickOnce((al1) => this.place(al1, true));
    }
  }
  place(slot, al2) {
    let store = this.items.store,
      slot2 = store.slots.get(slot),
      al5 = slot2 ? store.def(slot2.id) : undefined,
      mergeExpBox =
        al5 && al5.kind === VALUE_97
          ? NUMBERS83.MergeBook
          : al5 && al5.kind === VALUE_2810
            ? NUMBERS83.MergeArrow
            : 0;
    if (!slot2 || mergeExpBox === 0) {
      if (al2) {
        this.deps.notice(LABELS90["materialSynthesize#该物品不是合成材料"]);
      } else {
        this.reset();
      }
      return;
    }
    if (this.itemId !== 0 && this.itemId !== slot2.id) {
      this.reset();
      return;
    }
    this.slot = slot;
    this.itemId = slot2.id;
    this.op = mergeExpBox;
    this.store.mergeInfo(mergeExpBox, slot, slot2.id);
    this.render();
  }
  onInfo(info) {
    this.info = info;
    this.render();
    if (this.auto) {
      this.startPlay();
    }
  }
  need() {
    return this.info ? this.info.failed + 1 : 0;
  }
  enough() {
    return this.info !== null && this.items.store.countOf(this.itemId) >= this.need();
  }
  onCheck(magic) {
    let store = this.items.store;
    if (this.slot === 0 || !this.info) {
      this.check.set(false);
      this.deps.notice(LABELS90["MaterialSynthesizeCanvas#2"]);
      return;
    }
    if (!magic) {
      this.lucky = 1;
      agI(this.list, true);
      this.render();
      return;
    }
    if (store.countOf(VALUE_10112) <= 0) {
      this.check.set(false);
      this.deps.notice(LABELS90["EquipStrengthenCanvas#没有幸运晶无法提升"]);
      return;
    }
    this.lucky = 1;
    this.deps.notice(x_(LABELS90["materialSynthesize#使用幸运晶数量"], [1, VALUE_359]));
    this.render();
  }
  onPickLucky(index) {
    agI(this.list, true);
    let count = this.items.store.countOf(VALUE_10112);
    if (count < index) {
      index = count;
      this.deps.notice(
        LABELS90["EquipStrengthenCanvas#抱歉背包只有"] +
          index +
          LABELS90["EquipStrengthenCanvas#个幸运晶"],
      );
    } else {
      this.deps.notice(
        x_(LABELS90["materialSynthesize#使用幸运晶数量"], [index, index * VALUE_359]),
      );
    }
    this.lucky = Math.max(index, 1);
    this.render();
  }
  luckyCount() {
    return this.check.on
      ? Math.min(this.lucky, this.items.store.countOf(VALUE_10112), VALUE_98)
      : 0;
  }
  onBatch() {
    if (this.auto || this.running) {
      this.auto = false;
      this.render();
      return;
    }
    if (this.info) {
      this.items.prompt.confirm({
        title: LABELS90["批量合成"],
        text: LABELS90["批量合成将会为您将背包中的所有该种材料物品均进行合成"],
        wide: true,
        onOk: () => {
          this.auto = true;
          this.startPlay();
        },
      });
    }
  }
  startPlay() {
    let store = this.items.store,
      al2 = (al6) => {
        this.auto = false;
        this.deps.notice(al6);
        this.render();
      };
    if (this.running || this.deps.equipStore.busy()) {
      return;
    }
    if (this.slot === 0 || !this.info) {
      al2(LABELS90["materialSynthesize#请放入材料"]);
      return;
    }
    if (!this.enough()) {
      al2(LABELS90["materialSynthesize#材料不足"]);
      return;
    }
    let al3 = this.deps.zhenqi();
    if (al3 >= 0 && this.info.price > al3) {
      al2(LABELS90["真气不足"]);
      return;
    }
    let al4 = this.luckyCount(),
      onOk = () => {
        this.running = true;
        a6g(this.deps.window.cover, false);
        this.store.merge(this.slot, this.itemId, al4);
        this.render();
      };
    if (
      al4 > 0 &&
      [...store.slots.values()].some((slot) => slot.id === VALUE_10112 && slot.bind) &&
      !this.auto
    ) {
      this.items.prompt.confirm({
        title: LABELS90["开始合成"],
        wide: true,
        onOk: onOk,
        text: x_(LABELS90["materialSynthesize#绑定检测"], [LABELS92.white]).replace(/<[^>]*>/g, ""),
      });
      return;
    }
    onOk();
  }
  onResult(al1) {
    this.running = false;
    if (!al1) {
      this.auto = false;
      this.render();
      return;
    }
    this.info = null;
    let slot = this.items.store.slots.get(this.slot);
    if (!slot || slot.id !== this.itemId) {
      this.reset();
      return;
    }
    this.place(this.slot, false);
  }
  render() {
    let store = this.items.store,
      slot = this.slot !== 0 ? store.slots.get(this.slot) : null,
      info = this.info,
      al4 = slot ? store.def(slot.id) : undefined;
    this.putBtn.textContent = this.slot !== 0 && info ? LABELS90["取回材料"] : LABELS90["放入材料"];
    this.mainFace.set(
      info ? al4 : undefined,
      info && al4 ? { count: 1, quality: 1, bind: false } : null,
    );
    let al5 = info ? store.def(info.reward) : undefined;
    this.nextFace.set(al5, al5 ? { count: 1, quality: 1, bind: false } : null);
    let al6 = this.enough();
    this.subFace.set(
      info ? al4 : undefined,
      info && al4 ? { count: info.failed, quality: 1, bind: false } : null,
      !al6,
    );
    let al7 = store.def(VALUE_10112),
      count = store.countOf(VALUE_10112);
    this.luckyFace.set(al7, al7 ? { count: count, quality: 1, bind: false } : null, count <= 0);
    if (count <= 0 && this.check.on) {
      this.check.set(false);
    }
    this.dropBtn.disabled = !this.check.on;
    if (!this.check.on) {
      agI(this.list, true);
    }
    this.count.textContent = String(this.check.on ? this.luckyCount() : 1);
    let al9 = info ? Math.min(info.rate + this.luckyCount() * VALUE_359, 100) : 0;
    a68(
      this.cost,
      info
        ? "" +
            LABELS90["MaterialSynthesizeCanvas#3"] +
            getTextContent13(info.price) +
            "<br>" +
            LABELS90["MaterialSynthesizeCanvas#4"] +
            al9 +
            "%"
        : "",
    );
    this.startBtn.disabled = !(info && al6);
    this.batchBtn.textContent =
      this.auto || this.running ? LABELS90["终止批量合成"] : LABELS90["批量合成"];
    this.batchBtn.disabled = !info;
  }
};
var CanvasView2 = class {
  constructor(deps) {
    this.deps = deps;
    this.items = deps.items;
    this.store = deps.store;
    this.slot = 0;
    this.itemId = 0;
    this.info = null;
    this.result = [];
    this.lastClick = -VALUE_50020;
    let root = agG("div", "eq-canvas gm-xb hidden");
    this.root = root;
    this.putBtn = agH("it-btn gm-xb-put", LABELS90["放入经验盒"], "", () => this.onPut());
    this.mainFace = new FaceView("gm-xb-main", this.items);
    this.nextFace = new FaceView("gm-xb-next", this.items);
    this.tray = agG("div", "gm-xb-tray");
    this.price = agG("span", "gm-xb-price", "0");
    this.rate = agG("span", "gm-xb-rate", "0%");
    this.startBtn = agH("it-btn2 gm-xb-start", LABELS90["开始合成"], "", () => this.onStart());
    root.append(
      agG("div", "gm-xb-bg"),
      buildRich2("gm-xb-intro", tp(LABELS92.orange, LABELS90["JingYanHeCanvas#经验盒合成说明"])),
      agG("div", "gm-xb-head gm-xb-head0", LABELS90["StoneMakeCanvas#合成结果"]),
      agG("div", "gm-xb-head gm-xb-head1", LABELS90["StoneMakeCanvas#合成成功"]),
      agG("div", "gm-xb-head gm-xb-head2", LABELS90["退返"]),
      agG("div", "gm-xb-head gm-xb-head3", LABELS90["剩余"]),
      agG("div", "gm-xb-slot gm-xb-slot1"),
      agG("div", "gm-xb-slot gm-xb-slot2"),
      agG("div", "gm-xb-slot gm-xb-slot3"),
      buildRich2(
        "gm-xb-top",
        tp(
          LABELS92.orange,
          LABELS90["JingYanHeCanvas#五品经验盒为最高经验盒经验盒可增加人物或者圣兽经验"],
        ),
      ),
      buildRich2(
        "gm-xb-tips",
        tp(
          LABELS92.white,
          LABELS90[
            "JingYanHeCanvas#本次合成需要铜币：本次合成成功率：注意：本处合成为一次性批量合成您可以将经验盒拆分后再进行部分合成"
          ],
        ),
      ),
      this.putBtn,
      this.mainFace.root,
      this.nextFace.root,
      this.tray,
      this.price,
      this.rate,
      this.startBtn,
    );
    this.items.store.onChange((al3) => {
      if (this.active() && (al3 === "bag" || al3 === "defs")) {
        this.render();
      }
    });
    this.store.onChange((al3, info) => {
      if (al3 === "reset") {
        this.reset();
      } else {
        if (this.active()) {
          if (
            al3 === "mergeInfo" &&
            info.op === NUMBERS83.MergeExpBox &&
            info.slot === this.slot &&
            info.itemId === this.itemId
          ) {
            this.info = info;
            this.render();
          } else {
            if (al3 === "expBox") {
              this.onResult(info);
            }
          }
        } else {
          return;
        }
      }
    });
    deps.equipStore.onChange((al3, al4) => {
      if (!(!al4 || al4.op !== NUMBERS83.MergeExpBox)) {
        if (al3 === "bar" && this.active()) {
          a6g(deps.window.cover, false);
          deps.wait.show(LABELS90["经验盒合成中"], al4.ms);
        } else {
          if (al3 === "result") {
            a6g(deps.window.cover, true);
            deps.wait.hide();
          }
        }
      }
    });
    this.render();
  }
  active() {
    return this.deps.window.visible && !this.root.classList.contains("hidden");
  }
  show() {
    this.reset();
  }
  hide() {
    this.reset();
  }
  reset() {
    this.slot = 0;
    this.itemId = 0;
    this.info = null;
    this.result = [];
    this.render();
  }
  onPut() {
    if (!this.deps.equipStore.busy()) {
      if (this.slot !== 0 && this.info) {
        this.items.pickOnce(null);
        this.reset();
        return;
      }
      this.reset();
      this.items.pickOnce((al1) => this.place(al1, true));
    }
  }
  place(slot, al2) {
    let slot2 = this.items.store.slots.get(slot);
    if (!slot2 || !NUMBERS86.includes(slot2.id)) {
      if (al2) {
        this.deps.notice(LABELS90["该物品不是经验盒"]);
      }
      this.slot = 0;
      this.itemId = 0;
      this.info = null;
      this.render();
      return;
    }
    this.slot = slot;
    this.itemId = slot2.id;
    this.info = null;
    this.store.mergeInfo(NUMBERS83.MergeExpBox, slot, slot2.id);
    this.render();
  }
  onStart() {
    if (this.slot === 0 || !this.info || this.deps.equipStore.busy()) {
      return;
    }
    let now = Date.now();
    if (!(now - this.lastClick < VALUE_50020)) {
      this.lastClick = now;
      if (this.info.price > this.items.store.copper) {
        this.deps.notice(LABELS90["铜币不足"]);
        return;
      }
      this.result = [];
      a6g(this.deps.window.cover, false);
      this.store.expBox(this.slot);
      this.render();
    }
  }
  onResult(al1) {
    a6g(this.deps.window.cover, true);
    this.deps.wait.hide();
    if (al1.ok) {
      this.result = al1.rec;
      this.place(al1.slot, false);
    }
  }
  render() {
    let store = this.items.store,
      slot = this.slot !== 0 ? store.slots.get(this.slot) : null,
      info = this.info;
    this.putBtn.textContent = slot && info ? LABELS90["取出经验盒"] : LABELS90["放入经验盒"];
    this.mainFace.set(slot && info ? store.def(slot.id) : undefined, slot && info ? slot : null);
    let al4 = info ? store.def(info.reward) : undefined;
    this.nextFace.set(al4, al4 ? { count: 1, quality: 1, bind: false } : null);
    this.price.textContent = String(info ? info.price : 0);
    this.rate.textContent = (info ? info.rate : 0) + "%";
    this.startBtn.disabled = !(slot && info);
    agJ(this.tray);
    this.result.forEach((item, index) => {
      let al7 = item && item.count > 0 ? store.def(item.id) : undefined;
      if (!al7) {
        return;
      }
      let faceView = new FaceView("gm-xb-res", this.items);
      faceView.set(al7, { count: item.count, quality: 1, bind: false });
      faceView.root.style.left = index * 55 + "px";
      this.tray.appendChild(faceView.root);
    });
  }
};
export { CanvasView, CanvasView2, DrillView };
