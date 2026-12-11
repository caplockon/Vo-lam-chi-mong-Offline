import "./088-win-view.js";
import { c as getRoot2, d as a7q, p as a7C } from "../ui-kit/drawer-controls.js";
import {
  a as LABELS95,
  b as a7G,
  c as PACKET63,
  d as PACKET64,
  e as VALUE_9256,
  f as goods,
  g as VALUE_363,
  h as VALUE_428,
  i as VALUE_179,
  j as VALUE_295,
  k as VALUE_364,
  l as readRecord115,
  m as readRecord116,
  n as readRecord117,
  o as readRecord118,
  p as readRecord119,
  q as readRecord120,
} from "../activities/wishing-bag.js";
import {
  a as LABELS96,
  c as a85,
  d as a86,
  g as a88,
  h as a89,
  j as getBtn,
  t as buildAlert4,
  u as Win4,
} from "../activities/treasure-window-frame.js";
import { a as a97 } from "../core/feature-registry.js";
import { g as aiZ } from "../character/auto-play-config.js";
import { B as aka, C as akb, s as LABELS122, x as akr } from "../ui-kit/art-cache.js";
import { AbsView3, Gk, ROT_180, VALUE_594, VALUE_74, WinView2, jo } from "./088-win-view.js";
var DrawView = class {
  constructor(env, al2, onShow) {
    this.env = env;
    this.onShow = onShow;
    this.hasLing = false;
    this.type = 0;
    this.list = [];
    this.cur = null;
    this.win = new Win4(env.ui, {
      title: "",
      width: 409,
      height: 547,
      className: "qk-draw",
      canvas: LABELS96.canvasBtn,
    });
    this.rawClose = this.win.close.bind(this.win);
    this.win.close = () => this.tryClose();
    let canvas = this.win.canvas,
      absElement = a86(a85("div", "tg-abs qk-draw-bg"), 10, 2);
    akr(
      absElement,
      LABELS122.UI,
      al2 ? "ui.qiankundai.choujiang.liang.ui" : "ui.qiankundai.choujiang.ui",
      { mode: "background", fit: false },
    );
    this.layer = a86(a85("div", "tg-abs qk-layer"), 0, 0);
    this.btn = getBtn("tg-abs tg-second", LABELS95["关闭"], LABELS96.second, () => this.tryClose());
    a86(this.btn, 186, 481);
    a88(this.btn, false);
    canvas.append(absElement, this.layer, this.btn);
  }
  get visible() {
    return this.win.visible;
  }
  tryClose() {
    if (this.hasLing) {
      this.rawClose();
      this.onShow(false);
      return;
    }
    Gk(
      this.env.ui,
      LABELS95["关闭本界面可能给您造成不必要的损失，仍然要关闭并退出本游戏？"],
      LABELS95["确定"],
      LABELS95["取消"],
      () => {
        this.rawClose();
        this.onShow(false);
      },
    );
  }
  show(type, al2) {
    this.type = type;
    this.win.setTitle(al2);
    this.layer.replaceChildren();
    this.list = [];
    this.cur = null;
    this.hasLing = false;
    a88(this.btn, false);
    for (let index = 0; index < 5; index++) {
      let al4 = index === 0 || index === 4 ? 6 : 4;
      for (let index2 = 0; index2 < al4; index2++) {
        let cur = new AbsView3(this.env, null);
        cur.hideItem();
        cur.setRot(ROT_180);
        let toY;
        if (al4 === 4 && index !== 2) {
          toY =
            index2 === 0
              ? (79 / 2) * (index2 + 1)
              : index2 === al4 - 1
                ? Math.trunc(79 * (index2 + 1) + 7 + 79 / 2)
                : 79 * (index2 + 1) + 7;
        } else {
          if (index === 2) {
            toY = index2 >= 2 ? (index2 > 2 ? 390 : 98 * (index2 + 1) + 5) : 90 * index2 + 5;
          } else {
            toY = 77 * index2 + 5;
          }
        }
        cur.x = 80 * index + 15 + VALUE_594 / 2;
        cur.toY = toY;
        cur.moveTo(cur.x, 0);
        cur.node.addEventListener("click", () => this.onCard(cur));
        this.layer.append(cur.node);
        this.list.push(cur);
      }
    }
    this.win.open();
    this.onShow(true);
    this.busy = true;
    jo(
      600,
      (al8) => this.list.forEach((item) => item.moveTo(item.x, item.toY * al8)),
      () => {
        this.busy = false;
        this.list.forEach((item) => {
          item.clickable = true;
        });
      },
    );
  }
  onCard(cur) {
    if (!(this.busy || this.cur || !cur.clickable)) {
      this.cur = cur;
      this.env.onDraw(this.type);
    }
  }
  result(al1, al2, al3) {
    if (al1 !== this.type || !this.cur) {
      return;
    }
    let cur = this.cur;
    this.hasLing = true;
    this.busy = true;
    this.list.forEach((item) => {
      item.clickable = false;
    });
    let list = this.list.filter((item) => item !== cur);
    cur.setSelect(true);
    this.layer.append(cur.node);
    cur.setItem(al3);
    cur.hideItem();
    jo(
      300,
      (al6) => cur.setRot(180 - 180 * al6),
      () => {
        cur.setRot(0);
        let x = cur.x,
          y = cur.y;
        jo(
          300,
          (al8) => cur.moveTo(x + (409 / 2 - x) * al8, y + (513 / 2 - VALUE_74 / 2 - 40 - y) * al8),
          () => {
            list.forEach((item, index) => item.setItem(al2[index]));
            list.forEach((item) => item.hideItem());
            let count = list.length,
              al9 = 5;
            jo(
              1200,
              (ala) => {
                let alb = ala * al9;
                list.forEach((item, index) => {
                  let ale = Math.min(1, Math.max(0, alb - (index / (count - 1)) * (al9 - 1)));
                  item.setRot(180 - 180 * ale);
                });
              },
              () => {
                list.forEach((item) => item.setRot(0));
                this.busy = false;
                a88(this.btn, true);
              },
            );
          },
        );
      },
    );
  }
  redraw() {
    this.list.forEach((item) => item.goods && item.redraw());
  }
};
a97({
  name: "tuinhuy",
  init(al1) {
    al1.addStyle("css/twitchgift.css");
    al1.addStyle("css/tuinhuy.css");
    let { socket, bus } = al1,
      al4 = () => al1.game.items,
      def = (goods) => (al4() ? al4().def(goods) : undefined),
      al6 = (goods) => (def(goods) ? def(goods).name : ""),
      al7 = (goods) => (al4() ? al4().store.countOf(goods) : 0),
      al8 = (als, alu, alv, alw, alx) => (a7G.ask || Gk)(al1.ui, als, alu, alv, alw, alx),
      al9 = (text) =>
        (a7G.alert || buildAlert4)(al1.ui, { text: text, buttons: [{ label: LABELS95["确定"] }] }),
      goods2 = 0,
      mode = 0,
      flips = 0,
      ald = 0,
      ale = false,
      record = {
        start: (als) =>
          socket.send(PACKET63.Start, (writer) => writer.i32(goods2).u8(mode).u8(als)),
        flip: (open) =>
          socket.send(PACKET63.Flip, (writer) => writer.i32(goods2).u8(mode).u8(open)),
        rest: () => socket.send(PACKET63.Rest, (writer) => writer.i32(goods2).u8(mode)),
        draw: (als) =>
          socket.send(PACKET63.Draw, (writer) => writer.i32(goods2 || VALUE_9256).u8(als)),
        claim: (als) =>
          socket.send(PACKET63.Claim, (writer) => writer.i32(goods2).u8(mode).u8(als)),
      },
      record2 = {
        ui: al1.ui,
        def: def,
        onRefresh: () => emitMallQuote(1),
        onReplay: () => emitMallQuote(0),
        onPick: (open) => {
          if (mode === VALUE_363 && ald > 0) {
            al8(
              a89(LABELS95["QianKunGift_Mediator#继续翻转八卦镜需要使用1"], ["", flips + 1, ald]),
              LABELS95["确定"],
              LABELS95["取消"],
              () => record.flip(open),
            );
          } else {
            record.flip(open);
          }
        },
        onShowOver: () => record.rest(),
        onGetGift: () => {
          if (mode === VALUE_428) {
            al8(
              LABELS95["您可以选择领取奖励，或者放弃奖励而退回5块玄黄石。"],
              LABELS95["领取奖励"],
              LABELS95["退回玄黄石"],
              () => record.claim(0),
              () => record.claim(1),
            );
          } else {
            if (mode === 0) {
              record.claim(0);
            }
          }
        },
        onDraw: (type) => record.draw(type),
        costNext: () =>
          mode === VALUE_363 && ald > 0
            ? "Thẻ thứ " + (flips + 1) + " cần " + ald + " Huyền Hoàng Thạch."
            : "",
      },
      alh = null,
      ali = () => alh || (alh = new (a7G.CardPanel || WinView2)(record2)),
      proxy = new Proxy(
        {},
        {
          get: (als, alu) => {
            let alv = ali(),
              alw = alv[alu];
            return typeof alw == "function" ? alw.bind(alv) : alw;
          },
        },
      ),
      map = new Map(),
      all = (value3) => {
        let alu = value3 === VALUE_364;
        if (!map.has(alu)) {
          map.set(
            alu,
            new (a7G.DrawPanel || DrawView)(record2, alu, (alv) =>
              proxy.drawOpen(
                alv,
                [...map.values()].some((item) => item.visible),
              ),
            ),
          );
        }
        return map.get(alu);
      },
      alm = (goods) => {
        goods2 = goods;
        let alu = al6(goods);
        proxy.setGoodsName(alu || LABELS95["无"]);
        proxy.setTitle(alu || LABELS95["上次未领取奖励"]);
      },
      aln = () => proxy.setCounts(al7(goods2 || VALUE_9256), al7(goods)),
      alo = () => {
        if (!(ale || !al4())) {
          ale = true;
          al4().onChange((als) => {
            if (als === "bag" && alh && alh.visible) {
              aln();
            }
            if (als === "defs") {
              if (alh) {
                alh.redraw();
              }
              map.forEach((item) => item.redraw());
              if (goods2) {
                alm(goods2);
              }
            }
          });
        }
      },
      alp = (list) => {
        if (al4() && al4().askDefs) {
          al4().askDefs(list.map((item) => item.id));
        }
      },
      alq = () => {
        alo();
        proxy.open();
        aln();
      };
    function emitMallQuote(als) {
      if (als === 0) {
        if (al7(goods2) <= 0) {
          al9(
            a89(LABELS95["QianKunGift_Mediator#您拥有的乾坤袋数量不足，不能开启游戏。"], [
              al6(goods2),
            ]),
          );
          return;
        }
        if (al7(goods) <= 0) {
          al8(
            a89(LABELS95["QianKunGift_Mediator#您拥有的乾坤袋数量不足，不能开启游戏。"], [
              al6(goods),
            ]),
            LABELS95["购买"] + "\x20" + al6(goods),
            LABELS95["取消"],
            () => bus.emit("mall:quote", { itemId: goods }),
          );
          return;
        }
      }
      record.start(als);
    }
    socket.on(PACKET64.Select, (reader) => {
      let goods2 = reader.i32();
      if ((alh && alh.visible) || [...map.values()].some((item) => item.visible)) {
        return;
      }
      alo();
      alm(goods2);
      alp([{ id: goods }]);
      let value3 = 0,
        alw = () =>
          al8(
            value3 === VALUE_363 ? LABELS95["开始一局普通模式"] : LABELS95["开始一局乾坤一掷"],
            LABELS95["确定"],
            LABELS95["取消"],
            () => {
              mode = value3;
              emitMallQuote(0);
            },
            () => {
              mode = 0;
            },
          );
      if (a7G.chonKieu) {
        a7G.chonKieu(al1.ui, (alx) => {
          value3 = alx;
          alw();
        });
        return;
      }
      al8(
        LABELS95["请选择开启模式？普通模式 或 乾坤一掷"],
        LABELS95["普通模式"],
        LABELS95["乾坤一掷"],
        () => {
          value3 = VALUE_363;
          alw();
        },
        () => {
          value3 = VALUE_428;
          alw();
        },
      );
    });
    socket.on(PACKET64.Board, (reader) => {
      let record = readRecord115(reader);
      alp(record.list);
      alq();
      alm(record.goods);
      mode = record.mode;
      flips = 0;
      ald = 0;
      if (record.started) {
        proxy.resumeBoard(record.list, record.hot);
      } else {
        proxy.showBoard(record.list, record.refresh, record.hot);
      }
      proxy.setHunDun(record.hunDun);
    });
    socket.on(PACKET64.Flip, (reader) => {
      let record = readRecord116(reader);
      alp([record.item]);
      alm(record.goods);
      mode = record.mode;
      flips = record.flips;
      ald = record.next;
      proxy.showResult(record.card, record.item, flips - 1, mode !== VALUE_428);
      proxy.setHunDun(record.hunDun);
      if (ald < 0) {
        all(-ald).show(-ald, LABELS95["免费抽取奖品"]);
      }
      if (record.super) {
        all(VALUE_364).show(VALUE_364, LABELS95["免费抽取超级大奖"]);
      }
    });
    socket.on(PACKET64.Rest, (reader) => {
      let record = readRecord117(reader);
      alp(record.list);
      mode = record.mode;
      proxy.showAll(record.list);
      proxy.setHunDun(record.hunDun);
    });
    socket.on(PACKET64.Draw, (reader) => {
      let record = readRecord118(reader);
      alp([...record.list, record.won]);
      let alv = map.get(record.kind === VALUE_364);
      if (alv) {
        alv.result(record.kind, record.list, record.won);
      }
    });
    socket.on(PACKET64.Unclaimed, (reader) => {
      let record = readRecord120(reader);
      alp(record.list);
      alq();
      alm(record.goods);
      mode = record.mode;
      flips = 0;
      ald = 0;
      proxy.showWeiling(record.list);
      proxy.setHunDun(0);
    });
    socket.on(PACKET64.Claimed, (reader) => {
      let record = readRecord119(reader);
      proxy.gotGift();
      if (record.mode === 0) {
        proxy.forceClose();
        return;
      }
      if (record.goods) {
        goods2 = record.goods;
      }
      if (record.draw === -VALUE_179 || record.draw === -VALUE_295) {
        all(-record.draw).show(-record.draw, LABELS95["免费抽取奖品"]);
      } else {
        if (record.draw === -VALUE_364) {
          all(VALUE_364).show(VALUE_364, LABELS95["免费抽取超级大奖"]);
        }
      }
    });
    bus.on("net:state", ({ state }) => {
      if (state === "closed") {
        if (alh) {
          alh.forceClose();
        }
        map.forEach((item) => item.rawClose());
      }
    });
    al1.game.tuinhuy = {
      get panel() {
        return ali();
      },
      draws: map,
      get mode() {
        return mode;
      },
    };
  },
});
var w4 = 650;
var h6 = 367;
var AUTO_FIGHT_PANEL = "AutoFightPanel#";
function buildCheck2(x, y, al3) {
  let root = getRoot2("button", "mr-check af-check");
  root.type = "button";
  root.setAttribute("role", "checkbox");
  a7q(root, x, y);
  let record = {
    node: root,
    on: false,
    get: () => (record.on ? 1 : 0),
    set(al6) {
      record.on = al6 === 1 || al6 === true;
      root.classList.toggle("is-on", record.on);
      root.setAttribute("aria-checked", record.on ? "true" : "false");
    },
  };
  root.addEventListener("click", () => {
    root.blur();
    record.set(!record.on);
    if (al3) {
      al3(record.on);
    }
  });
  return record;
}
function buildCheckLabeled(x, y, textContent, al4, al5) {
  let check = buildCheck2(x, y, al5);
  check.node.classList.add("af-check-labeled");
  let root = getRoot2("span", "af-check-text t-label " + al4, textContent);
  check.node.appendChild(root);
  return check;
}
function buildInput2(x, y, value100) {
  let root = getRoot2("input", "af-input t-label");
  root.type = "text";
  root.inputMode = "numeric";
  root.maxLength = 4;
  root.autocomplete = "off";
  root.spellcheck = false;
  a7q(root, x, y, 31, 20);
  root.addEventListener("input", () => {
    root.value = aiZ(root.value, value100);
  });
  return root;
}
function buildIbtn2(body, al2) {
  let root = getRoot2("button", "mr-ibtn af-drop");
  root.type = "button";
  a7q(root, al2.bx, al2.by, 19, 18);
  aka(root, "bottomButton");
  let box = a7q(getRoot2("div", "af-menu hidden"), al2.mx, al2.my, al2.mw, 104);
  akb(box, "backGroud");
  let list = a7q(getRoot2("div", "af-menu-list"), 2, 2, al2.mw - 4, 100);
  box.appendChild(list);
  let options = [],
    list2 = [],
    al8 = -1,
    record = {
      btn: root,
      box: box,
      list: list,
      label: al2.label,
      get options() {
        return options;
      },
      setOptions(options2) {
        options = options2;
        al8 = -1;
        list2 = options.map((option, index) => {
          let root = getRoot2("button", "af-menu-row");
          root.type = "button";
          root.style.width = al2.lw + "px";
          root.appendChild(getRoot2("span", "af-menu-text t-label", option.show));
          root.addEventListener("click", () => {
            root.blur();
            record.select(index);
            a7C(box, true);
          });
          return root;
        });
        list.replaceChildren(...list2);
      },
      selectValue(alb) {
        let index = options.findIndex((option) => option.value === alb);
        return index < 0 ? false : (record.select(index), true);
      },
      select(alb) {
        al8 = alb;
        list2.forEach((item, index) => item.classList.toggle("is-select", index === alb));
        al2.label.textContent = options[alb].show;
      },
      get value() {
        return al8 >= 0 && al8 < options.length ? options[al8].value : null;
      },
      get open() {
        return !box.classList.contains("hidden");
      },
    };
  function ala() {
    list2.forEach((item) => {
      item.style.width = al2.lw + "px";
    });
    let alb = list2.reduce((total, alf) => Math.max(total, alf.firstChild.scrollWidth), al2.lw),
      w = alb + (al2.mw - al2.lw),
      x = Math.max(0, Math.min(al2.mx, (body.clientWidth || w4) - w));
    a7q(box, x, al2.my, w, 104);
    list.style.width = w - 4 + "px";
    list2.forEach((item) => {
      item.style.width = alb + "px";
    });
  }
  root.addEventListener("click", () => {
    root.blur();
    a7C(box, record.open);
    if (al2.wide && record.open) {
      ala();
    }
  });
  body.append(root);
  return record;
}
export { AUTO_FIGHT_PANEL, buildCheck2, buildCheckLabeled, buildIbtn2, buildInput2, h6, w4 };
