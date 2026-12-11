import "./055-get-area.js";
import {
  A as readRecord39,
  B as readRecord40,
  N as HostView,
  h as Data,
  n as TipView2,
  o as AlertRichView,
  p as LABELS66,
  q as readRecord41,
  r as readRecord42,
  s as readRecord43,
  t as readRecord44,
  u as readRecord45,
  v as readRecord46,
  w as readRecord47,
  x as readRecord48,
  y as readRecord49,
  z as readRecord50,
} from "../equipment/weapon-systems.js";
import { a as a97 } from "../core/feature-registry.js";
import { c as PACKET70 } from "../character/skill-tree.js";
import { a as ah1 } from "../chat/chat-box.js";
import { a as ah8 } from "../core/gm-tools.js";
import { b as aiv } from "../core/data-fetch.js";
import { I as aiH, c as PACKET81 } from "../core/core-packets.js";
import { a as akc } from "../ui-kit/art-cache.js";
import { Effects, al } from "./005-effects.js";
import { LF, buildHost2 } from "./057-build-gray.js";
var EID24753 = "eid2475";
var shake2 = 0.5;
var shakePower2 = 70;
a97({
  name: "levelup",
  init(al1) {
    let { scene, game, socket } = al1;
    if (!scene || !al1.avatars) {
      return;
    }
    let effects = new Effects(scene, al1.avatars);
    socket.on(PACKET81.ShakeScene, (reader) => {
      let al7 = reader.u32();
      if (reader.bad) {
        return;
      }
      let char = scene.chars.get(al7);
      if (char) {
        effects.attach(EID24753, char, game.nowMs);
        if (char.isSelf) {
          scene.shake(shake2, shakePower2, game.nowMs);
        }
      }
    });
    scene.hooks.update.push((al6, al7) => effects.update(al6, al7));
    scene.hooks.drawOver.push((al6) => effects.draw(al6));
  },
});
var KIND_22 = 2;
var KIND_33 = 3;
var VALUE_1202 = 120;
var VALUE_106 = 10;
var VALUE_1_43 = 1.4;
var ztt = Math.PI / 2;
var VALUE_244 = 24;
var VALUE_245 = 24;
var onLost6 = 30;
var VALUE_30009 = 3000;
var STAND6 = "stand";
var XEM_AM_KHI_CUA_TA = "Xem ám khí của ta";
var VALUE_57001 = 57001;
var VALUE_57099 = 57099;
var Bb = class {
  constructor(scene, avatars, data, now, al5, al6) {
    this.scene = scene;
    this.avatars = avatars;
    this.data = data;
    this.now = now;
    this.fx = new Effects(scene, avatars, al5, al6);
    this.shots = [];
    for (let index = 0; index < VALUE_244; index++) {
      this.shots.push({
        active: false,
        res: null,
        x: 0,
        y: 0,
        tx: 0,
        ty: 0,
        rad: 0,
        hitFile: "",
        gx: 0,
        gy: 0,
        gOn: false,
        ghost: false,
      });
    }
    this.next = 0;
    this.live = 0;
    this.spots = [];
    for (let index = 0; index < VALUE_245; index++) {
      this.spots.push({
        active: false,
        res: null,
        x: 0,
        y: 0,
        bornAt: 0,
        startAt: 0,
        time: 0,
        frames: 0,
        frame: 0,
      });
    }
    this.spotNext = 0;
    this.spotLive = 0;
  }
  hidden(al1) {
    let hidden = this.data().hiddenById.get(al1.level),
      char = this.scene.chars.get(al1.owner);
    if (!hidden || !char || this.scene.fxLevel === 0) {
      return;
    }
    let al4 = hidden.fx || [0, 0, 0],
      now = this.now();
    if (typeof this.scene.float == "function") {
      this.scene.float(char, XEM_AM_KHI_CUA_TA, "lookAnqi", now);
    }
    if (al4[0] > 0) {
      this.fx.attach("eid" + al4[0], char, now);
    }
    for (let target of al1.targets) {
      let char2 = this.scene.chars.get(target);
      if (char2) {
        if (al4[1] > 0) {
          this.fx.fly("eid" + al4[1], char, char2, al4[2] > 0 ? "eid" + al4[2] : "");
        } else {
          if (al4[2] > 0) {
            this.fx.attach("eid" + al4[2], char2, now);
          }
        }
      }
    }
  }
  bow(al1) {
    let bowSkill = this.data().bowSkillById.get(al1.skill),
      char = this.scene.chars.get(al1.owner);
    if (!bowSkill || !char || this.scene.fxLevel === 0) {
      return;
    }
    let al4 = bowSkill.fx || [0, 0, 0],
      now = this.now();
    if (typeof this.scene.float == "function") {
      this.scene.float(char, bowSkill.name, "lookBow", now);
    }
    if (al4[0] > 0) {
      this.fx.attach("eid" + al4[0], char, now);
    }
    let hitFile = al4[2] > 0 ? "eid" + al4[2] : "";
    if (al1.kind === KIND_33) {
      let char2 = this.scene.chars.get(al1.target);
      if (!char2) {
        return;
      }
      char.face(char2.tx, char2.ty);
      if (al4[1] > 0) {
        this.fx.fly("eid" + al4[1], char, char2, "");
      }
      return;
    }
    char.face(al1.x, al1.y);
    if (al4[1] <= 0) {
      return;
    }
    let al7 = al1.x * 25,
      al8 = al1.y * 25;
    if (al1.kind === KIND_22) {
      this.shoot("eid" + al4[1], char, al7, al8, hitFile);
      return;
    }
    let al9 = al7 - char.px,
      ala = al8 - char.py;
    for (let index = 0; index < VALUE_106; index++) {
      let ald = ((-VALUE_1202 / 2 + (VALUE_1202 / (VALUE_106 - 1)) * index) * Math.PI) / 180,
        cosine = Math.cos(ald),
        sine = Math.sin(ald);
      this.shoot(
        "eid" + al4[1],
        char,
        char.px + cosine * al9 - sine * ala,
        char.py + cosine * ala + sine * al9,
        hitFile,
      );
    }
  }
  hit(skillId, targetId) {
    if (skillId < VALUE_57001 || skillId > VALUE_57099 || this.scene.fxLevel === 0) {
      return;
    }
    let bowSkill = this.data().bowSkillById.get(skillId),
      char = this.scene.chars.get(targetId),
      al5 = bowSkill && bowSkill.fx ? bowSkill.fx[2] : 0;
    if (char && al5 > 0) {
      this.fx.attach("eid" + al5, char, this.now());
    }
  }
  shoot(pickBag, char, al3, al4, hitFile = "") {
    let shot = null;
    for (let index = 0; index < VALUE_244; index++) {
      let shot2 = this.shots[(this.next + index) % VALUE_244];
      if (!shot2.active) {
        shot = shot2;
        this.next = (this.next + index + 1) % VALUE_244;
        break;
      }
    }
    if (shot === null) {
      shot = this.shots[this.next];
      this.next = (this.next + 1) % VALUE_244;
      this.end(shot);
    }
    shot.active = true;
    shot.res = this.avatars.acquire("effect", pickBag, onLost6);
    shot.x = char.px;
    shot.y = char.py;
    shot.tx = al3;
    shot.ty = al4;
    shot.rad = Math.atan2(al4 - char.py, al3 - char.px) - ztt;
    shot.hitFile = hitFile;
    shot.gOn = false;
    shot.ghost = this.fx.canGhost(char.id);
    this.live++;
  }
  end(al1) {
    if (al1.active) {
      al1.active = false;
      this.live--;
      this.avatars.release(al1.res);
      al1.res = null;
    }
  }
  spot(e0File, x, y, bornAt) {
    let spot = null;
    for (let index = 0; index < VALUE_245; index++) {
      let spot2 = this.spots[(this.spotNext + index) % VALUE_245];
      if (!spot2.active) {
        spot = spot2;
        this.spotNext = (this.spotNext + index + 1) % VALUE_245;
        break;
      }
    }
    if (spot === null) {
      spot = this.spots[this.spotNext];
      this.spotNext = (this.spotNext + 1) % VALUE_245;
      this.endSpot(spot);
    }
    spot.active = true;
    spot.res = this.avatars.acquire("effect", e0File, onLost6);
    spot.x = x;
    spot.y = y;
    spot.bornAt = bornAt;
    spot.startAt = 0;
    spot.frame = 0;
    this.spotLive++;
  }
  endSpot(spot) {
    if (spot.active) {
      spot.active = false;
      this.spotLive--;
      this.avatars.release(spot.res);
      spot.res = null;
    }
  }
  update(startAt, al2) {
    this.fx.update(startAt, al2);
    if (this.live > 0) {
      let ghosts = this.fx.ghosts;
      if (this.fx.live === 0) {
        ghosts.begin(startAt, this.live);
      }
      let al4 = (al2 * 1000) / VALUE_1_43;
      for (let index = 0; index < VALUE_244; index++) {
        let shot = this.shots[index];
        if (!shot.active) {
          continue;
        }
        let al7 = shot.tx - shot.x,
          al8 = shot.ty - shot.y,
          distance = Math.hypot(al7, al8);
        if (distance <= al4) {
          let hitFile = shot.hitFile;
          this.end(shot);
          if (hitFile) {
            this.spot(hitFile, shot.tx, shot.ty, startAt);
          }
          continue;
        }
        shot.x += (al7 / distance) * al4;
        shot.y += (al8 / distance) * al4;
        ghosts.follow(shot, shot.res.frame(STAND6, 0, 0), shot.x, shot.y, shot.rad);
      }
    }
    if (this.spotLive > 0) {
      for (let index = 0; index < VALUE_245; index++) {
        let spot = this.spots[index];
        if (!spot.active) {
          continue;
        }
        if (spot.startAt === 0) {
          let res = spot.res;
          if (res.failed || startAt - spot.bornAt > VALUE_30009) {
            this.endSpot(spot);
            continue;
          }
          if (!res.ready) {
            continue;
          }
          let alf = res.status(STAND6);
          if (!alf || alf.frames <= 0) {
            this.endSpot(spot);
            continue;
          }
          spot.time = Math.max(alf.time, 16);
          spot.frames = alf.frames;
          spot.startAt = startAt;
        }
        let frame = Math.floor((startAt - spot.startAt) / spot.time);
        if (frame >= spot.frames) {
          this.endSpot(spot);
          continue;
        }
        spot.frame = frame;
      }
    }
  }
  draw(al1) {
    this.fx.draw(al1);
    if (this.spotLive > 0) {
      for (let index = 0; index < VALUE_245; index++) {
        let spot = this.spots[index];
        if (!spot.active || spot.startAt === 0) {
          continue;
        }
        let al4 = spot.res.frame(STAND6, 0, spot.frame);
        if (al4 && al4.tex) {
          al1.draw(
            al4.tex,
            al4.sx,
            al4.sy,
            al4.w,
            al4.h,
            Math.round(spot.x) - al4.tx,
            Math.round(spot.y) - al4.ty,
            al4.w,
            al4.h,
            1,
            false,
            0,
            16777215,
          );
        }
      }
    }
    if (this.live !== 0) {
      for (let index = 0; index < VALUE_244; index++) {
        let shot = this.shots[index];
        if (!shot.active) {
          continue;
        }
        let al7 = shot.res.frame(STAND6, 0, 0);
        if (al7 && al7.tex) {
          al1.drawRotated(
            al7.tex,
            al7.sx,
            al7.sy,
            al7.w,
            al7.h,
            Math.round(shot.x),
            Math.round(shot.y),
            al7.tx,
            al7.ty,
            shot.rad,
            1,
            0,
            16777215,
          );
        }
      }
    }
  }
  clear() {
    this.fx.clear();
    for (let index = 0; index < VALUE_244; index++) {
      this.end(this.shots[index]);
    }
    for (let index = 0; index < VALUE_245; index++) {
      this.endSpot(this.spots[index]);
    }
  }
};
var LABELS26 = [
  "",
  "Thanh Long Chiến Văn",
  "Chu Tước Chiến Văn",
  "Bạch Hổ Chiến Văn",
  "Huyền Vũ Chiến Văn",
];
var KHANG_CUNG = "Kháng Cung";
var CHIEN_HON = "Chiến hồn";
var KHANG_ROT_NGUA = "Kháng rớt ngựa";
var THAN_LONG_KHANG = "Thần Long Kháng";
var LABELS27 = { kind: "", text: "" };
function _F(al1, al2, data) {
  if (al1 === 1) {
    let al4 = LABELS26[al2];
    return al4 ? ((LABELS27.kind = "chienVan"), (LABELS27.text = "[" + al4 + "]"), LABELS27) : null;
  }
  if (al1 === 2) {
    let bowSkill = data ? data.bowSkillById.get(al2) || data.xiaoSkillById.get(al2) : null,
      CHIEN_HON2 = al2 === 2064 ? CHIEN_HON : bowSkill && bowSkill.name;
    LABELS27.kind = "anqiMiss";
    LABELS27.text = CHIEN_HON2 ? KHANG_CUNG + "\x20(" + CHIEN_HON2 + ")" : KHANG_CUNG;
    return LABELS27;
  }
  return al1 === 4
    ? ((LABELS27.kind = "chienVan"), (LABELS27.text = "[" + THAN_LONG_KHANG + "]"), LABELS27)
    : al1 === 3
      ? ((LABELS27.kind = "anqiMiss"), (LABELS27.text = KHANG_ROT_NGUA), LABELS27)
      : null;
}
var Db = class {
  constructor(socket, bus) {
    this.socket = socket;
    this.bus = bus;
    this.hidden = null;
    this.bow = null;
    this.xiao = null;
    this.bag = new Map();
    this.liveCount = null;
    this.attr = { level: 0, atk: 0, copper: 0 };
    this.features = { anqi: true, bow: true, xiao: true };
    this.zhenqi = -1;
    this.listeners = [];
    let al3 = (al4, readRecord, al6) => {
      socket.on(al4, (al7) => {
        let record = readRecord(al7);
        if (!al7.bad) {
          al6(record);
        }
      });
    };
    al3(781, readRecord41, (hidden) => {
      this.hidden = hidden;
      this.emit("hidden", hidden);
    });
    al3(782, readRecord42, (al4) => {
      this.applyUse("hidden", this.hidden, al4, 2);
      this.emit("hiddenResult", al4);
    });
    al3(783, readRecord43, (al4) => this.emit("hiddenView", al4));
    al3(792, readRecord49, (al4) => this.emit("hiddenFire", al4));
    al3(793, readRecord50, (al4) => this.emit("bowFire", al4));
    al3(785, readRecord44, (bow) => {
      this.bow = bow;
      this.emit("bow", bow);
    });
    al3(786, readRecord45, (al4) => {
      this.applyUse("bow", this.bow, al4, 3);
      this.emit("bowResult", al4);
    });
    al3(787, readRecord46, (al4) => this.emit("bowView", al4));
    al3(789, readRecord47, (xiao) => {
      this.xiao = xiao;
      this.emit("xiao", xiao);
    });
    al3(790, readRecord45, (al4) => {
      this.applyUse("xiao", this.xiao, al4, 4);
      this.emit("xiaoResult", al4);
    });
    al3(791, readRecord48, (al4) => this.emit("xiaoView", al4));
    al3(794, readRecord40, (bag) => {
      this.bag = bag;
      this.emit("bag", bag);
    });
    al3(795, readRecord39, (features) => {
      this.features = features;
      this.emit("features", features);
    });
    bus.on("self:attr", (payload) => {
      let attr = {
          level: payload.level,
          atk: payload.atk,
          copper: typeof payload.copper == "number" ? payload.copper : this.attr.copper,
        },
        al6 =
          attr.level !== this.attr.level ||
          attr.atk !== this.attr.atk ||
          attr.copper !== this.attr.copper;
      this.attr = attr;
      if (al6) {
        this.emit("attr", attr);
      }
    });
    bus.on("zhenqi", (payload) => {
      let zhenqi = payload && typeof payload.now == "number" ? payload.now : -1;
      if (zhenqi !== this.zhenqi) {
        this.zhenqi = zhenqi;
        this.emit("attr", this.attr);
      }
    });
    bus.on("self:info", () => this.reset());
  }
  reset() {
    this.hidden = null;
    this.bow = null;
    this.xiao = null;
    this.bag = new Map();
    this.attr = { level: 0, atk: 0, copper: 0 };
    this.zhenqi = -1;
    this.emit("reset", null);
  }
  applyUse(al1, al2, al3, al4) {
    if (al2 && al3.op === al4 && al3.status === 1) {
      al2.use = al3.value === 1;
      this.emit(al1, al2);
    }
  }
  onChange(al1) {
    this.listeners.push(al1);
  }
  emit(al1, al2) {
    for (let listener of this.listeners) {
      listener(al1, al2);
    }
  }
  count(al1) {
    let al2 = this.liveCount ? this.liveCount(al1) : -1;
    return al2 >= 0 ? al2 : this.bag.get(al1) || 0;
  }
  requestHidden() {
    this.socket.send(780, (writer) => writer.u8(1));
  }
  hiddenUse(al1) {
    this.socket.send(780, (writer) => writer.u8(2).u8(al1 ? 1 : 0));
  }
  hiddenTrain(al1) {
    this.socket.send(780, (writer) => writer.u8(3).u8(al1));
  }
  hiddenUpgrade() {
    this.socket.send(780, (writer) => writer.u8(4).u8(0));
  }
  hiddenAttr() {
    this.socket.send(780, (writer) => writer.u8(5));
  }
  hiddenUnseal() {
    this.socket.send(780, (writer) => writer.u8(6));
  }
  hiddenGrant() {
    this.socket.send(780, (writer) => writer.u8(100));
  }
  viewHidden(al1) {
    this.socket.send(780, (writer) => writer.u8(7).i32(al1));
  }
  requestBow() {
    this.socket.send(784, (writer) => writer.u8(1));
  }
  bowUpgrade(al1) {
    this.socket.send(784, (writer) => writer.u8(2).u8(al1));
  }
  bowUse(al1) {
    this.socket.send(784, (writer) => writer.u8(3).u8(al1 ? 1 : 0));
  }
  bowInstall(picking, id) {
    this.socket.send(784, (writer) => writer.u8(4).u8(picking).i32(id));
  }
  bowUninstall(picking) {
    this.socket.send(784, (writer) => writer.u8(5).u8(picking));
  }
  bowLearn(id) {
    this.socket.send(784, (writer) => writer.u8(6).i32(id));
  }
  bowGrant() {
    this.socket.send(784, (writer) => writer.u8(100));
  }
  viewBow(al1) {
    this.socket.send(784, (writer) => writer.u8(7).i32(al1));
  }
  requestXiao() {
    this.socket.send(788, (writer) => writer.u8(1));
  }
  xiaoTrain(al1) {
    this.socket.send(788, (writer) => writer.u8(2).i32(al1));
  }
  xiaoUpgrade() {
    this.socket.send(788, (writer) => writer.u8(3).u8(0));
  }
  xiaoUse(al1) {
    this.socket.send(788, (writer) => writer.u8(4).u8(al1 ? 1 : 0));
  }
  show(al1) {
    this.socket.send(788, (writer) => writer.u8(5).u8(al1));
  }
  viewXiao(al1) {
    this.socket.send(788, (writer) => writer.u8(6).i32(al1));
  }
};
var DATA_WEAPON_JSON = "data/weapon.json";
Object.assign(aiH, LABELS66);
a97({
  name: "weapon",
  init(al1) {
    al1.addStyle("css/weapon.css");
    let { socket, bus } = al1,
      store = new Db(socket, bus),
      env = {
        ui: al1.ui,
        store: store,
        data: new Data(null),
        tip: new TipView2(al1.ui),
        confirm: new AlertRichView(al1.ui),
        notice: (text, type = 0) => bus.emit("notice", { type: type, text: text }),
        get gm() {
          return ah8();
        },
        items: () => al1.game.items,
        skills: () => al1.game.skillBar,
      },
      win = new HostView(env, { openChar: () => bus.emit("attr:open") });
    store.onChange((alb, alc) => win.onStore(alb, alc));
    store.onChange((alb, alc) => {
      if (alb === "hidden") {
        bus.emit("hidden:info", alc);
      }
    });
    let items = al1.game.items;
    if (items && items.store && typeof items.store.countOf == "function") {
      store.liveCount = (alb) => items.store.countOf(alb);
      if (typeof items.onChange == "function") {
        items.onChange((alb) => {
          if (alb === "bag") {
            win.onStore("bag", store.bag);
          }
        });
      }
    }
    buildHost2(env, store);
    if (al1.scene && al1.avatars) {
      let alb = new Bb(
        al1.scene,
        al1.avatars,
        () => env.data,
        () => al1.game.nowMs,
        () => (al1.game.jump && al1.game.jump.trail ? al1.game.jump.trail : null),
        al(al1.game),
      );
      store.onChange((alc, ald) => {
        if (alc === "hiddenFire") {
          alb.hidden(ald);
        } else {
          if (alc === "bowFire") {
            alb.bow(ald);
          }
        }
      });
      bus.on("combat:hit", (payload) => alb.hit(payload.skillId, payload.targetId));
      al1.scene.hooks.update.push((alc, ald) => alb.update(alc, ald));
      al1.scene.hooks.drawOver.push((alc) => alb.draw(alc));
      bus.on("scene:enter", () => alb.clear());
    }
    if (al1.scene) {
      let scene = al1.scene;
      socket.on(PACKET70.Proc, (reader) => {
        let char = scene.chars.get(reader.u32()),
          alf = reader.u8(),
          alg = reader.i32(),
          alh = !reader.bad && char ? _F(alf, alg, env.data) : null;
        if (alh) {
          scene.float(char, alh.text, alh.kind, al1.game.nowMs);
        }
      });
    }
    aiv(DATA_WEAPON_JSON)
      .then((result) => {
        env.data = new Data(result);
        win.render();
      })
      .catch((error) => {
        akc.warn(
          "weapon",
          "không nạp được " + DATA_WEAPON_JSON + ", thẻ Binh khí để trống: " + error.message,
        );
      });
    ah1()
      .then(() => win.render())
      .catch(() => {});
    bus.on("gm:tools", () => win.render());
    let id = 0,
      record = null,
      ala = (id2) => {
        let bow = store.bow;
        if (!bow) {
          id = id2;
          store.requestBow();
          return;
        }
        store.bowInstall(LF(bow.slots, id2), id2);
      };
    store.onChange((ald, ale) => {
      if (ald === "bow" && record !== null) {
        let alf = record;
        record = null;
        if (Date.now() - alf.at <= 5000) {
          win.pages.bow.useBook(alf.id);
        }
      }
      if (ald === "bow" && id > 0) {
        let id2 = id;
        id = 0;
        store.bowInstall(LF(ale.slots, id2), id2);
      } else {
        if (ald === "reset") {
          id = 0;
          record = null;
        }
      }
    });
    bus.on("item:use", (payload) => {
      if (!(
        !payload ||
        payload.handled ||
        !payload.inst ||
        !env.data.bowSkillById.has(payload.inst.id)
      )) {
        if (store.bow) {
          if (win.pages.bow.useBook(payload.inst.id)) {
            payload.handled = true;
          }
        } else {
          record = { id: payload.inst.id, at: Date.now() };
          store.requestBow();
          payload.handled = true;
        }
      }
    });
    bus.on("item:menu", (payload) => {
      if (
        payload &&
        payload.def &&
        env.data.arrows &&
        env.data.arrows.has(payload.def.id) &&
        Array.isArray(payload.entries)
      ) {
        payload.entries.push({
          key: "USE",
          label: "",
          replace: true,
          action: () => ala(payload.def.id),
        });
      }
    });
    bus.on("weapon:m-noi", (payload) =>
      Object.assign(payload, { win: win, store: store, env: env }),
    );
    bus.on("weapon:open", (payload) => {
      if (al1.game.self !== null) {
        win.open(payload && payload.page);
      }
    });
    bus.on("attr:open", () => win.setTab(false));
    bus.on("net:state", ({ state }) => {
      if (state === "closed") {
        setTimeout(() => win.sync(), 0);
      }
    });
    al1.onKey("Escape", () => win.escape());
    al1.onKey("KeyC", () => setTimeout(() => win.sync(), 0));
  },
});
