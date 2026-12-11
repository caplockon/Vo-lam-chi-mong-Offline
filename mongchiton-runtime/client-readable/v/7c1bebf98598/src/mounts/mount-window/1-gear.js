import "../../items/bag-window.js";
import "../../rendering/canvas-image.js";
import { f as n } from "../../ui-kit/progress-bar.js";
import "../../ui-kit/text-fit.js";
import { c as readRecord } from "../../items/item-store.js";
import { g as a7, k as buildSlot, l as buildFilled } from "../../items/item-descriptions.js";
import { a as aa } from "../../ui-kit/item-icon.js";
import "../../ui-kit/art-loader.js";
import "../../ui-kit/art-cache.js";
var VALUE_351 = 351;
var VALUE_352 = 352;
var VALUE_353 = 353;
var VALUE_354 = 354;
var VALUE_355 = 355;
var VALUE_357 = 357;
var VALUE_360 = 360;
var VALUE_361 = 361;
var VALUE_362 = 362;
var VALUE_363 = 363;
var kind = 0;
var VALUE_1 = 1;
var VALUE_2 = 2;
var VALUE_1340 = 1340;
var VALUE_1341 = 1341;
var VALUE_1342 = 1342;
var VALUE_1343 = 1343;
var VALUE_1344 = 1344;
var VALUE_1347 = 1347;
var VALUE_1346 = 1346;
var VALUE_1345 = 1345;
var VALUE_1350 = 1350;
var VALUE_1351 = 1351;
var VALUE_1352 = 1352;
var VALUE_1354 = 1354;
var VALUE_1353 = 1353;
var VALUE_0 = 0;
var VALUE_12 = 1;
function readRecord2(reader) {
  return { kind: reader.u8(), slots: reader.u8(), itemId: reader.i32(), need: reader.u16() };
}
var Ne = -1;
var VALUE_13 = 1;
var VALUE_22 = 2;
var VALUE_3 = 3;
var VALUE_4 = 4;
var VALUE_5 = 5;
var VALUE_6 = 6;
var VALUE_7 = 7;
var TAB_9 = 9;
var VALUE_02 = 0;
var STATUS_1 = 1;
var STATUS_2 = 2;
var PACKET = Object.freeze({
  Aptitude: 1007,
  Bone: 1008,
  AdvanceCharm: 1009,
  Lucky: 1011,
  GodBone: 1220,
  SpiritPill: 1230,
  DragonPill: 2022,
  Premium: 9298,
});
var VALUE_10000 = 10000;
function readRecord3(reader) {
  let maxSlot = reader.u8(),
    mounts = [];
  for (let al = reader.u8(); al > 0 && !reader.bad; al--) {
    mounts.push({
      id: reader.i32(),
      horseId: reader.i32(),
      name: reader.str(),
      avatar: reader.i32(),
      icon: reader.i32(),
      quality: reader.u8(),
      grade: reader.u16(),
      useLevel: reader.u16(),
      speed: reader.i16(),
      attack: reader.i32(),
      defence: reader.i32(),
      crit: reader.i32(),
      dodge: reader.i32(),
      hp: reader.i32(),
      canRelease: reader.u8() === 1,
      end: reader.f64(),
      bank: reader.f64(),
    });
  }
  return { maxSlot: maxSlot, mounts: mounts };
}
function readRecord4(reader) {
  let ride = reader.i32(),
    fight = reader.i32(),
    record = readRecord3(reader),
    info = null,
    gear = [],
    more = null;
  if (reader.u8() === 1) {
    info = readRecord5(reader);
    gear = readRecord8(reader);
    if (reader.left > 0) {
      more = readRecord12(reader, info && info.id);
    }
  }
  return {
    ride: ride,
    fight: fight,
    maxSlot: record.maxSlot,
    mounts: record.mounts,
    info: info,
    gear: gear,
    more: more,
  };
}
function readRecord5(reader) {
  let record = {
    id: reader.i32(),
    horseId: reader.i32(),
    name: reader.str(),
    avatar: reader.i32(),
    icon: reader.i32(),
    status: reader.u8(),
    ...readRecord6(reader),
  };
  record.canRelease = reader.u8() === 1;
  return reader.bad ? null : record;
}
function readRecord6(reader) {
  let record = {
    quality: reader.u8(),
    grade: reader.u16(),
    savvy: reader.i32(),
    cost: reader.i32(),
    expNow: reader.f64(),
    expMax: reader.f64(),
    fightNow: reader.i32(),
    fightMax: reader.i32(),
    pots: [],
    skills: [],
    adds: [],
    dreams: [],
    dream: 0,
    dreamSavvy: 0,
    dreamSkill: 0,
    dreamPot: 0,
    dreamPills: 0,
    canRelease: false,
    superType: 0,
    supers: [],
  };
  for (let index = 0; index < 4; index++) {
    record.pots.push({ now: reader.i32(), max: reader.i32(), extra: reader.i32() });
  }
  for (let al = reader.u8(); al > 0 && !reader.bad; al--) {
    record.skills.push(reader.i32());
  }
  for (let index = 0; index < 9; index++) {
    record.adds.push(reader.f64());
  }
  for (let index = 0; index < 9; index++) {
    record.dreams.push(reader.f64());
  }
  record.dream = reader.i32();
  record.dreamSavvy = reader.i32();
  record.dreamSkill = reader.i32();
  record.dreamPot = reader.i32();
  record.dreamPills = reader.i32();
  record.superType = reader.u8();
  record.supers = [];
  for (let index = 0; record.superType > 0 && index < 9; index++) {
    record.supers.push(reader.f64());
  }
  return record;
}
function readRecord7(reader) {
  let record = { id: reader.i32(), tab: reader.u8(), ok: reader.u8() === 1, text: "" };
  if (!record.ok) {
    record.text = reader.str();
    return reader.bad ? null : record;
  }
  if (record.tab === TAB_9) {
    Object.assign(record, {
      percent: reader.u8(),
      need: reader.i32(),
      rate: reader.i32(),
      add: reader.u8(),
      made: reader.i32(),
      canCraft: reader.u8() === 1,
    });
    return reader.bad ? null : record;
  }
  switch (((record.material = reader.i32()), (record.count = reader.i16()), record.tab)) {
    case VALUE_7:
      Object.assign(record, {
        nextId: reader.i32(),
        nextName: reader.str(),
        nextAvatar: reader.i32(),
        nextLevel: reader.u16(),
        lucky: reader.i16(),
        luckMax: reader.i16(),
      });
      break;
    case VALUE_13:
      record.nextQuality = reader.u8();
      record.ranges = [];
      for (let index = 0; index < 4; index++) {
        record.ranges.push([reader.i32(), reader.i32()]);
      }
      break;
    case VALUE_22:
      record.savvyMax = reader.i32();
      break;
    case VALUE_3:
    case VALUE_4:
      record.top = reader.f64();
      break;
    case VALUE_5:
      reader.f64();
      record.top = reader.f64();
      break;
    case VALUE_6:
      record.topHp = reader.f64();
      record.topMp = reader.f64();
      reader.f64();
      break;
    default:
      return null;
  }
  record.copper = reader.i32();
  record.rate = reader.i16();
  return reader.bad ? null : record;
}
var VALUE_1760 = 1760;
var VALUE_1761 = 1761;
var VALUE_1762 = 1762;
var VALUE_1763 = 1763;
var VALUE_1764 = 1764;
var VALUE_1765 = 1765;
var VALUE_1770 = 1770;
var VALUE_1771 = 1771;
var VALUE_1772 = 1772;
var VALUE_1773 = 1773;
var VALUE_1774 = 1774;
var KIND_1 = 1;
var KIND_2 = 2;
var KIND_3 = 3;
var radio = 1;
var VALUE_23 = 2;
var VALUE_32 = 3;
var VALUE_42 = 4;
var VALUE_21 = 21;
var VALUE_222 = 22;
var VALUE_232 = 23;
var VALUE_24 = 24;
var VALUE_212 = 21;
var VALUE_31 = 31;
var PACKET2 = Object.freeze({ Skill: 1218, Pot: 1224, Dream: 9120 });
function readRecord8(reader) {
  let list = [];
  for (let ak = reader.u8(); ak > 0 && !reader.bad; ak--) {
    list.push(readRecord(reader));
  }
  return list;
}
function readRecord9(reader) {
  let record = {
    kind: reader.u8(),
    id: reader.i32(),
    horseId: reader.i32(),
    name: reader.str(),
    avatar: reader.i32(),
    status: reader.u8(),
    quality: reader.u8(),
    grade: reader.u16(),
    dream: reader.i32(),
    dreamSavvy: reader.i32(),
    dreamSkill: reader.i32(),
    dreamPot: reader.i32(),
    dreamPills: reader.i32(),
    gear: readRecord8(reader),
    skills: [],
    pots: {},
    dreamNow: [],
    dreamNext: [],
  };
  if (record.kind === KIND_1) {
    for (let ak = reader.u8(); ak > 0 && !reader.bad; ak--) {
      record.skills.push(reader.i32());
    }
  } else {
    if (record.kind === KIND_2) {
      for (let al of [radio, VALUE_23, VALUE_32, VALUE_42]) {
        record.pots[al] = {
          now: reader.i32(),
          min: reader.i32(),
          max: reader.i32(),
          extra: reader.i32(),
          add: reader.i32(),
        };
      }
    } else {
      if (record.kind === KIND_3) {
        for (let index = 0; index < 9; index++) {
          record.dreamNow.push(reader.i32());
        }
        let am = reader.i32() > 0;
        for (let index = 0; index < 9; index++) {
          record.dreamNext.push(reader.i32());
        }
        if (!am) {
          record.dreamNext = record.dreamNow.slice();
        }
      } else {
        return null;
      }
    }
  }
  return reader.bad ? null : record;
}
var VALUE_2500 = 2500;
var VALUE_2510 = 2510;
var VALUE_2511 = 2511;
var where = 0;
var VALUE_14 = 1;
var VALUE_25 = 2;
var VALUE_15 = 1;
var VALUE_26 = 2;
var VALUE_43 = 4;
function readRecord10(reader) {
  let flags = reader.u8();
  return {
    flags: flags,
    god: (flags & VALUE_26) !== 0,
    godAtk: reader.f64(),
    godDef: reader.f64(),
    godHp: reader.f64(),
  };
}
function readRecord11(reader) {
  let list = [];
  for (let ak = reader.u8(); ak > 0 && !reader.bad; ak--) {
    list.push(reader.u8());
  }
  return list;
}
function readRecord12(reader, id) {
  let id2 = id === undefined ? reader.i32() : id,
    flags = reader.u8(),
    bless = reader.i16(),
    record = {
      id: id2,
      flags: flags,
      god: (flags & VALUE_26) !== 0,
      used: (flags & VALUE_15) !== 0,
      tradable: (flags & VALUE_43) !== 0,
      bless: bless,
      godAtk: reader.f64(),
      godDef: reader.f64(),
      godHp: reader.f64(),
      inlay: readRecord11(reader),
    };
  return reader.bad ? null : record;
}
function readRecord13(reader) {
  let where = reader.u8(),
    role = reader.i32();
  if (reader.u8() !== 1) {
    if (where === VALUE_25) {
      let online = reader.u8() === 1;
      return reader.bad ? null : { where: where, role: role, mount: null, online: online };
    }
    return reader.bad ? null : { where: where, role: role, mount: null, online: true };
  }
  let record = {
      id: reader.i32(),
      horseId: reader.i32(),
      name: reader.str(),
      avatar: reader.i32(),
      icon: reader.i32(),
    },
    record2 = readRecord6(reader),
    record3 = readRecord10(reader),
    gear = readRecord8(reader),
    inlay = readRecord11(reader),
    online = where === VALUE_25 ? reader.u8() === 1 : true,
    end = !reader.bad && reader.left >= 8 ? reader.f64() : 0;
  return reader.bad
    ? null
    : {
        where: where,
        role: role,
        mount: { ...record, ...record2, ...record3, gear: gear, inlay: inlay, end: end },
        online: online,
      };
}
var VALUE_2520 = 2520;
var VALUE_2530 = 2530;
var VALUE_03 = 0;
var VALUE_16 = 1;
var VALUE_27 = 2;
var VALUE_33 = 3;
var VALUE_44 = 4;
function readRecord14(reader) {
  let record = { ride: reader.i32(), fight: reader.i32(), list: [], open: false };
  for (let ak = reader.u8(); ak > 0 && !reader.bad; ak--) {
    record.list.push({
      id: reader.i32(),
      mount: reader.i32(),
      name: reader.str(),
      avatar: reader.i32(),
      quality: reader.u8(),
      end: reader.f64(),
      atk: reader.i32(),
      def: reader.i32(),
      dodge: reader.i32(),
      crit: reader.i32(),
    });
  }
  record.open = reader.u8() === 1;
  return reader.bad ? null : record;
}
var VALUE_1790 = 1790;
var VALUE_1791 = 1791;
var VALUE_1795 = 1795;
var VALUE_1796 = 1796;
var VALUE_35 = 35;
function readRecord15(reader) {
  let record = { id: reader.i32(), type: reader.u8(), items: [], dream: 0 };
  for (let index = 0; index < 4; index++) {
    record.items.push({ item: reader.i32(), need: reader.i32() });
  }
  record.dream = reader.u8();
  return reader.bad ? null : record;
}
var layout = Object.freeze({
  base: { [VALUE_21]: [0, 0], [VALUE_222]: [0, 46], [VALUE_232]: [186, 0], [VALUE_24]: [186, 46] },
  extra: {},
});
var xs = Object.freeze({
  base: { [VALUE_21]: [0, 2], [VALUE_222]: [0, 47], [VALUE_232]: [186, 2], [VALUE_24]: [186, 47] },
  extra: { 25: [94, 45], 26: [47, 45], 27: [140, 45], 28: [47, 5], 29: [140, 5] },
});
var VALUE_10 = 10;
function Bt(slot) {
  return slot >= VALUE_212 && slot <= VALUE_31;
}
var Gear = class {
  constructor(opts) {
    this.opts = opts;
    this.root = aa("div", "zq-gear");
    this.views = new Map();
    this.worn = new Map();
    this.badges = new Map();
    this.inlay = new Set();
    for (let key of Object.keys(opts.layout.base)) {
      this.addView(Number(key), opts.layout.base[key]);
    }
    if (opts.onUnequip || opts.onEquip) {
      this.root.classList.add("is-live");
      this.bindZone();
    }
  }
  addView(slot, aj) {
    let gearSlotElement = buildSlot("zq-gear-slot");
    gearSlotElement.slot = slot;
    n(gearSlotElement.root, aj[0], aj[1]);
    let box = aa("div", "zq-gear-lv hidden"),
      num = aa("span", "zq-gear-lv-num");
    box.appendChild(num);
    gearSlotElement.root.appendChild(box);
    this.badges.set(slot, { box: box, num: num });
    this.bindTip(gearSlotElement);
    this.root.appendChild(gearSlotElement.root);
    this.views.set(slot, gearSlotElement);
    return gearSlotElement;
  }
  bindTip(ai) {
    let root = ai.root;
    root.addEventListener("pointerenter", (event) => {
      let al = this.opts.items(),
        am = this.worn.get(ai.slot);
      if (al && am && (event.pointerType !== "touch" || !this.live())) {
        al.tooltip.show(
          am.id,
          () => al.describe(this.worn.get(ai.slot) || am, "other"),
          event.clientX,
          event.clientY,
          { anchor: root },
        );
      }
    });
    root.addEventListener("contextmenu", (event) => {
      let al = this.opts.items(),
        am = this.worn.get(ai.slot);
      if (al && am && event.pointerType === "touch") {
        event.preventDefault();
        al.tooltip.show(
          am.id,
          () => al.describe(this.worn.get(ai.slot) || am, "other"),
          event.clientX,
          event.clientY,
          { anchor: root },
        );
      }
    });
    root.addEventListener("pointermove", (event) => {
      let al = this.opts.items();
      if (al) {
        al.tooltip.move(event.clientX, event.clientY);
      }
    });
    root.addEventListener("pointerleave", () => this.hideTip());
    root.addEventListener("dragstart", (event) => event.preventDefault());
  }
  live() {
    return !!(this.opts.onUnequip || this.opts.onEquip);
  }
  hideTip() {
    let ai = this.opts.items();
    if (ai) {
      ai.tooltip.hide();
    }
  }
  bindZone() {
    let root = this.root;
    root.addEventListener("dragover", (event) => {
      let ak = this.opts.items();
      if (ak && ak.drag && ak.drag.from !== 0) {
        event.preventDefault();
      }
    });
    root.addEventListener("drop", (event) => {
      event.preventDefault();
      let ak = this.opts.items(),
        from = ak && ak.drag ? ak.drag.from : 0;
      if (from !== 0) {
        ak.drag.from = 0;
        if (this.opts.onEquip) {
          this.opts.onEquip(from);
        }
      }
    });
    root.addEventListener("click", (event) => {
      let ak = this.opts.items(),
        selected = this.slotOf(event.target);
      if (selected !== 0 && this.worn.has(selected)) {
        this.hideTip();
        if (this.opts.onUnequip) {
          this.opts.onUnequip(selected);
        }
        return;
      }
      let am = ak && typeof ak.moving == "function" ? ak.moving() : 0;
      if (am !== 0) {
        ak.endMove();
        if (this.opts.onEquip) {
          this.opts.onEquip(am);
        }
      }
    });
  }
  slotOf(target) {
    for (
      let parentNode = target;
      parentNode && parentNode !== this.root;
      parentNode = parentNode.parentNode
    ) {
      for (let [first, second] of this.views) {
        if (second.root === parentNode) {
          return first;
        }
      }
    }
    return 0;
  }
  set(ai) {
    let layout = this.opts.layout;
    this.worn.clear();
    this.inlay.clear();
    for (let am of ai || []) {
      if (Bt(am.slot)) {
        this.worn.set(am.slot, am);
      }
    }
    for (let [first, second] of [...this.views]) {
      if (!(first in layout.base) && !this.worn.has(first)) {
        second.root.remove();
        this.views.delete(first);
        this.badges.delete(first);
      }
    }
    for (let key of this.worn.keys()) {
      if (!this.views.has(key)) {
        this.addView(key, layout.extra[key] || [0, 0]);
      }
    }
    let ak = this.opts.items(),
      store = ak ? ak.store : null;
    for (let [first, view] of this.views) {
      let au = this.worn.get(first) || null,
        def = au && ak ? ak.def(au.id) : undefined;
      buildFilled(view, def, def ? { count: 1, quality: au.quality, bind: false } : null, {
        unfit: !!(def && store && !a7(def, store.level, store.sex, store.party)),
      });
      view.root.draggable = false;
      let badge = this.badges.get(first),
        stars = def && Array.isArray(au.stars) ? au.stars : [];
      badge.box.classList.toggle("hidden", stars.length === 0);
      let ay = stars.filter((star) => star > 0).length >= VALUE_10;
      badge.box.classList.toggle("is-full", ay);
      badge.box.classList.toggle("is-top", ay && this.inlay.has(first));
      badge.num.textContent = ay || stars.length === 0 ? "" : String(stars.length);
    }
  }
  setInlay(inlay) {
    this.inlay = new Set(inlay || []);
    for (let [first, second] of this.badges) {
      second.box.classList.toggle(
        "is-top",
        second.box.classList.contains("is-full") && this.inlay.has(first),
      );
    }
  }
};
export {
  Gear,
  KIND_1,
  KIND_2,
  KIND_3,
  Ne,
  PACKET,
  PACKET2,
  STATUS_1,
  STATUS_2,
  TAB_9,
  VALUE_0,
  VALUE_02,
  VALUE_03,
  VALUE_1,
  VALUE_10000,
  VALUE_12,
  VALUE_13,
  VALUE_1340,
  VALUE_1341,
  VALUE_1342,
  VALUE_1343,
  VALUE_1344,
  VALUE_1345,
  VALUE_1346,
  VALUE_1347,
  VALUE_1350,
  VALUE_1351,
  VALUE_1352,
  VALUE_1353,
  VALUE_1354,
  VALUE_14,
  VALUE_16,
  VALUE_1760,
  VALUE_1761,
  VALUE_1762,
  VALUE_1763,
  VALUE_1764,
  VALUE_1765,
  VALUE_1770,
  VALUE_1771,
  VALUE_1772,
  VALUE_1773,
  VALUE_1774,
  VALUE_1790,
  VALUE_1791,
  VALUE_1795,
  VALUE_1796,
  VALUE_2,
  VALUE_21,
  VALUE_22,
  VALUE_222,
  VALUE_23,
  VALUE_232,
  VALUE_24,
  VALUE_25,
  VALUE_2500,
  VALUE_2510,
  VALUE_2511,
  VALUE_2520,
  VALUE_2530,
  VALUE_27,
  VALUE_3,
  VALUE_32,
  VALUE_33,
  VALUE_35,
  VALUE_351,
  VALUE_352,
  VALUE_353,
  VALUE_354,
  VALUE_355,
  VALUE_357,
  VALUE_360,
  VALUE_361,
  VALUE_362,
  VALUE_363,
  VALUE_4,
  VALUE_42,
  VALUE_44,
  VALUE_5,
  VALUE_6,
  VALUE_7,
  kind,
  layout,
  radio,
  readRecord12,
  readRecord13,
  readRecord14,
  readRecord15,
  readRecord2,
  readRecord3,
  readRecord4,
  readRecord5,
  readRecord7,
  readRecord8,
  readRecord9,
  where,
  xs,
};
