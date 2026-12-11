import "./117-vmap.js";
import { k as ahR } from "../ui-kit/rich-text.js";
import { j as aiE } from "../core/hotkeys-and-open-events.js";
import { t as kind5 } from "../core/core-packets.js";
import { a as akc } from "../ui-kit/art-cache.js";
import { x as getSrc8 } from "../core/environment.js";
var VALUE_2423 = 24;
var VALUE_3504 = 350;
var VALUE_2202 = 220;
var VALUE_50016 = 500;
var jC = [
  [0, 1],
  [0, -1],
  [1, 0],
  [-1, 0],
  [0.7071, 0.7071],
  [-0.7071, 0.7071],
  [0.7071, -0.7071],
  [-0.7071, -0.7071],
];
var KW = [1 / 3, 2 / 3, 1];
function ydt(scene, skillId, targetId, al4) {
  let al5 = scene.pick(skillId, targetId);
  if (al5 || !(al4 > 0)) {
    return al5;
  }
  for (let index = 0; index < KW.length; index++) {
    let al7 = al4 * KW[index];
    for (let index = 0; index < jC.length; index++) {
      let al9 = scene.pick(skillId + jC[index][0] * al7, targetId + jC[index][1] * al7);
      if (
        al9 &&
        !(typeof scene.yieldsGround == "function" && scene.yieldsGround(al9, skillId, targetId))
      ) {
        return al9;
      }
    }
  }
  return null;
}
var Sy = class {
  constructor(game, al2) {
    this.game = game;
    this.scene = game.scene;
    this.rect = al2.rect;
    this.scale = al2.scale || (() => 1);
    this.typing = al2.typing || (() => false);
    this.blur = al2.blur || (() => {});
    this.hold = null;
    this.steering = null;
    this.beforeInteract = null;
    this.stickHeld = null;
  }
  worldX(x) {
    return (x - this.rect().left) / this.zoom() + Math.round(this.scene.camX);
  }
  worldY(y) {
    return (y - this.rect().top) / this.zoom() + Math.round(this.scene.camY);
  }
  zoom() {
    let al1 = this.scene.r;
    return al1 && al1.zoom > 0 ? al1.zoom : 1;
  }
  down(event) {
    this.game.tayDi++;
    try {
      this.downScene(event);
    } finally {
      this.game.tayDi--;
    }
  }
  downScene(event) {
    let game = this.game,
      scene = this.scene;
    if (event.button !== 0 || !scene.grid) {
      return;
    }
    let pointerType = event.pointerType || "mouse",
      al5 = pointerType === "touch" || pointerType === "pen";
    game.shiftDown = event.shiftKey === true;
    game.ctrlDown = event.ctrlKey === true;
    if (al5 && event.isPrimary !== false) {
      this.hold = null;
    }
    let al6 =
        al5 &&
        ((this.hold !== null && this.hold.id !== event.pointerId) ||
          (this.steering !== null && this.steering())),
      skillId = this.worldX(event.clientX),
      targetId = this.worldY(event.clientY),
      al9 = this.scale(),
      target =
        pointerType === "touch"
          ? ydt(scene, skillId, targetId, VALUE_2423 / (al9 > 0 ? al9 : 1) / this.zoom())
          : scene.pick(skillId, targetId);
    if (al6 && !target) {
      return;
    }
    if (this.typing()) {
      this.blur();
    }
    if (target) {
      this.hold = null;
      if (al5 && this.beforeInteract !== null) {
        this.beforeInteract();
      }
      if (!(
        al5 &&
        !(this.steering !== null && this.steering()) &&
        !(this.stickHeld !== null && this.stickHeld()) &&
        game.jump &&
        game.jump.touchChar &&
        game.jump.touchChar(target)
      )) {
        game.interact(target);
      }
      return;
    }
    let portal = typeof scene.pickPortal == "function" ? scene.pickPortal(skillId, targetId) : null;
    if (portal) {
      this.hold = null;
      game.setTarget(null);
      if (game.usePortal(portal)) {
        let route = game.route;
        if (route) {
          scene.markClick(route[route.length - 2], route[route.length - 1], game.nowMs);
        }
      }
      return;
    }
    let x = Math.floor(skillId / 25),
      y = Math.floor(targetId / 25);
    if (game.walkClick(x, y)) {
      let route = game.route;
      if (route) {
        scene.markClick(route[route.length - 2], route[route.length - 1], game.nowMs);
      }
    }
    let repeat = al5 ? VALUE_2202 : VALUE_50016;
    this.hold = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      tx: x,
      ty: y,
      repeat: repeat,
      nextAt: game.nowMs + (al5 ? VALUE_3504 : VALUE_50016),
    };
  }
  move(event) {
    let hold = this.hold;
    if (hold !== null && hold.id === event.pointerId) {
      hold.x = event.clientX;
      hold.y = event.clientY;
    }
  }
  up(event) {
    if (this.hold !== null && this.hold.id === event.pointerId) {
      this.hold = null;
    }
  }
  heldTile(record) {
    let hold = this.hold;
    return hold === null
      ? false
      : ((record.x = Math.floor(this.worldX(hold.x) / 25)),
        (record.y = Math.floor(this.worldY(hold.y) / 25)),
        true);
  }
  release() {
    this.hold = null;
  }
  update(al1) {
    let hold = this.hold;
    if (hold === null || al1 < hold.nextAt) {
      return;
    }
    let game = this.game;
    if (!this.scene.grid || !game.canAct) {
      return;
    }
    hold.nextAt = al1 + hold.repeat;
    let x = Math.floor(this.worldX(hold.x) / 25),
      y = Math.floor(this.worldY(hold.y) / 25);
    if (!(x === hold.tx && y === hold.ty)) {
      hold.tx = x;
      hold.ty = y;
      game.tayDi++;
      try {
        game.walkClick(x, y);
      } finally {
        game.tayDi--;
      }
    }
  }
};
var Ay = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
function typing() {
  let activeElement = document.activeElement;
  return (
    activeElement !== null &&
    (activeElement.tagName === "INPUT" ||
      activeElement.tagName === "TEXTAREA" ||
      activeElement.isContentEditable)
  );
}
function $W(element, game, al3 = {}) {
  let scene = game.scene,
    set = new Set();
  function al6() {
    let alb = 0,
      alc = 0;
    for (let ald of set) {
      alb += Ay[ald][0];
      alc += Ay[ald][1];
    }
    game.setKeys(Math.sign(alb), Math.sign(alc));
  }
  let map = new Map();
  map.set("Backquote", [() => game.tabSelect()]);
  window.addEventListener("keydown", (event) => {
    game.shiftDown = event.shiftKey === true;
    game.ctrlDown = event.ctrlKey === true;
    if (!(typing() || event.altKey || event.metaKey)) {
      if (event.ctrlKey) {
        let code = "Ctrl+" + event.code;
        if (!event.repeat && map.has(code)) {
          event.preventDefault();
          ala(code, event);
        }
        return;
      }
      if (Ay[event.code]) {
        event.preventDefault();
        if (!set.has(event.code)) {
          set.add(event.code);
          al6();
        }
        return;
      }
      if (!event.repeat) {
        if (map.has(event.code)) {
          event.preventDefault();
        }
        ala(event.code, event);
      }
    }
  });
  window.addEventListener("keyup", (event) => {
    game.shiftDown = event.shiftKey === true;
    game.ctrlDown = event.ctrlKey === true;
    if (set.delete(event.code)) {
      al6();
    }
  });
  let pointer = new Sy(game, {
    rect: () => element.getBoundingClientRect(),
    scale: al3.scale,
    typing: typing,
    blur: () => document.activeElement.blur(),
  });
  element.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && typeof element.setPointerCapture == "function") {
      try {
        element.setPointerCapture(event.pointerId);
      } catch {}
    }
    pointer.down(event);
  });
  element.addEventListener("pointermove", (event) => pointer.move(event));
  element.addEventListener("pointerup", (event) => pointer.up(event));
  element.addEventListener("pointercancel", (event) => pointer.up(event));
  scene.hooks.update.push((alb) => pointer.update(alb));
  let al9 = () => {
    game.shiftDown = false;
    game.ctrlDown = false;
    pointer.release();
    if (set.size > 0) {
      set.clear();
      al6();
    }
  };
  window.addEventListener("blur", al9);
  document.addEventListener("visibilitychange", al9);
  document.addEventListener("focusin", () => {
    if (typing()) {
      al9();
    }
  });
  element.addEventListener("contextmenu", (event) => event.preventDefault());
  function ala(code, event) {
    if (code === "Escape" && al3.escape && al3.escape()) {
      return true;
    }
    let ald = map.get(code);
    if (!ald) {
      return false;
    }
    if (aiE(code)) {
      return true;
    }
    for (let ale of ald) {
      try {
        ale(event);
      } catch (error) {
        akc.error("input", "lỗi phím tắt " + code + ":", error);
      }
    }
    return true;
  }
  return {
    pointer: pointer,
    press(code) {
      return ala(code, { code: code, key: "", repeat: false, virtual: true, preventDefault() {} });
    },
    onKey(event, alc) {
      if (Ay[event]) {
        throw new Error("phím " + event + " dành cho di chuyển");
      }
      if (!map.has(event)) {
        map.set(event, []);
      }
      map.get(event).push(alc);
    },
  };
}
var VALUE_50017 = 500;
var VALUE_10012 = 100;
var VALUE_150004 = 15000;
function vdt(list, playerCap, px, py) {
  let al5 = list.map((item) => {
    let distance = Math.hypot(item.px - px, item.py - py);
    return { id: item.id, d: item.culled ? distance : distance - VALUE_10012 };
  });
  al5.sort((left, right) => left.d - right.d || left.id - right.id);
  return new Set(al5.slice(0, playerCap).map((item) => item.id));
}
function Tdt(al1, avatars) {
  if (al1.body) {
    al1.sleepFile = al1.body.file;
    avatars.release(al1.body);
    al1.body = null;
  }
  al1.dispose();
  al1.store = null;
  al1.sleeping = true;
}
function xdt(al1, avatars) {
  al1.sleeping = false;
  if (!al1.body && al1.sleepFile) {
    al1.body = avatars.acquire("clothes", al1.sleepFile, 20);
  }
  al1.attach(avatars);
}
function YW(al1, cullNow) {
  let playerCap = al1.playerCap,
    userHide = al1.userHide,
    list = al1.list;
  if (playerCap <= 0 && userHide === null && al1.sleepers === 0) {
    return;
  }
  let main = al1.main || al1.camTarget,
    list2 = [];
  for (let alb of list) {
    if (!(alb.kind !== kind5 || alb.isSelf)) {
      alb.keep = playerCap > 0 && main !== null && XW(al1, alb, cullNow);
      if (playerCap > 0 && main !== null && !alb.keep) {
        list2.push(alb);
      }
    }
  }
  let al8 =
      playerCap > 0 && main !== null && list2.length > playerCap
        ? vdt(list2, playerCap, main.px, main.py)
        : null,
    sleepers = 0,
    culledCount = 0;
  for (let alc of list) {
    if (alc.kind !== kind5 || alc.isSelf) {
      continue;
    }
    alc.culled = al8 !== null && !alc.keep && !al8.has(alc.id);
    if (alc.culled) {
      culledCount++;
    }
    if (alc.culled || (userHide !== null && (userHide(alc) & 1) !== 0)) {
      sleepers++;
      if (!alc.sleeping || alc.body || alc.store) {
        Tdt(alc, al1.avatars);
      }
    } else {
      if (alc.sleeping) {
        xdt(alc, al1.avatars);
      }
    }
  }
  al1.sleepers = sleepers;
  al1.culledCount = culledCount;
}
function XW(al1, al2, cullNow) {
  if (al2.alwaysShow || al2 === al1.target || al2 === al1.camTarget) {
    return true;
  }
  for (let pin of al1.pins.values()) {
    if (pin.includes(al2.id)) {
      return true;
    }
  }
  let fight = al1.fights.get(al2.id);
  return fight !== undefined && fight > cullNow;
}
function VW(al1, al2, cullNow) {
  let userHide = al1.userHide;
  if (userHide !== null && (userHide(al2) & 1) !== 0) {
    return true;
  }
  let playerCap = al1.playerCap;
  if (playerCap <= 0 || (al1.main || al1.camTarget) === null || XW(al1, al2, cullNow)) {
    return false;
  }
  let al6 = 0;
  for (let al7 of al1.list) {
    if (al7.kind === kind5 && !al7.isSelf && !al7.sleeping && !al7.keep) {
      al6++;
    }
  }
  return al6 >= playerCap;
}
var VALUE_0_052 = 0.05;
var VALUE_0_4 = 0.4;
var VALUE_2424 = 24;
var VALUE_2203 = 220;
var VALUE_5122 = 512;
var Sdt = 1000 / 30;
var src34 = getSrc8("/art/program526/skin/sceneRes.tse/ui.blood.png");
var src35 = getSrc8("/art/program526/skin/sceneRes.tse/ui.blind.png");
var BLOOD_STATE_0 = 0;
var VALUE_135 = 1;
var VALUE_234 = 2;
var VALUE_335 = 3;
var Adt = ahR;
var NUMBERS63 = { tx: 41, ty: 97, w: 88, h: 128 };
function e7(camX, px) {
  return Math.round(px) - Math.round(px - camX);
}
function getCamX(camX, al2, al3) {
  return al2 === camX ? Math.round(camX) : camX + (al2 - camX) * al3;
}
export {
  $W,
  Adt,
  BLOOD_STATE_0,
  NUMBERS63,
  Sdt,
  VALUE_0_052,
  VALUE_0_4,
  VALUE_135,
  VALUE_150004,
  VALUE_2203,
  VALUE_234,
  VALUE_2424,
  VALUE_335,
  VALUE_50017,
  VALUE_5122,
  VW,
  YW,
  e7,
  getCamX,
  src34,
  src35,
};
