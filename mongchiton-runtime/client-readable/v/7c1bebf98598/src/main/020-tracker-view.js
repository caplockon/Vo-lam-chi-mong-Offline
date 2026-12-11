import "./019-dialog-view.js";
import {
  F as a25,
  G as a26,
  J as a29,
  K as a2a,
  P as LABELS84,
  Q as a2e,
  T as a2h,
  U as a2i,
  W as buildTouch2,
  X as a2k,
  Y as a2l,
  Z as a2m,
  h as VALUE_144,
  i as VALUE_258,
  p as a2H,
  q as a2I,
  r as a2J,
  s as a2K,
  t as a2L,
} from "../quests/assassin-quest.js";
import {
  a as a2S,
  d as buildImage,
  e as buildBtn2,
  f as a2X,
  g as a2Y,
  h as buildGo,
  i as a30,
  j as a31,
  k as a32,
} from "../quests/quest-tracker-art.js";
import {
  C as VALUE_349,
  D as VALUE_421,
  F as VALUE_273,
  T as VALUE_161,
  U as VALUE_276,
  v as VALUE_170,
  w as VALUE_280,
  x as VALUE_357,
  y as VALUE_425,
  z as VALUE_012,
} from "../quests/quest-dialog-text.js";
import { a as aif } from "../ui-kit/title-tooltip.js";
import { i as aiD } from "../core/hotkeys-and-open-events.js";
import { u as kind6 } from "../core/core-packets.js";
var LABELS7 = {
  [VALUE_170]: "eid2481",
  [VALUE_280]: "eid2479",
  [VALUE_357]: "eid2478",
  [VALUE_425]: "eid2476",
};
var EID2759 = "eid2759";
var VALUE_332 = 33;
var VALUE_17 = 17;
var T0 = class {
  constructor(al1, store) {
    this.scene = al1.scene;
    this.store = store;
    this.effects = {};
    for (let al3 of [VALUE_170, VALUE_280, VALUE_357, VALUE_425]) {
      this.effects[al3] = {
        res: al1.avatars.acquire("effect", LABELS7[al3], 30),
        time: 0,
        frames: 0,
      };
    }
    this.handIn = { res: al1.avatars.acquire("effect", EID2759, 30), time: 0, frames: 0 };
    this.handInAt = -1;
  }
  playHandIn(handInAt) {
    this.handInAt = handInAt;
  }
  prepare(effect) {
    if (effect.frames === 0 && effect.res.ready) {
      let al2 = effect.res.status("stand");
      if (al2) {
        effect.time = Math.max(al2.time, 16);
        effect.frames = al2.frames;
      }
    }
    return effect.frames > 0;
  }
  draw(al1, al2) {
    let scene = this.scene,
      marks = this.store.marks;
    if (marks.size > 0) {
      let visible = scene.visible;
      for (let index = 0; index < visible.length; index++) {
        let al7 = visible[index];
        if (al7.kind !== kind6) {
          continue;
        }
        let mark = marks.get(al7.cfgId);
        if (mark !== undefined) {
          this.drawMark(al1, al7, mark, al2);
        }
      }
    }
    if (this.handInAt >= 0) {
      this.drawHandIn(al1, al2);
    }
  }
  drawMark(al1, al2, mark, al4) {
    let effect = this.effects[mark];
    if (!effect || !this.prepare(effect)) {
      return;
    }
    let al6 = effect.res.frame("stand", 0, Math.floor(al4 / effect.time) % effect.frames);
    if (al6 && al6.tex) {
      let px = Math.round(al2.px),
        py = Math.round(al2.py),
        al9 = Math.min(
          py - al6.ty,
          py - al2.headY - VALUE_332 - (al2.title ? VALUE_17 : 0) - al6.h,
        );
      al1.draw(
        al6.tex,
        al6.sx,
        al6.sy,
        al6.w,
        al6.h,
        px - al6.tx,
        al9,
        al6.w,
        al6.h,
        1,
        false,
        0,
        16777215,
      );
    }
  }
  drawHandIn(al1, al2) {
    let main = this.scene.main,
      handIn = this.handIn;
    if (!main || !this.prepare(handIn)) {
      if (al2 - this.handInAt > 2000) {
        this.handInAt = -1;
      }
      return;
    }
    let al5 = Math.floor((al2 - this.handInAt) / handIn.time);
    if (al5 >= handIn.frames) {
      this.handInAt = -1;
      return;
    }
    let al6 = handIn.res.frame("stand", 0, al5);
    if (al6 && al6.tex) {
      al1.draw(
        al6.tex,
        al6.sx,
        al6.sy,
        al6.w,
        al6.h,
        Math.round(main.px) - al6.tx,
        Math.round(main.py) - al6.ty,
        al6.w,
        al6.h,
        1,
        false,
        0,
        16777215,
      );
    }
  }
};
var x0 = class {
  constructor() {
    this.infos = new Map();
    this.tasks = new Map();
    this.marks = new Map();
    this.npcs = new Map();
    this.loops = new Map();
    this.cisha = null;
    this.seq = 0;
    this.party = 0;
    this.ableAsked = false;
  }
  reset() {
    this.infos.clear();
    this.tasks.clear();
    this.marks.clear();
    this.npcs.clear();
    this.loops.clear();
    this.seq = 0;
    this.party = 0;
    this.ableAsked = false;
  }
  setInfo(info) {
    this.infos.set(info.id, info);
    for (let al2 of [info.acceptNpc, info.endNpc]) {
      if (al2.id > 0 && al2.sceneId > 0) {
        this.npcs.set(al2.id, al2);
      }
    }
    for (let objective of info.objectives) {
      if (objective.kind === VALUE_273 && objective.sceneId > 0) {
        this.npcs.set(objective.id, {
          id: objective.id,
          name: objective.name,
          sceneId: objective.sceneId,
          sceneName: objective.sceneName,
          x: objective.x,
          y: objective.y,
        });
      }
    }
  }
  applyUpdate(record) {
    let task = this.tasks.get(record.id) || null;
    if (record.state === VALUE_349 || record.state === VALUE_421) {
      this.tasks.delete(record.id);
    } else {
      this.tasks.set(record.id, {
        id: record.id,
        state: record.state,
        counts: record.counts,
        seq: task ? task.seq : ++this.seq,
      });
    }
    return task;
  }
  setMarks(marks) {
    this.marks.clear();
    for (let mark of marks) {
      this.marks.set(mark.npcId, mark.mark);
    }
  }
  list() {
    let list = [];
    for (let task of this.tasks.values()) {
      let info = this.infos.get(task.id);
      if (info) {
        list.push({ info: info, task: task, loop: this.loops.get(task.id) || null });
      }
    }
    let al2 = (left) => (left.task.state === VALUE_012 ? 2 : left.info.type === VALUE_161 ? 0 : 1);
    list.sort(
      (left, right) =>
        al2(left) - al2(right) ||
        left.info.level - right.info.level ||
        left.task.seq - right.task.seq,
    );
    return list;
  }
  activeCount() {
    let al1 = 0;
    for (let task of this.tasks.values()) {
      if (task.state !== VALUE_012) {
        al1++;
      }
    }
    return al1;
  }
};
function cX(al1, al2, x, y) {
  return Math.max(Math.abs(al1 - x), Math.abs(al2 - y));
}
var _0 = class {
  constructor() {
    this.inside = new Set();
    this.seeded = false;
    this.lastAt = -1000000000;
  }
  reset() {
    this.inside.clear();
    this.seeded = false;
  }
  step(al1, al2, al3, lastAt, al5, al6) {
    let id = 0,
      al8 = 3,
      set = new Set();
    for (let ala of al1) {
      let alb = cX(al2, al3, ala.x, ala.y);
      if (alb <= 2 && this.inside.has(ala.id)) {
        set.add(ala.id);
      } else {
        if (alb <= 2 && (al6 || !this.seeded)) {
          set.add(ala.id);
          if (alb < al8) {
            id = ala.id;
            al8 = alb;
          }
        }
      }
    }
    this.inside = set;
    return this.seeded
      ? id === 0 || !al6 || !al5 || lastAt - this.lastAt < 1000
        ? 0
        : ((this.lastAt = lastAt), id)
      : ((this.seeded = true), 0);
  }
};
var CURRENT = "current";
var ABLE = "able";
var VALUE_205 = 205;
var VALUE_240 = 240;
var TrackerView = class {
  constructor(al1, env, al3) {
    this.env = env;
    this.on = al3;
    this.collapsed = false;
    this.tab = CURRENT;
    this.folded = new Set();
    this.entries = [];
    this.live = [];
    this.box = a2X("div", "task-tracker hidden");
    let headElement = a2X("div", "tt-head"),
      portrait = a2X("div", "tt-head-title", LABELS84.TASK);
    buildImage(portrait, a2S.taskTitle, "tt-title-img", LABELS84.TASK);
    this.tabs = {
      [CURRENT]: buildBtn2(
        "tt-tab tt-tab-current",
        {
          up: { url: a2S.tabCurrentUp, text: LABELS84.LIST_DOING },
          down: { url: a2S.tabCurrentDown, text: LABELS84.LIST_DOING },
        },
        "down",
        () => this.setTab(CURRENT),
      ),
      [ABLE]: buildBtn2(
        "tt-tab tt-tab-able",
        {
          up: { url: a2S.tabAbleUp, text: LABELS84.TRACK_ABLE },
          down: { url: a2S.tabAbleDown, text: LABELS84.TRACK_ABLE },
        },
        "up",
        () => this.setTab(ABLE),
      ),
    };
    this.tabs[CURRENT].el.classList.add("tt-tab-on");
    this.foldBtn = a2Y("tt-toggle", "", () => {
      if (!aiD()) {
        this.toggle();
      }
    });
    headElement.append(portrait, this.tabs[CURRENT].el, this.tabs[ABLE].el, this.foldBtn);
    this.bgEl = a2X("div", "tt-bg");
    this.bodyEl = a2X("div", "tt-body");
    this.listEl = a2X("div", "tt-list");
    this.groupsEl = a2X("div", "tt-groups");
    this.listEl.append(this.groupsEl);
    this.bodyEl.append(this.listEl);
    this.box.append(headElement, this.bgEl, this.bodyEl);
    al1.appendChild(this.box);
    a32(this.box, portrait, () => ({
      maxX: Math.max(0, window.innerWidth - VALUE_205),
      maxY: Math.max(0, window.innerHeight - VALUE_240),
    }));
  }
  show() {
    this.box.classList.remove("hidden");
  }
  toggle() {
    this.collapsed = !this.collapsed;
    this.box.classList.toggle("tt-collapsed", this.collapsed);
    this.foldBtn.classList.toggle("is-closed", this.collapsed);
  }
  resetPosition() {
    for (let al1 of ["left", "top", "right", "margin"]) {
      this.box.style[al1] = "";
    }
  }
  setTab(tab) {
    if (this.tab !== tab) {
      this.tab = tab;
      for (let [key, tab2] of Object.entries(this.tabs)) {
        tab2.set(key === tab ? "down" : "up");
        tab2.el.classList.toggle("tt-tab-on", key === tab);
      }
      if (this.on.tab) {
        this.on.tab(tab);
      }
      this.render(this.entries);
    }
  }
  render(entries) {
    this.entries = entries;
    this.folded.clear();
    this.draw();
  }
  refresh() {
    this.render(this.entries);
  }
  groups() {
    let al1 = (entry) => entry.info.type === VALUE_161,
      al2 = (entry) => entry.info.type === VALUE_276,
      al3 = (entry) => a26(entry.info.type),
      al4 = (entry) => a2I(entry.info.type),
      al5 = (entry) => entry.task.state === VALUE_012,
      entries = this.entries,
      al7 = this.env.extra ? this.env.extra(this.tab === ABLE) : { name: "", rows: [] },
      record = {
        key: "party",
        title: al7.name + "(" + al7.rows.length + ")",
        rows: al7.rows,
        ext: true,
      };
    return this.tab === ABLE
      ? [
          { key: "main", rows: entries.filter((entry) => al5(entry) && al1(entry)) },
          { key: "side", rows: entries.filter((entry) => al5(entry) && al2(entry)) },
          { key: "loop", rows: entries.filter((entry) => al5(entry) && al3(entry)) },
          { key: "cisha", rows: entries.filter((entry) => al5(entry) && al4(entry)) },
          record,
        ]
      : [
          {
            key: "main",
            rows: [
              ...entries.filter((entry) => !al5(entry) && al1(entry)),
              ...entries.filter((entry) => al5(entry) && al1(entry)),
            ],
          },
          { key: "side", rows: entries.filter((entry) => !al5(entry) && al2(entry)) },
          {
            key: "loop",
            rows: [
              ...entries.filter((entry) => !al5(entry) && al3(entry)),
              ...entries.filter((entry) => al5(entry) && al3(entry)),
            ],
          },
          { key: "cisha", rows: entries.filter((entry) => !al5(entry) && al4(entry)) },
          record,
        ];
  }
  draw() {
    for (let al2 of this.live) {
      al2.stop();
    }
    this.live = [];
    let list = [];
    for (let group of this.groups()) {
      if (group.rows.length === 0) {
        continue;
      }
      let al4 = this.folded.has(group.key),
        al5 = () => {
          if (!this.folded.delete(group.key)) {
            this.folded.add(group.key);
          }
          this.draw();
        },
        groupHeadElement = a2X("div", "tt-group-head"),
        al7 = a2Y("tt-group-fold" + (al4 ? " is-closed" : ""), "", al5),
        groupTitleElement = a2X(
          "span",
          "tt-group-title",
          group.ext ? group.title : a2m(group.key, group.rows.length),
        );
      groupTitleElement.addEventListener("click", al5);
      groupHeadElement.append(al7, groupTitleElement);
      let groupElement = a2X("div", "tt-group");
      groupElement.append(groupHeadElement);
      if (!al4) {
        let rowsElement = a2X("div", "tt-rows");
        rowsElement.append(
          ...group.rows.map((row) =>
            group.ext ? this.extRow(row) : this.questRow(row.info, row.task, row.loop || null),
          ),
        );
        groupElement.append(rowsElement);
      }
      list.push(groupElement);
    }
    this.groupsEl.replaceChildren(...list);
  }
  questRow(info, task, loop = null) {
    if (a2I(info.type) && task.state !== VALUE_012) {
      return this.cishaRow(info);
    }
    let al4 = this.on.go,
      al5 = a26(info.type),
      al6 = a2X(
        "div",
        "tt-quest " + (info.type === VALUE_161 ? "tt-main" : al5 ? "tt-loop" : "tt-side"),
      );
    al6.dataset.task = String(info.id);
    let lineElement = a2X("div", "tt-line tt-title"),
      title = a2l(info, task),
      [first, second] = buildGo(title, al4);
    first.classList.add("tt-name");
    second.classList.add("tt-state");
    lineElement.append(first, second);
    al6.append(lineElement);
    if (al5) {
      let segs = [{ text: a29(loop) }];
      if (task.state !== VALUE_012) {
        segs.push({ text: "\x20" });
      }
      segs.push(title[1]);
      let lineElement = a30("tt-line tt-loop-line", a2e, segs, al4);
      al6.append(lineElement);
    }
    if (task.state === VALUE_012) {
      al6.append(
        a30(
          "tt-line",
          a2e,
          [
            { text: LABELS84.TRACK_ACCEPT },
            { text: "\x20" },
            { text: a2h(info.acceptNpc), tone: "link", go: a2i(info.acceptNpc) },
          ],
          al4,
        ),
      );
      return al6;
    }
    let touch = buildTouch2(info, task, this.env.level());
    if (touch.length === 0) {
      al6.append(a2X("div", "tt-line", ""));
    }
    for (let ale of touch) {
      let lineElement = a30("tt-line", a2e, ale.segs, al4);
      if (ale.blocked) {
        lineElement.classList.add("tt-blocked");
        aif(lineElement, "Mục tiêu này thuộc một hệ thống chưa mở ở bản H5");
      }
      al6.append(lineElement);
    }
    if (a2k(task)) {
      al6.append(
        a30(
          "tt-line",
          a2e,
          [
            { text: LABELS84.TRACK_REPLY },
            { text: "\x20" },
            { text: a2h(info.endNpc), tone: "link", go: a2i(info.endNpc) },
          ],
          al4,
        ),
      );
    }
    if (a2a(loop)) {
      let id = info.id;
      al6.append(
        a30(
          "tt-line tt-tune",
          a2e,
          [
            {
              text: a25.TRACK_TUNE,
              tone: "link",
              run: () => {
                if (this.on.open) {
                  this.on.open(id);
                }
              },
            },
          ],
          al4,
        ),
      );
    }
    al6.append(a2X("div", "tt-line tt-gap", ""));
    return al6;
  }
  extRow(row) {
    let al2 = this.on.go,
      questElement = a2X("div", "tt-quest tt-ext");
    questElement.dataset.task = String(row.id);
    let lineElement = a2X("div", "tt-line tt-title"),
      [first, second] = buildGo(row.track.title, al2);
    first.classList.add("tt-name");
    second.classList.add("tt-state");
    lineElement.append(first, second);
    questElement.append(lineElement);
    for (let line of row.track.lines) {
      if (line.gap) {
        questElement.append(a2X("div", "tt-line tt-gap", ""));
      } else {
        if (line.live) {
          let lineElement = a31("tt-line", a2e, line.live, al2);
          this.live.push(lineElement);
          questElement.append(lineElement.node);
        } else {
          questElement.append(a30("tt-line", a2e, line.segs, al2));
        }
      }
    }
    return questElement;
  }
  cishaRow(info) {
    let al2 = this.on.go,
      al3 = this.env.cisha ? this.env.cisha() : null,
      status = al3 ? al3.status : VALUE_258,
      questElement = a2X("div", "tt-quest tt-cisha");
    questElement.dataset.task = String(info.id);
    let lineElement = a2X("div", "tt-line tt-title"),
      [first, second, third] = buildGo(
        [
          { text: "[" + info.level + "]" + info.name, tone: "name" },
          a2J(status),
          { text: a2L(al3) },
        ],
        al2,
      );
    first.classList.add("tt-name");
    second.classList.add("tt-state");
    lineElement.append(first, second, third);
    questElement.append(lineElement, a30("tt-line", a2e, [{ text: a2H.GOAL }], al2));
    questElement.append(
      a30(
        "tt-line",
        a2e,
        [
          { text: a2H.REPLY },
          { text: "\x20" },
          { text: a2h(info.endNpc), tone: "link", go: a2i(info.endNpc) },
        ],
        al2,
      ),
    );
    if (status === VALUE_144) {
      let id = info.id;
      questElement.append(
        a30(
          "tt-line tt-cisha-drop",
          a2e,
          [
            {
              text: a2H.CANCEL_LINK,
              tone: "todo",
              run: () => this.on.cishaDrop && this.on.cishaDrop(id, true),
            },
          ],
          al2,
        ),
      );
    }
    if (a2K(status)) {
      questElement.append(a30("tt-line", a2e, [{ text: a2H.FAILED, tone: "todo" }], al2));
      let id = info.id;
      questElement.append(
        a30(
          "tt-line tt-cisha-drop",
          a2e,
          [
            {
              text: a2H.DROP,
              tone: "todo",
              run: () => {
                if (this.on.cishaDrop) {
                  this.on.cishaDrop(id);
                }
              },
            },
          ],
          al2,
        ),
      );
    }
    questElement.append(a2X("div", "tt-line tt-gap", ""));
    return questElement;
  }
};
export { ABLE, CURRENT, T0, TrackerView, _0, x0 };
