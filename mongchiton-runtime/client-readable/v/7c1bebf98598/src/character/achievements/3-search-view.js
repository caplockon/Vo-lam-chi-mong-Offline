import "./2-achieve-view.js";
import {
  a as LABELS3,
  b as getSrc,
  c as getSrc2,
  e as i,
  f as buildArt,
} from "../achievement-art.js";
import { a as l } from "../../core/feature-registry.js";
import { g as buildAlert } from "../../social/team-window-frame.js";
import { t as kind } from "../../core/core-packets.js";
import { m as t } from "../../ui-kit/art-loader.js";
import { a as buildTouch } from "../../ui-kit/touch-mode.js";
import { s as LABELS4, t as getSrc4 } from "../../ui-kit/art-cache.js";
import { F, LABELS, PACKET2, a, w } from "./1-vlcm-achieve-catalog-v.js";
import {
  AchieveView,
  BtnView,
  TitlesView,
  buildBar,
  buildBtn2,
  getTextContent,
  getUseBtn,
} from "./2-achieve-view.js";
import { emitAchieveData } from "./4-emit-achieve-data.js";
var Y = "AccomplishmentContrastPanel#";
var L = "AccomplishmentContrastSearchPlayerPanel#";
var f = Object.freeze({
  title: LABELS["成就与称号"],
  target: LABELS[Y + "比较对象"],
  change: LABELS[Y + "更换"],
  points: LABELS[Y + "成就点数"],
  titles: LABELS[Y + "称号个数"],
  rowPoint: LABELS["成就点数："],
  rowHp: LABELS["加成血量："],
  rowGold: LABELS["奖励礼金："],
  rowState: LABELS["成就状态："],
  rowDone: LABELS["【已达成】"],
  search: LABELS[L + "查询玩家"],
  name: LABELS[L + "玩家名"],
  result: LABELS[L + "查找结果"],
  colName: LABELS[L + "名字"],
  colLevel: LABELS[L + "等级"],
  colParty: LABELS[L + "门派"],
  fuzzy: LABELS[L + "本处支持模糊玩家名搜索"],
  look: LABELS[L + "查看资料"],
  start: LABELS[L + "开始成就比较"],
  cancel: LABELS[L + "取消"],
  askName: LABELS[L + "请输入名字"],
  ok: LABELS["确定"],
});
var maxLength = 12;
var LABELS2 = Object.freeze(["Thiếu Lâm", "Toàn Chân", "Cổ Mộ", "Đào Hoa"]);
function ie(def, target) {
  let done = target.done.has(def.id),
    now = done ? def.count : Math.min(target.prog.get(def.id) || 0, def.count);
  return { def: def, done: done, now: now, max: def.count };
}
function se(achieves, done) {
  let R = 0;
  for (let T of done) {
    let achieve = achieves.get(T);
    if (achieve && achieve.title) {
      R++;
    }
  }
  return R;
}
var CmpView = class extends BtnView {
  constructor(O, store, env) {
    super(O, "ach-cmp", f.title);
    this.store = store;
    this.env = env;
    this.target = null;
    let body = this.body;
    body.append(a("div", "ach-cmp-bg"), a("span", "ach-lb ach-cmp-target-lb", f.target));
    this.nameText = a("span", "ach-lb ach-cmp-name");
    body.append(
      this.nameText,
      buildBtn2("ach-cmp-change", f.change, () => env.openSearch()),
    );
    this.list = a("div", "ach-cmp-list");
    body.append(this.list);
    this.pointText = a("span", "ach-lb ach-cmp-point", "0");
    this.titleText = a("span", "ach-lb ach-cmp-titles", "0");
    body.append(a("span", "ach-lb ach-orange ach-cmp-point-lb", f.points), this.pointText);
    body.append(a("span", "ach-lb ach-orange ach-cmp-titles-lb", f.titles), this.titleText);
    this.onToggle = (a0) => {
      if (a0) {
        this.follow();
        this.render();
      } else {
        this.target = null;
      }
    };
  }
  follow() {
    let O = this.env.anchor(),
      documentElement = typeof document < "u" ? document.documentElement : null;
    if (
      !O ||
      !O.parentElement ||
      (documentElement && documentElement.classList.contains("vl-mw"))
    ) {
      return;
    }
    let clientWidth = O.parentElement.clientWidth || 0,
      T = O.offsetLeft + O.offsetWidth + this.win.offsetWidth - clientWidth;
    if (clientWidth > 0 && T > 0) {
      O.style.left = Math.max(0, O.offsetLeft - T) + "px";
    }
    this.win.style.transform = "none";
    this.win.style.margin = "0";
    this.win.style.left = O.offsetLeft + O.offsetWidth + "px";
    this.win.style.top = O.offsetTop + "px";
  }
  setTarget(target) {
    this.target = target;
    this.setOpen(true);
    this.render();
  }
  render() {
    if (!this.open) {
      return;
    }
    let target = this.target;
    this.nameText.textContent = target ? target.name : "";
    this.pointText.textContent = String(target ? target.points : 0);
    this.titleText.textContent = String(target ? se(this.store.achieves, target.done) : 0);
    this.list.replaceChildren();
    this.list.scrollTop = 0;
    if (!!target) {
      for (let pageRow of this.env.pageRows()) {
        this.list.append(this.item(ie(pageRow, target)));
      }
    }
  }
  item(O) {
    let { def, done } = O,
      T = a("div", "ach-cmp-item" + (done ? " is-done" : ""));
    T.dataset.id = String(def.id);
    T.append(
      a("div", "ach-cmp-item-bar"),
      a("span", "ach-cmp-item-name", def.name),
      a("div", "ach-item-slot"),
    );
    let itemIcoElement = a("img", "ach-item-ico");
    itemIcoElement.alt = "";
    itemIcoElement.draggable = false;
    itemIcoElement.src = getSrc2(def.ico);
    T.append(itemIcoElement);
    let rowStates = [f.rowPoint, f.rowHp, f.rowGold],
      rowDones = [String(def.point), String(def.point), String(def.point)];
    if (done) {
      rowStates.push(f.rowState);
      rowDones.push(f.rowDone);
    }
    let cmpItemLbElement = a("div", "ach-cmp-item-lb"),
      cmpItemValElement = a("div", "ach-cmp-item-val");
    for (let index = 0; index < rowStates.length; index++) {
      cmpItemLbElement.append(a("div", "ach-cmp-line", rowStates[index]));
      cmpItemValElement.append(a("div", "ach-cmp-line", rowDones[index]));
    }
    T.append(cmpItemLbElement, cmpItemValElement);
    if (!done) {
      T.append(a("div", "ach-bar-bg ach-cmp-item-bar-bg"));
      let barElement = a("div", "ach-bar ach-red ach-cmp-item-progress"),
        barFillElement = a("div", "ach-bar-fill");
      barFillElement.style.width =
        (O.max > 0 ? Math.round(Math.max(0, Math.min(1, O.now / O.max)) * 100) : 100) + "%";
      barElement.append(
        barFillElement,
        a("span", "ach-bar-text", Math.round(O.now) + "/" + Math.round(O.max)),
      );
      T.append(barElement);
    }
    return T;
  }
};
var SearchView = class extends BtnView {
  constructor(O, store, env) {
    super(O, "ach-search", f.search, "second-btn");
    this.store = store;
    this.env = env;
    this.page = 1;
    this.name = "";
    this.rows = [];
    this.selected = -1;
    let body = this.body;
    body.append(a("div", "ach-search-bg"), a("span", "ach-lb ach-search-name-lb", f.name));
    let inputElement = a("div", "ach-input ach-search-box");
    i(inputElement, "input");
    this.input = a("input", "ach-search-input");
    this.input.type = "text";
    this.input.maxLength = maxLength;
    this.input.autocomplete = "off";
    this.input.addEventListener("keydown", (event) => {
      event.stopPropagation();
      if (event.key === "Enter") {
        this.search();
      }
    });
    inputElement.append(this.input);
    let searchFindElement = w("ach-search-find", "Tìm", () => this.search());
    buildArt(searchFindElement, "search", true);
    body.append(
      inputElement,
      searchFindElement,
      a("span", "ach-lb ach-search-result-lb", f.result),
    );
    body.append(
      a("span", "ach-lb ach-search-col-name", f.colName),
      a("span", "ach-lb ach-search-col-level", f.colLevel),
    );
    body.append(a("span", "ach-lb ach-search-col-party", f.colParty));
    this.list = a("div", "ach-search-list");
    body.append(this.list, a("span", "ach-lb ach-orange ach-search-fuzzy", f.fuzzy));
    let searchPrevElement = w("ach-search-prev", "<", () => this.turn(-1));
    buildArt(searchPrevElement, "prev", true);
    this.count = a("span", "ach-lb ach-search-count", "1/1");
    let searchNextElement = w("ach-search-next", ">", () => this.turn(1));
    buildArt(searchNextElement, "next", true);
    body.append(searchPrevElement, this.count, searchNextElement);
    this.lookBtn = buildBtn2("ach-search-look", f.look, () => {
      let row = this.rows[this.selected];
      if (row) {
        env.look(row.id);
      }
    });
    this.startBtn = buildBtn2("ach-search-start", f.start, () => {
      let row = this.rows[this.selected];
      if (row) {
        env.compare(row.id);
      }
    });
    body.append(
      this.lookBtn,
      this.startBtn,
      buildBtn2("ach-search-cancel", f.cancel, () => this.setOpen(false)),
    );
    this.setList(0, []);
    this.onToggle = (a4) => {
      if (!a4) {
        this.setList(0, []);
        this.input.value = "";
        this.name = "";
        this.page = 1;
      }
    };
  }
  search() {
    let text = this.input.value.trim();
    if (text === "") {
      this.env.alert(f.askName);
      return;
    }
    this.name = text;
    this.page = 1;
    this.store.search(this.page, this.name);
  }
  turn(O) {
    if (O < 0 && this.page <= 1) {
      this.page = 1;
    } else {
      this.page += O;
    }
    this.store.search(this.page, this.name);
  }
  onResult(O) {
    if (this.open && ((this.page = O.page), !(O.page === 1 && O.rows.length === 0))) {
      if (O.rows.length === 0) {
        this.page = Math.max(1, O.page - 1);
        return;
      }
      this.setList(this.page, O.rows);
    }
  }
  setList(O, rows) {
    this.rows = rows;
    this.list.replaceChildren();
    rows.forEach((row, index) => {
      let searchRowElement = w("ach-search-row", "", () => this.select(index));
      searchRowElement.append(
        a("span", "ach-search-cell ach-search-cell-name", row.name),
        a("span", "ach-search-cell ach-search-cell-level", String(row.level)),
      );
      searchRowElement.append(
        a("span", "ach-search-cell ach-search-cell-party", LABELS2[row.party - 1] || ""),
      );
      this.list.append(searchRowElement);
    });
    this.lookBtn.disabled = this.startBtn.disabled = rows.length === 0;
    this.select(rows.length > 0 ? 0 : -1);
    this.count.textContent = String(O);
  }
  select(selected) {
    this.selected = selected;
    for (let index = 0; index < this.list.children.length; index++) {
      this.list.children[index].classList.toggle("is-selected", index === selected);
    }
  }
};
var st = Object.freeze({ size: 12, color: "#3df0f7", stroke: "#300b00", bold: false });
var VALUE_6 = 6;
var VALUE_3 = 3;
var VALUE_23 = 2;
var state = 0;
var state2 = 1;
var state3 = 2;
function _t(O, store) {
  let { scene, labels, renderer } = O,
    heads = store.heads,
    map = new Map(),
    h = 0;
  function a4(id) {
    let record = map.get(id);
    if (record === undefined) {
      record = { state: state, tex: null, w: 0, h: 0 };
      map.set(id, record);
      let image = new Image(),
        a8 = record;
      image.onload = () => {
        try {
          a8.tex = renderer.createTexture(image, { premultiplied: false });
          a8.w = a8.tex.width;
          a8.h = a8.tex.height;
          a8.state = state2;
        } catch {
          a8.state = state3;
        }
      };
      image.onerror = () => {
        a8.state = state3;
      };
      image.src = getSrc(id);
    }
    return record;
  }
  if (renderer && renderer.onRestored) {
    renderer.onRestored(() => map.clear());
  }
  scene.hooks.drawOver.push(function (a5) {
    if (heads.size === 0) {
      return;
    }
    if (h === 0) {
      h = labels.get("Ag", st).h || 23;
    }
    let visible = scene.visible,
      guildTags = scene.guildTags,
      hideMask = scene.hideMask;
    for (let index = 0; index < visible.length; index++) {
      let aa = visible[index];
      if (
        aa.kind !== kind ||
        aa.dead ||
        aa.alpha < 1 ||
        aa.cike ||
        (hideMask && (hideMask(aa) & 2) !== 0)
      ) {
        continue;
      }
      let head = heads.get(aa.id);
      if (head === undefined) {
        continue;
      }
      let px = Math.round(aa.px),
        nameTop = aa.nameTop,
        headTop = aa.headTop;
      if (guildTags !== undefined && guildTags.has(aa.id)) {
        nameTop -= h - VALUE_6;
      }
      if (head.text !== "") {
        let label = labels.get(head.text, st);
        if (label && label.w) {
          nameTop -= label.h - VALUE_6;
          a5.draw(
            label.tex,
            label.sx,
            label.sy,
            label.w,
            label.h,
            px - (label.w >> 1),
            nameTop,
            label.w,
            label.h,
            1,
            false,
            0,
            16777215,
          );
          headTop = nameTop;
        }
      }
      let ag = nameTop + VALUE_3 - VALUE_23,
        titles = head.titles;
      for (let aj = titles.length - 1; aj >= 0; aj--) {
        let ak = a4(titles[aj]);
        if (ak.state === state2) {
          ag -= ak.h;
          a5.draw(
            ak.tex,
            0,
            0,
            ak.w,
            ak.h,
            px - (ak.w >> 1),
            ag,
            ak.w,
            ak.h,
            1,
            false,
            0,
            16777215,
          );
          headTop = Math.min(headTop, ag);
          ag -= VALUE_23;
        } else {
          if (ak.state === state3) {
            let title = store.titles.get(titles[aj]),
              label = title ? labels.get(title.name, st) : null;
            if (label && label.w) {
              ag -= label.h - VALUE_6;
              a5.draw(
                label.tex,
                label.sx,
                label.sy,
                label.w,
                label.h,
                px - (label.w >> 1),
                ag,
                label.w,
                label.h,
                1,
                false,
                0,
                16777215,
              );
              headTop = Math.min(headTop, ag);
            }
          }
        }
      }
      aa.headTop = Math.min(aa.headTop, headTop);
    }
  });
  return { images: map };
}
var z = Object.freeze({
  title: LABELS["达成新成就"],
  goal: LABELS["AchieveAccomplishmentPanel#成就目标"],
  point: LABELS["AchieveAccomplishmentPanel#成就点数"],
  reward: LABELS["AchieveAccomplishmentPanel#奖励称号"],
  special: LABELS["AchieveAccomplishmentPanel#特殊奖励"],
  use: LABELS["启用称号"],
});
function ot(achieve) {
  return (
    "Bạn đạt đến " +
    achieve.name +
    " nhận điểm thành tựu: " +
    achieve.point +
    ", danh hiệu: " +
    achieve.title +
    ", tpoint khóa: " +
    achieve.point +
    ", sinh lực: " +
    achieve.point +
    "\x20"
  );
}
var ToastView = class extends BtnView {
  constructor(O, Q) {
    super(O, "ach-toast", z.title, "second");
    this.id = 0;
    let body = this.body,
      toastBoxElement = a("div", "ach-toast-box");
    i(toastBoxElement, "box");
    body.append(
      toastBoxElement,
      a("div", "ach-item-bar ach-toast-bar"),
      a("div", "ach-bar-bg ach-toast-bar-bg"),
    );
    this.name = a("span", "ach-item-name ach-toast-name");
    this.bar = buildBar("ach-green ach-toast-progress");
    this.ico = a("img", "ach-item-ico ach-toast-ico");
    this.ico.alt = "";
    this.ico.draggable = false;
    body.append(this.name, this.bar.root, a("div", "ach-item-slot ach-toast-slot"), this.ico);
    this.goal = a("span", "ach-toast-val ach-toast-goal");
    this.point = a("span", "ach-toast-val ach-toast-point");
    this.reward = a("span", "ach-toast-val ach-toast-reward");
    this.special = a("span", "ach-toast-val ach-toast-special");
    body.append(a("span", "ach-toast-lb ach-toast-goal-lb", z.goal), this.goal);
    body.append(a("span", "ach-toast-lb ach-toast-point-lb", z.point), this.point);
    body.append(a("span", "ach-toast-lb ach-toast-reward-lb", z.reward), this.reward);
    body.append(a("span", "ach-toast-lb ach-toast-special-lb", z.special), this.special);
    this.useBtn = getUseBtn("ach-toast-use", z.use, () => {
      this.useBtn.disabled = true;
      Q(this.id);
      this.setOpen(false);
    });
    body.append(this.useBtn, a("div", "ach-item-stamp ach-toast-stamp"));
  }
  show(item) {
    this.id = item.id;
    this.name.textContent = item.name;
    this.bar.set(item.count, item.count);
    this.ico.src = getSrc2(item.ico);
    this.goal.textContent = item.desc;
    this.point.textContent = String(item.point);
    this.reward.textContent = item.title;
    this.special.textContent = getTextContent(item);
    this.useBtn.disabled = false;
    this.setOpen(true);
  }
};
var oe = { store: null };
var THANH_TUU = "Thành Tựu";
l({
  name: "achieve",
  init(Q) {
    Q.addStyle("css/achieve.css");
    let { socket, bus } = Q,
      emitNotice = (text, type = 0) => bus.emit("notice", { type: type, text: text }),
      store = new F((ag, ah) => socket.send(ag, ah));
    socket.on(PACKET2.Catalog, (reader) => store.handleCatalog(reader));
    socket.on(PACKET2.Info, (reader) => store.handleInfo(reader));
    socket.on(PACKET2.Done, (reader) => store.handleDone(reader));
    socket.on(PACKET2.Claim, (reader) => store.handleClaim(reader));
    socket.on(PACKET2.Search, (reader) => store.handleSearch(reader));
    socket.on(PACKET2.Compare, (reader) => store.handleCompare(reader));
    socket.on(PACKET2.TitleList, (reader) => store.handleTitleList(reader));
    socket.on(PACKET2.HeadTitles, (reader) => store.handleHeadTitles(reader));
    _t(Q, store);
    bus.on("scene:loading", ({ progress }) => {
      if (progress < 0.1) {
        store.heads.clear();
      }
    });
    if (buildTouch()) {
      emitAchieveData(Q, store, emitNotice);
      return;
    }
    let a3 = () => {
        let ag = Q.game ? Q.game.self : null,
          main = Q.scene ? Q.scene.main : null;
        return ag
          ? {
              body: "mid" + ag.body,
              look: main && main.look ? main.look : [],
              cike: main ? main.cikeBody : 0,
            }
          : null;
      },
      titlesView = new TitlesView(Q.ui, store, { notice: (text) => emitNotice(text, 1), self: a3 });
    bus.on("entity:look", (payload) => {
      if (payload && Q.game && Q.game.self && payload.id === Q.game.self.id) {
        titlesView.updateFigure();
      }
    });
    bus.on("self:info", () => titlesView.figure.clear());
    let cmpView = null,
      achieveView = new AchieveView(Q.ui, store, {
        openTitles: () => titlesView.setOpen(true),
        openCompare: () => cmpView.setOpen(true),
        refresh: () => {
          if (cmpView.open && cmpView.target) {
            store.compare(cmpView.target.id);
          }
        },
      }),
      searchView = new SearchView(Q.ui, store, {
        alert: (ag) => buildAlert(Q.ui, [ag], [{ label: f.ok, run() {} }]),
        look: (id) => bus.emit("look:open", { id: id }),
        compare: (ag) => a8(ag),
      });
    cmpView = new CmpView(Q.ui, store, {
      pageRows: () => achieveView.pageRows(),
      anchor: () => achieveView.win,
      openSearch: () => searchView.setOpen(true),
    });
    achieveView.onList = () => cmpView.render();
    function a8(ag) {
      return !(ag > 0) || ag === store.selfId
        ? false
        : (achieveView.setOpen(true), store.compare(ag), true);
    }
    store.onSearch = (ag) => searchView.onResult(ag);
    store.onCompare = (target) => {
      if (achieveView.open) {
        cmpView.setTarget(target);
      }
    };
    bus.on("achieve:compare", (payload) => {
      if (payload && a8(Number(payload.id))) {
        payload.handled = true;
      }
    });
    let toastView = new ToastView(Q.ui, (picked) => store.useTitle(picked)),
      ids = [];
    function ab(achieve) {
      if (achieve.title) {
        emitNotice(ot(achieve));
        toastView.show(achieve);
      }
    }
    store.onCatalog = () => {
      for (let ag of ids.splice(0)) {
        let achieve = store.achieves.get(ag);
        if (achieve) {
          ab(achieve);
        }
      }
      achieveView.render();
      titlesView.render();
    };
    store.onInfo = () => achieveView.render();
    store.onDone = (ag) => {
      let achieve = store.achieves.get(ag.id);
      if (!t.on) {
        if (achieve) {
          ab(achieve);
        } else {
          ids.push(ag.id);
          store.askCatalog();
        }
      }
      achieveView.render();
    };
    store.onClaim = () => achieveView.renderList();
    store.onSelfHead = () => {
      if (achieveView.open) {
        achieveView.renderHeader();
      }
    };
    store.onTitles = () => titlesView.render();
    let element = Q.ui.querySelector(".tt-head"),
      button = null;
    if (element) {
      button = document.createElement("button");
      button.type = "button";
      button.className = "ach-track-btn";
      button.textContent = THANH_TUU;
      button.addEventListener("click", () => {
        button.blur();
        achieveView.toggle();
      });
      element.append(button);
      let image = new Image();
      image.onload = () => button.classList.add("has-art");
      image.src = getSrc4(LABELS4.UI, LABELS3.trackUp);
    }
    let onToggle = achieveView.onToggle;
    achieveView.onToggle = (ah) => {
      onToggle(ah);
      if (!ah) {
        cmpView.setOpen(false);
        searchView.setOpen(false);
      }
      if (button) {
        button.classList.toggle("is-down", ah);
      }
    };
    bus.on("achieve:open", () => achieveView.setOpen(true));
    Q.onKey("KeyD", () => achieveView.toggle());
    bus.on("title:open", () => titlesView.setOpen(true));
    Q.onKey("Escape", () => {
      if (titlesView.open) {
        titlesView.setOpen(false);
      } else {
        if (searchView.open) {
          searchView.setOpen(false);
        } else {
          if (cmpView.open) {
            cmpView.setOpen(false);
          } else {
            if (achieveView.open) {
              achieveView.setOpen(false);
            }
          }
        }
      }
    });
    bus.on("self:info", ({ id }) => {
      achieveView.setOpen(false);
      titlesView.setOpen(false);
      toastView.setOpen(false);
      ids.length = 0;
      store.reset();
      store.selfId = id;
    });
    bus.on("net:state", ({ state }) => {
      if (state === "closed") {
        achieveView.setOpen(false);
        titlesView.setOpen(false);
        toastView.setOpen(false);
        store.reset();
      }
    });
  },
});
export { f, ie, oe, ot, se };
