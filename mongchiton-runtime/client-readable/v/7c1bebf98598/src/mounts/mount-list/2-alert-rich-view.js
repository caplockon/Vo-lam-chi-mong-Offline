import "./1-dan-win-view.js";
import { ea as KIND_1, fa as KIND_2, ga as KIND_3, pa as PACKET } from "../mount-window.js";
import {
  a as LABELS5,
  e as getTextContent,
  f as a6,
  h as buildU,
  i as buildT,
  n as buildArt,
  q as FaceView,
  r as Check,
} from "../../ui-kit/progress-bar.js";
import { a as ak, b as al } from "../../ui-kit/item-icon.js";
import { a as XAC_NHAN, b as HUY_BO, f as getBox } from "../../ui-kit/alert-dialog.js";
import { i as ar, v as as } from "../../ui-kit/window-placement.js";
import { x as getSrc } from "../../core/environment.js";
import { DanWinView, Pot, Skill } from "./1-dan-win-view.js";
var Dream = class extends DanWinView {
  constructor(host, aw) {
    super(host, aw, {
      kind: KIND_3,
      cls: "zq-dan-dream",
      title: getTextContent("#坐骑梦幻丹"),
      bg: "ride-menghuandan",
      avatarCy: 80,
    });
    this.label("zq-orange", 20, 4, getTextContent("#1.请选择您需要增加梦幻度的坐骑"));
    this.twoTip = this.label("zq-white", 20, 176, "");
    this.threeTip = this.label("zq-white", 20, 270, "");
    this.label("zq-green", 20, 348, getTextContent("#坐骑梦幻丹仅限【狮子】以上坐骑使用"));
    this.label("zq-green", 20, 363, getTextContent("#坐骑进阶后使用梦幻丹提升的梦幻度保留"));
    this.pane.appendChild(
      a6(
        al("it-btn2 zq-abs", getTextContent("#增加梦幻度"), "", () => {
          if (this.selected > 0) {
            aw.dreamPill(this.selected);
          }
        }),
        283,
        359,
      ),
    );
  }
  countText(av) {
    return getTextContent("#携带数量") + "\x20" + av;
  }
  statLines(dreamNext) {
    return (
      getTextContent("#生命") +
      "+" +
      dreamNext[0] +
      "，" +
      getTextContent("#内力") +
      "+" +
      dreamNext[1] +
      "，" +
      getTextContent("#体力") +
      "+" +
      dreamNext[2] +
      "，" +
      getTextContent("#攻击") +
      "+" +
      dreamNext[3] +
      "，" +
      getTextContent("#防御") +
      "+" +
      dreamNext[4] +
      "<br>" +
      getTextContent("#暴击") +
      "+" +
      dreamNext[5] +
      "，" +
      getTextContent("#闪避") +
      "+" +
      dreamNext[6] +
      "，" +
      getTextContent("#攻速") +
      "+" +
      dreamNext[7] +
      "，" +
      getTextContent("#移速") +
      "+" +
      dreamNext[8]
    );
  }
  onDan(av) {
    return super.onDan(av)
      ? (buildU(
          this.twoTip,
          "<font color='" +
            LABELS5.ORANGE +
            "\x27>" +
            getTextContent("#2：当前选中坐骑：") +
            "<font color='" +
            LABELS5.YELLOW +
            "\x27>" +
            av.name +
            "(" +
            av.grade +
            getTextContent("#级") +
            ")</font>        " +
            getTextContent("#梦幻度：") +
            "<font color='" +
            LABELS5.YELLOW +
            "'> " +
            av.dream +
            "</font><br>" +
            getTextContent("#当前梦幻度为您带来加成：") +
            "<br></font>" +
            this.statLines(av.dreamNow),
        ),
        buildU(
          this.threeTip,
          "<font color='" +
            LABELS5.ORANGE +
            "\x27>" +
            getTextContent("#3：使用一颗梦幻丹后，将为您额外带来加成：") +
            "<br></font>" +
            this.statLines(av.dreamNext),
        ),
        true)
      : false;
  }
};
var MountList = class {
  constructor(host, aw) {
    this.skill = new Skill(host, aw);
    this.pot = new Pot(host, aw);
    this.dream = new Dream(host, aw);
    this.byKind = { [KIND_1]: this.skill, [KIND_2]: this.pot, [KIND_3]: this.dream };
  }
  all() {
    return [this.skill, this.pot, this.dream];
  }
  openFor(itemId) {
    return itemId === PACKET.Skill
      ? (this.skill.visible ? this.skill.raise() : (this.skill.setItem(itemId), this.skill.show()),
        true)
      : itemId === PACKET.Pot
        ? (this.pot.visible && this.pot.close(), this.pot.show(), true)
        : itemId === PACKET.Dream
          ? (this.dream.visible ? this.dream.raise() : this.dream.show(), true)
          : false;
  }
  onDan(av) {
    let aw = this.byKind[av.kind];
    if (aw) {
      if (
        aw.visible &&
        av.id !== aw.selected &&
        !aw.deps.mounts().list.some((item) => item.id === aw.selected)
      ) {
        aw.reselect(av.id);
      }
      aw.onDan(av);
    }
  }
  onDone(record, selected) {
    let ax = this.byKind[record];
    if (!(!ax || !ax.visible)) {
      if (selected !== ax.selected) {
        ax.reselect(selected);
      }
      if (ax.selected > 0) {
        ax.deps.show(record, ax.selected);
      }
    }
  }
  mountsChanged() {
    for (let av of this.all()) {
      av.mountsChanged();
    }
  }
  closeAll() {
    for (let av of this.all()) {
      if (av.visible) {
        av.close();
      }
    }
  }
};
var VALUE_25 = 25;
var VALUE_34 = 34;
var ShadeView = class {
  constructor(root, aw) {
    this.shade = ak("div", "zq-shade hidden");
    this.root = ak("div", "zq-dialog zq-dialog-" + aw.kind + "\x20" + aw.cls);
    this.root.style.width = aw.w + "px";
    this.root.style.height = aw.h + "px";
    this.root.style.marginLeft = -Math.round(aw.w / 2) + "px";
    this.root.style.marginTop = -Math.round(aw.h / 2) + "px";
    this.onClose = null;
    if (aw.kind === "menu") {
      this.body = ak("div", "zq-dialog-body zq-dialog-menu-body");
      this.root.appendChild(this.body);
    } else {
      let ax = aw.kind === "second",
        ay = ak("div", ax ? "it-prompt-head it-skin" : "it-head it-skin");
      ay.appendChild(ak("span", ax ? "it-prompt-title" : "it-title-text", aw.title || ""));
      ay.appendChild(al("it-close", "Đóng", "", () => this.close()));
      this.body = ak("div", "zq-dialog-body it-skin");
      this.body.style.top = (ax ? VALUE_25 : VALUE_34) - 1 + "px";
      this.root.append(ay, this.body);
    }
    this.shade.appendChild(this.root);
    root.appendChild(this.shade);
  }
  open() {
    this.shade.classList.remove("hidden");
    ar(this.shade);
    as(this.root);
  }
  close() {
    if (this.shade.classList.contains("hidden")) {
      return;
    }
    this.shade.classList.add("hidden");
    let onClose = this.onClose;
    this.onClose = null;
    if (onClose) {
      onClose();
    }
  }
  get visible() {
    return !this.shade.classList.contains("hidden");
  }
};
var AlertRichView = class {
  constructor(root) {
    this.root = root;
    this.made = {};
    this.alertBox = null;
  }
  closeAll() {
    if (this.alertBox) {
      this.alertBox.close();
      this.alertBox = null;
    }
    for (let av of Object.values(this.made)) {
      av.onClose = null;
      av.close();
    }
  }
  alert(joined, run, ax = {}) {
    if (this.alertBox) {
      this.alertBox.close();
    }
    let text = ak("div", "zq-alert-rich" + (ax.lead ? " zq-lead" + ax.lead : ""));
    buildU(text, joined);
    this.alertBox = getBox({
      root: this.root,
      cls: "zq-alert",
      text: text,
      buttons: [{ label: ax.ok || XAC_NHAN, run: run }, { label: ax.cancel || HUY_BO }],
    });
  }
  pickMount(mounts, aw) {
    if (this.alertBox) {
      this.alertBox.close();
    }
    let text = ak("div", "zq-alert-rich zq-pick");
    text.append(ak("div", "zq-pick-head", "Chọn thú cưỡi nhận exp:"));
    for (let mount of mounts) {
      let rowElement = ak("div", "zq-row zq-pick-row", mount.name + " (cấp " + mount.grade + ")");
      rowElement.addEventListener("click", () => {
        if (this.alertBox) {
          this.alertBox.close();
          this.alertBox = null;
        }
        aw(mount.id);
      });
      text.appendChild(rowElement);
    }
    this.alertBox = getBox({
      root: this.root,
      cls: "zq-alert",
      text: text,
      buttons: [{ label: HUY_BO }],
    });
  }
  release(run, aw) {
    let release = this.made.release;
    if (!release) {
      release = new ShadeView(this.root, {
        cls: "zq-release",
        title: getTextContent("#坐骑放生"),
        w: 254,
        h: 236,
        kind: "second",
      });
      release.ask = buildT("zq-white", 12, 8, "", 230);
      release.warn = buildT(
        "zq-orange zq-lead3",
        12,
        35,
        getTextContent("ReleaseRidePanel#放生后"),
        230,
      );
      release.body.append(buildArt("ride-release", 6, 2), release.ask, release.warn);
      release.ok = a6(
        al("it-btn2 zq-abs", getTextContent("#确定"), "", () => {
          let run = release.run;
          release.close();
          if (run) {
            run();
          }
        }),
        36,
        183,
      );
      release.body.append(
        release.ok,
        a6(
          al("it-btn2 zq-abs", getTextContent("#取消"), "", () => release.close()),
          158,
          183,
        ),
      );
      this.made.release = release;
    }
    release.run = run;
    buildU(
      release.ask,
      getTextContent("#您希望将该坐骑放生吗？") +
        (aw ? "<br>" + aw.name + " - cấp " + aw.grade : ""),
    );
    release.warn.style.top = aw ? "52px" : "35px";
    release.open();
  }
  skillStudy(items, id, run) {
    let study = this.made.study;
    if (!study) {
      study = new ShadeView(this.root, {
        cls: "zq-study",
        title: getTextContent("RideSkillStudyPanel#学习坐骑技能"),
        w: 254,
        h: 210,
        kind: "second",
      });
      study.face = new FaceView("zq-study-face", items);
      a6(study.face.root, 18, 42);
      study.body.append(
        buildArt("ride-skill-study", 6, 33),
        buildT("zq-white", 15, 15, getTextContent("RideSkillStudyPanel#坐骑学习技能")),
        buildT("zq-green", 60, 44, getTextContent("RideSkillStudyPanel#确定坐骑学习技能")),
        buildT(
          "zq-orange zq-lead2",
          10,
          88,
          getTextContent("RideSkillStudyPanel#坐骑技能学习面板注意1"),
        ),
        study.face.root,
        a6(
          al("it-btn2 zq-abs", getTextContent("#确定"), "", () => {
            let run = study.run;
            study.close();
            if (run) {
              run();
            }
          }),
          30,
          156,
        ),
        al("it-btn2 zq-abs zq-study-cancel", getTextContent("#取消"), "", () => study.close()),
      );
      this.made.study = study;
    }
    study.face.set(id, 1, false);
    study.run = run;
    study.open();
  }
  levelLess(nextName, nextLevel, run) {
    let levelLess = this.made.levelLess;
    if (!levelLess) {
      levelLess = new ShadeView(this.root, {
        cls: "zq-levelless",
        title: getTextContent("#等级不足"),
        w: 228,
        h: 160,
        kind: "second",
      });
      levelLess.name = buildT("zq-white", 16, 10);
      levelLess.note = buildT("", 16, 40, "", 200);
      levelLess.body.append(
        buildArt("level-deficiency", 6, 2),
        levelLess.name,
        levelLess.note,
        a6(
          al("it-btn2 zq-abs", getTextContent("#继续进阶"), "", () => {
            let run = levelLess.run;
            levelLess.close();
            if (run) {
              run();
            }
          }),
          30,
          105,
        ),
        al("it-btn2 zq-abs zq-levelless-cancel", getTextContent("#取消"), "", () =>
          levelLess.close(),
        ),
      );
      this.made.levelLess = levelLess;
    }
    levelLess.name.textContent = getTextContent("#成功进阶后的新坐骑：") + nextName;
    buildU(
      levelLess.note,
      "<font color='" +
        LABELS5.GREEN +
        "\x27>" +
        getTextContent("UpgradeLevelLessPanel#坐骑进阶提醒", [nextLevel, LABELS5.GREEN]),
    );
    levelLess.run = run;
    levelLess.open();
  }
  noCharm(run) {
    let noCharm = this.made.noCharm;
    if (!noCharm) {
      noCharm = new ShadeView(this.root, { cls: "zq-nocharm", w: 0, h: 0, kind: "menu" });
      noCharm.root.style.width = "";
      noCharm.root.style.height = "";
      noCharm.root.style.marginLeft = "";
      noCharm.root.style.marginTop = "";
      let lead6Element = buildT(
        "zq-lead6 zq-nocharm-text",
        5,
        15,
        "<font color='" +
          LABELS5.YELLOW +
          "\x27>" +
          getTextContent("#您的坐骑在炼骨进阶时将承受着极大的痛苦：") +
          "</font><br><font color='" +
          LABELS5.RED +
          "\x27>" +
          getTextContent("#如果您没有放入进阶符的话，坐骑的悟性，技能，品级均会重新生成。") +
          "</font><br><font color='" +
          LABELS5.GREEN +
          "\x27>" +
          getTextContent("#如果您放入了进阶符，则坐骑的悟性，技能，品级均保持不变进阶。") +
          "</font><br><br><font color='" +
          LABELS5.RED +
          "\x27>" +
          getTextContent("#您当前选择没有使用进阶符，您确认这样操作吗？") +
          "</font><br>",
      );
      noCharm.check = new Check("zq-nocharm-check", () => {});
      let ay = (aB) => {
          let run = noCharm.run;
          noCharm.run = null;
          noCharm.close();
          if (run) {
            run(aB, noCharm.check.on);
          }
        },
        nocharmButtonsElement = ak("div", "zq-nocharm-buttons");
      nocharmButtonsElement.append(
        al("it-btn2", getTextContent("#确定"), "", () => ay(true)),
        al("it-btn2 zq-dialog-close", getTextContent("#取消"), "", () => ay(false)),
      );
      let nocharmCheckrowElement = ak("div", "zq-nocharm-checkrow");
      nocharmCheckrowElement.append(
        noCharm.check.root,
        ak("span", "zq-white", getTextContent("#下次不弹出本提示")),
      );
      noCharm.body.append(lead6Element, nocharmButtonsElement, nocharmCheckrowElement);
      this.made.noCharm = noCharm;
    }
    noCharm.check.set(false);
    noCharm.run = run;
    noCharm.open();
  }
  feedTip(av) {
    let feedTip = this.made.feedTip;
    if (!feedTip) {
      feedTip = new ShadeView(this.root, {
        cls: "zq-feedtip",
        title: getTextContent("#坐骑驯养"),
        w: 314,
        h: 285,
        kind: "panel-btn",
      });
      feedTip.body.append(
        buildT("zq-white", 20, 10, getTextContent("RideFeedTipPanel#炼骨进阶提示")),
        a6(ak("div", "zq-line"), 10, 79, 295),
        buildT("zq-green", 20, 89, getTextContent("RideFeedTipPanel#祝福值提示")),
        a6(ak("div", "zq-line"), 10, 143, 295),
        buildT("zq-red", 60, 153, getTextContent("RideFeedTipPanel#特别公告1")),
        buildArt("ride-exclamation", 22, 170),
        a6(
          al("it-btn2 zq-abs", getTextContent("#我明白了"), "", () => feedTip.close()),
          30,
          220,
        ),
        al("it-btn2 zq-abs zq-feedtip-go", getTextContent("#继续进阶"), "", () => {
          let run = feedTip.run;
          feedTip.run = null;
          feedTip.close();
          if (run) {
            run();
          }
        }),
      );
      this.made.feedTip = feedTip;
    }
    feedTip.run = av || null;
    feedTip.open();
  }
  godBone(run) {
    let godBone = this.made.godBone;
    if (!godBone) {
      godBone = new ShadeView(this.root, {
        cls: "zq-godbone",
        title: getTextContent("#神奇炼骨丹"),
        w: 363,
        h: 411,
        kind: "panel",
      });
      godBone.body.append(
        buildT(
          "zq-white zq-lead5",
          15,
          10,
          getTextContent("ShenQiLianGuDanPanel#神奇炼骨丹活动说明1", [
            LABELS5.GREEN,
            LABELS5.RED,
            LABELS5.YELLOW,
            LABELS5.WHITE,
            LABELS5.RED,
            LABELS5.RED,
          ]),
        ),
        a6(ak("div", "zq-line"), 10, 205, 342),
        buildArt("ride-exclamation", 23, 252),
        a6(ak("div", "zq-line"), 10, 325, 342),
        a6(
          al("it-btn2 zq-abs", getTextContent("#立即使用"), "", () => {
            let run = godBone.run;
            godBone.run = null;
            godBone.close();
            if (run) {
              run();
            }
          }),
          50,
          335,
        ),
        al("it-btn2 zq-abs zq-godbone-later", getTextContent("#稍后使用"), "", () =>
          godBone.close(),
        ),
      );
      this.made.godBone = godBone;
    }
    godBone.run = run;
    godBone.open();
  }
  shenQiZiZhi(run) {
    let shenQiZiZhi = this.made.shenQiZiZhi;
    if (!shenQiZiZhi) {
      shenQiZiZhi = new ShadeView(this.root, {
        cls: "zq-shenqizizhi",
        w: 365,
        h: 360,
        kind: "panel",
      });
      shenQiZiZhi.body.append(
        buildT(
          "zq-white zq-lead5",
          15,
          10,
          getTextContent("ShenQiZiZhiDan#神奇资质丹活动说明", [
            LABELS5.GREEN,
            LABELS5.RED,
            LABELS5.YELLOW,
            LABELS5.ORANGE,
            "#9933fa",
            LABELS5.WHITE,
            LABELS5.RED,
          ]),
        ),
        ...[48, 176, 207, 256].map((y) => a6(ak("div", "zq-line"), 10, y, 344)),
        a6(
          al("it-btn2 zq-abs", getTextContent("#立即使用"), "", () => {
            let run = shenQiZiZhi.run;
            shenQiZiZhi.run = null;
            shenQiZiZhi.close();
            if (run) {
              run();
            }
          }),
          50,
          290,
        ),
        al("it-btn2 zq-abs zq-shenqizizhi-later", getTextContent("#稍后使用"), "", () =>
          shenQiZiZhi.close(),
        ),
      );
      this.made.shenQiZiZhi = shenQiZiZhi;
    }
    shenQiZiZhi.run = run;
    shenQiZiZhi.open();
  }
};
var LABELS2 = ["#青龙", "#白虎", "#朱雀", "#玄武"];
var LABELS3 = ["#兑换青龙", "#兑换白虎", "#兑换朱雀", "#兑换玄武"];
var LABELS4 = ["#青龙(圣兽)", "#白虎(圣兽)", "#朱雀(圣兽)", "#玄武(圣兽)"];
var VALUE_100 = 100;
var VALUE_8888 = 8888;
var line = 36;
var height = 108;
function Gt(view) {
  return getTextContent(LABELS4[view - 1]);
}
function getSrc2(view) {
  return getSrc("/res/ui/sishenshou/" + view + ".png");
}
function Qt(av, aw) {
  return [0, 1, 2, 3].map((item) => {
    let item2 = av && av.items[item];
    if (!item2 || !(item2.item > 0)) {
      return { item: 0, need: 0, have: 0, ok: false };
    }
    let have = aw(item2.item);
    return { item: item2.item, need: item2.need, have: have, ok: have >= item2.need };
  });
}
export {
  AlertRichView,
  Gt,
  LABELS2,
  LABELS3,
  MountList,
  Qt,
  VALUE_100,
  VALUE_8888,
  getSrc2,
  height,
  line,
};
