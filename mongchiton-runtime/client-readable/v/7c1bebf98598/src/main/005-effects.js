import "./004-part.js";
import { x as getSrc8 } from "../core/environment.js";
import { VALUE_0, VALUE_12, VALUE_22, ZT, ol } from "./003-pose.js";
var VALUE_990501 = 990501;
function al(game) {
  return (al2) => {
    let buffStore = game.buffStore;
    return !!buffStore && buffStore.has(al2, VALUE_990501);
  };
}
var VALUE_1_4 = 1.4;
var i9 = [
  { gap: 24, life: 200, alpha: 0.45, flash: true },
  { gap: 24, life: 240, alpha: 0.5, flash: false },
  { gap: 16, life: 300, alpha: 0.6, flash: false },
];
var VALUE_120 = 120;
var VALUE_84 = 8;
var VALUE_1602 = 160;
var t1 = class {
  constructor() {
    this.active = false;
    this.fr = null;
    this.x = 0;
    this.y = 0;
    this.rad = 0;
    this.born = 0;
    this.life = 0;
    this.a0 = 0;
    this.flash = false;
  }
};
var Ghosts = class {
  constructor(al1) {
    this.getTrail = al1 || (() => null);
    this.pool = [];
    for (let index = 0; index < VALUE_120; index++) {
      this.pool.push(new t1());
    }
    this.next = 0;
    this.live = 0;
    this.tr = null;
    this.cur = null;
    this.gap = 0;
    this.now = 0;
    this.spawned = 0;
    this.skipped = 0;
  }
  release(al1) {
    if (al1.active) {
      al1.active = false;
      al1.fr = null;
      this.live--;
      if (this.tr !== null) {
        this.tr.shotLive--;
      }
    }
  }
  begin(now, al2) {
    this.now = now;
    if (this.live > 0) {
      for (let index = 0; index < VALUE_120; index++) {
        let al8 = this.pool[index];
        if (al8.active && now - al8.born >= al8.life) {
          this.release(al8);
        }
      }
    }
    let trail = this.getTrail();
    this.cur = null;
    if (trail == null || trail.enabled === false) {
      return;
    }
    if (this.tr !== trail) {
      if (this.tr !== null) {
        this.tr.shotLive -= this.live;
      }
      this.tr = trail;
      trail.shotLive += this.live;
    }
    let al4 = trail.tierIndex();
    if (al4 === VALUE_0) {
      return;
    }
    let cur = i9[al4];
    this.cur = cur;
    let al6 = trail.cap(ol[al4]);
    this.gap = Math.max(cur.gap, (Math.max(1, al2) * cur.life) / (VALUE_1_4 * al6));
  }
  follow(al1, al2, al3, al4, rad) {
    let cur = this.cur;
    if (cur === null || !al1.ghost || al2 === null || al2.tex === null) {
      al1.gOn = false;
      return;
    }
    if (!al1.gOn) {
      al1.gx = al3;
      al1.gy = al4;
      al1.gOn = true;
      return;
    }
    let al7 = al3 - al1.gx,
      al8 = al4 - al1.gy,
      distance = Math.hypot(al7, al8),
      gap = this.gap;
    if (distance < gap) {
      return;
    }
    if (distance > gap * VALUE_84) {
      al1.gx = al3;
      al1.gy = al4;
      return;
    }
    let alb = this.tr,
      alc = alb.cap(ol[alb.tierIndex()]),
      ald = Math.floor(distance / gap),
      ale = al7 / distance,
      alf = al8 / distance;
    for (let index = 1; index <= ald; index++) {
      let char = al1.gx + ale * gap * index,
        ali = al1.gy + alf * gap * index;
      if (alb.count + alb.shotLive >= alc) {
        this.skipped++;
        continue;
      }
      if (!alb.inView(char, ali, VALUE_1602)) {
        continue;
      }
      let alj = this.slot();
      if (alj === null) {
        this.skipped++;
        break;
      }
      alj.active = true;
      alj.fr = al2;
      alj.x = Math.round(char);
      alj.y = Math.round(ali);
      alj.rad = rad;
      alj.born = this.now - (distance - gap * index) * VALUE_1_4;
      alj.life = cur.life;
      alj.a0 = cur.alpha;
      alj.flash = cur.flash;
      this.live++;
      alb.shotLive++;
      this.spawned++;
    }
    al1.gx += ale * gap * ald;
    al1.gy += alf * gap * ald;
  }
  slot() {
    for (let index = 0; index < VALUE_120; index++) {
      let al2 = this.pool[(this.next + index) % VALUE_120];
      if (!al2.active) {
        this.next = (this.next + index + 1) % VALUE_120;
        return al2;
      }
    }
    return null;
  }
  draw(al1) {
    if (this.live === 0) {
      return;
    }
    let now = this.now;
    for (let index = 0; index < VALUE_120; index++) {
      let ghost = this.pool[index];
      if (!ghost.active) {
        continue;
      }
      let al5 = ghost.fr;
      if (al5 === null || al5.tex === null) {
        continue;
      }
      let al6 = ZT(ghost, ghost.a0, now - ghost.born, ghost.life);
      if (!(al6 <= 0.01)) {
        al1.drawRotated(
          al5.tex,
          al5.sx,
          al5.sy,
          al5.w,
          al5.h,
          ghost.x,
          ghost.y,
          al5.tx,
          al5.ty,
          ghost.rad,
          al6,
          0,
          16777215,
        );
      }
    }
  }
  clear() {
    if (this.live !== 0) {
      for (let index = 0; index < VALUE_120; index++) {
        this.release(this.pool[index]);
      }
    }
  }
};
var STAND = "stand";
var VALUE_1_42 = 1.4;
var q8 = Math.PI / 2;
var VALUE_30002 = 3000;
var VALUE_64 = 64;
var VALUE_325 = 32;
var onLost = 30;
function getAttached(value32) {
  let list = [];
  for (let index = 0; index < value32; index++) {
    list.push({
      index: index,
      active: false,
      res: null,
      char: null,
      charId: 0,
      bornAt: 0,
      startAt: 0,
      time: 0,
      frames: 0,
      frame: 0,
      hitFile: "",
      x: 0,
      y: 0,
      rad: 0,
      ox: 0,
      oy: 0,
      fixed: false,
      gx: 0,
      gy: 0,
      gOn: false,
      ghost: false,
    });
  }
  return list;
}
var Effects = class {
  constructor(scene, avatars, al3, al4) {
    this.scene = scene;
    this.avatars = avatars;
    this.ghosts = new Ghosts(al3);
    this.canGhost = al4 || (() => false);
    this.attached = getAttached(VALUE_64);
    this.flying = getAttached(VALUE_325);
    this.attachedNext = 0;
    this.flyingNext = 0;
    this.live = 0;
  }
  take(al1, al2) {
    for (let index = 0; index < al1.length; index++) {
      let al5 = al1[(al2 + index) % al1.length];
      if (!al5.active) {
        return al5;
      }
    }
    let al3 = al1[al2];
    this.end(al3);
    return al3;
  }
  end(al1) {
    if (al1.active) {
      al1.active = false;
      this.live--;
      this.avatars.release(al1.res);
      al1.res = null;
      al1.char = null;
    }
  }
  attach(pickBag, char, bornAt, al4 = 0, al5 = 0) {
    if (char.culled) {
      return;
    }
    let al6 = this.take(this.attached, this.attachedNext);
    this.attachedNext = (al6.index + 1) % this.attached.length;
    al6.active = true;
    al6.res = this.avatars.acquire("effect", pickBag, onLost);
    al6.char = char;
    al6.charId = char.id;
    al6.bornAt = bornAt;
    al6.startAt = 0;
    al6.frame = 0;
    al6.ox = al4;
    al6.oy = al5;
    al6.fixed = false;
    this.live++;
  }
  spot(e0File, char, x, y, nowMs, al6 = 0) {
    if (char.culled) {
      return;
    }
    let al7 = this.take(this.attached, this.attachedNext);
    this.attachedNext = (al7.index + 1) % this.attached.length;
    al7.active = true;
    al7.res = this.avatars.acquire("effect", e0File, onLost);
    al7.char = char;
    al7.charId = char.id;
    al7.bornAt = nowMs + al6;
    al7.startAt = 0;
    al7.frame = 0;
    al7.x = x;
    al7.y = y;
    al7.ox = 0;
    al7.oy = 0;
    al7.fixed = true;
    this.live++;
  }
  fly(e1File, char, char2, hitFile, al5 = 0, al6 = 0, ownerId = char.id) {
    if (char.culled && char2.culled) {
      return;
    }
    let al8 = this.take(this.flying, this.flyingNext);
    this.flyingNext = (al8.index + 1) % this.flying.length;
    al8.active = true;
    al8.res = this.avatars.acquire("effect", e1File, onLost);
    al8.char = char2;
    al8.charId = char2.id;
    al8.hitFile = hitFile;
    al8.x = char.px + al5;
    al8.y = char.py + al6;
    al8.ox = 0;
    al8.oy = 0;
    al8.gOn = false;
    al8.ghost = this.canGhost(ownerId);
    al8.rad = Math.atan2(char2.py - al8.y, char2.px - al8.x) - q8;
    this.live++;
  }
  update(startAt, al2) {
    if (this.live === 0) {
      if (this.ghosts.live > 0) {
        this.ghosts.begin(startAt, 0);
      }
      return;
    }
    let chars = this.scene.chars,
      al4 = (al2 * 1000) / VALUE_1_42,
      al5 = 0;
    for (let index = 0; index < this.flying.length; index++) {
      if (this.flying[index].active) {
        al5++;
      }
    }
    this.ghosts.begin(startAt, al5);
    for (let index = 0; index < this.flying.length; index++) {
      let al8 = this.flying[index];
      if (!al8.active) {
        continue;
      }
      let char = al8.char;
      if (chars.get(al8.charId) !== char) {
        this.end(al8);
        continue;
      }
      let ala = char.px - al8.x,
        alb = char.py - al8.y,
        distance = Math.hypot(ala, alb);
      if (distance <= al4) {
        let hitFile = al8.hitFile;
        this.end(al8);
        if (hitFile) {
          this.attach(hitFile, char, startAt);
        }
        continue;
      }
      al8.x += (ala / distance) * al4;
      al8.y += (alb / distance) * al4;
      al8.rad = Math.atan2(alb, ala) - q8;
      this.ghosts.follow(al8, al8.res.frame(STAND, 0, 0), al8.x, al8.y, al8.rad);
    }
    for (let index = 0; index < this.attached.length; index++) {
      let alf = this.attached[index];
      if (!alf.active) {
        continue;
      }
      if ((!alf.fixed || alf.startAt === 0) && chars.get(alf.charId) !== alf.char) {
        this.end(alf);
        continue;
      }
      if (alf.startAt === 0) {
        if (startAt < alf.bornAt) {
          continue;
        }
        let res = alf.res;
        if (res.failed || startAt - alf.bornAt > VALUE_30002) {
          this.end(alf);
          continue;
        }
        if (!res.ready) {
          continue;
        }
        let ali = res.status(STAND);
        if (!ali || ali.frames <= 0) {
          this.end(alf);
          continue;
        }
        alf.time = Math.max(ali.time, 16);
        alf.frames = ali.frames;
        alf.startAt = startAt;
      }
      let frame = Math.floor((startAt - alf.startAt) / alf.time);
      if (frame >= alf.frames) {
        this.end(alf);
        continue;
      }
      alf.frame = frame;
    }
  }
  draw(al1) {
    if (!(this.live === 0 && this.ghosts.live === 0)) {
      for (let index = 0; index < this.attached.length; index++) {
        let al3 = this.attached[index];
        if (!al3.active || al3.startAt === 0) {
          continue;
        }
        let al4 = al3.res.frame(STAND, 0, al3.frame);
        if (al4 && al4.tex) {
          if (al3.fixed) {
            al1.draw(
              al4.tex,
              al4.sx,
              al4.sy,
              al4.w,
              al4.h,
              Math.round(al3.x) - al4.tx,
              Math.round(al3.y) - al4.ty,
              al4.w,
              al4.h,
              1,
              false,
              0,
              16777215,
            );
            continue;
          }
          let char = al3.char;
          al1.draw(
            al4.tex,
            al4.sx,
            al4.sy,
            al4.w,
            al4.h,
            Math.round(char.px + al3.ox) - al4.tx,
            Math.round(char.py + al3.oy - (char.lift || 0)) - al4.ty,
            al4.w,
            al4.h,
            1,
            false,
            0,
            16777215,
          );
        }
      }
      this.ghosts.draw(al1);
      for (let index = 0; index < this.flying.length; index++) {
        let al7 = this.flying[index];
        if (!al7.active) {
          continue;
        }
        let al8 = al7.res.frame(STAND, 0, 0);
        if (al8 && al8.tex) {
          al1.drawRotated(
            al8.tex,
            al8.sx,
            al8.sy,
            al8.w,
            al8.h,
            Math.round(al7.x),
            Math.round(al7.y),
            al8.tx,
            al8.ty,
            al7.rad,
            1,
            0,
            16777215,
          );
        }
      }
    }
  }
  clear() {
    for (let index = 0; index < this.attached.length; index++) {
      this.end(this.attached[index]);
    }
    for (let index = 0; index < this.flying.length; index++) {
      this.end(this.flying[index]);
    }
    this.ghosts.clear();
  }
};
var VALUE_202 = 20;
var VALUE_402 = 40;
var VALUE_23 = 2;
var VALUE_42 = 4;
function $8(al1, al2, pos) {
  let al4 = al1.ms > 0 ? Math.min(1, Math.max(0, (al2 - al1.at) / al1.ms)) : 1,
    al5 = al4 >= 1 ? 1 : 1 - Math.pow(2, -10 * al4);
  pos.x = al1.x0 + (al1.x1 - al1.x0) * al5;
  pos.y = al1.y0 + (al1.y1 - al1.y0) * al5;
  pos.lift = 0;
}
var Kg = class {
  constructor(scene, trail) {
    this.scene = scene;
    this.trail = trail;
    this.list = new Map();
    this.pos = { x: 0, y: 0, lift: 0 };
    this.shakes = 0;
  }
  start(al1, x, y, al4, al5, al6) {
    this.list.set(al1.id, {
      c: al1,
      x: x,
      y: y,
      x0: al4,
      y0: al5,
      x1: x * 25,
      y1: y * 25,
      at: al1.slAt > 0 ? al1.slAt : al6,
      ms: al1.slAt > 0 ? al1.slMs : 0,
      tick: 0,
      ghostAt: al6 + VALUE_202,
    });
  }
  cancel(al1) {
    let al2 = this.list.get(al1.id);
    if (al2 !== undefined) {
      this.end(al2);
    }
  }
  end(al1) {
    this.list.delete(al1.c.id);
    let al2 = this.trail();
    if (al2 !== null) {
      al2.stop(al1.c);
    }
  }
  update(nowMs) {
    if (this.list.size === 0) {
      return;
    }
    let al2 = this.trail(),
      chars = this.scene.chars,
      pos = this.pos;
    for (let al5 of this.list.values()) {
      let al6 = al5.c,
        al7 = al6.slAt === al5.at || (al6.slAt === 0 && al6.px === al5.x1 && al6.py === al5.y1);
      if (chars.get(al6.id) !== al6 || al6.dead || !al7) {
        this.end(al5);
        continue;
      }
      let al8 = 0;
      for (; al5.tick < VALUE_402;) {
        let ala = al5.at + (al5.tick + 1) * VALUE_202;
        if (ala > nowMs) {
          break;
        }
        al5.tick++;
        $8(al5, ala, pos);
        if (Math.trunc(pos.x / 25) === al5.x && Math.trunc(pos.y / 25) === al5.y) {
          al8 = ala;
          break;
        }
      }
      let al9 = al8 > 0 ? al8 - 1 : Math.min(nowMs, al5.at + VALUE_402 * VALUE_202);
      if (al2 !== null && al9 >= al5.ghostAt) {
        al2.follow(al6, al5, al9, $8, VALUE_12);
      }
      if (al8 > 0) {
        this.end(al5);
        this.shakes++;
        if (typeof this.scene.shake == "function") {
          this.scene.shake(0.5, 80, nowMs);
        }
      } else {
        if (al5.tick >= VALUE_402) {
          this.end(al5);
        }
      }
    }
  }
  clear() {
    this.list.clear();
  }
};
var $g = class {
  constructor(trail) {
    this.trail = trail;
    this.list = new Map();
  }
  step(al1, al2) {
    let al3 = Math.trunc(al1.px / 25),
      al4 = Math.trunc(al1.py / 25),
      al5 = this.list.get(al1.id);
    if (al5 !== undefined && al5.c !== al1) {
      this.list.delete(al1.id);
      al5 = undefined;
    }
    let al6 = al1.path !== null && !al1.jumping;
    if (al5 === undefined) {
      if (al6) {
        this.list.set(al1.id, { c: al1, path: al1.path, tx: al3, ty: al4, n: 0 });
      }
      return;
    }
    if (al6 && al5.path !== al1.path) {
      al5.path = al1.path;
      al5.n = 0;
    }
    if (!al1.jumping && (al3 !== al5.tx || al4 !== al5.ty)) {
      let al7 = Math.max(Math.abs(al3 - al5.tx), Math.abs(al4 - al5.ty)),
        VALUE_4 = al1.riding ? VALUE_42 : VALUE_23,
        al9 = false;
      for (let index = 0; index < al7; index++) {
        if (al5.n++ % VALUE_4 === 0) {
          al9 = true;
        }
      }
      let ala = al9 ? this.trail() : null;
      if (ala !== null) {
        ala.emit(al1, al2, VALUE_22);
      }
    }
    al5.tx = al3;
    al5.ty = al4;
    if (!al6) {
      this.list.delete(al1.id);
    }
  }
  forget(token) {
    this.list.delete(token);
  }
  clear() {
    this.list.clear();
  }
};
function W8(game, al2, al3) {
  return function (id) {
    let wedding = game.wedding;
    if (!(!game.canAct || !wedding || typeof wedding.songPhi != "function")) {
      if (typeof wedding.songPhiLeft == "function" && wedding.songPhiLeft() > 0) {
        if (!(game.auto && game.auto.state && game.auto.state.isStart === true)) {
          al2(al3);
        }
        return;
      }
      wedding.songPhi(id);
    }
  };
}
function z8(game, useSongPhi) {
  return function () {
    let wedding = game.wedding,
      al4 = wedding && typeof wedding.songPhiSkill == "function" ? wedding.songPhiSkill() : 0;
    if (al4 !== 0) {
      useSongPhi(al4);
    }
  };
}
function getPanel(al1, className, textContent) {
  let element = document.createElement(al1);
  element.className = className;
  if (textContent !== undefined) {
    element.textContent = textContent;
  }
  return element;
}
function getSrc9(icon) {
  return getSrc8("/res/data/ico_jpg/icon_" + (icon | 0) + ".jpg");
}
export { $g, Effects, Kg, W8, al, getPanel, getSrc9, z8 };
