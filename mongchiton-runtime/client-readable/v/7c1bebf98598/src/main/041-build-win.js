import "./040-get-pc-guides.js";
import { a as getWin } from "../settings/canvas-window.js";
import { c as getRoot2, d as a7q, i as getWoundFrame } from "../ui-kit/drawer-controls.js";
import { b as buildListRow } from "../core/list-row.js";
import { h as buildEvent } from "../hud/hud-frame.js";
import { a as buildTouch3 } from "../ui-kit/touch-mode.js";
import { CAM_NANG, buildOn3, kx } from "./040-get-pc-guides.js";
function buildWin6(al1, al2) {
  let al3 = al1.ui,
    { game } = al1,
    al5 = 24,
    list = [
      {
        title: "Trợ Chiến",
        run: () => {
          let trochien = game.trochien;
          if (trochien && typeof trochien.open == "function" && trochien.intro) {
            trochien.open();
            setTimeout(() => trochien.intro.replay(), 300);
          }
        },
      },
      ...kx
        .filter((item) => !item.mobile)
        .map((item) => ({ title: item.title, run: () => al2(item.key) })),
      {
        title: "Rút TPoint",
        run: () => {
          let withdraw = game.withdraw;
          if (withdraw && withdraw.guide) {
            withdraw.guide.start(0);
          }
        },
      },
    ],
    w = 300,
    h = 74 + list.length * al5 + 16,
    win = null;
  function buildWin() {
    win = getWin(al3, { kind: "panel", title: CAM_NANG, w: w, h: h, className: "cnang-win" });
    win.body.append(
      a7q(
        getRoot2("div", "cnang-head t-tip", "Bấm một mục để xem lại hướng dẫn."),
        12,
        12,
        w - 24,
        20,
      ),
    );
    let woundFrame = getWoundFrame("box", 10, 36, w - 20, list.length * al5 + 8);
    list.forEach((item, index) => {
      let listRow = buildListRow(
        a7q(getRoot2("div", "cnang-row"), 4, 4 + index * al5, w - 28, al5 - 2),
      );
      listRow.append(
        getRoot2("span", "cnang-so", index + 1 + "."),
        getRoot2("span", "cnang-ten", item.title),
      );
      listRow.addEventListener("click", () => {
        win.close();
        item.run();
      });
      woundFrame.append(listRow);
    });
    win.body.append(woundFrame);
  }
  let btn = buildEvent({
    key: "cam-nang",
    order: 1002,
    className: "ev-cam-nang",
    label: CAM_NANG,
    cross: true,
    tip: () => "Xem lại các hướng dẫn",
    onClick: () => open(),
  });
  function open() {
    if (!buildOn3()) {
      if (!win) {
        buildWin();
      }
      win.open();
    }
  }
  let ald = () => btn.show(!buildTouch3() && !buildOn3());
  al1.bus.on("scene:enter", ald);
  ald();
  return { open: open, btn: btn };
}
var MQ = Object.freeze([
  { mime: "video/webm;codecs=vp9,opus", ext: "webm" },
  { mime: "video/webm;codecs=vp8,opus", ext: "webm" },
  { mime: "video/webm", ext: "webm" },
  { mime: "video/mp4;codecs=avc1,mp4a", ext: "mp4" },
  { mime: "video/mp4", ext: "mp4" },
]);
function NQ(mediaRecorder) {
  if (!mediaRecorder || typeof mediaRecorder.isTypeSupported != "function") {
    return null;
  }
  for (let al2 of MQ) {
    try {
      if (mediaRecorder.isTypeSupported(al2.mime)) {
        return al2;
      }
    } catch {}
  }
  return null;
}
function getSupport(win, al2) {
  let format = win ? NQ(win.MediaRecorder) : null,
    mediaDevices = win && win.navigator && win.navigator.mediaDevices,
    tab = !!(mediaDevices && typeof mediaDevices.getDisplayMedia == "function"),
    canvas = !!(al2 && typeof al2.captureStream == "function");
  return { ok: !!format && (tab || canvas), format: format, tab: tab, canvas: canvas };
}
var qc = (al1) => String(al1).padStart(2, "0");
function yx(stopMs) {
  let al2 = Math.max(0, Math.floor(stopMs / 1000));
  return qc(Math.floor(al2 / 60)) + ":" + qc(al2 % 60);
}
function getName2(startDate, ext) {
  let al3 = startDate.getFullYear() + qc(startDate.getMonth() + 1) + qc(startDate.getDate()),
    al4 = qc(startDate.getHours()) + qc(startDate.getMinutes()) + qc(startDate.getSeconds());
  return "VLCM-" + al3 + "-" + al4 + "." + ext;
}
var ID_440786851 = 440786851;
var ID_408125543 = 408125543;
var ID_357149030 = 357149030;
var ID_2807729 = 2807729;
var ID_17545 = 17545;
var ID_524531317 = 524531317;
function fb(al1, start) {
  if (start >= al1.length) {
    return null;
  }
  let al3 = al1[start],
    len = 1;
  for (; len <= 4 && (al3 & (128 >> (len - 1))) === 0;) {
    len++;
  }
  if (len > 4 || start + len > al1.length) {
    return null;
  }
  let id = 0;
  for (let index = 0; index < len; index++) {
    id = id * 256 + al1[start + index];
  }
  return { id: id, len: len };
}
function pb(al1, al2) {
  if (al2 >= al1.length) {
    return null;
  }
  let al3 = al1[al2],
    len = 1;
  for (; len <= 8 && (al3 & (128 >> (len - 1))) === 0;) {
    len++;
  }
  if (len > 8 || al2 + len > al1.length) {
    return null;
  }
  let size = al3 & (255 >> len),
    unknown = size === 255 >> len;
  for (let index = 1; index < len; index++) {
    size = size * 256 + al1[al2 + index];
    unknown = unknown && al1[al2 + index] === 255;
  }
  return { size: size, len: len, unknown: unknown };
}
function e4(al1, al2) {
  let bytes = new Uint8Array(al2),
    al4 = al1;
  for (let al5 = al2 - 1; al5 >= 0; al5--) {
    bytes[al5] = al4 % 256;
    al4 = Math.floor(al4 / 256);
  }
  bytes[0] |= 128 >> (al2 - 1);
  return bytes;
}
function n4(al1, len) {
  let len2 = Math.max(1, len);
  for (; len2 < 8 && al1 >= 2 ** (7 * len2) - 1;) {
    len2++;
  }
  return len2;
}
function GQ(list) {
  let al2 = list.reduce((total, al6) => total + al6.length, 0),
    bytes = new Uint8Array(al2),
    al4 = 0;
  for (let al5 of list) {
    bytes.set(al5, al4);
    al4 += al5.length;
  }
  return bytes;
}
function qQ(al1, al2, size) {
  let al4 = 0;
  for (let index = 0; index < size; index++) {
    al4 = al4 * 256 + al1[al2 + index];
  }
  return al4;
}
function KQ(bytes, stopMs) {
  let al3 = bytes,
    start = 0,
    al5 = fb(al3, start);
  if (!al5 || al5.id !== ID_440786851) {
    return null;
  }
  let al6 = pb(al3, start + al5.len);
  if (!al6 || al6.unknown) {
    return null;
  }
  start += al5.len + al6.len + al6.size;
  let al7 = fb(al3, start);
  if (!al7 || al7.id !== ID_408125543) {
    return null;
  }
  let al8 = start + al7.len,
    al9 = pb(al3, al8);
  if (!al9) {
    return null;
  }
  start = al8 + al9.len;
  let record = null;
  for (; start < al3.length;) {
    let all = fb(al3, start),
      alm = all && pb(al3, start + all.len);
    if (!all || !alm || all.id === ID_524531317) {
      return null;
    }
    if (all.id === ID_357149030) {
      if (alm.unknown) {
        return null;
      }
      record = {
        start: start,
        idLen: all.len,
        sizeLen: alm.len,
        dataStart: start + all.len + alm.len,
        size: alm.size,
      };
      break;
    }
    if (alm.unknown) {
      return null;
    }
    start += all.len + alm.len + alm.size;
  }
  if (!record || record.dataStart + record.size > al3.length) {
    return null;
  }
  let alb = 1000000,
    alc = -1,
    size = 0,
    used = record.dataStart + record.size;
  for (let dataStart = record.dataStart; dataStart < used;) {
    let alo = fb(al3, dataStart),
      alp = alo && pb(al3, dataStart + alo.len);
    if (!alo || !alp || alp.unknown || dataStart + alo.len + alp.len + alp.size > used) {
      return null;
    }
    let alq = dataStart + alo.len + alp.len;
    if (alo.id === ID_2807729 && alp.size >= 1 && alp.size <= 6) {
      alb = qQ(al3, alq, alp.size) || alb;
    } else {
      if (alo.id === ID_17545 && (alp.size === 4 || alp.size === 8)) {
        alc = alq;
        size = alp.size;
      }
    }
    dataStart = alq + alp.size;
  }
  let alf = (Math.max(0, stopMs) * 1000000) / alb;
  if (alc >= 0) {
    let bytes = al3.slice(0, used),
      view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    if (size === 8) {
      view.setFloat64(alc, alf);
    } else {
      view.setFloat32(alc, alf);
    }
    return { bytes: bytes, used: used };
  }
  let bytes2 = new Uint8Array(11);
  bytes2[0] = 68;
  bytes2[1] = 137;
  bytes2[2] = 136;
  new DataView(bytes2.buffer).setFloat64(3, alf);
  let alh = record.size + bytes2.length,
    ali = e4(alh, n4(alh, record.sizeLen)),
    alj = bytes2.length + ali.length - record.sizeLen,
    list = [];
  if (al9.unknown) {
    list.push(al3.subarray(0, record.start));
  } else {
    let alu = al9.size + alj;
    list.push(
      al3.subarray(0, al8),
      e4(alu, n4(alu, al9.len)),
      al3.subarray(al8 + al9.len, record.start),
    );
  }
  list.push(
    al3.subarray(record.start, record.start + record.idLen),
    ali,
    al3.subarray(record.dataStart, used),
    bytes2,
  );
  return { bytes: GQ(list), used: used };
}
async function $Q(al1, stopMs) {
  if (!/webm/.test(al1.type) || al1.size === 0) {
    return al1;
  }
  try {
    let al3 = al1.slice(0, Math.min(al1.size, 65536)),
      bytes = new Uint8Array(await al3.arrayBuffer()),
      al5 = KQ(bytes, stopMs);
    return al5 ? new Blob([al5.bytes, al1.slice(al5.used)], { type: al1.type }) : al1;
  } catch {
    return al1;
  }
}
var mb = class {
  constructor(env) {
    this.env = env;
    this.state = "idle";
    this.support = getSupport(env.win, env.canvas());
    this.blob = null;
    this.url = "";
    this.name = "";
    this.durationMs = 0;
    this.downloaded = false;
    this.startAt = 0;
    this.startDate = null;
    this.rec = null;
    this.chunks = [];
    this.tracks = [];
    this.tapped = false;
    this.tick = 0;
    this.limit = 0;
    this.stopReason = "";
    this.stopMs = 0;
  }
  elapsed() {
    return this.state === "rec"
      ? Math.min(60000, Date.now() - this.startAt)
      : this.state === "stopping"
        ? this.stopMs
        : this.durationMs;
  }
  toggle() {
    if (this.state === "rec") {
      this.stop("user");
    } else {
      if (this.state === "idle" || this.state === "done") {
        this.start();
      }
    }
  }
  start() {
    if (!(!this.support.ok || (this.state !== "idle" && this.state !== "done"))) {
      if (this.state === "done" && !this.downloaded) {
        this.env.confirm(this.env.text.confirmNew, () => {
          if (this.state === "done") {
            this.begin();
          }
        });
        return;
      }
      this.begin();
    }
  }
  drop() {
    if (this.url) {
      try {
        this.env.win.URL.revokeObjectURL(this.url);
      } catch {}
    }
    this.blob = null;
    this.url = "";
    this.name = "";
    this.durationMs = 0;
    this.downloaded = false;
  }
  async begin() {
    let { env } = this;
    this.drop();
    this.state = "starting";
    env.changed();
    let getVideoTrack = null,
      audioTracks = [],
      mediaDevices = env.win.navigator && env.win.navigator.mediaDevices;
    if (!env.mobile && this.support.tab && mediaDevices) {
      try {
        let displayMedia = await mediaDevices.getDisplayMedia({
          video: { frameRate: 30, width: { max: 1920 }, height: { max: 1080 } },
          audio: true,
          preferCurrentTab: true,
          selfBrowserSurface: "include",
          surfaceSwitching: "exclude",
          systemAudio: "exclude",
          monitorTypeSurfaces: "exclude",
        });
        getVideoTrack = displayMedia.getVideoTracks()[0] || null;
        audioTracks = displayMedia.getAudioTracks();
        if (!getVideoTrack) {
          displayMedia.getTracks().forEach((getTrack) => getTrack.stop());
        }
      } catch (error) {
        getVideoTrack = null;
        if (error && error.name === "NotAllowedError") {
          env.notice(env.text.noTab);
        }
      }
    }
    if (!getVideoTrack) {
      let alb = env.canvas();
      if (alb && typeof alb.captureStream == "function") {
        try {
          getVideoTrack = alb.captureStream(30).getVideoTracks()[0] || null;
        } catch {
          getVideoTrack = null;
        }
      }
    }
    if (!getVideoTrack) {
      audioTracks.forEach((audioTrack) => audioTrack.stop());
      this.state = "idle";
      env.notice(env.text.failed);
      env.changed();
      return;
    }
    let audioTracks2 = audioTracks;
    if (audioTracks2.length === 0) {
      let alc = env.tapAudio();
      if (alc && typeof alc.getAudioTracks == "function") {
        audioTracks2 = alc.getAudioTracks();
        this.tapped = true;
      }
    }
    this.tracks = [getVideoTrack, ...audioTracks];
    let al6 = new env.win.MediaStream([getVideoTrack, ...audioTracks2]),
      format = this.support.format,
      rec;
    try {
      rec = new env.win.MediaRecorder(al6, {
        mimeType: format.mime,
        videoBitsPerSecond: 2500000,
        audioBitsPerSecond: 128000,
      });
    } catch {
      this.release();
      this.state = "idle";
      env.notice(env.text.failed);
      env.changed();
      return;
    }
    this.rec = rec;
    this.chunks = [];
    rec.ondataavailable = (ald) => {
      if (ald.data && ald.data.size > 0) {
        this.chunks.push(ald.data);
      }
    };
    rec.onerror = () => this.stop("error");
    rec.onstop = () => this.finish();
    getVideoTrack.addEventListener("ended", () => this.stop("user"));
    try {
      rec.start(1000);
    } catch {
      this.rec = null;
      this.release();
      this.state = "idle";
      env.notice(env.text.failed);
      env.changed();
      return;
    }
    this.startAt = Date.now();
    this.startDate = new Date(this.startAt);
    this.name = getName2(this.startDate, format.ext);
    this.state = "rec";
    this.tick = env.win.setInterval(() => env.changed(), 1000);
    this.limit = env.win.setTimeout(() => this.stop("auto"), 60000);
    env.notice(env.text.started);
    env.changed();
  }
  release() {
    for (let track of this.tracks) {
      try {
        track.stop();
      } catch {}
    }
    this.tracks = [];
    if (this.tapped) {
      this.tapped = false;
      this.env.untapAudio();
    }
  }
  stop(stopReason) {
    if (this.state !== "rec") {
      return;
    }
    let { win } = this.env;
    win.clearInterval(this.tick);
    win.clearTimeout(this.limit);
    this.tick = 0;
    this.limit = 0;
    this.stopReason = stopReason;
    this.stopMs = stopReason === "auto" ? 60000 : Math.min(60000, Date.now() - this.startAt);
    this.state = "stopping";
    let rec = this.rec;
    try {
      if (rec && rec.state !== "inactive") {
        rec.stop();
      } else {
        this.finish();
      }
    } catch {
      this.finish();
    }
    this.release();
    this.env.changed();
  }
  async finish() {
    if (this.state !== "stopping") {
      return;
    }
    let { env } = this;
    this.rec = null;
    let chunks = this.chunks;
    this.chunks = [];
    let stopReason = this.stopReason,
      stopMs = this.stopMs;
    if (chunks.length === 0) {
      this.state = "idle";
      this.name = "";
      env.notice(env.text.failed);
      env.changed();
      return;
    }
    let al5 = new env.win.Blob(chunks, { type: this.support.format.mime.split(";")[0] }),
      blob = await $Q(al5, stopMs);
    this.blob = blob;
    this.url = env.win.URL.createObjectURL(blob);
    this.durationMs = stopMs;
    this.downloaded = false;
    this.state = "done";
    if (stopReason === "error") {
      env.notice(env.text.failed);
    } else {
      if (stopReason === "auto") {
        env.notice(env.text.stoppedAuto);
      } else {
        if (stopReason === "user") {
          env.notice(env.text.stopped(yx(stopMs)));
        }
      }
    }
    env.changed();
    if (stopReason === "net") {
      this.download();
    }
  }
  download() {
    if (this.state !== "done" || !this.url) {
      return;
    }
    let { doc } = this.env,
      link = doc.createElement("a");
    link.href = this.url;
    link.download = this.name;
    link.style.display = "none";
    doc.body.appendChild(link);
    link.click();
    link.remove();
    this.downloaded = true;
    this.env.notice(this.env.text.saved(this.name));
    this.env.changed();
  }
};
var VALUE_1000 = 1000;
function Ys(al1, className, textContent) {
  let element = document.createElement(al1);
  element.className = className;
  if (textContent !== undefined) {
    element.textContent = textContent;
  }
  return element;
}
export { VALUE_1000, Ys, buildWin6, mb, yx };
