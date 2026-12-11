import { i as NUMBERS, n as NUMBERS2, p as VALUE_43200 } from "./meridian-packets.js";
import { E as LABELS, a as LABELS2 } from "./progress-labels.js";
import { a as getWin } from "../settings/canvas-window.js";
import {
  c as getRoot,
  d as F,
  e as buildText,
  f as H,
  g as buildImg,
  i as getWoundFrame,
  j as buildLine,
  k as getClaim2,
  n as buildCheck,
  o as getTextContent,
  r as getSlot,
} from "../ui-kit/drawer-controls.js";
import { a as LABELS3, c as W, e as X, f as buildLine2 } from "../ui-kit/text-format.js";
import { a as Z } from "../ui-kit/title-tooltip.js";
import { f as getBox } from "../ui-kit/alert-dialog.js";
import { i as a1, s as buildMwBack } from "../ui-kit/window-placement.js";
var id = 1015,
  VALUE_15000 = 15000,
  BiguanView = class {
    constructor(record) {
      this.cx = record;
      this.st = null;
      this.busy = false;
      this.timer = 0;
      this.win = getWin(record.ui, {
        kind: "panel_btn",
        title: LABELS.title,
        w: 340,
        h: 337,
        className: "mr-biguan",
        onClose: () => {
          clearInterval(this.timer);
          this.timer = 0;
          this.confirm.close();
        },
      });
      this.confirm = new Confirm(record, (a7) => this.send(a7));
      let body = this.win.body;
      this.hour = buildText(144, 56, "mr-c-white mr-center", "0", 29);
      this.minute = buildText(210, 56, "mr-c-white mr-center", "0", 29);
      this.exp = buildText(138, 165, "mr-c-white");
      this.zhenqi = buildText(138, 195, "mr-c-white");
      this.note = buildText(45, 80, "mr-c-orange", "", 285);
      this.claim = F(
        getClaim2("secondButton", LABELS.claim, () => this.ask(false)),
        110,
        273,
      );
      this.claim2 = getClaim2("secondButton", LABELS.claimDouble, () => this.ask(true));
      this.claim2.style.position = "absolute";
      this.claim2.style.right = "15px";
      this.claim2.style.top = "273px";
      let a5 = F(
          getClaim2("secondButton", LABELS.buy, () => record.buyItem(id)),
          15,
          273,
        ),
        a6 = F(
          buildCheck(true, () => {}),
          23,
          12,
        );
      a6.disabled = true;
      Z(a6, LABELS.autoLocked);
      a6.classList.add("mr-biguan-auto");
      body.append(
        a6,
        buildText(45, 11, "mr-c-orange mr-biguan-line", LABELS.autoOpen),
        buildText(45, 30, "mr-c-green mr-biguan-line", LABELS.autoNote),
        a5,
        buildLine(10, 51, 320),
        getWoundFrame("box", 10, 120, 320, 108),
        buildText(45, 56, "mr-c-white", LABELS.time),
        getWoundFrame("countBg", 138, 55, 37, 19),
        getWoundFrame("countBg", 204, 55, 37, 19),
        this.hour,
        buildText(178, 56, "mr-c-white", LABELS.hour),
        this.minute,
        buildText(244, 56, "mr-c-white", LABELS.minute),
        buildText(32, 235, "mr-c-blue", LABELS.tip),
        buildText(45, 134, "mr-c-white", LABELS.gain),
        getWoundFrame("countBg", 135, 164, 70, 19),
        getWoundFrame("countBg", 135, 194, 70, 19),
        buildText(45, 165, "mr-c-white", LABELS.exp),
        this.exp,
        buildText(45, 195, "mr-c-white", LABELS.zhenqi),
        this.zhenqi,
        this.note,
        this.claim,
        this.claim2,
      );
    }
    get visible() {
      return this.win.visible;
    }
    open() {
      this.busy = false;
      this.win.open();
      this.cx.request.biguan();
      clearInterval(this.timer);
      this.timer = setInterval(() => this.cx.request.biguan(), VALUE_15000);
      this.render();
    }
    close() {
      this.win.close();
    }
    toggle() {
      if (this.visible && buildMwBack(this.win.root)) {
        a1(this.win.root);
      } else {
        if (this.visible) {
          this.close();
        } else {
          this.open();
        }
      }
    }
    setState(state) {
      this.st = state;
      this.render();
    }
    onResult(a3) {
      this.busy = false;
      this.render();
      if (a3 && a3.status === NUMBERS.OK) {
        let a4 =
          a3.act === NUMBERS2.ClaimDouble
            ? "Biguan_MsgReceivedProxy#领取双倍闭关收益成功"
            : "Biguan_MsgReceivedProxy#领取闭关收益成功";
        getBox({ root: this.cx.ui, cls: "mr-alert", text: W(LABELS2[a4], [a3.a, a3.b]) });
      }
    }
    ask(a3) {
      let a4 = this.st;
      if (!(this.busy || !a4)) {
        this.confirm.show(a3, a3 ? a4.exp * 2 : a4.exp, a3 ? a4.zhenqi * 2 : a4.zhenqi);
      }
    }
    send(a3) {
      if (!this.busy) {
        this.busy = true;
        this.render();
        this.cx.send.biguan(a3);
        setTimeout(() => {
          if (this.busy) {
            this.busy = false;
            this.render();
          }
        }, 3000);
      }
    }
    render() {
      let a3 = this.st;
      if (!this.visible || !a3) {
        return;
      }
      this.hour.textContent = String(Math.floor(a3.sec / 3600));
      this.minute.textContent = String(Math.floor((a3.sec % 3600) / 60));
      this.exp.textContent = getTextContent(a3.exp);
      this.zhenqi.textContent = getTextContent(a3.zhenqi);
      H(this.note, [[a3.sec >= VALUE_43200 ? LABELS.full : LABELS.note, ""]]);
      let a4 = a3.exp <= 0 && a3.zhenqi <= 0;
      this.claim.disabled = this.busy || a4;
      this.claim2.disabled = this.busy || a4;
    }
  };
function z(a3) {
  let a4 = a3.bag ? a3.bag() : null;
  return !a4 || !a4.store
    ? { count: -1, def: undefined }
    : { count: a4.store.countOf(id), def: a4.def(id) };
}
var Confirm = class {
  constructor(record, claim) {
    this.cx = record;
    this.claim = claim;
    this.double = false;
    this.watching = false;
    this.win = getWin(record.ui, {
      kind: "panel_btn",
      title: LABELS2["AffirmancePanel#闭关设定与收益"],
      w: 273,
      h: 260,
      className: "mr-biguan-confirm",
    });
    let body = this.win.body;
    this.tip = F(getRoot("div", "mr-bq-tip mr-wrap"), 22, 12, 232);
    this.tip1 = buildText(133, 80, "mr-c-blue");
    this.slot = getSlot();
    F(this.slot.root, 40, 87);
    this.exp = buildText(189, 114, "mr-c-white mr-center", "", 58);
    this.zhenqi = buildText(189, 142, "mr-c-white mr-center", "", 58);
    let a6 = F(
      getClaim2("smallButton", LABELS2["AffirmancePanel#购买"], () => record.buyItem(id)),
      40,
      135,
    );
    a6.classList.add("mr-bq-buy");
    this.ok = F(
      getClaim2("secondButton", "", () => this.confirm()),
      30,
      195,
    );
    this.ok.classList.add("mr-bq-ok");
    let claim2 = getClaim2("secondButton", LABELS2["AffirmancePanel#我再想想"], () => this.close());
    claim2.style.position = "absolute";
    claim2.style.right = "30px";
    claim2.style.top = "195px";
    claim2.classList.add("mr-bq-cancel");
    body.append(
      buildImg("ui.biguan.affirmance.ui", 10, 2),
      this.tip,
      this.tip1,
      buildText(100, 115, "mr-c-white", LABELS2["AffirmancePanel#人物经验值"]),
      this.exp,
      buildText(100, 143, "mr-c-white", LABELS2["AffirmancePanel#人物真气储量"]),
      this.zhenqi,
      this.slot.root,
      a6,
      this.ok,
      claim2,
    );
  }
  get visible() {
    return this.win.visible;
  }
  show(double, a4, a5) {
    this.double = double;
    let a6 =
      LABELS2[double ? "AffirmancePanel#消耗一个闭关令符" : "AffirmancePanel#确认领取单倍闭关收益"];
    buildLine2(this.tip, X(W(a6, [LABELS3.ORANGE, LABELS3.GREEN]), LABELS3.WHITE), undefined, true);
    this.tip1.textContent =
      LABELS2[double ? "AffirmancePanel#双倍收益如下" : "AffirmancePanel#单倍收益如下"];
    this.ok.textContent = LABELS2[double ? "AffirmancePanel#领取双倍" : "AffirmancePanel#领取单倍"];
    this.exp.textContent = String(a4);
    this.zhenqi.textContent = String(a5);
    this.paintCharm();
    this.watch();
    if (this.visible) {
      a1(this.win.root);
    }
    this.win.open();
  }
  watch() {
    let a3 = this.cx.bag ? this.cx.bag() : null;
    if (!(this.watching || !a3 || !a3.onChange)) {
      this.watching = true;
      a3.onChange((a4) => {
        if ((a4 === "bag" || a4 === "defs") && this.visible) {
          this.paintCharm();
        }
      });
    }
  }
  paintCharm() {
    let { count, def } = z(this.cx);
    this.slot.set({ id: id, name: def ? def.name : "", icon: def ? def.icon : 0 });
    this.slot.root.classList.toggle("mr-gray", count === 0);
  }
  confirm() {
    let double = this.double;
    this.close();
    if (double && z(this.cx).count === 0) {
      getBox({
        root: this.cx.ui,
        cls: "mr-alert",
        title: LABELS2["Biguan_BiguanMediator#闭关收益领取"],
        text: LABELS2["Biguan_BiguanMediator#您的背包中没有闭关令符"].replace("Khômg", "Không"),
      });
      return;
    }
    this.claim(double ? NUMBERS2.ClaimDouble : NUMBERS2.Claim);
  }
  close() {
    this.win.close();
  }
};
export { id as a, BiguanView as b };
