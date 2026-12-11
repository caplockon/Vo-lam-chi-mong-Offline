import {
  G as f,
  a as LABELS2,
  b as k,
  c as m,
  d as n,
  e as VALUE_2500,
  f as q,
  g as s,
  h as t,
  i as getHelp,
  j as getBtn,
  k as buildIconBtn,
  l as D,
  m as L,
  n as S,
  o as buildAbs,
  p as Z,
  q as getCheck1,
  r as getBar,
  s as AbsView,
  u as Win,
} from "./treasure-window-frame.js";
var FF9912 = "#ff9912",
  color = "#1e90ff",
  color2 = "#00ff00",
  color3 = "#9933fa",
  FFFFFF = "#ffffff",
  FFFF00 = "#ffff00",
  FF0000 = "#ff0000",
  FBF992 = "#fbf992",
  LABELS = Object.freeze({
    3011: "TwitchGift_MsgReceivedProxy#经验金松果",
    3012: "TwitchGift_MsgReceivedProxy#真气金松果",
    3013: "TwitchGift_MsgReceivedProxy#秘籍金松果",
    3014: "TwitchGift_MsgReceivedProxy#宝石金松果",
    3015: "TwitchGift_MsgReceivedProxy#十星紫装金松果",
  }),
  P = Object.freeze({
    3100: {
      name: "#蓝榛子",
      color: color,
      stars: "#3-5星紫装",
      more: "SquirrelGiftPanel#兑换信息2",
      markX: 278,
    },
    3200: {
      name: "#绿榛子",
      color: color2,
      stars: "#3-7星紫装",
      more: "SquirrelGiftPanel#兑换信息3",
      markX: 303,
    },
    3300: {
      name: "#紫榛子",
      color: color3,
      stars: "#3-10星紫装",
      more: "SquirrelGiftPanel#兑换信息4",
      markX: 328,
    },
  }),
  o = (color, a5) => "<font color='" + color + "\x27>" + a5 + "</font>",
  joined = ["#准备好榛子", "点显示宝贝按钮", "开始兑换", "停住礼品", "领取礼品"].join("→"),
  ot = [
    ["100   ", "#经验金榛子", "#内含16颗修为丹，其中八颗为：神武修为丹"],
    ["300   ", "#真气金榛子", "#内含16颗真气丹，其中八颗为：神武真气丹"],
    ["600   ", "#秘籍金榛子", "#内含16本完整秘籍，所有极品秘籍均可出现"],
    ["1000  ", "#宝石金榛子", "#内含16颗宝石，所有品级宝石均会出现多颗"],
    ["1500  ", "#满星金榛子", "#内含16件满星装备，其中至少4件满星武器"],
  ],
  at = [
    [89, 100, "#经验金榛子", "#内含16颗修为丹，其中八颗为：神武修为丹"],
    [108, 300, "#真气金榛子", "#内含16颗真气丹，其中八颗为：神武真气丹"],
    [150, 600, "#秘籍金榛子", "#内含16本完整秘籍，所有极品秘籍均可出现"],
    [209, 1000, "#宝石金榛子", "#内含16颗宝石，所有品级宝石均会出现多颗"],
    [277, 1500, "#10星紫装金榛子", "#内含16件10星紫装，其中至少4件10星紫武器"],
  ];
function Y(a4, hammer) {
  let a6 = 0;
  if (a4 && a4.store && a4.store.slots) {
    for (let [first, second] of a4.store.slots) {
      if (first >= 100 && second && second.id === hammer) {
        a6 += second.count;
      }
    }
  }
  return a6;
}
var GoldView = class {
    constructor(ctx, a5, env) {
      this.ctx = ctx;
      this.env = env;
      this.gold = a5.gold || 0;
      let a7 = env.t;
      this.win = new Win(ctx.ui, {
        title: a7("#寻宝"),
        width: 392,
        height: 363,
        className: this.gold ? "tg-gold" : "tg-squirrel",
        onClose: () => this.onClose(),
      });
      let canvas = this.win.canvas;
      canvas.append(D(n(m("div", "tg-abs"), 10, 2), "squirrelBg"));
      this.guo = n(
        m("div", "tg-abs tg-text tg-lead6" + (this.gold ? " tg-center tg-yellow" : "")),
        15,
        7,
        365,
        50,
      );
      let steps = n(
        m("div", "tg-abs tg-text tg-lead6" + (this.gold ? " tg-center" : "")),
        15,
        52,
        365,
        50,
      );
      if (this.gold) {
        getHelp(
          this.guo,
          o(FFFF00, a7("#您打开的是【金榛子】兑奖界面") + "<br>") +
            o(FFFF00, a7("#该榛子内含：16颗修为丹，其中八颗为：神武修为丹")),
        );
        getHelp(
          steps,
          o(color2, a7("#请点显示宝贝按钮开始兑奖，出现奖品后点“停”选中奖品") + "。<br>") +
            o(color2, a7("#最后领取奖品到包裹中（请在兑奖前至少留出一个背包空格）")),
        );
      } else {
        getHelp(steps, o(color2, a7("#寻宝流程") + "：<br>") + o(color2, a7(joined)));
      }
      this.steps = steps;
      canvas.append(this.guo, steps);
      this.autoTake = false;
      this.autoStart = false;
      this.check1 = getCheck1((autoTake) => {
        this.autoTake = autoTake;
      });
      this.check2 = getCheck1((autoStart) => {
        this.autoStart = autoStart;
      });
      n(this.check1.node, 22, 295);
      n(this.check2.node, 173, 295);
      let absElement = n(m("div", "tg-abs tg-text tg-green", a7("#兑换后自动领走宝物")), 44, 297),
        absElement2 = n(
          m("div", "tg-abs tg-text tg-green", a7("#领宝后自动开始下轮兑换")),
          195,
          297,
        );
      canvas.append(this.check1.node, absElement, this.check2.node, absElement2);
      for (let ad of [this.check1.node, this.check2.node, absElement, absElement2]) {
        q(ad, !!this.gold);
      }
      canvas.append(D(n(m("div", "tg-abs tg-squirrel-img"), 253, 103), "squirrel", { fit: false }));
      if (!this.gold) {
        this.friendBtn = n(
          getBtn("tg-abs tg-second", a7("#友好度"), LABELS2.second, () => env.openFriend()),
          183,
          256,
        );
        canvas.append(this.friendBtn);
      }
      this.showBtn = n(
        getBtn("tg-abs tg-second", a7("#显示宝贝"), LABELS2.second, () =>
          env.send.open(this.giftType),
        ),
        277,
        236,
      );
      this.startBtn = n(
        getBtn("tg-abs tg-second", a7("#开始"), LABELS2.second, () => this.startSpin()),
        277,
        236,
      );
      this.stopBtn = n(
        getBtn("tg-abs tg-second", a7("#停"), LABELS2.second, () => this.stopSpin()),
        277,
        236,
      );
      this.takeBtn = n(
        getBtn("tg-abs tg-second", a7("#领宝"), LABELS2.second, () => this.take()),
        277,
        236,
      );
      let ac = (ae) => "<font color='" + FFFFFF + "\x27>" + ae + "</font>";
      S(ctx.ui, this.showBtn, ac(a7("#点击显示宝贝按钮后开始使用榛子兑换奖品")));
      S(ctx.ui, this.startBtn, ac(a7("#点击开始按钮后，将进入宝贝筛选流程")));
      S(
        ctx.ui,
        this.stopBtn,
        ac(a7(this.gold ? "GoldSquirrelGiftPanel#点击停按钮" : "SquirrelGiftPanel#点击停按钮")),
      );
      S(ctx.ui, this.takeBtn, ac(a7("#将奖品领取到您的包裹中，从而获得奖品")));
      canvas.append(this.showBtn, this.startBtn, this.stopBtn, this.takeBtn);
      this.slots = n(m("div", "tg-abs"), 1, 4);
      canvas.append(this.slots);
      this.pineBtns = {};
      if (!this.gold) {
        let list = [
          [3100, LABELS2.pineBlue, 280, "#用【蓝榛子】跟寻宝鼠兑奖"],
          [3200, LABELS2.pineGreen, 305, "#用【绿榛子】跟寻宝鼠兑奖"],
          [3300, LABELS2.pinePurple, 330, "#用【紫榛子】跟寻宝鼠兑奖"],
        ];
        for (let [first, drop, markX, fourth] of list) {
          let absElement = n(
            buildIconBtn("tg-abs tg-pine", drop, a7(P[first].name), () => this.pick(first)),
            markX,
            198,
          );
          S(ctx.ui, absElement, o(P[first].color, a7(fourth)));
          this.pineBtns[first] = absElement;
          canvas.append(absElement);
        }
        this.mark = n(m("div", "tg-abs tg-pine-mark hidden"), 278, 198);
        canvas.append(this.mark);
      }
      this.shovelHost = n(m("div", "tg-abs"), 193, 138);
      canvas.append(this.shovelHost);
      this.dig = new AbsView("hidden", k.dig);
      n(this.dig.node, 192 - k.dig.w / 2, 210 - k.dig.h / 2);
      canvas.append(this.dig.node);
      this.giftType = this.gold || 0;
      this.faces = [];
      this.awards = [];
      this.prize = null;
      this.result = 0;
      this.turns = 0;
      this.lit = 0;
      this.last = 0;
      this.stopping = false;
      this.timer = 0;
      this.wait = 0;
      this.sent = false;
      this.nhanTimer = 0;
      this.setLingjiang();
    }
    get visible() {
      return this.win.visible;
    }
    face(award) {
      let items = this.env.items,
        a6 = items() ? items().def(award.id) : undefined,
        anchor = buildAbs(a6, { count: award.count, quality: award.quality, hot: award.hot });
      Z(anchor, items, award.id, () => (items() && a6 ? items().describe(f(award, a6)) : null));
      return anchor;
    }
    stopTimers() {
      this.sent = false;
      if (this.nhanTimer) {
        clearTimeout(this.nhanTimer);
        this.nhanTimer = 0;
      }
      if (this.timer) {
        clearTimeout(this.timer);
        this.timer = 0;
      }
      if (this.wait) {
        clearTimeout(this.wait);
        this.wait = 0;
      }
    }
    clearSlots() {
      this.stopTimers();
      this.slots.textContent = "";
      this.faces = [];
      this.prize = null;
      this.dig.hide();
    }
    buttons(opEnabled, opEnabled2, opEnabled3, opEnabled4) {
      s(this.startBtn, opEnabled);
      s(this.takeBtn, opEnabled2);
      s(this.showBtn, opEnabled3);
      s(this.stopBtn, opEnabled4);
    }
    pineEnabled(opEnabled) {
      for (let key of Object.keys(this.pineBtns)) {
        s(this.pineBtns[key], opEnabled);
      }
    }
    setLingjiang() {
      this.clearSlots();
      this.awards = [];
      s(this.startBtn, false);
      q(this.startBtn, true);
      q(this.showBtn, false);
      s(this.showBtn, true);
      q(this.stopBtn, true);
      s(this.stopBtn, false);
      s(this.takeBtn, false);
      q(this.takeBtn, true);
      this.pineEnabled(true);
    }
    refreshShovel() {
      let a4 = this.env.items(),
        giftType = this.giftType,
        a6 = this.drawShovel();
      this.turns = 0;
      let a7 = this.env.t,
        a8 = P[giftType];
      if (!this.gold && a8) {
        n(this.mark, a8.markX, 198);
        q(this.mark, a6 === 0);
        getHelp(
          this.guo,
          "<font color='" +
            FF9912 +
            "\x27>" +
            a7("#送寻宝鼠一个") +
            o(a8.color, "【" + a7(a8.name) + "】") +
            "，" +
            a7("#有几率换到") +
            "：<br></font>" +
            o(color3, a7(a8.stars)) +
            o(FFFFFF, "，" + a7(a8.more)),
        );
      }
      this.pineEnabled(true);
      if (a6 === 0) {
        s(this.showBtn, false);
        if (this.pineBtns[giftType]) {
          s(this.pineBtns[giftType], false);
        }
      } else {
        s(this.showBtn, true);
      }
    }
    drawShovel() {
      let a4 = this.env.items(),
        giftType = this.giftType,
        count = Y(a4, giftType),
        a7 = a4 ? a4.def(giftType) : undefined;
      this.shovelHost.textContent = "";
      let anchor = buildAbs(a7, { count: count });
      anchor.classList.toggle("tg-gray", count === 0);
      n(anchor, 0, 0);
      if (a4 && a7) {
        Z(anchor, this.env.items, giftType, () =>
          a4.describe(
            f(
              { id: giftType, pos: 0, quality: 1, count: count, hot: false, stars: 0, opts: [] },
              a7,
            ),
          ),
        );
      }
      this.shovelHost.append(anchor);
      return count;
    }
    onDefs() {
      let a4 = this.env.items();
      if (
        this.visible &&
        this.giftType &&
        a4 &&
        a4.def(this.giftType) &&
        !this.shovelHost.querySelector(".has-icon")
      ) {
        this.drawShovel();
      }
    }
    open(giftType) {
      this.win.open();
      this.setLingjiang();
      if (this.gold) {
        this.giftType = this.gold;
        getHelp(this.guo, this.env.t(LABELS[this.gold]));
      } else {
        if (P[giftType]) {
          this.giftType = giftType;
        } else {
          let a5 = this.env.items();
          this.giftType = [3300, 3200, 3100].find((hammer) => Y(a5, hammer) > 0) || 3300;
        }
      }
      this.refreshShovel();
      if (!this.gold) {
        this.env.send.friend();
      }
      if (this.autoStart) {
        this.env.send.open(this.giftType);
      }
    }
    pick(giftType) {
      this.giftType = giftType;
      this.refreshShovel();
      this.env.send.friend();
    }
    setItems(items) {
      if (this.visible) {
        this.refreshShovel();
        this.giftType = items.box;
        this.clearSlots();
        this.pineEnabled(false);
        this.awards = items.awards;
        this.result = items.result;
        items.awards.forEach((award, index) => {
          let node = this.face(award);
          this.slots.append(n(node, 20 + (index % 4) * 38, 110 + Math.floor(index / 4) * 38));
          this.faces.push(node);
        });
        q(this.showBtn, true);
        q(this.startBtn, false);
        if (this.gold) {
          getHelp(this.guo, this.env.t(LABELS[this.gold]));
        }
        if (this.autoStart || items.resume) {
          this.startSpin();
        } else {
          this.buttons(true, false, false, false);
        }
      }
    }
    setLost(lost) {
      if (this.visible) {
        this.giftType = lost.box;
        this.clearSlots();
        this.awards = [];
        this.prize = lost.hit;
        this.slots.append(n(this.face(lost.hit), 192, 210));
        this.pineEnabled(false);
        q(this.showBtn, true);
        s(this.startBtn, false);
        q(this.startBtn, true);
        s(this.stopBtn, false);
        q(this.takeBtn, false);
        this.buttons(false, true, false, false);
        if (this.gold) {
          getHelp(this.guo, this.env.t(LABELS[this.gold]));
        }
        if (this.autoStart) {
          this.env.send.open(lost.box);
        }
        this.onResult();
      }
    }
    startSpin() {
      if (this.faces.length !== 0) {
        s(this.startBtn, false);
        q(this.startBtn, true);
        q(this.stopBtn, false);
        this.buttons(false, false, false, true);
        this.win.root.dataset.giuKhiDi = "1";
        this.stopping = false;
        this.stopTimers();
        this.timer = setTimeout(() => this.turn(), 350);
      }
    }
    stopSpin() {
      s(this.takeBtn, true);
      q(this.takeBtn, false);
      this.stopping = true;
    }
    turn() {
      this.timer = 0;
      this.turns++;
      let faceCount = this.faces.length;
      if (faceCount > 0) {
        if (this.faces[this.lit]) {
          this.faces[this.lit].select(false);
        }
        let a5 = Math.floor(Math.random() * faceCount);
        for (; faceCount > 1 && a5 === this.last;) {
          a5 = Math.floor(Math.random() * faceCount);
        }
        this.lit = a5;
        this.last = a5;
        this.faces[a5].select(true);
      }
      if (this.stopping) {
        this.showResult();
        return;
      }
      if (this.autoTake && this.turns > 10) {
        s(this.stopBtn, false);
        s(this.takeBtn, true);
        q(this.takeBtn, false);
        this.timer = setTimeout(() => {
          this.timer = 0;
          this.showResult();
        }, 45);
        return;
      }
      this.timer = setTimeout(() => this.turn(), 45);
    }
    showResult() {
      if (this.faces.length === 0) {
        return;
      }
      let award = this.awards[this.result - 1];
      s(this.stopBtn, false);
      if (this.faces[this.lit]) {
        this.faces[this.lit].select(false);
      }
      if (this.faces[this.result - 1]) {
        this.faces[this.result - 1].select(true);
      }
      if (award) {
        this.prize = award;
        this.slots.append(n(this.face(award), 192, 210));
      }
      this.dig.play(() => this.dig.hide());
      if (!this.gold && this.autoTake) {
        this.wait = setTimeout(() => {
          this.wait = 0;
          this.onResult();
        }, 1000);
      } else {
        this.onResult();
      }
    }
    onResult() {
      this.buttons(false, !this.sent, false, false);
      if (this.autoTake) {
        this.take();
      }
    }
    take() {
      if (!(!this.visible || this.takeBtn.disabled)) {
        this.sent = true;
        this.env.send.receive(this.giftType);
        s(this.takeBtn, false);
        clearTimeout(this.nhanTimer);
        this.nhanTimer = setTimeout(() => {
          this.nhanTimer = 0;
          if (this.sent && this.visible) {
            s(this.takeBtn, true);
          }
        }, VALUE_2500);
        if (!this.gold) {
          this.env.send.friend();
        }
      }
    }
    onNext(giftType) {
      this.giftType = giftType;
      if (this.visible) {
        if (this.sent) {
          this.setLingjiang();
        }
        this.refreshShovel();
        if (this.autoStart) {
          this.env.send.open(this.giftType);
        }
      }
    }
    clear() {
      s(this.startBtn, false);
      s(this.takeBtn, false);
      q(this.takeBtn, true);
      this.stopTimers();
      this.faces = [];
      this.awards = [];
    }
    onClose() {
      delete this.win.root.dataset.giuKhiDi;
      this.stopTimers();
      this.dig.hide();
      this.autoTake = false;
      this.autoStart = false;
      this.check1.set(false);
      this.check2.set(false);
      let a4 = this.env.items();
      if (a4 && a4.tooltip) {
        a4.tooltip.hide();
      }
      if (!this.gold) {
        this.env.send.check();
      }
    }
  },
  FriendView = class {
    constructor(ctx, env) {
      this.env = env;
      let a6 = env.t;
      this.win = new Win(ctx.ui, {
        title: a6("#寻宝鼠友好度"),
        width: 392,
        height: 363,
        className: "tg-friend",
      });
      let canvas = this.win.canvas,
        list = [
          ["#蓝榛子", 1, 20, "pineBlue"],
          ["#绿榛子", 2, 143, "pineGreen"],
          ["#紫榛子", 3, 268, "pinePurple"],
        ];
      for (let [first, second, markX, mark] of list) {
        let absElement = n(m("div", "tg-abs tg-text tg-lead16"), markX, 10);
        getHelp(
          absElement,
          o(FBF992, "            【" + a6(first) + "】") +
            "<br>" +
            o(FF9912, a6("#每颗增加友好度") + "：" + second),
        );
        canvas.append(absElement, D(n(m("div", "tg-abs"), markX + 20, 10), mark));
      }
      canvas.append(L(n(m("div", "tg-abs"), 10, 60, 373, 190), LABELS2.box, { mode: "slice" }));
      let a9 = ot,
        absElement = n(m("div", "tg-abs tg-text tg-lead8"), 16, 65);
      getHelp(
        absElement,
        o(color2, a6("#当与寻宝鼠友好度达到对应数值时，她会送您对应的金榛子") + "：") +
          "<br>" +
          o(
            FBF992,
            "      " + a6("#幸运值") + "\t                       " + a6("#对应奖励") + "\x09",
          ) +
          "<br>" +
          a9
            .map(
              ([first, second, third]) =>
                o(FFFFFF, first + a6(second) + "     " + a6(third)) + "<br>",
            )
            .join("") +
          o(color2, a6("#当友好度达到1500时，可以领取总计：五颗不同的金榛子")) +
          "<br>",
      );
      canvas.append(absElement);
      let absElement2 = n(m("div", "tg-abs tg-text tg-lead8"), -50, 255);
      getHelp(
        absElement2,
        o(FF9912, a6("#注意：友好度将在每晚24点固定清零，重新计数，请及时领走奖励")),
      );
      this.points = n(m("div", "tg-abs tg-text tg-lead6"), 16, 255, 300, 50);
      getHelp(this.points, o(FBF992, a6("#当前友好度") + "：       XX/1500"));
      canvas.append(absElement2, this.points);
      canvas.append(D(n(m("div", "tg-abs tg-friend-bar"), 75, 275), "barBg", { fit: false }));
      this.bar = getBar("barGreen", 205, 5);
      canvas.append(n(this.bar.node, 82, 278));
      this.bar.set(0, 1500);
      let ac = at;
      for (let [markX, second, third, fourth] of ac) {
        let absElement = D(n(m("div", "tg-abs tg-friend-gold"), markX, 270), "pineGold");
        S(
          ctx.ui,
          absElement,
          o(FF9912, "【" + a6(third) + "】") +
            "<br>" +
            o(color2, t(a6("SquirrelGiftYouhaoduPanel#与寻宝鼠的友好度"), [second])) +
            "<br>" +
            o(FF0000, a6(fourth)) +
            "<br>" +
            o(color, "【" + a6("#双击金榛子可以打开兑奖界面") + "】") +
            "<br>",
          { dx: 15, dy: 25 },
        );
        canvas.append(absElement);
      }
      this.counts = n(m("div", "tg-abs tg-text tg-lead6"), 16, 295, 300, 50);
      getHelp(this.counts, o(FBF992, a6("#可领数量") + "：     XX    XX    XX    XX    XX"));
      canvas.append(this.counts);
      this.claimBtn = n(
        getBtn("tg-abs tg-second", a6("#领取金榛子"), LABELS2.second, () => env.send.claim()),
        300,
        290,
      );
      canvas.append(this.claimBtn);
      this.state = { points: 0, awards: [] };
    }
    get visible() {
      return this.win.visible;
    }
    set(points, awards) {
      let a6 = this.env.t,
        a7 = (a8) => (awards[a8] === undefined ? 0 : awards[a8]);
      this.state = { points: points, awards: awards };
      getHelp(this.points, o(color2, a6("#当前友好度") + "：       " + points + "/1500"));
      this.bar.set(points % 1501, 1500);
      getHelp(
        this.counts,
        o(
          color2,
          a6("#可领数量") +
            "      " +
            a7(0) +
            "     " +
            a7(1) +
            "           " +
            a7(2) +
            "                 " +
            a7(3) +
            "                      " +
            a7(4),
        ),
      );
    }
  };
export { joined as a, ot as b, at as c, Y as d, GoldView as e, FriendView as f };
