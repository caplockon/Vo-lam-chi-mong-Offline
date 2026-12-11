import "./048-board-view.js";
import {
  a as LABELS67,
  b as PACKET29,
  c as PACKET30,
  d as VALUE_72,
  e as VALUE_6008,
  f as VALUE_6192,
  g as slot,
  i as readRecord51,
  j as readRecord52,
  k as readRecord53,
  l as readRecord54,
  m as PZ,
  p as PageView7,
} from "../mounts/war-soul-window.js";
import { f as a8U } from "../social/mentor-window-frame.js";
import { a as a93, c as a94 } from "../character/other-player-pages.js";
import { a as Tip2, e as NUMBERS93 } from "../ui-kit/hover-tip.js";
import { a as a97 } from "../core/feature-registry.js";
import { a as afw, b as afx, d as afz } from "../ui-kit/dom-helpers.js";
import { c as PACKET80 } from "../equipment/equipment-attributes.js";
import { i as aiD } from "../core/hotkeys-and-open-events.js";
import { f as getBox, h as getVeil, i as ajL } from "../ui-kit/alert-dialog.js";
import { i as ajU, t as getTouch } from "../ui-kit/window-placement.js";
import { a as akc } from "../ui-kit/art-cache.js";
import { AskView2, BoardView, RulesView, ShopView, buildWin7 } from "./048-board-view.js";
var TishiView = class {
  constructor(al1) {
    this.root = afw("div", "ch-tishi hidden");
    let tishiHeadElement = afw("div", "ch-tishi-head");
    tishiHeadElement.appendChild(afw("div", "ch-tishi-title", "【" + LABELS67["温馨提示"] + "】"));
    for (let textContent of LABELS67[
      "装备的阶层数直接影响着装备可镶嵌的战魂数量，装备阶层数越高，可镶嵌的战魂越多。"
    ].split("<br>")) {
      tishiHeadElement.appendChild(afw("div", "", textContent));
    }
    let tishiWarnElement = afw("div", "ch-tishi-warn");
    for (let textContent of LABELS67[
      "镶嵌后的装备，将变为绑定，如果兑换、丢弃、卖出，随之镶嵌的战魂也将消失，请慎重操作。"
    ].split("<br>")) {
      tishiWarnElement.appendChild(afw("div", "", textContent));
    }
    this.check = afx("ch-tishi-check", LABELS67["下次不弹出本提示"], "", () =>
      this.check.classList.toggle("is-on"),
    );
    this.root.append(
      tishiHeadElement,
      tishiWarnElement,
      this.check,
      afx("ch-tishi-close", "", "", () => this.hide()),
    );
    this.veil = getVeil(al1, this.root);
    ajL(() => this.visible);
  }
  get visible() {
    return !this.root.classList.contains("hidden");
  }
  showUnlessMuted() {
    if (!this.check.classList.contains("is-on")) {
      afz(this.veil, false);
      afz(this.root, false);
    }
  }
  hide() {
    afz(this.root, true);
    afz(this.veil, true);
  }
};
function MJ(al1, holeGem) {
  return (
    al1.quality > holeGem.quality || (al1.quality === holeGem.quality && al1.level >= holeGem.level)
  );
}
function B4(al1, holeGem) {
  let [first, second] = MJ(al1, holeGem) ? [al1, holeGem] : [holeGem, al1];
  return [
    [
      { t: "【", c: "" },
      { t: first.name, c: PZ[first.quality] },
      { t: "】" + LABELS67["将吞噬"] + "【", c: "" },
      { t: second.name, c: PZ[second.quality] },
      { t: "】", c: "" },
    ],
    [{ t: LABELS67["获得"] + (second.cur + second.devour) + LABELS67["经验"], c: "" }],
  ];
}
function buildAsk(al1) {
  let askElement = afw("div", "ch-ask");
  for (let al3 of al1) {
    let alertLineElement = afw("div", "vl-alert-line");
    for (let al5 of al3) {
      let al6 = afw("span", "", al5.t);
      if (al5.c) {
        al6.style.color = al5.c;
      }
      alertLineElement.appendChild(al6);
    }
    askElement.appendChild(alertLineElement);
  }
  return askElement;
}
a97({
  name: "chienhon",
  init(al1) {
    al1.addStyle("css/chienhon.css");
    let socket = al1.socket,
      map = new Map(),
      tip = new Tip2(al1.ui);
    tip.body.classList.add("ch-tip14");
    let tip2 = new Tip2(al1.ui),
      send = {
        open: (alw, alx) => socket.send(PACKET30.InlayOpen, (writer) => writer.i32(alw).u8(alx)),
        inlay: (equip, index, slot) =>
          socket.send(PACKET30.Inlay, (writer) => writer.u8(equip).u8(index).i16(slot)),
        move: (alw, alx, aly) =>
          socket.send(PACKET30.InlayMove, (writer) => writer.u8(alw).u8(alx).u8(aly)),
        remove: (alw, alx, slot) =>
          socket.send(PACKET30.InlayRemove, (writer) => writer.u8(alw).u8(alx).i16(slot)),
        bagMove: (slot, slot2) =>
          socket.send(PACKET80.Move, (writer) => writer.i16(slot).u8(VALUE_72).i16(slot2)),
      },
      al7 = (alw, run) =>
        getBox({
          text: buildAsk(alw),
          buttons: [
            { label: LABELS67["确定"], run: run },
            { label: LABELS67["取消"], cancel: true },
          ],
        }),
      al8 = () => al1.game.items || null,
      win = buildWin7(al1.ui, "chp-bagwin", "panelbtn", LABELS67["战魂袋"], () => emitAudioPlay()),
      ala = () => !win.win.classList.contains("hidden");
    function emitAudioPlay() {
      if (ala()) {
        afz(win.win, true);
        tip.hide();
        al1.bus.emit("audio:play", { id: "ui.close" });
      }
    }
    let page = new PageView7({
        readOnly: false,
        gemTip: tip,
        lockTip: tip2,
        bagBody: win.body,
        onEquip: (alw) => send.open(-1, alw),
        onHoleDrop: (index, drag) => {
          if (drag.kind === "hole") {
            send.move(page.equip, drag.at, index);
            return;
          }
          let aly = map.get(drag.at);
          if (!aly) {
            return;
          }
          let holeGem = page.holeGems[index];
          if (holeGem) {
            al7(B4(aly, holeGem), () => send.inlay(page.equip, index, drag.at));
            return;
          }
          let alA = al8(),
            slot = alA && alA.store && alA.store.slots.get(page.equip);
          if (slot && !slot.bind && page.holeGems.every((holeGem) => !holeGem)) {
            getBox({
              text: LABELS67["镶嵌战魂后，该装备将被绑定！确定要镶嵌吗？"],
              buttons: [
                { label: LABELS67["确定"], run: () => send.inlay(page.equip, index, drag.at) },
                { label: LABELS67["取消"], cancel: true },
              ],
            });
            return;
          }
          send.inlay(page.equip, index, drag.at);
        },
        onBagDrop: (slot2, drag) => {
          if (drag.kind === "hole") {
            send.remove(page.equip, drag.at, slot2);
            return;
          }
          let aly = map.get(drag.at),
            holeGem = map.get(slot2);
          if (aly && holeGem && drag.at !== slot2 && drag.at !== slot && slot2 !== slot) {
            al7(B4(aly, holeGem), () => send.bagMove(drag.at, slot2));
            return;
          }
          send.bagMove(drag.at, slot2);
        },
        onHoleClick: (index) => send.remove(page.equip, index, -1),
        onBagDouble: (index) => {
          if (!page.visible) {
            return;
          }
          let alx = al8();
          if (alx && alx.menu) {
            alx.menu.hide();
          }
          send.inlay(page.equip, -1, index);
        },
        onBagMenu: (slot, event) => {
          let aly = map.get(slot),
            alz = al8();
          if (!(!aly || slot < VALUE_6008 || slot > VALUE_6192 || !alz || !alz.menu)) {
            alz.menu.show(event.clientX, event.clientY, [
              aly.locked
                ? {
                    label: LABELS67["解锁"],
                    key: "解锁",
                    action: () => socket.send(PACKET30.Lock, (writer) => writer.i16(slot).u8(0)),
                  }
                : {
                    label: LABELS67["锁定"],
                    key: "锁定",
                    action: () => socket.send(PACKET30.Lock, (writer) => writer.i16(slot).u8(1)),
                  },
            ]);
          }
        },
        onDevourAll: () => socket.send(PACKET30.DevourAll, (writer) => writer.i16(slot)),
        onGo: () => socket.send(PACKET30.PanelOpen, () => {}),
      }),
      tishi = new TishiView(al1.ui),
      emitAttrOpen = () => {},
      charWin = null,
      alg = () => !!charWin && !charWin.classList.contains("hidden");
    function alh() {
      if (!alg() || getTouch()) {
        return;
      }
      let rect = charWin.getBoundingClientRect(),
        rect2 = win.win.getBoundingClientRect(),
        aly = Math.round(window.innerHeight / 2 - rect.height / 2),
        alz = Math.max(
          0,
          Math.min(
            Math.round(window.innerWidth / 2 - rect.width),
            Math.round(window.innerWidth - rect.width - rect2.width),
          ),
        );
      a8U(charWin, alz, aly);
      a8U(win.win, alz + Math.round(rect.width), aly);
    }
    function emitAudioPlay2() {
      afz(win.win, false);
      alh();
      ajU(win.win);
      al1.bus.emit("audio:play", { id: "ui.open" });
    }
    function alj() {
      if (!aiD()) {
        if (ala()) {
          alh();
        } else {
          emitAudioPlay2();
        }
      }
    }
    let tip3 = new Tip2(al1.ui),
      rules = new RulesView(al1.ui),
      shop = new ShopView(al1.ui, {
        gemTip: tip,
        onTab: (index) =>
          socket.send(PACKET30.ShopList, (writer) =>
            index === 0 ? writer.i32(0).i32(1) : writer.i32(1),
          ),
        onPage: (page) => socket.send(PACKET30.ShopList, (writer) => writer.i32(0).i32(page)),
        onToStone: (id, count) => {
          socket.send(PACKET30.GemToStone, (writer) => writer.i32(id).i32(count));
          socket.send(PACKET30.ShopList, (writer) => writer.i32(0).i32(1));
        },
        onToGem: (id) => socket.send(PACKET30.StoneToGem, (writer) => writer.i32(id)),
      }),
      sendChieuHon = () => socket.send(PACKET30.ChieuHon, () => {}),
      askBox = new AskView2(al1.ui, sendChieuHon),
      board = new BoardView(al1.ui, {
        tip: tip3,
        gemTip: tip,
        onNpc: (id, borrow) =>
          socket.send(PACKET30.Click, (writer) => writer.u8(id).u8(borrow ? 1 : 0)),
        onPick: (alw) => socket.send(PACKET30.Pick, (writer) => writer.i32(alw)),
        onSell: (tid) => socket.send(PACKET30.Sell, (writer) => writer.i32(tid)),
        onAuto: (borrow) => socket.send(PACKET30.Auto, (writer) => writer.u8(borrow ? 1 : 0)),
        onChieuHon: () => (askBox.muted ? sendChieuHon() : askBox.show()),
        onCard: () => socket.send(PACKET30.OrangeCard, () => {}),
        onExchange: () => socket.send(PACKET30.ExchangePoint, () => {}),
        onInlay: () => {
          if (!aiD()) {
            if (!ala()) {
              emitAttrOpen();
              emitAudioPlay2();
              return;
            }
            if (alg()) {
              let element = charWin.querySelector(".cp-close");
              if (element instanceof HTMLElement) {
                element.click();
              }
            }
            emitAudioPlay();
          }
        },
        onRules: () => rules.open(),
        onShop: () => shop.open(),
        onClose: () => tip3.hide(),
      });
    socket.on(PACKET29.Panel, (reader) => {
      let point = reader.i32(),
        list = [];
      for (let alB = reader.u8(); alB > 0 && !reader.bad; alB--) {
        list.push({ id: reader.u8(), name: reader.str(), tip: reader.str(), state: reader.u8() });
      }
      let cost = [];
      for (let alC = reader.u8(); alC > 0 && !reader.bad; alC--) {
        cost.push(readRecord53(reader));
      }
      let stone = reader.i32();
      if (!reader.bad) {
        board.open();
        board.setData(list, cost, point, (al1.game.attr && al1.game.attr.copper) || 0);
        board.setStone(stone);
      }
    });
    socket.on(PACKET29.Pick, (reader) => {
      let list = [];
      for (let aly = reader.u8(); aly > 0 && !reader.bad; aly--) {
        list.push({ tid: reader.i32() });
      }
      if (!reader.bad) {
        board.removeGems(list, false);
      }
    });
    socket.on(PACKET29.Sell, (reader) => {
      let list = [];
      for (let aly = reader.u8(); aly > 0 && !reader.bad; aly--) {
        list.push({ tid: reader.i32(), price: reader.i32() });
      }
      if (!reader.bad) {
        board.removeGems(list, true);
      }
    });
    socket.on(PACKET29.NewGem, (reader) => {
      let npcs = [];
      for (let alz = reader.u8(); alz > 0 && !reader.bad; alz--) {
        npcs.push({ id: reader.u8(), state: reader.u8() });
      }
      reader.u8();
      reader.str();
      let gem = readRecord53(reader);
      if (!reader.bad) {
        board.addGem(gem, npcs);
      }
    });
    socket.on(PACKET29.PointCopper, (reader) => {
      let point = reader.i32(),
        copper = reader.f64();
      if (!reader.bad) {
        board.setPoint(point);
        board.setCopper(copper);
      }
    });
    socket.on(PACKET29.ShopList, (reader) => {
      let alx = reader.i32(),
        aly = reader.i32(),
        alz = reader.i32(),
        records = [];
      for (let alC = reader.i32(); alC > 0 && !reader.bad; alC--) {
        records.push(readRecord54(reader));
      }
      let alB = reader.i32();
      if (!reader.bad) {
        shop.setList(alx, records, alB, alz, aly);
      }
    });
    socket.on(PACKET29.GemToStone, (reader) => {
      if (reader.u8() === 1 && !reader.bad) {
        socket.send(PACKET30.ShopList, (writer) => writer.i32(0).i32(0));
      }
    });
    socket.on(PACKET29.StoneToGem, (reader) => {
      if (reader.u8() === 1 && !reader.bad) {
        socket.send(PACKET30.ShopList, (writer) => writer.i32(1));
      }
    });
    let alq = () => page.setBag(map);
    socket.on(PACKET29.Bag, (reader) => {
      map.clear();
      for (let alx = reader.u16(); alx > 0 && !reader.bad; alx--) {
        let record = readRecord51(reader);
        if (!reader.bad) {
          map.set(record.slot, record);
        }
      }
      alq();
    });
    socket.on(PACKET29.BagItem, (reader) => {
      let record = readRecord51(reader);
      if (!reader.bad) {
        map.set(record.slot, record);
        alq();
      }
    });
    socket.on(PACKET29.BagRemove, (reader) => {
      let alx = reader.i16();
      if (!reader.bad && map.delete(alx)) {
        alq();
      }
    });
    socket.on(PACKET29.InlayInfo, (reader) => {
      let record = readRecord52(reader);
      if (!reader.bad) {
        if (record.roleId === -1) {
          page.setInfo(record);
          alj();
        } else {
          a94("chienhon", record.roleId, record);
        }
      }
    });
    for (let alw of [PACKET29.InlayResult, PACKET29.MoveResult, PACKET29.RemoveResult]) {
      socket.on(alw, (reader) => {
        if (reader.u8() === 1 && !reader.bad) {
          send.open(-1, page.equip);
        }
      });
    }
    charWin = al1.ui.querySelector(".cp-char");
    let element = charWin && charWin.querySelector(".cp-body"),
      element2 = charWin && charWin.querySelector(".cp-menu"),
      element3 = charWin && charWin.querySelector(".cp-page"),
      element4 = element2 && element2.querySelector(".cp-menu-btn");
    if (!(element && element2 && element3 && element4)) {
      akc.warn(
        "chienhon",
        "không tìm thấy cửa sổ nhân vật (charpanel): thẻ Chiến hồn không gắn được",
      );
    } else {
      let tab = afw("button", "cp-menu-btn", LABELS67["战魂"]);
      tab.type = "button";
      element2.insertBefore(
        tab,
        element2.querySelector(
          '.cp-menu-btn[data-key="jingjie"], .cp-menu-btn[data-key="dantian"]',
        ),
      );
      element.appendChild(page.root);
      page.setBag(map);
      let aly = () => !charWin.classList.contains("hidden");
      charWin.addEventListener(
        "click",
        (event) => {
          if (
            event.target instanceof Element &&
            event.target.closest(".wp-tabs > button, .cp-menu-btn")
          ) {
            emitAudioPlay();
          }
        },
        true,
      );
      let buildDown = (alB) => {
        afz(page.root, !alB);
        tab.classList.toggle("is-down", alB);
        if (!alB) {
          tip.hide();
          tip2.hide();
        }
      };
      emitAttrOpen = () => {
        if (aly()) {
          ajU(charWin);
        } else {
          al1.bus.emit("attr:open");
        }
        tab.click();
      };
      tab.addEventListener("click", () => {
        tab.blur();
        if (!page.visible) {
          element4.click();
          afz(element3, true);
          element4.classList.remove("is-down");
          buildDown(true);
        }
        send.open(-1, 1);
        tishi.showUnlessMuted();
      });
      element2.addEventListener(
        "click",
        (event) => {
          let ancestor =
            event.target instanceof Element ? event.target.closest(".cp-menu-btn") : null;
          if (ancestor && ancestor !== tab && page.visible) {
            buildDown(false);
          }
        },
        true,
      );
      al1.bus.on("chienhon:m-noi", (payload) =>
        Object.assign(payload, {
          page: page,
          bag: map,
          board: board,
          rules: rules,
          shop: shop,
          askBox: askBox,
          tishi: tishi,
          charWin: charWin,
          tab: tab,
          send: send,
        }),
      );
      let alA = aly();
      new MutationObserver(() => {
        let alB = aly();
        if (alB !== alA) {
          alA = alB;
          if (alB && page.visible) {
            send.open(-1, page.equip);
          } else {
            if (!alB) {
              tip.hide();
              tip2.hide();
              emitAudioPlay();
              if (page.visible) {
                buildDown(false);
                afz(element3, false);
                element4.classList.add("is-down");
              }
            }
          }
        }
      }).observe(charWin, { attributes: true, attributeFilter: ["class"] });
    }
    a93({
      key: "chienhon",
      page: NUMBERS93.ChienHon,
      tab: "char",
      label: LABELS67["战魂"],
      level: -1,
      arg: () => 1,
      request: (alB, alC) => send.open(alB, alC || 1),
      create: (alB) => {
        let page = new PageView7({
          readOnly: true,
          gemTip: tip,
          lockTip: tip2,
          onEquip: (alD) => alB.ask(alD),
        });
        page.root.classList.remove("hidden");
        return {
          root: page.root,
          m: { page: page },
          show: (alD) => page.setInfo(alD),
          clear: () => page.clear(),
          setActive: (active) => {
            if (!active) {
              tip.hide();
            }
          },
        };
      },
    });
  },
});
