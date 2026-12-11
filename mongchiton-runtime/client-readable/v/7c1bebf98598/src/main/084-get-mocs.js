import "./083-part.js";
import { a as a97 } from "../core/feature-registry.js";
import { a as iconPath2 } from "../ui-kit/item-icon-url.js";
import { c as agM, d as agN } from "../ui-kit/item-tooltip-bindings.js";
import { h as buildEvent } from "../hud/hud-frame.js";
import { V as Scroll } from "../ui-kit/art-loader.js";
import { a as buildTouch3 } from "../ui-kit/touch-mode.js";
import { i as ajU, j as ajV } from "../ui-kit/window-placement.js";
import { A as getHref } from "../core/environment.js";
import { N_, O_, Sk, Vo, Yc, getTextContent26, readRecord200 } from "./082-get-text-content.js";
import { View } from "./083-part.js";
var order2 = 4;
a97({
  name: "naptichluy",
  init(al1) {
    let { socket } = al1;
    al1.addStyle("css/naptichluy.css");
    let send = () => socket.send(2642),
      naptichluy = { view: null, khung: null },
      al5 = () =>
        naptichluy.view ||
        (naptichluy.view = new View(al1.ui, {
          send: send,
          claim: (ala, alb) => socket.send(1242, (writer) => writer.i32(ala).i32(0).i32(alb)),
          items: () => al1.game.items,
          vao: naptichluy.khung ? naptichluy.khung(() => naptichluy.view.close()) : undefined,
        })),
      touch = buildTouch3();
    if (!touch) {
      al5();
    }
    let al7 = false,
      al8 = () => {
        let items = al1.game.items;
        if (!al7 && items && typeof items.onChange == "function") {
          al7 = true;
          items.onChange(
            (alb) => alb === "defs" && naptichluy.view && naptichluy.view.refreshIcons(),
          );
        }
      },
      event = buildEvent({
        key: "naptichluy",
        order: order2,
        className: "ev-naptichluy",
        label: "Nạp tích luỹ",
        tip: () => "Nạp tích luỹ",
        onClick() {
          if (touch && !naptichluy.khung) {
            return;
          }
          let ala = al5();
          if (ala.visible && !ajV(ala.root)) {
            ala.close();
            return;
          }
          al8();
          ala.open();
          send();
        },
      });
    socket.on(2644, (reader) => {
      let alb = reader.u8() !== 0,
        alc = reader.u8() !== 0;
      if (!reader.bad) {
        event.show(alb);
        event.dot(alb && alc);
        if (!alb && naptichluy.view) {
          naptichluy.view.close();
        }
      }
    });
    socket.on(2643, (reader) => {
      let part = readRecord200(reader);
      if (!reader.bad && (!touch || naptichluy.khung)) {
        al5().setPart(part);
      }
    });
    al1.game.naptichluy = naptichluy;
  },
});
function getMocs(reader) {
  let list = [];
  for (let al3 = reader.u16(); al3 > 0 && !reader.bad; al3--) {
    let record = { order: reader.i32(), need: reader.i32(), status: reader.u8(), items: [] };
    for (let al5 = reader.u16(); al5 > 0 && !reader.bad; al5--) {
      let record2 = { id: reader.i32(), count: reader.i32(), bind: reader.u8() !== 0 };
      if (!reader.bad) {
        record.items.push(record2);
      }
    }
    if (!reader.bad) {
      list.push(record);
    }
  }
  return list;
}
function readRecord201(reader) {
  let list = [];
  for (let al3 = reader.u8(); al3 > 0 && !reader.bad; al3--) {
    let record = {
      id: reader.i32(),
      name: reader.str(),
      span: reader.str(),
      left: reader.i32(),
      spent: reader.i32(),
      day: reader.u8() !== 0,
      mocs: [],
      cur: 0,
      days: [],
      at: Date.now(),
    };
    record.mocs = getMocs(reader);
    if (record.day && !reader.bad) {
      record.cur = reader.i32();
      for (let al5 = reader.u16(); al5 > 0 && !reader.bad; al5--) {
        let record2 = { day: reader.i32(), spent: reader.i32(), mocs: getMocs(reader) };
        if (!reader.bad) {
          record.days.push(record2);
        }
      }
    }
    if (!reader.bad) {
      list.push(record);
    }
  }
  return list;
}
var TICH_TIEU = "Tích Tiêu";
var href = getHref("/img/brand/tieu-phi-icon.svg");
var VALUE_300013 = 3000;
var VALUE_40004 = 4000;
var VALUE_811 = 8;
function he(al1, className, textContent) {
  let element = document.createElement(al1);
  if (className) {
    element.className = className;
  }
  if (textContent != null) {
    element.textContent = textContent;
  }
  return element;
}
var View2 = class {
  constructor(al1, al2) {
    this.o = al2;
    this.visible = false;
    this.tabs = [];
    this.sel = 0;
    this.loaded = false;
    this.busyAt = 0;
    this.timer = 0;
    this.askedAt = 0;
    this.curSeen = {};
    this.daySel = {};
    let root = al2.vao ? al2.vao.root : he("div", "tpv-window hidden");
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-label", TICH_TIEU);
    this.root = root;
    let bodyElement = he("div", "tpv-body"),
      frameElement = al2.vao ? al2.vao.than : null;
    if (!frameElement) {
      let titlebarElement = he("div", "tpv-titlebar");
      titlebarElement.append(he("div", "tpv-title", TICH_TIEU));
      let closeElement = he("button", "tpv-close");
      closeElement.type = "button";
      closeElement.setAttribute("aria-label", "Đóng");
      closeElement.addEventListener("click", () => this.close());
      titlebarElement.append(closeElement);
      frameElement = he("div", "tpv-frame");
      root.append(titlebarElement, frameElement);
    }
    let emblemElement = he("div", "tpv-emblem");
    emblemElement.style.backgroundImage = 'url("' + href + "\x22)";
    this.spent = he("b", "tpv-spent", "0");
    let numElement = he("div", "tpv-num");
    numElement.append(this.spent, he("small", "tpv-unit", "TPoint"));
    let midElement = he("div", "tpv-mid");
    this.lbl = he("span", "tpv-lbl", "Đã tiêu");
    midElement.append(this.lbl, numElement);
    this.clock = he("div", "tpv-clock");
    this.hero = he("div", "tpv-hero");
    this.hero.append(emblemElement, midElement, this.clock);
    this.tabsEl = he("div", "tpv-tabs");
    this.arrowL = he("button", "ntl-arrow ntl-arrow-l");
    this.arrowR = he("button", "ntl-arrow ntl-arrow-r");
    for (let [first, second, third] of [
      [this.arrowL, "Các ngày trước", -1],
      [this.arrowR, "Các ngày sau", 1],
    ]) {
      first.type = "button";
      first.setAttribute("aria-label", second);
      first.addEventListener("click", () => this.scrollDays(third));
    }
    this.strip = he("div", "ntl-strip");
    this.row = he("div", "ntl-strip-row");
    this.strip.append(this.row);
    this.strip.addEventListener("scroll", () => this.arrows());
    this.days = he("div", "ntl-days");
    this.days.append(this.arrowL, this.strip, this.arrowR);
    this.ngay = he("div", "tpv-ngay hidden" + (al2.vao ? " ntl-m" : ""));
    this.ngay.append(this.days);
    this.fill = he("div", "tpv-fill");
    this.rail = he("div", "tpv-rail");
    this.rail.append(this.fill);
    this.nac = he("div", "tpv-nac");
    this.ladder = he("div", "tpv-ladder");
    this.ladder.append(this.rail, this.nac);
    this.note = he("div", "tpv-note");
    this.list = he("div", "tpv-list");
    this.inner = he("div", "tpv-inner");
    this.list.append(this.inner);
    this.wrap = he("div", "tpv-wrap");
    this.wrap.append(this.list);
    this.vs = new Scroll({
      parent: this.wrap,
      viewport: this.list,
      content: this.inner,
      x: 0,
      y: 0,
      height: 100,
    });
    this.vs.node.classList.add("tpv-vsb");
    this.empty = he("div", "tpv-empty hidden");
    bodyElement.append(
      this.tabsEl,
      this.ngay,
      this.hero,
      this.ladder,
      this.note,
      this.wrap,
      this.empty,
    );
    frameElement.append(bodyElement);
    if (!al2.vao) {
      al1.append(root);
    }
    root.addEventListener("pointerdown", () => ajU(this.root));
    if (typeof ResizeObserver == "function") {
      new ResizeObserver(() => {
        if (this.visible) {
          this.scrollbar(true);
          this.arrows();
        }
      }).observe(this.list);
    }
  }
  open() {
    if (!this.visible) {
      this.visible = true;
      this.root.classList.remove("hidden");
      this.daySel = {};
      this.sel = 0;
      this.timer = setInterval(() => this.tick(), 1000);
      this.paint();
    }
    ajU(this.root);
  }
  close() {
    if (this.visible) {
      this.visible = false;
      this.root.classList.add("hidden");
      clearInterval(this.timer);
      this.timer = 0;
    }
  }
  setTabs(tabs) {
    this.loaded = true;
    this.busyAt = 0;
    let al2 = this.cur();
    for (let tab of tabs) {
      if (this.curSeen[tab.id] !== undefined && this.curSeen[tab.id] !== tab.cur) {
        delete this.daySel[tab.id];
      }
      this.curSeen[tab.id] = tab.cur;
    }
    this.tabs = tabs;
    let index = al2 ? tabs.findIndex((tab) => tab.id === al2.id) : -1;
    this.sel = index >= 0 ? index : 0;
    if (this.visible) {
      this.paint(true);
    }
  }
  cur() {
    return this.tabs[this.sel] || null;
  }
  pick(sel) {
    if (sel !== this.sel && this.tabs[sel]) {
      this.sel = sel;
      this.paint();
    }
  }
  secs(tab) {
    return Math.max(0, tab.left - (Date.now() - tab.at) / 1000);
  }
  tick() {
    this.paintClock();
    let now = Date.now();
    if (this.tabs.some((tab) => this.secs(tab) <= 0) && now - this.askedAt > VALUE_40004) {
      this.askedAt = now;
      this.o.send();
    }
    if (this.busyAt && now - this.busyAt > VALUE_300013) {
      this.busyAt = 0;
      this.paintList(true);
    }
  }
  paint(al1 = false) {
    this.paintTabs();
    this.paintDays();
    this.paintHero();
    this.paintList(al1);
  }
  view(al1) {
    if (!al1.days.length) {
      return { day: 0, spent: al1.spent, mocs: al1.mocs, kind: "nay" };
    }
    let day =
      al1.days.find((day) => day.day === this.daySel[al1.id]) ||
      al1.days.find((day) => day.day === al1.cur) ||
      al1.days[0];
    return {
      day: day.day,
      spent: day.spent,
      mocs: day.mocs,
      kind: day.day < al1.cur ? "qua" : day.day > al1.cur ? "toi" : "nay",
    };
  }
  pickDay(day) {
    let al2 = this.cur();
    if (al2) {
      this.daySel[al2.id] = day;
      this.paint();
    }
  }
  paintDays() {
    let al1 = this.cur(),
      al2 = !!al1 && al1.days.length > 0;
    this.ngay.classList.toggle("hidden", !al2);
    this.row.textContent = "";
    if (!al2) {
      return;
    }
    let day = this.view(al1).day;
    for (let day2 of al1.days) {
      let al6 = day2.day < al1.cur ? "daqua" : day2.day > al1.cur ? "chuatoi" : "homnay",
        textContent =
          al6 === "daqua"
            ? day2.mocs.some((moc) => moc.status === 1)
              ? "Nhận bù"
              : "Đã qua"
            : al6 === "homnay"
              ? "Hôm nay"
              : "Xem trước",
        al8 = he("button", "ntl-the ntl-the-" + al6 + (day2.day === day ? " is-chon" : ""));
      al8.type = "button";
      al8.dataset.day = String(day2.day);
      al8.append(he("b", "", "Ngày " + day2.day), he("small", "", textContent));
      al8.addEventListener("click", () => this.pickDay(day2.day));
      this.row.append(al8);
    }
    let element = this.row.querySelector(".is-chon");
    if (element) {
      this.strip.scrollLeft =
        element.offsetLeft - (this.strip.clientWidth - element.offsetWidth) / 2;
    }
    this.arrows();
  }
  scrollDays(third) {
    this.strip.scrollBy({
      left: third * Math.max(60, this.strip.clientWidth * 0.5),
      behavior: "smooth",
    });
  }
  arrows() {
    let strip = this.strip,
      al2 = strip.scrollWidth > strip.clientWidth + 1;
    for (let al3 of [this.arrowL, this.arrowR]) {
      al3.classList.toggle("is-vo", !al2);
    }
    this.arrowL.classList.toggle("off", strip.scrollLeft <= 0);
    this.arrowR.classList.toggle(
      "off",
      strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 1,
    );
  }
  paintTabs() {
    this.tabsEl.textContent = "";
    this.tabsEl.classList.toggle("hidden", this.tabs.length < 2);
    this.tabs.forEach((tab, index) => {
      let al4 = he("button", "tpv-tab" + (index === this.sel ? " is-chon" : ""));
      al4.type = "button";
      al4.append(he("b", "", tab.name), he("small", "", N_(tab.span)));
      if (
        tab.mocs.some((moc) => moc.status === 1) ||
        tab.days.some((day) => day.mocs.some((moc) => moc.status === 1))
      ) {
        al4.append(he("span", "tpv-pdot"));
      }
      al4.addEventListener("click", () => this.pick(index));
      this.tabsEl.append(al4);
    });
    let al1 = this.tabs.length > 0;
    this.empty.classList.toggle("hidden", al1);
    this.empty.textContent = this.loaded ? "Hiện chưa có đợt tích tiêu nào." : "Đang tải…";
    for (let al2 of [this.hero, this.ladder, this.note, this.wrap]) {
      al2.classList.toggle("hidden", !al1);
    }
  }
  paintHero() {
    let al1 = this.cur();
    if (!al1) {
      return;
    }
    let al2 = this.view(al1);
    this.lbl.textContent = al1.day
      ? al2.kind === "nay"
        ? "Đã tiêu hôm nay"
        : "Đã tiêu ngày " + al2.day
      : "Đã tiêu";
    this.spent.textContent = getTextContent26(al2.spent);
    let mocCount = al2.mocs.length,
      mocCount2 = al2.mocs.filter((moc) => al2.spent >= moc.need).length,
      moc = al2.mocs.find((moc) => moc.need > al2.spent);
    this.note.textContent = "";
    if (al2.kind === "toi") {
      this.note.append("Ngày " + al2.day + " chưa tới, chỉ xem trước quà");
    } else {
      if (al2.kind === "qua") {
        this.note.append(
          al2.mocs.some((moc) => moc.status === 1)
            ? "Ngày " +
                al2.day +
                " đã qua · mốc đủ vẫn nhận bù tới hết sự kiện · đạt " +
                mocCount2 +
                "/" +
                mocCount +
                " mốc"
            : "Ngày " +
                al2.day +
                " đã qua, không tính thêm · đạt " +
                mocCount2 +
                "/" +
                mocCount +
                " mốc",
        );
      } else {
        if (moc) {
          this.note.append(
            "Mốc kế ",
            he("b", "", getTextContent26(moc.need)),
            " · còn " +
              getTextContent26(moc.need - al1.spent) +
              " TPoint · đã đạt " +
              mocCount2 +
              "/" +
              mocCount +
              " mốc",
          );
        } else {
          this.note.append("Đã đạt mọi mốc (" + mocCount2 + "/" + mocCount + ")");
        }
      }
    }
    this.fill.style.width = Math.round(Sk(al2.spent, al2.mocs) * 10) / 10 + "%";
    this.nac.textContent = "";
    al2.mocs.forEach((moc, index) => {
      let al8 = he("span", "tpv-v" + (al2.spent >= moc.need ? " is-dat" : ""));
      al8.style.left = ((index + 1) / mocCount) * 100 + "%";
      if (mocCount <= VALUE_811) {
        al8.append(he("i", "", getTextContent26(moc.need)));
      }
      this.nac.append(al8);
    });
    this.paintClock();
  }
  paintClock() {
    let tab = this.cur();
    if (tab) {
      let al2 = this.secs(tab);
      this.clock.textContent = "";
      if (tab.days.length && this.view(tab).kind === "qua") {
        this.clock.append(he("b", "", "Đã qua"));
        return;
      }
      this.clock.append(he("small", "", "Còn lại"), he("b", "", al2 >= 86400 ? Vo(al2) : Yc(al2)));
    }
  }
  paintList(al1) {
    let al2 = this.cur();
    this.inner.textContent = "";
    if (!al2) {
      this.scrollbar(false);
      return;
    }
    let set = new Set(),
      fragment = document.createDocumentFragment(),
      al5 = this.view(al2);
    if (al5.mocs.every((moc) => moc.items.every((item) => item.bind))) {
      fragment.append(he("div", "tpv-khoa", "Tất cả quà đều khoá."));
    }
    al5.mocs.forEach((moc, index) => fragment.append(this.moc(moc, al2, index, set, al5)));
    this.inner.append(fragment);
    agM(set, this.seam());
    this.refreshIcons();
    this.scrollbar(al1);
  }
  seam() {
    return this.o.items ? this.o.items() : undefined;
  }
  moc(moc, al2, index, set, al5) {
    let al6 = O_(moc.status, false);
    if (al5.kind === "toi" || (al5.kind === "qua" && moc.status !== 1)) {
      al6.act = false;
      if (al6.kind === "c" || al6.kind === "n") {
        al6.kind = "c";
        al6.text = al5.kind === "qua" ? "Đã qua" : "Chưa tới";
      }
    }
    let al7 = he("div", "tpv-hang st-" + al6.kind + (al5.spent >= moc.need ? " is-dat" : "")),
      coinElement = he("div", "tpv-coin", String(index + 1)),
      mocElement = he("div", "tpv-moc", getTextContent26(moc.need));
    mocElement.append(he("small", "", "TPoint tiêu"));
    let quaElement = he("div", "tpv-qua");
    for (let item of moc.items) {
      set.add(item.id);
      let node = he("span", "tpv-slot"),
        icoElement = he("i", "tpv-ico");
      icoElement.dataset.id = String(item.id);
      node.append(icoElement, he("b", "", "x" + getTextContent26(item.count)));
      agN(
        node,
        () => ({ id: item.id, count: item.count, bind: item.bind }),
        () => this.seam(),
      );
      quaElement.append(node);
    }
    let alb = he("button", "tpv-nut tpv-nut-" + al6.kind);
    alb.type = "button";
    alb.append(he("span", "", al6.text));
    if (al6.act && !this.busyAt) {
      alb.addEventListener("click", () => {
        if (!this.busyAt) {
          this.busyAt = Date.now();
          for (let alf of this.list.querySelectorAll(".tpv-nut-n")) {
            alf.disabled = true;
          }
          this.o.claim(al2.id, moc.order);
        }
      });
    } else {
      alb.disabled = true;
      alb.tabIndex = -1;
    }
    al7.append(coinElement, mocElement, quaElement, alb);
    return al7;
  }
  refreshIcons() {
    let al1 = this.seam();
    if (!(!al1 || typeof al1.def != "function")) {
      for (let al2 of this.list.querySelectorAll(".tpv-ico:not(.has-icon)")) {
        let al3 = al1.def(Number(al2.dataset.id)),
          icon = al3 ? al3.icon : 0;
        if (icon > 0) {
          al2.style.backgroundImage = 'url("' + iconPath2(icon) + "\x22)";
          al2.classList.add("has-icon");
        }
      }
    }
  }
  scrollbar(al1 = false) {
    let clientHeight = this.list.clientHeight;
    if (clientHeight > 0 && clientHeight !== this.vs.height) {
      this.vs.height = clientHeight;
      this.vs.node.style.height = clientHeight + "px";
    }
    this.vs.update(this.inner.offsetHeight, al1);
  }
};
export { View2, readRecord201 };
