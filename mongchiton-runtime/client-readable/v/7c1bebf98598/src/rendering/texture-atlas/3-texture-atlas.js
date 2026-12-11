import "./2-glide.js";
import {
  B as e,
  a as STAND,
  b as WALK,
  e as DEATH,
  f as SIT,
  g as JUMP,
  i as VALUE_04,
  j as type,
  k as VALUE_29,
  m as VALUE_8,
  n as r,
  o as s,
  p as VALUE_05,
  q as VALUE_13,
  r as VALUE_210,
  s as w,
  t as x,
  u as y,
  v as A,
  w as B,
  x as E,
  y as F,
} from "../avatar-parts.js";
import { d as getDir } from "../walk-grid.js";
import { c as I } from "../../chat/gm-badge.js";
import { m as S, p as T, u as V, w as Z } from "../../ui-kit/rich-text.js";
import { t as kind, u as kind2, v as VALUE_34 } from "../../core/core-packets.js";
import { VALUE_30, as, fs, getDir2, ls, ms, ys } from "./1-texture-atlas.js";
import {
  As,
  BodyPart,
  Bs,
  Ci,
  Ds,
  EFFECT,
  EID2501,
  Glide,
  Hi,
  MOB_TYPE_5,
  Ui,
  VALUE_02,
  VALUE_03,
  VALUE_0_3,
  VALUE_0_4,
  VALUE_1002,
  VALUE_102,
  VALUE_14,
  VALUE_15,
  VALUE_16711680,
  VALUE_17,
  VALUE_172,
  VALUE_1_6,
  VALUE_20,
  VALUE_24,
  VALUE_25,
  VALUE_252,
  VALUE_26,
  VALUE_27,
  VALUE_28,
  VALUE_280,
  VALUE_3,
  VALUE_300,
  VALUE_3000,
  VALUE_3002,
  VALUE_33,
  VALUE_350,
  VALUE_45,
  VALUE_46,
  VALUE_5002,
  VALUE_62,
  VALUE_73,
  VALUE_75,
  VALUE_900,
  _look,
  bs,
  cosine,
  gs,
  height,
  onLost,
  sayMs,
  set,
  width,
  ws,
} from "./2-glide.js";
var TextureAtlas2 = class {
  constructor(id, kind) {
    this.id = id;
    this.kind = kind;
    this.name = "";
    this.cfgId = 0;
    this.level = 1;
    this.hp = 1;
    this.maxHp = 1;
    this.dead = false;
    this.isSelf = false;
    this.tx = 0;
    this.ty = 0;
    this.px = 0;
    this.py = 0;
    this.dir = 0;
    this.path = null;
    this.pi = 0;
    this.speed = 160;
    this.baseSpeed = 160;
    this.onTile = null;
    this.onArrive = null;
    this.glide = null;
    this.status = STAND;
    this.once = false;
    this.store = null;
    this.sleeping = false;
    this.sleepFile = "";
    this.culled = false;
    this.keep = false;
    this.bodyPart = new BodyPart(type);
    this.slots = null;
    this.composite = false;
    this.composeDirty = false;
    this.onMount = false;
    this.riding = false;
    this.sitting = false;
    this.sitBroken = false;
    this.jumping = false;
    this.jumpWear = VALUE_05;
    this.lift = 0;
    this.preMount = null;
    this.preBody = null;
    this.preMountId = 0;
    this.preBodyOf = null;
    this.preRideFile = "";
    this.preJump = null;
    this.canRide = false;
    this.blank = null;
    this._body = null;
    this.clothesId = 0;
    this.clothesRes = null;
    this.clothesOn = false;
    this._cikeBody = 0;
    this._look = _look;
    this.scale = 1;
    this.animNow = 0;
    this.headY = 96;
    this.headTarget = 96;
    this.headKnown = false;
    this.headDirty = true;
    this.headDir = -1;
    this.bodyW = 50;
    this.alpha = 1;
    this.removeAt = 0;
    this.corpseMs = 0;
    this.hpShownUntil = kind === kind2 ? 0 : 1 / 0;
    this.barFrom = 1;
    this.barTo = 1;
    this.barAt = 0;
    this.sayText = "";
    this.sayAt = 0;
    this.sayParts = null;
    this.sayStyle = null;
    this.sayMs = sayMs;
    this.sayBack = true;
    this.kneelUntil = 0;
    this.kneelDir = -1;
    this.noPick = false;
    this.noBar = false;
    this.mobType = 0;
    this.pixelHit = false;
    this.gm = false;
    this.device = 0;
    this.realm = 0;
    this.langba = 0;
    this.shownName = "";
    this.shownFrom = "";
    this.shownLevel = -1;
    this.shownFlags = -1;
    this.barY = 0;
    this.nameY = 0;
    this.nameTop = 0;
    this.headTop = 0;
    this.kbAt = 0;
    this.kbX0 = 0;
    this.kbY0 = 0;
    this.kbX1 = 0;
    this.kbY1 = 0;
    this.kbOff = 0;
    this.kbH = 0;
    this.slAt = 0;
    this.slMs = 0;
    this.slX0 = 0;
    this.slY0 = 0;
    this.slX1 = 0;
    this.slY1 = 0;
    this.talk = "";
    this.title = "";
    this.nameStyle = null;
  }
  get moving() {
    return this.path !== null;
  }
  get body() {
    return this._body;
  }
  set body(body) {
    if (body && this.pixelHit) {
      body.keepAlpha = true;
    }
    if (body !== this._body) {
      this._body = body;
      this.composeDirty = true;
      this.headKnown = false;
    }
  }
  get look() {
    return this._look;
  }
  set look(look) {
    this._look = look || _look;
    this.sitBroken = false;
    this.composeDirty = true;
  }
  get cikeBody() {
    return this._cikeBody;
  }
  set cikeBody(cikeBody) {
    let _cikeBody = cikeBody > 0 ? cikeBody | 0 : 0;
    if (_cikeBody !== this._cikeBody) {
      this._cikeBody = _cikeBody;
      this.composeDirty = true;
    }
  }
  get cike() {
    return this._cikeBody > 0;
  }
  get frame() {
    return this.bodyPart.frame;
  }
  attach(store) {
    if (this.store !== store) {
      if (this.blank !== null) {
        this.store.release(this.blank);
        this.blank = null;
      }
      this.dropClothes();
      this.store = store;
      this.composeDirty = true;
    }
  }
  dispose() {
    let slots = this.slots;
    if (slots !== null) {
      for (let index = 0; index < VALUE_8; index++) {
        if (slots[index] !== null) {
          this.dropPart(slots[index]);
        }
      }
    }
    this.dropPart(this.bodyPart);
    this.dropPreload();
    this.dropClothes();
    if (this.blank !== null) {
      this.store.release(this.blank);
      this.blank = null;
    }
    this.composite = false;
    this.riding = false;
    this.composeDirty = true;
  }
  setTile(x, y) {
    this.slAt = 0;
    this.tx = x;
    this.ty = y;
    this.px = x * 25;
    this.py = y * 25;
    this.path = null;
    this.pi = 0;
    if (this.status === WALK) {
      this.setStatus(STAND, 0);
    }
  }
  walk(path, baseSpeed, a8) {
    if (path.length < 4) {
      return;
    }
    if (this.glide !== null) {
      this.glide.on = false;
    }
    this.slAt = 0;
    this.baseSpeed = baseSpeed;
    this.speed = baseSpeed;
    let a9 = 1;
    if (a8) {
      let index = -1;
      for (let index2 = 0; index2 * 2 < path.length; index2++) {
        if (path[index2 * 2] === this.tx && path[index2 * 2 + 1] === this.ty) {
          index = index2;
          break;
        }
      }
      if (index >= 0) {
        a9 = index + 1;
      } else {
        let ac = path[0] * 25 - this.px,
          ad = path[1] * 25 - this.py,
          distance = Math.hypot(ac, ad);
        if (distance > VALUE_300) {
          this.px = path[0] * 25;
          this.py = path[1] * 25;
          this.tx = path[0];
          this.ty = path[1];
        } else {
          if (distance > VALUE_75) {
            this.speed = baseSpeed * VALUE_1_6;
          }
        }
      }
      if (
        a9 * 2 >= path.length &&
        ((a9 = path.length / 2 - 1),
        this.px === path[a9 * 2] * 25 && this.py === path[a9 * 2 + 1] * 25)
      ) {
        this.stop();
        return;
      }
    } else {
      if (
        this.path !== null &&
        this.pi * 2 < this.path.length &&
        this.path[this.pi * 2] === path[0] &&
        this.path[this.pi * 2 + 1] === path[1] &&
        (this.px !== path[0] * 25 || this.py !== path[1] * 25)
      ) {
        a9 = 0;
      }
    }
    this.path = path;
    this.pi = a9;
    if (this.sitting) {
      this.sitBroken = true;
      this.composeDirty = true;
    }
    if (!this.dead && this.status !== WALK && !this.once) {
      this.setStatus(WALK, 0);
    }
    if (a8 && this.kind === kind && !this.isSelf) {
      let glide = this.glide || (this.glide = new Glide()),
        ag = path[path.length - 2] * 25,
        ah = path[path.length - 1] * 25;
      glide.dir = getDir2(ag - this.px, ah - this.py, this.dir);
      bs(this, glide, ag, ah, false, true);
    }
  }
  stop() {
    this.path = null;
    this.pi = 0;
    this.px = this.tx * 25;
    this.py = this.ty * 25;
    if (this.status === WALK) {
      this.setStatus(STAND, 0);
    }
  }
  stopAt(x, y, a8) {
    if (this.path) {
      for (let aa = this.pi; aa * 2 < this.path.length; aa++) {
        if (this.path[aa * 2] === x && this.path[aa * 2 + 1] === y) {
          this.path = this.path.slice(0, (aa + 1) * 2);
          this.finalDir = a8;
          return;
        }
      }
    }
    let distance = Math.hypot(x * 25 - this.px, y * 25 - this.py);
    if (distance > 1 && distance <= VALUE_75) {
      this.path = new Int16Array([this.tx, this.ty, x, y]);
      this.pi = 1;
      this.finalDir = a8;
      return;
    }
    this.setTile(x, y);
    if (a8 < 8) {
      this.dir = a8;
    }
  }
  setStatus(status, frameAt, once = false) {
    this.status = status;
    this.once = once;
    this.headDirty = true;
    this.resolvePart(this.bodyPart, frameAt, true);
    if (this.composite) {
      let slots = this.slots;
      for (let index = 0; index < VALUE_8; index++) {
        let slot = slots[index];
        if (slot !== null && slot.res !== null && index !== type) {
          this.resolvePart(slot, frameAt, true);
        }
      }
    }
  }
  startJump(a6, nowMs) {
    this.path = null;
    this.pi = 0;
    this.jumping = true;
    this.jumpWear = a6 ? VALUE_210 : VALUE_13;
    if (this.sitting) {
      this.sitBroken = true;
    }
    this.recompose(nowMs);
    if (!this.dead) {
      this.setStatus(JUMP, nowMs);
    }
  }
  endJump(nowMs) {
    if (this.jumping) {
      this.jumping = false;
      this.jumpWear = VALUE_05;
      this.lift = 0;
      this.recompose(nowMs);
      if (!this.dead && this.status === JUMP) {
        this.setStatus(this.path ? WALK : STAND, nowMs);
      }
    }
  }
  face(a6, a7) {
    if (a6 !== this.tx || a7 !== this.ty) {
      this.dir = getDir(a6 - this.tx, a7 - this.ty);
    }
  }
  die(nowMs, a7, a8 = false) {
    this.dead = true;
    this.hp = 0;
    this.path = null;
    this.composeDirty = true;
    this.setStatus(DEATH, nowMs, false);
    this.removeAt = a7 ? nowMs + (this.corpseMs > 0 ? this.corpseMs : VALUE_3000) : 0;
    if (a8) {
      this.knockBack(
        nowMs,
        Math.random() * Math.PI * 2,
        Ds(VALUE_1002, VALUE_3002),
        Ds(VALUE_1002, VALUE_3002),
      );
    }
  }
  knockBack(nowMs, a7, a8, kbH) {
    let cosine2 = Math.cos(a7);
    this.path = null;
    this.pi = 0;
    this.kbAt = nowMs > 0 ? nowMs : 1;
    this.kbX0 = this.px;
    this.kbY0 = this.py;
    this.kbX1 = this.px + a8 * cosine2;
    this.kbY1 = this.py + a8 * Math.sin(a7) * cosine;
    this.kbOff = (a8 / 10) * cosine2;
    this.kbH = kbH;
  }
  stepKnockBack(animNow) {
    let a7 = animNow - this.kbAt,
      a8 = this.kbX1 + this.kbOff,
      a9 = this.kbY1 - this.kbH / 10;
    if (a7 < VALUE_350) {
      let aa = a7 / VALUE_350 - 1,
        ab = Math.sqrt(1 - aa * aa);
      this.px = this.kbX0 + (a8 - this.kbX0) * ab;
      this.py = this.kbY0 + (a9 - this.kbY0) * ab;
      let ac = a8 !== this.kbX0 ? ab * ab : ab;
      this.lift = this.py - (this.kbY0 + (this.kbY1 - this.kbH - this.kbY0) * ac);
    } else {
      if (a7 < VALUE_350 + VALUE_280) {
        let ad = (a7 - VALUE_350) / VALUE_280,
          ae = 1 - Math.sqrt(1 - ad * ad);
        this.px = a8 + (this.kbX1 - a8) * ae;
        this.py = a9 + (this.kbY1 - a9) * ae;
        this.lift = this.py - (this.kbY1 - this.kbH + this.kbH * ae);
      } else {
        this.px = this.kbX1;
        this.py = this.kbY1;
        this.lift = 0;
        this.kbAt = 0;
      }
    }
  }
  slideTo(x, y, value500, nowMs) {
    this.path = null;
    this.pi = 0;
    if (this.glide !== null) {
      this.glide.on = false;
    }
    this.tx = x;
    this.ty = y;
    let aa = x * 25,
      ab = y * 25,
      distance = Math.hypot(aa - this.px, ab - this.py);
    if (this.status === WALK) {
      this.setStatus(STAND, nowMs);
    }
    if (distance < 1 || !(value500 > 0)) {
      this.px = aa;
      this.py = ab;
      this.slAt = 0;
      return;
    }
    this.slAt = nowMs > 0 ? nowMs : 1;
    this.slMs = (distance / value500) * 1000;
    this.slX0 = this.px;
    this.slY0 = this.py;
    this.slX1 = aa;
    this.slY1 = ab;
  }
  stepSlide(animNow) {
    let a7 = Math.min(1, (animNow - this.slAt) / this.slMs),
      a8 = a7 >= 1 ? 1 : 1 - Math.pow(2, -10 * a7);
    this.px = this.slX0 + (this.slX1 - this.slX0) * a8;
    this.py = this.slY0 + (this.slY1 - this.slY0) * a8;
    if (a7 >= 1) {
      this.slAt = 0;
    }
  }
  revive(x, y, hp, nowMs) {
    this.dead = false;
    this.hp = hp;
    this.alpha = 1;
    this.removeAt = 0;
    this.corpseMs = 0;
    this.kbAt = 0;
    this.lift = 0;
    this.composeDirty = true;
    this.setTile(x, y);
    this.setStatus(STAND, nowMs);
  }
  update(animNow, a7) {
    if (this.kbAt > 0) {
      this.stepKnockBack(animNow);
    } else {
      if (this.slAt > 0) {
        this.stepSlide(animNow);
      } else {
        if (this.path) {
          this.stepWalk(a7);
        }
      }
    }
    if (this.preMount !== null && !this.canRide && this.rideReady()) {
      this.composeDirty = true;
    }
    if (this.clothesRes !== null && !this.clothesOn && this.clothesRes.ready) {
      this.composeDirty = true;
    }
    let preJump = this.preJump;
    if (
      preJump !== null &&
      preJump.ready &&
      this.jumping &&
      !this.dead &&
      this.canRide &&
      this.bodyPart.key !== "" &&
      this.bodyPart.res !== preJump
    ) {
      this.composeDirty = true;
    }
    if (this.composeDirty) {
      this.recompose(animNow);
    }
    let a9 = this.curBody();
    if (a9 !== null && a9.ready) {
      if (this.blank !== null) {
        this.store.release(this.blank);
        this.blank = null;
      }
    } else {
      if (this.blank === null && this.store !== null) {
        this.blank = this.store.acquire(EFFECT, EID2501, onLost);
      }
    }
    if (this.kneelUntil > 0 && animNow >= this.kneelUntil) {
      this.kneelUntil = 0;
      if (this.kneelDir >= 0 && this.path === null) {
        this.dir = this.kneelDir;
      }
      this.kneelDir = -1;
    }
    if (this.sitting || this.kneelUntil > 0) {
      if (this.status === STAND && this.path === null) {
        this.setStatus(SIT, animNow);
      }
    } else {
      if (this.status === SIT) {
        this.setStatus(this.path ? WALK : STAND, animNow);
      }
    }
    this.stepAnimation(animNow);
    if (this.headDirty || this.dir !== this.headDir) {
      this.measureHead();
    }
    if (this.headY !== this.headTarget) {
      let aa = this.headTarget - this.headY;
      this.headY =
        Math.abs(aa) < 0.5 ? this.headTarget : this.headY + aa * Math.min(1, a7 * VALUE_14);
    }
  }
  stepWalk(a6) {
    let glide = this.glide;
    if (glide !== null && glide.on) {
      As(this, glide, a6);
    } else {
      this.stepPath(a6);
    }
  }
  walkFacing(path, keyDx, keyDy) {
    let dir = getDir(keyDx, keyDy),
      dir2 = this.dir,
      ab = (this.pi + 1) * 2;
    return dir === dir2 ||
      ab >= path.length ||
      (((dir - dir2) & 7) !== 1 && ((dir2 - dir) & 7) !== 1)
      ? dir
      : getDir2((path[ab] - this.tx) * 25, (path[ab + 1] - this.ty) * 25, dir2) === dir2
        ? dir2
        : dir;
  }
  stepPath(a6) {
    let path = this.path,
      a8 = this.speed * a6,
      a9 = 0;
    for (; a8 > 0 && this.pi * 2 < path.length;) {
      let aa = path[this.pi * 2],
        ab = path[this.pi * 2 + 1],
        keyDx = aa * 25 - this.px,
        keyDy = ab * 25 - this.py,
        distance = Math.hypot(keyDx, keyDy);
      if (distance > 0.01) {
        this.dir =
          this.kind === kind && !this.isSelf
            ? this.walkFacing(path, keyDx, keyDy)
            : getDir(keyDx, keyDy);
      }
      if (distance > a8) {
        this.px += (keyDx / distance) * a8;
        this.py += (keyDy / distance) * a8;
        break;
      }
      a8 -= distance;
      this.px = aa * 25;
      this.py = ab * 25;
      this.tx = aa;
      this.ty = ab;
      this.pi++;
      if (this.speed !== this.baseSpeed) {
        this.speed = this.baseSpeed;
      }
      if (this.onTile && (this.onTile(this), this.path !== path)) {
        if (this.path === null || this.px !== aa * 25 || this.py !== ab * 25 || ++a9 > 4) {
          return;
        }
        path = this.path;
      }
    }
    if (this.pi * 2 >= path.length) {
      this.path = null;
      this.pi = 0;
      if (this.finalDir !== undefined && this.finalDir < 8) {
        this.dir = this.finalDir;
      }
      this.finalDir = undefined;
      if (this.status === WALK) {
        this.setStatus(STAND, 0);
      }
      if (this.onArrive) {
        this.onArrive(this);
      }
    }
  }
  rideReady() {
    let preMount = this.preMount,
      preBody = this.preBody;
    return (
      preMount !== null && preMount.ready && (preBody === null || preBody.ready || preBody.failed)
    );
  }
  curBody() {
    return this.clothesOn ? this.clothesRes : this._body;
  }
  dropClothes() {
    if (this.clothesRes !== null && this.store !== null) {
      this.store.release(this.clothesRes);
    }
    this.clothesRes = null;
    this.clothesId = 0;
    this.clothesOn = false;
  }
  dropPreload() {
    let store = this.store;
    if (store !== null) {
      if (this.preMount !== null) {
        store.release(this.preMount);
      }
      if (this.preBody !== null) {
        store.release(this.preBody);
      }
      if (this.preJump !== null) {
        store.release(this.preJump);
      }
    }
    this.preMount = null;
    this.preBody = null;
    this.preJump = null;
    this.preMountId = 0;
    this.preBodyOf = null;
    this.preRideFile = "";
    this.canRide = false;
  }
  dropPart(bodyPart) {
    if (bodyPart.owned && bodyPart.res !== null && this.store !== null) {
      this.store.release(bodyPart.res);
    }
    bodyPart.res = null;
    bodyPart.owned = false;
    bodyPart.key = "";
    bodyPart.want = "";
    bodyPart.name = "";
    bodyPart.frames = 0;
    bodyPart.seenReady = false;
  }
  setPartRes(bodyPart, key, res) {
    let res2 = bodyPart.type === type ? this.curBody() : null;
    if (!(bodyPart.key === key && (key !== "" || bodyPart.res === res2))) {
      this.dropPart(bodyPart);
      if (key === "") {
        bodyPart.res = res2;
      } else {
        if (res !== null) {
          bodyPart.res = res;
          bodyPart.key = key;
        } else {
          let index = key.indexOf("/");
          bodyPart.res = this.store.acquire(
            key.slice(0, index),
            key.slice(index + 1),
            this.isSelf ? VALUE_900 : VALUE_15,
          );
          if (this.pixelHit && bodyPart.res) {
            bodyPart.res.keepAlpha = true;
          }
          bodyPart.owned = true;
          bodyPart.key = key;
        }
      }
    }
  }
  recompose(frameAt) {
    this.composeDirty = false;
    this.headDirty = true;
    let store = this.store,
      _cikeBody = this._cikeBody,
      clothesId = store === null || _cikeBody > 0 ? 0 : F(this._look);
    if (clothesId !== this.clothesId) {
      this.dropClothes();
      if (clothesId > 0) {
        this.clothesRes = store.acquire(
          "clothes",
          "mid" + clothesId,
          this.isSelf ? VALUE_900 : VALUE_15,
        );
        if (this.pixelHit && this.clothesRes) {
          this.clothesRes.keepAlpha = true;
        }
        this.clothesId = clothesId;
      }
    }
    this.clothesOn = this.clothesRes !== null && this.clothesRes.ready;
    let preBodyOf = this.curBody(),
      preRideFile = preBodyOf !== null ? preBodyOf.file : "",
      _look = this._look,
      ad = e(_look, preRideFile, this.dead, false, !this.sitBroken, Ci, this.jumpWear, _cikeBody);
    this.onMount = ad.onMount;
    this.sitting = ad.sitting;
    if (store === null) {
      this.riding = false;
      this.setPartRes(this.bodyPart, "", null);
      this.resolvePart(this.bodyPart, frameAt, false);
      return;
    }
    let preRideFile2 = _cikeBody > 0 ? "mid" + _cikeBody : preRideFile;
    if (
      (ad.mount !== this.preMountId ||
        preBodyOf !== this.preBodyOf ||
        preRideFile2 !== this.preRideFile) &&
      (this.dropPreload(), ad.mount > 0)
    ) {
      let onLost = this.isSelf ? VALUE_900 : VALUE_15,
        pickBag = E(preRideFile2);
      this.preRideFile = preRideFile2;
      this.preMount = store.acquire("clothes", "mid" + ad.mount, onLost);
      if (this.preMount) {
        this.preMount.keepAlpha = true;
      }
      this.preBody = pickBag ? store.acquire("clothes", pickBag, onLost) : null;
      this.preJump = _cikeBody > 0 ? store.acquire("clothes", preRideFile2, onLost) : null;
      this.preMountId = ad.mount;
      this.preBodyOf = preBodyOf;
    }
    this.canRide = this.rideReady();
    if (this.canRide) {
      e(_look, preRideFile2, this.dead, true, !this.sitBroken, ad, this.jumpWear, _cikeBody);
      if (this.preBody === null || this.preBody.failed) {
        ad.files[type] = "";
      }
    }
    let preBody = this.preBody;
    if (_cikeBody > 0 && ad.files[type] === "clothes/" + preRideFile2) {
      let preJump = this.preJump;
      if (preJump !== null && preJump.ready) {
        preBody = preJump;
      } else {
        ad.files[type] = "clothes/" + E(preRideFile2);
      }
    }
    this.riding = ad.riding;
    let files = ad.files,
      composite = false;
    for (let index = 0; index < VALUE_8; index++) {
      if (index !== type && files[index] !== "") {
        composite = true;
        break;
      }
    }
    if (composite && this.slots === null) {
      this.slots = new Array(VALUE_8).fill(null);
      this.slots[type] = this.bodyPart;
    }
    this.composite = composite;
    if (_cikeBody > 0 && files[type] === "") {
      this.dropPart(this.bodyPart);
    } else {
      this.setPartRes(this.bodyPart, files[type], preBody);
    }
    this.resolvePart(this.bodyPart, frameAt, false);
    let slots = this.slots;
    if (slots !== null) {
      for (let index = 0; index < VALUE_8; index++) {
        if (index === type) {
          continue;
        }
        let slot = slots[index];
        if (files[index] === "") {
          if (slot !== null) {
            this.dropPart(slot);
          }
          continue;
        }
        if (slot === null) {
          slot = slots[index] = new BodyPart(index);
        }
        this.setPartRes(slot, files[index], index === VALUE_04 ? this.preMount : null);
        slot.oy = B(index, ad.onMount);
        this.resolvePart(slot, frameAt, false);
      }
    }
  }
  resolvePart(bodyPart, frameAt, a8) {
    let res = bodyPart.res,
      want = x(bodyPart.type, this.status),
      ab = want !== bodyPart.want,
      ac = bodyPart.name === "";
    bodyPart.want = want;
    bodyPart.seenReady = res !== null && res.ready;
    let name = "",
      ae;
    if (bodyPart.seenReady) {
      ae = res.status(want);
      if (ae) {
        name = want;
      } else {
        let ah = y(bodyPart.type, want, this._cikeBody > 0 && this.jumping);
        ae = ah ? res.status(ah) : undefined;
        if (ae) {
          name = ah;
        }
      }
    }
    if (name === "") {
      bodyPart.name = "";
      bodyPart.frames = 0;
      if (a8) {
        bodyPart.frame = 0;
        bodyPart.frameAt = frameAt;
      }
      return;
    }
    this.headDirty = true;
    bodyPart.name = name;
    bodyPart.time = Math.max(ae.time, 16);
    bodyPart.frames = ae.frames;
    let bodyPart2 = this.bodyPart,
      ag = gs(want, name);
    if (a8 ? ab || !ag : ab || ac) {
      if (
        !a8 &&
        bodyPart !== bodyPart2 &&
        bodyPart2.name !== "" &&
        bodyPart2.frames === bodyPart.frames &&
        bodyPart2.time === bodyPart.time
      ) {
        bodyPart.frame = bodyPart2.frame;
        bodyPart.frameAt = bodyPart2.frameAt;
      } else {
        bodyPart.frame = 0;
        bodyPart.frameAt = frameAt;
      }
    }
    if (bodyPart.frame >= bodyPart.frames) {
      bodyPart.frame = ag ? 0 : bodyPart.frames - 1;
    }
  }
  stepPart(bodyPart, frameAt) {
    let res = bodyPart.res;
    if (
      res === null ||
      (res.ready !== bodyPart.seenReady && this.resolvePart(bodyPart, frameAt, false),
      bodyPart.frames === 0)
    ) {
      return false;
    }
    if (bodyPart.frameAt === 0) {
      bodyPart.frameAt = frameAt;
    }
    let time = bodyPart.time;
    if (frameAt - bodyPart.frameAt < time) {
      return false;
    }
    let aa = gs(bodyPart.want, bodyPart.name);
    do {
      bodyPart.frameAt += time;
      bodyPart.frame++;
      if (bodyPart.frame >= bodyPart.frames) {
        if (!aa) {
          bodyPart.frame = bodyPart.frames - 1;
          bodyPart.frameAt = frameAt;
          return true;
        }
        bodyPart.frame = 0;
      }
    } while (frameAt - bodyPart.frameAt >= time);
    return false;
  }
  stepAnimation(animNow) {
    this.animNow = animNow;
    let a7 = this.stepPart(this.bodyPart, animNow);
    if (this.composite) {
      let slots = this.slots;
      for (let index = 0; index < VALUE_8; index++) {
        let slot = slots[index];
        if (slot !== null && index !== type) {
          this.stepPart(slot, animNow);
        }
      }
    }
    if (a7 && this.status !== DEATH && !(this.jumping && this.status === JUMP)) {
      this.setStatus(this.path ? WALK : STAND, animNow);
    }
  }
  measureHead() {
    this.headDirty = false;
    this.headDir = this.dir;
    let a6 = 0,
      a7 = false,
      slots = this.composite ? this.slots : null;
    for (let index = 0; index < VALUE_8; index++) {
      let slot = slots !== null ? slots[index] : index === type ? this.bodyPart : null;
      if (slot === null || slot.name === "" || w(index)) {
        continue;
      }
      let res = slot.res,
        name = s(slot.want) || res.frame(STAND, this.viewDir(), 0) === null ? slot.name : STAND,
        ad = A(index, name, this.viewDir());
      for (let index2 = 0; index2 < 16; index2++) {
        let af = res.frame(name, ad, index2);
        if (
          af === null ||
          (af.ty - slot.oy > a6 && (a6 = af.ty - slot.oy),
          index === type && (this.bodyW = af.w * this.scale),
          (a7 = true),
          index2 + 1 >= slot.frames && name === slot.name)
        ) {
          break;
        }
      }
    }
    if (a7) {
      a6 *= this.scale;
      this.headTarget = a6;
      if (!this.headKnown) {
        this.headY = a6;
        this.headKnown = true;
      }
    }
  }
  viewDir() {
    return this.kind === VALUE_34 && this.mobType === MOB_TYPE_5 ? 0 : this.dir;
  }
  partFrame(slot) {
    return slot.name === ""
      ? null
      : slot.res.frame(slot.name, A(slot.type, slot.name, this.viewDir()), slot.frame);
  }
  currentFrame() {
    let bodyPart = this.bodyPart,
      res = bodyPart.res;
    return res === null || !res.ready
      ? null
      : this.partFrame(bodyPart) || res.frame(STAND, this.viewDir(), 0) || res.frame(STAND, 0, 0);
  }
  draw(a6, a7, a8) {
    let px = Math.round(this.px),
      py = Math.round(this.py),
      ab = py - Math.round(this.lift),
      ac = this.alpha * (a8 ? 0.5 : 1);
    if (a7 && a7.tex) {
      let scale = this.scale;
      a6.draw(
        a7.tex,
        a7.sx,
        a7.sy,
        a7.w,
        a7.h,
        px - a7.tx * scale,
        py - a7.ty * scale,
        a7.w * scale,
        a7.h * scale,
        ac * 0.8,
        false,
        0,
        16777215,
      );
    }
    let scale = this.scale,
      ae = false;
    if (this.composite) {
      let slots = this.slots,
        ah = r(this.viewDir());
      for (let index = 0; index < VALUE_8; index++) {
        let type2 = ah[index],
          slot = slots[type2];
        if (slot === null || slot.res === null) {
          continue;
        }
        let am = type2 === type ? this.currentFrame() : this.partFrame(slot);
        if (am === null || am.tex === null) {
          continue;
        }
        let py2 = type2 === VALUE_04 ? py : ab;
        if (
          type2 === VALUE_29 &&
          slot.frames > 1 &&
          set.size > 0 &&
          s(slot.name) &&
          set.has(slot.res.file)
        ) {
          let ao = slot.res.frame(
            slot.name,
            A(type2, slot.name, this.viewDir()),
            (slot.frame + 1) % slot.frames,
          );
          if (ao !== null && ao.tex !== null) {
            let max = (this.animNow - slot.frameAt) / slot.time;
            a6.draw(
              am.tex,
              am.sx,
              am.sy,
              am.w,
              am.h,
              px - am.tx * scale,
              py2 + (slot.oy - am.ty) * scale,
              am.w * scale,
              am.h * scale,
              ac * Bs(max, 0),
              am.flip,
              0,
              16777215,
            );
            a6.draw(
              ao.tex,
              ao.sx,
              ao.sy,
              ao.w,
              ao.h,
              px - ao.tx * scale,
              py2 + (slot.oy - ao.ty) * scale,
              ao.w * scale,
              ao.h * scale,
              ac * Bs(max, 1),
              ao.flip,
              0,
              16777215,
            );
            continue;
          }
        }
        a6.draw(
          am.tex,
          am.sx,
          am.sy,
          am.w,
          am.h,
          px - am.tx * scale,
          py2 + (slot.oy - am.ty) * scale,
          am.w * scale,
          am.h * scale,
          ac,
          am.flip,
          0,
          16777215,
        );
        if (type2 === type) {
          ae = true;
        }
      }
    } else {
      let aq = this.currentFrame();
      if (aq !== null && aq.tex !== null) {
        a6.draw(
          aq.tex,
          aq.sx,
          aq.sy,
          aq.w,
          aq.h,
          px - aq.tx * scale,
          ab - aq.ty * scale,
          aq.w * scale,
          aq.h * scale,
          ac,
          aq.flip,
          0,
          16777215,
        );
        ae = true;
      }
    }
    if (!ae && !this.dead && this.blank !== null && this.blank.ready) {
      let ar = this.blank.frame(STAND, 0, 0);
      if (ar && ar.tex) {
        a6.draw(
          ar.tex,
          ar.sx,
          ar.sy,
          ar.w,
          ar.h,
          px - ar.tx * scale,
          ab - ar.ty * scale,
          ar.w * scale,
          ar.h * scale,
          ac,
          false,
          0,
          16777215,
        );
      }
    }
  }
  ghostParts(pose, a7 = false) {
    let a8 = false;
    if (!this.composite) {
      let ab = this.currentFrame();
      if (ab !== null && ab.tex !== null) {
        a8 = pose.add(ab, -ab.tx, -ab.ty, false);
      }
      return a8;
    }
    let slots = this.slots,
      aa = r(this.viewDir());
    for (let index = 0; index < VALUE_8; index++) {
      let index2 = aa[index],
        slot = slots[index2];
      if (slot === null || slot.res === null || w(index2) || (a7 && index2 !== type)) {
        continue;
      }
      let af = index2 === type ? this.currentFrame() : this.partFrame(slot);
      if (!(af === null || af.tex === null)) {
        if (pose.add(af, -af.tx, slot.oy - af.ty, index2 === VALUE_04)) {
          a8 = true;
        }
      }
    }
    return a8;
  }
  drawOverhead(cullNow, labels, barAt, a9, level = 0) {
    if (this.dead || this.alpha < 1) {
      return;
    }
    let ab = this.headTop - this.nameTop;
    this.layoutHead();
    this.headTop = this.nameTop + Math.min(ab, 0);
    let px = Math.round(this.px);
    if (this.hasBar()) {
      let width2 = Math.round(width * this.barRatio(barAt));
      cullNow.fillRect(px - width / 2, this.barY, width, height, VALUE_02, VALUE_0_4);
      cullNow.fillRect(px - width / 2, this.barY, width2, height, VALUE_16711680, 1);
    }
    if (this.name) {
      let nameStyle =
          this.nameStyle ||
          (this.isSelf
            ? Hi
            : this.kind === VALUE_34
              ? this.mobType === MOB_TYPE_5
                ? V
                : Z(this.level, level)
              : Ui[this.kind]),
        label = labels.get(this.headName(), nameStyle);
      if (label) {
        cullNow.draw(
          label.tex,
          label.sx,
          label.sy,
          label.w,
          label.h,
          px - (label.w >> 1),
          this.nameY,
          label.w,
          label.h,
          1,
          false,
          0,
          16777215,
        );
        if (
          this.kind === kind &&
          label.w > 0 &&
          (this.device !== 0 || this.realm !== 0) &&
          this._cikeBody === 0
        ) {
          let ag = px - (label.w >> 1) + VALUE_3;
          if (this.device !== 0) {
            ag = this.drawDeviceTag(cullNow, labels, px, label, ag);
          }
          if (this.realm !== 0) {
            this.drawRealm(cullNow, ag, label);
          }
        }
        if (this.title !== "" && this.kind === kind2) {
          let label = labels.get(this.title, S);
          if (label) {
            cullNow.draw(
              label.tex,
              label.sx,
              label.sy,
              label.w,
              label.h,
              px - (label.w >> 1),
              this.nameTop,
              label.w,
              label.h,
              1,
              false,
              0,
              16777215,
            );
          }
        }
      }
    }
    if (this.sayText !== "") {
      this.drawTalk(cullNow, labels, barAt, px);
    }
  }
  say(a6, sayAt, sayStyle = null, sayMs2 = sayMs, sayBack = true) {
    let ab = a6.search(/[\r\n]/);
    this.sayText = ab < 0 ? a6 : a6.slice(0, ab);
    this.sayParts = null;
    this.sayAt = sayAt;
    this.sayStyle = sayStyle;
    this.sayMs = sayMs2;
    this.sayBack = sayBack;
  }
  kneel(kneelUntil, dir) {
    if (this.kneelUntil === 0) {
      this.kneelDir = this.dir;
    }
    this.kneelUntil = kneelUntil;
    this.dir = dir & 7;
  }
  drawDeviceTag(cullNow, labels, px, label, aa) {
    let ab = as[this.device],
      label2 = ab ? labels.get(ab.text, ab.style) : null;
    if (!label2 || !label2.w) {
      return aa;
    }
    let ad = fs(px, label.w, this.nameY, label.h, label2.w, label2.h);
    cullNow.draw(
      label2.tex,
      label2.sx,
      label2.sy,
      label2.w,
      label2.h,
      ad.x,
      ad.y,
      label2.w,
      label2.h,
      1,
      false,
      0,
      16777215,
    );
    return Math.min(aa, ad.x + VALUE_3);
  }
  drawRealm(cullNow, a7, label) {
    let a9 = ms(cullNow, this.realm);
    if (!a9) {
      return;
    }
    let aa = ys(a7, this.nameY, label.h);
    cullNow.draw(
      a9,
      0,
      0,
      a9.width,
      a9.height,
      aa.x,
      aa.y,
      VALUE_30,
      VALUE_30,
      1,
      false,
      0,
      16777215,
    );
  }
  drawTalk(cullNow, labels, barAt, px) {
    if (barAt - this.sayAt > this.sayMs) {
      this.sayText = "";
      return;
    }
    if (this.sayParts) {
      this.drawTalkParts(cullNow, labels, px);
      return;
    }
    let label = labels.get(this.sayText, this.sayStyle || T);
    if (!label || !label.w) {
      return;
    }
    let width = label.w + VALUE_27 * 2,
      height = label.h + VALUE_27 * 2,
      barY = this.headTop - VALUE_28 - height;
    if (this.sayBack) {
      cullNow.fillRect(px - (width >> 1), barY, width, height, VALUE_03, VALUE_0_3);
    }
    cullNow.draw(
      label.tex,
      label.sx,
      label.sy,
      label.w,
      label.h,
      px - (width >> 1) + VALUE_27,
      barY + VALUE_27,
      label.w,
      label.h,
      1,
      false,
      0,
      16777215,
    );
  }
  drawTalkParts(cullNow, labels, px) {
    let sayStyle = this.sayStyle || T,
      list = [],
      x = 0,
      max = VALUE_20;
    for (let sayPart of this.sayParts) {
      if (typeof sayPart == "string") {
        if (sayPart.trim() === "") {
          x += sayPart.length * 4;
          continue;
        }
        let label = labels.get(sayPart, sayStyle);
        if (!label || !label.w) {
          return;
        }
        list.push({ label: label, x: x });
        x += label.w;
        max = Math.max(max, label.h);
      } else {
        list.push({ tex: ws(cullNow, sayPart.url), x: x });
        x += VALUE_20;
      }
    }
    let width = x + VALUE_27 * 2,
      height = max + VALUE_27 * 2,
      af = px - (width >> 1) + VALUE_27,
      ag = this.headTop - VALUE_28 - height + VALUE_27;
    if (this.sayBack) {
      cullNow.fillRect(px - (width >> 1), ag - VALUE_27, width, height, VALUE_03, VALUE_0_3);
    }
    for (let ak of list) {
      if (ak.label) {
        let label = ak.label;
        cullNow.draw(
          label.tex,
          label.sx,
          label.sy,
          label.w,
          label.h,
          af + ak.x,
          ag + ((max - label.h) >> 1),
          label.w,
          label.h,
          1,
          false,
          0,
          16777215,
        );
      } else {
        if (ak.tex) {
          cullNow.draw(
            ak.tex,
            0,
            0,
            ak.tex.width,
            ak.tex.height,
            af + ak.x,
            ag + ((max - VALUE_20) >> 1),
            VALUE_20,
            VALUE_20,
            1,
            false,
            0,
            16777215,
          );
        }
      }
    }
  }
  hasBar() {
    return this.kind !== kind2 && this.maxHp > 0 && !this.noBar && this._cikeBody === 0;
  }
  layoutHead() {
    let a6 = Math.round(this.py - this.lift - this.headY) - VALUE_62;
    this.barY = a6 - height;
    if (this.hasBar()) {
      a6 -= height + VALUE_24;
    }
    if (this.name) {
      let nameStyle = this.nameStyle;
      this.nameY = a6 - ls(nameStyle !== null && nameStyle.size ? nameStyle.size : 12) + VALUE_45;
      this.nameTop = this.title !== "" && this.kind === kind2 ? this.nameY - VALUE_172 : this.nameY;
    } else {
      this.nameY = a6;
      this.nameTop = a6;
    }
    this.headTop = this.nameTop;
  }
  barRatio(barAt) {
    let barTo = Math.max(0, Math.min(1, this.hp / this.maxHp)),
      max = (barAt - this.barAt) / VALUE_5002,
      barFrom =
        max >= 1 ? this.barTo : this.barFrom + (this.barTo - this.barFrom) * max * (2 - max);
    if (barTo !== this.barTo) {
      this.barFrom = barFrom;
      this.barTo = barTo;
      this.barAt = barAt;
      max = 0;
    }
    if (max < 1) {
      barFrom =
        this.barFrom + (this.barTo - this.barFrom) * Math.max(max, 0) * (2 - Math.max(max, 0));
    }
    return barFrom;
  }
  headName() {
    let shownFlags =
      this.kind === VALUE_34 ? this.mobType : this.gm && this._cikeBody === 0 ? 1 : 0;
    if (
      this.shownFrom !== this.name ||
      this.shownLevel !== this.level ||
      this.shownFlags !== shownFlags
    ) {
      this.shownFrom = this.name;
      this.shownLevel = this.level;
      this.shownFlags = shownFlags;
      let name = this.name;
      if (this.kind === VALUE_34) {
        if (shownFlags !== VALUE_26 && shownFlags !== VALUE_252 && shownFlags !== VALUE_73) {
          name += "[LV" + this.level + "]";
        }
        if (shownFlags === VALUE_25) {
          name = "【Tinh anh】" + name;
        } else {
          if (shownFlags === VALUE_33 || shownFlags === VALUE_102 || shownFlags === VALUE_17) {
            name = "【BOSS】" + name;
          } else {
            if (shownFlags === VALUE_46) {
              name = "【Có thể bắt】" + name;
            }
          }
        }
      } else {
        if (this.kind === kind) {
          name = (shownFlags === 1 ? I : "") + name;
        }
      }
      this.shownName = name;
    }
    return this.shownName;
  }
  hit(skillId, targetId) {
    let px = Math.round(this.px),
      py = Math.round(this.py),
      aa = py - Math.round(this.lift),
      ab = false,
      slots = this.composite ? this.slots : null;
    for (let index = 0; index < VALUE_8; index++) {
      if (w(index)) {
        continue;
      }
      let ae = null,
        af = 0;
      if (index === type) {
        ae = this.currentFrame();
      } else {
        if (slots !== null && slots[index] !== null && slots[index].res !== null) {
          ae = this.partFrame(slots[index]);
          af = slots[index].oy;
        }
      }
      if (ae === null) {
        continue;
      }
      ab = true;
      let scale = this.scale,
        ah = px - ae.tx * scale,
        aj = (index === VALUE_04 ? py : aa) + (af - ae.ty) * scale;
      if (
        skillId >= ah &&
        skillId < ah + ae.w * scale &&
        targetId >= aj &&
        targetId < aj + ae.h * scale
      ) {
        if ((!this.pixelHit && index !== VALUE_04) || !ae.alpha) {
          return true;
        }
        let ak = Math.floor((skillId - ah) / scale),
          al = Math.floor((targetId - aj) / scale),
          am = ae.flip ? ae.sx + ae.w - 1 - ak : ae.sx + ak;
        if (ae.alpha[(ae.sy + al) * ae.aw + am] !== 0) {
          return true;
        }
      }
    }
    return (
      !ab &&
      skillId >= px - 20 * this.scale &&
      skillId < px + 20 * this.scale &&
      targetId >= aa - 80 * this.scale &&
      targetId < aa + 5
    );
  }
};
export { TextureAtlas2 };
