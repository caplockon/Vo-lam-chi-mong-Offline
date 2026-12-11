import "./1-card-view.js";
import { a as LABELS3, e as VALUE_9256, f as goods } from "../wishing-bag.js";
import { c as s, o as buildAbs } from "../treasure-window-frame.js";
import { d as S } from "../../ui-kit/item-tooltip-bindings.js";
import {
  CardView,
  L,
  LABELS2,
  Orb,
  U,
  VALUE_118,
  VALUE_280,
  VALUE_64,
  ask,
  buildA,
  buildA2,
  buildA3,
  buildIc,
  buildImg,
  buildSt,
  getSummary,
  h,
  h2,
  w,
  w2,
} from "./1-card-view.js";
var cardPanel = class {
  constructor(env) {
    this.env = env;
    let a1 = buildSt(env.ui);
    a1.wins.add(this);
    this.win = s("div", "tny-win hidden");
    a1.st.append(this.win);
    this.cards = [];
    this.picked = [];
    this.hasLing = false;
    this.phase = "play";
    this.label = "batDau";
    this.refresh = 0;
    this.hot = "";
    this.shown = false;
    this.started = false;
    this.pendingFlips = 0;
    let img = buildImg(this.win, 97, 8, 650, 374, LABELS3["无"], () => this.onClose());
    this.titleNode = img.title;
    buildA("tny-pan", 112, 60, 262, 306, this.win);
    this.slots = [];
    for (let index = 0; index < 9; index++) {
      let a4 = VALUE_118 + (index % 3) * (w2 + 6),
        a5 = VALUE_64 + Math.floor(index / 3) * (h2 + 2);
      if (index === 4) {
        this.orb = new Orb(this.win, a4 - 3, a5 + 8, h2 - 12);
      } else {
        this.slots.push([a4, a5]);
      }
    }
    buildA("tny-img tny-bt", 380, 62, 354, 78, this.win);
    buildA("tny-t tny-gold", 380, 65, 354, 16, this.win, LABELS2.cucPham);
    this.chips = buildA("tny-chips", 390, 86, 334, 38, this.win);
    this.hint = buildA("tny-t tny-red", 382, 144, 350, 14, this.win);
    this.rowBag = this.dong(164, VALUE_9256);
    this.rowStone = this.dong(204, goods);
    buildA("tny-img tny-bt", 380, 244, 354, 48, this.win);
    this.msg = buildA("tny-t tny-msg", 388, 244, 340, 48, this.win);
    this.btnL = buildA3(this.win, "tny-nn", 386, 304, 168, 44, LABELS2.lamMoi, () =>
      this.env.onRefresh(),
    );
    this.btnR = buildA3(this.win, "tny-nc", 560, 304, 168, 44, LABELS2.batDau, () =>
      this.onRight(),
    );
    this.layer = buildA("tny-layer", 0, 0, w, h, this.win);
    this.win.addEventListener("click", () => this.orb.tip.classList.add("hidden"));
    this.summary = null;
    this.setHunDun(0);
    this.sides(false);
  }
  dong(second, id) {
    buildA("tny-img tny-bt", 380, second, 354, 36, this.win);
    let record = {};
    record.id = id;
    record.icon = buildA("tny-ic", 386, second + 4, 28, 28, this.win);
    record.name = buildA("tny-t tny-rn", 422, second, 200, 36, this.win);
    record.val = buildA("tny-t tny-rv", 640, second, 84, 36, this.win);
    return record;
  }
  drawIcon(rowBag) {
    rowBag.icon.replaceChildren();
    let node = buildAbs(this.env.def(rowBag.id), {});
    node.style.transform = "scale(0.8)";
    S(node, () => ({ id: rowBag.id, count: 1, quality: 0, bind: false }));
    rowBag.icon.append(node);
  }
  get visible() {
    return this.shown;
  }
  open() {
    if (!this.shown) {
      this.shown = true;
      this.win.classList.remove("hidden");
      this.drawIcon(this.rowBag);
      this.drawIcon(this.rowStone);
      L();
    }
  }
  rawClose() {
    this.shown = false;
    this.win.classList.add("hidden");
    this.closeSummary();
    L();
  }
  forceClose() {
    this.rawClose();
  }
  onClose() {
    if (this.hasLing || this.cards.length === 0) {
      this.rawClose();
      return;
    }
    ask(
      this.env.ui,
      LABELS3["关闭本界面可能给您造成不必要的损失，仍然要关闭并退出本游戏？"],
      LABELS3["确定"],
      LABELS3["取消"],
      () => this.rawClose(),
    );
  }
  setTitle(title) {
    buildA2(this.titleNode, title);
  }
  setGoodsName(goodsName) {
    buildA2(this.rowBag.name, goodsName || LABELS3["无"]);
    this.goodsName = goodsName;
  }
  setCounts(a0, stone) {
    buildA2(this.rowBag.val, String(a0));
    let a2 = this.env.def(goods);
    buildA2(this.rowStone.name, a2 ? a2.name : LABELS3["玄黄石"]);
    buildA2(this.rowStone.val, String(stone));
    this.stone = stone;
  }
  setHunDun(hunDun) {
    this.orb.update(hunDun);
  }
  say(cham, cham2) {
    buildA2(this.hint, cham);
    buildA2(this.msg, cham2);
  }
  sides(a0) {
    this.chips.classList.toggle("hidden", !a0);
  }
  setChips() {
    this.chips.replaceChildren();
    this.hot
      .split(";")
      .filter((item) => item !== "")
      .slice(0, 4)
      .forEach((textContent) => {
        let node = s("div", "tny-chip");
        node.append(s("span", "", textContent));
        let card = this.cards.find(
          (card) =>
            card.goods &&
            card.goods.hot &&
            (this.env.def(card.goods.id) || {}).name === textContent,
        );
        if (card) {
          S(node, () => U(this.env, card.goods));
        }
        this.chips.append(node);
      });
  }
  buttons({
    left: left = null,
    right: right = null,
    label: label = "batDau",
    onRight: onRight = null,
  } = {}) {
    this.label = label;
    this.rightFn = onRight;
    this.btnL.classList.toggle("hidden", false);
    this.btnL.disabled = !(left && left.on);
    this.btnL.setLabel(LABELS2.lamMoi + "\x20(" + this.refresh + ")");
    this.btnR.disabled = !(right && right.on);
    this.btnR.setLabel(LABELS2[label]);
    this.btnR.classList.toggle("tny-nn", label === "choiLai");
    this.btnR.classList.toggle("tny-nc", label !== "choiLai");
  }
  onRight() {
    let env = this.env;
    if (this.label === "batDau") {
      this.ready();
    } else {
      if (this.label === "choiLai") {
        env.onReplay();
      } else {
        if (this.label === "nhan") {
          env.onGetGift();
        } else {
          if (this.label === "rut") {
            this.revealDraws();
          }
        }
      }
    }
  }
  clearCards() {
    this.layer.replaceChildren();
    this.cards = [];
    this.picked = [];
  }
  build(a0, open) {
    this.clearCards();
    a0.forEach((item, index) => {
      let [x, second] = this.slots[index],
        cardView = new CardView(this.env, x, second, w2, h2, this.layer);
      cardView.index = index;
      cardView.setItem(item);
      cardView.flip(open);
      cardView.node.addEventListener("click", () => this.onCardClick(cardView));
      this.cards.push(cardView);
    });
    this.setChips();
  }
  showBoard(list, refresh, hot) {
    this.hasLing = false;
    this.phase = "play";
    this.closeSummary();
    this.refresh = refresh;
    this.hot = hot;
    this.cards.slice().forEach((card) => card.node.remove());
    this.build(list, true);
    this.cards.forEach((card, index) => {
      card.node.style.opacity = "0";
      setTimeout(() => {
        card.node.style.opacity = "1";
      }, 60 * index);
    });
    this.sides(true);
    this.say(LABELS2.gopY, LABELS2.honDon);
    this.buttons({ left: { on: false }, right: { on: false }, label: "batDau" });
    setTimeout(
      () => {
        if (this.phase === "play" && !this.started) {
          this.buttons({ left: { on: refresh > 0 }, right: { on: true }, label: "batDau" });
          this.say(LABELS2.gopY, refresh > 0 ? LABELS2.honDon : LABELS2.hetLuot);
        }
      },
      60 * list.length + 250,
    );
    this.started = false;
  }
  resumeBoard(list, hot) {
    this.hasLing = false;
    this.phase = "play";
    this.closeSummary();
    this.hot = hot;
    this.build(list, false);
    this.cards.forEach((card) => {
      card.clickable = true;
    });
    this.started = true;
    this.sides(true);
    this.say(LABELS2.lat + " 0 / 4.", "");
    this.buttons({ left: { on: false }, right: { on: false }, label: "choiLai" });
  }
  ready() {
    this.started = true;
    this.buttons({ left: { on: false }, right: { on: false }, label: "batDau" });
    this.cards.forEach((card) => card.flip(false));
    this.say(LABELS2.lat + " 0 / 4.", "");
    setTimeout(() => {
      this.cards.forEach((card) => {
        card.clickable = true;
      });
    }, VALUE_280 + 80);
  }
  onCardClick(absView) {
    if (absView.clickable) {
      this.env.onPick(absView.index);
    }
  }
  showResult(a0, a1, a2, hasLing) {
    this.hasLing = hasLing;
    let card = this.cards[a0];
    if (!card) {
      return;
    }
    card.clickable = false;
    card.setItem(a1);
    card.flip(true);
    card.select(true);
    this.picked.push(a1);
    let a5 = a2 + 1;
    this.buttons({ left: { on: false }, right: { on: this.hasLing }, label: "choiLai" });
    let a6 = a5 < 4 && this.env.costNext ? this.env.costNext() : "";
    this.say(a5 < 4 ? LABELS2.lat + "\x20" + a5 + " / 4." : "Đã lật 4 / 4.", a6);
    if (a2 === 3) {
      this.buttons({ left: { on: false }, right: { on: false }, label: "choiLai" });
      this.cards.forEach((card) => {
        card.clickable = false;
      });
      this.env.onShowOver();
    }
  }
  showAll(list) {
    let cards = this.cards.filter((card) => !card.node.classList.contains("is-sel"));
    cards.forEach((card, index) => {
      card.setItem(list[index]);
      card.dim(true);
      setTimeout(() => card.flip(true), 80 * index);
    });
    setTimeout(
      () => {
        if (this.hasLing) {
          this.say("Các thẻ còn lại đã lật.", "");
          this.done();
        } else {
          this.say(
            "Các thẻ còn lại đã lật.",
            "Chọn nhận quà hoặc bỏ quà, trả lại 5 Đá Huyền Hoàng.",
          );
          this.buttons({ left: { on: false }, right: { on: true }, label: "nhan" });
          this.env.onGetGift();
        }
      },
      80 * cards.length + VALUE_280 + 100,
    );
  }
  showWeiling(list) {
    this.clearCards();
    this.hasLing = false;
    this.phase = "weiling";
    this.picked = list.slice();
    this.sides(false);
    this.say("", "");
    this.buttons({ left: { on: false }, right: { on: true }, label: "nhan" });
    this.showSummary();
  }
  gotGift() {
    this.hasLing = true;
    this.say("Đã nhận quà.", "");
    this.done();
  }
  done() {
    this.phase = "done";
    setTimeout(() => this.afterDone(), 0);
  }
  pendDraws() {
    return [...set].filter((item) => !item.opened);
  }
  afterDone() {
    if (this.phase !== "done") {
      return;
    }
    let a0 = this.pendDraws().length > 0;
    this.buttons({ left: { on: false }, right: { on: true }, label: a0 ? "rut" : "choiLai" });
    this.showSummary();
  }
  revealDraws() {
    let pendDraw = this.pendDraws()[0];
    this.closeSummary();
    if (pendDraw) {
      pendDraw.reveal();
    }
  }
  drawOpen(a0, a1) {
    if (a0) {
      if (this.phase === "done") {
        this.afterDone();
      }
      return;
    }
    if (!a1) {
      this.phase = "done";
      this.afterDone();
    }
  }
  closeSummary() {
    if (this.summary) {
      this.summary.close();
      this.summary = null;
    }
  }
  showSummary() {
    this.closeSummary();
    let picked = this.picked.slice(),
      disabled = this.pendDraws().length > 0,
      a2 = this.phase === "weiling",
      chonKieu = a2 ? LABELS3["上次未领取奖励"] : LABELS2.ketQua,
      cucPham = a2
        ? "Có " + picked.length + " món chưa nhận từ ván trước."
        : "Đã nhận " +
          picked.length +
          " món vào túi." +
          (disabled ? " Bạn có 1 lần Miễn phí rút thưởng." : "");
    this.summary = getSummary(
      this.env.ui,
      560,
      300,
      chonKieu,
      (a5, a6, win) => {
        buildA("tny-t tny-gold2", a5.x, a5.y + 4, a5.w, 18, win, cucPham);
        buildA("tny-img tny-bt", a5.x + 10, a5.y + 30, a5.w - 20, 140, win);
        picked.forEach((goods, index) => {
          let ab = a5.x + 10 + ((a5.w - 20) / picked.length) * (index + 0.5);
          buildIc(this.env, win, ab - 28, a5.y + 44, 56, 56, goods);
          let ac = this.env.def(goods.id);
          buildA(
            "tny-t tny-rn2",
            ab - 62,
            a5.y + 104,
            124,
            16,
            win,
            (ac ? ac.name : "") + (goods.count > 1 ? "\x20x" + goods.count : ""),
          );
          if (goods.hot) {
            buildA("tny-t tny-red tny-c", ab - 62, a5.y + 122, 124, 14, win, LABELS2.cucPhamNhan);
          }
        });
        let a8 = a5.y + a5.h - 58;
        if (a2) {
          buildA3(win, "tny-nc", a5.x + a5.w / 2 - 82, a8, 164, 44, LABELS2.nhan, () => {
            this.summary = null;
            a6();
            this.env.onGetGift();
          });
          return;
        }
        buildA3(win, "tny-nc", a5.x + a5.w / 2 - 170, a8, 164, 44, LABELS2.rut, () => {
          this.summary = null;
          a6();
          this.revealDraws();
        }).disabled = !disabled;
        buildA3(win, "tny-nn", a5.x + a5.w / 2 + 6, a8, 164, 44, LABELS2.choiLai, () => {
          this.summary = null;
          a6();
          this.env.onReplay();
        }).disabled = disabled;
      },
      () => {
        this.summary = null;
      },
    );
  }
  redraw() {
    this.cards.forEach((card) => card.redraw());
    if (this.shown) {
      this.drawIcon(this.rowBag);
      this.drawIcon(this.rowStone);
      this.setChips();
    }
  }
};
var set = new Set();
var drawPanel = class {
  constructor(env, gold, onShow) {
    this.env = env;
    this.onShow = onShow;
    this.gold = gold;
    this.type = 0;
    this.list = [];
    this.cur = null;
    this.hasLing = false;
    this.shown = false;
    this.opened = false;
    let a3 = buildSt(env.ui);
    a3.wins.add(this);
    this.win = s("div", "tny-win hidden");
    a3.st.append(this.win);
    this.title = "";
    let img = buildImg(this.win, 97, 8, 650, 374, "", () => this.tryClose());
    this.titleNode = img.title;
    buildA("tny-pan", 112, 60, 622, 262, this.win);
    this.layer = buildA("tny-layer", 0, 0, w, h, this.win);
    this.hint = buildA("tny-t tny-red", 118, 332, 196, 28, this.win);
    this.btn = buildA3(this.win, "tny-nn", 322, 326, 200, 44, LABELS2.dong, () => this.tryClose());
  }
  get visible() {
    return this.shown;
  }
  tryClose() {
    if (this.hasLing) {
      this.rawClose();
      this.onShow(false);
      return;
    }
    ask(
      this.env.ui,
      LABELS3["关闭本界面可能给您造成不必要的损失，仍然要关闭并退出本游戏？"],
      LABELS3["确定"],
      LABELS3["取消"],
      () => {
        this.rawClose();
        this.onShow(false);
      },
    );
  }
  rawClose() {
    this.shown = false;
    this.opened = false;
    set.delete(this);
    this.win.classList.add("hidden");
    L();
  }
  show(type, cham) {
    this.type = type;
    buildA2(this.titleNode, cham);
    this.layer.replaceChildren();
    this.list = [];
    this.cur = null;
    this.hasLing = false;
    this.btn.disabled = true;
    for (let index = 0; index < 24; index++) {
      let cur = new CardView(
        this.env,
        122 + (index % 8) * 76.6,
        66 + Math.floor(index / 8) * 86,
        66,
        82,
        this.layer,
      );
      cur.flip(false);
      cur.clickable = true;
      cur.node.addEventListener("click", () => this.onCard(cur));
      this.list.push(cur);
    }
    buildA2(this.hint, LABELS2.chonThe);
    this.shown = true;
    this.opened = false;
    set.add(this);
    this.onShow(true);
  }
  reveal() {
    this.opened = true;
    set.delete(this);
    this.win.classList.remove("hidden");
    L();
  }
  onCard(cur) {
    if (!(this.cur || !cur.clickable)) {
      this.cur = cur;
      this.env.onDraw(this.type);
    }
  }
  result(a0, a1, a2) {
    if (a0 !== this.type || !this.cur) {
      return;
    }
    let cur = this.cur;
    this.hasLing = true;
    this.list.forEach((item) => {
      item.clickable = false;
    });
    cur.setItem(a2);
    cur.select(true);
    cur.flip(true);
    let list = this.list.filter((item) => item !== cur);
    list.forEach((item, index) => {
      item.setItem(a1[index] || null);
      item.dim(true);
      setTimeout(() => item.flip(!!a1[index]), 120 + 40 * index);
    });
    buildA2(this.hint, LABELS2.cham);
    setTimeout(
      () => {
        this.btn.disabled = false;
      },
      120 + 40 * list.length + VALUE_280,
    );
  }
  redraw() {
    this.list.forEach((item) => item.goods && item.redraw());
  }
};
export { cardPanel, drawPanel };
