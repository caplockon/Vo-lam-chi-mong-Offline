import "./005-effects.js";
import {
  a as LABELS106,
  e as VALUE_195,
  f as MODE_2,
  h as acy,
  m as VALUE_017,
  n as VALUE_198,
  o as VALUE_2102,
  p as VALUE_369,
  r as acI,
} from "../character/skill-tree.js";
import { a as LABELS114, c as afC, e as afD } from "../ui-kit/text-format.js";
import { i as ajU, s as buildMwBack } from "../ui-kit/window-placement.js";
import { getPanel, getSrc9 } from "./005-effects.js";
var XinfaView = class {
  constructor(al1, model, actions) {
    this.model = model;
    this.actions = actions;
    this.open = false;
    this.selectedId = 0;
    this.menuOpen = false;
    this.listKey = "";
    this.panel = getPanel("div", "skill-xinfa hidden");
    al1.append(this.panel);
  }
  list() {
    let list = [];
    for (let al2 of this.model.known.values()) {
      if (al2.def.mode === MODE_2 && al2.def.tab >= 1 && al2.def.tab <= 4 && al2.def.id <= 600000) {
        list.push(al2);
      }
    }
    list.sort((left, right) => left.def.id - right.def.id);
    return list;
  }
  toggle() {
    if (this.open && buildMwBack(this.panel)) {
      ajU(this.panel);
      return;
    }
    this.setOpen(!this.open);
  }
  setOpen(open) {
    let al2 = open !== this.open;
    this.open = open;
    this.menuOpen = false;
    this.panel.classList.toggle("hidden", !open);
    this.actions.hideTip();
    if (open) {
      ajU(this.panel);
      let al3 = this.list(),
        al4 = al3.find((item) => item.def.id === this.model.mental);
      this.selectedId = al4 ? al4.def.id : al3.length > 0 ? al3[0].def.id : 0;
      this.listKey = getListKey(al3);
      this.render();
    }
    if (al2 && this.actions.sound) {
      this.actions.sound(open);
    }
  }
  refresh(al1 = false) {
    if (!this.open) {
      return;
    }
    let al2 = this.list(),
      listKey = getListKey(al2);
    if (al1 || listKey !== this.listKey) {
      this.listKey = listKey;
      this.selectedId = al2.length > 0 ? al2[0].def.id : 0;
    }
    this.render();
  }
  levelText(al1) {
    let al2 = (this.model.append && this.model.append.get(al1.def.id)) || 0;
    return al2 > 0 ? al1.level + "+" + al2 : String(al1.level);
  }
  render() {
    let panel = this.panel;
    panel.replaceChildren();
    let al2 = this.list(),
      al3 = al2.find((item) => item.def.id === this.selectedId) || null,
      panel2 = getPanel("div", "skill-xinfa-title skill-frame", LABELS106["心法修炼"]),
      panel3 = getPanel("button", "skill-panel-close skill-xinfa-close");
    panel3.type = "button";
    panel3.setAttribute("aria-label", "Đóng");
    panel3.addEventListener("click", () => this.setOpen(false));
    let panel4 = getPanel("div", "skill-xinfa-body skill-frame");
    panel4.append(getPanel("div", "skill-xinfa-bg"));
    let panel5 = getPanel("div", "skill-xinfa-text skill-xinfa-intro");
    acI(
      panel5,
      afD(
        "<textformat leading='6'><font color='" +
          LABELS114.GREEN +
          "\x27>" +
          LABELS106["打坐时您不但可以获得经验与真气收益，还可以选择修炼一种心法，增加熟练度"] +
          "</font></textformat>",
        LABELS114.GREEN,
      ),
      true,
    );
    let panel6 = getPanel("div", "skill-xinfa-text skill-xinfa-pick");
    acI(
      panel6,
      afD(
        "<textformat leading='6'>" + LABELS106["XinfaPanel#请在本处选择一种心法"] + "</textformat>",
        LABELS114.WHITE,
      ),
    );
    let panel7 = getPanel("div", "skill-xinfa-text skill-xinfa-note");
    acI(
      panel7,
      afD(
        "<textformat leading='6'><font color='" +
          LABELS114.ORANGE +
          "\x27>" +
          LABELS106["温馨提示"] +
          "：<br></font>" +
          LABELS106["当"] +
          "<font color='" +
          LABELS114.BLUE +
          "'><u>" +
          LABELS106["XinfaPanel#武功或心法的熟练度"] +
          "</textformat>",
        LABELS114.WHITE,
      ),
      true,
    );
    panel4.append(panel5, panel6, panel7);
    this.bindNoteTip(panel4, panel7);
    if (al3) {
      let panel = getPanel("div", "skill-xinfa-face"),
        panel2 = getPanel("img", "skill-node-icon");
      panel2.alt = "";
      panel2.draggable = false;
      panel2.src = getSrc9(al3.def.icon);
      panel.append(panel2, getPanel("span", "skill-lv", this.levelText(al3)));
      panel.addEventListener("mouseenter", (event) => this.actions.tip(al3.def, al3, panel, event));
      panel.addEventListener("mousemove", (event) => this.actions.moveTip(event));
      panel.addEventListener("mouseleave", () => this.actions.hideTip());
      let panel3 = getPanel("div", "skill-xinfa-text skill-xinfa-name");
      panel3.append(getPanel("div", "skill-xinfa-line", al3.def.name));
      let panel5 = getPanel(
        "div",
        "skill-xinfa-line skill-xinfa-level",
        "       " + LABELS106["当前层数"] + "：" + al3.level,
      );
      panel3.append(panel5);
      panel4.append(panel, panel3);
    }
    let panel8 = getPanel("button", "skill-xinfa-drop");
    panel8.type = "button";
    panel8.setAttribute("aria-label", afC(LABELS106["XinfaPanel#心法层数"], [""]).trim());
    panel8.addEventListener("click", () => {
      this.menuOpen = !this.menuOpen;
      this.render();
    });
    panel4.append(panel8);
    let panel9 = getPanel("div", "skill-xinfa-menu skill-frame" + (this.menuOpen ? "" : " hidden")),
      panel10 = getPanel("div", "skill-xinfa-list");
    for (let alj of al2) {
      let panel = getPanel("div", "skill-xinfa-item"),
        panel2 = getPanel("img", "skill-node-icon");
      panel2.alt = "";
      panel2.draggable = false;
      panel2.src = getSrc9(alj.def.icon);
      panel.dataset.skill = String(alj.def.id);
      panel.append(panel2, getPanel("span", "skill-lv", this.levelText(alj)));
      panel.addEventListener("click", () => {
        this.selectedId = alj.def.id;
        this.menuOpen = false;
        this.render();
      });
      panel.addEventListener("mouseenter", (event) => this.actions.tip(alj.def, alj, panel, event));
      panel.addEventListener("mousemove", (event) => this.actions.moveTip(event));
      panel.addEventListener("mouseleave", () => this.actions.hideTip());
      panel10.append(panel);
    }
    panel9.append(panel10);
    panel4.append(panel9);
    let panel11 = getPanel(
      "button",
      "skill-xinfa-btn skill-xinfa-ok skill-frame",
      LABELS106["确定"],
    );
    panel11.type = "button";
    panel11.disabled = !al3;
    panel11.addEventListener("click", () => {
      if (al3) {
        this.actions.pick(al3.def.id);
      }
      this.setOpen(false);
    });
    let panel12 = getPanel(
      "button",
      "skill-xinfa-btn skill-xinfa-cancel skill-frame",
      LABELS106["取消"],
    );
    panel12.type = "button";
    panel12.addEventListener("click", () => this.setOpen(false));
    panel4.append(panel11, panel12);
    panel.append(panel2, panel3, panel4);
  }
  bindNoteTip(panel, panel2) {
    let panel3 = getPanel("div", "skill-xinfa-tip skill-frame hidden"),
      panel4 = getPanel("div", "skill-xinfa-text skill-xinfa-tiptext");
    acI(
      panel4,
      afD(
        "<textformat leading=''><font color='" +
          LABELS114.YELLOW +
          "\x27>" +
          LABELS106["XinfaPanel#武功层数信息"] +
          "<br></font><font color='" +
          LABELS114.GREEN +
          "\x27>" +
          LABELS106["XinfaPanel#武功熟练度信息"] +
          "<br></font><font color='" +
          LABELS114.ORANGE +
          "\x27>" +
          LABELS106["XinfaPanel#武功熟练度信息2"] +
          "</font></textformat>",
        LABELS114.WHITE,
      ),
    );
    panel3.append(panel4);
    panel.append(panel3);
    let al5 = (event) => {
        let rect = panel.getBoundingClientRect(),
          al9 = rect.width > 0 ? panel.offsetWidth / rect.width : 1,
          ala = rect.height > 0 ? panel.offsetHeight / rect.height : 1,
          alb = (event.clientX - rect.left) * al9 + 15,
          alc = (event.clientY - rect.top) * ala + 15;
        panel3.style.left = Math.round(alb) + "px";
        panel3.style.top = Math.round(alc) + "px";
        let clientWidth = document.documentElement.clientWidth || window.innerWidth,
          clientHeight = document.documentElement.clientHeight || window.innerHeight,
          rect2 = panel3.getBoundingClientRect();
        if (rect2.right > clientWidth - 4) {
          alb -= (rect2.right - (clientWidth - 4)) * al9;
        }
        if (rect2.bottom > clientHeight - 4) {
          alc -= (rect2.bottom - (clientHeight - 4)) * ala;
        }
        alb += Math.max(0, 4 - (rect.left + alb / al9)) * al9;
        alc += Math.max(0, 4 - (rect.top + alc / ala)) * ala;
        panel3.style.left = Math.round(alb) + "px";
        panel3.style.top = Math.round(alc) + "px";
      },
      al6 = (event) => {
        let al8 = p9(panel2, event.clientX, event.clientY);
        if (al8 >= -1 && al8 <= VALUE_85 - 1) {
          panel3.classList.remove("hidden");
          al5(event);
        } else {
          panel3.classList.add("hidden");
        }
      };
    panel2.addEventListener("mouseover", al6);
    panel2.addEventListener("mousemove", al6);
    panel2.addEventListener("mouseleave", () => panel3.classList.add("hidden"));
  }
};
var VALUE_85 = 8;
function p9(panel, clientX, clientY) {
  let treeWalker = document.createTreeWalker(panel, NodeFilter.SHOW_TEXT),
    range = document.createRange(),
    al6 = 0;
  for (let al7 = treeWalker.nextNode(); al7 !== null; al7 = treeWalker.nextNode()) {
    let count = al7.nodeValue ? al7.nodeValue.length : 0;
    for (let index = 0; index < count; index++) {
      range.setStart(al7, index);
      range.setEnd(al7, index + 1);
      for (let ala of Array.from(range.getClientRects())) {
        if (
          clientX >= ala.left &&
          clientX < ala.right &&
          clientY >= ala.top &&
          clientY < ala.bottom
        ) {
          return al6;
        }
      }
      al6++;
    }
  }
  return -1;
}
function getListKey(al1) {
  return al1.map((item) => item.def.id).join(",");
}
var VALUE_400 = 400;
var VALUE_300 = 300;
var VALUE_500 = 500;
var VALUE_800 = 800;
var VALUE_2500 = 2500;
var k9 = {
  [VALUE_017]: LABELS106["Fight_proxy#目标不存在"],
  [VALUE_198]: LABELS106["Fight_proxy#攻击无效"],
  [VALUE_2102]: LABELS106["Fight_proxy#技能冷却中"],
  [VALUE_369]: LABELS106["Fight_proxy#内力值不足"],
  5: LABELS106["Fight_proxy#生命值不足"],
  6: LABELS106["Fight_proxy#体力值不足"],
  7: LABELS106["Fight_proxy#公共冷却中"],
};
var text = LABELS106["该技能处于冷却时间内"];
var y9 = LABELS106["Fight_proxy#该技能处于冷却时间内"];
var needTarget = LABELS106["该技能需要目标才能释放"];
var text2 = LABELS106["很抱歉，对方距离您过远"];
var text3 = LABELS106["跳跃中不能行走和远距离使用技能"];
var text4 = LABELS106["Fight_HitCharCommand#目标已死亡"];
var text5 = "Đang Tự Đánh, không thể PK người chơi";
var text6 = LABELS106["该道具处于冷却时间内"];
var C9 = {
  50002: { code: "KeyX" },
  50003: { code: "Space" },
  50004: { code: "KeyW" },
  50006: { code: "KeyZ" },
  50007: { code: "KeyZ", ctrl: true },
};
var ID_50001 = 50001;
function j8(def) {
  return !!def && def.skillType === 2 && (def.mode === VALUE_195 || acy(def));
}
function S9(code, ctrl) {
  if (typeof KeyboardEvent == "function" && typeof window.dispatchEvent == "function") {
    window.dispatchEvent(
      new KeyboardEvent("keydown", { code: code, ctrlKey: !!ctrl, bubbles: true }),
    );
  }
}
function a1(al1) {
  return al1 > 0 ? "eid" + al1 : "";
}
export {
  C9,
  ID_50001,
  S9,
  VALUE_2500,
  VALUE_300,
  VALUE_400,
  VALUE_500,
  VALUE_800,
  XinfaView,
  a1,
  j8,
  k9,
  needTarget,
  text,
  text2,
  text3,
  text4,
  text5,
  text6,
  y9,
};
