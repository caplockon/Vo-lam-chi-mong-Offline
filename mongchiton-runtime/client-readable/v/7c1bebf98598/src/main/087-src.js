import "./086-hammer-view.js";
import { e as GoldView, f as FriendView } from "../activities/squirrel-treasure.js";
import { a as a6K, b as a6L, d as LockView } from "../activities/achievement-chests.js";
import { a as a7k, d as WuxuedanView2 } from "../items/choice-box.js";
import {
  A as readRecord121,
  B as readRecord122,
  C as readRecord123,
  D as readRecord124,
  E as readRecord125,
  F as readRecord126,
  a as LABELS96,
  c as a85,
  d as a86,
  g as a88,
  j as getBtn,
  k as buildIconBtn,
  m as a8e,
  o as buildAbs4,
  p as a8g,
  q as getCheck1,
  r as getBar3,
  t as buildAlert4,
  u as Win4,
  v as NUMBERS89,
  w as NUMBERS90,
  x as VALUE_187,
  z as readRecord127,
} from "../activities/treasure-window-frame.js";
import { a as a97 } from "../core/feature-registry.js";
import { b as aiv } from "../core/data-fetch.js";
import { a as buildTouch3 } from "../ui-kit/touch-mode.js";
import { x as getSrc8 } from "../core/environment.js";
import { HammerView, PackView } from "./086-hammer-view.js";
var DATA_TWITCHGIFT_JSON = "data/twitchgift.json";
a97({
  name: "twitchgift",
  init(ctx) {
    ctx.addStyle("css/twitchgift.css");
    let { socket, bus } = ctx,
      record = { text: {}, hammers: [] },
      al5 = (alw) => (alw in record.text ? record.text[alw] : ""),
      items = () => ctx.game.items,
      notice = (text) => bus.emit("notice", { type: 1, text: text }),
      al8 = false,
      list = [],
      ala = (alw) => {
        if (al8) {
          alw();
        } else {
          if (list.length < 16) {
            list.push(alw);
          }
        }
      },
      send = {
        open: (alw) => socket.send(1108, (writer) => writer.i32(alw)),
        roll: (boxId) => socket.send(1109, (writer) => writer.i32(boxId)),
        receive: (boxId) => socket.send(1110, (writer) => writer.i32(boxId).u8(0)),
        missed: (boxId) => socket.send(1111, (writer) => writer.i32(boxId)),
        check: () => socket.send(1112, () => {}),
        friend: () => socket.send(1113, () => {}),
        claim: () => socket.send(1114, () => {}),
        take: (alw, slot) => socket.send(1115, (writer) => writer.i32(alw).i16(slot)),
        choose: (onFly, slot, aly) =>
          socket.send(1119, (writer) => writer.i32(onFly).i16(slot).u8(aly)),
        hammerOpen: (alw) => socket.send(1116, (writer) => writer.i32(alw)),
        preview: (alw) =>
          socket.send(1117, (writer) =>
            writer.i16(alw.slot).i32(alw.id).u8(alw.op).i32(alw.hammer),
          ),
        forge: (alw) =>
          socket.send(1118, (writer) =>
            writer.i16(alw.slot).i32(alw.id).u8(alw.op).i32(alw.hammer),
          ),
      },
      map = new Map(),
      map2 = new Map(),
      goldView = null,
      friendView = null,
      packView = null,
      hammerView = null,
      wuxuedanView = null;
    function alj(box) {
      let lockView = map.get(box);
      if (!lockView && a6K[box]) {
        lockView =
          buildTouch3() && a6L.tao
            ? a6L.tao(ctx, box, { t: al5, items: items, send: send })
            : new LockView(ctx, box, { t: al5, items: items, send: send });
        map.set(box, lockView);
      }
      return lockView;
    }
    function emitTwitchgiftFriend() {
      if (!friendView) {
        friendView = new FriendView(ctx, { t: al5, send: send });
        ctx.bus.emit("twitchgift:friend", friendView);
      }
      return friendView;
    }
    function emitTwitchgiftSquirrel() {
      if (!goldView) {
        goldView = new GoldView(
          ctx,
          { gold: 0 },
          {
            t: al5,
            items: items,
            send: send,
            openFriend: () => {
              emitTwitchgiftFriend().win.open();
              send.friend();
            },
          },
        );
        ctx.bus.emit("twitchgift:squirrel", goldView);
        let onClose = goldView.win.opts.onClose;
        goldView.win.opts.onClose = () => {
          onClose();
          if (friendView) {
            friendView.win.close();
          }
        };
      }
      return goldView;
    }
    function emitTwitchgiftGold(gold) {
      let goldView = map2.get(gold);
      if (!goldView && NUMBERS90.includes(gold)) {
        goldView = new GoldView(
          ctx,
          { gold: gold },
          { t: al5, items: items, send: send, openFriend: () => {} },
        );
        map2.set(gold, goldView);
        ctx.bus.emit("twitchgift:gold", goldView);
      }
      return goldView;
    }
    function emitTwitchgiftHammer() {
      if (!hammerView) {
        hammerView = new HammerView(ctx, {
          t: al5,
          items: items,
          hammers: record.hammers,
          notice: notice,
          confirm: (text, run) =>
            buildAlert4(ctx.ui, {
              text: text,
              buttons: [{ label: al5("#确定"), run: run }, { label: al5("#取消") }],
            }),
          send: { open: send.hammerOpen, preview: send.preview, forge: send.forge },
        });
        ctx.bus.emit("twitchgift:hammer", hammerView);
      }
      return hammerView;
    }
    function level() {
      let alw = items();
      return alw && alw.store ? alw.store.level : 0;
    }
    let map3 = new Map();
    function alq(box) {
      let alx = map3.get(box);
      if (alx) {
        alx.remove();
        map3.delete(box);
      }
    }
    function buildLead(box, alx) {
      alq(box);
      let leadElement = a8e(a85("div", "tg-lead"), LABELS96.lead, { mode: "slice" });
      leadElement.append(
        a85("div", "tg-lead-title", al5("#【您最后一次兑奖的奖品还有没有领走】")),
        a85("div", "tg-lead-tip", al5("#请点击下方按钮领走奖励，以免造成损失")),
        getBtn("tg-second tg-lead-btn", al5("#领走奖励"), LABELS96.second, () => {
          alq(box);
          alx();
        }),
        buildIconBtn("tg-lead-x", LABELS96.close, "Đóng", () => alq(box)),
      );
      map3.set(box, leadElement);
      ctx.ui.append(leadElement);
    }
    function als() {
      for (let alw of [
        ...map.values(),
        ...map2.values(),
        goldView,
        friendView,
        packView,
        hammerView,
      ]) {
        if (alw) {
          alw.win.close();
        }
      }
      for (let key of [...map3.keys()]) {
        alq(key);
      }
    }
    function alu(lost) {
      alq(lost.box);
      let alx;
      if (a6K[lost.box]) {
        alx = alj(lost.box);
        alx.show();
      } else {
        if (NUMBERS89.includes(lost.box)) {
          alx = emitTwitchgiftSquirrel();
          if (lost.resume && !alx.visible) {
            alx.open(lost.box);
          }
        } else {
          alx = emitTwitchgiftGold(lost.box);
          if (alx && lost.resume && !alx.visible) {
            alx.open(lost.box);
          }
        }
      }
      if (alx) {
        if (lost.unclaimed) {
          alx.setLost(lost);
        } else {
          alx.setItems(lost);
        }
      }
    }
    socket.on(1300, (reader) => {
      let lost = readRecord127(reader);
      if (!reader.bad) {
        ala(() => alu(lost));
      }
    });
    socket.on(1301, (reader) => {
      let record = readRecord121(reader);
      if (!reader.bad) {
        ala(() => {
          let aly = map.get(record.box);
          if (aly) {
            aly.onRoll(record.effect, record.pos);
          }
        });
      }
    });
    socket.on(1302, (reader) => {
      let alx = reader.i32(),
        aly = map.get(alx) || map2.get(alx) || (NUMBERS89.includes(alx) ? goldView : null);
      if (!reader.bad && aly) {
        aly.clear();
      }
    });
    socket.on(1303, (reader) => {
      let giftType = reader.i32();
      if (reader.bad || !al8) {
        return;
      }
      let goldView2 = NUMBERS89.includes(giftType) ? goldView : map2.get(giftType);
      if (goldView2) {
        goldView2.onNext(giftType);
      }
    });
    socket.on(1304, (reader) => {
      let record = readRecord122(reader);
      if (!reader.bad && al8 && goldView && goldView.visible) {
        emitTwitchgiftFriend().set(record.points, record.awards);
      }
    });
    socket.on(1305, (reader) => {
      let gold = reader.i32(),
        aly = !reader.bad && al8 ? emitTwitchgiftGold(gold) : null;
      if (aly) {
        aly.open(gold);
      }
    });
    socket.on(1306, (reader) => {
      let boxId = reader.i32();
      if (!reader.bad && boxId !== 0) {
        ala(() => alv(boxId));
      }
    });
    function alv(boxId) {
      if (boxId === 9180 || boxId === 9221 || boxId === 9222) {
        let alx = map.get(boxId);
        if (!alx || !alx.visible) {
          buildLead(boxId, () => send.missed(boxId));
        }
        return;
      }
      buildLead(boxId, () => {
        send.receive(boxId);
        if (!goldView || !goldView.visible) {
          send.check();
        }
      });
    }
    socket.on(1307, (reader) => {
      let pack = readRecord123(reader);
      if (!(reader.bad || !al8)) {
        if (buildTouch3()) {
          bus.emit("twitchgift:pack", { pack: pack, t: al5, level: level(), take: send.take });
          return;
        }
        if (!packView) {
          packView = new PackView(ctx, { t: al5, items: items, level: level, send: send });
        }
        packView.show(pack);
      }
    });
    socket.on(1313, (reader) => {
      let record = readRecord124(reader);
      if (!(reader.bad || record.items.length === 0)) {
        if (!wuxuedanView) {
          wuxuedanView =
            buildTouch3() && a7k.tao
              ? a7k.tao({ items: items, take: send.choose })
              : new WuxuedanView2(ctx, { items: items, take: send.choose });
        }
        wuxuedanView.show(record);
      }
    });
    socket.on(1308, (reader) => {
      let alx = reader.i32();
      if (!(reader.bad || !al8)) {
        if (NUMBERS89.includes(alx)) {
          let aly = emitTwitchgiftSquirrel();
          if (aly.visible) {
            aly.win.open();
          } else {
            aly.open(alx === 3100 || alx === 3200 ? alx : 0);
          }
        } else {
          if (record.hammers.includes(alx)) {
            let alz = emitTwitchgiftHammer();
            if (alz.visible) {
              alz.win.open();
            } else {
              if (ctx.game.xserver && ctx.game.xserver.onHost) {
                notice(al5("#跨服服务器中，禁用此功能"));
                return;
              }
              alz.open(alx);
            }
          }
        }
      }
    });
    socket.on(1310, (reader) => {
      let status = reader.u8();
      if (!reader.bad && hammerView) {
        hammerView.onOpenStatus(status);
      }
    });
    socket.on(1311, (reader) => {
      let record = readRecord125(reader);
      if (!reader.bad && hammerView && hammerView.visible) {
        hammerView.onPreview(record.rate);
      }
    });
    socket.on(1312, (reader) => {
      let record = readRecord126(reader);
      if (!reader.bad && hammerView && hammerView.visible) {
        hammerView.onResult(record);
      }
    });
    aiv(DATA_TWITCHGIFT_JSON)
      .then((result) => {
        Object.assign(record, result);
        al8 = true;
        for (let aly of list.splice(0)) {
          aly();
        }
        let alx = items();
        if (alx) {
          alx.onChange((alz) => {
            if (alz === "bag" && hammerView) {
              hammerView.onBagChange();
            }
            if (alz === "defs") {
              if (hammerView) {
                hammerView.onDefs();
              }
              for (let alA of [goldView, ...map2.values()]) {
                if (alA) {
                  alA.onDefs();
                }
              }
            }
          });
        }
      })
      .catch((error) => {
        bus.emit("notice", { type: 1, text: "Không nạp được dữ liệu hòm quà" });
        console.error("twitchgift: không nạp được " + DATA_TWITCHGIFT_JSON, error);
      });
    bus.on("npc:function", (payload) => {
      if (!(!payload || !al8 || payload.func !== VALUE_187)) {
        payload.handled = true;
        emitTwitchgiftSquirrel().open(0);
      }
    });
    bus.on("item:bag-closed", () => {
      if (packView) {
        packView.win.close();
      }
    });
    bus.on("self:info", () => {
      list.length = 0;
      als();
    });
    bus.on("net:state", ({ state }) => {
      if (state === "closed") {
        als();
      }
    });
  },
});
var Rk = { Cake: 2880 };
var NUMBERS33 = { CakeInfo: 2890, CakeState: 2891 };
var VALUE_127 = 1;
var VALUE_221 = 2;
var VALUE_317 = 3;
var STATE_12 = 1;
var STATE_22 = 2;
var VALUE_2014 = 2014;
var FUNC_1042 = 1042;
function readRecord202(reader) {
  let al2 = reader.u8() === 1,
    seconds = reader.u16(),
    counts = [];
  for (let al6 = reader.u8(); al6 > 0 && !reader.bad; al6--) {
    counts.push(reader.i16());
  }
  let recipes = [];
  for (let al7 = reader.u8(); al7 > 0 && !reader.bad; al7--) {
    let item = reader.i32(),
      need = [];
    for (let ala = reader.u8(); ala > 0 && !reader.bad; ala--) {
      need.push({ item: reader.i32(), count: reader.i16() });
    }
    recipes.push({ item: item, need: need });
  }
  return reader.bad ? null : { on: al2, seconds: seconds, counts: counts, recipes: recipes };
}
function readRecord203(reader) {
  let record = {
    state: reader.u8(),
    seconds: reader.u16(),
    item: reader.i32(),
    count: reader.i16(),
  };
  return reader.bad ? null : record;
}
var Tl = {
  title: "Chế tạo",
  cook: "Nấu bánh",
  cooking: "Đang Nấu bánh",
  result: "Sau khi đổi nhận được vật phẩm:",
  have: "Vật phẩm có:",
  counts: (count) => "Ta muốn nấu " + count + " Bánh Chưng mừng để mừng Tết Nguyên Đán !",
  off: "Sự kiện Nồi Bánh Chưng chưa mở.",
};
var src29 = getSrc8("/art/res/ui/UIditu/2015chunjie/zhizuozongzi_bg.swf/0.png");
var NUMBERS34 = [16, 66, 116, 166, 216];
var VALUE_408 = 40;
var NUMBERS35 = { x: 80, y: 110, w: 162, h: 7 };
a97({
  name: "tet",
  init(al1) {
    al1.addStyle("css/twitchgift.css");
    al1.addStyle("css/tet.css");
    let { socket, bus } = al1,
      items = () => al1.game.items,
      al5 = (item) => (items() ? items().def(item) : undefined),
      al6 = (item) => (items() ? items().store.countOf(item) : 0),
      al7 = (id) => () =>
        al5(id)
          ? items().describe(
              { slot: 0, id: id, count: 1, quality: 1, dur: 0, innate: 0, stars: [], opts: [] },
              "bag",
            )
          : null,
      record = null,
      index = 0,
      index2 = 0,
      timer = 0,
      frameRequest = 0,
      ald = false,
      win = new Win4(al1.ui, {
        title: Tl.title,
        width: 360,
        height: 366,
        className: "tet-win",
        onClose: () => alr(),
      }),
      canvas = win.canvas,
      markX = 46,
      absElement = a86(a85("div", "tg-abs tet-bg"), markX, 2);
    absElement.style.backgroundImage = 'url("' + src29 + "\x22)";
    let absElement2 = a86(a85("div", "tg-abs"), markX, 2),
      bar = getBar3("barGreen", NUMBERS35.w, NUMBERS35.h);
    a86(bar.node, markX + NUMBERS35.x, 2 + NUMBERS35.y);
    let absElement3 = a86(a85("div", "tg-abs tet-text tet-yellow", Tl.result), 14, 148),
      absElement4 = a86(a85("div", "tg-abs"), 14, 168),
      absElement5 = a86(a85("div", "tg-abs tet-text tet-green"), 14, 210, 330),
      absElement6 = a86(a85("div", "tg-abs tet-text"), 14, 228, 330),
      absElement7 = a86(a85("div", "tg-abs"), 10, 250),
      absElement8 = a86(
        getBtn("tg-abs tet-btn", Tl.cook, LABELS96.second, () => sendCake()),
        135,
        322,
      );
    canvas.append(
      absElement,
      absElement2,
      bar.node,
      absElement3,
      absElement4,
      absElement5,
      absElement6,
      absElement7,
      absElement8,
    );
    function buildFaceCount() {
      absElement2.replaceChildren();
      absElement4.replaceChildren();
      absElement7.replaceChildren();
      if (!record) {
        return;
      }
      let recipe = record.recipes[index],
        count = record.counts[index2] || 1;
      recipe.need.forEach((item, index) => {
        if (index >= NUMBERS34.length) {
          return;
        }
        let anchor = a86(buildAbs4(al5(item.item)), NUMBERS34[index], VALUE_408),
          alB = al6(item.item),
          alC = a85(
            "span",
            "tg-face-count tet-need" + (alB < item.count * count ? " is-lack" : ""),
            alB + "/" + item.count * count,
          );
        anchor.append(alC);
        a8g(anchor, items, item.item, al7(item.item));
        absElement2.append(anchor);
      });
      record.recipes.forEach((recipe, index2) => {
        let anchor = a86(buildAbs4(al5(recipe.item)), index2 * 50, 0);
        anchor.select(index2 === index);
        anchor.classList.add("tet-pick");
        anchor.addEventListener("click", () => {
          if (!timer) {
            index = index2;
            buildFaceCount();
          }
        });
        a8g(anchor, items, recipe.item, al7(recipe.item));
        absElement4.append(anchor);
      });
      let alx = al5(recipe.item);
      absElement5.textContent = alx ? alx.name + "\x20x" + count : "";
      absElement6.textContent =
        Tl.have + "\x20" + (alx ? alx.name : "") + "\x20" + al6(recipe.item);
      record.counts.forEach((count, index) => {
        let check1 = getCheck1(() => {
          if (!timer) {
            index2 = index;
          }
          buildFaceCount();
        });
        check1.set(index === index2);
        a86(check1.node, 0, index * 22);
        let absElement = a86(
          a85("div", "tg-abs tet-text tet-count", Tl.counts(count)),
          22,
          index * 22 + 2,
          318,
        );
        absElement.addEventListener("click", () => check1.node.click());
        absElement7.append(check1.node, absElement);
      });
      a88(absElement8, record.on && !timer);
      absElement8.textContent = timer ? Tl.cooking : Tl.cook;
    }
    function alr() {
      clearTimeout(timer);
      cancelAnimationFrame(frameRequest);
      timer = 0;
      bar.set(0, 1);
      buildFaceCount();
    }
    function sendCake() {
      if (!(!record || timer)) {
        if (!record.on) {
          bus.emit("notice", { type: 1, text: Tl.off });
          return;
        }
        socket.send(Rk.Cake, (writer) =>
          writer.u8(VALUE_221).i32(VALUE_2014).u8(index).i16(record.counts[index2]),
        );
      }
    }
    function sendCake2(seconds) {
      let now = performance.now(),
        alx = seconds * 1000,
        aly = () => {
          bar.set(Math.min(performance.now() - now, alx), alx || 1);
          if (timer) {
            frameRequest = requestAnimationFrame(aly);
          }
        };
      timer = window.setTimeout(() => {
        cancelAnimationFrame(frameRequest);
        bar.set(1, 1);
        socket.send(Rk.Cake, (writer) => writer.u8(VALUE_317).i32(VALUE_2014));
      }, alx);
      buildFaceCount();
      aly();
    }
    socket.on(NUMBERS33.CakeInfo, (reader) => {
      let record2 = readRecord202(reader);
      if (record2 && record2.recipes.length > 0) {
        record = record2;
        if (items()) {
          items().askDefs(
            record2.recipes.flatMap((recipe) => [
              recipe.item,
              ...recipe.need.map((item) => item.item),
            ]),
          );
        }
        index = Math.min(index, record2.recipes.length - 1);
        index2 = Math.min(index2, record2.counts.length - 1);
        buildFaceCount();
      }
    });
    socket.on(NUMBERS33.CakeState, (reader) => {
      let record = readRecord203(reader);
      if (!(!record || !win.visible)) {
        if (record.state === STATE_12) {
          sendCake2(record.seconds);
        } else {
          timer = 0;
          alr();
          if (record.state === STATE_22) {
            bar.set(0, 1);
          }
        }
      }
    });
    bus.on("npc:function", (payload) => {
      if (!(!payload || payload.func !== FUNC_1042)) {
        payload.handled = true;
        if (!ald && items()) {
          ald = true;
          items().onChange((alw) => {
            if (win.visible && (alw === "bag" || alw === "defs")) {
              buildFaceCount();
            }
          });
        }
        win.open();
        socket.send(Rk.Cake, (writer) => writer.u8(VALUE_127).i32(VALUE_2014));
      }
    });
    bus.on("scene:enter", () => win.close());
    bus.on("net:state", ({ state }) => {
      if (state === "closed") {
        win.close();
      }
    });
    al1.onKey("Escape", () => {
      if (win.visible) {
        win.close();
      }
    });
    al1.game.tetCake = {
      win: win,
      get info() {
        return record;
      },
    };
  },
});
