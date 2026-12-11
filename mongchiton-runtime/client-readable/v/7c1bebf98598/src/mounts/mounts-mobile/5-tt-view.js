import "./4-aohoa-window.js";
import {
  F as buildNut,
  H as getMoneyBox,
  L as getLuckSo,
  T as buildThanh,
  p as C,
  q as M,
} from "../../ui-kit/mobile-window.js";
import {
  E as VALUE_12,
  F as VALUE_22,
  G as VALUE_33,
  H as VALUE_42,
  I as VALUE_5,
  J as VALUE_6,
  P as PACKET,
  Q as VALUE_10000,
  Wa as getTextContent2,
} from "../mount-window.js";
import { d as aS, e as getTextContent3 } from "../../ui-kit/progress-bar.js";
import {
  H,
  LABELS2,
  buildGiai,
  buildI,
  buildLine,
  buildNc,
  buildNhom,
  buildT,
  iconPath,
} from "./1-frame-view.js";
import { buildAn } from "./2-mount-dialogs.js";
var VALUE_107 = 107;
var VALUE_3 = 3;
var VALUE_500 = 500;
var max = 9;
var Qi = [
  [VALUE_12, "#品 级", 376, 206, 416, 80],
  [VALUE_22, "#悟 性", 771, 206, 811, 80],
  [VALUE_33, "#攻击潜力", 376, 248, 416, 80],
  [VALUE_42, "#防御潜力", 376, 290, 416, 80],
  [VALUE_5, "#轻身潜力", 376, 332, 416, 80],
  [VALUE_6, "#健体潜力", 376, 374, 416, 80],
];
var ks = {
  [VALUE_33]: { tieu: "#提升攻击潜力", tip: "EnergyAccatkCanvas#提升提示" },
  [VALUE_42]: { tieu: "#提升防御潜力", tip: "EnergyRecoveryCanvas#提升提示" },
  [VALUE_5]: { tieu: "#提升轻身潜力", tip: "EnergyLightCanvas#提升提示" },
  [VALUE_6]: { tieu: "#提升健体潜力", tip: "EnergyHealthCanvas#提升提示" },
};
function ut(textContent) {
  return textContent
    .replace(/<\/?textformat[^>]*>/g, "")
    .split(/<br>|\n/)
    .map((item) => item.replace(/<[^>]+>/g, "").trim())
    .filter(Boolean);
}
function bt(item) {
  let b2 = item.search(/[:：]/);
  return b2 < 0 ? [item, ""] : [item.slice(0, b2).trim(), item.slice(b2 + 1).trim()];
}
var TtView = class {
  constructor(feed, vao, nen) {
    this.feed = feed;
    this.deps = feed.deps;
    this.p = vao;
    this.nen = nen;
    this.tab = 0;
    this.luck = 0;
    this.money = 0;
    this.rate = 0;
    this.lastClick = 0;
    this.enough = false;
    this.skillsBefore = [];
    this.god = false;
    this.dungTong();
    this.dungQ();
    this.dungN();
    this.dungS();
    this.dungDuoi();
    this.veTong();
  }
  dungTong() {
    let vao = (this.gTong = buildNhom(this.p));
    buildI(vao, "nen-tt-2", 356, 426, 790, 253);
    buildT(vao, getTextContent3("#请选择要强化的属性"), "mtc-giua", 672, 426, 158);
    ut(getTextContent3("EnergyCanvas#属性性强化功能", [""]))
      .slice(1, 7)
      .forEach((item, index) => {
        let [first, ...b5] = item.split(":");
        buildT(vao, first.trim(), "mtc-ngoc", 526, 467.5 + 36 * index, 88);
        buildT(vao, b5.join(":").trim(), "mtc-cat", 619, 467.5 + 36 * index, 357);
      });
  }
  dungQ() {
    let vao = (this.gQ = buildNhom(this.p, true));
    this.qNen = buildI(vao, "tt-q", 356, 426, 790, 263);
    let [, , third] = ut(getTextContent3("EnergyQualityCanvas#提升品质提示", ["", ""]));
    this.qTieu = buildT(vao, third || "", "mtc-giua", 707, 426, 338);
    let buildNgoc = (text, x) => {
        let ngocElement = buildT(vao, text, "mtc-ngoc mtc-giua", x, 438, 78, 54);
        ngocElement.style.whiteSpace = "normal";
        ngocElement.style.lineHeight = "27px";
        return ngocElement;
      },
      [first, second] = ut(getTextContent3("EnergyQualityCanvas#提升品质提示", ["", ""])).map(
        (item) => bt(item)[0],
      );
    buildNgoc(first || "", 381.5);
    buildNgoc(second || "", 522.5);
    this.qHienTai = buildT(vao, "", "mtc-giua mtc-mong", 371, 502, 97.5);
    this.qSau = buildT(vao, "", "mtc-giua mtc-mong", 513.5, 502, 97.5);
    this.qHien = [];
    this.qKhoang = [];
    for (let index = 0; index < 4; index++) {
      let b7 = (index % 2) * 117,
        y = 466 + 33 * Math.floor(index / 2);
      this.qHien.push(buildT(vao, "", "", 636 + b7, y, 113));
      this.qKhoang.push(buildT(vao, "", "", 896 + b7, y, 113));
    }
  }
  dungN() {
    let vao = (this.gN = buildNhom(this.p, true));
    buildI(vao, "tt-n", 356, 426, 790, 113);
    this.nTieu = buildT(vao, "", "mtc-giua", 568, 426, 366);
    buildT(vao, getTextContent3("#当前悟性"), "mtc-ngoc", 578, 466, 120);
    this.nToiDaNhan = buildT(vao, "", "mtc-cam", 578, 499, 120);
    this.nHienTai = buildT(vao, "", "mtc-so mtc-giua", 703, 468.5, 222);
    this.nToiDa = buildT(vao, "", "mtc-so mtc-giua mtc-cam", 703, 501.5, 222);
  }
  dungS() {
    let vao = (this.gS = buildNhom(this.p, true));
    buildI(vao, "tt-s", 356, 426, 790, 113);
    this.sTrai = buildT(vao, "", "mtc-giua", 441, 430, 235);
    buildT(vao, getTextContent3("#提升效果预览"), "mtc-giua", 836, 430, 215);
    this.sTraiNhan = [
      buildT(vao, "", "mtc-ngoc", 385, 468, 120),
      buildT(vao, "", "mtc-cam", 567.5, 468, 125),
    ];
    this.sTraiSo = [
      buildT(vao, "", "mtc-so mtc-giua", 510, 470.5, 50),
      buildT(vao, "", "mtc-so mtc-giua mtc-cam", 692.5, 470.5, 50),
    ];
    this.sPhaiNhan = [
      buildT(vao, "", "mtc-ngoc", 770, 468, 120),
      buildT(vao, "", "mtc-cam", 952.5, 468, 125),
    ];
    this.sPhaiSo = [
      buildT(vao, "", "mtc-so mtc-giua", 895, 470.5, 50),
      buildT(vao, "", "mtc-so mtc-giua mtc-cam", 1077.5, 470.5, 50),
    ];
    this.sPhaiNhan2 = [
      buildT(vao, "", "mtc-ngoc", 770, 499, 120),
      buildT(vao, "", "mtc-cam", 952.5, 499, 125),
    ];
    this.sPhaiSo2 = [
      buildT(vao, "", "mtc-so mtc-giua", 895, 501.5, 50),
      buildT(vao, "", "mtc-so mtc-giua mtc-cam", 1077.5, 501.5, 50),
    ];
    this.sGhiTrai = buildT(vao, "", "mtc-xanh mtc-giua", 429, 506, 260);
    this.sGhiPhai = buildT(
      vao,
      getTextContent3("#坐骑等级越高，则加成的效果将会越发明显"),
      "mtc-xanh mtc-giua",
      795,
      506,
      299,
    );
  }
  dungDuoi() {
    let vao = (this.gDuoi = buildNhom(this.p, true));
    this.itemTen = buildT(vao, "", "mtc-nhan mtc-giua mtc-cat", 0, 568, 82);
    this.item = this.feed.face(vao, 0, 595);
    this.luckTen = buildT(vao, "", "mtc-nhan mtc-giua mtc-cat", 473, 568, 86);
    this.luckFace = this.feed.face(vao, 486, 595);
    this.rateNhan = buildT(vao, getTextContent3("#本次操作成功几率"), "mtc-ngoc", 588, 0, 114);
    this.rateBar = buildThanh({ x: 704, y: 0, w: 204, h: 8, vao: vao });
    this.moneyNhan = buildT(vao, getTextContent3("#本次操作消耗铜钱"), "mtc-ngoc", 588, 0, 114);
    this.moneyBox = getMoneyBox({ x: 704, y: 0, w: 204, h: 30, chu: "0", giua: true, vao: vao });
    this.luckNhan = buildT(vao, "", "mtc-ngoc", 588, 640, 114);
    this.luckSo = getLuckSo({
      x: 707,
      y: 634,
      w: 91,
      khe: 10,
      min: 0,
      max: max,
      giaTri: 0,
      vao: vao,
      onDoi: (luck) => this.doiLuck(luck),
    });
    this.nutNang = buildNut({
      chu: getTextContent3("#开始提升"),
      kieu: "vang",
      x: 939,
      y: 581,
      w: 200,
      h: 65,
      vao: vao,
      onBam: () => this.nangCap(),
    });
    this.nutGod = buildNut({
      chu: "TCD Thần",
      kieu: "to",
      x: 939,
      y: 616,
      w: 200,
      h: 65,
      vao: vao,
      onBam: () => this.dungGod(),
    });
  }
  datNen(b1) {
    this.nen.className = "mtc-i mtc-i-" + b1;
  }
  veTong() {
    this.tab = 0;
    this.datNen("nen-tt");
    for (let b1 of [this.gQ, this.gN, this.gS, this.gDuoi]) {
      b1.classList.add("hidden");
    }
    this.gTong.classList.remove("hidden");
    (this.ticks || []).forEach((tick) => tick.datBat(false));
  }
  chon(b1) {
    let b2 = this.deps.mount();
    if (!(!b2 || !Qi.some((item) => item[0] === b1))) {
      this.ticks.forEach((tick, index) => tick.datBat(Qi[index][0] === b1));
      if (b1 !== this.tab) {
        this.luck = 0;
        this.luckSo.datGiaTri(0);
      }
      this.tab = b1;
      this.feed.planeType = b1;
      this.deps.show(b2.id, b1);
    }
  }
  gan(ticks) {
    this.ticks = ticks;
  }
  hienTrang(upgrade) {
    let b2 = this.deps.mount();
    if (!b2) {
      return;
    }
    let b3 = this.deps.features();
    this.god = !!(b3 && b3.get(VALUE_107));
    let b4 = this.deps.items();
    this.skillsBefore = b2.skills.slice();
    let b5 =
      upgrade.tab === VALUE_33 ||
      upgrade.tab === VALUE_42 ||
      upgrade.tab === VALUE_5 ||
      upgrade.tab === VALUE_6;
    this.gTong.classList.add("hidden");
    for (let b6 of [this.gQ, this.gN, this.gS]) {
      b6.classList.add("hidden");
    }
    if (upgrade.tab === VALUE_12) {
      this.veQ(b2, upgrade);
    } else {
      if (upgrade.tab === VALUE_22) {
        this.veN(b2, upgrade);
      } else {
        this.veS(b2, upgrade);
      }
    }
    this.bocDuoi(b5, upgrade, b4);
  }
  veQ(b1, upgrade) {
    this.datNen(this.god ? "nen-tt-g" : "nen-tt");
    this.qNen.className = "mtc-i mtc-i-" + (this.god ? "tt-q-g" : "tt-q");
    this.qHienTai.textContent = getTextContent2(b1.quality);
    this.qSau.textContent = getTextContent2(upgrade.nextQuality);
    [
      getTextContent3("#攻击潜力"),
      getTextContent3("#防御潜力"),
      getTextContent3("#轻身潜力"),
      getTextContent3("#健体潜力"),
    ].forEach((item, index) => {
      buildLine(
        this.qHien[index],
        "<font color='" +
          LABELS2.NGOC +
          "\x27>" +
          item +
          "</font> <font color='" +
          LABELS2.VANG +
          "\x27>" +
          b1.pots[index].now +
          "</font>",
      );
      buildLine(
        this.qKhoang[index],
        "<font color='" +
          LABELS2.NGOC +
          "\x27>" +
          item +
          "</font> <font color='" +
          LABELS2.XANH +
          "\x27>" +
          upgrade.ranges[index][0] +
          "-" +
          upgrade.ranges[index][1] +
          "</font>",
      );
      H(this.qHien[index], { w: 113, h: 27, base: 16, min: 11 });
      H(this.qKhoang[index], { w: 113, h: 27, base: 16, min: 11 });
    });
    this.gQ.classList.remove("hidden");
  }
  veN(b1, upgrade) {
    this.datNen("nen-tt-n");
    let b3 = ut(getTextContent3("EnergySavvyCanvas#提升提示", [b1.savvy, upgrade.savvyMax]));
    this.nTieu.textContent = b3[2] || "";
    this.nToiDaNhan.textContent = bt(b3[1] || "")[0];
    this.nHienTai.textContent = String(b1.savvy);
    this.nToiDa.textContent = String(upgrade.savvyMax);
    this.gN.classList.remove("hidden");
  }
  veS(b1, upgrade) {
    this.datNen("nen-tt-s");
    let b3 = ks[upgrade.tab],
      b4 = { [VALUE_33]: 0, [VALUE_42]: 1, [VALUE_5]: 2, [VALUE_6]: 3 }[upgrade.tab],
      b5 = ut(getTextContent3(b3.tip, [b1.pots[b4].now, b1.pots[b4].max]));
    this.sTrai.textContent = getTextContent3(b3.tieu);
    let [textContent, textContent2] = bt(b5[0] || ""),
      [textContent3, textContent4] = bt(b5[1] || ""),
      ba = (be, bf, textContent, textContent2, textContent3, textContent4) => {
        be[0].textContent = textContent;
        be[1].textContent = textContent2;
        bf[0].textContent = textContent3;
        bf[1].textContent = textContent4;
        for (let moTa of be) {
          H(moTa, { w: 125, h: 27, base: 18, min: 12 });
        }
      };
    ba(this.sTraiNhan, this.sTraiSo, textContent, textContent3, textContent2, textContent4);
    this.sGhiTrai.textContent = b5[2] || "";
    let textContent5 = getTextContent3("#提升到最大后加成"),
      list,
      list2 = ["", "", "", ""];
    if (upgrade.tab === VALUE_33 || upgrade.tab === VALUE_42) {
      let tieu =
          upgrade.tab === VALUE_33
            ? "EnergyAccatkCanvas#设置坐骑当前潜力加成值"
            : "EnergyRecoveryCanvas#设置坐骑当前潜力加成值",
        [first, second] = ut(
          getTextContent3(tieu, [b1.adds[upgrade.tab === VALUE_33 ? 3 : 4], upgrade.top]),
        ).map(bt);
      list = [first[0], first[1], second[0], second[1]];
    } else {
      if (upgrade.tab === VALUE_5) {
        list = [getTextContent3("#闪避"), b1.adds[6], textContent5, upgrade.top];
      } else {
        list = [getTextContent3("#生命"), b1.adds[0], textContent5, upgrade.topHp];
        list2 = [getTextContent3("#内力"), b1.adds[1], textContent5, upgrade.topMp];
      }
    }
    ba(this.sPhaiNhan, this.sPhaiSo, list[0], list[2], list[1], list[3]);
    ba(this.sPhaiNhan2, this.sPhaiSo2, list2[0], list2[2], list2[1], list2[3]);
    this.gS.classList.remove("hidden");
  }
  bocDuoi(b1, upgrade, b3) {
    let gDuoi = this.gDuoi,
      getTextContent = (lucky) => {
        let bc = b3 && typeof b3.def == "function" ? b3.def(lucky) : null;
        return bc ? bc.name : "";
      },
      b6 = (itemTen, x, y) => M(itemTen, { x: x, y: y }),
      x = b1 ? 371 : 421.5;
    b6(this.itemTen, x, 568);
    b6(this.item.root.parentElement, x + 11, 595);
    let y = b1 ? 552.5 : 574.5;
    M(this.rateNhan, { x: 588, y: y });
    M(this.rateBar.el, { x: 704, y: y + 9.5 });
    M(this.moneyNhan, { x: 588, y: y + 42 });
    M(this.moneyBox.el, { x: 704, y: y + 40.5 });
    this.luckTen.classList.toggle("hidden", !b1);
    this.luckFace.root.parentElement.classList.toggle("hidden", !b1);
    this.luckNhan.classList.toggle("hidden", !b1);
    this.luckSo.el.classList.toggle("hidden", !b1);
    let b9 = b3 && b3.store ? b3.store.countOf(PACKET.Lucky) : 0;
    if (b1) {
      this.luckTen.textContent = getTextContent(PACKET.Lucky);
      this.luckNhan.textContent = getTextContent(PACKET.Lucky);
      this.luckFace.set(PACKET.Lucky, 0, b9 === 0);
      this.luckSo.datMax(Math.min(max, b9));
      if (this.luck > b9) {
        this.luck = Math.min(this.luck, b9);
        this.luckSo.datGiaTri(this.luck);
      }
    } else {
      this.luck = 0;
    }
    this.itemTen.textContent =
      getTextContent(upgrade.material) || getTextContent3("#资质丹") || "Tư Chất Đơn";
    let ba = b3 && b3.store ? b3.store.countOf(upgrade.material) : 0;
    this.enough = ba >= upgrade.count;
    this.item.set(upgrade.material, upgrade.count, !this.enough);
    this.money = upgrade.copper;
    this.rate = (upgrade.rate / VALUE_10000) * 100;
    this.moneyBox.datChu(this.money);
    this.veTiLe();
    this.nutNang.datTat(!this.enough);
    M(this.nutNang, { x: 939, y: this.god ? 547 : 581, w: 200, h: 65 });
    this.nutGod.classList.toggle("hidden", !this.god);
    gDuoi.classList.remove("hidden");
  }
  veTiLe() {
    this.rateBar.datGiaTri(
      Math.min(100, Math.round((this.rate + this.luck * VALUE_3) * 100) / 100),
      100,
    );
  }
  doiLuck(luck) {
    this.luck = luck;
    this.veTiLe();
  }
  nangCap() {
    let now = Date.now();
    if (now - this.lastClick < VALUE_500) {
      return;
    }
    this.lastClick = now;
    let b2 = this.deps.mount();
    if (b2 && this.tab > 0) {
      this.skillsBefore = b2.skills.slice();
      this.deps.begin(b2.id, this.tab, this.tab >= VALUE_33 ? this.luck : 0);
    }
  }
  dungGod() {
    let b1 = this.deps.mount(),
      tab = this.tab;
    if (b1 && tab >= VALUE_12 && tab <= VALUE_6) {
      this.skillsBefore = b1.skills.slice();
      this.deps.dialogs.shenQiZiZhi(() => this.deps.beginGodApt(b1.id, tab));
    }
  }
  kyNangMoi(b1) {
    let set = new Set(this.skillsBefore);
    return b1 ? b1.skills.filter((skill) => !set.has(skill) && aS(skill)) : [];
  }
  ketQua(root, b2, b3, loi) {
    let b5 = b3 !== 1 || /thất bại/i.test(loi),
      b6 = b5 && b3 === 0 && /tối đa/i.test(loi);
    if (b2 === VALUE_22 && !b5) {
      setTimeout(() => {
        let b7 = this.deps.mount(),
          b8 = this.kyNangMoi(b7);
        if (b7 && b8.length > 0) {
          buildAn2(root, loi, this.skillsBefore, b7.skills);
        } else {
          buildAn(root, loi, true);
        }
      }, 350);
      return;
    }
    buildAn(root, loi, b6 ? null : !b5);
  }
};
var vao2 = null;
var timer2 = 0;
function buildAn2(root, text, skillsBefore, skills) {
  if (vao2) {
    vao2.remove();
  }
  clearTimeout(timer2);
  let vao = M(C("div", "mtc-an"), { x: 354, y: 150, w: 571, h: 411 });
  vao.dataset.stack = "none";
  buildI(vao, "kq-nt", 0, 0, 571, 411);
  let xanhElement = buildT(vao, text, "mtc-xanh mtc-giua", 28, 20, 515, 54);
  xanhElement.style.whiteSpace = "normal";
  buildT(vao, "Kỹ năng thú cưỡi ban đầu", "mtc-giua mtc-pill", 202, 104, 166);
  buildT(vao, "Kỹ năng thú cưỡi mới", "mtc-giua mtc-pill", 216, 284, 138);
  let buildKy = (skills, y) => {
    for (let index = 0; index < 8; index++) {
      let moRong = M(C("div", "mtc-ky"), { x: 31.5 + 64.3 * index, y: y });
      buildNc(moRong, 60, 60, { t: 4, b: 4, l: 5, r: 5 });
      let bc = skills[index] ? aS(skills[index]) : null,
        kyIconElement = C("div", "mtc-ky-icon"),
        be = bc ? iconPath(bc.icon) : "";
      if (be) {
        kyIconElement.style.backgroundImage = 'url("' + be + "\x22)";
        moRong.dataset.vlTap = "1";
        moRong.addEventListener("click", (event) => {
          event.stopPropagation();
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
        });
      }
      moRong.append(kyIconElement);
      vao.append(moRong);
    }
  };
  buildKy(skillsBefore, 141);
  buildKy(skills, 321.5);
  vao.dataset.vlTap = "1";
  vao.addEventListener("click", () => {
    vao.remove();
  });
  root.append(vao);
  vao2 = vao;
  timer2 = setTimeout(() => {
    vao.remove();
    if (vao2 === vao) {
      vao2 = null;
    }
  }, 6000);
}
export { TtView };
