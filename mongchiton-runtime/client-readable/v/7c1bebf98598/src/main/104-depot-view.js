import "./103-part.js";
import {
  a as PACKET46,
  b as PACKET47,
  c as VALUE_268,
  d as VALUE_346,
  e as VALUE_100017,
  f as VALUE_1999,
  g as VALUE_3013,
  h as VALUE_148,
  i as VALUE_269,
  j as VALUE_270,
  k as VALUE_348,
  m as VALUE_151,
  o as readRecord93,
} from "../items/depot-packets.js";
import { a as a97 } from "../core/feature-registry.js";
import { a as LABELS102 } from "../items/depot-expansion.js";
import { a as WindowView9 } from "../items/bag-window.js";
import { c as ag3, d as ag4 } from "../items/item-actions.js";
import { b as readRecord180, c as readRecord181 } from "../items/item-store.js";
import { g as agj, k as buildSlot2, l as buildFilled } from "../items/item-descriptions.js";
import { a as agG, b as agH, d as agJ } from "../ui-kit/item-icon.js";
import { I as aiH } from "../core/core-packets.js";
import { a as getUrl } from "../login/launcher-download.js";
import { f as getBox } from "../ui-kit/alert-dialog.js";
import { l as akO } from "../core/environment.js";
var VLCM_LAUNCHER_MOI_DA_DONG = "vlcm.launcherMoi.daDong";
var mlt = "0.6.0";
function glt(version, al2) {
  let al3 = String(version).split(".").map(Number),
    al4 = String(al2).split(".").map(Number);
  for (let index = 0; index < Math.max(al3.length, al4.length); index++) {
    let al6 = (al3[index] || 0) - (al4[index] || 0);
    if (al6) {
      return al6 > 0;
    }
  }
  return false;
}
function blt(win) {
  return !!(win.chrome && win.chrome.webview) && !win.__vlcmLauncherVer && !akO(win);
}
function klt(win) {
  try {
    return win.localStorage.getItem(VLCM_LAUNCHER_MOI_DA_DONG);
  } catch {
    return null;
  }
}
function ylt(win, version) {
  try {
    win.localStorage.setItem(VLCM_LAUNCHER_MOI_DA_DONG, version);
  } catch {}
}
function wlt(win, src) {
  let iframe = win.document.createElement("iframe");
  iframe.hidden = true;
  iframe.src = src;
  win.document.body.appendChild(iframe);
}
async function buildMoi(win = window, al2 = getBox) {
  if (!blt(win)) {
    return false;
  }
  let url = getUrl(win.location.hostname),
    version,
    src;
  try {
    let url2 = new URL("latest.json", url),
      response = await win.fetch(url2.href + "?ver=" + Math.floor(Date.now() / 1000)),
      json = response.ok ? await response.json() : {};
    version = json.version;
    let url3 = new URL(json.url || "http://x.invalid/", url2);
    src = url3.protocol === url2.protocol && url3.host === url2.host ? url3.href : "";
  } catch {
    return false;
  }
  return !version || !src || !glt(version, mlt) || klt(win) === version
    ? false
    : (al2({
        title: "Có Launcher mới",
        text: [
          "Đã có Launcher bản " + version + ", bản bạn đang dùng không tự lên được.",
          "Tải về, đóng launcher rồi mở tệp vừa tải. Từ bản đó launcher tự cập nhật.",
        ],
        modal: false,
        keys: false,
        cls: "lc-moi",
        buttons: [
          { label: "Tải về", cls: "lc-moi-tai", run: () => wlt(win, src) },
          { label: "Để sau", cls: "lc-moi-sau", cancel: true },
        ],
        onClose: () => ylt(win, version),
      }),
      true);
}
var VALUE_50667 = 50667;
var VALUE_50666 = 50666;
var VALUE_643 = 64;
var xlt = (bytes) => btoa(String.fromCharCode(...bytes));
var _lt = (al1) => Uint8Array.from(atob(al1), (al2) => al2.charCodeAt(0));
a97({
  name: "launcher",
  init(al1) {
    let webview = window.chrome && window.chrome.webview;
    if (window.__vlcmLauncher !== 1 || !webview) {
      return;
    }
    let { socket, bus, game } = al1,
      al6 = (al9) => {
        try {
          webview.postMessage(JSON.stringify(al9));
        } catch {}
      };
    socket.on(VALUE_50666, (al9) => {
      let left = al9.left;
      al6({ t: "tt", b: xlt(new Uint8Array(al9.view.buffer, al9.view.byteOffset + al9.p, left)) });
      al9.p = al9.end;
    });
    webview.addEventListener("message", (event) => {
      let data = event.data;
      if (data && data.t === "mogoi" && game.trochien) {
        game.trochien.open("Gói Trợ Chiến", true);
        return;
      }
      if (!data || typeof data != "object" || data.t !== "goi" || typeof data.b != "string") {
        return;
      }
      let alb;
      try {
        alb = _lt(data.b);
      } catch {
        return;
      }
      if (!(alb.length === 0 || alb.length > VALUE_643)) {
        socket.send(VALUE_50667, (writer) => alb.forEach((item) => writer.u8(item)));
      }
    });
    let al7 = false,
      al8 = false;
    bus.on("self:info", () => {
      al7 = false;
    });
    bus.on("scene:enter", () => {
      if (!al7) {
        al7 = true;
        socket.send(VALUE_50667, (writer) => writer.u8(0).u8(1));
        al6({ t: "vao" });
        if (!al8) {
          al8 = true;
          buildMoi();
        }
        if (window.__vlcmMoGoi === 1 && game.trochien) {
          window.__vlcmMoGoi = 0;
          game.trochien.open("Gói Trợ Chiến", true);
        }
      }
    });
  },
});
var VALUE_20006 = 2000;
function iy(dragging) {
  return dragging >= VALUE_100017 && dragging <= VALUE_1999;
}
var sy = class {
  constructor(socket, bus) {
    this.socket = socket;
    this.slots = new Map();
    this.listeners = [];
    this.clear();
    for (let [key, entry] of Object.entries(PACKET46)) {
      aiH[entry] = "S.Depot" + key;
    }
    for (let [key, entry] of Object.entries(PACKET47)) {
      aiH[entry] = "C.Depot" + key;
    }
    this.bindPackets();
    bus.on("self:info", () => this.reset());
    bus.on("net:state", ({ state }) => {
      if (state === "closed") {
        this.reset();
      }
    });
  }
  clear() {
    this.slots.clear();
    this.pages = 1;
    this.maxPages = 20;
    this.copper = 0;
    this.cost = { id: 0, count: 0 };
    this.mountSlots = 1;
    this.mountMax = 10;
    this.mountCost = { id: 0, count: 0 };
    this.mounts = [];
    this.bagMounts = [];
    this.asked = false;
    this.askedAt = -1 / 0;
    this.loaded = false;
  }
  reset() {
    this.clear();
    this.emit("state");
    this.emit("slots");
    this.emit("mounts");
  }
  onChange(al1) {
    this.listeners.push(al1);
  }
  emit(al1) {
    for (let listener of this.listeners) {
      listener(al1);
    }
  }
  bindPackets() {
    let socket = this.socket;
    socket.on(PACKET46.State, (reader) => {
      this.pages = Math.max(1, reader.u8());
      this.maxPages = Math.max(this.pages, reader.u8());
      this.copper = reader.f64();
      this.cost = { id: reader.i32(), count: reader.i32() };
      this.mountSlots = reader.u8();
      this.mountMax = Math.max(this.mountSlots, reader.u8());
      this.mountCost = { id: reader.i32(), count: reader.i32() };
      this.loaded = true;
      this.emit("state");
    });
    socket.on(PACKET46.List, (reader) => {
      if (reader.u8() & VALUE_151) {
        this.slots.clear();
      }
      for (let al3 = reader.u16(); al3 > 0 && !reader.bad; al3--) {
        let record = readRecord181(reader);
        if (!reader.bad) {
          this.slots.set(record.slot, record);
        }
      }
      readRecord180(reader, (al5) => this.slots.get(al5));
      this.emit("slots");
    });
    socket.on(PACKET46.Update, (reader) => {
      for (let al3 = reader.u16(); al3 > 0 && !reader.bad; al3--) {
        let record = readRecord181(reader);
        if (!reader.bad) {
          this.slots.set(record.slot, record);
        }
      }
      readRecord180(reader, (al5) => this.slots.get(al5));
      this.emit("slots");
    });
    socket.on(PACKET46.Remove, (reader) => {
      for (let al3 = reader.u16(); al3 > 0 && !reader.bad; al3--) {
        this.slots.delete(reader.i16());
      }
      this.emit("slots");
    });
    socket.on(PACKET46.Mounts, (reader) => {
      let mounts = [];
      for (let al5 = reader.u8(); al5 > 0 && !reader.bad; al5--) {
        mounts.push(readRecord93(reader));
      }
      let bagMounts = [];
      for (let al6 = reader.u8(); al6 > 0 && !reader.bad; al6--) {
        let record = readRecord93(reader);
        record.state = reader.u8();
        bagMounts.push(record);
      }
      if (!reader.bad) {
        this.mounts = mounts;
        this.bagMounts = bagMounts;
        this.emit("mounts");
      }
    });
  }
  pageStart(page) {
    return VALUE_100017 + page * VALUE_3013;
  }
  usedOnPage(page) {
    let al2 = this.pageStart(page),
      al3 = 0;
    for (let key of this.slots.keys()) {
      if (key >= al2 && key < al2 + VALUE_3013) {
        al3++;
      }
    }
    return al3;
  }
  request(askedAt = Date.now()) {
    if (!(this.loaded || askedAt - this.askedAt < VALUE_20006)) {
      if (this.socket.send(PACKET47.Open) !== false) {
        this.asked = true;
        this.askedAt = askedAt;
      }
    }
  }
  store(bytes, result = 0) {
    this.socket.send(PACKET47.Move, (writer) => writer.i16(bytes).u8(VALUE_346).i16(result));
  }
  fetch(slot, slot2 = 0) {
    this.socket.send(PACKET47.Move, (writer) => writer.i16(slot).u8(VALUE_268).i16(slot2));
  }
  arrange(slot, buffer) {
    if (slot !== buffer) {
      this.socket.send(PACKET47.Move, (writer) => writer.i16(slot).u8(VALUE_346).i16(buffer));
    }
  }
  sort() {
    this.socket.send(PACKET47.Sort);
  }
  expand() {
    this.socket.send(PACKET47.Expand);
  }
  saveCopper(al1) {
    this.socket.send(PACKET47.Copper, (writer) => writer.u8(VALUE_148).f64(al1));
  }
  takeCopper(al1) {
    this.socket.send(PACKET47.Copper, (writer) => writer.u8(VALUE_269).f64(al1));
  }
  saveMount(id) {
    this.socket.send(PACKET47.Mount, (writer) => writer.i32(id).u8(VALUE_348));
  }
  takeMount(selected) {
    this.socket.send(PACKET47.Mount, (writer) => writer.i32(selected).u8(VALUE_270));
  }
  expandMounts() {
    this.socket.send(PACKET47.MountExpand);
  }
  refreshMounts() {
    this.socket.send(PACKET47.MountList);
  }
};
var VALUE_613 = 6;
var VALUE_382 = 38;
var mC = "...";
function Elt(pages, page) {
  let list = [];
  if (pages <= 6) {
    for (let index = 0; index < pages; index++) {
      list.push(String(index + 1));
    }
  } else {
    if (page < 5) {
      for (let index = 0; index < 6; index++) {
        list.push(String(index + 1));
      }
    } else {
      list.push("1", "2", mC);
      let al6 = page !== 19 && page !== pages - 1 ? page - 1 : page - 2;
      for (let al7 = al6; al7 < al6 + 3; al7++) {
        list.push(String(al7 + 1));
      }
    }
  }
  return list;
}
var DepotView = class extends WindowView9 {
  constructor(al1, store, items, menu, act) {
    super(al1, {
      className: "it-depot dp-main",
      title: LABELS102["仓库"],
      onClose: () => this.afterClose(),
    });
    this.store = store;
    this.items = items;
    this.menu = menu;
    this.act = act;
    this.page = 0;
    this.dragging = 0;
    this.tabs = agG("div", "it-tabs dp-tabs");
    this.body.appendChild(this.tabs);
    this.body.appendChild(agG("div", "dp-bg"));
    this.countText = agG("div", "dp-tf dp-count", "0/30");
    this.body.appendChild(this.countText);
    let slotsElement = agG("div", "dp-slots");
    this.views = [];
    for (let index = 0; index < VALUE_3013; index++) {
      let slot = buildSlot2("dp-slot");
      slot.root.style.left = (index % VALUE_613) * VALUE_382 + "px";
      slot.root.style.top = Math.floor(index / VALUE_613) * VALUE_382 + "px";
      this.bind(slot);
      slotsElement.appendChild(slot.root);
      this.views.push(slot);
    }
    this.body.appendChild(slotsElement);
    this.body.appendChild(
      agH("it-btn dp-sort", LABELS102["DepotPanel#整理仓库"], "", () => this.sort()),
    );
    this.batchBtn = agH("it-btn dp-batch", LABELS102["DepotPanel#批量存取"], "", () =>
      act.onBatch(),
    );
    this.body.appendChild(this.batchBtn);
    this.body.appendChild(
      agH("it-btn2 dp-ride", LABELS102["DepotPanel#坐骑仓库"], "", () => act.onRide()),
    );
    this.body.appendChild(
      agH("it-btn2 dp-save", LABELS102["DepotPanel#存钱"], "", () => act.onSave()),
    );
    let takeBoxElement = agG("div", "dp-take-box"),
      btnElement = agG("span", "it-btn dp-take-ghost", LABELS102["DepotPanel#批量存取"]);
    takeBoxElement.appendChild(btnElement);
    takeBoxElement.appendChild(
      agH("it-btn2 dp-take", LABELS102["DepotPanel#取钱"], "", () => act.onTake()),
    );
    this.body.appendChild(takeBoxElement);
    this.body.appendChild(
      agG("div", "dp-tf dp-glow dp-money-label", LABELS102["DepotPanel#仓库中铜钱"]),
    );
    this.body.appendChild(agG("div", "dp-money-icon"));
    this.moneyText = agG("div", "dp-tf dp-money", "0");
    this.body.appendChild(this.moneyText);
    this.body.appendChild(
      agG("div", "dp-tf dp-glow dp-hint", LABELS102["DepotPanel#批量存取按钮可让存取更加简便"]),
    );
    this.sortAt = 0;
    store.onChange((alb) => {
      if (this.visible) {
        if (alb === "slots") {
          this.renderSlots();
          items.tooltip.refresh();
        } else {
          if (alb === "state") {
            this.render();
          }
        }
      }
    });
    items.onChange((alb) => {
      if (this.visible && (alb === "defs" || alb === "self")) {
        this.renderSlots();
      }
    });
  }
  open() {
    this.page = 0;
    this.store.request();
    super.open();
    this.render();
  }
  afterClose() {
    this.items.tooltip.hide();
    this.menu.hide();
    this.act.onClose();
  }
  sort() {
    let now = Date.now();
    if (now - this.sortAt >= 3000) {
      this.sortAt = now;
      this.store.sort();
    }
  }
  render() {
    this.renderTabs();
    this.renderSlots();
    this.moneyText.textContent = String(Math.floor(this.store.copper));
  }
  renderTabs() {
    let pages = this.store.pages;
    if (this.page >= pages) {
      this.page = pages - 1;
    }
    agJ(this.tabs);
    for (let textContent of Elt(pages, this.page)) {
      let page = Number(textContent) - 1,
        al4 = agH("it-tab" + (page === this.page ? " is-down" : ""), textContent, "", () => {
          if (textContent !== mC) {
            this.page = page;
            this.renderTabs();
            this.renderSlots();
          }
        });
      if (textContent !== mC) {
        al4.addEventListener("dragover", (event) => {
          if (this.items.drag.from !== 0 && this.page !== page) {
            event.preventDefault();
            this.page = page;
            this.renderTabs();
            this.renderSlots();
          }
        });
      }
      this.tabs.appendChild(al4);
    }
    if (pages < this.store.maxPages) {
      this.tabs.appendChild(
        agH("it-tab", LABELS102["AnqiActivation#激活开启"], "", () => this.act.onExpand()),
      );
    }
  }
  renderSlots() {
    let { store, items } = this,
      al3 = store.pageStart(this.page),
      al4 = 0;
    for (let index = 0; index < this.views.length; index++) {
      let view = this.views[index];
      view.slot = al3 + index;
      let slot = store.slots.get(view.slot) || null,
        def = slot ? items.def(slot.id) : undefined;
      if (slot) {
        al4++;
      }
      buildFilled(view, def, slot, {
        unfit: !!def && !agj(def, items.store.level, items.store.sex, items.store.party),
      });
    }
    this.countText.textContent = al4 + "/" + VALUE_3013;
  }
  menuEntries(slot) {
    let { store, items, act } = this,
      slot2 = store.slots.get(slot),
      def = slot2 ? items.def(slot2.id) : undefined;
    if (!slot2 || !def) {
      return [];
    }
    let actions = items.actions;
    return ag4(
      ag3(def),
      {
        USE: () => {},
        USE2: () => {},
        MOVE: () => act.startMove(slot),
        SPLIT: () => actions.askSplit(slot, slot2),
        DESTROY: () => actions.askDestroy(slot, { it: slot2, def: def }),
      },
      [],
      () => {},
    );
  }
  dropOn(bytes, buffer) {
    if (iy(bytes)) {
      if (this.store.slots.has(bytes)) {
        this.store.arrange(bytes, buffer);
      }
    } else {
      if (bytes >= 100 && this.items.store.slots.has(bytes)) {
        this.store.store(bytes, buffer);
      }
    }
  }
  bind(al1) {
    let root = al1.root,
      { store, items, act } = this,
      tooltip = items.tooltip,
      al7 = (event) => {
        let slot = store.slots.get(al1.slot);
        if (slot) {
          tooltip.show(
            slot.id,
            () => items.describe(store.slots.get(al1.slot) || slot, "bag"),
            event.clientX,
            event.clientY,
            { anchor: root, compare: items.compareFor ? items.compareFor(slot) : null },
          );
        }
      },
      al8 = () => (typeof items.moving == "function" ? items.moving() : 0);
    root.addEventListener("click", (event) => {
      let ala = act.moving();
      if (ala !== 0) {
        act.endMove();
        tooltip.hide();
        this.dropOn(ala, al1.slot);
        return;
      }
      let alb = al8();
      if (alb !== 0) {
        items.endMove();
        tooltip.hide();
        this.dropOn(alb, al1.slot);
        return;
      }
      if (act.mode() === "batch") {
        if (store.slots.has(al1.slot)) {
          tooltip.hide();
          store.fetch(al1.slot, 0);
        }
        return;
      }
      if (act.mode() === "" && store.slots.has(al1.slot)) {
        tooltip.hide();
        this.menu.show(event.clientX, event.clientY, this.menuEntries(al1.slot));
      }
    });
    root.addEventListener("contextmenu", (event) => {
      event.preventDefault();
      if (event.pointerType === "touch") {
        this.menu.hide();
        al7(event);
        return;
      }
      if (!(act.mode() !== "" || al8() !== 0)) {
        tooltip.hide();
        this.menu.show(event.clientX, event.clientY, this.menuEntries(al1.slot));
      }
    });
    root.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "touch" && items.drag.from === 0 && !this.menu.visible) {
        al7(event);
      }
    });
    root.addEventListener("pointermove", (event) => tooltip.move(event.clientX, event.clientY));
    root.addEventListener("pointerleave", () => tooltip.hide());
    root.addEventListener("dragstart", (event) => {
      if (!store.slots.has(al1.slot)) {
        event.preventDefault();
        return;
      }
      items.drag.from = al1.slot;
      this.dragging = al1.slot;
      tooltip.hide();
      this.menu.hide();
      if (event.dataTransfer) {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", "vlcm-item:" + al1.slot);
      }
    });
    root.addEventListener("dragend", () => {
      items.drag.from = 0;
      this.dragging = 0;
    });
    root.addEventListener("dragover", (event) => {
      if (items.drag.from !== 0) {
        event.preventDefault();
      }
    });
    root.addEventListener("drop", (event) => {
      event.preventDefault();
      let from = items.drag.from;
      items.drag.from = 0;
      if (from !== 0 && from !== al1.slot) {
        this.dropOn(from, al1.slot);
      }
    });
  }
};
export { DepotView, iy, sy };
