import "./1-build-win.js";
import {
  A as getWin,
  E as buildMuc,
  F as buildNut,
  ba as getHead,
  p as o,
  q as p,
  r as buildChu,
  t as buildAn,
  u as getBuff,
  z as buildFrame,
} from "../../ui-kit/mobile-window.js";
import { r as LABELS5, t as buildCYellow, u as LABELS6 } from "../progress-labels.js";
import { q as getSrc } from "../../ui-kit/drawer-controls.js";
import { d as O } from "../../ui-kit/item-tooltip-bindings.js";
import { i as Q } from "../../ui-kit/window-placement.js";
import { a as S } from "../../core/event-bus.js";
import { H, LABELS, buildI, buildT, ht, j } from "./1-build-win.js";
function buildLm(venation, U) {
  let breakPanel = venation.breakPanel,
    win = getWin({
      tieuDe: "Thuộc tính",
      x: 86,
      y: 51,
      w: 1108,
      h: 625,
      tieuDeW: 385,
      ten: "mkm-lm",
      onDong: () => breakPanel.close(),
    });
  buildI(win.el, "lm-nen", 104, 95, 1072, 573);
  buildMuc({ chu: LABELS5.title, x: 157, y: 117, w: 966, vao: win.el });
  buildI(win.el, "lm-truc", 153.9, 156.4, 473.5, 138);
  buildI(win.el, "lm-chan", 665.9, 156.4, 473.5, 138);
  buildT(win.el, undefined || "Trúc Long", "mkm-vang-vien mkm-giua", 551, 268, 84, 27);
  buildT(win.el, "Chân Long", "mkm-vang-vien mkm-giua", 1060, 269, 84, 27);
  buildT(win.el, LABELS5.cur.trim(), "mkm-vang mkm-giua", 131, 316, 505, 27);
  buildT(win.el, LABELS5.total.trim(), "mkm-slab mkm-vang mkm-giua", 646, 316, 504, 25);
  let X = ht(
      win.el,
      [
        [131, 120],
        [256, 120],
        [381, 120],
        [506, 120],
      ],
      [
        [131, 161.7],
        [297.7, 161.7],
        [464.3, 161.7],
      ],
      348,
      392,
      39,
      5,
    ),
    a0 = ht(
      win.el,
      [
        [646, 120],
        [771, 120],
        [896, 120],
        [1021, 120],
      ],
      [
        [646, 161.7],
        [812, 161.7],
        [978, 161.7],
      ],
      346,
      390,
      39,
      5,
    );
  buildT(win.el, LABELS5.keep + ".", "mkm-slab mkm-xanh", 131, 436, 505, 50);
  let slabElement = buildT(win.el, "", "mkm-slab mkm-xanh", 646, 434, 480, 75);
  buildT(win.el, "Long châu", "mkm-vang-vien mkm-giua", 114, 554, 84, 27);
  let head = getHead({ x: 126, y: 581, vao: win.el }),
    id = 0;
  O(head.el, () => (id ? { id: id } : null));
  let slabElement2 = buildT(win.el, "", "mkm-slab mkm-vang", 206, 557, 520, 81),
    nut = buildNut({
      kieu: "to",
      chu: LABELS5.title,
      x: 829,
      y: 571,
      onBam: () => breakPanel.confirm(),
      vao: win.el,
    });
  function panelSau() {
    let cfg = venation.cfg,
      a9 = venation.st;
    if (!breakPanel.win.visible || !cfg || !a9) {
      return;
    }
    X(a9.add);
    let list = [0, 0, 0, 0, 0, 0, 0];
    for (let ad of cfg.branches[1]) {
      for (let ae of [...ad.nodes, ...(ad.award ? [{ add: ad.award.add }] : [])]) {
        ae.add.forEach((item, index) => (list[index] += item));
      }
    }
    a0(list);
    slabElement.textContent = LABELS5.skill.replace(/\n/g, "\x20");
    let ab = U.bag ? U.bag() : null,
      item = cfg.items.get(cfg.itemLongChau);
    id = cfg.itemLongChau;
    head.datDo({
      hinh: item ? getSrc(item.icon) : "",
      so: ab && ab.store ? ab.store.countOf(cfg.itemLongChau) : "",
    });
    j(
      slabElement2,
      buildCYellow(cfg.breakLongChau, String(cfg.breakZhenqi), 100).map(([first, second]) => [
        first,
        second.replace("mr-c-blue50", "mr-c-green"),
      ]),
    );
    nut.datTat(breakPanel.busy);
  }
  function buildAn() {
    let visible = breakPanel.win.visible;
    breakPanel.win.root.classList.toggle("mkm-an", visible);
    if (visible && !win.mo) {
      win.hien();
    } else {
      if (!visible && win.mo) {
        win.an();
      }
    }
    panelSau();
  }
  H(breakPanel, "refresh", panelSau);
  H(breakPanel, "onResult", () => nut.datTat(breakPanel.busy));
  new MutationObserver(buildAn).observe(breakPanel.win.root, {
    attributes: true,
    attributeFilter: ["class"],
  });
  buildAn();
}
function buildKh(venation, U, win) {
  let qihaiPanel = venation.qihaiPanel,
    x = 409.25,
    y = 165,
    vao = buildFrame({ ten: "mkm-kh", an: true });
  vao.append(o("div", "mk-che mkm-toi"));
  buildI(vao, "pb-nen", x, y, 461.5, 390.5);
  buildI(vao, "pa-tieu", x + 96.75, y - 24.5, 268, 60);
  let tieuHopElement = p(o("div", "mkm-tieu-hop"), { x: x + 96.75, y: y - 24.5, w: 268, h: 60 });
  tieuHopElement.append(buildChu(LABELS6.title, "tieu-de"));
  vao.append(tieuHopElement);
  let closeElement = buildAn(getBuff(o("button", "mk-close mkm-xh-dong"), 80, 80));
  closeElement.type = "button";
  closeElement.setAttribute("aria-label", "Đóng");
  p(closeElement, { x: x + 414.75, y: y - 32 });
  closeElement.addEventListener("click", () => qihaiPanel.close());
  vao.append(closeElement);
  let slabElement = buildT(vao, "", "mkm-slab mkm-pre mkm-trang", x + 31, y + 50, 400, 75),
    slabElement2 = buildT(vao, "", "mkm-slab mkm-trang", x + 31, y + 138, 400, 25),
    slabElement3 = buildT(vao, "", "mkm-slab mkm-trang", x + 31, y + 176, 400, 75),
    slabElement4 = buildT(vao, "", "mkm-slab mkm-kq mkm-giua", x + 31, y + 256, 400, 32);
  S.on("notice", (payload) => {
    let text = payload && payload.text;
    if (
      qihaiPanel.win.visible &&
      typeof text == "string" &&
      text.includes("Khí Hải") &&
      !payload.gm
    ) {
      slabElement4.textContent = text;
      slabElement4.classList.toggle("mkm-do", /thất bại/.test(text));
      slabElement4.classList.toggle("mkm-xanh", !/thất bại/.test(text));
    }
  });
  let nut = buildNut({
      kieu: "to",
      chu: LABELS6.ok,
      x: x + 130.75,
      y: y + 292,
      onBam: () => qihaiPanel.confirm(),
      vao: vao,
    }),
    a9 = (down, slabElement) => {
      slabElement.replaceChildren();
      for (let childNode of down.childNodes) {
        if (childNode.nodeName === "BR") {
          slabElement.append(document.createElement("br"));
          continue;
        }
        let match = /mr-c-(\w+)/.exec(childNode.className || ""),
          span = document.createElement("span");
        span.textContent = childNode.textContent;
        if (match && LABELS[match[1]]) {
          span.className = LABELS[match[1]];
        }
        slabElement.append(span);
      }
    };
  function panelSau() {
    if (qihaiPanel.win.visible) {
      a9(qihaiPanel.up, slabElement);
      slabElement2.textContent = qihaiPanel.zhufu.textContent;
      a9(qihaiPanel.down, slabElement3);
      nut.datTat(qihaiPanel.ok.disabled);
    }
  }
  function buildAn2() {
    let visible = qihaiPanel.win.visible;
    qihaiPanel.win.root.classList.toggle("mkm-an", visible);
    win.el.classList.toggle("mkm-an", visible);
    if (visible && vao.classList.contains("hidden")) {
      vao.classList.remove("hidden");
      Q(vao);
      slabElement4.textContent = "";
    } else {
      if (!visible) {
        vao.classList.add("hidden");
      }
    }
    panelSau();
  }
  H(qihaiPanel, "refresh", panelSau);
  H(qihaiPanel, "onResult", panelSau);
  H(qihaiPanel, "confirm", panelSau);
  new MutationObserver(buildAn2).observe(qihaiPanel.win.root, {
    attributes: true,
    attributeFilter: ["class"],
  });
  buildAn2();
}
export { buildKh, buildLm };
