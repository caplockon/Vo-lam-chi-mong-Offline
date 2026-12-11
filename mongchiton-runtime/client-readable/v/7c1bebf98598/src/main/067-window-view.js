import "./066-abs-view.js";
import { i as buildCUp } from "../equipment/upgrade-progress.js";
import { a as a97 } from "../core/feature-registry.js";
import { c as agI } from "../ui-kit/item-icon.js";
import { b as aiv } from "../core/data-fetch.js";
import { i as aiD } from "../core/hotkeys-and-open-events.js";
import { a as buildTouch3 } from "../ui-kit/touch-mode.js";
import { f as getBox } from "../ui-kit/alert-dialog.js";
import { i as ajU } from "../ui-kit/window-placement.js";
import {
  Hs,
  Jf,
  LABELS31,
  VALUE_342,
  buildBtn9,
  buildIcon,
  ek,
  getBar4,
  getRoot3,
  src24,
  tk,
} from "./066-abs-view.js";
function buildAbs12(al1) {
  let root = getRoot3("div", "lk-abs lk-face");
  root.append(getRoot3("span", "lk-face-name", al1.name));
  if (al1.icon > 0) {
    buildIcon(root, "" + src24 + al1.icon + ".jpg");
  }
  return root;
}
var WindowView2 = class {
  constructor(al1, opts) {
    this.opts = opts;
    this.visible = false;
    this.root = getRoot3("div", "lk-window hidden");
    let style = this.root.style;
    style.width = opts.width + "px";
    style.height = opts.height + "px";
    style.marginLeft = -Math.round(opts.width / 2) + "px";
    style.marginTop = -Math.round(opts.height / 2) + "px";
    this.bar = getBar4(getRoot3("div", "lk-title"), LABELS31.title, { mode: "slice" });
    this.bar.append(getRoot3("span", "t-title lk-title-text", opts.title));
    this.bar.append(buildBtn9("lk-close", "Đóng", LABELS31.close, () => this.close()));
    this.canvas = getBar4(getRoot3("div", "lk-canvas"), LABELS31.canvas, { mode: "slice" });
    this.canvas.style.top = VALUE_342 - 1 + "px";
    this.canvas.style.height = opts.height - VALUE_342 + 1 + "px";
    this.root.append(this.canvas, this.bar);
    al1.append(this.root);
    this.root.addEventListener("pointerdown", () => ajU(this.root));
    this.enableDrag();
  }
  open() {
    if (!this.visible) {
      this.visible = true;
      this.root.classList.remove("hidden");
    }
    ajU(this.root);
  }
  close() {
    if (this.visible) {
      this.visible = false;
      this.root.classList.add("hidden");
      if (this.opts.onClose) {
        this.opts.onClose();
      }
    }
  }
  enableDrag() {
    let al1 = false,
      al2 = 0,
      al3 = 0;
    this.bar.addEventListener("pointerdown", (event) => {
      if (event.button !== 0 || (event.target && event.target.tagName === "BUTTON")) {
        return;
      }
      let rect = this.root.getBoundingClientRect();
      al1 = true;
      al2 = event.clientX - rect.left;
      al3 = event.clientY - rect.top;
      this.bar.setPointerCapture(event.pointerId);
    });
    this.bar.addEventListener("pointermove", (event) => {
      if (!al1) {
        return;
      }
      let style = this.root.style;
      style.marginLeft = "0";
      style.marginTop = "0";
      style.left = Math.max(0, event.clientX - al2) + "px";
      style.top = Math.max(0, event.clientY - al3) + "px";
    });
    let al4 = (event) => {
      if (al1) {
        al1 = false;
        this.bar.releasePointerCapture(event.pointerId);
      }
    };
    this.bar.addEventListener("pointerup", al4);
    this.bar.addEventListener("pointercancel", al4);
  }
};
function readRecord195(reader) {
  return { ok: reader.u8() === 1, slot: reader.i16() };
}
var DATA_LUCKYCARD_JSON = "data/luckycard.json";
var Nst = "#00ff00";
a97({
  name: "luckycard",
  init(al1) {
    al1.addStyle("css/luckycard.css");
    let { socket, bus } = al1,
      record = { text: {} },
      getTextContent = (alm) => (alm in record.text ? record.text[alm] : ""),
      items = () => al1.game.items,
      emitNotice = (text) => bus.emit("notice", { type: 1, text: text }),
      win,
      putBtn,
      absElement,
      alb = false,
      api = null;
    bus.on("luckycard:m-noi", (payload) => {
      payload.api = api;
    });
    let equip = { slot: 0, id: 0 },
      ale = false;
    function alf() {
      if (ale) {
        ale = false;
        if (items()) {
          items().pickOnce(null);
        }
      }
    }
    function alg() {
      let alm = items();
      if (alm) {
        ale = true;
        alm.pickOnce((slot) => {
          ale = false;
          if (!alj(slot) && !ale) {
            alg();
          }
        });
      }
    }
    function alh() {
      absElement.textContent = "";
      let alm = equip.slot > 0 && items() ? items().def(equip.id) : undefined;
      if (alm) {
        let anchor = buildAbs12(alm),
          slot = equip.slot;
        anchor.addEventListener("pointerenter", (event) =>
          items().tooltip.show(
            equip.id,
            () => items().describeSlot(slot),
            event.clientX,
            event.clientY,
            { anchor: anchor },
          ),
        );
        anchor.addEventListener("pointermove", (event) =>
          items().tooltip.move(event.clientX, event.clientY),
        );
        anchor.addEventListener("pointerleave", () => items().tooltip.hide());
        absElement.append(anchor);
      }
      putBtn.textContent = getTextContent(equip.slot > 0 ? "#取出装备" : "#放入装备");
    }
    function ali() {
      equip.slot = 0;
      equip.id = 0;
      if (items()) {
        items().tooltip.hide();
      }
      alh();
    }
    function alj(slot) {
      let slot2 = items().store.slots.get(slot),
        alo = slot2 ? items().def(slot2.id) : undefined;
      return !slot2 || !alo
        ? false
        : alo.kind !== 2
          ? (emitNotice(getTextContent("#您所放入的物品类型不是装备")), false)
          : ((equip.slot = slot), (equip.id = slot2.id), alh(), true);
    }
    function buildAbs() {
      win = new WindowView2(al1.ui, {
        title: getTextContent("#属性打造卡"),
        width: 260,
        height: 180,
        onClose: () => {
          alf();
          ali();
        },
      });
      let canvas = win.canvas;
      absElement = Hs(getRoot3("div", "lk-abs"), 32, 22);
      let guide = Hs(getRoot3("div", "lk-abs lk-text lk-guide"), 85, 25, 160, 80);
      Jf(
        guide,
        tk(
          getTextContent(
            "ShuxingDazaokaPanel#使用属性打造卡可以将条相同附加属性的装备升级为条相同属性的装1",
          ),
          [Nst],
        ),
      );
      let onPut = () => {
          if (equip.slot > 0) {
            alf();
            ali();
          } else {
            alg();
          }
        },
        onOk = () => {
          if (equip.slot === 0) {
            emitNotice(getTextContent("#请放入装备"));
            return;
          }
          socket.send(1105, (writer) => writer.i32(equip.id).i16(equip.slot));
        };
      putBtn = Hs(
        buildBtn9("lk-abs lk-small", getTextContent("#放入装备"), LABELS31.small, onPut),
        22,
        70,
      );
      let absElement2 = Hs(
        buildBtn9("lk-abs lk-second", getTextContent("#确定"), LABELS31.second, onOk),
        110,
        115,
      );
      api = {
        win: win,
        equip: equip,
        putBtn: putBtn,
        onPut: onPut,
        onOk: onOk,
        t: getTextContent,
        items: items,
      };
      bus.emit("luckycard:ready", api);
      canvas.append(
        ek(Hs(getRoot3("div", "lk-abs"), 30, 20), "slot"),
        absElement,
        guide,
        putBtn,
        absElement2,
      );
      if (items()) {
        items().onChange((alr) => {
          if (alr !== "bag" || equip.slot === 0) {
            return;
          }
          let slot = items().store.slots.get(equip.slot);
          if (!slot || slot.id !== equip.id) {
            ali();
          }
        });
      }
    }
    aiv(DATA_LUCKYCARD_JSON)
      .then((result) => {
        Object.assign(record, result);
        buildAbs();
        alb = true;
      })
      .catch((error) => {
        bus.emit("notice", { type: 1, text: "Không nạp được dữ liệu Bùa May Mắn" });
        console.error("luckycard: không nạp được " + DATA_LUCKYCARD_JSON, error);
      });
    socket.on(1106, () => {
      if (alb) {
        win.open();
      }
    });
    socket.on(1107, (reader) => {
      let record = readRecord195(reader);
      if (!(!alb || reader.bad || !record.ok)) {
        emitNotice(getTextContent("#装备属性打造成功"));
        if (win.visible && equip.slot === record.slot) {
          alh();
        }
      }
    });
    let all = () => {
      if (alb) {
        win.close();
      }
    };
    bus.on("self:info", all);
    bus.on("net:state", ({ state }) => {
      if (state === "closed") {
        all();
      }
    });
    al1.onKey("Escape", () => {
      if (alb) {
        if (ale) {
          ale = false;
        } else {
          if (win.visible) {
            win.close();
          }
        }
      }
    });
  },
});
var PACKET7 = Object.freeze({ Info: 1123, Use: 1124 });
var PACKET8 = Object.freeze({ Open: 1125, Info: 1126, Result: 1127 });
var kinds = Object.freeze([
  [1, "#青龙战纹"],
  [2, "#朱雀战纹"],
  [3, "#白虎战纹"],
  [4, "#玄武战纹"],
]);
function readRecord196(reader) {
  return { ok: reader.u8() === 1, slot: reader.i16(), kind: reader.u8() };
}
function readRecord197(reader) {
  return { ok: reader.u8() === 1, slot: reader.i16() };
}
var DATA_TUTENG_JSON = "data/tuteng.json";
var HG = "#00ff00";
var FF00005 = "#ff0000";
var FF99122 = "#ff9912";
a97({
  name: "tuteng",
  init(al1) {
    al1.addStyle("css/luckycard.css");
    al1.addStyle("css/tuteng.css");
    let { socket, bus } = al1,
      record = { text: {} },
      getTextContent = (second) => (second in record.text ? record.text[second] : ""),
      items = () => al1.game.items,
      emitNotice = (text) => bus.emit("notice", { type: 1, text: text }),
      win,
      putBtn,
      okBtn,
      absElement,
      absElement2,
      list,
      dropBtn,
      alf = false,
      equip = { slot: 0, id: 0, kind: 0 },
      slot = 0,
      first = 0,
      alj = false,
      api = null;
    bus.on("tuteng:m-noi", (payload) => {
      payload.api = api;
    });
    function all() {
      if (alj) {
        alj = false;
        if (items()) {
          items().pickOnce(null);
        }
      }
    }
    function alm(root) {
      if (
        buildTouch3() ||
        !root ||
        typeof window > "u" ||
        typeof root.getBoundingClientRect != "function"
      ) {
        return;
      }
      let rect = win.root.getBoundingClientRect(),
        rect2 = root.getBoundingClientRect();
      if (!(rect.width > 0 && rect2.width > 0)) {
        return;
      }
      let alA = Math.max(
          0,
          Math.round(window.innerHeight / 2 - Math.max(rect.height, rect2.height) / 2),
        ),
        alB = Math.max(
          0,
          Math.min(
            Math.round(window.innerWidth / 2 - rect.width),
            Math.round(window.innerWidth - rect.width - rect2.width),
          ),
        ),
        style = win.root.style;
      style.marginLeft = "0";
      style.marginTop = "0";
      style.left = alB + "px";
      style.top = alA + "px";
      root.style.left = alB + Math.round(rect.width) + "px";
      root.style.top = alA + "px";
      root.style.right = "auto";
    }
    function aln() {
      let alx = items();
      if (alx) {
        alj = true;
        alx.bag.open();
        alm(alx.bag.root);
        alx.pickOnce((slot) => {
          alj = false;
          sendInfo(slot);
        });
      }
    }
    function alo() {
      absElement.textContent = "";
      let alx = equip.slot > 0 && items() ? items().def(equip.id) : undefined;
      if (alx) {
        let anchor = buildAbs12(alx),
          slot = equip.slot;
        anchor.addEventListener("pointerenter", (event) =>
          items().tooltip.show(
            equip.id,
            () => items().describeSlot(slot),
            event.clientX,
            event.clientY,
            { anchor: anchor },
          ),
        );
        anchor.addEventListener("pointermove", (event) =>
          items().tooltip.move(event.clientX, event.clientY),
        );
        anchor.addEventListener("pointerleave", () => items().tooltip.hide());
        absElement.append(anchor);
      }
      putBtn.textContent = getTextContent(equip.slot > 0 ? "#取出装备" : "#放入装备");
      okBtn.disabled = equip.slot === 0;
      let kind = kinds.find(([first2]) => first2 === first);
      absElement2.textContent = getTextContent(kind ? kind[1] : "#请选择");
    }
    function alp() {
      equip.slot = 0;
      equip.id = 0;
      equip.kind = 0;
      slot = 0;
      if (items()) {
        items().tooltip.hide();
      }
      alo();
    }
    function sendInfo(slot2) {
      if (!items().store.slots.get(slot2)) {
        emitNotice(getTextContent("#请放入包裹中的物品"));
        return;
      }
      slot = slot2;
      socket.send(PACKET7.Info, (writer) => writer.i16(slot2));
    }
    function onPut() {
      if (equip.slot > 0) {
        all();
        alp();
      } else {
        aln();
      }
    }
    function onPick(first2) {
      first = first2;
      agI(list, true);
      alo();
    }
    function onOk() {
      if (!(okBtn.disabled || first === 0)) {
        if (first === equip.kind) {
          getBox({ text: getTextContent("#请替换其他属性战纹！"), root: al1.ui });
          return;
        }
        if (equip.slot === 0) {
          emitNotice(getTextContent("#请放入装备"));
          return;
        }
        socket.send(PACKET7.Use, (writer) => writer.i16(equip.slot).u8(first));
      }
    }
    function buildWindow() {
      win = new WindowView2(al1.ui, {
        title: getTextContent("#图腾属性替换卡"),
        width: 306,
        height: 230,
        onClose: () => {
          all();
          agI(list, true);
          alp();
        },
      });
      win.root.classList.add("tdd-window");
      let canvas = win.canvas;
      putBtn = Hs(
        buildBtn9("lk-abs lk-small", getTextContent("#放入装备"), LABELS31.small, onPut),
        16,
        14,
      );
      absElement = Hs(getRoot3("div", "lk-abs"), 26, 42);
      let kindsText = Hs(getRoot3("div", "lk-abs lk-text tdd-kinds"), 80, 27, 220);
      Jf(
        kindsText,
        "<font color='" +
          HG +
          "\x27>" +
          getTextContent("#青龙战纹攻击增强") +
          "\x20" +
          getTextContent("#朱雀战纹伤害反弹") +
          "<br>" +
          getTextContent("#白虎战纹忽视防御") +
          "\x20" +
          getTextContent("#玄武战纹伤害减免") +
          "</font>",
      );
      let guide = Hs(getRoot3("div", "lk-abs lk-text tdd-guide"), 15, 88, 285);
      Jf(
        guide,
        tk(
          getTextContent(
            "TutengShuxingTihuankaPanel#玩家装备图腾属性达到梦幻满值忽视防御最高伤害反弹伤害减免攻击",
          ),
          [HG, FF00005],
        ),
      );
      let absElement3 = Hs(
        getRoot3("div", "lk-abs lk-text tdd-orange", getTextContent("#请选择图腾战纹：")),
        80,
        14,
      );
      absElement3.style.color = FF99122;
      let bar = getBar4(Hs(getRoot3("div", "lk-abs tdd-input"), 173, 11, 68), "inputBg", {
        mode: "slice",
      });
      absElement2 = Hs(getRoot3("div", "lk-abs lk-text tdd-grade"), 175, 14);
      dropBtn = Hs(
        buildBtn9("lk-abs tdd-drop", "", "bottomButton", () => buildCUp(list, dropBtn)),
        242,
        12,
      );
      list = getBar4(Hs(getRoot3("div", "lk-abs tdd-list hidden"), 170, 30), "backGroud", {
        mode: "slice",
      });
      for (let [first, second] of kinds) {
        let root = getRoot3("button", "tdd-list-row", getTextContent(second));
        root.type = "button";
        root.dataset.kind = String(first);
        root.addEventListener("click", () => onPick(first));
        list.append(root);
      }
      okBtn = Hs(
        buildBtn9("lk-abs lk-second", getTextContent("#确定"), LABELS31.second, onOk),
        130,
        162,
      );
      canvas.append(
        putBtn,
        ek(Hs(getRoot3("div", "lk-abs"), 24, 40), "slot"),
        absElement,
        kindsText,
        guide,
        absElement3,
        bar,
        absElement2,
        dropBtn,
        okBtn,
        list,
      );
      api = {
        win: win,
        equip: equip,
        t: getTextContent,
        items: items,
        onPut: onPut,
        onOk: onOk,
        onPick: onPick,
        get pick() {
          return first;
        },
        kinds: kinds,
        putBtn: putBtn,
        okBtn: okBtn,
        guide: guide,
        kindsText: kindsText,
      };
      bus.emit("tuteng:ready", api);
      alo();
      if (items()) {
        items().onChange((alF) => {
          if (alF !== "bag" || equip.slot === 0) {
            return;
          }
          let slot = items().store.slots.get(equip.slot);
          if (!slot || slot.id !== equip.id) {
            alp();
          }
        });
      }
    }
    aiv(DATA_TUTENG_JSON)
      .then((result) => {
        Object.assign(record, result);
        buildWindow();
        alf = true;
      })
      .catch((error) => {
        bus.emit("notice", { type: 1, text: "Không nạp được dữ liệu Thẻ Đồ Đằng" });
        console.error("tuteng: không nạp được " + DATA_TUTENG_JSON, error);
      });
    socket.on(PACKET8.Open, () => {
      if (alf) {
        if (!aiD()) {
          win.open();
        }
      }
    });
    socket.on(PACKET8.Info, (reader) => {
      let record = readRecord196(reader);
      if (!alf || reader.bad || !win.visible || record.slot !== slot) {
        return;
      }
      slot = 0;
      let slot2 = items() ? items().store.slots.get(record.slot) : null;
      if (!(!record.ok || !slot2)) {
        equip.slot = record.slot;
        equip.id = slot2.id;
        equip.kind = record.kind;
        alo();
      }
    });
    socket.on(PACKET8.Result, (reader) => {
      let record = readRecord197(reader);
      if (!(!alf || reader.bad || !record.ok || !win.visible || record.slot !== equip.slot)) {
        sendInfo(record.slot);
      }
    });
    let alw = () => {
      if (alf) {
        win.close();
      }
    };
    bus.on("self:info", alw);
    bus.on("net:state", ({ state }) => {
      if (state === "closed") {
        alw();
      }
    });
    al1.onKey("Escape", () => {
      if (alf) {
        if (alj) {
          alj = false;
        } else {
          if (win.visible) {
            win.close();
          }
        }
      }
    });
  },
});
