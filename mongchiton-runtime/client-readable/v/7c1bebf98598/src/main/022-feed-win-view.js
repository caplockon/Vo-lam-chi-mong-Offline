import "./021-part.js";
import {
  D as a9E,
  E as VALUE_189,
  F as VALUE_298,
  G as VALUE_365,
  H as VALUE_429,
  I as VALUE_526,
  J as VALUE_623,
  K as VALUE_76,
  L as TAB_9,
  P as PACKET65,
  Q as VALUE_100006,
  Qa as a9X,
  Sa as buildRepeat,
  Wa as getTextContent18,
} from "../mounts/mount-window.js";
import { a as WindowView9 } from "../items/bag-window.js";
import {
  a as LABELS115,
  e as getTextContent22,
  f as afN,
  h as buildU,
  i as buildT,
  m as buildFit,
  n as buildArt4,
  o as BarView2,
  q as FaceView2,
  r as Check,
  s as buildSkill,
  t as buildSkillsMore,
  u as ag0,
} from "../ui-kit/progress-bar.js";
import { b as buildFit2 } from "../ui-kit/text-fit.js";
import { a as agG, b as agH } from "../ui-kit/item-icon.js";
var VALUE_172 = 17;
var w = 328;
var VALUE_36 = 3;
var VALUE_5003 = 500;
var VALUE_105 = 105;
var VALUE_107 = 107;
var E0 = [
  [VALUE_189, "#提升坐骑品级", "quality"],
  [VALUE_298, "#提升坐骑悟性", "savvy"],
  [VALUE_365, "#提升攻击潜力", "attack"],
  [VALUE_429, "#提升防御潜力", "defence"],
  [VALUE_526, "#提升轻身潜力", "light"],
  [VALUE_623, "#提升健体潜力", "health"],
];
var avatarBox = { cx: 91, cy: 85, boxW: 174, boxH: 110 };
var avatarBox2 = { cx: 91, cy: 250, boxW: 174, boxH: 110 };
var FeedWinView = class extends WindowView9 {
  constructor(al1, deps) {
    super(al1, {
      className: "zq-feed-win",
      title: getTextContent22("#坐骑驯养"),
      skin: "panel",
      onClose: deps.onClose,
    });
    this.deps = deps;
    this.planeType = a9E;
    this.luck = 0;
    this.money = 0;
    this.rate = 0;
    this.warnNoCharm = true;
    this.lastClick = 0;
    this.upgrade = null;
    this.avatarSeq = 0;
    let tabsElement = afN(agG("div", "it-tabs"), 10, 2);
    this.tabButtons = [
      ["RideFeedPanel#炼骨进阶", () => this.showTab(VALUE_76)],
      ["RideFeedPanel#属性强化", () => this.showTab(a9E)],
      ["#通灵天赋", () => this.showTab(TAB_9)],
    ].map(([tieu, second]) => {
      let tabElement = agH("it-tab", getTextContent22(tieu), "", second);
      tabsElement.appendChild(tabElement);
      return tabElement;
    });
    this.body.appendChild(tabsElement);
    this.buildUpgrade();
    this.buildStrengthen();
    this.buildSpirit();
    this.reset();
  }
  enableDrag() {}
  canvas(al1) {
    let al2 = afN(agG("div", "zq-canvas " + al1), 10, 22);
    this.body.appendChild(al2);
    return al2;
  }
  bigButton(root, textContent, al3, al4, second) {
    let al6 = agH("it-btn2 zq-abs zq-" + al4, textContent, "", second);
    al6.style.top = al3 + "px";
    root.appendChild(al6);
    return al6;
  }
  setTab(tab) {
    this.tabButtons.forEach((tabButton, index) =>
      tabButton.classList.toggle("is-down", index === tab),
    );
  }
  buildUpgrade() {
    let upCanvas = this.canvas("zq-up");
    this.upCanvas = upCanvas;
    upCanvas.appendChild(buildArt4("feed-upgrade", 0, 0));
    this.upAvatar = agG("div", "zq-avatar");
    upCanvas.appendChild(this.upAvatar);
    this.upTitle = buildT("zq-white", 5, 5, getTextContent22("#您当前坐骑：马    可以进阶为：牛"));
    upCanvas.append(
      this.upTitle,
      buildT("zq-orange", 222, 30, getTextContent22("#进阶流程")),
      buildFit(
        buildT(
          "zq-white zq-lead8",
          186,
          52,
          getTextContent22("GradeUpgradeCanvas#进阶流程内容"),
          137,
        ),
        137,
        88,
        8,
      ),
      buildFit(
        buildT("zq-orange zq-lead3", 8, 144, getTextContent22("GradeUpgradeCanvas#进阶提示"), 310),
        310,
        80,
        3,
      ),
      buildFit(
        buildT(
          "zq-white zq-lead8",
          10,
          187,
          getTextContent22("GradeUpgradeCanvas#进阶成功几率祝福值"),
          310,
        ),
        310,
        48,
        8,
      ),
    );
    this.upExpend = buildFit(buildT("zq-white zq-lead4", 140, 240, "", 178), 178, 45, 4);
    this.upCheck = new Check("zq-abs", (al3) => this.onLuck(al3 ? 1 : 0));
    afN(this.upCheck.root, 118, 287);
    this.upBar = new BarView2(147, 5);
    afN(this.upBar.root, 135, 192);
    this.upItem = new FaceView2("zq-abs", this.deps.items);
    afN(this.upItem.root, 18, 265);
    this.upCharm = new FaceView2("zq-abs", this.deps.items);
    afN(this.upCharm.root, 72, 265);
    upCanvas.append(
      this.upExpend,
      this.upCheck.root,
      buildT("zq-white", 140, 288, getTextContent22("#本次操作使用进阶符")),
      this.upBar.root,
      this.upItem.root,
      this.upCharm.root,
    );
    this.upStart = this.bigButton(upCanvas, getTextContent22("#开始提升"), 316, "center", () =>
      this.onStart(false),
    );
    upCanvas.appendChild(
      buildFit(
        buildT(
          "zq-red zq-11",
          6,
          311,
          getTextContent22("GradeUpgradeCanvas#祝福值每日6点重置为0"),
          127,
        ),
        127,
        36,
      ),
    );
    this.upGod = this.bigButton(
      upCanvas,
      getTextContent22("#使用神奇炼骨丹进阶"),
      316,
      "right",
      () => this.deps.dialogs.godBone(() => this.onStart(true)),
    );
    let btnElement = afN(
      agH("it-btn zq-abs", getTextContent22("#提示"), "", () => this.deps.dialogs.feedTip()),
      288,
      185,
    );
    upCanvas.appendChild(btnElement);
  }
  showUpgrade(upgrade) {
    let al2 = this.deps.mount(),
      al3 = this.deps.items();
    this.upgrade = upgrade;
    this.upTitle.textContent = getTextContent22("GradeUpgradeCanvas#设置进阶前后的品级名称", [
      al2 ? al2.name : "",
      upgrade.nextName,
    ]);
    this.upBar.setValue(upgrade.lucky, upgrade.luckMax);
    let al4 = al3
      ? al3.store.countOf(upgrade.material) +
        (upgrade.material === PACKET65.Premium ? 0 : al3.store.countOf(PACKET65.Premium))
      : 0;
    this.upItem.set(upgrade.material, upgrade.count, al4 < upgrade.count);
    let al5 = al3 ? al3.store.countOf(PACKET65.AdvanceCharm) : 0;
    this.upCharm.set(PACKET65.AdvanceCharm, 0, al5 === 0);
    this.upCheck.root.disabled = al5 === 0;
    if (al5 === 0) {
      this.upCheck.set(false);
    }
    this.money = upgrade.copper;
    this.rate = (upgrade.rate / VALUE_100006) * 100;
    this.onLuck(this.upCheck.on ? 1 : 0);
    let al6 = this.deps.features();
    this.upGod.classList.toggle("hidden", !(al6 && al6.get(VALUE_105)));
    this.showCanvas(this.upCanvas, 0);
    let al7 = ++this.avatarSeq;
    buildRepeat(this.upAvatar, null, avatarBox);
    a9X(upgrade.nextAvatar).then((result) => {
      if (al7 === this.avatarSeq) {
        buildRepeat(this.upAvatar, result, avatarBox);
      }
    });
  }
  buildStrengthen() {
    let stCanvas = this.canvas("zq-st");
    this.stCanvas = stCanvas;
    this.pages = new Map();
    let root = agG("div", "zq-page");
    root.appendChild(buildArt4("feed-strengthen", 0, 0));
    this.overAvatar = agG("div", "zq-avatar");
    this.overName = buildFit(buildT("zq-white", 186, 196, "", 134), 134, 40);
    this.overName.style.height = "38px";
    root.append(
      this.overAvatar,
      buildFit(
        buildT(
          "zq-white",
          14,
          44,
          getTextContent22("EnergyCanvas#属性性强化功能", [LABELS115.ORANGE]),
          300,
        ),
        300,
        130,
      ),
      buildT("zq-orange", 10, 175, getTextContent22("#您将要提升的坐骑是：")),
      this.overName,
      buildFit(
        buildT("zq-orange zq-lead6", 186, 239, getTextContent22("EnergyCanvas#坐骑强化说明"), 134),
        134,
        66,
        6,
      ),
    );
    ag0(
      this.bigButton(root, getTextContent22("#开始提升"), 314, "center", () => {}),
      false,
    );
    stCanvas.appendChild(root);
    this.pages.set(a9E, { root: root });
    for (let [tab, second] of E0) {
      let page = this.buildPage(tab, second);
      stCanvas.appendChild(page.root);
      this.pages.set(tab, page);
    }
    this.selectText = buildT("zq-white", 155, 12, getTextContent22("#点击右侧下拉按钮"));
    let dropElement = afN(
      agH("zq-drop zq-abs", "", "", () => this.dropList.classList.toggle("hidden")),
      272,
      10,
    );
    this.dropList = afN(agG("div", "zq-droplist hidden"), 150, 28);
    for (let [first, tieu] of E0) {
      let dropRowElement = agG("div", "zq-drop-row", getTextContent22(tieu));
      dropRowElement.addEventListener("click", () => {
        this.dropList.classList.add("hidden");
        this.showTab(first);
      });
      this.dropList.appendChild(dropRowElement);
    }
    stCanvas.append(
      buildT("zq-orange", 32, 12, getTextContent22("#请选择要强化的属性")),
      this.selectText,
      dropElement,
      this.dropList,
    );
  }
  buildPage(tab, second) {
    let root = agG("div", "zq-page hidden");
    root.appendChild(buildArt4("feed-particular", 0, 0));
    let record = {
      root: root,
      tab: tab,
      tip: buildFit(buildT("zq-white", 10, 60, "", 304), 304, 64),
      value: buildT("zq-white", 10, 156, "", 150),
      zone: buildT("zq-white", 155, 156, "", 150),
      expend: null,
      item: new FaceView2("zq-abs", this.deps.items),
      lucky: null,
      check: null,
      count: null,
      countBtn: null,
      countList: null,
      start: null,
      skills: null,
    };
    root.append(
      buildT("zq-orange", 10, 40, getTextContent22(tab === VALUE_298 ? "#提升悟性" : second)),
      record.tip,
    );
    afN(record.item.root, 18, 266);
    root.appendChild(record.item.root);
    let al5 = tab === VALUE_365 || tab === VALUE_429 || tab === VALUE_526 || tab === VALUE_623;
    if (tab === VALUE_189) {
      root.append(
        buildT(
          "zq-orange",
          10,
          132,
          getTextContent22("EnergyQualityCanvas#当前坐骑潜力值       提升成功后潜力值区间"),
        ),
        record.value,
        record.zone,
      );
    } else {
      if (tab === VALUE_298) {
        record.skills = afN(agG("div", "zq-skills"), 10, 132);
        root.append(
          buildArt4("feed-itembar", 8, 130),
          buildT("zq-orange", 10, 110, getTextContent22("#当前坐骑技能")),
          buildT("zq-white", 10, 170, getTextContent22("#尚未领悟的技能")),
          record.skills,
        );
      } else {
        if (tab === VALUE_623) {
          record.value.classList.add("zq-lead6");
          record.zone.classList.add("zq-lead6");
          root.append(
            buildT(
              "zq-orange",
              10,
              132,
              getTextContent22("EnergyHealthCanvas#当前坐骑为您加成      提升到最大后为您加成"),
            ),
            record.value,
            record.zone,
            buildT(
              "zq-white",
              10,
              216,
              getTextContent22("#坐骑等级越高，则加成的效果将会越发明显"),
            ),
          );
        } else {
          record.value.classList.add("zq-lead6");
          record.zone.classList.add("zq-lead6");
          root.append(
            buildT("zq-orange", 10, 132, getTextContent22("#提升效果预览")),
            record.value,
            buildT(
              "zq-white",
              10,
              216,
              getTextContent22("#坐骑等级越高，则加成的效果将会越发明显"),
            ),
          );
          if (tab === VALUE_526) {
            buildU(
              record.value,
              getTextContent22("#当前坐骑为您加成") +
                "<br>" +
                getTextContent22("#提升到最大后加成"),
            );
            root.appendChild(record.zone);
          }
        }
      }
    }
    let al6 = record.value.classList.contains("zq-lead6") ? 6 : 0;
    buildFit(record.value, 150, 80, al6);
    buildFit(record.zone, 150, tab === VALUE_526 || tab === VALUE_623 ? 60 : 80, al6);
    if (al5) {
      record.expend = buildFit(buildT("zq-white", 130, 250, "", 188), 188, 40);
      record.check = new Check("zq-abs", () => this.onLuckCheck(record));
      afN(record.check.root, 120, 287);
      record.lucky = new FaceView2("zq-abs", this.deps.items);
      afN(record.lucky.root, 72, 266);
      record.count = buildT("zq-white", 222, 287, "1");
      record.countBtn = afN(
        agH("zq-drop zq-abs", "", "", () => record.countList.classList.toggle("hidden")),
        238,
        287,
      );
      record.countBtn.disabled = true;
      record.countList = afN(agG("div", "zq-droplist zq-countlist hidden"), 218, 306);
      for (let index = 1; index <= 9; index++) {
        let dropRowElement = agG("div", "zq-drop-row", String(index));
        dropRowElement.addEventListener("click", () => {
          record.count.textContent = String(index);
          record.countList.classList.add("hidden");
          this.onLuck(index);
        });
        record.countList.appendChild(dropRowElement);
      }
      let textContent =
        tab === VALUE_365
          ? getTextContent22("EnergyAccatkCanvas#本次操作使用        个幸运晶")
          : getTextContent22("#本次操作使用        个幸运晶");
      root.append(
        record.expend,
        record.check.root,
        afN(agG("div", "zq-input-bg"), 214, 286),
        buildT("zq-white zq-pre", 140, 287, textContent),
        record.count,
        record.countBtn,
        record.countList,
        record.lucky.root,
      );
    } else {
      record.expend = buildFit(buildT("zq-white", 68, 266, "", 188), 188, 40);
      root.appendChild(record.expend);
    }
    record.start = this.bigButton(root, getTextContent22("#开始提升"), 316, "center", () =>
      this.onStart(false),
    );
    ag0(record.start, false);
    record.god = this.bigButton(root, getTextContent22("#使用神奇资质丹提升"), 316, "right", () =>
      this.onGodApt(),
    );
    record.god.classList.add("hidden");
    return record;
  }
  onLuckCheck(record) {
    record.countBtn.disabled = !record.check.on;
    if (!record.check.on) {
      record.countList.classList.add("hidden");
    }
    this.onLuck((record.check.on && Number(record.count.textContent)) || 0);
  }
  onLuck(luck) {
    this.luck = luck;
    if (this.planeType === VALUE_76) {
      buildU(
        this.upExpend,
        "" +
          getTextContent22("#本次操作消耗铜钱") +
          getTextContent22("#：") +
          this.money +
          "<br>" +
          getTextContent22("#本次操作成功几率") +
          getTextContent22("#：") +
          this.fmtRate(this.rate) +
          "%",
      );
      return;
    }
    let page = this.pages.get(this.planeType);
    if (page && page.expend) {
      this.writeExpend(page, this.rate + this.luck * VALUE_36);
    }
  }
  fmtRate(rate) {
    return Math.round(rate * 100) / 100;
  }
  writeExpend(page, rate) {
    if (page.tab === VALUE_365) {
      buildU(
        page.expend,
        getTextContent22("EnergyAccatkCanvas#设置消耗铜钱和成功概率", [
          this.money,
          this.fmtRate(rate),
        ]),
      );
    } else {
      buildU(
        page.expend,
        "" +
          getTextContent22("#本次操作消耗铜钱") +
          getTextContent22("#：") +
          this.money +
          "<br>" +
          getTextContent22("#本次操作成功几率") +
          getTextContent22("#：") +
          this.fmtRate(rate) +
          "%",
      );
    }
  }
  showStrengthen(upgrade) {
    let al2 = this.deps.mount(),
      page = this.pages.get(upgrade.tab),
      al4 = this.deps.items();
    if (!al2 || !page) {
      return;
    }
    let list = [
        getTextContent22("#攻击潜力"),
        getTextContent22("#防御潜力"),
        getTextContent22("#轻身潜力"),
        getTextContent22("#健体潜力"),
      ],
      textContent = getTextContent22("#：");
    switch (upgrade.tab) {
      case VALUE_189:
        buildU(
          page.tip,
          getTextContent22("EnergyQualityCanvas#提升品质提示", [
            getTextContent18(al2.quality),
            getTextContent18(upgrade.nextQuality),
          ]),
        );
        buildU(
          page.value,
          list.map((item, index) => item + textContent + al2.pots[index].now).join("<br>"),
        );
        buildU(
          page.zone,
          list
            .map(
              (item, index) =>
                "" + item + textContent + upgrade.ranges[index][0] + "-" + upgrade.ranges[index][1],
            )
            .join("<br>"),
        );
        break;
      case VALUE_298:
        buildU(
          page.tip,
          getTextContent22("EnergySavvyCanvas#提升提示", [al2.savvy, upgrade.savvyMax]),
        );
        buildSkillsMore(
          page.skills,
          al2.skills.map((skill) => buildSkill(skill, this.deps.tip)),
          { cols: 8, dx: 39, dy: 40, rows: 1 },
        );
        break;
      case VALUE_365:
        buildU(
          page.tip,
          getTextContent22("EnergyAccatkCanvas#提升提示", [al2.pots[0].now, al2.pots[0].max]),
        );
        buildU(
          page.value,
          getTextContent22("EnergyAccatkCanvas#设置坐骑当前潜力加成值", [al2.adds[3], upgrade.top]),
        );
        break;
      case VALUE_429:
        buildU(
          page.tip,
          getTextContent22("EnergyRecoveryCanvas#提升提示", [al2.pots[1].now, al2.pots[1].max]),
        );
        buildU(
          page.value,
          getTextContent22("EnergyRecoveryCanvas#设置坐骑当前潜力加成值", [
            al2.adds[4],
            upgrade.top,
          ]),
        );
        break;
      case VALUE_526:
        buildU(
          page.tip,
          getTextContent22("EnergyLightCanvas#提升提示", [al2.pots[2].now, al2.pots[2].max]),
        );
        buildU(
          page.zone,
          "" +
            getTextContent22("#闪避") +
            textContent +
            al2.adds[6] +
            "<br>" +
            getTextContent22("#闪避") +
            textContent +
            upgrade.top,
        );
        break;
      default:
        buildU(
          page.tip,
          getTextContent22("EnergyHealthCanvas#提升提示", [al2.pots[3].now, al2.pots[3].max]),
        );
        buildU(
          page.value,
          "" +
            getTextContent22("#生命") +
            textContent +
            al2.adds[0] +
            "<br>" +
            getTextContent22("#内力") +
            textContent +
            al2.adds[1] +
            "<br>",
        );
        buildU(
          page.zone,
          "" +
            getTextContent22("#生命") +
            textContent +
            upgrade.topHp +
            "<br>" +
            getTextContent22("#内力") +
            textContent +
            upgrade.topMp +
            "<br>",
        );
    }
    let canCraft = (al4 ? al4.store.countOf(upgrade.material) : 0) >= upgrade.count;
    page.item.set(upgrade.material, upgrade.count, !canCraft);
    ag0(page.start, canCraft);
    this.money = upgrade.copper;
    this.rate = (upgrade.rate / VALUE_100006) * 100;
    if (page.lucky) {
      let ala = al4 ? al4.store.countOf(PACKET65.Lucky) : 0;
      page.lucky.set(PACKET65.Lucky, 0, ala === 0);
      page.check.root.disabled = ala === 0;
      if (ala === 0) {
        page.check.set(false);
      }
      page.countBtn.disabled = !page.check.on;
      this.luck = (page.check.on && Number(page.count.textContent)) || 0;
    } else {
      this.luck = 0;
    }
    this.writeExpend(page, this.rate + this.luck * VALUE_36);
    let al8 = this.deps.features();
    page.god.classList.toggle("hidden", !(al8 && al8.get(VALUE_107)));
    let al9 = E0.find((item) => item[0] === upgrade.tab);
    this.selectText.textContent = getTextContent22(al9[1]);
    this.showCanvas(this.stCanvas, 1);
    for (let [first, second] of this.pages) {
      second.root.classList.toggle("hidden", first !== upgrade.tab);
    }
  }
  showOverview(al1) {
    let al2 = this.deps.mount();
    this.planeType = a9E;
    this.selectText.textContent = getTextContent22("#点击右侧下拉按钮");
    this.dropList.classList.add("hidden");
    for (let [first, second] of this.pages) {
      second.root.classList.toggle("hidden", first !== a9E);
    }
    if (al2) {
      this.overName.textContent = "";
      this.overName.append(
        buildFit2(agG("span", ""), getTextContent22("#名称：") + al2.name, { w: 129, h: 20 }),
        "\x0a" + getTextContent22("#等级：") + al2.grade,
      );
      let al5 = ++this.avatarSeq;
      a9X(al2.avatar).then((result) => {
        if (al5 === this.avatarSeq) {
          buildRepeat(this.overAvatar, result, avatarBox2);
        }
      });
    }
    this.showCanvas(this.stCanvas, al1 ? 1 : -1);
  }
  buildSpirit() {
    let spCanvas = this.canvas("zq-sp");
    this.spCanvas = spCanvas;
    for (let y of [75, 207, 324]) {
      spCanvas.appendChild(afN(agG("div", "zq-sp-bar"), 0, y, w));
    }
    this.spBar = new BarView2(123, 5, true);
    afN(this.spBar.root, 199, 118);
    this.spTip = buildT("zq-white zq-lead4", 85, 133);
    this.spPill = new FaceView2("zq-abs", this.deps.items);
    afN(this.spPill.root, 40, 142);
    this.spDragon = new FaceView2("zq-abs", this.deps.items);
    afN(this.spDragon.root, 40, 252);
    this.spStart = afN(
      agH("it-btn zq-abs", getTextContent22("#开始通灵"), "", () => this.onSpirit(0)),
      220,
      184,
    );
    this.spCraft = afN(
      agH("it-btn zq-abs", getTextContent22("#点此制造"), "", () => this.onSpirit(1)),
      220,
      302,
    );
    this.spMade = buildFit(buildT("zq-white", 10, 326, "", 305), 305, 20);
    ag0(this.spStart, false);
    ag0(this.spCraft, false);
    spCanvas.append(
      buildFit(
        buildT(
          "zq-white zq-13 zq-lead6",
          10,
          15,
          getTextContent22(
            "#在您的坐骑进阶到龙鳞圣兽以上后，将拥有通灵能力，使用龙兽通灵丹，可激活圣兽的通灵天赋",
          ),
          305,
        ),
        305,
        70,
        6,
      ),
      buildFit(
        buildT("zq-yellow zq-title14", 10, 76, getTextContent22("#圣兽通灵操作")),
        305,
        20,
        0,
        VALUE_172,
      ),
      buildFit(
        buildT("zq-yellow zq-title14", 10, 113, getTextContent22("#通灵丹")),
        100,
        20,
        0,
        VALUE_172,
      ),
      buildArt4("slot", 38, 140),
      buildFit(
        buildT("zq-yellow zq-title14", 10, 208, getTextContent22("#圣兽通灵天赋")),
        305,
        20,
        0,
        VALUE_172,
      ),
      buildArt4("slot", 38, 250),
      buildT("zq-white zq-pre", 85, 113, getTextContent22("#通灵天赋激活进度：")),
      buildArt4("kungfu-exp-bg", 195, 115),
      this.spBar.root,
      this.spTip,
      this.spPill.root,
      this.spDragon.root,
      this.spStart,
      buildT("zq-white zq-lead4", 85, 250, getTextContent22("TongLingTianFuCanvas#凝气为丹")),
      this.spCraft,
      this.spMade,
    );
    this.writeSpirit({ percent: 0, need: 1, rate: 100, add: 5, made: 0, canCraft: false }, 0);
  }
  writeSpirit(upgrade, al2) {
    let al3 = al2 >= upgrade.need;
    buildU(
      this.spTip,
      getTextContent22("TongLingTianFuCanvas#每次操作消耗：", [
        al3 ? LABELS115.GREEN : LABELS115.RED,
        upgrade.need,
        LABELS115.GREEN,
        upgrade.rate,
        LABELS115.GREEN,
        upgrade.add,
      ]),
    );
    this.spBar.setValue(upgrade.percent, 100);
    let al4 = upgrade.percent >= 100;
    this.spStart.textContent = getTextContent22(al4 ? "#已通灵" : "#开始通灵");
    ag0(this.spStart, !al4 && al3);
    buildU(
      this.spMade,
      getTextContent22("TongLingTianFuCanvas#您当前的圣兽已经累计为您制造", [
        LABELS115.GREEN,
        upgrade.made,
      ]),
    );
    ag0(this.spCraft, upgrade.canCraft);
  }
  showSpirit(upgrade) {
    let al2 = this.deps.items(),
      al3 = al2 ? al2.store.countOf(PACKET65.SpiritPill) : 0,
      al4 = al2 ? al2.store.countOf(PACKET65.DragonPill) : 0;
    this.spPill.set(PACKET65.SpiritPill, al3, al3 < upgrade.need);
    this.spDragon.set(PACKET65.DragonPill, al4, false);
    this.writeSpirit(upgrade, al3);
    this.showCanvas(this.spCanvas, 2);
  }
  onSpirit(al1) {
    let al2 = this.deps.mount();
    if (al2) {
      this.deps.begin(al2.id, TAB_9, al1);
    }
  }
  showCanvas(al1, al2) {
    for (let al3 of [this.upCanvas, this.stCanvas, this.spCanvas]) {
      al3.classList.toggle("hidden", al3 !== al1);
    }
    if (al2 >= 0) {
      this.setTab(al2);
    }
  }
  reset() {
    for (let al1 of [this.upCanvas, this.stCanvas, this.spCanvas]) {
      al1.classList.add("hidden");
    }
  }
  showTab(planeType) {
    let al2 = this.deps.mount();
    if (planeType !== this.planeType) {
      this.luck = 0;
      this.money = 0;
      this.rate = 0;
    }
    if (!!al2) {
      if (planeType === a9E) {
        this.showOverview(true);
        return;
      }
      if (planeType === TAB_9) {
        this.showCanvas(this.spCanvas, 2);
      } else {
        if (planeType !== VALUE_76 && this.planeType !== a9E) {
          this.showOverview(true);
        }
      }
      this.planeType = planeType;
      this.deps.show(al2.id, planeType);
    }
  }
  showStrengthenByName(second) {
    let al2 = E0.find((item) => item[2] === second);
    if (al2) {
      this.showTab(al2[0]);
    }
  }
  openFirst() {
    this.showTab(VALUE_76);
  }
  refresh() {
    let al1 = this.deps.mount();
    if (al1) {
      if (this.planeType === a9E) {
        this.showOverview(false);
      } else {
        this.deps.show(al1.id, this.planeType);
      }
    }
  }
  onPractice(upgrade) {
    let al2 = this.deps.mount();
    if (!(!al2 || upgrade.id !== al2.id)) {
      if (!upgrade.ok) {
        this.deps.notice(upgrade.text);
        if (upgrade.tab !== TAB_9) {
          this.showOverview(upgrade.tab === VALUE_76);
        }
        return;
      }
      if (upgrade.tab === this.planeType) {
        if (upgrade.tab === VALUE_76) {
          this.showUpgrade(upgrade);
        } else {
          if (upgrade.tab === TAB_9) {
            this.showSpirit(upgrade);
          } else {
            this.showStrengthen(upgrade);
          }
        }
      }
    }
  }
  onGodApt() {
    let al1 = this.deps.mount(),
      planeType = this.planeType;
    if (al1 && planeType >= VALUE_189 && planeType <= VALUE_623) {
      this.deps.dialogs.shenQiZiZhi(() => this.deps.beginGodApt(al1.id, planeType));
    }
  }
  onStart(al1) {
    let now = Date.now();
    if (now - this.lastClick < VALUE_5003) {
      return;
    }
    this.lastClick = now;
    let al3 = this.deps.mount();
    if (!al3) {
      return;
    }
    let chay = () => {
      if (al1) {
        this.deps.beginGod(al3.id);
      } else {
        if (this.planeType === VALUE_76 && this.luck <= 0 && this.warnNoCharm) {
          this.deps.dialogs.noCharm((al5, al6) => {
            if (al6) {
              this.warnNoCharm = false;
            }
            if (al5) {
              this.deps.begin(al3.id, this.planeType, this.luck);
            }
          });
        } else {
          this.deps.begin(al3.id, this.planeType, this.luck);
        }
      }
    };
    if (this.planeType === VALUE_76 && this.upgrade && this.deps.level() < this.upgrade.nextLevel) {
      this.deps.dialogs.levelLess(this.upgrade.nextName, this.upgrade.nextLevel, chay);
    } else {
      chay();
    }
  }
};
export { FeedWinView };
