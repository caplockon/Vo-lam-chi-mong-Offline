import {
  a as buildI,
  b as buildT,
  c as buildDown,
  d as f,
  f as buildVua,
} from "../meridian-mobile-kit.js";
import {
  A as getWin,
  B as getThe,
  C as buildBang,
  F as buildNut,
  G as getTick,
  T as buildThanh,
  ba as getHead,
  p,
  q as s,
  t as buildAn,
  u as getBuff,
  z as buildFrame,
} from "../../ui-kit/mobile-window.js";
import { h as NUMBERS2, i as NUMBERS3, o as NUMBERS4 } from "../meridian-packets.js";
import {
  a as LABELS2,
  v as LABELS3,
  w as getTextContent,
  x as LABELS4,
  z as tip,
} from "../progress-labels.js";
import { q as getSrc } from "../../ui-kit/drawer-controls.js";
import { c as O } from "../../ui-kit/text-format.js";
import { d as S } from "../../ui-kit/item-tooltip-bindings.js";
import "../../ui-kit/art-button.js";
import "../../ui-kit/ui-scale.js";
import "../../ui-kit/title-tooltip.js";
import "../../ui-kit/tooltip-placement.js";
import { w as getPanelSau } from "../../ui-kit/art-loader.js";
import "../../ui-kit/alert-dialog.js";
import { i as U } from "../../ui-kit/window-placement.js";
import "../../ui-kit/art-cache.js";
import "../../core/browser-support.js";
import "../../core/event-bus.js";
import "../../core/environment.js";
import "../../core/resource-decryption.js";
import "../../core/export-namespace.js";
import { buildRlHoi, buildRlTip } from "./2-build-rl-tip.js";
var NUMBERS = [0, 1, 2, 3, 4, 5, 6, 9, 7, 8];
var bt = [
  [587, 203.5],
  [717, 219],
  [819, 312],
  [717, 404.5],
  [587, 420.5],
  [457, 404.5],
  [368, 312],
  [457, 219],
];
var h = 88;
var ct = (V) => LABELS2["Lianti_MaincharLiantiPanelMediator#" + V];
var VALUE_260 = 260;
var VALUE_4000 = 4000;
var LABELS = {
  green: "mkm-xanh",
  yellow: "mkm-vang",
  orange: "mkm-cam",
  red: "mkm-do-nhat",
  white: "mkm-trang",
  teal: "mkm-ngoc-nhat",
};
function G(slabElement, X) {
  slabElement.replaceChildren();
  for (let [first, second] of X) {
    String(first)
      .split("\x0a")
      .forEach((item, index) => {
        if (index > 0) {
          slabElement.append(document.createElement("br"));
        }
        if (item !== "") {
          slabElement.append(p("span", LABELS[second] || "", item));
        }
      });
  }
}
function emitAttrMNoi(V) {
  let record = {};
  V.bus.emit("attr:m-noi", record);
  let record2 = {};
  V.bus.emit("meridian:m-noi", record2);
  if (!record.panel || !record2.lianti) {
    return;
  }
  V.addStyle("css/m/kinh-mach.css");
  let { lianti, cx: a1 } = record2,
    drawer = lianti.drawer,
    rlPa = buildRlPa(lianti, a1, drawer),
    rlHoi = buildRlHoi(lianti, drawer, rlPa),
    rlTl = buildRlTl(lianti, a1),
    dongNeuMo = rlPa.dongNeuMo;
  rlPa.dongNeuMo = () => {
    dongNeuMo();
    rlTl.dong();
  };
  buildRl(record.panel, lianti, a1, rlPa, rlTl);
}
function Gt(V, X) {
  let Y = X.view("lianti");
  return Y
    ? (V.addStyle("css/m/kinh-mach.css"),
      buildRl(X.panel, Y.m.page, Y.m.cx, { dongNeuMo() {} }, { mo() {} }),
      true)
    : false;
}
function buildRl(panel, page, Y, rlPa, rlTl) {
  let win = getWin({
    tieuDe: "Thuộc tính",
    x: 86,
    y: 51,
    w: 1108,
    h: 625,
    tieuDeW: 385,
    ten: "mkm-rl",
    onDong: () => panel.close(),
  });
  buildBang({ x: 94, y: 132, w: 1088, h: 534, vao: win.el });
  buildI(win.el, "rl-nen", 291, 143.5, 880, 451);
  buildI(win.el, "rl-sao", 312, 162, 562, 303);
  let vao = s(p("div", "mkm-the"), { x: 0, y: 0, w: 0, h: 0 });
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
        al = (an) => (an.textContent || "").trim();
      the = getThe({
        ds: querySelectorAll.map(al),
        x: 104,
        y: 142,
        kieu: "trai",
        vao: vao,
        onChon: (an) => querySelectorAll[an] && querySelectorAll[an].click(),
      });
      let the2 = getThe({
        ds: querySelectorAll2.map(al),
        x: querySelectorAll2.length > 2 ? 369 : 459.5,
        y: 84,
        kieu: "ngang",
        vao: vao,
        onChon: (an) => {
          querySelectorAll2[an].click();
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
    a7 = page.realmBtns.map((realmBtn, index) => {
      let neo = s(p("div", "mkm-vong"), {
        x: bt[index][0] - h / 2,
        y: bt[index][1] - h / 2,
        w: h,
        h: h,
      });
      getBuff(neo, h, h);
      realmBtn.style.left = "0px";
      realmBtn.style.top = "0px";
      neo.append(realmBtn);
      neo.addEventListener("click", () => page.setView(index + 1));
      win.el.append(neo);
      return { o: neo, btn: realmBtn };
    }),
    a8 = () => {
      for (let { btn } of a7) {
        let offsetWidth = Math.max(btn.offsetWidth, btn.offsetHeight);
        if (offsetWidth > 0) {
          btn.style.transform = "scale(" + h / offsetWidth + ")";
        }
      }
    },
    list = [],
    aa = NUMBERS.map((item, index) => {
      list.push(
        buildT(win.el, LABELS3[item], "mkm-ngoc mkm-nhan-rl", 902, 155 + 32 * index, 96, 27),
      );
      let thanh = buildThanh({
        x: 998,
        y: 164 + 32 * index,
        w: 151,
        h: 8,
        chu: "khong",
        vao: win.el,
      });
      thanh.el.classList.add("mkm-rl-thanh");
      thanh.chu = thanh.el.querySelector(".mk-thanh-chu");
      return thanh;
    });
  for (let nhan of win.el.querySelectorAll(".mkm-nhan-rl")) {
    buildVua(nhan);
  }
  buildT(win.el, "Cảnh giới", "mkm-ngoc", 307, 490, 90, 27);
  let nhan = buildT(win.el, "", "mkm-vang mkm-o", 392, 490, 180, 27);
  buildT(win.el, "Trạng thái", "mkm-ngoc", 308, 547, 90, 27);
  let nhan2 = buildT(win.el, "", "mkm-o", 392, 547, 180, 27);
  buildT(win.el, "Mô tả", "mkm-ngoc", 577, 489, 60, 27);
  let slabElement = buildT(win.el, "", "mkm-slab mkm-trang mkm-mo-ta", 647, 477, 503, 100);
  slabElement.addEventListener("click", (event) => {
    let am = event.target && event.target.dataset ? event.target.dataset.go : "";
    if (am && !Y.readOnly) {
      let [sceneId, x, y] = am.split(",").map(Number);
      Y.travel(sceneId, x, y);
    }
  });
  let ae = false,
    nut = buildNut({
      kieu: "to",
      chu: LABELS4.upgrade,
      x: 631,
      y: 596,
      onBam: () => (ae ? page.openDrawer() : rlTl.mo()),
      vao: win.el,
    }),
    datElement = buildI(win.el, "da-dat", 636, 584.5, 184, 88);
  function buildDown3() {
    let cfg = page.cfg,
      am = page.st;
    if (!cfg || !am) {
      return;
    }
    let an = page.viewRealm(),
      level = cfg.levels[an - 1];
    if (!level) {
      return;
    }
    a7.forEach(({ btn }, index) => {
      btn.classList.toggle("is-down", index + 1 === an);
      btn.classList.toggle("mr-gray", index + 1 > am.realm);
    });
    a8();
    NUMBERS.forEach((index, index2) => {
      let av = level.values[index],
        aw = an < am.realm ? av : an === am.realm ? Math.min(am.values[index], av) : 0;
      aa[index2].datGiaTri(aw, av);
      aa[index2].chu.textContent = getTextContent(index, aw, av);
      aa[index2].el.classList.toggle("hidden", av <= 0);
      list[index2].classList.toggle("hidden", av <= 0);
    });
    nhan.textContent = "[" + level.name + "]";
    buildVua(nhan);
    let [textContent, second] =
      an < am.realm
        ? [lt(ct("铸造状态")), "mkm-xanh"]
        : an === am.realm
          ? [lt(ct("铸造状态1")), "mkm-vang"]
          : [lt(ct("铸造状态2")), "mkm-do-nhat"];
    nhan2.textContent = textContent;
    nhan2.className = "mkm-t mkm-o " + second;
    buildVua(nhan2);
    buildXanh(slabElement, level, (am.realm === an || an < am.realm, level));
    let ar =
      an < am.realm ||
      (an === am.realm &&
        am.realm >= cfg.top &&
        level.values.every((item, index) => am.values[index] >= item));
    datElement.classList.toggle("hidden", !ar);
    nut.classList.toggle("hidden", ar);
    ae = am.used >= (cfg.levels[am.realm - 1] || level).foodCount;
    nut.datChu(ae ? LABELS4.upgrade : "Sử Dụng");
    nut.datTat(!!Y.readOnly || !(an === am.realm && (!ae || am.realm < cfg.top)));
  }
  let ai = () => panel.visible && !page.root.classList.contains("hidden") && buildDown(panel);
  function buildAnRl() {
    let al = ai();
    panel.root.classList.toggle("mkm-an-rl", al);
    if (al) {
      if (!win.mo) {
        buildDown2();
        win.hien();
      }
      let index = querySelectorAll.findIndex((item) => item.classList.contains("is-down"));
      the.datChon(Math.max(0, index));
      buildDown3();
    } else {
      if (win.mo) {
        win.an();
        rlPa.dongNeuMo();
        if (panel.visible) {
          U(panel.root);
        }
      }
    }
  }
  f(page, "render", getPanelSau(buildDown3));
  new MutationObserver(buildAnRl).observe(panel.root, {
    attributes: true,
    attributeFilter: ["class"],
    subtree: true,
  });
  buildAnRl();
}
function lt(V) {
  return String(O(V, [""]))
    .replace(/<[^>]*>/g, "")
    .replace(/^\s*\n/, "")
    .replace(/^Trạng thái rèn luyện:\s*/, "");
}
function buildXanh(slabElement, level) {
  let Y = "【" + level.foodName + "】",
    a0 = "【" + level.foodMap + "】【" + level.foodMonster + "】",
    a1 = O(LABELS2["LiantiResManager#当前炼体境界描述"], ["\x01", "\x01", "\x02", "\x01"]);
  slabElement.replaceChildren();
  for (let a2 of a1.split(/([\u0001\u0002])/)) {
    if (a2 === "\x01" || a2 === "\x02") {
      let xanhElement = p("span", "mkm-xanh mkm-gach", a2 === "\x01" ? Y : a0);
      if (a2 === "\x02" && level.location) {
        xanhElement.dataset.go = level.location;
        xanhElement.classList.add("mkm-bam");
      }
      slabElement.append(xanhElement);
    } else {
      if (a2) {
        slabElement.append(document.createTextNode(a2));
      }
    }
  }
  slabElement.title = "";
}
function buildRlPa(lianti, Y, drawer) {
  let vao = buildFrame({ ten: "mkm-rl-pa", an: true });
  vao.append(p("div", "mk-che mkm-toi"));
  let nenElement = buildI(vao, "pa-nen", 428.25, 65, 461.5, 350),
    tieuElement = buildI(vao, "pa-tieu", 525, 41, 268, 60),
    chuElement = buildI(vao, "pa-chu", 580.75, 48, 156.5, 41),
    nenElement2 = buildI(vao, "pb-nen", 385.25, 171, 461.5, 390.5),
    tieuElement2 = buildI(vao, "pb-tieu", 482, 146.5, 268, 60),
    vao2 = s(p("div", "mkm-abs"), { x: 0, y: 0, w: 0, h: 0 });
  vao.append(vao2);
  let closeElement = buildAn(getBuff(p("button", "mk-close mkm-xh-dong"), 80, 80));
  closeElement.type = "button";
  closeElement.setAttribute("aria-label", "Đóng");
  closeElement.addEventListener("click", () => drawer.close());
  vao.append(closeElement);
  let bang = buildBang({ x: 409, y: 219, w: 414, h: 236, vao: vao2 }),
    aa = [233, 273].map((y) => {
      let ocellElement = s(p("div", "mkm-ocell"), { x: 631, y: y, w: 182, h: 30 });
      vao2.append(ocellElement);
      return ocellElement;
    }),
    nhan = buildT(vao2, "", "mkm-cam mkm-giua", 405, 233, 100, 27),
    head = getHead({ x: 425, y: 260, vao: vao2 }),
    id = 0;
  S(head.el, () => (id ? { id: id } : null));
  buildT(vao2, "Cần", "mkm-ngoc", 521, 235, 105, 27);
  let nhan2 = buildT(vao2, "", "mkm-xanh mkm-o", 641, 235, 172, 27);
  buildT(vao2, "Tỷ lệ thành công", "mkm-ngoc mkm-nhan-pa", 521, 275, 120, 27);
  let vangElement = buildT(vao2, "", "mkm-vang mkm-so", 641, 275, 172, 27);
  buildT(vao2, LABELS4.zhufu.trim(), "mkm-ngoc", 521, 313, 105, 27);
  let thanh = buildThanh({ x: 632, y: 323, w: 181, h: 8, chu: "so", vao: vao2 }),
    absElement = s(p("div", "mkm-abs mkm-slab mkm-loi"), { x: 425, y: 352, w: 368, h: 57 });
  vao2.append(absElement);
  for (let [first, second] of tip) {
    let loiDongElement = p("div", "mkm-loi-dong");
    loiDongElement.append(
      p("span", LABELS[second.replace("mr-c-", "")] || "", first.replace(/\n$/, "")),
    );
    absElement.append(loiDongElement);
  }
  let tick = getTick({
      chu: "",
      x: 425,
      y: 411,
      bat: false,
      khe: { y: 22 },
      vao: vao2,
      onDoi: (as) => {
        drawer.check.click();
        if (as !== lianti.magic) {
          tick.datBat(lianti.magic);
        }
      },
    }),
    vangElement2 = buildT(
      vao2,
      LABELS4.useMagic,
      "mkm-vang mkm-bam mkm-nhan-tick",
      460,
      414,
      300,
      27,
    );
  vangElement2.addEventListener("click", () => rlTip.hien());
  let nut = buildNut({
      kieu: "to",
      chu: LABELS4.start,
      x: 411,
      y: 465,
      onBam: () => drawer.startBtn.click(),
      vao: vao2,
    }),
    nut2 = buildNut({
      kieu: "to",
      chu: LABELS4.auto,
      x: 621,
      y: 465,
      onBam: () => record.xinTuDong(),
      vao: vao2,
    }),
    rlTip = buildRlTip(lianti, Y),
    record = {
      el: vao,
      xinTuDong: () => drawer.toggleAuto(),
      dongNeuMo: () => {
        if (drawer.visible) {
          drawer.close();
        }
        rlTip.an();
      },
      tenVatPham: () => nhan.textContent,
    };
  function buildDo() {
    let cfg = lianti.cfg,
      au = lianti.st;
    if (
      !(lianti.root && !lianti.root.classList.contains("hidden") && drawer.visible) ||
      !cfg ||
      !au
    ) {
      vao.classList.toggle("hidden", true);
      return;
    }
    let level = cfg.levels[au.realm - 1];
    if (!level) {
      return;
    }
    let aw = au.realm >= cfg.magicMinRealm,
      magic = aw && lianti.magic,
      itemMagic = magic ? cfg.itemMagic : level.itemId,
      itemCount = magic ? 1 : level.itemCount,
      item = cfg.items.get(itemMagic),
      textContent = item ? item.name : LABELS4.item,
      aC = Y.countItem(itemMagic),
      aD = aC < 0 || aC >= itemCount,
      aE = aw;
    nenElement2.classList.toggle("hidden", !aE);
    tieuElement2.classList.toggle("hidden", !aE);
    nenElement.classList.toggle("hidden", aE);
    tieuElement.classList.toggle("hidden", aE);
    chuElement.classList.toggle("hidden", aE);
    s(vao2, aE ? { x: 0, y: 0 } : { x: 43, y: -107 });
    s(closeElement, aE ? { x: 800, y: 139 } : { x: 854, y: 35 });
    for (let aG of [bang, ...aa]) {
      aG.classList.toggle("hidden", !aE);
    }
    tick.el.classList.toggle("hidden", !aE);
    vangElement2.classList.toggle("hidden", !aE);
    s(absElement, aE ? { y: 352 } : { y: 341 });
    s(nut, aE ? { y: 465 } : { y: 425 });
    s(nut2, aE ? { y: 465 } : { y: 425 });
    if (aE) {
      tick.datBat(!!lianti.magic);
    }
    nhan.textContent = textContent;
    buildVua(nhan);
    id = itemMagic;
    head.datDo({ hinh: item ? getSrc(item.icon) : "", so: aC >= 0 ? aC : "", tat: aC === 0 });
    nhan2.textContent = "[" + textContent + "] x " + itemCount;
    nhan2.classList.toggle("mkm-do", !aD);
    buildVua(nhan2);
    vangElement.textContent = level.prob / 100 + "%";
    thanh.datGiaTri(au.lucky, cfg.luckyGoal);
    for (let nhan of absElement.children) {
      buildVua(nhan);
    }
    nut.datTat(drawer.startBtn.disabled);
    nut2.datChu(drawer.autoBtn.textContent);
    nut2.datTat(drawer.autoBtn.disabled);
    let aF = vao.classList.contains("hidden");
    vao.classList.remove("hidden");
    if (aF) {
      U(vao);
    }
  }
  f(lianti, "renderDrawer", getPanelSau(buildDo));
  new MutationObserver(buildDo).observe(drawer.root, {
    attributes: true,
    subtree: true,
    childList: true,
    characterData: true,
  });
  new MutationObserver(buildDo).observe(lianti.root, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return record;
}
function buildRlTl(lianti, X) {
  let vao = buildFrame({ ten: "mkm-rl-tl", an: true });
  vao.append(p("div", "mk-che mkm-toi"));
  buildI(vao, "tl-nen", 403.25, 233, 461.5, 287.5);
  buildI(vao, "tl-trong", 407, 233, 454, 276);
  buildI(vao, "tl-tieu", 500, 209, 268, 60);
  buildI(vao, "tl-chu", 538.5, 216, 191, 41);
  let closeElement = buildAn(getBuff(p("button", "mk-close mkm-xh-dong"), 80, 80));
  closeElement.type = "button";
  closeElement.setAttribute("aria-label", "Đóng");
  s(closeElement, { x: 829, y: 203 });
  vao.append(closeElement);
  let nhan = buildT(vao, "", "mkm-cam mkm-giua", 423, 294, 100, 27),
    head = getHead({ x: 443, y: 321, vao: vao }),
    id = 0;
  S(head.el, () => (id ? { id: id } : null));
  buildT(vao, "Tiêu hao", "mkm-ngoc", 539, 316, 105, 27);
  let nhan2 = buildT(vao, "", "mkm-xanh mkm-o", 659, 316, 162, 27);
  buildT(vao, "Tỷ lệ thành công", "mkm-ngoc mkm-nhan-pa", 539, 356, 110, 27);
  let vangElement = buildT(vao, "", "mkm-vang mkm-so", 659, 356, 162, 27);
  for (let nhan of vao.querySelectorAll(".mkm-nhan-pa")) {
    buildVua(nhan);
  }
  let nut = buildNut({ kieu: "to", chu: "Sử Dụng", x: 429, y: 424, onBam: () => af(), vao: vao }),
    nut2 = buildNut({
      kieu: "to",
      chu: "Dùng Tất Cả",
      x: 639,
      y: 424,
      onBam: () => ag(),
      vao: vao,
    }),
    a8 = false,
    record = null,
    timer = 0,
    ab = () => (lianti.cfg && lianti.st ? lianti.cfg.levels[lianti.st.realm - 1] : null),
    ac = (foodId) => {
      let am = X.bag ? X.bag() : null;
      return am && am.store ? am.store.countOf(foodId) : -1;
    },
    ad = () => {
      let al = ab();
      return !al || lianti.st.used >= al.foodCount;
    };
  function ae() {
    if (record) {
      clearTimeout(record.hen);
    }
    record = null;
    clearTimeout(timer);
    timer = 0;
    ah();
  }
  function af() {
    if (!(!ab() || timer || ad())) {
      if (X.send.lianti(NUMBERS4.Feed, 1) === false) {
        if (record) {
          record.hen = setTimeout(() => record && af(), VALUE_260);
        }
        ah();
        return;
      }
      timer = setTimeout(ae, VALUE_4000);
      ah();
    }
  }
  function ag() {
    if (!(record || timer || ad() || ac(ab().foodId) === 0)) {
      record = { realm: lianti.st.realm, hen: 0 };
      af();
    }
  }
  f(lianti, "onResult", (al) => {
    if (!(al.act !== NUMBERS4.Feed || al.system !== NUMBERS2.Lianti)) {
      clearTimeout(timer);
      timer = 0;
      if (
        record &&
        al.status === NUMBERS3.OK &&
        lianti.st.realm === record.realm &&
        !ad() &&
        ac(ab().foodId) !== 0
      ) {
        record.hen = setTimeout(() => record && af(), VALUE_260);
      } else {
        record = null;
      }
      ah();
    }
  });
  function ah() {
    let cfg = lianti.cfg,
      am = ab();
    if (!a8 || !am || !lianti.root || lianti.root.classList.contains("hidden")) {
      vao.classList.add("hidden");
      return;
    }
    let item = cfg.items.get(am.foodId),
      textContent = item ? item.name : am.foodName,
      ap = ac(am.foodId);
    id = am.foodId;
    nhan.textContent = textContent;
    buildVua(nhan);
    head.datDo({ hinh: item ? getSrc(item.icon) : "", so: ap >= 0 ? ap : "", tat: ap === 0 });
    nhan2.textContent = "[" + textContent + "]";
    buildVua(nhan2);
    vangElement.textContent = "100%";
    let disabled = !!timer || !!record || ad() || ap === 0;
    nut.datTat(disabled);
    nut2.datTat(disabled);
    let ar = vao.classList.contains("hidden");
    vao.classList.remove("hidden");
    if (ar) {
      U(vao);
    }
  }
  let record2 = {
    mo() {
      a8 = true;
      ah();
    },
    dong() {
      a8 = false;
      ae();
      vao.classList.add("hidden");
    },
  };
  closeElement.addEventListener("click", record2.dong);
  f(lianti, "render", getPanelSau(ah));
  let aj = X.bag ? X.bag() : null;
  if (aj && aj.onChange) {
    aj.onChange((al) => {
      if (a8 && al === "bag") {
        ah();
      }
    });
  }
  return record2;
}
export { G, Gt, emitAttrMNoi };
