import "../../items/bag-mobile-kit.js";
import {
  A as getWin,
  D as getXem,
  F as buildNut,
  M as buildLopChuGiai,
  ea as getArea,
  p as C,
  q as M,
  r as buildChu,
  s as T,
} from "../../ui-kit/mobile-window.js";
import "../mount-list.js";
import "../../quests/daily-quest-labels.js";
import "../../items/depot-expansion.js";
import {
  Pa as Gear,
  Qa as az,
  Sa as buildRepeat,
  la as VALUE_21,
  ma as VALUE_222,
  na as VALUE_232,
  oa as VALUE_24,
} from "../mount-window.js";
import "../../items/bag-window.js";
import "../../rendering/canvas-image.js";
import "../../items/expand-bag-prompt.js";
import "../../items/item-menu.js";
import { d as aS, e as getTextContent3, g as aU } from "../../ui-kit/progress-bar.js";
import "../../ui-kit/text-fit.js";
import "../../ui-kit/tooltip-close-button.js";
import "../../items/item-actions.js";
import "../../items/item-store.js";
import "../../items/item-descriptions.js";
import "../../equipment/equipment-attributes.js";
import "../../ui-kit/item-icon-url.js";
import "../../ui-kit/item-icon.js";
import "../../rewards/reward-text.js";
import "../../ui-kit/item-tooltip-bindings.js";
import "../../ui-kit/art-button.js";
import "../../ui-kit/rich-text.js";
import "../../ui-kit/ui-scale.js";
import "../../ui-kit/title-tooltip.js";
import "../../core/hotkeys-and-open-events.js";
import "../../core/core-packets.js";
import "../../ui-kit/tooltip-placement.js";
import "../../ui-kit/art-loader.js";
import "../../ui-kit/alert-dialog.js";
import "../../ui-kit/window-placement.js";
import "../../ui-kit/art-cache.js";
import "../../core/browser-support.js";
import "../../core/event-bus.js";
import { x as getSrc2 } from "../../core/environment.js";
import "../../core/resource-decryption.js";
import "../../rendering/swf-frame-reader.js";
import "../../core/export-namespace.js";
var LABELS = Object.freeze({ grenze: '"MK Grenze"', slab: '"MK Roboto Slab"' });
var Rt = null;
function si(b1, size, fam) {
  Rt = Rt || document.createElement("canvas").getContext("2d");
  let b4 = LABELS[fam];
  Rt.font = "500 " + size + "px " + b4;
  return Rt.measureText(b1).width;
}
function os(part, size, w, fam) {
  let b5 = 1,
    text = "";
  for (let b7 of part.match(/[^ ]* |[^ ]+/g) || [""]) {
    if (text && si((text + b7).trimEnd(), size, fam) > w) {
      b5++;
      text = b7;
    } else {
      text += b7;
    }
  }
  return b5;
}
function j(b1, name, b3) {
  let { w, h, base: base = 18, min: min = 11, tren: tren = 0 } = b3,
    match = name.match(/[^ ]* |[^ ]+/g) || [""],
    record = null;
  for (let size = base; size >= min && !record; size--) {
    if (si(name.trimEnd(), size, "grenze") <= w) {
      record = { size: size, lines: [name] };
    } else {
      if (h >= size * 2 && match.length > 1) {
        let record2 = null;
        for (let index = 1; index < match.length; index++) {
          let lines = [match.slice(0, index).join(""), match.slice(index).join("")],
            bf = Math.max(...lines.map((line) => si(line.trimEnd(), size, "grenze"))),
            score = [bf > w ? 2 : match[index].startsWith("(") ? 0 : 1, bf];
          if (
            bf <= w &&
            (!record2 ||
              score[0] < record2.score[0] ||
              (score[0] === record2.score[0] && score[1] < record2.score[1]))
          ) {
            record2 = { size: size, lines: lines, score: score };
          }
        }
        record = record2;
      }
    }
  }
  record = record || { size: min, lines: [name] };
  b1.textContent = "";
  record.lines.forEach((line, index) => {
    if (index > 0) {
      b1.append(document.createElement("br"));
    }
    b1.append(line.trimEnd());
  });
  b1.style.fontSize = record.size + "px";
  if (record.lines.length > 1) {
    b1.style.lineHeight = Math.floor(h / record.lines.length) + "px";
    b1.style.height = h + "px";
    b1.style.marginTop = -tren + "px";
    b1.style.overflow = "visible";
  }
  return record;
}
function H(moTa, b2) {
  let { w, h, base: base = 15, min: min = 10, lh: b7 = 1.35, fam: fam = "slab" } = b2,
    parts = moTa.textContent.split("\x0a"),
    size = base;
  for (
    ;
    size > min &&
    !(parts.reduce((total, part) => total + os(part, size, w, fam), 0) * size * b7 <= h);
    size -= 0.5
  ) {}
  moTa.style.fontSize = size + "px";
  moTa.style.lineHeight = Math.round(size * b7 * 10) / 10 + "px";
  return size;
}
var LABELS2 = Object.freeze({
  VANG: "#f4ed8a",
  NGOC: "#73eebb",
  CAM: "#ffba2f",
  XANH: "#38ff26",
  DO: "#ff3a3a",
  TRANG: "#ffffff",
});
function Tt() {
  return aU(
    getTextContent3("Ride#增加生命增加内力增加体力增加攻击增加防御增加暴击增加闪避增加", [""]),
  )
    .map((item) => item.text)
    .join("")
    .split("\x0a")
    .map((item) => item.trim())
    .filter(Boolean);
}
function buildI(vao, b2, x, y, w, h) {
  let b7 = M(C("div", "mtc-i mtc-i-" + b2), { x: x, y: y, w: w, h: h });
  vao.append(b7);
  return b7;
}
function buildT(vao, text, b3, x, y, w, h) {
  let b8 = M(C("div", "mtc-t " + (b3 || ""), text), { x: x, y: y, w: w, h: h });
  vao.append(b8);
  return b8;
}
function getTen(vao, chonThu, x, y, w) {
  let tieuElement = M(C("div", "mtc-tieu"), { x: x, y: y, w: w, h: 33 }),
    firstChild = buildChu(chonThu, "the-chon");
  tieuElement.append(firstChild);
  vao.append(tieuElement);
  return { el: tieuElement, dat: (textContent) => T(firstChild, textContent) };
}
function buildNhom(vao, b2 = false) {
  let b3 = C("div", "mtc-nhom" + (b2 ? " hidden" : ""));
  vao.append(b3);
  return b3;
}
function buildLine(b1, loi) {
  b1.textContent = "";
  for (let b3 of aU(loi)) {
    let b4 = C("span", "", b3.text);
    if (b3.color) {
      b4.style.color = b3.color;
    }
    if (b3.underline) {
      b4.style.textDecoration = "underline";
    }
    b1.append(b4);
  }
  b1.style.whiteSpace = "pre-line";
}
function iconPath(icon) {
  return icon > 0 ? getSrc2("/res/data/ico_jpg/icon_" + icon + ".jpg") : "";
}
function buildNc(moRong, b2, b3, b4 = {}) {
  moRong.classList.add("mtc-nc");
  moRong.style.setProperty("--nc-w", b2 + "px");
  moRong.style.setProperty("--nc-h", b3 + "px");
  for (let b5 of ["t", "b", "l", "r"]) {
    moRong.style.setProperty("--nc-" + b5, (b4[b5] || 0) + "px");
  }
  return moRong;
}
function getUpCheck(tick, b2 = {}) {
  tick.el.classList.remove("mk-cham");
  buildNc(tick.el, 40, 33, b2);
  return tick;
}
function R(aohoaBtn, b2) {
  aohoaBtn.addEventListener("contextmenu", (event) => {
    event.preventDefault();
    b2(event);
  });
}
function buildGiai(neo, textContent, w = 350) {
  let lopChuGiai = buildLopChuGiai({ neo: neo, w: w });
  if (typeof textContent == "string") {
    let giaiElement = C("div", "mtc-giai");
    buildLine(giaiElement, textContent);
    lopChuGiai.noiDung.append(giaiElement);
  } else {
    lopChuGiai.noiDung.append(...textContent);
  }
  lopChuGiai.datCho();
  return lopChuGiai;
}
function buildHop(b1) {
  let b2 = false,
    win = getWin({
      tieuDe: b1.tieuDe,
      x: b1.x,
      y: b1.y,
      w: b1.w,
      h: b1.h,
      tieuDeW: b1.tieuDeW || 300,
      hoaVan: false,
      ten: "mtc-hop",
      onDong: () => b4(null),
    });
  win.el.dataset.stack = "modal";
  win.el.insertBefore(C("div", "mk-che"), win.el.firstChild);
  function b4(chay) {
    if (!b2) {
      b2 = true;
      win.huy();
      if (chay) {
        chay();
      } else {
        if (b1.onHuy) {
          b1.onHuy();
        }
      }
    }
  }
  win.them(getXem({ kieu: "toi", x: win.x + 1, y: win.y + 36, w: win.w - 2, h: win.h - 36 - 1 }));
  let b5 = M(C("div", "mtc-hop-chu" + (b1.trai ? " is-trai" : "")), {
    x: win.x + 30,
    y: win.y + (b1.loiY != null ? b1.loiY : 45),
    w: win.w - 60,
    h: b1.loiH,
  });
  buildLine(b5, b1.loi);
  win.them(b5);
  let b6 = b1.nut.map((item) => item.w || 200),
    x = 10,
    b8 = b6.reduce((total, bb) => total + bb, 0) + x * (b6.length - 1),
    x2 = win.x + (win.w - b8) / 2;
  b1.nut.forEach((item, index) => {
    win.them(
      buildNut({
        chu: item.chu,
        kieu: item.kieu || "to",
        x: x2,
        y: win.y + (b1.nutY != null ? b1.nutY : win.h - 65 - 25),
        w: b6[index],
        khe: { x: x },
        onBam: () => b4(item.chay || (() => {})),
      }),
    );
    x2 += b6[index] + x;
  });
  if (b1.them) {
    b1.them(win);
  }
  win.hien();
  return { win: win, dong: () => b4(() => {}) };
}
var layout = Object.freeze({
  base: { [VALUE_21]: [0, 0], [VALUE_232]: [448, 0], [VALUE_222]: [0, 92], [VALUE_24]: [448, 92] },
  extra: {},
});
function ot(data, mount) {
  let flag = !!(mount && mount.god),
    b4 = (b7) => (data ? data[b7] : 1),
    b5 = (b7) => String((flag && Number(b7)) || 0),
    xanh = flag ? LABELS2.XANH : LABELS2.DO;
  return (
    "<font color='" +
    xanh +
    "\x27>" +
    getTextContent3(flag ? "#梦幻神丹已激活" : "#梦幻神丹未激活") +
    "</font><br><font color='" +
    LABELS2.CAM +
    "\x27>" +
    getTextContent3("#总梦幻度越高，则坐骑为您加成的额外附加属性就会越高，最大可翻倍加成") +
    "</font><br><font color='" +
    LABELS2.VANG +
    "\x27>" +
    getTextContent3("#总梦幻度：") +
    b4("dream") +
    "%<br>" +
    getTextContent3("#总梦幻度") +
    "=\x20" +
    getTextContent3("#悟性梦幻度") +
    "+" +
    getTextContent3("#四项潜力梦幻度") +
    "+" +
    getTextContent3("#技能梦幻度") +
    "+" +
    getTextContent3("#本坐骑使用梦幻丹颗数") +
    "*1%</font><br><font color='" +
    LABELS2.NGOC +
    "\x27>" +
    getTextContent3("#坐骑悟性梦幻度：") +
    b4("dreamSavvy") +
    "% (" +
    getTextContent3("#当前悟性") +
    " / " +
    getTextContent3("#悟性最大值") +
    " / 10 * 100%)<br>" +
    getTextContent3("#四项潜力梦幻度：") +
    b4("dreamPot") +
    "% (" +
    getTextContent3("#四项潜力当前值之和") +
    " / " +
    getTextContent3("#四项潜力最大值之和") +
    " / 3 * 100%)<br>" +
    getTextContent3("#坐骑技能梦幻度：") +
    b4("dreamSkill") +
    "% (" +
    getTextContent3("#当前技能数量") +
    " / " +
    getTextContent3("#最大技能数量") +
    " / 10 * 100%)<br>" +
    getTextContent3("#梦幻丹追加比例：") +
    b4("dreamPills") +
    "%<br>" +
    getTextContent3("#本坐骑使用梦幻丹颗数：") +
    b4("dreamPills") +
    "</font><br><font color='" +
    xanh +
    "\x27>" +
    getTextContent3("#攻击:+") +
    b5(mount && mount.godAtk) +
    "   " +
    getTextContent3("#防御:+") +
    b5(mount && mount.godDef) +
    "   " +
    getTextContent3("#血量上限:+") +
    b5(mount && mount.godHp) +
    "</font>"
  );
}
var NUMBERS = [200612, 200613];
var LABELS3 = Object.freeze({
  chonThu: "Chọn một thú cưỡi",
  chonKyNang: "Chọn kỹ năng muốn tái tạo",
  taiTaoThanh: "Tái tạo kỹ năng đã chọn thành",
  truongThanh: "Trưởng thành",
  potGioiHan: "Tiềm năng Đơn thú cưỡi chỉ giới hạn dùng cho [Sư Tử] trở lên",
});
var ei = (textContent) => textContent.replace(/^\s*\d+\s*[:：.]\s*/, "").trim();
var FrameView = class {
  constructor(deps, b2) {
    this.deps = deps;
    this.kind = b2.kind;
    this.selected = 0;
    this.data = null;
    this.avatarSeq = 0;
    let win = (this.win = getWin({
        tieuDe: b2.tieuDe,
        x: b2.x,
        y: b2.y,
        w: b2.w,
        h: b2.h,
        tieuDeW: b2.tieuDeW,
        ten: "mtc-frame",
        onDong: () => this.dong(),
      })),
      vao = (this.f = win.el),
      { sx: x, sy: y } = b2;
    buildI(vao, "dan-tab", x - 223, y - 2, 214, 222.5);
    this.dem = getTen(vao, "", x - 222, y + 4, 212);
    this.ds = M(C("div", "mtc-ds"), { x: x - 211, y: y + 53, w: 190, h: 166 });
    vao.append(this.ds);
    buildI(vao, "dan-stat", x, y, 530, 219);
    this.avatar = C("div", "mtc-avatar");
    vao.append(this.avatar);
    this.avatarBox = { cx: x + 265, cy: y + 116, boxW: 300, boxH: 130 };
    this.gear = new Gear({ layout: layout, items: deps.items });
    this.gear.root.classList.add("mtc-gear");
    M(this.gear.root, { x: x + 10, y: y + 55 });
    vao.append(this.gear.root);
    this.ten = getTen(vao, LABELS3.chonThu, x + 75, y + 3, 380);
    this.cap = buildT(vao, "", "mtc-giua", x + 425, y + 8, 94);
    let moRong = buildI(vao, "thanh-mh", x + 153, y + b2.mhDy, 223.5, 22.6);
    moRong.classList.add("mtc-mh");
    buildNc(moRong, 223.5, 22.6, { t: 30, b: 5 });
    moRong.dataset.vlTap = "1";
    moRong.addEventListener("click", () => this.data && buildGiai(moRong, this.mhLoi(), 653));
    this.mhDay = M(C("div", "mtc-mh-day"), { x: x + 172, y: y + b2.mhDy + 7, w: 0 });
    vao.append(this.mhDay);
  }
  mhLoi() {
    return ot(this.data, null);
  }
  get visible() {
    return this.win.mo;
  }
  show() {
    let flag = !this.visible;
    this.win.hien();
    if (flag) {
      this.selected = 0;
      this.loadList();
    }
  }
  raise() {
    this.win.hien();
  }
  close() {
    this.win.dong();
  }
  dong() {
    this.gear.hideTip();
  }
  loadList() {
    let { list } = this.deps.mounts();
    this.reset();
    this.selected = 0;
    this.renderList();
    let id = list.length > 0 ? list[0].id : 0;
    if (id > 0) {
      this.pick(id, false);
    }
  }
  renderList() {
    let { list, maxSlot, rideId } = this.deps.mounts();
    this.dem.dat(getTextContent3("#携带数量") + "\x20" + list.length + "/" + maxSlot);
    this.ds.textContent = "";
    list.forEach((item, index) => {
      let b6 = M(
          C("div", "mtc-dong mk-dong mk-dong--ds" + (item.id === this.selected ? " is-chon" : "")),
          { x: 0, y: 51.1 * index },
        ),
        o40Element = C("div", "mtc-o40 is-thu"),
        iconElement = C("div", "mtc-icon"),
        b9 = iconPath(item.icon);
      if (b9) {
        iconElement.style.backgroundImage = 'url("' + b9 + "\x22)";
      }
      o40Element.append(iconElement);
      if (item.id === rideId) {
        o40Element.append(C("div", "mtc-trang-thai zq-art-ride-state-qi"));
      }
      let tElement = C("div", "mtc-t mtc-ten"),
        bb = C("span");
      j(bb, item.name, { w: 134, h: 26, tren: 3 });
      tElement.append(bb, C("span", "mtc-mong", item.grade + "\x20" + getTextContent3("#级")));
      b6.append(o40Element, tElement);
      b6.dataset.vlTap = "1";
      b6.addEventListener("click", () => this.pick(item.id, true));
      this.ds.append(b6);
    });
  }
  pick(selected, b2) {
    if (b2) {
      this.reset();
    }
    this.selected = selected;
    this.data = null;
    this.renderList();
    this.deps.show(this.kind, selected);
  }
  mountsChanged() {
    if (!this.visible) {
      return;
    }
    let { list } = this.deps.mounts();
    if (this.selected > 0 && !list.some((item) => item.id === this.selected)) {
      this.loadList();
      return;
    }
    this.renderList();
  }
  reselect(selected) {
    let { list } = this.deps.mounts();
    if (list.some((item) => item.id === selected)) {
      this.selected = selected;
      this.renderList();
    }
  }
  reset() {
    this.gear.set([]);
    this.ten.dat(LABELS3.chonThu);
    this.cap.textContent = "";
    this.mhDay.style.width = "0";
    this.avatarSeq++;
    buildRepeat(this.avatar, null, this.avatarBox);
    this.data = null;
  }
  onDan(data) {
    if (!this.visible || data.kind !== this.kind || data.id !== this.selected) {
      return false;
    }
    this.data = data;
    this.ten.dat(data.name);
    this.cap.textContent = getTextContent3("#等级") + "\x20" + data.grade;
    this.mhDay.style.width = (186 * Math.min(Math.max(data.dream, 0), 100)) / 100 + "px";
    this.gear.set(data.gear);
    let b2 = ++this.avatarSeq;
    buildRepeat(this.avatar, null, this.avatarBox);
    az(data.avatar).then((result) => {
      if (b2 === this.avatarSeq) {
        buildRepeat(this.avatar, result, this.avatarBox);
      }
    });
    return true;
  }
};
function getOMoi(vao, x, y, b4) {
  let moRong = M(C("div", "mtc-ky"), { x: x, y: y });
  buildNc(moRong, 60, 60, { t: 8, b: 8, l: 4, r: 4 });
  let kyIconElement = C("div", "mtc-ky-icon");
  moRong.append(kyIconElement);
  if (b4) {
    moRong.dataset.vlTap = "1";
    moRong.addEventListener("click", b4);
  }
  vao.append(moRong);
  return {
    o: moRong,
    datId(id) {
      let b8 = id ? aS(id) : null,
        b9 = b8 ? iconPath(b8.icon) : "";
      kyIconElement.style.backgroundImage = b9 ? 'url("' + b9 + "\x22)" : "";
    },
  };
}
function hs(b1) {
  let textContent = getTextContent3(b1.useway === 1 ? "#主动技能" : "#被动技能"),
    text = "";
  if (b1.tuijian === 1) {
    text =
      "<font color='" + LABELS2.XANH + "'>【" + getTextContent3("#推荐骑乘坐骑学习") + "】</font>";
  } else {
    if (b1.tuijian === 2) {
      text =
        "<font color='" +
        LABELS2.VANG +
        "'>【" +
        getTextContent3("#推荐出战坐骑学习") +
        "】</font>";
    }
  }
  return (
    "<font color='" +
    LABELS2.XANH +
    "'>【" +
    b1.name +
    "】</font><font color='" +
    LABELS2.TRANG +
    "'>【" +
    textContent +
    "】</font>" +
    text
  );
}
var List = class {
  constructor(onPick) {
    this.onPick = onPick;
    let win = (this.win = getWin({
      tieuDe: getTextContent3("#坐骑技能大全"),
      x: 320,
      y: 25,
      w: 641,
      h: 695,
      tieuDeW: 288,
      hoaVan: false,
      ten: "mtc-frame",
      onDong: () => this.dong(),
    }));
    this.ds = getArea({
      x: 350,
      y: 89,
      w: 586,
      rong: 557,
      h: 596,
      dongCao: 147,
      khe: 10,
      kieu: "tron",
      thanh: { x: 561, y: 2, h: 596 },
      vao: win.el,
      veDong: (b3, b4, b5) => this.veDong(b3, b5),
    });
  }
  get visible() {
    return this.win.mo;
  }
  veDong(b1, vao) {
    buildI(vao, "sk-dong", 0, 0, 557, 147);
    buildI(vao, "sk-o", 18.5, 40, 63, 63);
    getOMoi(vao, 20, 41.5, null).datId(b1.id);
    let slabElement = buildT(vao, "", "mtc-slab", 100, 16.5, 321, 25);
    buildLine(slabElement, hs(b1));
    slabElement.style.whiteSpace = "nowrap";
    let moTa = buildT(vao, "", "mtc-slab mtc-ngoc", 100, 51.5, 321, 75);
    buildLine(
      moTa,
      b1.desc.replace(/^(\[[^\]]*\])/, "<font color='" + LABELS2.CAM + "'>$1</font>"),
    );
    moTa.style.whiteSpace = "normal";
    H(moTa, { w: 321, h: 75 });
    buildNut({
      chu: getTextContent3("#选择"),
      kieu: "nho",
      x: 441,
      y: 51.5,
      w: 96,
      h: 40,
      vao: vao,
      onBam: () => this.onPick(b1.id),
    });
  }
  hien(b1) {
    this.win.hien();
    this.ds.datDs(b1);
  }
  dong() {
    this.win.dong();
  }
};
export {
  FrameView,
  H,
  LABELS2,
  LABELS3,
  List,
  NUMBERS,
  R,
  Tt,
  buildGiai,
  buildHop,
  buildI,
  buildLine,
  buildNc,
  buildNhom,
  buildT,
  ei,
  getOMoi,
  getTen,
  getUpCheck,
  iconPath,
  j,
  layout,
  ot,
};
