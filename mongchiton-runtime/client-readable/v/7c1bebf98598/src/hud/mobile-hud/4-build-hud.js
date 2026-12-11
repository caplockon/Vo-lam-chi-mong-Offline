import "./3-build-chat.js";
import { b as NUMBERS4, c as buildEmpty } from "../mobile-hud-layout.js";
import {
  F as buildNut,
  M as buildLopChuGiai,
  Q as buildLopThucDon,
  R as buildHopHoi,
  T as buildThanh,
  e as s,
  n as u,
  o as v,
  p as w,
  q as x,
  t as buildAn,
  u as getBuff,
  z as buildFrame,
} from "../../ui-kit/mobile-window.js";
import { O as C, n as G } from "../../game/network-and-world.js";
import { c as getSrc, g as emitHudButton } from "../hud-frame.js";
import { t as kind, u as kind2 } from "../../core/core-packets.js";
import { a as LABELS4 } from "../../character/auto-play-labels.js";
import { D as Q, E as R, z as V } from "../../ui-kit/art-loader.js";
import { c as W, d as X } from "../../ui-kit/window-placement.js";
import { w as build } from "../../core/environment.js";
import { buildChinh, lo } from "./1-build-chinh.js";
import { buildTinI, buildWrap } from "./2-build-tin-i.js";
import {
  VALUE_120,
  VALUE_372,
  buildChat,
  buildVomCk,
  di,
  fi,
  pi,
  ui,
  vt,
  w2,
} from "./3-build-chat.js";
function buildHud(ctx) {
  let { bus, game, scene } = ctx,
    a4 = ctx.ui || document.getElementById("ui"),
    documentElement = document.documentElement,
    keys = ctx.keys;
  documentElement.classList.add("mk-hud");
  ctx.addStyle("css/m/hud.css");
  let pkHop = buildFrame({ full: true, ten: "mkh", an: true }),
    a8 = (element, record) => {
      let style = element.style,
        cw = record.ax || "l";
      if (record.x != null) {
        if (cw === "r") {
          style.right = 1280 - record.x - record.w + "px";
        } else {
          if (cw === "c") {
            style.left = "calc(50% - " + (640 - record.x) + "px)";
          } else {
            style.left = record.x + "px";
          }
        }
      }
      if (record.y != null) {
        if (record.ay === "b") {
          style.bottom = 720 - record.y - record.h + "px";
        } else {
          style.top = record.y + "px";
        }
      }
      if (record.w != null) {
        style.width = record.w + "px";
      }
      if (record.h != null) {
        style.height = record.h + "px";
      }
      return element;
    },
    tao = (className, pkGhi, pkHop2 = pkHop) => {
      let cw = w("div", className, pkGhi);
      pkHop2.append(cw);
      return cw;
    },
    nutHinh = (cs, record, cv, pkHop2 = pkHop) => {
      let buff = w("button", "mkh-nut " + cs);
      buff.type = "button";
      a8(buff, record);
      buildAn(buff);
      buff.addEventListener("click", () => {
        buff.blur();
        cv();
      });
      pkHop2.append(buff);
      return buff;
    },
    phim = (key, name) => {
      if (name) {
        bus.emit("ui:function", { name: name, key: key });
      }
      keys.press(key);
    },
    emitNotice = (text) => bus.emit("notice", { type: 1, text: text }),
    iLuoiElement = null,
    af = () => iLuoiElement,
    pkHop2 = tao("mkh-nv");
  x(pkHop2, { x: 0, y: 0, w: 445, h: 128 });
  let nvAnhElement = w("img", "mkh-nv-anh");
  nvAnhElement.alt = "";
  nvAnhElement.draggable = false;
  pkHop2.append(nvAnhElement);
  tao("mkh-nv-nen", null, pkHop2);
  tao("mkh-nv-hoa", null, pkHop2);
  let nvTenElement = tao("mkh-nv-ten", "", pkHop2),
    nvCapElement = tao("mkh-nv-cap", "", pkHop2),
    soElement = w("span", "mkh-so");
  nvCapElement.append(vt.level, soElement);
  let buildThanh2 = (cs) => {
      let pkHop = tao("mkh-thanh " + cs, null, pkHop2),
        thanhDayElement = tao("mkh-thanh-day", null, pkHop),
        thanhSoElement = tao("mkh-thanh-so", "", pkHop);
      return (cx, cy) => {
        let cz = cy > 0 ? Math.max(0, Math.min(1, cx / cy)) : 0;
        thanhDayElement.style.width = (cz * 100).toFixed(2) + "%";
        thanhSoElement.textContent = Math.max(0, cx) + "/" + Math.max(0, cy);
      };
    },
    thanh = buildThanh2("is-hp"),
    thanh2 = buildThanh2("is-mp"),
    thanh3 = buildThanh2("is-tl"),
    nvExpElement = tao("mkh-nv-exp", null, pkHop2),
    thanh4 = buildThanh({ x: 0, y: 0, w: 100, h: 8, chu: "khong", mau: "vang", vao: pkHop });
  thanh4.el.classList.add("mkh-exp");
  let expChuElement = w("span", "mkh-exp-chu", ""),
    nutElement = w("button", "mkh-nut mkh-thanh-cham");
  nutElement.type = "button";
  pkHop2.append(nutElement);
  let lucElement = nutHinh("mkh-luc", {}, () => emitHudButton("zhandouli"), pkHop2);
  lucElement.append(w("span", "mkh-luc-tieu", "Lực chiến"));
  let lucSoElement = w("span", "mkh-luc-so", "");
  lucElement.append(lucSoElement);
  let pkChipElement = nutHinh(
      "mkh-pk-chip mkh-i-pk-hoa",
      { x: 291, y: 38, w: 93, h: 28 },
      () => buildMo(!pkHop9.classList.contains("is-mo")),
      pkHop2,
    ),
    iKenhElement = nutHinh(
      "mkh-i-kenh",
      { x: 12, y: 84, w: 70, h: 33 },
      () => emitHudButton("line"),
      pkHop2,
    ),
    tinSoElement = w("span", "mkh-tin-so mkh-kenh-so hidden"),
    kenhDtElement = w("span", "mkh-kenh-dt hidden", "ĐT");
  iKenhElement.append(tinSoElement, kenhDtElement);
  let aD = (channel) => {
    let id = channel && channel.id > 0 ? channel.id : 0;
    tinSoElement.textContent = id ? String(id) : "";
    tinSoElement.classList.toggle("hidden", !id);
    kenhDtElement.classList.toggle("hidden", !id || !channel.mobile);
  };
  bus.on("self:channel", aD);
  aD(game.channel);
  nvAnhElement.addEventListener("click", () => {
    let element = a4.querySelector(".hud-self .frame-avatar");
    if (element) {
      element.click();
    }
  });
  let emitPowerPeek = () => bus.emit("power:peek"),
    id = 0,
    level = 0,
    map = new Map(),
    aI = (cs) => {
      if (cs) {
        id = cs.id;
        nvTenElement.textContent = cs.name || "";
        nvAnhElement.src = getSrc(map.get(cs.id)) || getSrc(cs.sex === 1 ? 30 : 10);
      }
    },
    aJ = (cs) => {
      if (!cs) {
        return;
      }
      if (cs.level !== level) {
        level = cs.level;
        soElement.textContent = String(cs.level);
        emitPowerPeek();
      }
      thanh(cs.hp, cs.maxHp);
      let cu = cs.level >= VALUE_120;
      nvExpElement.style.width = cu
        ? "100%"
        : cs.expNeed > 0
          ? Math.min(100, (cs.exp / cs.expNeed) * 100).toFixed(2) + "%"
          : "0%";
      let cv = pi(cs);
      thanh4.datGiaTri(cv.r, 1);
      expChuElement.textContent = cv.chu;
    };
  bus.on("self:info", aI);
  bus.on("self:name", ({ name }) => {
    nvTenElement.textContent = name;
  });
  bus.on("player:head", ({ id: id2, head }) => {
    map.set(id2, head);
    if (id2 === id && getSrc(head)) {
      nvAnhElement.src = getSrc(head);
    }
  });
  bus.on("attr:head", ({ head }) => {
    map.set(id, head);
    if (getSrc(head)) {
      nvAnhElement.src = getSrc(head);
    }
  });
  bus.on("self:attr", aJ);
  bus.on("skill:mp", ({ mp, mpMax }) => thanh2(mp, mpMax));
  let aK = false;
  bus.on("self:pp", ({ pp, ppMax }) => {
    aK = true;
    thanh3(pp, ppMax);
  });
  bus.on("attr:sheet", (payload) => {
    if (!aK && payload && payload.maxPp > 0) {
      thanh3(payload.maxPp, payload.maxPp);
    }
  });
  bus.on("power:self", ({ total }) => {
    lucSoElement.textContent = String(Math.max(0, Math.floor(total))).replace(
      /\B(?=(\d{3})+(?!\d))/g,
      ".",
    );
  });
  bus.on("scene:enter", () => emitPowerPeek());
  if (game.items && typeof game.items.onChange == "function") {
    game.items.onChange((cs) => {
      if (cs === "body") {
        emitPowerPeek();
      }
    });
  }
  aI(game.self && game.self.id ? game.self : null);
  aJ(game.attr && game.attr.maxHp ? game.attr : null);
  let list = [
      {
        field: "hpCount",
        y: 46.7,
        below: LABELS4["血量低于"],
        use: LABELS4["自动使用生命恢复药"],
        mau: "#ff7a6a",
        anh: "is-hp",
      },
      {
        field: "mpCount",
        y: 61.15,
        below: LABELS4["内力低于"],
        use: LABELS4["自动使用内力恢复药"],
        mau: "#6ab4ff",
        anh: "is-mp",
      },
      {
        field: "spCount",
        y: 75.59,
        below: LABELS4["体力低于"],
        use: LABELS4["自动使用体力恢复药"],
        mau: "#ffe45a",
        anh: "is-tl",
      },
    ],
    pkHop3 = tao("mkh-hoi hidden", null, pkHop),
    hoiTieuElement = tao("mkh-hoi-tieu", "", pkHop3),
    hoiRanhElement = tao("mkh-hoi-ranh", null, pkHop3),
    aP = w("i");
  hoiRanhElement.append(aP);
  let hoiNutElement = tao("mkh-hoi-nut", null, pkHop3);
  tao("mkh-hoi-keo", null, pkHop3);
  let record = null,
    buildHoiRanh = () => {
      if (!record) {
        return;
      }
      let cs = list[record.i],
        cu = record.v[record.i];
      hoiTieuElement.textContent = cs.use.trim() + " khi " + cs.below.trim() + "\x20";
      let cv = w("b", "", cu + "%");
      cv.style.color = cs.mau;
      hoiTieuElement.append(cv);
      aP.style.width = cu + "%";
      hoiRanhElement.className = "mkh-hoi-ranh " + cs.anh;
      hoiNutElement.style.left = 12 + (cu / 100) * 276 + "px";
    },
    aT = () => {
      if (!record) {
        return;
      }
      let { v: cs, goc } = record;
      record = null;
      pkHop3.classList.add("hidden");
      if (
        cs.some((item, index) => item !== goc[index]) &&
        game.auto &&
        typeof game.auto.setValues == "function"
      ) {
        game.auto.setValues(cs[0], cs[1], cs[2]);
      }
    };
  nutElement.addEventListener("click", (event) => {
    nutElement.blur();
    let cfg = game.auto && game.auto.state && game.auto.state.cfg;
    if (!cfg) {
      return;
    }
    let rect = nutElement.getBoundingClientRect(),
      y = rect.height > 0 ? 38 + ((event.clientY - rect.top) / rect.height) * 46 : list[0].y,
      index = 0;
    list.forEach((item, index2) => {
      if (Math.abs(item.y - y) < Math.abs(list[index].y - y)) {
        index = index2;
      }
    });
    let cy = record
      ? record.v
      : list.map((item) => Math.max(0, Math.min(100, cfg[item.field] | 0)));
    record = { i: index, v: cy, goc: record ? record.goc : cy.slice() };
    pkHop3.classList.remove("hidden");
    buildHoiRanh();
  });
  pkHop3.addEventListener("pointerdown", (event) => {
    let rect = hoiRanhElement.getBoundingClientRect(),
      top = pkHop3.getBoundingClientRect().top,
      cw = rect.height > 0 ? rect.height / 12 : 1;
    if (!record || event.clientY < top + 20 * cw) {
      return;
    }
    event.preventDefault();
    let cx = (event) => {
      if (record && rect.width > 0) {
        record.v[record.i] = Math.max(
          0,
          Math.min(100, Math.trunc(((event.clientX - rect.left) / rect.width) * 100)),
        );
        buildHoiRanh();
      }
    };
    cx(event);
    let cy = () => {
      window.removeEventListener("pointermove", cx);
      window.removeEventListener("pointerup", cy);
      window.removeEventListener("pointercancel", cy);
    };
    window.addEventListener("pointermove", cx);
    window.addEventListener("pointerup", cy);
    window.addEventListener("pointercancel", cy);
  });
  document.addEventListener(
    "pointerdown",
    (event) => {
      if (record && !pkHop3.contains(event.target) && event.target !== nutElement) {
        aT();
      }
    },
    true,
  );
  bus.on("scene:enter", aT);
  let neo = nutHinh("mkh-i-tuoi mkh-tuoi", { x: 433, y: 10, w: 212, h: 62 }, () => {
      buildLopChuGiai({ neo: neo, w: 300, dong: [{ chu: vt.tuoi }] });
    }),
    pad = ctx.mobile && ctx.mobile.pad;
  if (pad && pad.panels && typeof pad.panels.setView == "function") {
    pad.panels.setView(lo(ctx));
  }
  bus.on("cai-dat:pad", (payload) => {
    if (pad && pad.panels && typeof pad.panels.settingsApi == "function") {
      payload.api = pad.panels.settingsApi();
    }
  });
  let emitSettingsOpen = (cs) => {
    if (!(!(cs && cs.id > 0) || Q())) {
      R();
      setTimeout(() => {
        buildHopHoi({
          tieuDe: "Gợi ý",
          chu: "Màn hình nhiều thông báo?\nVào Cài đặt → Tài khoản → Thông báo để tắt từng loại.",
          dongY: "Mở Cài đặt",
          huy: "Đã hiểu",
        }).then((result) => {
          if (result) {
            bus.emit("settings:open", { tab: "account" });
          }
        });
      }, 3000);
    }
  };
  bus.on("self:info", emitSettingsOpen);
  emitSettingsOpen({ id: V() });
  let pkHop4 = tao("mkh-nvu");
  x(pkHop4, { x: 100, y: 87, w: 301, h: 251 });
  let pkHop5 = tao("mkh-nvu-than", null, pkHop4),
    list2 = [],
    list3 = [
      tao("mkh-nvu-the is-1", null, pkHop5),
      tao("mkh-nvu-the is-2", null, pkHop5),
      tao("mkh-nvu-the is-3", null, pkHop5),
    ],
    index = 0,
    buildChon = (index2) => {
      index = index2;
      list2.forEach((item, index) => item.classList.toggle("is-chon", index === index2));
      list3.forEach((item, index) => item.classList.toggle("hidden", index !== index2));
    },
    list4 = [
      () => phim("KeyQ", "task"),
      () => phim("KeyT", "team"),
      () => bus.emit("formation:open"),
    ];
  for (let index = 0; index < 3; index++) {
    list2.push(
      nutHinh(
        "mkh-the mkh-i-the-" + (index + 1),
        { x: 100 * index, y: 0, w: index === 2 ? 101 : 100, h: 45 },
        () => {
          buildChon(index);
          list4[index]();
        },
        pkHop4,
      ),
    );
  }
  buildChon(0);
  let b4 = "vlcm.m.nvu-thu.",
    neo2 = nutHinh(
      "mkh-nvu-mui",
      { x: 303, y: 3, w: 24, h: 39 },
      () =>
        c1
          ? buildPkMo(!pkHop4.classList.contains("is-pk-mo"))
          : buildThu(!pkHop4.classList.contains("is-thu"), true),
      pkHop4,
    );
  getBuff(neo2, 24, 39);
  function buildThu(cu, cv) {
    pkHop4.classList.toggle("is-thu", cu);
    neo2.classList.toggle("is-thu", cu);
    neo2.setAttribute(
      "aria-label",
      cu ? "Mở khung theo dõi nhiệm vụ" : "Thu gọn khung theo dõi nhiệm vụ",
    );
    if (cv) {
      let cw = c6();
      if (cw && c5()) {
        cw.setItem(b4 + c5(), cu ? "1" : "0");
      }
    }
  }
  buildThu(false, false);
  let tranElement = w("div", "mkh-tran", "Chưa mở trận pháp");
  tranElement.addEventListener("click", () => bus.emit("formation:open"));
  list3[1].append(tranElement);
  bus.on("formation:state", ({ index, name }) => {
    tranElement.textContent = index > 0 && name ? name : "Chưa mở trận pháp";
  });
  let b8 = (cu, pkHop) => {
      let element = a4.querySelector(cu);
      if (element && element.parentNode !== pkHop) {
        pkHop.append(element);
      }
      return element;
    },
    chat = buildChat({ ui: a4, bus: bus, dz: a8, tao: tao, nutHinh: nutHinh }),
    infoElement = a8(tao("mkh-info"), { x: 30, y: 699, w: 343, h: 15, ay: "b" });
  infoElement.append(w("span", "mkh-ver", build ? "v" + build : ""), expChuElement);
  a8(tao("mkh-chan-khi mkh-tren-sb"), { x: 405, y: 568, w: 471, h: 152, ax: "c", ay: "b" });
  buildVomCk({ f: pkHop, dz: a8, tao: tao, nutHinh: nutHinh, bus: bus, ctx: ctx });
  for (let cu of di) {
    nutHinh(
      "mkh-i-" + cu.ten + " mkh-tren-sb mkh-hang-nut",
      { x: cu.x, y: 648, w: 60, h: 60, ax: "c", ay: "b" },
      () => phim(cu.code, cu.name),
    );
  }
  let tin = buildTinI({ f: pkHop, dz: a8, nutHinh: nutHinh, bus: bus }),
    bc = null;
  bus.on("mkh:tin-so", (payload) => {
    let element = document.querySelector(".vl-pad .mkh-dk-act");
    if (element) {
      bc =
        bc && bc.parentNode === element
          ? bc
          : element.appendChild(w("span", "mkh-tin-so mkh-act-so hidden"));
      bc.classList.toggle("hidden", !(payload > 0));
      bc.textContent = payload > 99 ? "99+" : String(payload);
    }
  });
  let neo3 = tao("mkh-sub");
  neo3.style.top = "7px";
  neo3.style.right = "265px";
  let subHangElement = tao("mkh-sub-hang", null, neo3),
    iCuaHangElement = nutHinh(
      "mkh-i-cua-hang mkh-sub-ch",
      { w: 60, h: 60 },
      () => phim("KeyO", "mall"),
      neo3,
    ),
    iSubMuiElement = nutHinh(
      "mkh-i-sub-mui mkh-sub-mui",
      { x: 1015, y: 24, w: 24, h: 39, ax: "r" },
      () => {
        let flag = !neo3.classList.contains("is-thu");
        subHangElement.style.maxWidth = (flag ? subHangElement.scrollWidth : 0) + "px";
        subHangElement.style.maxHeight = (flag ? subHangElement.scrollHeight : 60) + "px";
        subHangElement.offsetWidth;
        subHangElement.style.maxWidth = (flag ? 0 : subHangElement.scrollWidth) + "px";
        subHangElement.style.maxHeight = (flag ? 60 : subHangElement.scrollHeight) + "px";
        neo3.classList.toggle("is-thu", flag);
        iSubMuiElement.classList.toggle("is-thu", flag);
      },
    );
  subHangElement.addEventListener("transitionend", (event) => {
    if (event.propertyName === "max-width" && !neo3.classList.contains("is-thu")) {
      subHangElement.style.maxWidth = "";
      subHangElement.style.maxHeight = "";
    }
  });
  let bi = () => {
    let count = subHangElement.querySelectorAll(".hud-event:not(.hidden)").length,
      float = parseFloat(neo3.style.maxWidth),
      cx = Number.isFinite(float) ? Math.floor((float - 8 - 66) / 70) : 4,
      cy = String(Math.max(1, Math.min(4, cx, count || 1)));
    if (neo3.style.getPropertyValue("--cot") !== cy) {
      neo3.style.setProperty("--cot", cy);
    }
  };
  new MutationObserver(() => {
    bi();
    bl();
  }).observe(subHangElement, {
    attributes: true,
    attributeFilter: ["class"],
    childList: true,
    subtree: true,
  });
  let boChonElement = buildAn(getBuff(w("button", "mkh-bo-chon hidden"), 52, 52));
  boChonElement.type = "button";
  boChonElement.setAttribute("aria-label", "Bỏ chọn mục tiêu");
  boChonElement.addEventListener("click", () => game.setTarget(null));
  pkHop.append(boChonElement);
  let bk = () => {
      let element = a4.querySelector(":scope > .hud > .hud-target"),
        cw = !!element && !!element.parentElement && !element.classList.contains("hidden");
      neo3.style.maxWidth = "";
      neo3.style.top = "7px";
      neo.style.clipPath = "";
      boChonElement.classList.toggle("hidden", !cw);
      let cx = (neo) => neo.offsetLeft + neo.offsetWidth + (parseFloat(neo.dataset.mkhDoi) || 0),
        cy =
          neo.offsetWidth > 0 && neo3.offsetWidth > 0 ? Math.max(0, cx(neo3) - cx(neo) - 8) : 1 / 0,
        cz = () => {
          if (cy !== 1 / 0) {
            neo3.style.maxWidth = cy + "px";
          }
          bi();
        };
      if (!cw) {
        cz();
        return;
      }
      let rect = element.parentElement.getBoundingClientRect(),
        cB = rect.width / (element.parentElement.offsetWidth || rect.width || 1),
        rect2 = pkHop.getBoundingClientRect(),
        cD = rect2.width / (pkHop.offsetWidth || rect2.width || 1),
        rect3 = pkHop2.getBoundingClientRect();
      element.style.setProperty(
        "left",
        (rect3.right + 8 * cD - rect.left) / cB + "px",
        "important",
      );
      element.style.setProperty("top", (rect2.top - rect.top) / cB + "px", "important");
      let rect4 = element.getBoundingClientRect(),
        rect5 = neo.getBoundingClientRect();
      if (rect5.width > 0 && rect5.left < rect4.left) {
        neo.style.clipPath =
          "inset(0 0 0 " +
          (rect4.left - rect5.left) / (rect5.width / (neo.offsetWidth || rect5.width)) +
          "px)";
      }
      boChonElement.style.left = (rect4.right - rect2.left) / cD + 8 + "px";
      boChonElement.style.top = (rect4.top + rect4.height / 2 - rect2.top) / cD - 26 + "px";
      let cH = Math.max(
          26,
          (parseFloat(getComputedStyle(boChonElement).getPropertyValue("--mk-hit")) || 40) * 0.55,
        ),
        cI = rect4.right + (34 + cH + 2.5 + 0.5) * cD,
        rect6 = neo3.getBoundingClientRect(),
        cK = cy;
      if (rect6.width > 0) {
        cy = Math.min(cy, Math.max(0, (rect6.right - cI) / cD));
      }
      cz();
      if (
        cy < cK &&
        neo3.getBoundingClientRect().bottom + 52 * cD > Math.min(rect2.bottom, innerHeight)
      ) {
        cy = cK;
        neo3.style.maxWidth = "";
        cz();
        neo3.style.top = (rect4.bottom - rect2.top) / cD + 6 + "px";
      }
      by();
    },
    bl = () => requestAnimationFrame(bk);
  bus.on("target", (payload) => {
    if (!payload) {
      boChonElement.classList.add("hidden");
    }
    bl();
  });
  addEventListener("resize", () => setTimeout(bk, 300));
  v(bl);
  let pkHop6 = a8(tao("mkh-bd"), { x: 1048, y: 10, w: 202, h: 227, ax: "r" }),
    pkHop7 = tao("mkh-bd-than", null, pkHop6),
    bdToaDoElement = tao("mkh-bd-toa-do", "", pkHop6),
    bdDauElement = nutHinh(
      "mkh-bd-dau mkh-i-bd-dau",
      { x: 0, y: 0, w: 202, h: 51 },
      () => keys.press("KeyM"),
      pkHop6,
    ),
    bdTenElement = w("span", "mkh-bd-ten", "");
  bdDauElement.append(bdTenElement);
  let neo4 = nutHinh(
    "mkh-bd-mui mkh-i-bd-mui",
    { x: 163, y: 21, w: 21, h: 11 },
    () => {
      let thuElement = pkHop6.classList.toggle("is-thu");
      neo4.classList.toggle("is-thu", thuElement);
    },
    pkHop6,
  );
  neo4.setAttribute("aria-label", "Thu/Phóng bản đồ");
  getBuff(neo4, 21, 11);
  let pkHop8 = a8(tao("mkh-buff"), { x: 868, y: 90, w: 170, h: 83, ax: "r" });
  pkHop8.dataset.vlTap = "1";
  pkHop8.addEventListener("click", () => bus.emit("buff:m-ds"));
  let bw = (neo, cw, cx, cy) => {
      let cz = -cx / cy + "px";
      if (neo.style.getPropertyValue(cw) !== cz) {
        neo.style.setProperty(cw, cz);
      }
    },
    buildThu2 = (list) => {
      let rect = neo5.getBoundingClientRect(),
        computedStyle = getComputedStyle(document.documentElement),
        cy =
          (parseFloat(computedStyle.getPropertyValue("--mk-hit")) || 40) *
          (parseFloat(computedStyle.getPropertyValue("--mk-k")) || 1),
        cz = rect.width / (neo5.offsetWidth || 1);
      if (!(rect.width > 0)) {
        ["--mui-el", "--mui-er", "--mui-et", "--mui-eb"].forEach((item) =>
          neo5.style.removeProperty(item),
        );
        list.forEach((item) =>
          ["--moi-el", "--moi-er", "--moi-eb"].forEach((item2) => item.style.removeProperty(item2)),
        );
        return;
      }
      let cA = Math.max(0, (cy - rect.width) / 2),
        cB = Math.max(0, (cy - rect.height) / 2),
        cC = 1 / 0,
        cD = 1 / 0,
        cE = 1 / 0,
        cF = 1 / 0;
      for (let neo of list) {
        let rect2 = neo.getBoundingClientRect(),
          cN = rect2.width / (neo.offsetWidth || 1),
          cO = 21.4 * cN,
          cP = Math.min(cO, Math.max(0, (cy - rect2.width) / 2)),
          cQ = Math.max(0, cy - rect2.height),
          cR = cP,
          cS = cP,
          cT = cQ;
        if (
          rect.left - cA < rect2.right + cP &&
          rect.right + cA > rect2.left - cP &&
          rect.top - cB < rect2.bottom + cQ &&
          rect.bottom + cB > rect2.top
        ) {
          if (rect.left >= rect2.right - 0.5) {
            let cU = Math.max(0, rect.left - rect2.right) / 2;
            cS = Math.min(cP, cU);
            cR = Math.min(cO, 2 * cP - cS);
            cC = Math.min(cC, cU);
          } else {
            if (rect.right <= rect2.left + 0.5) {
              let cV = Math.max(0, rect2.left - rect.right) / 2;
              cR = Math.min(cP, cV);
              cS = Math.min(cO, 2 * cP - cR);
              cD = Math.min(cD, cV);
            }
          }
          if (rect.top >= rect2.bottom - 0.5) {
            let cW = Math.max(0, rect.top - rect2.bottom);
            cT = Math.min(cQ, cW);
            cE = Math.min(cE, cW - cT);
          } else {
            if (rect.bottom <= rect2.top + 0.5) {
              cF = Math.min(cF, Math.max(0, rect2.top - rect.bottom));
            }
          }
        }
        bw(neo, "--moi-el", cR, cN);
        bw(neo, "--moi-er", cS, cN);
        bw(neo, "--moi-eb", cT, cN);
      }
      for (let cX of pkHop8.querySelectorAll(".buff-icons > .buff-face")) {
        let rect2 = cX.getBoundingClientRect();
        if (
          rect2.width > 0 &&
          rect2.left >= rect.right - 0.5 &&
          rect2.top < rect.bottom &&
          rect2.bottom > rect.top
        ) {
          cD = Math.min(cD, Math.max(0, rect2.left - rect.right) / 2);
        }
      }
      let cG = Math.min(cA, cC),
        cH = Math.min(cA, cD),
        cI = Math.min(cB, cE),
        cJ = Math.min(cB, cF),
        thuElement = neo5.classList.contains("is-thu");
      bw(neo5, thuElement ? "--mui-er" : "--mui-el", Math.min(cC, 2 * cA - cH), cz);
      bw(neo5, thuElement ? "--mui-el" : "--mui-er", Math.min(cD, 2 * cA - cG), cz);
      bw(neo5, "--mui-et", Math.min(cE, 2 * cB - cJ), cz);
      bw(neo5, "--mui-eb", Math.min(cF, 2 * cB - cI), cz);
    },
    by = () => {
      let cv = Math.max(90, neo3.offsetTop + neo3.offsetHeight + 8);
      document.documentElement.style.setProperty("--mkh-sub-day", String(cv - 4));
      {
        let style = document.documentElement.style,
          rect = neo3.getBoundingClientRect();
        if (cv - 4 + 200 > 350 && rect.width > 0) {
          style.setProperty(
            "--mkh-the-r",
            Math.round(
              window.innerWidth -
                rect.left +
                4 * (parseFloat(style.getPropertyValue("--mk-k")) || 1),
            ) + "px",
          );
        } else {
          style.removeProperty("--mkh-the-r");
        }
      }
      let top = cv + "px";
      if (pkHop8.style.top !== top) {
        pkHop8.style.top = top;
      }
      let list = [...document.querySelectorAll(".ico-tips-center.ico-tips-m > .ico-tip")],
        cy = list.some(
          (item) => item.getBoundingClientRect().right > neo3.getBoundingClientRect().left,
        ),
        rect = neo2.getBoundingClientRect(),
        float = parseFloat(document.documentElement.style.getPropertyValue("--mkh-moi-dx")) || 0;
      if (
        !cy &&
        rect.width > 0 &&
        list.some((item) => item.getBoundingClientRect().left - float < rect.right + 4)
      ) {
        cy = true;
      }
      let max = cv - 4,
        cC = [...document.querySelectorAll(".guide-bar .guide-btn")]
          .filter(
            (item) =>
              item.offsetWidth > 0 && item.closest(".guide-box").style.visibility !== "hidden",
          )
          .map((item) => item.getBoundingClientRect()),
        rect2 = pkHop4.getBoundingClientRect();
      if (cy && cC.length && rect2.width > 0) {
        let cM = Math.min(...cC.map((item) => item.left)),
          cN = Math.max(...cC.filter((item) => item.left < cM + 5).map((item) => item.right));
        if (list.some((item) => item.getBoundingClientRect().left < cN + 4)) {
          let computedStyle = getComputedStyle(document.documentElement),
            top = Math.max(rect2.top, neo2.getBoundingClientRect().bottom + 2);
          max = Math.max(
            max,
            (top + 40 + 6 - (parseFloat(computedStyle.getPropertyValue("--mk-y")) || 0)) /
              (parseFloat(computedStyle.getPropertyValue("--mk-k")) || 1),
          );
        }
      }
      let style = document.documentElement.style,
        rect3 = neo5.getBoundingClientRect(),
        float2 = parseFloat(style.getPropertyValue("--mkh-moi-dx")) || 0,
        cH = 0;
      if (cy && rect3.width > 0 && max < cv + 39 && max + 36 > cv) {
        let cQ = list
            .map((item) => item.getBoundingClientRect())
            .map((item) => [item.left - float2, item.right - float2]),
          cR = rect3.left - 4 - Math.max(...cQ.map((item) => item[1])),
          cS = cC.length
            ? Math.max(
                ...cC
                  .filter((item) => item.left < Math.min(...cC.map((item) => item.left)) + 5)
                  .map((item) => item.right),
              ) + 4
            : -1 / 0;
        if (cR >= 0) {
          cH = 0;
        } else {
          if (Math.min(...cQ.map((item) => item[0])) + cR >= cS) {
            cH = cR;
          } else {
            max = cv + 44;
          }
        }
      }
      let cI = cH ? cH + "px" : "0px";
      if (style.getPropertyValue("--mkh-moi-dx") !== cI) {
        style.setProperty("--mkh-moi-dx", cI);
      }
      document.documentElement.style.setProperty("--mkh-sub-duoi", cy ? String(max) : "0");
      let right = 242 + (cv + 44 > 238 ? 84 : 0) + "px";
      if (pkHop8.style.right !== right) {
        pkHop8.style.right = right;
      }
      buildThu2(list);
    };
  new ResizeObserver(by).observe(neo3);
  let neo5 = nutHinh(
    "mkh-i-buff-mui",
    { w: 24, h: 39 },
    () => {
      pkHop8.classList.toggle("is-thu");
      neo5.classList.toggle("is-thu", pkHop8.classList.contains("is-thu"));
      bA();
      by();
    },
    pkHop8,
  );
  neo5.setAttribute("aria-label", "Ẩn / hiện hiệu ứng");
  getBuff(neo5, 24, 39);
  neo5.addEventListener("click", (event) => event.stopPropagation());
  function bA() {
    let count = [...pkHop8.querySelectorAll(".buff-icons > .buff-face")].filter(
      (item) => item.offsetWidth > 0,
    ).length;
    neo5.classList.toggle("hidden", count === 0);
    let left = 148 - 35 * Math.min(5, count) + "px";
    if (neo5.style.left !== left) {
      neo5.style.left = left;
    }
  }
  new MutationObserver(bA).observe(pkHop8, { childList: true, subtree: true });
  bA();
  let map2 = new WeakMap();
  setInterval(() => {
    let buffBar = game.buffBar;
    if (!buffBar || !Array.isArray(buffBar.faces) || pkHop.classList.contains("hidden")) {
      return;
    }
    let now = performance.now();
    for (let face of buffBar.faces) {
      let entry = face.entry;
      if (!entry || face.node.parentNode !== buffBar.icons) {
        continue;
      }
      let buffGioElement = map2.get(face.node);
      if (!buffGioElement) {
        buffGioElement = w("div", "mkh-buff-gio");
        face.node.append(buffGioElement);
        map2.set(face.node, buffGioElement);
      }
      let textContent = entry.span > 0 && entry.endAt > now ? fi(entry.endAt - now) : "";
      if (buffGioElement.textContent !== textContent) {
        buffGioElement.textContent = textContent;
      }
    }
    by();
  }, 500);
  let luoi = tao("mkh-luoi hidden"),
    bamPc = (cv) => {
      let element = a4.querySelector(cv);
      if (element) {
        element.click();
      }
    },
    record2 = { bus: bus, phim: phim, xemTin: xemTin, bamPc: bamPc };
  for (let cv of ui) {
    let record = { x: cv.x, y: cv.y, w: 60, h: 60, ax: "r", ay: "b" },
      cx = nutHinh("mkh-i-g-" + cv.ten, record, () => cv.viec(record2));
    if (cv.chu) {
      cx.append(w("span", "mkh-g-chu", cv.chu));
    }
    luoi.append(cx);
  }
  let element = luoi.querySelector(".mkh-i-g-thu"),
    element2 = luoi.querySelector(".mkh-i-g-nhiem-vu"),
    bH = false,
    flag = false,
    buildChamDo = () => {
      let cy = af();
      if (cy) {
        cy.classList.toggle("mkh-cham-do", bH || flag);
      }
    },
    buildChamNv = () => {
      for (let cy of [element2, list2[0]]) {
        if (cy) {
          cy.classList.add("mkh-cham-nv");
          cy.classList.toggle("mkh-cham-do", flag);
        }
      }
      buildChamDo();
    },
    buildChamDo2 = (cy) => {
      bH = !!cy && (cy.unread > 0 || cy.gifts > 0);
      if (element) {
        element.classList.toggle("mkh-cham-do", bH);
      }
      buildChamDo();
    };
  bus.on("mail:counts", buildChamDo2);
  buildChamDo2(game.mail && game.mail.counts());
  bus.on("task:dot", (payload) => {
    flag = !!(payload && payload.on);
    buildChamNv();
  });
  function xemTin() {
    let target = scene.target;
    if (!target || target.kind !== kind || target === scene.main) {
      emitNotice(vt.needPlayer);
      return;
    }
    bus.emit("look:open", { id: target.id });
  }
  let pkHop9 = tao("mkh-pk mk-hop-toi hidden");
  x(pkHop9, { x: 284, y: 76, w: 610 });
  let pkTieuElement = tao("mkh-pk-tieu", null, pkHop9);
  pkTieuElement.append(w("b", "", vt.pkTieu));
  let nutElement2 = w("button", "mk-nut mk-nut--x");
  nutElement2.type = "button";
  nutElement2.setAttribute("aria-label", "Đóng");
  nutElement2.addEventListener("click", () => buildMo(false));
  pkTieuElement.append(nutElement2);
  let flag2 = false,
    list5 = ["hoa", "to", "bang", "toan"],
    bS = G.map((item, index) => {
      let cA = w("button", "mkh-pk-dong is-" + list5[index]);
      cA.type = "button";
      cA.addEventListener("click", () => {
        cA.blur();
        if (flag2) {
          pkGhiElement.classList.remove("is-nhay");
          pkGhiElement.offsetWidth;
          pkGhiElement.classList.add("is-nhay");
          return;
        }
        buildMo(false);
        let cC = a4.querySelectorAll(".pk-menu .pk-check")[index];
        if (cC) {
          cC.click();
        }
      });
      let pkChuElement = w("span", "mkh-pk-chu");
      pkChuElement.append(
        w("span", "mkh-pk-l1", item.line.replace(/^\[[^\]]*\]\s*/, "")),
        w("span", "mkh-pk-l2", item.tip[1]),
      );
      cA.append(
        w("span", "mkh-pk-tt mkh-i-pk-" + list5[index]),
        pkChuElement,
        w("span", "mkh-pk-dau"),
      );
      pkHop9.append(cA);
      return cA;
    }),
    pkGhiElement = tao("mkh-pk-ghi", vt.pkGhi, pkHop9);
  function buildMo(cy) {
    pkHop9.classList.toggle("hidden", !cy);
    pkHop9.classList.toggle("is-mo", cy);
    documentElement.classList.toggle("mkh-pk-mo", cy);
  }
  document.addEventListener(
    "pointerdown",
    (event) => {
      let ancestor = event.target instanceof Element && event.target.closest(".lead-tip");
      if (
        pkHop9.classList.contains("is-mo") &&
        !pkHop9.contains(event.target) &&
        !pkChipElement.contains(event.target) &&
        !ancestor
      ) {
        buildMo(false);
      }
    },
    true,
  );
  let buildChon2 = (index) =>
    bS.forEach((item, index2) => item.classList.toggle("is-chon", index2 === index));
  buildChon2(0);
  let mode = G[0].mode;
  bus.on("pk:mode", ({ mode: mode2, locked }) => {
    flag2 = !!locked;
    let index = Math.max(
      0,
      G.findIndex((item) => item.mode === mode2),
    );
    pkChipElement.className = pkChipElement.className.replace(
      /mkh-i-pk-\w+/,
      "mkh-i-pk-" + list5[index],
    );
    buildChon2(index);
    pkHop9.classList.toggle("is-khoa", flag2);
    pkGhiElement.textContent = flag2 ? vt.pkKhoa : vt.pkGhi;
    let mode3 = G[0].mode;
    if (mode === mode3 && mode2 !== mode3) {
      ca(0);
    } else {
      if (mode !== mode3 && mode2 === mode3) {
        ca(1);
      }
    }
    mode = mode2;
  });
  let wrap = buildWrap(v),
    empty = buildEmpty({
      ctx: ctx,
      pad: pad,
      html: documentElement,
      onLuoi: (luoi2) => {
        luoi.classList.toggle("hidden", !luoi2);
        chat.theoLuoi(luoi2);
        buildPkMo2(!luoi2);
        buildDayAn(luoi2);
        documentElement.classList.toggle("mkh-man-kn", !luoi2);
        bus.emit("mkh:man", { luoi: luoi2 });
        wrap();
      },
      menu: menu,
    });
  function buildDayAn(luoi) {
    documentElement.classList.toggle("mkh-day-an", !luoi);
  }
  bus.on("mkh:day-doi", () => buildDayAn(documentElement.classList.contains("mkh-day-an")));
  bus.on("jump:mode", (payload) => {
    let flag = !!(payload && payload.on);
    documentElement.classList.toggle("mkh-nhay", flag);
    if (flag && empty) {
      buildDayAn(false);
      chat.theoLuoi(false);
      buildPkMo2(true);
    }
  });
  let timer = 0,
    c1 = false;
  function buildPkMo(cy) {
    clearTimeout(timer);
    pkHop4.classList.toggle("is-pk-mo", cy);
    if (cy) {
      pkHop4.classList.remove("is-pk", "is-pk-di");
    } else {
      pkHop4.classList.add("is-pk-di");
      timer = setTimeout(() => pkHop4.classList.add("is-pk"), 250);
    }
  }
  function buildPkMo2(cy) {
    clearTimeout(timer);
    c1 = cy;
    pkHop4.classList.remove("is-pk-mo");
    if (cy) {
      pkHop4.classList.add("is-pk-di");
      timer = setTimeout(() => pkHop4.classList.add("is-pk"), 250);
    } else {
      pkHop4.classList.remove("is-pk");
      pkHop4.offsetWidth;
      pkHop4.classList.remove("is-pk-di");
    }
  }
  let c4 = "vlcm.m.man.",
    c5 = () => (game && game.self ? game.self.id | 0 : 0),
    c6 = () => {
      try {
        return window.localStorage;
      } catch {
        return null;
      }
    },
    c7 = 0,
    c8 = () => {
      let cy = c5();
      if (!empty || !cy || cy === c7) {
        return;
      }
      c7 = cy;
      let cz = c6();
      buildThu(!!cz && cz.getItem(b4 + cy) === "1", false);
      let cA = (cz ? cz.getItem(c4 + cy) : null) !== "pk";
      if (cA !== empty.luoi) {
        empty.datLuoi(cA);
      }
      buildBat();
    };
  if (empty) {
    pkHop4.classList.add("is-pk-di", "is-pk");
  }
  nutHinh("mkh-i-nguoi mkh-i-npc", { x: 990, y: 242, w: 50, h: 50, ax: "r" }, () => {
    let main = scene.main;
    if (!main) {
      return;
    }
    let target = null,
      distance = 1 / 0;
    for (let char of scene.chars.values()) {
      if (char.kind !== kind2 || !game.inView(char)) {
        continue;
      }
      let distance2 = Math.hypot(char.px - main.px, char.py - main.py);
      if (distance2 < distance) {
        distance = distance2;
        target = char;
      }
    }
    if (target) {
      game.interact(target);
    }
  });
  function buildBat() {
    iLuoiElement.classList.toggle("is-bat", !!(empty && empty.luoi));
  }
  let ca = (cy) => {
    if (empty) {
      if (empty.luoi !== cy > 0) {
        empty.datLuoi(cy > 0);
      }
      buildBat();
      let cz = c6();
      if (cz && c5()) {
        cz.setItem(c4 + c5(), cy > 0 ? "hd" : "pk");
      }
    }
  };
  iLuoiElement = nutHinh(
    "mkh-i-luoi",
    { ...NUMBERS4, ax: "r" },
    () => empty && ca(empty.luoi ? 0 : 1),
  );
  buildBat();
  pkHop4.addEventListener("m-man-hd", () => empty && !empty.luoi && !flag3 && ca(1));
  let flag3 = false,
    luoi2 = false;
  bus.on("pad:editing", (payload) => {
    flag3 = !!(payload && payload.on);
    if (empty) {
      if (flag3) {
        luoi2 = empty.luoi;
      }
      if (luoi2 && empty.luoi === flag3) {
        empty.datLuoi(!flag3);
        buildBat();
      }
      if (!flag3) {
        luoi2 = false;
      }
    }
  });
  c8();
  bus.on("scene:enter", c8);
  if (empty) {
    empty.dung();
  }
  function menu(cy, neo, cA) {
    if (cy === "action") {
      buildDanh(neo);
    } else {
      if (cy === "potion") {
        let cB = cA | 0,
          store = game.items && game.items.store,
          [first, second] = C[cB] || C[0],
          cF = "padPot" + cB,
          map = new Map();
        if (store && store.slots) {
          for (let slot of store.slots.values()) {
            if (slot && slot.id >= first && slot.id <= second) {
              map.set(slot.id, (map.get(slot.id) || 0) + slot.count);
            }
          }
        }
        let cH = pad.opt(cF),
          list = [];
        for (let [first, second] of map) {
          let cM = store.def(first);
          list.push({
            chu: (cM ? cM.name : first) + "\x20x" + second,
            onBam: () => pad.setOpt(cF, first),
          });
        }
        list.push({ chu: "Tự chọn", onBam: () => pad.setOpt(cF, 0) });
        buildLopThucDon({
          neo: neo,
          w: 260,
          ds: list,
          chon: cH === 0 ? list.length - 1 : [...map.keys()].indexOf(cH),
        });
      }
    }
  }
  function buildDanh(neo) {
    let cz = () => !!scene.target && scene.target.kind === kind && scene.target !== scene.main,
      list = [
        [0, "Tự Đánh", "tu-danh", () => keys.press("KeyZ"), "tt"],
        [0, "Chỉnh Tự Đánh", "chinh-tu-danh", () => emitHudButton("afk-panel")],
        [0, "Trợ Chiến", "tro-chien", () => emitHudButton("trochien")],
        [1, "Song Tu", "song-tu", () => cl(1), "cho"],
        [1, "Trị Thương", "tri-thuong", () => cl(2), "cho"],
        [1, "Tìm Song Tu", "tim-song-tu", () => cm(1)],
        [1, "Tìm Trị Thương", "tim-tri-thuong", () => cm(2)],
        [1, "Tâm Pháp", "tam-phap", () => bus.emit("dazuo:xinfa", { handled: false })],
        [2, "Tin bế quan", "gd-tin-bq", () => tin.moBang("tip"), "so-tip"],
        [2, "Thông báo", "gd-thong-bao", () => tin.moBang("tb"), "so-tb"],
        [2, "Thư", "gd-thu", () => phim("KeyH", "mail")],
        [
          2,
          "Tự Buff",
          "gd-buff",
          () => pad && pad.ctl.buff && pad.ctl.buff.tap && pad.ctl.buff.tap(),
        ],
        [2, "Ẩn Người Chơi", "gd-an-nguoi", () => bamPc(".minimap-players")],
        [2, "Chinh Phục", "gd-lien-server", () => bamPc(".ar-zhengfu")],
        [2, "Thông Tin BOSS", "gd-boss", () => bamPc(".minimap-zhengfu")],
        [2, "Thành Tựu", "gd-thanh-tuu", () => bus.emit("achieve:open")],
        [2, "Cá Nhân", "gd-danh-hieu", () => bus.emit("title:open")],
        [2, "Xem Mục Tiêu", "gd-xem-muc-tieu", xemTin],
        [2, "Bản Đồ", "gd-ban-do", () => phim("KeyM")],
        [2, "Chuyển Kênh", "gd-doi-kenh", () => emitHudButton("line")],
        [2, "Âm Thanh", "gd-am-thanh", () => bamPc(".audio-btn")],
      ],
      frame = buildFrame({ ten: "mhd", z: 72 });
    frame.dataset.stack = "none";
    document.documentElement.classList.add("mhd-mo");
    let cC = (event) => {
        if (event.key === "Escape" || event.code === "Escape") {
          event.preventDefault();
          event.stopImmediatePropagation();
          buildMo();
        }
      },
      buildMo = () => {
        removeEventListener("keydown", cC, true);
        buildTren();
        frame.remove();
        document.documentElement.classList.remove("mhd-mo");
        neo.classList.remove("is-mo");
        ttElement = null;
      };
    addEventListener("keydown", cC, true);
    record3 = { dong: buildMo, co: new Set(X()) };
    let cE = X().filter((item) => item.classList.contains("mhh-hop-moi"));
    cE.forEach((item) => item.classList.add("mhd-tren"));
    let buildTren = () => {
        record3 = null;
        cE.forEach((item) => item.classList.remove("mhd-tren"));
      },
      cheElement = w("div", "mk-che");
    cheElement.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      bangElement.remove();
      neo.classList.remove("is-mo");
      ttElement = null;
      buildTren();
      removeEventListener("keydown", cC, true);
      setTimeout(buildMo, 400);
    });
    let bangElement = w("div", "mhd-bang"),
      muoiElement = w("div", "mhd-muoi");
    bangElement.append(
      w("div", "mk-hop-toi mhd-nen"),
      muoiElement,
      w("div", "mhd-tde", "Hành động"),
    );
    let nut = buildNut({ kieu: "x", w: 38, h: 34, nhan: "Đóng", onBam: buildMo });
    nut.classList.add("mhd-close");
    bangElement.append(nut);
    let list2 = [w("div", "mhd-nhom", "Chiến đấu"), w("div", "mhd-nhom", "Đả toạ")];
    list2[1].append(w("small", "", "· Song Tu / Trị Thương cần chọn một người chơi"));
    let list3 = [w("div", "mhd-luoi"), w("div", "mhd-luoi")];
    list2.push(w("div", "mhd-nhom", "Giao diện"));
    list3.push(w("div", "mhd-luoi is-cuon"));
    list2.forEach((item, index) => x(item, { y: [64, 218, 372][index] }));
    list3.forEach((item, index) => x(item, { y: [98, 252, 406][index] }));
    bangElement.append(list2[0], list3[0], list2[1], list3[1], list2[2], list3[2]);
    let cM = cz();
    for (let [first, second, third, fourth, fifth] of list) {
      let cZ = fifth === "cho" && !cM,
        buff = w("button", "mhd-o mhd-o--" + third + (cZ ? " is-cho" : ""));
      buff.type = "button";
      buff.append(w("span", "mhd-vong"), w("span", "mhd-ten", second));
      if (fifth === "tt") {
        ttElement = w("span", "mhd-tt");
        buff.append(ttElement);
        buildBat2();
      } else {
        if (cZ) {
          buff.append(w("span", "mhd-goi-y", "Chọn người chơi"));
        } else {
          if (fifth === "so-tip" || fifth === "so-tb") {
            let moi = fifth === "so-tip" ? tin.tip.moi : tin.tb.moi;
            if (moi > 0) {
              buff.append(w("span", "mkh-tin-so", moi > 99 ? "99+" : String(moi)));
            }
          }
        }
      }
      buildAn(buff);
      buff.addEventListener("click", () => {
        if (cZ) {
          emitNotice(vt.needPlayer);
          return;
        }
        if (fifth !== "tt") {
          buildMo();
        }
        fourth();
      });
      list3[first].append(buff);
    }
    frame.append(cheElement, bangElement);
    neo.classList.add("is-mo");
    let cN = u(),
      rect = neo.getBoundingClientRect(),
      cP = s(cN, rect.left, rect.top),
      cQ = cP.x + rect.width / cN.k / 2,
      h = VALUE_372 + 154,
      x2 = Math.max(8 - cN.ex, Math.min(1280 + cN.ex - w2 - 8, Math.round(cQ - 162))),
      y = Math.max(8 - cN.ey, Math.min(720 + cN.ey - h - 8, Math.round(cP.y - h - 10)));
    x(bangElement, { x: x2, y: y, w: w2, h: h });
    x(muoiElement, { x: Math.max(20, Math.min(w2 - 48, Math.round(cQ - x2 - 14))) });
    muoiElement.classList.toggle("hidden", y + h > cP.y);
  }
  let ttElement = null,
    record3 = null;
  W((cy) => record3 && cy.some((item) => !record3.co.has(item)) && record3.dong());
  bus.on("auto:state", () => ttElement && buildBat2());
  let buff = w("button", "mkh-nut mkh-tu-danh hidden");
  buff.type = "button";
  buff.append(
    w("span", "mkh-tu-danh-hinh"),
    w("span", "mkh-tu-danh-chu", LABELS4["挂机中"].replace(/[.…]+$/, "")),
    w("span", "mhd-tt is-bat", "Bật"),
  );
  a8(buff, { x: 635, y: 514, w: 170, h: 52, ax: "r" });
  buildAn(buff);
  getBuff(buff, 170, 52, { x: 20 });
  buff.addEventListener("click", () => {
    buff.blur();
    if (game.auto && game.auto.state.isStart) {
      game.auto.stop();
    }
  });
  pkHop.append(buff);
  bus.on("auto:state", (payload) => buff.classList.toggle("hidden", !(payload && payload.on)));
  function buildBat2() {
    let flag = !!(game.auto && game.auto.state && game.auto.state.isStart);
    ttElement.textContent = flag ? "Bật" : "Tắt";
    ttElement.classList.toggle("is-bat", flag);
  }
  function cl(cy) {
    let target = scene.target,
      dazuo = game.dazuo;
    if (!target || target.kind !== kind || target === scene.main) {
      emitNotice(vt.needPlayer);
      return;
    }
    if (dazuo && typeof dazuo.requestPair == "function") {
      dazuo.requestPair(cy, target.id);
    }
  }
  function cm(cy) {
    let panels = game.dazuo && game.dazuo.panels;
    if (panels) {
      panels.search[cy].toggle();
    }
  }
  let buildBdMaintip = () => {
    b8(".task-tracker", list3[0]);
    b8(".tm-hud", list3[1]);
    let cy = b8(".minimap-panel", pkHop7);
    if (cy) {
      let element = cy.querySelector(".minimap-maintip");
      if (element) {
        element.classList.add("mkh-bd-maintip");
        pkHop.append(a8(element, { x: 680, y: 296, w: 180, h: 22, ax: "r" }));
      }
      let element2 = cy.querySelector(".minimap-count");
      if (element2) {
        element2.classList.add("mkh-bd-dem");
        pkHop6.append(element2);
      }
      let element3 = cy.querySelector(".minimap-pos"),
        element4 = cy.querySelector(".minimap-scene-name");
      if (element3 && !element3.dataset.mkh) {
        element3.dataset.mkh = "1";
        let cH = () => {
          let parts = element3.textContent.split(":");
          bdToaDoElement.textContent =
            parts.length === 2
              ? "(" + parts[0].trim() + ",\x20" + parts[1].trim() + ")"
              : element3.textContent;
        };
        new MutationObserver(cH).observe(element3, {
          childList: true,
          characterData: true,
          subtree: true,
        });
        cH();
      }
      if (element4 && !element4.dataset.mkh) {
        element4.dataset.mkh = "1";
        let cI = () => {
          bdTenElement.textContent = element4.textContent.replace(/^\[|\]$/g, "");
        };
        new MutationObserver(cI).observe(element4, {
          childList: true,
          characterData: true,
          subtree: true,
        });
        cI();
      }
      let element5 = cy.querySelector(".net-stat");
      if (element5) {
        infoElement.append(element5);
      }
      let element6 = cy.querySelector(".buff-root");
      if (element6) {
        pkHop8.append(element6);
      }
    }
    let element = a4.querySelector(".hud-events");
    if (element && element.parentNode !== subHangElement) {
      subHangElement.append(element);
    }
    pkHop2.append(
      ...a4.querySelectorAll(
        ".hud-self > :is(.pve-dots, .pve-dots-fire, .af-regulate, .tm-self-leader)",
      ),
    );
    list3[0].prepend(...a4.querySelectorAll(":scope > :is(.ar-hud, .pb-hud)"));
    let neo = b8(".ar-jing", pkHop6);
    if (neo && !neo.classList.contains("mk-cham")) {
      getBuff(neo, 60, 47);
    }
  };
  buildBdMaintip();
  let element3 = a4.querySelector("#ui > .hud") || a4.querySelector(".hud"),
    buildHudOn = () => {
      let cy = !!element3 && !element3.classList.contains("hidden");
      pkHop.classList.toggle("hidden", !cy);
      documentElement.classList.toggle("mk-hud-on", cy);
      if (cy) {
        buildBdMaintip();
        bl();
      }
    };
  if (element3) {
    new MutationObserver(buildHudOn).observe(element3, {
      attributes: true,
      attributeFilter: ["class"],
    });
  }
  bus.on("scene:enter", () => setTimeout(buildHudOn, 0));
  buildHudOn();
  buildChinh(pkHop, ctx);
  return { el: pkHop, luoi: luoi, pkHop: pkHop9, tin: tin };
}
export { buildHud };
