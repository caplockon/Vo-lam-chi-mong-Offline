import {
  A as getWin,
  C as buildBang,
  F as buildNut,
  G as getTick,
  L as getLuckSo,
  T as buildThanh,
  ba as getHead,
  p as m,
  q as n,
  r as buildChu,
  u as getBuff,
  z as buildFrame,
} from "../../ui-kit/mobile-window.js";
import { p as PACKET, t as VALUE_3, u as VALUE_9 } from "../equipment-packets.js";
import {
  a as LABELS2,
  c as getTextContent2,
  d as B,
  k as getTextContent3,
} from "../upgrade-progress.js";
import "../../items/item-descriptions.js";
import "../equipment-attributes.js";
import { a as iconPath } from "../../ui-kit/item-icon-url.js";
import "../../ui-kit/item-icon.js";
import "../../rewards/reward-text.js";
import { d as F } from "../../ui-kit/item-tooltip-bindings.js";
import "../../ui-kit/art-button.js";
import "../../ui-kit/ui-scale.js";
import "../../ui-kit/title-tooltip.js";
import "../../ui-kit/tooltip-placement.js";
import "../../ui-kit/art-loader.js";
import "../../ui-kit/alert-dialog.js";
import "../../ui-kit/window-placement.js";
import "../../ui-kit/art-cache.js";
import "../../core/browser-support.js";
import "../../core/event-bus.js";
import "../../core/environment.js";
import "../../core/resource-decryption.js";
import "../../core/export-namespace.js";
var LABELS = {
  [LABELS2.orange]: "var(--mk-cam)",
  [LABELS2.green]: "var(--mk-xanh)",
  [LABELS2.red]: "var(--mk-do-tuoi)",
  [LABELS2.white]: "var(--mk-vang)",
  [LABELS2.yellow]: "var(--mk-vang)",
  [LABELS2.blue]: "rgb(30, 144, 255)",
  [LABELS2.purple]: "rgb(153, 51, 250)",
};
function Ht(joined) {
  let list = [];
  for (let L of B(joined)) {
    for (let text of L.text.split(/(\n)/)) {
      if (text !== "") {
        list.push({ text: text, color: L.color });
      }
    }
  }
  return list;
}
function Tt(joined) {
  let I = Ht(joined);
  if (I.length > 0 && I[0].color === LABELS2.orange) {
    let index = I.findIndex((item) => item.text === "\x0a");
    I = index >= 0 ? I.slice(index + 1) : I;
  }
  let list = [];
  for (let index = 0; index < I.length; index++) {
    let P = I[index];
    if (P.text !== "\x0a") {
      list.push(P);
      continue;
    }
    let R = I.slice(index + 1).find((item) => item.text !== "\x0a" && item.text.trim() !== ""),
      S = R ? R.text.trim()[0] : "",
      V = list[list.length - 1];
    if (!(!V || V.text.endsWith("\x0a") || !R)) {
      list.push({ text: S && S !== S.toUpperCase() ? "\x20" : "\x0a", color: V.color });
    }
  }
  return list;
}
function St(lhElement, I, L, M) {
  lhElement.textContent = "";
  for (let N of I) {
    let span = document.createElement("span");
    span.textContent = N.text;
    let color = L ? (N.color === LABELS2.red ? LABELS[LABELS2.red] : M) : LABELS[N.color] || M;
    span.style.color = color;
    lhElement.append(span);
  }
}
var map = new Map();
function Y() {
  for (let [first, second] of [...map]) {
    if (!first.isConnected) {
      map.delete(first);
    } else {
      if (first.offsetParent !== null) {
        map.delete(first);
        first.style.fontSize = second.co0 + "px";
        first.style.lineHeight = second.dong0 + "px";
        for (let co0 = second.co0; co0 > 13 && first.scrollHeight > second.cao + 1; co0--) {
          first.style.fontSize = co0 + "px";
          first.style.lineHeight = Math.round((co0 * second.dong0) / second.co0) + "px";
        }
      }
    }
  }
}
function nt(lhElement, cao, co0, dong0) {
  map.set(lhElement, { cao: cao, co0: co0, dong0: dong0 });
  Y();
  if (map.has(lhElement)) {
    setTimeout(Y, 400);
  }
}
var getTextContent = (textContent) =>
  String(textContent || "")
    .replace(/<br\s*\/?>/gi, "\x20")
    .replace(/<[^>]*>/g, "")
    .replace(/\s+/g, "\x20")
    .trim();
var G = (textContent) => getTextContent(textContent).replace(/[:：]\s*$/, "");
function u(vao, className, x, y, w, h, textContent) {
  let S = n(m("div", className, textContent), { x: x, y: y, w: w, h: h });
  if (vao) {
    vao.append(S);
  }
  return S;
}
function buildNhan(vao, I, y, textContent, w = 130, h = 27) {
  return u(vao, "mcg-nhan", I - w / 2, y, w, h, textContent);
}
function p(vao, x, y, onBam) {
  let N = null,
    head = getHead({ x: x, y: y, vao: vao, onBam: onBam });
  F(head.el, () => N);
  return {
    el: head.el,
    dat(R, S, V, X, a0) {
      N = R
        ? {
            id: R.id,
            count: (S && S.count) || 1,
            quality: S && S.quality,
            bind: S ? S.bind : undefined,
            inst: S && S.stars ? S : undefined,
          }
        : null;
      head.datDo(
        R
          ? {
              hinh: iconPath(R.icon),
              so: V ?? (S ? S.count : 1),
              pc: S && S.quality >= 2 ? S.quality : "",
              khoa: !!(S && S.bind),
              tat: !!X,
              chon: !!a0,
              nhan: R.name,
            }
          : { chon: !!a0 },
      );
    },
    datMat(store, S, V) {
      let X = store.def(S),
        count = store.countOf(S);
      this.dat(
        X,
        X ? { count: count, quality: 1, bind: false } : null,
        count > 1 ? count : "",
        count < V,
      );
    },
  };
}
function buildGt(vao, x, y, w) {
  return u(vao, "mcg-gt", x, y, w, 22);
}
function at(H, win, buildGrey) {
  H.root.style.display = "none";
  let M = H.open.bind(H);
  H.open = (...P) => {
    M(...P);
    win.hien();
    if (buildGrey) {
      buildGrey();
    }
    Y();
  };
  let N = H.close.bind(H);
  H.close = () => {
    let visible = H.visible;
    N();
    if (visible || win.mo) {
      win.an();
    }
  };
  if (H.visible) {
    win.hien();
  }
}
function et(forge, I, buildGrey) {
  let M = forge[I].bind(forge);
  forge[I] = (...N) => {
    let P = M(...N);
    buildGrey();
    Y();
    return P;
  };
}
function buildPhu(forge, win, L) {
  let phuElement = u(win.el, "mcg-phu hidden", L[0], L[1], L[2], L[3]),
    N = () => phuElement.classList.toggle("hidden", forge.cover.classList.contains("hidden"));
  if (typeof MutationObserver == "function") {
    new MutationObserver(N).observe(forge.cover, { attributes: true, attributeFilter: ["class"] });
  }
  N();
}
var record = null;
function buildTb(textContent) {
  if (!record) {
    let vao = buildFrame({ ten: "mcg-tb", z: 58 });
    vao.dataset.stack = "none";
    let hop = u(vao, "mcg-tb-hop hidden", 674, 278, 400, 92),
      chu = u(hop, "mcg-tb-chu", 33, 19, 334, 54);
    record = { hop: hop, chu: chu, t: 0 };
  }
  record.chu.textContent = textContent;
  record.hop.classList.remove("hidden");
  clearTimeout(record.t);
  record.t = setTimeout(() => record.hop.classList.add("hidden"), 2500);
}
function buildCho(wait) {
  let vao = buildFrame({ ten: "mcg-cho", z: 58 });
  vao.dataset.stack = "none";
  let choVongElement = u(vao, "mcg-cho-vong hidden", 240, 288, 171.5, 171.5),
    vao2 = u(vao, "mcg-cho-hop hidden", 465, 561, 350, 60),
    nhanElement = u(vao2, "mcg-nhan", 105, 4, 140, 27),
    element = buildThanh({
      x: 25,
      y: 37,
      w: 300,
      h: 8,
      chu: "khong",
      giaTri: 0,
      toiDa: 1,
      vao: vao2,
    }).el.querySelector(".mk-thanh-day"),
    R = null;
  wait.root.style.display = "none";
  wait.show = (textContent, duration) => {
    nhanElement.textContent = textContent;
    vao2.classList.remove("hidden");
    choVongElement.classList.remove("hidden");
    if (R) {
      R.cancel();
    }
    element.style.display = "";
    element.style.width = "0px";
    if (duration > 0 && typeof element.animate == "function") {
      R = element.animate([{ width: "0px" }, { width: "calc(100% - 2px)" }], {
        duration: duration,
        easing: "linear",
        fill: "forwards",
      });
    }
  };
  wait.hide = () => {
    if (R) {
      R.cancel();
      R = null;
    }
    vao2.classList.add("hidden");
    choVongElement.classList.add("hidden");
  };
}
function buildChe(H, onDong) {
  let win = getWin({ ...H, hoaVan: false, onDong: onDong });
  win.el.dataset.stack = "modal";
  win.el.style.zIndex = "54";
  win.el.insertBefore(m("div", "mk-che"), win.el.firstChild);
  return win;
}
function buildHoi(win, I) {
  win.el.classList.add("mcg-hoi", I ? "mcg-hoi-lon" : "mcg-hoi-nho");
  win.cs.insertBefore(
    u(
      null,
      "mcg-anh mcg-hoi-nen" + (I ? " mcg-chon-popup" : ""),
      -3.66,
      -11.56,
      I ? 621 : 452,
      I ? 454 : 332,
    ),
    win.cs.firstChild,
  );
}
function buildThe(vao, I, L, M) {
  let N = I.map((item, index) => {
    let [x, w] = L[index],
      neo = n(m("button", "mcg-the mcg-the" + w), { x: x, y: 67, w: w, h: 50 });
    neo.type = "button";
    neo.append(buildChu(item, "the"));
    getBuff(neo, w, 50, { x: 1 });
    neo.addEventListener("click", () => M(index));
    vao.append(neo);
    return neo;
  });
  return {
    datChon(P) {
      N.forEach((item, index) => {
        item.classList.toggle("is-chon", index === P);
        item.querySelector(".mk-chu").className =
          "mk-chu mk-chu--the" + (index === P ? "-chon" : "");
      });
    },
  };
}
var Et = {
  strengthen: { nen: "nen-ch", hop: [30, 113, 592, 516], kq: false, loai: "da" },
  restar: { nen: "nen-ttt", hop: [41, 124, 570, 491], kq: true, loai: "da" },
  reroll: { nen: "nen-ttt", hop: [41, 124, 570, 491], kq: true, loai: "da" },
  innate: { nen: "nen-ts", hop: [30, 113, 592, 516], kq: true, loai: "ts" },
  rows: { nen: "nen-dong", hop: [41, 124, 570, 491], kq: true, loai: "da" },
  values: { nen: "nen-dong", hop: [41, 124, 570, 491], kq: true, loai: "da" },
  engrave: { nen: "nen-cv", hop: [41, 124, 570, 491], kq: false, loai: "cv" },
};
var zt = {
  4: [
    [30, 124],
    [155, 170],
    [326, 170],
    [497, 124],
  ],
  3: [
    [30, 196],
    [227, 196],
    [424, 196],
  ],
};
function buildRen(H, forge, R) {
  let store = H.game.items.store,
    tabCount = forge.tabs.length,
    win = getWin({
      tieuDe: forge.titleText.textContent,
      x: 12,
      y: 35,
      w: 628,
      h: 677,
      tieuDeW: 300,
      ten: "mcg-ren " + R,
      onDong: () => forge.close(),
    }),
    vao = win.el;
  buildBang({ x: 32, y: 115, w: 588, h: 512, vao: vao });
  let anhElement = u(vao, "mcg-anh", 0, 0, 0, 0),
    key = "",
    the = buildThe(
      vao,
      forge.tabs.map((tab) => getTextContent2(tab.label)),
      zt[tabCount],
      (aw) => {
        if (aw !== forge.tab && !forge.store.busy()) {
          forge.showTab(aw);
        }
      },
    );
  u(vao, "mcg-pill", 331, 137, 96, 27, "Hướng dẫn");
  u(vao, "mcg-pill", 346.5, 265, 66, 27, "Chú ý");
  let nhanElement = n(m("button", "mcg-nhan mcg-nhan-nut"), { x: 61.5, y: 135, w: 55, h: 54 });
  nhanElement.type = "button";
  nhanElement.addEventListener("click", () => forge.onPut());
  vao.append(nhanElement);
  let a7 = p(vao, 59, 189, () => forge.onPut()),
    a8 = p(vao, 59, 346),
    nhan = buildNhan(vao, 89, 406, "Kết quả", 70),
    kqTrongElement = u(vao, "mcg-kq-trong", 64, 352, 50.375, 50.375),
    lhElement = u(vao, "mcg-lh mcg-buoc", 156, 174, 444, 81),
    lhElement2 = u(vao, "mcg-lh mcg-chuy", 156, 302, 446, 135),
    nhan2 = buildNhan(vao, 99.5, 463, "", 140),
    nhan3 = buildNhan(vao, 200, 463, "", 140),
    af = p(vao, 69.5, 490),
    ag = p(vao, 170, 490),
    ah = [0, 1, 2, 3].map(() => u(vao, "mcg-nhan-d", 0, 0, 140, 27)),
    ai = buildGt(vao, 0, 0, 200),
    aj = buildGt(vao, 0, 0, 200),
    thanh = buildThanh({ x: 378, y: 542.5, w: 222, h: 8, vao: vao }),
    thanh2 = buildThanh({ x: 332, y: 574.5, w: 258, h: 8, vao: vao }),
    am = false,
    luckSo = getLuckSo({
      x: 378,
      y: 565,
      w: 112,
      khe: 10,
      min: 0,
      max: 0,
      giaTri: 0,
      vao: vao,
      onDoi: (index) => ar(index),
    });
  luckSo.el.classList.add("mcg-so");
  let tick = getTick({
      chu: "",
      x: 378,
      y: 565,
      vao: vao,
      onDoi: (magic) => {
        forge.check.set(magic);
        forge.onCheck(magic);
        buildGrey();
      },
    }),
    nhanElement2 = u(vao, "mcg-nhan mcg-tick-chu", 418, 567.5, 190, 27),
    nut = buildNut({
      kieu: "to",
      chu: "",
      x: 233,
      y: 637,
      w: 200,
      vao: vao,
      onBam: () => forge.onStart(),
    });
  buildPhu(forge, win, [12, 91, 628, 621]);
  function ar(index) {
    if (am) {
      return;
    }
    if (index <= 0) {
      if (forge.check.on) {
        forge.check.set(false);
        forge.onCheck(false);
      }
      buildGrey();
      return;
    }
    if (!forge.check.on && (forge.check.set(true), forge.onCheck(true), !forge.check.on)) {
      buildGrey();
      return;
    }
    forge.onPickLucky(index);
    let ax = forge.luckyCount();
    if (ax > 0) {
      buildTb(
        getTextContent2("EquipStrengthen#使用幸运晶数量", [ax, ax * VALUE_3]).replace(/\s+%/, "%"),
      );
    }
    buildGrey();
  }
  function buildAnh(def) {
    let ax = Et[def.key];
    anhElement.className = "mcg-anh mcg-" + ax.nen;
    n(anhElement, { x: ax.hop[0], y: ax.hop[1], w: ax.hop[2], h: ax.hop[3] });
    let ay = ax.loai === "ts",
      az = ax.loai === "cv";
    a8.el.classList.toggle("hidden", !ax.kq);
    nhan.classList.toggle("hidden", !ax.kq);
    ag.el.classList.toggle("hidden", ay);
    nhan3.classList.toggle("hidden", ay);
    nhan2.style.left = (ay ? 111.5 : 99.5) - 70 + "px";
    af.el.style.left = (ay ? 81.5 : 69.5) + "px";
    let x = ay ? 191 : 254,
      list = [464.5, 499.5, 533, ay ? 565 : 571];
    ah.forEach((item, index) => {
      n(item, { x: x, y: list[index], w: ay ? 138 : 120 });
      item.classList.toggle("hidden", az && index === 3);
    });
    ah[3].style.height = ay ? "54px" : "27px";
    ah[3].classList.toggle("mcg-nhan-dong2", ay);
    n(ai, { x: ay ? 342 : 388, y: 467 });
    n(aj, { x: ay ? 342 : 388, y: 502 });
    ai.style.width = aj.style.width = (ay ? 240 : 205) + "px";
    n(thanh.el, ay ? { x: 332, y: 542.5, w: 258 } : { x: 378, y: 542.5, w: 222 });
    thanh2.el.classList.toggle("hidden", !ay);
    luckSo.el.classList.toggle("hidden", def.extra !== "lucky");
    tick.el.classList.toggle("hidden", def.extra !== "soul");
    nhanElement2.classList.toggle("hidden", def.extra !== "soul");
  }
  function buildGrey() {
    let def = forge.def,
      ax = Et[def.key];
    if (key !== def.key) {
      key = def.key;
      buildAnh(def);
      St(lhElement, Tt(def.steps()), true, "var(--mk-vang)");
      St(lhElement2, Tt(def.notes()), false, "var(--mk-cam)");
      nt(lhElement, 81, 18, 27);
      nt(lhElement2, 135, 15, 25);
    }
    the.datChon(forge.tab);
    let ay = ax.loai === "ts",
      az = ax.loai === "cv",
      slot = forge.slot !== 0 ? store.slots.get(forge.slot) : null,
      aB = slot ? store.def(slot.id) : undefined;
    nhanElement.textContent = forge.putBtn.textContent;
    a7.dat(aB, slot);
    if (ax.kq) {
      a8.dat(forge.ketQua && aB ? aB : undefined, forge.ketQua ? slot : null);
    }
    kqTrongElement.hidden = !(ax.kq && !(forge.ketQua && aB));
    let info = forge.info,
      max = info ? info.count : 0,
      aE = info !== null && store.countOf(def.material) >= max,
      aF = store.def(def.material),
      getTextContent4 = (lucky) => {
        let aK = store.def(lucky);
        return aK ? aK.name : "";
      };
    nhan2.textContent = getTextContent4(def.material);
    af.datMat(store, def.material, Math.max(max, 1));
    if (def.extra === "lucky") {
      nhan3.textContent = getTextContent4(PACKET.Lucky);
      ag.datMat(store, PACKET.Lucky, 1);
    } else {
      if (def.extra === "soul") {
        nhan3.textContent = getTextContent4(PACKET.SoulCharm);
        ag.datMat(store, PACKET.SoulCharm, 1);
      }
    }
    ah[0].textContent = getTextContent2("EquipStrengthenCanvas#本次操作消耗铜钱");
    ah[1].textContent = getTextContent2("EquipStrengthenCanvas#本次操作消耗材料");
    ah[2].textContent = getTextContent2("EquipStrengthenCanvas#本次操作成功几率");
    ah[3].textContent = ay
      ? G(getTextContent2("EquipInnateAttributeStrengCanvas#4"))
      : getTextContent4(PACKET.Lucky);
    let price = info ? info.cost : 0;
    ai.textContent = getTextContent3(price);
    ai.style.color = store.copper < price && info ? "var(--mk-do-tuoi)" : "";
    if (forge.slot === 0) {
      aj.textContent = getTextContent2("#请先放入装备");
      aj.style.color = "";
    } else {
      aj.textContent = getTextContent(getTextContent2(def.materialText, ["", max]));
      aj.style.color = aE ? "var(--mk-xanh)" : "var(--mk-do-tuoi)";
    }
    let aI = info ? Math.min(info.rate + forge.luckyCount() * VALUE_3, 100) : 0;
    thanh.datGiaTri(aI, 100);
    if (ay) {
      thanh2.datGiaTri(info ? info.extra : 0, 100);
    }
    if (def.extra === "lucky") {
      let max = Math.min(store.countOf(PACKET.Lucky), VALUE_9);
      am = true;
      luckSo.datMax(Math.max(max, 1));
      luckSo.datGiaTri(forge.check.on ? Math.min(forge.luckyCount(), max) : 0);
      am = false;
    } else {
      if (def.extra === "soul") {
        tick.datBat(forge.check.on);
        nhanElement2.textContent = def.luckyLabel ? getTextContent2(def.luckyLabel) : "";
      }
    }
    nut.datChu(forge.startBtn.textContent);
    nut.datTat(forge.startBtn.disabled);
  }
  et(forge, "render", buildGrey);
  forge.ketQua = false;
  let av = forge.takeOut.bind(forge);
  forge.takeOut = () => {
    forge.ketQua = false;
    av();
  };
  forge.store.onChange((aw, ax) => {
    if (aw === "result" && ax.op === forge.def.op && forge.visible && forge.slot !== 0) {
      forge.ketQua = true;
      buildGrey();
    }
  });
  et(forge, "setEquip", () => {
    forge.ketQua = false;
    buildGrey();
  });
  at(forge, win, buildGrey);
  buildGrey();
  return win;
}
export { G, at, buildChe, buildCho, buildHoi, buildNhan, buildRen, et, getTextContent, nt, p, u };
