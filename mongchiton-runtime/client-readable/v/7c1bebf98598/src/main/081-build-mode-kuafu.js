import "./080-build-list.js";
import { a as PACKET27 } from "../war-mount/war-mount-window.js";
import { a as a97 } from "../core/feature-registry.js";
import {
  A as MarksView,
  B as BtnView,
  d as PACKET71,
  e as PACKET72,
  f as VALUE_625,
  h as acU,
  n as readRecord155,
  o as readRecord156,
  p as readRecord157,
  q as readRecord158,
  r as readRecord159,
  s as readRecord160,
  t as readRecord161,
  u as BtnView2,
  v as BtnView3,
  w as HudView,
  x as VsView,
  y as CastView,
  z as JingView,
} from "../arena/arena-hud.js";
import { f as BtnView4 } from "../arena/arena-window.js";
import { b as ade, g as adg } from "../arena/arena-window-frame.js";
import { b as readRecord180, c as readRecord181 } from "../items/item-store.js";
import { c as PACKET80 } from "../equipment/equipment-attributes.js";
import { f as buildTip3 } from "../hud/hud-frame.js";
import { b as aiv } from "../core/data-fetch.js";
import { f as aiA, h as aiC, i as aiD } from "../core/hotkeys-and-open-events.js";
import { a as buildTouch3 } from "../ui-kit/touch-mode.js";
import { f as getBox } from "../ui-kit/alert-dialog.js";
import { a as akc } from "../ui-kit/art-cache.js";
import { PACKET3 } from "./034-list-win-view.js";
var PACKET9 = Object.freeze({ List: 1900, Change: 1901, Input: 1902 });
var PACKET10 = Object.freeze({ List: 1910, Info: 1911, MaintIP: 1912, MapCount: 1913 });
var NUMBERS28 = Object.freeze({ Quiet: 0, Changed: 1, Routed: 2, Mobile: 3 });
var NUMBERS29 = Object.freeze({ Fast: 1, Good: 2, Busy: 3, Full: 4 });
function bq(count, al2) {
  return al2 > 0 && count >= al2
    ? NUMBERS29.Full
    : count > 80
      ? NUMBERS29.Busy
      : count >= 50
        ? NUMBERS29.Good
        : NUMBERS29.Fast;
}
var Fit = Object.freeze(
  new Set([PACKET9.Change, PACKET3.Enter, 421, 424, 426, 425, PACKET27.PhoBanStart]),
);
function buildYellow(root, al2, run) {
  let buildYellow = (al7) => ({ text: al2(al7), cls: "ar-yellow" }),
    buildRed = (al7) => ({ text: al2(al7), cls: "ar-red" }),
    text = [
      buildYellow("#队伍当前处于跨服战场报名状态"),
      buildRed("#以下操作将会导致整支队伍取消跨服战场的报名："),
      buildRed("#1：新增队伍成员"),
      buildRed("#2：请离队伍成员"),
      buildRed("#3：队员退出队伍"),
      buildRed("#4：变更队长"),
      buildRed("#5：队员换线"),
      buildRed("#6：队员进入副本"),
      buildYellow("#要进行以上操作需要先取消跨服战场报名，您确认要继续吗？"),
    ];
  return {
    close: getBox({
      root: root,
      cls: "ar-brk",
      text: text,
      buttons: [{ label: al2("#取消报名,继续操作"), run: run }, { label: al2("#保留报名") }],
    }).close,
  };
}
function kq(socket, root, al3, al4) {
  let yellow = null;
  socket.sendGate = (al6, al7) =>
    !Fit.has(al6) || !al4()
      ? false
      : (yellow && yellow.close(),
        (yellow = buildYellow(root, al3, () => {
          yellow = null;
          (socket.sendNow || socket.send).call(socket, al6, al7);
        })),
        true);
  return {
    dismiss() {
      if (yellow) {
        yellow.close();
        yellow = null;
      }
    },
  };
}
var VALUE_20197 = 20197;
var DATA_ARENA_JSON = "data/arena.json";
var VALUE_126 = 1;
var PANEL_2 = 2;
var npcId = 1680;
var sceneId = 20002;
var CHIEM_CO_THANH_CONG = "Chiếm cờ thành công";
var Yit = "#进入跨服战场倒计时：";
function buildModeKuafu(ctx, text, al3) {
  let record = {
      BagWindow: BtnView,
      ConquerWindow: BtnView4,
      ConfirmPanel: BtnView2,
      ResultPanel: BtnView3,
      BattleHud: HudView,
      ...al3,
    },
    { socket, bus } = ctx,
    al7 = adg(text),
    notice = (text, type = 0) => bus.emit("notice", { type: type, text: text }),
    al9 = (alB, alC) => socket.send(alB, alC),
    items = () => ctx.game.items || null,
    alb = false,
    owner = "arena",
    pickBag = (slot) =>
      alb
        ? (al9(PACKET71.BagMove, (writer) => writer.i16(slot).u8(VALUE_625).i16(0)), true)
        : false,
    buildModeKuafu = (alB) => {
      let alC = items();
      alB = !!alB && !!alC;
      if (
        !(alB && ctx.game.jump && ctx.game.jump.state && ctx.game.jump.state.mode) &&
        alB !== alb
      ) {
        alb = alB;
        if (alB) {
          alC.picker.acquire(owner, pickBag, () => {
            alb = false;
            ctx.ui.classList.remove("ar-mode-kuafu");
          });
        } else {
          if (alC) {
            alC.picker.release(owner);
          }
        }
        ctx.ui.classList.toggle("ar-mode-kuafu", alb);
      }
    },
    bag = new record.BagWindow(ctx.ui, al7, {
      claim: () => al9(PACKET71.Claim),
      refresh: () => al9(PACKET71.Bag),
      items: items,
      move: (slot, alC, slot2) =>
        al9(PACKET71.BagMove, (writer) => writer.i16(slot).u8(alC).i16(slot2)),
      batch: () => buildModeKuafu(!alb),
      batchOn: () => alb,
      bagOpen: () => !aiC() && bus.emit("item:bag-open"),
      inCross: aiC,
      useCross: (id, slot) => al9(PACKET80.Use, (writer) => writer.i32(id).i16(slot).i32(1)),
    });
  aiA(() => {
    bag.syncButtons();
    bag.render();
  });
  let alg = bag.close.bind(bag);
  bag.close = () => {
    buildModeKuafu(false);
    alg();
  };
  let alh = () => {
    let alB = items();
    if (!(!alB || !alB.bag || !alB.bag.root || alh.done)) {
      alh.done = true;
      alB.bag.root.addEventListener(
        "drop",
        (event) => {
          let dragging = bag.dragging;
          if (!acU(dragging)) {
            return;
          }
          event.preventDefault();
          event.stopPropagation();
          if (alB.drag) {
            alB.drag.from = 0;
          }
          bag.dragging = 0;
          let bagView = (alB.bag.bagViews || []).find(
            (bagView) => bagView.root === event.target || bagView.root.contains(event.target),
          );
          if (bagView) {
            bag.fetch(dragging, bagView.slot);
          }
        },
        true,
      );
    }
  };
  alh();
  let conquer = new record.ConquerWindow(ctx.ui, al7, {
      page: (alB) => al9(PACKET71.Rank, (writer) => writer.u8(alB)),
      open: () => al9(PACKET71.MyRank),
      start: () => al9(PACKET71.Register, (writer) => writer.u8(VALUE_126)),
      bag: () => bag.open(),
      player: (id) => bus.emit("rank:player-request", { id: id }),
      vote: (id, kind) => bus.emit("rank:vote-request", { id: id, kind: kind }),
      items: items,
      lunjian: () => {
        if (objects.team !== 0) {
          notice(al7("#跨服服务器中，禁用此功能"), 1);
          return;
        }
        bus.emit("travel:to", { sceneId: sceneId, npcId: npcId });
      },
      shop: () => {
        let record = { handled: false };
        bus.emit("arena:shop", record);
        if (!record.handled) {
          notice('Chức năng "' + al7("#声望商店购物") + '" chưa mở', 1);
        }
      },
      hsShow: () => bus.emit("hslk:conquer"),
      watch: (kind) => bus.emit("watch:open", { kind: kind }),
      bus: bus,
      notice: notice,
    }),
    confirm = new record.ConfirmPanel(ctx.ui, al7, (alB) =>
      al9(PACKET71.Reply, (writer) => writer.u8(VALUE_126).u8(alB ? 1 : 0)),
    ),
    result = new record.ResultPanel(ctx.ui, al7, () => al9(PACKET71.Exit)),
    hud = new record.BattleHud(ctx.ui, al7, () => bag.open()),
    vsView = new VsView(ctx.ui),
    cast = new CastView(ctx.ui),
    queue = new JingView(ctx.ui, al7, () => bag.open());
  for (let [first, second] of [
    [confirm, "show"],
    [result, "show"],
    [conquer, "open"],
    [bag, "open"],
  ]) {
    let alD = first[second].bind(first),
      alE = first.close.bind(first);
    first[second] = (...alF) => {
      let visible = first.visible,
        alH = alD(...alF);
      if (!visible && first.visible) {
        bus.emit("audio:play", { id: "ui.open" });
      }
      return alH;
    };
    first.close = (...alF) => {
      let visible = first.visible,
        alH = alE(...alF);
      if (visible && !first.visible) {
        bus.emit("audio:play", { id: "ui.close" });
      }
      return alH;
    };
  }
  let alp = false,
    timer = 0,
    alr = () => {
      if (timer) {
        window.clearInterval(timer);
        timer = 0;
      }
    },
    breakGate = kq(socket, ctx.ui, al7, () => alp);
  bus.on("rank:player", (payload) => conquer.onPlayer(payload));
  bus.on("rank:equip", (payload) => conquer.onEquip(payload));
  bus.on("rank:vote", (payload) => conquer.onVote(payload));
  bus.on("hslk:rank", (hsRank) => conquer.setHsRank(hsRank));
  bus.on("hslk:my-rank", (hsStatus) => conquer.setHsStatus(hsStatus));
  bus.on(
    "arena:bag-open",
    (payload) => !(payload && payload.ifClosed && bag.visible) && bag.open(),
  );
  if (buildTouch3()) {
    let alF = conquer.showTab.bind(conquer);
    conquer.showTab = (alG, alH) => {
      if (alG === 0) {
        conquer.close();
        bus.emit("arena:open-hoason");
      } else {
        alF(alG, alH);
      }
    };
    bus.on("arena:hs-nut", (payload) => {
      if (typeof conquer.api[payload] == "function") {
        conquer.api[payload]();
      }
    });
  } else {
    bus.on("arena:rules", () =>
      conquer.rules.visible ? conquer.rules.close() : conquer.rules.open(),
    );
    bus.on("arena:open-hoason", () => {
      if (ctx.game.self !== null) {
        conquer.openHoaSon();
      }
    });
  }
  let objects = new MarksView(ctx, {
      capture: (id) => al9(PACKET71.Capture, (writer) => writer.u32(id)),
      charm: (id) => al9(PACKET71.Charm, (writer) => writer.u32(id)),
    }),
    open = ade("ar-zhengfu hidden", "", () => (conquer.visible || !aiD()) && conquer.toggle());
  open.setAttribute("aria-label", al7("#征服"));
  buildTip3(open, () => al7("#查看“跨服擂台与战场信息”"), "is-white");
  ctx.ui.append(open);
  let documentElement = typeof document < "u" ? document.documentElement : null,
    buildArena = (alG) => {
      if (documentElement && documentElement.classList) {
        documentElement.classList.toggle("vl-arena", alG);
      }
    },
    emitArenaState = () => {
      buildArena(false);
      hud.hide();
      vsView.hide();
      cast.hide();
      result.close();
      objects.setTeam(0);
      bag.setArena(false);
      bus.emit("arena:state", { team: 0 });
    };
  bus.on("watch:stop", emitArenaState);
  bus.on("watch:list-open", () => conquer.close());
  bus.on("arena:open", () => {
    if (ctx.game.self !== null) {
      conquer.open();
    }
  });
  bus.on("activity:panel", (payload) => {
    if (payload && payload.panel === PANEL_2 && ctx.game.self !== null) {
      payload.handled = true;
      conquer.open();
    }
  });
  let arena = false;
  bus.on("hslk:state", (payload) => {
    arena = !!(payload && payload.inLine);
    if (objects.team === 0) {
      bag.setArena(arena);
    }
  });
  bus.on("tyvo:state", (payload) => {
    if (objects.team === 0 && !arena) {
      bag.setArena(!!(payload && payload.inArena));
    }
  });
  bus.on("scene:enter", (payload) => {
    alh();
    open.classList.remove("hidden");
    cast.hide();
    if (objects.team !== 0 && !objects.inArena()) {
      emitArenaState();
    }
    if (arena && (payload && payload.id) !== VALUE_20197) {
      arena = false;
      if (objects.team === 0) {
        bag.setArena(false);
      }
    }
  });
  let alA = () => {
    alp = false;
    alr();
    breakGate.dismiss();
    open.classList.add("hidden");
    queue.hide();
    confirm.close();
    conquer.close();
    bag.close();
    emitArenaState();
  };
  bus.on("net:state", (payload) => {
    if (payload && payload.state === "closed") {
      alA();
    }
  });
  bus.on("kick", alA);
  bus.on("self:dead", () => cast.hide());
  ctx.onKey("Escape", () => {
    if (alb) {
      buildModeKuafu(false);
    } else {
      if (conquer.rules.visible) {
        conquer.rules.close();
      } else {
        if (bag.visible) {
          bag.close();
        } else {
          if (conquer.visible) {
            conquer.close();
          }
        }
      }
    }
  });
  return {
    confirm: (alG) => confirm.show(alG),
    status: (alG) => {
      bus.emit("arena:queue", { on: !!alG.on });
      confirm.stopTimer();
      alp = alG.on;
      if (!alG.on) {
        breakGate.dismiss();
      }
      if (alG.on) {
        confirm.close();
        queue.show(alG.seconds);
      } else {
        queue.hide();
      }
    },
    countdown: (seconds) => {
      alr();
      let seconds2 = seconds.seconds;
      if (!(seconds2 <= 0)) {
        timer = window.setInterval(() => {
          if (ctx.scene.main) {
            ctx.scene.float(ctx.scene.main, al7(Yit) + seconds2, "countdown", ctx.game.nowMs);
          }
          seconds2--;
          if (seconds2 <= 0) {
            alr();
          }
        }, 1000);
      }
    },
    captureBar: (alG) => cast.show(al7("#占领旗帜中"), alG.seconds * 1000),
    captureResult: (alG) => {
      cast.hide();
      notice(alG.ok ? CHIEM_CO_THANH_CONG : alG.reason, alG.ok ? 0 : 1);
    },
    info: (alG) => {
      bus.emit("arena:info", alG);
      hud.set(alG);
      vsView.set(alG.yellow.objective, alG.blue.objective);
      objects.setRoster(alG.yellow.members, alG.blue.members);
    },
    result: (alG) => {
      cast.hide();
      result.show(alG);
    },
    flags: (flags) => objects.setFlags(flags),
    team: (alG) => {
      if (alG.team === 0) {
        emitArenaState();
        return;
      }
      objects.setTeam(alG.team);
      buildModeKuafu(false);
      bag.setArena(true);
      buildArena(true);
      bus.emit("arena:state", { team: alG.team });
    },
    charm: (id) => objects.addCharm(id),
    charmGone: (alG) => objects.remove(alG.id),
    rank: (muc) => conquer.setRank(muc),
    myRank: (alG) => conquer.setMyRank(alG.onRank, alG.count),
    bag: (alG) => bag.set(alG),
    prestige: (alG) => bus.emit("arena:prestige", alG),
    parts: {
      bag: bag,
      conquer: conquer,
      confirm: confirm,
      result: result,
      hud: hud,
      vs: vsView,
      cast: cast,
      queue: queue,
      objects: objects,
      open: open,
      breakGate: breakGate,
    },
  };
}
a97({
  name: "arena",
  init(ctx) {
    let { socket } = ctx;
    ctx.addStyle("css/arena.css");
    ctx.addStyle("css/xem-tran-tab.css");
    let modeKuafu = null,
      list = [],
      al5 = (al7, al8, readRecord) =>
        socket.on(al7, (ala) => {
          let record = readRecord(ala);
          if (!ala.bad) {
            if (modeKuafu) {
              modeKuafu[al8](record);
            } else {
              if (list.length < 256) {
                list.push([al8, record]);
              }
            }
          }
        });
    al5(PACKET72.Confirm, "confirm", readRecord155);
    al5(PACKET72.Status, "status", (reader) => {
      let al8 = reader.u8() === 1;
      return { on: al8, seconds: al8 ? reader.i16() : 0 };
    });
    al5(PACKET72.CaptureBar, "captureBar", (reader) => ({ seconds: reader.u8() }));
    al5(PACKET72.CaptureResult, "captureResult", (reader) => {
      let ok = reader.u8() === 1;
      return { ok: ok, reason: ok ? "" : reader.str() };
    });
    al5(PACKET72.InfoFlag, "info", (reader) => readRecord156(reader, true));
    al5(PACKET72.InfoPk, "info", (reader) => readRecord156(reader, false));
    al5(PACKET72.ResultFlag, "result", (reader) => readRecord157(reader, true));
    al5(PACKET72.ResultPk, "result", (reader) => readRecord157(reader, false));
    al5(PACKET72.Flags, "flags", readRecord158);
    al5(PACKET72.Team, "team", (reader) => ({ team: reader.u8() }));
    al5(PACKET72.Charm, "charm", readRecord159);
    al5(PACKET72.CharmGone, "charmGone", (reader) => ({ id: reader.u32() }));
    al5(PACKET72.Rank, "rank", readRecord160);
    al5(PACKET72.MyRank, "myRank", (reader) => ({ onRank: reader.u8() === 1, count: reader.u8() }));
    al5(PACKET72.Bag, "bag", (reader) => {
      let record = readRecord161(reader, readRecord181);
      readRecord180(reader, (al9) => record.items.find((item) => item.slot === al9));
      return record;
    });
    al5(PACKET72.Prestige, "prestige", (reader) => ({ value: reader.i32() }));
    al5(PACKET72.Countdown, "countdown", (reader) => ({ seconds: reader.u8() }));
    let promise = buildTouch3()
      ? new Promise((resolve) => {
          let record = { ok: resolve, da: false };
          ctx.bus.emit("arena:m-lop", record);
          if (!record.da) {
            ctx.bus.on("arena:m-san", resolve);
          }
        })
      : null;
    Promise.all([aiv(DATA_ARENA_JSON), promise])
      .then(([first, second]) => {
        modeKuafu = buildModeKuafu(ctx, first.text || {}, second || undefined);
        let al9 = list;
        list = [];
        for (let [first, second] of al9) {
          modeKuafu[first](second);
        }
      })
      .catch((error) => {
        akc.error(
          "arena",
          "không nạp được " + DATA_ARENA_JSON + ", đấu trường 3vs3 không có giao diện:",
          error,
        );
      });
  },
});
var VLCM_BAN_DA_TAB_DA_XEM = "vlcm_ban_da_tab_da_xem";
function Vit(al1, origin) {
  return ((al1 && al1.frameOrigins && al1.frameOrigins[0]) || origin) + "/auto";
}
export { NUMBERS28, NUMBERS29, PACKET10, PACKET9, VLCM_BAN_DA_TAB_DA_XEM, Vit, bq };
