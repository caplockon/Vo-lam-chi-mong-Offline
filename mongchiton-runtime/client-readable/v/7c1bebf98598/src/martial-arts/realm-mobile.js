import {
  a as buildI,
  b as buildT,
  c as buildDown,
  d as g,
  f as buildVua,
} from "./meridian-mobile-kit.js";
import {
  A as getWin,
  B as getThe,
  C as buildBang,
  F as buildNut,
  M as buildLopChuGiai,
  O as p,
  T as buildThanh,
  ba as getHead,
  p as t,
  q as u,
  t as buildAn,
  u as getBuff,
  z as buildFrame,
} from "../ui-kit/mobile-window.js";
import { b as y } from "./realm-window.js";
import "./meridian-packets.js";
import { D as B, a as LABELS } from "./progress-labels.js";
import "../settings/canvas-window.js";
import { g as buildImg, q as getSrc } from "../ui-kit/drawer-controls.js";
import { a as LABELS2, c as H, d as K, e as L } from "../ui-kit/text-format.js";
import { d as M } from "../ui-kit/item-tooltip-bindings.js";
import "../ui-kit/art-button.js";
import "../ui-kit/ui-scale.js";
import "../ui-kit/title-tooltip.js";
import "../hud/hud-frame.js";
import "../core/data-fetch.js";
import "../core/hotkeys-and-open-events.js";
import "../core/core-packets.js";
import "../ui-kit/tooltip-placement.js";
import "../ui-kit/art-loader.js";
import "../login/character-creation.js";
import "../character/avatar-head-url.js";
import "../ui-kit/touch-mode.js";
import "../ui-kit/alert-dialog.js";
import { i as N } from "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
var NUMBERS = { x: 318, y: 156, he: 0.85 },
  NUMBERS2 = { x: 560, y: 160, w: 251, h: 296 };
function rt(slabElement, lines) {
  slabElement.replaceChildren();
  for (let line of lines) {
    let a1 = t("div");
    for (let a2 of line) {
      let a3 = t("span", "", a2.t);
      a3.style.color = a2.c;
      a1.append(a3);
    }
    slabElement.append(a1);
  }
}
function emitAttrMNoi(O) {
  let record = {};
  O.bus.emit("attr:m-noi", record);
  let record2 = {};
  O.bus.emit("meridian:m-noi", record2);
  if (!record.panel || !record2.jingjie) {
    return;
  }
  O.addStyle("css/m/kinh-mach.css");
  O.addStyle("css/m/canh-gioi.css");
  let { jingjie, cx: a2 } = record2,
    cgPa = buildCgPa(jingjie, a2);
  buildCg(record.panel, jingjie, a2, cgPa);
}
function Tt(O, S) {
  let a0 = S.view("jingjie");
  return a0
    ? (O.addStyle("css/m/kinh-mach.css"),
      O.addStyle("css/m/canh-gioi.css"),
      buildCg(S.panel, a0.m.page, a0.m.cx, { dongNeuMo() {} }),
      true)
    : false;
}
function buildCg(panel, page, a2, cgPa) {
  let win = getWin({
    tieuDe: "Thuộc tính",
    x: 86,
    y: 51,
    w: 1108,
    h: 625,
    tieuDeW: 385,
    ten: "mkm-cg",
    onDong: () => panel.close(),
  });
  buildBang({ x: 94, y: 132, w: 1088, h: 534, vao: win.el });
  buildI(win.el, "rl-nen", 291, 143.5, 880, 451);
  let vao = u(t("div", "mkm-the"), { x: 0, y: 0, w: 0, h: 0 });
  win.el.append(vao);
  let the = null,
    querySelectorAll = [],
    buildDown2 = () => {
      vao.textContent = "";
      querySelectorAll = [...panel.root.querySelectorAll(".cp-menu > .cp-menu-btn")].filter(
        (item) => !item.classList.contains("hidden"),
      );
      let querySelectorAll2 = [...panel.root.querySelectorAll(".wp-tabs > button")].filter(
          (item) => !item.classList.contains("hidden"),
        ),
        an = (ap) => (ap.textContent || "").trim();
      the = getThe({
        ds: querySelectorAll.map(an),
        x: 104,
        y: 142,
        kieu: "trai",
        vao: vao,
        onChon: (ap) => querySelectorAll[ap] && querySelectorAll[ap].click(),
      });
      let the2 = getThe({
        ds: querySelectorAll2.map(an),
        x: querySelectorAll2.length > 2 ? 369 : 459.5,
        y: 84,
        kieu: "ngang",
        vao: vao,
        onChon: (ap) => {
          querySelectorAll2[ap].click();
          the2.datChon(0);
        },
      });
      the2.datChon(
        Math.max(
          0,
          querySelectorAll2.findIndex((item) => item.classList.contains("is-down")),
        ),
      );
    },
    cgCotElement = u(t("div", "mkm-cg-cot"), { x: NUMBERS.x, y: NUMBERS.y, w: 184, h: 365 });
  cgCotElement.style.transform = "scale(" + NUMBERS.he + ")";
  cgCotElement.append(buildImg("ui.char.jingjie.bg1", 0, 0), page.btns);
  page.btns.style.left = "-1px";
  page.btns.style.top = "-2px";
  win.el.append(cgCotElement);
  let cgHinhElement = u(t("img", "mkm-cg-hinh"), NUMBERS2);
  cgHinhElement.alt = "";
  cgHinhElement.draggable = false;
  win.el.append(cgHinhElement);
  buildT(win.el, LABELS["本境界获得属性提升："].trim(), "mkm-xanh mkm-cg-nhan", 902, 155, 262, 27);
  let list = [];
  for (let index = 0; index < 8; index++) {
    list.push({
      nhan: buildT(win.el, "", "mkm-ngoc mkm-cg-nhan", 902, 187 + 32 * index, 150, 27),
      so: buildT(win.el, "", "mkm-cg-so", 1052, 187 + 32 * index, 112, 27),
    });
  }
  let neo = buildT(
    win.el,
    LABELS["境界-位列仙班已激活"].trim(),
    "mkm-do-nhat mkm-cg-nhan mkm-bam",
    902,
    443,
    262,
    27,
  );
  p(neo, (xuyen) =>
    buildLopChuGiai({
      neo: neo,
      xuyen: xuyen,
      w: 360,
      dong: [
        { chu: LABELS["境界-位列仙班已激活"].trim(), mau: LABELS2.WHITE },
        { chu: B.weilieGain, kieu: "mo-ta" },
      ],
    }),
  );
  buildT(win.el, "Cảnh giới", "mkm-ngoc", 307, 490, 90, 27);
  let nhan = buildT(win.el, "", "mkm-xanh mkm-o", 392, 490, 180, 27);
  buildT(win.el, "Trạng thái", "mkm-ngoc", 308, 547, 90, 27);
  let nhan2 = buildT(win.el, "", "mkm-o", 392, 547, 180, 27);
  buildT(win.el, "Mô tả", "mkm-ngoc", 577, 489, 60, 27);
  let slabElement = buildT(win.el, "", "mkm-slab mkm-trang mkm-mo-ta", 647, 477, 503, 100),
    cgTip = buildCgTip(),
    nut = buildNut({
      kieu: "nho",
      chu: LABELS["境界说明"],
      x: 318,
      y: 608,
      onBam: () => cgTip.hien(),
      vao: win.el,
    }),
    nut2 = buildNut({
      kieu: "to",
      chu: LABELS["开始领悟"],
      x: 631,
      y: 596,
      onBam: () => page.actBtn.click(),
      vao: win.el,
    });
  function panelSau() {
    let cfg = page.cfg,
      ao = page.st;
    if (!cfg || !ao) {
      return;
    }
    let ap = page.viewLevel(),
      level = cfg.levels[ap - 1];
    if (!level) {
      return;
    }
    if (page.btns.parentNode !== cgCotElement) {
      cgCotElement.append(page.btns);
    }
    for (let levelBtn of page.levelBtns) {
      levelBtn.classList.toggle("is-down", Number(levelBtn.dataset.level) === ap);
    }
    cgHinhElement.src = page.picture.src;
    let list2 = [
      [LABELS["攻击："], "+" + level.atk],
      [LABELS["防御："], "+" + level.def],
      [LABELS["生命："], "+" + level.hp],
      [LABELS["内力："], "+" + level.mp],
      [LABELS["体力："], "+" + level.sp],
      ...[
        [LABELS["门派绝学："], level.attPhai],
        [LABELS["江湖绝学："], level.attGiangHo],
        [LABELS["其他绝学："], level.attOther],
      ]
        .filter(([, second]) => second !== 0)
        .map(([first, second]) => [first, "+" + second + "\x20" + LABELS["层"]]),
    ];
    list.forEach((item, index) => {
      let az = list2[index];
      item.nhan.textContent = az ? az[0].trim().replace(/:$/, "") : "";
      item.so.textContent = az ? az[1] : "";
      buildVua(item.nhan);
    });
    neo.classList.toggle("hidden", !ao.weilie);
    let lines = L(page.levelTip(ap - 1)).lines,
      au = lines[0] && lines[0][lines[0].length - 1];
    nhan.textContent = au ? "[" + au.t + "]" : "";
    buildVua(nhan);
    let av = lines[1] && lines[1][lines[1].length - 1];
    nhan2.textContent = av ? "[" + av.t + "]" : "";
    nhan2.style.color = av ? av.c : "";
    buildVua(nhan2);
    rt(slabElement, lines.slice(2));
    nut2.datChu(page.actBtn.textContent);
    nut2.datTat(page.actBtn.disabled);
    nut2.classList.toggle("hidden", !!a2.readOnly);
  }
  let ak = () => panel.visible && !page.root.classList.contains("hidden") && buildDown(panel);
  function buildAnCg() {
    let an = ak();
    panel.root.classList.toggle("mkm-an-cg", an);
    if (an) {
      if (!win.mo) {
        buildDown2();
        win.hien();
      }
      let index = querySelectorAll.findIndex((item) => item.classList.contains("is-down"));
      the.datChon(Math.max(0, index));
      panelSau();
    } else {
      if (win.mo) {
        win.an();
        cgPa.dongNeuMo();
        cgTip.an();
        if (panel.visible) {
          N(panel.root);
        }
      }
    }
  }
  g(page, "render", panelSau);
  new MutationObserver(buildAnCg).observe(panel.root, {
    attributes: true,
    attributeFilter: ["class"],
    subtree: true,
  });
  buildAnCg();
}
function buildCgPa(jingjie, a0) {
  let drawer = jingjie.drawer,
    vao = buildFrame({ ten: "mkm-cg-pa", an: true });
  vao.append(t("div", "mk-che mkm-toi"));
  buildI(vao, "pa-nen", 428.25, 65, 461.5, 350);
  buildI(vao, "pa-tieu", 525, 41, 268, 60);
  buildI(vao, "pa-chu", 580.75, 48, 156.5, 41);
  let vao2 = u(t("div", "mkm-abs"), { x: 43, y: -107, w: 0, h: 0 });
  vao.append(vao2);
  let closeElement = buildAn(getBuff(t("button", "mk-close mkm-xh-dong"), 80, 80));
  closeElement.type = "button";
  closeElement.setAttribute("aria-label", "Đóng");
  u(closeElement, { x: 854, y: 35 });
  closeElement.addEventListener("click", () => {
    let element = drawer.root.querySelector('.mr-ibtn[aria-label="Đóng"]');
    if (element) {
      element.click();
    }
  });
  vao.append(closeElement);
  let nhan = buildT(vao2, "", "mkm-cam mkm-giua", 405, 233, 100, 27),
    head = getHead({ x: 425, y: 260, vao: vao2 }),
    id = 0;
  M(head.el, () => (id ? { id: id } : null));
  buildT(vao2, "Cần", "mkm-ngoc", 521, 235, 105, 27);
  let nhan2 = buildT(vao2, "", "mkm-xanh mkm-o", 641, 235, 172, 27);
  buildT(vao2, "Tỷ lệ thành công", "mkm-ngoc mkm-nhan-pa", 521, 275, 120, 27);
  let vangElement = buildT(vao2, "", "mkm-vang mkm-so", 641, 275, 172, 27);
  buildT(vao2, LABELS["突破祝福值："].trim().replace(/:$/, ""), "mkm-ngoc", 521, 313, 105, 27);
  let thanh = buildThanh({ x: 632, y: 323, w: 181, h: 8, chu: "so", vao: vao2 }),
    absElement = u(t("div", "mkm-abs mkm-slab mkm-loi"), { x: 425, y: 341, w: 368, h: 57 });
  vao2.append(absElement);
  for (let line of L(
    H(K(LABELS["JingJieTuPoCanvas#突破失败将会增加一定幅度的祝福值祝福值越高则下次突破成功几率"]), [
      LABELS2.RED,
    ]),
  ).lines) {
    let loiDongElement = t("div", "mkm-loi-dong");
    loiDongElement.append(t("span", "", line.map((item) => item.t).join("")));
    absElement.append(loiDongElement);
  }
  let nut = buildNut({
      kieu: "to",
      chu: LABELS["开始突破"],
      x: 411,
      y: 425,
      onBam: () => drawer.startBtn.click(),
      vao: vao2,
    }),
    nut2 = buildNut({
      kieu: "to",
      chu: LABELS["自动突破"],
      x: 621,
      y: 425,
      onBam: () => drawer.autoBtn.click(),
      vao: vao2,
    });
  function panelSau() {
    let cfg = jingjie.cfg,
      aj = jingjie.st;
    if (
      !(jingjie.root && !jingjie.root.classList.contains("hidden") && drawer.visible) ||
      !cfg ||
      !aj
    ) {
      vao.classList.add("hidden");
      return;
    }
    let level = cfg.levels[aj.level];
    if (!level) {
      return;
    }
    let item = jingjie.itemOf(level.itemId),
      textContent = item ? item.name : "",
      count = jingjie.countOf(level.itemId),
      ao = count < 0 || count >= level.itemCount;
    nhan.textContent = textContent;
    buildVua(nhan);
    id = level.itemId;
    head.datDo({ hinh: item ? getSrc(item.icon) : "", so: count >= 0 ? count : "", tat: !ao });
    nhan2.textContent = "[" + textContent + "] x " + level.itemCount;
    nhan2.classList.toggle("mkm-do", !ao);
    buildVua(nhan2);
    vangElement.textContent = level.prob / 100 + "%";
    thanh.datGiaTri(aj.zhufu, level.zhufuMax);
    for (let nhan of absElement.children) {
      buildVua(nhan);
    }
    nut.datTat(drawer.startBtn.disabled);
    nut2.datChu(drawer.autoBtn.textContent);
    nut2.datTat(drawer.autoBtn.disabled);
    let ap = vao.classList.contains("hidden");
    vao.classList.remove("hidden");
    if (ap) {
      N(vao);
    }
  }
  g(jingjie, "renderDrawer", panelSau);
  new MutationObserver(panelSau).observe(drawer.root, {
    attributes: true,
    subtree: true,
    childList: true,
    characterData: true,
  });
  new MutationObserver(panelSau).observe(jingjie.root, {
    attributes: true,
    attributeFilter: ["class"],
  });
  let af = a0.bag ? a0.bag() : null;
  if (af && af.onChange) {
    af.onChange((ai) => ai === "bag" && panelSau());
  }
  return {
    dongNeuMo: () => {
      if (drawer.visible) {
        drawer.close();
        jingjie.render();
      }
    },
  };
}
function buildCgTip() {
  let vao = buildFrame({ ten: "mkm-cg-tip", an: true });
  vao.append(t("div", "mk-che mkm-toi"));
  buildI(vao, "tip-nen", 343.25, 66, 593.5, 624.5);
  let closeElement = buildAn(getBuff(t("button", "mk-close mkm-xh-dong"), 80, 80));
  closeElement.type = "button";
  closeElement.setAttribute("aria-label", "Đóng");
  u(closeElement, { x: 893, y: 15 });
  closeElement.addEventListener("click", () => record.an());
  vao.append(closeElement);
  buildT(vao, LABELS["境界说明"], "mkm-slab mkm-trang mkm-giua mkm-tip-tieu", 384, 102, 511, 25);
  let slabElement = buildT(vao, "", "mkm-slab mkm-cg-gt", 384, 140, 511, 470);
  rt(slabElement, L(y()).lines);
  buildNut({
    kieu: "nho",
    chu: LABELS["关闭"],
    x: 575,
    y: 618,
    onBam: () => record.an(),
    vao: vao,
  });
  let record = {
    hien() {
      vao.classList.remove("hidden");
      N(vao);
    },
    an() {
      vao.classList.add("hidden");
    },
  };
  return record;
}
export { emitAttrMNoi as dung, Tt as dungXem };
