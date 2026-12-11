import "./064-refine-view.js";
import {
  a as readRecord104,
  b as readRecord105,
  c as readRecord106,
  d as readRecord107,
} from "../equipment/amulet-readers.js";
import {
  a as LABELS89,
  b as a59,
  c as a5a,
  d as a5b,
  f as a5d,
  g as a5e,
  h as getCount,
  i as buildBtn3,
  j as getRoot,
  l as buildAbs3,
  m as Win2,
  n as buildAlert2,
  o as Buffer,
  p as BarView,
} from "../equipment/amulet-window.js";
import { a as a97 } from "../core/feature-registry.js";
import { e as agh, i as agl } from "../items/item-descriptions.js";
import { a as agO } from "../ui-kit/art-button.js";
import { b as aiv } from "../core/data-fetch.js";
import { TipView } from "./010-tip-view.js";
import { FF9912, FFFFFF, RefineView, zf } from "./064-refine-view.js";
var InlayView = class {
  constructor(al1, getBarText, hooks) {
    this.t = getBarText;
    this.hooks = hooks;
    this.win = new Win2(al1, {
      className: "am-inlay",
      kind: "sceondPanel",
      title: getBarText("#舍利子镶嵌与取出"),
      width: 286,
      height: 206,
      onClose: () => hooks.close(),
    });
    let canvas = this.win.canvas,
      text =
        "<font color='" +
        FFFFFF +
        "'><font color='" +
        FF9912 +
        "\x27>" +
        getBarText("#镶嵌") +
        "：</font>" +
        getBarText("#将背包中的舍利子拖入本窗口") +
        "</font><br><font color='" +
        FFFFFF +
        "'><font color='" +
        FF9912 +
        "\x27>" +
        getBarText("#取出") +
        "：</font>" +
        getBarText("#鼠标点击本窗口中的舍利子即可") +
        "</font>",
      text2 =
        "<font color='" +
        zf +
        "\x27>" +
        getBarText("#舍利子镶嵌与取出不消耗任何费用") +
        "<br></font><font color='" +
        zf +
        "\x27>" +
        getBarText("#成功几率为100%，镶嵌后舍利子绑定") +
        "</font>";
    this.count = getCount(
      "am-text am-green",
      getBarText("SheliziEnchasePanel#本护身符可镶嵌舍利子：X个"),
      55,
      8,
    );
    this.slots = a5a(a59("div", "am-abs"), 40, 90);
    this.stones = a5a(a59("div", "am-abs am-stones"), 35, 90, 241, 40);
    this.holder = a59("div", "am-abs");
    canvas.append(
      getRoot(a5a(a59("div", "am-abs"), 6, 0), "inlayBg"),
      this.count,
      a5a(a5e(a59("div", "am-abs am-text am-lead3"), text), 12, 53, 250),
      this.slots,
      this.stones,
      a5a(a5e(a59("div", "am-abs am-text am-lead3"), text2), 20, 138, 280),
      this.holder,
    );
    this.win.root.addEventListener("dragover", (event) => event.preventDefault());
    this.win.root.addEventListener("drop", (event) => {
      event.preventDefault();
      let match = /^vlcm-item:(\d+)$/.exec(
        event.dataTransfer ? event.dataTransfer.getData("text/plain") : "",
      );
      if (match) {
        hooks.drop(Number(match[1]));
      }
    });
  }
  update(al1, al2, al3) {
    a5e(this.count, a5d(this.t("SheliziEnchasePanel#镶嵌舍利子"), [al2]));
    let roots = [];
    for (let index = 0; index < al2; index++) {
      roots.push(getRoot(a5a(a59("div", "am-abs"), 40 * index, 0), "slot"));
    }
    a5b(this.slots, roots);
    a5b(
      this.stones,
      al3.map((item, index) => {
        let node = a5a(buildAbs3(item.def), 7 + index * 40, 2);
        node.classList.add("am-clickable");
        node.addEventListener("click", () => this.hooks.remove(index));
        agO(node);
        if (item.tip) {
          this.hooks.tip(node, item.tip);
        }
        return node;
      }),
    );
    let al5 = a5a(buildAbs3(al1.def), 15, 6);
    if (al1.tip) {
      this.hooks.tip(al5, al1.tip);
    }
    a5b(this.holder, [al5]);
  }
};
var ThanlongView = class {
  constructor(al1, getBarText, hooks) {
    this.t = getBarText;
    this.hooks = hooks;
    this.placed = false;
    this.win = new Win2(al1, {
      className: "am-thanlong",
      kind: "panel_btn",
      title: getBarText("#神龙护身符"),
      width: 326,
      height: 325,
      onClose: () => hooks.close(),
    });
    let canvas = this.win.canvas;
    this.putBtn = a5a(
      buildBtn3(
        "am-abs am-small",
        getBarText("ShenLongFuLianZiPanel#放入护符"),
        LABELS89.small,
        () => (this.placed ? hooks.take() : hooks.put()),
      ),
      13,
      174,
    );
    this.faces = a59("div", "am-abs am-faces");
    canvas.append(
      getRoot(a5a(a59("div", "am-abs"), 10, 2), "thanLongBg"),
      getCount("am-text am-blue", getBarText("ShenLongFuLianZiPanel#属性加成"), 82, 7),
      getCount(
        "am-text am-lead6",
        a5d(getBarText("ShenLongFuLianZiPanel#炼制所需材料"), [FF9912, FF9912]),
        20,
        65,
      ),
      this.putBtn,
      a5a(
        buildBtn3("am-abs am-second am-center-x", getBarText("#开始炼制"), LABELS89.second, () =>
          hooks.start(),
        ),
        163,
        260,
      ),
      this.faces,
    );
    this.buffer = new Buffer(canvas);
  }
  update(al1, al2, al3) {
    this.placed = al2 !== null;
    this.putBtn.textContent = this.t(
      this.placed ? "ShenLongFuLianZiPanel#取出护符" : "ShenLongFuLianZiPanel#放入护符",
    );
    let list = [
      [al1, 25, 14],
      [al2, 25, 198],
      [al3, 78, 198],
    ]
      .filter(([first]) => first)
      .map(([first, x, y]) => {
        let al8 = a5a(buildAbs3(first.def, { count: first.count }), x, y);
        if (first.tip) {
          this.hooks.tip(al8, first.tip);
        }
        return al8;
      });
    a5b(this.faces, list);
  }
  setBusy(busy) {
    if (busy) {
      this.buffer.show();
    } else {
      this.buffer.hide();
    }
  }
};
var NUMBERS24 = [113601, 113701];
var KIND_23 = 2;
var VALUE_10008 = 1000;
var vG = "\x20".repeat(13);
function Jnt(barText, grade) {
  return String(barText || "").replace("$0", () => String(grade));
}
function buildSlots(al1, al2, record, getBarText, nameOf) {
  let list = [],
    amulet = al2 && al2.amulet ? al2.amulet : null,
    al8 = (skill) => {
      let skill2 = record.skills.find((skill2) => skill2.id === skill);
      return skill2 ? skill2.name : String(skill);
    };
  if (al1.kind === KIND_23 && al1.position === 13) {
    let amulet2 = record.amulets.find((amulet) => amulet.id === al1.id);
    if (amulet2) {
      list.push({
        text: Jnt(getBarText("ItemTipData#可镶嵌舍利子数"), amulet2.grade),
        tone: "am-slots",
      });
    }
    let relics = amulet ? amulet.relics : [],
      gems = NUMBERS24.includes(al1.id) && al2 && al2.gems ? al2.gems : [];
    if (relics.length + gems.length > 0) {
      list.push({ text: getBarText("ItemTipData#镶嵌属性"), tone: "am-inlay" });
      for (let relic of relics) {
        list.push({
          text:
            "" +
            vG +
            nameOf(relic.id) +
            "\x20" +
            al8(relic.skill) +
            "+" +
            relic.level +
            getBarText("ItemTipData#层"),
          tone: "am-inlay",
          iconId: relic.id,
        });
      }
      agl(gems, nameOf).forEach((item, index) =>
        list.push({ text: vG + item, tone: "am-inlay", iconId: gems[index].id }),
      );
    }
    if (NUMBERS24.includes(al1.id)) {
      let ald = record.special.find((item) => item.id === al1.id);
      if (ald && ald.grade > 0) {
        list.push({
          text: "\x20\x20" + getBarText("ItemTipData#生命值上限") + ald.grade * VALUE_10008,
          tone: "am-inlay",
        });
      }
      let level =
        amulet && amulet.level > 0
          ? amulet.level
          : record.thanLongAppend + ((al1.id === 113701 && record.thanLongLegendAppend) || 0);
      if (level > 0) {
        list.push({
          text: "\x20\x20" + getBarText("#所有武功层数+") + level + getBarText("#层"),
          tone: "am-inlay",
        });
      }
    }
  } else {
    if (al1.kind === 23 && amulet && amulet.skill > 0) {
      list.push({ text: getBarText("ItemTipData#宝石属性"), tone: "am-relic" });
      list.push({
        text:
          "\x20\x20" + al8(amulet.skill) + "\x20+" + amulet.level + getBarText("ItemTipData#层"),
        tone: "am-relic",
      });
    }
  }
  return list;
}
var DATA_AMULET_JSON = "data/amulet.json";
var KIND_24 = 2;
var id4 = 3345;
var VALUE_3346 = 3346;
var VALUE_3351 = 3351;
var FF00002 = "#ff0000";
var SG = "#00ff00";
a97({
  name: "amulet",
  init(al1) {
    al1.addStyle("css/amulet.css");
    let { socket, bus } = al1,
      record = {
        text: {},
        skills: [],
        amulets: [],
        special: [],
        relics: [],
        thanLongAppend: 0,
        luckStoneMax: 9,
      },
      getBarText = (alP) => (alP in record.text ? record.text[alP] : ""),
      al6 = () => al1.game.items,
      emitNotice = (text) => bus.emit("notice", { type: 1, text: text }),
      al8 = (alP) => socket.send(1090, alP),
      al9 = () => (al6() ? al6().copper() : 0),
      ala = (alP) => (al6() ? al6().store.countOf(alP) : 0),
      slotOf = (slot) => (al6() ? al6().store.slots.get(slot) : undefined),
      defOf = (id) => (al6() ? al6().def(id) : undefined),
      ald = (def) =>
        !!def &&
        def.kind === KIND_24 &&
        def.position === 13 &&
        record.amulets.some((amulet) => amulet.id === def.id),
      isRelic = (def) => !!def && def.kind === 23,
      alf = (id, amulet) => ({
        slot: 0,
        id: id,
        count: 1,
        quality: 1,
        dur: 0,
        innate: 0,
        stars: [],
        opts: [],
        ...(amulet ? { amulet: amulet } : {}),
      }),
      alg = (alP) => () => (al6() && alP ? al6().describe(alP, "bag") : null);
    if (al6()) {
      al6().tipHooks.push((alP, alQ, alR, alS) => {
        let nameOf = agh.nameOf || ((id) => (defOf(id) ? defOf(id).name : "")),
          iconOf = agh.iconOf || alR.iconOf;
        for (let buildSlot of buildSlots(alP, alQ, record, getBarText, nameOf)) {
          alS(
            buildSlot.text,
            buildSlot.tone,
            buildSlot.iconId ? { gemIcon: iconOf ? iconOf(buildSlot.iconId) : 0 } : undefined,
          );
        }
      });
    }
    bus.on("item:menu", ({ slot, def, entries }) => {
      if (ald(def)) {
        entries.push({ label: getBarText("#镶嵌舍利子"), action: () => emitItemBagOpen(slot) });
      }
    });
    let refineWin,
      inlayWin,
      thanLongWin,
      bar,
      tipView = new TipView(al1.ui),
      tip = (anchor, alQ) => {
        anchor.addEventListener("pointerenter", (event) => {
          if (alQ()) {
            tipView.show(0, alQ, event.clientX, event.clientY, { anchor: anchor });
          }
        });
        anchor.addEventListener("pointermove", (event) =>
          tipView.move(event.clientX, event.clientY),
        );
        anchor.addEventListener("pointerleave", () => tipView.hide());
      },
      aln = (text, alQ = {}) =>
        buildAlert2(al1.ui, { text: text, buttons: [{ label: "Xác nhận" }], ...alQ }),
      refine = { kind: 0, slot: 0, id: 0, query: null, luck: 0, barText: "" },
      inlay = { slot: 0, id: 0 },
      thanLong = { slot: 0, id: 0 },
      text = "";
    function als() {
      let alP = al6();
      if (text !== "" && !(alP && alP.picking())) {
        text = "";
      }
      return text;
    }
    function pickBag(slot) {
      if (inlayWin && inlayWin.win.visible) {
        let alQ = slotOf(slot);
        if (alQ && isRelic(defOf(alQ.id))) {
          askInlay(slot);
          return true;
        }
      }
      return false;
    }
    let owner = "amulet";
    function alw(alP) {
      let alQ = al6();
      if (!(!alQ || !alQ.picker)) {
        if (alP) {
          alQ.picker.acquire(owner, pickBag, undefined, { cursor: false });
        } else {
          alQ.picker.release(owner);
        }
      }
    }
    function alx(alP) {
      let alQ = al6();
      if (alQ) {
        if (alP === "") {
          if (als() !== "") {
            text = "";
            alQ.pickOnce(null);
          }
          return;
        }
        text = alP;
        alQ.pickOnce((slot) => {
          let alS = text;
          text = "";
          if (!(alS === "refine" ? alA(slot) : alS !== "thanlong" || alK(slot)) && text === "") {
            alx(alS);
          }
        });
      }
    }
    function aly() {
      refine.slot = 0;
      refine.id = 0;
      refine.query = null;
      refine.luck = 0;
      if (als() === "refine") {
        alx("");
      }
    }
    function alz(kind) {
      aly();
      refine.kind = kind;
      refineWin.showTab(kind);
    }
    function alA(slot) {
      let alQ = slotOf(slot),
        def = alQ ? defOf(alQ.id) : undefined;
      if (!alQ || !def) {
        return false;
      }
      if (refine.kind === 1) {
        if (!ald(def)) {
          emitNotice(getBarText("Amult_Mediator#该物品不能放入"));
          return false;
        }
      } else {
        if (!isRelic(def)) {
          emitNotice(getBarText("Amult_Mediator#该物品不是舍利子"));
          return false;
        }
      }
      refine.slot = slot;
      refine.id = alQ.id;
      refine.query = null;
      alx("");
      al8((writer) => writer.u8(4).u8(refine.kind).i32(alQ.id).i16(slot));
      return true;
    }
    function alB() {
      return Math.min(100, Math.floor((refine.query ? refine.query.rate : 0) + refine.luck * 3));
    }
    function alC(query) {
      if (!refineWin.win.visible || query.kind !== refine.kind) {
        return;
      }
      if (!query.ok) {
        emitNotice(getBarText("Amult_Mediator#不能升级或合成"));
        return;
      }
      let alQ = slotOf(query.slot);
      if (!alQ || alQ.id !== query.id) {
        return;
      }
      refine.query = query;
      let def = defOf(alQ.id),
        cost = query.cost;
      if (query.kind === 3) {
        let count = ala(1003),
          count2 = ala(1011);
        refineWin.setFaces(query.kind, true, [
          { def: def, x: 16, y: 41, tip: alg(alQ) },
          { def: defOf(1003), x: 15, y: 248, count: count, gray: count === 0, tip: alg(alf(1003)) },
          {
            def: defOf(1011),
            x: 68,
            y: 248,
            count: count2,
            gray: count2 === 0,
            tip: alg(alf(1011)),
          },
        ]);
        refineWin.setLuckHave(count2);
        refineWin.setData(query.kind, cost, cost <= al9(), query.need, query.need <= count, alB());
        return;
      }
      let amulet;
      if (query.kind === 2 && alQ.amulet) {
        let relic = record.relics.find((relic) => relic.id === query.next);
        amulet = {
          skill: alQ.amulet.skill,
          level: relic ? relic.grade : alQ.amulet.level + 1,
          relics: [],
        };
      } else {
        if (alQ.amulet) {
          amulet = { skill: 0, level: 0, relics: alQ.amulet.relics };
        }
      }
      let count = ala(9106),
        list = [{ def: def, x: 16, y: 43, tip: alg(alQ) }];
      if (query.next > 0 && defOf(query.next)) {
        list.push({ def: defOf(query.next), x: 16, y: 165, tip: alg(alf(query.next, amulet)) });
      }
      list.push({
        def: defOf(9106),
        x: 16,
        y: 248,
        count: count,
        gray: count === 0,
        tip: alg(alf(9106)),
      });
      refineWin.setFaces(query.kind, true, list);
      refineWin.setData(
        query.kind,
        cost,
        cost <= al9(),
        query.need,
        query.need <= count,
        query.rate,
      );
    }
    function alD(alP) {
      let query = refine.query;
      if (!query || refine.id === 0) {
        emitNotice(
          getBarText(
            alP === 1 ? "Amult_Mediator#请放入包裹中的护身符" : "Amult_Mediator#请放入舍利子",
          ),
        );
        return;
      }
      if (query.cost > al9()) {
        emitNotice(getBarText("Amult_Mediator#铜钱不足"));
        return;
      }
      if (alP === 3 && query.need > ala(1003)) {
        emitNotice(getBarText("Amult_Mediator#精炼石不足"));
        return;
      }
      let run = () => {
          refineWin.setBusy(true);
          refine.barText = getBarText(
            alP === 1
              ? "Amult_Mediator#护身符合成中"
              : alP === 2
                ? "Amult_Mediator#舍利子合成中"
                : "Amult_Mediator#武功类型重置中",
          );
          al8((writer) =>
            writer
              .u8(5)
              .u8(alP)
              .i32(refine.id)
              .i16(refine.slot)
              .i16(alP === 3 ? refine.luck : 0),
          );
        },
        alS = alP === 1 ? defOf(query.next) : undefined,
        level = al1.game.attr ? al1.game.attr.level : 0;
      if (alS && alS.limitGrade > level) {
        buildAlert2(al1.ui, {
          title: getBarText("Amult_Mediator#进阶"),
          text:
            a5d(getBarText("Amult_Mediator#进结合成"), [FF00002, alS.name]) +
            a5d(getBarText("Amult_Mediator#进结合成2"), [SG, alS.limitGrade]),
          buttons: [{ label: "Xác nhận", run: run }, { label: "Hủy bỏ" }],
        });
      } else {
        run();
      }
    }
    function emitItemBagOpen(slot) {
      let alQ = slotOf(slot);
      if (alQ) {
        inlay.slot = slot;
        inlay.id = alQ.id;
        bus.emit("item:bag-open");
        al8((writer) => writer.u8(1).i32(alQ.id).i16(slot));
      }
    }
    function alF() {
      inlay.slot = 0;
      inlay.id = 0;
      alw(false);
    }
    function askInlay(slot) {
      let alQ = slotOf(slot),
        def = alQ ? defOf(alQ.id) : undefined;
      if (!alQ || inlay.id === 0) {
        return;
      }
      if (!isRelic(def)) {
        emitNotice(getBarText("AmultAddSheLiZi_Mediator#该物品不是舍利子"));
        return;
      }
      let run = () =>
        al8((writer) => writer.u8(2).i32(inlay.id).i16(inlay.slot).i32(alQ.id).i16(slot));
      if (alQ.bind) {
        run();
      } else {
        buildAlert2(al1.ui, {
          text: a5d(getBarText("AmultAddSheLiZi_Mediator#镶嵌绑定提示"), [FF00002, SG]),
          buttons: [{ label: getBarText("#镶嵌"), run: run }, { label: getBarText("#取消") }],
        });
      }
    }
    function emitAudioPlay(record) {
      let alQ = slotOf(record.slot);
      if (!(!alQ || record.slot !== inlay.slot || alQ.id !== inlay.id)) {
        inlayWin.update(
          { def: defOf(alQ.id), tip: alg(alQ) },
          record.max,
          record.relics.map((relic) => ({
            def: defOf(relic.id),
            tip: alg({
              ...alf(relic.id, { skill: relic.skill, level: relic.level, relics: [] }),
              bind: true,
            }),
          })),
        );
        if (inlayWin.win.visible) {
          inlayWin.win.open();
        } else {
          inlayWin.win.open();
          bus.emit("audio:play", { id: id4 });
          alw(true);
        }
      }
    }
    function alI(alP) {
      let record = { def: defOf(113601), tip: alg(alf(113601)) };
      if (!alP) {
        thanLongWin.update(record, null, null);
        return;
      }
      let alR = slotOf(thanLong.slot),
        count = ala(9106);
      thanLongWin.update(
        record,
        { def: defOf(thanLong.id), tip: alg(alR) },
        { def: defOf(9106), count: count, tip: alg(alf(9106)) },
      );
    }
    function alJ() {
      thanLong.slot = 0;
      thanLong.id = 0;
      if (als() === "thanlong") {
        alx("");
      }
      if (thanLongWin.win.visible) {
        alI(false);
      }
    }
    function alK(slot) {
      let alQ = slotOf(slot),
        def = alQ ? defOf(alQ.id) : undefined;
      return !alQ || !def
        ? false
        : ald(def)
          ? ((thanLong.slot = slot),
            (thanLong.id = alQ.id),
            alx(""),
            al8((writer) => writer.u8(4).u8(4).i32(alQ.id).i16(slot)),
            true)
          : (emitNotice(getBarText("ShenLongAmult_Mediator#圣龙护身符查询失败")), false);
    }
    function alL(query) {
      if (thanLongWin.win.visible) {
        if (!query.ok) {
          alJ();
          emitNotice(getBarText("ShenLongAmult_Mediator#圣龙护身符查询失败"));
          alx("thanlong");
          return;
        }
        alI(true);
      }
    }
    function alM() {
      bar = new BarView(al1.ui);
      refineWin = new RefineView(al1.ui, getBarText, {
        tab: (kind) => alz(kind),
        put: () => alx("refine"),
        take: () => alz(refine.kind),
        start: (alP) => alD(alP),
        luck: (luckHave, alQ) => {
          refine.luck = alQ ? luckHave : 0;
          let query = refine.query;
          if (query && refine.kind === 3) {
            refineWin.setData(
              3,
              query.cost,
              query.cost <= al9(),
              query.need,
              query.need <= ala(1003),
              alB(),
            );
          }
        },
        close: () => {
          aly();
          refineWin.setBusy(false);
          tipView.hide();
        },
        alert: (text) => aln(text),
        tip: tip,
      });
      inlayWin = new InlayView(al1.ui, getBarText, {
        remove: (alP) => {
          if (inlay.id !== 0) {
            al8((writer) => writer.u8(3).i32(inlay.id).i16(inlay.slot).u8(alP));
          }
        },
        drop: (slot) => askInlay(slot),
        close: () => {
          alF();
          tipView.hide();
        },
        tip: tip,
      });
      thanLongWin = new ThanlongView(al1.ui, getBarText, {
        put: () => alx("thanlong"),
        take: () => alJ(),
        start: () => {
          if (thanLong.id === 0) {
            emitNotice(getBarText("ShenLongAmult_Mediator#请放入护身符"));
            return;
          }
          thanLongWin.setBusy(true);
          refine.barText = getBarText("ShenLongAmult_Mediator#护身符合成中");
          al8((writer) => writer.u8(5).u8(4).i32(thanLong.id).i16(thanLong.slot).i16(0));
        },
        close: () => {
          alJ();
          thanLongWin.setBusy(false);
          tipView.hide();
        },
        tip: tip,
      });
      if (al6()) {
        al6().onChange((alP) => {
          if (alP !== "bag" || inlay.id === 0) {
            return;
          }
          let alQ = slotOf(inlay.slot);
          if (!alQ || alQ.id !== inlay.id) {
            inlayWin.win.close();
          }
        });
      }
    }
    let alN = false;
    aiv(DATA_AMULET_JSON)
      .then((result) => {
        Object.assign(record, result);
        alM();
        alN = true;
        al1.game.amulet = {
          t: getBarText,
          refineWin: refineWin,
          inlayWin: inlayWin,
          thanLongWin: thanLongWin,
          bar: bar,
          refine: refine,
          inlay: inlay,
          thanLong: thanLong,
          askInlay: askInlay,
          isRelic: isRelic,
          defOf: defOf,
          slotOf: slotOf,
          luckMax: () => Math.min(9, record.luckStoneMax || 9),
        };
        bus.emit("amulet:ready", al1.game.amulet);
      })
      .catch((error) => {
        bus.emit("notice", { type: 1, text: "Không nạp được dữ liệu bùa hộ thân" });
        console.error("amulet: không nạp được " + DATA_AMULET_JSON, error);
      });
    socket.on(1091, (reader) => {
      let record = readRecord104(reader);
      if (alN && !reader.bad) {
        emitAudioPlay(record);
      }
    });
    socket.on(1092, (reader) => {
      let query = readRecord105(reader);
      if (!(!alN || reader.bad)) {
        if (query.kind === 4) {
          alL(query);
        } else {
          alC(query);
        }
      }
    });
    socket.on(1094, (reader) => {
      let record = readRecord107(reader);
      if (alN && !reader.bad) {
        bar.show(refine.barText, record.ms);
      }
    });
    socket.on(1093, (reader) => {
      let record = readRecord106(reader);
      if (!(!alN || reader.bad)) {
        bar.hide();
        bus.emit("audio:play", { id: record.ok ? VALUE_3346 : VALUE_3351 });
        if (record.kind === 4) {
          setTimeout(() => thanLongWin.setBusy(false), 500);
          if (thanLongWin.win.visible) {
            alJ();
          }
          return;
        }
        setTimeout(() => refineWin.setBusy(false), 500);
        if (!refineWin.win.visible) {
          aly();
          return;
        }
        if (record.kind === refine.kind && slotOf(record.slot)) {
          alA(record.slot);
        }
      }
    });
    bus.on("npc:function", (payload) => {
      if (!(!payload || !alN || !al6())) {
        if (payload.func === 20) {
          payload.handled = true;
          if (refineWin.win.visible) {
            refineWin.win.open();
          } else {
            refineWin.win.open();
            bus.emit("audio:play", { id: id4 });
            bus.emit("item:bag-open");
          }
          alz(1);
        } else {
          if (payload.func === 21) {
            payload.handled = true;
            if (thanLongWin.win.visible) {
              thanLongWin.win.open();
            } else {
              thanLongWin.win.open();
              bus.emit("audio:play", { id: id4 });
              bus.emit("item:bag-open");
            }
            alJ();
            alI(false);
          }
        }
      }
    });
    let alO = () => {
      if (alN) {
        refineWin.win.close();
        inlayWin.win.close();
        thanLongWin.win.close();
        bar.hide();
        tipView.hide();
      }
    };
    bus.on("self:info", alO);
    bus.on("scene:enter", alO);
    bus.on("net:state", ({ state }) => {
      if (state === "closed") {
        alO();
      }
    });
    al1.onKey("Escape", () => {
      if (alN) {
        if (als() !== "") {
          alx("");
        } else {
          if (inlayWin.win.visible) {
            inlayWin.win.close();
          } else {
            if (thanLongWin.win.visible) {
              thanLongWin.win.close();
            } else {
              if (refineWin.win.visible) {
                refineWin.win.close();
              }
            }
          }
        }
      }
    });
  },
});
