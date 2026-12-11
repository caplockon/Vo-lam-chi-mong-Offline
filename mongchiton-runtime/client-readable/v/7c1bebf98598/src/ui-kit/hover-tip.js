import { a as c, d as e } from "./dom-helpers.js";
import { f as buildLine } from "./text-format.js";
import { a as buildTipX } from "./tooltip-close-button.js";
import { a as readRecord, c as readRecord2 } from "../items/item-store.js";
import { a as n, b as o } from "./tooltip-placement.js";
import { u as p } from "./window-placement.js";
var LABELS = {
    follow: "cp-tip",
    near: "cp-tip",
    bar: "cp-tip cp-tip-bar",
    button: "cp-tip cp-tip-btn",
  },
  Tip = class {
    constructor(q) {
      this.root = c("div", "cp-tip hidden");
      this.body = c("div", "cp-tip-text");
      this.root.appendChild(this.body);
      this.owner = null;
      q.appendChild(this.root);
    }
    get visible() {
      return !this.root.classList.contains("hidden");
    }
    show(q, t, event, z) {
      buildLine(this.body, t);
      this.root.className = LABELS[q];
      buildTipX(this.root, () => this.hide());
      let offsetWidth = this.root.offsetWidth || 0,
        offsetHeight = this.root.offsetHeight || 0,
        innerWidth = typeof window < "u" && window.innerWidth ? window.innerWidth : 1 / 0,
        innerHeight = typeof window < "u" && window.innerHeight ? window.innerHeight : 1 / 0,
        J,
        K;
      if (q === "button" && z && typeof z.getBoundingClientRect == "function") {
        ({ x: J, y: K } = n(
          z.getBoundingClientRect(),
          offsetWidth,
          offsetHeight,
          innerWidth,
          innerHeight,
        ));
      } else {
        if (q === "bar") {
          ({ x: J, y: K } = o(
            event.clientX,
            event.clientY,
            offsetWidth,
            offsetHeight,
            innerWidth,
            innerHeight,
          ));
        } else {
          if (q === "near") {
            J = event.clientX + 5;
            K = event.clientY + 5;
          } else {
            J = event.clientX + 15;
            K = event.clientY + 25;
          }
        }
      }
      this.root.style.left = Math.max(0, Math.round(J)) + "px";
      this.root.style.top = Math.max(0, Math.round(K)) + "px";
      p(
        this.root,
        q === "button" && z && typeof z.getBoundingClientRect == "function"
          ? z.getBoundingClientRect()
          : null,
      );
    }
    hide(q) {
      if (!q || this.owner === q) {
        this.owner = null;
        e(this.root, true);
      }
    }
    attach(owner, r, s) {
      let t = (w) => {
        let z = s();
        if (!z) {
          this.hide(owner);
          return;
        }
        this.owner = owner;
        this.show(r, z, w || { clientX: 0, clientY: 0 }, owner);
      };
      owner.addEventListener("mouseenter", t);
      if (r !== "button") {
        owner.addEventListener("mousemove", t);
      }
      owner.addEventListener("mouseleave", () => this.hide(owner));
      owner.addEventListener("click", () => this.hide(owner));
    }
  },
  PACKET = Object.freeze({ Player: 1500, Page: 1501 }),
  VALUE_1 = 1,
  PACKET2 = Object.freeze({ Player: 1510, Page: 1511, FightDetail: 1512 }),
  NUMBERS = Object.freeze({
    Mount: 1,
    Meridian: 2,
    Lianti: 3,
    Jingjie: 4,
    Dantian: 5,
    Dck: 6,
    Dugu: 7,
    Gl18: 8,
    Anqi: 9,
    Bow: 10,
    Xiao: 11,
    ChienHon: 12,
  }),
  VALUE_16 = 16,
  NUMBERS2 = Object.freeze({ Online: 0, Offline: 1, Xserver: 2 });
function readRecord3(reader) {
  let record = {
    id: reader.i32(),
    name: reader.str(),
    level: reader.u16(),
    party: reader.u8(),
    guild: reader.str(),
    spouse: reader.str(),
    exp: reader.f64(),
    expNeed: reader.f64(),
    qi: reader.i32(),
    qiMax: reader.i32(),
    hp: reader.i32(),
    maxHp: reader.i32(),
    mp: reader.i32(),
    mpMax: reader.i32(),
    pp: reader.i32(),
    ppMax: reader.i32(),
    atk: reader.i32(),
    def: reader.i32(),
    crit: reader.i32(),
    dodge: reader.i32(),
    attackSpeed: reader.u16(),
    moveSpeed: reader.u16(),
    kungfu: reader.f64(),
    kungfuMax: reader.f64(),
    meridian: reader.u16(),
    meridianMax: reader.u16(),
    achieve: reader.i32(),
    achieveMax: reader.i32(),
    prestige: reader.i32(),
    body: reader.i32(),
    look: [],
    items: [],
  };
  for (let s = reader.u8(); s > 0 && !reader.bad; s--) {
    record.look.push({ kind: reader.u8(), avatar: reader.i32() });
  }
  for (let w = reader.u8(); w > 0 && !reader.bad; w--) {
    let record2 = readRecord2(reader);
    if (!reader.bad) {
      record.items.push(record2);
    }
  }
  record.sets = [];
  for (let B = reader.u8(); B > 0 && !reader.bad; B--) {
    record.sets.push(reader.u8());
  }
  record.pages = reader.u32();
  record.flag = reader.u8();
  record.away = reader.u8();
  record.seen = reader.f64();
  readRecord(reader, record.items, VALUE_16);
  return record;
}
export {
  Tip as a,
  PACKET as b,
  VALUE_1 as c,
  PACKET2 as d,
  NUMBERS as e,
  VALUE_16 as f,
  NUMBERS2 as g,
  readRecord3 as h,
};
