import { b as d, c as e } from "../../core/gm-tools.js";
import "../gm-badge.js";
import "../../social/friend-labels.js";
import {
  E as VALUE_0,
  F as VALUE_1,
  G as VALUE_2,
  H as VALUE_3,
  I as VALUE_42,
  K as VALUE_6,
} from "../../social/friend-state.js";
import "../chat-window-frame.js";
import "../emotes.js";
import "../../ui-kit/rich-text.js";
import "../../hud/hud-frame.js";
import "../../core/core-packets.js";
import "../../ui-kit/art-loader.js";
import { a as al } from "../../ui-kit/art-cache.js";
import { a as am } from "../../core/event-bus.js";
import {
  B as ao,
  C as ap,
  D as aq,
  E as ar,
  K as as,
  e as at,
  v as split,
  x as getSrc2,
} from "../../core/environment.js";
var K = null;
async function Ie() {
  let aw = await Je();
  e(aw);
  return aw;
}
async function Je() {
  let response = await fetch(getSrc2(as("boot.json")));
  if (!response.ok) {
    throw new Error("boot.json trả về HTTP " + response.status);
  }
  let json = await response.json();
  if (json && typeof json.dataVersion == "string") {
    ap(json.dataVersion);
  }
  if (
    !json ||
    !json.static ||
    ((json.gm = false), (json.gmAll = false), (json.xserver = ""), ao() === "")
  ) {
    return json;
  }
  try {
    let store = await buildStore();
    json.gm = !!store.gm;
    json.gmAll = !!store.gmAll;
    json.gmTools = store.gmTools !== false;
    json.xserver = store.xserver || "";
    Ge(store);
  } catch (error) {
    al.warn("boot", "không lấy được thông tin máy chủ game:", error);
  }
  return json;
}
function Fe() {
  return split
    ? (K ||
        ((K = Ie()),
        K.catch(() => {
          K = null;
        })),
      K)
    : Ie();
}
function Hn() {
  K = null;
}
var VALUE_30000 = 30000;
var now = -1 / 0;
var Z = null;
function buildStore() {
  return split && ao() === ""
    ? Promise.reject(new Error("chưa chọn máy chủ game"))
    : Z ||
        (Date.now() - now < VALUE_30000
          ? Promise.reject(new Error("/api/info vừa hỏng, chờ hỏi lại"))
          : ((Z = (async () => {
              let response = await fetch(ar("/api/info"), { cache: "no-store" });
              if (!response.ok) {
                throw new Error("/api/info trả về HTTP " + response.status);
              }
              return response.json();
            })()
              .catch((error) => {
                now = Date.now();
                throw error;
              })
              .finally(() => {
                Z = null;
              })),
            Z));
}
async function buildStore2() {
  if (!split) {
    let response = await fetch(as("boot.json"), { method: "HEAD", cache: "no-store" }),
      parsed = Date.parse(response.headers.get("Date") || "");
    if (!Number.isFinite(parsed)) {
      throw new Error("máy chủ không gửi tiêu đề Date");
    }
    return parsed;
  }
  let store = await buildStore();
  if (!Number.isFinite(store.now)) {
    throw new Error("máy chủ không báo giờ");
  }
  return store.now;
}
var en = "Trò chơi đã có bản cập nhật, cần tải lại trang";
var VALUE_2500 = 2500;
var VALUE_120000 = 120000;
var VLCM_AUTO_RELOAD_AT = "vlcm.autoReloadAt";
var Be = false;
function sn() {
  try {
    return Number(globalThis.sessionStorage.getItem(at(VLCM_AUTO_RELOAD_AT))) || 0;
  } catch {
    return 0;
  }
}
function emitNetState(aw) {
  if (Be) {
    return;
  }
  Be = true;
  let ax = aw || en;
  al.warn("boot", "client khác bản cấu hình với máy chủ:", ax);
  let now = Date.now();
  if (now - sn() < VALUE_120000) {
    am.emit("net:state", { state: "closed", reason: ax });
    return;
  }
  am.emit("notice", { type: 1, text: ax });
  try {
    globalThis.sessionStorage.setItem(at(VLCM_AUTO_RELOAD_AT), String(now));
  } catch {}
  setTimeout(() => {
    am.emit("leave:allow");
    if (globalThis.location && typeof globalThis.location.reload == "function") {
      globalThis.location.reload();
    }
  }, VALUE_2500);
}
var VLCM_STALE_TRY = "vlcm.staleTry";
var VALUE_300002 = 30000;
var VALUE_15000 = 15000;
var VALUE_4 = 4;
var fn = 10 * 60000;
function un(aw = Date.now(), ax = Math.random) {
  try {
    let [first, second] = (globalThis.sessionStorage.getItem(at(VLCM_STALE_TRY)) || "0,0")
        .split(",")
        .map(Number),
      aA = aw - second > fn ? 0 : first || 0;
    return aA >= VALUE_4
      ? -1
      : (globalThis.sessionStorage.setItem(at(VLCM_STALE_TRY), aA + 1 + "," + aw),
        aA === 0 ? Math.floor(ax() * VALUE_300002) : VALUE_15000);
  } catch {
    return -1;
  }
}
var timer = 0;
function emitLeaveAllow(aw) {
  if (timer) {
    return true;
  }
  let ax = un();
  return ax < 0
    ? false
    : (al.warn("boot", "client lệch bản: tự tải lại sau", ax, "ms"),
      (timer = setTimeout(() => {
        am.emit("leave:allow");
        globalThis.location.reload();
      }, ax)),
      aw(),
      true);
}
function Ge(store) {
  let ax = aq();
  return ax !== "" &&
    store &&
    typeof store.dataVersion == "string" &&
    store.dataVersion !== "" &&
    store.dataVersion !== ax
    ? (emitNetState(), false)
    : true;
}
async function Bn() {
  if (aq() === "") {
    return true;
  }
  try {
    return Ge(await buildStore());
  } catch {
    return true;
  }
}
var hn = [
  ["#ffd23f", "#fff1a8", "#ff9f1c", "#ffd23f"],
  ["#ff5c9d", "#ffc4dd", "#ff2e7e", "#ff5c9d"],
  ["#3fb4ff", "#b8e6ff", "#2b7bff", "#3fb4ff"],
  ["#3deb83", "#c8ffdc", "#12b886", "#3deb83"],
  ["#b27bff", "#e8d4ff", "#7c3aed", "#b27bff"],
  ["#ff7a3d", "#ffd3bd", "#f0502a", "#ff7a3d"],
  ["#7aeeff", "#ffffff", "#4fcbe6", "#7aeeff"],
  ["#ff5c5c", "#ffd23f", "#3deb83", "#3fb4ff", "#b27bff", "#ff5c5c"],
];
var integers = null;
function dn(map) {
  if (!integers) {
    integers = new Uint32Array(256);
    for (let index = 0; index < 256; index++) {
      let az = index;
      for (let index = 0; index < 8; index++) {
        az = az & 1 ? 3988292384 ^ (az >>> 1) : az >>> 1;
      }
      integers[index] = az >>> 0;
    }
  }
  let ax = 4294967295;
  for (let aB of map) {
    ax = integers[(ax ^ aB) & 255] ^ (ax >>> 8);
  }
  return (ax ^ 4294967295) >>> 0;
}
function L(count) {
  return [(count >>> 24) & 255, (count >>> 16) & 255, (count >>> 8) & 255, count & 255];
}
function U(aw, ax) {
  let map = [...aw].map((item) => item.charCodeAt(0)).concat(ax);
  return L(ax.length).concat(map, L(dn(map)));
}
function pn(aw) {
  let ax = 1,
    ay = 0;
  for (let aA of aw) {
    ax = (ax + aA) % 65521;
    ay = (ay + ax) % 65521;
  }
  let count = aw.length;
  return [120, 1, 1, count & 255, count >> 8, ~count & 255, (~count >> 8) & 255].concat(
    aw,
    L(((ay << 16) | ax) >>> 0),
  );
}
var gn = (aw) => [1, 3, 5].map((item) => parseInt(aw.slice(item, item + 2), 16));
function mn(item, index) {
  let ay = item.map(gn),
    az = ay.length - 1,
    list = [0];
  for (let index2 = 0; index2 < 64; index2++) {
    let aC = (((index2 / 64 - index / 6) % 1) + 1) % 1,
      aD = Math.min(az - 1, Math.floor(aC * az)),
      aE = aC * az - aD,
      aF = -0.25 + (1.5 * index) / 6,
      aG = (index2 / 64 - aF) / 0.09,
      aH = 0.95 * Math.exp(-aG * aG);
    for (let index = 0; index < 3; index++) {
      let aJ = ay[aD][index] + (ay[aD + 1][index] - ay[aD][index]) * aE;
      list.push(Math.round(aJ + (255 - aJ) * aH));
    }
    list.push(255);
  }
  return list;
}
function bn(item) {
  let list = [137, 80, 78, 71, 13, 10, 26, 10];
  list.push(...U("IHDR", L(64).concat(L(1), [8, 6, 0, 0, 0])));
  list.push(...U("acTL", L(6).concat(L(0))));
  let ay = 0;
  for (let index = 0; index < 6; index++) {
    list.push(...U("fcTL", L(ay++).concat(L(64), L(1), L(0), L(0), [1, 244, 3, 232, 0, 0])));
    let aA = pn(mn(item, index));
    list.push(...(index === 0 ? U("IDAT", aA) : U("fdAT", L(ay++).concat(aA))));
  }
  list.push(...U("IEND", []));
  return new Uint8Array(list);
}
var Ke = false;
function xn() {
  Ke = true;
  if (!(typeof URL > "u" || typeof URL.createObjectURL != "function")) {
    hn.forEach((item, index) => {
      let objectURL = URL.createObjectURL(new Blob([bn(item)], { type: "image/png" }));
      document.documentElement.style.setProperty(
        "--tsd-a" + (index + 1),
        'url("' + objectURL + "\x22)",
      );
    });
  }
}
function Ue(name) {
  if (!Ke) {
    xn();
  }
  return name;
}
var P = { anTienTo: false, doiMat: null, chayLoa: null };
var VALUE_10 = 10;
var LABELS = [
  "微笑",
  "害羞",
  "得意",
  "疑问",
  "晕",
  "抓狂",
  "流汗",
  "发呆",
  "笑话",
  "倒霉",
  "亲亲",
  "好色",
  "发怒",
  "惊讶",
  "逗笑",
  "很酷",
  "闭嘴",
  "睡觉",
  "吐",
  "撇嘴",
  "哭",
  "玫瑰花",
  "爱心",
  "心碎",
  "便便",
  "ok",
  "强",
  "爱你",
];
var Ln = /ξgoods(\d+),(\d+),(\d+),(#[\da-zA-Z]+),([^;]+?);/g;
var Tn = /ξ[^;]*;?/g;
function $() {
  return d();
}
var J = {
  [VALUE_0]: { label: "Thường", tag: "『Thường』" },
  [VALUE_2]: { label: "Mật", tag: "『Mật』" },
  [VALUE_3]: { label: "Nhóm", tag: "『Nhóm』" },
  [VALUE_42]: { label: "Bang", tag: "『Bang』" },
  [VALUE_1]: { label: "Thế giới", tag: "『TG』" },
  [VALUE_6]: { label: "Loa", tag: "『Loa』" },
};
var En = ["all", VALUE_0, VALUE_2, VALUE_3, VALUE_42, VALUE_1, VALUE_6, "sys"];
var LABELS2 = {
  all: "Tổng hợp",
  [VALUE_0]: "Thường",
  [VALUE_2]: "Mật",
  [VALUE_3]: "Nhóm",
  [VALUE_42]: "Bang phái",
  [VALUE_1]: "Thế giới",
  [VALUE_6]: "Loa nhỏ",
  sys: "Hệ thống",
};
var VI_TRI = "[Vị trí]";
var MYPOS = "ξmypos;";
var Ve = [VALUE_0, VALUE_2, VALUE_3, VALUE_42, VALUE_1, VALUE_6];
var Ye = {
  [VALUE_0]: ["!Chuyển nhanh, ", "Người chơi ở gần có thể xem"],
  get [VALUE_2]() {
    return [($() ? "/w " : "/") + "Tên Có thể tán gẫu,", "Chỉ đối tượng chat mật mới xem được"];
  },
  [VALUE_3]: ["!!Chuyển nhanh, ", "Người cùng nhóm có thể thấy"],
  [VALUE_42]: ["!~Chuyển nhanh, ", "Người cùng bang có thể thấy"],
  [VALUE_1]: ["!@Chuyển nhanh, ", "Toàn server có thể xem nội dung này"],
  [VALUE_6]: ["!#Chuyển nhanh, ", "Toàn server có thể xem nội dung này"],
};
var set = new Set([VALUE_1]);
var _n = {
  "!\x20": VALUE_0,
  "!!\x20": VALUE_3,
  "!~\x20": VALUE_42,
  "!@\x20": VALUE_1,
  "!#\x20": VALUE_6,
};
function wn(text) {
  let match = /^\/[wW](?:\s+(.*))?$/.exec(text);
  if (!match) {
    return null;
  }
  let text2 = (match[1] || "").trim();
  if (text2.startsWith("\x22")) {
    let index = text2.indexOf("\x22", 1);
    if (index > 0) {
      return { name: text2.slice(1, index).trim(), text: text2.slice(index + 1).trim() };
    }
  }
  let index = text2.indexOf("\x20");
  return index < 0
    ? { name: text2, text: "" }
    : { name: text2.slice(0, index), text: text2.slice(index + 1).trim() };
}
function Nn(text) {
  return String(text).replace(Ln, "【$5】").replace(Tn, "").trim();
}
export {
  $,
  Bn,
  En,
  Fe,
  Hn,
  J,
  LABELS,
  LABELS2,
  MYPOS,
  Nn,
  P,
  Ue,
  VALUE_10,
  VI_TRI,
  Ve,
  Ye,
  _n,
  buildStore2,
  emitLeaveAllow,
  set,
  wn,
};
