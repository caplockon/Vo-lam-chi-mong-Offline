import "./077-cyc-view.js";
import { a as VALUE_140, b as VALUE_241, c as PopMaskView } from "../quests/cycle-task-tip.js";
import { H as a27, O as a2c } from "../quests/assassin-quest.js";
import {
  P as VALUE_159,
  a as PACKET48,
  b as a4v,
  c as VALUE_1943,
  d as VALUE_1961,
  e as readRecord101,
  i as VALUE_1014,
  j as VALUE_523,
  m as readRecord102,
  z as VALUE_012,
} from "../quests/quest-dialog-text.js";
import { a as a97 } from "../core/feature-registry.js";
import { a as LABELS101 } from "../quests/daily-quest-labels.js";
import { a as abH, b as abI, d as buildBtn4 } from "../ui-kit/activity-item-slot.js";
import { c as LABELS109 } from "../rewards/welfare-art.js";
import { o as VALUE_10014 } from "../equipment/equipment-attributes.js";
import { a as buildTouch3 } from "../ui-kit/touch-mode.js";
import { a as akc, s as LABELS122, x as akr } from "../ui-kit/art-cache.js";
import { CycView } from "./077-cyc-view.js";
a97({
  name: "looptask",
  init(al1) {
    let { game, socket, bus } = al1,
      tasks = game.tasks;
    if (!tasks || !tasks.store || !tasks.loop) {
      akc.warn("looptask", "chưa có hệ nhiệm vụ (features/npc): bỏ qua phần nhiệm vụ vòng");
      return;
    }
    al1.addStyle("css/looptask.css");
    let store = tasks.store,
      al7 = () => (game.items && game.items.store ? game.items.store.countOf(VALUE_1014) : 0),
      emitMallQuote = () => bus.emit("mall:quote", { itemId: VALUE_1014 }),
      sendComplete = (ald, ale, slot, id, alh) =>
        socket.send(PACKET48.Complete, (writer) =>
          writer
            .i32(ald)
            .i32(ale)
            .i16(slot)
            .i32(id)
            .u8(alh ? 1 : 0),
        ),
      popups = new PopMaskView(al1.ui, { items: () => game.items });
    function alb(value1, id) {
      let easier = value1 === VALUE_241 ? PACKET48.Easier : PACKET48.Richer;
      popups.tip(
        value1,
        al7() > 0,
        () => socket.send(easier, (writer) => writer.i32(id)),
        emitMallQuote,
      );
    }
    let cyc = new CycView(
      al1.ui,
      { level: tasks.level, party: () => store.party, items: () => game.items },
      {
        go: tasks.goTo,
        easier: (id) => alb(VALUE_241, id),
        richer: (id) => alb(VALUE_140, id),
        toggle: (ald) => bus.emit("audio:play", { id: ald ? "ui.open" : "ui.close" }),
      },
    );
    socket.on(a4v.State, (reader) => {
      let record = readRecord102(reader);
      if (!reader.bad) {
        store.loops.set(record.id, record);
        tasks.refresh();
      }
    });
    tasks.loop.complete = (ald, ale) => {
      let loop = store.loops.get(ale),
        store2 = game.items && game.items.store ? game.items.store : null;
      if (loop && loop.pickItem > 0 && store2) {
        let alh = store2.def(loop.pickItem),
          list = [];
        for (let slot of store2.slots.values()) {
          if (slot.id === loop.pickItem && slot.slot >= VALUE_10014) {
            list.push({
              slot: slot.slot,
              id: slot.id,
              count: slot.count,
              icon: alh ? alh.icon : 0,
              name: alh ? alh.name : "",
            });
          }
        }
        list.sort((left, right) => left.slot - right.slot);
        if (tasks.loop.tuNop) {
          tasks.loop.tuNop(
            list.length ? () => sendComplete(ald, ale, list[0].slot, 0, false) : null,
          );
          return;
        }
        popups.submitItem(list, (slot) => sendComplete(ald, ale, slot, 0, false));
        return;
      }
      if (loop && loop.pickMount > 0 && game.mounts) {
        let alk = game.mounts.rideId(),
          list = game.mounts
            .list()
            .filter(
              (item) => item.horseId === loop.pickMount && (!loop.restOnly || item.id !== alk),
            ),
          onSubmit = (id) => sendComplete(ald, ale, 0, id, false);
        if (tasks.loop.tuNop) {
          tasks.loop.tuNop(list.length ? () => onSubmit(list[0].id) : null);
          return;
        }
        let onInfo = (alo) => game.mounts.show(alo);
        if (buildTouch3()) {
          bus.emit("mount:m-nop", { list: list, onSubmit: onSubmit, onInfo: onInfo });
        } else {
          popups.submitRide(list, onSubmit, onInfo);
        }
        return;
      }
      sendComplete(ald, ale, 0, 0, false);
    };
    tasks.loop.easier = (id) => alb(VALUE_241, id);
    tasks.loop.richer = (id) => alb(VALUE_140, id);
    tasks.loop.quick = (ald) => {
      let alert = tasks.panel && tasks.panel.alert;
      if (alert) {
        if (al7() >= VALUE_523) {
          alert.ask(
            LABELS101["想直接完成任务吗？"]
              .split("\x0a")
              .map((text) => ({ text: text, tone: "blue20" })),
            () => sendComplete(0, ald, 0, 0, true),
            { ok: LABELS101["确定"], cancel: LABELS101["取消"] },
          );
          return;
        }
        alert.ask(
          [
            { text: LABELS101["想直接完成任务吗？只要您的背包中"], tone: "blue20" },
            { text: LABELS101["拥有五个“赏善罚恶令”道具，即可"], tone: "blue20" },
            { text: LABELS101["直接完成日常任务"], tone: "blue20" },
            { text: LABELS101["很抱歉，您的背包中“赏善罚恶令”"], tone: "warn" },
            { text: LABELS101["不足五个"], tone: "warn" },
          ],
          emitMallQuote,
          { ok: LABELS101["商城购买"], cancel: LABELS101["取消"] },
        );
      }
    };
    bus.on("daily:benefit-open", () => socket.send(VALUE_1943));
    socket.on(VALUE_1961, (reader) => {
      let record = readRecord101(reader);
      if (!reader.bad) {
        bus.emit("daily:todo", {
          groups: a2c(record, {
            task: (taskId) => {
              let info = store.infos.get(taskId),
                task = store.tasks.get(taskId);
              if (task && task.state !== VALUE_012) {
                bus.emit("task:open", { taskId: taskId });
              } else {
                if (info && info.acceptNpc && info.acceptNpc.id > 0) {
                  tasks.goTo({
                    npcId: info.acceptNpc.id,
                    sceneId: info.acceptNpc.sceneId,
                    x: info.acceptNpc.x,
                    y: info.acceptNpc.y,
                  });
                }
              }
            },
            pve: (npcId) => tasks.goTo({ npcId: npcId, sceneId: 0, x: 0, y: 0 }),
          }),
        });
      }
    });
    bus.on("task:result", (payload) => {
      if (!payload || !payload.ok || payload.act !== VALUE_159) {
        return;
      }
      let info = store.infos.get(payload.taskId),
        task = store.tasks.get(payload.taskId),
        loop = store.loops.get(payload.taskId);
      if (info && task && loop && loop.active && a27(info.type)) {
        cyc.show(info, task, loop);
      }
    });
    bus.on("self:info", () => {
      popups.close();
      cyc.close();
    });
    game.loopTask = { cyc: cyc, popups: popups };
  },
});
var VALUE_511 = 5;
var VALUE_592 = 59;
var VALUE_20303 = 20303;
var NUMBERS27 = Object.freeze([5, 10, 15, 20]);
var VALUE_32767 = 32767;
function getAcceptBtn(al1, cancel, x, y, al5) {
  return abI(buildBtn4("dl-abs dl-second " + al1, cancel, LABELS109.second, al5), x, y);
}
function buildAbs13(al1, name) {
  let al3 = abH("div", "dl-abs " + al1);
  akr(al3, LABELS122.UI, name).then((result) => al3.classList.toggle("has-art", result));
  return al3;
}
export { NUMBERS27, VALUE_20303, VALUE_32767, VALUE_511, VALUE_592, buildAbs13, getAcceptBtn };
