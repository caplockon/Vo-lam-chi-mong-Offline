import "./1-vlcm-achieve-catalog-v.js";
import {
  b as getSrc,
  c as getSrc2,
  d as getSrc3,
  e as i,
  f as buildArt,
} from "../achievement-art.js";
import { a as Figure } from "../../rendering/avatar-figure.js";
import { a as r } from "../../ui-kit/title-tooltip.js";
import {
  a as x,
  b as getTransform,
  i as B,
  s as buildMwBack,
} from "../../ui-kit/window-placement.js";
import { LABELS, a, tt, w } from "./1-vlcm-achieve-catalog-v.js";
function buildBtn2(O, Q, R) {
  let T = w("ach-btn2 " + O, Q, R);
  buildArt(T, "second");
  return T;
}
function getUseBtn(O, claim, R) {
  let T = w("ach-btn-small " + O, claim, R);
  buildArt(T, "small");
  return T;
}
function U(O, Q) {
  O.classList.toggle("hidden", Q);
}
var BtnView = class {
  constructor(O, Q, textContent, T = "panel") {
    this.open = false;
    this.onToggle = null;
    let a0 = T === "second" || T === "second-btn";
    this.win = a("div", "ach-win " + (a0 ? "ach-win2 " : "") + Q + " hidden");
    this.head = a("div", "ach-head");
    this.head.append(a("span", "ach-head-text", textContent));
    let closeElement = w("ach-close", "Đóng", () => this.setOpen(false));
    this.head.append(closeElement);
    this.body = a("div", "ach-body");
    i(this.head, a0 ? "title2" : "title").then((result) =>
      this.head.classList.toggle("ach-plain", !result),
    );
    i(this.body, T === "second-btn" ? "body2btn" : a0 ? "body2" : "body").then((result) =>
      this.body.classList.toggle("ach-plain", !result),
    );
    buildArt(closeElement, "close", true);
    this.enableDrag();
    this.win.append(this.head, this.body);
    O.append(this.win);
  }
  enableDrag() {
    let record = null,
      head = this.head;
    head.addEventListener("pointerdown", (event) => {
      if (!(event.button !== 0 || (event.target && event.target.tagName === "BUTTON"))) {
        record = { x: event.clientX - this.win.offsetLeft, y: event.clientY - this.win.offsetTop };
        head.setPointerCapture(event.pointerId);
      }
    });
    head.addEventListener("pointermove", (event) => {
      if (record) {
        this.win.style.left = Math.max(0, event.clientX - record.x) + "px";
        this.win.style.top = Math.max(0, event.clientY - record.y) + "px";
        this.win.style.transform = getTransform(x(this.win));
      }
    });
    let R = () => {
      record = null;
    };
    head.addEventListener("pointerup", R);
    head.addEventListener("pointercancel", R);
  }
  setOpen(open) {
    if (this.open === open) {
      if (open) {
        B(this.win);
      }
      return;
    }
    this.open = open;
    U(this.win, !open);
    if (this.onToggle) {
      this.onToggle(open);
    }
  }
  toggle() {
    if (this.open && buildMwBack(this.win)) {
      B(this.win);
      return;
    }
    this.setOpen(!this.open);
  }
};
var S = Object.freeze({
  title: LABELS["个人称号"],
  tabNormal: LABELS["普通称号"],
  tabEvent: LABELS["专属称号"],
  hideAll: LABELS["称号隐藏"],
  showAll: LABELS["称号显示"],
  day: LABELS["天"],
  checkTip: LABELS["勾选显示称号"],
  note: LABELS["专属称号玩家只能选择显示一个。普通称号类型和专属称号类型玩家可同时显示。"],
  noEvent: "Không có danh hiệu dành riêng!",
});
var NUMBERS = { centerX: 325, middleY: 200 };
var Jt = [
  ["atk", "Tấn công"],
  ["def", "Phòng thủ"],
  ["crit", "Bạo kích"],
  ["eva", "Né tránh"],
  ["moveSpeed", "Tốc độ chạy"],
  ["atkSpeed", "Tốc độ đánh"],
];
function Qt(title) {
  let list = [];
  for (let [first, second] of Jt) {
    if (title[first] > 0) {
      list.push(second + "\x20+" + title[first]);
    }
  }
  return list;
}
var TitlesView = class extends BtnView {
  constructor(O, store, env) {
    super(O, "ach-titles", S.title);
    this.store = store;
    this.env = env;
    this.picked = 0;
    this.build();
    this.onToggle = (T) => {
      if (T) {
        this.store.askCatalog();
        this.store.askTitles(true);
        this.render();
        this.updateFigure();
      }
    };
  }
  build() {
    let body = this.body,
      tabsElement = a("div", "ach-tabs");
    this.tabNormal = w("ach-tab is-down", S.tabNormal, () => {
      this.store.askTitles(true);
      this.updateFigure();
    });
    this.tabEvent = w("ach-tab", S.tabEvent, () => {
      this.env.notice(S.noEvent);
      this.updateFigure();
    });
    buildArt(this.tabNormal, "tab");
    buildArt(this.tabEvent, "tab");
    tabsElement.append(this.tabNormal, this.tabEvent);
    body.append(tabsElement, a("div", "ach-titles-bg"));
    this.list = a("div", "ach-title-list");
    body.append(this.list);
    this.preview = a("img", "ach-title-preview hidden");
    this.preview.alt = "";
    this.preview.draggable = false;
    this.previewText = a("div", "ach-title-preview-text hidden");
    this.preview.dataset.optional = "";
    this.previewBad = new Set();
    this.preview.addEventListener("error", () => {
      this.previewBad.add(this.preview.getAttribute("src"));
      this.renderPreview();
    });
    this.bonus = a("div", "ach-title-bonus");
    this.figure = new Figure({ ...NUMBERS, className: "ach-title-figure" });
    body.append(this.preview, this.previewText, this.figure.node, this.bonus);
    this.allBtn = w("ach-title-all", S.hideAll, () =>
      this.store.toggleAllTitles(!this.store.showAll),
    );
    buildArt(this.allBtn, "titleToggle");
    body.append(this.allBtn, a("div", "ach-title-note", S.note));
  }
  render() {
    if (!this.open) {
      return;
    }
    let store = this.store;
    this.allBtn.textContent = store.showAll ? S.hideAll : S.showAll;
    this.list.replaceChildren();
    if (!store.titles.has(this.picked)) {
      this.picked = store.titleList.length > 0 ? store.titleList[0].id : 0;
    }
    for (let title of store.titleList) {
      this.list.append(this.row(title));
    }
    this.renderPreview();
  }
  row(O) {
    let Q = this.store.owned.get(O.id),
      owned = !!Q && Q.owned,
      T = a("div", "ach-title-row" + (O.id === this.picked ? " is-picked" : ""));
    T.dataset.id = String(O.id);
    let titleFaceElement = w("ach-title-face", "", () => {
      this.picked = O.id;
      this.render();
    });
    buildArt(titleFaceElement, "titleRow");
    let titleNameElement = a("span", "ach-title-name", O.name);
    if (owned && Q.days > 0) {
      titleNameElement.append(a("span", "ach-title-days", "(" + Q.days + S.day + ")"));
    }
    T.append(titleFaceElement, titleNameElement);
    if (owned) {
      let a2 = w("ach-check" + (Q.show ? " is-on" : ""), "", () =>
        this.store.toggleTitle(O.id, !Q.show),
      );
      r(a2, S.checkTip);
      T.append(a2, a("div", "ach-title-owned"));
    }
    return T;
  }
  updateFigure() {
    let O = this.open && this.env.self ? this.env.self() : null;
    if (O && O.body) {
      this.figure.set(O.body, O.look || [], true, O.cike || 0);
    }
  }
  renderPreview() {
    let title = this.store.titles.get(this.picked),
      src = title ? getSrc(title.id) : "",
      R = this.previewBad.has(src);
    U(this.preview, !title || R);
    U(this.previewText, !title || !R);
    this.bonus.replaceChildren();
    if (!!title) {
      this.preview.alt = title.name;
      this.previewText.textContent = title.name;
      if (!R && this.preview.getAttribute("src") !== src) {
        this.preview.src = src;
      }
      for (let textContent of Qt(title)) {
        this.bonus.append(a("div", "ach-title-bonus-line", textContent));
      }
      if (title.valid > 0) {
        this.bonus.append(
          a(
            "div",
            "ach-title-bonus-line",
            "Hạn dùng: " + Math.round(title.valid / 1440) + "\x20" + S.day,
          ),
        );
      }
    }
  }
};
var m = Object.freeze({
  title: LABELS["成就与称号"],
  current: LABELS["AccomplishmentPanel#当前称号"],
  owned: LABELS["AccomplishmentPanel#已获称号"],
  use: LABELS["启用"],
  hide: LABELS["隐藏"],
  compare: LABELS["成就比比看"],
  personal: LABELS["个人称号"],
  titleCount: LABELS["AccomplishmentPanel#获得称号个数"],
  pointTotal: LABELS["AccomplishmentPanel#累计成就点数"],
  hpRule: LABELS["AccomplishmentPanel#每点成就=1点血量"],
  hpGiven: LABELS["AccomplishmentPanel#成就系统已加成血量"],
  goldRule: LABELS["AccomplishmentPanel#每点成就=1个礼金"],
  goldGiven: LABELS["AccomplishmentPanel#成就系统已奖励礼金"],
  auto: LABELS["AccomplishmentPanel#成就激活自动获得"],
  perPage: LABELS["每页"],
  show: LABELS["显示"],
  all: LABELS["所有"],
  reached: LABELS["已达成"],
  notReached: LABELS["未达成"],
  refresh: LABELS["刷新"],
  prev: LABELS["上一页"],
  next: LABELS["下一页"],
  goal: LABELS["AccomplishmentListRender#成就目标"],
  point: LABELS["AccomplishmentListRender#成就点数"],
  reward: LABELS["AccomplishmentListRender#奖励称号"],
  special: LABELS["AccomplishmentListRender#特殊奖励"],
  claim: LABELS["领取"],
});
var Vt = Object.freeze([
  LABELS["天道酬勤"],
  LABELS["江湖历练"],
  LABELS["强者之路"],
  LABELS["神兵神骑"],
  LABELS["浴血沙场"],
]);
var NUMBERS2 = [3, 6, 9, 12];
var Mt = [LABELS["3项"], LABELS["6项"], LABELS["9项"], LABELS["12项"]];
var VALUE_14 = 1;
var id = 2;
var id2 = 3;
var qt = [
  { id: VALUE_14, label: m.all },
  { id: id, label: m.reached },
  { id: id2, label: m.notReached },
];
function getTextContent(item) {
  let Q = item.goodName ? "[Thưởng: " + item.goodName + "]" : "";
  if (item.point > 0) {
    Q += "Tpoint khóa: " + item.point + "; Sinh lực: " + item.point;
  }
  return Q;
}
function buildBar(O) {
  let root = a("div", "ach-bar " + O),
    barFillElement = a("div", "ach-bar-fill"),
    barTextElement = a("span", "ach-bar-text", "0/0");
  root.append(barFillElement, barTextElement);
  return {
    root: root,
    set(a0, a1) {
      let a2 = a1 > 0 ? Math.max(0, Math.min(1, a0 / a1)) : 1;
      barFillElement.style.width = Math.round(a2 * 100) + "%";
      barTextElement.textContent = Math.round(a0) + "/" + Math.round(a1);
    },
  };
}
var DropView = class {
  constructor(O, onPick) {
    this.onPick = onPick;
    this.root = a("div", "ach-drop hidden " + O);
    i(this.root, "menu");
  }
  setItems(items) {
    this.root.replaceChildren();
    for (let item of items) {
      this.root.append(
        w("ach-drop-item", item.label, () => {
          this.close();
          this.onPick(item);
        }),
      );
    }
  }
  toggle() {
    this.root.classList.toggle("hidden");
  }
  close() {
    this.root.classList.add("hidden");
  }
};
var AchieveView = class extends BtnView {
  constructor(O, store, env) {
    super(O, "ach-achieve", m.title);
    this.store = store;
    this.env = env;
    this.kind = 0;
    this.page = 1;
    this.pages = 1;
    this.pageSize = NUMBERS2[0];
    this.filter = VALUE_14;
    this.picked = 0;
    this.onList = null;
    this.build();
    this.onToggle = (T) => {
      if (T) {
        this.kind = 0;
        this.page = 1;
        this.picked = 0;
        this.store.askCatalog();
        this.store.askInfo(true);
        this.render();
      } else {
        this.closeDrops();
      }
    };
  }
  build() {
    let body = this.body;
    body.append(a("div", "ach-bg"));
    body.append(a("span", "ach-lb ach-cur-label", m.current));
    let inputElement = a("div", "ach-input ach-cur-box");
    i(inputElement, "input");
    this.curText = a("span", "ach-input-text");
    inputElement.append(this.curText);
    body.append(inputElement, a("span", "ach-lb ach-own-label", m.owned));
    let inputElement2 = a("div", "ach-input ach-own-box");
    i(inputElement2, "input");
    this.ownText = a("span", "ach-input-text");
    inputElement2.append(this.ownText);
    this.ownDrop = new DropView("ach-drop-titles", (a2) => {
      this.picked = a2.value;
      this.ownText.textContent = a2.label;
      this.useBtn.disabled = false;
    });
    let dropBtnElement = w("ach-drop-btn ach-own-btn", "v", () => this.toggleDrop(this.ownDrop));
    buildArt(dropBtnElement, "drop", true);
    this.useBtn = buildBtn2("ach-use", m.use, () => {
      if (this.picked > 0) {
        this.store.useTitle(this.picked);
      }
    });
    this.useBtn.disabled = true;
    this.hideBtn = buildBtn2("ach-hide", m.hide, () => this.store.useTitle(0));
    body.append(inputElement2, dropBtnElement, this.useBtn, this.hideBtn);
    body.append(buildBtn2("ach-compare", m.compare, () => this.env.openCompare()));
    this.kindBtns = tt.map((item, index) => {
      let btn2 = buildBtn2("ach-kind ach-kind" + index, Vt[index] || item.name, () =>
        this.setKind(item.id),
      );
      body.append(btn2);
      return btn2;
    });
    body.append(a("span", "ach-lb ach-orange ach-count-label", m.titleCount));
    this.countDigits = this.digits("ach-count-digits");
    body.append(
      this.countDigits.root,
      a("span", "ach-lb ach-orange ach-point-label", m.pointTotal),
    );
    this.pointDigits = this.digits("ach-point-digits");
    body.append(this.pointDigits.root);
    body.append(
      a("span", "ach-lb ach-red ach-hp-rule", m.hpRule),
      a("span", "ach-lb ach-red ach-hp-given", m.hpGiven),
    );
    body.append(a("div", "ach-bar-bg ach-hp-bg"));
    this.hpBar = buildBar("ach-green ach-hp-bar");
    body.append(this.hpBar.root);
    body.append(
      a("span", "ach-lb ach-red ach-gold-rule", m.goldRule),
      a("span", "ach-lb ach-red ach-gold-given", m.goldGiven),
    );
    body.append(a("div", "ach-bar-bg ach-gold-bg"));
    this.goldBar = buildBar("ach-green ach-gold-bar");
    body.append(this.goldBar.root, a("span", "ach-lb ach-blue50 ach-auto", m.auto));
    this.list = a("div", "ach-list");
    body.append(this.list);
    body.append(a("span", "ach-lb ach-size-label", m.perPage));
    this.sizeText = a("span", "ach-pick ach-size-text", Mt[0]);
    this.sizeDrop = new DropView("ach-drop-size", (a2) => {
      this.pageSize = a2.value;
      this.sizeText.textContent = a2.label;
      this.renderList();
    });
    this.sizeDrop.setItems(NUMBERS2.map((item, index) => ({ label: Mt[index], value: item })));
    let dropBtnElement2 = w("ach-drop-btn ach-size-btn", "v", () => this.toggleDrop(this.sizeDrop));
    buildArt(dropBtnElement2, "drop", true);
    body.append(this.sizeText, dropBtnElement2, a("span", "ach-lb ach-filter-label", m.show));
    this.filterText = a("span", "ach-pick ach-filter-text", m.all);
    this.filterDrop = new DropView("ach-drop-filter", (a2) => {
      this.filter = a2.value;
      this.filterText.textContent = a2.label;
      this.renderList();
    });
    this.filterDrop.setItems(qt.map((item) => ({ label: item.label, value: item.id })));
    let dropBtnElement3 = w("ach-drop-btn ach-filter-btn", "v", () =>
      this.toggleDrop(this.filterDrop),
    );
    buildArt(dropBtnElement3, "drop", true);
    body.append(this.filterText, dropBtnElement3);
    body.append(
      buildBtn2("ach-refresh", m.refresh, () => {
        this.store.askInfo(true);
        this.renderList();
        if (this.env.refresh) {
          this.env.refresh();
        }
      }),
    );
    this.prevBtn = buildBtn2("ach-prev", m.prev, () => this.setPage(this.page - 1));
    this.pageText = a("span", "ach-pick ach-page-text", "1/1");
    this.nextBtn = buildBtn2("ach-next", m.next, () => this.setPage(this.page + 1));
    body.append(this.prevBtn, this.pageText, this.nextBtn);
    body.append(this.ownDrop.root, this.sizeDrop.root, this.filterDrop.root);
  }
  digits(totalNext) {
    let root = a("div", "ach-digits " + totalNext),
      list = [];
    for (let index = 0; index < 5; index++) {
      let digitElement = a("img", "ach-digit");
      digitElement.alt = "";
      digitElement.draggable = false;
      list.push(digitElement);
      root.append(digitElement);
    }
    let T = -1;
    return {
      root: root,
      set(a2) {
        let a3 = Math.max(0, Math.min(99999, Math.floor(a2)));
        if (a3 === T) {
          return;
        }
        T = a3;
        let a4 = String(a3).padStart(5, "0");
        for (let index = 0; index < 5; index++) {
          list[index].src = getSrc3(a4.charCodeAt(index) - 48);
          list[index].alt = a4[index];
        }
      },
    };
  }
  toggleDrop(O) {
    for (let Q of [this.ownDrop, this.sizeDrop, this.filterDrop]) {
      if (Q !== O) {
        Q.close();
      }
    }
    O.toggle();
  }
  closeDrops() {
    this.ownDrop.close();
    this.sizeDrop.close();
    this.filterDrop.close();
  }
  setKind(kind) {
    this.kind = kind;
    this.page = 1;
    this.closeDrops();
    this.store.askInfo(true);
    this.renderList();
  }
  setPage(page) {
    this.page = page;
    this.renderList();
  }
  render() {
    if (this.open) {
      this.renderHeader();
      this.renderList();
    }
  }
  renderHeader() {
    let store = this.store,
      achieve = store.achieves.get(store.title);
    this.curText.textContent = achieve ? achieve.title : "";
    this.hideBtn.disabled = !achieve;
    let R = store.ownedAchieveTitles();
    this.ownDrop.setItems(R.map((item) => ({ label: item.title, value: item.id })));
    if (!R.some((item) => item.id === this.picked)) {
      this.picked = 0;
      this.ownText.textContent = "";
      this.useBtn.disabled = true;
    }
    this.countDigits.set(R.length);
    this.pointDigits.set(store.points);
    this.hpBar.set(store.points, store.maxPoints);
    this.goldBar.set(store.points, store.maxPoints);
  }
  rows() {
    let store = this.store,
      Q = store.byKind[this.kind] || [];
    return this.filter === id
      ? Q.filter((item) => store.done.has(item.id))
      : this.filter === id2
        ? Q.filter((item) => !store.done.has(item.id))
        : Q;
  }
  renderList() {
    if (!this.open) {
      return;
    }
    for (let index = 0; index < this.kindBtns.length; index++) {
      this.kindBtns[index].classList.toggle("is-down", tt[index].id === this.kind);
    }
    let O = this.rows();
    this.pages = Math.max(1, Math.ceil(O.length / this.pageSize));
    this.page = Math.max(1, Math.min(this.page, this.pages));
    this.pageText.textContent = this.page + "/" + this.pages;
    this.prevBtn.disabled = this.page <= 1;
    this.nextBtn.disabled = this.page >= this.pages;
    this.list.replaceChildren();
    this.list.scrollTop = 0;
    for (let pageRow of this.pageRows(O)) {
      this.list.append(this.item(pageRow));
    }
    if (this.onList) {
      this.onList();
    }
  }
  pageRows(O = this.rows()) {
    let Q = Math.max(1, Math.ceil(O.length / this.pageSize)),
      R = (Math.max(1, Math.min(this.page, Q)) - 1) * this.pageSize;
    return O.slice(R, R + this.pageSize);
  }
  item(item) {
    let store = this.store,
      R = store.done.has(item.id),
      T = a("div", "ach-item" + (R ? " is-done" : ""));
    T.dataset.id = String(item.id);
    i(T, "box");
    T.append(
      a("div", "ach-item-bar"),
      a("div", "ach-bar-bg ach-item-bar-bg"),
      a("span", "ach-item-name", item.name),
    );
    let bar = buildBar((R ? "ach-green" : "ach-red") + " ach-item-progress");
    bar.set(store.progressOf(item), item.count);
    let itemIcoElement = a("img", "ach-item-ico");
    itemIcoElement.alt = "";
    itemIcoElement.draggable = false;
    itemIcoElement.src = getSrc2(item.ico);
    T.append(bar.root, a("div", "ach-item-slot"), itemIcoElement);
    T.append(
      a("span", "ach-item-lb ach-item-goal-lb", m.goal),
      a("span", "ach-item-val ach-item-goal", item.desc),
    );
    T.append(
      a("span", "ach-item-lb ach-item-point-lb", m.point),
      a("span", "ach-item-val ach-item-point", String(item.point)),
    );
    T.append(
      a("span", "ach-item-lb ach-item-title-lb", m.reward),
      a("span", "ach-item-val ach-item-title", item.title),
    );
    T.append(
      a("span", "ach-item-lb ach-item-reward-lb", m.special),
      a("span", "ach-item-val ach-item-reward", getTextContent(item)),
    );
    if (R) {
      T.append(a("div", "ach-item-stamp"));
      if (store.done.get(item.id)) {
        T.append(getUseBtn("ach-item-claim", m.claim, () => store.claim(item.id)));
      }
    }
    return T;
  }
};
export {
  AchieveView,
  BtnView,
  Qt,
  S,
  TitlesView,
  Vt,
  buildBar,
  buildBtn2,
  getTextContent,
  getUseBtn,
  m,
};
