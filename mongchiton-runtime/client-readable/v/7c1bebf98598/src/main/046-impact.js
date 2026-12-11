import "./045-page-view.js";
import {
  i as NUMBERS74,
  j as NUMBERS75,
  l as NUMBERS77,
} from "../martial-arts/meridian-packets.js";
import {
  a as LABELS74,
  o as getTextContent4,
  p as LABELS78,
  r as LABELS79,
  s as a0P,
  t as buildCYellow,
  u as LABELS80,
} from "../martial-arts/progress-labels.js";
import { a as getWin } from "../settings/canvas-window.js";
import {
  c as getRoot2,
  d as a7q,
  e as buildText3,
  f as a7s,
  g as buildImg,
  h as getDragonImg,
  i as getWoundFrame,
  j as buildLine,
  k as getClaim2,
  l as buildIbtn,
  n as buildCheck,
  o as getTextContent15,
  p as a7C,
  q as getSrc3,
  r as getSlot,
} from "../ui-kit/drawer-controls.js";
import { a as LABELS114, e as afD, f as buildLine3 } from "../ui-kit/text-format.js";
import { C as akb, s as LABELS122, t as getSrc7 } from "../ui-kit/art-cache.js";
import { x as getSrc8 } from "../core/environment.js";
import { T4, x4 } from "./045-page-view.js";
var VALUE_95 = 9;
var Impact = class {
  constructor(record) {
    this.cx = record;
    this.node = null;
    this.cfg = null;
    this.st = null;
    this.luck = 1;
    this.useLuck = false;
    this.win = getWin(record.ui, {
      kind: "panel_btn",
      title: LABELS78.title,
      w: 291,
      h: 285,
      className: "mr-impact",
    });
    let body = this.win.body;
    this.bg = buildImg("ui.char.attribute.venation.point.impact.ui", 10, 2);
    this.labels = [
      buildText3(17, 11, "mr-c-white", LABELS78.node),
      buildText3(17, 35, "mr-c-white", LABELS78.gain),
      buildText3(17, 59, "mr-c-white", LABELS78.have),
    ];
    this.name = buildText3(154, 11, "mr-c-white");
    this.gain = buildText3(154, 35, "mr-c-white");
    this.have = buildText3(154, 59, "mr-c-white");
    this.tip = buildText3(17, 84, "mr-c-orange", "", 266);
    this.cost = buildText3(92, 135, "mr-c-white");
    this.odds = buildText3(92, 155, "mr-c-white");
    this.slot = getSlot();
    this.luckRow = getRoot2("div", "mr-layer");
    this.check = a7q(
      buildCheck(false, (useLuck) => {
        this.useLuck = useLuck;
        if (!useLuck) {
          a7C(this.menu, true);
        }
        this.render();
      }),
      73,
      185,
    );
    this.count = buildText3(176, 185, "mr-c-white");
    this.step = a7q(
      buildIbtn({ skin: "bottomButton" }, "Đổi số lượng", () =>
        a7C(this.menu, !this.menu.classList.contains("hidden")),
      ),
      192,
      185,
    );
    this.menu = a7q(getRoot2("div", "mr-luck-menu hidden"), 172, 202, 38, 78);
    akb(this.menu, "backGroud");
    let luckListElement = a7q(getRoot2("div", "mr-luck-list"), 3, 2, 34, 74);
    for (let index = 1; index <= VALUE_95; index++) {
      let root = getRoot2("button", "mr-luck-row t-label", String(index));
      root.type = "button";
      root.addEventListener("click", () => {
        root.blur();
        this.luck = index;
        a7C(this.menu, true);
        this.render();
      });
      luckListElement.appendChild(root);
    }
    this.menu.appendChild(luckListElement);
    this.luckRow.append(
      this.check,
      buildText3(94, 184, "mr-c-white", LABELS78.use),
      this.count,
      this.step,
      buildText3(216, 184, "mr-c-white", LABELS78.useUnit),
      this.menu,
    );
    this.itemRow = buildText3(77, 168, "mr-c-white");
    this.ok = getClaim2("secondButton", LABELS78.ok, () => this.confirm());
    a7q(this.ok, 0, 216);
    this.ok.classList.add("mr-center-x");
    body.append(
      this.bg,
      ...this.labels,
      this.name,
      this.gain,
      this.have,
      this.tip,
      this.cost,
      this.odds,
      this.slot.root,
      this.itemRow,
      this.ok,
      this.luckRow,
    );
  }
  open(cfg, al2, node) {
    this.cfg = cfg;
    this.st = al2;
    this.node = node;
    this.luck = 1;
    this.useLuck = false;
    this.check.dataset.on = "0";
    this.check.classList.remove("is-on");
    a7C(this.menu, true);
    this.win.open();
    this.render();
  }
  close() {
    this.win.close();
  }
  setState(state) {
    this.st = state;
    this.render();
  }
  render() {
    let node = this.node;
    if (!this.win.visible || !node || !this.cfg || !this.st) {
      return;
    }
    let chanLong = this.st.chanLong;
    this.bg.src = getSrc7(
      LABELS122.UI,
      chanLong
        ? "ui.attribute.venation.impact.zhenlong.ui"
        : "ui.char.attribute.venation.point.impact.ui",
    );
    let al3 = chanLong ? 9 : 11;
    [this.labels[0], this.name, this.labels[1], this.gain, this.labels[2], this.have].forEach(
      (item, index) => {
        item.style.top = al3 + 24 * (index >> 1) + "px";
      },
    );
    a7q(this.cost, chanLong ? 77 : 92, chanLong ? 148 : 135);
    a7q(this.odds, chanLong ? 77 : 92, chanLong ? 188 : 155);
    this.name.textContent = node.name;
    this.gain.textContent = getTextContent4(node.add);
    let zhenqi = this.cx.zhenqi;
    this.have.textContent = getTextContent15(zhenqi.now);
    this.tip.textContent = chanLong ? LABELS78.tipDragon : LABELS78.tip;
    a7s(this.cost, [
      [LABELS78.cost + ":\x20", "mr-c-white"],
      [getTextContent15(node.zhenqi), node.zhenqi > zhenqi.now ? "mr-c-red" : "mr-c-green"],
    ]);
    let luck = !chanLong && this.useLuck ? this.luck : 0,
      al6 = Math.floor(node.odds / 100) + luck * 5;
    this.odds.textContent = "" + LABELS78.odds + al6 + "%";
    a7C(this.luckRow, chanLong);
    a7C(this.itemRow, !chanLong);
    let al7 = this.cx.bag ? this.cx.bag() : null,
      al8 = (itemLuck) => (al7 && al7.store ? al7.store.countOf(itemLuck) : 0);
    if (chanLong) {
      let itemCount = node.itemCount,
        ala = al8(this.cfg.itemLuckDragon);
      a7C(this.slot.root, itemCount <= 0);
      if (itemCount > 0) {
        this.slot.set(this.cfg.items.get(this.cfg.itemLuckDragon), Math.min(ala, itemCount));
      }
      a7q(this.slot.root, 30, 165);
      this.slot.root.classList.toggle("mr-gray", ala < itemCount);
      if (itemCount > 0) {
        a7s(this.itemRow, [
          [LABELS78.item + "\x20", "mr-c-white"],
          [String(itemCount), itemCount > ala ? "mr-c-red" : "mr-c-green"],
        ]);
      } else {
        this.itemRow.textContent = LABELS78.item + "\x20" + LABELS78.itemNone;
      }
    } else {
      let alb = al8(this.cfg.itemLuck);
      a7C(this.slot.root, false);
      this.slot.set(this.cfg.items.get(this.cfg.itemLuck), alb);
      a7q(this.slot.root, 30, 155);
      this.slot.root.classList.toggle("mr-gray", alb === 0);
      this.count.textContent = String(this.luck);
      this.step.disabled = !this.useLuck;
    }
  }
  confirm() {
    if (!this.node) {
      return;
    }
    let luck = !this.st.chanLong && this.useLuck ? this.luck : 0;
    this.close();
    this.manualNode = this.node.id;
    this.cx.send.meridian(NUMBERS75.Activate, this.node.id, luck);
  }
  onResult() {
    this.manualNode = 0;
  }
};
var BreakPanel = class {
  constructor(record) {
    this.cx = record;
    this.busy = false;
    this.win = getWin(record.ui, {
      kind: "sceondPanel",
      title: LABELS79.title,
      w: 410,
      h: 495,
      className: "mr-break",
    });
    let body = this.win.body;
    body.appendChild(buildImg("ui.attribute.venation.breakthrough.ui", 6, 2));
    let buildLayer = (y, src, id, id2) => {
      let layerElement = a7q(getRoot2("div", "mr-layer"), 9, y, 392, 102);
      layerElement.appendChild(getDragonImg(src, 0, 0));
      for (let [arrowX, arrowY] of x4) {
        layerElement.appendChild(buildImg(id, arrowX, arrowY));
      }
      layerElement.appendChild(buildImg(id2, 340, 68));
      return layerElement;
    };
    this.addNow = buildText3(50, 122, "mr-c-white mr-lead-1", "", 340);
    this.addFull = buildText3(50, 301, "mr-c-white mr-lead-4", "", 340);
    let text = buildText3(50, 336, "mr-c-green", "", 340);
    a7s(text, [[LABELS79.skill, ""]]);
    this.slot = getSlot();
    a7q(this.slot.root, 16, 421);
    this.tips = buildText3(65, 406, "mr-lead-4", "", 285);
    this.ok = a7q(
      buildIbtn({ skin: "breakthroughBtn" }, LABELS79.title, () => this.confirm()),
      354,
      410,
    );
    let list = [
      buildLayer(
        183,
        getSrc8("/res/ui/venation_long2.jpg"),
        "ui.char.attribute.venation.zhenlong.ico.point",
        "ui.attribute.venation.zhenlongjing",
      ),
      buildText3(16, 286, "mr-c-orange", LABELS79.total),
      this.addFull,
      text,
      buildImg("ui.attribute.venation.longzhu", 14, 404),
      this.slot.root,
      this.tips,
      this.ok,
    ];
    for (let al6 of list) {
      al6.classList.add("mr-break-low");
    }
    body.append(
      buildLayer(
        4,
        getSrc8("/res/ui/venation_long.png"),
        "ui.char.attribute.venation.ico.point",
        "ui.attribute.venation.zhulongjing",
      ),
      buildText3(16, 106, "mr-c-orange", LABELS79.cur),
      this.addNow,
      buildText3(70, 160, "mr-c-green", LABELS79.keep),
      ...list,
    );
  }
  open(al1, al2) {
    this.busy = false;
    this.win.open();
    this.refresh(al1, al2);
  }
  close() {
    this.win.close();
  }
  refresh(al1, al2) {
    if (!this.win.visible || !al1 || !al2) {
      return;
    }
    if (al2.chanLong) {
      this.close();
      return;
    }
    a7s(this.addNow, [[a0P(al2.add), ""]]);
    let add = [0, 0, 0, 0, 0, 0, 0];
    for (let al4 of al1.branches[1]) {
      for (let node of al4.nodes) {
        T4(add, node.add);
      }
      if (al4.award) {
        T4(add, al4.award.add);
      }
    }
    a7s(this.addFull, [[a0P(add), ""]]);
    this.slot.set(al1.items.get(al1.itemLongChau));
    a7s(this.tips, buildCYellow(al1.breakLongChau, getTextContent15(al1.breakZhenqi), 100));
    this.ok.disabled = this.busy;
  }
  confirm() {
    if (!this.busy) {
      this.busy = true;
      this.ok.disabled = true;
      this.cx.send.meridian(NUMBERS75.Break, 0, 0);
    }
  }
  onResult(al1) {
    this.busy = false;
    this.ok.disabled = false;
    if (al1.status === NUMBERS74.OK) {
      this.close();
    }
  }
};
var QihaiPanel = class {
  constructor(record) {
    this.cx = record;
    this.branch = 0;
    this.busy = false;
    this.win = getWin(record.ui, {
      kind: "panel",
      title: LABELS80.title,
      w: 425,
      h: 219,
      className: "mr-qihai",
    });
    let body = this.win.body;
    this.up = buildText3(20, 8, "mr-t14", "", 400);
    this.zhufu = buildText3(167, 45, "mr-t14 mr-c-white", "", 200);
    this.down = buildText3(20, 90, "mr-t14", "", 390);
    this.ok = a7q(
      getClaim2("secondButton", LABELS80.ok, () => this.confirm()),
      0,
      150,
    );
    this.ok.classList.add("mr-center-x");
    body.append(
      getWoundFrame("box_transparence", 15, 5, 396, 70),
      getWoundFrame("box_transparence", 15, 80, 396, 65),
      this.up,
      this.zhufu,
      this.down,
      this.ok,
    );
  }
  open(al1, al2, branch) {
    this.branch = branch;
    this.busy = false;
    this.win.open();
    this.refresh(al1, al2);
  }
  close() {
    this.win.close();
  }
  refresh(al1, al2) {
    if (!this.win.visible || !al1 || !al2) {
      return;
    }
    let al3 = al1.qihai.find((item) => item.id === this.branch),
      al4 = al2.qihai[this.branch - 1];
    if (!al3 || !al4) {
      this.close();
      return;
    }
    let zhenqi = this.cx.zhenqi,
      al6 = this.cx.copper();
    a7s(this.up, [
      [LABELS80.cost + "\x0a" + LABELS80.copper, "mr-c-white"],
      [getTextContent15(al3.copper), al6 >= al3.copper ? "mr-c-green" : "mr-c-red"],
      ["               " + LABELS80.odds + al3.probShow / 100 + "%", "mr-c-white mr-qihai-odds"],
      ["\x0a" + LABELS80.zhenqi, "mr-c-white"],
      [getTextContent15(al3.zhenqi), zhenqi.now >= al3.zhenqi ? "mr-c-green" : "mr-c-red"],
    ]);
    this.zhufu.textContent = "" + LABELS80.zhufu + al4.zhufu + " / " + al3.maxZhufu;
    let list = [],
      list2 = [
        ["Tấn công", al3.atk],
        ["Phòng thủ", al3.def],
        ["Sinh lực", al3.hp],
        ["Bạo kích", al3.crit],
        ["Né tránh", al3.dodge],
      ];
    for (let [first, second] of list2) {
      if (second) {
        list.push(first + "\x20+" + second);
      }
    }
    a7s(this.down, [
      [LABELS80.add + "\x0a", "mr-c-white"],
      [list.join("\x20\x20"), "mr-c-green"],
    ]);
    this.ok.disabled = this.busy || al4.done;
  }
  confirm() {
    if (!this.busy) {
      this.busy = true;
      this.ok.disabled = true;
      this.cx.send.meridian(NUMBERS75.Qihai, this.branch, 0);
    }
  }
  onResult() {
    this.busy = false;
    this.ok.disabled = false;
  }
};
var LABELS21 = [
  "一级【乾】",
  "二级【兑】",
  "三级【离】",
  "四级【震】",
  "五级【巽】",
  "六级【坎】",
  "七级【艮】",
  "八级【坤】",
];
var VALUE_88 = 8;
var WuxuedanView = class {
  constructor(record) {
    this.cx = record;
    this.cfg = null;
    this.st = null;
    this.picked = null;
    this.win = getWin(record.ui, {
      kind: "panel",
      title: LABELS74["神奇丹田武学丹"],
      w: 425,
      h: 285,
      className: "mr-wuxuedan",
      onClose: () => record.sound && record.sound(false),
    });
    let body = this.win.body;
    this.levelName = buildText3(185, 10, "mr-c-white");
    this.skills = a7q(getRoot2("div", "mr-layer"), 27, 57);
    this.pill = getSlot();
    a7q(this.pill.root, 350, 165);
    this.learnBtn = a7q(
      getClaim2("secondButton", LABELS74["学习"], () => this.learn()),
      348,
      210,
    );
    let text = buildText3(15, 168, "mr-c-white mr-wrap", "", 320);
    buildLine3(
      text,
      afD(
        "<textformat leading='1'>" +
          LABELS74["DantianWuxueDanPanel#请在上述武学面板中选择"] +
          "</textformat>",
        LABELS114.WHITE,
      ),
      undefined,
      true,
    );
    let imgs = [];
    for (let index = 0; index < VALUE_88; index++) {
      imgs.push(buildImg("ui.tiem.slot", index * 48 + 25, 55));
    }
    this.advice = a7q(getRoot2("div", "mr-layer mr-wxd-advice"), 0, 250, 425, 107);
    let text2 = buildText3(20, 40, "mr-c-blue20");
    buildLine3(
      text2,
      afD(
        "<textformat leading='1'>" +
          LABELS74["DantianWuxuedanJianyiCanvas#丹田等级最高级为"] +
          "</textformat>",
        LABELS114.BLUE20,
      ),
    );
    let al6 = a7q(
      buildIbtn({ skin: "closeButton" }, "Đóng", () => a7C(this.advice, true)),
      404,
      2,
      19,
      18,
    );
    this.advice.append(
      getWoundFrame("backGroud", 0, 0, 425, 107),
      getWoundFrame("canvas1", 0, 0, 425, 107),
      buildText3(185, 20, "mr-c-yellow", LABELS74["使用建议"]),
      text2,
      al6,
    );
    body.append(
      buildText3(15, 10, "mr-c-yellow", LABELS74["您当前丹田修炼等级："]),
      this.levelName,
      buildText3(15, 30, "mr-c-yellow", LABELS74["当前等级下可以学习丹田武学："]),
      ...imgs,
      this.skills,
      buildText3(15, 100, "mr-c-yellow", LABELS74["神奇丹田武学丹："]),
      buildText3(15, 120, "mr-c-white", LABELS74["DantianWuxueDanPanel#可以让您在不"]),
      buildLine(10, 140, 405),
      buildText3(15, 148, "mr-c-yellow", LABELS74["操作步骤："]),
      text,
      buildImg("ui.tiem.slot", 350, 165),
      this.pill.root,
      this.learnBtn,
      this.advice,
    );
    this.watchBag();
  }
  get visible() {
    return this.win.visible;
  }
  toggle() {
    if (this.visible) {
      this.win.close();
      return;
    }
    this.win.open();
    if (this.cx.sound) {
      this.cx.sound(true);
    }
    this.render();
  }
  close() {
    this.win.close();
  }
  setConfig(config) {
    this.cfg = config;
    this.render();
  }
  setState(state) {
    this.st = state;
    this.render();
  }
  learn() {
    if (this.picked && !this.learnBtn.disabled) {
      this.cx.send.dantian(NUMBERS77.Learn, this.picked.id);
    }
  }
  watchBag() {
    let al1 = this.cx.bag ? this.cx.bag() : null;
    if (al1 && al1.onChange) {
      al1.onChange((al2) => {
        if ((al2 === "bag" || al2 === "defs") && this.visible) {
          this.paintPill();
        }
      });
    }
  }
  paintPill() {
    let id = this.cfg ? this.cfg.itemPill : 0,
      al2 = this.cx.bag ? this.cx.bag() : null,
      al3 = (al2 && al2.def ? al2.def(id) : null) || (this.cfg ? this.cfg.items.get(id) : null),
      al4 = al2 && al2.store ? al2.store.countOf(id) : 0;
    this.pill.set(al3 ? { id: id, name: al3.name, icon: al3.icon } : undefined, al4);
  }
  render() {
    let cfg = this.cfg,
      al2 = this.st;
    if (!cfg || !al2 || !this.visible) {
      return;
    }
    this.picked = null;
    this.learnBtn.disabled = true;
    let level = al2.level;
    this.levelName.textContent =
      LABELS74[LABELS21[Math.min(Math.max(level, 1), LABELS21.length) - 1]];
    a7C(this.advice, !(level > 0 && level !== LABELS21.length));
    let level2 = cfg.levels[level - 1],
      al5 =
        al2.open && al2.unlocked && level2
          ? Math.min(Math.max(level2.maxSkill, 0), VALUE_88, cfg.skills.length)
          : 0;
    this.skills.replaceChildren();
    let roots = [];
    for (let index = 0; index < al5; index++) {
      let skill = cfg.skills[index],
        disabled = (al2.learned & (1 << index)) !== 0,
        wxdSkillElement = a7q(getRoot2("button", "mr-wxd-skill"), index * 48, 0);
      wxdSkillElement.type = "button";
      wxdSkillElement.setAttribute("aria-label", skill.name);
      let src = getSrc3(skill.icon);
      if (src) {
        let root = getRoot2("img", "mr-wxd-icon" + (disabled ? "" : " mr-gray"));
        root.alt = "";
        root.draggable = false;
        root.src = src;
        wxdSkillElement.appendChild(root);
      }
      let root = getRoot2("span", "mr-wxd-select hidden");
      roots.push(root);
      wxdSkillElement.appendChild(root);
      if (this.cx.skillTip) {
        this.cx.skillTip(wxdSkillElement, () => ({
          skill: { id: skill.id, isDanTian: 1, level: 1, isLearn: disabled ? 1 : 0 },
        }));
      }
      wxdSkillElement.addEventListener("click", () => {
        wxdSkillElement.blur();
        roots.forEach((root2) => a7C(root2, root2 !== root));
        this.picked = skill;
        this.learnBtn.disabled = disabled;
      });
      this.skills.appendChild(wxdSkillElement);
    }
    this.paintPill();
  }
};
export { BreakPanel, Impact, QihaiPanel, WuxuedanView };
