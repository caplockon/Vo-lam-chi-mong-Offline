import "./1-frame-view.js";
import { e as getHopVT } from "../../items/bag-mobile-kit.js";
import {
  E as buildMuc,
  F as buildNut,
  G as getTick,
  p as C,
  q as M,
} from "../../ui-kit/mobile-window.js";
import { b as AlertRichView } from "../mount-list.js";
import { a as LABELS10, c as ad } from "../../items/depot-expansion.js";
import {
  ea as KIND_1,
  fa as KIND_2,
  ha as radio,
  ia as VALUE_23,
  ja as VALUE_34,
  ka as VALUE_43,
  pa as PACKET2,
} from "../mount-window.js";
import { d as aS, e as getTextContent3, v as aX } from "../../ui-kit/progress-bar.js";
import { a as XAC_NHAN, b as HUY_BO } from "../../ui-kit/alert-dialog.js";
import {
  FrameView,
  H,
  LABELS2,
  LABELS3,
  List,
  NUMBERS,
  buildGiai,
  buildHop,
  buildI,
  buildLine,
  buildNc,
  buildT,
  ei,
  getOMoi,
  getTen,
  getUpCheck,
} from "./1-frame-view.js";
import { buildFrame } from "./4-aohoa-window.js";
var Skill = class extends FrameView {
  constructor(deps) {
    super(deps, {
      kind: KIND_1,
      tieuDe: getTextContent3("#坐骑技能重置"),
      x: 240,
      y: 76,
      w: 792,
      h: 618,
      tieuDeW: 312,
      sx: 482,
      sy: 115,
      mhDy: 186,
    });
    this.skill = 0;
    this.newSkill = 0;
    this.itemId = PACKET2.Skill;
    let vao = this.f;
    buildI(vao, "sk-trai", 258, 342, 374, 228);
    buildI(vao, "sk-phai", 639, 342, 375, 228);
    buildMuc({ chu: LABELS3.chonKyNang, x: 280, y: 353, w: 346, vao: vao });
    buildMuc({ chu: LABELS3.taiTaoThanh, x: 654, y: 353, w: 346, vao: vao });
    buildI(vao, "sk-8o", 280.5, 398.5, 333, 152.5);
    this.o8 = [];
    for (let index = 0; index < 8; index++) {
      let oMoi = getOMoi(vao, 282 + 90 * (index % 4), 400 + 90 * Math.floor(index / 4), () =>
        this.chonKyNang(index),
      );
      this.o8.push(oMoi);
    }
    this.ids = [];
    buildI(vao, "sk-o", 795.5, 413.5, 63, 63);
    this.oMoi = getOMoi(vao, 797, 415, () => this.giaiMoi());
    this.moTa = buildT(vao, "", "mtc-slab mtc-ngoc mtc-giua", 661, 480, 340, 40);
    this.moTa.style.whiteSpace = "normal";
    buildNut({
      chu: getTextContent3("RideSkillResetPanel#查阅"),
      kieu: "nho",
      x: 761,
      y: 525,
      w: 130,
      h: 39,
      vao: vao,
      onBam: () => this.traCuu(),
    });
    buildI(vao, "dan-info", 259, 590, 552, 61);
    buildT(
      vao,
      getTextContent3("RideSkillResetPanel#技能丹仅限【麒麟】以上坐骑使用"),
      "mtc-xanh mtc-giua",
      259,
      607,
      552,
    );
    buildNut({
      chu: getTextContent3("RideSkillResetPanel#确定重置"),
      kieu: "vang",
      x: 820,
      y: 590,
      w: 194,
      h: 59,
      vao: vao,
      onBam: () => this.xacNhan(),
    });
    this.list = new List((skill) => {
      this.datMoi(skill);
      this.list.dong();
    });
  }
  setItem(item) {
    this.itemId = item;
  }
  itemName() {
    let b1 = this.deps.items(),
      b2 = b1 ? b1.def(this.itemId) : undefined;
    return b2 ? b2.name : "";
  }
  dong() {
    super.dong();
    this.list.dong();
  }
  close() {
    this.list.dong();
    super.close();
  }
  reset() {
    super.reset();
    if (this.o8) {
      this.ids = [];
      this.o8.forEach((item) => {
        item.datId(0);
        item.o.classList.remove("is-chon");
      });
      this.skill = 0;
      this.datMoi(0);
    }
  }
  onDan(b1) {
    return super.onDan(b1)
      ? ((this.ids = b1.skills.slice(0, 8)),
        this.o8.forEach((item, index) => {
          item.datId(this.ids[index] || 0);
          item.o.classList.remove("is-chon");
        }),
        true)
      : false;
  }
  chonKyNang(index) {
    let id = this.ids[index];
    if (!id) {
      return;
    }
    this.skill = id;
    this.o8.forEach((item, index2) => item.o.classList.toggle("is-chon", index2 === index));
    let b3 = aS(id);
    if (b3) {
      buildGiai(
        this.o8[index].o,
        "<font color='" +
          LABELS2.VANG +
          "\x27>" +
          b3.name +
          "</font><br><font color='" +
          LABELS2.TRANG +
          "\x27>" +
          b3.desc +
          "</font>",
        330,
      );
    }
  }
  traCuu() {
    this.list.hien(aX().filter((item) => !NUMBERS.includes(item.id)));
  }
  datMoi(skill) {
    let b2 = skill > 0 ? aS(skill) : undefined;
    this.newSkill = b2 ? skill : 0;
    this.oMoi.datId(this.newSkill);
    this.moTa.textContent = b2
      ? "【" +
        b2.name +
        "】 【" +
        getTextContent3(b2.useway === 1 ? "#主动技能" : "#被动技能") +
        "】\x20" +
        b2.desc
      : "";
    if (b2) {
      H(this.moTa, { w: 340, h: 44, base: 15, min: 10 });
    }
  }
  giaiMoi() {
    let b1 = aS(this.newSkill);
    if (b1) {
      buildGiai(
        this.oMoi.o,
        "<font color='" +
          LABELS2.VANG +
          "\x27>" +
          b1.name +
          "</font><br><font color='" +
          LABELS2.TRANG +
          "\x27>" +
          b1.desc +
          "</font>",
        330,
      );
    }
  }
  xacNhan() {
    let b1 = aS(this.skill),
      b2 = aS(this.newSkill);
    if (!b1 || !b2 || this.selected <= 0) {
      return;
    }
    let selected = this.selected,
      name = this.data ? this.data.name : "",
      textContent = getTextContent3("RideSkillResetPanel#KyNangDon", [
        name,
        b1.name,
        b2.name,
        this.itemName(),
      ]);
    this.deps.dialogs.alert(
      textContent,
      () => this.deps.resetSkill(selected, b1.id, b2.id, this.itemId),
      {
        ok: getTextContent3("RideSkillResetPanel#确定重置"),
        cancel: getTextContent3("RideSkillResetPanel#我再想想"),
        lead: 6,
      },
    );
  }
};
var ni = [
  [radio, "#攻击潜力"],
  [VALUE_23, "#防御潜力"],
  [VALUE_43, "#轻身潜力"],
  [VALUE_34, "#健体潜力"],
];
var LABELS4 = { [radio]: "#进攻", [VALUE_23]: "#防御", [VALUE_34]: "#健体", [VALUE_43]: "#轻身" };
function getBarXem(vao, b2, b3) {
  buildI(vao, "pot-bar", b2 - 4.25, b3 - 4.25, 223, 26.5);
  let dayElement = M(C("div", "mtc-day"), { x: b2 + 3.2, y: b3 + 4.5, w: 0 }),
    chuThanhElement = M(C("div", "mtc-chu-thanh"), { x: b2 + 43, y: b3 + 1, w: 128 });
  vao.append(dayElement, chuThanhElement);
  return {
    dat(b6, b7, b8) {
      let flag = !(b6 <= b7 && b7 !== 0);
      dayElement.style.width = (flag ? 205.9 : Math.max(0, (b6 / b7) * 205.9)) + "px";
      let ba = b8 > 0 ? "+" + b8 : "";
      chuThanhElement.textContent = b6 + ba + "/" + b7 + ba;
    },
    xoa() {
      dayElement.style.width = "0";
      chuThanhElement.textContent = "";
    },
  };
}
var Pot = class extends FrameView {
  constructor(deps) {
    super(deps, {
      kind: KIND_2,
      tieuDe: getTextContent3("#坐骑潜能丹"),
      x: 224,
      y: 31,
      w: 792,
      h: 665,
      tieuDeW: 388,
      sx: 466,
      sy: 117,
      mhDy: 184,
    });
    this.type = radio;
    this.tong = 0;
    let vao = this.f;
    buildI(vao, "dan-dau", 244, 70, 752, 40.5);
    getTen(vao, ei(getTextContent3("RideQianNengDanPanel#1")), 244, 73, 752);
    buildI(vao, "pot-trai", 242, 341, 374, 269);
    buildI(vao, "pot-trai-dau", 243, 342, 372, 69);
    let [chonThu, chonThu2] = ei(getTextContent3("RideQianNengDanPanel#2")).split(/\s*(?=\()/);
    getTen(vao, chonThu, 243, 345, 372);
    if (chonThu2) {
      getTen(vao, chonThu2, 243, 372, 372);
    }
    buildI(vao, "pot-phai", 622, 341, 375, 269);
    getTen(vao, ei(getTextContent3("RideQianNengDanPanel#3")), 623, 358, 374);
    this.trai = buildT(vao, "", "mtc-ngoc", 258, 412, 291);
    this.phai = buildT(vao, "", "mtc-ngoc", 641, 412, 291);
    this.ticks = [];
    this.bars = {};
    ni.forEach(([type, tieu], index) => {
      let y = 443 + 42 * index,
        upCheck = getUpCheck(
          getTick({ chu: "", x: 255, y: y, vao: vao, onDoi: () => this.chon(type) }),
          { t: 4.5, b: 4.5, l: 25 },
        ),
        moRong = buildT(vao, getTextContent3(tieu), "mtc-nhan mtc-bam", 295, y + 2, 80);
      moRong.dataset.vlTap = "1";
      moRong.addEventListener("click", () => this.chon(type));
      buildNc(moRong, 80, 27, { t: 7.5, b: 7.5 });
      this.ticks.push({ type: type, tick: upCheck });
      this.bars[type] = getBarXem(vao, 385, y + 6);
    });
    this.tickXem = getTick({ chu: "", x: 638, y: 443, bat: true, vao: vao });
    this.tickXem.el.style.pointerEvents = "none";
    this.tenXem = buildT(vao, "", "mtc-nhan", 678, 445, 80);
    this.barXem = getBarXem(vao, 766, 449);
    buildI(vao, "dan-info", 240, 620, 552, 61);
    buildT(vao, LABELS3.potGioiHan, "mtc-ngoc mtc-giua", 329, 637, 391);
    buildNut({
      chu: getTextContent3("RideQianNengDanPanel#增加潜能"),
      kieu: "vang",
      x: 802,
      y: 620,
      w: 194,
      h: 59,
      vao: vao,
      onBam: () => this.xacNhan(),
    });
    this.chon(radio);
  }
  chon(type) {
    this.type = type;
    for (let tick of this.ticks) {
      tick.tick.datBat(tick.type === type);
    }
    this.tenXem.textContent = getTextContent3(ni.find((item) => item[0] === type)[1]);
    let data = this.data;
    if (!data) {
      this.barXem.xoa();
      this.phai.textContent = "";
      return;
    }
    let pot = data.pots[type],
      b4 = 0;
    for (let key of Object.keys(data.pots)) {
      b4 += data.pots[key].extra;
    }
    let b5 = pot.add + pot.extra;
    this.barXem.dat(pot.now, pot.max, b5);
    this.phai.textContent =
      LABELS3.truongThanh + "\x20" + this.tong + (b5 !== 0 ? "\x20+" + (pot.add + b4) : "");
  }
  reset() {
    super.reset();
    if (this.bars) {
      this.tong = 0;
      this.trai.textContent = "";
      this.phai.textContent = "";
      this.barXem.xoa();
      Object.values(this.bars).forEach((item) => item.xoa());
    }
  }
  onDan(b1) {
    if (!super.onDan(b1)) {
      return false;
    }
    let tong = 0,
      b3 = 0;
    for (let [first] of ni) {
      let pot = b1.pots[first];
      this.bars[first].dat(pot.now, pot.max, pot.extra);
      tong += pot.now;
      b3 += pot.extra;
    }
    this.tong = tong;
    this.trai.textContent = LABELS3.truongThanh + "\x20" + tong + (b3 !== 0 ? "\x20+" + b3 : "");
    this.chon(this.type);
    return true;
  }
  xacNhan() {
    let data = this.data;
    if (this.selected <= 0 || !data) {
      return;
    }
    let selected = this.selected,
      type = this.type,
      add = data.pots[type].add,
      b5 = this.deps.items(),
      b6 = b5 ? b5.def(PACKET2.Pot) : undefined,
      { list } = this.deps.mounts(),
      b8 = list.find((item) => item.id === selected),
      textContent = getTextContent3("Mount_MainCharRideQiannengdanPanelMediator#您确认要将坐骑", [
        b8 ? b8.name : data.name,
        getTextContent3(LABELS4[type]),
        add,
        add,
        b6 ? b6.name : "",
      ]);
    this.deps.dialogs.alert(textContent, () => this.deps.potPill(selected, PACKET2.Pot, type));
  }
};
var vao = null;
var timer = 0;
function buildAn(root, loi, b3) {
  if (vao) {
    vao.remove();
  }
  clearTimeout(timer);
  let b4 = loi.split(/<br>|\n/).length > 2 || loi.length > 60,
    h = b4 ? 195 : 100,
    vao2 = M(C("div", "mtc-an"), { x: 440, y: 360 - h / 2, w: 400, h: h });
  vao2.dataset.stack = "none";
  buildI(vao2, b4 ? "kq-cao" : "kq", 0, 0, 400, h);
  let kqElement = M(C("div", "mtc-kq"), { x: 0, y: 0, w: 400, h: h });
  kqElement.style.color = b3 === null ? LABELS2.VANG : b3 ? LABELS2.XANH : LABELS2.DO;
  buildLine(kqElement, loi);
  vao2.append(kqElement);
  root.append(vao2);
  vao = vao2;
  timer = setTimeout(() => {
    vao2.remove();
    if (vao === vao2) {
      vao = null;
    }
  }, 2500);
}
var mountDialogs = class {
  constructor(root) {
    this.pc = new AlertRichView(root);
    this.mo = [];
  }
  giu(hop) {
    this.mo.push(hop);
    return hop;
  }
  closeAll() {
    for (let b1 of this.mo.splice(0)) {
      b1.dong();
    }
    this.pc.closeAll();
  }
  alert(loi, chay, b3 = {}) {
    this.giu(
      buildHop({
        tieuDe: "Thông báo",
        w: 448,
        h: 283,
        loi: loi,
        loiH: 150,
        loiY: 50,
        nut: [{ chu: b3.ok || XAC_NHAN, kieu: "vang", chay: chay }, { chu: b3.cancel || HUY_BO }],
      }),
    );
  }
  release(chay, b2) {
    this.giu(
      buildHop({
        tieuDe: getTextContent3("#坐骑放生"),
        w: 448,
        h: 283,
        loiY: 50,
        loiH: 150,
        loi:
          "" +
          getTextContent3("#您希望将该坐骑放生吗？") +
          (b2 ? "<br>" + b2.name + " - cấp " + b2.grade : "") +
          "<br><font color='" +
          LABELS2.CAM +
          "\x27>" +
          getTextContent3("ReleaseRidePanel#放生后") +
          "</font>",
        nut: [
          { chu: getTextContent3("#确定"), kieu: "vang", chay: chay },
          { chu: getTextContent3("#取消") },
        ],
      }),
    );
  }
  pickMount(mounts, b2) {
    this.giu(buildFrame(mounts, b2));
  }
  moViTri(curVT) {
    if (!this.hopVT) {
      this.hopVT = getHopVT({
        ten: "mtc-mo-vi-tri",
        x: 674,
        y: 188,
        h: 434,
        dx: -10,
        dy: 14,
        nenToi: true,
        text: {
          buy: LABELS10["购买"],
          how: LABELS10["获得途径"],
          ok: LABELS10["确定"],
          cancel: LABELS10["取消"],
        },
        onMua: (itemId) => this.curVT && this.curVT.onBuy(itemId),
        onDongY: () => {
          let curVT = this.curVT;
          if (curVT && curVT.have >= curVT.need) {
            this.dongViTri();
            curVT.onOk();
          }
        },
        onHuy: () => this.dongViTri(),
      });
      this.giu({ dong: () => this.dongViTri() });
    }
    this.curVT = curVT;
    let b2 = ad({
      ride: true,
      slot: true,
      index: curVT.index,
      def: curVT.def,
      itemId: curVT.itemId,
      need: curVT.need,
    });
    this.hopVT.ve({
      title: LABELS10["格数扩展"],
      need: b2.need,
      name: b2.itemName,
      def: curVT.def,
      itemId: curVT.itemId,
      have: curVT.have,
      needN: curVT.need,
      enough: curVT.have >= curVT.need,
      hideMua: false,
      ways: b2.ways,
      ask: b2.ask,
      gain: b2.note,
    });
    this.hopVT.w.hien();
  }
  dongViTri() {
    this.curVT = null;
    if (this.hopVT) {
      this.hopVT.w.an();
    }
  }
  skillStudy(items, id, run) {
    this.pc.skillStudy(items, id, run);
  }
  levelLess(nextName, nextLevel, chay) {
    this.giu(
      buildHop({
        tieuDe: getTextContent3("#等级不足"),
        w: 448,
        h: 300,
        loiY: 45,
        loiH: 165,
        loi:
          "" +
          getTextContent3("#成功进阶后的新坐骑：") +
          nextName +
          "<br><font color='" +
          LABELS2.XANH +
          "\x27>" +
          getTextContent3("UpgradeLevelLessPanel#坐骑进阶提醒", [nextLevel, LABELS2.XANH]),
        nut: [
          { chu: getTextContent3("#继续进阶"), kieu: "vang", chay: chay },
          { chu: getTextContent3("#取消") },
        ],
      }),
    );
  }
  noCharm(b1) {
    let tick = null,
      b3 = false,
      hop = buildHop({
        tieuDe: "Thông báo",
        x: 684,
        y: 87,
        w: 448,
        h: 372,
        loiY: 40,
        loiH: 190,
        loi:
          getTextContent3("#您的坐骑在炼骨进阶时将承受着极大的痛苦：") +
          "<br><font color='" +
          LABELS2.CAM +
          "\x27>" +
          getTextContent3("#如果您没有放入进阶符的话，坐骑的悟性，技能，品级均会重新生成。") +
          "</font><br><font color='" +
          LABELS2.XANH +
          "\x27>" +
          getTextContent3("#如果您放入了进阶符，则坐骑的悟性，技能，品级均保持不变进阶。") +
          "</font><br><font color='" +
          LABELS2.DO +
          "\x27>" +
          getTextContent3("#您当前选择没有使用进阶符，您确认这样操作吗？") +
          "</font>",
        nut: [
          {
            chu: getTextContent3("#确定"),
            kieu: "vang",
            chay: () => {
              b3 = true;
              b1(true, !!(tick && tick.bat));
            },
          },
        ],
        them: (b5) => {
          tick = getTick({
            chu: getTextContent3("#下次不弹出本提示"),
            x: b5.x + 40,
            y: b5.y + 232,
            vao: b5.el,
          });
        },
        onHuy: () => {
          if (!b3) {
            b1(false, !!(tick && tick.bat));
          }
        },
      });
    this.giu(hop);
  }
  feedTip(b1) {
    this.giu(
      buildHop({
        tieuDe: getTextContent3("#坐骑驯养"),
        w: 520,
        h: 420,
        loiY: 40,
        loiH: 280,
        trai: true,
        loi:
          getTextContent3("RideFeedTipPanel#炼骨进阶提示") +
          "<br><font color='" +
          LABELS2.XANH +
          "\x27>" +
          getTextContent3("RideFeedTipPanel#祝福值提示") +
          "</font><br><font color='" +
          LABELS2.DO +
          "\x27>" +
          getTextContent3("RideFeedTipPanel#特别公告1") +
          "</font>",
        nut: [
          { chu: getTextContent3("#我明白了") },
          { chu: getTextContent3("#继续进阶"), kieu: "vang", chay: b1 || (() => {}) },
        ],
      }),
    );
  }
  shenQiZiZhi(chay) {
    this.giu(
      buildHop({
        tieuDe: "Thông báo",
        x: 429,
        y: 145,
        w: 444,
        h: 386,
        tieuDeW: 253,
        loiY: 45,
        loiH: 230,
        nutY: 274,
        loi: getTextContent3("ShenQiZiZhiDan#神奇资质丹活动说明", [LABELS2.XANH, LABELS2.DO])
          .replace(/<\/?textfor[a-z]*[^>]*>/g, "")
          .replace(/<br>(?!<br>)/g, "\x20"),
        nut: [
          { chu: getTextContent3("#立即使用"), chay: chay },
          { chu: getTextContent3("#稍后使用") },
        ],
      }),
    );
  }
  godBone(chay) {
    this.giu(
      buildHop({
        tieuDe: getTextContent3("#神奇炼骨丹"),
        x: 429,
        y: 145,
        w: 444,
        h: 474,
        tieuDeW: 297,
        loiY: 45,
        loiH: 330,
        loi: getTextContent3("ShenQiLianGuDanPanel#神奇炼骨丹活动说明1", [
          LABELS2.CAM,
          LABELS2.XANH,
          LABELS2.DO,
          LABELS2.VANG,
          LABELS2.DO,
          LABELS2.DO,
        ])
          .replace(/<\/?textfor[a-z]*[^>]*>/g, "")
          .replace(/<br>(?!<br>)/g, "\x20"),
        nut: [
          { chu: getTextContent3("#立即使用"), chay: chay },
          { chu: getTextContent3("#稍后使用") },
        ],
      }),
    );
  }
};
export { Pot, Skill, buildAn, mountDialogs };
