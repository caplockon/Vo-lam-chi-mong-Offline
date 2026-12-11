import "./2-btn-view.js";
import { p as TextureAtlas } from "../../rendering/texture-atlas.js";
import { a as f, b as h, c as buildOff, d, f as buildWin, h as n } from "../arena-window-frame.js";
import { a as NUMBERS, b as t, e as VALUE_500 } from "../../items/item-actions.js";
import { k as buildSlot, l as buildFilled } from "../../items/item-descriptions.js";
import { o as VALUE_100 } from "../../equipment/equipment-attributes.js";
import { f as a1, g as a2, i as a3, j as a4 } from "../../ui-kit/rich-text.js";
import { t as kind, u as kind2 } from "../../core/core-packets.js";
import { i as ac } from "../../ui-kit/window-placement.js";
import { r as af, s as LABELS3, t as getSrc } from "../../ui-kit/art-cache.js";
import {
  ID_20215,
  ID_20222,
  TEAM_1,
  VALUE_2,
  VALUE_22,
  VALUE_400,
  VALUE_429,
  VALUE_6,
  ut,
  wt,
} from "./1-build-panel.js";
var VALUE_3 = 3;
var VALUE_5 = 5;
var VALUE_20000 = 20000;
var VALUE_252 = 25;
var VALUE_142 = 142;
var VALUE_124 = 124;
function Hi(owner) {
  return "ui.map.cutline." + (owner === TEAM_1 ? 17 : owner === VALUE_22 ? 18 : 16);
}
function ji(owner) {
  return owner === TEAM_1 ? a1 : owner === VALUE_22 ? a2 : a3;
}
function getNameStyle(am, an) {
  return an ? a3 : am === TEAM_1 ? a1 : a2;
}
var MarksView = class {
  constructor(ctx, api) {
    this.ctx = ctx;
    this.api = api;
    this.items = new Map();
    this.team = 0;
    this.mates = new Set();
    this.roster = new Map();
    this.pending = null;
    this.sceneInfo = null;
    this.mapSize = null;
    this.loadingPath = "";
    this.clickHook = null;
    let { scene, bus } = ctx;
    this.marks = f("div", "ar-marks");
    let element = ctx.ui.querySelector(".minimap-panel");
    if (element) {
      element.append(this.marks);
    }
    bus.on("team:state", ({ members }) => {
      this.mates = new Set(members || []);
    });
    bus.on("scene:enter", (sceneInfo) => {
      this.items.clear();
      this.marks.replaceChildren();
      this.pending = null;
      this.sceneInfo = sceneInfo;
      this.mapSize = null;
    });
    bus.on("self:pos", () => this.drawMarks());
    this.hookClicks();
    scene.hooks.update.unshift(() => this.update());
  }
  hookClicks() {
    let game = this.ctx.game;
    if (this.clickHook !== null && game.onNpcClick === this.clickHook) {
      return;
    }
    let onNpcClick = game.onNpcClick;
    this.clickHook = (ao) => {
      let item = this.items.get(ao.id);
      if (item) {
        this.act(item);
      } else {
        if (onNpcClick) {
          onNpcClick(ao);
        }
      }
    };
    game.onNpcClick = this.clickHook;
  }
  inArena() {
    let info = this.ctx.scene.info;
    return this.team !== 0 && !!info && (info.id === ID_20222 || info.id === ID_20215);
  }
  setTeam(team) {
    this.team = team;
    this.roster.clear();
    if (team !== 0) {
      this.hookClicks();
      return;
    }
    this.clear();
    for (let char of this.ctx.scene.chars.values()) {
      if (char.kind === kind) {
        char.nameStyle = null;
      }
    }
  }
  setRoster(members, members2) {
    this.roster.clear();
    for (let member of members) {
      this.roster.set(member.name, TEAM_1);
    }
    for (let member of members2) {
      this.roster.set(member.name, VALUE_22);
    }
  }
  clear() {
    for (let key of [...this.items.keys()]) {
      this.remove(key);
    }
    this.pending = null;
  }
  add(kind, an, owner) {
    let { scene, avatars } = this.ctx,
      item = this.items.get(an.id);
    if (!item || !scene.chars.has(an.id)) {
      if (item && item.mark) {
        item.mark.remove();
      }
      let textureAtlas = new TextureAtlas(an.id, kind2);
      textureAtlas.name = an.name;
      textureAtlas.cfgId = an.monsterId;
      textureAtlas.frameMonster = true;
      textureAtlas.setTile(an.x, an.y);
      textureAtlas.body = avatars.acquire("clothes", "mid" + an.model, 5);
      scene.add(textureAtlas);
      let mark = null;
      if (kind === "flag") {
        mark = f("img", "ar-mark hidden");
        mark.alt = "";
        mark.draggable = false;
        this.marks.append(mark);
      }
      item = { kind: kind, c: textureAtlas, owner: -1, x: an.x, y: an.y, mark: mark };
      this.items.set(an.id, item);
    }
    if (item.owner !== owner) {
      item.owner = owner;
      item.c.nameStyle = kind === "flag" ? ji(owner) : a4;
      if (item.mark) {
        item.mark.src = getSrc(LABELS3.UI, Hi(owner));
      }
    }
  }
  remove(am) {
    let item = this.items.get(am);
    if (item) {
      this.items.delete(am);
      if (item.mark) {
        item.mark.remove();
      }
      this.ctx.scene.remove(am);
    }
    if (this.pending && this.pending.id === am) {
      this.pending = null;
    }
  }
  setFlags(flags) {
    let set = new Set(flags.map((flag) => flag.id));
    for (let [first, second] of [...this.items]) {
      if (second.kind === "flag" && !set.has(first)) {
        this.remove(first);
      }
    }
    for (let flag of flags) {
      this.add("flag", flag, flag.owner);
    }
    this.drawMarks();
  }
  addCharm(id) {
    this.add("charm", id, 0);
  }
  act(am) {
    let { game, scene } = this.ctx,
      main = scene.main;
    if (!main || main.dead) {
      return;
    }
    this.pending = { id: am.c.id, until: performance.now() + VALUE_20000 };
    let VALUE_32 = am.kind === "flag" ? VALUE_3 : VALUE_5;
    if (!main.moving && Math.hypot(main.tx - am.x, main.ty - am.y) > VALUE_32) {
      game.approach(am.c, 2);
    }
  }
  update() {
    this.walkToPending();
    this.paintNames();
  }
  walkToPending() {
    let pending = this.pending;
    if (!pending) {
      return;
    }
    let item = this.items.get(pending.id),
      main = this.ctx.scene.main;
    if (!item || !main || main.dead || performance.now() > pending.until) {
      this.pending = null;
      return;
    }
    let jump = this.ctx.game.jump;
    if (main.moving || (jump && jump.isFlying(main))) {
      return;
    }
    this.pending = null;
    let VALUE_32 = item.kind === "flag" ? VALUE_3 : VALUE_5;
    if (!(Math.hypot(main.tx - item.x, main.ty - item.y) > VALUE_32)) {
      if (item.kind === "flag") {
        this.api.capture(pending.id);
      } else {
        this.api.charm(pending.id);
      }
    }
  }
  teamOf(am) {
    let an = this.roster.get(am.name);
    if (an) {
      return an;
    }
    let VALUE_2 = this.team === TEAM_1 ? VALUE_22 : TEAM_1;
    return am.isSelf || this.mates.has(am.id) ? this.team : VALUE_2;
  }
  paintNames() {
    if (!this.inArena()) {
      return;
    }
    let scene = this.ctx.scene,
      target = scene.target,
      visible = scene.visible;
    for (let index = 0; index < visible.length; index++) {
      let aq = visible[index];
      if (aq.kind === kind) {
        aq.nameStyle = getNameStyle(this.teamOf(aq), !aq.isSelf && aq === target);
      }
    }
  }
  drawMarks() {
    let am = false;
    for (let item of this.items.values()) {
      if (item.mark) {
        am = true;
        break;
      }
    }
    if (!am || !this.sceneInfo) {
      return;
    }
    if (!this.mapSize) {
      this.loadMapSize();
      return;
    }
    let main = this.ctx.scene.main,
      ao = wt(
        this.mapSize.w,
        this.mapSize.h,
        this.sceneInfo.w,
        this.sceneInfo.h,
        main ? main.tx : 0,
        main ? main.ty : 0,
      );
    for (let item of this.items.values()) {
      if (!item.mark) {
        continue;
      }
      let ar = (item.x + 0.5) * VALUE_252 * ao.scaleX - ao.offX,
        as = (item.y + 0.5) * VALUE_252 * ao.scaleY - ao.offY,
        au = ar >= 0 && as >= 0 && ar <= VALUE_142 && as <= VALUE_124;
      item.mark.classList.toggle("hidden", !au);
      if (au) {
        d(item.mark, Math.round(ar), Math.round(as));
      }
    }
  }
  loadMapSize() {
    let pathName = this.sceneInfo.pathName;
    if (this.loadingPath === pathName || typeof Image != "function") {
      return;
    }
    this.loadingPath = pathName;
    let image = new Image();
    image.onload = () => {
      if (this.sceneInfo && this.sceneInfo.pathName === pathName) {
        this.mapSize = { w: image.naturalWidth, h: image.naturalHeight };
        this.drawMarks();
      }
    };
    image.onerror = () => {
      if (this.loadingPath === pathName) {
        this.loadingPath = "";
      }
    };
    af(image, "smallMap/" + pathName + ".jpg");
  }
};
var VALUE_62 = 6;
var VALUE_38 = 38;
var BtnView3 = class {
  constructor(am, an, api) {
    this.t = an;
    this.api = api;
    this.slots = new Map();
    this.inArena = false;
    this.dragging = 0;
    this.dcUntil = 0;
    this.hooked = false;
    let { win, body } = buildWin("panel-btn", "ar-bag", an("#跨服包裹"), () => this.close());
    this.win = win;
    this.left = d(f("div", "ar-label ar-orange ar-bag-col"), 14, 4);
    this.right = d(f("div", "ar-label ar-orange ar-bag-col"), 138, 22);
    this.grid = d(f("div", "ar-bag-slots"), 15, 100);
    this.views = [];
    for (let slot = VALUE_400; slot <= VALUE_429; slot++) {
      let slot2 = buildSlot("ar-bag-slot"),
        av = slot - VALUE_400;
      slot2.slot = slot;
      slot2.root.style.left = (av % VALUE_62) * VALUE_38 + "px";
      slot2.root.style.top = Math.floor(av / VALUE_62) * VALUE_38 + "px";
      this.bind(slot2);
      this.grid.append(slot2.root);
      this.views.push(slot2);
    }
    this.batchBtn = d(
      h("ar-btn", an("#批量存取"), () => api.batch()),
      36,
      340,
    );
    this.claimBtn = d(
      h("ar-btn", an("#领取收益"), () => api.claim()),
      135,
      340,
    );
    let labelElement = d(f("div", "ar-label ar-green ar-bag-note"), 14, 294);
    n(labelElement, an("KuafuLunjianBackpack#本包裹将与跨服战场连通1"));
    body.append(
      d(f("div", "ar-bag-bg"), 10, 2),
      this.left,
      this.right,
      this.grid,
      this.batchBtn,
      this.claimBtn,
      labelElement,
    );
    am.append(win);
    this.set({ line: 1, exp: 0, prestige: 0, copper: 0, zhenqi: 0, items: [] });
  }
  get visible() {
    return !this.win.classList.contains("hidden");
  }
  open() {
    this.hookStore();
    this.syncButtons();
    this.win.classList.remove("hidden");
    ac(this.win);
    this.api.refresh();
    if (!this.inArena) {
      this.api.bagOpen();
    }
    this.render();
  }
  close() {
    this.win.classList.add("hidden");
    this.tipHide();
    this.menuHide();
  }
  hookStore() {
    let am = this.api.items();
    if (!(this.hooked || !am || typeof am.onChange != "function")) {
      this.hooked = true;
      am.onChange((an) => {
        if (
          this.visible &&
          (an === "defs" || an === "cooldown" || (this.inArena && (an === "bag" || an === "self")))
        ) {
          this.render();
        }
      });
    }
  }
  kuafu() {
    return this.inArena || !!(this.api.inCross && this.api.inCross());
  }
  syncButtons() {
    let flag = !this.kuafu();
    buildOff(this.batchBtn, flag);
    buildOff(this.claimBtn, flag);
  }
  menuHide() {
    let am = this.api.items();
    if (am && am.menu) {
      am.menu.hide();
    }
  }
  instAt(slot) {
    if (this.inArena) {
      let an = this.api.items(),
        store = an && an.store;
      return (store && store.slots.get(VALUE_100 + slot - VALUE_400)) || null;
    }
    return this.slots.get(slot) || null;
  }
  use(slot) {
    let an = this.api.items(),
      ao = this.instAt(slot);
    if (!(!ao || !an)) {
      if (this.inArena) {
        if (an.actions) {
          an.actions.useOne(VALUE_100 + slot - VALUE_400);
        }
        return;
      }
      this.api.useCross(ao.id, slot);
    }
  }
  destroy(slot) {
    let an = this.api.items(),
      ao = this.instAt(slot),
      def = ao && an ? an.def(ao.id) : undefined;
    if (ao && def && an.actions) {
      an.actions.askDestroy(slot, { it: ao, def: def });
    }
  }
  press(slot, an, ao) {
    let ap = this.api.items(),
      aq = this.instAt(slot);
    if (!ap || !aq) {
      return;
    }
    this.tipHide();
    let now = Date.now();
    if (now < this.dcUntil) {
      this.menuHide();
      this.use(slot);
      return;
    }
    this.dcUntil = now + VALUE_500;
    let list = [];
    if (!NUMBERS.includes(aq.id)) {
      list.push({ label: t.USE, key: "USE", action: () => this.use(slot) });
    }
    list.push({ label: t.DESTROY, key: "DESTROY", action: () => this.destroy(slot) });
    if (ap.menu) {
      ap.menu.show(an, ao, list);
    }
  }
  tipHide() {
    let am = this.api.items();
    if (am && am.tooltip) {
      am.tooltip.hide();
    }
  }
  setArena(arena) {
    let inArena = this.inArena;
    this.inArena = !!arena;
    if (inArena && !this.inArena && this.visible) {
      this.close();
    }
    let ao = this.api.items();
    if (ao && ao.store && typeof ao.store.setCrossInBag == "function") {
      if (inArena && !this.inArena) {
        ao.store.setCross([]);
      }
      ao.store.setCrossInBag(this.inArena);
    }
    this.hookStore();
    this.syncButtons();
    this.win.classList.toggle("is-arena", this.inArena);
    if (this.inArena) {
      this.win.dataset.place = "center";
    } else {
      delete this.win.dataset.place;
    }
    this.render();
  }
  set(am) {
    let an = this.t;
    this.left.replaceChildren(f("div", "", an("#跨服战场：") + an("#战场") + am.line));
    this.right.replaceChildren();
    let list = [
        [an("#所获经验："), am.exp],
        [an("#所获声望："), am.prestige],
        [an("#所获铜币："), am.copper],
        [an("#所获真气："), am.zhenqi],
      ],
      ap = 0;
    for (let [first, second] of list) {
      if (second > 0) {
        (ap % 2 === 0 ? this.left : this.right).append(f("div", "", first + second));
        ap++;
      }
    }
    this.slots.clear();
    for (let item of am.items || []) {
      this.slots.set(item.slot, item);
    }
    let aq = this.api.items();
    if (aq && aq.store && typeof aq.store.setCross == "function") {
      aq.store.setCross(am.items);
    }
    if (this.dragging !== 0 && !this.slots.has(this.dragging)) {
      this.dragging = 0;
    }
    this.render();
  }
  render() {
    let am = this.api.items(),
      store = am && am.store && am.store.cooldowns ? am.store : null,
      now = Date.now();
    for (let view of this.views) {
      let aq = this.instAt(view.slot),
        def = aq && am ? am.def(aq.id) : undefined,
        cooldown = def && store ? store.cooldowns.get(aq.id) : undefined;
      buildFilled(
        view,
        def,
        def
          ? { count: aq.count, quality: aq.quality, bind: aq.bind, dur: aq.dur, durMax: aq.durMax }
          : null,
        {
          cooldownLeft: def && store ? store.cooldownLeft(aq.id, now) : 0,
          cooldownTotal: cooldown ? cooldown.total : 0,
        },
      );
      view.root.draggable = !!def && !this.kuafu();
    }
  }
  dropOn(slot, an) {
    if (this.kuafu() || slot === an) {
      return;
    }
    let ao = this.api.items();
    if (ut(slot)) {
      if (this.slots.has(slot)) {
        this.api.move(slot, VALUE_6, an);
      }
    } else {
      if (slot >= 100 && ao && ao.store && ao.store.slots.has(slot)) {
        this.api.move(slot, VALUE_6, an);
      }
    }
  }
  fetch(slot, slot2) {
    if (!this.kuafu() && this.slots.has(slot)) {
      this.api.move(slot, VALUE_2, slot2);
    }
  }
  bind(am) {
    let root = am.root,
      ao = () => this.api.items(),
      ap = (event) => {
        let ar = ao(),
          as = this.instAt(am.slot);
        if (ar && ar.tooltip && as) {
          ar.tooltip.show(
            as.id,
            () => ar.describe(this.instAt(am.slot) || as, "bag"),
            event.clientX,
            event.clientY,
            { anchor: root },
          );
        }
      };
    root.addEventListener("click", (event) => {
      let ar = ao();
      if (!this.kuafu()) {
        let as = ar && typeof ar.moving == "function" ? ar.moving() : 0;
        if (as !== 0) {
          ar.endMove();
          this.tipHide();
          this.dropOn(as, am.slot);
          return;
        }
        if (this.api.batchOn()) {
          if (this.slots.has(am.slot)) {
            this.tipHide();
            this.fetch(am.slot, 0);
          }
          return;
        }
      }
      if (this.instAt(am.slot)) {
        this.press(am.slot, event.clientX, event.clientY);
      }
    });
    root.addEventListener("pointerenter", (event) => {
      let ar = ao();
      if (event.pointerType !== "touch" && (!ar || !ar.drag || ar.drag.from === 0)) {
        ap(event);
      }
    });
    root.addEventListener("pointermove", (event) => {
      let ar = ao();
      if (ar && ar.tooltip) {
        ar.tooltip.move(event.clientX, event.clientY);
      }
    });
    root.addEventListener("pointerleave", () => this.tipHide());
    root.addEventListener("contextmenu", (event) => {
      event.preventDefault();
      if (event.pointerType === "touch") {
        ap(event);
      }
    });
    root.addEventListener("dragstart", (event) => {
      let ar = ao();
      if (this.kuafu() || !this.slots.has(am.slot) || !ar || !ar.drag) {
        event.preventDefault();
        return;
      }
      ar.drag.from = am.slot;
      this.dragging = am.slot;
      this.tipHide();
      if (event.dataTransfer) {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", "vlcm-item:" + am.slot);
      }
    });
    root.addEventListener("dragend", () => {
      let aq = ao();
      if (aq && aq.drag) {
        aq.drag.from = 0;
      }
      this.dragging = 0;
    });
    root.addEventListener("dragover", (event) => {
      let ar = ao();
      if (!this.kuafu() && ar && ar.drag && ar.drag.from !== 0) {
        event.preventDefault();
      }
    });
    root.addEventListener("drop", (event) => {
      event.preventDefault();
      let ar = ao(),
        from = ar && ar.drag ? ar.drag.from : 0;
      if (ar && ar.drag) {
        ar.drag.from = 0;
      }
      this.dragging = 0;
      if (from !== 0) {
        this.dropOn(from, am.slot);
      }
    });
  }
};
export { BtnView3, MarksView };
