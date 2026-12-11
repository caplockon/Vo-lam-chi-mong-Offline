import "./091-send-stop.js";
import {
  A as VALUE_156,
  B as VALUE_271,
  E as VALUE_157,
  H as VALUE_828,
  z as VALUE_012,
} from "../quests/quest-dialog-text.js";
import { a as a97 } from "../core/feature-registry.js";
import { a as agT } from "../login/login-scene-3d.js";
import { f as buildTip3 } from "../hud/hud-frame.js";
import { h as aiC } from "../core/hotkeys-and-open-events.js";
import { a as NUMBERS96, v as VALUE_374 } from "../core/core-packets.js";
import {
  d as aiW,
  e as readRecord182,
  f as writeRecord3,
  h as aj0,
  j as max6,
  k as VALUE_1322,
  l as aj4,
  m as aj5,
  n as aj6,
} from "../character/auto-play-config.js";
import { a as LABELS121 } from "../character/auto-play-labels.js";
import { H as type6 } from "../ui-kit/art-loader.js";
import { a as buildTouch3 } from "../ui-kit/touch-mode.js";
import { i as ajU, s as buildMwBack } from "../ui-kit/window-placement.js";
import { a as akC } from "../core/event-bus.js";
import { Kk, PACKET11, PACKET12, buildWindow6 } from "./090-build-window.js";
import {
  $k,
  F_,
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
} from "./091-send-stop.js";
var getTienDo = (al1) =>
  al1.task.counts.reduce((total, count) => total + Math.max(0, count || 0), 0);
function Vat(chars, wild, name, main) {
  let char = null,
    char2 = null,
    al7 = 1 / 0,
    al8 = 1 / 0;
  if (!name) {
    return null;
  }
  for (let char3 of chars) {
    if (char3.kind !== VALUE_374 || char3.dead || !char3.name || !wild(char3.cfgId)) {
      continue;
    }
    let ala = (char3.tx - main.tx) ** 2 + (char3.ty - main.ty) ** 2;
    if (char3.name === name) {
      if (ala < al7) {
        al7 = ala;
        char = char3;
      }
    } else {
      if ((char3.name.includes(name) || name.includes(char3.name)) && ala < al8) {
        al8 = ala;
        char2 = char3;
      }
    }
  }
  return char || char2;
}
function getTuLamNv(al1, auto) {
  let { game, scene } = al1,
    state = {
      chon: "",
      on: false,
      muc: null,
      pha: "cho",
      nextAt: 0,
      cho: 0,
      ket: 0,
      thu: 0,
      vang: 0,
      tienDo: -1,
      san: 0,
      batId: 0,
      batCho: 0,
      chet: 0,
      tuBatTreo: false,
    },
    emitNotice = (text) => akC.emit("notice", { type: type6, text: text }),
    al7 = () => game.tasks || null;
  function al8() {
    let alp = al7();
    return (
      (alp &&
        alp.store
          .list()
          .find((item) => item.info.type === state.muc.type && item.task.state <= VALUE_271)) ||
      null
    );
  }
  function al9() {
    let mounts = game.mounts,
      alq = mounts ? mounts.maxSlot() : 0;
    return alq > 0 && mounts.list().length >= alq;
  }
  function emitTravelCancel(alp) {
    if (alp && !auto.state.isStart) {
      akC.emit("travel:cancel");
      auto.start();
      state.tuBatTreo = true;
    } else {
      if (!alp && state.tuBatTreo) {
        if (auto.state.isStart) {
          auto.stop();
        }
        state.tuBatTreo = false;
      }
    }
  }
  function alb() {
    let loopTask = game.loopTask;
    if (loopTask && loopTask.cyc && loopTask.cyc.isOpen) {
      loopTask.cyc.close();
    }
    if (loopTask && loopTask.popups) {
      loopTask.popups.close();
    }
  }
  function alc(pha) {
    state.pha = pha;
    state.cho = 0;
    state.ket = 0;
    state.thu = 0;
    state.san = 0;
    state.batId = 0;
    state.batCho = 0;
  }
  function emitTravelCancel2(alp = "", tag = "") {
    if (!state.on) {
      return;
    }
    let muc = state.muc;
    state.on = false;
    state.muc = null;
    alc("cho");
    if (game.tasks) {
      game.tasks.loop.tuNop = null;
    }
    akC.emit("travel:cancel");
    emitTravelCancel(false);
    alb();
    if (alp) {
      emitNotice((tag || muc.tag) + " Dừng: " + alp);
    }
    akC.emit("tuchoi:state", { on: false });
  }
  function ale(alp) {
    let status = game.trochien && game.trochien.status;
    return status && status.isRunning
      ? "Trợ Chiến"
      : auto.selfPlay && auto.selfPlay.state.on
        ? "chế độ tự chơi"
        : auto.state.isStart && !alp
          ? "Tự đánh"
          : "";
  }
  function emitTuchoiState(chon) {
    let muc = $k[chon];
    if (!muc || state.on) {
      return;
    }
    state.on = true;
    state.muc = muc;
    state.vang = 0;
    state.chet = 0;
    state.tienDo = -1;
    state.tuBatTreo = false;
    state.nextAt = 0;
    alc("cho");
    let alr = al7();
    if (alr) {
      alr.loop.tuNop = (als) => {
        let alu = al8();
        if (als) {
          als();
        } else {
          emitTravelCancel2(
            "Không đủ vật phẩm/ngựa để giao nv '" + (alu ? alu.info.name : "") + "\x27.",
          );
        }
      };
    }
    alb();
    emitNotice(muc.tag + " Bắt đầu tự động làm " + muc.ten + ".");
    akC.emit("tuchoi:state", { on: true });
  }
  function bam(alp) {
    if (state.on) {
      emitTravelCancel2("Tắt thủ công.", $k.ngay.tag);
      return;
    }
    if (!$k[state.chon]) {
      emitNotice(text11);
      return;
    }
    let alq = ale(alp === true);
    if (alq) {
      emitNotice("Đang chạy " + alq + ", hãy dừng trước");
      return;
    }
    emitTuchoiState(state.chon);
  }
  let alh = (acceptNpc, value3) =>
    scene.info &&
    scene.info.id === acceptNpc.sceneId &&
    Kk(scene.main.tx, scene.main.ty, acceptNpc.x, acceptNpc.y) <= value3;
  function ali(alp, alq) {
    let alr = al7(),
      acceptNpc = alq ? alp.info.acceptNpc : alp.info.endNpc;
    if (alr.dialog.isOpen) {
      F_(alr.dialog, alr.dialog.npcId === acceptNpc.id ? alp.info.name : "");
      return;
    }
    if (scene.main.moving) {
      state.ket = 0;
      return;
    }
    if (!alh(acceptNpc, VALUE_318)) {
      if (++state.ket >= VALUE_902) {
        emitTravelCancel2(
          alq
            ? "Mắc kẹt khi di chuyển tới Trưởng Lão."
            : "Mắc kẹt khi quay về Trưởng Lão để giao nv.",
        );
        return;
      }
      if (state.ket === 1 || state.ket % VALUE_513 === 0) {
        alr.goTo({
          npcId: acceptNpc.id,
          sceneId: acceptNpc.sceneId,
          x: acceptNpc.x,
          y: acceptNpc.y,
          bay: true,
        });
      }
      return;
    }
    state.ket = 0;
    if (state.cho === 0) {
      alr.goTo({ npcId: acceptNpc.id, sceneId: acceptNpc.sceneId, x: acceptNpc.x, y: acceptNpc.y });
    }
    if (!(++state.cho < VALUE_813)) {
      state.cho = 0;
      if (++state.thu > VALUE_814) {
        emitTravelCancel2(
          alq
            ? "Server không trả về nv sau khi nhận (có thể đã hết lượt hoặc bị từ chối)."
            : "Không giao được nv (server từ chối hoặc thiếu vật phẩm).",
        );
        return;
      }
      emitNotice(
        state.muc.tag +
          "\x20" +
          (alq ? "Nhận" : "Giao") +
          " nv chưa được (nghi khoảng cách quá xa) — đổi vị trí thử lại (" +
          state.thu +
          "/" +
          VALUE_814 +
          ").",
      );
    }
  }
  function alj(alp, alq) {
    if (scene.main.moving) {
      state.ket = 0;
      return;
    }
    if (alh(alq.o, Math.max(max3, alq.o.dis || 0))) {
      alc("danh");
      state.tienDo = getTienDo(alp);
      if (alq.o.kind !== VALUE_828) {
        emitTravelCancel(true);
      }
      return;
    }
    if (++state.ket >= VALUE_902) {
      emitTravelCancel2("Mắc kẹt khi di chuyển tới đích của nv '" + alp.info.name + "\x27.");
      return;
    }
    if (state.ket === 1 || state.ket % VALUE_513 === 0) {
      emitTravelCancel(false);
      al7().goTo({ npcId: 0, sceneId: alq.o.sceneId, x: alq.o.x, y: alq.o.y, bay: true });
    }
  }
  function alk(id, x, y, san) {
    let char = null,
      alv = 1 / 0;
    for (let char2 of scene.chars.values()) {
      if (char2.kind === VALUE_374 && !char2.dead && char2.cfgId === id) {
        let alx = Kk(char2.tx, char2.ty, x, y);
        if (alx <= san && alx < alv) {
          alv = alx;
          char = char2;
        }
      }
    }
    return char;
  }
  function emitTravelTo(alp, alq) {
    let main = scene.main,
      als = alq.o.kind === VALUE_157 && alk(alq.o.id, main.tx, main.ty, san);
    if (!alh(alq.o, Math.max(max3, alq.o.dis || 0)) && !als && !main.moving) {
      emitTravelCancel(false);
      alc("lam");
      return;
    }
    let tienDo = getTienDo(alp);
    if (tienDo > state.tienDo) {
      state.tienDo = tienDo;
      state.ket = 0;
    } else {
      if (++state.ket >= VALUE_902) {
        emitTravelCancel2(
          "Không tiến triển khi làm nv '" +
            alp.info.name +
            "' (có thể thiếu tiền/quái không spawn).",
        );
        return;
      }
    }
    if (alq.o.kind === VALUE_828) {
      alm(alq.o);
      return;
    }
    if (als) {
      emitTravelCancel(true);
      return;
    }
    if (state.ket > 0 && state.ket % VALUE_513 === 0 && scene.info.id === alq.o.sceneId) {
      state.san = Math.min(VALUE_306, state.san + VALUE_611);
      let alv = alk(alq.o.id, alq.o.x, alq.o.y, state.san);
      if (alv) {
        emitTravelCancel(false);
        akC.emit("travel:to", { sceneId: alq.o.sceneId, tx: alv.tx, ty: alv.ty });
        return;
      }
    }
    if (!main.moving) {
      emitTravelCancel(true);
    }
  }
  function alm(alp) {
    emitTravelCancel(false);
    if (state.batId) {
      let char = scene.chars.get(state.batId);
      if (!char || char.dead) {
        state.batId = 0;
        state.batCho = 0;
      } else {
        if (scene.main.moving || state.batCho-- > 0) {
          return;
        }
      }
    } else {
      if (scene.main.moving) {
        return;
      }
    }
    let wild = game.mounts && game.mounts.wild,
      target = wild ? Vat(scene.chars.values(), wild, alp.name, scene.main) : null;
    if (target) {
      state.batId = target.id;
      state.batCho = batCho;
      game.interact(target);
    }
  }
  function aln() {
    if (state.chet === 0) {
      emitNotice(state.muc.tag + " Nhân vật đã chết — tự hồi sinh rồi làm tiếp.");
    }
    if (++state.chet > VALUE_1203) {
      emitTravelCancel2("Nhân vật đã chết quá lâu mà không hồi sinh được.");
      return;
    }
    if (state.chet > 1) {
      buildOff3(al1.ui);
    }
  }
  function nhip() {
    let main = scene.main,
      alq = al7();
    if (!game.self || game.loading || !main || !scene.info || !alq) {
      return;
    }
    if (main.dead) {
      emitTravelCancel(false);
      aln();
      return;
    }
    if (state.chet > 0) {
      state.chet = 0;
      emitNotice(state.muc.tag + " Đã hồi sinh — tiếp tục làm " + state.muc.ten + ".");
      alc("cho");
    }
    let alr = al8();
    if (!alr) {
      if (++state.vang >= VALUE_319) {
        emitTravelCancel2("Đã hết " + state.muc.ten + " có thể nhận " + state.muc.ky + ".");
      }
      return;
    }
    state.vang = 0;
    let state2 = alr.task.state;
    if (state2 === VALUE_271) {
      if (state.pha !== "tra") {
        emitTravelCancel(false);
        alc("tra");
      }
      ali(alr, false);
      return;
    }
    if (state2 === VALUE_012) {
      if (state.pha !== "nhan") {
        emitTravelCancel(false);
        alc("nhan");
      }
      ali(alr, true);
      return;
    }
    if (state2 !== VALUE_156) {
      return;
    }
    let alu = Xat(alr);
    if (!alu || !(alu.o.sceneId > 0) || (alu.o.kind !== VALUE_157 && alu.o.kind !== VALUE_828)) {
      emitTravelCancel2("Nv '" + alr.info.name + "' không xác định được điểm đến -> bỏ qua.");
      return;
    }
    if (alu.o.kind === VALUE_828 && al9()) {
      emitTravelCancel2("Thú cưỡi đã đầy, hãy thả bớt rồi bấm lại.");
      return;
    }
    if (state.pha !== "lam" && state.pha !== "danh") {
      alb();
      alc("lam");
    }
    if (state.pha === "lam") {
      alj(alr, alu);
    } else {
      emitTravelTo(alr, alu);
    }
  }
  scene.hooks.update.push((alp) => {
    if (state.on && alp >= state.nextAt) {
      state.nextAt = alp + VALUE_10009;
      nhip();
    }
  });
  akC.on("tuchoi:bam", bam);
  akC.on("task:result", (payload) => {
    if (state.on && payload && payload.ok) {
      state.cho = 0;
      setTimeout(alb, 0);
    }
  });
  akC.on("self:info", () => emitTravelCancel2());
  return {
    state: state,
    get chon() {
      return state.chon;
    },
    set chon(chon) {
      let chon2 = $k[chon] ? chon : "";
      if (chon2 && chon2 !== state.chon && state.on) {
        bam();
      }
      state.chon = chon2;
    },
    get dangChay() {
      return state.on;
    },
    bam: bam,
    batTuTick: () => !state.on && bam(true),
    dungTay: () => state.on && bam(),
    nhip: nhip,
  };
}
var VALUE_15004 = 1500;
var VALUE_222 = 2;
var Jat = [
  {
    field: "hpCount",
    y: 0,
    below: LABELS121["血量低于"],
    use: LABELS121["自动使用生命恢复药"],
    tone: "af-red",
  },
  {
    field: "mpCount",
    y: 14,
    below: LABELS121["内力低于"],
    use: LABELS121["自动使用内力恢复药"],
    tone: "af-blue",
  },
  {
    field: "spCount",
    y: 28,
    below: LABELS121["体力低于"],
    use: LABELS121["自动使用体力恢复药"],
    tone: "af-yellow",
  },
];
a97({
  name: "auto",
  init(al1) {
    let { game, scene, socket } = al1;
    al1.addStyle("css/auto.css");
    let state = { cfg: aiW(), ready: false, isStart: false },
      al6 = false,
      al7 = false,
      al8 = 0,
      id = 0,
      ala = false,
      alb = false,
      alc = -1,
      ald = false,
      flag = false,
      alf = (alD, alE) => socket.send(alD, alE),
      alg = (alD) => {
        flag = !alD;
        if (!alD) {
          al7 = false;
          alb = false;
        }
        alf(PACKET11.Start, (writer) => writer.u8(alD ? 1 : 0));
      },
      element = document.createElement("div");
    element.className = "af-tip hidden";
    element.textContent = LABELS121["挂机中"];
    al1.ui.appendChild(element);
    let panel = null;
    function alj() {
      let skills = game.skills;
      return skills && skills.model ? aj0(skills.model.known.values()) : [];
    }
    function alk() {
      if (panel) {
        panel.write(state.cfg);
        panel.setCharSkills(alj());
        panel.setRideSkills(game.mountFight ? game.mountFight.autoSkills() : []);
      }
    }
    function emitAutoM() {
      if (!panel) {
        let handlers = {
          onStart(cfg) {
            state.cfg = cfg;
            alf(PACKET11.Save, (writer) => writeRecord3(writer, cfg));
          },
          onStop: () => {
            auto.tuLamNv.dungTay();
            alg(false);
          },
        };
        if (buildTouch3()) {
          let record = { handlers: handlers, panel: null };
          akC.emit("auto:m", record);
          panel = record.panel;
        }
        if (!panel) {
          panel = buildWindow6(al1.ui, handlers);
        }
      }
      return panel;
    }
    function togglePanel() {
      let alD = emitAutoM();
      if (alD.visible && buildMwBack(alD.root)) {
        ajU(alD.root);
      } else {
        if (alD.visible) {
          alD.close();
        } else {
          alk();
          alD.open();
        }
      }
    }
    function toggle() {
      if (!state.isStart && auto.tuLamNv) {
        auto.tuLamNv.dungTay();
      }
      alg(!state.isStart);
    }
    let list = [];
    function alp() {
      for (let alD of list) {
        alD.node.style.left = aj5(state.cfg[alD.field]) + "px";
      }
    }
    let element2 =
      typeof al1.ui.querySelector == "function" ? al1.ui.querySelector(".hud-self") : null;
    if (element2) {
      let element = document.createElement("div");
      element.className = "af-regulate";
      for (let alE of Jat) {
        let button = document.createElement("button");
        button.type = "button";
        button.className = "af-regulate-btn";
        button.style.top = alE.y + "px";
        button.style.left = max6 + "px";
        buildTip3(
          button,
          () => [
            { text: LABELS121["您的当前设置为："] + "\x0a" + alE.below + "\x20" },
            { text: aj4(parseFloat(button.style.left)) + "%", tone: alE.tone },
            { text: "\x20" + alE.use + "\x0a" },
            { text: LABELS121["【可以左右拖动滑块改变自动恢复设置】"], tone: "is-green" },
          ],
          "af-regulate-tip",
        );
        button.addEventListener("pointerdown", (event) => {
          if (event.button !== undefined && event.button !== 0) {
            return;
          }
          event.preventDefault();
          let clientX = event.clientX,
            float = parseFloat(button.style.left) || max6,
            rect = button.getBoundingClientRect(),
            alK = button.offsetWidth > 0 && rect.width > 0 ? rect.width / button.offsetWidth : 1,
            alL = (event) => {
              let max = Math.max(
                max6,
                Math.min(max6 + VALUE_1322, float + (event.clientX - clientX) / alK),
              );
              button.style.left = max + "px";
            },
            alM = () => {
              window.removeEventListener("pointermove", alL);
              window.removeEventListener("pointerup", alM);
              let alN = list.map((item) => aj4(parseFloat(item.node.style.left)));
              alf(PACKET11.Values, (writer) => writer.u8(alN[0]).u8(alN[1]).u8(alN[2]));
            };
          window.addEventListener("pointermove", alL);
          window.addEventListener("pointerup", alM);
        });
        element.appendChild(button);
        list.push({ node: button, field: alE.field });
      }
      element2.appendChild(element);
    }
    function alr() {
      let main = scene.main,
        path = main ? main.path : null;
      game.autoAttack = false;
      game.pursueId = 0;
      game.keyWalking = false;
      if (!main || !main.moving || !path) {
        return;
      }
      let alI = Math.min(main.pi, path.length / 2 - 1);
      if (alI < path.length / 2 - 1) {
        let path2 = path.slice(0, (alI + 1) * 2);
        main.path = path2;
        game.route = path2;
        game.routeSent = Math.min(game.routeSent, alI);
        alf(NUMBERS96.Stop, (writer) =>
          writer
            .i16(path2[alI * 2])
            .i16(path2[alI * 2 + 1])
            .u8(main.dir),
        );
      }
    }
    function emitAutoState(alG) {
      if (state.isStart !== alG) {
        state.isStart = alG;
        alb = false;
        ald = false;
        flag = false;
        element.classList.toggle("hidden", !alG);
        akC.emit("auto:state", { on: alG });
      }
    }
    function alu() {
      emitAutoState(true);
      element.classList.remove("hidden");
      if (panel && panel.visible) {
        panel.close();
      }
      alr();
    }
    function emitNotice() {
      emitAutoState(false);
      element.classList.add("hidden");
      akC.emit("notice", { type: type6, text: LABELS121["挂机已停止"] });
    }
    socket.on(PACKET12.Config, (reader) => {
      let cfg = readRecord182(reader);
      if (cfg) {
        state.cfg = cfg;
        state.ready = true;
        alp();
        if (panel && panel.visible) {
          alk();
        }
      }
    });
    socket.on(PACKET12.Saved, (reader) => {
      let alH = reader.u8();
      if (!reader.bad) {
        if (panel) {
          panel.write(state.cfg);
        }
        alp();
        if (al8 > 0) {
          al8--;
          return;
        }
        akC.emit("notice", { type: 0, text: LABELS121["保存自动战斗配置成功"] });
        if (alH === 0) {
          alg(true);
        }
      }
    });
    socket.on(PACKET12.State, (reader) => {
      let alH = reader.u8();
      if (!reader.bad) {
        if (alH === 1 && ald && state.isStart) {
          ald = false;
        } else {
          if (alH === 1) {
            flag = false;
            alu();
          } else {
            if (alH === 0) {
              flag = false;
              emitNotice();
            }
          }
        }
      }
    });
    socket.on(PACKET12.Time, (reader) => {
      let alH = reader.u8(),
        alI = reader.i32();
      if (!reader.bad && alH === 0) {
        akC.emit("notice", {
          type: type6,
          text: aj6(LABELS121["Afk_Mediator#挂机剩余时间"], [alI]),
        });
      }
    });
    let id2 = 0;
    if (Array.isArray(game.targetHolds)) {
      game.targetHolds.push((alG) => state.isStart && alG.id === id2);
    }
    socket.on(PACKET12.Target, (reader) => {
      let char = scene.chars.get(reader.u32());
      if (!(reader.bad || !char || char.kind !== VALUE_374)) {
        id2 = char.id;
        if (!(scene.target === char || alb)) {
          game.autoAttack = false;
          game.pursueId = 0;
          game.setTarget(char);
        }
      }
    });
    socket.on(PACKET12.Move, (reader) => {
      let x = reader.i16(),
        y = reader.i16();
      if (!(reader.bad || alb)) {
        al6 = true;
        try {
          game.moveTo(x, y);
        } finally {
          al6 = false;
        }
      }
    });
    akC.on("mount:fight", () => {
      if (panel && panel.visible) {
        panel.setRideSkills(game.mountFight ? game.mountFight.autoSkills() : []);
      }
    });
    function alx(alG) {
      if (state.isStart) {
        if (alG) {
          alg(false);
        } else {
          if (buildTouch3()) {
            if (flag) {
              return;
            }
            if (!alb) {
              alf(PACKET11.Start, (writer) => writer.u8(VALUE_222));
            }
            alb = true;
            alc = -1;
          } else {
            alg(false);
          }
        }
      }
    }
    akC.on("self:walk", (payload) => {
      if (!al6) {
        alx(
          !(payload && payload.tay) &&
            !!((game.travelActive && game.travelActive()) || game.banDoDi > 0),
        );
      }
    });
    akC.on("dazuo:self", (payload) => {
      if (state.isStart && payload && payload.mode !== 0) {
        alg(false);
      }
    });
    let flag2 = false;
    scene.hooks.update.push((alG) => {
      if (!state.isStart) {
        flag2 = false;
        return;
      }
      let jump = game.jump,
        flag = !!(jump && scene.main && jump.isFlying(scene.main));
      if (flag && !flag2) {
        alx();
      }
      flag2 = flag;
      if (alb) {
        let main = scene.main;
        if (flag || game.keyWalking || game.autoAttack || (main && (main.moving || main.dead))) {
          alc = -1;
        } else {
          if (alc < 0) {
            alc = alG;
          } else {
            if (alG - alc >= VALUE_15004) {
              alb = false;
              ald = true;
              alg(true);
            }
          }
        }
      }
    });
    let ground = game.items && game.items.ground;
    if (ground && typeof ground.pickNearest == "function") {
      let alG = ground.pickNearest.bind(ground);
      ground.pickNearest = () => {
        if (state.isStart) {
          akC.emit("notice", {
            type: type6,
            text: LABELS121["PickUp_AutoPickUpCommand#挂机中不支持空格拾取"],
          });
          return;
        }
        alG();
      };
    }
    akC.on("hud:button", (payload) => {
      if (payload.name === "afk-panel") {
        payload.handled = true;
        togglePanel();
      } else {
        if (payload.name === "afk-toggle") {
          payload.handled = true;
          toggle();
        }
      }
    });
    akC.on("dazuo:afk", (payload) => {
      payload.handled = true;
      togglePanel();
    });
    al1.onKey("KeyZ", toggle);
    al1.onKey("Ctrl+KeyZ", togglePanel);
    function alA() {
      if (flag || (scene.main && scene.main.dead)) {
        flag = true;
        return;
      }
      al7 = true;
      id = scene.info ? scene.info.id : 0;
    }
    akC.on("net:state", (payload) => {
      if (payload.state === "closed" && state.isStart) {
        alA();
      }
    });
    akC.on("kick", () => {
      al7 = false;
      emitAutoState(false);
      element.classList.add("hidden");
    });
    akC.on("ui:enter", () => {
      ala = true;
      al7 = false;
    });
    akC.on("self:info", () => {
      if (state.isStart && !ala && !al7) {
        alA();
      }
      ala = false;
      flag = false;
      state.ready = false;
      emitAutoState(false);
      element.classList.add("hidden");
    });
    akC.on("scene:enter", () => {
      if (agT()) {
        al7 = true;
        id = 0;
      }
      if (al7) {
        al7 = false;
        let main = scene.main,
          alI = id === 0 || !scene.info || scene.info.id === id;
        if (!aiC() && alI && !(main && main.dead)) {
          alg(true);
        }
      }
    });
    let auto = {
      state: state,
      toggle: toggle,
      start: () => alg(true),
      stop: () => alg(false),
      togglePanel: togglePanel,
      panel: () => panel,
      saveQuiet(cfg) {
        state.cfg = cfg;
        al8++;
        alf(PACKET11.Save, (writer) => writeRecord3(writer, cfg));
      },
      setValues(prestige, alI, alJ) {
        alf(PACKET11.Values, (writer) => writer.u8(prestige).u8(alI).u8(alJ));
      },
    };
    game.auto = auto;
    let selfPlay = sendStop(al1, auto);
    auto.selfPlay = selfPlay;
    auto.tuLamNv = getTuLamNv(al1, auto);
  },
});
