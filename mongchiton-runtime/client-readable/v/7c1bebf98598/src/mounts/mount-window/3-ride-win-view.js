import "./2-build-repeat.js";
import { a as WindowView } from "../../items/bag-window.js";
import {
  a as LABELS2,
  b as LABELS3,
  e as getTextContent,
  f as n,
  h as buildU,
  i as buildT,
  j as getLabelLines,
  k as buildSize,
  m as buildFit,
  n as buildArt,
  o as BarView,
  s as buildSkill,
  u as a2,
  w as a3,
} from "../../ui-kit/progress-bar.js";
import { a as a4, b as buildFit2 } from "../../ui-kit/text-fit.js";
import { a as aa, b as ab } from "../../ui-kit/item-icon.js";
import { V as Scroll } from "../../ui-kit/art-loader.js";
import { Gear, STATUS_1, STATUS_2, VALUE_02, layout } from "./1-gear.js";
import {
  Ht,
  NUMBERS,
  Pt,
  VALUE_102,
  VALUE_175,
  VALUE_20,
  VALUE_2222,
  VALUE_45,
  Wt,
  avatarBox,
  buildRepeat,
  buildTagGone,
  getTextContent2,
  rt,
  y,
} from "./2-build-repeat.js";
var RideWinView = class extends WindowView {
  constructor(ai, deps) {
    super(ai, {
      className: "zq-ride-win",
      title: getTextContent("#我的坐骑"),
      skin: "panel",
      onClose: deps.onClose,
    });
    this.deps = deps;
    this.mounts = [];
    this.maxSlot = 0;
    this.rideId = 0;
    this.fightId = 0;
    this.selected = 0;
    this.info = null;
    this.more = null;
    this.avatarSeq = 0;
    let rideElement = aa("div", "zq-ride");
    this.ride = rideElement;
    rideElement.appendChild(buildArt("ride-ui", 0, 0));
    this.avatar = aa("div", "zq-avatar");
    rideElement.appendChild(this.avatar);
    this.count = buildT("zq-white zq-noglow", 40, 6, getTextContent("#携带数量") + " 0/0");
    this.list = n(aa("div", "zq-list"), 5, 28, 142, 112);
    this.listBody = aa("div", "zq-list-body");
    this.list.appendChild(this.listBody);
    rideElement.append(this.count, this.list);
    this.scroll = new Scroll({
      parent: rideElement,
      viewport: this.list,
      content: this.listBody,
      x: 148,
      y: 28,
      height: 112,
    });
    this.intro = n(aa("div", "zq-intro"), 0, 144);
    this.intro.append(
      buildArt("ride-text-a", 28, 0),
      buildArt("ride-text-b", 36, 103),
      buildFit(
        buildT(
          "zq-green zq-lead2",
          10,
          15,
          getTextContent("Ride#属性加成描述", [LABELS2.BLUE]),
          138,
        ),
        138,
        180,
        2,
      ),
    );
    rideElement.appendChild(this.intro);
    this.fightIntro = n(aa("div", "zq-intro hidden"), 0, 144);
    this.fightIntro.append(
      buildArt("ride-text-c", 36, 11),
      buildFit(
        buildT(
          "zq-green zq-lead2",
          17,
          30,
          getTextContent("Ride#主被动技能描述", [LABELS2.BLUE]),
          124,
        ),
        124,
        154,
        2,
      ),
    );
    rideElement.appendChild(this.fightIntro);
    let textContent = getTextContent(
      "Ride#增加生命增加内力增加体力增加攻击增加防御增加暴击增加闪避增加",
      [LABELS2.ORANGE],
    );
    this.labelLines = getLabelLines(textContent);
    this.addLabels = buildFit(buildT("zq-lead6", 15, 150, textContent), 80, 165, 6);
    this.addValues = buildFit(buildT("zq-orange zq-lead6", 80, 150), 80, 165, 6);
    this.dreamValues = buildFit(buildT("zq-green zq-lead6", 120, 150), 80, 165, 6);
    deps.tip.attach(
      this.dreamValues,
      () =>
        "<font color='" + LABELS2.WHITE + "\x27>" + getTextContent("Ride#绿色属性描述") + "</font>",
    );
    this.superValues = buildFit(buildT("zq-red zq-lead6", 120, 150), 80, 165, 6);
    this.superValues.style.pointerEvents = "none";
    rideElement.append(this.addLabels, this.addValues, this.dreamValues, this.superValues);
    this.wireAddTips();
    let list = [
      ["#名 称", 180, 130, "", ""],
      ["#等 级", 329, 130, "", "#坐骑的等级越高则将为您带来的属性加成也将越多"],
      ["#品 级", 180, 150, "quality", ""],
      ["#悟 性", 274, 150, "savvy", "#悟性值（1-100之间）越高，则坐骑升级时领悟新技能的几率越大"],
      ["#身 价", 329, 150, "", "#衡量坐骑优劣的综合评价值（与潜力值/悟性/技能数量有关）"],
    ];
    for (let [tieu, second, y, fourth, tieu2] of list) {
      let blue20Element = buildT(
        "zq-blue20",
        second,
        y,
        fourth ? "<u>" + getTextContent(tieu) + "</u>" : getTextContent(tieu),
      );
      if (fourth) {
        blue20Element.classList.add("zq-link");
        blue20Element.addEventListener("click", () => this.strengthen(fourth));
      }
      if (tieu2) {
        deps.tip.attach(
          blue20Element,
          () => "<font color='" + LABELS2.WHITE + "\x27>" + getTextContent(tieu2) + "</font>",
        );
      }
      rideElement.appendChild(blue20Element);
    }
    this.baseLeft = buildFit(buildT("zq-white zq-lead5", 218, 130), 110, 92, 5);
    this.baseRight = buildFit(buildT("zq-white zq-lead5", 368, 130), 90, 92, 5);
    this.savvy = buildT("zq-white", 302, 147);
    rideElement.append(this.baseLeft, this.baseRight, this.savvy);
    this.rideBtn = this.smallButton(
      getTextContent("#骑 乘"),
      180,
      174,
      "#骑上该坐骑（骑上之后将会得到该坐骑带来的属性加成）",
      () => {
        if (this.info && this.info.status === STATUS_1) {
          deps.onBreak(this.selected);
        } else {
          deps.onRide(this.selected);
        }
      },
    );
    this.feedBtn = this.smallButton(
      getTextContent("#驯 养"),
      235,
      174,
      "#通过训练可以让坐骑变得更加强大",
      () => deps.onFeed(),
    );
    this.showBtn = this.smallButton(
      getTextContent("#出 战"),
      290,
      174,
      "#令该坐骑出战（出战后的坐骑将会与您并肩战斗）",
      () => {
        deps.onFight(this.selected, !(this.info && this.info.status === STATUS_2));
      },
    );
    this.releaseBtn = this.smallButton(
      getTextContent("#遣 散"),
      345,
      174,
      "#遣散后，该坐骑将会消失，空出一个槽位",
      () => deps.onRelease(this.selected),
    );
    this.timedLine = buildT("zq-white zq-timed", 180, 110);
    this.moveBtn = n(
      ab(
        "it-btn zq-abs zq-move-exp hidden",
        "Chuyển exp",
        "",
        () => deps.onMoveExp && deps.onMoveExp(this.selected),
      ),
      340,
      240,
    );
    this.deps.tip.attach(
      this.moveBtn,
      () =>
        '<font color="' +
        LABELS2.WHITE +
        '">Chuyển exp con thú có hạn đã nhận sang một thú cưỡi thường</font>',
    );
    rideElement.append(this.timedLine, this.moveBtn);
    this.aohoaBtn = ab(
      "it-btn zq-abs zq-row-btn zq-aohoa-open hidden",
      "Ảo hoá",
      "",
      () => deps.onAohoa && deps.onAohoa(),
    );
    deps.tip.attach(
      this.aohoaBtn,
      () => "<font color='" + LABELS2.WHITE + "'>Mở bảng ảo hoá thú cưỡi / thú chiến</font>",
    );
    rideElement.appendChild(this.aohoaBtn);
    this.rowBtns = [this.rideBtn, this.feedBtn, this.showBtn, this.releaseBtn, this.aohoaBtn];
    this.rowLabels = [
      [getTextContent("#骑 乘"), getTextContent("#收 回")],
      [getTextContent("#驯 养")],
      [getTextContent("#出 战"), getTextContent("#隐 藏")],
      [getTextContent("#遣 散")],
      ["Ảo hoá"],
    ];
    if (deps.readOnly) {
      for (let ax of [this.rideBtn, this.feedBtn, this.showBtn, this.releaseBtn]) {
        ax.classList.add("hidden");
      }
    }
    this.layoutRow();
    let blue20Element = buildT(
      "zq-blue20 zq-lead4",
      180,
      206,
      getTextContent("#经　验") + "<br>" + getTextContent("#出战潜力"),
    );
    deps.tip.attach(
      blue20Element,
      () =>
        "<font color='" +
        LABELS2.WHITE +
        "\x27>" +
        getTextContent("#达到升级所需的经验时，坐骑将会自动提升等级") +
        "<br></font><font color='" +
        LABELS2.GREEN +
        "\x27>" +
        getTextContent("#在与主人共同打怪战斗的过程中将会获得经验") +
        "</font>",
    );
    rideElement.appendChild(blue20Element);
    this.expBar = this.addBar(238, 212);
    this.fightBar = this.addBar(238, 227);
    rideElement.appendChild(buildArt("ride-value-title", 180, 244));
    this.total = n(aa("div", "zq-total"), 270, 246);
    rideElement.appendChild(this.total);
    let list2 = [
      ["#攻击潜力", "attack", "#攻击潜力越高则每次坐骑升级后给主人带来的攻击加成也会越高"],
      ["#防御潜力", "defence", "#防御潜力越高则每次坐骑升级后给主人带来的防御加成也会越高"],
      ["#轻身潜力", "light", "#轻身潜力越高则每次坐骑升级后给主人带来的闪避，爆击加成也会越高"],
      [
        "#健体潜力",
        "health",
        "#健体潜力越高则每次坐骑升级后给主人带来的生命，内力，体力加成也会越高",
      ],
    ];
    this.potBars = [];
    list2.forEach(([tieu, second, tieu2], index) => {
      let greenElement = buildT(
        "zq-green zq-link",
        180,
        258 + index * 18,
        "<u>" + getTextContent(tieu) + "</u>",
      );
      greenElement.addEventListener("click", () => this.strengthen(second));
      deps.tip.attach(
        greenElement,
        () =>
          "<font color='" +
          LABELS2.WHITE +
          "\x27>" +
          getTextContent(tieu2) +
          "<br></font><font color='" +
          LABELS2.GREEN +
          "\x27>" +
          getTextContent("#（可通过驯养功能提升本项资质）") +
          "</font>",
      );
      rideElement.appendChild(greenElement);
      this.potBars.push(this.addBar(238, 262 + index * 15));
    });
    this.dream = aa("div", "zq-dream");
    this.dreamFill = aa("div", "zq-dream-fill");
    this.dream.appendChild(this.dreamFill);
    deps.tip.attach(this.dream, () => this.dreamTip());
    rideElement.appendChild(this.dream);
    this.skills = n(aa("div", "zq-skills"), 13, 325);
    rideElement.appendChild(this.skills);
    this.gear = new Gear({
      layout: layout,
      items: deps.items || (() => null),
      onUnequip: (selected) => {
        if (this.selected > 0 && deps.onUnequip) {
          deps.onUnequip(this.selected, selected);
        }
      },
      onEquip: (ay) => {
        if (this.selected > 0 && deps.onEquip) {
          deps.onEquip(this.selected, ay);
        }
      },
    });
    rideElement.appendChild(n(this.gear.root, 175, 23));
    this.body.appendChild(rideElement);
    this.setLeft("intro");
    this.reset();
    this.renderList();
  }
  setAohoa(aohoa) {
    this.aohoaBtn.classList.toggle("hidden", !aohoa || !!this.deps.readOnly);
    this.layoutRow();
  }
  layoutRow() {
    let list = [];
    this.rowBtns.forEach((rowBtn, index) => {
      if (!rowBtn.classList.contains("hidden")) {
        list.push({
          b: rowBtn,
          w:
            Math.ceil(Math.max(...this.rowLabels[index].map((item) => a4(item, 12)))) +
            2 * VALUE_45,
        });
      }
    });
    let aj = list.reduce((total, an) => total + an.w, 0),
      ak = list.length > 1 ? (VALUE_2222 - aj) / (list.length - 1) : 0,
      al = VALUE_175;
    for (let am of list) {
      n(am.b, Math.round(al), y, am.w);
      al += am.w + ak;
    }
  }
  smallButton(textContent, second, y, tieu, second2) {
    let btnElement = n(ab("it-btn zq-abs zq-row-btn", textContent, "", second2), second, y);
    this.deps.tip.attach(
      btnElement,
      () => "<font color='" + LABELS2.WHITE + "\x27>" + getTextContent(tieu) + "</font>",
    );
    this.ride.appendChild(btnElement);
    return btnElement;
  }
  addBar(second, y) {
    let barView = new BarView(146, 5);
    n(barView.root, second, y);
    this.ride.appendChild(barView.root);
    return barView;
  }
  wireAddTips() {
    let list = [
        "#与坐骑的健体潜力相关，潜力越高则加成越多",
        "#与坐骑的健体潜力相关，潜力越高则加成越多",
        "#与坐骑的健体潜力相关，潜力越高则加成越多",
        "#与坐骑的攻击潜力相关，潜力越高则加成越多",
        "#与坐骑的防御潜力相关，潜力越高则加成越多",
        "#与坐骑的轻身潜力相关，潜力越高则加成越多",
        "#与坐骑的轻身潜力相关，潜力越高则加成越多",
        "#坐骑品阶越高则增加攻击速度越多",
        "#坐骑品阶越高则增加移动速度越多",
      ],
      aj = (event) => {
        let rect = this.addLabels.getBoundingClientRect();
        return Math.floor((event.clientY - rect.top - 2) / 21);
      },
      ak = (event) => {
        let tieu = list[aj(event)];
        if (tieu) {
          this.deps.tip.show(
            "<font color='" + LABELS2.WHITE + "\x27>" + getTextContent(tieu) + "</font>",
            event.clientX,
            event.clientY,
          );
        } else {
          this.deps.tip.hide();
        }
      };
    this.addLabels.addEventListener("pointermove", ak);
    this.addLabels.addEventListener("pointerleave", () => this.deps.tip.hide());
  }
  strengthen(second) {
    if (this.selected > 0 && !this.deps.readOnly && !this.timed()) {
      this.deps.onStrengthen(second);
    }
  }
  dreamTip() {
    return Wt(
      this.info,
      this.info && this.more && this.more.id === this.info.id ? this.more : null,
    );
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
    this.count.textContent =
      getTextContent("#携带数量") + "\x20" + this.mounts.length + "/" + this.maxSlot;
    let listBody = this.listBody;
    listBody.textContent = "";
    let buildRow = (name, textContent, color, an, id, tagGone = null) => {
      let aq = aa("div", "zq-row" + (this.selected === id && id !== 0 ? " is-on" : ""));
      if (an) {
        aq.appendChild(aa("span", "zq-row-state zq-art-ride-state-" + an));
      }
      let joined = tagGone ? tagGone.text.split("\x20").join("\u00a0") : "",
        rowNameElement = a3(aa("span", "zq-row-name"), tagGone ? name + "\x20" + joined : name);
      if (tagGone) {
        Ht(rowNameElement, joined, "zq-row-tag " + tagGone.tone);
      }
      let rowLevelElement = aa("span", "zq-row-level", textContent);
      rowNameElement.style.color = color;
      rowLevelElement.style.color = color;
      aq.append(rowNameElement, rowLevelElement);
      aq.addEventListener("click", () => this.onRow(id));
      listBody.appendChild(aq);
    };
    for (let mount of this.mounts) {
      buildRow(
        mount.name,
        String(mount.grade),
        LABELS3[mount.quality] || LABELS3[0],
        mount.id === this.rideId ? "qi" : mount.id === this.fightId ? "zhan" : "",
        mount.id,
        buildTagGone(mount),
      );
    }
    for (let mountCount = this.mounts.length; mountCount < this.maxSlot; mountCount++) {
      buildRow(
        getTextContent("Mount_MainCharRidePlaneMediator#空闲槽位"),
        "",
        LABELS2.WHITE,
        "",
        -3 - mountCount,
      );
    }
    if (this.maxSlot > 0 && this.maxSlot < VALUE_102 && !this.deps.readOnly) {
      buildRow(
        getTextContent("Mount_MainCharRidePlaneMediator#增加槽位"),
        "",
        LABELS2.ORANGE_RED,
        "",
        -2,
      );
    }
    this.scroll.update(listBody.childElementCount * VALUE_20, true);
  }
  onRow(id) {
    if (id > 0) {
      this.setLeft(id === this.fightId ? "fight" : "adds");
    } else {
      this.hideButtons();
      this.setLeft("intro");
    }
    this.pick(id);
    if (id === -2) {
      this.deps.onExtend();
    }
  }
  pick(selected) {
    this.selected = selected;
    this.info = null;
    this.more = null;
    this.reset();
    this.renderList();
    this.deps.onSelect(selected);
  }
  select(ai) {
    if (this.mounts.some((mount) => mount.id === ai)) {
      this.pick(ai);
    }
  }
  selectDefault() {
    let ai = (ak) => ak > 0 && this.mounts.some((mount) => mount.id === ak),
      aj =
        [this.selected, this.rideId, this.fightId].find(ai) ||
        (this.mounts.length > 0 ? this.mounts[0].id : 0);
    if (aj > 0) {
      this.pick(aj);
    } else {
      this.reset();
      this.hideButtons();
    }
  }
  setLeft(left) {
    this.intro.classList.toggle("hidden", left !== "intro");
    this.fightIntro.classList.toggle("hidden", left !== "fight");
    for (let aj of [this.addLabels, this.addValues, this.dreamValues, this.superValues]) {
      aj.classList.toggle("hidden", left !== "adds");
    }
  }
  setSuper(info) {
    let aj = !!info && info.superType > 0,
      list = [this.addLabels, this.addValues, this.dreamValues, this.superValues];
    if (aj) {
      let al = info.adds.map(String),
        am = info.dreams.map((dream) => "+" + dream),
        an = info.supers.map((item) => "+" + item);
      buildSize(list, [this.labelLines, al, am, an], 3, 162, 3);
      buildU(this.superValues, "<font color='#ff0000'>" + an.join("<br>") + "</font>");
      return;
    }
    list.forEach((item, index) => {
      item.style.left = [15, 80, 120, 120][index] + "px";
      item.style.width = "80px";
      item.style.removeProperty("font-size");
    });
    buildU(this.superValues, "");
  }
  hideButtons() {
    for (let ai of [this.rideBtn, this.feedBtn, this.showBtn, this.releaseBtn]) {
      a2(ai, false);
    }
    this.showTimed(null);
  }
  timed() {
    return Pt(this.mounts.find((mount) => mount.id === this.selected));
  }
  showTimed(ai) {
    this.timedLine.textContent = ai ? ai.text : "";
    this.timedLine.classList.toggle("zq-red", !!(ai && ai.expired));
    this.moveBtn.classList.toggle("hidden", !ai || !!this.deps.readOnly);
  }
  swapButtons(status) {
    let aj = status === STATUS_1,
      ak = status === STATUS_2;
    this.rideBtn.textContent = getTextContent(aj ? "#收 回" : "#骑 乘");
    this.showBtn.textContent = getTextContent(ak ? "#隐 藏" : "#出 战");
    a2(this.rideBtn, !ak);
    a2(this.feedBtn, true);
    a2(this.showBtn, !aj);
    a2(this.releaseBtn, status === VALUE_02);
    let al = this.timed();
    this.showTimed(al);
    if (al) {
      a2(this.rideBtn, aj || !al.expired);
      a2(this.feedBtn, false);
      a2(this.showBtn, false);
      a2(this.releaseBtn, al.expired && status === VALUE_02);
      a2(this.moveBtn, status === VALUE_02);
    }
  }
  reset() {
    let joined =
      "<font color='" + LABELS2.ORANGE + "'>0<br>0<br>0<br>0<br>0<br>0<br>0<br>0<br>0</font>";
    buildU(this.addValues, joined);
    buildU(this.dreamValues, joined);
    this.setSuper(null);
    this.setBaseLead(3);
    buildU(this.baseLeft, "?<br>?");
    buildU(this.baseRight, "?<br>?");
    this.savvy.textContent = "";
    for (let aj of [this.expBar, this.fightBar, ...this.potBars]) {
      aj.setValue(1, 100);
    }
    this.skills.textContent = "";
    this.total.textContent = "";
    this.setDream(1);
    this.gear.set([]);
    this.avatarSeq++;
    buildRepeat(this.avatar, null, avatarBox);
  }
  setBaseLead(baseLead) {
    for (let aj of [this.baseLeft, this.baseRight]) {
      aj.classList.toggle("zq-lead3", baseLead === 3);
      aj.classList.toggle("zq-lead5", baseLead === 5);
    }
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
  setDream(dream) {
    this.dreamFill.style.width = (66 * Math.min(Math.max(dream, 0), 100)) / 100 + "px";
  }
  setTotal(ai, aj) {
    this.total.textContent = "";
    let buildDigit = (al) => {
      for (let am of String(Math.max(0, Math.trunc(al)))) {
        this.total.appendChild(aa("span", "zq-digit zq-art-ride-value-" + am));
      }
    };
    buildDigit(ai);
    if (aj > 0) {
      this.total.appendChild(aa("span", "zq-digit zq-digit-add zq-art-ride-value-add"));
      buildDigit(aj);
    }
  }
  setInfo(info) {
    if (info.id !== this.selected) {
      return;
    }
    this.info = info;
    this.swapButtons(info.status);
    this.setBaseLead(5);
    this.baseLeft.textContent = "";
    this.baseLeft.append(
      buildFit2(aa("span", ""), info.name, NUMBERS),
      "\x0a" + getTextContent2(info.quality),
    );
    this.baseRight.textContent = "";
    this.baseRight.append(aa("span", "", info.grade + getTextContent("#级") + "\x0a" + info.cost));
    this.savvy.textContent = String(info.savvy);
    let cur = Math.min(Math.max(info.expNow, 0), info.expMax);
    this.expBar.setValue(cur, info.expMax);
    this.fightBar.setValue(info.fightNow, info.fightMax);
    let ak = 0,
      al = 0;
    info.pots.forEach((pot, index) => {
      this.potBars[index].setValue(pot.now, pot.max, pot.extra);
      ak += pot.now;
      al += pot.extra;
    });
    this.setTotal(ak, al);
    buildU(this.addValues, info.adds.join("<br>"));
    buildU(this.dreamValues, info.dreams.map((dream) => "+" + dream).join("<br>"));
    this.setSuper(info);
    this.setDream(info.dream);
    this.skills.textContent = "";
    info.skills.forEach((skill, index) => {
      this.skills.appendChild(n(buildSkill(skill, this.deps.tip), 49 * index, 0));
    });
    let am = ++this.avatarSeq;
    rt(info.avatar).then((result) => {
      if (am === this.avatarSeq) {
        buildRepeat(this.avatar, result, avatarBox);
      }
    });
  }
};
export { RideWinView };
