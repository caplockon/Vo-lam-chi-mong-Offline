import "./6-ride-window.js";
import {
  F as buildNut,
  G as getTick,
  H as getMoneyBox,
  T as buildThanh,
  p as C,
  q as M,
} from "../../ui-kit/mobile-window.js";
import { a as MountList } from "../mount-list.js";
import {
  D as ae,
  E as VALUE_12,
  F as VALUE_22,
  G as VALUE_33,
  H as VALUE_42,
  I as VALUE_5,
  J as VALUE_6,
  K as VALUE_7,
  L as TAB_9,
  P as PACKET,
  Q as VALUE_10000,
  Qa as az,
  Sa as buildRepeat,
  Wa as getTextContent2,
  ea as KIND_1,
  fa as KIND_2,
  ga as KIND_3,
} from "../mount-window.js";
import { e as getTextContent3, q as FaceView } from "../../ui-kit/progress-bar.js";
import {
  H,
  LABELS2,
  buildI,
  buildLine,
  buildNc,
  buildNhom,
  buildT,
  getTen,
  getUpCheck,
} from "./1-frame-view.js";
import { Pot, Skill, buildAn } from "./2-mount-dialogs.js";
import { Dream } from "./3-ride-attr-window.js";
import { TtView } from "./5-tt-view.js";
import { As, VALUE_105, VALUE_5002, avatarBox4, is, map } from "./6-ride-window.js";
var feedPanel = class {
  constructor(b1, deps) {
    this.deps = deps;
    this.ride = map.get(b1);
    this.ride.feed = this;
    this.root = C("div", "hidden");
    this.visible = false;
    this.planeType = null;
    this.dangThe = -1;
    this.luck = 0;
    this.money = 0;
    this.rate = 0;
    this.warnNoCharm = true;
    this.lastClick = 0;
    this.upgrade = null;
    this.avatarSeq = 0;
    let trang = this.ride.trang;
    this.lc = buildNhom(trang, true);
    this.tt = buildNhom(trang, true);
    this.tl = buildNhom(trang, true);
    this.dungLuyenCot(this.lc);
    this.dungThuocTinh(this.tt);
    this.dungThongLinh(this.tl);
  }
  dungLuyenCot(vao) {
    buildI(vao, "nen-lc", 125, 64, 1031, 625);
    this.upTitle = buildT(vao, "", "mtc-cam mtc-mong mtc-giua mtc-cat", 366, 126, 770);
    this.upAvatar = C("div", "mtc-avatar");
    vao.append(this.upAvatar);
    getTen(vao, getTextContent3("#进阶流程"), 896, 175, 250);
    let dongNhieuElement = buildT(vao, "", "mtc-dong-nhieu", 911, 238, 230, 81);
    buildLine(dongNhieuElement, getTextContent3("GradeUpgradeCanvas#进阶流程内容"));
    buildT(vao, getTextContent3("GradeUpgradeCanvas#进阶提示"), "mtc-cat", 366, 371, 771);
    let [first, second] = getTextContent3("GradeUpgradeCanvas#进阶成功几率祝福值").split(/<br>/);
    getTen(vao, (first || "").replace(/[:：]\s*$/, ""), 636, 410, 230);
    buildT(vao, second || "", "mtc-xanh mtc-mong mtc-giua", 548, 497, 407);
    buildNut({
      chu: getTextContent3("#提示"),
      kieu: "nho",
      x: 1006,
      y: 406,
      w: 130,
      h: 40,
      onBam: () => this.deps.dialogs.feedTip(),
      vao: vao,
    });
    this.upBar = M(C("div", "mtc-day"), { x: 388, y: 465, w: 0 });
    this.upBarChu = M(C("div", "mtc-chu-thanh"), { x: 385, y: 462, w: 730 });
    vao.append(this.upBar, this.upBarChu);
    this.upItemTen = buildT(vao, "", "mtc-nhan mtc-giua mtc-cat", 356, 568, 106);
    this.upCharmTen = buildT(vao, "", "mtc-nhan mtc-giua mtc-cat", 466, 568, 109);
    this.upItem = this.face(vao, 379, 595);
    this.upCharm = this.face(vao, 490.5, 595);
    buildT(vao, getTextContent3("#本次操作成功几率"), "mtc-ngoc", 588, 555.5, 114);
    this.upRate = buildThanh({ x: 704, y: 565, w: 204, h: 8, vao: vao });
    buildT(vao, getTextContent3("#本次操作消耗铜钱"), "mtc-ngoc", 588, 597.5, 114);
    this.upMoney = getMoneyBox({ x: 704, y: 596, w: 204, h: 30, chu: "0", giua: true, vao: vao });
    this.upCheck = getUpCheck(
      getTick({ chu: "", x: 588, y: 637, onDoi: (b5) => this.onLuck(b5 ? 1 : 0), vao: vao }),
      { t: 5, b: 30, l: 28 },
    );
    buildT(vao, getTextContent3("#本次操作使用进阶符"), "mtc-nhan", 623, 639.5, 260);
    this.upStart = buildNut({
      chu: getTextContent3("#开始提升"),
      kieu: "vang",
      x: 939,
      y: 581,
      w: 200,
      h: 65,
      onBam: () => this.onStart(false),
      vao: vao,
    });
    this.upGod = buildNut({
      chu: getTextContent3("#使用神奇炼骨丹进阶"),
      kieu: "to",
      x: 939,
      y: 616,
      w: 200,
      h: 65,
      onBam: () => this.deps.dialogs.godBone(() => this.onStart(true)),
      vao: vao,
    });
    this.upHint = buildT(
      vao,
      getTextContent3("GradeUpgradeCanvas#祝福值每日6点重置为0"),
      "mtc-slab mtc-do mtc-giua",
      919,
      650,
      240,
      25,
    );
    H(this.upHint, { w: 240, h: 25 });
  }
  face(b1, x, y) {
    let faceView = new FaceView("mtc-face-o", this.deps.items),
      faceElement = M(C("div", "mtc-face"), { x: x, y: y });
    faceElement.append(faceView.root);
    b1.append(faceElement);
    return faceView;
  }
  showUpgrade(upgrade) {
    let b2 = this.deps.mount(),
      b3 = this.deps.items();
    this.upgrade = upgrade;
    this.upTitle.textContent = getTextContent3("GradeUpgradeCanvas#设置进阶前后的品级名称", [
      b2 ? b2.name : "",
      upgrade.nextName,
    ]);
    let b4 = upgrade.luckMax > 0 ? Math.min(1, Math.max(0, upgrade.lucky / upgrade.luckMax)) : 0;
    this.upBar.style.width = 726 * b4 + "px";
    this.upBarChu.textContent = upgrade.lucky + "/" + upgrade.luckMax;
    let b5 = b3
      ? b3.store.countOf(upgrade.material) +
        (upgrade.material === PACKET.Premium ? 0 : b3.store.countOf(PACKET.Premium))
      : 0;
    this.upItem.set(upgrade.material, upgrade.count, b5 < upgrade.count);
    let b6 = b3 ? b3.store.countOf(PACKET.AdvanceCharm) : 0;
    this.upCharm.set(PACKET.AdvanceCharm, 0, b6 === 0);
    let getTextContent = (advanceCharm) => {
      let bc = b3 && typeof b3.def == "function" ? b3.def(advanceCharm) : null;
      return bc ? bc.name : "";
    };
    this.upItemTen.textContent = getTextContent(upgrade.material);
    this.upCharmTen.textContent = getTextContent(PACKET.AdvanceCharm);
    this.upCheck.datTat(b6 === 0);
    if (b6 === 0) {
      this.upCheck.datBat(false);
    }
    this.money = upgrade.copper;
    this.rate = (upgrade.rate / VALUE_10000) * 100;
    this.onLuck(this.upCheck.bat ? 1 : 0);
    let b8 = this.deps.features(),
      flag = !!(b8 && b8.get(VALUE_105));
    this.upGod.classList.toggle("hidden", !flag);
    M(this.upStart, { x: 939, y: flag ? 547 : 581, w: 200, h: 65 });
    M(this.upHint, { x: 919, y: flag ? 520 : 650, w: 240, h: 25 });
    this.hienTrang(this.lc, 0);
    let ba = ++this.avatarSeq;
    buildRepeat(this.upAvatar, null, avatarBox4);
    az(upgrade.nextAvatar).then((result) => {
      if (ba === this.avatarSeq) {
        buildRepeat(this.upAvatar, result, avatarBox4);
      }
    });
  }
  onLuck(luck) {
    this.luck = luck;
    this.upMoney.datChu(this.money);
    this.upRate.datGiaTri(Math.round(this.rate * 100) / 100, 100);
  }
  dungThuocTinh(vao) {
    let nen = buildI(vao, "nen-tt", 125, 64, 1031, 625),
      map = getTextContent3("EnergyCanvas#属性性强化功能", [""])
        .replace(/<\/?textformat[^>]*>/g, "")
        .split(/<br>/)
        .map((item) => item.replace(/<[^>]+>/g, "").trim())
        .filter(Boolean),
      camElement = buildT(vao, "", "mtc-cam mtc-giua mtc-dong-nhieu", 376, 127, 750, 54);
    camElement.textContent = (map[0] || "") + "\x0a" + getTextContent3("EnergyCanvas#坐骑强化说明");
    camElement.style.whiteSpace = "pre-line";
    camElement.style.lineHeight = "27px";
    let upChecks = [],
      getTtQuality = (b7, textContent, x, y, x2, w) => {
        let upCheck = getUpCheck(
            getTick({ chu: "", x: x, y: y, vao: vao, onDoi: () => this.ch.chon(b7) }),
            { t: 4.5, b: 4.5, l: 25 },
          ),
          moRong = buildT(vao, textContent, "mtc-nhan mtc-bam", x + 40, y + 2.5, x2 - x - 45);
        moRong.dataset.vlTap = "1";
        moRong.addEventListener("click", () => this.ch.chon(b7));
        buildNc(moRong, x2 - x - 45, 27, { t: 7.5, b: 7.5 });
        upChecks.push(upCheck);
        if (w) {
          return getMoneyBox({
            x: x2,
            y: y - 1,
            w: w,
            h: 36,
            chu: "",
            giua: true,
            mau: "var(--mk-cam)",
            vao: vao,
          });
        }
        let dayElement = M(C("div", "mtc-day"), { x: x2, y: y + 11.5, w: 0 }),
          chuThanhElement = M(C("div", "mtc-chu-thanh"), { x: x2, y: y + 8.8, w: 610 });
        vao.append(dayElement, chuThanhElement);
        return { b: dayElement, so: chuThanhElement };
      };
    this.ttQuality = getTtQuality(VALUE_12, getTextContent3("#品 级"), 376, 206, 503, 350);
    this.ttSavvy = getTtQuality(VALUE_22, getTextContent3("#悟 性"), 771, 206, 901, 223);
    this.ttPots = [VALUE_33, VALUE_42, VALUE_5, VALUE_6].map((item, index) =>
      getTtQuality(item, getTextContent3(is[index][0]), 376, 248 + 42 * index, 510.5, 0),
    );
    this.ch = new TtView(this, vao, nen);
    this.ch.gan(upChecks);
  }
  showOverview() {
    let b1 = this.deps.mount();
    this.planeType = ae;
    if (b1) {
      this.ttQuality.datChu(getTextContent2(b1.quality));
      this.ttSavvy.datChu(b1.savvy);
      b1.pots.forEach((pot, index) => {
        let b4 = pot.max > 0 ? Math.min(1, Math.max(0, pot.now / pot.max)) : 0;
        this.ttPots[index].b.style.width = 610 * b4 + "px";
        this.ttPots[index].so.textContent = pot.now + "/" + pot.max;
      });
    }
    this.ch.veTong();
    this.hienTrang(this.tt, 1);
  }
  moCuongHoa(planeType) {
    if (this.deps.mount()) {
      this.visible = true;
      this.showOverview();
      this.ch.chon(planeType);
    }
  }
  dungThongLinh(vao) {
    buildI(vao, "nen-tl", 125, 69, 1032, 621);
    buildI(vao, "tl-sub", 356, 122, 790, 68);
    buildT(
      vao,
      getTextContent3(
        "#在您的坐骑进阶到龙鳞圣兽以上后，将拥有通灵能力，使用龙兽通灵丹，可激活圣兽的通灵天赋",
      ),
      "mtc-slab mtc-cam",
      366,
      131,
      758,
      50,
    );
    buildI(vao, "tl-tieu", 356, 200, 790, 40);
    getTen(vao, getTextContent3("#圣兽通灵操作"), 356, 203, 790);
    buildI(vao, "tl-tieu", 356, 433, 790, 40);
    getTen(vao, getTextContent3("#圣兽通灵天赋"), 356, 436, 790);
    buildT(vao, getTextContent3("#通灵天赋激活进度：").trim(), "", 512, 265, 78);
    this.spBar = M(C("div", "mtc-day"), { x: 622, y: 274.3, w: 0 });
    this.spBarChu = M(C("div", "mtc-chu-thanh"), { x: 622, y: 271.3, w: 490 });
    vao.append(this.spBar, this.spBarChu);
    this.spTip = buildT(vao, "", "mtc-dong-nhieu", 512, 302, 400, 111);
    this.spTip.style.lineHeight = "37px";
    this.spPill = this.face(vao, 409.6, 302.7);
    this.spDragon = this.face(vao, 409.6, 519.7);
    this.spStart = buildNut({
      chu: getTextContent3("#开始通灵"),
      kieu: "vang",
      x: 936,
      y: 338,
      w: 200,
      h: 65,
      onBam: () => this.onSpirit(0),
      vao: vao,
    });
    let dongNhieuElement = buildT(vao, "", "mtc-dong-nhieu", 512, 498, 400, 111);
    dongNhieuElement.style.lineHeight = "37px";
    buildLine(dongNhieuElement, getTextContent3("TongLingTianFuCanvas#凝气为丹"));
    this.spCraft = buildNut({
      chu: getTextContent3("#点此制造"),
      kieu: "vang",
      x: 936,
      y: 534,
      w: 200,
      h: 65,
      onBam: () => this.onSpirit(1),
      vao: vao,
    });
    this.spMade = buildT(vao, "", "mtc-giua", 356, 641, 790);
    this.writeSpirit({ percent: 0, need: 1, rate: 100, add: 5, made: 0, canCraft: false }, 0);
  }
  writeSpirit(upgrade, b2) {
    let b3 = b2 >= upgrade.need;
    buildLine(
      this.spTip,
      getTextContent3("TongLingTianFuCanvas#每次操作消耗：", [
        b3 ? LABELS2.XANH : LABELS2.DO,
        upgrade.need,
        LABELS2.XANH,
        upgrade.rate,
        LABELS2.XANH,
        upgrade.add,
      ]),
    );
    this.spTip.style.lineHeight = "37px";
    let percent = Math.min(100, Math.max(0, upgrade.percent));
    this.spBar.style.width = (490 * percent) / 100 + "px";
    this.spBarChu.textContent = Math.trunc(percent) + "%";
    let b5 = upgrade.percent >= 100;
    this.spStart.datChu(getTextContent3(b5 ? "#已通灵" : "#开始通灵"));
    this.spStart.datTat(b5 || !b3);
    buildLine(
      this.spMade,
      getTextContent3("TongLingTianFuCanvas#您当前的圣兽已经累计为您制造", [
        LABELS2.XANH,
        upgrade.made,
      ]),
    );
    this.spCraft.datTat(!upgrade.canCraft);
  }
  showSpirit(upgrade) {
    let b2 = this.deps.items(),
      b3 = b2 ? b2.store.countOf(PACKET.SpiritPill) : 0,
      b4 = b2 ? b2.store.countOf(PACKET.DragonPill) : 0;
    this.spPill.set(PACKET.SpiritPill, b3, b3 < upgrade.need);
    this.spDragon.set(PACKET.DragonPill, b4, false);
    this.writeSpirit(upgrade, b3);
    this.hienTrang(this.tl, 2);
  }
  onSpirit(b1) {
    let b2 = this.deps.mount();
    if (b2) {
      this.deps.begin(b2.id, TAB_9, b1);
    }
  }
  hienTrang(upgrade, dangThe) {
    for (let b3 of [this.lc, this.tt, this.tl]) {
      b3.classList.toggle("hidden", b3 !== upgrade);
    }
    this.ride.chinh.classList.toggle("hidden", !!upgrade);
    if (dangThe >= 0) {
      this.dangThe = dangThe;
      this.ride.the.datChon(dangThe);
    }
  }
  open() {
    this.visible = true;
  }
  openFirst() {}
  close() {
    this.visible = false;
    this.reset();
  }
  reset() {
    this.planeType = null;
    this.dangThe = -1;
    this.hienTrang(null, -1);
    this.ride.the.datChon(-1);
  }
  chonThe(tab) {
    this.visible = true;
    this.showTab([VALUE_7, ae, TAB_9][tab]);
  }
  showTab(planeType) {
    let b2 = this.deps.mount();
    if (planeType !== this.planeType) {
      this.luck = 0;
      this.money = 0;
      this.rate = 0;
    }
    this.ride.the.datChon([VALUE_7, ae, TAB_9].indexOf(planeType));
    if (!!b2) {
      if (planeType === ae) {
        this.showOverview();
        return;
      }
      if (planeType === TAB_9) {
        this.hienTrang(this.tl, 2);
      } else {
        if (planeType !== VALUE_7) {
          this.moCuongHoa(planeType);
          return;
        }
      }
      this.planeType = planeType;
      this.deps.show(b2.id, planeType);
    }
  }
  showStrengthenByName(second) {
    let planeType = As[second];
    if (planeType) {
      this.moCuongHoa(planeType);
    }
  }
  refresh() {
    let b1 = this.deps.mount();
    if (!(!b1 || this.planeType === null)) {
      if (this.planeType === ae) {
        this.showOverview();
      } else {
        this.deps.show(b1.id, this.planeType);
      }
    }
  }
  onPractice(upgrade) {
    let b2 = this.deps.mount();
    if (!(!b2 || upgrade.id !== b2.id)) {
      if (!upgrade.ok) {
        if (upgrade.tab !== VALUE_7) {
          this.deps.notice(upgrade.text);
        }
        if (upgrade.tab !== TAB_9) {
          this.showTab(ae);
        }
        return;
      }
      if (upgrade.tab === this.planeType) {
        if (upgrade.tab === VALUE_7) {
          this.showUpgrade(upgrade);
        } else {
          if (upgrade.tab === TAB_9) {
            this.showSpirit(upgrade);
          } else {
            this.ch.hienTrang(upgrade);
          }
        }
      }
    }
  }
  onResult(b1, b2, loi) {
    if (!(!this.ride.visible || !loi)) {
      if (b1 === VALUE_7 || b1 === TAB_9) {
        buildAn(this.ride.root, loi, b2 === 1);
      } else {
        this.ch.ketQua(this.ride.root, b1, b2, loi);
      }
    }
  }
  onStart(b1) {
    let now = Date.now();
    if (now - this.lastClick < VALUE_5002) {
      return;
    }
    this.lastClick = now;
    let b3 = this.deps.mount();
    if (!b3) {
      return;
    }
    let chay = () => {
      if (b1) {
        this.deps.beginGod(b3.id);
      } else {
        if (this.planeType === VALUE_7 && this.luck <= 0 && this.warnNoCharm) {
          this.deps.dialogs.noCharm((b5, b6) => {
            if (b6) {
              this.warnNoCharm = false;
            }
            if (b5) {
              this.deps.begin(b3.id, this.planeType, this.luck);
            }
          });
        } else {
          this.deps.begin(b3.id, this.planeType, this.luck);
        }
      }
    };
    if (this.planeType === VALUE_7 && this.upgrade && this.deps.level() < this.upgrade.nextLevel) {
      this.deps.dialogs.levelLess(this.upgrade.nextName, this.upgrade.nextLevel, chay);
    } else {
      chay();
    }
  }
};
var danPanels = class extends MountList {
  constructor(b1, deps) {
    super(b1, deps);
    this.skill = new Skill(deps);
    this.pot = new Pot(deps);
    this.dream = new Dream(deps);
    this.byKind = { [KIND_1]: this.skill, [KIND_2]: this.pot, [KIND_3]: this.dream };
  }
};
export { danPanels, feedPanel };
