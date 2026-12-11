import { a as WindowView } from "../items/bag-window.js";
import { a as buildMwCompact } from "../ui-kit/window-bands.js";
import { b as buildFit } from "../ui-kit/text-fit.js";
import { b as readRecord, c as readRecord2 } from "../items/item-store.js";
import { a as LABELS4, k as buildSlot, l as buildFilled } from "../items/item-descriptions.js";
import { a as F, b as J, c, d as K, e as buildNoicon } from "../ui-kit/item-icon.js";
import { V as Scroll } from "../ui-kit/art-loader.js";
import { t as getTouch, v as W } from "../ui-kit/window-placement.js";
import { x as getSrc } from "../core/environment.js";
var PACKET = Object.freeze({
    Invite: 871,
    Open: 872,
    Items: 873,
    Money: 874,
    Mount: 875,
    Lock: 876,
    Result: 877,
  }),
  NUMBERS = Object.freeze({
    Request: 1,
    Answer: 2,
    Cancel: 3,
    AddItem: 4,
    RemoveItem: 5,
    Money: 6,
    AddMount: 7,
    RemoveMount: 8,
    Lock: 9,
    Confirm: 10,
  }),
  VALUE_1 = 1,
  VALUE_2 = 2,
  VALUE_5 = 5,
  LABELS = ["#ffffff", "#ffffff", "#1e90ff", "#00ff00", "#9933fa", "#ff9912", "#ff9912"],
  VALUE_21 = 21,
  height = 122,
  LABELS2 = Object.freeze({ look: "Xem tin", list: "Thú cưỡi", put: "Đặt lên", cancel: "Hủy" });
function getColor(quality) {
  return LABELS[quality] || LABELS[0];
}
var OtherRide = class {
    constructor(a1, a2) {
      this.root = F("div", "tr-ride tr-ride-" + a1 + " hidden");
      this.icon = F("div", "tr-ride-icon");
      this.name = F("div", "tr-ride-name");
      this.lookBtn = J("it-btn tr-ride-look", LABELS2.look, "", () => {
        if (this.mount) {
          a2.onLook(this.mount);
        }
      });
      this.root.append(this.icon, this.name, this.lookBtn);
      this.mount = null;
      if (a2.onRemove) {
        this.root.classList.add("is-own");
        this.root.addEventListener("click", (event) => {
          if (this.mount && event.target !== this.lookBtn) {
            a2.onRemove(this.mount);
          }
        });
      }
    }
    set(mount) {
      this.mount = mount;
      c(this.root, !mount);
      if (!mount) {
        buildNoicon(this.icon, "");
        this.name.textContent = "";
        return;
      }
      buildNoicon(
        this.icon,
        mount.icon > 0 ? getSrc("/res/data/ico_jpg/icon_" + mount.icon + ".jpg") : "",
      );
      buildFit(this.name, mount.name, { w: 80, h: 20, top: -6 });
      this.name.style.color = getColor(mount.quality);
    }
  },
  RideList = class {
    constructor(body, act) {
      this.act = act;
      this.visible = false;
      this.selectedRow = 0;
      this.root = F("div", "it-prompt it-prompt-wide tr-ride-list hidden");
      let promptHeadElement = F("div", "it-prompt-head it-skin");
      promptHeadElement.appendChild(F("span", "it-prompt-title", LABELS2.list));
      promptHeadElement.appendChild(J("it-close", "Đóng", "", () => this.hide()));
      this.root.appendChild(promptHeadElement);
      let parent = F("div", "it-prompt-body it-skin"),
        viewport = F("div", "tr-ride-view");
      this.list = F("div", "tr-ride-rows");
      viewport.appendChild(this.list);
      parent.appendChild(viewport);
      this.scroll = new Scroll({
        parent: parent,
        viewport: viewport,
        content: this.list,
        x: 140,
        y: 0,
        height: height,
      });
      let a6 = () => this.act.mounts()[this.selectedRow];
      this.lookBtn = J("it-btn2 tr-ride-list-look", LABELS2.look, "", () => {
        let a7 = a6();
        if (a7) {
          act.onLook(a7.id);
        }
      });
      this.putBtn = J("it-btn2 tr-ride-list-put", LABELS2.put, "", () => {
        let a7 = a6();
        if (a7) {
          act.onPut(a7.id);
        }
      });
      parent.append(
        this.lookBtn,
        this.putBtn,
        J("it-btn2 tr-ride-list-cancel", LABELS2.cancel, "", () => this.hide()),
      );
      this.root.appendChild(parent);
      body.appendChild(this.root);
    }
    show() {
      this.visible = true;
      this.selectedRow = 0;
      c(this.root, false);
      this.render();
    }
    hide() {
      if (this.visible) {
        this.visible = false;
        c(this.root, true);
      }
    }
    render() {
      let a1 = this.act.mounts();
      if (this.selectedRow >= a1.length) {
        this.selectedRow = 0;
      }
      K(this.list);
      a1.forEach((item, index) => {
        let a5 = F("div", "tr-ride-row" + (index === this.selectedRow ? " is-on" : "")),
          color = getColor(item.quality),
          rideRowNameElement = buildFit(F("span", "tr-ride-row-name"), item.name, { w: 80, h: 20 }),
          rideRowLevelElement = F("span", "tr-ride-row-level", String(item.grade));
        rideRowNameElement.style.color = color;
        rideRowLevelElement.style.color = color;
        a5.append(rideRowNameElement, rideRowLevelElement);
        a5.addEventListener("click", () => {
          this.selectedRow = index;
          this.render();
        });
        this.list.appendChild(a5);
      });
      this.scroll.update(a1.length * VALUE_21, true);
      let disabled = a1.length === 0;
      this.lookBtn.disabled = disabled;
      this.putBtn.disabled = disabled;
    }
  };
function getOther() {
  return { items: [], copper: 0, gold: 0, locked: false, mount: null };
}
function getTextContent(copper) {
  return String(Math.floor(Math.abs(Number(copper) || 0))).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}
var TradeWindow = class {
  constructor() {
    this.listeners = [];
    this.reset();
  }
  reset() {
    this.open = false;
    this.peer = { id: 0, name: "", level: 0 };
    this.self = getOther();
    this.other = getOther();
    this.confirmSent = false;
  }
  onChange(a1) {
    this.listeners.push(a1);
  }
  emit(a1, a2) {
    for (let listener of this.listeners) {
      listener(a1, a2);
    }
  }
  side(a1, a2) {
    return a1 === a2 ? this.self : a1 === this.peer.id ? this.other : null;
  }
  canConfirm() {
    return this.open && this.self.locked && this.other.locked && !this.confirmSent;
  }
  readOpen(reader) {
    let peer = { id: reader.i32(), name: reader.str(), level: reader.u16() };
    return reader.bad
      ? false
      : (this.reset(), (this.open = true), (this.peer = peer), this.emit("open"), true);
  }
  readItems(reader, a2) {
    let a3 = reader.i32(),
      items = [];
    for (let a6 = reader.u8(); a6 > 0 && !reader.bad; a6--) {
      let record = readRecord2(reader);
      if (!reader.bad) {
        items.push(record);
      }
    }
    readRecord(reader, (a8) => items.find((item) => item.slot === a8));
    let a5 = this.side(a3, a2);
    return reader.bad || !this.open || !a5 ? false : ((a5.items = items), this.emit("items"), true);
  }
  readMoney(reader, a2) {
    let a3 = reader.i32(),
      copper = reader.f64(),
      gold = reader.i32(),
      a6 = this.side(a3, a2);
    return reader.bad || !this.open || !a6
      ? false
      : ((a6.copper = copper), (a6.gold = gold), this.emit("money"), true);
  }
  readMount(reader, a2) {
    let a3 = reader.i32(),
      horseId = reader.i32(),
      id = reader.i32(),
      mount = null;
    if (horseId !== -1) {
      mount = {
        horseId: horseId,
        id: id,
        name: reader.str(),
        quality: reader.u8(),
        grade: reader.u16(),
        icon: reader.i32(),
      };
    }
    let a7 = this.side(a3, a2);
    return reader.bad || !this.open || !a7 ? false : ((a7.mount = mount), this.emit("mount"), true);
  }
  readLock(reader, a2) {
    let a3 = reader.i32(),
      locked = reader.u8() !== 0,
      a5 = this.side(a3, a2);
    return reader.bad || !this.open || !a5
      ? false
      : ((a5.locked = locked), this.emit("lock"), true);
  }
  readResult(reader) {
    let record = { ok: reader.u8() === 1, msg: "", copper: 0, gold: 0, mount: "", items: [] };
    if (record.ok) {
      record.copper = reader.f64();
      record.gold = reader.i32();
      record.mount = reader.str();
      for (let a3 = reader.u8(); a3 > 0 && !reader.bad; a3--) {
        record.items.push({ id: reader.i32(), count: reader.i32() });
      }
    } else {
      record.msg = reader.str();
    }
    return reader.bad ? null : (this.reset(), this.emit("close", record), record);
  }
};
function Z(result, a2) {
  if (!result.ok) {
    return result.msg ? [result.msg] : [];
  }
  let list = ["Bạn nhận được đồng：" + result.copper, "Bạn nhận được tpoint：" + result.gold];
  if (result.mount) {
    list.push("Bạn nhận được thú cưỡi：" + result.mount);
  }
  for (let item of result.items) {
    list.push("Bạn nhận được " + item.count + "\x20[" + a2(item.id) + "]");
  }
  return list;
}
var LABELS3 = Object.freeze({
  title: "Giao dịch",
  peerItems: "-vật phẩm",
  level: "Cấp",
  myItems: "Vật phẩm",
  shelf: "Bày bán",
  copper: "Đồng",
  gold: "Tpoint",
  inputCopper: "Nhập đồng",
  inputGold: "Nhập tpoint",
  tip: "Xác nhận đồ bạn muốn giao dịch, nhấn khóa",
  mounts: "Danh sách thú",
  lock: "Khóa đồ",
  trade: "Giao dịch",
  cancel: "Hủy",
  ok: "Đồng ý",
  copperTitle: "Giao dịch đồng",
  goldTitle: "Giao dịch tpoint",
  copperOwned: "Đồng trong Túi của bạn: ",
  goldOwned: "Tpoint trong Túi của bạn: ",
  howMuch: "Bạn muốn giao dịch bao nhiêu",
});
function buildRow(index) {
  let root = F("div", "tr-row");
  root.style.top = index * 41 + "px";
  let view = buildSlot("tr-slot");
  view.slot = index + 1;
  let name = F("div", "tr-row-name");
  root.appendChild(view.root);
  root.appendChild(name);
  return { root: root, view: view, name: name, item: null };
}
var PanelView = class extends WindowView {
    constructor(a1, book, hooks) {
      super(a1, {
        className: "tr-panel",
        title: LABELS3.title,
        skin: "panel-btn",
        onClose: () => this.afterClose(),
      });
      this.book = book;
      this.hooks = hooks;
      this.silent = false;
      let body = this.body;
      body.appendChild(F("div", "tr-bg"));
      this.peerName = F("div", "tr-label tr-peer-name");
      this.peerLevel = F("div", "tr-label tr-peer-level");
      body.appendChild(this.peerName);
      body.appendChild(this.peerLevel);
      body.appendChild(F("div", "tr-label tr-my-title", LABELS3.myItems));
      this.shelfBtn = J("it-btn tr-shelf", LABELS3.shelf, "", () => hooks.setPicking(true));
      body.appendChild(this.shelfBtn);
      this.otherList = F("div", "tr-list tr-list-other");
      this.selfList = F("div", "tr-list tr-list-self");
      this.otherRows = [];
      this.selfRows = [];
      for (let index = 0; index < VALUE_5; index++) {
        let row = buildRow(index),
          row2 = buildRow(index);
        this.bindTip(row, true);
        this.bindTip(row2);
        row2.root.addEventListener("click", () => {
          if (row2.item) {
            hooks.tooltip.hide();
            hooks.removeItem(row2.item.slot);
          }
        });
        this.otherRows.push(row);
        this.selfRows.push(row2);
        this.otherList.appendChild(row.root);
        this.selfList.appendChild(row2.root);
      }
      this.selfList.addEventListener("dragover", (event) => event.preventDefault());
      this.selfList.addEventListener("drop", (event) => {
        event.preventDefault();
        let aa = event.dataTransfer ? String(event.dataTransfer.getData("text/plain") || "") : "",
          match = /^vlcm-item:(\d+)$/.exec(aa);
        if (match) {
          hooks.addItem(Number(match[1]));
        }
      });
      body.appendChild(this.otherList);
      body.appendChild(this.selfList);
      let buildLabel = (a9, aa, copper) => {
        body.appendChild(F("div", "tr-label tr-money-label tr-" + a9 + " tr-" + aa, copper + "："));
        body.appendChild(F("div", "tr-count-bg it-skin tr-" + a9 + " tr-" + aa));
        body.appendChild(F("div", "tr-coin tr-" + a9 + " tr-" + aa));
        let ac = F("div", "tr-money-value tr-" + a9 + " tr-" + aa, "0");
        body.appendChild(ac);
        return ac;
      };
      this.otherCopper = buildLabel("other", "copper", LABELS3.copper);
      this.selfCopper = buildLabel("self", "copper", LABELS3.copper);
      this.otherGold = buildLabel("other", "gold", LABELS3.gold);
      this.selfGold = buildLabel("self", "gold", LABELS3.gold);
      this.copperBtn = J("it-btn tr-input-copper", LABELS3.inputCopper, "", () =>
        hooks.askMoney("copper"),
      );
      this.goldBtn = J("it-btn tr-input-gold", LABELS3.inputGold, "", () => hooks.askMoney("gold"));
      body.appendChild(this.copperBtn);
      body.appendChild(this.goldBtn);
      this.tip = F("div", "tr-tip", LABELS3.tip);
      body.appendChild(this.tip);
      this.otherRide = new OtherRide("other", { onLook: () => hooks.lookPeerMount() });
      this.selfRide = new OtherRide("self", {
        onLook: (a9) => hooks.lookOwnMount(a9.id),
        onRemove: (mount) => hooks.removeMount(mount.id),
      });
      body.append(this.otherRide.root, this.selfRide.root);
      this.rideList = new RideList(body, {
        mounts: () => hooks.mounts(),
        onLook: (id) => hooks.lookOwnMount(id),
        onPut: (id) => hooks.addMount(id),
      });
      this.mountBtn = J("it-btn2 tr-mounts", LABELS3.mounts, "", () => this.rideList.show());
      this.lockBtn = J("it-btn2 tr-lock", LABELS3.lock, "", () => hooks.lock());
      this.okBtn = J("it-btn2 tr-ok", LABELS3.trade, "", () => {
        book.confirmSent = true;
        this.renderButtons();
        hooks.confirm();
      });
      this.cancelBtn = J("it-btn2 tr-cancel", LABELS3.cancel, "", () => this.close());
      body.appendChild(this.mountBtn);
      body.appendChild(this.lockBtn);
      body.appendChild(this.okBtn);
      body.appendChild(this.cancelBtn);
      this.otherMask = F("div", "tr-mask tr-mask-other hidden");
      this.selfMask = F("div", "tr-mask tr-mask-self hidden");
      body.appendChild(this.otherMask);
      body.appendChild(this.selfMask);
      buildMwCompact(this.root);
    }
    bindTip(a1, a2 = false) {
      let tooltip = this.hooks.tooltip,
        root = a1.view.root;
      root.addEventListener("pointerenter", (event) => {
        let item = a1.item;
        if (item) {
          let a7 = this.hooks.items();
          tooltip.show(
            item.id,
            () => a7.describe(item, "bag", a2 ? this.book.peer.name : undefined),
            event.clientX,
            event.clientY,
            { anchor: a1.view.root, compare: a7.compareFor ? a7.compareFor(item) : null },
          );
        }
      });
      root.addEventListener("pointermove", (event) => tooltip.move(event.clientX, event.clientY));
      root.addEventListener("pointerleave", () => tooltip.hide());
    }
    show() {
      this.silent = false;
      this.open();
      this.render();
      if (!getTouch()) {
        this.rideList.show();
      }
    }
    dismiss() {
      this.silent = true;
      this.close();
      this.silent = false;
    }
    afterClose() {
      this.rideList.hide();
      this.hooks.tooltip.hide();
      this.hooks.setPicking(false);
      if (!this.silent) {
        this.hooks.cancel();
      }
    }
    render() {
      let book = this.book;
      this.peerName.textContent = book.peer.name + LABELS3.peerItems;
      this.peerLevel.textContent = LABELS3.level + "：" + book.peer.level;
      this.renderItems();
      this.renderMoney();
      this.renderMounts();
      this.renderLocks();
    }
    renderMounts() {
      this.otherRide.set(this.book.other.mount);
      this.selfRide.set(this.book.self.mount);
    }
    renderMountList() {
      if (this.rideList.visible) {
        this.rideList.render();
      }
    }
    renderList(a1, a2) {
      let a3 = this.hooks.items();
      for (let index = 0; index < a1.length; index++) {
        let a5 = a1[index],
          item = a2[index] || null,
          def = item && a3 ? a3.def(item.id) : undefined;
        a5.item = item;
        a5.root.classList.toggle("tr-row-filled", !!item);
        buildFilled(a5.view, def, item);
        a5.view.root.draggable = false;
        a5.name.textContent = item ? (def ? def.name : "Vật phẩm " + item.id) : "";
        a5.name.style.color = item ? LABELS4[item.quality] || LABELS4[1] : "";
      }
    }
    renderItems() {
      this.renderList(this.otherRows, this.book.other.items);
      this.renderList(this.selfRows, this.book.self.items);
      this.hooks.tooltip.hide();
    }
    renderMoney() {
      let book = this.book;
      this.otherCopper.textContent = getTextContent(book.other.copper);
      this.otherGold.textContent = getTextContent(book.other.gold);
      this.selfCopper.textContent = getTextContent(book.self.copper);
      this.selfGold.textContent = getTextContent(book.self.gold);
    }
    renderLocks() {
      let book = this.book;
      c(this.otherMask, !book.other.locked);
      c(this.selfMask, !book.self.locked);
      this.renderButtons();
      if (book.self.locked) {
        this.hooks.setPicking(false);
      }
    }
    renderButtons() {
      let locked = this.book.self.locked;
      this.shelfBtn.disabled = locked;
      this.copperBtn.disabled = locked;
      this.goldBtn.disabled = locked;
      this.lockBtn.disabled = locked;
      this.mountBtn.disabled = locked;
      this.selfRide.root.classList.toggle("is-locked", locked);
      if (locked) {
        this.rideList.hide();
      }
      this.okBtn.disabled = !this.book.canConfirm();
    }
  },
  PromptView = class {
    constructor(a1) {
      this.root = F("div", "it-prompt tr-money hidden");
      let promptHeadElement = F("div", "it-prompt-head it-skin");
      this.title = F("span", "it-prompt-title");
      promptHeadElement.appendChild(this.title);
      promptHeadElement.appendChild(J("it-close", "Đóng", "", () => this.hide()));
      this.root.appendChild(promptHeadElement);
      let promptBodyElement = F("div", "it-prompt-body it-skin");
      this.owned = F("div", "tr-money-owned");
      promptBodyElement.appendChild(this.owned);
      promptBodyElement.appendChild(F("div", "tr-money-total-bg it-skin"));
      this.totalText = F("div", "tr-money-total");
      promptBodyElement.appendChild(this.totalText);
      promptBodyElement.appendChild(F("div", "tr-money-ask", LABELS3.howMuch));
      promptBodyElement.appendChild(F("div", "tr-money-input-bg it-skin"));
      this.input = F("input", "tr-money-input");
      this.input.type = "text";
      this.input.inputMode = "numeric";
      this.input.maxLength = 10;
      promptBodyElement.appendChild(this.input);
      promptBodyElement.appendChild(J("it-step tr-money-sub", "Bớt", "Bớt 1", () => this.step(-1)));
      promptBodyElement.appendChild(
        J("it-step tr-money-sum", "Thêm", "Thêm 1", () => this.step(1)),
      );
      promptBodyElement.appendChild(
        J("it-btn tr-money-max", "MAX", "", () => this.set(this.total)),
      );
      promptBodyElement.appendChild(J("it-btn2 it-prompt-ok", LABELS3.ok, "", () => this.submit()));
      promptBodyElement.appendChild(
        J("it-btn2 it-prompt-cancel", LABELS3.cancel, "", () => this.hide()),
      );
      this.root.appendChild(promptBodyElement);
      a1.appendChild(this.root);
      this.visible = false;
      this.total = 0;
      this.onOk = null;
      this.input.addEventListener("input", () => {
        let a4 = String(this.input.value).replace(/\D/g, "");
        this.set(a4 === "" ? 0 : Number(a4));
      });
      this.input.addEventListener("keydown", (event) => {
        event.stopPropagation();
        if (event.key === "Enter") {
          this.submit();
        } else {
          if (event.key === "Escape") {
            this.hide();
          }
        }
      });
    }
    value() {
      let max = Math.floor(Number(this.input.value));
      return Number.isFinite(max) ? Math.min(Math.max(max, 0), this.total) : 0;
    }
    set(a1) {
      let a2 = Number.isFinite(a1) ? Math.min(Math.max(Math.floor(a1), 0), this.total) : 0;
      this.input.value = String(a2);
    }
    step(a1) {
      this.set(this.value() + a1);
    }
    show(a1) {
      this.title.textContent = a1.title;
      this.owned.textContent = a1.label;
      this.total = Math.max(0, Math.floor(Number(a1.total) || 0));
      this.totalText.textContent = String(this.total);
      this.onOk = a1.onOk;
      this.input.value = "0";
      this.visible = true;
      c(this.root, false);
      W(this.root);
    }
    submit() {
      if (!this.visible) {
        return;
      }
      let a1 = this.value(),
        onOk = this.onOk;
      this.hide();
      if (onOk) {
        onOk(a1);
      }
    }
    hide() {
      if (this.visible) {
        this.visible = false;
        this.onOk = null;
        c(this.root, true);
        if (typeof this.input.blur == "function") {
          this.input.blur();
        }
      }
    }
  };
export {
  PACKET as a,
  NUMBERS as b,
  VALUE_1 as c,
  VALUE_2 as d,
  VALUE_5 as e,
  getColor as f,
  TradeWindow as g,
  Z as h,
  LABELS3 as i,
  PanelView as j,
  PromptView as k,
};
