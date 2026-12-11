import "./112-build-hud.js";
import { K as s } from "../game/network-and-world.js";
import {
  b as PACKET22,
  g as NUMBERS67,
  i as NUMBERS69,
  j as NUMBERS70,
  r as LABELS61,
  t as WindowView4,
} from "../social/mailbox.js";
import {
  c as PACKET58,
  d as PACKET59,
  e as VALUE_013,
  f as VALUE_176,
  g as VALUE_291,
  h as VALUE_177,
  i as VALUE_292,
  j as VALUE_361,
  k as VALUE_427,
  l as VALUE_10072,
  m as readRecord108,
  o as buildAlert3,
  s as SafeView,
  t as UpdateView,
  u as RenameView,
} from "../items/bag-password-window.js";
import { b as LABELS93 } from "../items/bag-password-labels.js";
import { a as a97 } from "../core/feature-registry.js";
import { g as buildAlert6 } from "../social/team-window-frame.js";
import { h as VALUE_77, x as adu, z as adv } from "../rendering/avatar-parts.js";
import { a as agG } from "../ui-kit/item-icon.js";
import { a as aif } from "../ui-kit/title-tooltip.js";
import { I as aiH, e as kind4 } from "../core/core-packets.js";
import { I as type7, m as ajm } from "../ui-kit/art-loader.js";
import { a as buildTouch3 } from "../ui-kit/touch-mode.js";
import { k as buildModePick } from "../ui-kit/window-placement.js";
import { B as aka } from "../ui-kit/art-cache.js";
import { buildHud3, ky } from "./112-build-hud.js";
var text12 = "Không dùng chức năng này trong server liên server";
a97({
  name: "mail",
  init(al1) {
    al1.addStyle("css/vscroll.css");
    al1.addStyle("css/mail.css");
    let store = new ky((alc, ald) => al1.socket.send(alc, ald)),
      emitNotice = (type, text) => al1.bus.emit("notice", { type: type, text: text }),
      win = new WindowView4(al1.ui, store, {
        items: () => al1.game.items,
        confirm: (text, run) =>
          buildAlert6(al1.ui, text, [
            { label: LABELS61.yes, run: run },
            { label: LABELS61.no, run() {} },
          ]),
      }),
      onClick = () => {
        if (!win.open && al1.game.xserver && al1.game.xserver.onHost) {
          emitNotice(1, text12);
          return;
        }
        win.toggle();
      };
    al1.bus.on("mail:m-noi", (payload) => Object.assign(payload, { win: win, store: store }));
    let hud = buildHud3(al1.ui, { onClick: onClick, counts: () => store.counts });
    store.onCounts = () => {
      win.onCounts();
      al1.bus.emit("mail:counts", {
        total: store.counts.total,
        unread: store.counts.unread,
        gifts: store.counts.gifts,
      });
    };
    store.onPage = () => win.onPage();
    store.onWarm = (warmIds) => win.warm(warmIds);
    store.onRow = (id) => win.onRow(id);
    store.onDetail = (alc) => win.onDetail(alc);
    store.onAttention = (attention) => {
      hud.setAttention(attention);
      al1.bus.emit("mail:attention", { on: attention });
    };
    store.onConfirm = (id) => win.askRemove(id);
    store.onConfirmMany = (_delMany) => win.askRemoveMany(_delMany);
    store.onTicks = () => win.onTicks();
    let al7 = 600,
      al8 = 0,
      al9 = 0,
      timer = 0;
    store.onNew = (alc) => {
      let gift = (alc.flags & NUMBERS67.Gift) !== 0;
      al1.bus.emit("mail:new", { id: alc.id, from: alc.from, title: alc.title, gift: gift });
      if (!win.open) {
        hud.arrive();
      }
      if (!ajm.on) {
        if (timer) {
          al8++;
          al9 += gift ? 1 : 0;
          return;
        }
        emitNotice(
          type7,
          "Phi cáp truyền thư: " +
            alc.from +
            ' gửi "' +
            alc.title +
            "\x22" +
            (gift ? " (có quà)" : ""),
        );
        timer = setTimeout(() => {
          timer = 0;
          if (al8 > 0) {
            emitNotice(
              type7,
              "Phi cáp truyền thư: thêm " +
                al8 +
                " phong thư mới" +
                (al9 > 0 ? "\x20(" + al9 + " thư có quà)" : ""),
            );
          }
          al8 = 0;
          al9 = 0;
        }, al7);
      }
    };
    store.onResult = (alc) => {
      if (alc.op === NUMBERS69.Delete && alc.code === NUMBERS70.OK && alc.id === win.picked) {
        win.picked = 0;
        win.renderDetail();
      }
    };
    al1.socket.on(PACKET22.Summary, (reader) => {
      store.handleSummary(reader);
      if (store.attention) {
        hud.arrive();
      }
    });
    al1.socket.on(PACKET22.Page, (reader) => store.handlePage(reader));
    al1.socket.on(PACKET22.Detail, (reader) => store.handleDetail(reader));
    al1.socket.on(PACKET22.New, (reader) => store.handleNew(reader));
    al1.socket.on(PACKET22.Result, (reader) => store.handleResult(reader));
    al1.onKey("KeyH", onClick);
    al1.onKey("Escape", () => {
      if (win.open) {
        win.setOpen(false);
      }
    });
    al1.bus.on("mail:open", () => {
      if (win.open) {
        win.setOpen(true);
      } else {
        onClick();
      }
    });
    al1.game.mail = { counts: () => store.counts, open: () => al1.bus.emit("mail:open") };
    al1.bus.on("scene:enter", () => hud.show(true));
    let emitMailCounts = () => {
      win.setOpen(false);
      store.reset();
      al1.bus.emit("mail:counts", store.counts);
      win.picked = 0;
      win.onPage();
      win.onCounts();
      win.renderDetail();
      hud.setAttention(false);
      al1.bus.emit("mail:attention", { on: false });
      hud.show(false);
    };
    al1.bus.on("net:state", ({ state }) => {
      if (state === "closed") {
        emitMailCounts();
      }
    });
    al1.bus.on("kick", emitMailCounts);
  },
});
function eht(name) {
  return String(name).replace(/^\[\d+\]/, "");
}
function V$(main, name) {
  if (main.cishaName !== undefined) {
    main.cishaName = name;
  } else {
    main.name = name;
  }
}
a97({
  name: "bagpass",
  init(al1) {
    al1.addStyle("css/bagpass.css");
    let { socket, bus, game } = al1,
      record = { has: false, unlocked: false },
      emitBagpassM = (what) => (arg) => bus.emit("bagpass:m", { what: what, arg: arg }),
      [first, second] = buildTouch3()
        ? [
            { show: emitBagpassM("safe"), close: emitBagpassM("close") },
            {
              show: emitBagpassM("update"),
              close: emitBagpassM("close"),
              forget: emitBagpassM("forget"),
            },
          ]
        : [
            new SafeView(al1.ui, {
              onSet: (trim, trim2) =>
                socket.send(PACKET58.Set, (writer) => writer.str(trim).str(trim2)),
              onOpen: (trim) => socket.send(PACKET58.Open, (writer) => writer.str(trim)),
            }),
            new UpdateView(al1.ui, {
              onChange: (trim, trim2, trim3) =>
                socket.send(PACKET58.Change, (writer) => writer.str(trim).str(trim2).str(trim3)),
              onForgetAsk: () => socket.send(PACKET58.Forget, (writer) => writer.u8(VALUE_013)),
              onForgetStart: () => socket.send(PACKET58.Forget, (writer) => writer.u8(VALUE_176)),
              onForgetCancel: () => socket.send(PACKET58.Forget, (writer) => writer.u8(VALUE_291)),
            }),
          ],
      rename = new RenameView(al1.ui, {
        onRename: (trim, keep) =>
          socket.send(PACKET58.Rename, (writer) => {
            writer.str(trim);
            writer.u8(keep ? 1 : 0);
          }),
        keepOld: true,
        sound: (ald) => bus.emit("audio:play", { id: ald ? "ui.open" : "ui.close" }),
      });
    bus.on("bagpass:m-noi", (payload) => {
      payload.rename = rename;
    });
    let goButton = null;
    function alb() {
      if (!goButton) {
        return;
      }
      let skin = record.has ? (record.unlocked ? "unlockButton" : "lockButton") : "nosetlockButton";
      if (goButton.dataset.skin !== skin) {
        goButton.dataset.skin = skin;
        aka(goButton, skin);
      }
    }
    let items = game.items;
    if (items && items.bag && items.bag.body) {
      goButton = agG("button", "bp-bag-btn bp-bag-safe");
      goButton.type = "button";
      aif(goButton, LABELS93["输入密码进行解锁"]);
      goButton.addEventListener("click", () => {
        goButton.blur();
        if (record.has) {
          if (record.unlocked) {
            socket.send(PACKET58.Lock);
          } else {
            first.show(2);
          }
        } else {
          buildAlert3(al1.ui, LABELS93["请您先设置安全锁！"]);
        }
      });
      let goButton2 = agG("button", "bp-bag-btn bp-bag-update");
      goButton2.type = "button";
      aif(goButton2, LABELS93["设置和更改密码"]);
      goButton2.addEventListener("click", () => {
        goButton2.blur();
        if (record.has) {
          second.show();
        } else {
          first.show(1);
        }
      });
      aka(goButton2, "setlockButton");
      items.bag.body.appendChild(goButton);
      items.bag.body.appendChild(goButton2);
      alb();
    }
    bus.on("bagpass:open", () => {
      if (game.self) {
        if (record.has) {
          if (record.unlocked) {
            socket.send(PACKET58.Lock);
          } else {
            first.show(2);
          }
        } else {
          first.show(1);
        }
      }
    });
    socket.on(PACKET59.State, (reader) => {
      let record2 = readRecord108(reader);
      if (record2) {
        record.has = record2.has;
        record.unlocked = record2.unlocked;
        alb();
        if (record2.done === VALUE_177 || record2.done === VALUE_427) {
          first.close();
        } else {
          if (record2.done === VALUE_292 || record2.done === VALUE_361) {
            second.close();
          }
        }
        bus.emit("bagpass:state", { has: record.has, unlocked: record.unlocked });
      }
    });
    socket.on(PACKET59.Forget, (reader) => {
      let token = reader.i32();
      if (!reader.bad) {
        second.forget(token);
      }
    });
    socket.on(PACKET59.EntityName, (reader) => {
      let id = reader.u32(),
        name = reader.str(),
        alh = reader.left >= 5,
        ali = alh ? reader.i32() : 0,
        sex = alh ? reader.u8() : 0;
      if (reader.bad) {
        return;
      }
      if (game.self && game.self.id === id) {
        game.self.name = name;
        if (al1.scene.main) {
          V$(al1.scene.main, name);
        }
        bus.emit("self:name", { id: id, name: name });
        rename.close();
      } else {
        let char = al1.scene.chars.get(id);
        if (char) {
          V$(char, name);
          if (alh && ali > 0) {
            s(char, ali, sex, al1.avatars);
          }
        }
      }
      let target = al1.scene.target;
      if (target && target.id === id && typeof game.emitTarget == "function") {
        game.emitTarget();
      }
      bus.emit("entity:name", { id: id, name: name });
    });
    bus.on("npc:function", (payload) => {
      if (!(!payload || payload.func !== VALUE_10072 || payload.handled)) {
        payload.handled = true;
        rename.show(game.self ? eht(game.self.name) : "");
      }
    });
  },
});
var j$ = Object.freeze({
  正在为您第一次进入游戏准备神雕: "Đang chuẩn bị Thần Điêu cho bạn chơi lần đầu",
});
var VALUE_2460 = 2460;
var VALUE_131 = 1;
var KIND_26 = 2;
aiH[VALUE_2460] = "S.BirdFly";
var VALUE_20001 = 20001;
var VALUE_200022 = 20002;
var VALUE_20212 = 20212;
var NUMBERS58 = Object.freeze([72, 0]);
var NUMBERS59 = Object.freeze([80, 155]);
var NUMBERS60 = Object.freeze([10, 0]);
var baseSpeed = 200;
var avatar = 777833;
var VALUE_145 = 145;
var NPC_ID_1656 = 1656;
var NPC_ID_1775 = 1775;
function HC(kind, from, to) {
  return kind === KIND_26 && to === VALUE_20001
    ? { out: null, in: NUMBERS58 }
    : kind === VALUE_131 && from === VALUE_200022 && to === VALUE_20212
      ? { out: NUMBERS59, in: NUMBERS60 }
      : kind === VALUE_131 && from === VALUE_20212 && to === VALUE_200022
        ? { out: NUMBERS60, in: NUMBERS59 }
        : null;
}
var eW = [
  [-1, -1],
  [0, -1],
  [1, -1],
  [1, 0],
  [1, 1],
  [0, 1],
  [-1, 1],
  [-1, 0],
];
function PC(list, record, index) {
  list[index] = record;
  let al4 = index + 1,
    al5 = Math.floor(al4 / 2);
  for (; al5 > 0;) {
    let al6 = list[al4 - 1],
      al7 = list[al5 - 1];
    if (al6.f < al7.f) {
      list[al4 - 1] = al7;
      list[al5 - 1] = al6;
      al4 = al5;
      al5 = Math.floor(al4 / 2);
    } else {
      return;
    }
  }
}
function iht(list, al2) {
  let al3 = list[0],
    al4 = al2 - 1;
  list[0] = list[al4];
  list.pop();
  let al5 = 0;
  for (; (al5 + 1) * 2 < al4;) {
    let al6 = list[al5],
      al7 = (al5 + 1) * 2,
      al8 = al7 + 1,
      al9 = list[al7 - 1],
      ala = al8 !== al4 ? list[al8 - 1] : null;
    if (ala != null) {
      if (al6.f < al9.f && al6.f < ala.f) {
        break;
      }
      if (al9.f <= ala.f) {
        if (al6.f > al9.f) {
          list[al5] = al9;
          list[al7 - 1] = al6;
          al5 = al7 - 1;
        } else {
          list[al5] = ala;
          list[al8 - 1] = al6;
          al5 = al8 - 1;
        }
      } else {
        if (al6.f > ala.f) {
          list[al5] = ala;
          list[al8 - 1] = al6;
          al5 = al8 - 1;
        } else {
          list[al5] = al9;
          list[al7 - 1] = al6;
          al5 = al7 - 1;
        }
      }
    } else {
      if (al6.f > al9.f) {
        list[al5] = al9;
        list[al7 - 1] = al6;
        al5 = al7 - 1;
      } else {
        break;
      }
    }
  }
  return al3;
}
function iW(x, y, x2, y2, w, h) {
  if (x === x2 && y === y2) {
    return null;
  }
  let al7 = (x, y) => x >= 0 && y >= 0 && x < w && y < h;
  if (!al7(x, y) || !al7(x2, y2)) {
    return null;
  }
  let al8 = (x, y) => y * w + x,
    list = [],
    map = new Map(),
    set = new Set(),
    record = {
      x: x,
      y: y,
      g: 0,
      h: (Math.abs(x - x2) + Math.abs(y - y2)) * 10,
      f: 0,
      parent: null,
    };
  record.f = record.g + record.h;
  let ald = 0;
  for (PC(list, record, ald++), map.set(al8(x, y), record); ;) {
    if (list.length === 0) {
      return null;
    }
    let parent = iht(list, ald--);
    set.add(al8(parent.x, parent.y));
    if (parent.x === x2 && parent.y === y2) {
      let list = [];
      for (let parent2 = parent; parent2 !== null; parent2 = parent2.parent) {
        list.push(parent2);
      }
      let int16Array = new Int16Array(list.length * 2);
      for (let ali = list.length - 1, alj = 0; ali >= 0; ali--, alj += 2) {
        int16Array[alj] = list[ali].x;
        int16Array[alj + 1] = list[ali].y;
      }
      return int16Array;
    }
    for (let index = 1; index <= 8; index++) {
      let x = parent.x + eW[index - 1][0],
        y = parent.y + eW[index - 1][1];
      if (!al7(x, y) || set.has(al8(x, y))) {
        continue;
      }
      let aln = index % 2 === 1;
      if (aln && (!al7(parent.x, y) || !al7(x, parent.y))) {
        continue;
      }
      let alo = parent.g + (aln ? 14 : 10),
        record = map.get(al8(x, y));
      if (record !== undefined) {
        if (alo < record.g) {
          record.g = alo;
          record.f = record.g + record.h;
          record.parent = parent;
          PC(list, record, list.indexOf(record));
        }
      } else {
        record = {
          x: x,
          y: y,
          g: alo,
          h: (Math.abs(x - x2) + Math.abs(y - y2)) * 10,
          f: 0,
          parent: parent,
        };
        record.f = record.g + record.h;
        PC(list, record, ald++);
        map.set(al8(x, y), record);
      }
    }
  }
}
function oW(path, baseSpeed, al3) {
  let al4 = 0;
  for (let al5 = 2; al5 < path.length; al5 += 2) {
    al4 += Math.hypot(path[al5] - path[al5 - 2], path[al5 + 1] - path[al5 - 1]) * al3;
  }
  return (al4 / baseSpeed) * 1000;
}
function aW(look, kind, value7) {
  let list = [];
  for (let al5 of look) {
    if (al5.kind !== kind && al5.kind !== value7) {
      list.push(al5);
    }
  }
  list.push({ kind: kind, avatar: avatar });
  return list;
}
var text13 = j$["正在为您第一次进入游戏准备神雕"];
var VALUE_0_88 = 0.88;
var onLost8 = 900;
var VALUE_80006 = 8000;
var VALUE_507 = 50;
var VALUE_10010 = 100;
var VALUE_300016 = 3000;
var VALUE_120000 = 120000;
var VALUE_652 = 65;
var VALUE_20007 = 2000;
var VALUE_4010 = 40;
function fht(value100) {
  return new Promise((resolve) => setTimeout(resolve, value100));
}
function pht(target) {
  return (
    !!target &&
    (target.tagName === "INPUT" ||
      target.tagName === "TEXTAREA" ||
      target.isContentEditable === true)
  );
}
a97({
  name: "bird",
  init(al1) {
    let { game, scene, socket, avatars, bus } = al1;
    al1.addStyle("css/bird.css");
    let record = null,
      list = [],
      timer = 0,
      record2 = null,
      record3 = null,
      element = document.createElement("div");
    element.className = "bird-block hidden";
    al1.ui.append(element);
    if (typeof window < "u" && typeof window.addEventListener == "function") {
      window.addEventListener(
        "keydown",
        (event) => {
          if (record2 !== null && !pht(event.target)) {
            event.stopImmediatePropagation();
          }
        },
        true,
      );
    }
    function ald() {
      clearTimeout(timer);
      timer = 0;
      if (list.length > 0 || !game.self || !avatars) {
        return;
      }
      let alk = avatars.acquire("clothes", "mid" + avatar, onLost8);
      if (alk) {
        list.push(alk);
      }
      let pickBag = adu(adv("mid" + game.self.body, game.self.look)),
        alm = pickBag ? avatars.acquire("clothes", pickBag, onLost8) : null;
      if (alm) {
        list.push(alm);
      }
    }
    function ale() {
      clearTimeout(timer);
      timer = 0;
      if (!(record !== null || record2 !== null)) {
        for (let alk of list) {
          avatars.release(alk);
        }
        list = [];
      }
    }
    function alf(value8000) {
      let all = performance.now() + value8000;
      return new Promise((resolve) => {
        let aln = () => {
          if (list.every((item) => item.ready || item.failed) || performance.now() >= all) {
            resolve();
            return;
          }
          setTimeout(aln, VALUE_507);
        };
        aln();
      });
    }
    function alg() {
      for (let index = 0; index < VALUE_4010 && buildModePick(); index++) {}
    }
    function alh(record) {
      record2 = null;
      element.classList.add("hidden");
      let all = record.c;
      if (all.path === record.path) {
        all.setTile(record.path[record.path.length - 2], record.path[record.path.length - 1]);
      }
      if (all.look === record.look) {
        all.look = record.old;
      }
      record.resolve();
    }
    function ali(main, x, y, x2, y2) {
      if (record2 !== null) {
        alh(record2);
      }
      let grid = scene.grid,
        path = grid ? iW(x, y, x2, y2, grid.w, grid.h) : null;
      if (path === null) {
        return Promise.resolve();
      }
      alg();
      main.setTile(x, y);
      if (main === scene.main) {
        scene.snapCamera();
      }
      let look = main.look,
        look2 = aW(look, kind4, VALUE_77);
      main.look = look2;
      main.walk(path, baseSpeed, false);
      element.classList.remove("hidden");
      return new Promise((resolve) => {
        record2 = {
          c: main,
          path: path,
          old: look,
          look: look2,
          until: game.nowMs + oW(path, baseSpeed, 25) + VALUE_300016,
          resolve: resolve,
        };
      });
    }
    scene.hooks.update.push(function (alk) {
      let all = record3;
      if (all !== null && alk >= all.at) {
        record3 = null;
        if (game.loadSeq === all.seq && game.loading) {
          bus.emit("audio:music", { id: all.id });
        }
      }
      let record = record2;
      if (record === null) {
        return;
      }
      let aln = record.c;
      if (scene.chars.get(aln.id) === aln && aln.path === record.path && alk < record.until) {
        aln.headY = VALUE_145;
        aln.headTarget = VALUE_145;
        return;
      }
      alh(record);
    });
    socket.on(VALUE_2460, (reader) => {
      let kind = reader.u8(),
        from = reader.i32(),
        to = reader.i32();
      if (!reader.bad) {
        record = { kind: kind, from: from, to: to };
        ald();
      }
    });
    bus.on("npc:menu", (payload) => {
      let level = game.attr ? game.attr.level : 0;
      if (
        payload &&
        (payload.npcId === NPC_ID_1775 || (payload.npcId === NPC_ID_1656 && level >= VALUE_652))
      ) {
        ald();
        if (record === null && record2 === null) {
          timer = setTimeout(ale, VALUE_120000);
        }
      }
    });
    let loadSeq = -1;
    bus.on("scene:loading", (payload) => {
      if (record !== null && payload && record.to === payload.id && loadSeq !== game.loadSeq) {
        loadSeq = game.loadSeq;
        bus.emit("audio:music", { id: 0 });
      }
    });
    bus.on("scene:load-failed", () => {
      record = null;
      if (record2 !== null) {
        alh(record2);
      }
      ale();
    });
    game.sceneShows.push({
      leave(alk) {
        let all = record,
          main = scene.main;
        if (
          all === null ||
          all.to !== alk ||
          main === null ||
          main.dead ||
          main.jumping ||
          !scene.info ||
          scene.info.id !== all.from
        ) {
          return null;
        }
        let aln = HC(all.kind, all.from, all.to);
        if (aln === null || aln.out === null) {
          return null;
        }
        let loadSeq = game.loadSeq;
        return (async () => {
          await alf(VALUE_80006);
          if (game.loadSeq === loadSeq && scene.main === main) {
            await ali(main, main.tx, main.ty, aln.out[0], aln.out[1]);
          }
        })();
      },
      arrive(id) {
        let all = record;
        record = null;
        let alm = all !== null && all.to === id ? HC(all.kind, all.from, all.to) : null,
          main = scene.main;
        if (alm === null || main === null) {
          ale();
          return null;
        }
        let loadSeq = game.loadSeq,
          alp = () => game.loadSeq === loadSeq && scene.main === main;
        record3 = {
          at: game.nowMs + VALUE_20007,
          seq: loadSeq,
          id: Number.parseInt(String(scene.info ? scene.info.bgSound : 0), 10) || 0,
        };
        return (async () => {
          try {
            if (all.kind === KIND_26) {
              bus.emit("scene:loading", {
                id: id,
                name: scene.info ? scene.info.name : "",
                progress: VALUE_0_88,
                stage: "ready",
                per: VALUE_0_88,
                text: text13,
              });
            }
            await alf(VALUE_80006);
            if (alp() && all.kind === KIND_26) {
              await fht(VALUE_10010);
            }
            if (alp()) {
              bus.emit("scene:reveal", { id: id });
              await ali(main, alm.in[0], alm.in[1], main.tx, main.ty);
            }
          } finally {
            ale();
          }
        })();
      },
    });
  },
});
