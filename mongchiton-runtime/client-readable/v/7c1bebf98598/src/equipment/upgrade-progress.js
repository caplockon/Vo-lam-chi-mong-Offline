import { j as e, k as buildSlot, l as buildFilled } from "../items/item-descriptions.js";
import { a as i, b as j, c as o } from "../ui-kit/item-icon.js";
import { i as r, l as s } from "../ui-kit/art-loader.js";
var LABELS = Object.freeze({
    white: "#ffffff",
    orange: "#ff9912",
    green: "#00ff00",
    red: "#ff0000",
    yellow: "#ffff00",
    blue: "#1e90ff",
    purple: "#9933fa",
  }),
  q = /^#[0-9a-f]{6}$/i,
  record = {};
function T(text) {
  record = text || {};
}
function getTextContent(D, E = []) {
  let F = record[D];
  if (typeof F != "string") {
    return "";
  }
  for (let index = 0; index < E.length; index++) {
    F = F.replace("$" + index, String(E[index]));
  }
  return F;
}
function L(joined) {
  let list = [],
    list2 = [],
    G = /<\s*(\/?)\s*([a-zA-Z]+)([^>]*)>/g,
    H = String(joined || "").replace(/\\n/g, "\x0a"),
    I = 0,
    J = (text) => {
      if (text !== "") {
        list.push({ text: text, color: list2.length > 0 ? list2[list2.length - 1] : "" });
      }
    };
  for (let match = G.exec(H); match !== null; match = G.exec(H)) {
    J(H.slice(I, match.index));
    I = match.index + match[0].length;
    let lowerCase = match[2].toLowerCase();
    if (lowerCase === "br") {
      J("\x0a");
    } else {
      if (lowerCase === "font") {
        if (match[1] === "/") {
          list2.pop();
        } else {
          let match2 = /color\s*=\s*["']?\s*(#[0-9a-fA-F]{6})/i.exec(match[3]);
          list2.push(
            match2 ? match2[1].toLowerCase() : list2.length > 0 ? list2[list2.length - 1] : "",
          );
        }
      }
    }
  }
  J(H.slice(I));
  return list;
}
function b(D, joined) {
  D.textContent = "";
  for (let F of L(joined)) {
    let G = i("span", "", F.text);
    if (F.color && q.test(F.color)) {
      G.style.color = F.color;
    }
    D.appendChild(G);
  }
}
function buildRich(D, textContent) {
  let F = i("div", "eq-rich " + D);
  b(F, textContent);
  return F;
}
var FaceView = class {
    constructor(D, items) {
      this.items = items;
      this.view = buildSlot("eq-face " + D);
      this.root = this.view.root;
      this.def = undefined;
      this.inst = null;
      this.root.addEventListener("pointerenter", (event) => {
        if (this.def) {
          items.tooltip.show(this.def.id, () => this.describe(), event.clientX, event.clientY, {
            anchor: this.root,
          });
        }
      });
      this.root.addEventListener("pointermove", (event) =>
        items.tooltip.move(event.clientX, event.clientY),
      );
      this.root.addEventListener("pointerleave", () => items.tooltip.hide());
    }
    describe() {
      let store = this.items.store;
      if (!this.def) {
        return null;
      }
      let item = this.inst && this.inst.stars ? this.inst : null;
      return e(this.def, item, {
        level: store.level,
        sex: store.sex,
        party: store.party,
        desc: store.desc(this.def.id),
        where: "bag",
        nameOf: (F) => store.nameOf(F),
        iconOf: (F) => store.iconOf(F),
      });
    }
    set(def, inst, F = false) {
      this.def = def;
      this.inst = inst;
      buildFilled(this.view, def, inst);
      this.root.draggable = false;
      this.root.classList.toggle("eq-grey", !!def && F);
    }
    setMaterial(D, E = 1) {
      let store = this.items.store,
        G = store.def(D),
        count = store.countOf(D);
      this.set(G, G ? { count: count, quality: 1, bind: false } : null, count < E);
    }
  },
  CheckView = class {
    constructor(D, E) {
      this.on = false;
      this.root = j("eq-check " + D, "", "", () => {
        this.set(!this.on);
        E(this.on);
      });
    }
    set(t) {
      this.on = !!t;
      this.root.classList.toggle("is-on", this.on);
    }
  };
function buildCUp(list, dropBtn) {
  let F = list.classList.contains("hidden");
  if (list.dataset.top0 === undefined) {
    list.dataset.top0 = list.style.top;
  }
  list.classList.remove("eq-c-up");
  list.style.top = list.dataset.top0;
  o(list, !F);
  if (!F || typeof window > "u" || typeof list.getBoundingClientRect != "function") {
    return;
  }
  let rect = list.getBoundingClientRect();
  if (rect.height > 0 && rect.bottom > window.innerHeight && list.offsetHeight > 0) {
    list.classList.add("eq-c-up");
    list.style.top = Math.max(dropBtn.offsetTop - list.offsetHeight, 0) + "px";
  }
}
var WaitView = class {
  constructor(D) {
    this.root = i("div", "eq-wait hidden");
    this.text = i("div", "eq-wait-text");
    let waitBarElement = i("div", "eq-wait-bar");
    this.clip = i("div", "eq-wait-clip");
    this.clip.appendChild(i("div", "eq-wait-fill"));
    waitBarElement.appendChild(this.clip);
    this.root.append(this.text, waitBarElement);
    D.appendChild(this.root);
    this.anim = null;
  }
  show(textContent, duration) {
    this.text.textContent = textContent;
    o(this.root, false);
    this.stop();
    if (duration > 0 && typeof this.clip.animate == "function") {
      this.anim = this.clip.animate([{ width: "0px" }, { width: "156.75px" }], {
        duration: duration,
        easing: "linear",
        fill: "forwards",
      });
    }
  }
  stop() {
    if (this.anim) {
      this.anim.cancel();
      this.anim = null;
    }
  }
  hide() {
    this.stop();
    o(this.root, true);
  }
};
function getTextContent2(price) {
  return String(Math.floor(price)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}
function getCover() {
  let coverElement = i("div", "eq-cover hidden");
  coverElement.appendChild(i("div", "eq-cover-icon"));
  return coverElement;
}
function z(cover, D) {
  o(cover, D);
  if (D) {
    s(cover.firstChild);
  } else {
    r(cover.firstChild);
  }
}
export {
  LABELS as a,
  T as b,
  getTextContent as c,
  L as d,
  b as e,
  buildRich as f,
  FaceView as g,
  CheckView as h,
  buildCUp as i,
  WaitView as j,
  getTextContent2 as k,
  getCover as l,
  z as m,
};
