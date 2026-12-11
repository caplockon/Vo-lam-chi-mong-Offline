import { b as getTextContent, c as f } from "./formula-details.js";
import { e as i } from "../guild/guild-art.js";
import { a as LABELS } from "../ui-kit/shared-labels.js";
import { a as k, b as o, d as p } from "../ui-kit/dom-helpers.js";
import { a as LABELS2, c as s, e as u, f as buildLine } from "../ui-kit/text-format.js";
import { l as A } from "../ui-kit/art-loader.js";
var Flag = class {
    constructor(page) {
      this.img = 0;
      this.node = k("img", "cp-flag hidden");
      this.node.alt = "";
      this.node.draggable = false;
      page.appendChild(this.node);
    }
    set(B) {
      let img = Number(B) || 0;
      if (img !== this.img) {
        this.img = img;
        if (img >= 11 && img <= 34) {
          i(this.node, img);
          this.node.classList.remove("hidden");
        } else {
          A(this.node);
          this.node.classList.add("hidden");
        }
      }
    }
  },
  VALUE_60 = 60,
  T = "等级在60级以上的玩家将拥有更多战斗属性",
  VALUE_1000 = 1000;
function buildTf(root, D, F, G) {
  let H = k("div", "cp-tf " + D);
  H.style.left = F + "px";
  H.style.top = G + "px";
  root.appendChild(H);
  return H;
}
function c(B, list = []) {
  return u(s(LABELS["OtherAttributeCanvas#" + B], list));
}
var Other = class {
  constructor(page, tip, G) {
    this.tip = tip;
    this.resistTotals = [0, 0, 0, 0, 0];
    this.prestigeValue = 0;
    this.shown = false;
    this.timer = 0;
    this.button = null;
    this.levelOf = () => 0;
    this.notice = () => {};
    this.clip = k("div", "cp-other-clip hidden");
    this.root = k("div", "cp-other");
    this.clip.appendChild(this.root);
    this.root.appendChild(k("div", "cp-other-shade"));
    let list = [LABELS2.RED, LABELS2.GREEN_STRONG, LABELS2.YELLOW],
      I = (Q) => Q.map((item) => LABELS[item]).join("<br>");
    buildTf(this.root, "cp-other-title", 9, 12).textContent = LABELS["战纹属性"];
    let otherLabelElement = buildTf(this.root, "cp-other-label", 9, 27);
    this.hot(
      otherLabelElement,
      u(
        "<textformat leading='2'>" +
          I(["攻击增强比例", "伤害反弹比例", "忽视防御比例", "伤害减免比例"]) +
          "</textformat>",
        LABELS2.BLUE,
      ),
      {
        [LABELS["攻击增强比例"]]: () => c("攻击增强比例提示", list),
        [LABELS["伤害反弹比例"]]: () => c("伤害反弹比例提示", list),
        [LABELS["忽视防御比例"]]: () => c("忽视防御比例提示", list),
        [LABELS["伤害减免比例"]]: () => c("伤害减免比例提示", list),
      },
    );
    this.fight = buildTf(this.root, "cp-other-num", 106, 27);
    this.fightAdd = buildTf(this.root, "cp-other-num", 140, 27);
    this.setFight([0, 0, 0, 0, 0, 0, 0, 0]);
    buildTf(this.root, "cp-other-title", 9, 100).textContent = LABELS["抵抗加成"];
    let otherLabelElement2 = buildTf(this.root, "cp-other-label", 9, 113);
    this.hot(
      otherLabelElement2,
      u(
        "<textformat leading='2'>" +
          I([
            "爆击伤害减免比例",
            "暗器伤害减免比例",
            "抵抗对方暗器几率",
            "抵抗对方弓箭几率",
            "抵抗丹田武学几率",
          ]) +
          "</textformat>",
        LABELS2.BLUE,
      ),
      {
        [LABELS["爆击伤害减免比例"]]: () => c("爆击伤害减免比例提示"),
        [LABELS["暗器伤害减免比例"]]: () => c("暗器伤害减免比例提示"),
        [LABELS["抵抗对方暗器几率"]]: () => c("抵抗对方暗器几率提示"),
        [LABELS["抵抗对方弓箭几率"]]: () => c("抵抗对方弓箭几率提示"),
        [LABELS["抵抗丹田武学几率"]]: () => c("抵抗丹田武学几率"),
      },
    );
    this.resist = buildTf(this.root, "cp-other-num", 113, 113);
    buildTf(this.root, "cp-other-title", 9, 202).textContent = LABELS["拥有声望点数"];
    let otherLabelElement3 = buildTf(this.root, "cp-other-label", 9, 217);
    this.hot(otherLabelElement3, u(LABELS["襄阳城战声望"] + "<br>", LABELS2.BLUE), {
      [LABELS["襄阳城战声望"]]: () => c("襄阳城战声望提示", [LABELS2.WHITE, LABELS2.RED]),
    });
    this.prestige = buildTf(this.root, "cp-other-num", 135, 217);
    let btn2Element = o("cp-btn2 cp-other-shop", LABELS["城战声望商店"], "", () => G.onShop());
    this.root.appendChild(btn2Element);
    let btn2Element2 = o("cp-btn2 cp-other-detail", LABELS["MyConsort#弹出详细资料"], "", () =>
      G.onDetail ? G.onDetail() : undefined,
    );
    this.root.appendChild(btn2Element2);
    this.root.appendChild(k("div", "cp-other-hint", LABELS["鼠标放到属性上可查看注解"]));
    page.appendChild(this.clip);
    this.setValues(0);
  }
  hot(otherLabelElement, D, F) {
    let G = 15 + D.leading;
    for (let line of D.lines) {
      let lineElement = k("div", "lan-line");
      lineElement.style.height = G + "px";
      lineElement.style.lineHeight = G + "px";
      for (let J of line) {
        let K = k("span", F[J.t] ? "cp-hot" : "", J.t);
        K.style.color = J.c;
        if (F[J.t]) {
          this.tip.attach(K, "follow", F[J.t]);
        }
        lineElement.appendChild(K);
      }
      otherLabelElement.appendChild(lineElement);
    }
  }
  setFight(fight) {
    let D = (F) =>
      [0, 1, 2, 3]
        .map((item) => (fight[F + 2 * item] > 0 ? "+" + fight[F + 2 * item] + "%" : ""))
        .join("<br>") + "<br>";
    buildLine(this.fight, u("<textformat leading='2'>" + D(0) + "</textformat>"));
    buildLine(
      this.fightAdd,
      u(
        "<textformat leading='2'><font color='" +
          LABELS2.GREEN +
          "\x27>" +
          D(1) +
          "</font></textformat>",
      ),
    );
  }
  setValues(values) {
    this.prestigeValue = values;
    buildLine(
      this.resist,
      u(
        "<textformat leading='2'>" +
          this.resistTotals.map((resistTotal) => getTextContent(resistTotal) + "<br>").join("") +
          "</textformat>",
      ),
    );
    buildLine(this.prestige, u(values + "<br>"));
    this.syncButton();
  }
  setDetail(detail) {
    this.resistTotals = f(detail).slice(4);
    this.setValues(this.prestigeValue);
  }
  makeButton(B, levelOf, notice) {
    let button = o("cp-other-btn " + B, "", "", () => this.press());
    button.setAttribute("aria-label", "Khác");
    button.append(k("span", "cp-other-text"), k("span", "cp-other-arrow"));
    this.tip.attach(button, "button", () =>
      u("<font color='" + LABELS2.WHITE + "\x27>" + LABELS[T] + "</font>", "#000000"),
    );
    this.button = button;
    this.levelOf = levelOf;
    this.notice = notice;
    this.syncButton();
    return button;
  }
  press() {
    if (this.levelOf() < VALUE_60) {
      this.hideNow();
      this.notice(LABELS[T]);
      return;
    }
    this.toggle();
  }
  syncButton() {
    if (this.button) {
      this.button.classList.toggle("cp-other-locked", this.levelOf() < VALUE_60);
      this.button.classList.toggle("cp-other-open", this.shown);
      this.button.setAttribute("aria-expanded", String(this.shown));
    }
  }
  toggle() {
    if (this.shown) {
      this.hide();
    } else {
      this.show();
    }
  }
  show() {
    clearTimeout(this.timer);
    this.shown = true;
    p(this.clip, false);
    this.root.classList.remove("cp-other-out");
    this.root.classList.add("cp-other-in");
    this.syncButton();
  }
  hide() {
    if (this.shown) {
      this.shown = false;
      this.root.classList.remove("cp-other-in");
      this.root.classList.add("cp-other-out");
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.hideNow(), VALUE_1000);
      this.syncButton();
    }
  }
  hideNow() {
    clearTimeout(this.timer);
    this.timer = 0;
    this.shown = false;
    this.root.classList.remove("cp-other-in");
    this.root.classList.remove("cp-other-out");
    p(this.clip, true);
    this.syncButton();
  }
};
export { Flag as a, VALUE_60 as b, Other as c };
