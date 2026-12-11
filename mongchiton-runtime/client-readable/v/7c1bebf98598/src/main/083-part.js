import "./082-get-text-content.js";
import { b as buildLine2 } from "../martial-arts/kungfu-pill.js";
import { a as iconPath2 } from "../ui-kit/item-icon-url.js";
import { c as agM, d as agN } from "../ui-kit/item-tooltip-bindings.js";
import { V as Scroll } from "../ui-kit/art-loader.js";
import { i as ajU } from "../ui-kit/window-placement.js";
import {
  A_,
  Ae,
  LABELS34,
  LABELS35,
  NAP_TICH_LUY,
  NUMBERS32,
  N_,
  O_,
  Sk,
  Sq,
  VALUE_300012,
  VALUE_40003,
  Vo,
  Yc,
  getTextContent26,
  gr,
  textContent2,
} from "./082-get-text-content.js";
var View = class {
  constructor(al1, al2) {
    this.o = al2;
    this.visible = false;
    this.parts = { 1: null, 2: null, 3: null, 4: null };
    this.tab = 0;
    this.sel = {};
    this.autoSel = {};
    this.loaded = false;
    this.askedAt = 0;
    this.busyAt = 0;
    this.timer = 0;
    let root = al2.vao ? al2.vao.root : Ae("div", "ntl-window hidden");
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-label", NAP_TICH_LUY);
    this.root = root;
    let bodyElement = Ae("div", "ntl-body"),
      frameElement = al2.vao ? al2.vao.than : null;
    if (!frameElement) {
      let titlebarElement = Ae("div", "ntl-titlebar");
      titlebarElement.append(Ae("div", "ntl-title", NAP_TICH_LUY));
      let closeElement = Ae("button", "ntl-close");
      closeElement.type = "button";
      closeElement.setAttribute("aria-label", "Đóng");
      closeElement.addEventListener("click", () => this.close());
      titlebarElement.append(closeElement);
      frameElement = Ae("div", "ntl-frame");
      root.append(titlebarElement, frameElement);
    }
    this.cards = NUMBERS32.map((part) => {
      let cardElement = Ae("button", "ntl-card");
      cardElement.type = "button";
      let sub = Ae("small"),
        ket = Ae("span", "ntl-ket", "Đã kết thúc"),
        dot = Ae("span", "ntl-pdot hidden");
      cardElement.append(Ae("b", "", LABELS34[part]), sub, ket, dot);
      cardElement.addEventListener("click", () => this.pickTab(part));
      return { part: part, b: cardElement, sub: sub, ket: ket, dot: dot };
    });
    let cardsElement = Ae("div", "ntl-cards");
    cardsElement.append(...this.cards.map((card) => card.b));
    this.banner = Ae("div", "ntl-banner hidden", textContent2);
    this.desc = Ae("div", "ntl-desc hidden");
    this.descText = Ae("div", "ntl-desc-text");
    this.desc.append(this.descText);
    this.arrowL = Ae("button", "ntl-arrow ntl-arrow-l");
    this.arrowR = Ae("button", "ntl-arrow ntl-arrow-r");
    for (let [first, second, third] of [
      [this.arrowL, "Các ngày trước", -1],
      [this.arrowR, "Các ngày sau", 1],
    ]) {
      first.type = "button";
      first.setAttribute("aria-label", second);
      first.addEventListener("click", () => this.scrollDays(third));
    }
    this.strip = Ae("div", "ntl-strip");
    this.row = Ae("div", "ntl-strip-row");
    this.strip.append(this.row);
    this.strip.addEventListener("scroll", () => this.arrows());
    this.days = Ae("div", "ntl-days");
    this.days.append(this.arrowL, this.strip, this.arrowR);
    this.tt = Ae("div", "ntl-tt");
    this.bar = Ae("div", "ntl-bar");
    this.fill = Ae("div", "ntl-fill");
    this.bar.append(this.fill);
    this.moi = Ae("div", "ntl-moi");
    this.prog = Ae("div", "ntl-prog");
    this.prog.append(this.tt, this.bar, this.moi);
    this.dong = Ae("div", "ntl-dong");
    this.list = Ae("div", "ntl-list");
    this.inner = Ae("div", "ntl-inner");
    this.list.append(this.inner);
    this.wrap = Ae("div", "ntl-wrap");
    this.wrap.append(this.list);
    this.vs = new Scroll({
      parent: this.wrap,
      viewport: this.list,
      content: this.inner,
      x: 0,
      y: 0,
      height: 100,
    });
    this.vs.node.classList.add("ntl-vsb");
    this.empty = Ae("div", "ntl-empty hidden");
    bodyElement.append(
      cardsElement,
      this.banner,
      this.desc,
      this.days,
      this.prog,
      this.dong,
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
      this.tab = NUMBERS32.find((item) => this.parts[item]) || 0;
      for (let part of NUMBERS32) {
        this.autoSel[part] = true;
        this.autoDay(part);
      }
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
      if (this.o.onClose) {
        this.o.onClose();
      }
    }
  }
  setPart(part) {
    this.loaded = true;
    this.busyAt = 0;
    this.parts[part.part] = part.has ? Object.assign(part, { at: Date.now() }) : null;
    if (this.tab === 0 || !this.parts[this.tab]) {
      this.tab = NUMBERS32.find((item) => this.parts[item]) || 0;
    }
    this.autoDay(part.part);
    if (this.visible) {
      this.paint(true);
    }
  }
  autoDay(part) {
    let part2 = gr(part) ? this.parts[part] : null;
    if (
      part2 &&
      (this.autoSel[part] !== false || !part2.days.some((day) => day.day === this.sel[part]))
    ) {
      let day =
        part2.days.find((day) => day.status === 1) ||
        part2.days.find((day) => day.day === part2.cur) ||
        part2.days[0];
      this.sel[part] = day ? day.day : 0;
      this.autoSel[part] = true;
    }
  }
  pickTab(tab) {
    if (this.parts[tab] && this.tab !== tab) {
      this.tab = tab;
      this.paint();
    }
  }
  pickDay(day) {
    this.sel[this.tab] = day;
    this.autoSel[this.tab] = false;
    this.paint();
  }
  selDay() {
    return this.sel[this.tab] || 0;
  }
  left(part, left) {
    return Math.max(0, left - (Date.now() - part.at) / 1000);
  }
  tick() {
    this.paintProgress();
    let now = Date.now();
    for (let al2 of NUMBERS32) {
      let part = this.parts[al2];
      if (
        part &&
        part.state === 1 &&
        this.left(part, part.toMidnight) <= 0 &&
        now - this.askedAt > VALUE_40003
      ) {
        this.askedAt = now;
        this.o.send();
      }
    }
    if (this.busyAt && now - this.busyAt > VALUE_300012) {
      this.busyAt = 0;
      this.paintList(true);
    }
  }
  paint(al1 = false) {
    this.paintCards();
    this.paintDays();
    this.paintProgress();
    this.paintList(al1);
  }
  cur() {
    return this.parts[this.tab] || null;
  }
  paintCards() {
    let al1 = false;
    for (let card of this.cards) {
      let part = this.parts[card.part];
      card.b.classList.toggle("hidden", !part);
      if (!part) {
        continue;
      }
      al1 = true;
      card.b.classList.toggle("is-chon", this.tab === card.part);
      card.sub.textContent = N_(part.span) + " · " + (LABELS35[part.state] || "");
      card.ket.classList.toggle("hidden", part.state !== 2);
      let al6 = gr(card.part)
        ? part.days.some((day) => day.mocs.some((moc) => moc.status === 1))
        : part.mocs.some((moc) => moc.status === 1);
      card.dot.classList.toggle("hidden", !al6);
    }
    let al2 = this.cur();
    this.banner.classList.toggle("hidden", !(al2 && al2.state === 2));
    let desc = (al2 && al2.desc) || "";
    if (desc !== this.descHtml) {
      this.descHtml = desc;
      this.descText.textContent = "";
      if (desc) {
        buildLine2(this.descText, desc);
      }
    }
    this.desc.classList.toggle("hidden", !desc);
    this.empty.classList.toggle("hidden", al1);
    this.empty.textContent = this.loaded ? "Hiện chưa có đợt nạp tích luỹ nào." : "Đang tải…";
    this.prog.classList.toggle("hidden", !al1);
    this.wrap.classList.toggle("hidden", !al1);
  }
  paintDays() {
    let al1 = this.cur(),
      al2 = !!al1 && gr(al1.part);
    this.days.classList.toggle("hidden", !al2);
    this.row.textContent = "";
    if (!al2) {
      return;
    }
    let al3 = this.selDay(),
      al4 = al1.part === 4 ? "Tuần này" : "Hôm nay";
    for (let day of al1.days) {
      let al7 =
          day.status === 0
            ? "ntl-the-daqua"
            : day.status === 1
              ? "ntl-the-homnay"
              : "ntl-the-chuatoi",
        al8 = day.mocs.some((moc) => moc.status === 1) ? "Nhận bù" : "Đã qua",
        textContent =
          day.status === 0
            ? al8
            : day.status === 1
              ? al1.state === 2
                ? "Nhận nốt"
                : al4
              : "Xem trước",
        ala = Ae("button", "ntl-the " + al7 + (day.day === al3 ? " is-chon" : ""));
      ala.type = "button";
      ala.dataset.day = String(day.day);
      ala.append(Ae("b", "", A_(al1.part) + "\x20" + day.day), Ae("small", "", textContent));
      ala.addEventListener("click", () => this.pickDay(day.day));
      this.row.append(ala);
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
  mocs() {
    let al1 = this.cur();
    if (!al1) {
      return [];
    }
    if (!gr(al1.part)) {
      return al1.mocs;
    }
    let al2 = this.selDay(),
      day = al1.days.find((day) => day.day === al2);
    return day ? day.mocs : [];
  }
  paintProgress() {
    let part = this.cur();
    if (!part) {
      return;
    }
    let al2 = part.state === 2,
      al3 = (moi, al9, textContent, alb) => {
        moi.textContent = "";
        moi.append(al9);
        if (textContent != null) {
          moi.append(Ae("b", "", textContent), alb || "");
        }
      },
      al4 = this.selDay(),
      day = gr(part.part) ? part.days.find((day) => day.day === al4) : null,
      mocs = this.mocs(),
      al7 = 0;
    this.dong.classList.add("hidden");
    if (gr(part.part)) {
      let status = day ? day.status : 1,
        al9 = A_(part.part) + "\x20" + al4,
        ala = () =>
          part.part === 4
            ? al3(this.moi, "Sang tuần mới sau ", Vo(this.left(part, part.toMidnight)))
            : al3(this.moi, "Làm mới lúc 00:00 · còn ", Yc(this.left(part, part.toMidnight)));
      if (part.state === 0) {
        al3(this.tt, "Đợt chưa mở");
        al3(this.moi, "Mở sau ", Vo(this.left(part, part.left)));
      } else {
        if (status === 0 && day && Sq(day)) {
          al3(this.tt, al9 + " đã qua · mốc đủ vẫn nhận bù được");
          al7 = mocs.length
            ? (mocs.filter((moc) => moc.status === 1 || moc.status === 2).length / mocs.length) *
              100
            : 0;
          if (al2) {
            al3(this.moi, "Đợt đã kết thúc · nhận nốt còn ", Yc(this.left(part, part.left)));
          } else {
            ala();
          }
        } else {
          if (status === 0) {
            al3(this.tt, al9 + " đã qua, không nhận bù");
            if (al2) {
              al3(this.moi, "Đợt đã kết thúc");
            } else {
              ala();
            }
          } else {
            if (status === 2) {
              al3(this.tt, al9 + " chưa tới, chỉ xem trước quà");
              ala();
            } else {
              al3(
                this.tt,
                "Đã nạp " + A_(part.part).toLowerCase() + "\x20" + (part.cur || al4) + ":\x20",
                getTextContent26(part.paid),
                " TPoint",
              );
              al7 = Sk(part.paid, mocs);
              if (al2) {
                al3(this.moi, "Đợt đã kết thúc · nhận nốt còn ", Yc(this.left(part, part.left)));
              } else {
                ala();
              }
            }
          }
        }
      }
    } else {
      if (part.part === 3) {
        al3(this.tt, "Hôm nay đã nạp: ", getTextContent26(part.paid), " TPoint");
        let alb = (moc) => Math.min(moc.got || 0, moc.need),
          alc = mocs.length ? Math.min(...mocs.map((moc) => moc.thr || 0)) : 0;
        al7 = alc > 0 ? Math.min(100, (part.paid / alc) * 100) : 0;
        if (part.state === 0) {
          al3(this.moi, "Mở sau ", Vo(this.left(part, part.left)));
        } else {
          if (al2) {
            al3(this.moi, "Đợt đã kết thúc · nhận nốt còn ", Yc(this.left(part, part.left)));
          } else {
            al3(this.moi, "Làm mới lúc 00:00 · còn ", Yc(this.left(part, part.toMidnight)));
          }
        }
        this.dong.classList.remove("hidden");
        let ald =
          " · " +
          mocs.filter((moc) => alb(moc) >= moc.need).length +
          "/" +
          mocs.length +
          " mốc đã đạt";
        if (part.state === 0) {
          al3(this.dong, "Mở sau ", Vo(this.left(part, part.left)), ald);
        } else {
          if (al2) {
            al3(this.dong, "Đợt đã kết thúc · nhận nốt còn ", Vo(this.left(part, part.left)), ald);
          } else {
            al3(this.dong, "Còn ", Vo(this.left(part, part.left)), ald);
          }
        }
      } else {
        al3(this.tt, "Tổng đã nạp trong đợt: ", getTextContent26(part.paid), " TPoint");
        al7 = Sk(part.paid, mocs);
        let moc = mocs.find((moc) => moc.need > part.paid);
        if (moc) {
          if (al2) {
            al3(this.moi, "Mốc kế: " + getTextContent26(moc.need) + " · đã đóng");
          } else {
            al3(
              this.moi,
              "Mốc kế ",
              getTextContent26(moc.need),
              " · còn " + getTextContent26(moc.need - part.paid),
            );
          }
        } else {
          al3(this.moi, mocs.length ? "Đã đạt mọi mốc" : "");
        }
        this.dong.classList.remove("hidden");
        let alf =
          " · " +
          mocs.filter((moc) => part.paid >= moc.need).length +
          "/" +
          mocs.length +
          " mốc đã đạt";
        if (part.state === 0) {
          al3(this.dong, "Mở sau ", Vo(this.left(part, part.left)), alf);
        } else {
          if (al2) {
            al3(this.dong, "Đợt đã kết thúc · nhận nốt còn ", Vo(this.left(part, part.left)), alf);
          } else {
            al3(this.dong, "Còn ", Vo(this.left(part, part.left)), alf);
          }
        }
      }
    }
    this.fill.style.width = Math.round(al7 * 10) / 10 + "%";
    this.bar.classList.toggle("is-vo", gr(part.part) && !!day && day.status !== 1 && !Sq(day));
  }
  paintList(al1) {
    let al2 = this.cur();
    this.inner.textContent = "";
    if (!al2) {
      this.scrollbar(false);
      return;
    }
    let index = al2.state === 2,
      set = new Set(),
      fragment = document.createDocumentFragment();
    if (this.mocs().length && this.mocs().every((moc) => moc.items.every((item) => item.bind))) {
      fragment.append(Ae("div", "ntl-khoa", "Tất cả quà đều khoá."));
    }
    for (let moc of this.mocs()) {
      fragment.append(this.moc(moc, al2, index, set));
    }
    this.inner.append(fragment);
    agM(set, this.seam());
    this.refreshIcons();
    this.scrollbar(al1);
  }
  seam() {
    return this.o.items ? this.o.items() : undefined;
  }
  moc(moc, al2, index, set) {
    let al5 = O_(moc.status, index),
      al6 = al2.part === 3,
      al7 = Ae("div", "ntl-hang st-" + al5.kind + (al6 ? " is-ngay" : "")),
      mocElement = Ae(
        "div",
        "ntl-moc",
        al6 ? getTextContent26(moc.need) + " ngày" : getTextContent26(moc.need),
      );
    mocElement.append(
      Ae(
        "small",
        "",
        al6
          ? Math.min(moc.got || 0, moc.need) +
              "/" +
              moc.need +
              " ngày đạt mốc " +
              getTextContent26(moc.thr) +
              " TPoint"
          : "TPoint",
      ),
    );
    let quaElement = Ae("div", "ntl-qua");
    for (let item of moc.items) {
      set.add(item.id);
      let node = Ae("span", "ntl-slot"),
        icoElement = Ae("i", "ntl-ico");
      icoElement.dataset.id = String(item.id);
      node.append(icoElement, Ae("b", "", "x" + getTextContent26(item.count)));
      agN(
        node,
        () => ({ id: item.id, count: item.count, bind: item.bind }),
        () => this.seam(),
      );
      quaElement.append(node);
    }
    let ala = Ae("button", "ntl-nut ntl-nut-" + al5.kind);
    ala.type = "button";
    ala.append(Ae("span", "", al5.text));
    if (al5.act && !this.busyAt) {
      ala.addEventListener("click", () => {
        if (!this.busyAt) {
          this.busyAt = Date.now();
          for (let ale of this.list.querySelectorAll(".ntl-nut-n")) {
            ale.disabled = true;
          }
          this.o.claim(al2.line, moc.order);
        }
      });
    } else {
      ala.disabled = true;
      ala.tabIndex = -1;
    }
    al7.append(mocElement, quaElement, ala);
    return al7;
  }
  refreshIcons() {
    let al1 = this.seam();
    if (!(!al1 || typeof al1.def != "function")) {
      for (let al2 of this.list.querySelectorAll(".ntl-ico:not(.has-icon)")) {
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
export { View };
