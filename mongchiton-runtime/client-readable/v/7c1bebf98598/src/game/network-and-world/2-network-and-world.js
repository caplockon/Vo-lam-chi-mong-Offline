import "./1-out.js";
import {
  b as getDevice,
  c as Y,
  d as getRealm,
  e as max4,
  f as VALUE_0_9962,
  g as VALUE_0_866,
  h as VALUE_1002,
  i as VALUE_2202,
  j as VALUE_502,
  k as getDir,
  l as SteerPlan,
  m as Glide,
  n as a9,
  p as TextureAtlas,
} from "../../rendering/texture-atlas.js";
import { c as ATTACK, d as INJURED } from "../../rendering/avatar-parts.js";
import { d as getDir2 } from "../../rendering/walk-grid.js";
import { c as am } from "../../core/session-guard.js";
import { d as ap } from "../../core/gm-tools.js";
import { a as aq } from "../../chat/gm-badge.js";
import {
  A as VALUE_24,
  B as VALUE_46,
  F as VALUE_642,
  G as VALUE_03,
  a as NUMBERS2,
  b as VALUE_27,
  c as PACKET,
  t as kind,
  u as kind2,
  v as VALUE_36,
  z as VALUE_17,
} from "../../core/core-packets.js";
import { a as aS, b as aT, c as aU, m as aW } from "../../ui-kit/art-loader.js";
import { a as aX, d as aY } from "../../ui-kit/art-cache.js";
import { a as b1 } from "../../core/api-client.js";
import { b as b2 } from "../../core/browser-support.js";
import { a as b3 } from "../../core/event-bus.js";
import { F as b5, d as khe } from "../../core/environment.js";
import {
  Bo,
  Do,
  Go,
  Ho,
  Kt,
  Le,
  Reader,
  Ro,
  VALUE_120,
  VALUE_3,
  Wo,
  Xo,
  getCikeBody,
  getGopKn,
  getLangba,
  readRecord,
  writeRecord,
} from "./1-out.js";
var MOB_TYPE_5 = 5;
var MOB_TYPE_16 = 16;
var VALUE_32 = 3;
var VALUE_720 = 720;
var VALUE_500 = 500;
var VALUE_75 = 75;
var VALUE_25 = 25;
var MUC_TIEU_DA_TU_VONG = "Mục tiêu đã tử vong!";
var text2 = "Bị định thân hoặc nhân vật tử vong không thể di chuyển";
var text3 = "Trạng thái di chuyển mất phương hướng";
var VALUE_1000 = 1000;
var text4 = "Đang khinh công không thể di chuyển hoặc sử dụng kỹ năng.";
var arrive = 0;
var arrive2 = 1;
var arrive3 = 2;
var VALUE_10 = 10;
var VALUE_4002 = 400;
var VALUE_33 = 3;
var VALUE_250 = 250;
var VALUE_15 = 15;
var VALUE_252 = 25;
var VALUE_4 = 4;
var VALUE_5002 = 500;
var VALUE_1500 = 1500;
var VALUE_5000 = 5000;
var VALUE_200 = 200;
var VALUE_34 = 3;
var VALUE_50 = 50;
var VALUE_5003 = 500;
var shake = 0.2;
var shakePower = 30;
var VALUE_0_25 = 0.25;
var VALUE_0_2 = 0.2;
var EXP = "Exp";
var CHAN_KHI = "Chân Khí";
var CONG = "Công";
var PHONG = "Phòng";
var ir = "SL";
var sr = "NL";
var or = "TL";
function Jo(value50) {
  return new Promise((resolve) => setTimeout(resolve, value50));
}
function me(x, y, x2, y2) {
  return Math.max(Math.abs(x - x2), Math.abs(y - y2));
}
function readRecord2(reader) {
  let list = [];
  for (let bb = reader.u8(); bb > 0 && !reader.bad; bb--) {
    list.push({ kind: reader.u8(), avatar: reader.i32() });
  }
  return list;
}
var NetworkAndWorld = class {
  constructor(socket, scene, avatars) {
    this.socket = socket;
    this.scene = scene;
    this.avatars = avatars;
    this.nowMs = 0;
    this.self = null;
    this.attr = null;
    this.sceneId = 0;
    this.loading = false;
    this.loadSeq = 0;
    this.watchHold = null;
    this.route = null;
    this.routeSent = 0;
    this.keyDx = 0;
    this.keyDy = 0;
    this.keyWalking = false;
    this.tayDi = 0;
    this.moveChecks = [];
    this.movePassed = false;
    this.steerOn = false;
    this.steerX = 0;
    this.steerY = 0;
    this.steerUx = 0;
    this.steerUy = 0;
    this.steerAt = 0;
    this.steerPlan = new SteerPlan();
    this.glide = new Glide();
    this.stickHeld = false;
    this.quietJumpBusy = false;
    this.steerStopAt = 0;
    this.steerWait = false;
    this.portalNear = null;
    this.portalNearD = 0;
    this.portalPull = null;
    this.autoAttack = false;
    this.pursueId = 0;
    this.shownTarget = 0;
    this.blind = false;
    this.nextAttackAt = 0;
    this.shiftDown = false;
    this.ctrlDown = false;
    this.tabList = [];
    this.tabClick = false;
    this.autoHitAt = 0;
    this.autoHitId = 0;
    this.arrive = arrive;
    this.arriveNpc = 0;
    this.chaseWalk = false;
    this.hitSkill = null;
    this.tabSkipPlayer = null;
    this.trochien = null;
    this.nextRepathAt = 0;
    this.lastTileX = -1;
    this.lastTileY = -1;
    this.corrections = 0;
    this.onNpcClick = null;
    this.canHitPlayer = null;
    this.pkBlockReason = null;
    this.pkBlockPrelude = null;
    this.noAutoPick = null;
    this.pkExempt = null;
    this.targetHolds = [];
    this.targetFarSince = 0;
    this.targetEngagedAt = -1000000000;
    this.nextFarCheckAt = 0;
    this.reviveUi = false;
    this.controlled = false;
    this.inDrink = false;
    this.drunkNoticeAt = -1000000000;
    this.drunkAsked = null;
    this.routeDrunk = false;
    this.sceneShows = [];
    this.settings = null;
    this.tipMp = -1;
    this.tipMpMax = -1;
    this.tipPp = -1;
    this.tipPpMax = -1;
    this.tipZhenqi = -1;
    this.gopKn = getGopKn((be) => {
      let main = this.scene.main;
      if (main) {
        this.tip(main, Kt(EXP, be), "exp", this.nowMs);
      }
    });
    this.bindPackets();
    this.bindTips();
    b3.on("ui:chat", ({ channel, text }) => this.sendChat(channel, text));
    b3.on("ui:goto", ({ tx: x, ty: y }) => this.moveTo(x, y));
    let bd = (be) => {
      let target = this.scene.target,
        id = this.self ? this.self.id : 0;
      if (
        target !== null &&
        id !== 0 &&
        be &&
        ((be.attackerId === id && be.targetId === target.id) ||
          (be.attackerId === target.id && be.targetId === id))
      ) {
        this.targetEngagedAt = this.nowMs;
      }
    };
    b3.on("combat:swing", bd);
    b3.on("combat:hit", bd);
    b3.on("debug:toggle", ({ key, value: bf }) => {
      if (key === "trace") {
        this.socket.trace = !!bf;
      } else {
        if (key in this.scene.debug) {
          this.scene.debug[key] = !!bf;
        }
      }
    });
  }
  async start(trim, b9, bb, bd = false) {
    await this.socket.connect(aU(aT(bb || b5(), await aS())));
    let be = Y(b2());
    this.socket.send(NUMBERS2.Hello, (writer) =>
      writer
        .u16(3)
        .str(trim)
        .i32(b9)
        .u8(be)
        .str(b1())
        .u8(bd ? 1 : 0),
    );
    this.socket.flush();
  }
  bindPackets() {
    let socket = this.socket;
    socket.on(PACKET.Welcome, (reader) => {
      this.self = {
        id: reader.u32(),
        name: reader.str(),
        sex: reader.u8(),
        body: reader.i32(),
        serverTime: reader.f64(),
      };
      this.self.gm = reader.left > 0 && reader.u8() === 1;
      ap(this.self.gm);
      aW.on = false;
      aX.info("game", "vào game: " + this.self.name + " (id " + this.self.id + ")");
      b3.emit("self:info", { id: this.self.id, name: this.self.name, sex: this.self.sex });
    });
    socket.on(PACKET.SelfAttr, (reader) => {
      let attr = {
          level: reader.u16(),
          exp: reader.f64(),
          expNeed: reader.f64(),
          hp: reader.i32(),
          maxHp: reader.i32(),
          atk: reader.i32(),
          def: reader.i32(),
          copper: reader.f64(),
        },
        attr2 = this.attr;
      this.attr = attr;
      let main = this.scene.main;
      if (main) {
        main.level = attr.level;
        main.maxHp = attr.maxHp;
        main.hp = attr.hp;
        if (attr2) {
          this.attrTips(main, attr2, attr);
        }
      }
      b3.emit("self:attr", attr);
    });
    socket.on(PACKET.EnterScene, (reader) => {
      let sceneId = reader.i32(),
        x = reader.i16(),
        y = reader.i16(),
        bf = reader.u8();
      this.enterScene(sceneId, x, y, bf).catch((error) => {
        aX.error("game", "không vào được cảnh " + sceneId + ":", error);
        aY(error, { where: "enterScene", sceneId: sceneId }, null);
        b3.emit("scene:load-failed", {
          id: sceneId,
          message: error && error.message ? error.message : String(error),
        });
        b3.emit("notice", {
          type: 1,
          text: "Không tải được bản đồ, hãy tải lại trang (F5)",
          gap: true,
        });
      });
    });
    socket.on(PACKET.EntityEnter, (reader) => {
      if (this.watchHold !== null && this.loading) {
        this.watchHold.push(
          new Uint8Array(
            reader.view.buffer,
            reader.view.byteOffset + reader.p,
            reader.end - reader.p,
          ).slice(),
        );
        return;
      }
      for (let bb = reader.u16(); bb > 0 && !reader.bad; bb--) {
        this.readEntity(reader);
      }
    });
    socket.on(PACKET.EntityLeave, (reader) => {
      for (let bb = reader.u16(); bb > 0 && !reader.bad; bb--) {
        let bd = reader.u32();
        if (!this.self || bd !== this.self.id) {
          this.scene.remove(bd);
        }
      }
      this.afterTargetChange();
    });
    socket.on(PACKET.EntityWalk, (reader) => {
      let bb = reader.u32(),
        baseSpeed = reader.u16(),
        path = readRecord(reader),
        char = this.scene.chars.get(bb);
      if (!(!char || !path)) {
        char.walk(path, baseSpeed, true);
        if (char.isSelf) {
          aX.warn("game", "server sửa đường đi (" + (path.length / 2 - 1) + " bước)");
          this.corrections++;
          this.routeDrunk = this.inDrink || this.drunkAsked !== null;
          this.keyWalking =
            this.routeDrunk && (this.keyDx !== 0 || this.keyDy !== 0 || this.steerOn);
          this.drunkAsked = null;
          this.route = char.path === path ? path : null;
          this.routeSent = path.length / 2 - 1;
          if (char.path === path && typeof this.scene.markClick == "function") {
            this.scene.markClick(path[path.length - 2], path[path.length - 1], this.nowMs);
          }
        }
      }
    });
    socket.on(PACKET.EntityStop, (reader) => {
      let bb = reader.u32(),
        x = reader.i16(),
        y = reader.i16(),
        bf = reader.u8(),
        char = this.scene.chars.get(bb);
      if (char) {
        if (char.isSelf) {
          this.selfStop(char, x, y, bf);
          return;
        }
        char.stopAt(x, y, bf);
      }
    });
    socket.on(PACKET.EntityPos, (reader) => {
      let bb = reader.u32(),
        x = reader.i16(),
        y = reader.i16(),
        dir = reader.u8(),
        char = this.scene.chars.get(bb);
      if (char) {
        if (char.isSelf) {
          aX.warn("game", "server đặt lại vị trí về (" + x + "," + y + ")");
          this.corrections++;
          this.route = null;
          this.keyWalking = false;
        }
        char.setTile(x, y);
        if (dir < 8) {
          char.dir = dir;
        }
        if (char.isSelf) {
          this.scene.snapCamera();
          this.notePortalNear(x, y);
        }
      }
    });
    socket.on(PACKET.Chat, (reader) => {
      let record = {
        channel: reader.u8(),
        id: reader.u32(),
        name: reader.str(),
        text: reader.str(),
      };
      record.gm = reader.left > 0 && reader.u8() === 1;
      record.tint = reader.left > 0 ? reader.u8() & 15 : 0;
      b3.emit("chat", record);
    });
    socket.on(PACKET.Swing, (reader) => {
      let attackerId = reader.u32(),
        targetId = reader.u32(),
        be = reader.u16();
      if (reader.bad) {
        return;
      }
      let char = this.scene.chars.get(attackerId),
        char2 = this.scene.chars.get(targetId) || null,
        nowMs = this.nowMs;
      b3.emit("combat:swing", {
        attackerId: attackerId,
        targetId: targetId,
        skill: 0,
        landAt: nowMs + be,
      });
      if (char && !char.dead) {
        if (char2) {
          char.face(char2.tx, char2.ty);
        }
        if (!char.jumping) {
          char.setStatus(ATTACK, nowMs, true);
        }
      }
    });
    socket.on(PACKET.MonsterSay, (reader) => {
      let bb = reader.u32(),
        bd = reader.u8();
      if (!reader.bad && typeof this.scene.mobSay == "function") {
        this.scene.mobSay(bb, bd, this.nowMs);
      }
    });
    socket.on(PACKET.Attack, (reader) => {
      let attackerId = reader.u32(),
        targetId = reader.u32(),
        be = reader.i32(),
        dmg = reader.i32(),
        flags = reader.u8(),
        hp = reader.i32();
      if (!reader.bad) {
        if (flags & VALUE_642) {
          this.landDot(this.scene.chars.get(targetId) || null, dmg, hp, this.nowMs);
          return;
        }
        this.landHit(
          attackerId,
          targetId,
          this.scene.chars.get(targetId) || null,
          dmg,
          flags,
          hp,
          be,
          this.nowMs,
        );
      }
    });
    socket.on(PACKET.EntityHp, (reader) => {
      let char = this.scene.chars.get(reader.u32()),
        hp = reader.i32(),
        maxHp = reader.i32();
      if (char) {
        char.maxHp = maxHp;
        char.hp = hp;
        if (char.isSelf && this.attr) {
          this.attr.hp = char.hp;
          this.attr.maxHp = maxHp;
          b3.emit("self:attr", this.attr);
        } else {
          if (this.scene.target === char) {
            this.emitTarget();
          }
        }
      }
    });
    socket.on(PACKET.EntityDead, (reader) => {
      let char = this.scene.chars.get(reader.u32()),
        killerId = reader.u32(),
        be = reader.left >= 4 ? { x: reader.i16(), y: reader.i16() } : null;
      if (!(!char || char.dead)) {
        this.entityDied(char, killerId, this.nowMs);
        if (be !== null && !reader.bad) {
          this.layCorpse(char, be.x, be.y, this.nowMs);
        }
      }
    });
    socket.on(PACKET.EntityRevive, (reader) => {
      let char = this.scene.chars.get(reader.u32()),
        x = reader.i16(),
        y = reader.i16(),
        hp = reader.i32();
      if (char) {
        char.revive(x, y, hp, this.nowMs);
        if (char.isSelf) {
          this.route = null;
          this.scene.snapCamera();
          if (this.attr) {
            this.attr.hp = hp;
            b3.emit("self:attr", this.attr);
          }
          b3.emit("self:revive", { tx: x, ty: y });
        }
      }
    });
    socket.on(PACKET.EntityLook, (reader) => {
      let id = reader.u32(),
        look = readRecord2(reader),
        char = this.scene.chars.get(id);
      if (char && !reader.bad) {
        char.device = getDevice(look);
        char.realm = getRealm(look);
        char.langba = getLangba(look);
        char.cikeBody = getCikeBody(look);
        let bf = aq(look);
        char.gm = char.isSelf ? !!(this.self && this.self.gm) : bf;
        char.look = look;
        if (char.isSelf && this.self) {
          this.self.look = look;
          this.self.cike = char.cikeBody;
        }
        b3.emit("entity:look", { id: id, look: look, cike: char.cikeBody });
      }
    });
    socket.on(PACKET.Notice, (reader) => {
      let type = reader.u8(),
        text = reader.str(),
        be = reader.left > 0 ? reader.u8() : 0;
      b3.emit("notice", {
        type: type,
        text: text,
        gm: (be & 1) !== 0,
        noi: (be & 2) !== 0,
        srv: true,
      });
    });
    socket.on(PACKET.GMQuiet, (reader) => {
      aW.on = reader.u8() !== 0;
    });
    socket.on(PACKET.Kick, (reader) => {
      let reason = reader.str(),
        bd = reader.left > 0 && reader.u8() === 1;
      aX.warn("game", "bị ngắt: " + reason + (bd ? " (tự vào lại)" : ""));
      if (am(reason, bd)) {
        b3.emit("relog:kick", { reason: reason });
        return;
      }
      b3.emit("kick", { reason: reason });
    });
  }
  readEntity(reader) {
    let id = reader.u32(),
      kind2 = reader.u8(),
      name = reader.str(),
      cfgId = reader.i32(),
      bf = reader.i32(),
      sex = reader.u8(),
      level = reader.u16(),
      x = reader.i16(),
      y = reader.i16(),
      bm = reader.u8(),
      hp = reader.i32(),
      maxHp = reader.i32(),
      bq = reader.u8() === 1,
      look = readRecord2(reader),
      baseSpeed = reader.u16(),
      path = baseSpeed > 0 ? readRecord(reader) : null;
    if (reader.bad || (this.self && id === this.self.id) || !this.scene.grid) {
      return;
    }
    let target = new TextureAtlas(id, kind2);
    target.device = getDevice(look);
    target.realm = getRealm(look);
    target.langba = getLangba(look);
    target.cikeBody = getCikeBody(look);
    target.gm = aq(look);
    target.look = look;
    target.name = name;
    target.cfgId = cfgId;
    target.sex = sex;
    target.level = level;
    target.hp = hp;
    target.maxHp = maxHp;
    target.setTile(x, y);
    target.dir = bm & 7;
    target.pixelHit =
      kind2 === VALUE_36 && !!this.scene.pixelHitIds && this.scene.pixelHitIds.has(cfgId);
    if (kind2 === kind) {
      target.sleepFile = "mid" + bf;
    } else {
      target.body = this.avatars.acquire("clothes", "mid" + bf, 10);
    }
    if (bq) {
      target.die(this.nowMs, kind2 === VALUE_36);
    } else {
      if (path) {
        target.walk(path, baseSpeed, false);
      }
    }
    let bx = this.scene.target !== null && this.scene.target.id === id;
    this.scene.add(target);
    if (!bq) {
      if (bx) {
        this.scene.target = target;
        this.emitTarget();
      } else {
        if (id === this.pursueId && this.scene.target === null) {
          this.scene.target = target;
          this.autoAttack = true;
          this.emitTarget();
        }
      }
    }
  }
  async watchScene(sceneId, x, y) {
    this.watchHold = [];
    let bd = this.loadSeq + 1;
    try {
      await this.enterScene(sceneId, x, y, 0, true);
    } finally {
      this.watchHold = null;
    }
    return bd === this.loadSeq && !this.loading;
  }
  async enterScene(sceneId, x, y, bd, be = false) {
    let bf = ++this.loadSeq;
    this.loading = true;
    this.sceneId = sceneId;
    this.route = null;
    this.autoAttack = false;
    this.pursueId = 0;
    this.keyWalking = false;
    b3.emit("target", null);
    if (this.sceneShows.length > 0 && !(await this.runSceneShows("leave", sceneId, bf))) {
      return;
    }
    b3.emit("scene:loading", { id: sceneId, name: "", progress: 0.05, stage: "config", per: 0 });
    let bg = await Go(sceneId);
    if (!bg.ok) {
      throw new Error("cấu hình cảnh trả về HTTP " + bg.status);
    }
    let data = bg.data;
    if (
      bf === this.loadSeq &&
      (b3.emit("scene:loading", {
        id: sceneId,
        name: data.name,
        progress: 0.3,
        stage: "config",
        per: 0.5,
      }),
      await this.scene.open(data),
      bf === this.loadSeq)
    ) {
      b3.emit("scene:loading", {
        id: sceneId,
        name: data.name,
        progress: 0.8,
        stage: "config",
        per: 1,
      });
      if (be) {
        this.scene.camX = this.scene.clampCamX(x * 25 - this.scene.r.width / 2);
        this.scene.camY = this.scene.clampCamY(y * 25 - this.scene.r.height / 2);
        for (let bj of this.watchHold || []) {
          if (typeof bj == "function") {
            bj();
            continue;
          }
          let reader = new Reader(new DataView(bj.buffer));
          for (let bm = reader.u16(); bm > 0 && !reader.bad; bm--) {
            this.readEntity(reader);
          }
        }
        this.watchHold = null;
      }
      if (!be) {
        let bn = this.self,
          main = new TextureAtlas(bn.id, kind);
        main.isSelf = true;
        main.gm = !!bn.gm;
        main.name = bn.name;
        main.setTile(x, y);
        main.dir = bd & 7;
        main.body = this.avatars.acquire("clothes", "mid" + bn.body, 1000);
        if (bn.look) {
          main.cikeBody = bn.cike || 0;
          main.look = bn.look;
        }
        if (this.attr) {
          main.level = this.attr.level;
          main.hp = this.attr.hp;
          main.maxHp = this.attr.maxHp;
        }
        main.onTile = () => this.onMainTile();
        main.onArrive = () => this.onMainArrive();
        this.portalPull = null;
        this.notePortalNear(x, y);
        this.glide.on = false;
        main.glide = this.glide;
        this.scene.add(main);
        this.scene.main = main;
        this.scene.snapCamera();
        this.lastTileX = -1;
      }
      for (let index = 0; index < VALUE_34; index++) {
        await Jo(VALUE_50);
        if (bf !== this.loadSeq) {
          return;
        }
        b3.emit("scene:loading", {
          id: sceneId,
          name: data.name,
          progress: 0.85 + 0.05 * index,
          stage: "ready",
          per: index / VALUE_34,
        });
      }
      await Jo(VALUE_5003);
      if (bf === this.loadSeq) {
        if (!(this.sceneShows.length > 0 && !(await this.runSceneShows("arrive", sceneId, bf)))) {
          this.socket.send(NUMBERS2.SceneReady, (writer) => writer.i32(sceneId));
          this.loading = false;
          aX.info(
            "game",
            "vào cảnh " +
              sceneId +
              "\x20" +
              data.name +
              " tại (" +
              x +
              "," +
              y +
              "), map " +
              data.w +
              "x" +
              data.h,
          );
          b3.emit("scene:loading", { id: sceneId, name: data.name, progress: 1 });
          b3.emit("scene:enter", {
            id: data.id,
            name: data.name,
            pathName: data.pathName,
            w: data.w,
            h: data.h,
            npcs: data.npcs,
            trans: data.trans,
          });
          this.emitPos();
          Wo(data, khe);
        }
      }
    }
  }
  async runSceneShows(b8, sceneId, bb) {
    for (let sceneShow of this.sceneShows) {
      try {
        let be = sceneShow[b8](sceneId);
        if (be) {
          await be;
        }
      } catch (error) {
        aX.error("game", "màn diễn lúc vào cảnh " + sceneId + "\x20(" + b8 + ") lỗi:", error);
      }
      if (bb !== this.loadSeq) {
        return false;
      }
    }
    return true;
  }
  selfStop(char, x, y, bd) {
    if (char.dead || char.jumping) {
      return;
    }
    let path = char.path,
      x2 = path ? path[path.length - 2] : char.tx,
      y2 = path ? path[path.length - 1] : char.ty;
    if (me(x2, y2, x, y) <= 1) {
      return;
    }
    this.route = null;
    this.keyWalking = false;
    this.arrive = arrive;
    this.portalPull = null;
    this.glide.on = false;
    this.scene.clickAt = 0;
    let distance = Math.hypot(x * 25 - char.px, y * 25 - char.py);
    char.stopAt(x, y, bd);
    if (char.path === null && distance > 1) {
      aX.warn("game", "server dừng nhân vật ở (" + x + "," + y + ")");
      this.corrections++;
      this.scene.snapCamera();
      this.notePortalNear(x, y);
    }
    this.emitPos();
  }
  emitPos() {
    let main = this.scene.main;
    if (main && (main.tx !== this.lastTileX || main.ty !== this.lastTileY)) {
      this.lastTileX = main.tx;
      this.lastTileY = main.ty;
      b3.emit("self:pos", { tx: main.tx, ty: main.ty });
    }
  }
  get canAct() {
    let main = this.scene.main;
    return (
      !this.loading && main !== null && !main.dead && this.scene.grid !== null && !this.controlled
    );
  }
  walkOrigin() {
    let main = this.scene.main,
      path = main.path;
    return path &&
      main.pi * 2 < path.length &&
      (main.px !== main.tx * 25 || main.py !== main.ty * 25)
      ? [path[main.pi * 2], path[main.pi * 2 + 1]]
      : [main.tx, main.ty];
  }
  findRoute(x, y, value8000) {
    let grid = this.scene.grid,
      main = this.scene.main,
      bf = this.walkOrigin(),
      path = grid.findPath(bf[0], bf[1], x, y, value8000);
    if ((!path || path.length < 4) && (bf[0] !== main.tx || bf[1] !== main.ty)) {
      path = grid.findPath(main.tx, main.ty, x, y, value8000);
    }
    return path;
  }
  moveTo(x, y, bb = false) {
    if (!this.canAct) {
      return false;
    }
    let grid = this.scene.grid,
      main = this.scene.main;
    this.drunkNotice();
    let bf = grid.nearestWalkable(x, y);
    if (!bf) {
      return false;
    }
    let route = this.findRoute(bf[0], bf[1]);
    return !route || route.length < 4
      ? false
      : (bb || ((this.autoAttack = false), (this.pursueId = 0)),
        (this.keyWalking = false),
        this.startRoute(route),
        true);
  }
  drunkNotice() {
    if (!(!this.inDrink || !this.scene.main)) {
      if (this.nowMs - this.drunkNoticeAt >= VALUE_1000) {
        this.drunkNoticeAt = this.nowMs;
        b3.emit("notice", { type: 0, text: text3 });
      }
    }
  }
  walkClick(x, y) {
    let target = this.scene.target;
    if (target !== null && target.kind === kind2) {
      this.setTarget(null);
    }
    let main = this.scene.main;
    return this.canAct
      ? this.moveTo(x, y)
        ? ((this.arrive = arrive2), true)
        : false
      : (main && !this.loading && b3.emit("notice", { type: 5, text: text2 }), false);
  }
  usePortal(portal) {
    if (!this.canAct) {
      return false;
    }
    if (this.moveTo(portal.x, portal.y)) {
      return true;
    }
    let main = this.scene.main;
    if (main && me(main.tx, main.ty, portal.x, portal.y) <= 1) {
      this.socket.send(NUMBERS2.Transport, (writer) => writer.i16(portal.x).i16(portal.y));
    }
    return false;
  }
  checkPortalPull() {
    let main = this.scene.main,
      portalNear = this.portalNear,
      portalNearD = this.portalNearD,
      bd = this.notePortalNear(main.tx, main.ty);
    if (
      bd === null ||
      (bd === portalNear && this.portalNearD >= portalNearD) ||
      !this.keyWalking ||
      this.portalPull !== null
    ) {
      return false;
    }
    let steerX = this.steerOn ? this.steerX : this.keyDx,
      steerY = this.steerOn ? this.steerY : this.keyDy;
    return Bo(bd, main.tx, main.ty, steerX, steerY)
      ? ((this.portalPull = { t: bd, until: this.nowMs + 1500, ux: steerX, uy: steerY }),
        this.moveTo(bd.x, bd.y) ||
          (this.haltHere(),
          this.socket.send(NUMBERS2.Transport, (writer) => writer.i16(bd.x).i16(bd.y))),
        (this.scene.clickAt = 0),
        true)
      : false;
  }
  haltHere() {
    let main = this.scene.main,
      path = main.path;
    this.keyWalking = false;
    this.steerStopAt = this.nowMs;
    if (!path || path !== this.route) {
      return;
    }
    let bb = Math.max(0, Math.min(main.pi - 1, path.length / 2 - 1)),
      path2 = path.slice(0, (bb + 1) * 2),
      glide = this.glide,
      bf = glide.on && glide.path === path;
    this.route = path2;
    main.path = path2;
    this.routeSent = Math.min(this.routeSent, bb);
    this.socket.send(NUMBERS2.Stop, (writer) =>
      writer
        .i16(path2[bb * 2])
        .i16(path2[bb * 2 + 1])
        .u8(main.dir),
    );
    if (bf) {
      a9(main, glide, path2[bb * 2] * 25, path2[bb * 2 + 1] * 25, true);
    }
  }
  notePortalNear(x, y) {
    let info = this.scene.info,
      portalNear = Do(info ? info.trans : null, x, y);
    this.portalNear = portalNear;
    this.portalNearD = portalNear !== null ? me(x, y, portalNear.x, portalNear.y) : 0;
    return portalNear;
  }
  updatePortalPull(nowMs) {
    let portalPull = this.portalPull,
      main = this.scene.main;
    if (this.loading || !main) {
      this.portalPull = null;
      return;
    }
    let steerX = this.steerOn ? this.steerX : this.keyDx,
      steerY = this.steerOn ? this.steerY : this.keyDy,
      bf = steerX !== 0 || steerY !== 0;
    if (!(nowMs < portalPull.until && !(bf && Xo(portalPull, main.tx, main.ty, steerX, steerY)))) {
      this.portalPull = null;
      if (bf && !this.keyWalking && !this.autoAttack && !this.steerWait && this.canAct) {
        this.stepKeys();
      }
    }
  }
  holdMove(b8) {
    if (this.movePassed) {
      return false;
    }
    for (let moveCheck of this.moveChecks) {
      if (moveCheck(b8)) {
        return true;
      }
    }
    return false;
  }
  passMove(b8) {
    this.movePassed = true;
    try {
      b8();
    } finally {
      this.movePassed = false;
    }
  }
  startRoute(path) {
    let main = this.scene.main;
    if (this.holdMove(() => this.startRoute(path))) {
      return;
    }
    this.arrive = arrive;
    this.autoHitAt = 0;
    if (!this.chaseWalk) {
      this.tabList.length = 0;
    }
    this.route = path;
    this.routeSent = 0;
    let tay = this.tayDi > 0 || this.keyWalking;
    this.routeDrunk = false;
    if (this.inDrink) {
      this.drunkAsked = path;
      b3.emit("self:walk", { tx: path[path.length - 2], ty: path[path.length - 1], tay: tay });
      this.sendRouteChunk();
      return;
    }
    main.walk(path, main.baseSpeed, false);
    b3.emit("self:walk", { tx: path[path.length - 2], ty: path[path.length - 1], tay: tay });
    if (typeof this.scene.markClick == "function") {
      this.scene.markClick(path[path.length - 2], path[path.length - 1], this.nowMs);
    }
    this.sendRouteChunk();
  }
  sendRouteChunk() {
    let route = this.route,
      b9 = route.length / 2 - 1;
    if (this.routeSent >= b9) {
      return;
    }
    let routeSent = this.routeSent,
      routeSent2 = Math.min(b9, routeSent + VALUE_120);
    this.socket.send(NUMBERS2.Walk, (writer) => {
      writeRecord(writer, route, routeSent, routeSent2);
      writer.u8(this.inDrink ? VALUE_27 : 0);
    });
    this.routeSent = routeSent2;
  }
  onMainTile() {
    let main = this.scene.main;
    this.emitPos();
    if (!this.checkPortalPull()) {
      if (this.route && main.path === this.route && main.pi >= this.routeSent - VALUE_10) {
        this.sendRouteChunk();
      }
      if (this.keyWalking) {
        this.extendKeyWalk();
      }
      if (this.autoAttack) {
        this.pursueTarget();
      }
    }
  }
  onMainArrive() {
    this.route = null;
    this.emitPos();
    let arrive4 = this.arrive;
    this.arrive = arrive;
    if (arrive4 === arrive2) {
      this.checkAutoAttack();
    } else {
      if (arrive4 === arrive3) {
        this.npcArrived();
      }
    }
    if (this.keyWalking) {
      this.keyWalking = false;
      this.stepKeys();
    }
    if (this.autoAttack) {
      this.pursueTarget();
    }
  }
  setKeys(keyDx, keyDy) {
    if (!(keyDx === this.keyDx && keyDy === this.keyDy)) {
      this.keyDx = keyDx;
      this.keyDy = keyDy;
      if (keyDx === 0 && keyDy === 0) {
        this.stopKeyWalk();
      } else {
        this.autoAttack = false;
        this.pursueId = 0;
        this.stepKeys();
      }
    }
  }
  setSteer(steerX, steerY) {
    if (steerX === 0 && steerY === 0) {
      if (this.steerOn) {
        this.steerOn = false;
        this.steerX = 0;
        this.steerY = 0;
        this.steerWait = false;
        this.stopKeyWalk();
      }
      return;
    }
    this.steerX = steerX;
    this.steerY = steerY;
    if (!this.steerOn) {
      this.steerOn = true;
      this.autoAttack = false;
      this.pursueId = 0;
      if (this.steerStopAt === 0 || this.nowMs - this.steerStopAt >= VALUE_502) {
        this.stepKeys();
      } else {
        this.steerWait = true;
      }
    }
  }
  stepSteer() {
    let main = this.scene.main,
      glide = this.glide,
      steerPlan = this.steerPlan,
      steerX = this.steerX,
      steerY = this.steerY;
    if (main.glide !== glide) {
      main.glide = glide;
    }
    let bf = glide.on && main.path !== null && glide.path === main.path,
      px = glide.stepping ? glide.vx : main.px,
      py = glide.stepping ? glide.vy : main.py;
    this.steerUx = steerX;
    this.steerUy = steerY;
    this.steerAt = this.nowMs;
    this.drunkNotice();
    let bj = steerPlan.start(this.scene.grid, main.tx, main.ty, px, py, steerX, steerY);
    if (bj < 2) {
      if (!main.moving) {
        main.dir = getDir(steerX, steerY, main.dir);
      }
      return;
    }
    let route = this.route;
    if (
      this.keyWalking &&
      route !== null &&
      main.path === route &&
      !steerPlan.exact &&
      route[route.length - 2] === steerPlan.pts[(bj - 1) * 2] &&
      route[route.length - 1] === steerPlan.pts[(bj - 1) * 2 + 1]
    ) {
      return;
    }
    let path = steerPlan.take();
    this.keyWalking = true;
    this.startRoute(path);
    if (main.path === path) {
      this.scene.clickAt = 0;
      if (steerPlan.exact) {
        glide.dir = getDir(steerPlan.tx - px, steerPlan.ty - py, main.dir);
        a9(main, glide, steerPlan.tx, steerPlan.ty, bf);
      } else {
        glide.dir = main.dir;
        a9(main, glide, steerPlan.tx, steerPlan.ty, bf, true);
      }
      main.dir = glide.dir;
    }
  }
  extendSteer(route, b9) {
    let main = this.scene.main,
      glide = this.glide,
      steerPlan = this.steerPlan;
    if (!glide.on || glide.path !== route) {
      return;
    }
    let exact = steerPlan.exact,
      bg = steerPlan.extend(
        this.scene.grid,
        route[b9 * 2],
        route[b9 * 2 + 1],
        this.steerUx,
        this.steerUy,
      );
    if (bg >= 2) {
      let int16Array = new Int16Array(route.length + (bg - 1) * 2);
      int16Array.set(route);
      int16Array.set(steerPlan.pts.subarray(2, bg * 2), route.length);
      this.route = int16Array;
      main.path = int16Array;
      this.sendRouteChunk();
    }
    a9(main, glide, steerPlan.tx, steerPlan.ty, true, !(exact && steerPlan.exact));
  }
  haltRoute() {
    let main = this.scene.main,
      path = main ? main.path : null;
    this.arrive = arrive;
    this.autoHitAt = 0;
    this.keyWalking = false;
    if (!main || !path) {
      return false;
    }
    let bb = Math.min(main.pi, path.length / 2 - 1);
    if (bb < path.length / 2 - 1) {
      let glide = this.glide,
        be = glide.on && glide.path === path,
        path2 = path.slice(0, (bb + 1) * 2);
      this.route = path2;
      main.path = path2;
      this.routeSent = Math.min(this.routeSent, bb);
      this.socket.send(NUMBERS2.Stop, (writer) =>
        writer
          .i16(path2[bb * 2])
          .i16(path2[bb * 2 + 1])
          .u8(main.dir),
      );
      if (be) {
        a9(main, glide, path2[bb * 2] * 25, path2[bb * 2 + 1] * 25, true);
      }
    }
    return true;
  }
  keyPath(x, y) {
    let grid = this.scene.grid,
      bd = [x, y],
      keyDx = this.keyDx,
      keyDy = this.keyDy;
    this.drunkNotice();
    if (this.inDrink) {
      for (let index = 1; index <= VALUE_33; index++) {
        bd.push(x + keyDx * index, y + keyDy * index);
      }
      return new Int16Array(bd);
    }
    for (let index = 0; index < VALUE_33; index++) {
      if (!grid.canStep(x, y, x + keyDx, y + keyDy)) {
        if (keyDx !== 0 && keyDy !== 0 && grid.canStep(x, y, x + keyDx, y)) {
          keyDy = 0;
        } else {
          if (keyDx !== 0 && keyDy !== 0 && grid.canStep(x, y, x, y + keyDy)) {
            keyDx = 0;
          } else {
            break;
          }
        }
      }
      x += keyDx;
      y += keyDy;
      bd.push(x, y);
    }
    return bd.length >= 4 ? new Int16Array(bd) : null;
  }
  stepKeys() {
    if (!this.canAct || this.portalPull !== null) {
      return;
    }
    if (this.steerOn) {
      this.stepSteer();
      return;
    }
    if (this.keyDx === 0 && this.keyDy === 0) {
      return;
    }
    let main = this.scene.main,
      path = this.keyPath(main.tx, main.ty);
    if (!path) {
      main.dir = getDir2(this.keyDx, this.keyDy);
      return;
    }
    this.keyWalking = true;
    this.startRoute(path);
  }
  extendKeyWalk() {
    let main = this.scene.main,
      route = this.route;
    if (!route || main.path !== route) {
      return;
    }
    let bb = route.length / 2 - 1;
    if (this.routeDrunk && !this.inDrink) {
      this.stepKeys();
      return;
    }
    if (this.inDrink) {
      if (bb - main.pi + 1 <= this.keyAhead(this.steerOn ? max4 : 1)) {
        this.drunkExtend(route, bb);
      }
      return;
    }
    if (this.steerOn) {
      if (bb - main.pi + 1 <= this.keyAhead(max4)) {
        this.extendSteer(route, bb);
      }
      return;
    }
    if (bb - main.pi + 1 > this.keyAhead(1)) {
      return;
    }
    let bd = this.keyPath(route[bb * 2], route[bb * 2 + 1]);
    if (!bd) {
      return;
    }
    let int16Array = new Int16Array(route.length + bd.length - 2);
    int16Array.set(route);
    int16Array.set(bd.subarray(2), route.length);
    this.route = int16Array;
    main.path = int16Array;
    this.sendRouteChunk();
  }
  drunkExtend(drunkAsked, b9) {
    if (this.drunkAsked === drunkAsked) {
      return;
    }
    let x = drunkAsked[b9 * 2],
      y = drunkAsked[b9 * 2 + 1],
      route = null;
    if (this.steerOn) {
      let steerPlan = this.steerPlan;
      route =
        steerPlan.start(this.scene.grid, x, y, x * 25, y * 25, this.steerUx, this.steerUy) >= 2
          ? steerPlan.take()
          : null;
    } else {
      route = this.keyPath(x, y);
    }
    if (!route) {
      return;
    }
    this.drunkAsked = drunkAsked;
    let routeSent = Math.min(route.length / 2 - 1, VALUE_120);
    this.socket.send(NUMBERS2.Walk, (writer) => {
      writeRecord(writer, route, 0, routeSent);
      writer.u8(VALUE_27);
    });
  }
  keyAhead(max) {
    return Math.max(max, Math.ceil((this.scene.main.baseSpeed * VALUE_250) / 1000 / 25));
  }
  stopKeyWalk() {
    if (!this.keyWalking) {
      return;
    }
    this.keyWalking = false;
    this.steerStopAt = this.nowMs;
    let main = this.scene.main,
      path = main ? main.path : null;
    if (!path || path !== this.route) {
      return;
    }
    let bb = Math.min(main.pi, path.length / 2 - 1),
      path2 = path.slice(0, (bb + 1) * 2),
      glide = this.glide,
      bf = glide.on && glide.path === path;
    this.route = path2;
    main.path = path2;
    this.routeSent = Math.min(this.routeSent, bb);
    this.socket.send(NUMBERS2.Stop, (writer) =>
      writer
        .i16(path2[bb * 2])
        .i16(path2[bb * 2 + 1])
        .u8(main.dir),
    );
    if (bf) {
      a9(main, glide, path2[bb * 2] * 25, path2[bb * 2 + 1] * 25, true);
    }
  }
  setTarget(target) {
    if (target && this.blind && !target.isSelf && target.kind !== kind2) {
      target = null;
    }
    if (target !== this.scene.target) {
      this.targetFarSince = 0;
      this.targetEngagedAt = -1000000000;
    }
    this.scene.target = target;
    if (!target) {
      this.autoAttack = false;
      this.pursueId = 0;
    }
    this.emitTarget();
  }
  emitTarget() {
    let target = this.scene.target;
    this.shownTarget = target ? target.id : 0;
    b3.emit(
      "target",
      target
        ? {
            id: target.id,
            name: target.name,
            level: target.level,
            hp: target.hp,
            maxHp: target.maxHp,
            kind: target.kind,
            cfgId: target.cfgId || 0,
            sex: target.sex || 0,
            mp: target.mp,
            mpMax: target.mpMax,
            pp: target.pp,
            ppMax: target.ppMax,
            masked: target.cike === true,
            object: target.frameMonster === true,
          }
        : null,
    );
  }
  afterTargetChange() {
    if (this.scene.target === null && (this.autoAttack || this.shownTarget !== 0)) {
      this.autoAttack = false;
      this.emitTarget();
    }
  }
  keepTarget(target, main) {
    if (
      (this.autoAttack && this.pursueId === target.id) ||
      this.arriveNpc === target.id ||
      this.nowMs - this.targetEngagedAt <= VALUE_5000
    ) {
      return true;
    }
    let route = this.route;
    if (main.moving && route !== null && main.path === route && route.length >= 2) {
      let be = route[route.length - 2] - target.tx,
        bf = route[route.length - 1] - target.ty;
      if (be * be + bf * bf <= VALUE_15 * VALUE_15) {
        return true;
      }
    }
    let targetHolds = this.targetHolds;
    for (let index = 0; index < targetHolds.length; index++) {
      if (targetHolds[index](target)) {
        return true;
      }
    }
    return false;
  }
  checkTargetRange(targetFarSince) {
    if (targetFarSince < this.nextFarCheckAt) {
      return;
    }
    this.nextFarCheckAt = targetFarSince + VALUE_200;
    let target = this.scene.target,
      main = this.scene.main;
    if (target === null || !main || this.loading) {
      this.targetFarSince = 0;
      return;
    }
    let bd = (target.px - main.px) / 25,
      be = (target.py - main.py) / 25;
    if (bd * bd + be * be <= VALUE_252 * VALUE_252 || this.keepTarget(target, main)) {
      this.targetFarSince = 0;
      return;
    }
    if (this.targetFarSince === 0) {
      this.targetFarSince = targetFarSince;
      return;
    }
    if (targetFarSince - this.targetFarSince < VALUE_1500) {
      return;
    }
    let id = target.id;
    this.setTarget(null);
    b3.emit("target:far", { id: id });
  }
  noHitReason(target) {
    if (
      !target ||
      target.kind !== kind ||
      target.isSelf ||
      target.dead ||
      this.pkBlockReason === null
    ) {
      return "";
    }
    let b9 = this.pkBlockReason(target) || "";
    if (b9 !== "" && typeof this.pkBlockPrelude == "function") {
      this.pkBlockPrelude(target);
    }
    return b9;
  }
  canAttack(target) {
    return !target || target.dead || target.isSelf || target.noPick
      ? false
      : target.kind === VALUE_36
        ? true
        : target.kind === kind && this.canHitPlayer !== null && this.canHitPlayer(target);
  }
  interact(target) {
    let tabClick = this.tabClick;
    this.tabClick = false;
    if (!(!target || !this.scene.main || (this.blind && !target.isSelf && target.kind !== kind2))) {
      if (target.kind === kind) {
        this.setTarget(target);
        if (this.canAct && (tabClick || this.shiftDown || this.ctrlDown)) {
          this.hitOrAutoSkills(target, tabClick);
        }
      } else {
        if (target.kind === VALUE_36) {
          this.setTarget(target);
          if (this.canAct) {
            this.hitOrAutoSkills(target, tabClick);
          }
        } else {
          if (target.kind === kind2) {
            this.setTarget(target);
            if (this.canAct) {
              this.walkToNpc(target, tabClick);
            }
          } else {
            this.setTarget(null);
          }
        }
      }
    }
  }
  hitOrAutoSkills(target, tabClick) {
    if (!(tabClick && this.trochien && this.trochien.autoSkillsForTabSelect())) {
      this.hitChar(target);
    }
  }
  hitChar(target) {
    let main = this.scene.main;
    if (!(!main || !this.canAct)) {
      if (target.dead) {
        b3.emit("notice", { type: 25, text: MUC_TIEU_DA_TU_VONG });
        return;
      }
      if (!this.canAttack(target)) {
        let text = this.noHitReason(target);
        if (text) {
          b3.emit("notice", { type: 1, text: text });
        }
        return;
      }
      if (main.jumping && !this.inHitReach(main, target)) {
        if (!this.quietJumpBusy) {
          b3.emit("notice", { type: 1, text: text4 });
        }
        return;
      }
      if (!(this.stickHeld && !this.inHitReach(main, target))) {
        this.autoAttack = true;
        this.pursueId = target.id;
        this.nextRepathAt = 0;
        this.pursueTarget();
      }
    }
  }
  inHitReach(main, target) {
    if (this.hitSkill !== null) {
      let bb = this.hitSkill.reachPx(),
        bd = target.px - main.px,
        be = target.py - main.py;
      return bd * bd + be * be <= bb * bb;
    }
    return me(main.tx, main.ty, target.tx, target.ty) <= VALUE_32;
  }
  routeNear(x, x2, value8000) {
    let grid = this.scene.grid,
      be = grid.nearestWalkable(x, x2);
    if (!be) {
      return null;
    }
    let route = this.findRoute(be[0], be[1], value8000);
    if (route) {
      return route;
    }
    let bg = this.walkOrigin(),
      bh = grid.reachableNear(bg[0], bg[1], x, x2);
    return bh && (bh[0] !== be[0] || bh[1] !== be[1])
      ? this.findRoute(bh[0], bh[1], value8000)
      : null;
  }
  approach(char, value3) {
    let bb = this.routeNear(char.tx, char.ty, 40000);
    if (!bb) {
      return false;
    }
    let index = bb.length / 2 - 1,
      be = false;
    for (let index2 = 0; index2 <= index; index2++) {
      if (me(bb[index2 * 2], bb[index2 * 2 + 1], char.tx, char.ty) <= value3) {
        index = index2;
        be = true;
        break;
      }
    }
    return index < 1
      ? be
      : ((this.keyWalking = false), this.startRoute(bb.slice(0, (index + 1) * 2)), true);
  }
  approachPx(x, x2, value70) {
    let bd = this.routeNear(x, x2, 40000);
    if (!bd) {
      return -1;
    }
    let index = bd.length / 2 - 1,
      bf = false;
    for (let index2 = 0; index2 <= index; index2++) {
      let bj = (bd[index2 * 2] - x) * 25,
        bk = (bd[index2 * 2 + 1] - x2) * 25;
      if (bj * bj + bk * bk <= value70 * value70) {
        index = index2;
        bf = true;
        break;
      }
    }
    if (index < 1) {
      return bf ? 0 : -1;
    }
    this.keyWalking = false;
    let path = bd.slice(0, (index + 1) * 2);
    this.startRoute(path);
    return this.route === path ? 1 : -1;
  }
  pursueTarget() {
    let target = this.scene.target,
      main = this.scene.main;
    if (
      !this.autoAttack ||
      !target ||
      target.dead ||
      !this.canAct ||
      !this.scene.chars.has(target.id)
    ) {
      this.autoAttack = false;
      return;
    }
    let hitSkill = this.hitSkill;
    if (!this.inHitReach(main, target)) {
      if (main.jumping) {
        return;
      }
      if (this.stickHeld) {
        this.autoAttack = false;
        this.pursueId = 0;
        return;
      }
      let route = this.route,
        be = false;
      if (route && main.path === route) {
        if (hitSkill !== null) {
          let bg = hitSkill.reachPx(),
            bh = (route[route.length - 2] - target.tx) * 25,
            bj = (route[route.length - 1] - target.ty) * 25;
          be = bh * bh + bj * bj <= bg * bg;
        } else {
          be =
            me(route[route.length - 2], route[route.length - 1], target.tx, target.ty) <= VALUE_32;
        }
      }
      if (be || this.nowMs < this.nextRepathAt) {
        return;
      }
      this.nextRepathAt = this.nowMs + VALUE_4002;
      this.chaseWalk = true;
      let bf =
        hitSkill !== null
          ? this.approachPx(target.tx, target.ty, hitSkill.reachPx()) >= 0
          : this.approach(target, VALUE_32);
      this.chaseWalk = false;
      if (!bf) {
        this.autoAttack = false;
        b3.emit("notice", { type: 1, text: "Không tới được mục tiêu" });
      }
      return;
    }
    if (main.moving && !main.jumping) {
      let path = main.path,
        bm = Math.min(main.pi, path.length / 2 - 1);
      if (bm < path.length / 2 - 1) {
        let glide = this.glide,
          bp = glide.on && glide.path === path,
          path2 = path.slice(0, (bm + 1) * 2);
        main.path = path2;
        this.route = path2;
        this.routeSent = Math.min(this.routeSent, bm);
        this.socket.send(NUMBERS2.Stop, (writer) =>
          writer
            .i16(path2[bm * 2])
            .i16(path2[bm * 2 + 1])
            .u8(main.dir),
        );
        if (bp) {
          a9(main, glide, path2[bm * 2] * 25, path2[bm * 2 + 1] * 25, true);
        }
      }
      return;
    }
    this.autoAttack = false;
    this.pursueId = 0;
    if (!main.jumping) {
      main.face(target.tx, target.ty);
    }
    if (hitSkill !== null) {
      hitSkill.send(target);
    } else {
      if (this.nowMs >= this.nextAttackAt) {
        this.nextAttackAt = this.nowMs + VALUE_720;
        this.socket.send(NUMBERS2.Attack, (writer) => writer.u32(target.id).u16(0));
      }
    }
  }
  checkAutoAttack() {
    let target = this.scene.target;
    if (
      (this.shiftDown || this.ctrlDown) &&
      target !== null &&
      (target.kind === kind || target.kind === VALUE_36)
    ) {
      this.autoHitId = target.id;
      this.autoHitAt = this.nowMs + VALUE_500;
    }
  }
  clearAutoAttack() {
    this.autoHitAt = 0;
  }
  walkToNpc(target, chaseWalk) {
    let main = this.scene.main;
    this.autoAttack = false;
    this.pursueId = 0;
    if (main.jumping) {
      b3.emit("notice", { type: 1, text: text4 });
      return;
    }
    let bd = target.tx * 25 - main.px,
      be = target.ty * 25 - main.py;
    this.arriveNpc = target.id;
    if (bd * bd + be * be <= VALUE_75 * VALUE_75) {
      this.npcArrived();
      return;
    }
    this.chaseWalk = chaseWalk;
    let bf = this.approachPx(target.tx, target.ty, VALUE_75);
    this.chaseWalk = false;
    if (bf === 1) {
      this.arrive = arrive3;
    } else {
      this.npcArrived();
    }
  }
  npcArrived() {
    let main = this.scene.main,
      char = this.scene.chars.get(this.arriveNpc);
    this.arriveNpc = 0;
    if (!main || !char || this.scene.target !== char) {
      return;
    }
    let bb = VALUE_75 + VALUE_25,
      bd = char.px - main.px,
      be = char.py - main.py;
    if (!(bd * bd + be * be > bb * bb)) {
      if (this.onNpcClick) {
        this.onNpcClick(char);
      } else {
        if (char.talk) {
          let bf = this.self && this.self.sex === 1 ? "Cô nương" : "Thiếu hiệp";
          b3.emit("chat", {
            channel: VALUE_03,
            id: char.id,
            name: char.name,
            text: char.talk.replace(/\{[^}/]*\/[^}]*\}/g, bf),
          });
        }
      }
    }
  }
  inView(char) {
    let scene = this.scene,
      bb = scene.r,
      width = bb && bb.width > 0 ? bb.width : 0,
      height = bb && bb.height > 0 ? bb.height : 0,
      bf = Math.ceil((width / 25 - 1) / 2) + 1,
      bg = Math.ceil((height / 25 - 1) / 2) + 1,
      bh = Math.floor((scene.camX + width / 2) / 25),
      bj = Math.floor((scene.camY + height / 2) / 25);
    return char.tx > bh - bf && char.tx < bh + bf && char.ty > bj - bg && char.ty < bj + bg;
  }
  tabSelect() {
    let scene = this.scene,
      main = scene.main;
    if (!main || this.loading) {
      return;
    }
    let tabList = this.tabList;
    for (; tabList.length > 0;) {
      let tab = tabList.shift();
      if (scene.chars.get(tab.id) === tab && !tab.dead) {
        if (this.inView(tab)) {
          this.tabClick = true;
          this.interact(tab);
        }
        return;
      }
    }
    let list = [kind, VALUE_36, kind2];
    for (let index = 0; index < list.length && tabList.length === 0; index++) {
      for (let char of scene.chars.values()) {
        if (!(
          char.kind !== list[index] ||
          char.isSelf ||
          char.dead ||
          char.noPick ||
          (char.kind === kind && this.tabSkipPlayer !== null && this.tabSkipPlayer(char))
        )) {
          if (this.inView(char)) {
            tabList.push(char);
          }
        }
      }
    }
    if (tabList.length === 0) {
      return;
    }
    let be = (left) => Math.hypot(left.px - main.px, left.py - main.py);
    tabList.sort((left, right) => be(left) - be(right));
    this.tabClick = true;
    this.interact(tabList.shift());
  }
  sendChat(channel, text) {
    text = String(text || "").trim();
    if (text) {
      this.socket.send(NUMBERS2.Chat, (writer) => writer.u8(channel).str(text));
    }
  }
  update(nowMs, b9) {
    this.nowMs = nowMs;
    this.scene.update(nowMs, b9);
    if (!this.loading) {
      this.emitPos();
    }
    this.updateScreenFx();
    if (this.autoHitAt !== 0 && nowMs >= this.autoHitAt) {
      this.autoHitAt = 0;
      let target = this.scene.target;
      if (
        target !== null &&
        target.id === this.autoHitId &&
        this.scene.chars.get(target.id) === target
      ) {
        this.hitChar(target);
      }
    }
    if (this.autoAttack && !this.scene.main?.moving) {
      this.pursueTarget();
    }
    if (this.portalPull !== null) {
      this.updatePortalPull(nowMs);
    }
    this.checkTargetRange(nowMs);
    if (this.steerWait && nowMs - this.steerStopAt >= VALUE_502) {
      this.steerWait = false;
      if (this.steerOn && !this.keyWalking && !this.autoAttack && this.canAct) {
        this.stepKeys();
      }
    }
    if (this.steerOn && this.keyWalking) {
      let bd = this.steerX * this.steerUx + this.steerY * this.steerUy;
      if (
        bd < VALUE_0_9962 &&
        nowMs - this.steerAt >= (bd < VALUE_0_866 ? VALUE_1002 : VALUE_2202)
      ) {
        this.stepKeys();
      }
    }
  }
  landHit(attackerId, targetId, char, dmg, flags, hp, bg, nowMs) {
    let scene = this.scene,
      bk = (flags & VALUE_24) !== 0;
    b3.emit("combat:hit", {
      attackerId: attackerId,
      targetId: targetId,
      dmg: dmg,
      flags: flags,
      hp: hp,
      skill: bg,
      skillId: bg,
      swung: true,
    });
    if (!char || char.dead) {
      return;
    }
    let id = this.self ? this.self.id : 0,
      bn = attackerId !== 0 && attackerId === id,
      bp = Ro(bn, char.isSelf, dmg, flags, bg);
    scene.float(char, bp.text, bp.kind, nowMs);
    if (!bk) {
      char.hp = flags & VALUE_46 ? 0 : Math.max(0, hp);
      if (bn && flags & VALUE_17 && Le(bg) !== VALUE_3 && typeof scene.shake == "function") {
        scene.shake(shake, shakePower, nowMs);
      }
      if (
        !(
          char.kind === VALUE_36 &&
          (char.mobType === MOB_TYPE_5 || char.mobType === MOB_TYPE_16)
        ) &&
        !(flags & VALUE_46) &&
        !char.moving &&
        !char.jumping &&
        char.status !== ATTACK
      ) {
        char.setStatus(INJURED, nowMs, true);
      }
    }
    if (flags & VALUE_46) {
      this.entityDied(char, attackerId, nowMs);
    }
    if (char.isSelf && this.attr) {
      this.attr.hp = char.hp;
      b3.emit("self:attr", this.attr);
    } else {
      if (scene.target === char) {
        this.emitTarget();
      }
    }
  }
  landDot(char, dmg, hp, nowMs) {
    if (!char || char.dead) {
      return;
    }
    let be = Ho(char.isSelf, dmg);
    this.scene.float(char, be.text, be.kind, nowMs);
    char.hp = Math.max(0, hp);
    if (char.isSelf && this.attr) {
      this.attr.hp = char.hp;
      b3.emit("self:attr", this.attr);
    } else {
      if (this.scene.target === char) {
        this.emitTarget();
      }
    }
  }
  layCorpse(char, x, y, nowMs) {
    let distance = Math.hypot(x * 25 - char.px, y * 25 - char.py);
    if (distance < 1) {
      char.tx = x;
      char.ty = y;
      return;
    }
    if (distance > VALUE_4 * 25) {
      char.setTile(x, y);
    } else {
      char.slideTo(x, y, VALUE_5002, nowMs);
    }
  }
  entityDied(char, killerId, nowMs) {
    if (char.dead) {
      return;
    }
    let bd = char.kind === VALUE_36;
    char.die(nowMs, bd, bd);
    b3.emit("combat:death", { targetId: char.id, killerId: killerId });
    if (this.scene.target === char) {
      this.setTarget(null);
    }
    if (char.isSelf) {
      this.route = null;
      this.autoAttack = false;
      this.pursueId = 0;
      this.keyWalking = false;
      b3.emit("self:dead", { killerId: killerId });
      if (!this.reviveUi) {
        b3.emit("notice", {
          type: 1,
          text: "Bạn đã trọng thương, sẽ hồi sinh sau giây lát",
          noi: true,
        });
      }
    }
  }
  updateScreenFx() {
    let scene = this.scene,
      settings = this.settings;
    scene.shakeEnabled = settings !== null && !settings.on("noShake");
    let blood = 0,
      attr = this.attr,
      main = scene.main;
    if (
      settings !== null &&
      !settings.on("noHeart") &&
      attr !== null &&
      main !== null &&
      !main.dead &&
      attr.maxHp > 0 &&
      attr.hp > 0
    ) {
      let bf = attr.hp / attr.maxHp;
      if (bf <= VALUE_0_25) {
        blood = (VALUE_0_25 - bf) / VALUE_0_25 + VALUE_0_2;
      }
    }
    if (blood !== scene.bloodAlpha && typeof scene.setBlood == "function") {
      scene.setBlood(blood);
    }
  }
  tip(main, text, kind, nowMs, be = 0) {
    let scene = this.scene;
    if (typeof scene.tip == "function") {
      scene.tip(main, text, kind, nowMs, be);
    } else {
      scene.float(main, text, kind, nowMs);
    }
  }
  attrTips(main, attr, attr2) {
    let nowMs = this.nowMs;
    if (attr2.atk !== attr.atk) {
      this.tip(main, Kt(CONG, attr2.atk - attr.atk), "attr", nowMs);
    }
    if (attr2.def !== attr.def) {
      this.tip(main, Kt(PHONG, attr2.def - attr.def), "attr", nowMs);
    }
    if (attr2.maxHp !== attr.maxHp) {
      this.tip(main, Kt(ir, attr2.maxHp - attr.maxHp), "maxHp", nowMs);
    }
    if (attr2.level === attr.level && attr2.exp > attr.exp) {
      this.gopKn.them(attr2.exp - attr.exp);
    }
  }
  bindTips() {
    b3.on("self:info", () => {
      this.tipMp = this.tipMpMax = this.tipPp = this.tipPpMax = this.tipZhenqi = -1;
      this.gopKn.xoa();
    });
    b3.on("skill:mp", (payload) => {
      let main = this.scene.main;
      if (main && this.tipMp >= 0) {
        if (payload.mpMax !== this.tipMpMax) {
          this.tip(main, Kt(sr, payload.mpMax - this.tipMpMax), "maxMp", this.nowMs);
        }
        if (payload.mp !== this.tipMp) {
          this.tip(main, Kt("", payload.mp - this.tipMp), "mp", this.nowMs);
        }
      }
      this.tipMp = payload.mp;
      this.tipMpMax = payload.mpMax;
    });
    b3.on("self:pp", (payload) => {
      let main = this.scene.main;
      if (main && this.tipPp >= 0) {
        if (payload.ppMax !== this.tipPpMax) {
          this.tip(main, Kt(or, payload.ppMax - this.tipPpMax), "attr", this.nowMs);
        }
        if (payload.pp !== this.tipPp) {
          this.tip(main, Kt("", payload.pp - this.tipPp), "pp", this.nowMs);
        }
      }
      this.tipPp = payload.pp;
      this.tipPpMax = payload.ppMax;
    });
    b3.on("zhenqi", (payload) => {
      let main = this.scene.main;
      if (main && this.tipZhenqi >= 0 && payload.now !== this.tipZhenqi) {
        this.tip(main, Kt(CHAN_KHI, payload.now - this.tipZhenqi), "gp", this.nowMs);
      }
      this.tipZhenqi = payload.now;
    });
  }
  debugInfo() {
    let main = this.scene.main;
    return {
      scene: {
        id: this.sceneId,
        name: this.scene.info ? this.scene.info.name : "",
        players: this.scene.counts.players,
        monsters: this.scene.counts.monsters,
        npcs: this.scene.counts.npcs,
      },
      self: main
        ? { tx: main.tx, ty: main.ty, dir: main.dir, status: main.status }
        : { tx: 0, ty: 0, dir: 0, status: "" },
    };
  }
};
export { NetworkAndWorld, VALUE_15 };
