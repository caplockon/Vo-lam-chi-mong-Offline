import "./078-build-abs.js";
import {
  A as a20,
  B as a21,
  C as LABELS83,
  E as a24,
  a as LABELS85,
  p as a2H,
  u as a2M,
  v as a2N,
  w as getTextContent8,
  x as a2P,
  y as a2Q,
  z as getTextContent9,
} from "../quests/assassin-quest.js";
import { c as a3W, d as getOk, e as a3Y, g as a40 } from "../ui-kit/money-icon.js";
import { b as a44, c as a45 } from "../shops/mall-store.js";
import { a as Win3 } from "../rewards/daily-window-frame.js";
import {
  a as abH,
  b as abI,
  c as buildAbs5,
  f as abL,
  h as buildItem,
} from "../ui-kit/activity-item-slot.js";
import { c as LABELS109 } from "../rewards/welfare-art.js";
import { d as agN } from "../ui-kit/item-tooltip-bindings.js";
import { a as aif } from "../ui-kit/title-tooltip.js";
import { h as aiC, i as aiD } from "../core/hotkeys-and-open-events.js";
import { v as ak7 } from "../ui-kit/window-placement.js";
import {
  NUMBERS27,
  VALUE_20303,
  VALUE_32767,
  VALUE_511,
  VALUE_592,
  buildAbs13,
  getAcceptBtn,
} from "./078-build-abs.js";
var WinView = class {
  constructor(root, env, record) {
    this.root = root;
    this.env = env;
    this.on = record;
    this.wins = {};
    this.picked = 0;
    this.avengeItems = [];
    this.bank = {
      rows: [],
      silver: 0,
      page: 1,
      perPage: NUMBERS27[NUMBERS27.length - 1],
      far: false,
    };
    this.intro = null;
    this.buy = null;
  }
  win(al1, al2, al3) {
    let win = this.wins[al1];
    if (!win) {
      let al5 = al2.silent ? () => {} : (al6) => this.on.sound(al6);
      win = new Win3(this.root, {
        className: "cs-win cs-" + al1 + (al2.noClose ? " cs-noclose" : ""),
        title: al2.title,
        width: al2.width,
        height: al2.height,
        canvasSkin: LABELS109.canvasBtn,
        onOpen: () => al5(true),
        onClose: () => al5(false),
      });
      al3(win);
      this.wins[al1] = win;
    }
    return win;
  }
  isOpen(al1) {
    return !!this.wins[al1] && this.wins[al1].visible;
  }
  close(al1) {
    if (this.wins[al1]) {
      this.wins[al1].close();
    }
  }
  closeAll() {
    for (let key of Object.keys(this.wins)) {
      this.wins[key].close();
    }
    this.closeBuy();
  }
  crossDenied(al1) {
    return this.isOpen(al1)
      ? false
      : al1 === "order" || al1 === "reward"
        ? aiC()
          ? (this.on.notice(LABELS85["暂无数据"]), true)
          : false
        : aiD();
  }
  showOrder(record) {
    if (this.crossDenied("order")) {
      return;
    }
    let al2 = this.win(
        "order",
        { title: LABELS85["刺杀密令"], width: 250, height: 330, noClose: true },
        (al4) => {
          let canvas = al4.canvas;
          canvas.append(abI(abL(abH("div", "dl-abs dl-box"), "box_transparence"), 10, 2, 230, 80));
          canvas.append(abI(abL(abH("div", "dl-abs dl-box"), LABELS109.box), 10, 81, 230, 143));
          let absElement = abI(abH("div", "dl-abs dl-wrap dl-green cs-lead10"), 17, 5, 225);
          absElement.append(
            abH("div", "", LABELS85["别说大姐不帮你，要看你敢不敢去！"]),
            abH("div", "", LABELS85["拿人钱财替人消灾，你帮我杀了..."]),
          );
          al4.orderBody = abI(abH("div", "dl-abs cs-lead10 cs-order-body"), 17, 90);
          let acceptBtn = getAcceptBtn(
            "cs-order-refresh",
            LABELS85["五元宝刷新目标"],
            17,
            233,
            () => this.on.refreshTarget(),
          );
          aif(acceptBtn, LABELS85["玩家消耗5元宝可以刷新刺杀信息。"]);
          let acceptBtn2 = getAcceptBtn("cs-order-cancel", a2H.CANCEL, 17, 263, () =>
            this.on.cancelTask(),
          );
          canvas.append(
            absElement,
            al4.orderBody,
            acceptBtn,
            acceptBtn2,
            getAcceptBtn("cs-order-exit", LABELS85["退出"], 185, 233, () => al4.close()),
          );
        },
      ),
      al3 = a2M(record).map((item) => {
        let orderRowElement = abH("div", "cs-order-row");
        orderRowElement.append(
          abH("span", "dl-blue", item.label),
          abH("span", "dl-white", item.value),
        );
        return orderRowElement;
      });
    al2.orderBody.replaceChildren(...al3);
    al2.open();
  }
  showExplain(al1, record = null) {
    let al3 = this.win(
      "explain",
      { title: LABELS85["刺杀说明"], width: 290, height: 400, silent: true },
      (npcId) => {
        let absElement = abI(abH("div", "dl-abs dl-white dl-lead6 cs-explain-text"), 15, 10);
        absElement.append(...a2P().map((textContent) => abH("div", "", textContent)));
        npcId.clueBox = abI(abH("div", "dl-abs dl-yellow dl-lead6 cs-explain-clues"), 15, 300);
        npcId.acceptBtn = getAcceptBtn("cs-explain-accept", LABELS85["领取任务"], 104, 334, () =>
          this.accept(npcId),
        );
        npcId.canvas.append(absElement, npcId.clueBox, npcId.acceptBtn);
      },
    );
    al3.acceptBtn.classList.toggle("hidden", !al1);
    let al4 = record ? record.clues.map((clue) => abH("div", "", a2N(clue.kind, clue.text))) : [];
    al3.clueBox.replaceChildren(...al4);
    al3.open();
  }
  accept(npcId) {
    if (this.env.sceneId() === VALUE_20303) {
      this.on.notice(a2Q);
      return;
    }
    npcId.close();
    if (this.isOpen("intro")) {
      this.close("intro");
    }
    this.on.goNpc();
  }
  showIntro(intro, cisha) {
    let al3 = this.win(
      "intro",
      { title: LABELS85["刺杀说明"], width: 360, height: 430 },
      (npcId) => {
        npcId.body = abI(abH("div", "dl-abs dl-lead6 cs-intro-body"), 15, 10, 330);
        npcId.canvas.append(
          npcId.body,
          getAcceptBtn("cs-intro-accept", LABELS85["领取任务"], 20, 364, () => this.accept(npcId)),
          getAcceptBtn("cs-intro-bank", LABELS85["地下钱庄"], 135, 364, () => this.on.openBank()),
          getAcceptBtn("cs-intro-guide", LABELS83.GUIDE, 255, 364, () => this.showExplain(true)),
        );
      },
    );
    this.intro = { intro: intro, st: cisha };
    this.env.askDefs([intro.silverItem]);
    this.renderIntro();
    al3.open();
  }
  renderIntro() {
    let intro = this.wins.intro;
    if (!intro || !this.intro) {
      return;
    }
    let al2 = a24(this.intro.intro, this.intro.st),
      al3 = (className, al9) => abH("div", className, al9),
      al4 = this.env.itemDef(al2.prize.item),
      item = buildItem({
        id: al2.prize.item,
        count: al2.prize.count,
        name: al4 ? al4.name : String(al2.prize.item),
        icon: al4 ? al4.icon : 0,
      });
    item.classList.add("cs-intro-item");
    let introPrizeElement = abH("div", "cs-intro-prize"),
      introPrizeTextElement = abH("div", "cs-intro-prize-text");
    introPrizeTextElement.append(...al2.prizeLines.map((prizeLine) => al3("dl-white", prizeLine)));
    introPrizeElement.append(item, introPrizeTextElement);
    intro.body.replaceChildren(
      al3("dl-green", al2.lead),
      al3("dl-yellow cs-intro-head", LABELS83.COND),
      ...al2.cond.map((item) => al3("dl-white", item)),
      ...(al2.noLeft ? [al3("dl-red", al2.noLeft)] : []),
      al3("dl-yellow cs-intro-head", LABELS83.PLACE),
      al3("dl-white", al2.where),
      al3("dl-yellow cs-intro-head", LABELS83.PRIZE),
      introPrizeElement,
    );
  }
  closeIntroIfOpen() {
    return this.isOpen("intro") ? (this.close("intro"), true) : false;
  }
  toggleExplain(al1, record = null) {
    return this.isOpen("explain")
      ? (this.close("explain"), false)
      : (this.showExplain(al1, record), true);
  }
  showReward(amount) {
    if (this.crossDenied("reward")) {
      return;
    }
    let al2 = this.win(
      "reward",
      { title: LABELS85["刺杀成功"], width: 350, height: 200, noClose: true },
      (al3) => {
        al3.rewardText = abI(abH("div", "dl-abs dl-wrap dl-white dl-lead6"), 15, 25, 317);
        let abs = buildAbs5(
            "dl-yellow dl-lead6",
            LABELS85["碎银子：可以在地下钱庄兑换相应数额的金票"],
            15,
            85,
          ),
          acceptBtn = getAcceptBtn(
            "cs-reward-claim",
            LABELS85["确定领取"],
            Math.round(291 / 2),
            Math.round(179 / 2) + 48,
            () => {
              al3.close();
              this.on.claim();
            },
          );
        al3.canvas.append(al3.rewardText, abs, acceptBtn);
      },
    );
    al2.rewardText.textContent = getTextContent8(amount);
    al2.open();
  }
  showAvenge(avengeItems) {
    if (avengeItems.length > 0 && this.crossDenied("avenge")) {
      return;
    }
    let al2 = this.win(
      "avenge",
      { title: LABELS85["复仇成功"], width: 325, height: 270, noClose: true },
      (al3) => {
        let absElement = abI(abH("div", "dl-abs dl-wrap dl-green dl-lead6"), 15, 10, 300);
        absElement.textContent =
          LABELS85["手刃仇人，复仇成功的玩家，可以在以下道具中任选一样，作为你的奖励。"];
        al3.grid = abI(abH("div", "dl-abs cs-avenge-grid"), 25, 70);
        let acceptBtn = getAcceptBtn("cs-avenge-take", LABELS85["领取"], 45, 205, () => {
            if (this.picked !== 0) {
              let picked = this.picked;
              al3.close();
              this.on.avenge(picked);
            }
          }),
          acceptBtn2 = getAcceptBtn("cs-avenge-refresh", LABELS85["1元宝刷新"], 200, 205, () =>
            this.on.refreshAvenge(),
          );
        aif(acceptBtn2, LABELS85["点击后元宝刷新后，将扣除元宝，同时刷新复仇奖励"]);
        al3.canvas.append(absElement, al3.grid, acceptBtn, acceptBtn2);
      },
    );
    if (avengeItems.length === 0) {
      al2.close();
      return;
    }
    this.picked = avengeItems[0].id;
    this.avengeItems = avengeItems;
    this.env.askDefs(avengeItems.map((avengeItem) => avengeItem.item));
    this.renderAvenge();
    al2.open();
  }
  renderAvenge() {
    let avenge = this.wins.avenge,
      avengeItems = this.avengeItems;
    if (!avenge || avengeItems.length === 0) {
      return;
    }
    let al3 = avengeItems.map((avengeItem, index) => {
      let al6 = this.env.itemDef(avengeItem.item),
        luck = buildItem({
          id: avengeItem.item,
          count: avengeItem.count,
          name: al6 ? al6.name : String(avengeItem.item),
          icon: al6 ? al6.icon : 0,
        });
      luck.classList.add("dl-abs", "cs-avenge-item");
      luck.dataset.row = String(avengeItem.id);
      abI(luck, (index % VALUE_511) * VALUE_592, Math.floor(index / VALUE_511) * VALUE_592);
      luck.classList.toggle("is-picked", avengeItem.id === this.picked);
      luck.addEventListener("click", () => {
        this.picked = avengeItem.id;
        for (let al8 of al3) {
          al8.classList.toggle("is-picked", al8 === luck);
        }
      });
      return luck;
    });
    avenge.grid.replaceChildren(...al3);
  }
  onDefs() {
    if (this.isOpen("intro")) {
      this.renderIntro();
    }
    if (this.isOpen("bank")) {
      this.renderBank();
    }
    if (this.isOpen("avenge")) {
      this.renderAvenge();
    }
  }
  showBank(record) {
    if (this.crossDenied("bank")) {
      return;
    }
    let flag = !this.isOpen("bank"),
      al3 = this.win("bank", { title: LABELS85["地下钱庄"], width: 640, height: 469 }, (al4) =>
        this.buildBank(al4),
      );
    this.bank.rows = record.rows;
    this.bank.silver = record.silver;
    this.bank.far = !!record.far;
    this.env.askDefs(record.rows.map((row) => row.item));
    if (flag) {
      this.bank.perPage = NUMBERS27[NUMBERS27.length - 1];
      a3Y(al3.drop, true);
    }
    this.bank.page = 1;
    this.renderBank();
    al3.open();
    if (this.buy && this.buy.offer) {
      this.buy.silver = record.silver;
      this.refreshBuy();
    }
  }
  buildBank(al1) {
    let canvas = al1.canvas;
    canvas.append(
      buildAbs5("dl-red cs-bank-note", LABELS85["兑换的物品有时间期限，请注意尽早使用。"], 375, 6),
    );
    let tabsElement = abH("div", "mall-tabs");
    tabsElement.append(getOk("mall-tab is-down", LABELS85["常用类"], () => {}));
    let boxElement = abH("div", "mall-box mall-skin");
    al1.list = abH("div", "mall-list cs-bank-list");
    boxElement.append(al1.list);
    let pagerElement = abH("div", "mall-pager");
    pagerElement.append(a3W(abH("span", "mall-label", LABELS85["每页显示"]), 0, 2));
    pagerElement.append(a3W(abH("div", "mall-input-bg mall-perpage-bg"), 58, 0));
    al1.perPageText = a3W(abH("span", "mall-label mall-perpage-text", ""), 60, 0);
    al1.drop = a3W(abH("div", "mall-drop mall-skin hidden"), 57, 18);
    let dropBtnElement = a3W(
      getOk("mall-drop-btn", "", () => a3Y(al1.drop, !al1.drop.classList.contains("hidden"))),
      102,
      0,
    );
    dropBtnElement.setAttribute("aria-label", LABELS85["每页显示"]);
    al1.dropItems = NUMBERS27.map((perPage) => {
      let ok = getOk("mall-drop-item", perPage + LABELS85["项"], () => {
        this.bank.perPage = perPage;
        this.bank.page = 1;
        a3Y(al1.drop, true);
        this.renderBank();
      });
      al1.drop.append(ok);
      return ok;
    });
    al1.prevBtn = a3W(
      getOk("mall-btn2 mall-prev", LABELS85["上页"], () => {
        this.bank.page -= 1;
        this.renderBank();
      }),
      127,
      -1,
    );
    al1.pageText = a3W(abH("span", "mall-label mall-page-text", ""), 166, 2);
    al1.nextBtn = a3W(
      getOk("mall-btn2 mall-next", LABELS85["下页"], () => {
        this.bank.page += 1;
        this.renderBank();
      }),
      201,
      -1,
    );
    pagerElement.append(
      al1.perPageText,
      dropBtnElement,
      al1.prevBtn,
      al1.pageText,
      al1.nextBtn,
      al1.drop,
    );
    canvas.append(tabsElement, boxElement, pagerElement);
  }
  renderBank() {
    let bank = this.wins.bank;
    if (!bank) {
      return;
    }
    let bank2 = this.bank,
      al3 = a44(bank2.rows, bank2.page, bank2.perPage);
    bank2.page = al3.page;
    bank.pageText.textContent = al3.page + "/" + al3.total;
    let al4 = a45(al3.page, al3.total);
    bank.prevBtn.disabled = !al4.prev;
    bank.nextBtn.disabled = !al4.next;
    bank.perPageText.textContent = bank2.perPage + LABELS85["项"];
    bank.dropItems.forEach((dropItem, index) =>
      dropItem.classList.toggle("is-down", NUMBERS27[index] === bank2.perPage),
    );
    bank.list.replaceChildren(...al3.rows.map((row) => this.bankRow(row)));
    bank.list.scrollTop = 0;
  }
  bankRow(offer) {
    let bankRowElement = abH("div", "cs-bank-row");
    bankRowElement.dataset.row = String(offer.id);
    let al3 = this.env.itemDef(offer.item),
      icon = abH("div", "mall-row-icon");
    a40(icon, al3 ? al3.iconBig : 0);
    agN(icon, () => a20(offer));
    let ok = getOk("mall-btn cs-bank-buy", LABELS85["兑换"], () =>
      this.bank.far ? this.on.notice(a21) : this.openBuy(offer),
    );
    bankRowElement.append(
      abH("div", "mall-row-slot"),
      icon,
      abH("div", "cs-bank-line"),
      abH("span", "mall-label cs-bank-name", getTextContent9(offer, al3)),
      abH("span", "mall-label cs-bank-need", LABELS85["需要碎银子："]),
      abH("span", "mall-label cs-bank-price", String(offer.silver)),
      ok,
    );
    return bankRowElement;
  }
  openBuy(offer) {
    let buy = this.buildBuy();
    buy.offer = offer;
    buy.silver = this.bank.silver;
    let al3 = this.env.itemDef(offer.item);
    a40(buy.icon, al3 ? al3.iconBig : 0);
    buy.name.textContent = getTextContent9(offer, al3);
    buy.price.textContent = String(offer.silver);
    buy.effect.textContent = "";
    buy.count.value = "1";
    a3Y(buy.mask, false);
    this.refreshBuy();
    ak7(buy.panel);
  }
  closeBuy() {
    let buy = this.buy;
    if (buy && buy.offer) {
      buy.offer = null;
      a3Y(buy.mask, true);
      buy.count.blur();
    }
  }
  buyCount() {
    let int = parseInt(this.buy.count.value, 10);
    return Number.isFinite(int) && int > 0 ? int : 0;
  }
  refreshBuy() {
    let buy = this.buy;
    if (!buy || !buy.offer) {
      return;
    }
    let al2 = buy.offer.silver * this.buyCount();
    buy.total.textContent = String(al2);
    buy.have.textContent = String(buy.silver);
    let disabled = al2 > buy.silver;
    a3Y(buy.lack, !disabled);
    buy.ok.disabled = disabled;
  }
  buildBuy() {
    if (this.buy) {
      return this.buy;
    }
    let mask = abH("div", "mall-pop cs-buy-pop hidden"),
      panel = abH("div", "mall-buy cs-buy"),
      buyHeadElement = abH("div", "mall-buy-head mall-skin");
    buyHeadElement.append(abH("span", "mall-buy-title", LABELS85["物品兑换"]));
    let ok = getOk("mall-close", "", () => this.closeBuy());
    ok.setAttribute("aria-label", "Đóng");
    buyHeadElement.append(ok);
    let buyBodyElement = abH("div", "mall-buy-body mall-skin");
    panel.append(buyHeadElement, buyBodyElement);
    mask.append(panel);
    this.root.append(mask);
    let buy = {
      mask: mask,
      panel: panel,
      offer: null,
      silver: 0,
      icon: a3W(abH("div", "mall-buy-icon"), 21, 7),
      name: a3W(abH("span", "mall-label mall-buy-name", ""), 96, 18),
      price: a3W(abH("span", "mall-label cs-buy-price", ""), 96, 60),
      effect: a3W(abH("div", "mall-buy-effect", ""), 16, 78),
      count: a3W(abH("input", "mall-buy-count"), 124, 128),
      total: a3W(abH("span", "mall-label cs-buy-value", ""), 108, 150),
      have: a3W(abH("span", "mall-label cs-buy-value", ""), 108, 167),
      lack: a3W(
        abH("span", "mall-label mall-buy-lack hidden", LABELS85["您的碎银子不足"]),
        18,
        202,
      ),
      ok: null,
    };
    this.buy = buy;
    agN(buy.icon, () => a20(buy.offer));
    buy.count.type = "text";
    buy.count.inputMode = "numeric";
    buy.count.maxLength = 6;
    buy.count.autocomplete = "off";
    buy.count.addEventListener("input", () => {
      buy.count.value = buy.count.value.replace(/[^0-9]/g, "");
      this.refreshBuy();
    });
    let stepElement = a3W(
      getOk("mall-step mall-step-sub", "", () => {
        let al9 = this.buyCount();
        if (al9 >= 1) {
          buy.count.value = String(al9 - 1);
          this.refreshBuy();
        }
      }),
      91,
      128,
    );
    stepElement.setAttribute("aria-label", "Bớt 1");
    let stepElement2 = a3W(
      getOk("mall-step mall-step-sum", "", () => {
        buy.count.value = String(this.buyCount() + 1);
        this.refreshBuy();
      }),
      172,
      128,
    );
    stepElement2.setAttribute("aria-label", "Thêm 1");
    buy.ok = getOk("mall-btn2 mall-buy-ok", LABELS85["兑换"], () => {
      let offer = buy.offer;
      if (offer) {
        this.on.exchange(offer.id, Math.min(this.buyCount(), VALUE_32767));
        this.closeBuy();
      }
    });
    buyBodyElement.append(
      abI(buildAbs13("cs-buy-bg", "ui.mall.buy.ui"), 6, 2),
      buy.icon,
      buy.name,
      a3W(abH("span", "mall-label cs-buy-label", LABELS85["需要碎银子："]), 96, 40),
      buy.price,
      buy.effect,
      a3W(abH("span", "mall-label cs-buy-label", LABELS85["兑换数量："]), 16, 126),
      stepElement,
      buy.count,
      stepElement2,
      a3W(abH("span", "mall-label cs-buy-label", LABELS85["总共需花费："]), 16, 150),
      buy.total,
      a3W(abH("span", "mall-label cs-buy-label", LABELS85["您的碎银子："]), 16, 167),
      buy.have,
      buy.lack,
      buy.ok,
    );
    return buy;
  }
};
export { WinView };
