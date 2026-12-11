import "./1-build-art.js";
import { k as buildSlot, l as buildFilled } from "../../items/item-descriptions.js";
import { a as iconPath } from "../../ui-kit/item-icon-url.js";
import { d as n } from "../../ui-kit/item-tooltip-bindings.js";
import { a as o } from "../../ui-kit/art-button.js";
import { a as p } from "../../ui-kit/title-tooltip.js";
import { V as Scroll } from "../../ui-kit/art-loader.js";
import {
  a as u,
  b as getTransform,
  i as L,
  s as buildMwBack,
} from "../../ui-kit/window-placement.js";
import {
  J,
  LABELS2,
  NUMBERS,
  NUMBERS2,
  VALUE_206,
  VALUE_270,
  VALUE_318,
  VALUE_40,
  VALUE_8,
  VALUE_82,
  W,
  buildArt,
  h,
  height,
  height2,
  j,
  k,
  l,
  m,
  st,
  v,
} from "./1-build-art.js";
var WindowView = class {
  constructor(a3, store, env) {
    this.store = store;
    this.env = env;
    this.nowSec = env.nowSec || (() => Math.floor(Date.now() / 1000));
    this.open = false;
    this.picked = 0;
    this.rowWrites = 0;
    this.build(a3);
  }
  build(a3) {
    let a4 = (this.win = l("div", "ml-window hidden")),
      giftLine = l("div", "ml-head");
    giftLine.append(l("span", "ml-head-text", LABELS2.title));
    let nextBtn = k("ml-close", "Đóng", () => this.setOpen(false));
    giftLine.append(nextBtn);
    v(giftLine, "title").then((result) => giftLine.classList.toggle("ml-plain", !result));
    buildArt(nextBtn, "close", true);
    this.enableDrag(giftLine);
    let giftLine2 = l("div", "ml-body");
    v(giftLine2, "body").then((result) => giftLine2.classList.toggle("ml-plain", !result));
    let giftLine3 = (this.list = l("div", "ml-list"));
    v(giftLine3, "box");
    this.rows = [];
    for (let index = 0; index < VALUE_8; index++) {
      let record = { id: 0, flags: -1, item: -1, at: 0, iconUrl: "-" };
      record.node = k("ml-row hidden", "", () => this.pick(record.id));
      record.tick = l("span", "ml-tick");
      record.tick.setAttribute("role", "checkbox");
      record.tick.setAttribute("aria-label", LABELS2.tick);
      record.tick.addEventListener("click", (event) => {
        event.stopPropagation();
        this.store.setTick(record.id, !this.store.ticked.has(record.id));
      });
      let slotElement = l("span", "ml-slot");
      record.icon = l("span", "ml-icon");
      slotElement.append(record.icon);
      record.from = l("span", "ml-row-from");
      record.time = l("span", "ml-row-time");
      record.title = l("span", "ml-row-title");
      record.mark = l("span", "ml-row-mark");
      record.node.append(
        record.tick,
        slotElement,
        record.from,
        record.time,
        record.title,
        record.mark,
      );
      this.rows.push(record);
      giftLine3.append(record.node);
    }
    this.empty = l("div", "ml-empty", LABELS2.loading);
    giftLine3.append(this.empty);
    this.prevBtn = k("ml-page-btn ml-prev", "Trước", () => this.setPage(this.store.page - 1));
    this.nextBtn = k("ml-page-btn ml-next", "Sau", () => this.setPage(this.store.page + 1));
    buildArt(this.prevBtn, "prev", true);
    buildArt(this.nextBtn, "next", true);
    this.pageText = l("span", "ml-page", "1/1");
    this.countText = l("span", "ml-count", LABELS2.count + "0/0");
    let giftLine4 = l("div", "ml-detail");
    v(giftLine4, "box");
    this.hint = l("div", "ml-hint", LABELS2.pick);
    this.pane = l("div", "ml-pane hidden");
    this.dFrom = l("span", "ml-d-from");
    let dLineElement = l("div", "ml-d-line ml-d-from-line");
    dLineElement.append(l("span", "ml-d-label", LABELS2.from), this.dFrom);
    this.dTitle = l("div", "ml-d-line ml-d-title");
    this.dTime = l("div", "ml-d-line ml-d-time");
    this.bodyView = l("div", "ml-d-view");
    this.dBody = l("div", "ml-d-body");
    this.bodyView.append(this.dBody);
    this.giftLine = l("div", "ml-d-sep");
    v(this.giftLine, "box");
    this.giftLabel = l("div", "ml-d-line ml-d-gift", LABELS2.gift);
    this.strip = l("div", "ml-d-strip");
    this.itemBox = l("div", "ml-d-items");
    this.strip.append(this.itemBox);
    this.slots = [];
    for (let index = 0; index < VALUE_82; index++) {
      let record = { item: null };
      record.node = l("div", "ml-slot ml-d-slot hidden");
      record.face = buildSlot("ml-d-face");
      record.node.append(record.face.root);
      this.attachTip(record);
      o(record.node);
      record.node.addEventListener("click", () => this.claimSlot(index));
      this.slots.push(record);
      this.itemBox.append(record.node);
    }
    this.dMoney = l("div", "ml-d-money");
    this.moneyChips = {};
    for (let ah of ["copper", "gold", "locked", "exp", "zhenqi"]) {
      let node = l("span", "ml-money ml-money-" + ah + " hidden"),
        aj = ah === "exp" || ah === "zhenqi",
        moneyIconElement = l("span", "ml-money-icon", aj ? LABELS2[ah] : "");
      if (!aj) {
        p(moneyIconElement, LABELS2[ah]);
      }
      let moneyValueElement = l("span", "ml-money-value");
      node.append(moneyIconElement, moneyValueElement);
      this.dMoney.append(node);
      this.moneyChips[ah] = { node: node, value: moneyValueElement };
    }
    this.pane.append(
      dLineElement,
      this.dTitle,
      this.dTime,
      this.bodyView,
      this.giftLine,
      this.giftLabel,
      this.dMoney,
      this.strip,
    );
    giftLine4.append(this.hint, this.pane);
    this.bodyScroll = new Scroll({
      parent: this.pane,
      viewport: this.bodyView,
      content: this.dBody,
      x: 249,
      y: 60,
      height: height,
    });
    this.stripScroll = new Scroll({
      parent: this.pane,
      viewport: this.strip,
      content: this.itemBox,
      x: 8,
      y: 321,
      height: height2,
      horizontal: true,
    });
    this.claimAllBtn = k("ml-btn ml-claim-all", LABELS2.claimAll, () => this.store.claimAll());
    this.removeReadBtn = k("ml-btn ml-remove-read", LABELS2.removeRead, () =>
      this.store.removeRead(),
    );
    this.readAllBtn = k("ml-btn ml-read-all", LABELS2.readAll, () => this.store.readAll());
    this.tickAllBtn = k("ml-btn ml-tick-all", LABELS2.tickAll, () => this.tickAll());
    this.claimBtn = k("ml-btn ml-claim", LABELS2.claim, () => this.claim());
    this.removeBtn = k("ml-btn ml-remove", LABELS2.remove, () => this.remove());
    let barElement = l("div", "ml-bar");
    for (let nextBtn of [
      this.claimAllBtn,
      this.removeReadBtn,
      this.readAllBtn,
      this.tickAllBtn,
      this.claimBtn,
      this.removeBtn,
    ]) {
      buildArt(nextBtn, "small");
      barElement.append(nextBtn);
    }
    giftLine2.append(
      giftLine3,
      this.prevBtn,
      this.pageText,
      this.nextBtn,
      this.countText,
      giftLine4,
      barElement,
    );
    a4.append(giftLine, giftLine2);
    a3.append(a4);
    this.renderButtons();
  }
  enableDrag(a3) {
    let record = null;
    a3.addEventListener("pointerdown", (event) => {
      if (!(event.button !== 0 || (event.target && event.target.tagName === "BUTTON"))) {
        record = { x: event.clientX - this.win.offsetLeft, y: event.clientY - this.win.offsetTop };
        if (a3.setPointerCapture) {
          a3.setPointerCapture(event.pointerId);
        }
      }
    });
    a3.addEventListener("pointermove", (event) => {
      if (record) {
        this.win.style.left = Math.max(0, event.clientX - record.x) + "px";
        this.win.style.top = Math.max(0, event.clientY - record.y) + "px";
        this.win.style.transform = getTransform(u(this.win));
      }
    });
    let a5 = () => {
      record = null;
    };
    a3.addEventListener("pointerup", a5);
    a3.addEventListener("pointercancel", a5);
  }
  attachTip(record) {
    let api = () => (this.env.items ? this.env.items() : null);
    n(
      record.node,
      () => {
        let item = record.item;
        return item
          ? {
              id: item.id,
              count: Math.max(item.count, 1),
              bind: item.bind,
              hours: item.hours,
              inst: item.inst ? { ...item.inst, slot: 0, hours: item.hours } : undefined,
            }
          : null;
      },
      api,
    );
  }
  hideTip() {
    let a3 = this.env.items ? this.env.items() : null;
    if (a3 && a3.tooltip) {
      a3.tooltip.hide();
    }
  }
  setOpen(open) {
    if (this.open === open) {
      if (open) {
        L(this.win);
      }
      return;
    }
    this.open = open;
    this.win.classList.toggle("hidden", !open);
    if (!open) {
      this.hideTip();
      this.store.closed();
      return;
    }
    L(this.win);
    this.picked = 0;
    this.store.opened();
  }
  toggle() {
    if (this.open && buildMwBack(this.win)) {
      L(this.win);
      return;
    }
    this.setOpen(!this.open);
  }
  setPage(page) {
    if (!(page < 1 || page > this.store.pages || page === this.store.page)) {
      this.store.requestPage(page);
    }
  }
  iconOf(id) {
    let def = this.defOf(id);
    return def && def.icon > 0 ? iconPath(def.icon) : "";
  }
  defOf(id) {
    let a4 = this.env.items ? this.env.items() : null;
    return (id > 0 && a4 && a4.def ? a4.def(id) : null) || undefined;
  }
  warm(warmIds) {
    if (!(typeof Image > "u")) {
      if (!this.warmed) {
        this.warmed = new Set();
      }
      for (let warmId of warmIds) {
        let src = this.iconOf(warmId.item);
        if (src && !this.warmed.has(src)) {
          this.warmed.add(src);
          new Image().src = src;
        }
      }
    }
  }
  paintRow(row, row2) {
    if (!row2) {
      if (row.id !== 0) {
        row.id = 0;
        row.flags = -1;
        row.item = -1;
        h(row.node, "hidden", true);
        this.rowWrites++;
      }
      return;
    }
    let iconUrl = this.iconOf(row2.item);
    if (
      row.id === row2.id &&
      row.flags === row2.flags &&
      row.item === row2.item &&
      row.at === row2.at &&
      row.title._text === row2.title &&
      row.from._text === row2.from &&
      row.iconUrl === iconUrl
    ) {
      h(row.node, "is-picked", row2.id === this.picked);
      h(row.tick, "is-on", this.store.ticked.has(row2.id));
      return;
    }
    this.rowWrites++;
    row.id = row2.id;
    row.flags = row2.flags;
    row.item = row2.item;
    row.at = row2.at;
    h(row.node, "hidden", false);
    m(row.from, row2.from);
    m(row.title, row2.title);
    m(row.time, j(row2.at));
    let a6 = (row2.flags & NUMBERS.Gift) !== 0,
      a7 = (row2.flags & NUMBERS.Claimed) !== 0,
      a8 = (row2.flags & NUMBERS.Pinned) !== 0;
    m(row.mark, a8 ? LABELS2.pinned : a6 ? (a7 ? LABELS2.claimed : LABELS2.hasGift) : "");
    h(row.node, "is-pin", a8);
    h(row.node, "is-read", (row2.flags & NUMBERS.Read) !== 0);
    h(row.node, "is-gift", a6 && !a7);
    h(row.node, "is-picked", row2.id === this.picked);
    h(row.tick, "is-on", this.store.ticked.has(row2.id));
    row.tick.setAttribute("aria-checked", String(this.store.ticked.has(row2.id)));
    if (row.iconUrl !== iconUrl) {
      row.iconUrl = iconUrl;
      row.icon.style.backgroundImage = iconUrl ? 'url("' + iconUrl + "\x22)" : "";
    }
    h(row.icon, "is-letter", iconUrl === "");
  }
  onPage() {
    let rows = this.store.rows;
    for (let index = 0; index < VALUE_8; index++) {
      this.paintRow(this.rows[index], rows[index] || null);
    }
    h(this.empty, "hidden", rows.length > 0);
    m(this.empty, LABELS2.empty);
    if (this.shownPage !== this.store.page) {
      this.shownPage = this.store.page;
      this.list.scrollTop = 0;
    }
    m(this.pageText, this.store.page + "/" + this.store.pages);
    if (this.picked !== 0 && !rows.some((row) => row.id === this.picked)) {
      this.picked = 0;
      this.renderDetail();
    }
    this.renderButtons();
  }
  onRow(id) {
    let index = this.store.rows.findIndex((row) => row.id === id);
    if (index >= 0 && index < VALUE_8) {
      this.paintRow(this.rows[index], this.store.rows[index]);
    }
    this.renderButtons();
  }
  onTicks() {
    for (let row of this.rows) {
      let a4 = row.id !== 0 && this.store.ticked.has(row.id);
      h(row.tick, "is-on", a4);
      row.tick.setAttribute("aria-checked", String(a4));
    }
    this.renderButtons();
  }
  onCounts() {
    m(this.countText, "" + LABELS2.count + this.store.counts.total + "/" + this.store.boxMax);
    this.renderButtons();
  }
  pick(picked) {
    if (!picked) {
      return;
    }
    let picked2 = this.picked;
    this.picked = picked;
    for (let row of this.rows) {
      if (row.id === picked2 || row.id === picked) {
        h(row.node, "is-picked", row.id === picked);
      }
    }
    this.store.read(picked);
    this.renderDetail();
  }
  onDetail(a3) {
    if (a3 === this.picked) {
      this.renderDetail();
    }
  }
  renderDetail() {
    this.hideTip();
    let detail = this.picked ? this.store.details.get(this.picked) : null;
    h(this.pane, "hidden", !detail);
    h(this.hint, "hidden", !!detail);
    if (!detail) {
      m(this.hint, this.picked ? LABELS2.opening : LABELS2.pick);
      this.renderButtons();
      return;
    }
    m(this.dFrom, detail.from);
    m(this.dTitle, detail.title);
    m(this.dTime, j(detail.at) + "  ·  " + J(detail.exp - this.nowSec()));
    let a4 = (detail.flags & NUMBERS.Gift) !== 0,
      mwElement = document.documentElement.classList.contains("vl-mw"),
      height2 = a4 ? (mwElement ? height : VALUE_206) : mwElement ? VALUE_270 : VALUE_318;
    if (this.dBody._text !== detail.body || this.bodyScroll.height !== height2) {
      st(this.dBody, detail.body);
      this.bodyView.style.height = height2 + "px";
      this.bodyScroll.height = height2;
      this.bodyScroll.node.style.height = height2 + "px";
      this.bodyScroll.update(this.dBody.offsetHeight || 0);
    }
    h(this.giftLabel, "hidden", !a4);
    h(this.giftLine, "hidden", !a4);
    h(this.strip, "hidden", detail.items.length === 0);
    let a7 = (detail.got & NUMBERS2.Items) !== 0,
      a8 = (detail.flags & NUMBERS.Claimed) !== 0;
    for (let index = 0; index < VALUE_82; index++) {
      let slot = this.slots[index],
        item = detail.items[index] || null;
      slot.item = item;
      h(slot.node, "hidden", !item);
      if (!item) {
        continue;
      }
      let def = this.defOf(item.id);
      buildFilled(
        slot.face,
        def,
        def
          ? {
              count: item.count,
              quality: item.inst ? item.inst.quality : 0,
              bind: item.bind,
              timed: !!(item.inst && item.inst.timed),
              expire: item.inst ? item.inst.expire : 0,
            }
          : null,
      );
      m(slot.face.icon, def ? "" : String(item.id));
      let ae = a7 || a8 || ((detail.gotLines >> index) & 1) !== 0;
      h(slot.node, "is-got", ae);
      h(slot.node, "is-claimable", !ae);
    }
    if (this.stripId !== detail.id || this.stripN !== detail.items.length) {
      this.stripId = detail.id;
      this.stripN = detail.items.length;
      this.stripScroll.update(Math.max(0, detail.items.length * VALUE_40 - 1));
    }
    let list = [
      ["copper", detail.copper, NUMBERS2.Copper],
      ["gold", detail.gold, NUMBERS2.Gold],
      ["locked", detail.locked, NUMBERS2.Locked],
      ["exp", detail.expGift, NUMBERS2.Exp],
      ["zhenqi", detail.zhenqi || 0, NUMBERS2.Zhenqi],
    ];
    for (let [first, second, third] of list) {
      let moneyChip = this.moneyChips[first],
        aj = second > 0;
      h(moneyChip.node, "hidden", !aj);
      if (!aj) {
        continue;
      }
      let ak = (detail.got & third) !== 0;
      m(moneyChip.value, W(second) + (ak ? LABELS2.got : ""));
      h(moneyChip.node, "is-got", ak);
    }
    this.renderButtons();
  }
  renderButtons() {
    let row = this.picked ? this.store.rows.find((row) => row.id === this.picked) : null,
      flags = row ? row.flags : 0,
      size = this.store.ticked.size,
      a6 =
        size > 0
          ? this.store.tickedGift()
          : !!row && (flags & NUMBERS.Gift) !== 0 && (flags & NUMBERS.Claimed) === 0;
    this.claimBtn.disabled = !a6;
    h(this.claimBtn, "is-off", !a6);
    let a7 = size > 0 || !!row;
    this.removeBtn.disabled = !a7;
    h(this.removeBtn, "is-off", !a7);
    let a8 = this.store.counts.unread > 0;
    this.readAllBtn.disabled = !a8;
    h(this.readAllBtn, "is-off", !a8);
    let a9 = this.store.pageTicked();
    m(this.tickAllBtn, a9 ? LABELS2.untick : LABELS2.tickAll);
    let aa = this.store.rows.length > 0 || size > 0;
    this.tickAllBtn.disabled = !aa;
    h(this.tickAllBtn, "is-off", !aa);
    let ab = this.store.counts.gifts > 0;
    this.claimAllBtn.disabled = !ab;
    h(this.claimAllBtn, "is-off", !ab);
    let ac = this.store.counts.total > this.store.counts.unread;
    this.removeReadBtn.disabled = !ac;
    h(this.removeReadBtn, "is-off", !ac);
    let page = this.store.page;
    this.prevBtn.disabled = page <= 1;
    h(this.prevBtn, "is-off", page <= 1);
    this.nextBtn.disabled = page >= this.store.pages;
    h(this.nextBtn, "is-off", page >= this.store.pages);
  }
  claim() {
    if (this.store.ticked.size > 0) {
      this.store.claimMany(this.store.tickedIds());
    } else {
      if (this.picked) {
        this.store.claim(this.picked);
      }
    }
  }
  tickAll() {
    if (this.store.pageTicked()) {
      this.store.clearTicks();
    } else {
      this.store.tickPage();
    }
  }
  claimSlot(index) {
    let detail = this.picked ? this.store.details.get(this.picked) : null,
      slot = this.slots[index];
    if (!(!detail || !detail.items[index] || !slot || slot.node.classList.contains("is-got"))) {
      this.hideTip();
      this.store.claimItem(detail.id, index);
    }
  }
  askRemoveMany(_delMany) {
    this.env.confirm([LABELS2.confirmMany1, LABELS2.confirm2], () =>
      this.store.removeMany(_delMany, true),
    );
  }
  remove() {
    if (this.store.ticked.size > 0) {
      let _delMany = this.store.tickedIds();
      if (this.store.tickedGift()) {
        this.askRemoveMany(_delMany);
      } else {
        this.store.removeMany(_delMany, false);
      }
      return;
    }
    let row = this.picked ? this.store.rows.find((row) => row.id === this.picked) : null;
    if (row) {
      if ((row.flags & NUMBERS.Gift) !== 0 && (row.flags & NUMBERS.Claimed) === 0) {
        this.askRemove(row.id);
        return;
      }
      this.store.remove(row.id, false);
    }
  }
  askRemove(id) {
    this.env.confirm([LABELS2.confirm1, LABELS2.confirm2], () => this.store.remove(id, true));
  }
};
export { WindowView };
