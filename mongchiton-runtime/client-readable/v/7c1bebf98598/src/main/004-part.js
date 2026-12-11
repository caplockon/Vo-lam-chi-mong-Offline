import "./003-pose.js";
import { h as C } from "../game/network-and-world.js";
import {
  B8,
  Dg,
  JT,
  NUMBERS,
  NUMBERS2,
  NUMBERS3,
  NUMBERS4,
  NUMBERS5,
  NUMBERS6,
  Pose,
  Pz,
  QT,
  Rz,
  Ug,
  VALUE_0,
  VALUE_0_35,
  VALUE_0_42,
  VALUE_0_422,
  VALUE_0_5,
  VALUE_0_6,
  VALUE_1,
  VALUE_10,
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
} from "./003-pose.js";
var Fg = class {
  constructor(scene, al2 = {}) {
    this.scene = scene;
    this.weak = al2.weak === true;
    this.share = al2.touch === true ? VALUE_0_35 : 1;
    this.touch = al2.touch === true;
    this.random = al2.random || Math.random;
    this.enabled = true;
    this.count = 0;
    this.shotLive = 0;
    this.free = [];
    this.emitters = new Map();
    this.ripples = [];
    this.specks = [];
    this.freeRipples = [];
    this.freeSpecks = [];
    this.flashes = [];
    this.freeFlashes = [];
    this.dotTex = null;
    this.lineTex = null;
    this.pose = new Pose();
    this.pos = { x: 0, y: 0, lift: 0 };
    this.gapAvg = 16;
    this.lastAt = 0;
    this.slowSince = 0;
    this.slowUntil = 0;
    this.activeCount = 0;
    this.spawned = 0;
    this.skipped = 0;
  }
  tierIndex() {
    let fxLevel = typeof this.scene.fxLevel == "number" ? this.scene.fxLevel : 2;
    return fxLevel <= 0
      ? VALUE_0
      : fxLevel === 1 || this.weak || this.lastAt < this.slowUntil
        ? VALUE_1
        : VALUE_2;
  }
  tierName() {
    return ol[this.tierIndex()].name;
  }
  sourceTier(id, src2) {
    return src2 === src ? this.langbaTier(id) : src2 === VALUE_22 ? VALUE_0 : this.tierIndex();
  }
  langbaTier(id) {
    let al2 = this.tierIndex();
    return al2 !== VALUE_0 && C(id) ? al2 : VALUE_0;
  }
  stats() {
    return {
      tier: this.tierName(),
      ghosts: this.count,
      shotGhosts: this.shotLive,
      ripples: this.ripples.length,
      specks: this.specks.length,
      flashes: this.flashes.length,
      emitters: this.activeCount,
      spawned: this.spawned,
      skipped: this.skipped,
      slow: this.lastAt < this.slowUntil,
    };
  }
  clear() {
    for (let emitter of this.emitters.values()) {
      for (let ghost of emitter.ghosts) {
        this.release(ghost);
      }
    }
    this.emitters.clear();
    this.count = 0;
    this.freeRipples.push(...this.ripples);
    this.freeSpecks.push(...this.specks);
    this.freeFlashes.push(...this.flashes);
    this.ripples.length = 0;
    this.specks.length = 0;
    this.flashes.length = 0;
  }
  release(al1) {
    for (let index = 0; index < al1.n; index++) {
      al1.fr[index] = null;
    }
    al1.n = 0;
    this.free.push(al1);
  }
  visible(al1) {
    let scene = this.scene;
    if (
      (scene.hideMask && (scene.hideMask(al1) & 1) !== 0) ||
      (scene.blindAlpha > 0 && !al1.isSelf)
    ) {
      return false;
    }
    let al3 = scene.r;
    if (al3 && al3.width > 0) {
      let al4 = al1.px - scene.camX,
        al5 = al1.py - scene.camY;
      if (
        al4 < -VALUE_160 ||
        al5 < -VALUE_160 - 200 ||
        al4 > al3.width + VALUE_160 ||
        al5 > al3.height + VALUE_160
      ) {
        return false;
      }
    }
    return true;
  }
  inView(char, al2, value160 = VALUE_160) {
    let scene = this.scene,
      al5 = scene.r;
    if (al5 && al5.width > 0) {
      let al6 = char - scene.camX,
        al7 = al2 - scene.camY;
      if (
        al6 < -value160 ||
        al7 < -value160 ||
        al6 > al5.width + value160 ||
        al7 > al5.height + value160
      ) {
        return false;
      }
    }
    return true;
  }
  emitter(id) {
    let emitter = this.emitters.get(id.id);
    if (emitter === undefined) {
      emitter = new JT(id.id);
      this.emitters.set(id.id, emitter);
    }
    if (emitter.c !== id) {
      emitter.c = id;
      emitter.link = false;
    }
    return emitter;
  }
  follow(id, al2, seenAt, al4, src2 = src) {
    if (!this.enabled) {
      return;
    }
    let al6 = this.sourceTier(id, src2),
      al7 = ol[al6],
      al8 = src2 === src && al6 === VALUE_0,
      max = NUMBERS[src2] || al7.every,
      ala = this.emitter(id);
    ala.seenAt = seenAt;
    ala.active = true;
    if (!this.visible(id)) {
      al2.ghostAt = seenAt + max;
      ala.link = false;
      return;
    }
    let alb = this.cap(al7),
      max2 = Math.max(max, (al7.life * Math.max(1, this.activeCount)) / alb);
    if (seenAt - al2.ghostAt > al7.life) {
      al2.ghostAt = seenAt - al7.life + max2;
    }
    let pose = this.pose,
      ale = false;
    for (; al2.ghostAt <= seenAt;) {
      let ghostAt = al2.ghostAt;
      al2.ghostAt += max2;
      if (!ale && (pose.reset(), id.ghostParts(pose, al8), (ale = true), pose.n === 0)) {
        break;
      }
      if (this.count >= alb) {
        this.skipped++;
        continue;
      }
      al4(al2, ghostAt, this.pos);
      this.spawn(ala, id, ghostAt, al7, src2);
    }
    ala.hx = id.px;
    if (ale && pose.n > 0) {
      ala.hy = id.py - id.lift + pose.mid();
    } else {
      let alg = ala.last();
      ala.hy = id.py - id.lift + (alg !== null ? alg.cy - alg.by : -40);
    }
  }
  cap(al1) {
    return Math.max(8, Math.round(al1.maxGhosts * this.share));
  }
  emit(id, seenAt, src) {
    if (!this.enabled) {
      return false;
    }
    let al4 = ol[this.sourceTier(id, src)],
      al5 = this.emitter(id);
    al5.seenAt = seenAt;
    if (!this.visible(id)) {
      return false;
    }
    if (this.count >= this.cap(al4)) {
      this.skipped++;
      return false;
    }
    let pose = this.pose;
    pose.reset();
    id.ghostParts(pose);
    return pose.n === 0
      ? false
      : ((this.pos.x = id.px),
        (this.pos.y = id.py),
        (this.pos.lift = id.lift || 0),
        this.spawn(al5, id, seenAt, al4, src),
        true);
  }
  spawn(al1, id, born, al4, src2 = src) {
    let pose = this.pose,
      al7 = this.free.pop() || new XT();
    al7.born = born;
    al7.life = al4.life;
    al7.a0 = al4.alpha * (typeof id.alpha == "number" ? id.alpha : 1);
    al7.flash = al4.flash;
    al7.src = src2;
    al7.blur = src2 === VALUE_22 && al4.flash;
    let pos = this.pos;
    al7.x = pos.x;
    al7.y = pos.y;
    al7.by = pos.y - pos.lift;
    al7.n = pose.n;
    for (let index = 0; index < pose.n; index++) {
      al7.fr[index] = pose.fr[index];
      al7.ox[index] = pose.ox[index];
      al7.oy[index] = pose.oy[index];
      al7.ground[index] = pose.ground[index];
    }
    al7.cy = al7.by + pose.mid();
    al7.joined = al1.link && al1.ghosts.length > 0;
    al1.link = true;
    al1.ghosts.push(al7);
    this.count++;
    this.spawned++;
  }
  kick(id, born) {
    if (!this.enabled || ((this.emitter(id).link = false), !this.visible(id))) {
      return;
    }
    let al3 = ol[this.langbaTier(id)],
      y = id.py - id.lift;
    if (al3.ripple) {
      this.addRipple(id.px, y, NUMBERS2, born);
      this.addFlash(id.px, y, NUMBERS5, born);
    }
    if (al3.dust) {
      this.addDust(id.px, y, this.dustCount(VALUE_52, al3), born, true);
    }
  }
  dustCount(al1, al2) {
    return Math.max(2, Math.round(al1 * al2.dustScale * (this.touch ? 0.6 : 1)));
  }
  land(id, born) {
    let emitter = this.emitters.get(id.id);
    if (emitter !== undefined) {
      emitter.active = false;
      emitter.link = false;
    }
    if (!this.enabled || !this.visible(id)) {
      return;
    }
    let al4 = ol[this.langbaTier(id)];
    if (al4.ripple) {
      this.addRipple(id.px, id.py, NUMBERS3, born);
      this.addFlash(id.px, id.py, NUMBERS6, born);
    }
    if (al4.dust) {
      this.addPuffs(id.px, id.py, this.dustCount(VALUE_9, al4), born, 1.15);
      this.addDust(id.px, id.py, this.dustCount(VALUE_10, al4), born, false);
    }
  }
  stop(al1) {
    let emitter = this.emitters.get(al1.id);
    if (emitter !== undefined) {
      emitter.active = false;
      emitter.link = false;
    }
  }
  addRipple(x, y, numbers, born) {
    if (this.ripples.length < VALUE_48 * this.share) {
      let freeRipple = this.freeRipples.pop() || new jT();
      freeRipple.born = born;
      freeRipple.life = numbers.life;
      freeRipple.x = x;
      freeRipple.y = y;
      freeRipple.r0 = numbers.r0;
      freeRipple.r1 = numbers.r1;
      freeRipple.a0 = numbers.alpha;
      this.ripples.push(freeRipple);
    }
  }
  addFlash(x, y, numbers, born) {
    if (this.flashes.length < VALUE_324) {
      let freeFlash = this.freeFlashes.pop() || new QT();
      freeFlash.born = born;
      freeFlash.life = numbers.life;
      freeFlash.x = x;
      freeFlash.y = y;
      freeFlash.s0 = numbers.s0;
      freeFlash.s1 = numbers.s1;
      freeFlash.a0 = numbers.alpha;
      this.flashes.push(freeFlash);
    }
  }
  addPuffs(px, py, al3, born, al5) {
    for (let index = 0; index < al3 && this.specks.length < VALUE_320 * this.share; index++) {
      let freeSpeck = this.freeSpecks.pop() || new Ug(),
        al8 = ((index + this.random() * 0.7) / al3) * Math.PI * 2,
        al9 = (12 + this.random() * 14) * al5;
      freeSpeck.born = born;
      freeSpeck.life = NUMBERS4.life * (0.8 + this.random() * 0.4);
      freeSpeck.x = px + Math.cos(al8) * 4;
      freeSpeck.y = py + Math.sin(al8) * 2;
      freeSpeck.dx = Math.cos(al8) * al9;
      freeSpeck.dy = Math.sin(al8) * al9 * VALUE_0_422;
      freeSpeck.rise = 6 + this.random() * 8;
      freeSpeck.puff = true;
      freeSpeck.s0 = NUMBERS4.s0 * al5;
      freeSpeck.s1 = NUMBERS4.s1 * al5 * (0.8 + this.random() * 0.4);
      freeSpeck.a0 = NUMBERS4.alpha;
      this.specks.push(freeSpeck);
    }
  }
  addDust(x, y, al3, born, al5) {
    for (let index = 0; index < al3 && this.specks.length < VALUE_320 * this.share; index++) {
      let freeSpeck = this.freeSpecks.pop() || new Ug(),
        al8 = ((index + this.random() * 0.8) / al3) * Math.PI * 2,
        al9 = (al5 ? 10 : 18) + this.random() * (al5 ? 10 : 22);
      freeSpeck.born = born;
      freeSpeck.life = VALUE_520 * (0.7 + this.random() * 0.5);
      freeSpeck.x = x;
      freeSpeck.y = y;
      freeSpeck.dx = Math.cos(al8) * al9;
      freeSpeck.dy = Math.sin(al8) * al9 * VALUE_0_422 + (al5 ? 14 + this.random() * 10 : 0);
      freeSpeck.rise = al5 ? 0 : 4 + this.random() * 8;
      freeSpeck.size = this.random() < 0.4 ? 4 : 3;
      freeSpeck.puff = false;
      this.specks.push(freeSpeck);
    }
  }
  update(al1) {
    let al2 = this.lastAt > 0 ? al1 - this.lastAt : 16;
    this.lastAt = al1;
    if (al2 > 0 && al2 < 1000) {
      this.gapAvg += (al2 - this.gapAvg) * 0.1;
    }
    let al3 = this.scene.r,
      max2 = Math.max(max, al3 && al3.minFrameMs > 0 ? al3.minFrameMs * 1.25 : 0);
    if ((this.count > 0 || this.shotLive > 0) && this.gapAvg > max2) {
      if (this.slowSince === 0) {
        this.slowSince = al1;
      } else {
        if (al1 - this.slowSince >= VALUE_1500) {
          this.slowUntil = al1 + VALUE_20000;
        }
      }
    } else {
      this.slowSince = 0;
    }
    let count = 0,
      activeCount = 0;
    for (let emitter of this.emitters.values()) {
      let ghosts = emitter.ghosts,
        ala = 0;
      for (let index = 0; index < ghosts.length; index++) {
        let ghost = ghosts[index];
        if (al1 - ghost.born >= ghost.life) {
          this.release(ghost);
        } else {
          ghosts[ala++] = ghost;
        }
      }
      if (ala < ghosts.length && ala > 0) {
        ghosts[0].joined = false;
      }
      ghosts.length = ala;
      count += ala;
      if (ala === 0 && al1 - emitter.seenAt > 2000) {
        this.emitters.delete(emitter.id);
      } else {
        if (emitter.active && al1 - emitter.seenAt <= 100) {
          activeCount++;
        }
      }
    }
    this.count = count;
    this.activeCount = activeCount;
    let al7 = 0;
    for (let ripple of this.ripples) {
      if (al1 - ripple.born < ripple.life) {
        this.ripples[al7++] = ripple;
      } else {
        this.freeRipples.push(ripple);
      }
    }
    this.ripples.length = al7;
    al7 = 0;
    for (let speck of this.specks) {
      if (al1 - speck.born < speck.life) {
        this.specks[al7++] = speck;
      } else {
        this.freeSpecks.push(speck);
      }
    }
    this.specks.length = al7;
    al7 = 0;
    for (let flash of this.flashes) {
      if (al1 - flash.born < flash.life) {
        this.flashes[al7++] = flash;
      } else {
        this.freeFlashes.push(flash);
      }
    }
    this.flashes.length = al7;
  }
  softTex(al1) {
    let al2 = al1 ? "dotTex" : "lineTex";
    if (this[al2] === null) {
      let al3 = this.scene.r;
      this[al2] =
        al3 && typeof al3.createTexture == "function"
          ? al3.createTexture(n9(al1 ? VALUE_323 : VALUE_122, al1), { smooth: true, sharp: false })
          : false;
    }
    return this[al2] || null;
  }
  draw(al1, al2) {
    if (this.count === 0 && this.ripples.length === 0) {
      return;
    }
    for (let emitter of this.emitters.values()) {
      let ghosts = emitter.ghosts;
      for (let index = 0; index < ghosts.length; index++) {
        let ghost = ghosts[index],
          al8 = ZT(ghost, ghost.a0, al2 - ghost.born, ghost.life);
        if (al8 <= 0.01) {
          continue;
        }
        let al9 = ghost.blur ? t9(al2 - ghost.born) : 0,
          count = al9 > 0 ? Dg.length : 1,
          alb = al9 >= VALUE_4 ? 2 : 1,
          alc = count > 1 ? e9(al8) : al8;
        for (let index = 0; index < ghost.n; index++) {
          let ale = ghost.fr[index];
          if (ale === null || ale.tex === null) {
            continue;
          }
          let y = ghost.ground[index] === 1 ? ghost.y : ghost.by;
          for (let index2 = 0; index2 < count; index2++) {
            al1.draw(
              ale.tex,
              ale.sx,
              ale.sy,
              ale.w,
              ale.h,
              ghost.x + ghost.ox[index] + Dg[index2][0] * alb,
              y + ghost.oy[index] + Dg[index2][1] * alb,
              ale.w,
              ale.h,
              alc,
              ale.flip,
              0,
              16777215,
            );
          }
        }
      }
    }
    let tex = typeof this.scene.whiteTex == "function" ? this.scene.whiteTex() : null;
    if (tex !== null) {
      this.drawStreaks(al1, tex, al2);
      for (let ripple of this.ripples) {
        let ali = (al2 - ripple.born) / ripple.life;
        if (ali < 0 || ali >= 1) {
          continue;
        }
        let alj = ripple.r0 + (ripple.r1 - ripple.r0) * YT(ali);
        this.ellipse(al1, tex, ripple.x, ripple.y, alj, ripple.a0 * (1 - ali) * (1 - ali));
      }
    }
  }
  drawFront(al1, al2) {
    if (this.specks.length === 0 && this.flashes.length === 0) {
      return;
    }
    let al3 = typeof this.scene.whiteTex == "function" ? this.scene.whiteTex() : null;
    if (al3 === null) {
      return;
    }
    let al4 = this.softTex(true);
    for (let speck of this.specks) {
      let al6 = (al2 - speck.born) / speck.life;
      if (al6 < 0 || al6 >= 1) {
        continue;
      }
      let al7 = YT(al6),
        al8 = speck.x + speck.dx * al7;
      if (speck.puff) {
        let ala = speck.s0 + (speck.s1 - speck.s0) * al7,
          alb = speck.y + speck.dy * al7 - speck.rise * al7,
          alc = al4 || al3;
        al1.draw(
          alc,
          0,
          0,
          alc.width,
          alc.height,
          al8 - ala / 2,
          alb - ala * 0.35,
          ala,
          ala * 0.7,
          speck.a0 * (1 - al6) * (1 - al6),
          false,
          0,
          VALUE_15655624,
        );
        continue;
      }
      let al9 = speck.y + speck.dy * al7 - speck.rise * Math.sin(Math.PI * al6);
      al1.draw(
        al3,
        0,
        0,
        1,
        1,
        al8 - speck.size / 2,
        al9 - speck.size / 2,
        speck.size,
        speck.size,
        0.9 * (1 - al6),
        false,
        0,
        VALUE_8219216,
      );
    }
    for (let flash of this.flashes) {
      let ale = (al2 - flash.born) / flash.life;
      if (ale < 0 || ale >= 1) {
        continue;
      }
      let alf = flash.s0 + (flash.s1 - flash.s0) * YT(ale),
        alg = al4 || al3;
      al1.draw(
        alg,
        0,
        0,
        alg.width,
        alg.height,
        flash.x - alf / 2,
        flash.y - alf * 0.3,
        alf,
        alf * 0.6,
        flash.a0 * (1 - ale),
        false,
        1,
        VALUE_136255992,
      );
    }
  }
  drawStreaks(al1, tex, al3) {
    for (let emitter of this.emitters.values()) {
      let ghosts = emitter.ghosts;
      if (ghosts.length === 0 || ghosts[0].flash) {
        continue;
      }
      for (let index = 1; index < ghosts.length; index++) {
        let ghost = ghosts[index];
        if (!ghost.joined) {
          continue;
        }
        let ghost2 = ghosts[index - 1];
        if (ghost.src !== src || ghost2.src !== src) {
          continue;
        }
        let ala = B8(al3 - ghost2.born, ghost2.life);
        if (ala > 0.02) {
          this.segment(al1, tex, ghost2.x, ghost2.cy, ghost.x, ghost.cy, ala);
        }
      }
      let ghost = ghosts[ghosts.length - 1];
      if (emitter.active && emitter.link && ghost.src === src) {
        let alb = B8(al3 - ghost.born, ghost.life);
        if (alb > 0.02) {
          this.segment(al1, tex, ghost.x, ghost.cy, emitter.hx, emitter.hy, alb);
        }
      }
    }
  }
  segment(al1, tex, x, y, x2, al6, al7) {
    let al8 = x2 - x,
      al9 = al6 - y,
      distance = Math.hypot(al8, al9);
    if (distance < 0.5) {
      return;
    }
    let angle = Math.atan2(al9, al8),
      tex2 = this.softTex(false) || tex,
      h2 = tex2 === tex ? 4 : VALUE_122;
    al1.drawRotated(
      tex2,
      0,
      0,
      distance,
      h2,
      x,
      y,
      0,
      h2 / 2,
      angle,
      (this.touch ? VALUE_0_5 : VALUE_0_42) * al7,
      1,
      VALUE_14085375,
    );
    if (!this.touch) {
      al1.drawRotated(
        tex,
        0,
        0,
        distance,
        h,
        x,
        y,
        0,
        h / 2,
        angle,
        VALUE_0_6 * al7,
        1,
        VALUE_14085375,
      );
    }
  }
  ellipse(al1, tex, x, y, al5, al6) {
    let al7 = !this.touch && al5 >= VALUE_20 ? Pz : Rz;
    for (let al8 = 0; al8 < al7.length; al8 += 4) {
      al1.drawRotated(
        tex,
        0,
        0,
        al7[al8 + 3] * al5 + 0.6,
        h2,
        x + al7[al8] * al5,
        y + al7[al8 + 1] * al5,
        0,
        h2 / 2,
        al7[al8 + 2],
        al6,
        1,
        VALUE_13625599,
      );
    }
  }
};
export { Fg };
