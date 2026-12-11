import "./5-tt-view.js";
import {
  A as getWin,
  B as getThe,
  F as buildNut,
  T as buildThanh,
  p as C,
  q as M,
  u as getBuff,
} from "../../ui-kit/mobile-window.js";
import {
  E as VALUE_12,
  F as VALUE_22,
  G as VALUE_33,
  H as VALUE_42,
  I as VALUE_5,
  J as VALUE_6,
  M as VALUE_0,
  N as STATUS_1,
  O as STATUS_2,
  Pa as Gear,
  Qa as az,
  Sa as buildRepeat,
  Ta as aC,
  Ua as buildTagGone,
} from "../mount-window.js";
import { d as aS, e as getTextContent3, l as aV } from "../../ui-kit/progress-bar.js";
import {
  LABELS2,
  R,
  Tt,
  buildGiai,
  buildI,
  buildLine,
  buildNc,
  buildNhom,
  buildT,
  getTen,
  iconPath,
  j,
  layout,
  ot,
} from "./1-frame-view.js";
var VALUE_51_1 = 51.1;
var VALUE_10 = 10;
var VALUE_102 = 10;
var avatarBox3 = { cx: 621, cy: 238, boxW: 300, boxH: 130 };
var avatarBox4 = { cx: 621, cy: 254, boxW: 420, boxH: 150 };
var NUMBERS2 = [3, 6, 4, 5, 7];
var NUMBERS3 = [0, 1, 2, 8];
var LABELS5 = [
  "#与坐骑的健体潜力相关，潜力越高则加成越多",
  "#与坐骑的健体潜力相关，潜力越高则加成越多",
  "#与坐骑的健体潜力相关，潜力越高则加成越多",
  "#与坐骑的攻击潜力相关，潜力越高则加成越多",
  "#与坐骑的防御潜力相关，潜力越高则加成越多",
  "#与坐骑的轻身潜力相关，潜力越高则加成越多",
  "#与坐骑的轻身潜力相关，潜力越高则加成越多",
  "#坐骑品阶越高则增加攻击速度越多",
  "#坐骑品阶越高则增加移动速度越多",
];
var is = [
  ["#攻击潜力", "attack", "#攻击潜力越高则每次坐骑升级后给主人带来的攻击加成也会越高"],
  ["#防御潜力", "defence", "#防御潜力越高则每次坐骑升级后给主人带来的防御加成也会越高"],
  ["#轻身潜力", "light", "#轻身潜力越高则每次坐骑升级后给主人带来的闪避，爆击加成也会越高"],
  ["#健体潜力", "health", "#健体潜力越高则每次坐骑升级后给主人带来的生命，内力，体力加成也会越高"],
];
var VALUE_5002 = 500;
var VALUE_105 = 105;
var As = {
  quality: VALUE_12,
  savvy: VALUE_22,
  attack: VALUE_33,
  defence: VALUE_42,
  light: VALUE_5,
  health: VALUE_6,
};
var y3 = 147;
var LABELS6 = ["", "", "#1e90ff", "#00ff00", "#9933fa", "#ff9912", "#ff9912"];
var map = new WeakMap();
function getExpBar(vao, x, y, w) {
  let thanh = buildThanh({ x: x, y: y, w: w, h: 8, chu: "khong", vao: vao });
  thanh.el.style.pointerEvents = "none";
  let element = thanh.el.querySelector(".mk-thanh-chu");
  return {
    el: thanh.el,
    dat(b7, b8, b9 = 0) {
      thanh.datGiaTri(Math.min(b7, b8), b8);
      let ba = b9 > 0 ? "+" + b9 : "";
      if (element) {
        element.textContent = b7 + ba + "/" + b8 + ba;
      }
    },
  };
}
var rideWindow = class {
  constructor(b1, deps) {
    this.deps = deps;
    this.mounts = [];
    this.maxSlot = 0;
    this.rideId = 0;
    this.fightId = 0;
    this.selected = 0;
    this.info = null;
    this.more = null;
    this.avatarSeq = 0;
    this.left = "intro";
    let win = getWin({
      tieuDe: getTextContent3("#我的坐骑"),
      x: 110,
      y: 33,
      w: 1070,
      h: 678,
      tieuDeW: 385,
      ten: "mtc-frame",
      onDong: () => deps.onClose(),
    });
    this.win = win;
    this.root = win.el;
    map.set(this.root, this);
    let vao = win.el,
      vao2 = (this.chinh = buildNhom(vao));
    this.nen = buildI(vao2, "nen", 125, 64, 1031, 625);
    this.nenCs = buildI(vao2, "nen-cs", 125, 64, 1031, 625);
    this.nenCs.classList.add("hidden");
    this.trang = buildNhom(vao);
    buildI(vao2, "khung-thu", 356, 167, 530, 174);
    this.avatar = C("div", "mtc-avatar");
    vao2.append(this.avatar);
    this.ten = getTen(vao2, "?", 431, 125, 380);
    this.cap = buildT(vao2, "", "mtc-giua", 781, 128, 94);
    this.gear = new Gear({
      layout: layout,
      items: deps.items || (() => null),
      onUnequip: deps.readOnly
        ? undefined
        : (selected) => {
            if (this.selected > 0 && deps.onUnequip) {
              deps.onUnequip(this.selected, selected);
            }
          },
      onEquip: deps.readOnly
        ? undefined
        : (bf) => {
            if (this.selected > 0 && deps.onEquip) {
              deps.onEquip(this.selected, bf);
            }
          },
    });
    this.gear.root.classList.add("mtc-gear");
    M(this.gear.root, { x: 366, y: 177 });
    vao2.append(this.gear.root);
    this.mh = buildI(vao2, "thanh-mh", 509, 309, 223.5, 22.6);
    this.mh.classList.add("mtc-mh");
    this.mhDay = M(C("div", "mtc-mh-day"), { x: 528, y: 316, w: 0 });
    vao2.append(this.mhDay);
    this.mh.dataset.vlTap = "1";
    this.mh.addEventListener("click", () => this.giaiMongHuyen(this.mh));
    R(this.mh, () => this.giaiMongHuyen(this.mh));
    buildNc(this.mh, 223.5, 22.6, { t: 60, b: 0 });
    let nhanElement = buildT(vao2, getTextContent3("#悟 性"), "mtc-nhan mtc-bam", 366, 351, 60);
    nhanElement.dataset.vlTap = "1";
    nhanElement.addEventListener("click", () => this.strengthen("savvy"));
    R(nhanElement, () =>
      buildGiai(
        nhanElement,
        getTextContent3("#悟性值（1-100之间）越高，则坐骑升级时领悟新技能的几率越大"),
      ),
    );
    buildNc(nhanElement, 60, 27, { t: 19.4, b: 0, l: 9, r: 15 });
    let neo = buildT(vao2, getTextContent3("#身 价"), "mtc-nhan mtc-bam", 683, 351, 40);
    neo.dataset.vlTap = "1";
    neo.addEventListener("click", () =>
      buildGiai(neo, getTextContent3("#衡量坐骑优劣的综合评价值（与潜力值/悟性/技能数量有关）")),
    );
    R(neo, () =>
      buildGiai(neo, getTextContent3("#衡量坐骑优劣的综合评价值（与潜力值/悟性/技能数量有关）")),
    );
    buildNc(neo, 40, 27, { t: 19.4, b: 0, l: 30, r: 40 });
    this.ngo = buildT(vao2, "", "mtc-so mtc-giua", 443, 355, 140);
    this.gia = buildT(vao2, "", "mtc-so mtc-giua", 726, 355, 140);
    let b8 = (x, chu, onBam) =>
      buildNut({
        chu: chu,
        kieu: "nho",
        x: x,
        y: 396,
        w: 170,
        h: 40,
        khe: { x: 10 },
        onBam: onBam,
        vao: vao2,
      });
    this.rideBtn = b8(356, getTextContent3("#骑 乘"), () => {
      if (this.info && this.info.status === STATUS_1) {
        deps.onBreak(this.selected);
      } else {
        deps.onRide(this.selected);
      }
    });
    this.showBtn = b8(536, getTextContent3("#出 战"), () =>
      deps.onFight(this.selected, !(this.info && this.info.status === STATUS_2)),
    );
    this.releaseBtn = b8(716, getTextContent3("#遣 散"), () => deps.onRelease(this.selected));
    this.moveBtn = b8(0, "Chuyển exp", () => deps.onMoveExp && deps.onMoveExp(this.selected));
    this.moveBtn.classList.add("hidden");
    R(this.moveBtn, () =>
      buildGiai(
        this.moveBtn,
        "<font color='" +
          LABELS2.TRANG +
          "'>Chuyển exp con thú có hạn đã nhận sang một thú cưỡi thường</font>",
      ),
    );
    this.aohoaBtn = b8(0, "Ảo hoá", () => deps.onAohoa && deps.onAohoa());
    this.aohoaBtn.classList.add("hidden");
    R(this.aohoaBtn, () =>
      buildGiai(
        this.aohoaBtn,
        "<font color='" + LABELS2.TRANG + "'>Mở bảng ảo hoá thú cưỡi / thú chiến</font>",
      ),
    );
    this.hanDong = buildT(vao2, "", "mtc-han mtc-giua", 356, y3, 530);
    this.xepNut();
    for (let [aohoaBtn, tieu] of [
      [this.rideBtn, "#骑上该坐骑（骑上之后将会得到该坐骑带来的属性加成）"],
      [this.showBtn, "#令该坐骑出战（出战后的坐骑将会与您并肩战斗）"],
      [this.releaseBtn, "#遣散后，该坐骑将会消失，空出一个槽位"],
    ]) {
      R(aohoaBtn, () => buildGiai(aohoaBtn, getTextContent3(tieu)));
    }
    let vao3 = (this.hq = buildNhom(vao2));
    buildI(vao3, "hq-1", 356, 446, 260, 153);
    buildI(vao3, "hq-2", 625, 446, 260, 153);
    buildT(vao3, "Hiệu quả thú cưỡi", "mtc-ngoc mtc-giua", 356, 446, 260);
    buildT(vao3, "Hiệu quả thú chiến", "mtc-ngoc mtc-giua", 625, 446, 260);
    this.hq1 = buildT(vao3, "", "mtc-slab mtc-deu", 366, 474, 240, 125);
    this.hq2 = buildT(vao3, "", "mtc-slab mtc-deu", 635, 474, 240, 125);
    let vao4 = (this.cs = buildNhom(vao2, true)),
      bb = Tt();
    this.csGiaTri = [];
    this.csMong = [];
    this.csThanh = [];
    this.csCho = [];
    let buildNgoc = (item, x, y, x2, y2, het) => {
      let moRong = buildT(vao4, bb[item] || "", "mtc-ngoc mtc-bam", x, y, 90);
      moRong.dataset.vlTap = "1";
      moRong.addEventListener("click", () => buildGiai(moRong, getTextContent3(LABELS5[item])));
      buildNc(moRong, 90, 27, { t: 1.5, b: 1.5, r: 20 });
      this.csGiaTri[item] = buildT(vao4, "0", "mtc-so mtc-giua", x2, y2, 91);
      this.csMong[item] = buildT(vao4, "+0", "mtc-so mtc-giua mtc-xanh mtc-bam", x2 + 96, y2, 49);
      this.csMong[item].dataset.vlTap = "1";
      this.csMong[item].addEventListener("click", (event) =>
        buildGiai(event.currentTarget, getTextContent3("Ride#绿色属性描述")),
      );
      buildNc(this.csMong[item], 49, 27, { t: 1.5, b: 1.5, l: 20, r: 6 });
      this.csThanh[item] = buildT(vao4, "", "mtc-so mtc-giua mtc-do", x2 + 96, y2, 49);
      this.csThanh[item].style.display = "none";
      this.csCho[item] = { vx: x2, x0: x + (het > 700 ? 65 : 75), het: het };
    };
    NUMBERS2.forEach((item, index) =>
      buildNgoc(item, 366, 447.8 + 30.6 * index, 461, 450.3 + 30.6 * index, 612),
    );
    NUMBERS3.forEach((item, index) =>
      buildNgoc(item, 636, 446.9 + 30.2 * index, 731, 449.4 + 30.2 * index, 880),
    );
    this.kyNang = [];
    for (let index = 0; index < 8; index++) {
      let aohoaBtn = M(C("div", "mtc-ky"), { x: 365.7 + 64.3 * index, y: 611 }),
        icon = C("div", "mtc-ky-icon");
      aohoaBtn.append(icon);
      aohoaBtn.dataset.vlTap = "1";
      aohoaBtn.addEventListener("click", () => this.giaiKyNang(aohoaBtn, index));
      R(aohoaBtn, () => this.giaiKyNang(aohoaBtn, index));
      buildNc(aohoaBtn, 60, 60, { t: 8, b: 18, l: 5, r: 5 });
      vao2.append(aohoaBtn);
      this.kyNang.push({ o: aohoaBtn, icon: icon });
    }
    let neo2 = buildT(vao2, getTextContent3("#经　验"), "mtc-giua mtc-bam", 906, 172, 230);
    neo2.dataset.vlTap = "1";
    neo2.addEventListener("click", () =>
      buildGiai(
        neo2,
        "<font color='" +
          LABELS2.TRANG +
          "\x27>" +
          getTextContent3("#达到升级所需的经验时，坐骑将会自动提升等级") +
          "</font><br><font color='" +
          LABELS2.XANH +
          "\x27>" +
          getTextContent3("#在与主人共同打怪战斗的过程中将会获得经验") +
          "</font>",
      ),
    );
    R(neo2, () =>
      buildGiai(
        neo2,
        "<font color='" +
          LABELS2.TRANG +
          "\x27>" +
          getTextContent3("#达到升级所需的经验时，坐骑将会自动提升等级") +
          "</font><br><font color='" +
          LABELS2.XANH +
          "\x27>" +
          getTextContent3("#在与主人共同打怪战斗的过程中将会获得经验") +
          "</font>",
      ),
    );
    buildNc(neo2, 230, 27, { t: 40, b: 5 });
    buildT(vao2, getTextContent3("#出战潜力"), "mtc-giua", 906, 242, 230);
    buildT(vao2, "Trưởng thành", "mtc-giua", 906, 315, 230);
    this.expBar = getExpBar(vao2, 906, 204.5, 230);
    this.fightBar = getExpBar(vao2, 906, 274.5, 230);
    this.tong = buildT(vao2, "", "mtc-so mtc-giua", 916, 351, 210);
    this.potBars = is.map(([tieu, second, tieu2], index) => {
      let y = 409 + 70 * index,
        giuaElement = buildT(vao2, getTextContent3(tieu), "mtc-giua mtc-bam", 906, y, 230);
      giuaElement.dataset.vlTap = "1";
      giuaElement.addEventListener("click", () => this.strengthen(second));
      buildNc(giuaElement, 230, 27, { t: 21.5, b: 21.5 });
      R(giuaElement, () =>
        buildGiai(
          giuaElement,
          "<font color='" +
            LABELS2.TRANG +
            "\x27>" +
            getTextContent3(tieu2) +
            "</font><br><font color='" +
            LABELS2.XANH +
            "\x27>" +
            getTextContent3("#（可通过驯养功能提升本项资质）") +
            "</font>",
        ),
      );
      return getExpBar(vao2, 906, y + 32.5, 230);
    });
    let vao5 = buildNhom(vao);
    buildI(vao5, "tab-trai", 125, 64, 212, 625);
    this.dem = getTen(vao5, "", 125, 74, 212);
    this.ds = M(C("div", "mtc-ds"), { x: 136, y: 122, w: 190, h: VALUE_51_1 * VALUE_10 - 5 });
    vao5.append(this.ds);
    this.moRong = buildNut({
      chu: "Mở rộng",
      kieu: "nho",
      x: 136,
      y: 632.9,
      w: 190,
      h: 46.1,
      khe: { y: 5 },
      onBam: () => this.onRow(-2),
      vao: vao5,
    });
    this.moRong.classList.remove("mk-cham");
    buildNc(this.moRong, 190, 46.1, { t: 4.5, b: 19 });
    this.the = getThe({
      ds: [
        getTextContent3("RideFeedPanel#炼骨进阶"),
        getTextContent3("RideFeedPanel#属性强化"),
        getTextContent3("#通灵天赋"),
      ],
      x: 481.3,
      y: 64,
      kieu: "ngang",
      buoc: 175.5,
      chon: -1,
      vao: vao,
      onChon: (tab) => {
        if (this.feed) {
          this.feed.chonThe(tab);
        }
      },
    });
    this.the.nodes.forEach((node, index) => {
      let chon = -1;
      node.addEventListener(
        "click",
        () => {
          chon = this.the.chon;
        },
        true,
      );
      node.addEventListener("click", () => {
        if (this.feed && chon === index && this.feed.dangThe === index) {
          this.feed.close();
        }
      });
    });
    this.feed = null;
    if (deps.readOnly) {
      for (let bl of [this.rideBtn, this.showBtn, this.releaseBtn, this.moveBtn, this.aohoaBtn]) {
        bl.classList.add("hidden");
      }
      this.the.nodes.forEach((node) => node.classList.add("hidden"));
    }
    this.setLeft("intro");
    this.reset();
    this.renderList();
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
  timed() {
    return aC(this.mounts.find((mount) => mount.id === this.selected));
  }
  showTimed(b1) {
    this.hanDong.textContent = b1 ? b1.text : "";
    this.hanDong.classList.toggle("mtc-do", !!(b1 && b1.expired));
    let b2 = !!b1 && !this.deps.readOnly;
    this.moveBtn.classList.toggle("hidden", !b2);
    this.xepNut();
    this.the.nodes.forEach((node) => {
      node.disabled = !!b1;
    });
  }
  xepNut() {
    let b1 = [this.rideBtn, this.showBtn, this.releaseBtn, this.moveBtn, this.aohoaBtn].filter(
        (item) => !item.classList.contains("hidden"),
      ),
      b2 = b1.length >= 5,
      x = b2 ? 9.6 : 10,
      w = (530 - x * (b1.length - 1)) / b1.length;
    b1.forEach((neo, index) => {
      M(neo, { x: 356 + (w + x) * index, w: w });
      getBuff(neo, w, 40, { x: x });
      neo.classList.toggle("mtc-nut-hep", b2);
    });
  }
  setAohoa(aohoa) {
    this.aohoaBtn.classList.toggle("hidden", !aohoa || !!this.deps.readOnly);
    this.xepNut();
  }
  strengthen(second) {
    if (this.selected > 0 && !this.deps.readOnly && !this.timed()) {
      this.deps.onStrengthen(second);
    }
  }
  giaiMongHuyen(neo) {
    let info = this.info,
      mount = info && this.more && this.more.id === info.id ? this.more : null;
    buildGiai(neo, ot(info, mount), 653);
  }
  giaiKyNang(neo, index) {
    let skill = this.info ? this.info.skills[index] : 0,
      b4 = skill ? aS(skill) : null;
    if (b4) {
      buildGiai(
        neo,
        "<font color='" +
          LABELS2.VANG +
          "\x27>" +
          b4.name +
          "</font><br><font color='" +
          LABELS2.TRANG +
          "\x27>" +
          b4.desc +
          "</font>",
        330,
      );
    }
  }
  setList(mounts, maxSlot) {
    this.mounts = mounts;
    this.maxSlot = maxSlot;
    if (this.selected > 0 && !mounts.some((mount) => mount.id === this.selected)) {
      this.selected = 0;
      this.info = null;
    }
    this.renderList();
  }
  setRide(ride) {
    this.rideId = ride;
    this.renderList();
  }
  setFight(fight) {
    if (this.fightId !== fight) {
      this.fightId = fight;
      this.renderList();
    }
  }
  renderList() {
    this.dem.dat(getTextContent3("#携带数量") + "\x20" + this.mounts.length + "/" + this.maxSlot);
    let b1 = this.ds,
      scrollTop = b1.scrollTop;
    b1.textContent = "";
    let b3 = 0,
      buildDong = (id, b6) => {
        let neo = M(C("div", "mtc-dong " + b6), { x: 0, y: VALUE_51_1 * b3 });
        b3++;
        b1.append(neo);
        if (id !== null) {
          neo.classList.toggle("is-chon", this.selected === id && id !== 0);
          neo.dataset.vlTap = "1";
          neo.addEventListener("click", () => this.onRow(id));
          getBuff(neo, 190, 46.1, { y: 5 });
        }
        return neo;
      };
    for (let mount of this.mounts) {
      let dong = buildDong(mount.id, "mk-dong mk-dong--ds"),
        o40Element = C("div", "mtc-o40 is-thu"),
        iconElement = C("div", "mtc-icon"),
        b9 = iconPath(mount.icon);
      if (b9) {
        iconElement.style.backgroundImage = 'url("' + b9 + "\x22)";
      }
      o40Element.append(iconElement);
      let ba = mount.id === this.rideId ? "qi" : mount.id === this.fightId ? "zhan" : "";
      if (ba) {
        o40Element.append(C("div", "mtc-trang-thai zq-art-ride-state-" + ba));
      }
      let tElement = C("div", "mtc-t mtc-ten"),
        bc = C("span");
      j(bc, mount.name, { w: 134, h: 26, tren: 3 });
      if (LABELS6[mount.quality]) {
        bc.style.color = LABELS6[mount.quality];
      }
      let mongElement = C("span", "mtc-mong", mount.grade + "\x20" + getTextContent3("#级")),
        tagGone = buildTagGone(mount);
      if (tagGone) {
        mongElement.append("\x20", C("span", "mtc-han-tag " + tagGone.tone, tagGone.text));
      }
      tElement.append(bc, mongElement);
      dong.append(o40Element, tElement);
    }
    for (let mountCount = this.mounts.length; mountCount < this.maxSlot; mountCount++) {
      let dong = buildDong(-3 - mountCount, "mk-dong mk-dong--ds"),
        bh = C(
          "div",
          "mtc-t mtc-ten is-mot " + (this.selected === -3 - mountCount ? "" : "mtc-mo"),
          getTextContent3("Mount_MainCharRidePlaneMediator#空闲槽位"),
        );
      dong.append(C("div", "mtc-o40 is-trong"), bh);
    }
    for (let maxSlot = Math.max(this.maxSlot, this.mounts.length); maxSlot < VALUE_10; maxSlot++) {
      let dong = buildDong(null, "mtc-i mtc-i-dong-khoa is-khoa");
      dong.style.width = "190px";
      dong.style.height = "46.1px";
    }
    b1.scrollTop = scrollTop;
    this.moRong.datTat(!(this.maxSlot > 0 && this.maxSlot < VALUE_102 && !this.deps.readOnly));
  }
  onRow(id) {
    if (id !== -2 && this.feed && this.feed.dangThe >= 0) {
      this.feed.close();
    }
    if (id > 0) {
      this.setLeft(id === this.fightId ? "fight" : "adds");
    } else {
      this.hideButtons();
      this.setLeft("intro");
    }
    if (id === -2) {
      this.deps.onExtend();
      return;
    }
    this.pick(id);
  }
  pick(selected) {
    this.selected = selected;
    this.info = null;
    this.more = null;
    this.reset();
    this.renderList();
    this.deps.onSelect(selected);
  }
  select(b1) {
    if (this.mounts.some((mount) => mount.id === b1)) {
      this.pick(b1);
    }
  }
  selectDefault() {
    let b1 = (b3) => b3 > 0 && this.mounts.some((mount) => mount.id === b3),
      b2 =
        [this.selected, this.rideId, this.fightId].find(b1) ||
        (this.mounts.length > 0 ? this.mounts[0].id : 0);
    if (b2 > 0) {
      this.pick(b2);
    } else {
      this.reset();
      this.hideButtons();
    }
  }
  setLeft(left) {
    this.left = left;
    let b2 = left === "adds";
    this.hq.classList.toggle("hidden", b2);
    this.cs.classList.toggle("hidden", !b2);
    this.nen.classList.toggle("hidden", b2);
    this.nenCs.classList.toggle("hidden", !b2);
    let [first, second] = getTextContent3("Ride#属性加成描述", [""]).split(/<br>\s*<br>/);
    buildLine(this.hq1, first || "");
    buildLine(
      this.hq2,
      left === "fight" ? getTextContent3("Ride#主被动技能描述", [LABELS2.XANH]) : second || "",
    );
  }
  hideButtons() {
    for (let b1 of [this.rideBtn, this.showBtn, this.releaseBtn]) {
      b1.datTat(true);
    }
    this.showTimed(null);
    this.the.nodes.forEach((node) => {
      node.disabled = true;
    });
  }
  swapButtons(status) {
    let disabled = status === STATUS_1,
      disabled2 = status === STATUS_2;
    this.rideBtn.datChu(getTextContent3(disabled ? "#收 回" : "#骑 乘"));
    this.showBtn.datChu(getTextContent3(disabled2 ? "#隐 藏" : "#出 战"));
    this.rideBtn.datTat(disabled2);
    this.showBtn.datTat(disabled);
    this.releaseBtn.datTat(status !== VALUE_0);
    let b4 = this.timed();
    this.showTimed(b4);
    if (b4) {
      this.rideBtn.datTat(!(disabled || !b4.expired));
      this.showBtn.datTat(true);
      this.releaseBtn.datTat(!(b4.expired && status === VALUE_0));
      this.moveBtn.datTat(status !== VALUE_0);
    }
  }
  reset() {
    this.ten.dat("?");
    this.cap.textContent = "";
    this.ngo.textContent = "";
    this.gia.textContent = "";
    for (let b1 of [this.expBar, this.fightBar, ...this.potBars]) {
      b1.dat(0, 0);
    }
    this.tong.textContent = "";
    for (let index = 0; index < 9; index++) {
      this.csGiaTri[index].textContent = "0";
      this.csMong[index].textContent = "+0";
    }
    this.setThanh(null);
    for (let b3 of this.kyNang) {
      b3.icon.style.backgroundImage = "";
    }
    this.setDream(0);
    this.gear.set([]);
    this.avatarSeq++;
    buildRepeat(this.avatar, null, avatarBox3);
  }
  setGear(id, gear) {
    if (id === this.selected) {
      this.gear.set(gear);
    }
  }
  setMore(more) {
    if (more.id === this.selected) {
      this.more = more;
      this.gear.setInlay(more.inlay);
    }
  }
  setThanh(thanh) {
    let b2 = !!thanh && thanh.superType > 0,
      b3 = b2
        ? [
            this.csGiaTri.map((item) => item.textContent),
            this.csMong.map((item) => item.textContent),
            this.csThanh.map((item, index) => "+" + (thanh.supers[index] || 0)),
          ]
        : null,
      map = new Map();
    this.csCho.forEach((item, index) => {
      let list = [this.csGiaTri[index], this.csMong[index], this.csThanh[index]],
        b8 = item.x0 + "|" + item.het;
      if (b2 && !map.has(b8)) {
        map.set(b8, aV(b3, item.x0, item.het - item.x0));
      }
      let b9 = b2 ? map.get(b8) : null;
      list.forEach((item2, index) => {
        M(
          item2,
          b2 ? { x: b9[index].x, w: b9[index].w } : { x: item.vx + 96 * index, w: index ? 49 : 91 },
        );
        item2.classList.toggle("mtc-so-nho", b2);
        item2.style.fontSize = b2 ? b9[index].size + "px" : "";
      });
      list[2].style.display = b2 ? "" : "none";
      list[2].textContent = b2 ? b3[2][index] : "";
    });
  }
  setDream(dream) {
    this.mhDay.style.width = (186 * Math.min(Math.max(dream, 0), 100)) / 100 + "px";
  }
  setInfo(info) {
    if (info.id !== this.selected) {
      return;
    }
    this.info = info;
    this.swapButtons(info.status);
    this.ten.dat(info.name);
    this.cap.textContent = getTextContent3("#等 级") + "\x20" + info.grade;
    this.ngo.textContent = String(info.savvy);
    this.gia.textContent = String(info.cost);
    this.expBar.dat(Math.min(Math.max(info.expNow, 0), info.expMax), info.expMax);
    this.fightBar.dat(info.fightNow, info.fightMax);
    let b2 = 0,
      b3 = 0;
    info.pots.forEach((pot, index) => {
      this.potBars[index].dat(pot.now, pot.max, pot.extra);
      b2 += pot.now;
      b3 += pot.extra;
    });
    this.tong.textContent = String(Math.max(0, Math.trunc(b2))) + (b3 > 0 ? "\x20+" + b3 : "");
    for (let index = 0; index < 9; index++) {
      this.csGiaTri[index].textContent = String(info.adds[index] != null ? info.adds[index] : 0);
      this.csMong[index].textContent = "+" + (info.dreams[index] != null ? info.dreams[index] : 0);
    }
    this.setThanh(info);
    this.setDream(info.dream);
    this.kyNang.forEach((item, index) => {
      let b8 = info.skills[index] ? aS(info.skills[index]) : null,
        b9 = b8 ? iconPath(b8.icon) : "";
      item.icon.style.backgroundImage = b9 ? 'url("' + b9 + "\x22)" : "";
    });
    let b4 = ++this.avatarSeq;
    az(info.avatar).then((result) => {
      if (b4 === this.avatarSeq) {
        buildRepeat(this.avatar, result, avatarBox3);
      }
    });
  }
};
export { As, VALUE_105, VALUE_5002, avatarBox4, is, map, rideWindow };
