import "./118-typing.js";
import { p as TextureAtlas2 } from "../rendering/texture-atlas.js";
import { e as Grid } from "../rendering/walk-grid.js";
import { l as ahS } from "../ui-kit/rich-text.js";
import { a as aiu } from "../core/data-fetch.js";
import {
  t as kind5,
  u as kind6,
  v as VALUE_374,
  x as VALUE_3221225472,
} from "../core/core-packets.js";
import { a as akc, e as akf } from "../ui-kit/art-cache.js";
import { Floats } from "./025-slot-view.js";
import {
  Adt,
  BLOOD_STATE_0,
  NUMBERS63,
  Sdt,
  VALUE_0_052,
  VALUE_0_4,
  VALUE_135,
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
} from "./118-typing.js";
var Ny = class {
  constructor(renderer, avatars, mapView, labels) {
    this.r = renderer;
    this.avatars = avatars;
    this.mapView = mapView;
    this.labels = labels;
    this.grid = null;
    this.info = null;
    this.chars = new Map();
    this.list = [];
    this.visible = [];
    this.main = null;
    this.camTarget = null;
    this.target = null;
    this.camX = 0;
    this.camY = 0;
    this.counts = { players: 0, monsters: 0, npcs: 0 };
    this.shadowRes = avatars.acquire("effect", "eid2483", 100);
    this.selectRes = avatars.acquire("effect", "eid2482", 50);
    this.clickRes = avatars.acquire("effect", "eid2484", 50);
    this.portalRes = avatars.acquire("effect", "eid2472", 60);
    this.portalClosedRes = avatars.acquire("effect", "eid2473", 40);
    this.portalDesc = {};
    this.movieData = null;
    this.movies = [];
    this.moviesMap = "";
    if (typeof fetch == "function") {
      aiu("data/map-movies.json")
        .then((result) => (result.ok ? result.data : null))
        .then((result) => {
          this.movieData = result || {};
        })
        .catch((error) =>
          akc.warn(
            "scene",
            "không nạp được data/map-movies.json, bản đồ không có hình trang trí:",
            error && error.message,
          ),
        );
      aiu("data/portals.json")
        .then((result) => (result.ok ? result.data : null))
        .then((result) => {
          if (result && result.desc) {
            this.portalDesc = result.desc;
          }
        })
        .catch((error) =>
          akc.warn(
            "scene",
            "không nạp được data/portals.json, cổng không có dòng cấp luyện:",
            error && error.message,
          ),
        );
    }
    this.mobTypes = new Map();
    this.pixelHitIds = new Set();
    this.scaleIds = new Map();
    this.npcScaleIds = new Map();
    this.groundAt = null;
    this.mobTalks = new Map();
    if (typeof fetch == "function") {
      aiu("data/mobs.json")
        .then((result) => (result.ok ? result.data : null))
        .then((result) => {
          if (result && result.says && result.talks) {
            for (let key of Object.keys(result.talks)) {
              this.mobTalks.set(
                Number(key),
                result.talks[key].map((item) => result.says[item]),
              );
            }
          }
          if (result && result.types) {
            for (let key of Object.keys(result.types)) {
              for (let al8 of result.types[key]) {
                this.mobTypes.set(al8, Number(key));
              }
            }
            for (let al9 of this.list) {
              if (al9.kind === VALUE_374) {
                al9.mobType = this.mobTypes.get(al9.cfgId) || 0;
              }
            }
          }
        })
        .catch((error) =>
          akc.warn(
            "scene",
            "không nạp được data/mobs.json, tên quái không có tiền tố tinh anh / BOSS:",
            error && error.message,
          ),
        );
      aiu("data/mobtalk.json")
        .then((result) => (result.ok ? result.data : null))
        .then((result) => {
          for (let [key, entry] of Object.entries(result || {})) {
            if (Array.isArray(entry) && !this.mobTalks.has(Number(key))) {
              this.mobTalks.set(Number(key), entry.map(String));
            }
          }
        })
        .catch((error) =>
          akc.warn("scene", "không nạp được data/mobtalk.json:", error && error.message),
        );
    }
    this.clickAt = 0;
    this.clickX = 0;
    this.clickY = 0;
    this.floats = new Floats(this);
    this.debug = { grid: false, path: false, aoi: false };
    this.shakeEnabled = false;
    this.shakeUntil = 0;
    this.shakePower = 0;
    this.shakeNextAt = 0;
    this.shakeY = 0;
    this.bloodAlpha = 0;
    this.bloodTex = null;
    this.bloodState = BLOOD_STATE_0;
    this.blindAlpha = 0;
    this.blindTex = null;
    this.blindState = BLOOD_STATE_0;
    if (typeof renderer.onRestored == "function") {
      renderer.onRestored(() => {
        this.bloodTex = null;
        this.bloodState = BLOOD_STATE_0;
        if (this.bloodAlpha > 0) {
          this.loadBlood();
        }
        this.blindTex = null;
        this.blindState = BLOOD_STATE_0;
        if (this.blindAlpha > 0) {
          this.loadBlind();
        }
      });
    }
    this.userHide = null;
    this.playerCap = 0;
    this.pins = new Map();
    this.fights = new Map();
    this.trimOnOpen = false;
    this.sleepers = 0;
    this.culledCount = 0;
    this.cullAt = 0;
    this.cullNow = 0;
    this.cullBusy = false;
    this.cullMask = (al5) => {
      if (al5.culled) {
        return 3;
      }
      if (this.userHide === null || this.cullBusy) {
        return 0;
      }
      this.cullBusy = true;
      try {
        return this.userHide(al5);
      } finally {
        this.cullBusy = false;
      }
    };
    this.fxLevel = 2;
    this.lite = false;
    this.hooks = {
      update: [],
      drawGround: [],
      drawChar: [],
      drawOver: [],
      drawHead: [],
      drawTop: [],
    };
  }
  get hideMask() {
    return this.culledCount > 0 ? this.cullMask : this.userHide;
  }
  set hideMask(hideMask) {
    this.userHide = hideMask;
  }
  pin(al1, al2) {
    this.pins.set(
      al1,
      al2.filter((item) => item > 0),
    );
  }
  noteFight(al1, al2) {
    if (al1 > 0) {
      this.fights.set(al1, al2);
    }
  }
  runHooks(al1, cullNow, barAt, al4, al5) {
    for (let al6 = al1.length - 1; al6 >= 0; al6--) {
      try {
        al1[al6](cullNow, barAt, al4, al5);
      } catch (error) {
        let al8 = al1[al6];
        al1.splice(al6, 1);
        akc.error(
          "scene",
          "gỡ một móc của hệ thống game vì lỗi (" + (al8.name || "không tên") + "):",
          error,
        );
        akf(error, { where: "scene:hook", hook: al8.name || "" });
      }
    }
  }
  async open(info) {
    this.clear();
    if (this.trimOnOpen) {
      this.avatars.trimIdle();
    }
    let al2 = await this.mapView.open(info.pathName);
    this.grid = new Grid(al2);
    this.info = info;
    this.eventNpcIds = [];
    for (let npc of info.npcs) {
      this.addNpc(npc);
    }
  }
  addNpc(eventNpc) {
    let textureAtlas = new TextureAtlas2(VALUE_3221225472 + eventNpc.id, kind6);
    textureAtlas.name = eventNpc.name;
    textureAtlas.title = eventNpc.nickname || "";
    textureAtlas.talk = eventNpc.talk || "";
    textureAtlas.cfgId = eventNpc.id;
    textureAtlas.setTile(eventNpc.x, eventNpc.y);
    textureAtlas.dir = eventNpc.direction & 7;
    textureAtlas.body = this.avatars.acquire("clothes", "mid" + eventNpc.model, 5);
    this.add(textureAtlas);
  }
  setEventNpcs(eventNpcs) {
    if (!this.info) {
      return;
    }
    let set = new Set(this.eventNpcIds || []);
    for (let al5 of set) {
      this.remove(VALUE_3221225472 + al5);
    }
    let npcs = this.info.npcs.filter((npc) => !set.has(npc.id)),
      eventNpcs2 = eventNpcs.filter((eventNpc) => !npcs.some((npc) => npc.id === eventNpc.id));
    this.info = { ...this.info, npcs: npcs.concat(eventNpcs2) };
    this.eventNpcIds = eventNpcs2.map((eventNpc) => eventNpc.id);
    for (let eventNpc of eventNpcs2) {
      this.addNpc(eventNpc);
    }
  }
  clear() {
    for (let al1 of this.list) {
      al1.dispose();
      if (al1.body) {
        this.avatars.release(al1.body);
      }
    }
    this.chars.clear();
    this.list.length = 0;
    this.visible.length = 0;
    this.floats.clear();
    this.shakeUntil = 0;
    this.main = null;
    this.camTarget = null;
    this.target = null;
    this.grid = null;
    this.info = null;
    this.releaseMovies();
    this.counts.players = this.counts.monsters = this.counts.npcs = 0;
    this.sleepers = this.culledCount = 0;
    this.fights.clear();
  }
  add(al1) {
    let char = this.chars.get(al1.id),
      al3 = char !== undefined && this.target === char;
    if (char) {
      this.remove(char.id);
    }
    if (al1.kind === VALUE_374) {
      al1.pixelHit = this.pixelHitIds.has(al1.cfgId);
      al1.scale = this.scaleIds.get(al1.cfgId) || 1;
    } else {
      if (al1.kind === kind6) {
        al1.scale = this.npcScaleIds.get(al1.cfgId) || 1;
        al1.pixelHit = al1.scale !== 1;
        if (al1.pixelHit && al1.body) {
          al1.body.keepAlpha = true;
        }
      }
    }
    if (
      al1.kind === kind5 &&
      !al1.isSelf &&
      !al1.body &&
      al1.sleepFile !== "" &&
      !al3 &&
      VW(this, al1, this.cullNow)
    ) {
      al1.sleeping = true;
      this.sleepers++;
      al1.culled = this.userHide === null || (this.userHide(al1) & 1) === 0;
      if (al1.culled) {
        this.culledCount++;
      }
    } else {
      if (!al1.body && al1.sleepFile !== "") {
        al1.body = this.avatars.acquire("clothes", al1.sleepFile, 20);
      }
      al1.attach(this.avatars);
    }
    if (al1.kind === VALUE_374) {
      al1.mobType = this.mobTypes.get(al1.cfgId) || 0;
    }
    this.chars.set(al1.id, al1);
    this.list.push(al1);
  }
  remove(al1) {
    let char = this.chars.get(al1);
    if (!char) {
      return;
    }
    this.chars.delete(al1);
    let index = this.list.indexOf(char);
    if (index >= 0) {
      this.list[index] = this.list[this.list.length - 1];
      this.list.pop();
    }
    char.dispose();
    if (char.body) {
      this.avatars.release(char.body);
      char.body = null;
    }
    if (this.target === char) {
      this.target = null;
    }
    if (this.camTarget === char) {
      this.camTarget = null;
    }
  }
  markClick(holdTx, holdTy, nowMs) {
    this.clickX = holdTx * 25;
    this.clickY = holdTy * 25;
    this.clickAt = nowMs > 0 ? nowMs : 1;
  }
  hideClick() {
    this.clickAt = 0;
  }
  mobSay(al1, al2, nowMs) {
    let char = this.chars.get(al1);
    if (!char || char.kind !== VALUE_374) {
      return;
    }
    let mobTalk = this.mobTalks.get(char.cfgId),
      al6 = mobTalk ? mobTalk[al2 - 1] : undefined;
    if (al6 !== undefined && al6 !== "") {
      char.say(al6, nowMs);
    }
  }
  float(main, text, kind, nowMs) {
    this.floats.add(main, text, kind, nowMs);
  }
  tip(al1, text, kind, al4, notBefore = 0) {
    this.floats.queue(al1, text, kind, al4, notBefore);
  }
  shake(shake, shakePower, nowMs) {
    return !this.shakeEnabled || nowMs < this.shakeUntil
      ? false
      : ((this.shakeUntil = nowMs + shake * 1000),
        (this.shakePower = shakePower),
        (this.shakeNextAt = 0),
        true);
  }
  setBlood(blood) {
    this.bloodAlpha = blood > 0 ? Math.min(blood, 1) : 0;
    if (this.bloodAlpha > 0 && this.bloodState === BLOOD_STATE_0) {
      this.loadBlood();
    }
  }
  setBlind(blind) {
    this.blindAlpha = blind > 0 ? Math.min(blind, 1) : 0;
    if (this.blindAlpha > 0 && this.blindState === BLOOD_STATE_0) {
      this.loadBlind();
    }
  }
  loadBlind() {
    if (typeof Image != "function") {
      this.blindState = VALUE_335;
      return;
    }
    this.blindState = VALUE_135;
    let image = new Image();
    image.onload = () => {
      try {
        this.blindTex = this.r.createTexture(image, { premultiplied: false });
        this.blindState = VALUE_234;
      } catch (error) {
        this.blindState = VALUE_335;
        akc.warn("scene", "không dựng được hình ui.blind:", error && error.message);
      }
    };
    image.onerror = () => {
      this.blindState = VALUE_335;
      akc.warn("scene", "không tải được " + src35 + ", không có lớp che khi bị mù");
    };
    image.src = src35;
  }
  loadBlood() {
    if (typeof Image != "function") {
      this.bloodState = VALUE_335;
      return;
    }
    this.bloodState = VALUE_135;
    let image = new Image();
    image.onload = () => {
      try {
        this.bloodTex = this.r.createTexture(image, { premultiplied: false });
        this.bloodState = VALUE_234;
      } catch (error) {
        this.bloodState = VALUE_335;
        akc.warn("scene", "không dựng được hình ui.blood:", error && error.message);
      }
    };
    image.onerror = () => {
      this.bloodState = VALUE_335;
      akc.warn("scene", "không tải được " + src34 + ", không có lớp phủ đỏ khi sinh lực thấp");
    };
    image.src = src34;
  }
  snapCamera() {
    let main = this.main || this.camTarget;
    if (!(!main || !this.grid)) {
      this.camX = this.clampCamX(main.px - this.r.width / 2);
      this.camY = this.clampCamY(main.py - this.r.height / 2);
    }
  }
  clampCamX(camX) {
    let al2 = Math.floor(this.grid.pixelW - this.r.width);
    return al2 <= 0 ? Math.round(al2 / 2) : Math.max(0, Math.min(al2, camX));
  }
  clampCamY(camX) {
    let al2 = Math.floor(this.grid.pixelH - this.r.height);
    return al2 <= 0 ? Math.round(al2 / 2) : Math.max(0, Math.min(al2, camX));
  }
  updateCamera(barAt) {
    let main = this.main || this.camTarget;
    if (!main || !this.grid) {
      return;
    }
    let width = this.r.width,
      height = this.r.height,
      al5 = 1 - Math.pow(1 - VALUE_0_4, barAt * VALUE_2424),
      al6 = width * VALUE_0_052,
      al7 = height * VALUE_0_052,
      camX = this.camX,
      al9 = main.px - (this.camX + width / 2);
    if (al9 > al6) {
      camX = this.camX + al9 - al6;
    } else {
      if (al9 < -al6) {
        camX = this.camX + al9 + al6;
      }
    }
    this.camX = getCamX(this.camX, this.clampCamX(camX), al5);
    camX = this.camY;
    let ala = main.py - (this.camY + height / 2);
    if (ala > al7) {
      camX = this.camY + ala - al7;
    } else {
      if (ala < -al7) {
        camX = this.camY + ala + al7;
      }
    }
    this.camY = getCamX(this.camY, this.clampCamY(camX), al5);
  }
  update(cullNow, barAt) {
    let list = this.list;
    for (let al4 = list.length - 1; al4 >= 0; al4--) {
      let al5 = list[al4];
      al5.update(cullNow, barAt);
      if (al5.removeAt > 0 && cullNow >= al5.removeAt) {
        this.remove(al5.id);
      }
    }
    this.cullNow = cullNow;
    if (cullNow >= this.cullAt) {
      this.cullAt = cullNow + VALUE_50017;
      YW(this, cullNow);
    }
    if (this.hooks.update.length > 0) {
      this.runHooks(this.hooks.update, cullNow, barAt);
    }
    this.floats.update(cullNow);
    if (this.clickAt > 0) {
      let main = this.main;
      if (main === null || main.dead || (!main.moving && !main.jumping)) {
        this.clickAt = 0;
      } else {
        if (main.path !== null && !main.jumping) {
          let path = main.path;
          this.clickX = path[path.length - 2] * 25;
          this.clickY = path[path.length - 1] * 25;
        }
      }
    }
    this.updateCamera(barAt);
  }
  draw(barAt) {
    let cullNow = this.r,
      grid = this.grid;
    if (!grid) {
      return;
    }
    let main = this.main || this.camTarget,
      _camX = main ? e7(this.camX, main.px) : Math.round(this.camX),
      _camY = main ? e7(this.camY, main.py) : Math.round(this.camY);
    if (this.shakeUntil > 0) {
      if (barAt >= this.shakeUntil) {
        this.shakeUntil = 0;
      } else {
        if (barAt >= this.shakeNextAt) {
          this.shakeY = Math.round((Math.random() - 0.5) * this.shakePower);
          this.shakeNextAt = barAt + Sdt;
        }
        _camY -= this.shakeY;
      }
    }
    let width = cullNow.width,
      height = cullNow.height;
    cullNow.setCamera(_camX, _camY);
    if (this.lite) {
      this.visible.length = 0;
      if (main) {
        this.visible.push(main);
        main.draw(cullNow, this.shadowRes.frame("stand", 0, 0), grid.isMask(main.tx, main.ty));
        main.layoutHead();
        main.drawOverhead(cullNow, this.labels, barAt, false, main.level);
      }
      return;
    }
    this.mapView.draw(_camX, _camY, width, height, barAt);
    if (this.debug.grid) {
      this.drawGridOverlay(_camX, _camY, width, height);
    }
    this.drawMovies(barAt, _camX, _camY, width, height);
    this.drawPortals(barAt);
    let visible = this.visible;
    visible.length = 0;
    let ala = _camX - VALUE_2203,
      alb = _camX + width + VALUE_2203,
      alc = _camY - VALUE_2203,
      ald = _camY + height + VALUE_2203,
      players = 0,
      monsters = 0,
      npcs = 0;
    for (let alo of this.list) {
      if (alo.kind === kind6) {
        npcs++;
      } else {
        if (alo.kind === VALUE_374) {
          monsters++;
        } else {
          players++;
        }
      }
      if (
        !(this.blindAlpha > 0 && !alo.isSelf && alo.kind !== kind6) &&
        alo.px >= ala &&
        alo.px <= alb &&
        alo.py >= alc &&
        alo.py <= ald
      ) {
        visible.push(alo);
      }
    }
    this.counts.players = players;
    this.counts.monsters = monsters;
    this.counts.npcs = npcs;
    for (let index = 1; index < visible.length; index++) {
      let alq = visible[index],
        alr = index - 1;
      for (
        ;
        alr >= 0 &&
        (visible[alr].py > alq.py || (visible[alr].py === alq.py && visible[alr].id > alq.id));
      ) {
        visible[alr + 1] = visible[alr];
        alr--;
      }
      visible[alr + 1] = alq;
    }
    let target = this.target;
    if (target && !target.dead) {
      let als = this.selectRes.status("stand");
      if (als) {
        let alu = this.selectRes.frame(
          "stand",
          0,
          Math.floor(barAt / Math.max(als.time, 16)) % als.frames,
        );
        if (alu && alu.tex) {
          cullNow.draw(
            alu.tex,
            alu.sx,
            alu.sy,
            alu.w,
            alu.h,
            Math.round(target.px) - alu.tx,
            Math.round(target.py) - alu.ty,
            alu.w,
            alu.h,
            1,
            false,
            0,
            16777215,
          );
        }
      }
    }
    if (this.clickAt > 0) {
      let alv = this.clickRes.status("stand");
      if (alv) {
        let alw = Math.max(0, Math.floor((barAt - this.clickAt) / Math.max(alv.time, 16))),
          alx = this.clickRes.frame("stand", 0, alw % alv.frames);
        if (alx && alx.tex) {
          cullNow.draw(
            alx.tex,
            alx.sx,
            alx.sy,
            alx.w,
            alx.h,
            this.clickX - alx.tx,
            this.clickY - alx.ty,
            alx.w,
            alx.h,
            1,
            false,
            0,
            16777215,
          );
        }
      }
    }
    if (this.hooks.drawGround.length > 0) {
      this.runHooks(this.hooks.drawGround, cullNow, barAt);
    }
    let hideMask = this.hideMask,
      alj = this.shadowRes.frame("stand", 0, 0),
      drawChar = this.hooks.drawChar;
    for (let index = 0; index < visible.length; index++) {
      let alz = visible[index];
      if (hideMask === null || (hideMask(alz) & 1) === 0) {
        let alA = grid.isMask(alz.tx, alz.ty);
        alz.draw(cullNow, alj, alA);
        if (drawChar.length > 0) {
          this.runHooks(drawChar, cullNow, barAt, alz, alA);
        }
      }
    }
    for (let index = 0; index < visible.length; index++) {
      visible[index].layoutHead();
    }
    if (this.hooks.drawOver.length > 0) {
      this.runHooks(this.hooks.drawOver, cullNow, barAt);
    }
    let drawHead = this.hooks.drawHead;
    for (let index = 0; index < visible.length; index++) {
      if (hideMask === null || (hideMask(visible[index]) & 2) === 0) {
        visible[index].drawOverhead(
          cullNow,
          this.labels,
          barAt,
          visible[index] === target,
          this.main ? this.main.level : 0,
        );
      }
      if (drawHead.length > 0) {
        this.runHooks(drawHead, cullNow, barAt, visible[index]);
      }
    }
    if (this.debug.path) {
      this.drawPathOverlay();
    }
    if (this.debug.aoi) {
      this.drawAoiOverlay(_camX, _camY, width, height);
    }
    this.floats.draw(cullNow, this.labels, barAt);
    if (this.hooks.drawTop.length > 0) {
      this.runHooks(this.hooks.drawTop, cullNow, barAt);
    }
    let blindTex = this.blindTex;
    if (this.blindAlpha > 0 && blindTex !== null) {
      cullNow.draw(
        blindTex,
        0,
        0,
        blindTex.width,
        blindTex.height,
        _camX,
        _camY,
        width,
        height,
        this.blindAlpha,
        false,
        0,
        16777215,
      );
    }
    let bloodTex = this.bloodTex;
    if (this.bloodAlpha > 0 && bloodTex !== null) {
      cullNow.draw(
        bloodTex,
        0,
        0,
        bloodTex.width,
        bloodTex.height,
        _camX,
        _camY,
        width,
        height,
        this.bloodAlpha,
        false,
        0,
        16777215,
      );
    }
  }
  drawMovies(barAt, _camX, _camY, width, height) {
    let moviesMap = this.info ? this.info.pathName : "";
    if (this.moviesMap !== moviesMap && this.movieData) {
      this.releaseMovies();
      this.moviesMap = moviesMap;
      for (let [x, y, third] of this.movieData[moviesMap] || []) {
        this.movies.push({ x: x, y: y, res: this.avatars.acquire("effect", "eid" + third, 30) });
      }
    }
    let al7 = this.r;
    for (let movy of this.movies) {
      if (
        movy.x < _camX - VALUE_5122 ||
        movy.x > _camX + width + VALUE_5122 ||
        movy.y < _camY - VALUE_5122 ||
        movy.y > _camY + height + VALUE_5122
      ) {
        continue;
      }
      let alc = this.portalFrame(movy.res, barAt);
      if (alc && alc.tex) {
        al7.draw(
          alc.tex,
          alc.sx,
          alc.sy,
          alc.w,
          alc.h,
          movy.x - alc.tx,
          movy.y - alc.ty,
          alc.w,
          alc.h,
          1,
          false,
          0,
          16777215,
        );
      }
    }
  }
  releaseMovies() {
    for (let movy of this.movies) {
      this.avatars.release(movy.res);
    }
    this.movies.length = 0;
    this.moviesMap = "";
  }
  drawPortals(barAt) {
    if (!this.info) {
      return;
    }
    let al2 = this.r,
      al3 = this.portalFrame(this.portalRes, barAt),
      al4 = null;
    for (let tran of this.info.trans) {
      let al6 = al3;
      if (tran.closed) {
        if (al4 === null) {
          al4 = this.portalFrame(this.portalClosedRes, barAt) || al3;
        }
        al6 = al4;
      }
      let al7 = tran.x * 25,
        al8 = tran.y * 25,
        al9 = al8 - 92;
      if (al6 && al6.tex) {
        al2.draw(
          al6.tex,
          al6.sx,
          al6.sy,
          al6.w,
          al6.h,
          al7 - al6.tx,
          al8 - al6.ty,
          al6.w,
          al6.h,
          1,
          false,
          0,
          16777215,
        );
        al9 = al8 - al6.ty - 18;
      }
      let label = this.labels.get(tran.targetName, Adt);
      if (label) {
        al2.draw(
          label.tex,
          label.sx,
          label.sy,
          label.w,
          label.h,
          al7 - (label.w >> 1),
          al9,
          label.w,
          label.h,
          1,
          false,
          0,
          16777215,
        );
      }
      let alb = this.portalDesc[tran.target];
      if (alb) {
        let label = this.labels.get(alb, ahS);
        if (label) {
          al2.draw(
            label.tex,
            label.sx,
            label.sy,
            label.w,
            label.h,
            al7 - (label.w >> 1),
            al9 - 17,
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
  portalFrame(al1, barAt) {
    let al3 = al1.status("stand");
    return al3
      ? al1.frame("stand", 0, Math.floor(barAt / Math.max(al3.time, 16)) % al3.frames)
      : null;
  }
  whiteTex() {
    if (!this.white) {
      this.white = this.r.createTexture(
        { width: 1, height: 1, data: new Uint8Array([255, 255, 255, 255]) },
        { smooth: false },
      );
    }
    return this.white;
  }
  drawGridOverlay(_camX, _camY, width, height) {
    let al5 = this.r,
      grid = this.grid,
      al7 = Math.max(0, Math.floor(_camX / 25)),
      al8 = Math.max(0, Math.floor(_camY / 25)),
      al9 = Math.min(grid.w - 1, Math.floor((_camX + width) / 25)),
      ala = Math.min(grid.h - 1, Math.floor((_camY + height) / 25));
    for (let alb = al8; alb <= ala; alb++) {
      for (let alc = al7; alc <= al9; alc++) {
        let cell = grid.cells[alb * grid.w + alc];
        if (cell & 1) {
          al5.fillRect(alc * 25 + 1, alb * 25 + 1, 23, 23, 16719904, 0.28);
        } else {
          if (cell & 4) {
            al5.fillRect(alc * 25 + 1, alb * 25 + 1, 23, 23, 2130175, 0.28);
          }
        }
      }
    }
  }
  drawPathOverlay() {
    let al1 = this.r;
    for (let al2 of this.visible) {
      if (!al2.path) {
        continue;
      }
      let value0 = al2.isSelf ? 4259712 : 16764992;
      for (let al4 = al2.pi; al4 * 2 < al2.path.length; al4++) {
        al1.fillRect(al2.path[al4 * 2] * 25 - 3, al2.path[al4 * 2 + 1] * 25 - 3, 6, 6, value0, 0.9);
      }
    }
  }
  drawAoiOverlay(_camX, barY, width, height) {
    let al5 = this.r,
      al6 = 600;
    for (let _camX2 = Math.ceil(_camX / al6) * al6; _camX2 < _camX + width; _camX2 += al6) {
      al5.fillRect(_camX2, barY, 2, height, 16728319, 0.6);
    }
    for (let barY2 = Math.ceil(barY / al6) * al6; barY2 < barY + height; barY2 += al6) {
      al5.fillRect(_camX, barY2, width, 2, 16728319, 0.6);
    }
  }
  pickPortal(skillId, targetId) {
    if (!this.info || !this.info.trans) {
      return null;
    }
    let al3 = this.portalRes.frame("stand", 0, 0),
      al4 = al3 ? al3.tx : NUMBERS63.tx,
      al5 = al3 ? al3.ty : NUMBERS63.ty,
      w = al3 ? al3.w : NUMBERS63.w,
      h = al3 ? al3.h : NUMBERS63.h;
    for (let tran of this.info.trans) {
      let al9 = tran.x * 25 - al4,
        ala = tran.y * 25 - al5;
      if (skillId >= al9 && skillId < al9 + w && targetId >= ala && targetId < ala + h) {
        return tran;
      }
    }
    return null;
  }
  pick(skillId, targetId) {
    let al3 = null;
    for (let al4 = this.visible.length - 1; al4 >= 0; al4--) {
      let al5 = this.visible[al4];
      if (
        !al5.isSelf &&
        !al5.dead &&
        !al5.noPick &&
        (this.hideMask === null || (this.hideMask(al5) & 1) === 0) &&
        al5.hit(skillId, targetId)
      ) {
        if (al5.kind !== kind6 || al5.scale === 1) {
          return al5;
        }
        al3 = al3 || al5;
      }
    }
    return this.yieldsGround(al3, skillId, targetId) ? null : al3;
  }
  yieldsGround(al1, skillId, targetId) {
    return (
      al1 !== null &&
      al1.kind === kind6 &&
      al1.scale !== 1 &&
      this.groundAt !== null &&
      this.groundAt(skillId, targetId)
    );
  }
};
export { Ny };
