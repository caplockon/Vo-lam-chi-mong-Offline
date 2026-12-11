import "./2-mount-dialogs.js";
import { A as getWin, F as buildNut, p as C, q as M } from "../../ui-kit/mobile-window.js";
import { Pa as Gear, Qa as az, Sa as buildRepeat, ga as KIND_3 } from "../mount-window.js";
import { d as aS, e as getTextContent3, l as aV } from "../../ui-kit/progress-bar.js";
import {
  H,
  LABELS2,
  Tt,
  buildGiai,
  buildI,
  buildNc,
  buildT,
  getTen,
  iconPath,
  j,
  layout,
  ot,
} from "./1-frame-view.js";
function buildThanhXt(vao, x, y) {
  let thanhXtElement = M(C("div", "mtc-thanh-xt"), { x: x, y: y }),
    thanhXtDayElement = M(C("div", "mtc-thanh-xt-day"), { x: 1, y: 1, w: 0 });
  thanhXtElement.append(thanhXtDayElement);
  let chuThanhElement = M(C("div", "mtc-chu-thanh"), { x: x + 11, y: y + 1.3, w: 108 });
  vao.append(thanhXtElement, chuThanhElement);
  return {
    dat(b7, b8, b9 = 0) {
      let ba = b8 > 0 ? Math.min(1, Math.max(0, b7 / b8)) : 0;
      thanhXtDayElement.style.width = 128 * ba + "px";
      let bb = b9 > 0 ? "+" + b9 : "";
      chuThanhElement.textContent = b7 + bb + "/" + b8 + bb;
    },
  };
}
var rideAttrWindow = class {
  constructor(b1, deps) {
    this.deps = deps;
    this.want = { where: -1, role: 0, id: 0 };
    this.v = null;
    this.avatarSeq = 0;
    let vao = (this.win = getWin({
      tieuDe: getTextContent3("#坐骑属性"),
      x: 49,
      y: 36,
      w: 590,
      h: 678,
      tieuDeW: 288,
      ten: "mtc-frame",
      onDong: () => this.chiTiet.an(),
    })).el;
    buildI(vao, "nen-xt", 68, 74, 552, 621);
    this.ten = getTen(vao, "", 124, 88, 390);
    this.cap = buildT(vao, "", "mtc-giua", 504, 91.5, 95);
    this.avatar = C("div", "mtc-avatar");
    vao.append(this.avatar);
    this.gear = new Gear({ layout: layout, items: deps.items });
    this.gear.root.classList.add("mtc-gear");
    M(this.gear.root, { x: 89, y: 140 });
    vao.append(this.gear.root);
    let moRong = M(C("div", "mtc-mh"), { x: 241, y: 271, w: 206, h: 24 });
    buildNc(moRong, 206, 24, { t: 28, b: 16 });
    moRong.dataset.vlTap = "1";
    moRong.addEventListener(
      "click",
      () => this.v && this.v.mount && buildGiai(moRong, ot(this.v.mount, this.v.mount), 653),
    );
    this.mhDay = M(C("div", "mtc-mh-day"), { x: 251, y: 279, w: 0 });
    vao.append(this.mhDay, moRong);
    buildT(vao, getTextContent3("#悟 性"), "mtc-nhan", 89, 314, 60);
    buildT(vao, getTextContent3("#身 价"), "mtc-nhan", 406, 314, 40);
    this.ngo = buildT(vao, "", "mtc-so mtc-giua", 166, 318, 140);
    this.gia = buildT(vao, "", "mtc-so mtc-giua", 449, 318, 140);
    this.kyNang = [];
    for (let index = 0; index < 8; index++) {
      let moRong = M(C("div", "mtc-ky"), {
        x: 86.4 + 64 * (index % 4),
        y: 360.3 + 64 * Math.floor(index / 4),
      });
      buildNc(
        moRong,
        60,
        60,
        index < 4 ? { t: 19, b: 2, l: 4, r: 4 } : { t: 2, b: 11, l: 4, r: 4 },
      );
      let kyIconElement = C("div", "mtc-ky-icon");
      moRong.append(kyIconElement);
      moRong.dataset.vlTap = "1";
      moRong.addEventListener("click", () => {
        let skill = this.v && this.v.mount ? this.v.mount.skills[index] : 0,
          bc = skill ? aS(skill) : null;
        if (bc) {
          buildGiai(
            moRong,
            "<font color='" +
              LABELS2.VANG +
              "\x27>" +
              bc.name +
              "</font><br><font color='" +
              LABELS2.TRANG +
              "\x27>" +
              bc.desc +
              "</font>",
            330,
          );
        }
      });
      vao.append(moRong);
      this.kyNang.push(kyIconElement);
    }
    let b5 = Tt();
    this.giaTri = [];
    this.mong = [];
    for (let index = 0; index < 5; index++) {
      buildT(vao, b5[index] || "", "mtc-ngoc", 89, 496 + 31 * index, 90);
      this.giaTri.push(buildT(vao, "", "mtc-so mtc-giua", 184, 498.5 + 31 * index, 91));
      this.mong.push(buildT(vao, "", "mtc-so mtc-giua mtc-xanh", 280, 498.5 + 31 * index, 54));
    }
    buildNut({
      chu: "Chi tiết",
      kieu: "nho",
      x: 79,
      y: 654,
      w: 265,
      h: 30,
      onBam: () => this.moChiTiet(),
      vao: vao,
    });
    let list = [
      getTextContent3("#经　验"),
      getTextContent3("#出战潜力"),
      "Trưởng thành",
      ...getTextContent3("RideAttributePanel#3").split(/<br>/),
    ];
    this.thanh = [];
    list.forEach((text, index) => {
      let y = 368.4 + 45.7 * index;
      buildT(vao, text, "", 374, y, 95);
      if (index === 2) {
        this.tong = buildT(vao, "", "mtc-so mtc-giua", 479, 462.3, 110);
      } else {
        this.thanh.push(buildThanhXt(vao, 469, y + 4.6));
      }
    });
    let win = (this.chiTiet = getWin({
      tieuDe: "Chỉ số thú cưỡi",
      x: 687,
      y: 170,
      w: 370,
      h: 420,
      tieuDeW: 250,
      hoaVan: false,
      ten: "mtc-frame",
    }));
    buildI(win.el, "bang-cs", 707, 210, 330, 360);
    this.csGiaTri = [];
    this.csMong = [];
    this.csThanh = [];
    b5.forEach((text, index) => {
      buildT(win.el, text, "mtc-ngoc", 727, 216.5 + 40 * index, 90);
      this.csGiaTri.push(buildT(win.el, "", "mtc-so mtc-giua", 822, 219 + 40 * index, 110));
      this.csMong.push(buildT(win.el, "", "mtc-so mtc-giua mtc-xanh", 937, 219 + 40 * index, 80));
      this.csThanh.push(buildT(win.el, "", "mtc-so mtc-giua mtc-do", 962, 219 + 40 * index, 70));
    });
    this.clear();
  }
  setThanh(thanh) {
    let b2 = !!thanh && thanh.superType > 0;
    this.csGiaTri.forEach((item, index) => {
      let textContent = b2 ? "+" + Math.floor(thanh.supers[index] || 0) : "",
        b6 = b2
          ? aV(
              [
                this.csGiaTri.map((item) => item.textContent),
                this.csMong.map((item) => item.textContent),
                thanh.supers.map((item) => "+" + Math.floor(item || 0)),
              ],
              812,
              220,
            )
          : null,
        list = [item, this.csMong[index], this.csThanh[index]];
      if (b2) {
        list.forEach((item, index) => {
          M(item, { x: b6[index].x, w: b6[index].w });
          item.style.fontSize = b6[index].size + "px";
        });
      } else {
        M(item, { x: 822, w: 110 });
        M(this.csMong[index], { x: 937, w: 80 });
        list.forEach((item) => {
          item.style.removeProperty("font-size");
        });
      }
      this.csThanh[index].style.display = b2 ? "" : "none";
      this.csThanh[index].textContent = textContent;
    });
  }
  get visible() {
    return this.win.mo;
  }
  open() {
    this.win.hien();
  }
  close() {
    this.win.dong();
  }
  moChiTiet() {
    if (this.v && this.v.mount) {
      this.chiTiet.hien();
    }
  }
  expect(where, role, id) {
    this.want = { where: where, role: role, id: id };
    this.open();
  }
  clear() {
    this.v = null;
    this.gear.set([]);
    this.ten.dat("");
    this.cap.textContent = "";
    this.ngo.textContent = "";
    this.gia.textContent = "";
    this.mhDay.style.width = "0";
    this.tong.textContent = "";
    for (let b1 of this.thanh) {
      b1.dat(0, 0);
    }
    this.setThanh(null);
    for (let b2 of [
      ...this.giaTri,
      ...this.mong,
      ...this.csGiaTri,
      ...this.csMong,
      ...this.csThanh,
    ]) {
      b2.textContent = "";
    }
    for (let b3 of this.kyNang) {
      b3.style.backgroundImage = "";
    }
    this.avatarSeq++;
    buildRepeat(this.avatar, null, { cx: 344, cy: 200, boxW: 300, boxH: 130 });
  }
  onView(record) {
    if (!this.visible || record.where !== this.want.where || record.role !== this.want.role) {
      return;
    }
    let mount = record.mount;
    if (!mount) {
      this.clear();
      return;
    }
    this.v = record;
    this.ten.dat(mount.name);
    this.cap.textContent = getTextContent3("#等 级") + "\x20" + mount.grade;
    this.ngo.textContent = String(mount.savvy);
    this.gia.textContent = String(mount.cost);
    this.mhDay.style.width = (186 * Math.min(Math.max(mount.dream, 0), 100)) / 100 + "px";
    this.thanh[0].dat(
      Math.floor(Math.min(Math.max(mount.expNow, 0), mount.expMax)),
      Math.floor(mount.expMax),
    );
    this.thanh[1].dat(mount.fightNow, mount.fightMax);
    let b3 = 0,
      b4 = 0;
    mount.pots.forEach((pot, index) => {
      this.thanh[2 + index].dat(pot.now, pot.max, pot.extra);
      b3 += pot.now;
      b4 += pot.extra;
    });
    this.tong.textContent = String(Math.max(0, Math.trunc(b3))) + (b4 > 0 ? "\x20+" + b4 : "");
    mount.adds.forEach((add, index) => {
      let textContent = String(Math.floor(add)),
        textContent2 = "+" + Math.floor(mount.dreams[index] || 0);
      if (index < 5) {
        this.giaTri[index].textContent = textContent;
        this.mong[index].textContent = textContent2;
      }
      if (this.csGiaTri[index]) {
        this.csGiaTri[index].textContent = textContent;
        this.csMong[index].textContent = textContent2;
      }
    });
    this.setThanh(mount);
    this.gear.set(mount.gear);
    this.gear.setInlay(mount.inlay);
    this.kyNang.forEach((item, index) => {
      let b8 = mount.skills[index] ? aS(mount.skills[index]) : null,
        b9 = b8 ? iconPath(b8.icon) : "";
      item.style.backgroundImage = b9 ? 'url("' + b9 + "\x22)" : "";
    });
    let b5 = ++this.avatarSeq;
    az(mount.avatar).then((result) => {
      if (b5 === this.avatarSeq) {
        buildRepeat(this.avatar, result, { cx: 344, cy: 200, boxW: 300, boxH: 130 });
      }
    });
  }
};
var Dream = class {
  constructor(deps) {
    this.deps = deps;
    this.kind = KIND_3;
    this.selected = 0;
    this.data = null;
    this.avatarSeq = 0;
    let vao = (this.win = getWin({
      tieuDe: getTextContent3("#坐骑梦幻丹"),
      x: 253,
      y: 25,
      w: 792,
      h: 678,
      tieuDeW: 385,
      ten: "mtc-frame",
    })).el;
    buildI(vao, "nen-mh", 273, 63, 752, 621);
    buildI(vao, "tab-mh", 274, 106, 210, 176);
    this.dem = getTen(vao, "", 274, 68, 210);
    this.ten = getTen(vao, "", 520, 66, 420);
    this.cap = buildT(vao, "", "mtc-giua", 920, 71, 95);
    this.ds = M(C("div", "mtc-ds"), { x: 284, y: 116, w: 190, h: 156 });
    vao.append(this.ds);
    this.avatar = C("div", "mtc-avatar");
    vao.append(this.avatar);
    this.gear = new Gear({ layout: layout, items: deps.items });
    this.gear.root.classList.add("mtc-gear");
    M(this.gear.root, { x: 505, y: 118 });
    vao.append(this.gear.root);
    let moRong = M(C("div", "mtc-mh"), { x: 657, y: 250, w: 206, h: 24 });
    buildNc(moRong, 206, 24, { t: 28, b: 16 });
    moRong.dataset.vlTap = "1";
    moRong.addEventListener(
      "click",
      () => this.data && buildGiai(moRong, ot(this.data, null), 653),
    );
    this.mhDay = M(C("div", "mtc-mh-day"), { x: 667, y: 258, w: 0 });
    vao.append(this.mhDay, moRong);
    buildT(
      vao,
      getTextContent3("#2：当前选中坐骑：").replace(/^\s*\d+\s*[:：]\s*/, ""),
      "mtc-ngoc",
      284,
      302,
      135,
    );
    this.tenDong = buildT(vao, "", "mtc-cat", 425, 302, 439);
    this.mhSo = buildT(vao, "", "mtc-cam mtc-phai", 864, 302, 151);
    buildT(vao, getTextContent3("#当前梦幻度为您带来加成："), "mtc-cam", 284, 335, 731);
    buildT(
      vao,
      getTextContent3("#3：使用一颗梦幻丹后，将为您额外带来加成：").replace(
        /^\s*\d+\s*[:：]\s*/,
        "",
      ),
      "mtc-cam",
      284,
      485,
      580,
    );
    let b4 = Tt(),
      getNay = (b7) =>
        b4.map((text, index) => {
          let x = [294, 538, 781][index % 3],
            y = b7 + 30 * Math.floor(index / 3);
          buildT(vao, text, "", x, y, 90);
          return buildT(vao, "", "mtc-so mtc-giua mtc-xanh", x + 95, y + 3.5, 129);
        });
    this.nay = getNay(366.5);
    this.sau = getNay(516.5);
    let moTa = buildT(vao, "", "mtc-slab mtc-cam mtc-giua", 348, 631.5, 323, 50);
    moTa.textContent =
      getTextContent3("#坐骑梦幻丹仅限【狮子】以上坐骑使用") +
      "\x0a" +
      getTextContent3("#坐骑进阶后使用梦幻丹提升的梦幻度保留");
    moTa.style.whiteSpace = "pre-line";
    H(moTa, { w: 323, h: 50 });
    buildNut({
      chu: getTextContent3("#增加梦幻度"),
      kieu: "vang",
      x: 755,
      y: 625,
      w: 270,
      h: 65,
      vao: vao,
      onBam: () => {
        if (this.selected > 0) {
          deps.dreamPill(this.selected);
        }
      },
    });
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
    this.ten.dat("");
    this.cap.textContent = "";
    this.tenDong.textContent = "";
    this.mhSo.textContent = "";
    this.mhDay.style.width = "0";
    for (let b1 of [...this.nay, ...this.sau]) {
      b1.textContent = "";
    }
    this.data = null;
  }
  onDan(data) {
    if (!this.visible || data.kind !== this.kind || data.id !== this.selected) {
      return false;
    }
    this.data = data;
    this.ten.dat(data.name);
    this.cap.textContent = getTextContent3("#等 级") + "\x20" + data.grade;
    this.tenDong.textContent =
      data.name + "\x20(" + data.grade + "\x20" + getTextContent3("#级") + ")";
    this.mhSo.textContent = getTextContent3("#梦幻度：").trim() + "\x20" + data.dream;
    this.mhDay.style.width = (186 * Math.min(Math.max(data.dream, 0), 100)) / 100 + "px";
    this.gear.set(data.gear);
    (data.dreamNow || []).forEach((item, index) => {
      if (this.nay[index]) {
        this.nay[index].textContent = "+" + item;
      }
    });
    (data.dreamNext || []).forEach((item, index) => {
      if (this.sau[index]) {
        this.sau[index].textContent = "+" + item;
      }
    });
    let b2 = ++this.avatarSeq,
      avatarBox = { cx: 729, cy: 192, boxW: 300, boxH: 130 };
    buildRepeat(this.avatar, null, avatarBox);
    az(data.avatar).then((result) => {
      if (b2 === this.avatarSeq) {
        buildRepeat(this.avatar, result, avatarBox);
      }
    });
    return true;
  }
};
export { Dream, rideAttrWindow };
