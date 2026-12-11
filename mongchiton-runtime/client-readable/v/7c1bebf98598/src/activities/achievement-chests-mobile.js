import { a as CSS_M_THANH_TUU_CSS, b as buildI } from "../character/achievements-mobile-kit.js";
import {
  A as getWin,
  F as buildNut,
  G as getTick,
  ba as getHead,
  p as o,
  q as s,
  r as buildChu,
} from "../ui-kit/mobile-window.js";
import { a as u, b as z, c as A, d as LockView } from "./achievement-chests.js";
import "../character/achievement-art.js";
import { G as F } from "./treasure-window-frame.js";
import { e as src } from "../rewards/welfare-art.js";
import { d as H } from "../ui-kit/item-tooltip-bindings.js";
import "../ui-kit/art-button.js";
import "../ui-kit/ui-scale.js";
import "../ui-kit/title-tooltip.js";
import "../ui-kit/tooltip-placement.js";
import "../ui-kit/art-loader.js";
import "../ui-kit/alert-dialog.js";
import "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
var VALUE_195_5 = 195.5,
  VALUE_61 = 61,
  NUMBERS = { x: 316.5, y: 301.5 };
function P(index) {
  let [first, second] = A(index);
  return {
    x: VALUE_195_5 + Math.round(first / 54) * VALUE_61,
    y: VALUE_195_5 + Math.round(second / 52) * VALUE_61,
  };
}
var NenView = class {
  constructor(J, boxId, env) {
    this.boxId = boxId;
    this.env = env;
    let M = env.t,
      Q = u[boxId],
      win = getWin({
        tieuDe: M(Q.title),
        x: 165,
        y: 138,
        w: 364,
        h: 443,
        tieuDeW: 219,
        ten: "mtt mtt-tui",
        onDong: () => this.onClose(),
        neCan: true,
      });
    this.cs = win;
    this.win = {
      get visible() {
        return win.mo;
      },
      open: () => win.hien(),
      close: () => win.dong(),
    };
    buildI(win.el, "tui-nen", 165, 138, 364, 443);
    this.slots = s(o("div", "mtt-pane"), { x: 0, y: 0 });
    win.el.append(this.slots);
    this.startBtn = buildNut({
      chu: M(Q.start),
      kieu: "nho",
      x: 260,
      y: 386,
      w: 82,
      h: 48,
      tat: true,
      khe: { x: 10 },
      vao: win.el,
      onBam: () => this.start(),
    });
    this.takeBtn = buildNut({
      chu: M(Q.take),
      kieu: "nho",
      x: 352,
      y: 386,
      w: 82,
      h: 48,
      tat: true,
      khe: { x: 10 },
      vao: win.el,
      onBam: () => this.take(),
    });
    this.autoTake = false;
    this.autoStart = false;
    let getCheck1 = (x, chu, onDoi) => {
      let tick = getTick({ x: x, y: 529, chu: chu, vao: win.el, khe: { x: 10 }, onDoi: onDoi });
      tick.el.classList.add("mtt-tick");
      tick.el.querySelector(".mk-tick-chu").replaceChildren(buildChu(chu, "mtt-nhan"));
      return { set: (Z) => tick.datBat(Z) };
    };
    this.check1 = getCheck1(185, M("#开奖后自动领奖"), (autoTake) => {
      this.autoTake = autoTake;
    });
    this.check2 = getCheck1(321, M("#领奖后自动开始"), (autoStart) => {
      this.autoStart = autoStart;
    });
    if (!Q.auto) {
      win.el.querySelectorAll(".mtt-tick").forEach((item) => {
        item.style.display = "none";
      });
    }
    this.faces = [];
    this.awards = [];
    this.result = 0;
    this.playing = false;
    this.spinning = false;
    this.sd = 0;
    this.ti = 0;
    this.timer = 0;
    this.lit = -1;
  }
  face(award, x, y) {
    let items = this.env.items,
      Q = items() ? items().def(award.id) : undefined,
      hinh = Q && Q.icon > 0 ? "" + src + Q.icon + ".jpg" : "",
      head = getHead({
        x: x,
        y: y,
        co: 60,
        hinh: hinh,
        so: award.count > 1 ? award.count : "",
        pc: award.quality,
        nhan: Q ? Q.name : "",
        vao: this.slots,
      });
    H(head.el, () => ({
      id: award.id,
      count: award.count,
      quality: award.quality,
      inst: Q ? F(award, Q) : undefined,
    }));
    return head.el;
  }
  clearSlots() {
    this.stopTimer();
    this.slots.textContent = "";
    this.faces = [];
    this.lit = -1;
  }
  setItems(items) {
    if (!(!this.visible || (this.playing && !items.resume))) {
      this.playing = false;
      this.spinning = false;
      this.clearSlots();
      this.awards = items.awards;
      this.result = items.result;
      this.sd = 0;
      this.ti = 0;
      items.awards.forEach((award, index) => {
        let M = P(index);
        this.faces.push(this.face(award, M.x, M.y));
      });
      if (items.resume) {
        this.buttons(false, false);
        return;
      }
      this.buttons(true, false);
      if (this.autoStart) {
        this.start();
      }
    }
  }
  setLost(lost) {
    if (!(this.playing || !this.visible)) {
      this.clearSlots();
      this.awards = [];
      this.face(lost.hit, NUMBERS.x, NUMBERS.y);
      this.spinning = false;
      this.onResult();
      if (this.autoStart) {
        this.start();
      }
      this.buttons(true, false);
    }
  }
  showResult() {
    let award = this.awards[this.result - 1];
    if (award) {
      this.face(award, NUMBERS.x, NUMBERS.y);
    }
    this.spinning = false;
    this.onResult();
  }
  onClose() {
    this.stopTimer();
    this.autoTake = false;
    this.autoStart = false;
    this.check1.set(false);
    this.check2.set(false);
    this.playing = false;
    let J = this.env.items();
    if (J && J.tooltip) {
      J.tooltip.hide();
    }
    this.spinning = false;
  }
};
Object.setPrototypeOf(NenView.prototype, LockView.prototype);
function N(J) {
  J.addStyle(CSS_M_THANH_TUU_CSS);
  z.tao = (K, boxId, env) => new NenView(K, boxId, env);
}
export { N as dung, P as oZeplin };
