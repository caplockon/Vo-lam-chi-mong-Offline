import "./2-build-tin-i.js";
import { M as buildLopChuGiai, N as k, fa as t } from "../../ui-kit/mobile-window.js";
import { F as buildPurple } from "../../martial-arts/progress-labels.js";
import { c as VALUE_500 } from "../../ui-kit/ui-scale.js";
import { d as K, e as L, g as emitHudButton } from "../hud-frame.js";
import { x as getSrc2 } from "../../core/environment.js";
import { buildHud } from "./4-build-hud.js";
var LABELS3 = {
  "is-purple": "#9933fa",
  "is-yellow": "#ffff00",
  "is-dodger": "#1e90ff",
  "is-green": "#00ff00",
};
var NUMBERS = { x: 404, y: 562, w: 472, h: 158 };
var NUMBERS2 = { x: 590.5, y: 612, w: 100, h: 100 };
var NUMBERS3 = { x: 567, y: 568, w: 147, h: 107 };
function xo(now, max) {
  return buildPurple(Math.max(0, now | 0), Math.max(0, max | 0)).map((item) => ({
    chu: item.text.replace(/\n$/, ""),
    mau: LABELS3[item.tone],
  }));
}
function buildVomCk(a0) {
  let { dz: a1, tao, nutHinh, bus, ctx } = a0;
  ctx.addStyle("css/m/chan-khi.css");
  let record = { now: 0, max: 0 };
  a1(tao("mkh-vom-ck mkh-i-chan-khi"), { ...NUMBERS, ax: "c", ay: "b" });
  let emitMkhDayDoi = () => bus.emit("mkh:day-doi"),
    nut = nutHinh("mkh-vom-nut", { ...NUMBERS3, ax: "c", ay: "b" }, emitMkhDayDoi);
  nut.setAttribute("aria-label", "Ẩn / hiện thanh chức năng");
  let a9 = false,
    vomCauElement = nutHinh("mkh-vom-cau", { ...NUMBERS2, ax: "c", ay: "b" }, () => {
      if (a9) {
        a9 = false;
        return;
      }
      emitMkhDayDoi();
      k((xuyen) =>
        buildLopChuGiai({
          neo: vomCauElement,
          w: 360,
          dong: xo(record.now, record.max),
          xuyen: xuyen,
        }),
      );
    });
  vomCauElement.setAttribute("aria-label", "Chân khí");
  let timer = 0,
    ac = () => clearTimeout(timer);
  vomCauElement.addEventListener("pointerdown", (event) => {
    a9 = false;
    ac();
    if ((event.button || 0) === 0) {
      timer = setTimeout(() => {
        a9 = true;
        buildLopChuGiai({ neo: vomCauElement, w: 360, dong: xo(record.now, record.max) });
      }, VALUE_500);
    }
  });
  for (let ad of ["pointerup", "pointercancel", "pointerleave"]) {
    vomCauElement.addEventListener(ad, ac);
  }
  vomCauElement.addEventListener("contextmenu", (event) => event.preventDefault());
  bus.on("zhenqi", (payload) => {
    if (payload) {
      record.now = payload.now | 0;
      record.max = payload.max | 0;
      vomCauElement.style.setProperty(
        "--mkh-qi-cau",
        'url("' + getSrc2(K + "?frame=" + L(record.now, record.max)) + "\x22)",
      );
    }
  });
  return { cau: vomCauElement, nut: nut };
}
var pn = ".sx-name.is-link, .sx-you.is-link, .vc-bubble";
var IT_CHAT_LINK_WM_CHAT_POS = ".it-chat-link, .wm-chat-pos";
var li = () => {};
function buildChat({ ui: a0, bus, dz: a2, tao, nutHinh }) {
  let chatElement = a2(tao("mkh-chat mkh-tren-sb"), { x: 81, y: 574, w: 280, h: 116, ay: "b" }),
    chatChuElement = tao("mkh-chat-chu", null, chatElement),
    map = new WeakMap();
  function a8() {
    let element = a0.querySelector(".chat-panel .chat-log");
    if (!element) {
      return;
    }
    let children = [...element.children].filter((item) => item.dataset.all === "1").slice(-8);
    chatChuElement.textContent = "";
    for (let ad of children) {
      let clone = ad.cloneNode(true);
      clone.classList.remove("hidden");
      map.set(clone, ad);
      for (let af of clone.querySelectorAll(IT_CHAT_LINK_WM_CHAT_POS)) {
        af.addEventListener("click", li);
      }
      chatChuElement.append(clone);
    }
    chatChuElement.scrollTop = chatChuElement.scrollHeight;
  }
  bus.on("chat:hud", () => setTimeout(a8, 0));
  a8();
  chatChuElement.addEventListener("click", (event) => {
    let ancestor = event.target.closest(pn),
      ancestor2 = ancestor && ancestor.closest(".chat-line"),
      ae = ancestor2 && map.get(ancestor2);
    if (!ae) {
      return;
    }
    let index = [...ancestor2.querySelectorAll(pn)].indexOf(ancestor),
      ag = ae.querySelectorAll(pn)[index];
    if (ag) {
      event.stopPropagation();
      ag.dispatchEvent(
        new MouseEvent("click", { bubbles: true, clientX: event.clientX, clientY: event.clientY }),
      );
    }
  });
  chatElement.addEventListener("click", (event) => {
    if (!event.target.closest(pn + ",\x20" + IT_CHAT_LINK_WM_CHAT_POS)) {
      bus.emit("m:chat", { open: true });
    }
  });
  nutHinh("mkh-i-chat-nut mkh-tren-sb", { x: 30, y: 603, w: 46, h: 39, ay: "b" }, () =>
    bus.emit("m:chat", { open: true }),
  ).setAttribute("aria-label", "Mở khung chat");
  let iChatMoElement = nutHinh(
    "mkh-i-chat-mo mkh-tren-sb",
    { x: 30, y: 648, w: 46, h: 39, ay: "b" },
    () => buildThu(!chatElement.classList.contains("is-thu")),
  );
  function buildThu(ab) {
    chatElement.classList.toggle("is-thu", ab);
    iChatMoElement.classList.toggle("is-thu", ab);
    iChatMoElement.setAttribute("aria-label", ab ? "Mở rộng khung chat" : "Thu gọn khung chat");
    iChatMoElement.setAttribute("aria-pressed", String(ab));
    if (!ab) {
      chatChuElement.scrollTop = chatChuElement.scrollHeight;
    }
  }
  buildThu(false);
  return { theoLuoi: (luoi) => buildThu(!luoi) };
}
var VALUE_120 = 120;
var w2 = 690;
var VALUE_372 = 372;
var vt = {
  level: "Cấp: ",
  needPlayer: "Hãy chọn một người chơi làm mục tiêu trước",
  tuoi: "Chơi quá 180 phút một ngày sẽ ảnh hưởng xấu đến sức khoẻ",
  qi: (a0, a1) => "Chân khí: " + Math.max(0, a0) + "/" + Math.max(0, a1),
  pkTieu: "Chế độ PK",
  pkGhi: "Chạm chế độ để đổi · chạm người chơi để tấn công",
  pkKhoa: "Bản đồ này cố định chế độ PK, không đổi được",
  qiDong: [
    "Ngồi thiền giúp tích tụ chân khí",
    "Chân khí có thể đả thông huyệt vị, thăng cấp võ công, luyện trang bị...",
  ],
};
var ui = [
  { ten: "ruong-dong", x: 1003, y: 409, viec: (a0) => a0.bus.emit("depot:open") },
  { ten: "cai-dat", x: 1097, y: 409, viec: (a0) => a0.phim("KeyS", "study") },
  { ten: "chien-luc", x: 1191, y: 409, viec: () => emitHudButton("zhandouli") },
  {
    ten: "chinh-phuc",
    x: 1003,
    y: 489,
    chu: "Chinh Phục",
    viec: (a0) => a0.bus.emit("arena:open"),
  },
  { ten: "cua-hang", x: 1097, y: 489, viec: (a0) => a0.phim("KeyO", "mall") },
  { ten: "bxh", x: 1191, y: 489, viec: (a0) => a0.phim("KeyK", "rank") },
  { ten: "nhiem-vu", x: 1003, y: 569, viec: (a0) => a0.phim("KeyQ", "task") },
  {
    ten: "hoat-dong",
    x: 1097,
    y: 569,
    viec: (a0) => a0.bus.emit("daily:open", { panel: "active" }),
  },
  {
    ten: "xem-tin",
    x: 1191,
    y: 569,
    viec: (a0) => a0.bus.emit("daily:open", { panel: "benefit" }),
  },
  { ten: "hao-huu", x: 1003, y: 649, viec: (a0) => a0.phim("KeyF", "friend") },
  { ten: "to-doi", x: 1097, y: 649, viec: (a0) => a0.phim("KeyT", "team") },
  { ten: "bang-hoi", x: 1191, y: 649, viec: (a0) => a0.phim("KeyG", "party") },
];
var di = [
  { ten: "vo-cong", x: 408, code: "KeyV", name: "skill" },
  { ten: "thu-cuoi", x: 481, code: "KeyN", name: "ride" },
  { ten: "nhan-vat", x: 738, code: "KeyC", name: "char" },
  { ten: "tui-do", x: 811, code: "KeyB", name: "backpack" },
];
function pi(a0) {
  let a1 =
    a0.level >= VALUE_120 ? 1 : a0.expNeed > 0 ? Math.max(0, Math.min(1, a0.exp / a0.expNeed)) : 0;
  return { r: a1, chu: "EXP " + (Math.floor(a1 * 10000) / 100).toFixed(2).replace(".", ",") + "%" };
}
var Un = null;
function fi(a0) {
  if (!(a0 > 0)) {
    return "";
  }
  let a1 = Math.ceil(a0 / 1000);
  if (a1 >= 86400) {
    return Math.floor(a1 / 86400) + "d";
  }
  if (a1 >= 3600) {
    return Math.floor(a1 / 3600) + "h";
  }
  let a2 = Math.floor(a1 / 60),
    a3 = a1 % 60;
  return a2 + ":" + (a3 < 10 ? "0" : "") + a3;
}
function ji(ctx) {
  if (!Un) {
    Un = t(ctx).then(() => buildHud(ctx));
  }
  return Un;
}
export { VALUE_120, VALUE_372, buildChat, buildVomCk, di, fi, ji, pi, ui, vt, w2 };
