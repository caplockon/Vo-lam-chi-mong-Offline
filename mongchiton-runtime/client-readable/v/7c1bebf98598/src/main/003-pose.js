import "./002-window-view.js";
import { c as ATTACK2 } from "../rendering/avatar-parts.js";
import { a as akC } from "../core/event-bus.js";
var VALUE_32 = 32;
var VALUE_322 = 32;
var VALUE_3 = 3;
var VALUE_360 = 360;
var SKILL_ID_50000 = 50000;
var SKILL_ID_52007 = 52007;
var VALUE_82 = 8;
var VALUE_125 = 125;
var VALUE_502 = 50;
function Og(char) {
  if (char.jumping) {
    return 0;
  }
  let body = char.body;
  if (body && body.ready) {
    let al3 = body.status(ATTACK2);
    if (al3) {
      return Math.max(al3.frames - VALUE_3, 0) * Math.max(al3.time, 16);
    }
  }
  return VALUE_360;
}
var Pg = class {
  constructor(al1, effects, defs) {
    this.game = al1.game;
    this.scene = al1.scene;
    this.effects = effects;
    this.defs = defs;
    this.casts = [];
    for (let index = 0; index < VALUE_32; index++) {
      this.casts.push({
        active: false,
        def: null,
        caster: null,
        casterId: 0,
        skillId: 0,
        launchAt: 0,
        n: 0,
        basic: false,
        targets: new Array(VALUE_322).fill(null),
        ids: new Array(VALUE_322).fill(0),
      });
    }
    this.next = 0;
    this.live = 0;
  }
  take(nowMs) {
    for (let index = 0; index < VALUE_32; index++) {
      let cast = this.casts[(this.next + index) % VALUE_32];
      if (!cast.active) {
        this.next = (this.next + index + 1) % VALUE_32;
        return cast;
      }
    }
    let cast = this.casts[this.next];
    this.next = (this.next + 1) % VALUE_32;
    this.launch(cast, nowMs);
    this.release(cast);
    return cast;
  }
  release(al1) {
    if (al1.active) {
      al1.active = false;
      al1.caster = null;
      al1.def = null;
      for (let index = 0; index < al1.n; index++) {
        al1.targets[index] = null;
      }
      this.live--;
    }
  }
  onPacket(reader) {
    let nowMs = this.game.nowMs,
      chars = this.scene.chars,
      al4 = reader.u32(),
      al5 = reader.i32(),
      al6 = reader.u8();
    if (reader.bad) {
      return;
    }
    let al7 = this.take(nowMs),
      char = chars.get(al4) || null;
    al7.active = true;
    al7.def = this.defs.get(al5) || null;
    al7.caster = char;
    al7.casterId = al4;
    al7.skillId = al5;
    al7.basic = false;
    al7.n = 0;
    this.live++;
    let landAt = nowMs;
    for (let index = 0; index < al6; index++) {
      let alb = reader.u32(),
        alc = reader.u16();
      if (reader.bad) {
        break;
      }
      let ald = al7.n;
      if (!(ald >= VALUE_322)) {
        al7.targets[ald] = chars.get(alb) || null;
        al7.ids[ald] = alb;
        al7.n = ald + 1;
        landAt = Math.max(landAt, nowMs + alc);
      }
    }
    akC.emit("combat:swing", {
      attackerId: al4,
      targetId: al7.n === 1 ? al7.ids[0] : 0,
      skill: al5,
      landAt: landAt,
    });
    this.start(al7, nowMs);
  }
  swing(casterId, targetId) {
    let def = this.defs.get(SKILL_ID_50000) || null,
      chars = this.scene.chars,
      char = chars.get(casterId) || null;
    if (!def || !char || char.dead) {
      return;
    }
    let nowMs = this.game.nowMs,
      al7 = this.take(nowMs),
      char2 = chars.get(targetId) || null;
    al7.active = true;
    al7.def = def;
    al7.caster = char;
    al7.casterId = casterId;
    al7.skillId = 0;
    al7.basic = true;
    al7.targets[0] = char2;
    al7.ids[0] = targetId;
    al7.n = char2 ? 1 : 0;
    this.live++;
    al7.launchAt = nowMs + Og(char);
  }
  start(al1, launchAt) {
    let caster = al1.caster;
    if (caster && !caster.dead) {
      let target = al1.n === 1 ? al1.targets[0] : null;
      if (target) {
        caster.face(target.tx, target.ty);
      }
      if (!caster.jumping) {
        caster.setStatus(ATTACK2, launchAt, true);
      }
      al1.launchAt = launchAt + Og(caster);
    } else {
      al1.launchAt = launchAt;
    }
  }
  update(nowMs) {
    if (this.live !== 0) {
      for (let index = 0; index < VALUE_32; index++) {
        let cast = this.casts[index];
        if (cast.active && nowMs >= cast.launchAt) {
          this.launch(cast, nowMs);
          this.release(cast);
        }
      }
    }
  }
  launch(cast, nowMs) {
    let def = cast.def,
      chars = this.scene.chars,
      caster = cast.caster;
    if (!(!def || !caster || chars.get(cast.casterId) !== caster)) {
      if (!cast.basic) {
        akC.emit("skill:cast", {
          casterId: cast.casterId,
          skillId: cast.skillId,
          sound: def.sound,
        });
      }
      if ((cast.basic || cast.skillId === SKILL_ID_50000) && def.sound > 0) {
        akC.emit("audio:play", { id: def.sound, x: caster.px, y: caster.py });
      }
      if (cast.skillId === SKILL_ID_52007) {
        this.lotusCircle(def, caster, nowMs);
      } else {
        if (def.e0File) {
          this.effects.attach(def.e0File, caster, nowMs);
        }
      }
      for (let index = 0; index < cast.n; index++) {
        let target = cast.targets[index];
        if (!(!target || chars.get(cast.ids[index]) !== target)) {
          if (def.e1File) {
            this.effects.fly(def.e1File, caster, target, def.e2File);
          } else {
            if (def.e2File) {
              this.effects.attach(def.e2File, target, nowMs);
            }
          }
        }
      }
    }
  }
  lotusCircle(def, al2, nowMs) {
    if (!def.e0File) {
      return;
    }
    let px = al2.px,
      py = al2.py,
      al6 = 0;
    this.effects.spot(def.e0File, al2, px, py, nowMs, al6);
    let al7 = (((al2.dir & 7) * 45) / 180) * Math.PI;
    for (let index = 0; index < VALUE_82; index++) {
      let al9 = al7 + index * ((Math.PI * 2) / VALUE_82);
      al6 += VALUE_502;
      this.effects.spot(
        def.e0File,
        al2,
        Math.trunc(px + VALUE_125 * Math.cos(al9)),
        Math.trunc(py + VALUE_125 * Math.sin(al9)),
        nowMs,
        al6,
      );
    }
  }
  clear() {
    for (let index = 0; index < VALUE_32; index++) {
      this.release(this.casts[index]);
    }
  }
};
var VALUE_0 = 0;
var VALUE_1 = 1;
var VALUE_2 = 2;
var ol = [
  {
    name: "goc",
    every: 133,
    life: 200,
    alpha: 1,
    flash: true,
    streak: false,
    ripple: false,
    dust: false,
    dustScale: 0,
    maxGhosts: 90,
  },
  {
    name: "vua",
    every: 100,
    life: 380,
    alpha: 0.55,
    flash: false,
    streak: true,
    ripple: true,
    dust: true,
    dustScale: 0.6,
    maxGhosts: 100,
  },
  {
    name: "day",
    every: 70,
    life: 500,
    alpha: 0.65,
    flash: false,
    streak: true,
    ripple: true,
    dust: true,
    dustScale: 1,
    maxGhosts: 240,
  },
];
var src = 0;
var VALUE_12 = 1;
var VALUE_22 = 2;
var NUMBERS = [0, 20, 133];
var VALUE_40 = 40;
var VALUE_0_68 = 0.68;
var Dg = [
  [0, 0],
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];
var VALUE_4 = 4;
var VALUE_83 = 8;
var VALUE_1_5 = 1.5;
var VALUE_2_5 = 2.5;
var VALUE_160 = 160;
var VALUE_14085375 = 14085375;
var h = 2;
var VALUE_0_6 = 0.6;
var VALUE_0_42 = 0.42;
var VALUE_0_5 = 0.5;
var VALUE_122 = 12;
var VALUE_323 = 32;
var VALUE_13625599 = 13625599;
var VALUE_0_422 = 0.42;
var U8 = (al1) => {
  let floats = new Float32Array(al1 * 4);
  for (let index = 0; index < al1; index++) {
    let al4 = (index / al1) * Math.PI * 2,
      al5 = ((index + 1) / al1) * Math.PI * 2,
      cosine = Math.cos(al4),
      al7 = Math.sin(al4) * VALUE_0_422,
      cosine2 = Math.cos(al5),
      al9 = Math.sin(al5) * VALUE_0_422;
    floats[index * 4] = cosine;
    floats[index * 4 + 1] = al7;
    floats[index * 4 + 2] = Math.atan2(al9 - al7, cosine2 - cosine);
    floats[index * 4 + 3] = Math.hypot(cosine2 - cosine, al9 - al7);
  }
  return floats;
};
var Pz = U8(16);
var Rz = U8(10);
var VALUE_20 = 20;
var h2 = 2.5;
var NUMBERS2 = { r0: 6, r1: 34, life: 380, alpha: 0.85 };
var NUMBERS3 = { r0: 8, r1: 50, life: 520, alpha: 0.8 };
var VALUE_48 = 48;
var VALUE_8219216 = 8219216;
var VALUE_10 = 10;
var VALUE_52 = 5;
var VALUE_15655624 = 15655624;
var VALUE_9 = 9;
var NUMBERS4 = { s0: 14, s1: 56, alpha: 0.8, life: 700 };
var VALUE_136255992 = 13625599;
var NUMBERS5 = { s0: 28, s1: 96, alpha: 1, life: 380 };
var NUMBERS6 = { s0: 24, s1: 72, alpha: 0.75, life: 340 };
var VALUE_324 = 32;
var VALUE_0_35 = 0.35;
var VALUE_520 = 520;
var VALUE_320 = 320;
var max = 25;
var VALUE_1500 = 1500;
var VALUE_20000 = 20000;
function F8(al1) {
  return !al1 || !al1.touchPrimary
    ? false
    : (al1.memoryGB > 0 && al1.memoryGB <= 3) || (al1.cores > 0 && al1.cores <= 4);
}
function ZT(ghost, al2, al3, life) {
  if (al3 < 0) {
    return al2;
  }
  if (al3 >= life) {
    return 0;
  }
  if (ghost.flash) {
    return al2 * Math.pow(VALUE_0_68, Math.floor(al3 / VALUE_40));
  }
  let al5 = al3 / life;
  return al2 * Math.pow(1 - al5 * al5, VALUE_1_5);
}
function t9(al1) {
  return al1 < 0 ? 0 : Math.floor(al1 / VALUE_40);
}
function e9(al1) {
  return al1 >= 1 ? 1 : 1 - Math.pow(1 - al1, 1 / Dg.length);
}
function B8(al1, life) {
  return al1 >= life ? 0 : al1 <= 0 ? 1 : Math.pow(1 - al1 / life, VALUE_2_5);
}
var XT = class {
  constructor() {
    this.born = 0;
    this.life = 0;
    this.a0 = 0;
    this.flash = false;
    this.src = src;
    this.blur = false;
    this.x = 0;
    this.y = 0;
    this.by = 0;
    this.cy = 0;
    this.joined = false;
    this.n = 0;
    this.fr = new Array(VALUE_83).fill(null);
    this.ox = new Float32Array(VALUE_83);
    this.oy = new Float32Array(VALUE_83);
    this.ground = new Uint8Array(VALUE_83);
  }
};
var Pose = class {
  constructor() {
    this.n = 0;
    this.fr = new Array(VALUE_83).fill(null);
    this.ox = new Float32Array(VALUE_83);
    this.oy = new Float32Array(VALUE_83);
    this.ground = new Uint8Array(VALUE_83);
    this.top = 0;
    this.bottom = 0;
  }
  reset() {
    this.n = 0;
    this.top = 1 / 0;
    this.bottom = -1 / 0;
  }
  add(al1, al2, al3, al4) {
    if (this.n >= VALUE_83 || al1 === null || al1.tex === null) {
      return false;
    }
    let al5 = this.n++;
    this.fr[al5] = al1;
    this.ox[al5] = al2;
    this.oy[al5] = al3;
    this.ground[al5] = al4 ? 1 : 0;
    if (!al4) {
      this.top = Math.min(this.top, al3);
      this.bottom = Math.max(this.bottom, al3 + al1.h);
    }
    return true;
  }
  mid() {
    return this.top === 1 / 0 ? -40 : (this.top + this.bottom) / 2;
  }
};
var jT = class {
  constructor() {
    this.born = 0;
    this.life = 0;
    this.x = 0;
    this.y = 0;
    this.r0 = 0;
    this.r1 = 0;
    this.a0 = 0;
  }
};
var Ug = class {
  constructor() {
    this.born = 0;
    this.life = 0;
    this.x = 0;
    this.y = 0;
    this.dx = 0;
    this.dy = 0;
    this.rise = 0;
    this.size = 2;
    this.puff = false;
    this.s0 = 0;
    this.s1 = 0;
    this.a0 = 0;
  }
};
var QT = class {
  constructor() {
    this.born = 0;
    this.life = 0;
    this.x = 0;
    this.y = 0;
    this.s0 = 0;
    this.s1 = 0;
    this.a0 = 0;
  }
};
function n9(height, al2) {
  let width = al2 ? height : 1,
    bytes = new Uint8Array(width * height * 4),
    al5 = (height - 1) / 2;
  for (let index = 0; index < height; index++) {
    for (let index2 = 0; index2 < width; index2++) {
      let al8 = al2
          ? Math.hypot(index2 - al5, index - al5) / (height / 2)
          : Math.abs(index - al5) / (height / 2),
        al9 = al8 >= 1 ? 0 : Math.round(255 * Math.pow(1 - al8 * al8, al2 ? 1.2 : 2)),
        ala = (index * width + index2) * 4;
      bytes[ala] = al9;
      bytes[ala + 1] = al9;
      bytes[ala + 2] = al9;
      bytes[ala + 3] = al9;
    }
  }
  return { width: width, height: height, data: bytes };
}
var JT = class {
  constructor(id) {
    this.id = id;
    this.c = null;
    this.ghosts = [];
    this.seenAt = 0;
    this.hx = 0;
    this.hy = 0;
    this.active = false;
    this.link = false;
  }
  last() {
    let ghosts = this.ghosts;
    return ghosts.length > 0 ? ghosts[ghosts.length - 1] : null;
  }
};
var YT = (al1) => 1 - (1 - al1) * (1 - al1);
export {
  B8,
  Dg,
  F8,
  JT,
  NUMBERS,
  NUMBERS2,
  NUMBERS3,
  NUMBERS4,
  NUMBERS5,
  NUMBERS6,
  Og,
  Pg,
  Pose,
  Pz,
  QT,
  Rz,
  SKILL_ID_50000,
  Ug,
  VALUE_0,
  VALUE_0_35,
  VALUE_0_42,
  VALUE_0_422,
  VALUE_0_5,
  VALUE_0_6,
  VALUE_1,
  VALUE_10,
  VALUE_12,
  VALUE_122,
  VALUE_13625599,
  VALUE_136255992,
  VALUE_14085375,
  VALUE_1500,
  VALUE_15655624,
  VALUE_160,
  VALUE_2,
  VALUE_20,
  VALUE_20000,
  VALUE_22,
  VALUE_320,
  VALUE_323,
  VALUE_324,
  VALUE_4,
  VALUE_48,
  VALUE_52,
  VALUE_520,
  VALUE_8219216,
  VALUE_9,
  XT,
  YT,
  ZT,
  e9,
  h,
  h2,
  jT,
  max,
  n9,
  ol,
  src,
  t9,
};
