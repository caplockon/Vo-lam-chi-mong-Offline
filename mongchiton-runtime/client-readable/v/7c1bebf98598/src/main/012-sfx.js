import "./011-emit-notice.js";
import { i as VALUE_341, j as E } from "../game/network-and-world.js";
import {
  A as VALUE_2115,
  t as kind5,
  v as VALUE_374,
  z as VALUE_1113,
} from "../core/core-packets.js";
import { a as ajt } from "../rendering/swf-sound-reader.js";
import { a as akc, n as akj, p as akk } from "../ui-kit/art-cache.js";
import { I as akG } from "../core/environment.js";
import {
  DATA_SOUND,
  PACKET2,
  SOUND_TSE,
  VALUE_282,
  VALUE_5002,
  _5,
  getSceneMusic,
  x5,
} from "./011-emit-notice.js";
function t0(id) {
  return "bgsound" + id + ".bgm";
}
function gf(distance) {
  return distance > 0 ? Math.max(VALUE_5002 - distance, 0) / VALUE_5002 : 1;
}
var ATTACK = "attack";
var DEATH = "death";
function m1(al1, al2) {
  return (al1.isSelf ? al2 : al1.sex) !== 1;
}
function bf(main, al2) {
  return al2 === main ? 1 : gf(Math.hypot(al2.px - main.px, al2.py - main.py));
}
var Combat = class {
  constructor() {
    this.defaultAttackSound = 3401;
    this.monsters = new Map();
    this.noInjured = new Set();
  }
  load(al1) {
    let sceneMusic = getSceneMusic(al1 && al1.defaultSkill && al1.defaultSkill.sound);
    if (sceneMusic > 0) {
      this.defaultAttackSound = sceneMusic;
    }
    this.monsters.clear();
    this.noInjured.clear();
    let monsters = (al1 && al1.monsters) || {};
    for (let sound of monsters.sounds || []) {
      let record = {
        attack: getSceneMusic(sound.attack),
        injured: getSceneMusic(sound.injured),
        death: getSceneMusic(sound.death),
      };
      for (let id of sound.ids || []) {
        this.monsters.set(id, record);
      }
    }
    for (let al7 of monsters.noInjured || []) {
      this.noInjured.add(al7);
    }
    return ((al1 && al1.unresolved) || []).map(getSceneMusic).filter((item) => item > 0);
  }
  onSwing(char, main, engine) {
    if (!main || !char || char.kind !== VALUE_374) {
      return;
    }
    let monster = this.monsters.get(char.cfgId);
    if (monster === undefined || monster.attack === 0) {
      return;
    }
    let al5 = bf(main, char);
    if (al5 > 0) {
      engine.play(monster.attack, al5);
    }
  }
  onHit(skillId, targetId, nowMs, main, al5, engine) {
    if (!main) {
      return;
    }
    let al7 = skillId.flags | 0;
    if (targetId && !skillId.swung) {
      let al9 = bf(main, targetId);
      if (al9 > 0) {
        if (targetId.kind === VALUE_374) {
          let monster = this.monsters.get(targetId.cfgId);
          if (monster !== undefined && monster.attack !== 0) {
            engine.play(monster.attack, al9);
          }
        }
        let ala = (skillId.skillId ?? skillId.skill) | 0;
        if ((ala === 0 || ala === 50000) && this.defaultAttackSound !== 0) {
          engine.play(this.defaultAttackSound, al9);
        }
      }
    }
    if (!nowMs || al7 & VALUE_2115) {
      return;
    }
    let al8 = bf(main, nowMs);
    if (
      al8 > 0 &&
      skillId.dmg > 0 &&
      !nowMs.dead &&
      nowMs.status !== ATTACK &&
      nowMs.status !== DEATH
    ) {
      if (nowMs.kind === kind5) {
        engine.play(m1(nowMs, al5) ? PACKET2.MAINCHAR_INJURED_1 : PACKET2.MAINCHAR_INJURED_0, al8);
      } else {
        let monster = nowMs.kind === VALUE_374 ? this.monsters.get(nowMs.cfgId) : undefined;
        if (monster !== undefined && monster.death !== 0) {
          if (monster.injured !== 0) {
            engine.play(monster.injured, al8);
          }
        } else {
          if (!(nowMs.kind === VALUE_374 && this.noInjured.has(nowMs.cfgId))) {
            engine.play(PACKET2.MAINCHAR_INJURED_0, al8);
          }
        }
      }
    }
    if (
      al7 & VALUE_1113 &&
      skillId.dmg > 0 &&
      targetId &&
      targetId.kind === kind5 &&
      E((skillId.skillId ?? skillId.skill) | 0) !== VALUE_341
    ) {
      let ald = bf(main, targetId);
      if (ald > 0) {
        engine.play(
          m1(targetId, al5) ? PACKET2.MAINCHAR_ATTACK_STRONG_1 : PACKET2.MAINCHAR_ATTACK_STRONG_0,
          ald,
        );
      }
    }
  }
  onDeath(char, main, al3, engine) {
    if (!main || !char) {
      return;
    }
    let al5 = bf(main, char);
    if (!(al5 <= 0)) {
      if (char.kind === kind5) {
        engine.play(m1(char, al3) ? PACKET2.MAINCHAR_DEATH_1 : PACKET2.MAINCHAR_DEATH_0, al5);
      } else {
        let monster = char.kind === VALUE_374 ? this.monsters.get(char.cfgId) : undefined;
        if (monster !== undefined && monster.death !== 0) {
          engine.play(monster.death, al5);
        }
      }
    }
  }
};
var pY = 16 << 20;
var VALUE_0_05 = 0.05;
var VALUE_0_252 = 0.25;
var VALUE_24 = 2;
var VALUE_300002 = 30000;
var VALUE_200002 = 20000;
var VALUE_0_005 = 0.005;
var VALUE_0_253 = 0.25;
var VALUE_0_03 = 0.03;
var VALUE_0_08 = 0.08;
var VALUE_04 = 0;
var VALUE_14 = 1;
var b1 = class {
  constructor(id, sound) {
    this.id = id;
    this.name = sound.name;
    this.start = sound.offset;
    this.length = sound.length;
    this.offset = sound.seekSamples / sound.rate;
    this.duration = sound.sampleCount / sound.rate;
    this.decoded = sound.streamSamples / sound.rate;
    this.failed = !sound.playable;
    this.buffer = null;
    this.bytes = 0;
    this.pending = null;
    this.lastStart = -1;
    this.lastVolume = 0;
  }
};
function s0(ctx, buffer) {
  return new Promise((resolve, reject) => {
    let al5;
    try {
      al5 = ctx.decodeAudioData(buffer, resolve, reject);
    } catch (error) {
      reject(error);
      return;
    }
    if (al5 && typeof al5.then == "function") {
      al5.then(resolve, reject);
    }
  });
}
function n0(error) {
  return (error && (error.message || error.name)) || "trình duyệt không đọc được định dạng";
}
var Sfx = class {
  constructor(engine, al2) {
    this.engine = engine;
    this.url = al2.resBase + DATA_SOUND + SOUND_TSE;
    this.rel = DATA_SOUND + SOUND_TSE;
    this.cacheLimit = al2.cacheBytes ?? pY;
    this.maxVoices = al2.maxVoices ?? VALUE_282;
    this.state = "idle";
    this.loading = null;
    this.failures = 0;
    this.retryAt = 0;
    this.noWorker = false;
    this.data = null;
    this.entries = new Map();
    this.quiet = new Set();
    this.missing = new Set();
    this.lru = new Map();
    this.cacheBytes = 0;
    this.voices = [];
    this.loops = [
      { want: 0, dead: 0, busy: false, src: null, gain: null },
      { want: 0, dead: 0, busy: false, src: null, gain: null },
    ];
    this.counts = { played: 0, dropped: 0, stolen: 0, decoded: 0, evicted: 0 };
    this.rangeOffset = 0;
    this.rangeDuration = 0;
  }
  load() {
    return this.state === "loading" || this.state === "ready"
      ? this.loading
      : this.state === "failed" && (this.failures > VALUE_24 || performance.now() < this.retryAt)
        ? this.loading
        : ((this.state = "loading"),
          (this.loading = this.fetchPack()
            .then((result) => this.install(result))
            .catch((error) => {
              this.state = "failed";
              this.failures++;
              this.retryAt = performance.now() + VALUE_300002;
              let al2 = this.failures > VALUE_24 ? "không thử lại nữa" : "sẽ thử lại khi cần";
              akc.warn(
                "audio",
                "không nạp được gói âm thanh hiệu ứng " +
                  this.url +
                  ":\x20" +
                  n0(error) +
                  "\x20(" +
                  al2 +
                  ")",
              );
            })),
          this.loading);
  }
  async fetchPack() {
    let buffer = null;
    if ((await akj(this.rel)) === "enc") {
      let al2 = await akk(this.rel);
      if (!al2.ok) {
        throw new Error("HTTP " + al2.status);
      }
      buffer = al2.data.slice().buffer;
    }
    return typeof Worker != "function" || this.noWorker
      ? this.fetchInline(buffer)
      : this.fetchInWorker(buffer ? buffer.slice(0) : null).catch((error) => {
          if (error && error.workerBroken) {
            this.noWorker = true;
            return this.fetchInline(buffer);
          }
          throw error;
        });
  }
  fetchInWorker(buffer) {
    return new Promise((resolve, reject) => {
      let al4 = (message) => {
          let error = new Error(message);
          error.workerBroken = true;
          reject(error);
        },
        al5;
      try {
        al5 = akG(new URL("../features/audio/swf-sounds.worker.js", import.meta.url));
      } catch (error) {
        al4(n0(error));
        return;
      }
      let timer = setTimeout(() => {
        al5.terminate();
        al4("worker không trả lời");
      }, VALUE_200002);
      al5.onmessage = (al8) => {
        clearTimeout(timer);
        al5.terminate();
        let data = al8.data;
        if (data && data.ok) {
          resolve({
            version: data.version,
            body: new Uint8Array(data.buffer),
            sounds: data.sounds,
            otherSymbols: data.otherSymbols,
          });
        } else {
          reject(new Error(data ? data.error : "worker trả về rỗng"));
        }
      };
      al5.onerror = (event) => {
        if (event && event.preventDefault) {
          event.preventDefault();
        }
        clearTimeout(timer);
        al5.terminate();
        al4((event && event.message) || "worker không chạy được");
      };
      if (buffer) {
        al5.postMessage({ buffer: buffer }, [buffer]);
      } else {
        al5.postMessage({ url: this.url });
      }
    });
  }
  async fetchInline(buffer = null) {
    if (buffer) {
      return ajt(buffer);
    }
    let response = await fetch(this.url);
    if (!response.ok) {
      throw new Error("HTTP " + response.status);
    }
    return ajt(await response.arrayBuffer());
  }
  install(al1) {
    this.data = al1.body;
    this.entries.clear();
    let list = [],
      al3 = 0;
    for (let sound of al1.sounds) {
      let id = _5(sound.name);
      if (id !== 0) {
        this.entries.set(id, new b1(id, sound));
        al3 += sound.length;
        if (!sound.playable) {
          list.push(sound.name + "\x20(" + sound.formatName + ")");
        }
      }
    }
    this.state = "ready";
    this.failures = 0;
    akc.info(
      "audio",
      "gói âm thanh hiệu ứng: " + this.entries.size + " âm, " + Math.round(al3 / 1024) + " KB",
    );
    if (list.length > 0) {
      akc.warn(
        "audio",
        list.length +
          " âm trong " +
          this.url +
          " có định dạng không phát được: " +
          list.join(",\x20"),
      );
    }
    this.engine.warm();
  }
  lookup(maincharHeart) {
    let entry = this.entries.get(maincharHeart);
    if (entry !== undefined) {
      return entry.failed ? null : entry;
    }
    if (!this.missing.has(maincharHeart)) {
      this.missing.add(maincharHeart);
      let al3 =
        "không có âm thanh " + maincharHeart + "\x20(" + x5(maincharHeart) + ") trong " + this.url;
      if (this.quiet.has(maincharHeart)) {
        akc.debug("audio", al3 + " (cấu hình gốc trỏ tới âm không tồn tại, bản Flash cũng bỏ qua)");
      } else {
        akc.warn("audio", al3);
      }
    }
    return null;
  }
  decode(bytes) {
    if (bytes.pending !== null) {
      return bytes.pending;
    }
    let buffer = this.data.slice(bytes.start, bytes.start + bytes.length).buffer;
    bytes.pending = s0(this.engine.ctx, buffer).then(
      (result) => {
        bytes.pending = null;
        this.store(bytes, result);
        return result;
      },
      (error) => {
        bytes.pending = null;
        bytes.failed = true;
        akc.warn(
          "audio",
          "không giải mã được âm thanh " +
            bytes.id +
            "\x20(" +
            bytes.name +
            ") trong " +
            this.url +
            ":\x20" +
            n0(error),
        );
        return null;
      },
    );
    return bytes.pending;
  }
  store(bytes, buffer) {
    if (bytes.buffer !== null) {
      this.cacheBytes -= bytes.bytes;
    }
    bytes.buffer = buffer;
    bytes.bytes = buffer.length * buffer.numberOfChannels * 4;
    this.cacheBytes += bytes.bytes;
    this.lru.delete(bytes.id);
    this.lru.set(bytes.id, bytes);
    this.counts.decoded++;
    for (let al3 of this.lru.values()) {
      if (this.cacheBytes <= this.cacheLimit || al3 === bytes) {
        break;
      }
      this.lru.delete(al3.id);
      this.cacheBytes -= al3.bytes;
      al3.buffer = null;
      al3.bytes = 0;
      this.counts.evicted++;
    }
  }
  touch(al1) {
    this.lru.delete(al1.id);
    this.lru.set(al1.id, al1);
  }
  async warm(warmIds) {
    for (let warmId of warmIds) {
      if (this.state !== "ready" || !this.engine.ctx) {
        return;
      }
      let entry = this.entries.get(warmId);
      if (entry && !entry.failed && entry.buffer === null) {
        await this.decode(entry);
      }
    }
  }
  play(maincharHeart, lastVolume) {
    let engine = this.engine;
    if (!engine.sfxAudible() || !(lastVolume > 0)) {
      return false;
    }
    if (this.state !== "ready") {
      this.load();
      return false;
    }
    let bytes = this.lookup(maincharHeart);
    if (bytes === null) {
      return false;
    }
    let currentTime = engine.ctx.currentTime;
    return bytes.pending !== null ||
      (currentTime - bytes.lastStart < VALUE_0_05 && lastVolume <= bytes.lastVolume)
      ? (this.counts.dropped++, false)
      : ((bytes.lastStart = currentTime),
        (bytes.lastVolume = lastVolume),
        bytes.buffer !== null
          ? (this.touch(bytes), this.startVoice(bytes, bytes.buffer, lastVolume), true)
          : (this.decode(bytes)
              .then((result) => {
                if (
                  result !== null &&
                  engine.sfxAudible() &&
                  engine.ctx.currentTime - currentTime <= VALUE_0_252
                ) {
                  this.startVoice(bytes, result, lastVolume);
                }
              })
              .catch((error) => engine.fault("phát âm thanh", error)),
            true));
  }
  range(entry, buffer) {
    let offset = entry.offset;
    if (entry.decoded > 0) {
      let al4 = buffer.duration - entry.decoded,
        al5 = Math.abs(al4);
      if (al5 > VALUE_0_005 && al5 < VALUE_0_253) {
        offset += al4;
      }
    }
    offset = Math.min(Math.max(0, offset), Math.max(0, buffer.duration - 0.005));
    this.rangeOffset = offset;
    this.rangeDuration = Math.min(entry.duration, buffer.duration - offset);
  }
  startVoice(bytes, buffer, lastVolume) {
    let ctx = this.engine.ctx;
    if (this.voices.length >= this.maxVoices) {
      this.steal();
    }
    let bufferSource = ctx.createBufferSource(),
      gain = ctx.createGain();
    bufferSource.buffer = buffer;
    gain.gain.value = Math.min(1, lastVolume);
    bufferSource.connect(gain);
    gain.connect(this.engine.sfxGain);
    let record = { src: bufferSource, gain: gain };
    bufferSource.onended = () => this.release(record);
    this.range(bytes, buffer);
    if (this.rangeDuration > 0) {
      bufferSource.start(0, this.rangeOffset, this.rangeDuration);
    } else {
      bufferSource.start(0, this.rangeOffset);
    }
    this.voices.push(record);
    this.counts.played++;
  }
  release(al1) {
    let index = this.voices.indexOf(al1);
    if (index >= 0) {
      this.voices.splice(index, 1);
    }
    al1.src.onended = null;
    try {
      al1.src.disconnect();
      al1.gain.disconnect();
    } catch {}
  }
  steal() {
    let voice = this.voices.shift();
    this.counts.stolen++;
    try {
      let currentTime = this.engine.ctx.currentTime;
      voice.gain.gain.setTargetAtTime(0, currentTime, VALUE_0_03 / 3);
      voice.src.stop(currentTime + VALUE_0_03);
    } catch {
      this.release(voice);
    }
  }
  setLoop(value0, maincharHeart) {
    let loop = this.loops[value0];
    if (loop.want !== maincharHeart) {
      loop.want = maincharHeart;
      loop.dead = 0;
      this.stopLoop(loop);
    }
    if (
      maincharHeart === 0 ||
      loop.src !== null ||
      loop.busy ||
      loop.dead === maincharHeart ||
      !this.engine.sfxAudible()
    ) {
      return;
    }
    if (this.state !== "ready") {
      this.load();
      return;
    }
    let bytes = this.lookup(maincharHeart);
    if (bytes === null) {
      loop.dead = maincharHeart;
      return;
    }
    if (bytes.buffer !== null) {
      this.touch(bytes);
      this.startLoop(loop, bytes, bytes.buffer);
      return;
    }
    loop.busy = true;
    this.decode(bytes)
      .then((result) => {
        loop.busy = false;
        if (result === null) {
          if (loop.want === maincharHeart) {
            loop.dead = maincharHeart;
          }
        } else {
          if (loop.want === maincharHeart && loop.src === null && this.engine.sfxAudible()) {
            this.startLoop(loop, bytes, result);
          }
        }
      })
      .catch((error) => {
        loop.busy = false;
        loop.dead = maincharHeart;
        this.engine.fault("phát âm lặp", error);
      });
  }
  startLoop(loop, bytes, buffer) {
    let ctx = this.engine.ctx,
      bufferSource = ctx.createBufferSource(),
      gain = ctx.createGain();
    bufferSource.buffer = buffer;
    bufferSource.loop = true;
    this.range(bytes, buffer);
    if (this.rangeDuration > 0) {
      bufferSource.loopStart = this.rangeOffset;
      bufferSource.loopEnd = this.rangeOffset + this.rangeDuration;
    }
    bufferSource.connect(gain);
    gain.connect(this.engine.sfxGain);
    bufferSource.start(0, this.rangeOffset);
    loop.src = bufferSource;
    loop.gain = gain;
  }
  stopLoop(loop) {
    let src = loop.src;
    if (src === null) {
      return;
    }
    let gain = loop.gain;
    loop.src = null;
    loop.gain = null;
    src.onended = () => {
      try {
        src.disconnect();
        gain.disconnect();
      } catch {}
    };
    try {
      let currentTime = this.engine.ctx.currentTime;
      gain.gain.setTargetAtTime(0, currentTime, VALUE_0_08 / 3);
      src.stop(currentTime + VALUE_0_08);
    } catch {
      try {
        src.stop();
      } catch {}
    }
  }
  silence() {
    for (let loop of this.loops) {
      this.stopLoop(loop);
    }
    for (; this.voices.length > 0;) {
      let voice = this.voices.pop();
      voice.src.onended = null;
      try {
        voice.src.stop();
        voice.src.disconnect();
        voice.gain.disconnect();
      } catch {}
    }
  }
  stats() {
    return {
      state: this.state,
      sounds: this.entries.size,
      voices: this.voices.length,
      cached: this.lru.size,
      cacheKB: Math.round(this.cacheBytes / 1024),
      missing: [...this.missing],
      failed: [...this.entries.values()].filter((entry) => entry.failed).map((entry) => entry.id),
      ...this.counts,
    };
  }
  async selfTest() {
    await this.load();
    let ctx = this.engine.ctx;
    if (this.state !== "ready" || !ctx) {
      return {
        error:
          this.state !== "ready"
            ? "gói âm thanh chưa nạp được"
            : "chưa có AudioContext: hãy bấm vào trang trước",
      };
    }
    let failed = [],
      short = [],
      ok = 0,
      al5 = 0,
      al6 = 1 / 0,
      max = -1 / 0;
    for (let entry of [...this.entries.values()].sort((left, right) => left.id - right.id)) {
      try {
        let buffer = this.data.slice(entry.start, entry.start + entry.length).buffer,
          buffer2 = await s0(ctx, buffer),
          alc = buffer2.duration - entry.decoded;
        al6 = Math.min(al6, alc);
        max = Math.max(max, alc);
        this.range(entry, buffer2);
        if (this.rangeDuration < entry.duration - 0.002) {
          short.push(entry.id);
        }
        al5 += entry.duration;
        ok++;
      } catch (error) {
        failed.push({ id: entry.id, error: n0(error) });
      }
    }
    let record = {
      sounds: this.entries.size,
      ok: ok,
      failed: failed,
      short: short,
      seconds: Math.round(al5 * 10) / 10,
      sampleRate: ctx.sampleRate,
      minShiftMs: Math.round(al6 * 1000),
      maxShiftMs: Math.round(max * 1000),
    };
    akc.info(
      "audio",
      "tự kiểm tra: " +
        ok +
        "/" +
        this.entries.size +
        " âm giải mã được, " +
        short.length +
        " âm bị hụt, bản giải mã lệch " +
        record.minShiftMs +
        ".." +
        record.maxShiftMs +
        " ms so với số khung MP3",
      failed.length ? failed : "",
    );
    return record;
  }
};
export { Combat, Sfx, VALUE_04, VALUE_14, gf, s0, t0 };
