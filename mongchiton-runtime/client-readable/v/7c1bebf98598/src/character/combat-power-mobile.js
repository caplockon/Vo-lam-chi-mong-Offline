import { b as d } from "./character-panel-mobile-kit.js";
import { g as buildBo, i as buildSaoCham } from "./character-details-mobile-kit.js";
import {
  A as getWin,
  C as buildBang,
  D as getXem,
  H as getMoneyBox,
  da as VALUE_25,
  ea as getArea,
  p as o,
  q as r,
  t as buildAn,
  u as getBuff,
} from "../ui-kit/mobile-window.js";
import { c as kind1, f as PHAI, g as CHUA_VAO_BANG, h as y } from "./combat-power-window.js";
import "./potential-points.js";
import "./character-window.js";
import "./other-attributes.js";
import "./formula-details.js";
import "../ui-kit/cross-server-mask.js";
import "../ui-kit/stat-bar.js";
import "../rendering/avatar-figure.js";
import "../rendering/avatar-parts.js";
import { a as LABELS } from "./attribute-details.js";
import "../rendering/canvas-image.js";
import "../guild/guild-art.js";
import "./avatar-picker.js";
import "../ui-kit/shared-labels.js";
import "../ui-kit/dom-helpers.js";
import "../ui-kit/text-format.js";
import "../ui-kit/title-tooltip.js";
import "../core/hotkeys-and-open-events.js";
import "../core/core-packets.js";
import "../ui-kit/tooltip-placement.js";
import "../ui-kit/art-loader.js";
import "./avatar-head-url.js";
import "../ui-kit/alert-dialog.js";
import "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import "../core/environment.js";
import "../core/resource-decryption.js";
import "../rendering/swf-frame-reader.js";
import "../core/export-namespace.js";
var VALUE_395 = 395,
  VALUE_36 = 36,
  dongCao = 45,
  x = 829,
  w = 265,
  VALUE_675 = 675,
  y2 = 395,
  VALUE_425 = 425,
  VALUE_245 = 245,
  getTextContent = (top) =>
    String(top)
      .replace(/\s*[:：]\s*$/, "")
      .trim();
function st(I) {
  let match = /^(.*)[:：]\s*(\S*)$/.exec(I);
  return match ? [match[1].trim(), match[2]] : [I, ""];
}
function at(I) {
  let list = [],
    count = Math.max(I.left.length, I.right.length);
  for (let index = 0; index < count; index++) {
    for (let Q of [I.left, I.right]) {
      if (index < Q.length) {
        list.push(st(Q[index]));
      }
    }
  }
  return list;
}
function buildI(I, J, x, y, w, h) {
  let U = r(o("div", "msm-i msm-i-" + J), { x: x, y: y, w: w, h: h });
  I.append(U);
  return U;
}
function buildT(I, textContent, L, x, y, w, h) {
  let a0 = r(o("div", "mnv-t " + (L || ""), textContent), { x: x, y: y, w: w, h: h });
  I.append(a0);
  return a0;
}
function buildAn2(O) {
  let power = O.game && O.game.power,
    other = power && power.window;
  if (!other) {
    return;
  }
  O.addStyle("css/m/thuoc-tinh.css");
  O.addStyle("css/m/suc-manh.css");
  other.root.classList.add("msm-an");
  let win = getWin({
    tieuDe: LABELS["战斗力评定"],
    x: 396,
    y: 128,
    w: 428,
    h: 490,
    tieuDeW: 300,
    ten: "msm",
    onDong: () => other.close(),
  });
  buildI(win.el, "trai", 416, 312, 187, 286);
  buildI(win.el, "nen", 416, 320, 185.4, 258.2);
  buildI(win.el, "buc", 430.5, 527.5, 156.5, 63.5);
  let hinhElement = r(o("div", "msm-hinh"), {
    x: 508.6 - 115 * 0.96,
    y: 555.5 - 260 * 0.96,
    w: 0,
    h: 0,
  });
  hinhElement.style.transform = "scale(0.96)";
  hinhElement.append(other.figure.node);
  win.el.append(hinhElement);
  let a4 = buildBo();
  r(a4.el.querySelector(".mk-hop-toi"), { x: 625 });
  let saoCham = buildSaoCham(win.el, () => a4.hien(other.star.counts));
  r(saoCham.el, { x: 543, y: 320 });
  let ngocElement = buildT(
      win.el,
      getTextContent(LABELS["战力排名："]),
      "mnv-ngoc",
      424,
      322,
      116,
      27,
    ),
    vangElement = buildT(win.el, "", "mnv-vang", 424, 349, 116, 27);
  buildI(win.el, "info", 416.4, 168.4, 388, 133);
  let dauElement = r(o("div", "msm-dau"), { x: 457.8, y: 209.8, w: 51.1, h: 51.1 });
  win.el.append(dauElement);
  let a9 = [
    ["姓名：", 174.4],
    ["等级：", 196.4],
    ["门派：", 218.4],
    ["帮派：", 240.4],
    ["配偶：", 262.4],
  ].map(([first, y]) => {
    buildT(
      win.el,
      getTextContent(first === "门派：" ? PHAI : LABELS[first]),
      "mnv-ngoc",
      554.4,
      y,
      67,
      27,
    );
    return buildT(win.el, "", "mnv-vang", 627.4, y, 170, 27);
  });
  buildBang({ x: 612, y: 313, w: 192, h: 72, vao: win.el });
  buildT(win.el, LABELS["综合战力评定："], "mnv-giua mnv-vang-vien", 622, 313, 172, 27);
  let moneyBox = getMoneyBox({ x: 622, y: 345, w: 172, h: 30, chu: "", giua: true, vao: win.el }),
    xem = getXem({ x: x, y: y2, w: w, h: 100, kieu: "meo", vao: win.el });
  xem.classList.add("msm-tip");
  let area = getArea({
    x: 10,
    y: 10,
    w: 245 + VALUE_25 + 4,
    h: 80,
    dongCao: dongCao,
    ds: [],
    vao: xem,
    veDong: (ai, aj, ak) => {
      ak.classList.add("msm-dong");
      ak.classList.toggle("msm-dong--le", aj % 2 === 0);
      ak.classList.toggle("msm-dong--tong", !!ai.tong);
      ak.append(o("span", "msm-nhan", ai.nhan), o("span", "msm-so", ai.so));
    },
  });
  area.el.classList.add("msm-ds");
  let index = 0,
    list = [];
  for (let index2 = 0; index2 < 6; index2++) {
    let theElement = buildAn(getBuff(o("button", "msm-the"), 192, 34, { y: 1 }));
    theElement.type = "button";
    r(theElement, { x: 612, y: VALUE_395 + VALUE_36 * index2, w: 192, h: 34 });
    theElement.append(o("span", "msm-the-chu"), o("i", "msm-the-mui"));
    theElement.addEventListener("click", () => {
      index = index === index2 ? -1 : index2;
      buildMo();
    });
    win.them(theElement);
    list.push(theElement);
  }
  function af(ak) {
    let al = ak[index],
      list = [{ nhan: getTextContent(al.top), so: String(Math.trunc(al.value)), tong: true }];
    for (let [nhan, second] of at(al)) {
      list.push({ nhan: nhan, so: second });
    }
    let h = Math.min(VALUE_425, 20 + dongCao * list.length),
      y = y2 + h > VALUE_675 ? VALUE_675 - h : y2;
    r(xem, { y: y, h: h });
    r(area.el, { h: h - 20 });
    area.el.firstChild.style.height = h - 20 + "px";
    area.datDs(list);
    for (let au of area.el.querySelectorAll(".msm-nhan")) {
      for (let index = 18; index > 10 && au.scrollWidth > au.clientWidth; index--) {
        au.style.fontSize = index + "px";
      }
    }
    let flag = !area.vs.node.classList.contains("hidden"),
      VALUE_2452 = flag ? VALUE_245 : VALUE_245 + VALUE_25 + 4;
    area.el.style.width = VALUE_2452 + "px";
    area.el.firstChild.style.width = VALUE_245 - (flag ? VALUE_25 + 4 : 0) + "px";
    area.vs.node.style.left = (flag ? VALUE_245 - VALUE_25 : VALUE_2452 - VALUE_25) + "px";
  }
  function buildMo() {
    let info = other.info;
    if (!info) {
      return;
    }
    let al = y(info, (goodsId) => (other.env.itemName ? other.env.itemName(goodsId) : ""));
    a9[0].textContent = ":\x20" + other.nameText.textContent;
    a9[1].textContent = ":\x20" + other.levelText.textContent;
    a9[2].textContent = ":\x20" + other.partyText.textContent;
    a9[3].textContent =
      ":\x20" + (other.info && other.info.guild ? other.info.guild : CHUA_VAO_BANG);
    a9[4].textContent = ":\x20" + other.spouseText.textContent;
    dauElement.style.backgroundImage = other.head.style.backgroundImage;
    moneyBox.datChu(String(other.totalText.textContent));
    let am = info.kind === kind1;
    ngocElement.style.display = vangElement.style.display = am ? "" : "none";
    vangElement.textContent = am ? String(info.rank) : "";
    saoCham.dat(other.star.counts);
    al.forEach((item, index2) => {
      list[index2].classList.toggle("is-mo", index2 === index);
      list[index2].firstChild.textContent = getTextContent(item.top);
    });
    xem.classList.toggle("is-mo", index >= 0);
    if (index >= 0) {
      af(al);
    }
  }
  d(other, "setInfo", () => {
    index = 0;
    buildMo();
  });
  d(other, "refreshNames", buildMo);
  function buildVang() {
    if (other.visible && !win.mo) {
      win.hien();
      buildMo();
    } else {
      if (!other.visible && win.mo) {
        win.an();
        a4.an();
      }
    }
  }
  new MutationObserver(buildVang).observe(other.root, {
    attributes: true,
    attributeFilter: ["class"],
  });
  d(other, "open", buildVang);
  buildVang();
}
export { at as dongMuc, buildAn2 as dung };
