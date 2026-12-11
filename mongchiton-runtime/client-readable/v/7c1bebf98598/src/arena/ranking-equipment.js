import { c as VALUE_16 } from "../character/titles.js";
import { a as i } from "../items/worn-equipment.js";
import { a as Figure } from "../rendering/avatar-figure.js";
import { d as Star } from "../character/attribute-details.js";
import {
  g as o,
  k as buildSlot,
  l as buildFilled,
  m as buildLv,
} from "../items/item-descriptions.js";
function getEquip(s, className) {
  let element = document.createElement(s);
  element.className = className;
  return element;
}
var Frame = class {
  constructor(items, host) {
    this.items = items;
    this.worn = new Map();
    this.views = new Map();
    this.figure = new Figure();
    this.figureBox = getEquip("div", "rk-figure");
    this.figureBox.append(this.figure.node);
    this.equip = getEquip("div", "rk-equip");
    for (let key of Object.keys(i)) {
      let slot = Number(key),
        eslotElement = buildSlot("rk-eslot");
      eslotElement.slot = slot;
      eslotElement.root.style.left = i[slot][0] + "px";
      eslotElement.root.style.top = i[slot][1] + "px";
      this.bindTip(eslotElement);
      this.equip.append(eslotElement.root);
      this.views.set(slot, eslotElement);
    }
    let eslotElement = buildSlot("rk-eslot rk-jade hidden");
    eslotElement.slot = VALUE_16;
    this.bindTip(eslotElement);
    this.views.set(VALUE_16, eslotElement);
    this.jade = eslotElement.root;
    this.setStar = host ? new Star(host) : null;
    this.star = this.setStar ? this.setStar.node : getEquip("div", "rk-star");
    this.star.classList.add("rk-star");
  }
  get nodes() {
    return [this.figureBox, this.equip, this.jade];
  }
  bindTip(s) {
    let root = s.root;
    root.addEventListener("pointerenter", (event) => {
      let x = this.items(),
        y = this.worn.get(s.slot);
      if (x && y) {
        x.tooltip.show(
          y.id,
          () => x.describe(this.worn.get(s.slot) || y, "other", this.ownerName || ""),
          event.clientX,
          event.clientY,
          { anchor: root },
        );
      }
    });
    root.addEventListener("pointermove", (event) => {
      let x = this.items();
      if (x) {
        x.tooltip.move(event.clientX, event.clientY);
      }
    });
    root.addEventListener("pointerleave", () => this.hideTip());
    root.addEventListener("dragstart", (event) => event.preventDefault());
  }
  hideTip() {
    if (this.setStar) {
      this.setStar.hide();
    }
    let s = this.items();
    if (s) {
      s.tooltip.hide();
    }
  }
  clear() {
    this.worn.clear();
    this.figure.clear();
    this.hideTip();
    if (this.setStar) {
      this.setStar.hide();
      this.setStar.set([]);
    }
    this.render();
  }
  set(s) {
    this.worn.clear();
    for (let item of s.items) {
      this.worn.set(item.slot, item);
    }
    if (this.setStar) {
      this.setStar.set(s.sets);
    }
    this.render();
    return this.figure.set("mid" + s.body, s.look);
  }
  render() {
    let v = this.items(),
      store = v ? v.store : null;
    for (let [first, view] of this.views) {
      let z = this.worn.get(first) || null,
        def = z && v ? v.def(z.id) : undefined;
      if (first === VALUE_16) {
        buildFilled(view, def, def ? { count: 1, quality: z.quality, bind: false } : null);
        view.root.classList.toggle("hidden", !def);
        view.root.draggable = false;
        continue;
      }
      buildFilled(
        view,
        def,
        def ? { count: 1, quality: z.quality, bind: false, dur: z.dur, durMax: z.durMax } : null,
        { unfit: !!(def && store && !o(def, store.level, store.sex, store.party)) },
      );
      view.root.draggable = false;
      buildLv(view, def ? z : null);
    }
  }
};
export { Frame as a };
