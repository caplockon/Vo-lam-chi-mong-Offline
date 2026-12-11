import "./115-part.js";
import { k as Out2, l as Reader } from "../game/network-and-world.js";
import { a as a97, b as a98 } from "../core/feature-registry.js";
import { j as ahQ, s as ahW } from "../ui-kit/rich-text.js";
import { I as aiH, a as NUMBERS96, c as PACKET81, v as VALUE_374 } from "../core/core-packets.js";
import { a as XAC_NHAN2, b as HUY_BO2, f as getBox } from "../ui-kit/alert-dialog.js";
import { a as akc } from "../ui-kit/art-cache.js";
import { a as akC } from "../core/event-bus.js";
var qC = Object.freeze({ Kneel: 2680 });
var CFG_ID_2456 = 2456;
var CFG_ID_2457 = 2457;
var VALUE_257 = 25;
var VALUE_267 = 26;
function readRecord215(reader) {
  let text = reader.str(),
    ms = reader.u16(),
    guards = [];
  for (let al5 = reader.u8(); al5 > 0 && !reader.bad; al5--) {
    guards.push({ id: reader.u32(), dir: reader.u8() });
  }
  return { text: text, ms: ms, guards: guards };
}
aiH[qC.Kneel] = "S.TdGuardKneel";
function MW(char) {
  return (
    !!char && char.kind === VALUE_374 && (char.cfgId === CFG_ID_2456 || char.cfgId === CFG_ID_2457)
  );
}
function Xht(char) {
  char.noPick = true;
  char.noBar = true;
  char.nameStyle = ahQ;
}
function Vht(scene, record, nowMs) {
  let al4 = 0;
  for (let guard of record.guards) {
    let char = scene.chars.get(guard.id);
    if (!(!MW(char) || char.dead)) {
      char.kneel(nowMs + record.ms, guard.dir);
      char.say(record.text, nowMs, ahW, record.ms, false);
      al4++;
    }
  }
  return al4;
}
a97({
  name: "tdguard",
  init(al1) {
    let { scene, socket, game } = al1;
    scene.mobTypes.set(CFG_ID_2456, VALUE_257);
    scene.mobTypes.set(CFG_ID_2457, VALUE_267);
    let al5 = scene.add.bind(scene);
    scene.add = (char) => {
      al5(char);
      if (MW(char)) {
        Xht(char);
      }
    };
    socket.on(qC.Kneel, (reader) => {
      let record = readRecord215(reader);
      if (!reader.bad) {
        Vht(scene, record, game.nowMs);
      }
    });
  },
});
var xy = Object.freeze({ Act: 2920 });
var WC = Object.freeze({ Wish: 2925 });
var VALUE_132 = 1;
var VALUE_231 = 2;
var VALUE_331 = 3;
var FUNC_1174 = 1174;
var FUNC_1175 = 1175;
var CHUC_PHUC_NAM_MOI = "Chúc Phúc Năm Mới";
var HAY_NHAP_CHUC_PHUC_VAO = "Hãy nhập chúc phúc vào:";
var CHUC_PHUC_KHONG_THE_TRONG = "Chúc phúc không thể trống!";
a97({
  name: "tetdinhmui",
  init(al1) {
    let { bus, socket } = al1;
    al1.addStyle("css/tetdinhmui.css");
    aiH[xy.Act] = "C.TetDinhMui";
    aiH[WC.Wish] = "S.TetDinhMuiWish";
    let npcId = 0;
    bus.on("npc:function", (payload) => {
      if (!(payload.func !== FUNC_1174 && payload.func !== FUNC_1175)) {
        payload.handled = true;
        npcId = payload.npcId;
        socket.send(xy.Act, (writer) =>
          writer.u8(payload.func === FUNC_1174 ? VALUE_132 : VALUE_231).i32(payload.npcId),
        );
      }
    });
    socket.on(WC.Wish, (reader) => {
      let maxLength = reader.u16(),
        input = document.createElement("input");
      input.className = "tdm-input";
      input.type = "text";
      input.autocomplete = "off";
      input.maxLength = maxLength;
      input.addEventListener("keydown", (event) => event.stopPropagation());
      let run = () => {
        let text = input.value.trim();
        if (!text) {
          bus.emit("notice", { type: 1, text: CHUC_PHUC_KHONG_THE_TRONG });
          return;
        }
        let ala = npcId;
        socket.send(xy.Act, (writer) => writer.u8(VALUE_331).i32(ala).str(text));
      };
      getBox({
        root: al1.ui,
        cls: "tdm-alert",
        title: CHUC_PHUC_NAM_MOI,
        text: HAY_NHAP_CHUC_PHUC_VAO,
        extra: input,
        buttons: [
          { label: XAC_NHAN2, run: run },
          { label: HUY_BO2, cancel: true },
        ],
      });
      input.focus();
    });
  },
});
var PACKET19 = Object.freeze({ Signup: 2960, Rules: 2961, Enter: 2962, Leave: 2963 });
var PACKET20 = Object.freeze({ Rules: 2980, Hud: 2981 });
var VALUE_133 = 1;
var FUNC_42 = 42;
var FUNC_43 = 43;
var QUY_TAC_VA_YEU_CAU = "Quy tắc và yêu cầu";
var MO_TUI_LIEN_DAU = "Mở túi liên đấu";
var ROI_KHOI = "Rời khỏi";
function buildBtn10(textContent, al2) {
  let button = document.createElement("button");
  button.type = "button";
  button.className = "ar-btn tyvo-hud-btn";
  button.textContent = textContent;
  button.addEventListener("click", () => {
    button.blur();
    al2();
  });
  return button;
}
a97({
  name: "tyvo",
  init(al1) {
    let { bus, socket } = al1;
    aiH[PACKET19.Signup] = "C.TyvoSignup";
    aiH[PACKET19.Rules] = "C.TyvoRules";
    aiH[PACKET20.Rules] = "S.TyvoRules";
    aiH[PACKET19.Enter] = "C.TyvoEnter";
    aiH[PACKET19.Leave] = "C.TyvoLeave";
    aiH[PACKET20.Hud] = "S.TyvoHud";
    al1.addStyle("css/tyvo.css");
    let element = document.createElement("div");
    element.className = "tyvo-hud hidden";
    element.append(
      buildBtn10(MO_TUI_LIEN_DAU, () => bus.emit("arena:bag-open")),
      buildBtn10(ROI_KHOI, () => socket.send(PACKET19.Leave)),
    );
    al1.ui.append(element);
    let inArena = false,
      buildTyvo = (inArena2) => {
        element.classList.toggle("hidden", !inArena2);
        document.documentElement.classList.toggle("vl-tyvo", inArena2);
        if (inArena2 !== inArena) {
          inArena = inArena2;
          bus.emit("tyvo:state", { inArena: inArena2 });
        }
      };
    socket.on(PACKET20.Hud, (reader) => {
      let al8 = reader.u8();
      if (!reader.bad) {
        buildTyvo(al8 === VALUE_133);
      }
    });
    bus.on("net:state", (payload) => {
      if (payload && payload.state === "closed") {
        buildTyvo(false);
      }
    });
    bus.on("npc:function", (payload) => {
      if (payload.func === FUNC_43) {
        payload.handled = true;
        socket.send(PACKET19.Signup);
      } else {
        if (payload.func === FUNC_42) {
          payload.handled = true;
          socket.send(PACKET19.Rules);
        }
      }
    });
    socket.on(PACKET20.Rules, (reader) => {
      let split = reader
        .str()
        .split("\x0a")
        .filter((item) => item !== "");
      getBox({ root: al1.ui, cls: "tyvo-rules", title: QUY_TAC_VA_YEU_CAU, text: split });
    });
  },
});
a98([
  "charpanel",
  "skills",
  "items",
  "audio",
  "worldmap",
  "npc",
  "mount",
  "mountfight",
  "social",
  "guild",
  "rank",
  "duatop",
  "team",
  "formation",
  "daily",
  "jinggao",
  "activity",
  "instance",
  "buff",
  "settings",
  "achieve",
  "meridian",
  "chienhon",
  "kungfu",
  "pk",
  "wedding",
  "levelup",
  "weapon",
  "dazuo",
  "mall",
  "trade",
  "stall",
  "jump",
  "anlangba",
  "tenmau",
  "amulet",
  "shouji",
  "luckycard",
  "tuteng",
  "mentor",
  "prestige",
  "flashshop",
  "equip",
  "gems",
  "partytask",
  "looptask",
  "cisha",
  "feast",
  "arena",
  "eventbar",
  "naptichluy",
  "tieuphi",
  "topup",
  "gift",
  "twitchgift",
  "tet",
  "tuinhuy",
  "auto",
  "trochien",
  "launcher",
  "depot",
  "look",
  "target",
  "power",
  "compare",
  "siege",
  "hslk",
  "xserver",
  "watch",
  "channel",
  "itemuse",
  "pvemore",
  "mail",
  "bagpass",
  "bird",
  "voice",
  "tdguard",
  "tetdinhmui",
  "tyvo",
]);
var map5 = new Map([
  [1201, 200],
  [742, 200],
  [743, 200],
  [745, 200],
  [780, { 3: 100, 4: 200 }],
  [784, { 2: 200 }],
  [788, { 2: 100, 3: 200 }],
  [2813, 200],
  [2816, 200],
  [2817, 200],
]);
function FW(key, al2) {
  let ms = map5.get(key);
  if (ms === undefined) {
    return null;
  }
  if (typeof ms == "number") {
    return { key: key, ms: ms };
  }
  let ms2 = al2 >= 0 ? ms[al2] : undefined;
  return ms2 ? { key: key * 256 + al2, ms: ms2 } : null;
}
var VALUE_200007 = 20000;
var VALUE_615 = 6;
function getHeart(al1, value20000) {
  try {
    let objectURL = URL.createObjectURL(
        new Blob(["setInterval(()=>postMessage(0)," + value20000 + ")"], {
          type: "text/javascript",
        }),
      ),
      worker = new Worker(objectURL);
    URL.revokeObjectURL(objectURL);
    worker.onmessage = () => al1();
    return () => worker.terminate();
  } catch {
    let timer = setInterval(al1, value20000);
    return () => clearInterval(timer);
  }
}
var _y = class {
  constructor() {
    this.ws = null;
    this.out = new Out2(4096);
    this.handlers = new Map();
    this.queue = [];
    this.reader = new Reader(new DataView(new ArrayBuffer(0)));
    this.trace = false;
    this.sendGate = null;
    this.nhipLuc = new Map();
    this.nhipCho = [];
    this.heart = null;
    this.eager = false;
    this.stats = {
      state: "closed",
      rttMs: 0,
      pings: 0,
      inPackets: 0,
      outPackets: 0,
      inBytes: 0,
      outBytes: 0,
      inPps: 0,
      outPps: 0,
      inBps: 0,
      outBps: 0,
    };
    this.rateAt = 0;
    this.rateBase = { inPackets: 0, outPackets: 0, inBytes: 0, outBytes: 0 };
    this.on(PACKET81.Ping, (reader) => {
      let al2 = reader.f64();
      this.stats.rttMs = reader.u16();
      this.stats.pings++;
      this.send(NUMBERS96.Pong, (writer) => writer.f64(al2));
    });
  }
  on(al1, al2) {
    this.handlers.set(al1, al2);
  }
  setState(state, reason) {
    this.stats.state = state;
    akC.emit("net:state", reason ? { state: state, reason: reason } : { state: state });
  }
  connect(al1) {
    this.setState("connecting");
    return new Promise((resolve, reject) => {
      let al4 = false,
        socket = new WebSocket(al1);
      socket.binaryType = "arraybuffer";
      this.ws = socket;
      socket.onopen = () => {
        al4 = true;
        this.setState("open");
        this.stopHeart();
        this.heart = getHeart(() => {
          this.send(NUMBERS96.Heartbeat);
          this.flush();
        }, VALUE_200007);
        resolve();
      };
      socket.onmessage = (al6) => {
        if (al6.data instanceof ArrayBuffer) {
          this.stats.inBytes += al6.data.byteLength;
          this.queue.push(al6.data);
          if (this.eager) {
            this.pump();
            this.flush();
          }
        }
      };
      socket.onerror = () => {
        if (!al4) {
          reject(new Error("Không kết nối được tới máy chủ"));
        }
      };
      socket.onclose = (al6) => {
        if (this.ws === socket) {
          this.stopHeart();
          this.pump();
          if (this.ws !== socket) {
            akC.emit("net:state", { state: "closed", expected: true });
            return;
          }
          this.ws = null;
          akc.warn("net", "mất kết nối (mã " + al6.code + ")");
          this.setState(
            "closed",
            al6.reason || (al4 ? "Mất kết nối tới máy chủ" : "Không kết nối được tới máy chủ"),
          );
        }
      };
    });
  }
  get open() {
    return this.ws !== null && this.ws.readyState === WebSocket.OPEN;
  }
  send(code, al2) {
    return this.sendGate && this.sendGate(code, al2) ? true : this.sendNow(code, al2);
  }
  sendNow(code, al2) {
    if (!this.open) {
      return false;
    }
    let len = this.out.begin(code);
    if (al2) {
      al2(this.out);
    }
    let al4 = FW(code, this.out.len > len + VALUE_615 ? this.out.buf[len + VALUE_615] : -1);
    if (al4) {
      let al5 = this.nhipLuc.get(al4.key);
      if (
        this.nhipCho.includes(al4.key) ||
        (al5 !== undefined && performance.now() - al5 < al4.ms)
      ) {
        this.out.len = len;
        return false;
      }
      this.nhipCho.push(al4.key);
    }
    this.out.end(len);
    this.stats.outPackets++;
    if (this.trace) {
      akC.emit("net:trace", { dir: "out", code: code, len: this.out.len - len });
    }
    return true;
  }
  flush() {
    if (
      this.out.len !== 0 &&
      (this.open &&
        (this.ws.send(this.out.buf.subarray(0, this.out.len)),
        (this.stats.outBytes += this.out.len)),
      this.out.reset(),
      this.nhipCho.length > 0)
    ) {
      let now = performance.now();
      for (let al2 of this.nhipCho) {
        this.nhipLuc.set(al2, now);
      }
      this.nhipCho.length = 0;
    }
  }
  pump() {
    if (this.queue.length === 0) {
      return;
    }
    let queue = this.queue;
    this.queue = [];
    for (let al2 of queue) {
      let view = new DataView(al2),
        al4 = 0;
      for (; al4 + VALUE_615 <= view.byteLength;) {
        let uint16 = view.getUint16(al4);
        if (uint16 < VALUE_615 || al4 + uint16 > view.byteLength) {
          akc.error(
            "net",
            "gói sai độ dài " +
              uint16 +
              " tại " +
              al4 +
              "/" +
              view.byteLength +
              ", bỏ phần còn lại của thông điệp",
          );
          break;
        }
        let code = view.getInt32(al4 + 2);
        this.stats.inPackets++;
        if (this.trace) {
          akC.emit("net:trace", { dir: "in", code: code, len: uint16 });
        }
        let handler = this.handlers.get(code);
        if (handler) {
          let al8 = this.reader.reset(view, al4 + VALUE_615, al4 + uint16);
          try {
            handler(al8);
            if (al8.bad) {
              akc.error(
                "net",
                "gói " + (aiH[code] || code) + " thiếu dữ liệu (" + uint16 + " byte)",
              );
            }
          } catch (error) {
            akc.error("net", "lỗi khi xử lý gói " + (aiH[code] || code) + ":", error);
          }
        } else {
          akc.warn("net", "chưa có xử lý cho gói " + code + "\x20(" + uint16 + " byte)");
        }
        al4 += uint16;
      }
    }
  }
  updateRates(rateAt) {
    let al2 = rateAt - this.rateAt;
    if (al2 < 1000) {
      return;
    }
    let stats = this.stats,
      rateBase = this.rateBase,
      al5 = 1000 / al2;
    stats.inPps = Math.round((stats.inPackets - rateBase.inPackets) * al5);
    stats.outPps = Math.round((stats.outPackets - rateBase.outPackets) * al5);
    stats.inBps = Math.round((stats.inBytes - rateBase.inBytes) * al5);
    stats.outBps = Math.round((stats.outBytes - rateBase.outBytes) * al5);
    rateBase.inPackets = stats.inPackets;
    rateBase.outPackets = stats.outPackets;
    rateBase.inBytes = stats.inBytes;
    rateBase.outBytes = stats.outBytes;
    this.rateAt = rateAt;
  }
  stopHeart() {
    if (this.heart) {
      this.heart();
      this.heart = null;
    }
  }
  close() {
    this.stopHeart();
    let al1 = this.ws;
    this.ws = null;
    if (al1) {
      al1.close();
    }
    this.stats.state = "closed";
  }
};
var VALUE_333 = 3;
var VALUE_100013 = 1000;
var VALUE_80007 = 8000;
var VALUE_616 = 6;
var VALUE_300004 = 30000;
var cdt = 6 * 1024 * 1024;
var XC = class {
  constructor(kind, file) {
    this.kind = kind;
    this.file = file;
    this.ready = false;
    this.failed = false;
    this._refCount = 0;
    this._lastUsed = 0;
    this._retries = 0;
    this.keepAlpha = false;
    this._statusMap = new Map();
  }
  status(al1) {
    let _status = this._statusMap.get(al1);
    if (_status) {
      return { time: _status.time, frames: _status.frameCount };
    }
  }
  frame(al1, al2, al3) {
    let _status = this._statusMap.get(al1);
    if (!_status || _status.frameCount === 0) {
      return null;
    }
    let al5 = al2 * _status.frameCount + (al3 % _status.frameCount);
    return _status.parts[al5] ?? null;
  }
  _populate(statuses) {
    this._statusMap.clear();
    for (let statuse of statuses) {
      let { name, time, frames, parts, width, height } = statuse,
        list = new Array(8 * frames);
      for (let index = 0; index < 8 * frames; index++) {
        let part = parts[index];
        if (part) {
          list[index] = {
            tex: null,
            sx: part.sx,
            sy: part.sy,
            w: part.w,
            h: part.h,
            tx: part.tx,
            ty: part.ty,
            flip: part.flip,
            alpha: null,
            aw: 0,
          };
        } else {
          list[index] = null;
        }
      }
      this._statusMap.set(name, {
        time: time,
        frameCount: frames,
        parts: list,
        tex: null,
        pixelBuf: statuse.pixels,
        width: width,
        height: height,
      });
    }
  }
  _uploadStatus(first, _renderer) {
    let _status = this._statusMap.get(first);
    if (!_status || !_status.pixelBuf || _status.tex) {
      return 0;
    }
    let byteLength = _status.pixelBuf.byteLength,
      bytes = new Uint8Array(_status.pixelBuf),
      texture = _renderer.createTexture({
        width: _status.width,
        height: _status.height,
        data: bytes,
      }),
      alpha = null;
    if (this.keepAlpha && bytes.length >= _status.width * _status.height * 4) {
      alpha = new Uint8Array(_status.width * _status.height);
      for (let index = 0, count = alpha.length; index < count; index++) {
        alpha[index] = bytes[index * 4 + 3];
      }
    }
    _status.tex = texture;
    _status.pixelBuf = null;
    for (let index = 0; index < _status.parts.length; index++) {
      let part = _status.parts[index];
      if (part) {
        part.tex = texture;
        part.alpha = alpha;
        part.aw = alpha !== null ? _status.width : 0;
      }
    }
    return byteLength;
  }
  _destroy() {
    for (let _status of this._statusMap.values()) {
      if (_status.tex) {
        _status.tex.destroy();
        _status.tex = null;
      }
      _status.pixelBuf = null;
    }
    this._statusMap.clear();
    this.ready = false;
    this.failed = false;
  }
};
export { VALUE_100013, VALUE_300004, VALUE_333, VALUE_616, VALUE_80007, XC, _y, cdt };
