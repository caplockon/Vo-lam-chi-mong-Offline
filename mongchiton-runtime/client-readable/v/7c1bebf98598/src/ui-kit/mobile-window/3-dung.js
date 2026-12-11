import "./2-get-luck-so.js";
import { P as c } from "../art-loader.js";
import { e as k, f as getHuyChoCua } from "../window-placement.js";
import { a as o } from "../../core/event-bus.js";
import { H, _, h, v } from "./1-build-on.js";
import { buildChe, buildFrame, buildNut, getTick, getWin, lt } from "./2-get-luck-so.js";
var dt = null;
function mt(s) {
  if (dt) {
    dt.an();
  }
  dt = s(true) || null;
}
function Ft(neo, u) {
  let w = () => mt(u);
  neo.addEventListener("click", w, true);
  neo.addEventListener("contextmenu", (event) => {
    event.preventDefault();
    w();
  });
  return neo;
}
function buildLopMeo(s) {
  let vao = s.vao || buildFrame({ ten: "mk-lop-meo", z: 56 });
  if (!s.vao) {
    vao.dataset.stack = "none";
  }
  let w = s.w || 300,
    hopMeoElement = v(h("div", "mk-hop-meo mk-meo"), { x: s.x, y: s.y, w: w }),
    noiDung = h("div", "", s.chu || "");
  noiDung.style.cssText =
    "text-align:center;font-size:18px;line-height:26px;color:" +
    (s.mau || "var(--mk-vang)") +
    ";white-space:pre-line";
  hopMeoElement.append(noiDung);
  if (s.nut) {
    let nut = buildNut({ kieu: "nho", chu: s.nut.chu, onBam: s.nut.onBam });
    nut.style.position = "relative";
    nut.style.display = "block";
    nut.style.margin = "10px auto 0";
    hopMeoElement.append(nut);
  }
  let record = {
      el: hopMeoElement,
      noiDung: noiDung,
      dong() {
        if (s.vao) {
          hopMeoElement.remove();
        } else {
          vao.remove();
        }
        if (s.onDong) {
          s.onDong();
        }
      },
    },
    nut = buildNut({ kieu: "x", nhan: "Đóng", onBam: () => record.dong() });
  hopMeoElement.append(nut);
  vao.append(hopMeoElement);
  return record;
}
function buildLopThucDon(w) {
  let frame = buildFrame({ ten: "mk-lop-thuc-don", z: 72 });
  frame.dataset.stack = "none";
  let w2 = w.w || 140,
    C = v(
      h(
        "div",
        "mk-hop-sang mk-thuc-don" +
          (w.to ? " mk-thuc-don--to" : "") +
          (w.cao ? " mk-thuc-don--cao" : ""),
      ),
      { w: w2 },
    ),
    huyChoCua = getHuyChoCua(k(), () => record.an()),
    record = {
      el: frame,
      an() {
        huyChoCua();
        if (frame.isConnected) {
          frame.remove();
          if (w.onAn) {
            w.onAn();
          }
        }
      },
    };
  w.ds.forEach((item, index) => {
    let a3 = h("button", "mk-thuc-don-muc" + (index === w.chon ? " is-chon" : ""));
    a3.type = "button";
    a3.append(h("span", "", item.chu));
    a3.disabled = !!item.tat;
    a3.addEventListener("click", () => {
      record.an();
      item.onBam();
    });
    C.append(a3);
  });
  buildChe(frame, () => record.an());
  frame.append(C);
  let N = H(),
    neo = lt(w.neo),
    record2 = { w: w2, h: C.offsetHeight || w.ds.length * 43 + 20 },
    numbers = _(neo, record2, { ex: N.ex, ey: N.ey });
  if (w.trong) {
    let a1 = lt(w.trong);
    if (numbers.x + record2.w > a1.x + a1.w) {
      numbers.x = neo.x - 6 - record2.w;
    }
    numbers.x = Math.max(a1.x, Math.min(a1.x + a1.w - record2.w, numbers.x));
    numbers.y = Math.max(a1.y, Math.min(a1.y + a1.h - record2.h, numbers.y));
  }
  v(C, numbers);
  return record;
}
function buildHopHoi(s) {
  let u = () => {},
    promise = new Promise((resolve) => {
      let w = s.w || 385,
        D = s.huy === null,
        E = false,
        N = (a3) => {
          if (!E) {
            E = true;
            win.huy();
            resolve(a3);
          }
        },
        win = getWin({
          tieuDe: s.tieuDe || "Thông báo",
          w: w,
          h: 283,
          tieuDeW: 202,
          hoaVan: false,
          ten: "mk-hop-hoi",
          onDong: () => N(false),
        });
      win.el.dataset.stack = "modal";
      win.el.style.zIndex = "54";
      let cheElement = h("div", "mk-che");
      if (s.nenToi) {
        cheElement.style.background = "rgba(0,0,0,.7)";
      }
      win.el.insertBefore(cheElement, win.el.firstChild);
      let vao = v(h("div", "mk-bang"), { x: win.x + 20, y: win.y + 39, w: w - 40, h: 149 }),
        a1 = h("div", "", typeof s.chu == "string" ? s.chu : "");
      if (typeof s.chu != "string") {
        a1.append(s.chu);
      }
      a1.style.cssText =
        "left:16px;right:16px;top:0;bottom:" +
        (s.tick ? 56 : 0) +
        "px;display:flex;align-items:center;justify-content:center;text-align:center;font-size:18px;line-height:27px;color:var(--mk-vang);white-space:pre-line";
      vao.append(a1);
      if (s.tick) {
        getTick({
          chu: s.tick.chu,
          x: 16,
          y: 95,
          bat: s.tick.bat,
          onDoi: s.tick.onDoi,
          vao: vao,
        }).el.classList.add("mk-hop-hoi-tick");
      }
      win.them(vao);
      let y = win.y + 198;
      if (D) {
        win.them(
          buildNut({
            kieu: s.nutDongY || "to",
            chu: s.dongY || "Đồng ý",
            x: win.x + (w - 150) / 2,
            y: y,
            w: 150,
            onBam: () => N(true),
          }),
        );
      } else {
        win.them(
          buildNut({
            kieu: s.nutDongY || "to",
            chu: s.dongY || "Đồng ý",
            x: win.x + 20.5,
            y: y,
            w: 150,
            onBam: () => N(true),
          }),
        );
        win.them(
          buildNut({
            kieu: "to",
            chu: s.huy || "Hủy",
            x: win.x + w - 20.5 - 150,
            y: y,
            w: 150,
            onBam: () => N(false),
          }),
        );
      }
      win.hien();
      u = () => N(false);
    });
  promise.dong = () => u();
  return promise;
}
var VALUE_9_2 = 9.2;
function Ln(s) {
  let context = document.createElement("canvas").getContext("2d");
  return context
    ? ((context.font = '600 22px "MK Grenze", serif'), context.measureText(s).width)
    : s.length * 13;
}
function dung({ opts, list, answer, cancelIndex }) {
  let split = (opts.cls || "").split("\x20").filter(Boolean),
    text = opts.text,
    a5 = Array.isArray(text)
      ? text.map((text) => (typeof text == "string" ? { text: text } : text))
      : null,
    textContent = a5
      ? a5.map((item) => item.text).join("\x0a")
      : text && typeof text == "object"
        ? text.textContent || ""
        : String(text ?? ""),
    count = list.length,
    a8 = Math.max(150, Math.ceil(Math.max(...list.map((item) => Ln(String(item.label))))) + 48),
    w = Math.min(1100, Math.max(385, count * a8 + (count + 1) * 20)),
    w2 = count * a8 + (count + 1) * 20 > w ? Math.floor((w - (count + 1) * 20) / count) : a8,
    ab = Math.max(8, Math.floor((w - 72) / VALUE_9_2)),
    ac = textContent
      .split("\x0a")
      .reduce((total, ap) => total + Math.max(1, Math.ceil(ap.length / ab)), 0),
    h2 = Math.min(330, Math.max(149, ac * 27 + 24 + (opts.extra ? 56 : 0))),
    ae = opts.keys === false,
    win = getWin({
      tieuDe: opts.title || "Thông báo",
      w: w,
      h: 134 + h2,
      tieuDeW: 202,
      hoaVan: false,
      ten: "mk-hop-hoi mk-hop-bao",
      dong: !ae,
      onDong: () => answer(cancelIndex),
    });
  win.el.dataset.stack = ae || split.some((item) => item.startsWith("conn")) ? "none" : "modal";
  win.el.style.zIndex = win.el.dataset.stack === "none" ? "200" : "54";
  win.el.classList.add(...split, ...split.map((item) => item + "-veil"));
  let cheElement = h("div", "mk-che");
  cheElement.style.background = "rgba(0,0,0,.7)";
  win.el.insertBefore(cheElement, win.el.firstChild);
  let bangElement = v(h("div", "mk-bang"), { x: win.x + 20, y: win.y + 39, w: w - 40, h: h2 }),
    hopBaoCuonElement = h("div", "mk-hop-bao-cuon");
  hopBaoCuonElement.style.cssText =
    "left:0;top:0;right:0;bottom:0;overflow-y:auto;display:flex;flex-direction:column;padding:8px 16px;";
  let aj = h("div", split.map((item) => item + "-text").join("\x20"));
  aj.style.cssText =
    "margin:auto 0;text-align:center;font-size:18px;line-height:27px;color:var(--mk-vang);white-space:pre-line;overflow-wrap:anywhere";
  if (a5) {
    for (let ao of a5) {
      let ap = h(
        "div",
        split.map((item) => item + "-line").join("\x20") + (ao.cls ? "\x20" + ao.cls : ""),
        ao.text,
      );
      aj.append(ap);
    }
  } else {
    if (text && typeof text == "object") {
      aj.append(text);
    } else {
      aj.textContent = textContent;
    }
  }
  hopBaoCuonElement.append(aj);
  if (opts.extra) {
    hopBaoCuonElement.append(opts.extra);
  }
  bangElement.append(hopBaoCuonElement);
  win.them(bangElement);
  let y = win.y + 49 + h2,
    al = win.x + (w - (count * w2 + (count - 1) * 20)) / 2;
  list.forEach((item, index) => {
    let nut = buildNut({
      kieu: "to",
      chu: item.label,
      x: al + index * (w2 + 20),
      y: y,
      w: w2,
      khe: count > 1 ? { x: 10 } : undefined,
      onBam: () => answer(index),
    });
    nut.className +=
      "\x20" +
      split.map((item) => item + "-btn").join("\x20") +
      (item.cls ? "\x20" + item.cls : "");
    win.them(nut);
  });
  let root = opts.root;
  if (root && root.closest && root.closest(".lg-screen")) {
    root.append(win.el);
  }
  win.hien();
  return { node: win.el, layer: win.el };
}
function buildLopLoiBao(s, u = {}) {
  if (c.vaoDanhSach && !u.giu) {
    o.emit("notice", { type: 1, text: String(s || ""), noi: true });
    return null;
  }
  let frame = buildFrame({ ten: "mk-lop-loi-bao", z: 62 });
  frame.dataset.stack = "none";
  let hopMeoElement = h("div", "mk-hop-meo mk-loi-bao is-an", s);
  if (u.mau) {
    hopMeoElement.style.color = u.mau;
  }
  if (u.y != null) {
    hopMeoElement.style.top = u.y + "px";
  }
  frame.append(hopMeoElement);
  requestAnimationFrame(() => hopMeoElement.classList.remove("is-an"));
  let ms = u.ms || 2500;
  setTimeout(() => {
    hopMeoElement.classList.add("is-an");
    setTimeout(() => frame.remove(), 350);
  }, ms);
  return frame;
}
var tn = [
  ["discord", () => import("../../shops/discord-link-mobile.js"), "game"],
  ["nap", () => import("../../shops/top-up-mobile.js"), "game"],
  ["thu-tro-chien", () => import("../../war-mount/war-mount-trial-mobile.js"), "game"],
  ["keo-tha-thanh", () => import("../../settings/drag-hud-bars-mobile.js"), "game"],
  ["bando", () => import("../../world/world-map-mobile.js"), "game"],
  ["treo-may", () => import("../../character/auto-play-mobile.js"), "game"],
  ["truyentong", () => import("../../login/portal-mobile.js"), "game"],
  ["phoban", () => import("../../world/map-list-mobile.js"), "game"],
  ["como", () => import("../popup-menu-mobile.js"), "game"],
  ["nhac-man-hinh-chinh", () => import("../../settings/add-to-home-screen-hint-mobile.js"), "game"],
  ["tai", () => import("../../login/loading-mobile.js"), "game"],
  ["dang-nhap", () => import("../../login/login-mobile.js"), "game"],
  ["web-login", () => import("../../login/web-login-mobile.js"), "web-login"],
  ["trinh-duyet-nhung", () => import("../../core/embedded-browser-notice.js"), "web-login"],
  ["trinh-duyet-nhung", () => import("../../core/embedded-browser-notice.js"), "game"],
  ["nhan-vat", () => import("../../character/character-panel-mobile.js"), "game"],
  ["chat", () => import("../../chat/chat-mobile.js"), "game"],
  ["hoat-dong", () => import("../../activities/activities-mobile.js"), "game"],
  ["am-luong", () => import("../../settings/volume-mobile.js"), "game"],
  ["thiet-lap", () => import("../../settings/settings-mobile.js"), "game"],
  ["vo-cong", () => import("../../character/skills-mobile.js"), "game"],
  ["lien-dau", () => import("../../arena/arena-mobile.js"), "game"],
  ["cong-thanh", () => import("../../guild/siege-mobile.js"), "game"],
  ["hao-huu", () => import("../../social/friends-mobile.js"), "game"],
  ["su-do", () => import("../../social/mentor-mobile.js"), "game"],
  ["hop-moi", () => import("../invitation-box-mobile.js"), "game"],
  ["tuong-tac", () => import("../../character/player-menu-mobile.js"), "game"],
  ["thu-cuoi", () => import("../../mounts/mounts-mobile.js"), "game"],
  ["bang-hoi", () => import("../../guild/guild-mobile.js"), "game"],
  ["co-bang", () => import("../../guild/guild-flag-mobile.js"), "game"],
  ["hslk", () => import("../../chat/huashan-panel-mobile.js"), "game"],
  ["phao", () => import("../../guild/cannon-mobile.js"), "game"],
  ["gio-nhan-doi", () => import("../../activities/double-exp-hours-mobile.js"), "game"],
  ["xem-tin", () => import("../../activities/todo-panel-mobile.js"), "game"],
  ["thanh-tuu", () => import("../../character/achievements-mobile.js"), "game"],
  ["tui-thanh-tuu", () => import("../../activities/achievement-chests-mobile.js"), "game"],
  ["phuc-loi", () => import("../../rewards/welfare-mobile.js"), "game"],
  ["hom-tu-chon", () => import("../../activities/choice-box-mobile.js"), "game"],
  ["tui-nhu-y", () => import("../../activities/wishing-bag-mobile.js"), "game"],
  ["vo-cong-don", () => import("../../martial-arts/kungfu-pill-mobile.js"), "game"],
  ["hanh-ly", () => import("../../items/bag-mobile.js"), "game"],
  ["da-quy", () => import("../../equipment/gems-mobile.js"), "game"],
  ["hop-vat-pham", () => import("../../equipment/compose-items-mobile.js"), "game"],
  ["than-binh", () => import("../../equipment/divine-weapon-mobile.js"), "game"],
  ["xa-loi", () => import("../../equipment/relics-mobile.js"), "game"],
  ["tay-luyen-than-long", () => import("../../character/dragon-refining-mobile.js"), "game"],
  ["duc-lo", () => import("../../equipment/drill-sockets-mobile.js"), "game"],
  ["khoa-ruong", () => import("../../items/bag-password-mobile.js"), "game"],
  ["giao-dich", () => import("../../shops/trade-mobile.js"), "game"],
  ["rut-tpoint", () => import("../../shops/withdraw-tpoint-mobile.js"), "game"],
  ["thu-khoa", () => import("../../items/depot-mobile.js"), "game"],
  ["mua-do", () => import("../../shops/mall-purchase-mobile.js"), "game"],
  ["nguyen-bao", () => import("../../shops/mall-mobile.js"), "game"],
  ["tran-pham", () => import("../../shops/flash-shop-mobile.js"), "game"],
  ["npc", () => import("../../quests/npc-dialog-mobile.js"), "game"],
  ["xep-hang", () => import("../../arena/ranking-mobile.js"), "game"],
  ["dua-top", () => import("../../activities/power-race-mobile.js"), "game"],
  ["nap-tich-luy", () => import("../../shops/accumulated-top-up-mobile.js"), "game"],
  ["tieu-phi", () => import("../../quests/escort-shop-mobile.js"), "game"],
  ["nhiem-vu", () => import("../../quests/quests-mobile.js"), "game"],
  ["cisha", () => import("../../quests/assassin-quest-mobile.js"), "game"],
  ["nhiem-vu-vong", () => import("../../quests/cycle-tasks-mobile.js"), "game"],
  ["van-tieu", () => import("../../quests/escort-mobile.js"), "game"],
  ["to-doi", () => import("../../social/team-mobile.js"), "game"],
  ["thuoc-tinh", () => import("../../character/character-tab-mobile.js"), "game"],
  ["kenh", () => import("../../login/channel-select-mobile.js"), "game"],
  ["anh-dai-dien", () => import("../../character/avatar-picker-mobile.js"), "game"],
  ["xem-nguoi-khac", () => import("../../character/other-player-mobile.js"), "game"],
  ["binh-khi", () => import("../../equipment/weapon-systems-mobile.js"), "game"],
  ["ban-hang", () => import("../../shops/stall-mobile.js"), "game"],
  ["doi-ten", () => import("../../character/rename-mobile.js"), "game"],
  ["tai-tao-cam", () => import("../../equipment/equipment-inlay-mobile.js"), "game"],
  ["the-thuoc-tinh", () => import("../../equipment/equipment-card-mobile.js"), "game"],
  ["thien-chuy", () => import("../../equipment/equipment-hammer-mobile.js"), "game"],
  ["bua-may-man", () => import("../../equipment/equipment-charm-mobile.js"), "game"],
  ["the-do-dang", () => import("../../equipment/totem-card-mobile.js"), "game"],
  ["tam-bao", () => import("../../activities/squirrel-treasure-mobile.js"), "game"],
  ["chien-hon", () => import("../../mounts/war-soul-mobile.js"), "game"],
  ["cuong-hoa", () => import("../../equipment/strengthen-mobile.js"), "game"],
  ["kinh-mach", () => import("../../martial-arts/meridian-mobile.js"), "game"],
  ["ren-luyen", () => import("../../martial-arts/training-mobile.js"), "game"],
  ["canh-gioi", () => import("../../martial-arts/realm-mobile.js"), "game"],
  ["dan-dien", () => import("../../martial-arts/dantian-mobile.js"), "game"],
  ["tro-chien", () => import("../../war-mount/war-mount-mobile.js"), "game"],
  ["tro-chien-phu", () => import("../../war-mount/war-mount-extras-mobile.js"), "game"],
  ["bi-quan", () => import("../../martial-arts/seclusion-mobile.js"), "game"],
  ["quan-dinh", () => import("../../martial-arts/skill-transfer-mobile.js"), "game"],
  ["cong-phap", () => import("../../martial-arts/kungfu-mobile.js"), "game"],
  ["do-co", () => import("../../shops/curio-collection-mobile.js"), "game"],
  ["suc-manh", () => import("../../character/combat-power-mobile.js"), "game"],
  ["so-sanh", () => import("../../character/compare-players-mobile.js"), "game"],
  ["cua-hang", () => import("../../shops/npc-shop-mobile.js"), "game"],
  ["sua-do", () => import("../../equipment/repair-mobile.js"), "game"],
  ["song-tu", () => import("../../social/couple-emotes-mobile.js"), "game"],
  ["danh-vong", () => import("../../shops/prestige-shop-mobile.js"), "game"],
  ["hon-nhan", () => import("../../social/wedding-mobile.js"), "game"],
  ["tiec-cuoi", () => import("../../social/wedding-feast-mobile.js"), "game"],
  ["tang-hoa", () => import("../../social/send-flowers-mobile.js"), "game"],
  ["hong-bao", () => import("../../social/red-packets-mobile.js"), "game"],
  ["ds-buff", () => import("../../character/buff-list-mobile.js"), "game"],
  ["hom-thu", () => import("../../social/mailbox-mobile.js"), "game"],
];
export { Ft, buildHopHoi, buildLopLoiBao, buildLopMeo, buildLopThucDon, dung, mt, tn };
