import "./104-depot-view.js";
import {
  a as ms,
  b as mt,
  c as kind1,
  d as KIND_1,
  e as readRecord13,
  i as WindowView5,
} from "../character/combat-power-window.js";
import { l as VALUE_149, n as VALUE_827 } from "../items/depot-packets.js";
import { a as a97 } from "../core/feature-registry.js";
import { a as LABELS102, b as CopperView, d as PromptWideView } from "../items/depot-expansion.js";
import { a as WindowView9 } from "../items/bag-window.js";
import { a as LABELS108 } from "../character/attribute-details.js";
import { a as MenuView2 } from "../items/item-menu.js";
import { b as buildFit2 } from "../ui-kit/text-fit.js";
import { a as iconPath2 } from "../ui-kit/item-icon-url.js";
import { a as agG, b as agH, c as agI, d as agJ } from "../ui-kit/item-icon.js";
import { h as aiC, i as aiD } from "../core/hotkeys-and-open-events.js";
import { I as aiH } from "../core/core-packets.js";
import { V as Scroll } from "../ui-kit/art-loader.js";
import { s as buildMwBack } from "../ui-kit/window-placement.js";
import { DepotView, iy, sy } from "./104-depot-view.js";
var VALUE_21 = 21;
var height5 = 122;
var LABELS48 = ["#ffffff", "#ffffff", "#1e90ff", "#00ff00", "#9933fa", "#ff9912", "#ff9912"];
function r$(quality) {
  return LABELS48[quality] || LABELS48[0];
}
var DepotView2 = class extends WindowView9 {
  constructor(al1, store, act) {
    super(al1, {
      className: "it-depot dp-ride-win",
      title: LABELS102["坐骑仓库"],
      onClose: () => this.afterClose(),
    });
    this.store = store;
    this.act = act;
    this.selected = 0;
    this.selectedRow = 0;
    this.body.appendChild(agG("div", "dp-ride-bg"));
    this.body.appendChild(
      agG("div", "dp-tf dp-glow dp-ride-count-label", LABELS102["RideDepotPanel#坐骑数量"]),
    );
    this.countText = agG("div", "dp-tf dp-ride-count", "0/1");
    this.body.appendChild(this.countText);
    this.list = agG("div", "dp-ride-list");
    this.body.appendChild(this.list);
    this.body.appendChild(
      agH("it-btn2 dp-ride-depot", LABELS102["RideDepotPanel#物品仓库"], "", () => act.onDepot()),
    );
    this.body.appendChild(
      agH("it-btn2 dp-ride-bag", LABELS102["RideDepotPanel#随身坐骑列表"], "", () =>
        this.showBagList(),
      ),
    );
    this.lookBtn = agH("it-btn2 dp-ride-look", LABELS102["查看"], "", () => {
      let mount = this.store.mounts.find((mount) => mount.id === this.selected);
      if (mount) {
        act.onLook(mount);
      }
    });
    this.getBtn = agH("it-btn2 dp-ride-get", LABELS102["取出"], "", () => {
      if (this.selected > 0) {
        this.store.takeMount(this.selected);
      }
    });
    this.body.appendChild(this.lookBtn);
    this.body.appendChild(this.getBtn);
    this.bag = new Bag(this.root, store, {
      onLook: (al4) => act.onLook(al4),
      onSave: (id) => store.saveMount(id),
    });
    store.onChange((al4) => {
      if (this.visible && (al4 === "mounts" || al4 === "state")) {
        this.render();
        if (this.bag.visible) {
          this.bag.render();
        }
      }
    });
  }
  open() {
    this.store.request();
    super.open();
    this.selectedRow = 0;
    this.render();
  }
  afterClose() {
    this.bag.hide();
    this.act.onClose();
  }
  showBagList() {
    this.store.refreshMounts();
    this.bag.show();
  }
  rows() {
    let store = this.store,
      al2 = store.mounts.map((mount) => ({ id: mount.id, mount: mount }));
    for (let mountCount = store.mounts.length; mountCount < store.mountSlots; mountCount++) {
      al2.push({ id: 0, mount: null });
    }
    if (store.mountSlots < store.mountMax) {
      al2.push({ id: -1, mount: null });
    }
    return al2;
  }
  render() {
    let store = this.store,
      al2 = this.rows();
    if (this.selectedRow >= al2.length) {
      this.selectedRow = 0;
    }
    agJ(this.list);
    al2.forEach((item, index) => {
      let al7 = agG("div", "dp-ride-row" + (index === this.selectedRow ? " is-on" : ""));
      if (item.mount) {
        let color = r$(item.mount.quality),
          fit = buildFit2(agG("span", "dp-tf dp-glow dp-ride-name"), item.mount.name, {
            w: 95,
            h: 20,
          }),
          tfElement = agG(
            "span",
            "dp-tf dp-glow dp-ride-level",
            item.mount.grade + LABELS102["级"],
          );
        fit.style.color = color;
        tfElement.style.color = color;
        al7.appendChild(fit);
        al7.appendChild(tfElement);
      } else {
        al7.appendChild(
          agG(
            "span",
            "dp-tf dp-glow dp-ride-empty" + (item.id === -1 ? " dp-ride-new" : ""),
            item.id === -1
              ? LABELS102["RideDepotListRender#1"]
              : LABELS102["RideDepotListRender#0"],
          ),
        );
      }
      al7.addEventListener("click", () => {
        this.selectedRow = index;
        this.render();
        if (item.id === -1) {
          this.act.onExpand();
        }
      });
      this.list.appendChild(al7);
    });
    let al3 = al2[this.selectedRow];
    this.selected = al3 ? al3.id : 0;
    let al4 = this.selected > 0;
    this.lookBtn.disabled = !al4;
    this.getBtn.disabled = !al4;
    this.countText.textContent = store.mounts.length + "/" + store.mountSlots;
  }
};
var Bag = class {
  constructor(root, store, al3) {
    this.store = store;
    this.visible = false;
    this.selectedRow = 0;
    this.root = agG("div", "it-prompt it-prompt-wide dp-ride-bagpanel hidden");
    let promptHeadElement = agG("div", "it-prompt-head it-skin");
    promptHeadElement.appendChild(agG("span", "it-prompt-title", LABELS102["随身坐骑"]));
    promptHeadElement.appendChild(agH("it-close", "Đóng", "", () => this.hide()));
    this.root.appendChild(promptHeadElement);
    let parent = agG("div", "it-prompt-body it-skin"),
      viewport = agG("div", "dp-bag-view");
    this.list = agG("div", "dp-bag-list");
    viewport.appendChild(this.list);
    parent.appendChild(viewport);
    this.scroll = new Scroll({
      parent: parent,
      viewport: viewport,
      content: this.list,
      x: 140,
      y: 0,
      height: height5,
    });
    let al7 = () => store.bagMounts[this.selectedRow];
    this.lookBtn = agH("it-btn2 dp-bag-look", LABELS102["查看"], "", () => {
      let al8 = al7();
      if (al8) {
        al3.onLook(al8);
      }
    });
    this.saveBtn = agH("it-btn2 dp-bag-save", LABELS102["RideListPanel#存入"], "", () => {
      let al8 = al7();
      if (al8) {
        al3.onSave(al8.id);
      }
    });
    parent.appendChild(this.lookBtn);
    parent.appendChild(this.saveBtn);
    parent.appendChild(agH("it-btn2 dp-bag-cancel", LABELS102["取消"], "", () => this.hide()));
    this.root.appendChild(parent);
    root.appendChild(this.root);
  }
  show() {
    this.visible = true;
    this.selectedRow = 0;
    agI(this.root, false);
    this.render();
  }
  hide() {
    if (this.visible) {
      this.visible = false;
      agI(this.root, true);
    }
  }
  render() {
    let bagMounts = this.store.bagMounts;
    if (this.selectedRow >= bagMounts.length) {
      this.selectedRow = 0;
    }
    agJ(this.list);
    bagMounts.forEach((bagMount, index) => {
      let al5 = agG("div", "dp-ride-row" + (index === this.selectedRow ? " is-on" : "")),
        color = r$(bagMount.quality);
      if (bagMount.state === VALUE_149) {
        al5.appendChild(agG("span", "dp-bag-state"));
      }
      let fit = buildFit2(agG("span", "dp-tf dp-glow dp-bag-name"), bagMount.name, {
          w: 80,
          h: 20,
        }),
        tfElement = agG("span", "dp-tf dp-glow dp-bag-level", String(bagMount.grade));
      fit.style.color = color;
      tfElement.style.color = color;
      al5.appendChild(fit);
      al5.appendChild(tfElement);
      al5.addEventListener("click", () => {
        this.selectedRow = index;
        this.render();
      });
      this.list.appendChild(al5);
    });
    this.scroll.update(bagMounts.length * VALUE_21, true);
    let disabled = bagMounts.length === 0;
    this.lookBtn.disabled = disabled;
    this.saveBtn.disabled = disabled;
  }
};
a97({
  name: "depot",
  init(al1) {
    let items = al1.game.items;
    if (!items || !items.bag || !items.store) {
      return;
    }
    al1.addStyle("css/vscroll.css");
    al1.addStyle("css/depot.css");
    let store = new sy(al1.socket, al1.bus),
      menu = new MenuView2(al1.ui),
      copperPrompt = new CopperView(al1.ui),
      expandPrompt = new PromptWideView(al1.ui, {
        onBuy: (itemId) => al1.bus.emit("mall:quote", { itemId: itemId }),
      }),
      emitNotice = (text) => al1.bus.emit("notice", { type: 1, text: text }),
      text = "",
      slot = 0,
      owner = "depot";
    function pickBag(bytes) {
      return text === "batch" ? (store.store(bytes, 0), true) : false;
    }
    function buildModeBatch(alm, slot2 = 0) {
      text = alm;
      slot = alm === "move" ? slot2 : 0;
      al1.ui.classList.toggle("dp-mode-batch", text === "batch");
      al1.ui.classList.toggle("dp-mode-move", text === "move");
      let slot3 = slot !== 0 ? store.slots.get(slot) : null,
        alp = slot3 ? items.def(slot3.id) : undefined,
        alq = alp ? iconPath2(alp.icon) : "";
      al1.ui.style.setProperty("--dp-move-cursor", alq ? 'url("' + alq + '") 17 17' : "auto");
    }
    function ald(alm, slot2 = 0) {
      if (!(text === alm && slot === slot2)) {
        if (alm !== "") {
          items.picker.acquire(owner, pickBag, () => buildModeBatch(""));
        } else {
          items.picker.release(owner);
        }
        buildModeBatch(alm, slot2);
      }
    }
    function ale() {
      return al1.game.self !== null && al1.game.loading
        ? (emitNotice("Đang tải, mở lại sau"), false)
        : al1.game.self !== null;
    }
    let depotView = new DepotView(al1.ui, store, items, menu, {
        mode: () => text,
        moving: () => slot,
        startMove: (slot) => ald("move", slot),
        endMove: () => ald(""),
        onBatch: () =>
          text !== "batch" && al1.game.jump && al1.game.jump.state && al1.game.jump.state.mode
            ? undefined
            : ald(text === "batch" ? "" : "batch"),
        onRide: () => openRide(),
        onSave: () =>
          copperPrompt.open({
            take: false,
            total: items.copper(),
            onOk: (alm) => store.saveCopper(alm),
          }),
        onTake: () =>
          copperPrompt.open({
            take: true,
            total: store.copper,
            onOk: (alm) => store.takeCopper(alm),
          }),
        onExpand: () => {
          let cost = store.cost;
          if (!(cost.id <= 0)) {
            expandPrompt.open({
              ride: false,
              index: store.pages + 1,
              itemId: cost.id,
              def: items.def(cost.id),
              need: cost.count,
              have: items.store.countOf(cost.id),
              onOk: () => store.expand(),
            });
          }
        },
        onClose: () => {
          ald("");
          copperPrompt.hide();
          if (!ride.visible) {
            expandPrompt.hide();
          }
        },
      }),
      ride = new DepotView2(al1.ui, store, {
        onDepot: () => open(),
        onLook: (mount) => {
          let record = { mount: mount, handled: false };
          al1.bus.emit("depot:mount-look", record);
          if (!record.handled) {
            emitNotice("Hệ thống chưa hỗ trợ tính năng này!");
          }
        },
        onExpand: () => {
          let mountCost = store.mountCost;
          if (!(mountCost.id <= 0 || store.mountSlots >= store.mountMax)) {
            expandPrompt.open({
              ride: true,
              index: store.mountSlots + 1,
              itemId: mountCost.id,
              def: items.def(mountCost.id),
              need: mountCost.count,
              have: items.store.countOf(mountCost.id),
              onOk: () => store.expandMounts(),
            });
          }
        },
        onClose: () => {
          if (!depotView.visible) {
            expandPrompt.hide();
          }
        },
      }),
      text2 = "";
    function ali(alm) {
      return store.loaded ? false : ((text2 = alm), store.request(), true);
    }
    store.onChange((alm) => {
      if (alm === "state" && store.loaded && text2) {
        let aln = text2;
        text2 = "";
        if (aln === "depot") {
          open();
        } else {
          openRide();
        }
      }
    });
    function open() {
      if (!(!ale() || ali("depot"))) {
        if (ride.visible) {
          ride.close();
        }
        items.bag.open();
        depotView.open();
      }
    }
    function openRide() {
      if (!(!ale() || ali("ride"))) {
        if (depotView.visible) {
          depotView.close();
        }
        ride.open();
      }
    }
    items.bag.root.addEventListener(
      "drop",
      (event) => {
        let dragging = depotView.dragging;
        if (!iy(dragging)) {
          return;
        }
        event.preventDefault();
        event.stopPropagation();
        items.drag.from = 0;
        depotView.dragging = 0;
        let bagView = items.bag.bagViews.find(
          (bagView) => bagView.root === event.target || bagView.root.contains(event.target),
        );
        if (bagView && store.slots.has(dragging)) {
          store.fetch(dragging, bagView.slot);
        }
      },
      true,
    );
    items.bag.root.addEventListener(
      "click",
      (event) => {
        if (text !== "move" || slot === 0) {
          return;
        }
        let bagView = items.bag.bagViews.find(
          (bagView) => bagView.root === event.target || bagView.root.contains(event.target),
        );
        if (!bagView) {
          return;
        }
        event.stopPropagation();
        let slot2 = slot;
        ald("");
        if (store.slots.has(slot2)) {
          store.fetch(slot2, bagView.slot);
        }
      },
      true,
    );
    store.onChange((alm) => {
      if (alm === "slots" && text === "move" && !store.slots.has(slot)) {
        ald("");
      }
    });
    al1.bus.on("npc:function", (payload) => {
      if (payload && payload.func === VALUE_827 && al1.game.self !== null) {
        payload.handled = true;
        open();
      }
    });
    al1.bus.on("depot:open", () => open());
    let all = () => {
      text2 = "";
      menu.hide();
      copperPrompt.hide();
      expandPrompt.hide();
      depotView.close();
      ride.close();
      ald("");
    };
    al1.bus.on("scene:enter", all);
    al1.bus.on("self:info", all);
    al1.bus.on("net:state", ({ state }) => {
      if (state === "closed") {
        all();
      }
    });
    if (typeof window < "u" && typeof window.addEventListener == "function") {
      window.addEventListener(
        "keydown",
        (event) => {
          if (!(event.key !== "Escape" && event.code !== "Escape")) {
            if (menu.visible) {
              menu.hide();
            } else {
              if (copperPrompt.visible) {
                copperPrompt.hide();
              } else {
                if (expandPrompt.visible) {
                  expandPrompt.hide();
                } else {
                  return;
                }
              }
            }
            event.stopImmediatePropagation();
            event.preventDefault();
          }
        },
        true,
      );
    }
    if (typeof document < "u" && typeof document.addEventListener == "function") {
      document.addEventListener(
        "pointerdown",
        (event) => {
          if (text !== "" && event.target && event.target.tagName === "CANVAS") {
            ald("");
          }
        },
        true,
      );
    }
    al1.game.depot = {
      store: store,
      window: depotView,
      ride: ride,
      copperPrompt: copperPrompt,
      expandPrompt: expandPrompt,
      open: open,
      openRide: openRide,
      mode: () => text,
    };
  },
});
var VALUE_550 = 550;
a97({
  name: "power",
  init(al1) {
    let { bus, socket } = al1;
    al1.addStyle("css/vscroll.css");
    al1.addStyle("css/power.css");
    aiH[ms.Info] = "C.PowerInfo";
    aiH[mt.Info] = "S.PowerInfo";
    let al4 = () => (al1.game.self ? al1.game.self.id : 0),
      id = 0,
      kind = KIND_1,
      now = 0,
      timer = 0,
      timer2 = 0,
      itemName = (alk) => {
        let items = al1.game.items,
          alm = items && items.def ? items.def(alk) : undefined;
        return alm && alm.name ? alm.name : "";
      },
      windowView = new WindowView5(al1.ui, {
        itemName: itemName,
        onClose: () => {
          id = 0;
        },
      }),
      list = [],
      map = new Map();
    function sendInfo() {
      if (timer || list.length === 0) {
        return;
      }
      let alk = VALUE_550 - (Date.now() - now);
      if (alk > 0) {
        timer = setTimeout(() => {
          timer = 0;
          sendInfo();
        }, alk);
        return;
      }
      let all = list.shift();
      now = Date.now();
      socket.send(ms.Info, (writer) => writer.i32(all.id).u8(all.kind));
      sendInfo();
    }
    function alf(alk) {
      if (!list.some((item) => item.id === alk.id && item.kind === alk.kind)) {
        list.push(alk);
      }
      sendInfo();
    }
    function open(id2, kind12 = KIND_1) {
      let alm = Math.trunc(Number(id2));
      if (!(!(alm > 0) || !al1.game.self)) {
        id = alm;
        kind = kind12 === kind1 ? kind1 : KIND_1;
        for (let aln = list.length - 1; aln >= 0; aln--) {
          if (list[aln].win) {
            list.splice(aln, 1);
          }
        }
        alf({ id: id, kind: kind, win: true });
      }
    }
    function fetch(alk, all) {
      let id = Math.trunc(Number(alk));
      if (!(id > 0) || typeof all != "function") {
        return;
      }
      let aln = map.get(id) || [];
      aln.push(all);
      map.set(id, aln);
      alf({ id: id, kind: KIND_1 });
    }
    function ali() {
      clearTimeout(timer2);
      timer2 = setTimeout(() => {
        timer2 = 0;
        if (id === 0 && al4() > 0 && !aiC()) {
          alf({ id: al4(), kind: KIND_1 });
        }
      }, 300);
    }
    socket.on(mt.Info, (reader) => {
      let info = readRecord13(reader);
      if (!reader.bad && info.id === al4()) {
        bus.emit("power:self", { total: info.total });
      }
      let alm = reader.bad ? null : map.get(info.id);
      if (alm) {
        map.delete(info.id);
        for (let aln of alm) {
          aln(info);
        }
      }
      if (!(reader.bad || info.id !== id || (!windowView.visible && aiD()))) {
        if (!windowView.visible || buildMwBack(windowView.root)) {
          windowView.open();
        }
        windowView.setInfo(info);
        bus.emit("power:info", { info: info });
      }
    });
    bus.on("hud:button", (payload) => {
      if (payload && payload.name === "zhandouli") {
        payload.handled = true;
        open(al4(), KIND_1);
      }
    });
    bus.on("social:name-menu", (payload) => {
      if (!(
        !payload ||
        payload.source !== "rank" ||
        !(payload.id > 0) ||
        !Array.isArray(payload.items)
      )) {
        payload.items.push({ label: LABELS108["查看战斗力"], run: () => open(payload.id, kind1) });
      }
    });
    bus.on("power:open", (payload) =>
      open(payload && payload.id, payload && payload.rank ? kind1 : KIND_1),
    );
    bus.on("power:peek", ali);
    if (al1.game.items && al1.game.items.onChange) {
      al1.game.items.onChange((alk) => {
        if (alk === "defs") {
          windowView.refreshNames();
        }
      });
    }
    let alj = () => {
      clearTimeout(timer);
      timer = 0;
      list.length = 0;
      map.clear();
      clearTimeout(timer2);
      timer2 = 0;
      windowView.close();
      id = 0;
    };
    bus.on("self:info", alj);
    bus.on("net:state", ({ state }) => {
      if (state === "closed") {
        alj();
      }
    });
    al1.game.power = { open: open, fetch: fetch, window: windowView, id: () => id };
  },
});
