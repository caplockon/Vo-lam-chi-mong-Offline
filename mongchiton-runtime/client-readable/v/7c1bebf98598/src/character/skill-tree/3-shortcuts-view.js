import "./2-build-host.js";
import { a as buildMask } from "../../ui-kit/cross-server-mask.js";
import { e as type, f as CbarView } from "../../ui-kit/stat-bar.js";
import { a as LABELS2, c as h, e as i } from "../../ui-kit/text-format.js";
import { a as m } from "../../ui-kit/art-button.js";
import { w as getPanelSau, x as v } from "../../ui-kit/art-loader.js";
import { i as x, s as buildMwBack } from "../../ui-kit/window-placement.js";
import { LABELS, MODE_2, ResTable, VALUE_10, VALUE_160, q, vt } from "./1-track-view.js";
import {
  D,
  I,
  ID_50000,
  ID_90001,
  J,
  NUMBERS5,
  TAB_4,
  TAB_5,
  Tt,
  VALUE_100,
  VALUE_17,
  VALUE_60,
  fixeds,
  getSrc2,
  id2,
  p,
  pe,
  src,
  src2,
  src3,
  src4,
  tab,
} from "./2-build-host.js";
var ShortcutsView = class {
  constructor(a0, model, actions) {
    this.model = model;
    this.actions = actions;
    this.dragId = 0;
    this.dragFrom = 0;
    this.dragItem = 0;
    this.dropped = false;
    this.pickId = 0;
    this.panelOpen = false;
    this.panelSau = getPanelSau(() => {
      if (this.panelOpen) {
        this.renderPanel();
      }
    });
    this.tab = VALUE_17;
    this.selectedId = 0;
    this.useItem = false;
    this.tipAnchor = null;
    this.resTable = new ResTable();
    let element = a0.querySelector(".hud-function .hud-shortcuts");
    if (!element) {
      element = p("div", "hud-shortcuts skill-shortcuts-float");
      a0.append(element);
    }
    this.host = element;
    this.rideHost = p("div", "skill-ride-bar");
    (element.parentElement || a0).append(this.rideHost);
    this.lvOpen = false;
    this.lvClip = null;
    this.lvCanvas = null;
    this.lvRows = [];
    this.lvTotal = null;
    this.frame = null;
    this.detailContent = null;
    this.detailFor = 0;
    this.treeTops = new Map();
    this.mainSkillId = 0;
    this.slots = [];
    for (let index = 0; index < VALUE_10; index++) {
      this.slots.push(this.buildSlot(index));
    }
    this.panel = p("div", "skill-panel hidden");
    this.tip = p("div", "skill-tip skill-frame hidden");
    a0.append(this.panel, this.tip);
  }
  buildSlot(index) {
    let root = p("div", "skill-slot");
    root.style.left = pe(index + 1) + "px";
    root.dataset.slot = String(index + 1);
    let icon = p("img", "skill-icon");
    icon.alt = "";
    icon.draggable = false;
    let cdElement = p("div", "skill-cd"),
      lvElement = p("span", "skill-lv");
    root.append(icon, cdElement, p("span", "skill-key", String((index + 1) % 10)), lvElement);
    let record = {
      root: root,
      icon: icon,
      cd: cdElement,
      lv: lvElement,
      entry: null,
      iconUrl: "",
      step: 0,
      text: "",
    };
    m(root);
    root.addEventListener("click", () => {
      if (record.entry) {
        this.hideTip();
        this.actions.use(index);
      }
    });
    root.addEventListener("contextmenu", (event) => {
      event.preventDefault();
      if (!!record.entry) {
        if (event.pointerType === "touch") {
          this.showSlotTip(record, event);
          return;
        }
        this.hideTip();
        this.clearSlot(index);
      }
    });
    root.addEventListener("dragstart", (event) => {
      let entry = record.entry;
      if (!entry) {
        event.preventDefault();
        return;
      }
      this.dropped = false;
      if (entry.known) {
        this.startDrag(event, entry.known.def.id, index + 1);
      } else {
        this.dragItem = entry.itemId;
        this.dragFrom = index + 1;
        this.hideTip();
        if (event.dataTransfer) {
          event.dataTransfer.effectAllowed = "move";
          event.dataTransfer.setData("text/plain", "item:" + entry.itemId);
        }
      }
    });
    root.addEventListener("dragover", (event) => {
      if (this.dragging() && !this.dragPassive()) {
        event.preventDefault();
      }
    });
    root.addEventListener("drop", (event) => {
      event.preventDefault();
      this.dropOn(index + 1);
    });
    root.addEventListener("dragend", () => {
      let dragFrom = this.dragFrom,
        dropped = this.dropped;
      this.endDrag();
      if (!dropped && dragFrom === index + 1 && record.entry) {
        this.clearSlot(index);
      }
    });
    root.addEventListener("mouseenter", (event) => this.showSlotTip(record, event));
    root.addEventListener("mousemove", (event) => this.moveTip(event));
    root.addEventListener("mouseleave", () => this.hideTip());
    this.host.append(root);
    return record;
  }
  dragging() {
    let a0 = this.actions.items();
    return this.dragId !== 0 || this.dragItem !== 0 || !!(a0 && a0.drag && a0.drag.from !== 0);
  }
  dragPassive() {
    let def = this.dragId !== 0 ? this.model.defs.get(this.dragId) : null;
    return !!(def && def.mode === MODE_2);
  }
  takeDrop() {
    let dragId = this.dragId;
    if (dragId !== 0) {
      this.dragId = 0;
      this.dragItem = 0;
      this.dropped = true;
    }
    return dragId;
  }
  setPick(pick) {
    if (this.pickId !== pick) {
      this.pickId = pick;
      if (this.actions.onPick) {
        this.actions.onPick(pick);
      }
    }
  }
  startDrag(a0, dragId, dragFrom) {
    this.dragId = dragId;
    this.dragFrom = dragFrom;
    this.dropped = false;
    this.hideTip();
    if (a0.dataTransfer) {
      a0.dataTransfer.effectAllowed = "move";
      a0.dataTransfer.setData("text/plain", String(dragId));
    }
  }
  beginExternalDrag(event, id) {
    let a2 = this.model.known.get(id);
    if (!a2 || a2.def.mode === MODE_2) {
      event.preventDefault();
      return;
    }
    this.startDrag(event, id, a2.slot);
  }
  endDrag() {
    this.dragId = 0;
    this.dragFrom = 0;
    this.dragItem = 0;
    this.dropped = false;
  }
  clearSlot(index) {
    let a1 = this.model.bar[index];
    if (a1) {
      if (a1.known) {
        this.actions.setSlot(a1.known.def.id, 0);
      } else {
        let slot = this.bagSlotOf(a1.itemId);
        if (slot !== 0) {
          this.actions.setItemSlot(slot, 0);
        }
      }
    }
  }
  bagSlotOf(itemId) {
    let a1 = this.actions.items();
    if (!a1 || !a1.store) {
      return 0;
    }
    let first = 0;
    for (let [first2, second] of a1.store.slots) {
      if (second.id === itemId && first2 >= VALUE_100 && (first === 0 || first2 < first)) {
        first = first2;
      }
    }
    return first;
  }
  moveEntry(a0, dragFrom) {
    if (a0.known) {
      this.actions.setSlot(a0.known.def.id, dragFrom);
    } else {
      let slot = this.bagSlotOf(a0.itemId);
      if (slot !== 0) {
        this.actions.setItemSlot(slot, dragFrom);
      }
    }
  }
  dropOn(dragFrom) {
    let a1 = this.actions.items(),
      a2 = this.model.bar[dragFrom - 1],
      dragFrom2 = this.dragFrom,
      dragId = this.dragId,
      dragItem = this.dragItem;
    this.dragId = 0;
    this.dragItem = 0;
    if (dragId !== 0) {
      let id = dragId;
      this.dropped = true;
      let def = this.model.defs.get(id);
      if (dragFrom2 === dragFrom || (def && def.mode === MODE_2)) {
        return;
      }
      this.actions.setSlot(id, dragFrom);
      if (a2 && dragFrom2 !== 0 && !(a2.known && a2.known.def.id === id)) {
        this.moveEntry(a2, dragFrom2);
      }
      return;
    }
    if (dragItem !== 0) {
      let slot = this.bagSlotOf(dragItem);
      this.dropped = true;
      if (dragFrom2 === dragFrom || slot === 0) {
        return;
      }
      this.actions.setItemSlot(slot, dragFrom);
      if (a2 && dragFrom2 !== 0) {
        this.moveEntry(a2, dragFrom2);
      }
      return;
    }
    if (a1 && a1.drag && a1.drag.from !== 0) {
      let from = a1.drag.from;
      a1.drag.from = 0;
      this.actions.setItemSlot(from, dragFrom);
    }
  }
  show() {}
  levelText(a0) {
    if (!a0) {
      return "0";
    }
    let a1 = this.model.append.get(a0.def.id) || 0;
    return a1 > 0 ? a0.level + "+" + a1 : String(a0.level);
  }
  refresh() {
    let model = this.model,
      a1 = this.actions.items();
    for (let index = 0; index < VALUE_10; index++) {
      let slot = this.slots[index],
        entry = model.bar[index];
      slot.entry = entry;
      let src = "",
        text = "";
      if (entry && entry.known) {
        let def = entry.known.def;
        src = getSrc2(def.icon);
        text = def.id === ID_90001 || def.tab === TAB_5 ? "" : this.levelText(entry.known);
      } else {
        if (entry) {
          let a8 = a1 && a1.def ? a1.def(entry.itemId) : undefined;
          src = a8 && a8.icon > 0 ? getSrc2(a8.icon) : "";
          let store = a1 && a1.store,
            aa = store
              ? typeof store.quickCountOf == "function"
                ? store.quickCountOf(entry.itemId)
                : store.countOf(entry.itemId)
              : 0;
          text = aa > 0 ? String(aa) : "";
        }
      }
      if (slot.iconUrl !== src) {
        slot.iconUrl = src;
        if (src) {
          slot.icon.src = src;
        } else {
          slot.icon.removeAttribute("src");
        }
      }
      if (slot.text !== text) {
        slot.text = text;
        slot.lv.textContent = text;
      }
      slot.root.classList.toggle("filled", !!entry);
      slot.root.classList.toggle("is-item", !!(entry && !entry.known));
      slot.root.classList.toggle(
        "is-main",
        !!(
          entry &&
          entry.known &&
          this.mainSkillId !== 0 &&
          entry.known.def.id === this.mainSkillId
        ),
      );
      slot.root.draggable = !!entry;
      slot.step = -1;
    }
    if (this.panelOpen) {
      this.panelSau();
    }
  }
  setMainSkill(mainSkill) {
    if (this.mainSkillId !== mainSkill) {
      this.mainSkillId = mainSkill;
      for (let slot of this.slots) {
        let entry = slot.entry;
        slot.root.classList.toggle(
          "is-main",
          !!(entry && entry.known && mainSkill !== 0 && entry.known.def.id === mainSkill),
        );
      }
    }
  }
  refreshMp() {}
  tick(a0) {
    let a1;
    for (let index = 0; index < VALUE_10; index++) {
      let slot = this.slots[index],
        entry = slot.entry,
        step = 0;
      if (entry !== null) {
        if (entry.known) {
          let known = entry.known;
          if (a0 < known.cdEnd) {
            step = Math.min(
              VALUE_60,
              Math.ceil(((known.cdEnd - a0) / Math.max(known.cdTotal, 1)) * VALUE_60),
            );
          }
        } else {
          if (a1 === undefined) {
            a1 = this.actions.items() || null;
          }
          let cooldown = a1 && a1.store ? a1.store.cooldowns.get(entry.itemId) : undefined;
          if (cooldown) {
            let a8 = cooldown.until - Date.now();
            if (a8 > 0) {
              step = Math.min(VALUE_60, Math.ceil((a8 / Math.max(cooldown.total, 1)) * VALUE_60));
            }
          }
        }
      }
      if (step !== slot.step) {
        if (step === 0) {
          slot.root.classList.remove("cooling");
        } else {
          if (slot.step <= 0) {
            slot.root.classList.add("cooling");
          }
          slot.cd.style.setProperty("--cd", fixeds[step]);
        }
        slot.step = step;
      }
    }
  }
  canLevelUp(def, item) {
    if (!item || def.id === ID_50000 || def.tab === tab || def.tab === TAB_5) {
      return false;
    }
    let a2 = this.model.up.get(def.id),
      a3 = this.actions.level();
    if (!a2 || a2.top || item.level >= a3) {
      return false;
    }
    let a4 = a2.total - a2.train;
    return (
      (item.level < a3 - 1 &&
        a4 <= Math.max(this.model.zhenqi, 0) &&
        a2.copper <= this.actions.copper()) ||
      a2.train === a2.total
    );
  }
  tipModel(def, a1) {
    return q(this.tipSkillOf(def, a1), this.tipEnv());
  }
  tipSkillOf(def, a1) {
    let a2 = this.model.up.get(def.id) || null,
      a3 = !!a1 || (def.tab === TAB_5 && this.actions.coupleHas(def.id));
    return {
      res: this.resOf(def.id, def),
      isLearn: a3 ? 1 : 0,
      level: a1 ? a1.level : 0,
      shulianCurrent: a2 ? a2.train : 0,
      shulianTotal: a2 ? a2.total : 0,
      studyLevel: a3 ? (a2 ? a2.need : 0) : def.needLevel,
      zhenqi: a2 ? a2.total - a2.train : 0,
      copper: a2 ? a2.copper : 0,
      mpCost: a1 && a1.mpCost > 0 ? a1.mpCost : undefined,
      cdMs: !this.resTable.get(def.id) && def.cdOwn > 0 ? def.cdOwn : undefined,
    };
  }
  tipEnv() {
    return {
      charLevel: this.actions.level(),
      gqNow: this.model.zhenqi,
      copper: this.actions.copper(),
      adx: this.model.adx > 0 ? this.model.adx : undefined,
    };
  }
  resOf(id, def) {
    let a2 = this.resTable.get(id);
    if (a2) {
      return a2;
    }
    let def2 = def || this.model.defs.get(id) || { id: id, name: "", desc: "" },
      wugongType = def2.tab | 0;
    return {
      id: id,
      name: def2.name || "",
      desc: String(def2.desc || ""),
      source: "",
      icon: def2.icon | 0,
      iconBig: def2.iconBig | 0,
      coolingtime: def2.coolMs || Math.round((def2.cdOwn || 0) * 3 * (1 + VALUE_160 / 1000)),
      depParam: def2.depParam | 0,
      depValue: def2.depValue || 0,
      useway: def2.mode === MODE_2 ? 2 : 1,
      skillType: def2.skillType === undefined ? 2 : def2.skillType,
      wugongType: wugongType,
      book: def2.book | 0,
      bookName: def2.bookName || (def2.book ? this.bookName(def2) : ""),
    };
  }
  tipModelOf(skill) {
    let a1 = this.model.known.get(skill.id) || null,
      record = { ...skill, res: this.resOf(skill.id, skill.def || null) };
    if (record.level === undefined) {
      record.level = a1 ? a1.level : 0;
    }
    if (record.mpCost === undefined && a1 && a1.mpCost > 0 && record.level === a1.level) {
      record.mpCost = a1.mpCost;
    }
    return q(record, this.tipEnv());
  }
  bookName(def) {
    if (!def.book) {
      return "";
    }
    if (def.bookName) {
      return def.bookName;
    }
    let a1 = this.actions.items(),
      a2 = a1 && a1.def ? a1.def(def.book) : undefined;
    return a2 && a2.name ? a2.name : def.name;
  }
  showTip(def, a1, a2, event) {
    this.showModel(() => this.tipModel(def, this.model.known.get(def.id) || a1 || null), a2, event);
  }
  showModel(a0, a1, event) {
    let a3 = this.actions.items();
    if (a3 && a3.tooltip) {
      let rect = a1.getBoundingClientRect(),
        clientX =
          event && typeof event.clientX == "number" ? event.clientX : rect.left + rect.width,
        clientY = event && typeof event.clientY == "number" ? event.clientY : rect.top;
      a3.tooltip.show(0, a0, clientX, clientY, { anchor: a1 });
      this.tipAnchor = a1;
      return;
    }
    let a4 = a0(),
      tip = this.tip;
    tip.replaceChildren();
    tip.append(p("div", "skill-tip-name", a4.name));
    for (let line of a4.lines) {
      if (line.rule) {
        let tipDescElement = p("div", "skill-tip-desc", a4.desc.map((item) => item.text).join(""));
        tipDescElement.style.color = a4.desc.length > 0 ? a4.desc[0].color : LABELS2.ORANGE;
        tip.append(tipDescElement, p("div", "skill-tip-rule"));
      } else {
        let tipRowElement = p("div", "skill-tip-row", line.text);
        tipRowElement.style.color = line.color;
        tip.append(tipRowElement);
      }
    }
    tip.classList.remove("hidden");
    let rect = a1.getBoundingClientRect(),
      offsetWidth = tip.offsetWidth,
      offsetHeight = tip.offsetHeight,
      a9 = Math.max(
        8,
        Math.min(window.innerWidth - offsetWidth - 8, rect.left + rect.width / 2 - offsetWidth / 2),
      ),
      aa =
        rect.top - offsetHeight - 10 >= 8
          ? rect.top - offsetHeight - 10
          : Math.min(window.innerHeight - offsetHeight - 8, rect.bottom + 10);
    tip.style.left = Math.round(a9) + "px";
    tip.style.top = Math.round(aa) + "px";
    this.tipAnchor = null;
  }
  showEntryTip(anchor, a1) {
    if (a1) {
      if (a1.known) {
        this.showTip(a1.known.def, a1.known, anchor);
      } else {
        if (a1.itemId) {
          this.showItemTip(a1.itemId, anchor);
        }
      }
    }
  }
  showSlotTip(record, event) {
    let entry = record.entry;
    if (entry) {
      if (entry.known) {
        this.showTip(entry.known.def, entry.known, record.root, event);
        return;
      }
      this.showItemTip(entry.itemId, record.root, event);
    }
  }
  showItemTip(id, anchor, event) {
    let a3 = this.actions.items();
    if (!a3 || !a3.tooltip) {
      return;
    }
    let rect = anchor.getBoundingClientRect(),
      clientX = event && typeof event.clientX == "number" ? event.clientX : rect.left + rect.width,
      clientY = event && typeof event.clientY == "number" ? event.clientY : rect.top;
    if (typeof a3.def == "function" && !a3.def(id) && typeof a3.askDefs == "function") {
      this.tipAnchor = anchor;
      this.pendingItemTip = { id: id, anchor: anchor, ev: { clientX: clientX, clientY: clientY } };
      if (!this.itemDefHooked && typeof a3.onChange == "function") {
        this.itemDefHooked = true;
        a3.onChange((a7) => {
          let pendingItemTip = this.pendingItemTip;
          if (
            a7 === "defs" &&
            pendingItemTip &&
            this.tipAnchor === pendingItemTip.anchor &&
            a3.def(pendingItemTip.id)
          ) {
            this.pendingItemTip = null;
            this.showItemTip(pendingItemTip.id, pendingItemTip.anchor, pendingItemTip.ev);
          }
        });
      }
      a3.askDefs([id]);
      return;
    }
    this.pendingItemTip = null;
    a3.tooltip.show(
      id,
      () => {
        let slot = this.bagSlotOf(id);
        return slot !== 0 && a3.describeSlot
          ? a3.describeSlot(slot)
          : a3.describe
            ? a3.describe({ id: id, count: 0, quality: 1 })
            : null;
      },
      clientX,
      clientY,
      { anchor: anchor },
    );
    this.tipAnchor = anchor;
  }
  bindExternalTip(a0, a1) {
    a0.addEventListener("mouseenter", (event) => {
      if (this.mTip) {
        return;
      }
      let a4 = this.externalBuild(a1);
      if (a4) {
        this.showModel(a4, a0, event);
      }
    });
    a0.addEventListener("mousemove", (event) => this.moveTip(event));
    a0.addEventListener("mouseleave", () => this.hideTip());
    let a2 = (event) => {
      if (!this.mTip) {
        return;
      }
      if (event.type === "contextmenu") {
        event.preventDefault();
      }
      let a4 = this.externalBuild(a1),
        a5 = a4 ? a4() : null;
      if (a5) {
        this.mTip(a0, a5);
      }
    };
    a0.addEventListener("click", a2, true);
    a0.addEventListener("contextmenu", a2);
  }
  externalBuild(a0) {
    let a1 = a0();
    return a1
      ? a1.skill && a1.skill.id > 0
        ? () => {
            let a2 = a0();
            return a2 && a2.skill ? this.tipModelOf(a2.skill) : null;
          }
        : a1.def
          ? this.model.defs.get(a1.def.id) === a1.def
            ? () =>
                this.tipModel(
                  a1.def,
                  this.model.known.get(a1.def.id) ||
                    (a1.learned ? { def: a1.def, level: 1 } : null),
                )
            : () =>
                this.tipModelOf({
                  id: a1.def.id,
                  def: a1.def,
                  isLearn: a1.learned ? 1 : 0,
                  level: 1,
                  isOther: 1,
                })
          : null
      : null;
  }
  moveTip(event) {
    let a1 = this.actions.items();
    if (this.tipAnchor && a1 && a1.tooltip) {
      a1.tooltip.move(event.clientX, event.clientY);
    }
  }
  hideTip() {
    this.tip.classList.add("hidden");
    if (this.tipAnchor) {
      this.tipAnchor = null;
      let a0 = this.actions.items();
      if (a0 && a0.tooltip) {
        a0.tooltip.hide();
      }
    }
  }
  togglePanel() {
    if (this.panelOpen && buildMwBack(this.panel)) {
      x(this.panel);
      return;
    }
    let cssLoi = this.actions.cssLoi;
    if (!this.panelOpen && cssLoi && cssLoi.hong()) {
      cssLoi.bao(this.panel.parentElement || document.body, () => this.togglePanel());
      return;
    }
    this.panelOpen = !this.panelOpen;
    this.panel.classList.toggle("hidden", !this.panelOpen);
    this.hideTip();
    if (!this.panelOpen) {
      this.setPick(0);
      this.tab = VALUE_17;
      this.selectedId = 0;
    }
    if (this.panelOpen) {
      this.renderPanel();
    }
  }
  flyToBar(id, slot) {
    let def = this.model.defs.get(id),
      element = this.panel.querySelector('.skill-node[data-skill="' + id + "\x22]"),
      root = this.slots[slot - 1] ? this.slots[slot - 1].root : null,
      parentElement = this.panel.parentElement;
    if (
      !def ||
      !element ||
      !root ||
      !parentElement ||
      typeof element.getBoundingClientRect != "function"
    ) {
      return;
    }
    let rect = parentElement.getBoundingClientRect(),
      a7 =
        parentElement.offsetWidth > 0 && rect.width > 0
          ? rect.width / parentElement.offsetWidth
          : 1,
      rect2 = element.getBoundingClientRect(),
      rect3 = root.getBoundingClientRect(),
      flyElement = p("div", "skill-fly"),
      iconElement = p("img", "skill-icon");
    iconElement.alt = "";
    iconElement.draggable = false;
    iconElement.src = getSrc2(def.icon);
    flyElement.append(iconElement, p("span", "skill-key", String(slot % 10)));
    flyElement.style.left = Math.round((rect2.left - rect.left) / a7) + "px";
    flyElement.style.top = Math.round((rect2.top - rect.top) / a7) + "px";
    parentElement.append(flyElement);
    let ac = (rect3.left - rect2.left) / a7,
      ad = (rect3.top - rect2.top) / a7;
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        flyElement.style.transform =
          "translate(" + Math.round(ac) + "px, " + Math.round(ad) + "px)";
      }),
    );
    setTimeout(() => flyElement.remove(), 4100);
  }
  openAt(selectedId) {
    let def = this.model.defs.get(selectedId),
      tab = def ? Tt(def) : 0;
    if (tab !== 0) {
      this.tab = tab;
      this.selectedId = selectedId;
      if (this.panelOpen) {
        this.renderPanel();
        x(this.panel);
      } else {
        this.togglePanel();
      }
    }
  }
  tabSkills() {
    let model = this.model,
      defs = [];
    for (let def of model.defs.values()) {
      if (Tt(def) === this.tab) {
        if (!(def.party !== 0 && def.party !== model.party)) {
          defs.push(def);
        }
      }
    }
    defs.sort((left, right) => left.showOrder - right.showOrder || left.id - right.id);
    return defs;
  }
  refreshDetail() {
    if (this.panelOpen) {
      this.panelSau();
    }
  }
  learnedIn(def) {
    return this.model.known.has(def.id) || (def.tab === TAB_5 && this.actions.coupleHas(def.id));
  }
  panelFrame() {
    if (!this.frame) {
      let panelTitleElement = p("div", "skill-panel-title skill-frame", LABELS["武功技能"]);
      this.bindDrag(panelTitleElement);
      let panelCloseElement = p("button", "skill-panel-close");
      panelCloseElement.type = "button";
      panelCloseElement.setAttribute("aria-label", "Đóng");
      panelCloseElement.addEventListener("click", () => this.togglePanel());
      let canvas = p("div", "skill-panel-canvas skill-frame"),
        tabs = p("div", "skill-tabs"),
        tree = p("div", "skill-tree");
      canvas.append(tabs, tree);
      let mask = buildMask(tree, 251, 286, 200, 86);
      this.panel.replaceChildren(panelTitleElement, panelCloseElement, canvas);
      this.frame = { canvas: canvas, tabs: tabs, tree: tree, tab: this.tab, mask: mask };
      tree.addEventListener("scroll", () => this.treeTops.set(this.frame.tab, tree.scrollTop), {
        passive: true,
      });
    }
    return this.frame;
  }
  renderPanel() {
    this.panelSau.huy();
    let model = this.model,
      { canvas, tabs, tree } = this.panelFrame(),
      a4 = this.frame.tab === this.tab && tree.offsetParent !== null,
      scrollTop = a4 ? tree.scrollTop : this.treeTops.get(this.tab) || 0,
      detailFor = this.detailFor,
      scrollTop2 = this.detailContent ? this.detailContent.scrollTop : 0;
    tabs.replaceChildren();
    for (let ag of J) {
      let ah = p(
        "button",
        "skill-tab skill-frame" + (ag.id === this.tab ? " is-active" : ""),
        ag.label,
      );
      ah.type = "button";
      ah.addEventListener("click", () => {
        if (this.tab !== ag.id) {
          this.tab = ag.id;
          this.selectedId = 0;
          this.renderPanel();
        }
      });
      tabs.append(ah);
    }
    let a8 = this.tabSkills(),
      a9 = J.find((item) => item.id === this.tab) || J[0];
    this.frame.tab = this.tab;
    tree.className = "skill-tree " + a9.cls;
    let nodes = [];
    for (let line of a9.lines) {
      let def = line.order > 0 ? a8.find((item) => item.showOrder === line.order) : undefined,
        ak = line.order === 0 || (def !== undefined && this.learnedIn(def));
      nodes.push(I(line.src, line.x, line.y, "skill-decor" + (ak ? "" : " is-gray")));
    }
    if (!a8.some((item) => item.id === this.selectedId)) {
      this.selectedId = a8.length > 0 ? a8[0].id : 0;
    }
    for (let def of a8) {
      let am = a9.pos[def.showOrder];
      if (am) {
        nodes.push(this.buildNode(def, am));
      }
    }
    let def = model.defs.get(this.selectedId),
      scrollTop3 = def && detailFor === def.id ? scrollTop2 : 0;
    if (def) {
      nodes.push(this.buildDetail(def, model.known.get(def.id) || null));
    }
    this.detailFor = def ? def.id : 0;
    nodes.push(p("div", "skill-tree-hint", LABELS["JiangHuKungFuCanvas#0"]));
    let element = canvas.querySelector(".skill-jj-btn");
    if (element && element.parentNode) {
      element.parentNode.removeChild(element);
    }
    let jjBtnElement = p("button", "skill-jj-btn", LABELS["武学境界"]);
    jjBtnElement.type = "button";
    jjBtnElement.addEventListener("click", () => this.toggleLv());
    canvas.append(jjBtnElement);
    nodes.push(this.lvView());
    tree.replaceChildren(...nodes, this.frame.mask);
    if (!a4) {
      tree.scrollTop = scrollTop;
    }
    if (scrollTop3 !== 0 && this.detailContent && this.detailContent.isConnected) {
      this.detailContent.scrollTop = scrollTop3;
    }
    vt(this.panel);
  }
  lvView() {
    if (!this.lvClip) {
      this.lvClip = p("div", "skill-jj-clip");
      this.lvCanvas = p("div", "skill-jj");
      this.lvCanvas.append(
        I(src + "ui.kungfu.lv.bg.png", 0, 0, "skill-jj-img"),
        I(src + "ui.kungfu.lv.title.png", 78, 5, "skill-jj-img"),
      );
      this.lvRows = NUMBERS5.map((item, index) => {
        let a3 = 48 * index,
          jjImgElement = I(
            src2 + ("ui.jingjie.j" + (index + 1) + ".png"),
            9,
            34 + a3,
            "skill-jj-img",
          ),
          jjImgElement2 = I(
            src + ("ui.kungfu.lv.text." + (index + 1) + ".png"),
            64,
            32 + a3,
            "skill-jj-img",
          ),
          jjImgElement3 = I(src + "ui.line.png", 6, 70 + a3, "skill-jj-img skill-jj-line"),
          jjNeedElement = p(
            "div",
            "skill-jj-need",
            LABELS["KungFuLvCanvas#0"].replace("$0", String(item)),
          );
        jjNeedElement.style.top = 51 + a3 + "px";
        this.lvCanvas.append(jjImgElement, jjImgElement2, jjImgElement3, jjNeedElement);
        return [jjImgElement, jjImgElement2, jjNeedElement];
      });
      this.lvTotal = p("div", "skill-jj-total");
      this.lvCanvas.append(this.lvTotal);
      this.lvClip.append(this.lvCanvas);
    }
    let totalLevel = this.model.totalLevel;
    NUMBERS5.forEach((item, index) => {
      for (let a3 of this.lvRows[index]) {
        a3.classList.toggle("is-gray", totalLevel < item);
      }
    });
    this.lvTotal.textContent = LABELS["KungFuLvCanvas#1"].replace("$0", String(totalLevel));
    this.lvCanvas.classList.toggle("is-open", this.lvOpen);
    return this.lvClip;
  }
  toggleLv() {
    this.lvOpen = !this.lvOpen;
    if (this.lvCanvas) {
      this.lvCanvas.classList.toggle("is-open", this.lvOpen);
    }
  }
  bindDrag(panelTitleElement) {
    let record = null;
    panelTitleElement.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) {
        return;
      }
      let rect = this.panel.getBoundingClientRect();
      record = { dx: event.clientX - rect.left, dy: event.clientY - rect.top };
      if (panelTitleElement.setPointerCapture) {
        panelTitleElement.setPointerCapture(event.pointerId);
      }
    });
    panelTitleElement.addEventListener("pointermove", (event) => {
      if (record) {
        let style = this.panel.style;
        style.left =
          Math.max(0, Math.min(window.innerWidth - 60, event.clientX - record.dx)) + "px";
        style.top =
          Math.max(0, Math.min(window.innerHeight - 34, event.clientY - record.dy)) + "px";
      }
    });
    let a2 = () => {
      record = null;
    };
    panelTitleElement.addEventListener("pointerup", a2);
    panelTitleElement.addEventListener("pointercancel", a2);
  }
  buildNode(def, a1) {
    let item = this.model.known.get(def.id) || null,
      a3 = this.learnedIn(def),
      node = p(
        "div",
        "skill-node" +
          (a3 ? "" : " is-locked") +
          (def.id === this.selectedId ? " is-selected" : ""),
      );
    node.dataset.skill = String(def.id);
    node.style.left = a1[0] + "px";
    node.style.top = a1[1] + "px";
    let nodeIconElement = p("img", "skill-node-icon");
    nodeIconElement.alt = "";
    nodeIconElement.draggable = false;
    nodeIconElement.src = getSrc2(def.icon);
    node.append(nodeIconElement);
    if (this.tab !== id2 || def.tab === TAB_4) {
      node.append(p("span", "skill-lv", this.levelText(item)));
    }
    if (this.canLevelUp(def, item)) {
      node.append(I(src4, 0, 0, "skill-decor skill-node-add"));
    }
    node.append(p("div", "skill-node-frame"));
    node.addEventListener("click", () => {
      this.setPick(item ? def.id : 0);
      if (this.selectedId !== def.id) {
        this.selectedId = def.id;
        this.renderPanel();
      }
    });
    let a6 =
      !item &&
      def.tab === TAB_5 &&
      !!this.actions.coupleUsable &&
      this.actions.coupleUsable(def.id);
    if (item || a6) {
      node.draggable = true;
      node.classList.add(def.mode !== MODE_2 ? "is-usable" : "is-drag");
      node.addEventListener("dragstart", (event) =>
        this.startDrag(event, def.id, item ? item.slot : this.actions.coupleSlot(def.id)),
      );
      node.addEventListener("dragend", () => this.endDrag());
    }
    m(node);
    node.addEventListener("mouseenter", (event) => this.showTip(def, item, node, event));
    node.addEventListener("mousemove", (event) => this.moveTip(event));
    node.addEventListener("mouseleave", () => this.hideTip());
    return node;
  }
  detailText(def, a1, leading) {
    let a3 = (a9) => LABELS["StudyCanvas#" + a9],
      a4 = def.mode !== MODE_2,
      a5 = (orange, aa) => "<font color='" + orange + "\x27>" + aa + "</font>",
      joined =
        a5(LABELS2.ORANGE, a3(6)) +
        (a4 ? a5(LABELS2.GREEN, a3(7)) : a5(LABELS2.BLUE, a3(9))) +
        "<br>";
    if (a1) {
      joined += a5(LABELS2.ORANGE, a1) + "<br>";
    }
    if (a4) {
      joined +=
        a5(LABELS2.ORANGE, a3(8)) +
        (def.scope === 1 ? a5(LABELS2.GREEN, a3(16)) : a5(LABELS2.ORANGE, a3(12))) +
        "<br>";
      joined += a5(LABELS2.ORANGE, a3(10)) + a5(LABELS2.GREEN, String(def.range)) + "<br>";
    }
    joined += a5(LABELS2.ORANGE, a3(11)) + "<br>";
    let a7 = i(joined, LABELS2.BLUE20);
    a7.leading = leading;
    let parts = String(def.desc || "").split("\x0a");
    a7.lines[a7.lines.length - 1] = [{ t: parts[0], c: LABELS2.BLUE20 }];
    for (let index = 1; index < parts.length; index++) {
      a7.lines.push([{ t: parts[index], c: LABELS2.BLUE20 }]);
    }
    return a7;
  }
  buildDetail(def, a1) {
    let detailElement = p("div", "skill-detail"),
      a3 = this.learnedIn(def),
      a4 = def.tab === tab || def.id === ID_50000,
      a5 = p("img", "skill-detail-icon" + (a3 || a4 ? "" : " is-gray"));
    a5.alt = "";
    a5.draggable = false;
    a5.src = getSrc2(def.icon);
    detailElement.append(a5);
    if (!this.detailContent) {
      this.detailContent = p("div", "skill-detail-content");
    }
    let detailContent = this.detailContent,
      panel = p("div", "skill-detail-body");
    detailContent.replaceChildren(panel);
    if (a4) {
      detailElement.classList.add("is-other");
      detailElement.append(p("div", "skill-detail-name", def.name));
      let a8 = i(
        "<font color='" + LABELS2.ORANGE + "\x27>" + LABELS["OtherCanvas#1"] + "</font><br>",
        LABELS2.BLUE20,
      );
      a8.leading = 6;
      a8.lines[a8.lines.length - 1] = [{ t: String(def.desc || ""), c: LABELS2.BLUE20 }];
      D(panel, a8, true);
      detailElement.append(detailContent);
      return detailElement;
    }
    if (a3) {
      this.buildUpgrade(detailElement, panel, def, a1);
    } else {
      this.buildStudy(detailElement, panel, def);
    }
    detailElement.append(detailContent);
    return detailElement;
  }
  buildStudy(detailElement, panel, def) {
    let a3 = (af) => LABELS["StudyCanvas#" + af],
      a4 = this.actions.level() >= def.needLevel,
      a5 = (orange, ag) => "<font color='" + orange + "\x27>" + ag + "</font>";
    detailElement.append(
      p("div", "skill-detail-name", def.name),
      p("div", "skill-detail-lv", a3(0)),
    );
    if (a4) {
      detailElement.append(I(src3, 55, 32, "skill-decor"));
    }
    detailElement.append(p("div", "skill-detail-note" + (a4 ? " is-ok" : ""), a3(a4 ? 4 : 5)));
    D(panel, this.detailText(def, "", 6), true);
    detailElement.append(
      p("div", "skill-detail-need-title is-study"),
      p("div", "skill-detail-book"),
    );
    if (!def.book) {
      return;
    }
    let a6 = this.actions.items(),
      a7 = a6 && a6.store ? a6.store.countOf(def.book) : 0,
      a8 = def.tab === TAB_4,
      a9 =
        a5(LABELS2.ORANGE, a3(13)) +
        a5(a4 ? LABELS2.GREEN : LABELS2.RED, String(def.needLevel)) +
        "<br>" +
        a5(LABELS2.ORANGE, a3(14));
    if (a8 || a7 === 0) {
      a9 += a5(a7 === 0 ? LABELS2.RED : LABELS2.GREEN, this.bookName(def)) + "<br>";
    }
    if (a8) {
      a9 +=
        a5(LABELS2.ORANGE, a3(15)) +
        a5(
          def.bangGong > this.actions.guildGong() ? LABELS2.RED : LABELS2.GREEN,
          String(def.bangGong),
        ) +
        "<br>";
    }
    let panel2 = p("div", "skill-detail-need is-study");
    D(panel2, i("<textformat leading='6'>" + a9 + "</textformat>", LABELS2.BLUE20));
    detailElement.append(panel2);
    let ab = a6 && a6.def ? a6.def(def.book) : undefined,
      icon = ab && ab.icon > 0 ? ab.icon : def.bookIcon;
    if (icon > 0) {
      let anchor = p("div", "skill-book-item" + (a7 === 0 ? " is-gray" : "")),
        bookIconElement = p("img", "skill-book-icon");
      bookIconElement.alt = "";
      bookIconElement.draggable = false;
      bookIconElement.src = getSrc2(icon);
      anchor.append(bookIconElement, p("span", "skill-lv", a7 > 0 ? String(a7) : ""));
      anchor.addEventListener("mouseenter", (event) => this.showItemTip(def.book, anchor, event));
      anchor.addEventListener("mousemove", (event) => this.moveTip(event));
      anchor.addEventListener("mouseleave", () => this.hideTip());
      detailElement.append(anchor);
    }
    let learnBtnElement = p("button", "skill-learn-btn skill-frame", a3(3));
    learnBtnElement.type = "button";
    learnBtnElement.disabled = a7 === 0;
    learnBtnElement.addEventListener("click", () => {
      learnBtnElement.blur();
      this.actions.learn(def);
    });
    detailElement.append(learnBtnElement);
  }
  buildUpgrade(detailElement, panel, def, a3) {
    let a4 = (ai) => LABELS["UpgradeCanvas#" + ai],
      a5 = this.actions.level(),
      a6 = this.actions.copper(),
      zhenqi = this.model.zhenqi,
      a8 = this.model.up.get(def.id) || null,
      a9 = a8 ? a8.total - a8.train : 0,
      aa = def.tab === TAB_5;
    detailElement.classList.add("is-known");
    detailElement.append(
      p("div", "skill-detail-name", def.name),
      p("div", "skill-detail-lv", a4(4) + (a3 ? a3.level : 0)),
    );
    if (a8) {
      let detailGradeElement;
      if (a5 <= a8.need) {
        detailGradeElement = p("div", "skill-detail-grade", a4(5));
      } else {
        if (a6 < a8.copper || zhenqi < a9) {
          detailGradeElement = p("div", "skill-detail-grade is-blue", h(a4(6), [a5]));
        } else {
          detailElement.append(I(src4, 55, 32, "skill-decor"));
          detailGradeElement = p("div", "skill-detail-grade is-ok", a4(7));
        }
      }
      detailElement.append(detailGradeElement);
    }
    let disabled = aa || !a8 || a8.top;
    D(panel, this.detailText(def, a4(disabled ? 8 : 9), 2), true);
    if (!disabled) {
      panel.append(p("div", "skill-detail-exp-bg"));
      let cbarView = new CbarView(type, 110, 5, { percent: true });
      cbarView.root.classList.add("skill-detail-exp");
      cbarView.setValue(a8.train, a8.total);
      panel.append(cbarView.root);
    }
    detailElement.append(p("div", "skill-detail-need-title"));
    if (aa) {
      return;
    }
    let panel2 = p("div", "skill-detail-need"),
      ad = (orange, al) => "<font color='" + orange + "\x27>" + al + "</font>",
      af = (ak) => (ak ? LABELS2.GREEN : LABELS2.RED),
      ag = disabled
        ? ad(LABELS2.ORANGE, LABELS["StudyCanvas#13"]) +
          ad(LABELS2.WHITE, "0") +
          "<br>" +
          ad(LABELS2.ORANGE, a4(2)) +
          ad(LABELS2.WHITE, "0") +
          "<br>" +
          ad(LABELS2.ORANGE, a4(3)) +
          ad(LABELS2.WHITE, "0") +
          "<br>"
        : ad(LABELS2.ORANGE, LABELS["StudyCanvas#13"]) +
          ad(af(a5 >= a8.need), String(a8.need)) +
          "<br>" +
          ad(LABELS2.ORANGE, a4(2)) +
          ad(af(a6 >= a8.copper), String(a8.copper)) +
          "<br>" +
          ad(LABELS2.ORANGE, a4(3)) +
          ad(af(zhenqi >= a9), String(a9)) +
          "<br>";
    D(panel2, i("<textformat leading='6'>" + ag + "</textformat>", LABELS2.BLUE20));
    detailElement.append(panel2);
    let root = p("button", "skill-up-btn");
    root.type = "button";
    root.disabled = disabled;
    root.addEventListener("click", () => {
      v(root);
      this.actions.upgrade(def.id, this.useItem);
    });
    detailElement.append(root);
    if (disabled) {
      this.useItem = false;
    } else {
      let ak = p("button", "skill-up-check" + (this.useItem ? " is-on" : ""));
      ak.type = "button";
      ak.addEventListener("click", () => {
        this.useItem = !this.useItem;
        ak.classList.toggle("is-on", this.useItem);
      });
      detailElement.append(ak, p("div", "skill-up-check-label", LABELS["使用武功升级丹"]));
    }
  }
};
export { ShortcutsView };
