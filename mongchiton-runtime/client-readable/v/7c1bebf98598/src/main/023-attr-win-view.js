import "./022-feed-win-view.js";
import {
  Pa as Gear,
  Qa as a9X,
  Sa as buildRepeat,
  Va as aa5,
  Xa as aa9,
  l as VALUE_190,
  la as VALUE_2110,
  m as VALUE_299,
  ma as VALUE_2210,
  na as VALUE_2310,
  oa as VALUE_2426,
} from "../mounts/mount-window.js";
import { a as WindowView9 } from "../items/bag-window.js";
import {
  a as LABELS115,
  e as getTextContent22,
  f as afN,
  h as buildU,
  i as buildT,
  j as getLabelLines,
  k as buildSize,
  m as buildFit,
  o as BarView2,
  s as buildSkill,
  t as buildSkillsMore,
} from "../ui-kit/progress-bar.js";
import { b as buildFit2 } from "../ui-kit/text-fit.js";
import { a as agG, e as buildNoicon } from "../ui-kit/item-icon.js";
import { a as aif } from "../ui-kit/title-tooltip.js";
import { u as ak6 } from "../ui-kit/window-placement.js";
import { C as akb } from "../ui-kit/art-cache.js";
import { x as getSrc8 } from "../core/environment.js";
var NUMBERS8 = { w: 95, h: 21, line: 21 };
var layout = Object.freeze({
  base: {
    [VALUE_2110]: [0, 0],
    [VALUE_2210]: [0, 45],
    [VALUE_2310]: [163, 0],
    [VALUE_2426]: [163, 45],
  },
  extra: { 25: [82, 42], 26: [41, 42], 27: [122, 42], 28: [41, 0], 29: [122, 0] },
});
var layout2 = Object.freeze({
  base: {
    [VALUE_2110]: [1, 2],
    [VALUE_2210]: [1, 42],
    [VALUE_2310]: [161, 2],
    [VALUE_2426]: [161, 43],
  },
  extra: { 25: [81, 43], 26: [40, 43], 27: [120, 43], 28: [40, 2], 29: [120, 2] },
});
var g6 = { w: 240, h: 170, box: { cx: 117.5, cy: 63, boxW: 125, boxH: 84 } };
function buildDigit(total, al2, al3) {
  total.textContent = "";
  let buildDigit = (al5) => {
    for (let al6 of String(Math.max(0, Math.trunc(al5)))) {
      total.appendChild(agG("span", "zq-digit zq-art-ride-value-" + al6));
    }
  };
  buildDigit(al2);
  if (al3 > 0) {
    total.appendChild(agG("span", "zq-digit zq-digit-add zq-art-ride-value-add"));
    buildDigit(al3);
  }
}
var Dream = class {
  constructor(tip, second, y) {
    this.root = afN(agG("div", "zq-dream zq-dream-free"), second, y);
    this.fill = agG("div", "zq-dream-fill");
    this.root.appendChild(this.fill);
    this.mount = null;
    tip.attach(this.root, () => aa9(this.mount, this.mount));
    this.set(null);
  }
  set(mount) {
    this.mount = mount;
    let max = mount ? mount.dream : 1;
    this.fill.style.width = (66 * Math.min(Math.max(max, 0), 100)) / 100 + "px";
  }
};
var Head = class {
  constructor(al1, second, y) {
    this.root = afN(agG("div", "zq-head"), second, y);
    this.icon = agG("div", "zq-head-icon");
    this.root.appendChild(this.icon);
    this.tip = agG("div", "zq-head-tip hidden");
    this.avatar = agG("div", "zq-avatar");
    this.tip.appendChild(this.avatar);
    al1.appendChild(this.tip);
    akb(this.tip, "menuBg").then((result) => this.tip.classList.toggle("has-art", result));
    this.seq = 0;
    this.has = false;
    this.root.addEventListener("pointerenter", (event) => this.show(event.clientX, event.clientY));
    this.root.addEventListener("pointermove", (event) => this.show(event.clientX, event.clientY));
    this.root.addEventListener("pointerleave", () => this.hide());
  }
  set(al1) {
    let al2 = ++this.seq;
    this.has = !!(al1 && al1.icon > 0);
    buildNoicon(this.icon, this.has ? getSrc8("/res/data/ico_jpg/icon_" + al1.icon + ".jpg") : "");
    buildRepeat(this.avatar, null, g6.box);
    this.hide();
    if (al1 && al1.avatar > 0) {
      a9X(al1.avatar).then((result) => {
        if (al2 === this.seq) {
          buildRepeat(this.avatar, result, g6.box);
        }
      });
    }
  }
  show(al1, al2) {
    if (this.has) {
      this.tip.classList.remove("hidden");
      this.tip.style.left = al1 + 15 + "px";
      this.tip.style.top = al2 + 25 + "px";
      ak6(this.tip);
    }
  }
  hide() {
    this.tip.classList.add("hidden");
  }
};
function k6(skills, skills2, tip, dx) {
  buildSkillsMore(
    skills,
    (skills2 || []).map((skill) => buildSkill(skill, tip)),
    { cols: 4, dx: dx, dy: 40, rows: 2 },
  );
}
var AttrWinView = class extends WindowView9 {
  constructor(al1, deps) {
    super(al1, {
      className: "zq-attr-win",
      title: getTextContent22("#坐骑属性"),
      skin: "panel",
      onClose: () => this.afterClose(),
    });
    this.deps = deps;
    this.want = { where: -1, role: 0, id: 0 };
    let body = this.body,
      al4 = (this.box = agG("div", "zq-attr"));
    body.appendChild(al4);
    al4.appendChild(afN(agG("div", "zq-art zq-art-ride-attr-ui"), 10, 2));
    this.gear = new Gear({ layout: layout, items: deps.items });
    al4.appendChild(afN(this.gear.root, 18, 25));
    this.head = new Head(al1, 110, 26);
    al4.appendChild(this.head.root);
    this.dream = new Dream(deps.tip, 82, 105);
    al4.appendChild(this.dream.root);
    let textContent = getTextContent22(
      "RideAttributePanel#增加生命增加内力增加体力增加攻击增加防御增加暴击增加闪避增加",
      [LABELS115.ORANGE],
    );
    this.labelLines = getLabelLines(textContent);
    this.addLabels = buildFit(buildT("zq-lead3", 15, 131, textContent), 80, 175, 3);
    this.addValues = buildFit(buildT("zq-white zq-lead3", 95, 131), 80, 165, 3);
    this.dreamValues = buildFit(buildT("zq-green zq-lead3", 130, 131), 80, 165, 3);
    this.superValues = buildFit(buildT("zq-red zq-lead3", 120, 131), 80, 165, 3);
    al4.append(this.addLabels, this.addValues, this.dreamValues, this.superValues);
    al4.appendChild(
      buildFit(
        buildT("zq-blue20 zq-lead6", 228, 10, getTextContent22("RideAttributePanel#属性名")),
        40,
        100,
        6,
      ),
    );
    this.base = buildFit(buildT("zq-white zq-lead6", 270, 10), 100, 100, 6);
    al4.appendChild(this.base);
    al4.appendChild(buildT("zq-blue20", 172, 120, getTextContent22("#经验")));
    al4.appendChild(afN(agG("div", "zq-art zq-art-ride-value-title"), 172, 141));
    this.total = afN(agG("div", "zq-total"), 264, 143);
    al4.appendChild(this.total);
    al4.appendChild(
      buildFit(
        buildT("zq-green", 172, 139, "<br>" + getTextContent22("RideAttributePanel#3")),
        215,
        128,
      ),
    );
    this.expBar = this.addBar(233, 126);
    this.potBars = [159, 174, 189, 204].map((y) => this.addBar(233, y));
    this.skills = afN(agG("div", "zq-skills"), 177, 220);
    al4.appendChild(this.skills);
    this.clear();
  }
  addBar(second, y) {
    let barView = new BarView2(112, 5);
    this.box.appendChild(afN(barView.root, second, y));
    return barView;
  }
  afterClose() {
    this.head.hide();
    this.deps.tip.hide();
    let al1 = this.deps.items();
    if (al1) {
      al1.tooltip.hide();
    }
  }
  expect(where, role, id) {
    this.want = { where: where, role: role, id: id };
    this.open();
  }
  setSuper(info) {
    let al2 = !!info && info.superType > 0,
      list = [this.addLabels, this.addValues, this.dreamValues, this.superValues];
    if (al2) {
      let al4 = info.adds.map((add) => String(Math.floor(add))),
        al5 = info.dreams.map((dream) => "+" + Math.floor(dream)),
        al6 = info.supers.map((item) => "+" + Math.floor(item));
      buildSize(list, [this.labelLines, al4, al5, al6], 12, 148, 3);
      buildU(this.superValues, al6.join("<br>"));
      return;
    }
    list.forEach((item, index) => {
      item.style.left = [15, 95, 130, 120][index] + "px";
      item.style.width = "80px";
      item.style.removeProperty("font-size");
    });
    buildU(this.superValues, "");
  }
  clear() {
    this.gear.set([]);
    this.head.set(null);
    this.dream.set(null);
    buildU(this.addValues, "");
    buildU(this.dreamValues, "");
    this.setSuper(null);
    buildU(this.base, "");
    this.total.textContent = "";
    this.expBar.setValue(0, 0);
    for (let potBar of this.potBars) {
      potBar.setValue(0, 0);
    }
    this.skills.textContent = "";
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
    buildU(
      this.base,
      [
        mount.cost,
        mount.grade + getTextContent22("#级"),
        mount.savvy,
        mount.fightNow + "/" + mount.fightMax,
      ].join("<br>"),
    );
    this.base.prepend(buildFit2(agG("span", ""), mount.name, NUMBERS8), "\x0a");
    buildU(this.addValues, mount.adds.map((add) => Math.floor(add)).join("<br>"));
    buildU(this.dreamValues, mount.dreams.map((dream) => "+" + Math.floor(dream)).join("<br>"));
    this.setSuper(mount);
    this.expBar.setValue(
      Math.floor(Math.min(Math.max(mount.expNow, 0), mount.expMax)),
      Math.floor(mount.expMax),
    );
    let al3 = 0,
      al4 = 0;
    mount.pots.forEach((pot, index) => {
      this.potBars[index].setValue(pot.now, pot.max, pot.extra);
      al3 += pot.now;
      al4 += pot.extra;
    });
    buildDigit(this.total, al3, al4);
    this.gear.set(mount.gear);
    this.gear.setInlay(mount.inlay);
    k6(this.skills, mount.skills, this.deps.tip, 45);
    this.dream.set(mount);
    this.head.set(mount);
  }
};
var TotalView = class {
  constructor(rideDetail, al2, deps) {
    this.deps = deps;
    this.gear = new Gear({ layout: layout2, items: deps.items });
    rideDetail.appendChild(afN(this.gear.root, 228, 23));
    this.head = new Head(al2, 309, 27);
    rideDetail.appendChild(this.head.root);
    this.dream = new Dream(deps.tip, 290, 104);
    rideDetail.appendChild(this.dream.root);
    this.total = afN(agG("div", "zq-total"), 319, 147);
    rideDetail.appendChild(this.total);
    this.bars = [172, 185, 198, 211].map((y) => {
      let barView = new BarView2(134, 5);
      rideDetail.appendChild(afN(barView.root, 288, y));
      return barView;
    });
    this.skills = afN(agG("div", "zq-skills"), 236, 225);
    rideDetail.appendChild(this.skills);
    this.timedLine = buildT("zq-white zq-rank-timed", 270, 68);
    rideDetail.appendChild(this.timedLine);
    for (let al4 of [this.gear.root, this.head.root, this.dream.root, this.skills]) {
      al4.classList.add("zq-live");
    }
    this.set(null);
  }
  set(al1) {
    this.gear.set(al1 ? al1.gear : []);
    this.gear.setInlay(al1 ? al1.inlay : []);
    this.head.set(al1);
    this.dream.set(al1);
    k6(this.skills, al1 ? al1.skills : [], this.deps.tip, 49);
    let al2 = 0,
      al3 = 0;
    this.bars.forEach((bar, index) => {
      let pot = al1 ? al1.pots[index] : { now: 0, max: 0, extra: 0 };
      bar.setValue(pot.now, pot.max, pot.extra);
      al2 += pot.now;
      al3 += pot.extra;
    });
    buildDigit(this.total, al2, al3);
    let al4 = aa5(al1 ? al1.end : 0);
    this.timedLine.textContent = al4 ? al4.text.replace(" — ", " —\n") : "";
    this.timedLine.classList.toggle("zq-red", !!(al4 && al4.expired));
  }
  hide() {
    this.head.hide();
  }
};
function AX(id) {
  return id >= 54001 && id <= 54027;
}
var VALUE_37 = 3;
var VALUE_405 = 40;
var VALUE_25002 = 2500;
var DATA_MOUNT_JSON = "data/mount.json";
var VALUE_3202 = 320;
var LABELS8 = { [VALUE_190]: "Đang cưỡi...", [VALUE_299]: "Đang bắt..." };
var VALUE_424 = 424;
var VALUE_347 = 347;
var src15 = getSrc8("/art/program526/skin/ui.tse/");
var src16 = src15 + "ui.main.funciton.button.big.ride";
var src17 = src15 + "ui.main.funciton.button.big.sit";
var src18 = src15 + "1649.png";
var src19 = src15 + "2113.png";
var src20 = src15 + "2117.png";
function Hc(al1, className, textContent) {
  let element = document.createElement(al1);
  if (className) {
    element.className = className;
  }
  if (textContent !== undefined) {
    element.textContent = textContent;
  }
  return element;
}
function vd(className, src, alt) {
  let al4 = Hc("img", className);
  al4.alt = alt;
  al4.draggable = false;
  al4.src = src;
  return al4;
}
function buildArt6(al1, src, alt, al4, al5 = false) {
  let al6 = Hc("button", (al5 ? "mount-art " : "mount-art mount-art-3 ") + al1);
  al6.type = "button";
  aif(al6, al4);
  al6.addEventListener("mousedown", (event) => event.preventDefault());
  if (al5) {
    al6.append(vd("mount-art-up", src, alt));
  } else {
    al6.append(
      vd("mount-art-up", src + ".up.png", alt),
      vd("mount-art-over", src + ".over.png", ""),
      vd("mount-art-down", src + ".down.png", ""),
    );
  }
  return al6;
}
function FX(al1, al2, al3, al4) {
  return Math.max(Math.abs(al1 - al3), Math.abs(al2 - al4));
}
export {
  AX,
  AttrWinView,
  DATA_MOUNT_JSON,
  FX,
  Hc,
  LABELS8,
  TotalView,
  VALUE_25002,
  VALUE_3202,
  VALUE_347,
  VALUE_37,
  VALUE_405,
  VALUE_424,
  buildArt6,
  src16,
  src17,
  src18,
  src19,
  src20,
  vd,
};
