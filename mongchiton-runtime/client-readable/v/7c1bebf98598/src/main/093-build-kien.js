import "./092-get-tu-lam-nv.js";
import { n as ac3 } from "../settings/settings-labels.js";
import { l as agb } from "../items/item-store.js";
import { t as kind5 } from "../core/core-packets.js";
import { H as type6 } from "../ui-kit/art-loader.js";
import { cost2, maxDis } from "./063-get-lift.js";
var NUMBERS38 = Object.freeze({
  HIDE_PLAYERS: 0,
  HIDE_NAMES: 1,
  HIDE_OTHER_HP: 2,
  HIDE_ALL_HP: 3,
  NO_SHAKE: 4,
  NO_FULLSCREEN_FX: 5,
});
var NUMBERS39 = Object.freeze([70, 80, 90, 100, 110, 125, 140, 160]);
var LABELS40 = ["hurt", "hit", "anqi", "crit", "zhiming"];
var NUMBERS40 = [1, 1.5, 0];
var VALUE_16128 = 16128;
function nrt(al1) {
  let al2 = 100;
  for (let al3 of NUMBERS39) {
    if (Math.abs(al3 - al1) < Math.abs(al2 - al1)) {
      al2 = al3;
    }
  }
  return al2;
}
function srt(record) {
  let al2 = record.zoom === 100 ? 0 : Math.round(record.zoom / 5);
  return (record.flags & 255) | ((al2 & 63) << 8) | ((record.quality & 3) << 14);
}
function hK(al1) {
  let al2 = (al1 >> 8) & 63;
  return {
    flags: al1 & 255,
    zoom: al2 === 0 ? 100 : nrt(al2 * 5),
    quality: Math.min(2, (al1 >> 14) & 3),
  };
}
function buildOff4(al1) {
  let { game, scene, renderer } = al1,
    al5 = 0,
    record = hK(0),
    al7 = 0,
    al8 = false,
    al9 = (ale) => (record.flags & (1 << ale)) !== 0;
  if (typeof scene.float == "function") {
    let ale = scene.float.bind(scene);
    scene.float = (alf, alg, alh, ali) => {
      if (!(
        alf &&
        LABELS40.includes(alh) &&
        (al9(NUMBERS38.HIDE_ALL_HP) ||
          (al9(NUMBERS38.HIDE_OTHER_HP) && alf.kind === kind5 && !alf.isSelf))
      )) {
        ale(alf, alg, alh, ali);
      }
    };
  }
  function ala(hideNames, alg) {
    let settings = game.settings;
    if (!settings) {
      return;
    }
    let ali = 1 << hideNames,
      alj = al9(hideNames),
      alk = (al7 & ali) !== 0;
    if (alj && !alk) {
      if (!settings.on(alg)) {
        settings.set(alg, 1);
      }
      al7 |= ali;
    } else {
      if (!alj && alk) {
        if (settings.on(alg)) {
          settings.set(alg, 0);
        }
        al7 &= ~ali;
      }
    }
  }
  function alb() {
    if (!renderer) {
      return;
    }
    let settings = game.settings,
      alg = settings ? settings.get("renderScale") / 100 : 2,
      alh = (al5 & ~VALUE_16128) === 0 ? 0 : NUMBERS40[record.quality];
    if (alh === 0 && !al8) {
      return;
    }
    let maxDpr = alh > 0 ? Math.min(alg, alh) : alg;
    al8 = alh > 0;
    if (renderer.maxDpr !== maxDpr) {
      renderer.maxDpr = maxDpr;
      window.dispatchEvent(new Event("resize"));
    }
  }
  function alc() {
    if (!(!renderer || typeof renderer.setViewScale != "function")) {
      if (renderer.setViewScale(record.zoom / 100) && typeof scene.snapCamera == "function") {
        scene.snapCamera();
      }
    }
  }
  function buildOff() {
    alc();
    if (typeof document < "u" && document.body) {
      document.body.classList.toggle("tsd-off", al9(NUMBERS38.NO_FULLSCREEN_FX));
    }
    ala(NUMBERS38.HIDE_PLAYERS, "hidePlayers");
    ala(NUMBERS38.HIDE_NAMES, "hideNames");
    let settings = game.settings;
    if (al9(NUMBERS38.NO_SHAKE) && settings && !settings.on("noShake")) {
      settings.set("noShake", 1);
    }
    alb();
  }
  al1.bus.on("settings:changed", (payload) => {
    if (payload.key === "renderScale" && al8) {
      alb();
    }
  });
  return {
    get value() {
      return al5;
    },
    get state() {
      return record;
    },
    apply(alf) {
      al5 = alf | 0;
      record = hK(al5);
      buildOff();
    },
    change(selected) {
      record = { ...selected };
      al5 = srt(record);
      buildOff();
      return al5;
    },
  };
}
var NUMBERS41 = Object.freeze({
  AUTO_USE_ALL_SKILL: 0,
  AUTO_JUMP: 1,
  AUTO_JUMP_DOANH_TRAI: 2,
  AUTO_MOUNT_ON_REVIVE: 3,
  AUTO_USE_DA_MO_SHI: 4,
  SKIP_PROTECTED_PK_TARGET: 5,
  BLOCK_TEAM_SPAM: 6,
  BLOCK_SHUANG_XIU_SPAM: 7,
  BLOCK_SHI_TU_INTRO_SPAM: 8,
  SHOW_DU_LONG_DAO_LINE: 10,
  AUTO_BIGUAN: 11,
  BIGUAN_DOUBLE: 12,
  NO_DOUBLE_JUMP: 13,
  AUTO_MERIDIAN: 14,
  MERIDIAN_LUCK: 15,
  AUTO_REPAIR: 23,
});
var VALUE_163 = 16;
var VALUE_1272 = 127;
var VALUE_506 = 50;
var VALUE_246 = 24;
var VALUE_1273 = 127;
var VALUE_2011 = 20;
var irt = Object.freeze([
  { skillID: 52008, name: "Chiến Ý Kích Ngang" },
  { skillID: 52009, name: "Võ Thần Lâm Thể" },
  { skillID: 52006, name: "Cách Không Độ Khí (khi máu chưa đầy)" },
  { skillID: 52007, name: "Từ Hàng Phổ Độ (khi máu chưa đầy)" },
  { skillID: 6003, name: "Thủ Hộ (Phu Thê)" },
]);
var NUMBERS42 = Object.freeze([52006, 52007]);
var VALUE_20175 = 20175;
var VALUE_307 = 30;
var VALUE_1009 = 100;
var Y_ = maxDis / 2;
var NUMBERS43 = [15, 16, 17, 18, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3];
var VALUE_182 = 18;
var max4 = 3;
var VALUE_0_85 = 0.85;
var VALUE_514 = 5;
var VALUE_254 = 25;
var fK = (al1) => Math.min(VALUE_254, Y_ / 25 + (al1 - Y_ / 25) * VALUE_514);
var frt = maxDis / 25;
var VALUE_1502 = 150;
var mrt = [
  [20060, 20069],
  [20110, 20119],
];
var VALUE_20037 = 20037;
var VALUE_409 = 40;
var VALUE_343 = 34;
var item = 1018;
var VALUE_15005 = 1500;
var VALUE_50010 = 500;
var NUMBERS44 = [80001, 80004, 4001, 4004, 4011];
function mK(al1) {
  return mrt.some(([first, second]) => al1 >= first && al1 <= second);
}
function Trt(flags, al2) {
  return (flags & (1 << al2)) !== 0;
}
var X_ = class {
  constructor() {
    this.running = false;
    this.waiting = false;
    this.nextAt = 0;
    this.peaked = false;
    this.note = "";
  }
  start(nextAt) {
    if (!this.running) {
      this.running = true;
      this.waiting = false;
      this.nextAt = nextAt;
    }
  }
  stop() {
    this.running = false;
    this.waiting = false;
  }
  tick(al1, al2) {
    if (this.running) {
      if (this.waiting) {
        if (al2.flying()) {
          if (!this.peaked && al2.peak) {
            this.peaked = al2.peak(al1);
          }
          return;
        }
        this.waiting = false;
        if (!al2.should()) {
          this.stop();
          return;
        }
        this.nextAt = al1 + VALUE_307;
        return;
      }
      if (!(al1 < this.nextAt)) {
        if (!al2.should()) {
          this.stop();
          return;
        }
        if (al2.jumpOnce()) {
          this.waiting = true;
          this.peaked = false;
        } else {
          this.nextAt = al1 + VALUE_1009;
        }
      }
    }
  }
};
function buildKien(al1, al2) {
  let { game, scene, bus } = al1,
    flags = 0,
    list = [],
    list2 = [],
    al9 = () => (scene.info ? scene.info.id : 0),
    ala = (alR) => Trt(flags, alR);
  function alb(alR) {
    for (let alS of list2) {
      alS(alR);
    }
    if (alR) {
      al2.save(flags, list.slice());
    }
  }
  let record = { x: 0, y: 0, known: false },
    element = document.getElementById("game"),
    ale = (event) => {
      record.x = event.clientX;
      record.y = event.clientY;
      record.known = true;
    };
  window.addEventListener("pointermove", ale, true);
  window.addEventListener("pointerdown", ale, true);
  function alf() {
    let grid = scene.grid;
    if (!record.known || !grid || !element) {
      return null;
    }
    let rect = element.getBoundingClientRect(),
      zoom = scene.r && scene.r.zoom > 0 ? scene.r.zoom : 1,
      x = Math.floor(((record.x - rect.left) / zoom + Math.round(scene.camX || 0)) / 25),
      y = Math.floor(((record.y - rect.top) / zoom + Math.round(scene.camY || 0)) / 25);
    return x < 0 || y < 0 || x >= grid.w || y >= grid.h ? null : { x: x, y: y };
  }
  function alg() {
    return alh() >= Y_;
  }
  function alh() {
    if (!record.known || !element) {
      return -1;
    }
    let rect = element.getBoundingClientRect(),
      zoom = scene.r && scene.r.zoom > 0 ? scene.r.zoom : 1;
    return (
      Math.hypot(record.x - rect.left - rect.width / 2, record.y - rect.top - rect.height / 2) /
      zoom
    );
  }
  function ali() {
    let rect = element.getBoundingClientRect(),
      alS = record.x - rect.left - rect.width / 2,
      alT = record.y - rect.top - rect.height / 2,
      distance = Math.hypot(alS, alT);
    return distance > 0 ? { x: alS / distance, y: alT / distance } : null;
  }
  function alj(x, y) {
    if (typeof scene.clampCamX != "function" || !scene.r) {
      return true;
    }
    let alT = 100,
      alU = scene.clampCamX(scene.camX + x * alT) - scene.camX,
      alV = scene.clampCamY(scene.camY + y * alT) - scene.camY;
    return Math.hypot(alU, alV) >= alT / 2;
  }
  function alk(flight, alS, x, y) {
    let alV = Math.trunc((flight.fromX + (flight.toX - flight.fromX) * alS) / 25),
      alW = Math.trunc((flight.fromY + (flight.toY - flight.fromY) * alS) / 25);
    return Math.max(Math.abs(x - alV), Math.abs(y - alW)) <= frt - 1;
  }
  let jumper = new X_(),
    alm = null,
    aln = false,
    alo = false;
  function should() {
    return ala(NUMBERS41.AUTO_JUMP) || (ala(NUMBERS41.AUTO_JUMP_DOANH_TRAI) && mK(al9()));
  }
  function jumpOnce() {
    let main = scene.main,
      jump = game.jump;
    if (
      !main ||
      !scene.grid ||
      !jump ||
      jump.isFlying(main) ||
      !game.canAct ||
      (al2.isRunning && al2.isRunning())
    ) {
      return false;
    }
    let state = jump.state;
    if (!state.permit || (!state.free && state.pp < cost2)) {
      return false;
    }
    let alU = alf();
    if (alU === null) {
      return false;
    }
    alm = alU;
    aln = alg();
    let alV = aln && !ala(NUMBERS41.NO_DOUBLE_JUMP) && state.second ? ali() : null;
    alo = alV !== null && alj(alV.x, alV.y);
    if (alo) {
      let alW = Math.round(fK(alh() / 25) / 2);
      jump.tryJump(
        Math.max(0, Math.min(scene.grid.w - 1, main.tx + Math.round(alV.x * alW))),
        Math.max(0, Math.min(scene.grid.h - 1, main.ty + Math.round(alV.y * alW))),
      );
    } else {
      jump.tryJump(alU.x, alU.y);
    }
    return jump.isFlying(main);
  }
  let flag = false;
  bus.on("self:pp", () => {
    let flag2 = !!(game.jump && game.jump.state.second);
    if (flag2 !== flag) {
      flag = flag2;
      alb(false);
    }
  });
  let record2 = { x: 0, y: 0, ok: false, moved: false, lands: false };
  function peak(nowMs) {
    let main = scene.main,
      jump = game.jump,
      flight = main && jump ? jump.flights.get(main.id) : undefined;
    if (!flight || flight.c !== main || flight.second) {
      return true;
    }
    if (jump.progress(main, nowMs) < 0.5) {
      return false;
    }
    let state = jump.state;
    if (
      ala(NUMBERS41.NO_DOUBLE_JUMP) ||
      !state.second ||
      !game.canAct ||
      !state.permit ||
      (!state.free && state.pp < cost2)
    ) {
      jumper.note = "dieu-kien";
      return true;
    }
    let alW = alf();
    if (alW === null || alm === null) {
      jumper.note = "khong-con-tro";
      return true;
    }
    let alX = flight.fromX / 25,
      alY = flight.fromY / 25;
    if (
      !aln &&
      Math.hypot(alm.x - alX, alm.y - alY) <= Math.hypot(flight.ex - alX, flight.ey - alY) + 1
    ) {
      jumper.note = "gan";
      return true;
    }
    let alZ = jump.progress(main, nowMs),
      am0 = Math.max(0, alZ - VALUE_1502 / flight.remainMs),
      am1 = alZ < VALUE_0_85,
      am2 = null,
      list = NUMBERS43;
    if (alo) {
      am2 = ali();
      let am5 = fK(alh() / 25);
      if (am2 === null || am5 - Math.hypot(flight.ex - alX, flight.ey - alY) < max4) {
        jumper.note = "gan";
        return true;
      }
      let max = Math.max(
        max4,
        Math.min(VALUE_182, Math.round(am5 - Math.hypot(main.tx - alX, main.ty - alY))),
      );
      list = [];
      for (let am7 = max; am7 <= VALUE_182; am7++) {
        list.push(am7);
      }
      for (let am8 = max - 1; am8 >= max4; am8--) {
        list.push(am8);
      }
    } else {
      if (aln && (alW.x !== alm.x || alW.y !== alm.y)) {
        let distance = Math.hypot(alW.x - main.tx, alW.y - main.ty);
        am2 =
          distance > 0
            ? { x: (alW.x - main.tx) / distance, y: (alW.y - main.ty) / distance }
            : null;
      }
    }
    if (am2 !== null) {
      let note = "khong-gan-hon";
      for (let amb of list) {
        let amc = Math.max(0, Math.min(scene.grid.w - 1, main.tx + Math.round(am2.x * amb))),
          amd = Math.max(0, Math.min(scene.grid.h - 1, main.ty + Math.round(am2.y * amb))),
          ame = jump.preview(amc, amd, record2);
        if (!(!ame.ok || (ame.x - flight.ex) * am2.x + (ame.y - flight.ey) * am2.y < max4)) {
          if (!alk(flight, am0, ame.x, ame.y)) {
            note = "qua-xa";
            continue;
          }
          jumper.note = jump.tryJump(amc, amd) ? "gui" : "tryjump-hong";
          return true;
        }
      }
      jumper.note = note;
      return !am1;
    }
    let am4 = jump.preview(alW.x, alW.y, record2);
    return !am4.ok ||
      Math.hypot(am4.x - alW.x, am4.y - alW.y) >=
        Math.hypot(flight.ex - alW.x, flight.ey - alW.y) - 1
      ? ((jumper.note = am4.ok ? "khong-gan-hon" : "preview-hong"), !am1)
      : alk(flight, am0, am4.x, am4.y)
        ? ((jumper.note = jump.tryJump(alW.x, alW.y) ? "gui" : "tryjump-hong"), true)
        : ((jumper.note = "qua-xa"), !am1);
  }
  let record3 = {
    should: should,
    flying: () => !!(game.jump && scene.main && game.jump.isFlying(scene.main)),
    jumpOnce: jumpOnce,
    peak: peak,
  };
  function alw() {
    if (should()) {
      jumper.start(game.nowMs);
    } else {
      jumper.stop();
    }
  }
  bus.on("self:walk", () => {
    if (ala(NUMBERS41.AUTO_JUMP_DOANH_TRAI) && mK(al9())) {
      jumper.start(game.nowMs);
    }
  });
  function alx() {
    let attr = game.attr;
    return !!(attr && attr.maxHp > 0 && attr.hp < attr.maxHp);
  }
  function useAllShortBarSkills() {
    let skillBar = game.skillBar;
    if (!skillBar || !Array.isArray(skillBar.bar) || typeof skillBar.cast != "function") {
      return;
    }
    let set = new Set();
    if (!alx()) {
      NUMBERS42.forEach((item) => set.add(item));
    }
    for (let index = 0; index < 10; index++) {
      let alU = skillBar.bar[index];
      if (alU && alU.known && alU.known.def && !set.has(alU.known.def.id)) {
        skillBar.cast(alU.known);
      }
    }
  }
  function alz() {
    return al2.isPhoBanRunning() && al9() === VALUE_20175;
  }
  function shouldSkipProtectedPkTarget(target) {
    if (
      !ala(NUMBERS41.SKIP_PROTECTED_PK_TARGET) ||
      !target ||
      target.isSelf ||
      target.kind !== kind5 ||
      (game.cishaIsMyTarget && game.cishaIsMyTarget(target))
    ) {
      return false;
    }
    let store = game.buffBar ? game.buffBar.store : null,
      alT = store ? store.holder(target.id) : undefined;
    return !!(alT && alT.list && alT.list.some((item) => NUMBERS44.includes(item.id)));
  }
  if (typeof game.canAttack == "function") {
    let alR = game.canAttack.bind(game);
    game.canAttack = (target) => !shouldSkipProtectedPkTarget(target) && alR(target);
  }
  let record4 = { id: 0, safe: false };
  function alC() {
    let target = scene.target;
    if (!target || target.kind !== kind5) {
      record4.id = 0;
      return;
    }
    let safe = shouldSkipProtectedPkTarget(target);
    if (target.id === record4.id && safe && !record4.safe) {
      record4.id = 0;
      game.setTarget(null);
      return;
    }
    record4.id = target.id;
    record4.safe = safe;
  }
  let alD = 0,
    alE = false;
  function alF() {
    alE = false;
    if (ala(NUMBERS41.AUTO_MOUNT_ON_REVIVE)) {
      alD = game.nowMs + VALUE_50010;
    }
  }
  bus.on("self:dead", () => {
    alE = true;
  });
  bus.on("self:revive", alF);
  function alG() {
    let mounts = game.mounts;
    if (
      ala(NUMBERS41.AUTO_MOUNT_ON_REVIVE) &&
      mounts &&
      typeof mounts.toggleRide == "function" &&
      mounts.rideId() === 0 &&
      mounts.list().length > 0
    ) {
      mounts.toggleRide();
    }
  }
  let alH = null,
    nowMs = -VALUE_15005,
    alJ = false;
  function alK(items) {
    let set = new Set();
    for (let [slot, second] of items.store.slots) {
      if (agb(slot) && second.dur === 0) {
        let alW = items.def(second.id);
        if (alW && alW.durability > 0) {
          set.add(slot);
        }
      }
    }
    return set;
  }
  function alL() {
    let items = game.items;
    if (!(alJ || !items || !items.store || typeof items.onChange != "function")) {
      alJ = true;
      items.onChange((alT) => {
        if (alT !== "body") {
          return;
        }
        let alU = alK(items),
          alV = alH !== null && [...alU].some((item) => !alH.has(item));
        alH = alU;
        if (
          alV &&
          ala(NUMBERS41.AUTO_USE_DA_MO_SHI) &&
          game.nowMs - nowMs >= VALUE_15005 &&
          game.skillBar
        ) {
          nowMs = game.nowMs;
          game.skillBar.useItem(item);
        }
      });
    }
  }
  function emitNotice(alS) {
    let settings = game.settings,
      alU = ala(NUMBERS41.BLOCK_TEAM_SPAM) ? 1 : 0;
    if (!(!settings || settings.get("refuseTeam") === alU || (!alS && alU === 0))) {
      settings.set("refuseTeam", alU);
      if (alS) {
        bus.emit("notice", { type: type6, text: ac3.refuseTeam[alU ? 0 : 1] });
      }
    }
  }
  let record5 = { tileX: -1, tileY: -1, holderId: 0, nextAt: 0, shown: false, node: null };
  function alO() {
    if (record5.shown) {
      record5.shown = false;
      record5.node.classList.add("hidden");
    }
  }
  function buildDld() {
    let main = scene.main;
    if (
      !ala(NUMBERS41.SHOW_DU_LONG_DAO_LINE) ||
      al9() !== VALUE_20037 ||
      !main ||
      record5.holderId === 0 ||
      record5.holderId === main.id
    ) {
      alO();
      return;
    }
    let char = scene.chars.get(record5.holderId),
      px,
      py;
    if (char) {
      px = char.px;
      py = char.py;
    } else {
      if (record5.tileX >= 0) {
        px = record5.tileX * 25;
        py = record5.tileY * 25;
      } else {
        alO();
        return;
      }
    }
    let rect = element ? element.getBoundingClientRect() : { left: 0, top: 0, width: 0, height: 0 },
      rect2 = al1.ui.getBoundingClientRect(),
      zoom = scene.r && scene.r.zoom > 0 ? scene.r.zoom : 1,
      camX = Math.round(scene.camX || 0),
      camY = Math.round(scene.camY || 0),
      am1 = rect.left - rect2.left,
      am2 = rect.top - rect2.top,
      width = rect.width || rect2.width,
      height = rect.height || rect2.height,
      am5 = (px - camX) * zoom + am1,
      am6 = (py - camY) * zoom + am2,
      am7 = VALUE_343;
    if (
      am5 >= am1 + am7 &&
      am5 <= am1 + width - am7 &&
      am6 >= am2 + am7 &&
      am6 <= am2 + height - am7
    ) {
      alO();
      return;
    }
    let am8 = am1 + width / 2,
      am9 = am2 + height / 2,
      ama = am5 - am8,
      amb = am6 - am9,
      amc = Math.min(
        ama !== 0 ? (width / 2 - am7) / Math.abs(ama) : 1 / 0,
        amb !== 0 ? (height / 2 - am7) / Math.abs(amb) : 1 / 0,
      );
    if (!Number.isFinite(amc)) {
      alO();
      return;
    }
    if (record5.node === null) {
      record5.node = document.createElement("div");
      record5.node.className = "tc-dld hidden";
      let element = document.createElement("div");
      element.className = "tc-dld-arrow";
      record5.node.appendChild(element);
      al1.ui.appendChild(record5.node);
    }
    record5.node.style.transform =
      "translate(" +
      Math.round(am8 + ama * amc) +
      "px, " +
      Math.round(am9 + amb * amc) +
      "px) rotate(" +
      (Math.atan2(amb, ama) - Math.PI / 2) +
      "rad)";
    if (!record5.shown) {
      record5.shown = true;
      record5.node.classList.remove("hidden");
    }
  }
  scene.hooks.update.push((alS) => {
    if (jumper.running) {
      jumper.tick(alS, record3);
    }
    if (alD !== 0 && alS >= alD) {
      alD = 0;
      alG();
    }
    if (ala(NUMBERS41.SKIP_PROTECTED_PK_TARGET)) {
      alC();
    }
    if ((ala(NUMBERS41.SHOW_DU_LONG_DAO_LINE) || record5.shown) && alS >= record5.nextAt) {
      record5.nextAt = alS + VALUE_409;
      buildDld();
    }
  });
  bus.on("scene:enter", () => {
    record4.id = 0;
    alO();
    record5.nextAt = 0;
    alL();
    if (alE) {
      alF();
    }
  });
  bus.on("self:info", () => {
    alD = 0;
    alE = false;
    alH = null;
    record4.id = 0;
    alL();
  });
  function set(alS, alT, alU = true) {
    if (ala(alS) !== alT) {
      flags = alT ? flags | (1 << alS) : flags & ~(1 << alS);
      if (alS === NUMBERS41.AUTO_JUMP || alS === NUMBERS41.AUTO_JUMP_DOANH_TRAI) {
        alw();
      } else {
        if (alS === NUMBERS41.BLOCK_TEAM_SPAM) {
          emitNotice(alU);
        } else {
          if (alS === NUMBERS41.SHOW_DU_LONG_DAO_LINE && !alT) {
            alO();
          }
        }
      }
      alb(alU);
    }
  }
  al1.onKey("F2", () => {
    if (ala(NUMBERS41.AUTO_USE_ALL_SKILL) && !alz()) {
      useAllShortBarSkills();
    }
  });
  al1.onKey("F4", () => set(NUMBERS41.AUTO_JUMP, !ala(NUMBERS41.AUTO_JUMP)));
  al1.onKey("F9", () => set(NUMBERS41.AUTO_MOUNT_ON_REVIVE, !ala(NUMBERS41.AUTO_MOUNT_ON_REVIVE)));
  al1.onKey("Ctrl+F1", () =>
    set(NUMBERS41.SHOW_DU_LONG_DAO_LINE, !ala(NUMBERS41.SHOW_DU_LONG_DAO_LINE)),
  );
  al1.onKey("Ctrl+F4", () =>
    set(NUMBERS41.AUTO_JUMP_DOANH_TRAI, !ala(NUMBERS41.AUTO_JUMP_DOANH_TRAI)),
  );
  return {
    get flags() {
      return flags;
    },
    get buffs() {
      return list;
    },
    get learnedSecond() {
      return flag;
    },
    on: ala,
    set: set,
    get meridianRate() {
      return (flags >> VALUE_163) & VALUE_1272 || VALUE_506;
    },
    set meridianRate(meridianRate) {
      flags = (flags & ~(VALUE_1272 << VALUE_163)) | ((meridianRate & VALUE_1272) << VALUE_163);
      alb(true);
    },
    get repairPct() {
      return Math.min((flags >> VALUE_246) & VALUE_1273 || VALUE_2011, 99);
    },
    set repairPct(repairPct) {
      flags = (flags & ~(VALUE_1273 << VALUE_246)) | ((repairPct & VALUE_1273) << VALUE_246);
      alb(true);
    },
    setBuff(alS, alT) {
      if (list.includes(alS) !== alT) {
        list = alT ? [...list, alS] : list.filter((item) => item !== alS);
        alb(true);
      }
    },
    apply(alS, alT) {
      flags = alS | 0;
      list = (alT || []).filter((item) => irt.some((item2) => item2.skillID === item));
      alw();
      emitNotice(false);
      if (!ala(NUMBERS41.SHOW_DU_LONG_DAO_LINE)) {
        alO();
      }
      alb(false);
    },
    onChange(alS) {
      list2.push(alS);
    },
    autoSkillsForTabSelect() {
      return ala(NUMBERS41.AUTO_USE_ALL_SKILL) ? (useAllShortBarSkills(), true) : false;
    },
    shouldSkipProtectedPkTarget: shouldSkipProtectedPkTarget,
    useAllShortBarSkills: useAllShortBarSkills,
    jumper: jumper,
    duLongDao: {
      setHolder(holder) {
        record5.holderId = Number.isInteger(holder) && holder > 0 ? holder : 0;
      },
      updateFromPacket(tileX, tileY) {
        record5.tileX = tileX;
        record5.tileY = tileY;
      },
    },
  };
}
export { NUMBERS38, NUMBERS39, NUMBERS41, VALUE_2011, VALUE_506, buildKien, buildOff4 };
