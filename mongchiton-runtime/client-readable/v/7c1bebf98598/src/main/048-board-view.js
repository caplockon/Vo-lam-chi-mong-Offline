import "./047-title.js";
import { a as LABELS67, n as Qb, o as buildFace } from "../mounts/war-soul-window.js";
import { a as afw, b as afx, d as afz } from "../ui-kit/dom-helpers.js";
import { a as LABELS114, e as afD, f as buildLine3 } from "../ui-kit/text-format.js";
import { a as agO } from "../ui-kit/art-button.js";
import { h as getVeil, i as ajL } from "../ui-kit/alert-dialog.js";
import { i as ajU } from "../ui-kit/window-placement.js";
import { A as ak9, B as aka, s as LABELS122 } from "../ui-kit/art-cache.js";
var VALUE_272 = 27;
var VALUE_104 = 10;
var VALUE_702 = 70;
var VALUE_1008 = 100;
var NUMBERS20 = [40, 156, 272, 389, 515];
var VALUE_285 = 285;
var VALUE_650 = 650;
var VALUE_260 = 260;
var easing2 = "cubic-bezier(0.25, 0.46, 0.45, 0.94)";
var LJ = [
  null,
  LABELS114.HUISE,
  LABELS114.WHITE,
  LABELS114.BLUE,
  LABELS114.GREEN,
  "#da70d6",
  LABELS114.GOLD,
];
function IJ(al1) {
  return afD("<font color='" + LABELS114.WHITE + "\x27>" + al1 + "</font>");
}
function buildWin7(al1, al2, al3, textContent, al5) {
  let win = afw("div", "chp-win chp-" + al3 + " hidden " + al2),
    titlebarElement = afw("div", "chp-titlebar");
  titlebarElement.append(afw("span", "chp-title", textContent), afx("chp-close", "", "", al5));
  let body = afw("div", "chp-body");
  win.append(titlebarElement, body);
  al1.appendChild(win);
  return { win: win, body: body };
}
function Re(sign, first, value285) {
  sign.style.left = first + "px";
  sign.style.top = value285 + "px";
  return sign;
}
function buildBtn7(al1, label, al3) {
  let goButton = afx("chp-btn chp-" + al1, label, "", al3);
  aka(goButton, al1 === "second" ? "secondButton" : "smallButton", { fit: false });
  return goButton;
}
function Md(stone, list) {
  buildLine3(stone, { lines: [list], leading: 0 });
  return stone;
}
var BoardView = class {
  constructor(al1, hooks) {
    this.hooks = hooks;
    this.npcs = [];
    this.gems = [];
    this.nodes = new Map();
    this.clickNpc = 4;
    let { win, body } = buildWin7(al1, "chp-board", "panelbtn", LABELS67["战魂"], () =>
      this.close(),
    );
    this.win = win;
    this.body = body;
    for (let [first, second] of [
      [108, 58],
      [527, 67],
      [690, 67],
    ]) {
      let inputElement = Re(afw("div", "chp-input"), first, 398);
      inputElement.style.width = second + "px";
      body.appendChild(inputElement);
    }
    body.appendChild(Re(afw("div", "chp-board-bg"), 10, 2));
    let al5 = (alb, alc) => hooks.tip.attach(alb, "button", () => IJ(alc)),
      buildNew = (close, label, first, value285, alf) => {
        let goButton = Re(afx("chp-new", label, "", alf), first, value285);
        aka(goButton, close, { fit: false });
        body.appendChild(goButton);
        return goButton;
      };
    this.autoBtn = buildNew("yiJianZhanHunButton", LABELS67["一键战魂"], 380, 195, () =>
      hooks.onAuto(this.borrow),
    );
    al5(this.autoBtn, LABELS67["只有VIP玩家才可以使用，自动战魂"]);
    this.chieuBtn = buildNew("qiankunyizhiBtn", LABELS67["乾坤一掷战魂"], 240, 195, () =>
      hooks.onChieuHon(),
    );
    al5(
      this.chieuBtn,
      LABELS67["使用200元宝进行战魂抽取，可直接抽取紫色战魂，并有较大几率获稀有的橙色战魂"],
    );
    this.cardBtn = Re(
      buildBtn7("second", LABELS67["橙色战魂"], () => hooks.onCard()),
      170,
      220,
    );
    al5(this.cardBtn, LABELS67["只能使用橙魂卡获得战魂"]);
    body.appendChild(this.cardBtn);
    this.pickAllBtn = buildNew("yiJianShiQuZhanHunButton", LABELS67["一键拾取"], 523, 195, () =>
      hooks.onPick(-1),
    );
    al5(this.pickAllBtn, LABELS67["将灰色以上的所有战魂回收到包裹中"]);
    this.sellAllBtn = buildNew("yiJianMaiChuZhanHunButton", LABELS67["一键卖出"], 640, 195, () =>
      hooks.onSell(-1),
    );
    al5(this.sellAllBtn, LABELS67["卖出所有【厄运】"]);
    this.inlayBtn = Re(
      afx("chp-art", "", "", () => hooks.onInlay()),
      635,
      265,
    );
    ak9(this.inlayBtn, LABELS122.UI, { button: "ui.zhanhun.zhuangbeixiangqian.btn" });
    body.appendChild(this.inlayBtn);
    this.npcButtons = NUMBERS20.map((item, index) => {
      let inlayBtn = Re(
        afx("chp-art chp-npc" + (index > 0 ? " is-off" : ""), "", "", () => {
          if (!inlayBtn.classList.contains("is-off") && this.npcs[index]) {
            this.clickNpc = index;
            hooks.onNpc(this.npcs[index].id, this.borrow);
          }
        }),
        item,
        VALUE_285,
      );
      ak9(inlayBtn, LABELS122.UI, { button: "ui.zhanhun.npcbtn." + (index + 1) });
      hooks.tip.attach(inlayBtn, "near", () =>
        this.npcs[index]
          ? {
              lines: [
                [{ t: this.npcs[index].name, c: LABELS114.WHITE }],
                [{ t: LABELS67["所需费用"] + ":" + this.npcs[index].tip, c: LABELS114.YELLOW }],
              ],
              leading: 6,
            }
          : null,
      );
      body.appendChild(inlayBtn);
      return inlayBtn;
    });
    this.sign = Re(afw("div", "chp-sign"), 105, 265);
    body.appendChild(this.sign);
    this.point = Re(afw("div", "chp-ta"), 50, 400);
    body.appendChild(this.point);
    this.copper = Re(afw("div", "chp-ta"), 490, 400);
    body.appendChild(this.copper);
    this.stone = Re(afw("div", "chp-ta chp-stone"), 600, 400);
    Md(this.stone, [{ t: LABELS67["战魂宝石"] + "：", c: LABELS114.YELLOW }]);
    body.appendChild(this.stone);
    body.appendChild(
      Re(
        buildBtn7("second", LABELS67["兑换"], () => hooks.onExchange()),
        167,
        397,
      ),
    );
    this.check = Re(
      afx("chp-check", "", "", () => this.check.classList.toggle("is-on")),
      205,
      399,
    );
    body.appendChild(this.check);
    let borrowElement = Re(afw("div", "chp-borrow", LABELS67["借力用力"]), 225, 399);
    hooks.tip.attach(borrowElement, "near", () => ({
      lines: afD(
        "<font color='" +
          LABELS114.YELLOW +
          "\x27>" +
          LABELS67["选中后单击头像时将扣除道具不额外扣除铜币。借力用力时，不支持一键战魂使用"] +
          "</font>",
      ).lines,
      leading: 6,
    }));
    body.appendChild(borrowElement);
    body.appendChild(
      Re(
        buildBtn7("second", LABELS67["战魂规则"], () => hooks.onRules()),
        300,
        397,
      ),
    );
    body.appendChild(
      Re(
        buildBtn7("second", LABELS67["战魂兑换"], () => hooks.onShop()),
        380,
        397,
      ),
    );
    this.grid = afw("div", "chp-grid");
    body.appendChild(this.grid);
  }
  get visible() {
    return !this.win.classList.contains("hidden");
  }
  get borrow() {
    return this.check.classList.contains("is-on");
  }
  open() {
    afz(this.win, false);
    ajU(this.win);
  }
  close() {
    if (this.visible) {
      afz(this.win, true);
      this.grid.textContent = "";
      this.nodes.clear();
      this.hooks.gemTip.hide();
      if (this.hooks.onClose) {
        this.hooks.onClose();
      }
    }
  }
  setData(npcs, cost, point, need) {
    this.npcs = npcs;
    this.setNpcs(npcs);
    this.setGems(cost);
    this.setPoint(point);
    this.setCopper(need);
  }
  setNpcs(npcs) {
    npcs.forEach((npc, index) => {
      let npcButton = this.npcButtons[index];
      if (npcButton) {
        npcButton.classList.toggle("is-off", npc.state === 0);
        if (npc.state !== 0) {
          Re(this.sign, NUMBERS20[index] + 65, VALUE_285 - 20);
        }
      }
    });
  }
  setPoint(point) {
    Md(this.point, [{ t: LABELS67["当前积分"] + "：" + point, c: LABELS114.YELLOW }]);
  }
  setCopper(copper) {
    Md(this.copper, [{ t: LABELS67["游戏铜钱"] + "：" + copper, c: LABELS114.YELLOW }]);
  }
  setStone(stone) {
    Md(this.stone, [{ t: LABELS67["战魂宝石:"] + "\x20" + stone, c: LABELS114.YELLOW }]);
  }
  setGems(gems) {
    this.grid.textContent = "";
    this.nodes.clear();
    this.gems = gems.slice();
    this.gems.forEach((gem, index) => this.addCell(index, gem));
  }
  addCell(gemCount, gem) {
    let cellElement = Re(
        afw("div", "chp-cell"),
        VALUE_272 + (gemCount % 10) * VALUE_702,
        VALUE_104 + Math.floor(gemCount / 10) * VALUE_1008,
      ),
      node = Re(buildFace(gem, { old: true, lv: false }), 5, 3.5);
    this.hooks.gemTip.attach(node, "follow", () => Qb(gem, gem.price));
    let al5 = gem.quality === 1;
    node.addEventListener("click", () =>
      al5 ? this.hooks.onSell(gem.tid) : this.hooks.onPick(gem.tid),
    );
    agO(node);
    cellElement.appendChild(node);
    if (!al5) {
      cellElement.appendChild(
        Re(
          afx("chp-link", LABELS67["拾取"], "", () => this.hooks.onPick(gem.tid)),
          5,
          65,
        ),
      );
    }
    cellElement.appendChild(
      Re(
        afx("chp-link", LABELS67["卖出"], "", () => this.hooks.onSell(gem.tid)),
        al5 ? 20 : 35,
        65,
      ),
    );
    this.grid.appendChild(cellElement);
    this.nodes.set(gem.tid, cellElement);
  }
  addGem(gem, npcs) {
    this.addCell(this.gems.length, gem);
    this.gems.push(gem);
    let list = [
        { t: LABELS67["你获得了"] + "“", c: LABELS114.GREEN },
        { t: gem.name, c: LJ[gem.quality] || LABELS114.HUISE },
        { t: "\x20", c: LABELS114.YELLOW },
        { t: "”", c: LABELS114.GREEN },
      ],
      al4 = npcs.length - 1;
    for (; al4 >= 0 && npcs[al4].state !== 1;) {
      al4--;
    }
    if (al4 > this.clickNpc && this.npcs[al4]) {
      list.push({ t: "," + LABELS67["并遇到了"] + this.npcs[al4].name, c: LABELS114.GREEN });
    }
    this.setNpcs(npcs);
    this.popText(Md(afw("div", "chp-ta chp-pop"), list), NUMBERS20[this.clickNpc], VALUE_285, 60);
  }
  removeGems(list, al2) {
    list.forEach((item, index) => {
      let node = this.nodes.get(item.tid);
      if (!node) {
        return;
      }
      this.nodes.delete(item.tid);
      this.gems = this.gems.filter((gem) => gem.tid !== item.tid);
      let first = parseFloat(node.style.left) + 5,
        value285 = parseFloat(node.style.top) + 3.5,
        firstChild = node.firstChild;
      node.remove();
      this.hooks.gemTip.hide();
      firstChild.classList.add("chp-flying");
      Re(firstChild, first, value285);
      this.body.appendChild(firstChild);
      if (al2) {
        let element = firstChild.querySelector(".ch-name");
        if (element) {
          element.remove();
        }
        firstChild.animate(
          [
            { transform: "scale(1)", opacity: 1 },
            { transform: "scale(1.4)", opacity: 0 },
          ],
          { duration: 1500, easing: easing2, fill: "forwards" },
        ).onfinish = () => firstChild.remove();
        let sign = Md(afw("div", "chp-ta chp-pop chp-pop-sell"), [
          { t: "" + LABELS67["获得了"] + item.price + LABELS67["铜币"], c: LABELS114.YELLOW },
        ]);
        this.popText(sign, first - 12 - 20, value285 - 12 + 40, 70);
      } else {
        firstChild.animate(
          [
            { left: first + "px", top: value285 + "px" },
            { left: VALUE_650 + "px", top: VALUE_260 + "px" },
          ],
          { duration: 1500, delay: index * 100, easing: easing2, fill: "forwards" },
        ).onfinish = () => firstChild.remove();
      }
    });
    this.gems.forEach((gem, index) => {
      let node = this.nodes.get(gem.tid);
      if (node) {
        Re(
          node,
          VALUE_272 + (index % 10) * VALUE_702,
          VALUE_104 + Math.floor(index / 10) * VALUE_1008,
        );
      }
    });
  }
  popText(sign, first, value285, al4) {
    Re(sign, first, value285);
    this.body.appendChild(sign);
    sign.animate(
      [
        { transform: "translateY(0)", opacity: 1 },
        { transform: "translateY(-" + al4 + "px)", opacity: 0 },
      ],
      { duration: 2000, easing: easing2, fill: "forwards" },
    ).onfinish = () => sign.remove();
  }
};
var AskView2 = class {
  constructor(al1, sendChieuHon) {
    this.root = afw("div", "chp-ask hidden");
    let askTextElement = afw(
      "div",
      "chp-ask-text",
      LABELS67["使用乾坤一掷，需要消耗200元宝，是否继续？"],
    );
    this.check = afx("chp-ask-check", LABELS67["下次不弹出本提示"], "", () =>
      this.check.classList.toggle("is-on"),
    );
    let btn = buildBtn7("second", LABELS67["确定"], () => {
        sendChieuHon();
        this.hide();
      }),
      btn2 = buildBtn7("second", LABELS67["取消"], () => this.hide());
    btn.classList.add("chp-ask-ok");
    btn2.classList.add("chp-ask-cancel");
    this.root.append(
      afx("chp-ask-close", "", "", () => this.hide()),
      askTextElement,
      this.check,
      btn,
      btn2,
    );
    this.veil = getVeil(al1, this.root);
    ajL(() => this.visible);
  }
  get visible() {
    return !this.root.classList.contains("hidden");
  }
  get muted() {
    return this.check.classList.contains("is-on");
  }
  show() {
    afz(this.veil, false);
    afz(this.root, false);
  }
  hide() {
    afz(this.root, true);
    afz(this.veil, true);
  }
};
var RulesView = class {
  constructor(al1) {
    let { win, body } = buildWin7(al1, "chp-rules", "panel", LABELS67["战魂规则"], () =>
      afz(win, true),
    );
    this.win = win;
    let rulesTextElement = afw("div", "chp-rules-text");
    for (let [first, second] of [
      ["获取战魂", "点击战魂NPC后，会随机出现一个战魂在界面上方"],
      ["战魂分类", "战魂分为灰、白、蓝、绿、紫、橙6种，灰色为厄运最差，只能卖出，橙色为最好。"],
      [
        "战魂吞噬",
        "战魂也可以通过升级来获得更高的属性加成，升级方式是通过战魂的吞噬累积经验来完成",
      ],
    ]) {
      rulesTextElement.appendChild(afw("div", "chp-rules-head", LABELS67[first]));
      for (let textContent of LABELS67[second].split("<br>")) {
        rulesTextElement.appendChild(afw("div", "", textContent));
      }
      rulesTextElement.appendChild(afw("div", "chp-rules-gap"));
    }
    body.appendChild(rulesTextElement);
  }
  open() {
    afz(this.win, false);
    ajU(this.win);
  }
};
var ShopView = class {
  constructor(al1, hooks) {
    this.hooks = hooks;
    let { win, body } = buildWin7(al1, "chp-shop", "panel", LABELS67["战魂兑换"], () =>
      afz(win, true),
    );
    this.win = win;
    body.append(Re(afw("div", "chp-shop-box"), 10, 25), Re(afw("div", "chp-shop-line"), 12, 280));
    let tabsElement = Re(afw("div", "chp-tabs"), 10, 2);
    this.tabs = [LABELS67["兑换宝石"], LABELS67["兑换战魂"]].map((label, index) => {
      let tabElement = afx("chp-tab", label, "", () => {
        this.select(index);
        hooks.onTab(index);
      });
      tabsElement.appendChild(tabElement);
      return tabElement;
    });
    body.appendChild(tabsElement);
    this.baoshi = Re(afw("div", "chp-pane hidden"), 10, 22);
    let taElement = Re(afw("div", "chp-ta chp-notes"), 20, 292);
    for (let al8 of [
      "点击兑换按钮，则可将对应的战魂转换为战魂宝石",
      "战魂宝石可以兑换各种稀有战魂",
      "每个战魂可以兑换战魂宝石2颗",
    ]) {
      taElement.appendChild(afw("div", "", LABELS67[al8]));
    }
    this.count0 = Re(afw("div", "chp-ta chp-count"), 37, 267);
    this.count0.textContent = LABELS67["战魂宝石数量"] + "：";
    this.prev = Re(
      afx("chp-page chp-prev", "", "", () => hooks.onPage(this.page - 1)),
      240,
      267,
    );
    this.pageText = Re(afw("div", "chp-ta chp-count"), 295, 267);
    this.next = Re(
      afx("chp-page chp-next", "", "", () => hooks.onPage(this.page + 1)),
      340,
      267,
    );
    this.grid0 = afw("div", "chp-grid");
    this.baoshi.append(taElement, this.count0, this.prev, this.pageText, this.next, this.grid0);
    this.page = 1;
    this.zhanhun = Re(afw("div", "chp-pane hidden"), 10, 22);
    let taElement2 = Re(afw("div", "chp-ta chp-notes"), 20, 301);
    for (let al9 of [
      "点击兑换按钮，可以使用战魂宝石兑换对应的战魂。",
      "兑换战魂，需要2颗战魂宝石。",
    ]) {
      taElement2.appendChild(afw("div", "", LABELS67[al9]));
    }
    this.count1 = Re(afw("div", "chp-ta chp-count"), 267, 267);
    this.count1.textContent = LABELS67["战魂宝石数量"] + "：";
    this.grid1 = afw("div", "chp-grid");
    this.zhanhun.append(taElement2, this.count1, this.grid1);
    body.append(this.baoshi, this.zhanhun);
  }
  get visible() {
    return !this.win.classList.contains("hidden");
  }
  open() {
    afz(this.win, false);
    ajU(this.win);
    this.tabs[0].click();
  }
  select(al1) {
    this.tabs.forEach((tab, index) => tab.classList.toggle("is-down", al1 === index));
    afz(this.baoshi, al1 !== 0);
    afz(this.zhanhun, al1 !== 1);
  }
  setList(al1, al2, al3, page, al5) {
    let al6 = al1 === 0,
      grid0 = al6 ? this.grid0 : this.grid1;
    grid0.textContent = "";
    al2.forEach((holeGem, index) => {
      let sign = afw("div", "chp-cell");
      if (al6) {
        Re(sign, 18 + (index % 6) * 100, 13 + Math.floor(index / 6) * 120);
      } else {
        Re(sign, 53 + (index % 5) * 110, 13 + Math.floor(index / 5) * 120);
      }
      let alb = Re(buildFace(holeGem, { old: true }), 5, 3.5);
      this.hooks.gemTip.attach(alb, "follow", () => Qb(holeGem, holeGem.price));
      sign.appendChild(alb);
      if (al6) {
        sign.appendChild(Re(afw("div", "chp-ta chp-one", "1"), 35, 70));
        sign.appendChild(
          Re(
            buildBtn7("small", LABELS67["兑换"], () =>
              this.hooks.onToStone(holeGem.id, holeGem.count),
            ),
            20,
            95,
          ),
        );
      } else {
        sign.appendChild(
          Re(
            buildBtn7("small", LABELS67["兑换"], () => this.hooks.onToGem(holeGem.id)),
            20,
            85,
          ),
        );
      }
      grid0.appendChild(sign);
    });
    (al6 ? this.count0 : this.count1).textContent = LABELS67["战魂宝石数量："] + al3;
    if (al6) {
      let al8 = al5 === 0 ? 1 : al5;
      this.page = page;
      this.pageText.textContent = page + "/" + al8;
      this.prev.disabled = page === 1;
      this.next.disabled = page === al8;
    }
  }
};
export { AskView2, BoardView, RulesView, ShopView, buildWin7 };
