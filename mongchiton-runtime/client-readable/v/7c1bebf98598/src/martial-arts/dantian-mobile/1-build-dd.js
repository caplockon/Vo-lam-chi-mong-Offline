import {
  a as buildI,
  b as buildT,
  c as buildDown,
  d as g,
  f as buildVua,
} from "../meridian-mobile-kit.js";
import { a as buildTa } from "../../character/skill-panel-mobile-kit.js";
import "../../hud/mobile-hud-layout.js";
import "../../activities/activity-mobile-kit.js";
import {
  A as getWin,
  B as getThe,
  C as buildBang,
  F as buildNut,
  M as buildLopChuGiai,
  O as p,
  T as buildThanh,
  ba as getHead,
  ea as getArea,
  p as u,
  q as v,
  t as buildAn,
  u as getBuff,
  z as buildFrame,
} from "../../ui-kit/mobile-window.js";
import "../../social/team-formations.js";
import { A as LABELS2, B as D, C as LABELS3, a as LABELS4 } from "../progress-labels.js";
import { b as I, q as getSrc } from "../../ui-kit/drawer-controls.js";
import "../../character/skill-tree.js";
import "../../hud/skill-pad.js";
import "../../ui-kit/cross-server-mask.js";
import "../../ui-kit/stat-bar.js";
import "../../rendering/walk-grid.js";
import "../../activities/activity-readers.js";
import "../../activities/activity-packets.js";
import "../../rewards/welfare-art.js";
import "../../ui-kit/dom-helpers.js";
import { a as LABELS5, c as N } from "../../ui-kit/text-format.js";
import { d as O } from "../../ui-kit/item-tooltip-bindings.js";
import "../../ui-kit/art-button.js";
import "../../ui-kit/ui-scale.js";
import "../../ui-kit/title-tooltip.js";
import "../../core/hotkeys-and-open-events.js";
import "../../core/core-packets.js";
import "../../ui-kit/tooltip-placement.js";
import { w as getPanelSau } from "../../ui-kit/art-loader.js";
import "../../ui-kit/alert-dialog.js";
import { i as T } from "../../ui-kit/window-placement.js";
import "../../ui-kit/art-cache.js";
import "../../core/browser-support.js";
import "../../core/event-bus.js";
import "../../core/environment.js";
import "../../core/resource-decryption.js";
import "../../core/export-namespace.js";
import { buildDv } from "./2-build-dv.js";
var RGB_255_186_47 = "rgb(255, 186, 47)";
var vt = [
  ["攻击", "atk"],
  ["防御", "def"],
  ["暴击", "crit"],
  ["闪避", "dodge"],
  ["生命上限", "hp"],
];
var it = [
  ["school", "schoolSkills", "门派武学包含："],
  ["gangster", "gangsterSkills", "江湖绝学包含："],
  ["others", "otherSkills", "其他绝学包含："],
];
var VALUE_74_3 = 74.3;
var mt = () => null;
function buildTa2(neo, skill, a0, xuyen) {
  let a2 = mt(),
    a3 =
      a2 && a2.tipModel
        ? a2.tipModel({ id: skill.id, isDanTian: 1, level: 1, isLearn: a0 ? 1 : 0 })
        : null;
  return a3
    ? buildTa(neo, a3, xuyen)
    : buildLopChuGiai({
        neo: neo,
        w: 400,
        dong: [
          { chu: skill.name, mau: RGB_255_186_47 },
          { chu: skill.desc, kieu: "mo-ta" },
        ],
        xuyen: xuyen,
      });
}
function buildTa3(neo) {
  let dong = [],
    record = null;
  for (let a1 of I(N(D, [LABELS5.GREEN, LABELS5.ORANGE, LABELS5.PURPLE]), LABELS5.WHITE)) {
    if (a1.text === "\x0a") {
      record = null;
    } else {
      if (a1.text.trim()) {
        if (!record) {
          record = { chu: "", kieu: "mo-ta", mau: a1.color };
          dong.push(record);
        }
        record.chu += a1.text;
      }
    }
  }
  buildLopChuGiai({ neo: neo, w: 400, dong: dong });
}
var bt = (third) =>
  String(LABELS4[third] || "")
    .replace(/<[^>]*>/g, "")
    .trim();
function emitAttrMNoi(U) {
  let record = {};
  U.bus.emit("attr:m-noi", record);
  let record2 = {};
  U.bus.emit("meridian:m-noi", record2);
  if (!record.panel || !record2.dantian) {
    return;
  }
  U.addStyle("css/m/kinh-mach.css");
  mt = () => U.game.skillBar || null;
  let { dantian, wuxuedan, cx: a3 } = record2,
    ddPa = buildDdPa(dantian, a3),
    ddHoi = buildDdHoi(dantian, ddPa);
  buildDv(wuxuedan, a3);
  buildDd(record.panel, dantian, a3, ddPa, ddHoi);
}
function Rt(U, V) {
  let a0 = V.view("dantian");
  return a0
    ? (U.addStyle("css/m/kinh-mach.css"),
      (mt = () => U.game.skillBar || null),
      buildDd(V.panel, a0.m.page, a0.m.cx, { dongNeuMo() {} }, { dong() {} }),
      true)
    : false;
}
function buildDd(panel, page, a1, ddPa, ddHoi) {
  let win = getWin({
    tieuDe: "Thuộc tính",
    x: 86,
    y: 51,
    w: 1108,
    h: 625,
    tieuDeW: 385,
    ten: "mkm-dd",
    onDong: () => panel.close(),
  });
  buildBang({ x: 94, y: 132, w: 1088, h: 534, vao: win.el });
  buildI(win.el, "dd-nen", 291, 141, 880, 516);
  let vao = v(u("div", "mkm-the"), { x: 0, y: 0, w: 0, h: 0 });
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
        as = (av) => (av.textContent || "").trim();
      the = getThe({
        ds: querySelectorAll.map(as),
        x: 104,
        y: 142,
        kieu: "trai",
        vao: vao,
        onChon: (av) => querySelectorAll[av] && querySelectorAll[av].click(),
      });
      let the2 = getThe({
        ds: querySelectorAll2.map(as),
        x: querySelectorAll2.length > 2 ? 369 : 459.5,
        y: 84,
        kieu: "ngang",
        vao: vao,
        onChon: (av) => {
          querySelectorAll2[av].click();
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
    ddPhimElement = v(u("div", "mkm-dd-phim mkm-bam"), { x: 306, y: 156, w: 359, h: 359 });
  page.movie.style.left = "0px";
  page.movie.style.top = "7px";
  page.movie.style.transformOrigin = "0 0";
  page.movie.style.transform = "scale(1.67)";
  page.closed.style.left = "0px";
  page.closed.style.top = "150px";
  page.closed.style.width = "359px";
  let aa = (img, as, au, av) => {
    img.style.left = as + "px";
    img.style.top = au + "px";
    img.style.transformOrigin = "0 0";
    img.style.transform = "scale(" + av + ")";
  };
  aa(page.qiRight.img, 73 * 1.67, 7 + 34 * 1.67, 1.67);
  aa(page.qiRightWife.img, 47 * 1.67, 7 + 75 * 1.67, 1.67);
  ddPhimElement.append(page.movie, page.qiRight.img, page.qiRightWife.img, page.closed);
  win.el.append(ddPhimElement);
  let ddKhiElement = v(u("div", "mkm-dd-khi mkm-bam"), { x: 740, y: 162, w: 100, h: 70 });
  aa(page.qiLeftWife.img, 42 * 0.7, 0, 0.7);
  aa(page.qiLeftBox, 0, 0, 0.7);
  ddKhiElement.append(page.qiLeftWife.img, page.qiLeftBox);
  win.el.append(ddKhiElement);
  let ngocElement = buildT(win.el, "Luồng Khí", "mkm-ngoc mkm-giua mkm-bam", 700, 145, 180, 27);
  ngocElement.dataset.vlTap = "1";
  ddPhimElement.dataset.vlTap = "1";
  ddKhiElement.dataset.vlTap = "1";
  for (let neo of [ngocElement, ddPhimElement, ddKhiElement]) {
    neo.addEventListener("click", () => buildTa3(neo));
    neo.addEventListener("contextmenu", (event) => {
      event.preventDefault();
      buildTa3(neo);
    });
  }
  buildT(win.el, LABELS3.attr.replace(/[:\s]+$/, ""), "mkm-ngoc mkm-giua", 690, 229, 200, 27);
  let ad = vt.map((item, index) => ({
    ten: buildT(win.el, "", "mkm-ngoc", 689, 260.5 + 28 * index, 90, 27),
    so: buildT(win.el, "", "mkm-vang mkm-giua mkm-so", 784, 260.5 + 28 * index, 108, 27),
  }));
  buildT(win.el, LABELS3.skill.replace(/[:\s]+$/, ""), "mkm-ngoc mkm-giua", 690, 404, 200, 27);
  let ae = String(LABELS4["Dantian#所有门派武学江湖绝学其他绝学"]),
    af = [...ae.matchAll(/<u>([^<]+)<\/u>/g)].map((item) => item[1]),
    ag = (/\+\$\d+ (\S+)/.exec(ae) || [0, ""])[1],
    ah = it.map((item, index) => {
      let ten = buildT(
        win.el,
        af[index] || "",
        "mkm-xanh mkm-gach mkm-bam",
        689,
        435.5 + 28 * index,
        109,
        27,
      );
      ten.dataset.vlTap = "1";
      return {
        ten: ten,
        so: buildT(win.el, "", "mkm-vang mkm-giua mkm-so", 803, 435.5 + 28 * index, 89, 27),
      };
    }),
    level = null;
  ah.forEach(({ ten }, index) =>
    ten.addEventListener("click", () => level && buildDsLuoi(ten, a1, level, it[index])),
  );
  buildT(win.el, bt("Dantian#丹田等级对应可学新武学（需秘籍书）："), "mkm-vang", 312, 539, 840, 27);
  let aj = Array.from({ length: 8 }, (as, au) =>
      getHead({ x: 312 + au * VALUE_74_3, y: 575.5, vao: win.el, khe: 14 }),
    ),
    ak = () => {
      let level = page.cfg && page.cfg.levels[page.viewLevel() - 1];
      return level ? page.cfg.skills.slice(0, Math.max(0, level.maxSkill)) : [];
    };
  aj.forEach((item, index) =>
    p(item.el, (xuyen) => {
      let skill = ak()[index];
      return skill
        ? buildTa2(item.el, skill, !!page.st && (page.st.learned & (1 << index)) !== 0, xuyen)
        : null;
    }),
  );
  let area = getArea({
    x: 935,
    y: 160,
    w: 220,
    h: 291,
    dongCao: 43,
    kieu: "tron",
    vao: win.el,
    veDong: (as, au, av) => {
      av.classList.add("mkm-dong");
      if (au < area.xong) {
        av.classList.add("is-xong");
        av.append(u("span", "mkm-tick"));
      }
      av.append(u("span", "mkm-dong-ten", as));
    },
    onChon: (as, au) => page.setView(au + 1),
  });
  area.xong = 0;
  area.el.classList.add("mkm-ds");
  let text = "";
  buildT(
    win.el,
    LABELS3.intro.replace(/\n/g, "\x20"),
    "mkm-slab mkm-reu mkm-deu mkm-wrap",
    925,
    456,
    225,
    100,
  );
  let nut = buildNut({
    kieu: "to",
    chu: LABELS3.start,
    x: 937.5,
    y: 562,
    onBam: () => page.openDrawer(),
    vao: win.el,
  });
  function ao() {
    let cfg = page.cfg,
      au = page.st;
    if (!cfg || !au) {
      return;
    }
    let av = page.viewLevel(),
      level2 = cfg.levels[av - 1];
    if (!level2) {
      return;
    }
    let ax = cfg.top + ":" + au.level;
    if (ax !== text) {
      text = ax;
      area.xong = au.level;
      area.datDs(
        Array.from({ length: cfg.top }, (aA, aB) => LABELS2[aB] || cfg.levels[aB].name),
        true,
      );
    }
    area.datChon(av - 1);
    area.cuonToi(av - 1);
    let ay = vt.filter(([, second]) => level2[second] > 0);
    ad.forEach((item, index) => {
      item.ten.textContent = ay[index] ? LABELS4[ay[index][0]] : "";
      item.so.textContent = ay[index] ? "+" + level2[ay[index][1]] : "";
    });
    level = level2;
    ah.forEach((item, index) => {
      item.so.textContent = "+" + level2[it[index][0]] + "\x20" + ag;
    });
    let az = ak();
    aj.forEach((item, index) => {
      let aC = az[index];
      item.el.classList.toggle("hidden", !cfg.skills[index]);
      let aD = (au.learned & (1 << index)) !== 0;
      item.datDo(aC ? { hinh: getSrc(aC.icon), tat: !aD, nhan: aC.name } : {});
    });
    nut.datTat(page.upBtn.disabled);
    for (let nhan of ad.map((item) => item.ten)) {
      buildVua(nhan);
    }
  }
  let ap = () => panel.visible && !page.root.classList.contains("hidden") && buildDown(panel);
  function buildAnDd() {
    let as = ap();
    panel.root.classList.toggle("mkm-an-dd", as);
    if (as) {
      if (!win.mo) {
        buildDown2();
        win.hien();
      }
      let index = querySelectorAll.findIndex((item) => item.classList.contains("is-down"));
      the.datChon(Math.max(0, index));
      ao();
    } else {
      if (win.mo) {
        win.an();
        ddPa.dongNeuMo();
        ddHoi.dong();
        if (panel.visible) {
          T(panel.root);
        }
      }
    }
  }
  g(page, "render", getPanelSau(ao));
  new MutationObserver(buildAnDd).observe(panel.root, {
    attributes: true,
    attributeFilter: ["class"],
    subtree: true,
  });
  buildAnDd();
}
function buildDsLuoi(neo, V, level, [, second, third]) {
  let map = (level[second] || []).map((item) => V.skillName(item)).filter(Boolean),
    lopChuGiai = buildLopChuGiai({
      neo: neo,
      w: 400,
      dong: [{ chu: bt(third), mau: RGB_255_186_47 }],
    }),
    dsLuoiElement = u("div", "mkm-ds-luoi");
  for (let a6 of map) {
    dsLuoiElement.append(u("span", "mkm-ds-ten", "[" + a6 + "]"));
  }
  lopChuGiai.noiDung.append(dsLuoiElement);
  lopChuGiai.datCho();
}
function buildDdPa(dantian, V) {
  let drawer = dantian.drawer,
    vao = buildFrame({ ten: "mkm-dd-pa", an: true });
  vao.append(u("div", "mk-che mkm-toi"));
  buildI(vao, "pa-nen", 385.25, 65, 461.5, 350);
  buildI(vao, "pa-tieu", 482, 41, 268, 60);
  buildI(vao, "dd-chu", 537.75, 48, 156.5, 41);
  let vao2 = v(u("div", "mkm-abs"), { x: 0, y: -107, w: 0, h: 0 });
  vao.append(vao2);
  let closeElement = buildAn(getBuff(u("button", "mk-close mkm-xh-dong"), 80, 80));
  closeElement.type = "button";
  closeElement.setAttribute("aria-label", "Đóng");
  closeElement.addEventListener("click", () => drawer.close());
  v(closeElement, { x: 811, y: 34 });
  vao.append(closeElement);
  buildBang({ x: 409, y: 219, w: 414, h: 236, vao: vao2 });
  for (let y of [233, 273]) {
    vao2.append(v(u("div", "mkm-ocell"), { x: 631, y: y, w: 182, h: 30 }));
  }
  let nhan = buildT(vao2, "", "mkm-cam mkm-giua", 405, 233, 100, 27),
    head = getHead({ x: 425, y: 260, vao: vao2 }),
    id = 0;
  O(head.el, () => (id ? { id: id } : null));
  buildT(vao2, LABELS3.need.replace(/[:\s]+$/, ""), "mkm-ngoc", 521, 235, 105, 27);
  let nhan2 = buildT(vao2, "", "mkm-xanh mkm-o", 641, 235, 172, 27);
  buildT(vao2, LABELS3.odds.replace(/[:\s]+$/, ""), "mkm-ngoc mkm-nhan-pa", 521, 275, 120, 27);
  let vangElement = buildT(vao2, "", "mkm-vang mkm-so", 641, 275, 172, 27);
  buildT(vao2, LABELS3.zhufu.replace(/[:\s]+$/, ""), "mkm-ngoc", 521, 313, 105, 27);
  let thanh = buildThanh({ x: 632, y: 323, w: 181, h: 8, chu: "so", vao: vao2 }),
    absElement = v(u("div", "mkm-abs mkm-slab mkm-loi"), { x: 425, y: 352, w: 368, h: 57 });
  vao2.append(absElement);
  for (let ag of LABELS3.zhufuTip.split("\x0a")) {
    let loiDongElement = u("div", "mkm-loi-dong");
    loiDongElement.append(u("span", "", ag));
    absElement.append(loiDongElement);
  }
  let nut = buildNut({
      kieu: "to",
      chu: LABELS3.start,
      x: 411,
      y: 425,
      onBam: () => drawer.startBtn.click(),
      vao: vao2,
    }),
    nut2 = buildNut({
      kieu: "to",
      chu: LABELS3.auto,
      x: 621,
      y: 425,
      onBam: () => record.xinTuDong(),
      vao: vao2,
    });
  v(absElement, { y: 341 });
  let record = {
    el: vao,
    xinTuDong: () => drawer.toggleAuto(),
    dongNeuMo: () => {
      if (drawer.visible) {
        drawer.close();
      }
    },
    tenVatPham: () => nhan.textContent,
  };
  function buildDo() {
    let cfg = dantian.cfg,
      aj = dantian.st,
      visible = dantian.root && !dantian.root.classList.contains("hidden") && drawer.visible,
      level = cfg && aj ? cfg.levels[aj.level - 1] : null;
    if (!visible || !level) {
      vao.classList.add("hidden");
      return;
    }
    let item = cfg.items.get(level.itemId),
      itemName = level.itemName || (item ? item.name : ""),
      itemCount = level.itemCount,
      ap = V.countItem(level.itemId);
    nhan.textContent = itemName;
    buildVua(nhan);
    id = level.itemId;
    head.datDo({ hinh: item ? getSrc(item.icon) : "", so: ap >= 0 ? ap : "", tat: ap === 0 });
    nhan2.textContent = "[" + itemName + "] x " + itemCount;
    nhan2.classList.toggle("mkm-do", ap >= 0 && ap < itemCount);
    buildVua(nhan2);
    vangElement.textContent = level.rate / 100 + "%";
    thanh.datGiaTri(aj.lucky, level.luckyMax);
    for (let nhan of absElement.children) {
      buildVua(nhan);
    }
    nut.datChu(drawer.startBtn.textContent);
    nut.datTat(drawer.startBtn.disabled);
    nut2.datChu(drawer.autoBtn.textContent);
    nut2.datTat(drawer.autoBtn.disabled);
    let aq = vao.classList.contains("hidden");
    vao.classList.remove("hidden");
    if (aq) {
      T(vao);
    }
  }
  g(dantian, "renderDrawer", getPanelSau(buildDo));
  new MutationObserver(buildDo).observe(drawer.root, {
    attributes: true,
    subtree: true,
    childList: true,
    characterData: true,
  });
  new MutationObserver(buildDo).observe(dantian.root, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return record;
}
function buildDdHoi(dantian, ddPa) {
  let drawer = dantian.drawer,
    vao = buildFrame({ ten: "mkm-dd-hoi", an: true });
  vao.dataset.stack = "modal";
  vao.style.zIndex = "55";
  vao.append(u("div", "mk-che"));
  buildI(vao, "hoi-nen", 319.25, 430, 593.5, 272);
  let nhan = buildT(vao, "", "mkm-slab mkm-hoi-do", 376, 450, 476, 27),
    slabElement = buildT(vao, "", "mkm-slab mkm-hoi-ds", 376, 487, 476, 108),
    a4 = () => vao.classList.add("hidden");
  buildNut({
    kieu: "to",
    chu: "Xác Nhận",
    x: 409,
    y: 605,
    onBam: () => {
      a4();
      drawer.toggleAuto();
    },
    vao: vao,
  });
  buildNut({ kieu: "to", chu: "Hủy Bỏ", x: 619, y: 605, onBam: a4, vao: vao });
  ddPa.xinTuDong = () => {
    if (drawer.auto) {
      drawer.toggleAuto();
      return;
    }
    nhan.textContent =
      "Muốn tự động dùng [" + ddPa.tenVatPham() + "] trong túi để tăng cấp Đan Điền?";
    slabElement.replaceChildren();
    [
      "Dừng tự động tăng khi:",
      "1. Đạo cụ tăng trong túi đã dùng hết.",
      "2. Tăng cấp Đan Điền thành công đến cấp tiếp theo.",
      "3. Thử tăng bằng tay hoặc tiếp tục tăng tự động.",
    ].forEach((item, index) => {
      if (index > 0) {
        slabElement.append(document.createElement("br"));
      }
      slabElement.append(item);
    });
    vao.classList.remove("hidden");
    T(vao);
    buildVua(nhan);
  };
  return { dong: a4 };
}
export { RGB_255_186_47, Rt, buildTa2, emitAttrMNoi };
