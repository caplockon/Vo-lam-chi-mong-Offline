import "./020-tracker-view.js";
import {
  F as a25,
  G as a26,
  P as LABELS84,
  ca as ACCEPTABLE,
  ea as a2v,
  fa as PanelView,
  p as a2H,
} from "../quests/assassin-quest.js";
import {
  $ as readRecord94,
  B as VALUE_271,
  E as VALUE_157,
  F as VALUE_273,
  G as VALUE_351,
  H as VALUE_828,
  P as VALUE_159,
  Q as VALUE_275,
  R as VALUE_354,
  S as VALUE_423,
  V as VALUE_166,
  W as VALUE_277,
  Y as readRecord95,
  Z as readRecord96,
  _ as readRecord97,
  aa as readRecord98,
  ba as readRecord99,
  ca as readRecord100,
  n as PACKET49,
  o as PACKET50,
  p as VALUE_168,
  r as VALUE_011,
  t as VALUE_279,
  z as VALUE_012,
} from "../quests/quest-dialog-text.js";
import { a as a97 } from "../core/feature-registry.js";
import { d as getDir } from "../rendering/walk-grid.js";
import { a as ah1 } from "../chat/chat-box.js";
import { a as ah8 } from "../core/gm-tools.js";
import { l as aiq } from "../hud/hud-frame.js";
import { h as aiC } from "../core/hotkeys-and-open-events.js";
import { x as VALUE_3221225472 } from "../core/core-packets.js";
import { F as type5, H as type6 } from "../ui-kit/art-loader.js";
import { a as buildTouch3 } from "../ui-kit/touch-mode.js";
import { d as ajP } from "../ui-kit/window-placement.js";
import { a as akc } from "../ui-kit/art-cache.js";
import { LABELS4 } from "./018-parts.js";
import { DialogView, u6 } from "./019-dialog-view.js";
import { ABLE, CURRENT, T0, TrackerView, _0, x0 } from "./020-tracker-view.js";
var wd = VALUE_3221225472;
var VALUE_34 = 3;
var VALUE_55 = 5;
var VALUE_93 = 9;
var VALUE_3004 = 300;
var VALUE_200003 = 20000;
var VALUE_50002 = 5000;
var yX = { 15: "attr:reset-open" };
function f6(al1, al2, al3, al4) {
  return Math.max(Math.abs(al1 - al3), Math.abs(al2 - al4));
}
a97({
  name: "npc",
  init(al1) {
    let { game, scene, socket, bus } = al1;
    al1.addStyle("css/npc.css");
    let store = new x0(),
      record = {
        pending: null,
        auto: 0,
        autoOpen: 0,
        tayWalk: false,
        chain: null,
        level: 0,
        dirty: false,
        fromBar: false,
        greeting: false,
        lastTaskAt: 0,
        npcTrip: null,
      },
      level = () => (game.attr ? game.attr.level : 1),
      emitNotice = (text, type = 0) => bus.emit("notice", { type: type, text: text }),
      ala = (alG, npcId, id) => socket.send(alG, (writer) => writer.i32(npcId).i32(id)),
      loop = { complete: null, easier: null, richer: null, quick: null },
      alc = (id) => {
        let info = store.infos.get(id);
        return info !== undefined && a26(info.type);
      },
      dialog = new DialogView(
        al1.ui,
        {
          sex: () => (game.self ? game.self.sex : 0),
          level: level,
          copper: () => (game.attr ? game.attr.copper : 0),
          info: (alG) => store.infos.get(alG),
          loop: (id) => store.loops.get(id),
        },
        {
          accept: (npcId, id) => ala(PACKET49.TaskAccept, npcId, id),
          talk: (npcId, id) => ala(PACKET49.TaskTalk, npcId, id),
          complete: (npcId, id) => {
            if (loop.complete && alc(id)) {
              loop.complete(npcId, id);
            } else {
              ala(PACKET49.TaskComplete, npcId, id);
            }
          },
          notice: (text) => emitNotice(text),
          guide: (kind, alH) => bus.emit("npc:guide", { kind: kind, ...(alH || {}) }),
          transfer: (npcId, sceneId) => {
            emitNotice("Đang chuẩn bị truyền tống", type6);
            socket.send(PACKET49.Transfer, (writer) => writer.i32(npcId).i32(sceneId));
          },
          extraRows: (menu) => {
            let record = { npcId: menu.npcId, rows: [] };
            bus.emit("npc:menu", record);
            return record.rows.filter((row) => row && (row.tip || typeof row.run == "function"));
          },
          func: (menu, func) => {
            if (func.kind === VALUE_168) {
              bus.emit("shop:open", { npcId: menu.npcId, shopType: menu.shopType });
              return true;
            }
            let alI = yX[func.id];
            if (alI) {
              bus.emit(alI);
              return true;
            }
            let record = {
              npcId: menu.npcId,
              func: func.id,
              name: func.name,
              handled: false,
              trans: menu.trans.filter((tran) => tran.func === func.id),
              go: (alK) =>
                socket.send(PACKET49.Transfer, (writer) => writer.i32(menu.npcId).i32(alK)),
            };
            bus.emit("npc:function", record);
            if (!record.handled) {
              emitNotice(
                'Chức năng "' +
                  func.name +
                  '" chưa mở, xin ' +
                  (game.self && game.self.sex === 1 ? "cô nương" : "thiếu hiệp") +
                  " quay lại sau",
                1,
              );
            }
            return record.handled;
          },
        },
      );
    function goTo(alG) {
      if (!game.canAct || !scene.info) {
        return;
      }
      let record2 = alG;
      if (record2.npcId > 0) {
        let char = scene.chars.get(wd + record2.npcId);
        if (char) {
          bus.emit("travel:cancel");
          game.interact(char);
          return;
        }
        let npc = store.npcs.get(record2.npcId);
        if (npc && !(record2.sceneId > 0)) {
          record2 = { npcId: npc.id, sceneId: npc.sceneId, x: npc.x, y: npc.y };
        }
      }
      if (!(record2.sceneId > 0)) {
        return;
      }
      game.setTarget(null);
      record.npcTrip =
        record2.npcId > 0 ? { npcId: record2.npcId, tx: record2.x, ty: record2.y } : null;
      let walk =
        record2.npcId > 0
          ? { sceneId: record2.sceneId, tx: record2.x, ty: record2.y, npcId: record2.npcId }
          : { sceneId: record2.sceneId, tx: record2.x, ty: record2.y };
      if (alG.bay) {
        bus.emit("auto:bay", { sceneId: record2.sceneId, walk: walk });
      } else {
        bus.emit("travel:to", walk);
      }
    }
    function goNext(alG) {
      let info = store.infos.get(alG);
      if (!info) {
        emitNotice(LABELS4["该任务不存在"], type5);
        return;
      }
      let task = store.tasks.get(alG),
        alJ = (acceptNpc) =>
          acceptNpc && acceptNpc.id > 0
            ? { npcId: acceptNpc.id, sceneId: acceptNpc.sceneId, x: acceptNpc.x, y: acceptNpc.y }
            : null;
      if (!task || task.state === VALUE_012) {
        let alL = alJ(info.acceptNpc);
        if (alL) {
          goTo(alL);
        }
        return;
      }
      if (task.state !== VALUE_271) {
        for (let alM of [VALUE_157, VALUE_351, VALUE_828, VALUE_273]) {
          let index = info.objectives.findIndex(
            (objective, index) =>
              objective.kind === alM &&
              task.counts[index] !== undefined &&
              task.counts[index] >= 0 &&
              task.counts[index] < objective.need,
          );
          if (index < 0) {
            continue;
          }
          let objective = info.objectives[index];
          if (objective.kind === VALUE_273) {
            goTo({
              npcId: objective.id,
              sceneId: objective.sceneId,
              x: objective.x,
              y: objective.y,
            });
          } else {
            if (objective.sceneId > 0) {
              goTo({ npcId: 0, sceneId: objective.sceneId, x: objective.x, y: objective.y });
            }
          }
          return;
        }
      }
      let alK = alJ(info.endNpc);
      if (alK) {
        goTo(alK);
      }
    }
    let alg = u6(al1.ui, goNext, () => {
        if (panel.isOpen) {
          panel.open();
        } else {
          panel.open();
          panel.setTab(ACCEPTABLE);
        }
      }),
      alh = () => {
        let list = [];
        for (let task of store.tasks.values()) {
          let info = store.infos.get(task.id);
          if (
            task.state === VALUE_271 &&
            info &&
            info.objectives.some(
              (objective) => objective.kind === VALUE_157 || objective.kind === VALUE_351,
            )
          ) {
            list.push({ id: task.id, name: info.name });
          }
        }
        return list;
      },
      emitTaskLink = (alG) => {
        bus.emit("task:link");
        goTo(alG);
      };
    function sendTaskAcceptable() {
      if (!store.ableAsked && game.self) {
        store.ableAsked = true;
        socket.send(PACKET49.TaskAcceptable);
      }
    }
    let extra = (able) => {
        let record = { able: able, name: "", rows: [] };
        bus.emit("task:extra", record);
        return record;
      },
      sendTaskAbandon = (taskId, alH) =>
        panel.alert.ask(
          alH
            ? a2H.CANCEL_ASK.map((text, index) => ({ text: text, tone: index ? "red" : "blue20" }))
            : [{ text: a2H.DROP_ASK, tone: "blue20" }],
          () => socket.send(PACKET49.TaskAbandon, (writer) => writer.i32(taskId)),
        );
    bus.on("cisha:cancel", (payload) => sendTaskAbandon(payload.taskId, true));
    let trackerView = new TrackerView(
        al1.ui,
        { level: level, cisha: () => store.cisha, extra: extra },
        {
          go: emitTaskLink,
          cishaDrop: (id, alH) => sendTaskAbandon(id, alH),
          tab: (alG) => {
            if (alG === ABLE) {
              sendTaskAcceptable();
            }
          },
          open: (taskId) => bus.emit("task:open", { taskId: taskId }),
        },
      ),
      aln = new T0(al1, store),
      flag = false,
      trackerShown = () => (game.settings ? !game.settings.on("hideTaskTrack") : !flag),
      panel = new PanelView(
        al1.ui,
        {
          level: level,
          party: () => store.party,
          trackerShown: trackerShown,
          debug: () => ah8(),
          items: () => game.items,
          cisha: () => store.cisha,
          extra: extra,
        },
        {
          go: emitTaskLink,
          abandonExtra: (id) => bus.emit("task:extra-abandon", { id: id }),
          abandon: (id) => socket.send(PACKET49.TaskAbandon, (writer) => writer.i32(id)),
          skip: (alG) => socket.send(PACKET49.TaskDebug, (writer) => writer.u8(VALUE_166).i32(alG)),
          get: (alG) => socket.send(PACKET49.TaskDebug, (writer) => writer.u8(VALUE_277).i32(alG)),
          easier: (id) => loop.easier && loop.easier(id),
          richer: (id) => loop.richer && loop.richer(id),
          quick: (id) => loop.quick && loop.quick(id),
          next: (alG) => {
            bus.emit("task:link");
            goNext(alG);
          },
          tab: (alG) => {
            if (alG === ACCEPTABLE) {
              sendTaskAcceptable();
            }
            bus.emit("task:panel", { kind: "tab", tab: alG === ACCEPTABLE ? "able" : "accepted" });
          },
          toggle: (open) => {
            bus.emit("audio:play", { id: open ? "ui.open" : "ui.close" });
            bus.emit("task:panel", { kind: "open", open: open });
          },
          select: (taskId, state) =>
            bus.emit("task:panel", { kind: "select", taskId: taskId, state: state }),
          showTracker: (alG) => {
            if (game.settings) {
              game.settings.set("hideTaskTrack", alG ? 0 : 1);
            } else {
              flag = !alG;
              trackerView.box.classList.toggle("tt-off", flag);
            }
            panel.syncCheck();
          },
        },
      );
    if (typeof fetch == "function") {
      ah1()
        .then(() => {
          record.dirty = true;
        })
        .catch(() => {});
      bus.on("gm:tools", () => {
        record.dirty = true;
      });
    }
    socket.on(PACKET50.TaskSelf, (reader) => {
      let record2 = readRecord99(reader);
      if (!reader.bad) {
        store.party = record2.party;
        record.dirty = true;
        record.greeting = true;
        record.lastTaskAt = game.nowMs;
      }
    });
    socket.on(PACKET50.TaskInfo, (reader) => {
      let record2 = readRecord96(reader);
      if (!reader.bad) {
        store.setInfo(record2);
        record.lastTaskAt = game.nowMs;
      }
    });
    socket.on(PACKET50.TaskUpdate, (reader) => {
      let record2 = readRecord97(reader);
      if (!reader.bad) {
        if (!store.infos.has(record2.id)) {
          akc.warn(
            "npc",
            "server báo trạng thái nhiệm vụ " + record2.id + " trước khi gửi thông tin của nó",
          );
        }
        store.applyUpdate(record2);
        record.dirty = true;
        record.lastTaskAt = game.nowMs;
        if (!record.greeting) {
          alg.track(alh());
        }
      }
    });
    socket.on(PACKET50.TaskMarks, (reader) => {
      let marks = readRecord94(reader);
      if (!reader.bad) {
        store.setMarks(marks);
      }
    });
    socket.on(PACKET50.TaskResult, (reader) => {
      let record2 = readRecord98(reader);
      if (reader.bad) {
        return;
      }
      let info = store.infos.get(record2.taskId);
      if (record2.ok && record2.act === VALUE_159 && info) {
        if (info.objectives.some((objective) => objective.kind === VALUE_157)) {
          record2.targetKind = "monster";
        } else {
          if (info.objectives.some((objective) => objective.kind === VALUE_828)) {
            record2.targetKind = "mount";
          }
        }
      }
      bus.emit("task:result", record2);
      if (!record2.ok) {
        return;
      }
      let name = info ? info.name : "",
        main = scene.main,
        alL = info !== undefined && a26(info.type);
      switch (record2.act) {
        case VALUE_159:
          emitNotice(alL ? a25.ACCEPT_OK : LABELS84.ACCEPT_OK, type6);
          if (main && !alL) {
            scene.float(main, LABELS84.FLOAT_ACCEPT.replace("$0", name), "exp", game.nowMs);
          }
          if (!alL && info) {
            alg.accepted(record2.taskId, name);
          }
          break;
        case VALUE_354:
          emitNotice(alL ? a25.HANDIN_OK : LABELS84.HANDIN_OK, type6);
          aln.playHandIn(game.nowMs);
          if (main) {
            scene.float(main, LABELS84.FLOAT_HANDIN, "exp", game.nowMs);
          }
          break;
        case VALUE_423:
          emitNotice(alL ? a25.ABANDON_OK : LABELS84.ABANDON_OK, type6);
          break;
        default:
          break;
      }
      if (
        (record2.act === VALUE_275 || record2.act === VALUE_354) &&
        record2.npcId > 0 &&
        scene.chars.has(wd + record2.npcId)
      ) {
        record.chain = { act: record2.act, taskId: record2.taskId, npcId: record2.npcId };
        socket.send(PACKET49.Talk, (writer) => writer.i32(record2.npcId));
      }
    });
    socket.on(PACKET50.Event, (reader) => {
      let eventNpcs = readRecord100(reader);
      if (eventNpcs && scene.info) {
        scene.setEventNpcs(eventNpcs);
        bus.emit("scene:npcs", { npcs: scene.info.npcs });
      }
    });
    socket.on(PACKET50.Menu, (reader) => {
      let record2 = readRecord95(reader);
      if (reader.bad || !scene.info) {
        return;
      }
      let npc = scene.info.npcs.find((npc) => npc.id === record2.npcId);
      if (!npc) {
        return;
      }
      if (record.auto === record2.npcId) {
        record.auto = 0;
        if (
          record2.funcs.length === 0 &&
          record2.tasks.length === 0 &&
          record2.trans.length === 0
        ) {
          return;
        }
        record.autoOpen = record2.npcId;
      } else {
        if (record2.npcId !== record.autoOpen) {
          record.autoOpen = 0;
        }
      }
      let char = scene.chars.get(wd + record2.npcId),
        main = scene.main;
      if (record2.face && char && main && (main.px !== char.px || main.py !== char.py)) {
        char.dir = getDir(main.px - char.px, main.py - char.py);
      }
      let chain = record.chain;
      record.chain = null;
      if (chain && chain.npcId === record2.npcId) {
        let task = null;
        if (chain.act === VALUE_275) {
          task = record2.tasks.find((task) => task.id === chain.taskId && task.state === VALUE_279);
        } else {
          task = record2.tasks.find((task) => {
            let info = store.infos.get(task.id);
            return task.state === VALUE_011 && info !== undefined && info.premise === chain.taskId;
          });
        }
        if (task) {
          dialog.open(record2, npc, task);
        }
        return;
      }
      dialog.open(record2, npc);
    });
    game.onNpcClick = (alG) => {
      record.pending = { charId: alG.id, npcId: alG.cfgId, until: game.nowMs + VALUE_200003 };
    };
    let alr = new _0(),
      nowMs = -1000000000,
      alu = (alG) => {
        let id = game.self ? game.self.id : 0;
        if (id !== 0 && alG && (alG.attackerId === id || alG.targetId === id)) {
          nowMs = game.nowMs;
        }
      };
    bus.on("combat:swing", alu);
    bus.on("combat:hit", alu);
    bus.on("combat:death", (payload) =>
      alu(payload && { attackerId: payload.killerId, targetId: payload.targetId }),
    );
    let buildHold = () =>
        [...document.querySelectorAll(".lead-tip, .lead-level")].some(
          (item) =>
            !item.classList.contains("lead-hold") &&
            item.getClientRects().length > 0 &&
            getComputedStyle(item).visibility !== "hidden",
        ),
      alw = -1,
      alx = -1,
      keyWalking = false,
      alz = false,
      alA = () => {
        let main = scene.main,
          state = game.auto && game.auto.state,
          status = game.trochien && game.trochien.status;
        return (
          keyWalking &&
          !main.moving &&
          !main.jumping &&
          game.canAct &&
          !game.autoAttack &&
          game.pursueId === 0 &&
          game.arriveNpc === 0 &&
          record.pending === null &&
          !(state && state.isStart) &&
          !(status && status.isRunning) &&
          game.nowMs - nowMs > VALUE_50002 &&
          ajP().every((item) => item === dialog.box || item.closest(".npcm")) &&
          !buildHold()
        );
      },
      sendTalk = (alG) => {
        let main = scene.main;
        if (!buildTouch3() || !main || game.loading || !scene.info) {
          return;
        }
        let alI = !main.moving && !main.jumping;
        if (main.moving) {
          alz = false;
          keyWalking = !main.jumping && (game.keyWalking || record.tayWalk);
        }
        if (!(main.tx !== alw || main.ty !== alx) && !(alI && !alz)) {
          return;
        }
        alz = alI;
        alw = main.tx;
        alx = main.ty;
        let list = [];
        for (let npc of scene.info.npcs) {
          let char = scene.chars.get(wd + npc.id);
          if (char) {
            list.push({ id: npc.id, x: char.tx, y: char.ty });
          }
        }
        let auto = alr.step(list, main.tx, main.ty, alG, alA(), alI);
        if (alI) {
          keyWalking = false;
        }
        if (auto !== 0 && !(dialog.isOpen && dialog.npcId === auto)) {
          record.auto = auto;
          socket.send(PACKET49.Talk, (writer) => writer.i32(auto));
        }
      };
    bus.on("self:walk", (payload) => {
      record.tayWalk = !!(payload && payload.tay);
    });
    scene.hooks.update.push((alG) => {
      sendTalk(alG);
      let main = scene.main,
        pending = record.pending;
      if (pending) {
        let char = scene.chars.get(pending.charId);
        if (!main || !char || scene.target !== char || alG > pending.until) {
          record.pending = null;
        } else {
          let alK = f6(main.tx, main.ty, char.tx, char.ty);
          if (alK <= VALUE_34 || (!main.moving && alK <= VALUE_55)) {
            record.pending = null;
            socket.send(PACKET49.Talk, (writer) => writer.i32(pending.npcId));
          }
        }
      }
      if (dialog.isOpen) {
        let char = scene.chars.get(wd + dialog.npcId),
          VALUE_9 = dialog.npcId === record.autoOpen ? 2 : VALUE_93;
        if (!main || !char || f6(main.tx, main.ty, char.tx, char.ty) > VALUE_9) {
          dialog.close();
        }
      }
      if (!dialog.isOpen) {
        record.autoOpen = 0;
      }
      if (record.dirty) {
        record.dirty = false;
        let alN = store.list();
        trackerView.render(alN);
        panel.render(alN);
        buildDot();
      }
      if (record.greeting && alG - record.lastTaskAt > VALUE_3004) {
        record.greeting = false;
        alg.track(alh());
        let task = [...store.tasks.values()].find(
          (task) => task.state !== VALUE_012 && store.infos.has(task.id),
        );
        if (task) {
          let info = store.infos.get(task.id),
            targetKind = info.objectives.some((objective) => objective.kind === VALUE_157)
              ? "monster"
              : info.objectives.some((objective) => objective.kind === VALUE_351)
                ? "goods"
                : "";
          setTimeout(() => bus.emit("task:init", { targetKind: targetKind }), 0);
        }
      }
    });
    scene.hooks.drawOver.push((alG, alH) => aln.draw(alG, alH));
    bus.on("task:extra-changed", () => {
      trackerView.refresh();
      panel.render(panel.entries);
      buildDot();
    });
    let text = "";
    function buildDot() {
      if (scene.info && store.tasks.size > 0) {
        sendTaskAcceptable();
      }
      let dots = a2v(store.list(), { able: extra(true), accepted: extra(false) });
      panel.setDots(dots);
      let ready = dots.ready || dots.able,
        alI = aiq("task");
      if (alI) {
        let element = alI.querySelector(":scope > .hud-dot");
        if (!element) {
          element = document.createElement("span");
          element.className = "hud-dot";
          alI.append(element);
        }
        element.classList.toggle("hidden", !ready);
      }
      let alJ = dots.ready + "|" + dots.able;
      if (alJ !== text) {
        text = alJ;
        game.tasks.dots = { ...dots, on: ready };
        bus.emit("task:dot", game.tasks.dots);
      }
    }
    bus.on("self:info", () => {
      alg.reset();
      record.greeting = false;
      store.reset();
      record.pending = null;
      record.chain = null;
      dialog.close();
      panel.close();
      trackerView.render([]);
      panel.render([]);
      buildDot();
    });
    let alE = () => {
      if (dialog.isOpen && dialog.npcId !== record.autoOpen) {
        dialog.close();
      }
    };
    bus.on("self:walk", alE);
    bus.on("self:jump", alE);
    bus.on("self:attr", (payload) => {
      if (payload.level !== record.level) {
        record.level = payload.level;
        record.dirty = true;
      }
    });
    bus.on("scene:enter", () => {
      record.pending = null;
      record.auto = 0;
      record.autoOpen = 0;
      alr.reset();
      alw = -1;
      record.chain = null;
      dialog.close();
      store.marks.clear();
      record.dirty = true;
      trackerView.show();
    });
    bus.on("guide:side-task", () => alg.side());
    bus.on("travel:ended", (payload) => {
      let npcId = payload && payload.npcId > 0 ? payload.npcId : 0;
      if (npcId === 0) {
        return;
      }
      let target = payload.ok ? scene.chars.get(wd + npcId) : null,
        npcTrip = record.npcTrip;
      record.npcTrip = null;
      if (
        target &&
        npcTrip &&
        npcTrip.npcId === npcId &&
        npcTrip.tx === payload.tx &&
        npcTrip.ty === payload.ty &&
        (payload.tx !== target.tx || payload.ty !== target.ty)
      ) {
        bus.emit("notice", { type: 23, text: LABELS4["请使用轻功继续寻找该NPC"] });
        bus.emit("npc:need-jump", { npcId: npcId });
        return;
      }
      if (target && game.canAct) {
        game.interact(target);
      }
    });
    bus.on("settings:changed", (payload) => {
      if (payload && payload.key === "hideTaskTrack") {
        panel.syncCheck();
        if (payload.value === 0) {
          trackerView.setTab(CURRENT);
        }
      }
    });
    if (typeof window < "u" && typeof window.addEventListener == "function") {
      window.addEventListener("resize", () => trackerView.resetPosition());
    }
    let alF = () => {
      if (scene.info) {
        panel.toggle();
      }
    };
    bus.on("ui:function", (payload) => {
      if (!(!payload || payload.name !== "task" || aiC())) {
        record.fromBar = true;
        Promise.resolve().then(() => {
          record.fromBar = false;
        });
        alF();
      }
    });
    al1.onKey("KeyQ", () => {
      if (record.fromBar) {
        record.fromBar = false;
        return;
      }
      alF();
    });
    bus.on("task:open", (payload) => {
      if (scene.info) {
        if (payload && payload.taskId > 0) {
          panel.showTask(payload.taskId);
        } else {
          panel.open();
        }
      }
    });
    game.tasks = {
      store: store,
      goTo: goTo,
      dialog: dialog,
      panel: panel,
      level: level,
      goNext: goNext,
      dots: { ready: false, able: false, on: false },
      loop: loop,
      refresh: () => {
        record.dirty = true;
      },
    };
    al1.onKey("Escape", () => dialog.close());
  },
});
