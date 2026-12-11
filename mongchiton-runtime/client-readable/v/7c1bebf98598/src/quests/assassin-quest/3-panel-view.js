import "./2-build-touch.js";
import {
  c as src,
  d as buildImage,
  f as l,
  g as n,
  i as o,
  j as p,
  k as q,
} from "../quest-tracker-art.js";
import { X as VALUE_30, k as VALUE_15, l as VALUE_10, z as VALUE_0 } from "../quest-dialog-text.js";
import { d as ag } from "../../ui-kit/item-tooltip-bindings.js";
import { a as ah } from "../../ui-kit/title-tooltip.js";
import { i as aj, s as buildMwBack } from "../../ui-kit/window-placement.js";
import { LABELS3, M, Nt, O, T, VALUE_2, ft, k, mt } from "./1-get-text-content.js";
import {
  ACCEPTABLE,
  ACCEPTED,
  Alert,
  F,
  Gt,
  H,
  L,
  LABELS4,
  Lt,
  Ot,
  V,
  W,
  buildTouch,
  m,
  vt,
  w,
} from "./2-build-touch.js";
var PanelView = class {
  constructor(root, env, an) {
    this.env = env;
    this.on = an;
    this.tab = ACCEPTED;
    this.selectId = { [ACCEPTED]: 0, [ACCEPTABLE]: 0 };
    this.selected = "";
    this.openTypes = new Set();
    this.entries = [];
    this.live = [];
    this.debugShown = false;
    this.box = l("div", "tp-panel hidden");
    let portrait = l("div", "tp-head");
    portrait.append(l("div", "tp-title-text", LABELS3.PANEL_TITLE));
    portrait.append(n("tp-close", "", () => this.close()));
    let bodyElement = l("div", "tp-body vl-body2");
    this.tabBtns = {
      [ACCEPTED]: n("tp-tab is-down", LABELS3.TAB_ACCEPTED, () => this.setTab(ACCEPTED)),
      [ACCEPTABLE]: n("tp-tab", LABELS3.TAB_ACCEPTABLE, () => this.setTab(ACCEPTABLE)),
    };
    let tabsElement = l("div", "tp-tabs");
    tabsElement.append(this.tabBtns[ACCEPTED], this.tabBtns[ACCEPTABLE]);
    this.tabDots = {};
    for (let [key, tabBtn] of Object.entries(this.tabBtns)) {
      this.tabDots[key] = l("span", "hud-dot hidden");
      tabBtn.append(this.tabDots[key]);
    }
    this.dots = { ready: false, able: false };
    let listElement = l("div", "tp-list");
    this.treeEl = l("div", "tp-tree-in");
    let treeElement = l("div", "tp-tree");
    treeElement.append(this.treeEl);
    this.suggestEl = l("div", "tp-suggest");
    this.contentEl = l("div", "tp-text");
    let contentElement = l("div", "tp-content");
    contentElement.append(this.contentEl);
    this.tipEl = l("div", "tp-text");
    this.prizeEl = l("div", "tp-prizes");
    let tipElement = l("div", "tp-tip");
    tipElement.append(this.tipEl, this.prizeEl);
    this.cancelBtn = n("tp-btn2 tp-cancel", LABELS3.ABANDON, () => this.askAbandon());
    this.skipBtn = n("tp-btn2 tp-skip hidden", LABELS3.DEBUG_SKIP, () => this.askDebug(true));
    this.getBtn = n("tp-btn2 tp-get hidden", LABELS3.DEBUG_GET, () => this.askDebug(false));
    listElement.append(
      l("div", "tp-label tp-col-title", LABELS3.TASK_NAME),
      this.suggestEl,
      treeElement,
      contentElement,
      tipElement,
      this.skipBtn,
      this.getBtn,
      this.cancelBtn,
    );
    this.checkBtn = n("tp-check is-on", "", () =>
      this.on.showTracker(!this.checkBtn.classList.contains("is-on")),
    );
    this.checkBtn.setAttribute("aria-label", LABELS3.SHOW_TRACKER);
    this.countEl = l("div", "tp-label tp-count", "");
    bodyElement.append(
      tabsElement,
      listElement,
      this.checkBtn,
      l("div", "tp-label tp-check-label", LABELS3.SHOW_TRACKER),
      this.countEl,
    );
    this.box.append(portrait, bodyElement);
    root.appendChild(this.box);
    this.alert = new Alert(root);
    q(this.box, portrait, (ay) => ({
      maxX: Math.max(0, window.innerWidth - ay.width),
      maxY: Math.max(0, window.innerHeight - 34),
    }));
    this.setButtons(false);
  }
  get isOpen() {
    return !this.box.classList.contains("hidden");
  }
  open() {
    if (this.isOpen) {
      aj(this.box);
      return;
    }
    this.pickTab(ACCEPTED);
    this.box.classList.remove("hidden");
    aj(this.box);
    this.keepOnScreen();
    if (this.on.toggle) {
      this.on.toggle(true);
    }
    this.on.tab(this.tab);
    this.render(this.entries);
  }
  close() {
    if (this.isOpen) {
      this.alert.close();
      this.hideTip();
      this.box.classList.add("hidden");
      if (this.on.toggle) {
        this.on.toggle(false);
      }
    }
  }
  toggle() {
    if (this.isOpen && buildMwBack(this.box)) {
      aj(this.box);
    } else {
      if (this.isOpen) {
        this.close();
      } else {
        this.open();
      }
    }
  }
  keepOnScreen() {
    if (!this.box.style.left || typeof this.box.getBoundingClientRect != "function") {
      return;
    }
    let rect = this.box.getBoundingClientRect(),
      am = Math.min(rect.left + rect.width, window.innerWidth) - Math.max(rect.left, 0),
      an = Math.min(rect.top + rect.height, window.innerHeight) - Math.max(rect.top, 0);
    if (am < 50 || an < 50) {
      for (let ao of ["left", "top", "right", "margin"]) {
        this.box.style[ao] = "";
      }
    }
  }
  pickTab(tab) {
    this.tab = tab;
    for (let [key, tabBtn] of Object.entries(this.tabBtns)) {
      tabBtn.classList.toggle("is-down", key === tab);
    }
  }
  setTab(tab) {
    if (this.tab !== tab) {
      this.pickTab(tab);
      this.alert.close();
      this.on.tab(tab);
      this.render(this.entries);
    }
  }
  showTask(taskId) {
    this.selectId[ACCEPTED] = taskId;
    if (!this.isOpen) {
      this.open();
      return;
    }
    aj(this.box);
    if (this.tab === ACCEPTED) {
      this.render(this.entries);
    } else {
      this.setTab(ACCEPTED);
    }
  }
  syncCheck() {
    this.checkBtn.classList.toggle("is-on", this.env.trackerShown());
  }
  groups() {
    let al = this.tab === ACCEPTABLE,
      list = [];
    for (let type of F) {
      let entries = this.entries.filter(
        (entry) => entry.info.type === type && (entry.task.state === VALUE_0) === al,
      );
      if (entries.length > 0) {
        entries.sort((left, right) => left.info.level - right.info.level);
        list.push({ type: type, rows: entries });
      }
    }
    let ext = this.extra();
    if (ext.rows.length > 0) {
      list.push({
        type: "party",
        ext: ext,
        rows: ext.rows.map((row) => ({
          info: { id: row.id, type: "party", level: 0 },
          task: null,
          ext: row,
        })),
      });
    }
    return list;
  }
  extra() {
    return this.env.extra ? this.env.extra(this.tab === ACCEPTABLE) : { name: "", rows: [] };
  }
  render(entries) {
    this.entries = entries;
    if (!this.isOpen) {
      return;
    }
    this.debugShown = this.env.debug();
    this.cancelBtn.classList.toggle("hidden", this.tab !== ACCEPTED);
    this.skipBtn.classList.toggle("hidden", !this.debugShown || this.tab !== ACCEPTED);
    this.getBtn.classList.toggle("hidden", !this.debugShown || this.tab !== ACCEPTABLE);
    this.countEl.textContent =
      LABELS3.TASK_COUNT +
      "\x20\x20" +
      entries.filter((entry) => entry.task.state !== VALUE_0).length +
      "/" +
      VALUE_30;
    this.syncCheck();
    let am = this.groups();
    this.openTypes.clear();
    this.selected = "";
    if (am.length > 0) {
      let an = null;
      for (let ao of am) {
        an = an || ao.rows.find((row) => row.info.id === this.selectId[this.tab]) || null;
      }
      an = an || am[0].rows[0];
      this.selectId[this.tab] = an.info.id;
      this.selected = "t" + an.info.id;
      this.openTypes.add(an.info.type);
    }
    this.drawTree();
    this.drawDetail();
    this.drawSuggest();
  }
  suggest() {
    return Gt(this.entries, this.tab);
  }
  drawSuggest() {
    let al = this.suggest();
    if (!al.entry) {
      this.suggestEl.replaceChildren(l("span", "tp-suggest-none", LABELS4.RONG));
      ah(this.suggestEl, "");
      return;
    }
    let id = al.entry.info.id,
      linkElement = l("span", "q-link q-go", al.entry.info.name);
    linkElement.addEventListener("click", () => this.on.next && this.on.next(id));
    this.suggestEl.replaceChildren(
      l("span", "tp-suggest-dot"),
      l("span", "tp-suggest-tieu", LABELS4.TIEU + ":\x20"),
      linkElement,
    );
    ah(this.suggestEl, LABELS4.TIEU + ":\x20" + al.entry.info.name);
  }
  setDots(dots) {
    this.dots = { ready: !!dots.ready, able: !!dots.able };
    this.tabDots[ACCEPTED].classList.toggle("hidden", !this.dots.ready);
    this.tabDots[ACCEPTABLE].classList.toggle("hidden", !this.dots.able);
  }
  drawTree() {
    let list = [];
    for (let group of this.groups()) {
      let an = this.openTypes.has(group.type),
        selected = "g" + group.type,
        ap = l(
          "div",
          "tp-node tp-group" +
            (an ? " is-open" : "") +
            (this.selected === selected ? " is-select" : ""),
        );
      ap.append(
        l("span", "tp-node-icon"),
        l(
          "span",
          "tp-node-label",
          group.ext
            ? group.ext.name + "(" + group.rows.length + ")"
            : Lt(group.type, group.rows.length),
        ),
      );
      ap.addEventListener("pointerdown", () => {
        if (!this.openTypes.delete(group.type)) {
          this.openTypes.add(group.type);
        }
        this.selected = selected;
        this.drawTree();
        this.drawDetail();
      });
      list.push(ap);
      if (!!an) {
        for (let row of group.rows) {
          let id = row.info.id,
            state = row.ext
              ? row.ext.tree.state
              : row.task.state === VALUE_0
                ? 0
                : L(row.task)
                  ? 2
                  : 1,
            au = l(
              "div",
              "tp-node tp-task tp-task-" + state + (this.selected === "t" + id ? " is-select" : ""),
            );
          au.dataset.task = String(id);
          au.append(
            l(
              "span",
              "tp-node-label",
              row.ext
                ? row.ext.tree.label
                : vt(
                    row.info,
                    row.task,
                    row.loop || null,
                    this.env.cisha ? this.env.cisha() : null,
                  ),
            ),
          );
          au.addEventListener("pointerdown", () => {
            this.selectId[this.tab] = id;
            this.selected = "t" + id;
            this.drawTree();
            this.drawDetail();
            if (this.on.select) {
              this.on.select(id, state);
            }
          });
          list.push(au);
        }
      }
    }
    this.treeEl.replaceChildren(...list);
  }
  current() {
    if (!this.selected.startsWith("t")) {
      return null;
    }
    let id = Number(this.selected.slice(1)),
      am = this.tab === ACCEPTABLE;
    if (id < 0) {
      let row = this.extra().rows.find((row) => row.id === id);
      return row
        ? { info: { id: id, name: "", type: "party", level: 0 }, task: null, ext: row }
        : null;
    }
    return (
      this.entries.find((entry) => entry.info.id === id && (entry.task.state === VALUE_0) === am) ||
      null
    );
  }
  setButtons(buttons) {
    this.cancelBtn.disabled = !buttons;
    this.skipBtn.disabled = !buttons;
    this.getBtn.disabled = !buttons;
  }
  drawDetail() {
    for (let am of this.live) {
      am.stop();
    }
    this.live = [];
    let al = this.current();
    this.setButtons(al !== null);
    this.hideTip();
    if (!al) {
      this.contentEl.replaceChildren();
      this.tipEl.replaceChildren();
      this.prizeEl.replaceChildren();
      return;
    }
    if (al.ext) {
      this.drawExtra(al.ext);
      this.prizeEl.classList.add("hidden");
      this.prizeEl.replaceChildren();
      this.cancelBtn.disabled = !al.ext.abandon;
      return;
    }
    if (this.tab === ACCEPTED) {
      this.drawAccepted(al.info, al.task, al.loop || null);
    } else {
      this.drawAcceptable(al.info);
    }
    this.drawPrizes(al.info);
  }
  head(al) {
    return l("div", "tp-line q-head", al);
  }
  drawContent(info, publishDes, an) {
    let list = [
      this.head(LABELS3.TASK_NAME),
      l("div", "tp-line", m + info.name),
      this.head(LABELS3.TASK_DESC),
      o("tp-line", m, W(publishDes), this.on.go),
    ];
    if (an) {
      list.push(l("div", "tp-line", ""));
    }
    this.contentEl.replaceChildren(...list);
  }
  headLink(text, text2, text3, text4, ap, run) {
    return o(
      "tp-line " + ap,
      "",
      [
        { text: text, tone: "head" },
        { text: text2 },
        { text: text3, tone: "link", run: run },
        { text: text4 },
      ],
      this.on.go,
    );
  }
  drawExtra(ext) {
    let am = this.on.go,
      buildLine = (content) =>
        content.map((item) => {
          if (item.head !== undefined) {
            return this.head(item.head);
          }
          if (item.gap) {
            return l("div", "tp-line", "");
          }
          if (item.live) {
            let lineElement = p("tp-line", m, item.live, am);
            this.live.push(lineElement);
            return lineElement.node;
          }
          return o("tp-line", m, item.segs, am);
        });
    this.contentEl.replaceChildren(...buildLine(ext.content));
    this.tipEl.replaceChildren(...buildLine(ext.tip));
  }
  drawAccepted(info, task, loop = null) {
    if (k(info.type)) {
      this.drawCisha(info);
      return;
    }
    let ao = this.on.go,
      ap = L(task);
    this.drawContent(info, ap ? info.endDes : info.unEndDes, false);
    let aq = loop !== null && M(info.type),
      id = info.id,
      as = (ax) => () => {
        if (ax) {
          ax(id);
        }
      },
      list = [
        aq && loop.difficulty > VALUE_15
          ? this.headLink(
              LABELS3.TASK_TRACK,
              "    ",
              T.EASIER,
              ft(loop),
              "tp-easier",
              as(this.on.easier),
            )
          : this.head(LABELS3.TASK_TRACK),
      ],
      touch = buildTouch(info, task, this.env.level());
    if (touch.length === 0) {
      list.push(l("div", "tp-line", ""));
    }
    for (let ax of touch) {
      let lineElement = o("tp-line", m, ax.segs, ao);
      if (ax.blocked) {
        ah(lineElement, "Mục tiêu này thuộc một hệ thống chưa mở ở bản H5");
      }
      list.push(lineElement);
    }
    let record = { text: w(info.endNpc), go: H(info.endNpc) };
    if (ap) {
      list.push(
        o(
          "tp-line",
          m,
          [
            { text: LABELS3.REPORT_TO + "\x20", tone: "label" },
            { ...record, tone: "link" },
            { text: "!", tone: "label" },
          ],
          ao,
        ),
      );
    }
    list.push(
      aq
        ? this.headLink(
            LABELS3.HANDIN_NPC,
            "   ",
            T.QUICK,
            T.QUICK_COST,
            "tp-quick",
            as(this.on.quick),
          )
        : this.head(LABELS3.HANDIN_NPC),
    );
    list.push(o("tp-line", m, [{ ...record, tone: "npc" }], ao));
    list.push(
      aq && loop.bonus < VALUE_10
        ? this.headLink(LABELS3.REWARD, "    ", T.RICHER, Nt(loop), "tp-richer", as(this.on.richer))
        : this.head(LABELS3.REWARD),
    );
    for (let az of V(info, loop)) {
      list.push(l("div", "tp-line", m + az));
    }
    this.tipEl.replaceChildren(...list);
  }
  drawCisha(info) {
    let am = this.on.go,
      an = this.env.cisha ? this.env.cisha() : null,
      status = an ? an.status : VALUE_2;
    this.drawContent(info, info.publishDes, false);
    let record = { text: w(info.endNpc), go: H(info.endNpc) },
      list = [this.head(LABELS3.TASK_TRACK), l("div", "tp-line", "   " + O.GOAL)];
    if (status === VALUE_2) {
      list.push(
        o(
          "tp-line",
          m,
          [
            { text: LABELS3.REPORT_TO + "\x20", tone: "label" },
            { ...record, tone: "link" },
            { text: "!", tone: "label" },
          ],
          am,
        ),
      );
    }
    if (mt(status)) {
      list.push(o("tp-line", m, [{ text: O.FAILED, tone: "todo" }], am));
    }
    list.push(this.head(LABELS3.HANDIN_NPC));
    list.push(o("tp-line", m, [{ ...record, tone: "npc" }], am));
    this.tipEl.replaceChildren(...list);
  }
  drawAcceptable(info) {
    this.drawContent(info, info.publishDes, true);
    let list = [
      l("div", "tp-line", ""),
      this.head(LABELS3.ACCEPT_NPC),
      o(
        "tp-line",
        m,
        [{ text: w(info.acceptNpc), tone: "npc-plain", go: H(info.acceptNpc) }],
        this.on.go,
      ),
    ];
    if (!k(info.type)) {
      list.push(this.head(LABELS3.REWARD));
    }
    for (let an of V(info)) {
      list.push(l("div", "tp-line", m + an));
    }
    this.tipEl.replaceChildren(...list);
  }
  drawPrizes(info) {
    let nodes = [];
    Ot(info, this.env.party()).forEach((item, index) => {
      let node = l("div", "tp-prize");
      node.style.left = 20 + index * 38 + "px";
      let portrait = l("div", "tp-prize-icon");
      if (item.icon > 0) {
        buildImage(portrait, "" + src + item.icon + ".jpg", "tp-prize-img", item.name);
      }
      node.append(
        portrait,
        l("span", "tp-prize-count", item.count === 0 ? "" : String(item.count)),
      );
      ag(
        node,
        () => (item.id > 0 ? { id: item.id, count: item.count } : null),
        () => this.env.items(),
      );
      nodes.push(node);
    });
    this.prizeEl.classList.toggle("hidden", nodes.length === 0);
    this.prizeEl.replaceChildren(...nodes);
  }
  hideTip() {
    let al = this.env.items();
    if (al && al.tooltip) {
      al.tooltip.hide();
    }
  }
  askAbandon() {
    let al = this.current();
    if (!al || this.tab !== ACCEPTED) {
      return;
    }
    let id = al.info.id;
    if (al.ext) {
      if (al.ext.abandon) {
        this.alert.ask(
          al.ext.abandon.lines,
          () => this.on.abandonExtra && this.on.abandonExtra(id),
        );
      }
      return;
    }
    let list = [{ text: LABELS3.ABANDON_ASK }, { text: al.info.name }];
    if (M(al.info.type)) {
      list.push({ text: T.ABANDON_WARN, tone: "todo" });
    }
    this.alert.ask(list, () => this.on.abandon(id));
  }
  askDebug(al) {
    let am = this.current();
    if (!am || !this.debugShown) {
      return;
    }
    let id = am.info.id;
    this.alert.ask(
      [
        { text: al ? LABELS3.DEBUG_SKIP_ASK : LABELS3.DEBUG_GET_ASK },
        { text: am.info.name },
        { text: LABELS3.DEBUG_NOTE, tone: "todo" },
      ],
      () => (al ? this.on.skip(id) : this.on.get(id)),
    );
  }
};
export { PanelView };
