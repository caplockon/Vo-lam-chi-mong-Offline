import "./3-shortcuts-view.js";
function buildLoi(addStyle, a1, a2) {
  let map = new Map(),
    a4 = (a6) =>
      Promise.resolve(addStyle(a6)).then((result) => {
        map.set(a6, result !== false);
        return result !== false;
      });
  a1.forEach(a4);
  let element = null;
  return {
    hong: () => [...map.values()].includes(false),
    bao(parentElement, a7) {
      if (element) {
        element.remove();
        element = null;
        return;
      }
      let textContent = "Không tải được giao diện " + a2 + ", bấm để tải lại",
        element2 = document.createElement("div");
      element2.className = "css-loi";
      element2.setAttribute("role", "button");
      element2.textContent = textContent;
      element2.style.cssText =
        "position:absolute;left:50%;top:40%;transform:translate(-50%,-50%);z-index:9999;pointer-events:auto;padding:14px 22px;background:rgba(20,14,8,.92);border:1px solid #c8a96e;border-radius:4px;color:#ffe9a8;font-family:var(--font-default);font-size:16px;line-height:1.4;text-align:center;cursor:pointer;max-width:80%;";
      let aa = false;
      element2.addEventListener("click", () => {
        if (aa) {
          return;
        }
        aa = true;
        element2.textContent = "Đang tải lại…";
        let ab = a1.filter((item) => map.get(item) === false);
        Promise.all(ab.map(a4)).then((result) => {
          aa = false;
          if (result.every(Boolean)) {
            element2.remove();
            element = null;
            a7();
          } else {
            element2.textContent = textContent;
          }
        });
      });
      element = element2;
      parentElement.append(element2);
    },
  };
}
var R = [
  { id: 101, type: 0, max: 1, content: "" },
  { id: 102, type: 0, max: 1, content: "" },
];
function en(a0) {
  let list = [[]],
    a2 = /\{link#\s*color:([A-Fa-f0-9]+)\s*,\s*type:[A-Za-z0-9]+\}|\{\s*\/\s*link\s*\}|\\n|\n/g,
    color = "",
    a4 = 0,
    a5 = (text) => {
      if (text) {
        list[list.length - 1].push({ text: text, color: color });
      }
    };
  for (let match = a2.exec(a0); match; match = a2.exec(a0)) {
    a5(a0.slice(a4, match.index));
    a4 = match.index + match[0].length;
    if (match[1]) {
      color = "#" + match[1].toLowerCase();
    } else {
      if (match[0] === "\x5cn" || match[0] === "\x0a") {
        list.push([]);
      } else {
        color = "";
      }
    }
  }
  a5(a0.slice(a4));
  return list;
}
var id3 = 103;
R.push({ id: id3, type: 0, max: 1, content: "" });
var id4 = 104;
R.push({ id: id4, type: 0, max: 1, content: "" });
var id5 = 105;
R.push({ id: id5, type: 0, max: 1, content: "" });
var VALUE_106 = 106;
var VALUE_117 = 117;
for (let id = VALUE_106; id <= VALUE_117; id++) {
  R.push({ id: id, type: 0, max: 1, content: "" });
}
var SkillTree = class {
  constructor(result, a1) {
    this.view = a1.view;
    this.save = a1.save;
    this.enabled = a1.enabled || (() => true);
    this.steps = new Map();
    for (let a2 of [...(result.steps || []), ...R]) {
      this.steps.set(a2.id, {
        id: a2.id,
        type: a2.type,
        max: a2.max,
        content: a2.content,
        count: 0,
        done: false,
        showing: false,
        pending: false,
      });
    }
    this.levels = new Map((result.levels || []).map((level) => [level.level, level.content]));
    this.loaded = false;
    this.listed = new Set();
    this.waiting = [];
    this.lastId = 0;
  }
  state(a0) {
    return this.steps.get(a0);
  }
  done(a0) {
    let step = this.steps.get(a0);
    return !!step && step.done;
  }
  load(a0) {
    for (let a2 of a0) {
      this.sync(a2);
    }
    this.listed = new Set(a0.map((item) => item.id));
    this.loaded = true;
    let waiting = this.waiting;
    this.waiting = [];
    for (let lastId of waiting) {
      this.trigger(lastId);
    }
  }
  sync(a0) {
    let step = this.steps.get(a0.id);
    if (step && a0.type === step.type) {
      step.count = Math.max(0, Math.min(a0.count, step.max));
      step.done = step.count >= step.max;
    }
  }
  reset() {
    this.closeAll();
    for (let step of this.steps.values()) {
      step.count = 0;
      step.done = false;
    }
    this.loaded = false;
    this.listed = new Set();
    this.waiting = [];
  }
  trigger(lastId) {
    let step = this.steps.get(lastId);
    if (!step || step.type !== 0 || !this.enabled()) {
      return false;
    }
    if (!this.loaded) {
      if (!this.waiting.includes(lastId)) {
        this.waiting.push(lastId);
      }
      return false;
    }
    if (this.lastId === lastId) {
      return false;
    }
    if (step.done) {
      this.close(lastId);
      return false;
    }
    if (this.view.skip && this.view.skip(lastId)) {
      this.count(step);
      return false;
    }
    let a2 = this.view.canShow(lastId);
    return !a2 && this.view.mustShow && this.view.mustShow(lastId)
      ? false
      : ((this.lastId = lastId),
        (step.showing = true),
        a2 && (this.view.show(lastId, step.content), this.view.held && this.view.held(lastId))
          ? ((step.pending = true), false)
          : (this.count(step), a2));
  }
  count(a0) {
    a0.count++;
    a0.done = a0.count >= a0.max;
    this.save({ type: a0.type, done: a0.done, id: a0.id, count: a0.count });
  }
  seen(a0) {
    let step = this.steps.get(a0);
    if (step && step.pending) {
      step.pending = false;
      this.count(step);
    }
  }
  mark(id) {
    let step = this.steps.get(id);
    return !step || !this.loaded || !this.listed.has(id) || !this.enabled() || step.done
      ? false
      : (step.count++,
        (step.done = step.count >= step.max),
        this.save({ type: step.type, done: step.done, id: id, count: step.count }),
        true);
  }
  close(a0) {
    this.lastId = 0;
    let step = this.steps.get(a0);
    if (step && step.showing) {
      step.showing = false;
      step.pending = false;
      this.view.hide(a0);
    }
  }
  closeAll() {
    for (let step of this.steps.values()) {
      if (step.showing) {
        this.close(step.id);
      }
    }
    this.lastId = 0;
  }
  showing(a0) {
    let step = this.steps.get(a0);
    return !!step && step.showing;
  }
  levelTip(level) {
    return (this.enabled() && this.levels.get(level)) || "";
  }
  onTaskInit(targetKind) {
    if (targetKind === "monster") {
      this.trigger(11);
    } else {
      if (targetKind === "goods") {
        this.trigger(15);
      } else {
        this.trigger(4);
      }
    }
  }
  onTaskAccepted(targetKind) {
    this.close(4);
    this.close(11);
    if (targetKind === "monster") {
      this.trigger(11);
    } else {
      if (targetKind === "mount") {
        this.trigger(15);
      } else {
        this.trigger(4);
      }
    }
    if (this.done(4)) {
      this.close(5);
      this.trigger(5);
    }
  }
  onTaskHandedIn() {
    this.close(4);
    this.close(11);
    this.close(15);
  }
  onAutoPath() {
    for (let a0 of [4, 6, 7, 8, 11, 15]) {
      this.close(a0);
    }
  }
  onNpcMenu(payload) {
    this.close(19);
    if (payload.shopNeed) {
      this.trigger(19);
    }
    this.close(1);
    this.close(2);
    this.close(3);
    if (payload.able) {
      this.trigger(1);
    } else {
      if (payload.handin || payload.talk) {
        this.trigger(3);
      }
    }
  }
  onNpcTask(a0) {
    if (a0 === "accept") {
      this.close(1);
    } else {
      if (a0 === "handin") {
        this.close(3);
        this.close(6);
        this.close(7);
      }
    }
  }
  onNpcPage(a0) {
    if (a0 === "accept" || a0 === "handin") {
      this.trigger(2);
    }
  }
  onNpcFunction() {
    for (let a0 of [1, 2, 3, 19]) {
      this.close(a0);
    }
  }
  onTaskPanelAble() {
    this.trigger(8);
  }
  onTaskPanelSelect(a0) {
    if (!a0) {
      this.trigger(6);
    }
  }
  onTaskPanelClose() {
    for (let a0 of [6, 7, 8]) {
      this.close(a0);
    }
  }
  onNeedJump() {
    this.trigger(12);
  }
  onJumpButton() {
    this.close(12);
  }
  onMountCaught() {
    this.trigger(17);
  }
  onMountRide() {
    this.close(17);
  }
  onMountLevelUp() {
    this.trigger(18);
  }
  onShopItem() {
    this.close(20);
  }
  onFirstDrug(a0, a1) {
    let a2 = { 1: 24, 2: 25, 3: 26 }[a0],
      a3 = { 1: 10, 2: 9, 3: 8 }[a0];
    return !a2 || this.done(a2) || a1(a3) ? 0 : a3;
  }
  onFirstDrugPlaced(a0) {
    let lastId = { 1: 24, 2: 25, 3: 26 }[a0];
    for (let a2 of [24, 25, 26]) {
      this.close(a2);
    }
    if (lastId) {
      this.trigger(lastId);
    }
  }
  onFunction(name) {
    if (name === "task") {
      this.close(5);
    } else {
      if (name === "backpack") {
        this.close(9);
        if (this.done(9)) {
          this.trigger(10);
        }
      } else {
        if (name === "ride") {
          this.close(18);
        }
      }
    }
  }
  onSelfAttack() {
    this.trigger(14);
  }
  onSelfSkill() {
    this.close(14);
  }
  onTaskPrizeEquip(a0) {
    let step = this.steps.get(9);
    if (!(!step || step.done || step.count >= 1)) {
      this.trigger(9);
      if (a0) {
        this.close(9);
        this.trigger(10);
      }
    }
  }
  onShopOpened() {
    this.trigger(20);
  }
};
export { SkillTree, VALUE_117, buildLoi, en, id3, id5 };
