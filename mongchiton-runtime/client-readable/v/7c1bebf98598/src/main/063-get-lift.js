import "./062-market-view.js";
import { a as a97 } from "../core/feature-registry.js";
import { r as VALUE_2104 } from "../rendering/avatar-parts.js";
import { d as getDir } from "../rendering/walk-grid.js";
import { a as aif } from "../ui-kit/title-tooltip.js";
import { I as aiH, t as kind5, v as VALUE_374 } from "../core/core-packets.js";
import { M as type8 } from "../ui-kit/art-loader.js";
import { e as akf } from "../ui-kit/art-cache.js";
import { b as aku } from "../core/browser-support.js";
import { F8, VALUE_22 } from "./003-pose.js";
import { Fg } from "./004-part.js";
var cost2 = 20;
var maxDis = 500;
var VALUE_2006 = 200;
var VALUE_30012 = 300;
var VALUE_5005 = 500;
var VALUE_1_52 = 1.5;
var VALUE_450 = 450;
var VALUE_3205 = 320;
var VALUE_350 = 350;
var JF = (VALUE_450 * VALUE_3205 * VALUE_350 - VALUE_450 * VALUE_450 * VALUE_3205) / VALUE_350;
function Rnt(baseSpeed) {
  return VALUE_450 + JF / (baseSpeed - JF / VALUE_450);
}
function eG(distance, baseSpeed, second) {
  let al4 = Math.max(Rnt(baseSpeed), 1) * (second ? VALUE_1_52 : 1);
  return Math.max((distance / al4) * 1000, VALUE_5005);
}
function getLift(al1, lift0, height) {
  return (1 - al1) * lift0 + 2 * height * al1 * (1 - al1);
}
function e_(grid, x, y, x2, y2, al6, record = { x: 0, y: 0 }) {
  let al8 = x * 25,
    al9 = y * 25,
    ala = x2 * 25,
    alb = y2 * 25,
    angle = Math.atan2(alb - al9, ala - al8),
    cosine = Math.cos(angle),
    sine = Math.sin(angle),
    distance = Math.hypot(ala - al8, alb - al9),
    alg = ala,
    alh = alb;
  if (al6 > 0 && al6 < distance) {
    alg = al8 + al6 * cosine;
    alh = al9 + al6 * sine;
  }
  for (let ali = Math.ceil(distance / 25) + 4; ali > 0; ali--) {
    let x2 = Math.trunc(alg / 25),
      y2 = Math.trunc(alh / 25);
    if ((x - x2) * (x - x2) + (y - y2) * (y - y2) < 2) {
      break;
    }
    if (!grid.solid(x2, y2)) {
      record.x = x2;
      record.y = y2;
      return record;
    }
    alg -= 25 * cosine;
    alh -= 25 * sine;
  }
  record.x = x;
  record.y = y;
  return record;
}
function nG(grid, al2, al3, x, y) {
  let al6 = al2 * 25,
    al7 = al3 * 25,
    al8 = x * 25,
    al9 = y * 25,
    angle = Math.atan2(al9 - al7, al8 - al6),
    cosine = Math.cos(angle),
    sine = Math.sin(angle),
    ald = al8,
    ale = al9;
  for (let alf = Math.ceil(Math.hypot(al8 - al6, al9 - al7) / 25) + 4; alf > 0; alf--) {
    let x = Math.trunc(ald / 25),
      y = Math.trunc(ale / 25);
    if (Math.abs(al2 - x) <= 1 && Math.abs(al3 - y) <= 1) {
      return false;
    }
    if (grid.solid(x, y)) {
      return true;
    }
    ald -= 25 * cosine;
    ale -= 25 * sine;
  }
  return false;
}
var VALUE_819 = 819;
var VALUE_820 = 820;
var VALUE_821 = 821;
var VALUE_822 = 822;
var VALUE_823 = 823;
var VALUE_118 = 1;
var VALUE_217 = 2;
var VALUE_119 = 1;
var VALUE_218 = 2;
var VALUE_410 = 4;
var VALUE_121 = 1;
var VALUE_219 = 2;
var VALUE_315 = 3;
aiH[VALUE_819] = "C.Jump";
aiH[VALUE_820] = "S.Jump";
aiH[VALUE_821] = "S.JumpState";
aiH[VALUE_822] = "S.Pp";
aiH[VALUE_823] = "S.JumpRefuse";
var THE_LUC_KHONG_DU_KHONG_THE_NHAY = "Thể lực không đủ, không thể nhảy";
var BAN_DO_NAY_KHONG_HO_TRO_NHAY = "Bản đồ này không hỗ trợ nhảy";
var text8 = "Bị định thân hoặc nhân vật tử vong không thể di chuyển";
var text9 = "Đang khinh công không thể di chuyển hoặc sử dụng kỹ năng.";
var Dnt = [
  { text: "Dùng khinh công thì có thể không cần nhấn giữ shift để nhảy" },
  { text: "\n(Phím tắt: Shift+Chuột trái)", tone: "is-green" },
];
var KHINH_CONG = "Khinh công";
var VALUE_505 = 50;
var VALUE_316 = 3;
var VALUE_5006 = 500;
var VALUE_50006 = 5000;
var VALUE_10007 = 1000;
a97({
  name: "jump",
  init(al1) {
    let { game, scene, socket, bus } = al1,
      pointer = al1.pointer && typeof al1.pointer.heldTile == "function" ? al1.pointer : null,
      record = { x: 0, y: 0 },
      list = [];
    al1.addStyle("css/jump.css");
    let state = {
        permit: false,
        second: false,
        free: false,
        pp: 0,
        ppMax: 0,
        known: false,
        thoatKhiHetPp: false,
        stickAim: false,
        mode: false,
        shift: false,
        downSeq: 0,
        usedSeq: 0,
        jumpHold: false,
        holdTx: -1,
        holdTy: -1,
        holdAt: 0,
      },
      record2 = { x: 0, y: 0 },
      map = new Map(),
      alc = aku(),
      trail = new Fg(scene, { weak: F8(alc), touch: alc.touchPrimary });
    scene.hooks.drawGround.push((alJ, alK) => trail.draw(alJ, alK));
    scene.hooks.drawOver.push((alJ, alK) => trail.drawFront(alJ, alK));
    let ale = (alJ, nowMs, alL) => {
      let alM = alj(alJ, nowMs);
      alL.x = alJ.fromX + (alJ.toX - alJ.fromX) * alM;
      alL.y = alJ.fromY + (alJ.toY - alJ.fromY) * alM;
      alL.lift = getLift(alM, alJ.lift0, alJ.height);
    };
    function emitNotice(text) {
      bus.emit("notice", { type: type8, text: text });
    }
    function emitNotice2() {
      bus.emit("notice", { type: 1, text: text9 });
    }
    function emitSelfPp() {
      bus.emit("self:pp", { pp: state.pp, ppMax: state.ppMax });
    }
    function ali(main) {
      let alK = main ? map.get(main.id) : undefined;
      return alK !== undefined && alK.c === main ? alK : null;
    }
    function alj(alJ, nowMs) {
      return alJ.t0 + (1 - alJ.t0) * Math.min(1, Math.max(0, (nowMs - alJ.baseAt) / alJ.remainMs));
    }
    function alk(alJ, x, y, max, second, nowMs) {
      let alP = ali(alJ),
        toX = x * 25,
        toY = y * 25;
      if (toX !== alJ.px || toY !== alJ.py) {
        alJ.dir = getDir(toX - alJ.px, toY - alJ.py);
      }
      try {
        if (alP !== null && alJ.jumping) {
          alJ.startJump(alJ.jumpWear === VALUE_2104, nowMs);
        } else {
          alJ.startJump(scene.grid !== null && nG(scene.grid, alJ.tx, alJ.ty, x, y), nowMs);
        }
      } catch (error) {
        alJ.jumping = true;
        akf(error, { where: "jump:start", self: alJ.isSelf === true });
      }
      map.set(alJ.id, {
        c: alJ,
        fromX: alJ.px,
        fromY: alJ.py,
        toX: toX,
        toY: toY,
        ex: x,
        ey: y,
        height: second ? VALUE_30012 : VALUE_2006,
        lift0: alP !== null ? alJ.lift : 0,
        t0: 0,
        baseAt: nowMs,
        remainMs: Math.max(max, 1),
        second: second,
        startAt: nowMs,
        lastX: alJ.px,
        lastY: alJ.py,
        ghostAt: nowMs,
      });
      if (second) {
        trail.kick(alJ, nowMs);
      }
    }
    function all(alJ, nowMs) {
      map.delete(alJ.c.id);
      trail.stop(alJ.c);
      if (scene.chars.get(alJ.c.id) === alJ.c) {
        alJ.c.endJump(nowMs);
      }
    }
    function alm(alJ, error, nowMs) {
      let alM = alJ.c;
      map.delete(alM.id);
      if (scene.chars.get(alM.id) === alM && !alM.dead) {
        alM.px = alJ.toX;
        alM.py = alJ.toY;
        alM.tx = alJ.ex;
        alM.ty = alJ.ey;
      }
      try {
        trail.stop(alM);
      } catch {}
      try {
        alM.endJump(nowMs);
      } catch {}
      alM.jumping = false;
      alM.lift = 0;
      akf(error, { where: "jump:flight", self: alM.isSelf === true });
    }
    function aln(alJ, nowMs) {
      let id = alJ.c;
      map.delete(id.id);
      id.px = alJ.toX;
      id.py = alJ.toY;
      id.tx = alJ.ex;
      id.ty = alJ.ey;
      id.endJump(nowMs);
      if (alJ.second) {
        trail.land(id, nowMs);
      } else {
        trail.stop(id);
      }
      if (id.isSelf) {
        game.emitPos();
        if (alq(nowMs)) {
          return;
        }
        if (typeof game.checkAutoAttack == "function") {
          game.checkAutoAttack();
        }
        if (game.keyDx !== 0 || game.keyDy !== 0 || game.steerOn === true) {
          game.stepKeys();
        }
      }
    }
    function alo(alJ, nowMs) {
      let alL = alJ.c;
      if (
        scene.chars.get(alL.id) !== alL ||
        alL.dead ||
        alL.path !== null ||
        alL.px !== alJ.lastX ||
        alL.py !== alJ.lastY
      ) {
        all(alJ, nowMs);
        return;
      }
      let alM = alj(alJ, nowMs);
      if (alM >= 1) {
        aln(alJ, nowMs);
        return;
      }
      alL.px = alJ.fromX + (alJ.toX - alJ.fromX) * alM;
      alL.py = alJ.fromY + (alJ.toY - alJ.fromY) * alM;
      alL.lift = getLift(alM, alJ.lift0, alJ.height);
      alJ.lastX = alL.px;
      alJ.lastY = alL.py;
      if (alJ.second) {
        trail.follow(alL, alJ, nowMs, ale);
      } else {
        if (alL.cike === true) {
          trail.follow(alL, alJ, nowMs, ale, VALUE_22);
        }
      }
      let alN = Math.trunc(alL.px / 25),
        alO = Math.trunc(alL.py / 25);
      if (alN !== alL.tx || alO !== alL.ty) {
        alL.tx = alN;
        alL.ty = alO;
        if (alL.isSelf) {
          game.emitPos();
        }
      }
    }
    let nowMs = 0;
    scene.hooks.update.push((nowMs2) => {
      for (let alL of map.values()) {
        try {
          alo(alL, nowMs2);
        } catch (error) {
          alm(alL, error, nowMs2);
        }
      }
      try {
        trail.update(nowMs2);
      } catch (error) {
        akf(error, { where: "jump:trail" });
      }
      let main = scene.main;
      if (!main || !main.jumping || ali(main) !== null) {
        nowMs = 0;
      } else {
        if (nowMs === 0) {
          nowMs = nowMs2;
        } else {
          if (nowMs2 - nowMs > VALUE_10007) {
            nowMs = 0;
            try {
              main.endJump(nowMs2);
            } catch {}
            main.jumping = false;
            main.lift = 0;
            akf("cờ khinh công còn mà không còn lượt bay", { where: "jump:stray" });
          }
        }
      }
    });
    function alq(nowMs) {
      if (!state.jumpHold || nowMs < state.holdAt) {
        return false;
      }
      let main = scene.main;
      if (!main || ali(main) !== null || !game.canAct) {
        return false;
      }
      if (!state.mode && state.shift && game.shiftDown === false) {
        state.jumpHold = false;
        return false;
      }
      let holdTx = state.holdTx,
        holdTy = state.holdTy;
      if (pointer !== null && pointer.heldTile(record)) {
        holdTx = record.x;
        holdTy = record.y;
      } else {
        if (holdTx < 0) {
          return false;
        }
      }
      state.holdTx = state.holdTy = -1;
      if (holdTx === main.tx && holdTy === main.ty) {
        return false;
      }
      state.holdAt = nowMs + VALUE_5006;
      game.tayDi++;
      try {
        let alN = emitSelfJump(holdTx, holdTy);
        if (alN === als) {
          alA(holdTx, holdTy, false);
        }
        return alN === alr;
      } finally {
        game.tayDi--;
      }
    }
    scene.hooks.update.push((nowMs) => {
      try {
        alq(nowMs);
      } catch (error) {
        state.jumpHold = false;
        akf(error, { where: "jump:hold" });
      }
    });
    let alr = 0,
      als = 1,
      alu = 2;
    function emitSelfJump(holdTx, holdTy) {
      let main = scene.main,
        grid = scene.grid;
      if (!main || !grid) {
        return alu;
      }
      if (!game.canAct) {
        emitNotice(text8);
        return alu;
      }
      let alN = ali(main);
      if (alN !== null && alN.second) {
        return alu;
      }
      if (!state.permit) {
        emitNotice(BAN_DO_NAY_KHONG_HO_TRO_NHAY);
        return als;
      }
      if (!state.free && state.pp < cost2) {
        emitNotice(THE_LUC_KHONG_DU_KHONG_THE_NHAY);
        if (state.mode && state.thoatKhiHetPp) {
          setMode(false);
        }
        return als;
      }
      if (
        (alN !== null && !state.second) ||
        (typeof game.holdMove == "function" && game.holdMove(() => tryJump(holdTx, holdTy)))
      ) {
        return alu;
      }
      let second = alN !== null,
        alP = game.inDrink === true;
      if (alP && typeof game.drunkNotice == "function") {
        game.drunkNotice();
      }
      e_(grid, main.tx, main.ty, holdTx, holdTy, second ? maxDis - VALUE_505 : maxDis, record2);
      if (second && record2.x === main.tx && record2.y === main.ty) {
        return alu;
      }
      if (typeof game.clearAutoAttack == "function") {
        game.clearAutoAttack();
      }
      game.autoAttack = false;
      game.pursueId = 0;
      game.keyWalking = false;
      game.route = null;
      bus.emit("self:jump", { tx: record2.x, ty: record2.y, tay: game.tayDi > 0 });
      let VALUE_2 = second ? VALUE_217 : VALUE_118,
        slot = main.tx,
        slot2 = main.ty,
        x = record2.x,
        y = record2.y;
      socket.send(VALUE_819, (writer) =>
        writer.i16(slot).i16(slot2).i16(x).i16(y).u8(VALUE_2).u8(0),
      );
      if (!state.free) {
        state.pp = Math.max(0, state.pp - cost2);
        emitSelfPp();
      }
      if (alP) {
        return alr;
      }
      for (; list.length > 0 && (list.length >= 8 || game.nowMs - list[0].at > VALUE_50006);) {
        list.shift();
      }
      list.push({ ex: x, ey: y, at: game.nowMs });
      let distance = Math.hypot(x * 25 - main.px, y * 25 - main.py);
      alk(main, x, y, eG(distance, main.baseSpeed, second), second, game.nowMs);
      scene.markClick(holdTx, holdTy, game.nowMs);
      return alr;
    }
    function tryJump(holdTx, holdTy) {
      return emitSelfJump(holdTx, holdTy) === alr;
    }
    function jumpToward(alJ, alK, alL = maxDis) {
      let main = scene.main,
        distance = Math.hypot(alJ, alK);
      if (!main || !(distance > 0)) {
        return false;
      }
      let maxDis2 = Math.min(maxDis, Math.max(25, alL)),
        holdTx = main.tx + Math.round(((alJ / distance) * maxDis2) / 25),
        holdTy = main.ty + Math.round(((alK / distance) * maxDis2) / 25);
      return holdTx === main.tx && holdTy === main.ty ? false : tryJump(holdTx, holdTy);
    }
    function preview(x, y, alL) {
      let main = scene.main,
        grid = scene.grid;
      alL.x = x;
      alL.y = y;
      alL.ok = false;
      alL.moved = false;
      alL.lands = false;
      if (!main || !grid) {
        return alL;
      }
      let alO = ali(main),
        alP = alO !== null;
      e_(grid, main.tx, main.ty, x, y, alP ? maxDis - VALUE_505 : maxDis, record2);
      let lands = record2.x !== main.tx || record2.y !== main.ty;
      alL.lands = lands;
      if (lands) {
        alL.x = record2.x;
        alL.y = record2.y;
        alL.moved = Math.abs(record2.x - x) > 1 || Math.abs(record2.y - y) > 1;
      }
      alL.ok =
        lands &&
        game.canAct &&
        state.permit &&
        (state.free || state.pp >= cost2) &&
        (!alP || (state.second && !alO.second));
      return alL;
    }
    function touchChar(target) {
      if (
        !state.mode ||
        !state.stickAim ||
        !target ||
        target.isSelf ||
        (target.kind !== VALUE_374 && target.kind !== kind5)
      ) {
        return false;
      }
      let alK = emitSelfJump(target.tx, target.ty);
      if (alK === alr) {
        game.quietJumpBusy = true;
        try {
          game.interact(target);
        } finally {
          game.quietJumpBusy = false;
        }
      } else {
        if (alK === als) {
          game.walkClick(target.tx, target.ty);
        }
      }
      return true;
    }
    let alA = game.moveTo.bind(game);
    game.moveTo = (holdTx, holdTy, alL = false) => {
      let alM = state.downSeq !== state.usedSeq;
      state.usedSeq = state.downSeq;
      if (alM) {
        state.jumpHold = false;
        if (
          !alL &&
          (state.shift || (state.mode && !state.stickAim)) &&
          ((state.jumpHold = true),
          (state.holdTx = state.holdTy = -1),
          (state.holdAt = game.nowMs + VALUE_5006),
          emitSelfJump(holdTx, holdTy) !== als)
        ) {
          return false;
        }
      } else {
        if (state.jumpHold) {
          state.holdTx = holdTx;
          state.holdTy = holdTy;
          return false;
        }
      }
      return ali(scene.main) !== null
        ? ((alM || !alc.touchPrimary) && emitNotice2(), false)
        : alA(holdTx, holdTy, alL);
    };
    let alB = game.startRoute.bind(game);
    game.startRoute = (alJ) => {
      if (ali(scene.main) !== null) {
        game.keyWalking = false;
        return;
      }
      alB(alJ);
    };
    let element = typeof document < "u" ? document.getElementById("game") : null,
      noteDown = (alJ) => {
        state.downSeq++;
        state.shift = alJ === true;
      },
      release = () => {
        state.jumpHold = false;
        state.holdTx = state.holdTy = -1;
      };
    if (typeof window < "u") {
      window.addEventListener(
        "pointerdown",
        (event) => {
          if (element !== null && event.target === element && event.button === 0) {
            noteDown(event.shiftKey === true);
          }
        },
        true,
      );
      window.addEventListener("pointerup", release, true);
      window.addEventListener("pointercancel", release, true);
    }
    let button = document.createElement("button");
    button.type = "button";
    button.className = "jump-btn";
    aif(button, Dnt);
    button.setAttribute("aria-label", KHINH_CONG);
    function setMode(alJ) {
      state.mode = alJ;
      button.classList.toggle("is-down", alJ);
      if (element !== null) {
        element.classList.toggle("jump-mode", alJ);
      }
      bus.emit("jump:mode", { on: alJ });
    }
    button.addEventListener("click", () => {
      button.blur();
      setMode(!state.mode);
    });
    let element2 = al1.ui.querySelector(".mount-dock");
    if (element2 !== null) {
      element2.prepend(button);
    } else {
      let element = document.createElement("div");
      element.className = "jump-dock hidden";
      element.append(button);
      al1.ui.append(element);
      bus.on("scene:enter", () => element.classList.remove("hidden"));
    }
    socket.on(VALUE_821, (reader) => {
      let alL = reader.u8(),
        pp = reader.i32(),
        ppMax = reader.i32();
      if (!reader.bad) {
        state.permit = (alL & VALUE_119) !== 0;
        state.second = (alL & VALUE_218) !== 0;
        state.free = (alL & VALUE_410) !== 0;
        state.pp = pp;
        state.ppMax = ppMax;
        state.known = true;
        emitSelfPp();
      }
    });
    socket.on(VALUE_822, (reader) => {
      let pp = reader.i32(),
        ppMax = reader.i32();
      if (!reader.bad) {
        state.pp = pp;
        state.ppMax = ppMax;
        state.known = true;
        emitSelfPp();
      }
    });
    socket.on(VALUE_820, (reader) => {
      let alL = reader.u32(),
        x = reader.i16(),
        y = reader.i16(),
        x2 = reader.i16(),
        y2 = reader.i16(),
        alQ = reader.u8(),
        max = reader.u16(),
        char = scene.chars.get(alL);
      if (reader.bad || !char || char.dead) {
        return;
      }
      let nowMs = game.nowMs,
        alU = ali(char),
        index = char.isSelf ? list.findIndex((item) => item.ex === x2 && item.ey === y2) : -1;
      if (index >= 0) {
        list.splice(0, index + 1);
        if (alU !== null && alU.ex === x2 && alU.ey === y2) {
          alU.t0 = alj(alU, nowMs);
          alU.baseAt = nowMs;
          alU.remainMs = Math.max(alU.startAt + max - nowMs, 1);
        }
        return;
      }
      if (char.isSelf && alU !== null && alU.ex === x2 && alU.ey === y2) {
        alU.t0 = alj(alU, nowMs);
        alU.baseAt = nowMs;
        alU.remainMs = Math.max(max, 1);
        return;
      }
      if (alU === null) {
        let alW = Math.max(Math.abs(char.tx - x), Math.abs(char.ty - y));
        if (char.isSelf ? alW > VALUE_316 : alW > 0 || char.path !== null) {
          char.setTile(x, y);
          if (char.isSelf) {
            game.route = null;
            game.keyWalking = false;
            scene.snapCamera();
          }
        }
      }
      if (char.isSelf) {
        game.route = null;
        game.keyWalking = false;
      }
      alk(char, x2, y2, max, alQ === VALUE_217, nowMs);
    });
    socket.on(VALUE_823, (reader) => {
      let alL = reader.u8();
      if (reader.bad) {
        return;
      }
      let alM = ali(scene.main);
      if (alM !== null) {
        all(alM, game.nowMs);
      }
      list.length = 0;
      if (alL === VALUE_315) {
        emitNotice(THE_LUC_KHONG_DU_KHONG_THE_NHAY);
      } else {
        if (alL === VALUE_219) {
          emitNotice(BAN_DO_NAY_KHONG_HO_TRO_NHAY);
        } else {
          if (alL === VALUE_121) {
            emitNotice(text8);
          }
        }
      }
    });
    function alI() {
      for (let alK of [...map.values()]) {
        try {
          all(alK, game.nowMs);
        } catch (error) {
          alm(alK, error, game.nowMs);
        }
      }
      map.clear();
    }
    bus.on("scene:enter", () => {
      alI();
      trail.clear();
      state.jumpHold = false;
      list.length = 0;
    });
    bus.on("net:state", ({ state }) => {
      if (state === "closed") {
        alI();
        trail.clear();
        list.length = 0;
      }
    });
    game.jump = {
      state: state,
      flights: map,
      tryJump: tryJump,
      jumpToward: jumpToward,
      preview: preview,
      maxDis: maxDis,
      cost: cost2,
      setMode: setMode,
      touchChar: touchChar,
      noteDown: noteDown,
      release: release,
      isFlying: (main) => ali(main) !== null,
      progress: (main, nowMs) => {
        let alM = ali(main);
        return alM === null ? -1 : alj(alM, nowMs);
      },
      trail: trail,
    };
  },
});
export { cost2, maxDis };
