import {
  A as getWin,
  B as getThe,
  C as buildBang,
  E as buildMuc,
  F as buildNut,
  G as getTick,
  L as getLuckSo,
  T as buildThanh,
  ba as getHead,
  ea as getArea,
  p as o,
  q as p,
  t as buildAn,
  u as getBuff,
  z as buildFrame,
} from "../../ui-kit/mobile-window.js";
import {
  f as LABELS2,
  g as buildCWhite,
  h as buildCGreen,
  i as z,
  j as B,
  k as buildCBlue20,
  m as NANG_CAP,
  n as LABELS3,
  o as getTextContent,
  p as LABELS4,
  u as LABELS6,
} from "../progress-labels.js";
import { q as getSrc } from "../../ui-kit/drawer-controls.js";
import { d as O } from "../../ui-kit/item-tooltip-bindings.js";
import { i as Q } from "../../ui-kit/window-placement.js";
import "../../core/event-bus.js";
import { buildKh, buildLm } from "./2-build-kh.js";
var LABELS = {
  green: "mkm-xanh",
  orange: "mkm-vang",
  yellow: "mkm-vang",
  gold: "mkm-vang",
  white: "mkm-trang",
  red: "mkm-do",
};
var max = 9;
var VALUE_1_33 = 1.33;
var title = LABELS6.title;
var buildI = (vao, U, x, y, w, h) => {
  let a1 = p(o("div", "mkm-i mkm-i-" + U), { x: x, y: y, w: w, h: h });
  vao.append(a1);
  return a1;
};
var buildT = (vao, text, V, x, y, w, h) => {
  let a2 = p(o("div", "mkm-t " + (V || ""), text), { x: x, y: y, w: w, h: h });
  vao.append(a2);
  return a2;
};
var buildDown = (panel) => {
  let element = panel.root.querySelector(".wp-tabs > button");
  return !(element && !element.classList.contains("is-down"));
};
function H(T, U, panelSau) {
  let W = T[U].bind(T);
  T[U] = (...X) => {
    let a0 = W(...X);
    panelSau(...X);
    return a0;
  };
}
function j(slabElement, U) {
  slabElement.replaceChildren();
  for (let [first, second] of U) {
    let match = /mr-c-(\w+)/.exec(second || "");
    String(first)
      .split("\x0a")
      .forEach((item, index) => {
        if (index > 0) {
          slabElement.append(document.createElement("br"));
        }
        if (item !== "") {
          slabElement.append(o("span", (match && LABELS[match[1]]) || "", item));
        }
      });
  }
}
var $t = (cBlue20) =>
  cBlue20.map(([first, second]) => [String(first).replace(/\n(?!$)/g, "\x20"), second]);
function buildVua(nhan) {
  let vuaElement = o("span", "mkm-vua", nhan.textContent);
  nhan.replaceChildren(vuaElement);
  if (Ot.push([nhan, vuaElement]) === 1) {
    queueMicrotask(Vt);
  }
}
var Ot = [];
function Vt() {
  let T = Ot.splice(0),
    U = T.map(([first, second]) => [
      second.offsetWidth,
      first.clientWidth,
      getComputedStyle(first).textAlign,
    ]);
  T.forEach(([, second], index) => {
    let [first, second2, third] = U[index];
    if (first > second2 && second2 > 0) {
      second.style.transform = "scaleX(" + second2 / first + ")";
      second.style.transformOrigin =
        third === "center" ? "" : /right|end/.test(third) ? "100% 50%" : "0 50%";
    }
  });
}
function buildCell(vao, U, x, y, w, h, a1) {
  let cellElement = p(o("div", "mkm-cell"), { x: x, y: y, w: w, h: h }),
    cellNhanElement = o("span", "mkm-cell-nhan", U),
    cellSoElement = o("span", "mkm-cell-so", "0");
  cellElement.append(cellNhanElement, cellSoElement);
  vao.append(cellElement);
  if (a1 != null) {
    cellElement.style.paddingLeft = a1 + "px";
  }
  return { el: cellElement, dat: (a5) => (cellSoElement.textContent = String(a5)) };
}
function ht(vao, U, V, y, y2, h, a1) {
  let cells = [];
  U.forEach(([x, w], index) => cells.push(buildCell(vao, LABELS3[index], x, y, w, h, a1)));
  V.forEach(([x, w], index) => cells.push(buildCell(vao, LABELS3[4 + index], x, y2, w, h, a1)));
  return (a3) => cells.forEach((cell, index) => cell.dat((a3 && a3[index]) || 0));
}
function emitAttrMNoi(T) {
  let record = {};
  T.bus.emit("attr:m-noi", record);
  let record2 = {};
  T.bus.emit("meridian:m-noi", record2);
  if (!record.panel || !record2.venation) {
    return;
  }
  T.addStyle("css/m/kinh-mach.css");
  let { panel } = record,
    { venation, cx: a0 } = record2,
    win = buildWin(panel, venation, a0);
  buildXh(venation, a0);
  buildLm(venation, a0);
  buildKh(venation, a0, win);
}
function tn(T, U) {
  let V = U.view("meridian");
  return V ? (T.addStyle("css/m/kinh-mach.css"), buildWin(U.panel, V.m.page, V.m.cx), true) : false;
}
function buildWin(panel, page, W) {
  let win = getWin({
    tieuDe: "Thuộc tính",
    x: 86,
    y: 51,
    w: 1108,
    h: 625,
    tieuDeW: 385,
    ten: "mkm-win",
    onDong: () => panel.close(),
  });
  buildBang({ x: 94, y: 132, w: 1088, h: 534, vao: win.el });
  buildI(win.el, "nen", 291, 141, 880, 516);
  let vao = p(o("div", "mkm-the"), { x: 0, y: 0, w: 0, h: 0 });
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
        av = (ax) => (ax.textContent || "").trim();
      the = getThe({
        ds: querySelectorAll.map(av),
        x: 104,
        y: 142,
        kieu: "trai",
        vao: vao,
        onChon: (ax) => querySelectorAll[ax] && querySelectorAll[ax].click(),
      });
      let the2 = getThe({
        ds: querySelectorAll2.map(av),
        x: querySelectorAll2.length > 2 ? 369 : 459.5,
        y: 84,
        kieu: "ngang",
        vao: vao,
        onChon: (ax) => {
          querySelectorAll2[ax].click();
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
    list = [];
  for (let index = 0; index < 9; index++) {
    let nut = buildNut({
      kieu: "nho",
      chu: "",
      x: 302,
      y: 152 + 50 * index,
      onBam: () => page.select(index),
      vao: win.el,
      khe: { y: index === 0 ? 4 : 10 },
    });
    nut.classList.add("mkm-menu");
    list.push(nut);
  }
  let vao2 = p(o("div", "mkm-abs"), { x: 0, y: 0, w: 0, h: 0 });
  win.el.append(vao2);
  let nenElement = buildI(vao2, "tong-nen", 442, 152, 718, 494);
  buildMuc({ chu: "Tiến độ kinh mạch", x: 467, y: 162, w: 678, vao: vao2 });
  let thanh = buildThanh({ x: 467, y: 199, w: 678, h: 8, vao: vao2 });
  buildT(vao2, buildCGreen([0])[0][0].replace("\x0a", ""), "mkm-vang mkm-giua", 467, 217, 678, 27);
  let a8 = ht(
      vao2,
      [
        [467, 165.8],
        [637.8, 165.8],
        [808.5, 165.8],
        [979.3, 165.8],
      ],
      [
        [467, 222.7],
        [694.7, 222.7],
        [922.3, 222.7],
      ],
      254,
      298,
      39,
      10,
    ),
    slabElement = buildT(vao2, "", "mkm-slab", 467, 357, 678, 100),
    slabElement2 = buildT(vao2, "", "mkm-slab mkm-nho", 467, 489, 678, 66),
    slabElement3 = buildT(vao2, "", "mkm-slab mkm-do-nhat", 467, 560, 678, 80),
    nut = buildNut({
      kieu: "to",
      chu: NANG_CAP,
      x: 700,
      y: 561,
      onBam: () => page.breakPanel.open(page.cfg, page.st),
      vao: vao2,
    }),
    vao3 = p(o("div", "mkm-abs"), { x: 0, y: 0, w: 0, h: 0 });
  win.el.append(vao3);
  buildI(vao3, "chi-nen", 442, 152, 461, 494);
  buildI(vao3, "bang-trang", 911, 151, 253, 497);
  let hinhElement = p(o("div", "mkm-hinh"), { x: 466, y: 162, w: 0, h: 0 });
  hinhElement.style.transform = "scale(" + VALUE_1_33 + ")";
  page.chart.style.left = "0px";
  page.chart.style.top = "0px";
  hinhElement.append(page.chart);
  vao3.append(hinhElement);
  let theTenElement = p(o("div", "mkm-the-ten"), { x: 452, y: 512, w: 86, h: 37 });
  vao3.append(theTenElement);
  let ngocElement = buildT(vao3, "", "mkm-ngoc mkm-giua", 452, 517, 86, 27),
    slabElement4 = buildT(vao3, "", "mkm-slab mkm-trang", 452, 559, 441, 50),
    slabElement5 = buildT(vao3, "", "mkm-slab mkm-nho mkm-thuong", 452, 607, 441, 38),
    nut2 = buildNut({
      kieu: "nho",
      chu: title,
      x: 726,
      y: 510,
      w: 166,
      onBam: () => page.openQihai(),
      vao: vao3,
    });
  nut2.classList.add("mkm-khi-hai");
  let text = "",
    area = getArea({
      x: 935,
      y: 160,
      w: 220,
      h: 291,
      dongCao: 43,
      kieu: "tron",
      vao: vao3,
      veDong: (aw, ax, ay) => {
        ay.classList.add("mkm-dong");
        if (ax < area.xong) {
          ay.classList.add("is-xong");
          ay.append(o("span", "mkm-tick"));
        } else {
          if (ax > area.xong) {
            ay.classList.add("is-chua");
          }
        }
        ay.append(o("span", "mkm-dong-ten", aw.name));
      },
      onChon: (picked) => {
        page.picked = picked;
        page.render();
      },
    });
  area.xong = 0;
  area.el.classList.add("mkm-ds");
  let am = ["Tên huyệt", "Thuộc tính", "Chân khí cần"].map((text, index) => {
      buildT(vao3, text, "mkm-reu", 925, 461.5 + 35 * index, 90, 27);
      buildI(vao3, "o-dien", 1014, 460 + 35 * index, 136, 31);
      return buildT(vao3, "", "mkm-vang mkm-giua mkm-o", 1014, 460 + 35 * index, 136, 30);
    }),
    nut3 = buildNut({
      kieu: "to",
      chu: LABELS4.ok,
      x: 937.5,
      y: 569,
      onBam: () => page.impact.open(page.cfg, page.st, nut3.node),
      vao: vao3,
    }),
    slabElement6 = buildT(win.el, "", "mkm-slab mkm-cam", 467, 600, 678, 40);
  function panelSau() {
    let aw = page.woundBox && !page.woundBox.classList.contains("hidden");
    slabElement6.textContent = aw
      ? (page.woundText.textContent + "\x20" + page.woundCure.textContent).trim()
      : "";
  }
  function panelSau2() {
    let cfg = page.cfg,
      ax = page.st;
    if (!cfg || !ax) {
      return;
    }
    let ay = page.tier(),
      az = (ax.chanLong ? page.menuLabelsDragon : page.menuLabels).map((item) =>
        item.replace(/([a-zà-ỹ])(?=[A-ZĐ])/g, "$1 ").replace(/ +/g, "\x20"),
      );
    list.forEach((item, index) => {
      item.datChu(az[index]);
      item.classList.toggle("is-chon-menu", index === page.branch);
    });
    vao2.classList.toggle("hidden", page.branch !== 0);
    vao3.classList.toggle("hidden", page.branch === 0);
    panelSau();
    if (page.branch === 0) {
      let aG = 0,
        aH = 0;
      for (let index = 0; index < 8; index++) {
        aG += page.doneCount(index);
        aH += cfg.branches[ay][index].nodes.length;
      }
      let aI = ax.chanLong ? page.tierTotal(0) : 0;
      thanh.datGiaTri(aG, aH);
      thanh.el.querySelector(".mk-thanh-chu").textContent = aI + aG + "/" + (aI + aH);
      a8(ax.add);
      j(slabElement, $t(ax.chanLong ? B : z));
      j(slabElement2, $t(buildCBlue20(ax.share)));
      let flag = !page.breakBtn.classList.contains("hidden");
      nut.classList.toggle("hidden", !flag);
      nenElement.className = "mkm-i mkm-i-" + (flag ? "tong-rong" : "tong-nen");
      let flag2 = !page.hutiProgress.classList.contains("hidden");
      slabElement3.textContent = flag2
        ? page.hutiProgress.textContent + "\x0a" + page.hutiStats.textContent
        : "";
      return;
    }
    let index = page.branch - 1,
      aB = cfg.branches[ay][index],
      xong = page.doneCount(index),
      node =
        page.picked && page.picked.branch === index + 1 && page.picked.tier === ay
          ? page.picked
          : aB.nodes[xong] || null,
      index2 = node ? aB.nodes.indexOf(node) : -1,
      aF = page.branch + "|" + ay + "|" + xong + "|" + aB.nodes.length;
    area.xong = xong;
    if (aF !== text) {
      area.datDs(aB.nodes, text.split("|")[0] === String(page.branch));
      text = aF;
    }
    area.datChon(index2);
    area.rows.forEach((row, index) => row.classList.toggle("is-ke", index === xong));
    if (index2 >= 0) {
      area.cuonToi(index2);
    }
    ngocElement.textContent = az[page.branch];
    theTenElement.style.width = Math.max(86, Math.round(8.6 * az[page.branch].length + 10)) + "px";
    p(ngocElement, { w: Math.max(86, Math.round(8.6 * az[page.branch].length + 10)) });
    slabElement4.textContent = LABELS2[index].replace(/\s*\n\s*/g, "\x20");
    j(
      slabElement5,
      buildCWhite(aB.award ? getTextContent(aB.award.add) : "", ax.chanLong).map(
        ([first, second]) => [first.replace(/\n$/, "\x20"), second],
      ),
    );
    am[0].textContent = node ? node.name : "";
    am[1].textContent = node ? getTextContent(node.add) : "";
    am[2].textContent = node ? String(node.zhenqi) : "";
    for (let nhan of am) {
      buildVua(nhan);
    }
    nut3.node = node;
    nut3.datTat(!node || index2 !== xong || !!W.readOnly);
    nut2.classList.toggle(
      "hidden",
      page.qihaiBtn.classList.contains("hidden") && page.qihaiDone.classList.contains("hidden"),
    );
  }
  let ar = () => panel.visible && !page.root.classList.contains("hidden") && buildDown(panel);
  function buildAn() {
    let aw = ar();
    panel.root.classList.toggle("mkm-an", aw);
    if (aw) {
      if (!win.mo) {
        buildDown2();
        win.hien();
      }
      let index = querySelectorAll.findIndex((item) => item.classList.contains("is-down"));
      the.datChon(Math.max(0, index));
      panelSau2();
    } else {
      if (win.mo) {
        win.an();
        if (panel.visible) {
          Q(panel.root);
        }
      }
    }
  }
  H(page, "render", panelSau2);
  H(page, "renderWound", panelSau);
  new MutationObserver(buildAn).observe(panel.root, {
    attributes: true,
    attributeFilter: ["class"],
    subtree: true,
  });
  buildAn();
  return win;
}
function buildXh(venation, U) {
  let impact = venation.impact,
    vao = buildFrame({ ten: "mkm-xh", an: true });
  vao.append(o("div", "mk-che mkm-toi"));
  buildI(vao, "xh-nen", 409.25, 103, 461.5, 519.5);
  buildI(vao, "xh-bang", 431, 80, 418, 501);
  let closeElement = buildAn(getBuff(o("button", "mk-close mkm-xh-dong"), 80, 80));
  closeElement.type = "button";
  closeElement.setAttribute("aria-label", "Đóng");
  p(closeElement, { x: 826, y: 69 });
  closeElement.addEventListener("click", () => impact.close());
  vao.append(closeElement);
  let a0 = [
      ["Tên huyệt", 148.5],
      ["Thuộc tính", 183.5],
      ["Chân khí cần", 218.5],
    ].map(([text, y]) => {
      buildT(vao, text, "mkm-ngoc", 515, y, 90, 27);
      return buildT(vao, "", "mkm-vang mkm-giua mkm-o mkm-o-xh", 604, y - 1.5, 161, 30);
    }),
    slabElement = buildT(vao, "", "mkm-slab mkm-vang mkm-deu", 443, 267, 394, 50),
    tick = getTick({
      chu: "",
      x: 443,
      y: 341,
      bat: false,
      vao: vao,
      onDoi: (useLuck) => {
        impact.useLuck = useLuck;
        impact.render();
      },
    });
  tick.el.classList.add("mkm-tick-luck");
  let camElement = buildT(vao, "", "mkm-cam mkm-giua mkm-ten-do", 443, 379, 72, 27),
    head = getHead({ x: 449, y: 406, vao: vao }),
    id = 0;
  O(head.el, () => (id ? { id: id } : null));
  let a6 = [
      ["Chân khí hiện có", 380.5],
      ["Tỷ lệ thành công", 420.5],
      ["Số lượng", 465],
    ].map(([text, y]) => buildT(vao, text, "mkm-ngoc", 545, y, 110, 27)),
    vangElement = buildT(vao, "", "mkm-vang mkm-giua mkm-o mkm-o-xh", 655, 379, 182, 30),
    vangElement2 = buildT(vao, "", "mkm-vang mkm-giua mkm-o mkm-o-xh", 655, 419, 182, 30),
    luckSo = getLuckSo({
      x: 655,
      y: 459,
      w: 82,
      khe: 5,
      min: 1,
      max: max,
      giaTri: 1,
      vao: vao,
      onDoi: (luck) => {
        impact.luck = luck;
        impact.render();
      },
    }),
    vangElement3 = buildT(vao, "", "mkm-vang mkm-giua mkm-o mkm-o-xh", 655, 459, 182, 30),
    nut = buildNut({
      kieu: "to",
      chu: "Xác nhận",
      x: 540.5,
      y: 526,
      onBam: () => impact.confirm(),
      vao: vao,
    });
  function panelSau() {
    let node = impact.node;
    if (!impact.win.visible || !node || !impact.cfg || !impact.st) {
      return;
    }
    let chanLong = impact.st.chanLong,
      now = U.zhenqi.now,
      ah = U.bag ? U.bag() : null,
      ai = (itemLuckDragon) => (ah && ah.store ? ah.store.countOf(itemLuckDragon) : 0);
    a0[0].textContent = node.name;
    a0[1].textContent = getTextContent(node.add);
    a0[2].textContent = String(node.zhenqi);
    a0[2].classList.toggle("mkm-do", node.zhenqi > now);
    for (let nhan of a0) {
      buildVua(nhan);
    }
    slabElement.textContent = chanLong ? LABELS4.tipDragon : LABELS4.tip;
    let luck = !chanLong && impact.useLuck ? impact.luck : 0;
    vangElement.textContent = String(now);
    vangElement2.textContent = Math.floor(node.odds / 100) + luck * 5 + "%";
    let itemLuckDragon = chanLong ? impact.cfg.itemLuckDragon : impact.cfg.itemLuck,
      item = impact.cfg.items.get(itemLuckDragon),
      am = ai(itemLuckDragon),
      itemCount = chanLong ? node.itemCount : 0;
    id = itemLuckDragon;
    camElement.textContent = item ? item.name : "";
    tick.el.classList.toggle("hidden", chanLong);
    tick.datChu(LABELS4.use + "\x20[" + (item ? item.name : "") + "]");
    tick.datBat(impact.useLuck);
    luckSo.el.classList.toggle("hidden", chanLong);
    a6[2].textContent = chanLong ? LABELS4.item.replace(/:$/, "") : "Số lượng";
    vangElement3.classList.toggle("hidden", !chanLong);
    vangElement3.textContent = chanLong
      ? itemCount > 0
        ? String(itemCount)
        : LABELS4.itemNone
      : "";
    vangElement3.classList.toggle("mkm-do", chanLong && itemCount > am);
    head.el.classList.toggle("hidden", chanLong && itemCount <= 0);
    head.datDo({
      hinh: item ? getSrc(item.icon) : "",
      so: chanLong ? Math.min(am, itemCount) || "" : am || "",
      tat: chanLong ? am < itemCount : am === 0,
    });
    luckSo.datGiaTri(impact.luck);
  }
  function buildAn2() {
    let visible = impact.win.visible;
    impact.win.root.classList.toggle("mkm-an", visible);
    if (visible && vao.classList.contains("hidden")) {
      vao.classList.remove("hidden");
      Q(vao);
    } else {
      if (!visible) {
        vao.classList.add("hidden");
      }
    }
    panelSau();
  }
  H(impact, "render", panelSau);
  new MutationObserver(buildAn2).observe(impact.win.root, {
    attributes: true,
    attributeFilter: ["class"],
  });
  buildAn2();
}
export { H, LABELS, buildDown, buildI, buildT, buildVua, emitAttrMNoi, ht, j, tn };
