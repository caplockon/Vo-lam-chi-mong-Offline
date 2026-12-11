import "./090-build-window.js";
import { a as PACKET27, c as NUMBERS71 } from "../war-mount/war-mount-window.js";
import {
  A as VALUE_156,
  B as VALUE_271,
  E as VALUE_157,
  F as VALUE_273,
  G as VALUE_351,
  f as VALUE_355,
  g as VALUE_522,
  z as VALUE_012,
} from "../quests/quest-dialog-text.js";
import { H as type6, o as ajn } from "../ui-kit/art-loader.js";
import { a as akC } from "../core/event-bus.js";
import { d as khe } from "../core/environment.js";
import {
  DA_TAT_CHE_DO_TU_CHOI,
  Kk,
  LABELS38,
  LABELS39,
  Nat,
  PACKET11,
  PACKET12,
  Pat,
  Rat,
  VALUE_120002,
  VALUE_15003,
  VALUE_240000,
  VALUE_300000,
  VALUE_3000002,
  VALUE_3000003,
  VALUE_305,
  VALUE_5009,
  VALUE_512,
  VALUE_60000,
  VALUE_80004,
  VALUE_812,
  kinds2,
  qk,
  text10,
} from "./090-build-window.js";
function nK(al1) {
  let match = Rat.exec(String(al1 || "").trim());
  return match ? !(match[1] && LABELS38.includes(match[1].toLowerCase())) : null;
}
function H_(al1, spotLevel, al3 = () => false, kinds = kinds2) {
  for (let { info, task, loop } of al1) {
    if (
      !kinds.includes(info.type) ||
      al3(info.id) ||
      (loop && (loop.pickItem > 0 || loop.pickMount > 0))
    ) {
      continue;
    }
    let al8 = (acceptNpc, act) => ({
      kind: "npc",
      act: act,
      taskId: info.id,
      npcId: acceptNpc.id,
      sceneId: acceptNpc.sceneId,
      x: acceptNpc.x,
      y: acceptNpc.y,
      name: info.name,
    });
    if (task.state === VALUE_271) {
      if (spotLevel >= info.endLevel && info.endNpc.id > 0 && info.endNpc.sceneId > 0) {
        return al8(info.endNpc, "handin");
      }
      continue;
    }
    if (task.state === VALUE_012) {
      if (
        spotLevel >= info.level &&
        (info.upLevel <= 0 || spotLevel <= info.upLevel) &&
        info.acceptNpc.id > 0 &&
        info.acceptNpc.sceneId > 0
      ) {
        return al8(info.acceptNpc, "accept");
      }
      continue;
    }
    if (task.state === VALUE_156) {
      for (let index = 0; index < info.objectives.length; index++) {
        let objective = info.objectives[index];
        if (!((task.counts[index] || 0) >= objective.need)) {
          if (!(objective.sceneId > 0)) {
            break;
          }
          if (objective.kind === VALUE_273) {
            return al8(
              { id: objective.id, sceneId: objective.sceneId, x: objective.x, y: objective.y },
              "talk",
            );
          }
          if (objective.kind === VALUE_157 || objective.kind === VALUE_351) {
            return {
              kind: "kill",
              taskId: info.id,
              sceneId: objective.sceneId,
              x: objective.x,
              y: objective.y,
              name: info.name,
            };
          }
          break;
        }
      }
    }
  }
  return { kind: "grind" };
}
function buildOff3(al1) {
  let al2 = (al6) => (typeof al1.querySelector == "function" ? al1.querySelector(al6) : null),
    al3 = [al2(".pk-revive"), al2(".pb-revive")].find(
      (item) => item && !item.classList.contains("hidden"),
    );
  if (!al3) {
    return false;
  }
  let buildOff = (...al6) => {
      for (let al7 of al6) {
        let element = al3.querySelector(al7);
        if (element && !element.disabled && !element.classList.contains("is-off")) {
          return element;
        }
      }
      return null;
    },
    off = buildOff(".pk-rv-here", ".pb-revive-here") || buildOff(".pk-rv-town", ".pb-revive-town");
  if (off) {
    off.click();
  }
  return !!off;
}
function F_(dialog, al2) {
  if (dialog.next) {
    dialog.underEl.click();
    return true;
  }
  if (al2) {
    for (let al4 of dialog.listEl.querySelectorAll(".npc-task")) {
      if (String(al4.textContent).includes("]" + al2 + "(")) {
        al4.click();
        return true;
      }
    }
  }
  let element = dialog.listEl.querySelector(".npc-leave");
  if (element) {
    element.click();
  } else {
    dialog.close();
  }
  return false;
}
function sendStop(al1, auto) {
  let { game, scene, socket } = al1,
    state = {
      on: false,
      kinds: kinds2,
      goal: null,
      goalKey: "",
      tries: 0,
      waitUntil: 0,
      nextAt: 0,
      traveling: false,
      travelDeadline: 0,
      skip: new Map(),
      spot: null,
      spotLevel: 0,
      spotAt: 0,
      spotAsked: 0,
      bai: { hoi: 0, lan: 0, ds: null, gui: 0, ta: false, nghi: 0 },
      zhenqi: -1,
      sitting: false,
      sitUntil: 0,
      satForZero: false,
      diedAt: 0,
      status: "",
    },
    element = document.createElement("div");
  element.className = "af-selfplay-status t-sys-tip hidden";
  al1.ui.appendChild(element);
  function al8(status) {
    if (state.status !== status) {
      state.status = status;
      element.textContent = status ? "Tự chơi: " + status : "";
    }
  }
  let emitNotice = (text) => akC.emit("notice", { type: type6, text: text }),
    ala = () => game.tasks || null,
    getSpotLevel = () => (game.attr ? game.attr.level : 1);
  function sendStop(alp, alq = "") {
    if (state.on !== alp) {
      if (alp && auto.tuLamNv && auto.tuLamNv.dangChay) {
        emitNotice(text10);
        return;
      }
      state.on = alp;
      state.goal = null;
      state.goalKey = "";
      state.tries = 0;
      state.waitUntil = 0;
      state.nextAt = 0;
      state.traveling = false;
      state.diedAt = 0;
      element.classList.toggle("hidden", !alp);
      al8(alp ? "bắt đầu" : "");
      if (!alp) {
        state.kinds = kinds2;
        akC.emit("travel:cancel");
        if (auto.state.isStart) {
          auto.stop();
        }
        if (state.bai.ta) {
          socket.send(PACKET27.Stop);
        }
        state.bai = { hoi: 0, lan: 0, ds: null, gui: 0, ta: false, nghi: 0 };
      }
      emitNotice(alp ? Nat : alq || DA_TAT_CHE_DO_TU_CHOI);
      akC.emit("auto:selfplay", { on: alp });
    }
  }
  function buildOff(alp) {
    let element = typeof al1.ui.querySelector == "function" ? al1.ui.querySelector(alp) : null;
    return !element ||
      element.disabled ||
      element.classList.contains("is-off") ||
      element.classList.contains("hidden")
      ? null
      : element;
  }
  function ale(diedAt) {
    if (state.diedAt === 0) {
      state.diedAt = diedAt;
    }
    al8("đang chờ hồi sinh");
    if (!(diedAt - state.diedAt < VALUE_15003) && buildOff3(al1.ui)) {
      state.diedAt = diedAt;
    }
  }
  function alf(dialog) {
    let goal = state.goal,
      alr = ala(),
      info =
        goal && goal.kind === "npc" && dialog.npcId === goal.npcId && alr
          ? alr.store.infos.get(goal.taskId)
          : null;
    if (!F_(dialog, info ? info.name : "")) {
      state.waitUntil = 0;
    }
  }
  function emitTravelCancel(diedAt) {
    if (state.sitting) {
      if (state.zhenqi > 0 || diedAt >= state.sitUntil) {
        let off = buildOff(".mount-sit");
        if (off && scene.main && scene.main.sitting) {
          off.click();
        }
        state.sitting = false;
        state.satForZero = state.zhenqi <= 0;
        return false;
      }
      al8("ngồi đả toạ vì cạn chân khí");
      return true;
    }
    if (
      state.zhenqi !== 0 ||
      state.satForZero ||
      auto.state.isStart ||
      (scene.main && scene.main.moving)
    ) {
      return false;
    }
    let off = buildOff(".mount-sit");
    return off
      ? (akC.emit("travel:cancel"),
        off.click(),
        (state.sitting = true),
        (state.sitUntil = diedAt + VALUE_60000),
        al8("ngồi đả toạ vì cạn chân khí"),
        true)
      : false;
  }
  function alh(goal, diedAt) {
    let alr = ala();
    if (auto.state.isStart) {
      auto.stop();
      return;
    }
    if ((state.traveling && diedAt < state.travelDeadline) || diedAt < state.waitUntil) {
      return;
    }
    if (state.tries >= VALUE_512) {
      state.skip.set(goal.taskId, diedAt + VALUE_300000);
      emitNotice(
        'Tự chơi: tạm bỏ nhiệm vụ "' + goal.name + '" (không làm được), chuyển việc khác.',
      );
      return;
    }
    state.tries++;
    state.waitUntil = diedAt + VALUE_80004;
    let als = goal.act === "accept" ? "nhận" : goal.act === "handin" ? "trả" : "trò chuyện";
    al8("tới NPC để " + als + ' nhiệm vụ "' + goal.name + "\x22");
    alr.goTo({ npcId: goal.npcId, sceneId: goal.sceneId, x: goal.x, y: goal.y, bay: true });
  }
  function emitTravelCancel2(spot, status, spotAsked) {
    let main = scene.main,
      alu =
        scene.info && scene.info.id === spot.sceneId ? Kk(main.tx, main.ty, spot.x, spot.y) : 1 / 0;
    if (auto.state.isStart) {
      if (alu > VALUE_305) {
        auto.stop();
      } else {
        al8(status);
      }
      return;
    }
    if (alu <= VALUE_812) {
      if (spotAsked >= state.waitUntil) {
        state.waitUntil = spotAsked + 2000;
        akC.emit("travel:cancel");
        auto.start();
        al8(status);
      }
      return;
    }
    if ((state.traveling && spotAsked < state.travelDeadline) || spotAsked < state.waitUntil) {
      return;
    }
    state.waitUntil = spotAsked + 2000;
    al8("đi tới bãi quái" + (spot.name ? "\x20" + spot.name : ""));
    let alv = ala();
    if (alv) {
      alv.goTo({ npcId: 0, sceneId: spot.sceneId, x: spot.x, y: spot.y, bay: true });
    } else {
      akC.emit("travel:to", { sceneId: spot.sceneId, tx: spot.x, ty: spot.y });
    }
  }
  function sendTrainOpen(spotAsked) {
    let bai = state.bai;
    if (!khe || spotAsked < bai.nghi) {
      return false;
    }
    let status = game.trochien && game.trochien.status;
    if (status && status.isRunning) {
      return status.mode !== NUMBERS71.TRAIN
        ? false
        : ((bai.gui = 0), al8("Train quái bãi đã chọn"), true);
    }
    if (bai.gui) {
      return spotAsked - bai.gui < VALUE_120002
        ? true
        : ((bai.gui = 0), (bai.ta = false), (bai.nghi = spotAsked + VALUE_3000003), false);
    }
    if (bai.ds === null) {
      return bai.lan >= 3
        ? ((bai.lan = 0), (bai.hoi = 0), (bai.nghi = spotAsked + VALUE_3000003), false)
        : (spotAsked - bai.hoi >= 5000 &&
            ((bai.hoi = spotAsked),
            bai.lan++,
            socket.send(PACKET27.TrainOpen, (writer) => writer.i32(0)),
            al8("tìm bãi Train quái")),
          true);
    }
    let als = bai.ds;
    bai.ds = null;
    bai.hoi = 0;
    bai.lan = 0;
    return als.length
      ? (socket.send(PACKET27.TrainStart, (writer) => {
          writer.u8(als.length);
          for (let alv of als) {
            writer.i32(alv.sceneID).i32(alv.monsterID).i16(alv.x).i16(alv.y);
          }
        }),
        (bai.gui = spotAsked),
        (bai.ta = true),
        al8("bắt đầu Train quái bãi đã chọn"),
        true)
      : ((bai.nghi = spotAsked + VALUE_3000003), false);
  }
  function sendSpot(spotAsked) {
    if (sendTrainOpen(spotAsked)) {
      return;
    }
    let spotLevel = getSpotLevel();
    if (!(
      !(
        state.spot !== null &&
        state.spotLevel === spotLevel &&
        spotAsked - state.spotAt < VALUE_3000002
      ) &&
      ((spotAsked - state.spotAsked >= 3000 || state.spotAsked === 0) &&
        ((state.spotAsked = spotAsked), socket.send(PACKET11.Spot), al8("tìm bãi quái hợp cấp")),
      state.spot === null)
    )) {
      if (!(state.spot.sceneId > 0)) {
        if (!auto.state.isStart && spotAsked >= state.waitUntil) {
          state.waitUntil = spotAsked + 5000;
          auto.start();
        }
        al8("treo máy tại chỗ");
        return;
      }
      emitTravelCancel2(
        state.spot,
        "đánh quái hợp cấp (" + state.spot.name + " cấp " + state.spot.level + ")",
        spotAsked,
      );
    }
  }
  function step(diedAt) {
    let main = scene.main;
    if (!game.self || game.loading || !main || !scene.info) {
      return;
    }
    if (main.dead) {
      ale(diedAt);
      return;
    }
    state.diedAt = 0;
    let alr = ala();
    if (alr && alr.dialog.isOpen) {
      alf(alr.dialog);
      return;
    }
    if (emitTravelCancel(diedAt)) {
      return;
    }
    for (let [first, second] of state.skip) {
      if (diedAt >= second) {
        state.skip.delete(first);
      }
    }
    let goal = alr
        ? H_(alr.store.list(), getSpotLevel(), (alx) => state.skip.has(alx), state.kinds)
        : { kind: "grind" },
      goalKey =
        goal.kind === "grind"
          ? "grind"
          : goal.kind +
            ":" +
            (goal.act || "") +
            ":" +
            goal.taskId +
            ":" +
            goal.sceneId +
            ":" +
            goal.x +
            ":" +
            goal.y;
    if (goalKey !== state.goalKey) {
      state.goalKey = goalKey;
      state.tries = 0;
      state.waitUntil = 0;
    }
    state.goal = goal;
    if (goal.kind === "npc") {
      alh(goal, diedAt);
    } else {
      if (goal.kind === "kill") {
        emitTravelCancel2(goal, 'làm nhiệm vụ "' + goal.name + "\x22", diedAt);
      } else {
        sendSpot(diedAt);
      }
    }
  }
  scene.hooks.update.push((diedAt) => {
    if (state.on && diedAt >= state.nextAt) {
      state.nextAt = diedAt + VALUE_5009;
      step(diedAt);
    }
  });
  socket.on(PACKET12.Spot, (reader) => {
    let spot = {
      sceneId: reader.i32(),
      x: reader.i16(),
      y: reader.i16(),
      monsterId: reader.i32(),
      level: reader.u16(),
      name: reader.str(),
    };
    if (!reader.bad) {
      state.spot = spot;
      state.spotLevel = getSpotLevel();
      state.spotAt = game.nowMs;
    }
  });
  akC.on("trochien:train", (payload) => {
    if (
      state.on &&
      state.bai.hoi &&
      state.bai.ds === null &&
      payload &&
      Array.isArray(payload.spots)
    ) {
      state.bai.ds = qk(payload, getSpotLevel(), khe);
    }
  });
  socket.on(PACKET12.SelfPlay, (reader) => {
    let alq = reader.u8() === 1;
    if (!reader.bad) {
      sendStop(alq);
    }
  });
  akC.on("zhenqi", (payload) => {
    state.zhenqi = payload.now;
    if (payload.now > 0) {
      state.satForZero = false;
    }
  });
  akC.on("travel:started", () => {
    if (state.on) {
      state.traveling = true;
      state.travelDeadline = game.nowMs + VALUE_240000;
    }
  });
  akC.on("travel:ended", () => {
    state.traveling = false;
  });
  akC.on("task:result", (payload) => {
    if (state.on && payload && payload.ok) {
      state.waitUntil = 0;
      state.tries = 0;
    }
  });
  akC.on("self:info", () => {
    if (state.on) {
      sendStop(false);
    }
    state.spot = null;
    state.bai = { hoi: 0, lan: 0, ds: null, gui: 0, ta: false, nghi: 0 };
    state.zhenqi = -1;
    state.skip.clear();
  });
  let alm = () => {
      if (state.on) {
        sendStop(false, Pat);
      }
    },
    element2 =
      typeof document.getElementById == "function" ? document.getElementById("game") : null;
  if (element2) {
    element2.addEventListener("pointerdown", alm);
  }
  if (typeof window < "u" && typeof window.addEventListener == "function") {
    window.addEventListener("keydown", (event) => {
      let activeElement = document.activeElement;
      if (
        !(
          activeElement &&
          (activeElement.tagName === "INPUT" ||
            activeElement.tagName === "TEXTAREA" ||
            activeElement.isContentEditable)
        ) &&
        !event.ctrlKey &&
        LABELS39.includes(event.code)
      ) {
        alm();
      }
    });
  }
  akC.on("hud:button", (payload) => {
    if (payload.name === "afk-toggle") {
      alm();
    }
  });
  let onSubmit = ajn.onSubmit;
  if (onSubmit) {
    ajn.onSubmit = (alp) => {
      let alq = nK(alp);
      return alq === null ? onSubmit(alp) : (sendStop(alq), true);
    };
  }
  return {
    state: state,
    on: (kinds) => {
      if (kinds && kinds !== state.kinds) {
        state.kinds = kinds;
        state.goalKey = "";
      }
      sendStop(true);
    },
    off: () => sendStop(false),
    toggle: () => sendStop(!state.on),
    step: step,
    command: (alp) => {
      let alq = nK(alp);
      if (alq !== null) {
        sendStop(alq);
      }
      return alq !== null;
    },
  };
}
var VALUE_10009 = 1000;
var VALUE_813 = 8;
var VALUE_902 = 90;
var VALUE_814 = 8;
var VALUE_513 = 5;
var VALUE_611 = 6;
var VALUE_306 = 30;
var san = 10;
var batCho = 10;
var VALUE_1203 = 120;
var VALUE_318 = 3;
var max3 = 4;
var VALUE_319 = 3;
var $k = Object.freeze({
  ngay: {
    type: VALUE_355,
    tag: "[AutoDailyTask]",
    ten: "Nhiệm Vụ Ngày",
    ky: "hôm nay",
    nv: "NV ngày",
  },
  tuan: {
    type: VALUE_522,
    tag: "[AutoWeeklyTask]",
    ten: "Nhiệm Vụ Tuần",
    ky: "tuần này",
    nv: "NV tuần",
  },
});
var text11 = "Vui lòng chọn 1 mục trong tab 'Nhiệm vụ & hoạt động' trước khi bật tự động.";
function Xat(al1) {
  let objectives = al1.info.objectives;
  for (let index = 0; index < objectives.length; index++) {
    if ((al1.task.counts[index] || 0) < objectives[index].need) {
      return { i: index, o: objectives[index] };
    }
  }
  return null;
}
export {
  $k,
  F_,
  H_,
  VALUE_10009,
  VALUE_1203,
  VALUE_306,
  VALUE_318,
  VALUE_319,
  VALUE_513,
  VALUE_611,
  VALUE_813,
  VALUE_814,
  VALUE_902,
  Xat,
  batCho,
  buildOff3,
  max3,
  san,
  sendStop,
  text11,
};
