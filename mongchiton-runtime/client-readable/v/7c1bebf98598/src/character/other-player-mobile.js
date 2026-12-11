import { b as c } from "./character-panel-mobile-kit.js";
import {
  a as buildI,
  b as buildT,
  c as buildHinh,
  d as buildDong,
  f as buildKhac,
  g as buildBo,
  h as buildAn,
  i as buildSaoCham,
  j as buildThe,
} from "./character-details-mobile-kit.js";
import {
  A as getWin,
  C as buildBang,
  E as buildMuc,
  F as buildNut,
  p as t,
  q as u,
  t as buildAn2,
  u as getBuff,
} from "../ui-kit/mobile-window.js";
import "./potential-points.js";
import { a as LABELS2, b as D } from "./character-window.js";
import { b as E } from "./other-player-pages.js";
import "./other-attributes.js";
import "./formula-details.js";
import "../ui-kit/cross-server-mask.js";
import "../ui-kit/stat-bar.js";
import "../rendering/avatar-figure.js";
import "../rendering/avatar-parts.js";
import "./attribute-details.js";
import "../rendering/canvas-image.js";
import "../guild/guild-art.js";
import { a as LABELS3 } from "../ui-kit/shared-labels.js";
import "../ui-kit/dom-helpers.js";
import "../ui-kit/text-format.js";
import "../ui-kit/title-tooltip.js";
import "../core/hotkeys-and-open-events.js";
import "../core/core-packets.js";
import "../ui-kit/tooltip-placement.js";
import "../ui-kit/art-loader.js";
import "../ui-kit/alert-dialog.js";
import { i as L } from "../ui-kit/window-placement.js";
import { d as M } from "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import "../core/environment.js";
import "../core/resource-decryption.js";
import "../rendering/swf-frame-reader.js";
import "../core/export-namespace.js";
var LABELS = {
    ".wp-tabs\x20>\x20button": ".lk-tabs > .lk-tab",
    ".cp-menu\x20>\x20.cp-menu-btn": ".cp-menu:not(.hidden) > .cp-menu-btn",
  },
  ht = [
    { keys: ["mount"], nap: () => import("../mounts/mounts-mobile.js") },
    { keys: ["meridian"], nap: () => import("../martial-arts/meridian-mobile.js") },
    { keys: ["lianti"], nap: () => import("../martial-arts/training-mobile.js") },
    { keys: ["jingjie"], nap: () => import("../martial-arts/realm-mobile.js") },
    { keys: ["dantian"], nap: () => import("../martial-arts/dantian-mobile.js") },
    { keys: ["dugu", "dck", "gl18"], nap: () => import("../martial-arts/kungfu-mobile.js") },
    { keys: ["anqi", "bow", "xiao"], nap: () => import("../equipment/weapon-systems-mobile.js") },
    { keys: ["chienhon"], nap: () => import("../mounts/war-soul-mobile.js") },
  ];
function rt(tabs, P, V) {
  let X = tabs[P].bind(tabs);
  tabs[P] = (...a0) => {
    let a1 = X(...a0);
    V(...a0);
    return a1;
  };
}
function nt(N, win) {
  let root = win.root,
    X = root.querySelectorAll.bind(root),
    a0 = root.querySelector.bind(root);
  root.querySelectorAll = (a4) => X(LABELS[a4] || a4);
  root.querySelector = (a4) => a0(LABELS[a4] || a4);
  let record = {
      win: win,
      panel: {
        root: root,
        get visible() {
          return win.visible;
        },
        close: () => win.close(),
      },
      view(a4) {
        let a5 = E().find((item) => item.key === a4);
        return a5 ? win.tabs.view(a5) : null;
      },
    },
    set = new Set(ht),
    a3 = () => {
      for (let a4 of [...set]) {
        if (a4.keys.every((key) => E().some((item) => item.key === key))) {
          set.delete(a4);
          a4.nap()
            .then((result) => result.dungXem(N, record))
            .catch((error) => M(error, { where: "m:xem-the:" + a4.keys.join(",") }));
        }
      }
    };
  rt(win.tabs, "sync", a3);
  a3();
  return record;
}
var LEVEL_120 = 120;
function buildXem(N) {
  let record = {};
  N.bus.emit("look:m-noi", record);
  let win = record.win;
  if (!win) {
    return;
  }
  N.addStyle("css/m/thuoc-tinh.css");
  let act = win.act,
    win2 = getWin({
      tieuDe: LABELS3["人物属性"],
      x: 86,
      y: 51,
      w: 1108,
      h: 625,
      tieuDeW: 385,
      ten: "mnv-xem",
      onDong: () => win.close(),
    });
  buildBang({ x: 96, y: 132, w: 1088, h: 534, vao: win2.el });
  let { hinhNv, trangBi } = buildHinh(win2.el);
  hinhNv.append(win.flag.node, win.figure.node);
  for (let [first, second] of win.slotViews) {
    second.root.dataset.slot = String(first);
    trangBi.append(second.root.parentNode === win.page ? second.root : second.root.parentNode);
  }
  let the = buildThe(
      win2.el,
      () => [...win.root.querySelectorAll(".cp-menu:not(.lk-menu) > .cp-menu-btn")],
      () => [...win.root.querySelectorAll(".lk-tabs > .lk-tab")],
      (av) => av && av.click(),
    ),
    xaElement = buildT(win2.el, "", "mnv-xa", 104, 362, 180, 120),
    a8 = (av) =>
      av.length === 4
        ? "Offline · lần cuối " + av[2] + "\x20" + av[3].slice(0, 5)
        : av.join("\x20"),
    a9 = () =>
      u(xaElement, {
        y: Math.min(
          636,
          142 + the.buoc * win2.el.querySelectorAll(".mnv-the > .mk-the--trai").length + 4,
        ),
      });
  buildI(win2.el, "ten", 699, 149, 466, 46);
  let xanhElement = buildT(win2.el, "", "mnv-xanh", 712, 158.5, 360, 27),
    phaiElement = buildT(win2.el, "", "mnv-phai", 1012, 158, 138, 27);
  buildMuc({ chu: "Thông tin", x: 702, y: 197, w: 225, vao: win2.el });
  buildMuc({ chu: "Chỉ số", x: 937, y: 197, w: 225, vao: win2.el });
  let dong = buildDong(win2.el, 702, [
      { nhan: "Phái" },
      { nhan: LABELS3["帮派"], kieu: "nhat" },
      { nhan: LABELS3["配偶"], kieu: "nhat" },
      { nhan: "Thành tựu", kieu: "so" },
      { nhan: LABELS3["当前经验"], kieu: "thanh" },
      { nhan: LABELS3["需要真气"], kieu: "thanh" },
    ]),
    dong2 = buildDong(win2.el, 937, [
      { nhan: LABELS3["攻　　击"], kieu: "so" },
      { nhan: LABELS3["防　　御"], kieu: "so" },
      { nhan: LABELS3["暴　　击"], kieu: "so" },
      { nhan: LABELS3["闪　　避"], kieu: "so" },
      { nhan: LABELS3["攻击速度"], kieu: "xanh" },
      { nhan: LABELS3["移动速度"], kieu: "xanh" },
      { nhan: "Sinh lực", kieu: "so" },
      { nhan: "Nội lực", kieu: "so" },
      { nhan: "Thể lực", kieu: "so" },
    ]);
  buildMuc({ chu: "Thuộc tính", x: 702, y: 456, w: 460, vao: win2.el });
  let ae = [...win.root.querySelectorAll(".lk-progress-title .lan-line")].map((item) =>
      (item.textContent || "").replace(/[:：]\s*$/, "").trim(),
    ),
    dong3 = buildDong(
      win2.el,
      702,
      ["Võ học", "Kinh mạch", "Thành tựu"].map((item, index) => ({
        nhan: ae[index] || item,
        kieu: "thanh",
      })),
      { y: 488, h: 108, dongCao: 36, thanhX: 105 },
    ),
    elements = win2.el.querySelectorAll(".mnv-dong"),
    element = elements[elements.length - 1];
  if (element) {
    element.dataset.vlTap = "1";
    element.style.cursor = "pointer";
    element.addEventListener("click", () => act.onAchieve());
  }
  let ai = (av) => {
    let element = win.root.querySelector("." + av);
    return element ? (element.textContent || "").trim() : "";
  };
  buildNut({
    kieu: "nho",
    chu: ai("lk-btn-chat"),
    x: 937,
    y: 488,
    w: 109,
    h: 49,
    khe: { x: 8, y: 10 },
    onBam: () => act.onChat(),
    vao: win2.el,
  });
  buildNut({
    kieu: "nho",
    chu: ai("lk-btn-trade"),
    x: 1054,
    y: 488,
    w: 108,
    h: 49,
    khe: { x: 8, y: 10 },
    onBam: () => act.onTrade(),
    vao: win2.el,
  });
  buildNut({
    kieu: "nho",
    chu: ai("lk-btn-friend"),
    x: 937,
    y: 547,
    w: 109,
    h: 49,
    khe: { x: 8, y: 10 },
    onBam: () => act.onFriend(),
    vao: win2.el,
  });
  buildNut({
    kieu: "nho",
    chu: ai("lk-btn-team"),
    x: 1054,
    y: 547,
    w: 108,
    h: 49,
    khe: { x: 8, y: 10 },
    onBam: () => act.onTeam(),
    vao: win2.el,
  });
  let buildNutAnh = (av, x, ax, ay) => {
    let az = buildAn2(getBuff(t("button", "mnv-nut-anh mnv-nut-" + av), 45, 39, { x: 20, y: 24 }));
    az.type = "button";
    az.setAttribute("aria-label", ay);
    u(az, { x: x, y: 607, w: 45, h: 39 });
    az.addEventListener("click", ax);
    win2.them(az);
  };
  buildNutAnh("thich", 760, () => act.onLike(), ai("lk-btn-like"));
  buildNutAnh("ghet", 825, () => act.onDislike(), ai("lk-btn-dislike"));
  let list = [0, 0, 0, 0, 0, 0, 0, 0];
  buildAn(win.detail);
  let khac = buildKhac({
      onDetail: () => {
        khac.an();
        win.detail.toggle();
      },
    }),
    am = () => khac.dat(list, win.other.resistTotals, win.other.prestigeValue);
  buildNut({
    kieu: "nho-vang",
    chu: "Chi tiết",
    x: 1022,
    y: 606,
    w: 140,
    khe: { y: 10 },
    vao: win2.el,
    onBam: () => {
      am();
      khac.hien();
    },
  }).classList.add("mnv-nut-khac");
  let an = buildBo(),
    saoCham = buildSaoCham(win2.el, () => an.hien(win.star.counts));
  function buildVang() {
    let info = win.info;
    if (!info) {
      xanhElement.textContent = "";
      return;
    }
    xanhElement.textContent = info.name;
    phaiElement.textContent = "";
    phaiElement.append(t("span", "mnv-vang", "Cấp: "), t("span", "mnv-xanh", String(info.level)));
    dong[0].datChu(LABELS3[LABELS2[info.party]] || "", "chu");
    dong[1].datChu(info.guild);
    dong[2].datChu(info.spouse);
    dong[3].datChu(String(info.achieve));
    if (info.level === LEVEL_120) {
      dong[4].thanh.datGiaTri(1, 1);
    } else {
      dong[4].thanh.datGiaTri(info.exp, info.expNeed);
    }
    dong[5].thanh.datGiaTri(info.qi, info.qiMax);
    [info.atk, info.def, info.crit, info.dodge, info.attackSpeed, info.moveSpeed].forEach(
      (item, index) => dong2[index].datChu(D(item)),
    );
    dong2[6].datChu(Math.floor(info.hp) + "/" + Math.floor(info.maxHp));
    dong2[7].datChu(Math.floor(info.mp) + "/" + Math.floor(info.mpMax));
    dong2[8].datChu(Math.floor(info.pp) + "/" + Math.floor(info.ppMax));
    dong3[0].thanh.datGiaTri(info.kungfu, info.kungfuMax);
    dong3[1].thanh.datGiaTri(info.meridian, info.meridianMax);
    dong3[2].thanh.datGiaTri(info.achieve, info.achieveMax);
    xaElement.textContent = win.awayNote.classList.contains("hidden")
      ? ""
      : a8([...win.awayNote.children].map((item) => item.textContent));
    a9();
    saoCham.dat(win.star.counts);
    if (khac.mo) {
      am();
    }
  }
  c(win, "render", buildVang);
  c(win.tabs, "setInfo", () => win2.mo && (the.dung(), a9()));
  c(win, "clear", buildVang);
  c(win.other, "setFight", (av) => {
    list = Array.isArray(av) ? av.slice() : list;
    if (khac.mo) {
      am();
    }
  });
  let aq = () =>
    !win.page.classList.contains("hidden") && win.tabs.tab === "char" && !win.tabs.active;
  function buildAn3() {
    let av = win.visible && aq();
    win.root.classList.toggle("mnv-an", av);
    if (av && !win2.mo) {
      the.dung();
      win2.hien();
      buildVang();
    } else {
      if (!av && win2.mo) {
        win2.an();
        khac.an();
        an.an();
        if (win.visible) {
          L(win.root);
        }
      }
    }
  }
  new MutationObserver(buildAn3).observe(win.root, {
    attributes: true,
    attributeFilter: ["class"],
    subtree: true,
  });
  c(win, "open", buildAn3);
  buildAn3();
  nt(N, win);
}
export { buildXem as dung };
