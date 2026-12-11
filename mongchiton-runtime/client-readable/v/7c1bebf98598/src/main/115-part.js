import "./114-and-record-view.js";
import { a as a97 } from "../core/feature-registry.js";
import { e as VL_RAW } from "../ui-kit/ui-scale.js";
import { f as buildTip3 } from "../hud/hud-frame.js";
import { a as akc } from "../ui-kit/art-cache.js";
import {
  AndRecordView2,
  CW,
  NUMBERS61,
  NUMBERS62,
  UC,
  _W,
  kW,
  mW,
  pW,
  wy,
} from "./114-and-record-view.js";
function TW(type) {
  let audioSession = globalThis.navigator && globalThis.navigator.audioSession;
  if (audioSession && audioSession.type !== type) {
    try {
      audioSession.type = type;
    } catch {}
  }
}
function xW(stream) {
  for (let getTrack of stream.getTracks()) {
    getTrack.stop();
  }
}
var VALUE_10011 = 100;
var VALUE_4011 = 40;
var VALUE_200006 = 20000;
var VALUE_25005 = 2500;
var VALUE_329 = 3;
var VALUE_2422 = 24;
var VALUE_2009 = 200;
var VALUE_344 = 34;
var VALUE_330 = 3;
var VALUE_803 = 80;
var Yn = {
  tip: "Giữ để nói, thả tay để gửi tin nhắn thoại",
  opening: "Đang mở micro...",
  recording: (clock, al2) => "Đang ghi âm " + clock + "\x22/" + al2 + "\x22",
  hintSend: "Thả tay để gửi, kéo ra ngoài để huỷ",
  hintCancel: "Thả tay để huỷ",
  badChannel: "Kênh này không gửi được tin nhắn thoại",
  noTarget: "Chưa chọn người nhận: bấm vào tên trong khung chat hoặc gõ /w tên",
  tooShort: "Nói quá ngắn",
  holdLonger: "Giữ nút để nói",
  insecure: "Micro chỉ dùng được khi vào game qua https hoặc localhost",
  disabled: "Máy chủ đang tắt tin nhắn thoại",
  sending: "Tin nhắn thoại trước đang gửi, hãy đợi một chút",
  badData: "Tin nhắn thoại không hợp lệ",
  timeout: "Gửi tin nhắn thoại quá lâu, đã huỷ",
  expired: "Tin nhắn thoại đã quá hạn",
  busy: "Máy chủ đang bận, hãy bấm nghe lại sau",
  mute: "Tắt tiếng thoại",
  unmute: "Bật tiếng thoại",
  unlock: "Bấm vào màn hình để nghe tin nhắn thoại",
};
function Oa(al1, className, textContent) {
  let element = document.createElement(al1);
  element.className = className;
  if (textContent) {
    element.textContent = textContent;
  }
  return element;
}
a97({
  name: "voice",
  init(al1) {
    al1.addStyle("css/voice.css");
    let { socket, bus } = al1,
      emitNotice = (text) => bus.emit("notice", { type: 1, text: text }),
      al5 = () => (al1.game.self ? al1.game.self.id : 0),
      al6 = () => al1.game.chatBox || null,
      record = { enabled: true, maxMs: 15000, minMs: 500 },
      set = new Set(),
      al9 = new wy(),
      andRecordView = new AndRecordView2(() => al9.context()),
      map = new Map(),
      map2 = new Map(),
      ids = [],
      record2 = null,
      id = 0,
      alg = 0,
      timer = 0,
      ali = null,
      alj = false;
    function alk(record) {
      for (map.set(record.id, record); map.size > VALUE_2009;) {
        let alP = map.keys().next().value,
          alQ = map.get(alP);
        map.delete(alP);
        clearTimeout(alQ.timer);
      }
    }
    function all(record) {
      record.usedAt = ++alg;
      let map2 = [...map.values()].filter((item) => item.data);
      if (map2.length > VALUE_2422) {
        map2.sort((left, right) => left.usedAt - right.usedAt);
        for (let alQ of map2.slice(0, map2.length - VALUE_2422)) {
          if (alQ !== record2) {
            alQ.data = null;
            alQ.state = "new";
          }
        }
      }
    }
    function buildUnread(record) {
      for (let alP of record.els) {
        alP.classList.toggle("is-unread", !record.read);
        alP.classList.toggle("is-playing", record2 === record);
        alP.classList.toggle("is-loading", record.state === "loading" && id === record.id);
        alP.classList.toggle("is-gone", record.state === "gone");
      }
    }
    function buildText(record) {
      let textElement = Oa("span", "sx-text vc-text"),
        bubbleElement = Oa("button", "vc-bubble");
      bubbleElement.type = "button";
      let alR = Math.max(1, Math.round(record.durMs / 1000));
      bubbleElement.style.width = Math.min(VALUE_803, VALUE_344 + VALUE_330 * alR) + "px";
      bubbleElement.append(
        Oa("span", "vc-ico"),
        Oa("span", "vc-len", alR + "\x22"),
        Oa("span", "vc-dot"),
      );
      bubbleElement.setAttribute("aria-label", "Tin nhắn thoại " + alR + " giây");
      bubbleElement.addEventListener("click", (event) => {
        event.stopPropagation();
        bubbleElement.blur();
        alp(record);
      });
      record.els.add(bubbleElement);
      textElement.append(bubbleElement);
      buildUnread(record);
      return textElement;
    }
    function alo(record) {
      if (!(record.data || record.state === "loading" || record.state === "gone")) {
        record.state = "loading";
        record.buf = new Uint8Array(record.size);
        record.got = 0;
        clearTimeout(record.timer);
        record.timer = setTimeout(() => {
          if (record.state === "loading") {
            record.state = "new";
            if (id === record.id) {
              id = 0;
              emitNotice(Yn.busy);
            }
            buildUnread(record);
            alw();
          }
        }, VALUE_200006);
        socket.send(2322, (writer) => writer.u32(record.id));
        socket.flush();
        buildUnread(record);
      }
    }
    function alp(record) {
      al9.context();
      if (record2 === record) {
        emitVoicePlaying3();
        return;
      }
      if (record.state === "gone") {
        emitNotice(Yn.expired);
        return;
      }
      emitVoicePlaying(record);
    }
    function emitVoicePlaying(record) {
      if (andRecordView.active || record4) {
        return;
      }
      id = record.id;
      if (!record.data) {
        alo(record);
        buildUnread(record);
        return;
      }
      let alP = mW(record.data);
      if (!alP) {
        record.state = "gone";
        buildUnread(record);
        return;
      }
      let record3 = record2;
      record2 = record;
      id = 0;
      record.read = true;
      all(record);
      if (!al9.play(alP, () => emitVoicePlaying2(record))) {
        record2 = null;
      }
      if (record3 && record3 !== record) {
        buildUnread(record3);
      }
      buildUnread(record);
      buildAlt();
      bus.emit("voice:playing", { id: record.id, on: true });
      setTimeout(() => {
        if (record2 === record && !al9.running && !alj) {
          alj = true;
          emitNotice(Yn.unlock);
        }
      }, 400);
    }
    function emitVoicePlaying2(record) {
      if (record2 === record) {
        record2 = null;
        buildUnread(record);
        bus.emit("voice:playing", { id: record.id, on: false });
      }
      buildAlt();
      alw();
    }
    function emitVoicePlaying3() {
      let record = record2;
      al9.stop();
      record2 = null;
      ids.length = 0;
      if (record) {
        buildUnread(record);
        bus.emit("voice:playing", { id: record.id, on: false });
      }
      buildAlt();
    }
    function buildAlt() {
      clearInterval(timer);
      if (ali) {
        for (let alQ of ali.els) {
          alQ.classList.remove("is-alt");
        }
        ali = null;
      }
      if (!record2) {
        return;
      }
      let alO = record2;
      ali = alO;
      let flag = false;
      timer = setInterval(() => {
        flag = !flag;
        for (let alR of alO.els) {
          alR.classList.toggle("is-alt", flag);
        }
      }, 300);
    }
    function alv() {
      let settings = al1.game.settings;
      return !!settings && settings.on("voiceAuto");
    }
    function alw() {
      if (!(record2 || id || record4)) {
        for (; ids.length > 0;) {
          let record = map.get(ids[0]);
          if (!record || record.read || record.state === "gone" || set.has(record.from)) {
            ids.shift();
            continue;
          }
          ids.shift();
          emitVoicePlaying(record);
          return;
        }
      }
    }
    socket.on(2340, (reader) => {
      let enabled = reader.u8() === 1,
        maxMs = reader.u16(),
        minMs = reader.u16(),
        list = [];
      for (let alT = reader.u8(); alT > 0; alT--) {
        list.push(reader.u32());
      }
      if (!reader.bad) {
        record.enabled = enabled;
        record.maxMs = maxMs;
        record.minMs = minMs;
        set.clear();
        for (let alU of list) {
          set.add(alU);
        }
        for (let alV of set2) {
          alV.classList.toggle("is-off", !enabled);
        }
      }
    });
    socket.on(2342, (reader) => {
      let record = {
        id: reader.u32(),
        channel: reader.u8(),
        flags: reader.u8(),
        from: reader.u32(),
        fromName: reader.str(),
        to: reader.u32(),
        toName: reader.str(),
        durMs: reader.u16(),
        size: reader.u32(),
      };
      if (reader.bad || record.id === 0 || map.has(record.id)) {
        return;
      }
      let read = record.from === al5(),
        record2 = {
          ...record,
          data: null,
          buf: null,
          got: 0,
          state: "new",
          read: read,
          els: new Set(),
          retries: 0,
          timer: 0,
          usedAt: 0,
        };
      if (read && map2.has(record.id)) {
        record2.data = map2.get(record.id);
        record2.state = "ready";
        map2.delete(record.id);
      }
      alk(record2);
      let alS = al6();
      if (!alS) {
        akc.warn(
          "voice",
          "không có khung chat mở rộng (features/social): không hiện được tin nhắn thoại",
        );
        return;
      }
      alS.addLine({
        channel: record.channel,
        fromId: record.from,
        fromName: record.fromName,
        toId: record.to,
        toName: record.toName,
        content: buildText(record2),
      });
      if (
        !read &&
        !(record.flags & 1) &&
        NUMBERS62.includes(record.channel) &&
        alv() &&
        !set.has(record.from)
      ) {
        ids.push(record2.id);
        alo(record2);
        alw();
      }
    });
    socket.on(2343, (reader) => {
      let alP = reader.u32(),
        alQ = reader.u32(),
        alR = reader.u32();
      if (reader.bad) {
        return;
      }
      let record = map.get(alP),
        left = reader.left;
      if (
        !(
          !record ||
          record.state !== "loading" ||
          alQ !== record.size ||
          alR !== record.got ||
          alR + left > alQ
        ) &&
        (record.buf.set(
          new Uint8Array(reader.view.buffer, reader.view.byteOffset + reader.p, left),
          alR,
        ),
        (record.got += left),
        !(record.got < alQ))
      ) {
        clearTimeout(record.timer);
        if (!UC(record.buf, record.durMs)) {
          record.state = "gone";
          record.buf = null;
          buildUnread(record);
          return;
        }
        record.data = record.buf;
        record.buf = null;
        record.state = "ready";
        all(record);
        buildUnread(record);
        if (id === record.id) {
          emitVoicePlaying(record);
        } else {
          alw();
        }
      }
    });
    socket.on(2344, (reader) => {
      let alP = reader.u32(),
        alQ = reader.u8(),
        record = map.get(alP);
      if (!(reader.bad || !record)) {
        clearTimeout(record.timer);
        record.buf = null;
        if (alQ === 3 && record.retries < VALUE_329) {
          record.retries++;
          record.state = "new";
          record.timer = setTimeout(() => {
            if (id === record.id || ids.includes(record.id)) {
              alo(record);
            }
          }, VALUE_25005);
        } else {
          record.state = alQ === 3 ? "new" : "gone";
          if (id === record.id) {
            id = 0;
            emitNotice(alQ === 3 ? Yn.busy : Yn.expired);
          }
        }
        buildUnread(record);
        alw();
      }
    });
    let record3 = null;
    socket.on(2341, (reader) => {
      let alP = reader.u32(),
        alQ = reader.u8(),
        alR = reader.u32();
      if (reader.bad || !record3 || record3.nonce !== alP) {
        return;
      }
      let alS = record3;
      record3 = null;
      clearTimeout(alS.timer);
      for (let alT of set2) {
        alT.classList.remove("is-sending");
      }
      if (alQ === 0) {
        map2.set(alR, alS.data);
        if (map2.size > 8) {
          map2.delete(map2.keys().next().value);
        }
      } else {
        if (alQ === 3) {
          emitNotice(Yn.badData);
        } else {
          if (alQ === 4) {
            emitNotice(Yn.disabled);
          } else {
            if (alQ === 5) {
              emitNotice(Yn.timeout);
            }
          }
        }
      }
    });
    function buildSending(alO, channel, target) {
      let page = Math.min(record.maxMs, Math.floor(alO.length / 16)),
        alS = alO.subarray(0, page * 16);
      kW(alS);
      let data = pW(alS),
        nonce = (Math.floor(Math.random() * 4294967294) + 1) >>> 0;
      record3 = { nonce: nonce, data: data, off: 0, timer: 0 };
      for (let alX of set2) {
        alX.classList.add("is-sending");
      }
      socket.send(2320, (writer) =>
        writer.u32(nonce).u8(channel).str(target).u16(page).u32(data.length),
      );
      let alV = record3,
        buildSending = () => {
          if (record3 !== alV || alV.off >= data.length) {
            return;
          }
          let alY = data.subarray(alV.off, Math.min(alV.off + 16384, data.length));
          socket.send(2321, (writer) => {
            writer.u32(nonce).u32(alV.off);
            writer.ensure(alY.length);
            writer.buf.set(alY, writer.len);
            writer.len += alY.length;
          });
          socket.flush();
          alV.off += alY.length;
          if (alV.off < data.length) {
            alV.timer = setTimeout(buildSending, VALUE_10011);
          } else {
            alV.timer = setTimeout(() => {
              if (record3 === alV) {
                record3 = null;
                for (let alZ of set2) {
                  alZ.classList.remove("is-sending");
                }
              }
            }, 30000);
          }
        };
      buildSending();
    }
    let recElement = Oa("div", "vc-rec hidden"),
      recIcoElement = Oa("span", "vc-rec-ico"),
      recTimeElement = Oa("div", "vc-rec-time"),
      recHintElement = Oa("div", "vc-rec-hint");
    recElement.append(recIcoElement, recTimeElement, recHintElement);
    al1.ui.append(recElement);
    let record4 = null;
    function buildCancel() {
      if (!record4) {
        recElement.classList.add("hidden");
        return;
      }
      recElement.classList.remove("hidden");
      recElement.classList.toggle("is-cancel", record4.cancel);
      recIcoElement.classList.toggle("is-loud", record4.loud);
      recTimeElement.textContent = record4.ready
        ? Yn.recording(Math.floor(record4.ms / 1000), Math.round(record.maxMs / 1000))
        : Yn.opening;
      recHintElement.textContent = record4.cancel ? Yn.hintCancel : Yn.hintSend;
    }
    function buildOn(btn, event) {
      if (record4) {
        return;
      }
      if (!record.enabled) {
        emitNotice(Yn.disabled);
        return;
      }
      if (record3) {
        emitNotice(Yn.sending);
        return;
      }
      let alQ = al6(),
        channel = alQ ? alQ.sendChannel() : 0,
        target = channel === 2 && alQ ? alQ.whisperTarget() : "";
      if (!NUMBERS61.includes(channel)) {
        emitNotice(Yn.badChannel);
        return;
      }
      if (channel === 2 && !target) {
        emitNotice(Yn.noTarget);
        return;
      }
      if (!_W()) {
        emitNotice(Yn.insecure);
        return;
      }
      emitVoicePlaying3();
      al9.busy = true;
      al9.context();
      record4 = {
        btn: btn,
        pointer: event.pointerId,
        channel: channel,
        target: target,
        cancel: false,
        ready: false,
        ms: 0,
        loud: false,
      };
      bus.emit("audio:duck", { on: true });
      btn.classList.add("is-on");
      buildCancel();
      let alT = record4;
      andRecordView
        .start((alU) => {
          if (record4 === alT) {
            alT.ms = alU.length / 16;
            alT.loud = alU.peak > 0.08;
            if (alT.ms >= record.maxMs) {
              buildOn2(false);
              return;
            }
            buildCancel();
          }
        })
        .then(() => {
          if (record4 === alT) {
            alT.ready = true;
            buildCancel();
          } else {
            andRecordView.cancel();
          }
        })
        .catch((error) => {
          if (!(error && error.name === "Cancelled")) {
            akc.warn("voice", "không mở được micro:", error);
            if (record4 === alT) {
              buildOn2(true);
            }
            emitNotice(CW(error));
          }
        });
    }
    function alG(event) {
      if (!record4 || event.pointerId !== record4.pointer) {
        return;
      }
      let rect = record4.btn.getBoundingClientRect(),
        cancel =
          event.clientX < rect.left - VALUE_4011 ||
          event.clientX > rect.right + VALUE_4011 ||
          event.clientY < rect.top - VALUE_4011 ||
          event.clientY > rect.bottom + VALUE_4011;
      if (cancel !== record4.cancel) {
        record4.cancel = cancel;
        buildCancel();
      }
    }
    async function buildOn2(alO) {
      let alP = record4;
      if (!alP) {
        return;
      }
      record4 = null;
      alP.btn.classList.remove("is-on");
      buildCancel();
      if (alO || alP.cancel || !alP.ready) {
        andRecordView.cancel();
        bus.emit("audio:duck", { on: false });
        al9.busy = false;
        al9.idle();
        if (!alO && !alP.cancel && !alP.ready) {
          emitNotice(Yn.holdLonger);
        }
        alw();
        return;
      }
      let alQ = await andRecordView.finish();
      bus.emit("audio:duck", { on: false });
      al9.busy = false;
      al9.idle();
      let alR = alQ ? Math.min(record.maxMs, Math.floor(alQ.length / 16)) : 0;
      if (alR < record.minMs) {
        emitNotice(Yn.tooShort);
      } else {
        buildSending(alQ.take(alR * 16), alP.channel, alP.target);
      }
      alw();
    }
    let set2 = new Set();
    function buildMic(className = "") {
      let btn = Oa("button", ("vc-mic " + VL_RAW + "\x20" + className).trim());
      btn.type = "button";
      btn.setAttribute("aria-label", Yn.tip);
      btn.classList.toggle("is-off", !record.enabled);
      btn.addEventListener("pointerdown", (event) => {
        if (!(event.pointerType === "mouse" && event.button !== 0)) {
          event.preventDefault();
          event.stopPropagation();
          if (typeof btn.setPointerCapture == "function") {
            try {
              btn.setPointerCapture(event.pointerId);
            } catch {}
          }
          buildOn(btn, event);
        }
      });
      btn.addEventListener("pointermove", alG);
      btn.addEventListener("pointerup", (event) => {
        if (record4 && record4.btn === btn && event.pointerId === record4.pointer) {
          alG(event);
          buildOn2(false);
        }
      });
      btn.addEventListener("pointercancel", () => {
        if (record4 && record4.btn === btn) {
          buildOn2(true);
        }
      });
      btn.addEventListener("lostpointercapture", () => {
        if (record4 && record4.btn === btn) {
          buildOn2(true);
        }
      });
      btn.addEventListener("contextmenu", (event) => event.preventDefault());
      btn.addEventListener("click", (event) => event.stopPropagation());
      buildTip3(btn, () => (record.enabled ? Yn.tip : Yn.disabled), "is-white");
      set2.add(btn);
      return btn;
    }
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        buildOn2(true);
        emitVoicePlaying3();
      }
    });
    let alK = al6();
    if (alK && alK.row) {
      let element = alK.row.querySelector(".sx-face-btn");
      alK.row.insertBefore(buildMic("vc-mic-chat"), element || null);
    } else {
      akc.warn(
        "voice",
        "không có hàng nhập của khung chat: chưa có nút micro (hệ khác gọi ctx.game.voice.button())",
      );
    }
    bus.on("social:name-menu", (payload) => {
      if (!payload || !payload.items || !payload.id || payload.id === al5()) {
        return;
      }
      let id = payload.id,
        alR = set.has(id);
      payload.items.push({
        label: alR ? Yn.unmute : Yn.mute,
        run: () => {
          socket.send(2323, (writer) => writer.u32(id).u8(alR ? 0 : 1));
          socket.flush();
          if (!alR) {
            for (let alS = ids.length - 1; alS >= 0; alS--) {
              let alT = map.get(ids[alS]);
              if (alT && alT.from === id) {
                ids.splice(alS, 1);
              }
            }
            if (record2 && record2.from === id) {
              emitVoicePlaying3();
            }
          }
        },
      });
    });
    let flag = !!(globalThis.AudioContext || globalThis.webkitAudioContext),
      map3 = new Map(),
      alN = (alP) => {
        let timeStamp = alP && typeof alP.timeStamp == "number" ? alP.timeStamp : 0;
        if (!(alP && timeStamp - (map3.get(alP.type) ?? -1 / 0) < 300)) {
          if (alP) {
            map3.set(alP.type, timeStamp);
          }
          al9.unlock();
          if (
            !(!flag || (al9.ac && al9.ac.state === "running")) &&
            (!al9.ac || al9.ac.state === "interrupted" || alv())
          ) {
            al9.context();
            al9.idle();
          }
        }
      };
    for (let alP of ["pointerup", "touchend", "keydown"]) {
      document.addEventListener(alP, alN, { capture: true, passive: true });
    }
    bus.on("voice:button", (payload) => {
      if (payload && payload.into && !payload.handled) {
        payload.into.append(buildMic(payload.className || ""));
        payload.handled = true;
      }
    });
    al1.game.voice = {
      button: (className = "") => buildMic(className),
      muted: set,
      busy: () => !!record4 || !!record2,
    };
    bus.on("net:state", (payload) => {
      if (payload && payload.state === "closed") {
        buildOn2(true);
        emitVoicePlaying3();
        if (record3) {
          clearTimeout(record3.timer);
          record3 = null;
        }
        for (let alR of set2) {
          alR.classList.remove("is-sending");
        }
      }
    });
  },
});
export { TW, xW };
