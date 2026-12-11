import "./012-sfx.js";
import { b as aiv } from "../core/data-fetch.js";
import { e as kind4 } from "../core/core-packets.js";
import { a as akc, p as akk } from "../ui-kit/art-cache.js";
import { A as getHref, x as getSrc8 } from "../core/environment.js";
import { g as akW } from "../core/resource-decryption.js";
import {
  AUDIO,
  DATA_SOUND,
  Jg,
  PACKET2,
  T5,
  VALUE_0_25,
  getSceneMusic,
  k5,
} from "./011-emit-notice.js";
import { Combat, Sfx, VALUE_04, VALUE_14, gf, s0, t0 } from "./012-sfx.js";
import { w1 } from "./014-build-btn.js";
var ERRORS_5 = 5;
var o0 = class {
  constructor({ engine, bus, scene, game }) {
    this.engine = engine;
    this.bus = bus;
    this.scene = scene;
    this.game = game;
    this.combat = new Combat();
    this.inScene = false;
    this.sceneMusic = 0;
    this.override = -1;
    this.offline = false;
    this.errors = 0;
    this.badIds = new Set();
    this.tick = () => {
      if (!(this.errors >= ERRORS_5)) {
        try {
          this.updateLoops();
        } catch (error) {
          this.fault("cập nhật âm lặp", error);
        }
      }
    };
  }
  start() {
    let al1 = (al2, al3) =>
      this.bus.on(al2, (al4) => {
        if (!(this.errors >= ERRORS_5)) {
          try {
            al3.call(this, al4);
          } catch (error) {
            this.fault(al2, error);
          }
        }
      });
    al1("scene:enter", this.onSceneEnter);
    al1("combat:swing", this.onSwing);
    al1("combat:hit", this.onHit);
    al1("combat:death", this.onDeath);
    al1("skill:cast", this.onSkillCast);
    al1("audio:play", this.onPlayRequest);
    al1("audio:music", this.onMusicRequest);
    al1("net:state", this.onNetState);
    al1("kick", this.onKick);
    this.scene.hooks.update.push(this.tick);
    this.engine.warmIds = [
      this.combat.defaultAttackSound,
      PACKET2.MAINCHAR_INJURED_0,
      PACKET2.MAINCHAR_INJURED_1,
      PACKET2.MAINCHAR_ATTACK_STRONG_0,
      PACKET2.MAINCHAR_ATTACK_STRONG_1,
      PACKET2.MAINCHAR_WALK,
      PACKET2.UI_OPEN,
      PACKET2.UI_CLOSE,
    ];
    this.applyMusic();
  }
  fault(al1, error) {
    this.errors++;
    if (this.errors === 1 || this.errors === ERRORS_5) {
      let al3 = this.errors === ERRORS_5 ? " (quá nhiều lỗi, ngừng xử lý sự kiện âm thanh)" : "";
      akc.warn("audio", "lỗi khi xử lý " + al1 + al3 + ":", error);
    }
    if (this.errors >= ERRORS_5) {
      this.engine.setLoop(VALUE_04, 0);
      this.engine.setLoop(VALUE_14, 0);
    }
  }
  async loadData(dataAudioJson) {
    try {
      let al2 = this.combat.load(await aiv(dataAudioJson));
      for (let al3 of al2) {
        this.engine.sfx.quiet.add(al3);
      }
      if (this.engine.warmIds.length > 0) {
        this.engine.warmIds[0] = this.combat.defaultAttackSound;
      }
    } catch (error) {
      akc.warn(
        "audio",
        "không nạp được bảng âm thanh của quái " +
          dataAudioJson +
          ", dùng âm mặc định: " +
          (error && error.message),
      );
    }
  }
  applyMusic() {
    let sceneMusic = this.inScene ? this.sceneMusic : 3319;
    this.engine.setMusic(this.override >= 0 ? this.override : sceneMusic);
  }
  onSceneEnter(id) {
    let bgSound = id ? id.bgSound : undefined,
      info = this.scene.info;
    if (bgSound === undefined && info && (!id || info.id === id.id)) {
      bgSound = info.bgSound;
    }
    this.inScene = true;
    this.sceneMusic = getSceneMusic(bgSound);
    this.override = -1;
    this.offline = false;
    this.applyMusic();
  }
  onMusicRequest(al1) {
    let id = al1 ? al1.id : undefined,
      id2 = typeof id == "number" ? id : Number.parseInt(String(id ?? ""), 10);
    this.override = Number.isFinite(id2) && id2 >= 0 ? Math.floor(id2) : -1;
    this.applyMusic();
  }
  onPlayRequest(al1) {
    let al2 = T5(al1 ? al1.id : 0);
    if (al2 === 0) {
      let al5 = String(al1 && al1.id);
      if (!this.badIds.has(al5) && this.badIds.size < 50) {
        this.badIds.add(al5);
        akc.warn("audio", "audio:play với mã âm thanh không hợp lệ: " + al5);
      }
      return;
    }
    let al3 = typeof al1.volume == "number" ? Math.min(1, Math.max(0, al1.volume)) : 1,
      main = this.scene.main;
    if (main && typeof al1.x == "number" && typeof al1.y == "number") {
      al3 *= gf(Math.hypot(al1.x - main.px, al1.y - main.py));
    }
    if (al3 > 0) {
      this.engine.play(al2, al3);
    }
  }
  onSwing(char) {
    let main = this.scene.main;
    if (!(!main || !this.engine.sfxAudible())) {
      this.combat.onSwing(this.scene.chars.get(char.attackerId), main, this.engine);
    }
  }
  onHit(skillId) {
    let main = this.scene.main;
    if (!main || !this.engine.sfxAudible()) {
      return;
    }
    let chars = this.scene.chars,
      al4 = this.game.self;
    this.combat.onHit(
      skillId,
      chars.get(skillId.attackerId),
      chars.get(skillId.targetId),
      main,
      al4 ? al4.sex : 0,
      this.engine,
    );
  }
  onDeath(char) {
    let main = this.scene.main;
    if (!main || !this.engine.sfxAudible()) {
      return;
    }
    let al3 = this.game.self;
    this.combat.onDeath(this.scene.chars.get(char.targetId), main, al3 ? al3.sex : 0, this.engine);
  }
  onSkillCast(al1) {
    let main = this.scene.main,
      al3 = al1 ? al1.sound | 0 : 0;
    if (!main || al3 <= 0 || (al1.skillId | 0) === 50000 || !this.engine.sfxAudible()) {
      return;
    }
    let al4 = this.game.self,
      main2 = al4 && al1.casterId === al4.id ? main : this.scene.chars.get(al1.casterId);
    if (!main2) {
      return;
    }
    let al6 = main2 === main ? 1 : gf(Math.hypot(main2.px - main.px, main2.py - main.py));
    if (al6 > 0) {
      this.engine.play(al3, al6);
    }
  }
  onNetState(al1) {
    if (al1 && al1.state === "closed") {
      this.offline = true;
    } else {
      if (al1 && al1.state === "open") {
        this.offline = false;
      }
    }
  }
  onKick() {
    this.offline = true;
  }
  updateLoops() {
    let main = this.scene.main,
      al2 = !this.offline && main !== null && !main.dead,
      maincharWalk = 0;
    if (al2 && main.moving) {
      maincharWalk = PACKET2.MAINCHAR_WALK;
      let look = main.look;
      for (let index = 0, count = look ? look.length : 0; index < count; index++) {
        if (look[index].kind === kind4) {
          maincharWalk = PACKET2.MAINCHAR_WALK_ONMOUNT;
          break;
        }
      }
    }
    this.engine.setLoop(VALUE_04, maincharWalk);
    let maincharHeart = 0,
      attr = this.game.attr,
      settings = this.game.settings;
    if (
      al2 &&
      attr &&
      settings &&
      !settings.on("noHeart") &&
      this.engine.settings.heart &&
      attr.hp > 0 &&
      attr.maxHp > 0 &&
      attr.hp <= attr.maxHp * VALUE_0_25
    ) {
      maincharHeart = PACKET2.MAINCHAR_HEART;
    }
    this.engine.setLoop(VALUE_14, maincharHeart);
  }
};
var VALUE_33 = 3;
var dur = 1.5;
var dur2 = 2;
var Music = class {
  constructor(engine) {
    this.engine = engine;
    this.decks = [];
    this.current = null;
    this.wantId = 0;
    this.playingId = 0;
    this.failed = new Set();
    this.files = new Map();
    this.lastStartMs = -1;
    this.lastStartEnc = false;
    akW(() => this.onResKey());
  }
  onResKey() {
    this.files.clear();
    if (this.failed.size > 0) {
      this.failed.clear();
      if (!this.current) {
        this.playingId = 0;
      }
      this.sync();
    }
  }
  file(id) {
    let file = this.files.get(id);
    if (file === undefined) {
      file = (
        Jg.has(id)
          ? fetch(this.engine.musicUrl(id)).then(async (response) => ({
              ok: response.ok,
              data: response.ok ? new Uint8Array(await response.arrayBuffer()) : null,
              enc: false,
            }))
          : akk(this.engine.musicRel(id))
      ).then(
        (result) => (result.ok ? { data: result.data, enc: !!result.enc } : null),
        () => null,
      );
      this.files.set(id, file);
      if (this.files.size > VALUE_33) {
        this.files.delete(this.files.keys().next().value);
      }
    } else {
      this.files.delete(id);
      this.files.set(id, file);
    }
    return file;
  }
  attach(al1, al2) {
    for (let index = 0; index < 2; index++) {
      let gain = al1.createGain();
      gain.gain.value = 0;
      gain.connect(al2);
      this.decks.push({
        gain: gain,
        src: null,
        id: 0,
        token: 0,
        timer: 0,
        from: 0,
        to: 0,
        t0: 0,
        dur: 0,
        startAt: 0,
        asked: 0,
      });
    }
  }
  want(wantId) {
    this.wantId = wantId;
    this.sync();
  }
  sync() {
    if (this.decks.length === 0) {
      return;
    }
    let id = this.engine.musicAudible() ? this.wantId : 0;
    if (id !== this.playingId) {
      this.switchTo(id);
    }
  }
  switchTo(id) {
    let deck = this.current,
      deck2 = this.decks[deck === this.decks[0] ? 1 : 0];
    if (!deck && deck2.id !== 0 && this.decks[1].id === 0) {
      deck2 = this.decks[1];
    }
    this.stopDeck(deck2);
    if (deck) {
      this.fadeOut(deck);
    }
    this.current = null;
    this.playingId = id;
    if (id <= 0 || this.failed.has(id)) {
      return;
    }
    let al4 = ++deck2.token;
    deck2.id = id;
    deck2.asked = typeof performance < "u" ? performance.now() : 0;
    this.current = deck2;
    this.setLevel(deck2, 0);
    this.file(id)
      .then(async (result) => {
        if (deck2.token !== al4) {
          return;
        }
        if (result === null) {
          this.files.delete(id);
          this.fail(deck2, "không tải / giải mã hoá được");
          return;
        }
        let al6;
        try {
          al6 = await s0(this.engine.ctx, result.data.slice().buffer);
        } catch (error) {
          if (deck2.token === al4) {
            this.fail(
              deck2,
              (error && (error.message || error.name)) || "trình duyệt không giải mã được",
            );
          }
          return;
        }
        if (deck2.token === al4) {
          this.start(deck2, al6, result.enc);
        }
      })
      .catch((error) => this.engine.fault("phát nhạc nền", error));
  }
  start(face, buffer, lastStartEnc) {
    let ctx = this.engine.ctx,
      bufferSource = ctx.createBufferSource();
    bufferSource.buffer = buffer;
    bufferSource.loop = true;
    bufferSource.connect(face.gain);
    let al6 = k5(face.id);
    if (al6 && al6[1] < buffer.duration) {
      [bufferSource.loopStart, bufferSource.loopEnd] = al6;
      bufferSource.start(0, al6[0]);
    } else {
      bufferSource.start();
    }
    face.src = bufferSource;
    face.startAt = ctx.currentTime;
    if (face.asked > 0) {
      this.lastStartMs = Math.round(performance.now() - face.asked);
      this.lastStartEnc = lastStartEnc;
      face.asked = 0;
    }
    this.fade(face, 1, dur);
  }
  fail(deck, message) {
    let id = deck.id;
    if (id !== 0) {
      if (!this.failed.has(id)) {
        this.failed.add(id);
        akc.warn(
          "audio",
          "không phát được nhạc nền " +
            id +
            ":\x20" +
            this.engine.musicUrl(id) +
            "\x20(" +
            message +
            ")",
        );
      }
      if (this.current === deck) {
        this.current = null;
      }
      this.stopDeck(deck);
    }
  }
  stopDeck(deck) {
    deck.token++;
    if (deck.timer) {
      clearTimeout(deck.timer);
      deck.timer = 0;
    }
    deck.id = 0;
    this.setLevel(deck, 0);
    let src = deck.src;
    deck.src = null;
    if (src) {
      try {
        src.stop();
        src.disconnect();
      } catch {}
    }
  }
  stopAll() {
    for (let deck of this.decks) {
      this.stopDeck(deck);
    }
    this.current = null;
    this.playingId = 0;
  }
  fadeOut(deck) {
    let al2 = ++deck.token;
    if (deck.timer) {
      clearTimeout(deck.timer);
    }
    this.fade(deck, 0, dur2);
    deck.timer = setTimeout(
      () => {
        deck.timer = 0;
        if (deck.token === al2) {
          this.stopDeck(deck);
        }
      },
      dur2 * 1000 + 100,
    );
  }
  levelOf(face, currentTime) {
    if (face.dur <= 0) {
      return face.to;
    }
    let al3 = Math.min(1, Math.max(0, (currentTime - face.t0) / face.dur));
    return face.from + (face.to - face.from) * al3;
  }
  setLevel(level, to) {
    let gain = level.gain.gain,
      currentTime = this.engine.ctx.currentTime;
    gain.cancelScheduledValues(currentTime);
    gain.setValueAtTime(to, currentTime);
    level.from = level.to = to;
    level.t0 = currentTime;
    level.dur = 0;
  }
  fade(face, to, dur) {
    let gain = face.gain.gain,
      currentTime = this.engine.ctx.currentTime,
      from = this.levelOf(face, currentTime);
    gain.cancelScheduledValues(currentTime);
    gain.setValueAtTime(from, currentTime);
    gain.linearRampToValueAtTime(to, currentTime + dur);
    face.from = from;
    face.to = to;
    face.t0 = currentTime;
    face.dur = dur;
  }
  stats() {
    let al1 = this.current,
      src = al1 ? al1.src : null,
      al3 =
        src && src.buffer
          ? src.loopEnd > src.loopStart
            ? src.loopEnd - src.loopStart
            : src.buffer.duration
          : 0;
    return {
      want: this.wantId,
      playing: this.playingId,
      url: al1 ? this.engine.musicUrl(al1.id) : "",
      time: al3 > 0 ? Math.round(((this.engine.ctx.currentTime - al1.startAt) % al3) * 10) / 10 : 0,
      paused: src === null || this.engine.ctx.state !== "running",
      failed: [...this.failed],
      startMs: this.lastStartMs,
      startEnc: this.lastStartEnc,
    };
  }
};
var VALUE_54 = 5;
var AndRecordView = class {
  constructor(al1) {
    this.settings = al1.settings;
    this.resBase = al1.resBase ?? getSrc8("/res/");
    this.ctx = null;
    this.master = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.tapNode = null;
    this.running = false;
    this.unsupported = false;
    this.faults = 0;
    this.ducked = false;
    this.nen = false;
    this.warmIds = [];
    this.warmed = false;
    this.music = new Music(this);
    this.sfx = new Sfx(this, {
      resBase: this.resBase,
      cacheBytes: al1.cacheBytes,
      maxVoices: al1.maxVoices,
    });
  }
  get needsGesture() {
    return !this.unsupported && (this.ctx === null || this.ctx.state !== "running");
  }
  gesture() {
    if (!this.unsupported) {
      try {
        this.syncSession();
        if (this.ctx === null && !this.create()) {
          return;
        }
        let ctx = this.ctx;
        if (ctx.state !== "running") {
          let al2 = ctx.resume();
          if (al2 && typeof al2.then == "function") {
            al2.then(
              () => this.onState(),
              () => {},
            );
          }
        }
        this.music.sync();
        this.onState();
      } catch (error) {
        this.fault("mở âm thanh", error);
      }
    }
  }
  create() {
    let audioContext = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!audioContext) {
      this.shutdown("trình duyệt không hỗ trợ Web Audio");
      return false;
    }
    let ctx;
    try {
      ctx = new audioContext({ latencyHint: "interactive" });
    } catch {
      ctx = new audioContext();
    }
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.musicGain = ctx.createGain();
    this.sfxGain = ctx.createGain();
    this.musicGain.connect(this.master);
    this.sfxGain.connect(this.master);
    this.master.connect(ctx.destination);
    this.applyGains(true);
    ctx.onstatechange = () => this.onState();
    this.music.attach(ctx, this.musicGain);
    return true;
  }
  fault(al1, error) {
    this.faults++;
    if (this.faults === 1) {
      akc.warn("audio", "lỗi khi " + al1 + ":", error);
    }
    if (this.faults >= VALUE_54) {
      this.shutdown("quá nhiều lỗi âm thanh (lần cuối khi " + al1 + ")");
    }
  }
  shutdown(al1) {
    if (!this.unsupported) {
      this.unsupported = true;
      this.running = false;
      akc.warn("audio", al1 + ", game chạy tiếp không có âm thanh");
      try {
        this.sfx.silence();
        this.music.stopAll();
        if (this.ctx && this.ctx.state !== "closed") {
          this.ctx.onstatechange = null;
          this.ctx.close();
        }
      } catch {}
    }
  }
  tap() {
    if (
      this.unsupported ||
      !this.ctx ||
      !this.master ||
      typeof this.ctx.createMediaStreamDestination != "function"
    ) {
      return null;
    }
    try {
      if (!this.tapNode) {
        this.tapNode = this.ctx.createMediaStreamDestination();
        this.master.connect(this.tapNode);
      }
      return this.tapNode.stream;
    } catch {
      this.tapNode = null;
      return null;
    }
  }
  untap() {
    let tapNode = this.tapNode;
    this.tapNode = null;
    if (tapNode && this.master) {
      try {
        this.master.disconnect(tapNode);
      } catch {}
    }
  }
  onState() {
    let ctx = this.ctx,
      running = !this.unsupported && ctx !== null && ctx.state === "running";
    if (running !== this.running) {
      this.running = running;
      if (!running) {
        this.sfx.silence();
        return;
      }
      akc.info("audio", "âm thanh đã mở (" + ctx.sampleRate + " Hz)");
      this.music.sync();
      this.warm();
    }
  }
  warm() {
    if (!(
      this.warmed ||
      !this.running ||
      this.sfx.state !== "ready" ||
      this.warmIds.length === 0
    )) {
      this.warmed = true;
      this.sfx.warm(this.warmIds).catch((error) => this.fault("giải mã sẵn âm thanh", error));
    }
  }
  preload() {
    if (!this.unsupported) {
      this.sfx.load();
    }
  }
  sfxAudible() {
    return this.running && !this.settings.mute && this.settings.sfx > 0;
  }
  musicAudible() {
    return !this.settings.mute && this.settings.music > 0;
  }
  applySettings() {
    if (!this.unsupported) {
      try {
        this.applyGains(false);
        this.syncSession();
        if (!this.sfxAudible()) {
          this.sfx.silence();
        }
        this.music.sync();
      } catch (error) {
        this.fault("đổi cài đặt âm thanh", error);
      }
    }
  }
  syncSession() {
    let audioSession = globalThis.navigator && globalThis.navigator.audioSession;
    if (!audioSession || audioSession.type === "play-and-record") {
      return;
    }
    let type =
      this.settings.mute || (this.settings.music <= 0 && this.settings.sfx <= 0)
        ? "auto"
        : "playback";
    if (audioSession.type !== type) {
      try {
        audioSession.type = type;
      } catch {}
    }
  }
  applyGains(al1) {
    let ctx = this.ctx;
    if (ctx === null) {
      return;
    }
    let settings = this.settings;
    w1(this.master.gain, settings.mute || this.ducked || this.nen ? 0 : 1, ctx.currentTime, al1);
    w1(this.musicGain.gain, settings.music, ctx.currentTime, al1);
    w1(this.sfxGain.gain, settings.sfx, ctx.currentTime, al1);
  }
  play(al1, al2 = 1) {
    if (this.unsupported) {
      return false;
    }
    try {
      return this.sfx.play(al1, al2);
    } catch (error) {
      this.fault("phát âm thanh", error);
      return false;
    }
  }
  setLoop(value0, maincharHeart) {
    if (!this.unsupported) {
      try {
        this.sfx.setLoop(value0, maincharHeart);
      } catch (error) {
        this.fault("phát âm lặp", error);
      }
    }
  }
  setMusic(music) {
    if (!this.unsupported) {
      try {
        this.music.want(music);
      } catch (error) {
        this.fault("đổi nhạc nền", error);
      }
    }
  }
  musicUrl(id) {
    return Jg.has(id) ? getHref(AUDIO + t0(id)) : this.resBase + DATA_SOUND + t0(id);
  }
  musicRel(id) {
    return DATA_SOUND + t0(id);
  }
  stats() {
    return {
      state: this.unsupported ? "đã tắt" : this.ctx ? this.ctx.state : "chưa mở",
      sampleRate: this.ctx ? this.ctx.sampleRate : 0,
      faults: this.faults,
      settings: { ...this.settings },
      music: this.music.stats(),
      sfx: this.sfx.stats(),
    };
  }
  selfTest() {
    return this.sfx.selfTest();
  }
};
export { AndRecordView, o0 };
