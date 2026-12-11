import { f as NUMBERS, n as VALUE_9657, o as NUMBERS2 } from "./equipment-packets.js";
import { a as LABELS, c as getTextContent, e as r, g as FaceView } from "./upgrade-progress.js";
import { a as WindowView } from "../items/bag-window.js";
import { a as u, b as z } from "../ui-kit/item-icon.js";
var FFD700 = "#ffd700",
  white = "#87ceeb",
  a = (white, textContent) => "<font color='" + white + "\x27>" + textContent + "</font>";
function E(intro) {
  return (
    a(FFD700, getTextContent("#虎翼本属上古邪兵之列，曾被神器击碎散落于世，自此销声匿迹于世。")) +
    "<br>" +
    a(LABELS.green, getTextContent("#后人机缘巧合之下重铸虎翼，但其展现其的实力却大不如前！")) +
    "<br>" +
    a(white, getTextContent(intro))
  );
}
var n = (A) => a(LABELS.yellow, getTextContent(A)) + "<br>",
  c = (A) => a(LABELS.white, "    " + getTextContent(A)) + "<br>",
  L = {
    open: {
      op: NUMBERS.Open,
      title: "#开光",
      start: "#开光",
      intro: "#传说通过开光灵石便能让虎翼重新觉醒为神兵，大展远古神兵之威！",
      body: (A) =>
        n("#激活条件：") +
        c("#拥有虎翼神兵") +
        n("#隐藏属性激活后加成：") +
        c("#攻击：6500，血量上限：100000") +
        c("#所有武功层数增加2层") +
        c("#减少50%被击落下坐骑的几率") +
        n("#激活将消耗：") +
        A +
        "<br>" +
        n("#激活成功几率：") +
        a(LABELS.white, "    100%"),
      cost: (A, B) => A + B + getTextContent("#颗"),
      joiner: ",",
    },
    spirit: {
      op: NUMBERS.Spirit,
      title: "#灵化",
      start: "#灵化",
      intro: "#传说中通过灵化,能让虎翼获得神秘的力量，大展远古神兵之威！",
      body: (A) =>
        n("#灵化条件：") +
        c("#拥有虎翼神兵") +
        n("#灵化效果：") +
        c("#虎翼将拥有6条附加属性(攻击力)") +
        c("#附加属性的初始值为1") +
        n("#灵化将消耗：") +
        A +
        "\x0a" +
        n("#灵化成功几率：") +
        a(LABELS.white, "    100%"),
      cost: (A, B) => A + B + getTextContent("#颗"),
      joiner: "",
    },
    wash: {
      op: NUMBERS.Wash,
      title: "#洗炼",
      start: "#洗炼",
      intro: "#传说中通过洗炼,能让虎翼攻击力得到大幅提升！",
      body: (A) =>
        n("#洗炼条件：") +
        c("#拥有已灵化的虎翼神兵") +
        n("#洗炼效果：") +
        c("#每次洗炼能随机增加1至10点") +
        c("#每条附加属性满值为600") +
        n("#洗炼将消耗：") +
        A +
        "\x0a" +
        n("#洗炼成功几率：") +
        a(LABELS.white, "    100%"),
      cost: (A, B) => A + "\x20" + B + getTextContent("#颗"),
      joiner: "",
    },
    expand: {
      op: NUMBERS.Expand,
      title: "#激活",
      start: "#激活",
      intro: "#传说中通过激活,能让虎翼获得神秘的力量，大展远古神兵之威！",
      body: (A) =>
        n("#激活条件：") +
        c("#拥有虎翼神兵") +
        n("#激活效果：") +
        c("#攻击：+5000") +
        n("#激活将消耗：") +
        A +
        "\x0a" +
        n("#激活成功几率：") +
        a(LABELS.white, "    100%"),
      cost: (A, B) => A + "×" + B,
      joiner: "",
    },
  };
function k(items, id) {
  return items.store.countOf(id);
}
var HuyiView = class extends WindowView {
    constructor(A, kind, deps) {
      let def = L[kind];
      super(A, {
        className: "eq-huyi eq-huyi-" + kind,
        title: getTextContent(def.title),
        skin: "panel",
        onClose: () => this.afterClose(),
      });
      this.kind = kind;
      this.def = def;
      this.items = deps.items;
      this.store = deps.store;
      this.slot = 0;
      let body = this.body,
        richElement = u("div", "eq-rich eq-huyi-intro");
      r(richElement, E(def.intro));
      this.text = u("div", "eq-rich eq-huyi-text");
      body.append(richElement, u("div", "eq-huyi-box it-skin"), this.text);
      let J = kind === "open" ? 2 : 1;
      this.mats = [];
      for (let index = 0; index < J; index++) {
        let name = u("div", "eq-huyi-name eq-huyi-name" + (index + 1)),
          face = new FaceView("eq-huyi-face eq-huyi-face" + (index + 1), this.items);
        body.append(name, u("div", "eq-huyi-slot eq-huyi-slot" + (index + 1)), face.root);
        this.mats.push({ name: name, face: face });
      }
      this.startBtn = z("it-btn2 eq-huyi-start", getTextContent(def.start), "", () =>
        this.onStart(),
      );
      body.appendChild(this.startBtn);
      this.store.onChange((P, Q) => this.onStore(P, Q));
    }
    afterClose() {
      this.slot = 0;
      this.items.tooltip.hide();
    }
    onStore(A, B) {
      if (A === "reset") {
        this.close();
      } else {
        if (A === "shenbingInfo" && B.op === this.def.op) {
          this.show(B);
        } else {
          if (A === "shenbingResult" && B.op === this.def.op) {
            if (B.status === 1) {
              this.close();
            } else {
              this.slot = B.slot;
            }
          }
        }
      }
    }
    show(A) {
      let B = this.kind !== "expand" || NUMBERS2.includes(A.itemId);
      this.slot = A.slot;
      this.open();
      if (!B) {
        return;
      }
      let store = this.items.store,
        list = [];
      this.mats.forEach((mat, index) => {
        let mat2 = A.mats[index],
          K = mat2 ? store.def(mat2.id) : undefined,
          textContent = K ? K.name : "",
          count = mat2 ? k(this.items, mat2.id) : 0;
        mat.name.textContent = textContent;
        mat.face.set(K, K ? { count: count, quality: 1, bind: false } : null, count <= 0);
        if (mat2) {
          let textContent2 =
            (index === 0 ? "    " : "") +
            this.def.cost(textContent, mat2.count) +
            (index < this.mats.length - 1 ? this.def.joiner : "");
          list.push(a(count >= mat2.count ? LABELS.green : LABELS.red, textContent2));
        }
      });
      r(this.text, this.def.body(list.join("")));
    }
    onStart() {
      this.store.shenbingStart(this.def.op, this.slot);
    }
  },
  LegendView = class extends WindowView {
    constructor(A, deps) {
      super(A, {
        className: "eq-legend",
        title: getTextContent("#史诗开封"),
        skin: "panel-btn",
        onClose: () => this.afterClose(),
      });
      this.items = deps.items;
      this.store = deps.store;
      this.slot = 0;
      let body = this.body;
      this.attr = u("div", "eq-rich eq-lg-attr");
      this.desc = u("div", "eq-rich eq-lg-desc");
      this.equipFace = new FaceView("eq-lg-equip", this.items);
      this.matFace = new FaceView("eq-lg-mat", this.items);
      body.append(
        u("div", "eq-lg-top it-skin"),
        u("div", "eq-lg-mid it-skin"),
        u("span", "eq-lg-label eq-lg-label1", getTextContent("#当前装备") + "："),
        u("div", "eq-lg-slot eq-lg-slot1"),
        u("span", "eq-lg-label eq-lg-label2", getTextContent("#开封材料") + "："),
        u("div", "eq-lg-slot eq-lg-slot2"),
        this.equipFace.root,
        this.matFace.root,
        this.attr,
        this.desc,
        z("it-btn2 eq-lg-start", getTextContent("#开封"), "", () => this.onStart()),
      );
      this.store.onChange((F, G) => this.onStore(F, G));
    }
    afterClose() {
      this.slot = 0;
      this.items.tooltip.hide();
    }
    onStore(A, B) {
      if (A === "reset") {
        this.close();
      } else {
        if (A === "shenbingInfo" && B.op === NUMBERS.Legend) {
          this.show(B);
        } else {
          if (A === "shenbingResult" && B.op === NUMBERS.Legend) {
            this.close();
          }
        }
      }
    }
    show(A) {
      let store = this.items.store;
      this.slot = A.slot;
      this.open();
      let slot = store.slots.get(A.slot);
      this.equipFace.set(
        slot ? store.def(slot.id) : undefined,
        slot ? { ...slot, count: 1 } : null,
      );
      let mat = A.mats[0],
        G = mat ? store.def(mat.id) : undefined,
        count = mat ? store.countOf(mat.id) : 0;
      this.matFace.set(
        G,
        G ? { count: count, quality: 1, bind: false } : null,
        !!mat && count < mat.count,
      );
      if (mat && mat.id === VALUE_9657) {
        let textContent = A.kind === 1 ? getTextContent("#攻击") : "";
        r(
          this.attr,
          a(
            LABELS.yellow,
            getTextContent("#开封后增加属性") + "：<br>" + textContent + "+" + A.value,
          ),
        );
        r(
          this.desc,
          a(
            LABELS.green,
            getTextContent(
              "#上古神兵都将可以进行开封，开封后进阶为史诗神兵，从而施放神兵内强大的能量。",
            ),
          ),
        );
      } else {
        r(this.attr, "");
        r(this.desc, "");
      }
    }
    onStart() {
      this.store.shenbingStart(NUMBERS.Legend, this.slot);
    }
  };
export { a, E as b, L as c, HuyiView as d, LegendView as e };
