import "./007-part.js";
import { a as WindowView9 } from "../items/bag-window.js";
import { l as agb } from "../items/item-store.js";
import {
  a as LABELS116,
  f as getTextContent23,
  j as agm,
  k as buildSlot2,
  l as buildFilled,
} from "../items/item-descriptions.js";
import {
  a as LABELS119,
  b as PACKET79,
  c as PACKET80,
  p as VALUE_3014,
  q as VALUE_1018,
  r as VALUE_1108,
  s as agC,
} from "../equipment/equipment-attributes.js";
import { a as agG, b as agH, d as agJ } from "../ui-kit/item-icon.js";
import { e as ahO } from "../ui-kit/rich-text.js";
import { a as aif } from "../ui-kit/title-tooltip.js";
import { L as VALUE_2212, o as ajn } from "../ui-kit/art-loader.js";
import { a as buildTouch3 } from "../ui-kit/touch-mode.js";
import { s as buildMwBack, t as getTouch } from "../ui-kit/window-placement.js";
var VALUE_6 = 6;
var VALUE_38 = 38;
var Z8 = [
  { key: "gold", label: "TPoint" },
  { key: "locked", label: "TPoint khóa" },
];
var BagView = class extends WindowView9 {
  constructor(al1, store, actions, al4) {
    super(al1, { className: "it-bag", title: "Hành lý", onClose: () => this.afterClose() });
    this.store = store;
    this.actions = actions;
    this.ui = al4;
    this.page = 0;
    this.tabs = agG("div", "it-tabs it-bag-tabs");
    this.body.appendChild(this.tabs);
    this.body.appendChild(agG("div", "it-bag-bg"));
    this.countText = agG("span", "it-bag-count", "0/30");
    this.body.appendChild(this.countText);
    let bagSlotsElement = agG("div", "it-bag-slots");
    this.bagViews = [];
    for (let index = 0; index < VALUE_3014; index++) {
      let slot = buildSlot2("it-bslot");
      slot.root.style.left = (index % VALUE_6) * VALUE_38 + "px";
      slot.root.style.top = Math.floor(index / VALUE_6) * VALUE_38 + "px";
      actions.bind(slot);
      bagSlotsElement.appendChild(slot.root);
      this.bagViews.push(slot);
    }
    this.body.appendChild(bagSlotsElement);
    this.body.appendChild(agH("it-btn it-bag-sort", "Sắp xếp", "", () => store.sort()));
    let moneyLabelElement = agG("span", "it-money-label", "Đồng");
    aif(
      moneyLabelElement,
      "Nhận được khi hoàn thành nhiệm vụ, tiêu diệt quái. Đồng dùng để mua vũ khí, phòng cụ, trang sức, thuốc ở các tiệm NPC",
    );
    this.body.appendChild(moneyLabelElement);
    this.body.appendChild(agG("span", "it-money-icon"));
    this.copperValue = agG("span", "it-money-value", "0");
    this.body.appendChild(this.copperValue);
    let al7 = Z8.map((item, index) => {
      this.body.appendChild(agG("span", "it-wallet-label it-wallet-l" + (index + 2), item.label));
      this.body.appendChild(agG("span", "it-wallet-icon it-wallet-i" + (index + 2)));
      return this.body.appendChild(agG("span", "it-wallet-value it-wallet-v" + (index + 2), "0"));
    });
    store.bus.on("wallet:state", (payload) => {
      Z8.forEach((item, index) => {
        al7[index].textContent = getTextContent23(Number(payload[item.key]) || 0);
      });
    });
    store.onChange((ala) => {
      if (this.visible) {
        if (ala === "bag" || ala === "defs" || ala === "cooldown" || ala === "self") {
          this.renderBag();
        }
        if (ala === "self") {
          this.renderMoney();
        }
        if (ala === "bag" || ala === "self" || ala === "cooldown") {
          al4.tooltip.refresh();
        }
      }
    });
  }
  open() {
    if (!this.visible) {
      this.page = 0;
    }
    super.open();
    this.render();
  }
  toggle() {
    if (this.visible && !buildMwBack(this.root)) {
      this.close();
    } else {
      this.open();
    }
  }
  afterClose() {
    this.ui.tooltip.hide();
    this.ui.menu.hide();
    if (this.store.bus && typeof this.store.bus.emit == "function") {
      this.store.bus.emit("item:bag-closed", {});
    }
  }
  render() {
    this.renderBag();
    this.renderMoney();
  }
  renderTabs() {
    let pages = this.store.pages;
    if (this.page >= pages) {
      this.page = pages - 1;
    }
    agJ(this.tabs);
    for (let index = 0; index < pages; index++) {
      let al3 = agH(
        "it-tab" + (index === this.page ? " is-down" : ""),
        String(index + 1),
        "",
        () => {
          this.page = index;
          this.renderBag();
        },
      );
      al3.addEventListener("dragover", (event) => {
        if (this.ui.drag.from !== 0 && this.page !== index) {
          event.preventDefault();
          this.page = index;
          this.renderBag();
        }
      });
      this.tabs.appendChild(al3);
    }
    if (pages < VALUE_1018) {
      this.tabs.appendChild(agH("it-tab", "Mở Rộng", "", () => this.ui.expand.show()));
    }
  }
  renderBag() {
    this.renderTabs();
    let store = this.store,
      al2 = store.pageStart(this.page),
      now = Date.now(),
      al4 = 0;
    for (let index = 0; index < this.bagViews.length; index++) {
      let bagView = this.bagViews[index];
      bagView.slot = al2 + index;
      let slot = store.slots.get(bagView.slot) || null;
      bagView.root.dataset.item = slot ? String(slot.id) : "";
      let def = slot ? store.def(slot.id) : undefined,
        cooldown = slot ? store.cooldowns.get(slot.id) : undefined;
      if (slot) {
        al4++;
      }
      buildFilled(bagView, def, slot, {
        cooldownLeft: slot ? store.cooldownLeft(slot.id, now) : 0,
        cooldownTotal: cooldown ? cooldown.total : 0,
        unfit: !!def && this.actions.unfit(def),
      });
    }
    this.countText.textContent = al4 + "/" + VALUE_3014;
  }
  renderMoney() {
    this.copperValue.textContent = getTextContent23(this.store.copper);
  }
};
var pattern = /ξgoods(\d+),(\d+),(\d+),(#[\da-zA-Z]+),([^;]+?);/g;
var VALUE_90 = 90;
var VALUE_10000 = 10000;
var VALUE_20003 = 2000;
var text7 = "Bản lúc rao, món có thể đã thay đổi";
function O9(id, al2, al3, al4, name) {
  return "ξgoods" + id + "," + al2 + "," + al3 + "," + al4 + "," + name + ";";
}
function buildChatLink(ctx, al2) {
  let { store, tooltip } = al2,
    now = al2.now || (() => Date.now()),
    pending = [],
    map = new Map(),
    map2 = new Map(),
    record = null,
    ala = () => (ctx.game.self ? ctx.game.self.id : 0),
    alb = () => (ctx.game.self && ctx.game.self.name) || "";
  function toChat(alj) {
    let slot = store.slots.get(alj),
      all = slot ? store.def(slot.id) : undefined,
      element = ctx.ui.querySelector(".chat-input");
    if (!slot || !all || !element) {
      return false;
    }
    let maxLength = element.maxLength > 0 ? element.maxLength : VALUE_90;
    if (String(element.value).length >= maxLength) {
      al2.notice(LABELS119["输入文本过长"], VALUE_2212);
      return false;
    }
    let name = "[" + all.name + "]";
    element.value = String(element.value) + name;
    pending.push({
      name: name,
      link: O9(slot.id, alj, ala(), LABELS116[slot.quality] || LABELS116[1], all.name),
    });
    return true;
  }
  ajn.outgoing.push((alj) => {
    for (; pending.length > 0;) {
      let alk = pending.shift();
      alj = alj.replace(alk.name, () => alk.link);
    }
    return alj;
  });
  function ald(id, slot) {
    return {
      slot: slot,
      id: id,
      count: 1,
      quality: 1,
      dur: 0,
      innate: 0,
      stars: [],
      opts: [],
      durMax: 0,
      gems: [],
      cvType: 0,
      cvVal: 0,
      ascend: 0,
    };
  }
  function ale(slot, id) {
    let slot2 = store.slots.get(slot);
    if (!slot2 && ctx.game.depot && ctx.game.depot.store) {
      slot2 = ctx.game.depot.store.slots.get(slot);
    }
    return slot2 && slot2.id === id ? slot2 : null;
  }
  function alf() {
    if (!record) {
      return;
    }
    if (record.tap && record.shown && !tooltip.visible) {
      record = null;
      return;
    }
    let { id, slot, role } = record,
      def = store.def(id);
    if (!def) {
      store.askDefs([id]);
      tooltip.hide();
      return;
    }
    let aln = role === ala(),
      alo = map.get(record.key),
      alp = aln ? ale(slot, id) : null,
      item = alp || (alo && alo.inst) || ald(id, slot);
    tooltip.show(
      id,
      () => {
        let alr = agm(def, item, {
          level: store.level,
          sex: store.sex,
          party: store.party,
          desc: store.desc(id),
          where: alp && agb(slot) ? "body" : "bag",
          shopOpen: false,
          owner: aln ? alb() : (alo && alo.owner) || "",
          nameOf: (als) => store.nameOf(als),
        });
        if (!alp && alo && alo.copied) {
          alr.lines.unshift({ text: text7, tone: "bad", color: "#ff0000" });
        }
        return alr;
      },
      record.x,
      record.y,
      { compare: al2.compareFor ? al2.compareFor(item) : null },
    );
    record.shown = true;
  }
  function enter(id, slot, role, x, y) {
    record = { key: role + ":" + slot + ":" + id, id: id, slot: slot, role: role, x: x, y: y };
    if (role !== ala() || !ale(slot, id)) {
      let now2 = now(),
        alp = map.get(record.key),
        alq = map2.get(record.key);
      if (
        (!alp || now2 - alp.at > VALUE_10000) &&
        (alq === undefined || now2 - alq > VALUE_20003)
      ) {
        map2.set(record.key, now2);
        store.peek(role, slot, id);
      }
    }
    alf();
  }
  function leave() {
    if (record) {
      record = null;
      tooltip.hide();
    }
  }
  store.onChange((alj, alk) => {
    if (alj === "peek") {
      let all = alk.role + ":" + alk.slot + ":" + alk.id;
      map.set(all, { inst: alk.inst, owner: alk.owner || "", copied: alk.copied, at: now() });
      if (record && record.key === all) {
        alf();
      }
    } else {
      if (alj === "defs" && record) {
        alf();
      }
    }
  });
  ajn.links.push({
    pattern: pattern,
    node: (alj) => {
      let chatLinkElement = agG("span", "it-chat-link", "\x20【" + alj[5] + "】\x20");
      chatLinkElement.dataset.goods = alj[1] + "," + alj[2] + "," + alj[3];
      return chatLinkElement;
    },
  });
  let ali = ctx.ui;
  if (ali && typeof ali.addEventListener == "function") {
    let alj = (event) => {
        let goods = event.target && event.target.dataset ? event.target.dataset.goods : undefined;
        if (!goods) {
          return null;
        }
        let [id, slot, role] = goods.split(",").map(Number);
        return Number.isFinite(id) && Number.isFinite(slot) && Number.isFinite(role)
          ? { id: id, slot: slot, role: role }
          : null;
      },
      alk = (event) => event.pointerType === "touch" && getTouch();
    ali.addEventListener(
      "click",
      (event) => {
        let aln = getTouch() ? alj(event) : null;
        if (aln) {
          event.stopPropagation();
          enter(aln.id, aln.slot, aln.role, event.clientX, event.clientY);
          record.tap = true;
        }
      },
      true,
    );
    let all = (target) =>
      target && [tooltip.root, tooltip.root2].some((item) => item && item.contains(target));
    if (typeof document < "u") {
      document.addEventListener(
        "pointerdown",
        (event) => {
          if (record && record.tap && !alj(event) && !all(event.target)) {
            record = null;
          }
        },
        true,
      );
    }
    ali.addEventListener("pointerover", (event) => {
      let aln = alk(event) ? null : alj(event);
      if (aln) {
        enter(aln.id, aln.slot, aln.role, event.clientX, event.clientY);
      }
    });
    ali.addEventListener("pointermove", (event) => {
      if (record && !record.tap && alj(event)) {
        record.x = event.clientX;
        record.y = event.clientY;
        tooltip.move(event.clientX, event.clientY);
      }
    });
    ali.addEventListener("pointerout", (event) => {
      if (!alk(event) && alj(event)) {
        leave();
      }
    });
  }
  return { toChat: toChat, pending: pending, enter: enter, leave: leave };
}
var VALUE_2828 = 2828;
var VALUE_2829 = 2829;
var VALUE_2830 = 2830;
var LABELS = ["#ffffff", "#ffffff", "#1e90ff", "#00ff00", "#da70d6"];
var r1 = LABELS.map((color) => ({ ...ahO, color: color }));
var VALUE_200 = 200;
var VALUE_02 = 0;
var VALUE_203 = 20;
var VALUE_403 = 40;
var VALUE_123 = 12;
var STAND2 = "stand";
var onLost2 = 1;
function getAvatar(count) {
  return count < 100 ? VALUE_2828 : count >= 500 ? VALUE_2830 : VALUE_2829;
}
function readRecord183(reader) {
  let record = {
    id: reader.u32(),
    fresh: reader.u8() === 1,
    tx: reader.i16(),
    ty: reader.i16(),
    item: reader.i32(),
    count: reader.i32(),
    quality: reader.u8(),
    avatar: reader.i32(),
    label: reader.str(),
    rare: false,
    style: r1[1],
  };
  record.rare = (reader.u8() & VALUE_1108) !== 0;
  if (record.item === agC) {
    record.avatar = getAvatar(record.count);
    record.label = record.count + " đồng";
  }
  record.style = r1[record.quality] || r1[1];
  return record;
}
var Ground = class {
  constructor(ctx) {
    this.ctx = ctx;
    this.items = new Map();
    this.avatars = new Map();
    this.want = 0;
    this.lastSpace = 0;
    ctx.socket.on(PACKET79.GroundAdd, (reader) => {
      for (let al4 = reader.u16(); al4 > 0 && !reader.bad; al4--) {
        let record = readRecord183(reader);
        if (!reader.bad) {
          this.add(record);
        }
      }
    });
    ctx.socket.on(PACKET79.GroundRemove, (reader) => {
      for (let al4 = reader.u16(); al4 > 0 && !reader.bad; al4--) {
        this.remove(reader.u32());
      }
    });
    ctx.socket.on(PACKET79.GroundGo, (reader) => {
      let want = reader.u32();
      if (!reader.bad) {
        this.goPick(want);
      }
    });
    if (ctx.scene) {
      ctx.scene.groundAt = (al3, al4) => this.pick(al3, al4) !== null;
    }
    let hooks = ctx.scene && ctx.scene.hooks;
    if (hooks) {
      hooks.drawGround.push((al3, al4) => this.draw(al3, al4));
    }
    ctx.bus.on("scene:loading", ({ progress }) => {
      if (progress < 0.1) {
        this.clear();
      }
    });
    ctx.bus.on("self:info", () => this.clear());
    ctx.bus.on("net:state", ({ state }) => {
      if (state === "closed") {
        this.clear();
      }
    });
    ctx.bus.on("self:pos", ({ tx: al3, ty: al4 }) => this.arrived(al3, al4));
    ctx.onKey("Space", () => this.pickNearest());
    this.bindPointer();
  }
  add(al1) {
    if (!this.items.has(al1.id)) {
      this.items.set(al1.id, al1);
      this.hold(al1.avatar);
      if (al1.fresh && al1.rare) {
        this.ctx.bus.emit("notice", {
          type: 0,
          text: "Phát hiện đạo cụ cao cấp [ " + al1.label + "\x20]",
        });
        this.ctx.bus.emit("item:rare-drop", { name: al1.label, quality: al1.quality });
      }
    }
  }
  remove(al1) {
    let item = this.items.get(al1);
    if (item) {
      this.items.delete(al1);
      this.release(item.avatar);
      if (this.want === al1) {
        this.want = 0;
      }
    }
  }
  clear() {
    for (let key of [...this.items.keys()]) {
      this.remove(key);
    }
    this.want = 0;
  }
  hold(al1) {
    if (al1 <= 0 || !this.ctx.avatars) {
      return;
    }
    let avatar = this.avatars.get(al1);
    if (!avatar) {
      avatar = {
        res: this.ctx.avatars.acquire("effect", "eid" + al1, onLost2),
        refs: 0,
        time: 0,
        frames: 0,
      };
      this.avatars.set(al1, avatar);
    }
    avatar.refs++;
  }
  release(al1) {
    let avatar = this.avatars.get(al1);
    if (avatar && --avatar.refs <= 0) {
      this.ctx.avatars.release(avatar.res);
      this.avatars.delete(al1);
    }
  }
  draw(al1, al2) {
    if (this.items.size === 0) {
      return;
    }
    let labels = this.ctx.labels;
    for (let item of this.items.values()) {
      let al5 = item.tx * 25,
        al6 = item.ty * 25,
        al7 = al6 - 12,
        avatar = this.avatars.get(item.avatar);
      if (avatar && avatar.res.ready) {
        if (avatar.frames === 0) {
          let ala = avatar.res.status(STAND2);
          if (ala) {
            avatar.time = Math.max(ala.time, 16);
            avatar.frames = ala.frames;
          }
        }
        if (avatar.frames > 0) {
          let alb = avatar.res.frame(STAND2, 0, Math.floor(al2 / avatar.time) % avatar.frames);
          if (alb && alb.tex) {
            al1.draw(
              alb.tex,
              alb.sx,
              alb.sy,
              alb.w,
              alb.h,
              al5 - alb.tx,
              al6 - alb.ty,
              alb.w,
              alb.h,
              1,
              alb.flip,
              0,
              16777215,
            );
            al7 = al6 - alb.ty;
          }
        }
      }
      let label = labels ? labels.get(item.label, item.style) : null;
      if (label && label.w) {
        al1.draw(
          label.tex,
          label.sx,
          label.sy,
          label.w,
          label.h,
          al5 - (label.w >> 1),
          al7 - label.h,
          label.w,
          label.h,
          1,
          false,
          0,
          16777215,
        );
      }
    }
  }
  pick(al1, al2) {
    let item = null,
      al4 = 1 / 0;
    for (let item2 of this.items.values()) {
      let al6 = al1 - item2.tx * 25,
        al7 = al2 - item2.ty * 25;
      if (Math.abs(al6) > VALUE_203 || al7 < -VALUE_403 || al7 > VALUE_123) {
        continue;
      }
      let al8 = al6 * al6 + al7 * al7;
      if (al8 < al4) {
        item = item2;
        al4 = al8;
      }
    }
    return item;
  }
  send(al1) {
    this.ctx.socket.send(PACKET80.Pickup, (writer) => writer.i32(al1));
  }
  goPick(want) {
    let item = this.items.get(want),
      game = this.ctx.game,
      main = this.ctx.scene.main;
    if (!(!item || !main)) {
      if (Math.max(Math.abs(main.tx - item.tx), Math.abs(main.ty - item.ty)) <= VALUE_02) {
        this.want = 0;
        this.send(want);
        return;
      }
      this.want = want;
      if (!game.moveTo(item.tx, item.ty)) {
        this.want = 0;
      }
    }
  }
  arrived(al1, al2) {
    if (this.want === 0) {
      return;
    }
    let item = this.items.get(this.want);
    if (item) {
      if (Math.max(Math.abs(item.tx - al1), Math.abs(item.ty - al2)) <= VALUE_02) {
        this.want = 0;
        this.send(item.id);
      }
    } else {
      this.want = 0;
    }
  }
  pickNearest() {
    let now = Date.now();
    if (!this.ctx.game.self || now - this.lastSpace < VALUE_200) {
      return;
    }
    this.lastSpace = now;
    let main = this.ctx.scene && this.ctx.scene.main,
      item = null,
      al4 = 1 / 0;
    if (main && !main.moving) {
      for (let item2 of this.items.values()) {
        let al6 = item2.tx - main.tx,
          al7 = item2.ty - main.ty,
          al8 = al6 * al6 + al7 * al7;
        if (al8 < al4) {
          item = item2;
          al4 = al8;
        }
      }
    }
    if (item) {
      this.goPick(item.id);
    } else {
      this.send(-1);
    }
  }
  bindPointer() {
    let element =
      typeof document < "u" && typeof document.getElementById == "function"
        ? document.getElementById("game")
        : null;
    if (element) {
      element.addEventListener("pointerdown", (event) => {
        if (event.button !== 0 || this.items.size === 0) {
          return;
        }
        let scene = this.ctx.scene,
          rect = element.getBoundingClientRect(),
          zoom = scene.r && scene.r.zoom > 0 ? scene.r.zoom : 1,
          al6 = (event.clientX - rect.left) / zoom + Math.round(scene.camX),
          al7 = (event.clientY - rect.top) / zoom + Math.round(scene.camY);
        this.clicked(al6, al7);
      });
    }
  }
  clicked(al1, al2) {
    this.want = 0;
    let scene = this.ctx.scene;
    if (typeof scene.pick == "function" && scene.pick(al1, al2)) {
      return false;
    }
    let al4 = this.pick(al1, al2);
    if (!al4) {
      return false;
    }
    let auto = this.ctx.game && this.ctx.game.auto;
    if (
      auto &&
      auto.state &&
      auto.state.isStart &&
      typeof auto.stop == "function" &&
      !buildTouch3()
    ) {
      auto.stop();
    }
    this.goPick(al4.id);
    return true;
  }
};
export { BagView, Ground, buildChatLink };
