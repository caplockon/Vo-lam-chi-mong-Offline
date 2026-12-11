import "./060-build-window.js";
import {
  a as LABELS68,
  f as VALUE_186,
  i as getTextContent3,
  j as Tt,
  k as Tx,
} from "../shops/stall-store.js";
import {
  a as PACKET60,
  b as NUMBERS87,
  c as VALUE_178,
  d as VALUE_293,
  g as TradeWindow,
  h as a6D,
  i as LABELS94,
  j as PanelView2,
  k as PromptView3,
} from "../shops/trade-window.js";
import { a as a97 } from "../core/feature-registry.js";
import {
  a as getImage,
  b as getNode,
  d as buildIconBtn2,
  g as buildAlert6,
} from "../social/team-window-frame.js";
import { va as where, wa as VALUE_191 } from "../mounts/mount-window.js";
import { a as WindowView9 } from "../items/bag-window.js";
import { a as CENTER, c as buildTipsM } from "../guild/guild-window.js";
import { a as buildMwCompact } from "../ui-kit/window-bands.js";
import { k as buildSlot2, l as buildFilled } from "../items/item-descriptions.js";
import { a as agG, b as agH, d as agJ } from "../ui-kit/item-icon.js";
import { a as agO } from "../ui-kit/art-button.js";
import { a as aif } from "../ui-kit/title-tooltip.js";
import { I as aiH, t as kind5 } from "../core/core-packets.js";
import { V as Scroll } from "../ui-kit/art-loader.js";
import { s as LABELS122, x as akr } from "../ui-kit/art-cache.js";
import { TipView } from "./010-tip-view.js";
var UI_SCENE_TRADING_TIP = "ui.scene.trading.tip";
var VALUE_108 = 10;
a97({
  name: "trade",
  init(al1) {
    al1.addStyle("css/trade.css");
    aiH[870] = "C.Trade";
    for (let [key, entry] of Object.entries(PACKET60)) {
      aiH[entry] = "S.Trade" + key;
    }
    let book = new TradeWindow(),
      al3 = () => (al1.game.self ? al1.game.self.id : 0),
      items = () => al1.game.items || null,
      al5 = (alr, als) =>
        al1.socket.send(870, (writer) => {
          writer.u8(alr);
          if (als) {
            als(writer);
          }
        }),
      emitNotice = (text, type = 0) => al1.bus.emit("notice", { type: type, text: text }),
      tooltip = new TipView(al1.ui),
      prompt = new PromptView3(al1.ui),
      owner = "trade",
      ala = false;
    function setPicking(alr) {
      alr = !!alr;
      let als = items();
      if (alr && !als) {
        alr = false;
      }
      ala = alr;
      al1.ui.classList.toggle("tr-picking", alr);
      if (als) {
        if (alr) {
          als.picker.acquire(
            owner,
            (slot) =>
              ala ? (al5(NUMBERS87.AddItem, (writer) => writer.i16(slot).i16(0)), true) : false,
            () => {
              ala = false;
              al1.ui.classList.remove("tr-picking");
            },
          );
        } else {
          als.picker.release(owner);
        }
      }
    }
    let panel = new PanelView2(al1.ui, book, {
      items: items,
      tooltip: tooltip,
      cancel: () => al5(NUMBERS87.Cancel),
      lock: () => al5(NUMBERS87.Lock),
      confirm: () => al5(NUMBERS87.Confirm),
      removeItem: (slot) => al5(NUMBERS87.RemoveItem, (writer) => writer.i16(slot).i16(slot)),
      addItem: (slot) => al5(NUMBERS87.AddItem, (writer) => writer.i16(slot).i16(0)),
      setPicking: setPicking,
      mounts: () => (al1.game.mounts ? al1.game.mounts.list() : []),
      lookOwnMount: (id) => al1.bus.emit("mount:view", { where: where, role: al3(), id: id }),
      lookPeerMount: () => {
        if (book.other.mount) {
          al1.bus.emit("mount:view", {
            where: VALUE_191,
            role: book.peer.id,
            id: book.other.mount.id,
          });
        }
      },
      addMount: (id) => al5(NUMBERS87.AddMount, (writer) => writer.i32(id)),
      removeMount: (id) => al5(NUMBERS87.RemoveMount, (writer) => writer.i32(id)),
      askMoney: (second) => {
        let als = items(),
          alu = second === "copper";
        prompt.show({
          title: alu ? LABELS94.copperTitle : LABELS94.goldTitle,
          label: alu ? LABELS94.copperOwned : LABELS94.goldOwned,
          total: alu
            ? als
              ? als.copper()
              : 0
            : Math.floor(Number(al1.game.wallet && al1.game.wallet.gold) || 0),
          onOk: (alv) =>
            al5(NUMBERS87.Money, (writer) => writer.u8(alu ? VALUE_178 : VALUE_293).f64(alv)),
        });
      },
    });
    book.onChange((alr) => {
      if (panel.visible) {
        if (alr === "items") {
          panel.renderItems();
        } else {
          if (alr === "money") {
            panel.renderMoney();
          } else {
            if (alr === "mount") {
              panel.renderMounts();
            } else {
              if (alr === "lock") {
                panel.renderLocks();
              }
            }
          }
        }
      }
    });
    let map = new Map(),
      ale = null;
    function alf(key) {
      let als = map.get(key);
      if (als) {
        als.remove();
        map.delete(key);
      }
    }
    function alg(key, als) {
      al5(NUMBERS87.Answer, (writer) => writer.u8(als ? 1 : 0).i32(key));
    }
    function buildTip(key, als) {
      alf(key);
      if (map.size >= VALUE_108) {
        let key = map.keys().next().value;
        alf(key);
        alg(key, false);
      }
      let node = getNode("tm-tip tr-invite-tip", "", () => {
        alf(key);
        if (ale) {
          ale.close();
        }
        ale = trade.ask(key, als, (alx) => {
          ale = null;
          alg(key, alx);
        });
      });
      aif(node, als + ":\x20" + LABELS94.title);
      let image = getImage("span", "tm-art tm-tip-img", LABELS94.title);
      akr(image, LABELS122.UI, UI_SCENE_TRADING_TIP).then((result) => {
        if (result) {
          image.classList.add("has-art");
        }
      });
      node.append(image);
      map.set(key, node);
      buildTipsM(CENTER, node, al1.ui);
    }
    function ali() {
      for (let key of [...map.keys()]) {
        alf(key);
      }
      if (ale) {
        ale.close();
        ale = null;
      }
    }
    function request(id) {
      if (id > 0 && id !== al3()) {
        al5(NUMBERS87.Request, (writer) => writer.i32(id));
      }
    }
    al1.socket.on(PACKET60.Invite, (reader) => {
      let key = reader.i32(),
        alu = reader.str();
      if (!reader.bad && key > 0) {
        buildTip(key, alu);
      }
    });
    al1.socket.on(PACKET60.Open, (reader) => {
      if (book.readOpen(reader)) {
        prompt.hide();
        panel.show();
        al1.bus.emit("item:bag-open");
      }
    });
    al1.socket.on(PACKET60.Items, (reader) => book.readItems(reader, al3()));
    al1.socket.on(PACKET60.Money, (reader) => book.readMoney(reader, al3()));
    al1.socket.on(PACKET60.Mount, (reader) => book.readMount(reader, al3()));
    al1.socket.on(PACKET60.Lock, (reader) => book.readLock(reader, al3()));
    al1.bus.on("mount:list", () => {
      if (panel.visible) {
        panel.renderMountList();
      }
    });
    al1.socket.on(PACKET60.Result, (reader) => {
      let result = book.readResult(reader);
      if (!result) {
        return;
      }
      let alu = items();
      for (let text of a6D(result, (alw) => {
        let alx = alu ? alu.def(alw) : undefined;
        return alx ? alx.name : "Vật phẩm " + alw;
      })) {
        emitNotice(text, result.ok ? 0 : 1);
      }
      prompt.hide();
      panel.dismiss();
    });
    (() => {
      let alr = items();
      if (alr) {
        alr.onChange((als) => {
          if (panel.visible && als === "defs") {
            panel.renderItems();
          }
        });
      }
    })();
    al1.bus.on("social:name-menu", ({ id, items }) => {
      if (id > 0 && id !== al3()) {
        items.push({ label: LABELS94.title, order: 4, run: () => request(id) });
      }
    });
    al1.bus.on("trade:request", (payload) => request(payload && payload.id));
    let alk = (target) => !!target && target.kind === kind5 && !target.isSelf,
      iconBtn = buildIconBtn2("tr-target-btn hidden", "target-trading", "Mời giao dịch", () => {
        let target = al1.scene.target;
        if (alk(target)) {
          request(target.id);
        }
      }),
      element = al1.ui.querySelector(".hud-target");
    if (element) {
      element.append(iconBtn);
    }
    al1.bus.on("target", () => iconBtn.classList.toggle("hidden", !alk(al1.scene.target)));
    let aln = () => {
      ali();
      prompt.hide();
      tooltip.hide();
      book.reset();
      panel.dismiss();
    };
    al1.bus.on("self:info", aln);
    al1.bus.on("net:state", ({ state }) => {
      if (state === "closed") {
        aln();
      }
    });
    al1.onKey("Escape", () => {
      if (prompt.visible) {
        prompt.hide();
      } else {
        if (ala) {
          setPicking(false);
        }
      }
    });
    let trade = {
      book: book,
      request: request,
      panel: panel,
      prompt: prompt,
      ask: (alr, als, alu) =>
        buildAlert6(
          al1.ui,
          ["Nhận yêu cầu giao dịch của [" + als + "]?"],
          [
            { label: "Xác nhận", run: () => alu(true) },
            { label: "Hủy bỏ", run: () => alu(false) },
          ],
        ),
    };
    al1.game.trade = trade;
  },
});
var VALUE_41 = 41;
var height = 205;
function getKeyInput(className, value12, al3) {
  let al4 = agG("input", className);
  al4.type = "text";
  al4.spellcheck = false;
  al4.autocomplete = "off";
  al4.addEventListener("input", () => {
    let al5 = Tt(al4.value, value12);
    if (al5 !== al4.value) {
      al4.value = al5;
    }
  });
  al4.addEventListener("keydown", (event) => {
    event.stopPropagation();
    if (event.key === "Enter" && al3) {
      al3();
    }
  });
  return al4;
}
function VF(view, scroll) {
  view.addEventListener(
    "wheel",
    (event) => {
      if (scroll.visible) {
        event.preventDefault();
        scroll.wheel(event.deltaY > 0 ? 1 : -1);
      }
    },
    { passive: false },
  );
}
var List2 = class {
  constructor(body, hooks) {
    this.hooks = hooks;
    this.rows = [];
    this.selected = -1;
    this.root = agG("div", "st-canvas");
    this.root.appendChild(agG("div", "st-canvas-bg"));
    this.view = agG("div", "st-list");
    this.content = agG("div", "st-list-rows");
    this.view.appendChild(this.content);
    this.root.appendChild(this.view);
    this.scroll = new Scroll({
      parent: this.root,
      viewport: this.view,
      content: this.content,
      x: 217,
      y: 2,
      height: height,
    });
    VF(this.view, this.scroll);
    body.appendChild(this.root);
    this.onSelect = null;
  }
  current() {
    return this.rows[this.selected] || null;
  }
  setRows(rows) {
    let al2 = this.current();
    this.rows = rows;
    this.selected = rows.length > 0 ? 0 : -1;
    if (al2) {
      let index = rows.findIndex((row) => row.lot === al2.lot && row.item.slot === al2.item.slot);
      if (index >= 0) {
        this.selected = index;
      }
    }
    this.render();
    this.scroll.update(rows.length * VALUE_41, !!al2 && this.selected > 0);
  }
  render() {
    let al1 = this.hooks.items(),
      tooltip = this.hooks.tooltip;
    agJ(this.content);
    this.content.style.height = this.rows.length * VALUE_41 + "px";
    this.rows.forEach((row, index) => {
      let item = row.item,
        def = al1 ? al1.def(item.id) : undefined,
        node = agG("div", "st-row" + (index === this.selected ? " is-selected" : ""));
      node.style.top = index * VALUE_41 + "px";
      node.appendChild(agG("div", "st-row-slotbg"));
      let view = buildSlot2("st-slot");
      view.slot = item.slot;
      buildFilled(view, def, item);
      view.root.draggable = false;
      node.appendChild(view.root);
      node.appendChild(agG("div", "st-row-name", def ? def.name : "Vật phẩm " + item.id));
      node.appendChild(agG("div", "st-count-bg it-skin st-row-copper-bg"));
      node.appendChild(
        agG("div", "st-count-bg it-skin st-row-gold-bg" + (row.gold > 0 ? " is-priced" : "")),
      );
      node.appendChild(agG("div", "st-coin st-coin-copper st-row-copper-ico"));
      node.appendChild(agG("div", "st-coin st-coin-gold st-row-gold-ico"));
      node.appendChild(agG("div", "st-row-price st-row-copper", getTextContent3(row.copper)));
      node.appendChild(agG("div", "st-row-price st-row-gold", getTextContent3(row.gold)));
      node.addEventListener("click", () => {
        if (this.selected !== index) {
          this.selected = index;
          for (let [key, entry] of [...this.content.children].entries()) {
            entry.classList.toggle("is-selected", key === index);
          }
          if (this.onSelect) {
            this.onSelect();
          }
        }
      });
      agO(node);
      view.root.addEventListener("pointerenter", (event) => {
        let ala = this.hooks.items();
        if (ala) {
          tooltip.show(
            item.id,
            () => ala.describe(item, "bag", this.hooks.owner ? this.hooks.owner() : undefined),
            event.clientX,
            event.clientY,
            { anchor: view.root, compare: ala.compareFor ? ala.compareFor(item) : null },
          );
        }
      });
      view.root.addEventListener("pointermove", (event) =>
        tooltip.move(event.clientX, event.clientY),
      );
      view.root.addEventListener("pointerleave", () => tooltip.hide());
      this.content.appendChild(node);
    });
  }
};
function buildLogLine(line) {
  let logLineElement = agG("div", "st-log-line"),
    al3 = (h) => String(h);
  logLineElement.appendChild(
    agG("span", "st-log-time", al3(line.h) + ":" + al3(line.m) + ":" + al3(line.s)),
  );
  let parts = LABELS68["Item_MsgReceivedProxy#挂售信息"].split(/(\$[0-3])/);
  for (let part of parts) {
    if (part === "$0") {
      logLineElement.appendChild(agG("span", "st-log-buyer", line.buyer));
    } else {
      if (part === "$1") {
        logLineElement.appendChild(agG("span", "", line.item));
      } else {
        if (part === "$2") {
          logLineElement.appendChild(agG("span", "st-log-money", String(line.copper)));
        } else {
          if (part === "$3") {
            logLineElement.appendChild(agG("span", "st-log-money", String(line.gold)));
          } else {
            if (part !== "") {
              logLineElement.appendChild(agG("span", "", part));
            }
          }
        }
      }
    }
  }
  return logLineElement;
}
var Log = class {
  constructor(parent) {
    this.view = agG("div", "st-log");
    this.content = agG("div", "st-log-lines");
    this.view.appendChild(this.content);
    parent.appendChild(this.view);
    this.scroll = new Scroll({
      parent: parent,
      viewport: this.view,
      content: this.content,
      x: 227,
      y: 254,
      height: 64,
    });
    VF(this.view, this.scroll);
  }
  setLines(lines) {
    agJ(this.content);
    for (let line of lines) {
      this.content.appendChild(buildLogLine(line));
    }
    this.scroll.update(this.content.offsetHeight || 0, true);
  }
};
var MineView = class extends WindowView9 {
  constructor(al1, book, hooks) {
    super(al1, {
      className: "st-mine",
      title: LABELS68["随身摊位"],
      skin: "panel-btn",
      onClose: () => this.afterClose(),
    });
    this.book = book;
    this.hooks = hooks;
    let body = this.body,
      tabsElement = agG("div", "it-tabs st-tabs");
    tabsElement.appendChild(agH("it-tab is-down", LABELS68["出售中的物品"], "", () => {}));
    body.appendChild(tabsElement);
    this.list = new List2(body, hooks);
    this.list.onSelect = () => this.renderButtons();
    this.showBtn = agH("it-btn st-show", LABELS68["PlayerShopItemCanvas#物品上架"], "", () =>
      hooks.setPicking(!hooks.picking()),
    );
    this.hideBtn = agH("it-btn st-hide", LABELS68["PlayerShopItemCanvas#物品下架"], "", () => {
      let al6 = this.list.current();
      if (al6) {
        hooks.tooltip.hide();
        hooks.remove(al6.item.slot);
      }
    });
    this.list.root.appendChild(this.showBtn);
    this.list.root.appendChild(this.hideBtn);
    this.slotsLabel = agG("div", "st-slots");
    body.appendChild(this.slotsLabel);
    body.appendChild(agH("it-btn st-open-more", "Thêm ô", "", () => hooks.openMore()));
    body.appendChild(
      agH("it-btn st-look-others", LABELS68["查看他人摊位"], "", () => hooks.openList()),
    );
    this.log = new Log(body);
    body.appendChild(agG("div", "st-name-bg it-skin"));
    this.nameInput = getKeyInput("st-name-input", VALUE_186, () => this.submitName());
    this.nameInput.placeholder = "";
    body.appendChild(this.nameInput);
    body.appendChild(agH("it-btn2 st-name-save", LABELS68["修改"], "", () => this.submitName()));
    buildMwCompact(this.root);
  }
  submitName() {
    this.hooks.rename(this.nameInput.value);
    this.nameInput.blur();
  }
  show() {
    this.open();
    this.render();
  }
  afterClose() {
    this.hooks.tooltip.hide();
    this.hooks.setPicking(false);
  }
  render() {
    this.renderItems();
    this.renderName();
    this.renderLog();
  }
  renderItems() {
    this.list.setRows(this.book.mine.rows);
    this.renderButtons();
    this.hooks.tooltip.hide();
  }
  renderName() {
    if (document.activeElement !== this.nameInput) {
      this.nameInput.value =
        this.book.mine.name === "" ? LABELS68["请输入摊位名字"] : Tx(this.book.mine.name);
    }
  }
  renderLog() {
    this.log.setLines(this.book.log);
  }
  renderButtons() {
    this.hideBtn.disabled = this.list.current() === null;
    this.slotsLabel.textContent =
      "Ô bày: " + this.book.mine.rows.length + "/" + this.book.mine.open;
  }
};
export { List2, Log, MineView, getKeyInput };
