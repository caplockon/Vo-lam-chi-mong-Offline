import "./3-ride-attr-window.js";
import {
  A as getWin,
  C as buildBang,
  D as getXem,
  E as buildMuc,
  F as buildNut,
  ea as getArea,
  p as C,
  q as M,
} from "../../ui-kit/mobile-window.js";
import {
  c as LABELS7,
  d as LABELS8,
  e as a3,
  f as getSrc,
  g as a5,
  h as MountList2,
  j as textContent,
  k as getTextContent,
  l as getColor,
  m as aa,
} from "../mount-list.js";
import { a as LABELS9 } from "../../quests/daily-quest-labels.js";
import {
  Da as VALUE_1,
  Ea as VALUE_2,
  Fa as VALUE_32,
  Ga as VALUE_4,
  Ra as aA,
  Sa as buildRepeat,
} from "../mount-window.js";
import { b as LABELS11, e as getTextContent3, q as FaceView } from "../../ui-kit/progress-bar.js";
import { b as HUY_BO } from "../../ui-kit/alert-dialog.js";
import { LABELS2, R, buildGiai, buildI, buildLine, buildNhom, buildT, j } from "./1-frame-view.js";
function buildFrame(mounts, b2) {
  let win = getWin({
      tieuDe: "Thông báo",
      x: 430,
      y: 215,
      w: 420,
      h: 315,
      tieuDeW: 288,
      hoaVan: false,
      ten: "mtc-frame mtc-chon-exp",
      onDong: () => win.huy(),
    }),
    vao = win.el;
  buildI(vao, "nen-nop", 450, 257, 380, 193);
  buildT(vao, "Chọn thú cưỡi nhận exp:", "mtc-giua", 450, 267, 380);
  let dsElement = M(C("div", "mtc-ds"), { x: 460, y: 304, w: 360, h: 136 });
  vao.append(dsElement);
  mounts.forEach((mount, index) => {
    let vao = M(C("div", "mtc-dong-nop"), { x: 0, y: 47 * index });
    j(buildT(vao, "", "mtc-cat", 20, 7.5, 240), mount.name, { w: 240, h: 27 });
    buildT(vao, mount.grade + "\x20" + getTextContent3("#级"), "mtc-giua", 260, 7.5, 100);
    vao.dataset.vlTap = "1";
    vao.addEventListener("click", () => {
      win.huy();
      b2(mount.id);
    });
    dsElement.append(vao);
  });
  buildNut({
    chu: HUY_BO,
    kieu: "nho",
    x: 580,
    y: 470,
    w: 120,
    h: 40,
    vao: vao,
    onBam: () => win.huy(),
  });
  win.hien();
  return win;
}
function buildFrame2(list, onSubmit, onInfo) {
  let id = list.length > 0 ? list[0].id : 0,
    win = getWin({
      tieuDe: LABELS9["SubmitRidePopWindow#任务坐骑提交"],
      x: 430,
      y: 215,
      w: 420,
      h: 315,
      tieuDeW: 288,
      hoaVan: false,
      ten: "mtc-frame",
      onDong: () => win.huy(),
    }),
    vao = win.el;
  buildI(vao, "nen-nop", 450, 257, 380, 193);
  buildT(vao, LABELS9["SubmitRidePopWindow#0"] + ":", "", 450, 267, 380).classList.add("mtc-giua");
  let dsElement = M(C("div", "mtc-ds"), { x: 460, y: 304, w: 360, h: 136 });
  vao.append(dsElement);
  let b8 = list.map((item, index) => {
      let vao = M(C("div", "mtc-dong-nop" + (item.id === id ? " is-chon" : "")), {
        x: 0,
        y: 47 * index,
      });
      j(buildT(vao, "", "mtc-cat", 20, 7.5, 240), item.name, { w: 240, h: 27 });
      buildT(vao, item.grade + "\x20" + LABELS9["级"], "mtc-giua", 260, 7.5, 100);
      vao.dataset.vlTap = "1";
      vao.addEventListener("click", () => {
        id = item.id;
        b8.forEach((item, index2) => item.classList.toggle("is-chon", index2 === index));
      });
      dsElement.append(vao);
      return vao;
    }),
    vao2 = buildNhom(vao);
  buildNut({
    chu: LABELS9["提交"],
    kieu: "nho-vang",
    x: 450,
    y: 470,
    w: 120,
    h: 40,
    khe: { x: 10 },
    tat: id === 0,
    vao: vao2,
    onBam: () => {
      let ba = id;
      win.huy();
      if (ba > 0) {
        onSubmit(ba);
      }
    },
  });
  buildNut({
    chu: LABELS9["查看"],
    kieu: "nho",
    x: 580,
    y: 470,
    w: 120,
    h: 40,
    khe: { x: 10 },
    tat: id === 0,
    vao: vao2,
    onBam: () => id > 0 && onInfo(id),
  });
  buildNut({
    chu: LABELS9["取消"],
    kieu: "nho",
    x: 710,
    y: 470,
    w: 120,
    h: 40,
    khe: { x: 10 },
    vao: vao2,
    onBam: () => win.huy(),
  });
  win.hien();
  return win;
}
var x = 110;
var y = 33;
var dongCao = 92;
var khe = 8;
var avatarBox = { cx: 38, cy: 46, boxW: 64, boxH: 80 };
var avatarBox2 = { cx: 337, cy: 150, boxW: 320, boxH: 180 };
var VALUE_120 = 120;
var VALUE_60000 = 60000;
var aohoaWindow = class {
  constructor(b1, deps) {
    this.deps = deps;
    this.state = null;
    this.sel = 0;
    this.frames = null;
    this.k = 0;
    this.seq = 0;
    this.frameTimer = 0;
    this.tickTimer = 0;
    let win = getWin({
      tieuDe: "Ảo hoá thú",
      x: x,
      y: y,
      w: 1070,
      h: 678,
      tieuDeW: 385,
      ten: "mtc-frame mao-frame",
      onDong: () => this.stop(),
    });
    this.win = win;
    this.root = win.el;
    let vao = win.el;
    win.cs.insertBefore(
      M(C("div", "mao-nen"), { x: 12, y: 30, w: 1046, h: 636 }),
      win.cs.querySelector(".mk-cs-hoa, .mk-cs-tieu-de"),
    );
    buildBang({ x: x + 25, y: y + 40, w: 330, h: 610, vao: vao });
    this.ds = getArea({
      x: x + 29,
      y: y + 46,
      w: 322,
      h: 598,
      dongCao: dongCao,
      khe: khe,
      kieu: "ds",
      vao: vao,
      veDong: (b6, b7, b8) => this.veDong(b6, b8),
      onChon: (b6) => {
        this.sel = b6.id;
        this.veXem();
      },
    });
    this.xem = getXem({ x: x + 370, y: y + 40, w: 675, h: 300, kieu: "toi", vao: vao });
    this.xem.classList.add("mao-xem");
    let vao2 = buildBang({ x: x + 370, y: y + 350, w: 675, h: 130, vao: vao });
    buildMuc({ chu: "Chỉ số cộng khi khoác", x: 20, y: 6, w: 635, vao: vao2 });
    this.chiSo = M(C("div", "mao-chi-so"), { x: 20, y: 42, w: 635 });
    vao2.append(this.chiSo);
    this.nutCuoi = this.nut(x + 380, "ride");
    this.nutChien = this.nut(x + 715, "fight");
    this.nhac = M(C("div", "mao-nhac", "Cưỡi thú hoặc cho thú xuất chiến rồi chọn ảo hoá."), {
      x: x + 370,
      y: y + 572,
      w: 675,
    });
    vao.append(this.nhac);
    this.tom = C("div", "mao-tom-tat");
    this.tomCuoi = M(C("div", "mk-dien mao-o-tom"), { x: x + 370, y: y + 604, w: 318, h: 42 });
    this.tomChien = M(C("div", "mk-dien mao-o-tom"), { x: x + 698, y: y + 604, w: 318, h: 42 });
    this.tom.append(this.tomCuoi, this.tomChien);
    vao.append(this.tom);
    this.rong = M(C("div", "mao-rong hidden", textContent), { x: x + 390, y: y + 170, w: 640 });
    vao.append(this.rong);
  }
  nut(x, b2) {
    let aohoaBtn = buildNut({
      chu: "",
      kieu: "to",
      x: x,
      y: y + 492,
      w: 320,
      h: 65,
      khe: { x: 15 },
      vao: this.root,
      onBam: () => this.bam(b2),
    });
    aohoaBtn.classList.add("mao-nut");
    R(aohoaBtn, () =>
      buildGiai(aohoaBtn, "<font color='" + LABELS2.TRANG + "\x27>" + this.loiGiai(b2) + "</font>"),
    );
    return aohoaBtn;
  }
  get visible() {
    return this.win.mo;
  }
  setState(state) {
    this.state = state;
    if (this.visible) {
      this.render(true);
    }
  }
  open() {
    let visible = this.visible;
    this.win.hien();
    if (!visible) {
      this.render(false);
      this.tickTimer = setInterval(() => this.render(true), VALUE_60000);
    }
  }
  close() {
    this.win.dong();
  }
  stop() {
    clearInterval(this.frameTimer);
    clearInterval(this.tickTimer);
    this.frameTimer = 0;
    this.tickTimer = 0;
    if (this.deps.onClose) {
      this.deps.onClose();
    }
  }
  cur() {
    return (this.state ? this.state.list : []).find((item) => item.id === this.sel) || null;
  }
  render(b1) {
    let state = this.state,
      list = state ? state.list : [];
    if (!list.some((item) => item.id === this.sel)) {
      let b5 = [state && state.ride, state && state.fight].find(
        (item) => item && list.some((item2) => item2.id === item),
      );
      this.sel = b5 || (list[0] ? list[0].id : 0);
    }
    this.now = Date.now();
    this.ds.datDs(list, b1);
    let b4 = aa(state);
    this.tomCuoi.replaceChildren(
      C("span", "mao-nhan", "Thú cưỡi:"),
      C("span", "mao-ten-tom", b4.ride),
    );
    this.tomChien.replaceChildren(
      C("span", "mao-nhan", "Thú chiến:"),
      C("span", "mao-ten-tom", b4.fight),
    );
    this.veXem();
  }
  veDong(b1, b2) {
    let state = this.state;
    b2.classList.add("mao-dong");
    let avatar = C("div", "mao-dau");
    aA(b1.avatar).then((result) => buildRepeat(avatar, result ? result[0] : null, avatarBox));
    let tenElement = C("div", "mao-ten", b1.name);
    tenElement.style.color = LABELS11[b1.quality] || LABELS2.TRANG;
    let hanElement = C("div", "mao-han", getTextContent(b1.end, this.now));
    hanElement.style.color = getColor(b1.end);
    let theElement = C("div", "mao-the");
    if (state.ride === b1.id) {
      theElement.append(C("span", "", "Đang cưỡi"));
    }
    if (state.fight === b1.id) {
      theElement.append(C("span", "is-chien", "Đang chiến"));
    }
    b2.append(avatar, tenElement, hanElement, theElement);
  }
  veXem() {
    let state = this.state,
      b2 = this.cur();
    this.rong.classList.toggle("hidden", !!b2);
    for (let bc of [this.nutCuoi, this.nutChien]) {
      bc.classList.toggle("hidden", !b2);
    }
    this.xem.textContent = "";
    this.chiSo.textContent = "";
    clearInterval(this.frameTimer);
    this.frameTimer = 0;
    this.frames = null;
    let list = state ? state.list : [];
    this.ds.datChon(list.findIndex((item) => item.id === this.sel));
    if (!b2) {
      return;
    }
    let b4 = state.ride === b2.id,
      b5 = state.fight === b2.id,
      tenToElement = M(C("div", "mao-ten-to", b2.name), { x: 0, y: 12, w: 675 });
    tenToElement.style.color = LABELS11[b2.quality] || LABELS2.TRANG;
    if (b4 || b5) {
      this.xem.append(C("div", "mao-hao-quang"));
    }
    let avatar = C("div", "mao-hinh"),
      hanElement = M(C("div", "mao-han mao-han-to", getTextContent(b2.end, this.now)), {
        x: 0,
        y: 252,
        w: 675,
      });
    hanElement.style.color = getColor(b2.end);
    let dauKhoacElement = C("div", "mao-dau-khoac");
    if (b4) {
      dauKhoacElement.append(C("span", "", "Đang cưỡi"));
    }
    if (b5) {
      dauKhoacElement.append(C("span", "is-chien", "Đang chiến"));
    }
    this.xem.append(tenToElement, avatar, hanElement, dauKhoacElement);
    let ba = ++this.seq;
    aA(b2.avatar).then((result) => {
      if (ba === this.seq) {
        this.frames = result;
        this.k = 0;
        buildRepeat(avatar, result ? result[0] : null, avatarBox2);
        if (result && result.length > 1 && this.visible) {
          this.frameTimer = setInterval(() => {
            this.k = (this.k + 1) % result.length;
            buildRepeat(avatar, result[this.k], avatarBox2);
          }, VALUE_120);
        }
      }
    });
    let bb = (bd, be) => {
      let bf = C("div");
      bf.append(bd[0], C("b", "", "\x20+" + bd[1]), "  ·  ", be[0], C("b", "", "\x20+" + be[1]));
      return bf;
    };
    this.chiSo.append(
      bb(["Tấn công", b2.atk], ["Phòng thủ", b2.def]),
      bb(["Né tránh", b2.dodge], ["Bạo kích", b2.crit]),
    );
    this.datNut(this.nutCuoi, b4, b4 ? "off-ride" : "ride", "Ảo hoá cho thú cưỡi");
    this.datNut(this.nutChien, b5, b5 ? "off-fight" : "fight", "Ảo hoá cho thú chiến");
  }
  datNut(nutChien, b2, b3, b4) {
    nutChien.datChu(b2 ? "Bỏ ảo hoá" : b4);
    nutChien.dataset.op = b3;
    nutChien.classList.toggle("mk-nut--to", !b2);
    nutChien.classList.toggle("mk-nut--vang", b2);
  }
  loiGiai(b1) {
    let b2 = this.cur(),
      state = this.state;
    return b1 === "ride"
      ? b2 && state.ride === b2.id
        ? "Trả thú cưỡi về hình thật"
        : "Thú đang cưỡi mang hình này, cộng chỉ số khi đang cưỡi"
      : b2 && state.fight === b2.id
        ? "Trả thú chiến về hình thật"
        : "Thú đang xuất chiến mang hình này, cộng chỉ số khi đang xuất chiến";
  }
  bam(b1) {
    let b2 = this.cur();
    if (!b2) {
      return;
    }
    let state = this.state;
    if (b1 === "ride") {
      this.deps.send(state.ride === b2.id ? VALUE_32 : VALUE_1, b2.id);
    } else {
      this.deps.send(state.fight === b2.id ? VALUE_4 : VALUE_2, b2.id);
    }
  }
};
var x2 = 190;
var y2 = 60;
var w = 900;
var h = 600;
var dongCao2 = 46;
var VALUE_342 = 342;
var VALUE_133 = 133;
var superPanel = class {
  constructor(b1, deps) {
    this.deps = deps;
    let core = new MountList2(deps);
    core.drawList = () => this.drawList();
    core.drawInfo = () => this.drawInfo();
    core.drawAvatar = () => this.drawAvatar();
    this.core = core;
    let win = getWin({
      tieuDe: getTextContent3("#坐骑驯养"),
      x: x2,
      y: y2,
      w: w,
      h: h,
      tieuDeW: 385,
      ten: "mtc-frame mtt-frame",
      onDong: () => this.closed(),
    });
    this.win = win;
    this.root = win.el;
    let vao = win.el;
    win.cs.insertBefore(
      M(C("div", "mao-nen"), { x: 12, y: 30, w: w - 24, h: h - 54 }),
      win.cs.querySelector(".mk-cs-hoa, .mk-cs-tieu-de"),
    );
    buildBang({ x: x2 + 25, y: y2 + 40, w: 290, h: 300, vao: vao });
    this.ds = getArea({
      x: x2 + 29,
      y: y2 + 46,
      w: 282,
      h: 288,
      dongCao: dongCao2,
      khe: 4,
      kieu: "tron",
      vao: vao,
      veDong: (b6, b7, b8) => this.veDong(b6, b8),
      onChon: (b6) => core.select(b6.id),
    });
    this.guide = M(C("div", "mtt-guide"), { x: x2 + 29, y: y2 + 352, w: 282, h: 222 });
    vao.append(this.guide);
    this.xem = getXem({ x: x2 + 330, y: y2 + 40, w: 545, h: 290, kieu: "toi", vao: vao });
    this.xem.classList.add("mtt-xem");
    this.pic = M(C("img", "mtt-pic"), { x: 66, y: 15, w: 412, h: 260 });
    this.pic.alt = "";
    this.pic.draggable = false;
    this.name = M(C("div", "mtt-ten"), { x: 18, y: 12 });
    this.xem.append(this.pic, this.name);
    buildBang({ x: x2 + 330, y: y2 + 340, w: 545, h: 236, vao: vao });
    this.faces = [];
    this.changes = [];
    for (let index = 1; index <= 4; index++) {
      let x = x2 + VALUE_342 + (index - 1) * VALUE_133,
        nut = buildNut({
          chu: getTextContent3(LABELS7[index - 1]),
          kieu: "nho",
          x: x,
          y: y2 + 356,
          w: 120,
          h: 40,
          vao: vao,
          onBam: () => core.show(index),
        });
      nut.classList.add("mtt-namebtn");
      nut.dataset.n = String(index);
      let faceView = new FaceView("mtc-face-o", deps.items),
        faceElement = M(C("div", "mtc-face"), { x: x + 30, y: y2 + 418 });
      faceElement.append(faceView.root);
      vao.append(faceElement);
      this.faces.push(faceView);
      let nut2 = buildNut({
        chu: getTextContent3(LABELS8[index - 1]),
        kieu: "nho-vang",
        x: x,
        y: y2 + 500,
        w: 120,
        h: 40,
        vao: vao,
        onBam: () => core.change(index),
      });
      nut2.classList.add("mtt-change");
      nut2.dataset.n = String(index);
      nut2.datTat(true);
      this.changes.push(nut2);
    }
    this.drawAvatar();
    this.drawInfo();
  }
  get visible() {
    return this.win.mo;
  }
  toggle(b1) {
    if (this.visible) {
      this.win.dong();
      return;
    }
    this.win.hien();
    if (this.deps.sound) {
      this.deps.sound(true);
    }
    this.core.setList(b1, true);
  }
  setList(list) {
    this.core.setList(list, this.visible);
  }
  close() {
    this.win.dong();
  }
  closed() {
    this.core.reset();
    if (this.deps.sound) {
      this.deps.sound(false);
    }
  }
  refresh() {
    if (this.visible) {
      this.drawInfo();
    }
  }
  veDong(b1, b2) {
    b2.classList.add("mtt-dong");
    b2.dataset.id = String(b1.id);
    let color = LABELS11[b1.quality] || LABELS2.TRANG,
      rtenElement = C("div", "mtt-rten", b1.name),
      rlvElement = C("div", "mtt-rlv", String(b1.grade));
    rtenElement.style.color = color;
    rlvElement.style.color = color;
    b2.append(rtenElement, rlvElement);
  }
  drawList() {
    let core = this.core;
    this.ds.datDs(core.mounts, true);
    this.ds.datChon(core.mounts.findIndex((mount) => mount.id === core.selected));
  }
  drawInfo() {
    this.core.slots().forEach((slot, index) => {
      this.faces[index].set(slot.item, slot.have, false);
      this.changes[index].datTat(!slot.ok);
    });
    buildLine(this.guide, a5(this.core.info));
  }
  drawAvatar() {
    let view = this.core.view;
    buildLine(this.name, a3(view));
    this.pic.src = getSrc(view);
  }
};
export { aohoaWindow, buildFrame, buildFrame2, superPanel };
