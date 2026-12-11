import {
  G as g,
  a as LABELS,
  c as i,
  d as j,
  e as VALUE_2500,
  f as n,
  g as q,
  j as getBtn,
  l as s,
  o as buildAbs,
  p as x,
  q as getCheck1,
  u as Win,
} from "./treasure-window-frame.js";
var R = Object.freeze({
    7004: { title: "#成就福袋", mark: "lockPrize", start: "#开始", take: "#领奖", auto: true },
    9180: { title: "#无量秘藏", mark: "lockTreasure", start: "#开启", take: "#领取", auto: false },
    9221: { title: "#紫金宝箱", mark: "lockRare", start: "#开启", take: "#领取", auto: false },
    9222: { title: "#钻石宝箱", mark: "lockRare", start: "#开启", take: "#领取", auto: false },
  }),
  O = { tao: null };
function _(index) {
  return index < 5
    ? [index * 54, 0]
    : index < 9
      ? [216, (index - 4) * 52 - (index === 8 ? 1 : 0)]
      : index < 13
        ? [(12 - index) * 54, 207]
        : [0, (16 - index) * 52];
}
function E(A, result) {
  return A === 64 + result
    ? -1
    : A < 8
      ? 250 - A * 30
      : A > 48 + result + 6 && A < 64 + result
        ? (A - (48 + result + 6) + 1) * 50
        : 45;
}
var LockView = class {
  constructor(ctx, boxId, env) {
    this.boxId = boxId;
    this.env = env;
    let kind = R[boxId];
    this.kind = kind;
    let G = env.t;
    this.win = new Win(ctx.ui, {
      title: G(kind.title),
      width: 289,
      height: 305,
      className: "tg-lock",
      onClose: () => this.onClose(),
    });
    let canvas = this.win.canvas;
    canvas.append(
      s(j(i("div", "tg-abs"), 10, 2), "lockBg"),
      s(j(i("div", "tg-abs"), 90, 82), kind.mark),
    );
    this.startBtn = j(
      getBtn("tg-abs tg-second", G(kind.start), LABELS.second, () => this.start()),
      156,
      90,
    );
    this.takeBtn = j(
      getBtn("tg-abs tg-second", G(kind.take), LABELS.second, () => this.take()),
      156,
      120,
    );
    q(this.startBtn, false);
    q(this.takeBtn, false);
    canvas.append(this.startBtn, this.takeBtn);
    this.autoTake = false;
    this.autoStart = false;
    this.check1 = getCheck1((autoTake) => {
      this.autoTake = autoTake;
    });
    this.check2 = getCheck1((autoStart) => {
      this.autoStart = autoStart;
    });
    j(this.check1.node, 91, 147);
    j(this.check2.node, 91, 167);
    let absElement = j(i("div", "tg-abs tg-text tg-orange", G("#开奖后自动领奖")), 115, 149),
      absElement2 = j(i("div", "tg-abs tg-text tg-orange", G("#领奖后自动开始")), 115, 169);
    canvas.append(this.check1.node, absElement, this.check2.node, absElement2);
    for (let K of [this.check1.node, this.check2.node, absElement, absElement2]) {
      n(K, !kind.auto);
    }
    this.slots = j(i("div", "tg-abs tg-lock-slots"), 20, 11);
    canvas.append(this.slots);
    this.faces = [];
    this.awards = [];
    this.result = 0;
    this.playing = false;
    this.spinning = false;
    this.sd = 0;
    this.ti = 0;
    this.timer = 0;
    this.nhanTimer = 0;
    this.lit = -1;
  }
  get visible() {
    return this.win.visible;
  }
  show() {
    this.win.open();
  }
  face(award) {
    let items = this.env.items,
      D = items() ? items().def(award.id) : undefined,
      anchor = buildAbs(D, { count: award.count, quality: award.quality, hot: award.hot });
    x(anchor, items, award.id, () => (items() && D ? items().describe(g(award, D)) : null));
    return anchor;
  }
  clearSlots() {
    this.stopTimer();
    this.slots.textContent = "";
    this.faces = [];
    this.lit = -1;
  }
  buttons(opEnabled, opEnabled2) {
    clearTimeout(this.nhanTimer);
    this.nhanTimer = 0;
    q(this.startBtn, opEnabled);
    q(this.takeBtn, opEnabled2);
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
        let node = this.face(award),
          [markX, second] = _(index);
        this.slots.append(j(node, markX, second));
        this.faces.push(node);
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
      this.slots.append(j(this.face(lost.hit), 78, 92));
      this.spinning = false;
      this.onResult();
      if (this.autoStart) {
        this.start();
      }
      this.buttons(true, false);
    }
  }
  start() {
    if (this.visible) {
      this.playing = true;
      this.env.send.roll(this.boxId);
      this.buttons(false, false);
    }
  }
  take() {
    if (!(!this.visible || this.takeBtn.disabled)) {
      this.env.send.receive(this.boxId);
      this.buttons(false, false);
      this.nhanTimer = setTimeout(() => {
        this.nhanTimer = 0;
        if (this.visible) {
          this.buttons(false, true);
        }
      }, VALUE_2500);
    }
  }
  onRoll(effect, pos = 0) {
    if (!effect) {
      this.buttons(false, true);
      this.playing = false;
      return;
    }
    if (pos > 0) {
      this.result = this.awards.findIndex((award) => award.pos === pos) + 1;
    }
    if (!(this.faces.length === 0 || this.result <= 0)) {
      this.playing = true;
      q(this.startBtn, false);
      this.spinning = true;
      this.stopTimer();
      this.timer = setTimeout(() => this.turn(), 350);
    }
  }
  turn() {
    this.timer = 0;
    if (this.faces.length === 0) {
      return;
    }
    if (this.ti > this.faces.length - 1) {
      this.ti = 0;
    }
    if (this.lit >= 0 && this.faces[this.lit]) {
      this.faces[this.lit].classList.remove("tg-glow");
    }
    this.faces[this.ti].classList.add("tg-glow");
    this.lit = this.ti;
    this.ti++;
    this.sd++;
    let A = E(this.sd, this.result);
    if (A < 0) {
      this.showResult();
      return;
    }
    this.timer = setTimeout(() => this.turn(), A);
  }
  showResult() {
    let award = this.awards[this.result - 1];
    if (award) {
      this.slots.append(j(this.face(award), 78, 92));
    }
    this.spinning = false;
    this.onResult();
  }
  onResult() {
    this.playing = false;
    this.buttons(false, true);
    if (this.autoTake) {
      this.take();
    }
    if (!this.visible) {
      this.env.send.check();
    }
  }
  clear() {
    this.buttons(false, false);
    this.stopTimer();
    this.faces = [];
    this.awards = [];
    this.playing = false;
  }
  stopTimer() {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = 0;
    }
  }
  onClose() {
    this.stopTimer();
    this.autoTake = false;
    this.autoStart = false;
    this.check1.set(false);
    this.check2.set(false);
    this.playing = false;
    let A = this.env.items();
    if (A && A.tooltip) {
      A.tooltip.hide();
    }
    if (this.boxId !== 7004) {
      this.env.send.check();
    }
    this.spinning = false;
  }
};
export { R as a, O as b, _ as c, LockView as d };
