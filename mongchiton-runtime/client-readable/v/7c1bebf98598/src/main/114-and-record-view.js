import "./113-npc-id.js";
import { TW, xW } from "./115-part.js";
var integers = new Int32Array([
  7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 21, 23, 25, 28, 31, 34, 37, 41, 45, 50, 55, 60, 66, 73,
  80, 88, 97, 107, 118, 130, 143, 157, 173, 190, 209, 230, 253, 279, 307, 337, 371, 408, 449, 494,
  544, 598, 658, 724, 796, 876, 963, 1060, 1166, 1282, 1411, 1552, 1707, 1878, 2066, 2272, 2499,
  2749, 3024, 3327, 3660, 4026, 4428, 4871, 5358, 5894, 6484, 7132, 7845, 8630, 9493, 10442, 11487,
  12635, 13899, 15289, 16818, 18500, 20350, 22385, 24623, 27086, 29794, 32767,
]);
var int8Array = new Int8Array([-1, -1, -1, -1, 2, 4, 6, 8, -1, -1, -1, -1, 2, 4, 6, 8]);
function uW(count) {
  if (count <= 0) {
    return 0;
  }
  let al2 = Math.floor(count / 1017),
    al3 = count % 1017;
  return 8 + al2 * 512 + (al3 > 0 ? 4 + (al3 >> 1) : 0);
}
function fW(al1, integers2) {
  let integer = integers[integers2[1]],
    al4 = integer >> 3;
  if (al1 & 4) {
    al4 += integer;
  }
  if (al1 & 2) {
    al4 += integer >> 1;
  }
  if (al1 & 1) {
    al4 += integer >> 2;
  }
  let al5 = al1 & 8 ? integers2[0] - al4 : integers2[0] + al4;
  al5 = al5 < -32768 ? -32768 : al5 > 32767 ? 32767 : al5;
  let al6 = integers2[1] + int8Array[al1];
  al6 = al6 < 0 ? 0 : al6 > 88 ? 88 : al6;
  integers2[0] = al5;
  integers2[1] = al6;
}
function ght(al1, integers2) {
  let integer = integers[integers2[1]],
    al4 = al1 - integers2[0],
    al5 = 0;
  if (al4 < 0) {
    al5 = 8;
    al4 = -al4;
  }
  if (al4 >= integer) {
    al5 |= 4;
    al4 -= integer;
  }
  if (al4 >= integer >> 1) {
    al5 |= 2;
    al4 -= integer >> 1;
  }
  if (al4 >= integer >> 2) {
    al5 |= 1;
  }
  fW(al5, integers2);
  return al5;
}
function pW(al1) {
  let bytes = new Uint8Array(uW(al1.length));
  if (al1.length === 0) {
    return bytes;
  }
  let view = new DataView(bytes.buffer);
  bytes[0] = 86;
  bytes[1] = 65;
  bytes[2] = 1;
  bytes[3] = 16;
  view.setUint32(4, al1.length);
  let integers = new Int32Array(2),
    al5 = 8;
  for (let al6 = 0; al6 < al1.length; al6 += 1017) {
    let count = Math.min(al6 + 1017, al1.length);
    integers[0] = al1[al6];
    view.setInt16(al5, al1[al6]);
    bytes[al5 + 2] = integers[1];
    let al8 = al5 + 4;
    for (let al9 = al6 + 1, ala = 0; al9 < count; al9++, ala++) {
      let alb = ght(al1[al9], integers);
      if (ala & 1) {
        bytes[al8 + (ala >> 1)] |= alb << 4;
      } else {
        bytes[al8 + (ala >> 1)] = alb;
      }
    }
    al5 += 4 + ((count - al6) >> 1);
  }
  return bytes;
}
function UC(buf, durMs) {
  if (!buf || buf.length < 8 || buf[0] !== 86 || buf[1] !== 65 || buf[2] !== 1 || buf[3] !== 16) {
    return false;
  }
  let uint32 = new DataView(buf.buffer, buf.byteOffset, buf.byteLength).getUint32(4);
  if ((durMs !== undefined && uint32 !== durMs * 16) || buf.length !== uW(uint32)) {
    return false;
  }
  for (let al4 = 8; al4 < buf.length; al4 += 512) {
    if (buf[al4 + 2] > 88 || buf[al4 + 3] !== 0) {
      return false;
    }
  }
  return true;
}
function mW(data) {
  if (!UC(data)) {
    return null;
  }
  let view = new DataView(data.buffer, data.byteOffset, data.byteLength),
    uint32 = view.getUint32(4),
    int16Array = new Int16Array(uint32),
    integers = new Int32Array(2),
    al6 = 0;
  for (let al7 = 8; al6 < uint32; al7 += 512) {
    let al8 = Math.min(1017, uint32 - al6);
    integers[0] = view.getInt16(al7);
    integers[1] = data[al7 + 2];
    int16Array[al6++] = integers[0];
    let al9 = al7 + 4;
    for (let index = 0; index < al8 - 1; index++) {
      let alb = data[al9 + (index >> 1)];
      fW(index & 1 ? alb >> 4 : alb & 15, integers);
      int16Array[al6++] = integers[0];
    }
  }
  return int16Array;
}
var yy = class {
  constructor(sampleRate, al2 = 16000) {
    this.step = sampleRate / al2;
    this.taps = getTaps(sampleRate, al2);
    let tapCount = this.taps.length;
    this.ring = new Float32Array(2 * tapCount);
    this.ri = 0;
    this.prev = 0;
    this.index = -1;
    this.pos = 0;
    this.chunks = [];
    this.length = 0;
    this.peak = 0;
  }
  push(al1) {
    let taps = this.taps,
      tapCount = taps.length,
      ring = this.ring,
      int16Array = new Int16Array(Math.ceil(al1.length / this.step) + 4),
      al6 = 0,
      peak = 0;
    for (let index = 0; index < al1.length; index++) {
      let al9 = al1[index],
        ala = al9 < 0 ? -al9 : al9;
      if (ala > peak) {
        peak = ala;
      }
      ring[this.ri] = al9;
      ring[this.ri + tapCount] = al9;
      this.ri = (this.ri + 1) % tapCount;
      let prev = 0;
      for (let alc = 0, ald = this.ri; alc < tapCount; alc++, ald++) {
        prev += taps[alc] * ring[ald];
      }
      for (this.index++; this.pos <= this.index;) {
        let ale = this.pos - (this.index - 1),
          alf = this.prev + (prev - this.prev) * ale;
        alf = alf < -1 ? -1 : alf > 1 ? 1 : alf;
        if (al6 >= int16Array.length) {
          break;
        }
        int16Array[al6++] = Math.round(alf * 32767);
        this.pos += this.step;
      }
      this.prev = prev;
    }
    this.peak = peak;
    if (al6 > 0) {
      this.chunks.push(int16Array.subarray(0, al6));
      this.length += al6;
    }
  }
  take(al1 = this.length) {
    let int16Array = new Int16Array(Math.min(al1, this.length)),
      al3 = 0;
    for (let chunk of this.chunks) {
      if (al3 >= int16Array.length) {
        break;
      }
      let al5 = chunk.subarray(0, int16Array.length - al3);
      int16Array.set(al5, al3);
      al3 += al5.length;
    }
    return int16Array;
  }
};
function getTaps(sampleRate, al2) {
  if (sampleRate <= al2 * 1.05) {
    return new Float32Array([1]);
  }
  let al3 = (0.425 * al2) / sampleRate,
    al4 = Math.ceil((10 * sampleRate) / al2),
    floats = new Float32Array(2 * al4 + 1),
    al6 = 0;
  for (let index = 0; index < floats.length; index++) {
    let al8 = index - al4,
      al9 = al8 === 0 ? 2 * al3 : Math.sin(2 * Math.PI * al3 * al8) / (Math.PI * al8),
      ala = 0.54 - 0.46 * Math.cos((2 * Math.PI * index) / (floats.length - 1));
    floats[index] = al9 * ala;
    al6 += floats[index];
  }
  for (let index = 0; index < floats.length; index++) {
    floats[index] /= al6;
  }
  return floats;
}
function gW(al1, al2, sampleRate) {
  let al4 = Math.floor((al1.length * sampleRate) / al2),
    floats = new Float32Array(al4),
    al6 = al2 / sampleRate;
  for (let index = 0; index < al4; index++) {
    let al8 = index * al6,
      al9 = Math.floor(al8),
      ala = Math.min(al9 + 1, al1.length - 1);
    floats[index] = al1[al9] + (al1[ala] - al1[al9]) * (al8 - al9);
  }
  return floats;
}
function bW(int16Array) {
  let floats = new Float32Array(int16Array.length);
  for (let index = 0; index < int16Array.length; index++) {
    floats[index] = int16Array[index] / 32768;
  }
  return floats;
}
var VALUE_29160 = 29160;
var VALUE_816 = 8;
var VALUE_1604 = 160;
function kW(al1) {
  let al2 = 0;
  for (let index = 0; index < al1.length; index++) {
    let al5 = al1[index] < 0 ? -al1[index] : al1[index];
    if (al5 > al2) {
      al2 = al5;
    }
  }
  if (al2 < VALUE_1604 || al2 >= VALUE_29160) {
    return 1;
  }
  let VALUE_8 = Math.min(VALUE_816, VALUE_29160 / al2);
  for (let index = 0; index < al1.length; index++) {
    let al7 = Math.round(al1[index] * VALUE_8);
    al1[index] = al7 > 32767 ? 32767 : al7 < -32768 ? -32768 : al7;
  }
  return VALUE_8;
}
var VALUE_50007 = 5000;
function yW(int16Array, al2 = 16000) {
  let al3 = int16Array.length * 2,
    bytes = new Uint8Array(44 + al3),
    view = new DataView(bytes.buffer),
    al6 = (al7, al8) => {
      for (let index = 0; index < 4; index++) {
        bytes[al7 + index] = al8.charCodeAt(index);
      }
    };
  al6(0, "RIFF");
  view.setUint32(4, 36 + al3, true);
  al6(8, "WAVE");
  al6(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, al2, true);
  view.setUint32(28, al2 * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  al6(36, "data");
  view.setUint32(40, al3, true);
  for (let index = 0; index < int16Array.length; index++) {
    view.setInt16(44 + index * 2, int16Array[index], true);
  }
  return bytes;
}
var source = yW(new Int16Array(1600));
var wy = class {
  constructor() {
    this.ac = null;
    this.src = null;
    this.idleTimer = 0;
    this.busy = false;
    this.native16k = true;
    this.el = null;
    this.url = "";
    this.elPlaying = false;
    this.seq = 0;
    this.unlocked = false;
    this.elBroken = false;
  }
  context() {
    if (!this.ac) {
      let audioContext = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!audioContext) {
        return null;
      }
      this.ac = new audioContext();
    }
    if (this.ac.state !== "running" && this.ac.state !== "closed") {
      this.ac.resume().catch(() => {});
    }
    clearTimeout(this.idleTimer);
    return this.ac;
  }
  element() {
    if (this.el === null && !this.elBroken && typeof globalThis.Audio == "function") {
      let al1 = new globalThis.Audio();
      al1.preload = "auto";
      al1.setAttribute("playsinline", "");
      this.el = al1;
    }
    return this.elBroken ? null : this.el;
  }
  unlock() {
    if (this.unlocked || this.elPlaying) {
      return;
    }
    let al1 = this.element();
    if (!al1) {
      return;
    }
    this.unlocked = true;
    al1.onended = null;
    al1.onerror = null;
    this.setSource(source);
    let seq = this.seq,
      al3 = al1.play();
    if (al3 && typeof al3.then == "function") {
      al3.then(
        () => {
          if (this.seq === seq && !this.elPlaying) {
            al1.pause();
          }
        },
        () => {
          this.unlocked = false;
        },
      );
    }
  }
  setSource(source) {
    let al2 = this.element();
    if (al2) {
      if (this.url) {
        URL.revokeObjectURL(this.url);
      }
      this.url = URL.createObjectURL(new Blob([source], { type: "audio/wav" }));
      al2.src = this.url;
    }
  }
  get running() {
    return this.unlocked || (!!this.ac && this.ac.state === "running");
  }
  get playing() {
    return this.src !== null || this.elPlaying;
  }
  play(int16Array, al2) {
    if (int16Array.length === 0) {
      return false;
    }
    this.stop();
    let al3 = this.element();
    if (!al3) {
      return this.playBuffer(int16Array, al2);
    }
    let al4 = ++this.seq;
    this.elPlaying = true;
    this.setSource(yW(int16Array));
    al3.volume = 1;
    al3.muted = false;
    let al5 = () => {
      if (this.seq === al4 && this.elPlaying) {
        this.elPlaying = false;
        this.playBuffer(int16Array, al2);
      }
    };
    al3.onended = () => {
      if (this.seq === al4 && this.elPlaying) {
        this.elPlaying = false;
        al2();
      }
    };
    al3.onerror = () => {
      this.elBroken = !this.unlocked;
      al5();
    };
    let al6 = null;
    try {
      al6 = al3.play();
    } catch {
      al5();
      return true;
    }
    if (al6 && typeof al6.then == "function") {
      al6.then(() => {
        this.unlocked = true;
      }, al5);
    }
    return true;
  }
  playBuffer(int16Array, al2) {
    let al3 = this.context();
    if (!al3) {
      return false;
    }
    let al4 = bW(int16Array),
      buffer = null;
    if (this.native16k) {
      try {
        buffer = al3.createBuffer(1, al4.length, 16000);
      } catch {
        this.native16k = false;
      }
    }
    if (buffer) {
      buffer.getChannelData(0).set(al4);
    } else {
      let al7 = gW(al4, 16000, al3.sampleRate);
      buffer = al3.createBuffer(1, al7.length, al3.sampleRate);
      buffer.getChannelData(0).set(al7);
    }
    let bufferSource = al3.createBufferSource();
    bufferSource.buffer = buffer;
    bufferSource.connect(al3.destination);
    bufferSource.onended = () => {
      if (this.src === bufferSource) {
        this.src = null;
        this.idle();
        al2();
      }
    };
    bufferSource.start();
    this.src = bufferSource;
    return true;
  }
  stop() {
    if (this.elPlaying) {
      this.elPlaying = false;
      this.seq++;
      if (this.el) {
        this.el.onended = null;
        this.el.onerror = null;
        this.el.pause();
      }
    }
    let src = this.src;
    if (src) {
      this.src = null;
      src.onended = null;
      try {
        src.stop();
      } catch {}
      this.idle();
    }
  }
  idle() {
    clearTimeout(this.idleTimer);
    this.idleTimer = setTimeout(() => {
      if (!this.src && !this.busy && this.ac && this.ac.state === "running") {
        this.ac.suspend().catch(() => {});
      }
    }, VALUE_50007);
  }
};
var NUMBERS61 = [0, 1, 2, 3, 4];
var NUMBERS62 = [2, 3, 4];
var href2 = new URL("../features/voice/capture-worklet.js", import.meta.url).href;
var VLCM_VOICE_CAPTURE = "vlcm-voice-capture";
var VALUE_1503 = 150;
function _W() {
  let al1 = globalThis;
  return !!(
    al1.navigator &&
    al1.navigator.mediaDevices &&
    typeof al1.navigator.mediaDevices.getUserMedia == "function" &&
    (al1.AudioContext || al1.webkitAudioContext) &&
    al1.isSecureContext !== false
  );
}
function CW(error) {
  let name = error && error.name;
  return name === "NotAllowedError" || name === "SecurityError"
    ? "Trình duyệt chưa cho dùng micro: hãy cho phép micro cho trang game rồi thử lại."
    : name === "NotFoundError" || name === "OverconstrainedError"
      ? "Không tìm thấy micro trên máy."
      : name === "NotReadableError" || name === "AbortError"
        ? "Micro đang bị ứng dụng khác dùng."
        : "Không mở được micro.";
}
var AndRecordView2 = class {
  constructor(getContext) {
    this.getContext = getContext;
    this.stream = null;
    this.nodes = [];
    this.res = null;
    this.ticket = 0;
    this.loaded = new WeakSet();
    this.flushWait = null;
  }
  get active() {
    return this.res !== null;
  }
  async start(al1) {
    this.cancel();
    let al2 = ++this.ticket,
      context = this.getContext();
    if (!context) {
      throw new Error("Không có Web Audio");
    }
    TW("play-and-record");
    let userMedia = await navigator.mediaDevices.getUserMedia({
      audio: {
        channelCount: 1,
        echoCancellation: false,
        noiseSuppression: true,
        autoGainControl: true,
      },
    });
    if (al2 !== this.ticket) {
      xW(userMedia);
      throw Object.assign(new Error("đã huỷ"), { name: "Cancelled" });
    }
    this.stream = userMedia;
    if (context.state !== "running") {
      context.resume().catch(() => {});
    }
    let scriptProcessor,
      res = new yy(context.sampleRate),
      al7 = (data) => {
        if (this.res === res) {
          res.push(data);
          al1(res);
        }
      };
    if (context.audioWorklet && typeof globalThis.AudioWorkletNode == "function") {
      if (!this.loaded.has(context)) {
        await context.audioWorklet.addModule(href2);
        this.loaded.add(context);
      }
      if (al2 !== this.ticket) {
        throw Object.assign(new Error("đã huỷ"), { name: "Cancelled" });
      }
      scriptProcessor = new globalThis.AudioWorkletNode(context, VLCM_VOICE_CAPTURE, {
        numberOfInputs: 1,
        numberOfOutputs: 1,
        channelCount: 1,
        channelCountMode: "explicit",
      });
      scriptProcessor.port.onmessage = (ala) => {
        al7(ala.data);
        if (this.flushWait) {
          this.flushWait();
        }
      };
    } else {
      scriptProcessor = context.createScriptProcessor(2048, 1, 1);
      scriptProcessor.onaudioprocess = (ala) => al7(ala.inputBuffer.getChannelData(0).slice());
    }
    let mediaStreamSource = context.createMediaStreamSource(userMedia),
      gain = context.createGain();
    gain.gain.value = 0;
    mediaStreamSource.connect(scriptProcessor);
    scriptProcessor.connect(gain);
    gain.connect(context.destination);
    this.nodes = [mediaStreamSource, scriptProcessor, gain];
    this.res = res;
  }
  async finish() {
    let res = this.res,
      node = this.nodes[1];
    if (res && node && node.port) {
      await new Promise((resolve) => {
        let timer = setTimeout(resolve, VALUE_1503);
        this.flushWait = () => {
          clearTimeout(timer);
          resolve();
        };
        node.port.postMessage("stop");
      });
      this.flushWait = null;
    }
    this.release();
    return res;
  }
  cancel() {
    this.ticket++;
    this.release();
  }
  release() {
    this.res = null;
    for (let node of this.nodes) {
      try {
        node.disconnect();
      } catch {}
    }
    if (this.nodes[1] && this.nodes[1].port) {
      this.nodes[1].port.onmessage = null;
      this.nodes[1].port.postMessage("stop");
    }
    this.nodes = [];
    if (this.stream) {
      xW(this.stream);
      this.stream = null;
    }
    TW("playback");
  }
};
export { AndRecordView2, CW, NUMBERS61, NUMBERS62, UC, _W, kW, mW, pW, wy };
