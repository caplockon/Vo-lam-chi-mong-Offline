import {
  A as VALUE_64,
  B as f,
  C as VALUE_128,
  D as VALUE_1282,
  E as VALUE_642,
  P as VALUE_8,
  S as VALUE_3,
  a as LABELS,
  b as PACKET,
  c as PACKET2,
  d as VALUE_643,
  e as VALUE_150,
  f as VALUE_1,
  g as VALUE_2,
  h as VALUE_12,
  i as VALUE_14,
  k as VALUE_17,
  l as VALUE_18,
  m as VALUE_52,
  n as ab,
  o as VALUE_100,
  p as VALUE_30,
  s as ae,
  t as VALUE_22,
  v as VALUE_23,
  w as VALUE_4,
  x as VALUE_82,
  y as VALUE_16,
  z as VALUE_32,
} from "../equipment/equipment-attributes.js";
import { I as al } from "../core/core-packets.js";
var type = 5,
  type2 = 22,
  type3 = 25,
  VALUE_21 = 21,
  VALUE_31 = 31,
  VALUE_3000 = 3000,
  VALUE_30002 = 3000;
function readRecord(reader) {
  let record = {
    id: reader.i32(),
    kind: reader.u8(),
    limitGrade: reader.u16(),
    name: reader.str(),
    party: reader.u8(),
    position: reader.i32(),
    attack: reader.f64(),
    defence: reader.f64(),
    crit: reader.f64(),
    dodge: reader.f64(),
    attackSpeed: reader.i32(),
    moveSpeed: reader.i32(),
    hp: reader.f64(),
    mp: reader.f64(),
    sp: reader.i32(),
    icon: reader.i32(),
    iconBig: reader.i32(),
    model: reader.i32(),
    coolingTime: reader.i32(),
    publicType: reader.u8(),
    publicTime: reader.i32(),
    stack: reader.i32(),
    buyPrice: reader.i32(),
    salePrice: reader.i32(),
    flags: reader.u8(),
    durability: reader.i32(),
    drugType: reader.u16(),
    drugValue: reader.i32(),
    optMax: [],
  };
  for (let index = 0; index < 7; index++) {
    record.optMax.push(reader.i32());
  }
  return record;
}
function readRecord2(reader, items, value16) {
  if (reader.left <= 0) {
    return;
  }
  let couple = { husband: reader.str(), wife: reader.str(), at: reader.f64() },
    item = items.find((item) => item.slot === value16);
  if (item && !reader.bad && couple.husband !== "") {
    item.couple = couple;
  }
}
function readRecord3(reader, an) {
  if (!(reader.bad || reader.left <= 0)) {
    for (let ao = reader.u16(); ao > 0 && !reader.bad; ao--) {
      let ap = reader.i16(),
        couple = { husband: reader.str(), wife: reader.str(), at: reader.f64() },
        ar = an(ap);
      if (ar && !reader.bad) {
        ar.couple = couple;
      }
    }
  }
}
function readRecord4(reader) {
  let slot = reader.i16(),
    id = reader.i32(),
    count = reader.i32(),
    quality = reader.u8(),
    ar = reader.u8(),
    record = {
      slot: slot,
      id: id,
      count: count,
      quality: quality,
      bind: (ar & 1) !== 0,
      dur: reader.i32(),
      innate: reader.u8(),
      stars: [],
      opts: [],
    };
  if (ar & VALUE_128) {
    record.gemTop = true;
  }
  for (let av = reader.u8(); av > 0 && !reader.bad; av--) {
    record.stars.push(reader.u8());
  }
  for (let aw = reader.u8(); aw > 0 && !reader.bad; aw--) {
    record.opts.push({ type: reader.u8(), val: reader.i32() });
  }
  record.durMax = reader.i32();
  record.gems = [];
  for (let ax = reader.u8(); ax > 0 && !reader.bad; ax--) {
    record.gems.push({ id: reader.i32(), type: reader.u8(), val: reader.i32() });
  }
  let au = reader.u8();
  record.cvType = au & ~(VALUE_1282 | VALUE_642);
  if (au & VALUE_1282) {
    record.chienhon = true;
  }
  if (au & VALUE_642) {
    record.gemLock = true;
  }
  record.cvVal = reader.u8();
  record.ascend = reader.u8();
  if (ar & VALUE_23) {
    record.amulet = { skill: reader.i32(), level: reader.u8(), relics: [] };
    for (let ay = reader.u8(); ay > 0 && !reader.bad; ay--) {
      record.amulet.relics.push({ id: reader.i32(), skill: reader.i32(), level: reader.u8() });
    }
  }
  if (ar & VALUE_4) {
    record.hammer = reader.u8();
    record.hammerMult = reader.u8();
    record.hammerMax = reader.u8();
    record.star11 = reader.u8() === 1;
  }
  if (ar & VALUE_82) {
    record.orange = { type: reader.u8(), val: reader.i32() };
  }
  if (ar & VALUE_16) {
    record.skillAppend = reader.u8();
    record.hidden = [];
    for (let az = reader.u8(); az > 0 && !reader.bad; az--) {
      record.hidden.push({ type: reader.u8(), val: reader.i32(), on: reader.u8() === 1 });
    }
  }
  if (ar & VALUE_32) {
    record.holes = reader.u8();
    record.holeMax = reader.u8();
  }
  if (ar & VALUE_64) {
    record.timed = true;
    record.expire = reader.f64();
  }
  return record;
}
var THAO_XA_LOI_TRUOC_KHI_HUY = "Tháo Xá Lợi trước khi huỷ",
  THAO_XA_LOI_TRUOC_KHI_BAN = "Tháo Xá Lợi trước khi bán",
  tt = "Trang bị đã khảm Chiến Hồn,<br>hãy tháo ra rồi mới thao tác.",
  et = "Trang bị đã khảm bảo thạch và Chiến Hồn,<br>hãy tháo ra rồi mới thao tác.";
function A(inst) {
  return !!inst.amulet && Array.isArray(inst.amulet.relics) && inst.amulet.relics.length > 0;
}
function E(inst) {
  return Array.isArray(inst.gems) && inst.gems.length > 0 && inst.gemLock !== true;
}
function st(slot) {
  return E(slot) || slot.chienhon === true || A(slot);
}
var VALUE_2500 = 2500;
function ft(inst) {
  return f(inst) ? inst.chienhon === true || A(inst) : st(inst);
}
function lt(inst) {
  return f(inst) && E(inst);
}
function pt(inst, thaoXaLoiTruocKhiBan) {
  if (A(inst)) {
    return thaoXaLoiTruocKhiBan;
  }
  if (inst.chienhon === true) {
    return E(inst) ? et : tt;
  }
}
function l(slot) {
  return (
    (slot >= VALUE_12 && slot <= VALUE_14) ||
    slot === VALUE_17 ||
    slot === VALUE_18 ||
    slot === VALUE_52
  );
}
function ot(def) {
  return def.kind === VALUE_22 && def.position >= VALUE_21 && def.position <= VALUE_31;
}
var ItemStore = class {
  constructor(socket, bus) {
    this.socket = socket;
    this.bus = bus;
    this.defs = new Map();
    this.descs = new Map();
    this.descAsked = new Map();
    this.defAsked = new Map();
    this.defQueue = [];
    this.defTimer = 0;
    this.defSentAt = -1000000000;
    this.slots = new Map();
    this.touched = new Map();
    this.pages = 1;
    this.expandCosts = new Map();
    this.copper = 0;
    this.level = 1;
    this.sex = 0;
    this.party = 0;
    this.cooldowns = new Map();
    this.shop = null;
    this.weaponLook = 0;
    this.cross = new Map();
    this.crossInBag = false;
    this.listeners = [];
    for (let [key, entry] of Object.entries(PACKET)) {
      al[entry] = "S.Item" + key;
    }
    for (let [key, entry] of Object.entries(PACKET2)) {
      al[entry] = "C.Item" + key;
    }
    this.bindPackets();
    bus.on("self:attr", (payload) => {
      let copper = Number(payload.copper) || 0,
        level = payload.level || 1;
      if (copper !== this.copper || level !== this.level) {
        this.copper = copper;
        this.level = level;
        this.emit("self");
      }
    });
    bus.on("self:info", (payload) => {
      this.sex = payload.sex;
      this.party = 0;
      this.emit("self");
    });
    bus.on("attr:info", (payload) => {
      if (payload && this.party !== payload.party) {
        this.party = payload.party;
        this.emit("self");
      }
    });
    bus.on("net:state", ({ state }) => {
      if (state === "closed" && this.shop) {
        this.shop = null;
        this.emit("shop");
      }
    });
  }
  onChange(am) {
    this.listeners.push(am);
  }
  emit(am, an) {
    for (let listener of this.listeners) {
      listener(am, an);
    }
  }
  resetSession() {
    this.slots.clear();
    this.cooldowns.clear();
    this.descAsked.clear();
    this.defAsked.clear();
    this.pages = 1;
    this.weaponLook = 0;
    this.shop = null;
    this.emit("shop");
    this.emit("bag");
    this.emit("body");
  }
  bindPackets() {
    let socket = this.socket;
    socket.on(PACKET.Defs, (reader) => {
      for (let ao = reader.u16(); ao > 0 && !reader.bad; ao--) {
        let record = readRecord(reader);
        if (!reader.bad) {
          this.defs.set(record.id, record);
        }
      }
      this.emit("defs");
    });
    socket.on(PACKET.List, (reader) => {
      let ao = reader.u8(),
        ap = reader.u8(),
        aq = ao === VALUE_1,
        map = new Map();
      for (let key of [...this.slots.keys()]) {
        if (l(key) === aq) {
          map.set(key, this.slots.get(key));
          this.slots.delete(key);
        }
      }
      for (let au = reader.u16(); au > 0 && !reader.bad; au--) {
        let record = readRecord4(reader);
        if (!reader.bad) {
          this.noteReplaced(map.get(record.slot), record);
          this.slots.set(record.slot, record);
        }
      }
      readRecord3(reader, (aw) => this.slots.get(aw));
      if (ao === VALUE_2) {
        this.pages = Math.max(1, ap);
        this.emit("bag");
      } else {
        this.emit("body");
      }
    });
    socket.on(PACKET.Update, (reader) => {
      let ao = false,
        ap = false,
        list = [];
      for (let ar = reader.u16(); ar > 0 && !reader.bad; ar--) {
        let record = readRecord4(reader);
        if (reader.bad) {
          break;
        }
        let slot = this.slots.get(record.slot);
        if (!l(record.slot) && !this.slots.has(record.slot)) {
          list.push(record);
        }
        this.noteReplaced(slot, record);
        this.slots.set(record.slot, record);
        if (
          this.bus &&
          slot &&
          slot.id === record.id &&
          slot.dur > 0 &&
          record.dur === 0 &&
          record.durMax > 0
        ) {
          let text = LABELS["Item_MsgReceivedProxy#耐久度为0"].replace("$0", () =>
            this.nameOf(record.id),
          );
          this.bus.emit("notice", { type: type2, text: text });
          this.bus.emit("notice", { type: type, text: text });
        }
        if (l(record.slot)) {
          ap = true;
        } else {
          ao = true;
        }
      }
      readRecord3(reader, (aw) => this.slots.get(aw));
      this.emitSlots(ao, ap);
      if (list.length > 0) {
        this.emit("added", list);
      }
    });
    socket.on(PACKET.WeaponLook, (reader) => {
      let weaponLook = reader.i32();
      if (!reader.bad && weaponLook !== this.weaponLook) {
        this.weaponLook = weaponLook;
        this.emit("body");
      }
    });
    socket.on(PACKET.Remove, (reader) => {
      let ao = false,
        ap = false,
        slots = [];
      for (let ar = reader.u16(); ar > 0 && !reader.bad; ar--) {
        let slot = reader.i16(),
          slot2 = this.slots.get(slot);
        if (slot2) {
          slots.push(slot2);
        }
        this.slots.delete(slot);
        if (l(slot)) {
          ap = true;
        } else {
          ao = true;
        }
      }
      this.emitSlots(ao, ap);
      if (slots.length > 0) {
        this.emit("removed", slots);
      }
    });
    socket.on(PACKET.Gain, (reader) => {
      let record = { id: reader.i32(), count: reader.i32(), source: reader.u8() };
      this.emit("gain", record);
      this.bus.emit("item:gain", {
        id: record.id,
        count: record.count,
        source: record.source,
        name: record.id === ae ? "Đồng" : this.nameOf(record.id),
      });
      if (record.id !== ae && record.count > 0 && record.source !== VALUE_3 && this.bus) {
        let text = LABELS["Item_MsgReceivedProxy#获得新物品"]
          .replace("$0", () => String(record.count))
          .replace("$1", () => this.nameOf(record.id));
        this.bus.emit("notice", { type: type, text: text });
      }
    });
    socket.on(PACKET.Cooldown, (reader) => {
      let now = Date.now();
      for (let ap = reader.u8(); ap > 0 && !reader.bad; ap--) {
        let aq = reader.i32(),
          total = reader.i32();
        if (total > 0) {
          this.cooldowns.set(aq, { until: now + total, total: total });
        }
      }
      this.emit("cooldown");
    });
    socket.on(PACKET.ShopList, (reader) => {
      let shop = { npcId: reader.i32(), shopType: reader.u8(), items: [] };
      for (let ap = reader.u16(); ap > 0 && !reader.bad; ap--) {
        shop.items.push({ id: reader.i32(), price: reader.i32() });
      }
      this.shop = shop;
      this.emit("shop");
    });
    socket.on(PACKET.ShopDone, (reader) => {
      let record = { op: reader.u8(), id: reader.i32(), count: reader.i32(), copper: reader.f64() };
      if (reader.bad) {
        return;
      }
      this.emit("shopDone", record);
      let ap =
        record.op === 1
          ? "Item_MsgReceivedProxy#购买物品"
          : record.op === 2
            ? "Item_MsgReceivedProxy#出售物品"
            : "";
      if (ap && this.bus) {
        let list = [
            this.nameOf(record.id),
            String(record.count),
            String(Math.round(record.copper)),
          ],
          text = LABELS[ap].replace(/\$(\d)/g, (as, au) => list[Number(au)] ?? as);
        this.bus.emit("notice", { type: type3, text: text });
      }
    });
    socket.on(PACKET.BagPages, (reader) => {
      this.pages = Math.max(1, reader.u8());
      this.emit("bag");
    });
    socket.on(PACKET.DefMore, (reader) => {
      let ao = false,
        defs = [];
      for (let aq = reader.u16(); aq > 0 && !reader.bad; aq--) {
        let ar = reader.i32(),
          grade = reader.u16(),
          def = this.defs.get(ar);
        defs.push(def);
        if (def && !reader.bad) {
          def.grade = grade;
          ao = true;
        }
      }
      if (!reader.bad && reader.left >= defs.length) {
        for (let def of defs) {
          let quality = reader.u8();
          if (def) {
            def.quality = quality;
          }
        }
      }
      for (let def of defs) {
        if (reader.bad || reader.left === 0) {
          break;
        }
        let presetStars = [];
        for (let aB = reader.u8(); aB > 0 && !reader.bad; aB--) {
          presetStars.push(reader.u8());
        }
        let presetOpts = [];
        for (let aC = reader.u8(); aC > 0 && !reader.bad; aC--) {
          presetOpts.push({ type: reader.u8(), val: reader.i32() });
        }
        let presetHidden = [];
        for (let aD = reader.u8(); aD > 0 && !reader.bad; aD--) {
          presetHidden.push({ type: reader.u8(), val: reader.i32(), on: false });
        }
        if (def && !reader.bad) {
          def.presetStars = presetStars;
          def.presetOpts = presetOpts;
          def.presetHidden = presetHidden;
        }
      }
      if (ao) {
        this.emit("defs");
      }
    });
    socket.on(PACKET.DefMenu, (reader) => {
      let ao = false;
      for (let ap = reader.u16(); ap > 0 && !reader.bad; ap--) {
        let aq = reader.i32(),
          menu = reader.u16(),
          def = this.defs.get(aq);
        if (def && !reader.bad) {
          def.menu = menu;
          ao = true;
        }
      }
      if (ao) {
        this.emit("defs");
      }
    });
    socket.on(PACKET.Peek, (reader) => {
      let role = reader.u32(),
        slot = reader.i16(),
        id = reader.i32(),
        ar = reader.u8() === 1,
        owner = ar ? reader.str() : "",
        inst = ar ? readRecord4(reader) : null,
        copied = ar && reader.left > 0 && reader.u8() === 1;
      readRecord3(reader, () => inst);
      if (!reader.bad) {
        this.emit("peek", {
          role: role,
          slot: slot,
          id: id,
          inst: inst,
          owner: owner,
          copied: copied,
        });
      }
    });
    socket.on(PACKET.ExpandCosts, (reader) => {
      let map = new Map();
      for (let ap = reader.u8(); ap > 0 && !reader.bad; ap--) {
        let aq = reader.u8();
        map.set(aq, { itemId: reader.i32(), count: reader.i32() });
      }
      if (!reader.bad) {
        this.expandCosts = map;
        this.emit("expand");
      }
    });
    socket.on(PACKET.Desc, (reader) => {
      let ao = reader.i32();
      this.descs.set(ao, reader.str());
      this.emit("desc", ao);
    });
  }
  emitSlots(am, an) {
    if (am) {
      this.emit("bag");
    }
    if (an) {
      this.emit("body");
    }
  }
  def(am) {
    return this.defs.get(am);
  }
  nameOf(am) {
    let def = this.defs.get(am);
    return def ? def.name : "Vật phẩm " + am;
  }
  iconOf(am) {
    let def = this.defs.get(am);
    return def ? def.icon : 0;
  }
  pageStart(page) {
    return VALUE_100 + page * VALUE_30;
  }
  freeSlots() {
    let am = 0;
    for (let key of this.slots.keys()) {
      if (!l(key)) {
        am++;
      }
    }
    return this.pages * VALUE_30 - am;
  }
  countOf(am) {
    let an = 0;
    for (let slot of this.slots.values()) {
      if (slot.id === am && !l(slot.slot)) {
        an += slot.count;
      }
    }
    return an;
  }
  setCross(cross) {
    let map = new Map();
    for (let ap of cross || []) {
      map.set(ap.id, (map.get(ap.id) || 0) + ap.count);
    }
    let ao =
      map.size === this.cross.size &&
      [...map].every(([first, second]) => this.cross.get(first) === second);
    this.cross = map;
    if (!ao) {
      this.emit("cross");
    }
  }
  setCrossInBag(crossInBag) {
    if (this.crossInBag !== !!crossInBag) {
      this.crossInBag = !!crossInBag;
      this.emit("cross");
    }
  }
  quickCountOf(itemId) {
    return this.countOf(itemId) + (this.crossInBag ? 0 : this.cross.get(itemId) || 0);
  }
  cooldownLeft(id, now = Date.now()) {
    let cooldown = this.cooldowns.get(id);
    return cooldown
      ? cooldown.until <= now
        ? (this.cooldowns.delete(id), 0)
        : cooldown.until - now
      : 0;
  }
  desc(id) {
    let def = this.defs.get(id);
    if (!def || !(def.flags & VALUE_8)) {
      return "";
    }
    let desc = this.descs.get(id);
    if (desc !== undefined) {
      return desc;
    }
    let now = Date.now(),
      aq = this.descAsked.get(id);
    if (aq === undefined || now - aq > VALUE_3000) {
      this.descAsked.set(id, now);
      this.socket.send(PACKET2.Desc, (writer) => writer.i32(id));
    }
    return null;
  }
  activate(slot) {
    let slot2 = this.slots.get(slot);
    if (!slot2 || l(slot)) {
      return;
    }
    let def = this.defs.get(slot2.id);
    if (def && def.kind === VALUE_22) {
      if (ot(def)) {
        this.equipMount(slot);
      } else {
        this.equip(slot);
      }
    } else {
      this.use(slot, 1);
    }
  }
  equipMount(slot) {
    let slot2 = this.slots.get(slot),
      def = slot2 ? this.defs.get(slot2.id) : undefined;
    if (!slot2 || !def) {
      return;
    }
    let record = { slot: slot, inst: slot2, def: def, handled: false };
    if (this.bus && typeof this.bus.emit == "function") {
      this.bus.emit("item:mount-equip", record);
    }
    if (!record.handled) {
      this.equip(slot);
    }
  }
  use(slot, an = 1) {
    let slot2 = this.slots.get(slot);
    if (slot2) {
      this.socket.send(PACKET2.Use, (writer) => writer.i32(slot2.id).i16(slot).i32(an));
    }
  }
  equip(slot) {
    this.socket.send(PACKET2.Move, (writer) => writer.i16(slot).u8(VALUE_1).i16(0));
  }
  unequip(slot, slot2 = 0) {
    this.socket.send(PACKET2.Move, (writer) => writer.i16(slot).u8(VALUE_2).i16(slot2));
  }
  noteReplaced(slot, record) {
    if (slot && slot.id !== record.id && !l(record.slot)) {
      this.touch(record.slot);
    }
  }
  touch(am, an = Date.now()) {
    this.touched.set(am, an);
  }
  touchedRecently(slot, an = Date.now()) {
    let ao = this.touched.get(slot);
    return ao !== undefined && an - ao < VALUE_2500;
  }
  move(slot, slot2) {
    if (slot !== slot2) {
      this.touch(slot);
      this.touch(slot2);
      this.socket.send(PACKET2.Move, (writer) => writer.i16(slot).u8(VALUE_2).i16(slot2));
    }
  }
  weaponLookId() {
    return this.weaponLook || 0;
  }
  weaponLookSlots() {
    return ab.filter((item) => this.slots.has(item));
  }
  shownWeaponSlot() {
    let am = this.weaponLookSlots(),
      an = this.weaponLookId();
    return am.find((item) => this.slots.get(item).id === an) || am[0] || 0;
  }
  selectWeaponLook(id) {
    this.socket.send(PACKET2.WeaponLook, (writer) => writer.i32(id));
  }
  destroy(slot) {
    this.socket.send(PACKET2.Destroy, (writer) => writer.i16(slot));
  }
  peek(id, slot, id2) {
    this.socket.send(PACKET2.Peek, (writer) => writer.u32(id).i16(slot).i32(id2));
  }
  askDefs(set) {
    let now = Date.now();
    for (let ao of set) {
      let ap = Math.trunc(Number(ao));
      if (!ap || ap > 2147483647 || ap < -2147483648 || this.defs.has(ap)) {
        continue;
      }
      let aq = this.defAsked.get(ap);
      if (!(aq !== undefined && now - aq < VALUE_30002)) {
        this.defAsked.set(ap, now);
        this.defQueue.push(ap);
      }
    }
    this.scheduleDefAsk();
  }
  scheduleDefAsk() {
    if (this.defTimer || this.defQueue.length === 0) {
      return;
    }
    let am = Math.max(0, this.defSentAt + VALUE_150 - Date.now());
    this.defTimer = setTimeout(() => {
      this.defTimer = 0;
      let splice = this.defQueue.splice(0, VALUE_643).filter((item) => !this.defs.has(item));
      if (splice.length > 0) {
        this.defSentAt = Date.now();
        this.socket.send(PACKET2.DefAsk, (writer) => {
          writer.u8(splice.length);
          for (let ap of splice) {
            writer.i32(ap);
          }
        });
      }
      this.scheduleDefAsk();
    }, am);
  }
  split(regExp, an) {
    this.socket.send(PACKET2.Split, (writer) => writer.i16(regExp).i32(an));
  }
  sort() {
    this.socket.send(PACKET2.BagSort);
  }
  expand() {
    this.socket.send(PACKET2.BagExpand);
  }
  openShop(npcId) {
    this.socket.send(PACKET2.ShopOpen, (writer) => writer.i32(npcId));
  }
  closeShop() {
    if (this.shop) {
      this.shop = null;
      this.emit("shop");
    }
  }
  buy(am, an) {
    if (this.shop) {
      let npcId = this.shop.npcId;
      this.socket.send(PACKET2.ShopBuy, (writer) => writer.i32(npcId).i32(am).i32(an));
    }
  }
  sell(slot, count) {
    let slot2 = this.slots.get(slot);
    if (this.shop && slot2) {
      let npcId = this.shop.npcId;
      this.socket.send(PACKET2.ShopSell, (writer) =>
        writer.i32(npcId).i32(slot2.id).i32(count).i16(slot),
      );
    }
  }
};
export {
  readRecord2 as a,
  readRecord3 as b,
  readRecord4 as c,
  THAO_XA_LOI_TRUOC_KHI_HUY as d,
  THAO_XA_LOI_TRUOC_KHI_BAN as e,
  tt as f,
  A as g,
  st as h,
  ft as i,
  lt as j,
  pt as k,
  l,
  ItemStore as m,
};
