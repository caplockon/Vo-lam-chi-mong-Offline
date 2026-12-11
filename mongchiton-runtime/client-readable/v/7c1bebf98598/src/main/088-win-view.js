import "./087-src.js";
import { a as LABELS95 } from "../activities/wishing-bag.js";
import {
  G as a82,
  a as LABELS96,
  c as a85,
  d as a86,
  f as a87,
  g as a88,
  i as getHelp,
  j as getBtn,
  m as a8e,
  o as buildAbs4,
  s as AbsView4,
  t as buildAlert4,
  u as Win4,
} from "../activities/treasure-window-frame.js";
import { d as agN } from "../ui-kit/item-tooltip-bindings.js";
import { s as LABELS122, x as akr } from "../ui-kit/art-cache.js";
var VALUE_594 = 59;
var VALUE_74 = 74;
var ROT_180 = 180;
var x2 = 115;
var y3 = 100;
var NUMBERS36 = [0, 115, 230, 230, 230, 115, 0, 0];
var NUMBERS37 = [0, 0, 0, 100, 200, 200, 200, 100];
var VALUE_130 = 130;
var VALUE_2502 = 250;
var VALUE_2007 = 200;
var VALUE_2503 = 250;
var VALUE_150 = 150;
var movie = { file: "res/data/mc/qiankuandai/qiu.swf", frames: 30, w: 86, h: 86 };
function jo(value130, al2, al3) {
  let now = performance.now(),
    al5 = (al6) => {
      let al7 = value130 <= 0 ? 1 : Math.min(1, (al6 - now) / value130);
      al2(al7);
      if (al7 < 1) {
        requestAnimationFrame(al5);
      } else {
        if (al3) {
          al3();
        }
      }
    };
  requestAnimationFrame(al5);
}
var AbsView3 = class {
  constructor(env, item) {
    this.env = env;
    this.node = a85("div", "tg-abs qk-card");
    this.front = a85("div", "qk-card-bg");
    this.back = a85("div", "qk-card-bg");
    akr(this.front, LABELS122.UI, "ui.qiankundai.kapai.1", { mode: "background", fit: false });
    akr(this.back, LABELS122.UI, "ui.qiankundai.kapai.2", { mode: "background", fit: false });
    this.faceBox = a86(a85("div", "tg-abs qk-card-face"), 11, 20);
    this.node.append(this.back, this.front, this.faceBox);
    this.x = 0;
    this.y = 0;
    this.rot = 0;
    this.alpha = 1;
    this.selected = false;
    this.goods = null;
    this.setItem(item);
    this.showItem();
  }
  setItem(item) {
    if (!item) {
      return;
    }
    this.goods = item;
    this.faceBox.replaceChildren();
    let node = buildAbs4(this.env.def(item.id), {
      count: item.count,
      quality: item.quality,
      hot: item.hot,
    });
    agN(node, () => {
      let goods = this.goods;
      if (!goods || !this.faceShown) {
        return null;
      }
      let al4 = this.env.def(goods.id),
        inst =
          al4 && (goods.stars > 0 || (goods.opts && goods.opts.length))
            ? a82({ ...goods, pos: 0, bind: true }, al4)
            : undefined;
      return { id: goods.id, count: goods.count, quality: goods.quality, bind: true, inst: inst };
    });
    this.faceBox.append(node);
  }
  redraw() {
    let faceShown = this.faceShown;
    this.setItem(this.goods);
    a87(this.faceBox, !faceShown);
  }
  showItem() {
    this.faceShown = true;
    a87(this.faceBox, false);
    a87(this.front, false);
    a87(this.back, true);
  }
  hideItem() {
    this.faceShown = false;
    a87(this.faceBox, true);
    a87(this.front, true);
    a87(this.back, false);
  }
  setRot(rot) {
    this.rot = ((rot % 360) + 360) % 360;
    if (this.rot <= (ROT_180 - 0) / 2) {
      this.showItem();
    } else {
      this.hideItem();
    }
    this.apply();
  }
  moveTo(x, y) {
    this.x = x;
    this.y = y;
    this.apply();
  }
  apply() {
    let style = this.node.style;
    style.left = this.x - VALUE_594 / 2 + "px";
    style.top = this.y + "px";
    style.transform = this.rot ? "rotateY(" + this.rot + "deg)" : "";
    style.opacity = String(this.alpha);
  }
  setSelect(select) {
    this.selected = select;
    this.node.classList.toggle("is-select", select);
  }
  set clickable(clickable) {
    this.node.classList.toggle("is-click", !!clickable);
  }
  get clickable() {
    return this.node.classList.contains("is-click");
  }
};
var Orb = class {
  constructor(al1) {
    this.node = a85("div", "tg-abs qk-orb");
    let orbImgElement = a85("div", "qk-orb-img");
    akr(orbImgElement, LABELS122.UI, "ui.qiankundai.qiu.kuang", { mode: "background", fit: false });
    this.mask = a85("div", "qk-orb-mask");
    this.qi = a85("div", "qk-orb-img qk-orb-qi");
    akr(this.qi, LABELS122.UI, "ui.qiankundai.qiu.qi", { mode: "background", fit: false });
    this.mask.append(this.qi);
    this.glow = new AbsView4("hidden qk-orb-glow", movie);
    this.node.append(orbImgElement, this.mask, this.glow.node);
    this.value = 0;
    this.tip = a8e(a85("div", "tg-tip qk-orb-tip hidden"), LABELS96.tip, { mode: "slice" });
    al1.append(this.tip);
    this.node.addEventListener("pointerenter", () => this.showTip());
    this.node.addEventListener("pointermove", (event) => this.moveTip(event));
    this.node.addEventListener("pointerleave", () => a87(this.tip, true));
  }
  update(al1) {
    this.value = al1;
    a87(this.node, al1 <= 0);
    let al2 = 86 * (Math.min(al1, 100) / 100);
    this.mask.style.height = al2 + "px";
    this.mask.style.top = 86 - al2 + "px";
    this.qi.style.top = -(86 - al2) + "px";
    if (al1 >= 100) {
      let al3 = () =>
        this.glow.play(() => {
          if (this.value >= 100) {
            al3();
          }
        });
      if (this.glow.timer === 0) {
        al3();
      }
    } else {
      this.glow.stop();
      a87(this.glow.node, true);
    }
  }
  showTip() {
    getHelp(
      this.tip,
      "<font color='#ffff00'>" +
        LABELS95["当前混沌之气"] +
        ":" +
        this.value +
        "%</font><br><font color='#00ff00'>" +
        LABELS95["当混沌之气达到满值时将有一定几率触发免费的超级大奖"] +
        "</font>",
    );
    a87(this.tip, false);
  }
  moveTip(event) {
    let rect = this.tip.offsetParent
      ? this.tip.offsetParent.getBoundingClientRect()
      : { left: 0, top: 0 };
    this.tip.style.left = event.clientX - rect.left + 10 + "px";
    this.tip.style.top = event.clientY - rect.top + 10 + "px";
  }
};
function Gk(root, text, label, label2, run, run2) {
  buildAlert4(root, {
    text: text,
    buttons: [
      { label: label, run: run },
      { label: label2, run: run2 },
    ],
  });
}
var WinView2 = class {
  constructor(env) {
    this.env = env;
    this.hasLing = false;
    this.cards = [];
    this.live = [];
    this.win = new Win4(env.ui, { title: "", width: 413, height: 555, className: "qk-win" });
    this.rawClose = this.win.close.bind(this.win);
    this.win.close = () => this.onClose();
    let canvas = this.win.canvas,
      absElement = a86(a85("div", "tg-abs qk-board-bg"), 10, 97);
    akr(absElement, LABELS122.UI, "ui.qiankundai.ui", { mode: "background", fit: false });
    let absElement2 = a86(
        a8e(a85("div", "tg-abs"), "box_transparence", { mode: "slice" }),
        10,
        2,
        394,
        470,
      ),
      absElement3 = a86(
        a8e(a85("div", "tg-abs"), LABELS96.box, { mode: "slice" }),
        12,
        95,
        390,
        375,
      );
    absElement3.classList.add("qk-box");
    this.orb = new Orb(env.ui);
    a86(this.orb.node, 413 / 2 - 43, 555 / 2 - 25 - 43);
    this.ft = a86(
      a85("div", "tg-abs tg-text tg-red", LABELS95["本局游戏有机会获得的极品有:"]),
      20,
      8,
    );
    this.best = a86(a85("div", "tg-abs tg-text tg-yellow qk-best"), 30, 28, 370);
    this.ft1 = a86(
      a85(
        "div",
        "tg-abs tg-text tg-red qk-wrap",
        LABELS95["如果对当前的物品不满意，可以点击免费刷新按钮进行刷新。"],
      ),
      20,
      63,
      390,
    );
    this.refreshBtn = getBtn(
      "tg-abs tg-second qk-refresh",
      LABELS95["免费刷新"] + "( )",
      LABELS96.second,
      () => env.onRefresh(),
    );
    a86(this.refreshBtn, 140, 390);
    this.startBtn = getBtn("tg-abs tg-second", LABELS95["开始游戏"], LABELS96.second, () =>
      this.onStart(),
    );
    a86(this.startBtn, 160, 480);
    this.ft3 = a86(a85("div", "tg-abs tg-text qk-right"), 140, 423, 210);
    this.ft4 = a86(
      a85("div", "tg-abs tg-text qk-right", LABELS95["玄黄石"] + ":\x20"),
      140,
      445,
      210,
    );
    this.bagNum = a86(a85("div", "tg-abs tg-text", "0"), 350, 423);
    this.stoneNum = a86(a85("div", "tg-abs tg-text", "0"), 350, 445);
    this.layer = a86(a85("div", "tg-abs qk-layer"), 90, 110);
    canvas.append(
      absElement2,
      absElement,
      absElement3,
      this.orb.node,
      this.ft,
      this.best,
      this.ft1,
      this.refreshBtn,
      this.startBtn,
      this.ft3,
      this.ft4,
      this.bagNum,
      this.stoneNum,
      this.layer,
    );
    this.label = LABELS95["开始游戏"];
  }
  get visible() {
    return this.win.visible;
  }
  setLabel(label) {
    this.label = LABELS95[label];
    this.startBtn.textContent = this.label;
  }
  setTitle(title) {
    this.win.setTitle(title);
  }
  setGoodsName(goodsName) {
    this.ft3.textContent = goodsName + ":\x20";
  }
  setCounts(al1, al2) {
    this.bagNum.textContent = String(al1);
    this.stoneNum.textContent = String(al2);
  }
  setHunDun(hunDun) {
    this.orb.update(hunDun);
  }
  setRefresh(refresh) {
    this.refreshBtn.textContent = LABELS95["免费刷新"] + "(" + refresh + ")";
    let offsetWidth = this.refreshBtn.offsetWidth || 120;
    this.refreshBtn.style.left = Math.round((413 - offsetWidth) / 2) + "px";
  }
  open() {
    if (!this.win.visible) {
      this.win.open();
    }
  }
  onClose() {
    if (this.hasLing || this.cards.length === 0) {
      this.rawClose();
      return;
    }
    Gk(
      this.env.ui,
      LABELS95["关闭本界面可能给您造成不必要的损失，仍然要关闭并退出本游戏？"],
      LABELS95["确定"],
      LABELS95["取消"],
      () => this.rawClose(),
    );
  }
  forceClose() {
    this.rawClose();
  }
  topInfo(al1) {
    for (let al2 of [this.ft, this.best, this.ft1]) {
      a87(al2, !al1);
    }
  }
  buttons({
    refresh: refresh = false,
    refreshOn: refreshOn = false,
    start: start = false,
    label: label = "再来一局",
  } = {}) {
    a87(this.refreshBtn, !refresh);
    a88(this.refreshBtn, refreshOn);
    a88(this.startBtn, start);
    this.setLabel(label);
  }
  clearCards() {
    this.layer.replaceChildren();
    this.cards = [];
    this.live = [];
  }
  setBest(best) {
    let split = best.split(";").filter((item) => item !== "");
    this.best.textContent = split
      .map((item, index) => (index === 2 ? item + "   \n" : item + "   "))
      .join("");
  }
  showBoard(list, refresh, hot) {
    this.hasLing = false;
    this.buttons({ refresh: true, start: false, label: "开始游戏" });
    this.topInfo(false);
    let al4 = () => {
      this.clearCards();
      this.setRefresh(refresh);
      this.setBest(hot);
      this.topInfo(true);
      list.forEach((item, index) => {
        let absView = new AbsView3(this.env, item);
        absView.index = index;
        absView.moveTo(x2, y3);
        absView.node.addEventListener("click", () => this.onCardClick(absView));
        this.layer.prepend(absView.node);
        this.cards.push(absView);
        this.live.push(absView);
      });
      this.stepOpen(() => {
        this.buttons({ refresh: true, refreshOn: refresh > 0, start: true, label: "开始游戏" });
        this.topInfo(true);
      });
    };
    if (this.cards.length > 0) {
      let cards = this.cards;
      jo(
        VALUE_2503,
        (al6) =>
          cards.forEach((card) => {
            card.alpha = 1 - al6;
            card.apply();
          }),
        al4,
      );
    } else {
      al4();
    }
  }
  resumeBoard(list, hot) {
    this.hasLing = false;
    this.buttons({ refresh: false, start: false, label: "开始游戏" });
    this.clearCards();
    this.setBest(hot);
    this.topInfo(true);
    list.forEach((item, index) => {
      let absView = new AbsView3(this.env, item);
      absView.index = index;
      absView.moveTo(NUMBERS36[index], NUMBERS37[index]);
      absView.setRot(ROT_180);
      absView.clickable = true;
      absView.node.addEventListener("click", () => this.onCardClick(absView));
      this.layer.prepend(absView.node);
      this.cards.push(absView);
      this.live.push(absView);
    });
  }
  stepOpen(al1) {
    let live = this.live.slice(),
      count = live.length;
    live.forEach((item, index) => {
      setTimeout(() => {
        let x = item.x,
          y = item.y,
          index = this.cards.indexOf(item);
        jo(
          VALUE_130,
          (al9) => item.moveTo(x + (NUMBERS36[index] - x) * al9, y + (NUMBERS37[index] - y) * al9),
          () => {
            if (--count === 0 && al1) {
              al1();
            }
          },
        );
      }, index * VALUE_150);
    });
  }
  ready() {
    this.buttons({ refresh: false, start: false, label: "开始游戏" });
    this.topInfo(true);
    let live = this.live.slice(),
      count = live.length;
    live.forEach((item) =>
      jo(
        VALUE_130,
        (al4) => item.setRot(ROT_180 * al4),
        () => {
          if (--count > 0) {
            return;
          }
          let count2 = live.length;
          live.forEach((item) => {
            let x = item.x,
              y = item.y;
            jo(
              VALUE_2502,
              (al8) => item.moveTo(x + (x2 - x) * al8, y + (y3 - y) * al8),
              () => {
                if (--count2 === 0) {
                  this.stepOpen(() =>
                    live.forEach((item) => {
                      item.clickable = true;
                    }),
                  );
                }
              },
            );
          });
        },
      ),
    );
  }
  onStart() {
    if (!this.startBtn.disabled) {
      if (this.label === LABELS95["开始游戏"]) {
        this.ready();
      } else {
        if (this.label === LABELS95["再来一局"]) {
          this.env.onReplay();
        } else {
          if (this.label === LABELS95["领取奖励"]) {
            this.env.onGetGift();
          }
        }
      }
    }
  }
  onCardClick(absView) {
    if (!(!absView.clickable || absView.rot !== ROT_180)) {
      this.env.onPick(absView.index);
    }
  }
  showResult(al1, al2, al3, hasLing) {
    this.hasLing = hasLing;
    this.buttons({ refresh: false, start: false });
    this.topInfo(false);
    let card = this.cards[al1];
    if (!card) {
      return;
    }
    card.setSelect(true);
    card.clickable = false;
    this.live = this.live.filter((item) => item !== card);
    card.setItem(al2);
    card.hideItem();
    let rot = card.rot;
    jo(
      VALUE_130,
      (al7) => card.setRot(rot - rot * al7),
      () => {
        card.setRot(0);
        this.layer.append(card.node);
        let x = card.x,
          y = card.y;
        jo(
          VALUE_2007,
          (al9) => card.moveTo(x + (al3 * 80 - x) * al9, y + (-100 - y) * al9),
          () => {
            this.buttons({ refresh: false, start: this.hasLing });
            if (al3 === 3) {
              this.buttons({ refresh: false, start: false });
              this.live.forEach((item) => {
                item.clickable = false;
              });
              this.env.onShowOver();
            }
          },
        );
      },
    );
  }
  showAll(list) {
    let live = this.live.slice();
    live.forEach((item, index) => {
      item.setItem(list[index]);
      item.hideItem();
    });
    let count = live.length,
      al4 = () => {
        if (!this.hasLing) {
          this.buttons({ refresh: false, start: true, label: "领取奖励" });
          this.env.onGetGift();
        }
      };
    if (count === 0) {
      al4();
    }
    live.forEach((item) => {
      let rot = item.rot;
      jo(
        VALUE_130,
        (al7) => item.setRot(rot - rot * al7),
        () => {
          item.setRot(0);
          if (--count === 0) {
            al4();
          }
        },
      );
    });
  }
  showWeiling(list) {
    this.clearCards();
    this.hasLing = false;
    this.buttons({ refresh: false, start: true, label: "领取奖励" });
    this.topInfo(false);
    list.forEach((item, index) => {
      let absView = new AbsView3(this.env, item);
      absView.moveTo(index * 80, -100);
      this.layer.prepend(absView.node);
      this.cards.push(absView);
    });
  }
  gotGift() {
    this.hasLing = true;
    this.buttons({ refresh: false, start: true, label: "再来一局" });
    this.topInfo(false);
  }
  drawOpen(al1, al2) {
    this.buttons({ refresh: false, start: !al1 && !al2 });
    this.topInfo(false);
  }
  redraw() {
    this.cards.forEach((card) => card.redraw());
  }
};
export { AbsView3, Gk, ROT_180, VALUE_594, VALUE_74, WinView2, jo };
