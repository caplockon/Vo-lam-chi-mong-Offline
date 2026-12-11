import { a as Flag, b as VALUE_60, c as Other } from "./other-attributes.js";
import { a as buildMask } from "../ui-kit/cross-server-mask.js";
import {
  a as type,
  b as type2,
  c as type3,
  d as type4,
  e as type5,
  f as CbarView,
} from "../ui-kit/stat-bar.js";
import { a as Figure } from "../rendering/avatar-figure.js";
import { d as Star } from "./attribute-details.js";
import { a as LABELS2 } from "../ui-kit/shared-labels.js";
import { a as C, b as E, d as J } from "../ui-kit/dom-helpers.js";
import {
  a as LABELS3,
  b as VALUE_15,
  c as Z,
  d as a0,
  e as a1,
  f as buildLine,
} from "../ui-kit/text-format.js";
import { i as a3 } from "../ui-kit/window-placement.js";
var LEVEL_120 = 120,
  LABELS = ["无", "少林派", "全真教", "古墓派", "桃花岛", "白驼山", "明教"],
  X = [
    { y: 237, key: "进攻型" },
    { y: 262, key: "防御型" },
    { y: 289, key: "轻身型" },
    { y: 314, key: "健体型" },
  ],
  NUMBERS = [374, 352, 330, 308],
  NUMBERS2 = [238, 263, 289, 314, 340],
  VALUE_16 = 16;
function K(item) {
  return item > 999999999999
    ? Math.trunc(item / 1000000000000) + "VIP"
    : item > 99999999
      ? Math.trunc(item / 100000000) + "TT"
      : String(item);
}
function p(a4, list) {
  return a1(Z(LABELS2["Attribute#" + a4], list));
}
function D(pointValue) {
  [...pointValue.children].forEach((item, index) => {
    let a7 = NUMBERS2[index];
    item.classList.toggle("hidden", a7 === undefined);
    if (a7 !== undefined) {
      item.style.top = a7 + "px";
      item.style.height = VALUE_16 + "px";
      item.style.lineHeight = VALUE_16 + "px";
    }
  });
}
var WindowView = class {
  constructor(host, plan, tip, actions) {
    this.plan = plan;
    this.tip = tip;
    this.actions = actions;
    this.sheet = null;
    this.info = null;
    this.name = "";
    this.busy = false;
    this.root = C("div", "cp-window cp-char hidden");
    let titleElement = C("div", "cp-title cp-skin");
    titleElement.appendChild(C("span", "cp-title-text", LABELS2["人物属性"]));
    titleElement.appendChild(E("cp-close", "", "", () => this.close()));
    this.root.appendChild(titleElement);
    let bodyElement = C("div", "cp-body cp-skin");
    bodyElement.appendChild(C("div", "cp-menu-bar"));
    let menuElement = C("div", "cp-menu");
    menuElement.appendChild(E("cp-menu-btn is-down", LABELS2["基础"], "", () => {}));
    bodyElement.appendChild(menuElement);
    let page = C("div", "cp-page");
    this.page = page;
    this.flag = new Flag(page);
    page.appendChild(C("div", "cp-bar-bg cp-bar-bg-exp"));
    page.appendChild(C("div", "cp-bar-bg cp-bar-bg-qi"));
    this.buildHeader(page);
    this.buildBars(page);
    this.figure = new Figure();
    page.appendChild(this.figure.node);
    this.equipHost = C("div", "cp-equip");
    page.appendChild(this.equipHost);
    this.buildCombat(page);
    this.buildPoints(page);
    this.star = new Star(host);
    this.star.node.classList.add("cp-star");
    page.appendChild(this.star.node);
    this.other = new Other(page, tip, {
      onShop: () => this.actions.onShop(),
      onDetail: () => (this.actions.onDetail ? this.actions.onDetail() : undefined),
    });
    this.otherButton = this.other.makeButton(
      "",
      () => (this.sheet ? this.sheet.level : 0),
      (ac) => this.actions.onNotice && this.actions.onNotice(ac),
    );
    page.appendChild(this.otherButton);
    buildMask(page, 305, 234, 90, 130);
    bodyElement.appendChild(page);
    this.root.appendChild(bodyElement);
    host.appendChild(this.root);
  }
  field(page, a5, a6, a7) {
    let a8 = C("div", "cp-tf " + a5);
    a8.style.left = a6 + "px";
    a8.style.top = a7 + "px";
    page.appendChild(a8);
    return a8;
  }
  hotText(pointValue, a5, a6) {
    let keys = Object.keys(a6),
      set = new Set(),
      a9 = VALUE_15 + a5.leading;
    pointValue.textContent = "";
    for (let line of a5.lines) {
      let lineElement = C("div", "lan-line");
      lineElement.style.height = a9 + "px";
      lineElement.style.lineHeight = a9 + "px";
      for (let ac of line) {
        let ad = ac.t;
        for (; ad !== "";) {
          let index = -1,
            textContent = "";
          for (let key of keys) {
            let index2 = set.has(key) ? -1 : ad.indexOf(key);
            if (index2 >= 0 && (index < 0 || index2 < index)) {
              index = index2;
              textContent = key;
            }
          }
          let textContent2 = index < 0 ? ad : ad.slice(0, index);
          if (textContent2 !== "") {
            let ak = C("span", "", textContent2);
            ak.style.color = ac.c;
            lineElement.appendChild(ak);
          }
          if (index < 0) {
            break;
          }
          set.add(textContent);
          let hotElement = C("span", "cp-hot", textContent);
          hotElement.style.color = ac.c;
          this.tip.attach(hotElement, "follow", a6[textContent]);
          lineElement.appendChild(hotElement);
          ad = ad.slice(index + textContent.length);
        }
      }
      pointValue.appendChild(lineElement);
    }
  }
  buildHeader(page) {
    let pointValue = this.field(page, "cp-base-title", 20, 4);
    this.hotText(pointValue, a1(LABELS2["Attribute#人物基本属性标题"], LABELS3.BLUE20), {
      [LABELS2["帮派"]]: () => p("帮派提示信息", [LABELS3.GREEN, LABELS3.RED]),
      [LABELS2["配偶"]]: () => p("配偶提示信息", [LABELS3.GREEN, LABELS3.RED]),
      [LABELS2["当前经验"]]: () => p("当前经验提示信息", [LABELS3.YELLOW, LABELS3.GREEN]),
      [LABELS2["需要真气"]]: () =>
        p("在线打坐，离线闭关均可以获得真气", [LABELS3.YELLOW, LABELS3.GREEN]),
    });
    let colElement = this.field(page, "cp-col", 50, 4);
    this.nameValue = C("div", "lan-line cp-name");
    this.guildValue = C("div", "lan-line");
    colElement.appendChild(this.nameValue);
    colElement.appendChild(this.guildValue);
    let colElement2 = this.field(page, "cp-col", 190, 4);
    this.levelValue = C("div", "lan-line");
    this.spouseValue = C("div", "lan-line");
    colElement2.appendChild(this.levelValue);
    colElement2.appendChild(this.spouseValue);
    let colElement3 = this.field(page, "cp-col", 329, 4);
    this.partyValue = C("div", "lan-line");
    this.achieveValue = C("div", "lan-line");
    colElement3.appendChild(this.partyValue);
    colElement3.appendChild(this.achieveValue);
  }
  buildBars(page) {
    this.expBar = new CbarView(type5, 99, 5, {
      percent: true,
      curTip: LABELS2["当前经验"],
      maxTip: LABELS2["本级经验"],
      tip: Z(LABELS2["Attribute#经验获得途径"], [LABELS3.YELLOW, LABELS3.GREEN]),
    });
    this.expBar.root.classList.add("cp-exp-bar");
    this.tip.attach(this.expBar.root, "bar", () => this.expBar.tipText());
    page.appendChild(this.expBar.root);
    this.qiBar = new CbarView(type5, 99, 5, {
      percent: true,
      curTip: LABELS2["当前真气"],
      maxTip: LABELS2["修炼上限"],
      tip: Z(LABELS2["Attribute#真气获得途径"], [LABELS3.YELLOW, LABELS3.GREEN]),
    });
    this.qiBar.root.classList.add("cp-qi-bar");
    this.tip.attach(this.qiBar.root, "bar", () => this.qiBar.tipText());
    page.appendChild(this.qiBar.root);
    let page2 = C("div", "cp-bars");
    for (let index = 0; index < 3; index++) {
      page2.appendChild(C("div", "cp-bar-bg cp-bar-bg-wide cp-bar-bg" + index));
    }
    this.hpBar = new CbarView(type, 156, 5);
    this.mpBar = new CbarView(type2, 156, 5);
    this.ppBar = new CbarView(type4, 156, 5);
    [this.hpBar, this.mpBar, this.ppBar].forEach((item, index) => {
      item.root.style.left = "6px";
      item.root.style.top = 3 + 15 * index + "px";
      page2.appendChild(item.root);
    });
    let pointValue = this.field(page2, "cp-hp-title", -30, -5),
      list = [LABELS3.WHITE];
    this.hotText(
      pointValue,
      { lines: a1(a0(LABELS2["Attribute#生命内力体力"]), LABELS3.BLUE20).lines, leading: 0 },
      {
        [LABELS2["生命"]]: () => p("生命为0将会死亡复活", list),
        [LABELS2["内力"]]: () => p("使用武功攻击时将会消耗内力", list),
        [LABELS2["体力"]]: () => p("使用轻功跳跃时将会消耗体力", list),
      },
    );
    page.appendChild(page2);
  }
  buildCombat(page) {
    page.appendChild(C("div", "cp-fight-title"));
    let list = [LABELS3.WHITE],
      pointValue = this.field(page, "cp-skill-title", 256, 82);
    this.hotText(
      pointValue,
      a1(Z(LABELS2["Attribute#攻击防御暴击闪避"], [LABELS3.GREEN]), LABELS3.GOLD),
      {
        [LABELS2["攻　　击"]]: () => p("攻击值越高则战斗中造成的伤害越大", list),
        [LABELS2["防　　御"]]: () => p("防御值越高则战斗中受到的伤害越小", list),
        [LABELS2["暴　　击"]]: () => p("爆击值越高则战斗中出现爆击的几率越大", list),
        [LABELS2["闪　　避"]]: () => p("闪避值越高则战斗中出现闪避的几率越大", list),
        [LABELS2["攻击速度"]]: () => p("攻击速度值越高则出招的速度就会越快", list),
        [LABELS2["移动速度"]]: () => p("移动速度值越高则跑动或跳跃时的速度就会越快", list),
      },
    );
    this.skillValue = this.field(page, "cp-skill-value", 326, 82);
    this.tip.attach(this.skillValue, "follow", () => this.skillTip());
  }
  buildPoints(page) {
    let list = [LABELS3.RED, LABELS3.GREEN],
      pointValue = this.field(page, "cp-point-title", 227, 0),
      lines = a1(a0(LABELS2["Attribute#进攻型防御型轻身型健体型潜能点"]), LABELS3.ORANGE).lines;
    this.hotText(
      pointValue,
      { lines: lines, leading: 10 },
      {
        [LABELS2["进攻型"]]: () => p("进攻型加点将提高您的攻击力", list),
        [LABELS2["防御型"]]: () => p("防御型加点将提高您的防御力", list),
        [LABELS2["轻身型"]]: () => p("轻身型加点将提高您的闪避和爆击能力", list),
        [LABELS2["健体型"]]: () => p("健体型加点将提高生命，内力与体力值", list),
        [LABELS2["Attribute#潜能点"]]: () => p("人物升级后将获得一定数量的潜能点", list),
      },
    );
    D(pointValue);
    this.pointValue = this.field(page, "cp-point-value", 268, 0);
    let a8 = "将未确定分配的1个点数还原到潜能点上",
      a9 = "将全部未确定分配的点数还原到潜能点上",
      list2 = [
        ["将剩余的潜能点全部分配到进攻型", a8, "", a9],
        ["将剩余的潜能点全部分配到防御型", "将1点潜能点分配到防御型", a8, a9],
        ["将剩余的潜能点全部分配到轻身型", a8, "", a9],
        ["将剩余的潜能点全部分配到健体型", a8 + "2", "", a9 + "2"],
      ],
      list3 = ["cp-b-all", "cp-b-add", "cp-b-sub", "cp-b-back"],
      list4 = [
        (index) => this.plan.giveAll(index),
        (index) => this.plan.give(index, 1),
        (ad) => this.plan.take(ad, 1),
        (ad) => this.plan.takeAll(ad),
      ];
    this.pointButtons = X.map((item, index) =>
      list3.map((item2, index2) => {
        let ah = E("cp-btn " + item2, "", "", () => {
          if (!this.busy && list4[index2](index)) {
            this.renderPoints();
          }
        });
        ah.style.left = NUMBERS[index2] + "px";
        ah.style.top = item.y + "px";
        if (list2[index][index2]) {
          this.tip.attach(ah, "button", () =>
            a1(Z(LABELS2["Attribute#" + list2[index][index2]], list), "#000000"),
          );
        }
        page.appendChild(ah);
        return ah;
      }),
    );
    this.okButton = E("cp-text-btn cp-ok", LABELS2["确定"], "", () => {
      if (!this.busy) {
        this.actions.onConfirm();
      }
    });
    this.tip.attach(this.okButton, "button", () =>
      a1(
        Z(LABELS2["Attribute#分配潜能点之后，点确定按钮让分配方案生效"], [LABELS3.WHITE]),
        "#000000",
      ),
    );
    this.autoButton = E("cp-text-btn cp-auto", LABELS2["推荐"], "", () => {
      if (!this.busy && this.plan.recommend()) {
        this.renderPoints();
      }
    });
    this.tip.attach(this.autoButton, "button", () =>
      a1(Z(LABELS2["Attribute#推荐新手"], [LABELS3.WHITE]), "#000000"),
    );
    page.appendChild(this.okButton);
    page.appendChild(this.autoButton);
  }
  skillTip() {
    let sheet = this.sheet;
    if (!sheet) {
      return null;
    }
    let list = [
      ["攻　　击", sheet.atk],
      ["防　　御", sheet.def],
      ["暴　　击", sheet.crit],
      ["闪　　避", sheet.dodge],
      ["攻击速度", sheet.attackSpeed],
      ["移动速度", sheet.moveSpeed],
    ];
    return a1(list.map(([first, second]) => LABELS2[first] + "：" + second).join("<br>"));
  }
  get visible() {
    return !this.root.classList.contains("hidden");
  }
  open() {
    J(this.root, false);
    a3(this.root);
    this.render();
  }
  close() {
    this.other.hideNow();
    this.tip.hide();
    this.star.hide();
    J(this.root, true);
    if (this.actions.onClosed) {
      this.actions.onClosed();
    }
  }
  setName(name) {
    this.name = name;
    this.nameValue.textContent = name;
  }
  setSheet(sheet) {
    this.sheet = sheet;
    this.render();
  }
  setInfo(info) {
    this.info = info;
    this.render();
  }
  setBusy(busy) {
    this.busy = busy;
  }
  renderPoints() {
    let plan = this.plan,
      a5 = [0, 1, 2, 3].map((item) => String(plan.base[item] + plan.add[item]));
    a5.push(String(plan.left), "");
    buildLine(this.pointValue, {
      lines: a5.map((item) => (item === "" ? [] : [{ t: item, c: LABELS3.ORANGE }])),
      leading: 10,
    });
    D(this.pointValue);
  }
  render() {
    let sheet = this.sheet;
    if (!sheet || !this.visible) {
      return;
    }
    let info = this.info;
    this.levelValue.textContent = String(sheet.level);
    this.guildValue.textContent = info ? info.guild : "";
    this.spouseValue.textContent = info ? info.spouse : "";
    this.partyValue.textContent = (info && LABELS2[LABELS[info.party]]) || "";
    this.achieveValue.textContent = info ? String(info.achieve) : "";
    this.flag.set(info ? info.flag : 0);
    if (sheet.level === LEVEL_120) {
      this.expBar.setType(type3);
      this.expBar.setValue(0, 0);
    } else {
      this.expBar.setType(type5);
      this.expBar.setValue(sheet.exp, sheet.expNeed);
    }
    this.qiBar.setValue(info ? info.qi : 0, info ? info.qiMax : 0);
    this.hpBar.setValue(Math.floor(sheet.hp), Math.floor(sheet.maxHp));
    this.mpBar.setValue(info ? info.mp : sheet.maxMp, info ? info.mpMax : sheet.maxMp);
    this.ppBar.setValue(info ? info.pp : sheet.maxPp, info ? info.ppMax : sheet.maxPp);
    let list = [sheet.atk, sheet.def, sheet.crit, sheet.dodge, sheet.attackSpeed, sheet.moveSpeed];
    buildLine(this.skillValue, {
      lines: list.map((item, index) => [
        { t: K(item), c: index >= 4 ? LABELS3.GREEN : LABELS3.WHITE },
      ]),
      leading: 6,
    });
    this.renderPoints();
    this.other.setValues(info ? info.prestige : 0);
    if (sheet.level < VALUE_60) {
      this.other.hideNow();
    }
  }
};
export { LABELS as a, K as b, WindowView as c };
