import "./027-build-friends.js";
import { a as a97 } from "../core/feature-registry.js";
import {
  $ as buildDialog,
  D as NUMBERS95,
  F as ae1,
  W as getPlaceholder,
  X as aej,
  Z as ael,
  _ as aem,
  aa as buildAbs6,
  ba as buildAbs7,
  ca as getMax,
  da as buildAbs8,
  e as aev,
  ea as getPageText,
  f as aex,
  fa as buildAbs9,
  g as aez,
  ha as buildAbs10,
  i as aeC,
  ja as buildAbs11,
  k as aeG,
  ka as getFilterDrop,
  ma as aeL,
  na as aeN,
  ra as getArea,
  sa as buildCell,
  t as aeY,
  ta as aeZ,
  ua as af1,
} from "../guild/guild-window.js";
import { a as buildSelected } from "../core/list-row.js";
import { b as src39, d as iconPath, g as buildArt3 } from "../guild/guild-art.js";
import { d as agN } from "../ui-kit/item-tooltip-bindings.js";
import { h as buildChat } from "../chat/chat-box.js";
import { g as ajJ } from "../ui-kit/alert-dialog.js";
import { c as ajO } from "../ui-kit/window-placement.js";
import { buildFriends } from "./027-build-friends.js";
a97({
  name: "social",
  init(al1) {
    al1.addStyle("css/vscroll.css");
    al1.addStyle("css/social.css");
    let chatBox = null,
      friends = buildFriends(al1, {
        whisper: (name) => al1.bus.emit("social:whisper", { name: name }),
      });
    chatBox = buildChat(al1, { addFriend: friends.addFriend, sendFlower: friends.sendFlower });
    al1.game.chatBox = chatBox;
    al1.bus.on("social:add-friend", (payload) => {
      if (payload && payload.name) {
        friends.addFriend(String(payload.name));
      }
    });
    al1.bus.on("social:send-flower", (payload) => {
      if (payload && payload.id > 0) {
        friends.sendFlower(Number(payload.id), String(payload.name || ""));
      }
    });
    al1.bus.on("social:whisper", (payload) => {
      if (chatBox && payload && payload.name) {
        chatBox.setWhisper(String(payload.name));
        al1.bus.emit("m:chat", { open: true, nhap: true });
      }
    });
    al1.onKey("KeyF", () => friends.toggle());
    al1.onKey("Escape", () => friends.close());
    let element = al1.ui.querySelector(".key-hints");
    if (element) {
      element.textContent += " · F hảo hữu";
    }
  },
});
var vV = [
  ["玩家名字", 27, "name", 82, false],
  ["等级", 101, "level", 127, true],
  ["帮中职务", 147, "rank", 197, false],
  ["帮主令", 215, "t0", 258, true],
  ["青龙令", 273, "t1", 316, true],
  ["白虎令", 331, "t2", 374, true],
  ["朱雀令", 390, "t3", 432, true],
  ["玄武令", 447, "t4", 490, true],
  ["铜钱", 522, "copper", 550, true],
  ["本帮贡献", 581, "contrib", 634, true],
];
var VALUE_67 = 6;
var Contribute = class {
  constructor(env) {
    this.env = env;
    let store = env.store;
    this.sortKey = "";
    this.per = 10;
    this.pageNo = 1;
    let dialog = buildDialog(env.ui, {
      title: getPlaceholder("帮会贡献"),
      width: 680,
      height: 380,
      cls: "gd-contribute",
      onOpen: () => {
        this.pageNo = 1;
        this.sortKey = "";
        env.bus.emit("audio:play", { id: "ui.open" });
        env.watch();
        this.render();
      },
      onClose: () => {
        env.bus.emit("audio:play", { id: "ui.close" });
        env.watch();
      },
    });
    this.p = dialog;
    let canvas = dialog.canvas;
    buildAbs6(canvas, "gd-bg-contribute", 10, 2, 660, 301);
    this.tokens = aex(aev("div", "gd-abs"), 41, 36, 250, 40);
    canvas.appendChild(this.tokens);
    let abs = buildAbs7(getPlaceholder("兑换帮派扩展符"), () => {
      env.alert.ask(aem(store.info, true), () => env.actions.charm());
    });
    aeL(abs, () => aem(store.info)[0]);
    canvas.appendChild(aex(abs, 545, 30));
    canvas.appendChild(buildAbs8(getPlaceholder("帮贡铜钱存量") + "：", 305, 30, "c-orange"));
    let buff = aex(aev("div", "gd-abs gd-icon"), 404, 28, 25, 18);
    buildArt3(buff, src39);
    canvas.appendChild(buff);
    this.copper = buildAbs8("", 424, 30, "c-orange");
    canvas.appendChild(this.copper);
    canvas.appendChild(
      aex(
        getMax(getPlaceholder("贡献铜钱"), () => env.panels.copper.show()),
        314,
        58,
      ),
    );
    canvas.appendChild(
      aex(
        getMax(getPlaceholder("贡献令牌"), () => env.panels.token.show()),
        378,
        58,
      ),
    );
    for (let [nav, x, sortKey, listX, fifth] of vV) {
      let abs = buildAbs8(getPlaceholder(nav), x, 115, "c-blue50");
      if (nav === "本帮贡献") {
        aeL(abs, () => getPlaceholder("帮贡"));
      }
      canvas.appendChild(abs);
      canvas.appendChild(
        buildAbs11(listX, 120, fifth, () => {
          this.sortKey = sortKey;
          this.render();
        }),
      );
    }
    this.area = getArea(canvas, "gd-list", 13, 134, 635, 141, 648);
    this.prev = buildAbs7(getPlaceholder("上一页"), () => this.turn(-1));
    canvas.appendChild(aex(this.prev, 280, 280));
    this.pageText = getPageText("1/1", 332, 285, 42, 20);
    canvas.appendChild(this.pageText);
    this.next = buildAbs7(getPlaceholder("下一页"), () => this.turn(1));
    canvas.appendChild(aex(this.next, 372, 280));
    canvas.appendChild(buildAbs8(getPlaceholder("每页"), 570, 282));
    getFilterDrop(canvas, {
      x: 602,
      y: 280,
      w: 44,
      btnY: 280,
      listX: 601,
      listY: 300,
      listW: 64,
      listH: 85,
      rowW: 56,
      items: af1(),
      onPick: (per) => {
        this.per = per;
        this.pageNo = 1;
        this.sortKey = "";
        this.render();
      },
    });
    canvas.appendChild(buildAbs8(getPlaceholder("个人当前剩余帮贡值"), 183, 315));
    canvas.appendChild(aex(aev("div", "gd-abs gd-field gd-skin"), 304, 313, 80, 20));
    this.gong = buildAbs8("", 306, 315);
    canvas.appendChild(this.gong);
    canvas.appendChild(
      buildAbs8("【" + getPlaceholder("个人帮贡可用于学习帮会武学") + "】", 388, 315, "c-orange"),
    );
    store.on("info", () => this.p.visible && this.render());
    store.on("members", () => {
      this.sortKey = "";
      if (this.p.visible) {
        this.render();
      }
    });
    store.on("self", () => this.p.visible && this.render());
  }
  get needs() {
    return ["info", "members"];
  }
  all() {
    let members = this.env.store.members;
    if (!members) {
      return [];
    }
    let al2 = NUMBERS95.map((item) => members.tokens.indexOf(item));
    return members.list.map((item) => {
      let record = {
        id: item.id,
        name: item.name,
        level: item.level,
        rank: item.rank,
        copper: item.copper,
        contrib: item.contrib,
      };
      al2.forEach((item2, index) => {
        record["t" + index] = item2 >= 0 ? item.tokens[item2] : 0;
      });
      return record;
    });
  }
  pages() {
    return Math.max(1, Math.ceil(this.all().length / this.per));
  }
  turn(al1) {
    this.pageNo = Math.min(this.pages(), Math.max(1, this.pageNo + al1));
    this.sortKey = "";
    this.render();
  }
  render() {
    let store = this.env.store,
      info = store.info,
      map = new Map((info && info.stock ? info.stock : []).map((item) => [item.item, item])),
      al4 = map.get(ae1);
    this.copper.textContent = String(al4 ? al4.count : 0);
    aeG(this.tokens);
    NUMBERS95.forEach((id, index) => {
      let al9 = map.get(id),
        max = al9 ? al9.count : 0,
        absElement = aex(aev("div", "gd-abs gd-item"), index === 0 ? 0 : (index - 1) * 46 + 64, 0);
      buildArt3(absElement, iconPath(this.env.actions.itemIconOf(id)));
      aeC(absElement, "is-dark", max === 0);
      absElement.appendChild(aev("span", "gd-item-count", max === 0 ? "" : String(max)));
      agN(absElement, () => ({ id: id, count: Math.max(max, 1) }));
      this.tokens.appendChild(absElement);
    });
    this.gong.textContent = String(store.self.gong);
    this.pageNo = Math.min(this.pages(), Math.max(1, this.pageNo));
    let all = this.all().slice((this.pageNo - 1) * this.per, this.pageNo * this.per);
    if (this.sortKey) {
      let sortKey = this.sortKey;
      all.sort((left, right) => (Number(right[sortKey]) || 0) - (Number(left[sortKey]) || 0));
    }
    let content = this.area.content;
    aeG(content);
    for (let al8 of all) {
      let tabChat = aev("div", "gd-row gd-row-20");
      buildCell(tabChat, ael(al8.name), 0, 84, "c-green");
      buildCell(tabChat, String(al8.level), 84, 46);
      buildCell(tabChat, aeY(al8.rank), 130, 70);
      [
        [201, 57],
        [258, 58],
        [317, 58],
        [374, 58],
        [432, 58],
      ].forEach(([first, second], index) =>
        buildCell(tabChat, String(al8["t" + index]), first, second),
      );
      buildCell(tabChat, String(al8.copper), 490, 70);
      buildCell(tabChat, String(al8.contrib), 562, 72);
      aeN(tabChat, al8.name);
      buildSelected(tabChat);
      content.appendChild(tabChat);
    }
    this.area.fit(all.length * 20);
    aeZ(this.prev, this.next, this.pageText, this.pageNo, this.pages());
  }
};
var Copper = class {
  constructor(env) {
    this.env = env;
    this.have = 0;
    let dialog = buildDialog(env.ui, {
      title: getPlaceholder("帮贡"),
      width: 272,
      height: 206,
      kind: "small",
      cls: "gd-copper",
      onOpen: () => {
        this.veil.classList.remove("hidden");
        this.veil.style.zIndex = this.p.root.style.zIndex || "";
      },
      onClose: () => this.veil.classList.add("hidden"),
    });
    this.p = dialog;
    dialog.root.dataset.stack = "modal";
    this.veil = aev("div", "vl-pop-veil gd-copper-veil hidden");
    this.veil.dataset.stack = "none";
    env.ui.insertBefore(this.veil, dialog.root);
    ajO(() => {
      if (dialog.visible) {
        this.veil.style.zIndex = dialog.root.style.zIndex || "";
      }
    });
    if (typeof window < "u" && typeof window.addEventListener == "function") {
      window.addEventListener(
        "keydown",
        (event) => {
          let target = event.target,
            al8 =
              !!target &&
              (target.tagName === "INPUT" ||
                target.tagName === "TEXTAREA" ||
                target.isContentEditable === true);
          if (dialog.visible && ajJ() === 0 && !al8) {
            event.stopImmediatePropagation();
          }
        },
        true,
      );
    }
    let canvas = dialog.canvas;
    buildAbs6(canvas, "gd-bg-money", 6, 2, 260, 135);
    canvas.appendChild(
      buildAbs8(getPlaceholder("Party_contribute_copperPanel#您的背包中拥有铜币"), 10, 8),
    );
    let buff = aex(aev("div", "gd-abs gd-icon"), 76, 25, 25, 18);
    buildArt3(buff, src39);
    canvas.appendChild(buff);
    this.copper = buildAbs8("0", 102, 27);
    canvas.appendChild(this.copper);
    canvas.appendChild(
      buildAbs8(getPlaceholder("Party_contribute_copperPanel#您希望贡献多少到帮贡仓库"), 10, 52),
    );
    this.sub = aez("gd-abs gd-step gd-sub", "-", () => this.stepDown());
    canvas.appendChild(aex(this.sub, 59, 71, 19, 18));
    this.amount = buildAbs10({
      maxLength: 15,
      onEnter: () => this.submit(),
      onEscape: () => dialog.close(),
    });
    this.amount.root.classList.add("gd-bare");
    this.amount.input.inputMode = "numeric";
    this.amount.input.addEventListener("input", () => {
      let al6 = this.amount.input.value.replace(/\D/g, "");
      if (al6 !== this.amount.input.value) {
        this.amount.input.value = al6;
      }
      if (Number(this.amount.input.value) > this.have) {
        this.amount.input.value = String(Math.floor(this.have));
      }
    });
    canvas.appendChild(aex(this.amount.root, 83, 73, 106, 20));
    this.sum = aez("gd-abs gd-step gd-sum", "+", () => this.stepUp());
    canvas.appendChild(aex(this.sum, 196, 71, 19, 18));
    this.max = getMax("MAX", () => {
      this.amount.input.value = String(Math.floor(this.have));
    });
    canvas.appendChild(aex(this.max, 216, 71));
    canvas.appendChild(
      buildAbs9(
        aej("Party_contribute_copperPanel#每捐献30万铜币增加贡献值1"),
        10,
        102,
        "gd-lead4 c-orange",
      ),
    );
    this.ok = buildAbs7(getPlaceholder("确定"), () => this.submit());
    canvas.appendChild(aex(this.ok, 50, 150));
    let abs = buildAbs7(getPlaceholder("取消"), () => dialog.close());
    abs.classList.add("gd-right");
    canvas.appendChild(aex(abs, 222, 150));
  }
  value() {
    let al1 = Number(this.amount.input.value);
    return Number.isFinite(al1) ? al1 : 0;
  }
  stepDown() {
    let al1 = this.value();
    if (al1 > 10000) {
      this.amount.input.value = String(al1 - 10000);
    }
  }
  stepUp() {
    let al1 = this.value();
    if (al1 + 10000 < this.have) {
      this.amount.input.value = String(al1 + 10000);
    }
  }
  setHave(have) {
    this.have = Math.max(0, Number(have) || 0);
    this.copper.textContent = String(Math.floor(this.have));
    let disabled = this.have < 10000,
      disabled2 = this.have < 20000;
    this.sub.disabled = disabled;
    this.max.disabled = disabled;
    this.ok.disabled = disabled;
    this.sum.disabled = disabled2;
  }
  show() {
    let attr = this.env.game.attr;
    this.setHave(attr ? attr.copper : 0);
    this.amount.input.value = "10000";
    this.p.open();
  }
  submit() {
    if (this.ok.disabled) {
      return;
    }
    let al1 = this.value();
    this.p.close();
    this.env.actions.donate(al1);
  }
};
var Token = class {
  constructor(env) {
    this.env = env;
    this.stacks = [];
    this.picking = false;
    let dialog = buildDialog(env.ui, {
      title: getPlaceholder("帮贡"),
      width: 272,
      height: 206,
      kind: "small",
      cls: "gd-token",
      onClose: () => {
        this.stopPick();
        this.stacks = [];
        this.render();
      },
    });
    this.p = dialog;
    let canvas = dialog.canvas;
    buildAbs6(canvas, "gd-bg-token", 6, 2, 260, 133);
    canvas.appendChild(
      buildAbs9(
        aej("Party_contribute_tokenPanel#请放入您希望贡献到帮贡仓库中的令牌"),
        10,
        5,
        "c-orange",
      ),
    );
    this.box = aex(aev("div", "gd-abs"), 8, 62, 255, 70);
    canvas.appendChild(this.box);
    canvas.appendChild(
      aex(
        buildAbs7(getPlaceholder("放入令牌"), () => this.startPick()),
        20,
        152,
      ),
    );
    this.ok = buildAbs7(getPlaceholder("确定贡献"), () => this.submit());
    canvas.appendChild(aex(this.ok, 107, 152));
    canvas.appendChild(
      aex(
        buildAbs7(getPlaceholder("取消"), () => dialog.close()),
        195,
        152,
      ),
    );
    this.pickOwner = "guild-token";
    this.pickBag = (al4) => (this.picking && this.p.visible ? this.put(al4) : false);
    this.render();
  }
  show() {
    let items = this.env.game.items;
    if (items && items.bag && typeof items.bag.open == "function") {
      items.bag.open();
    }
    this.p.open();
  }
  startPick() {
    let items = this.env.game.items;
    if (!(!items || !items.picker || this.picking)) {
      this.picking = true;
      items.picker.acquire(this.pickOwner, this.pickBag, () => this.losePick());
      this.env.ui.classList.add("gd-pick-token");
    }
  }
  losePick() {
    this.picking = false;
    this.env.ui.classList.remove("gd-pick-token");
  }
  stopPick() {
    let items = this.env.game.items;
    if (items && items.picker) {
      items.picker.release(this.pickOwner);
    }
    this.picking = false;
    this.env.ui.classList.remove("gd-pick-token");
  }
  put(slot) {
    let env = this.env,
      slot2 = env.game.items.store.slots.get(slot);
    if (slot2) {
      if (this.stacks.length >= VALUE_67) {
        env.say(getPlaceholder("Banghui_BangqiBanggongPanelMediator#同时最多贡献6组令牌"));
      } else {
        if (NUMBERS95.includes(slot2.id)) {
          if (!this.stacks.some((stack) => stack.slot === slot)) {
            this.stacks.push({ slot: slot, id: slot2.id, count: slot2.count });
            this.render();
          }
        } else {
          env.say("Không phải lệnh bài, không thể cống hiến");
        }
      }
    }
    return true;
  }
  render() {
    aeG(this.box);
    this.stacks.forEach((stack, index) => {
      let buff = aez("gd-abs gd-item gd-item-pick", "", () => {
        this.stacks.splice(index, 1);
        this.render();
      });
      aex(buff, 5 + index * 42, 18);
      buildArt3(buff, iconPath(this.env.actions.itemIconOf(stack.id)));
      buff.appendChild(aev("span", "gd-item-count", String(stack.count)));
      agN(buff, () => ({ id: stack.id, count: stack.count }));
      this.box.appendChild(buff);
    });
    this.ok.disabled = this.stacks.length === 0;
  }
  submit() {
    if (this.stacks.length === 0) {
      return;
    }
    let map = new Map();
    for (let stack of this.stacks) {
      map.set(stack.id, (map.get(stack.id) || 0) + stack.count);
    }
    this.env.actions.donateTokens(
      [...map.entries()].map(([item, count]) => ({ item: item, count: count })),
    );
    this.p.close();
  }
};
export { Contribute, Copper, Token };
