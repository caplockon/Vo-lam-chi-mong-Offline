import {
  b as LABELS,
  k as buildSlot,
  l as buildFilled,
  m as buildLv,
} from "./item-descriptions.js";
import {
  j as VALUE_14,
  k as VALUE_17,
  l as VALUE_18,
  m as VALUE_52,
  n as s,
} from "../equipment/equipment-attributes.js";
var VALUE_46 = 46,
  VALUE_168 = 168,
  VALUE_36 = 36,
  p = {
    1: [0, 0],
    2: [0, 41],
    3: [0, 82],
    4: [0, 123],
    5: [0, 164],
    6: [0, 205],
    7: [168, 0],
    8: [168, 41],
    9: [168, 82],
    10: [168, 123],
    11: [168, 164],
    12: [168, 205],
    13: [84, 205],
    14: [47, 205],
  },
  NUMBERS = [121, 205],
  slot = 16,
  u = { ...p, [VALUE_17]: p[VALUE_14], [VALUE_18]: p[VALUE_14], [VALUE_52]: p[VALUE_14] },
  EslotView = class {
    constructor(host, store, actions) {
      this.store = store;
      this.host = host;
      this.actions = actions;
      this.bar = null;
      this.views = [];
      for (let key of Object.keys(u)) {
        let slot = Number(key),
          slot2 = buildSlot("it-eslot");
        slot2.slot = slot;
        slot2.root.dataset.slot = key;
        slot2.root.dataset.name = LABELS[slot] || "";
        slot2.root.style.left = u[slot][0] + "px";
        slot2.root.style.top = u[slot][1] + "px";
        actions.bind(slot2);
        host.appendChild(slot2.root);
        this.views.push(slot2);
      }
      this.jadeInfo = null;
      this.jadeView = buildSlot("it-jade hidden");
      this.jadeView.slot = slot;
      this.jadeView.root.style.left = NUMBERS[0] + "px";
      this.jadeView.root.style.top = NUMBERS[1] + "px";
      this.bindJadeTip();
      host.appendChild(this.jadeView.root);
      store.onChange((D) => {
        if (D === "body" || D === "defs") {
          this.closeWeaponSelect();
          this.render();
        }
      });
      host.addEventListener("pointerdown", (event) => {
        if (this.bar && !this.bar.contains(event.target)) {
          this.closeWeaponSelect();
        }
      });
      this.render();
    }
    setJade(jade) {
      this.jadeInfo = jade;
      this.renderJade();
    }
    renderJade() {
      let jadeInfo = this.jadeInfo,
        jadeView = this.jadeView;
      if (!jadeInfo) {
        jadeView.root.classList.add("hidden");
        buildFilled(jadeView, undefined, null);
        return;
      }
      let def = this.store.def(jadeInfo.id);
      if (!def) {
        this.store.askDefs([jadeInfo.id]);
      }
      buildFilled(jadeView, def, def ? this.jadeInst(jadeInfo) : null, { mark: false });
      jadeView.root.draggable = false;
      jadeView.root.classList.toggle("hidden", !def);
    }
    jadeInst(jadeInfo) {
      return {
        slot: slot,
        id: jadeInfo.id,
        count: 1,
        quality: 1,
        bind: true,
        dur: 0,
        innate: 0,
        stars: [],
        opts: [],
        couple: jadeInfo.couple,
      };
    }
    bindJadeTip() {
      let root = this.jadeView.root,
        tooltip = this.actions.ui.tooltip;
      root.addEventListener("pointerenter", (event) => {
        let jadeInfo = this.jadeInfo;
        if (jadeInfo && this.store.def(jadeInfo.id)) {
          tooltip.show(
            jadeInfo.id,
            () => this.actions.describeInst(this.jadeInst(jadeInfo), "body"),
            event.clientX,
            event.clientY,
            { anchor: root },
          );
        }
      });
      root.addEventListener("pointermove", (event) => tooltip.move(event.clientX, event.clientY));
      root.addEventListener("pointerleave", () => tooltip.hide());
      root.addEventListener("dragstart", (event) => event.preventDefault());
    }
    render() {
      this.renderJade();
      let store = this.store,
        y = store.shownWeaponSlot();
      for (let view of this.views) {
        let slot = store.slots.get(view.slot) || null;
        buildFilled(view, slot ? store.def(slot.id) : undefined, slot);
        buildLv(view, slot);
        if (s.includes(view.slot)) {
          let B = y ? view.slot === y : view.slot === VALUE_14;
          view.root.style.display = B ? "" : "none";
        }
      }
    }
    showWeaponSelect() {
      this.closeWeaponSelect();
      let store = this.store,
        y = store.shownWeaponSlot(),
        weaponLookSlots = store.weaponLookSlots().filter((weaponLookSlot) => weaponLookSlot !== y);
      if (weaponLookSlots.length === 0) {
        return;
      }
      let element = document.createElement("div");
      element.className = "it-jian-bar";
      weaponLookSlots.forEach((weaponLookSlot, index) => {
        let slot = store.slots.get(weaponLookSlot),
          view = buildSlot("it-eslot it-jian");
        view.slot = weaponLookSlot;
        view.root.style.left = VALUE_46 + "px";
        view.root.style.top = VALUE_168 - VALUE_36 * index + "px";
        buildFilled(view, store.def(slot.id), slot);
        view.root.draggable = false;
        let tooltip = this.actions.ui.tooltip;
        view.root.addEventListener("mouseenter", (event) => {
          tooltip.show(
            slot.id,
            () => this.actions.describe(weaponLookSlot),
            event.clientX,
            event.clientY,
            { anchor: view.root },
          );
        });
        view.root.addEventListener("mouseleave", () => tooltip.hide());
        view.root.addEventListener("click", (event) => {
          event.stopPropagation();
          tooltip.hide();
          this.closeWeaponSelect();
          store.selectWeaponLook(slot.id);
        });
        element.appendChild(view.root);
      });
      this.host.appendChild(element);
      this.bar = element;
    }
    closeWeaponSelect() {
      if (this.bar) {
        if (this.bar.parentNode) {
          this.bar.parentNode.removeChild(this.bar);
        }
        this.bar = null;
      }
    }
  };
export { p as a, EslotView as b };
