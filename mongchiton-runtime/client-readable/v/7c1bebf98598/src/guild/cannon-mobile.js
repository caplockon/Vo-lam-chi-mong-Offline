import {
  A as getWin,
  F as buildNut,
  L as getLuckSo,
  p as h,
  q as i,
  r as buildChu,
} from "../ui-kit/mobile-window.js";
import { a as n } from "./cannon-window.js";
import { j as VALUE_502 } from "./cannon-packets.js";
import { a as LABELS, d as t } from "./siege-labels.js";
import "./guild-window.js";
import "../core/list-row.js";
import "../ui-kit/window-bands.js";
import "./guild-art.js";
import "../ui-kit/text-format.js";
import "../ui-kit/title-tooltip.js";
import "../core/core-packets.js";
import "../ui-kit/tooltip-placement.js";
import "../ui-kit/art-loader.js";
import "../ui-kit/touch-mode.js";
import "../ui-kit/alert-dialog.js";
import "../ui-kit/window-placement.js";
import { r as u } from "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import { x as getSrc } from "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
var NUMBERS = { x: 505, y: 151, w: 460, h: 459 },
  VALUE_21 = 21,
  D = (204 * NUMBERS.w) / 400,
  F = 1000 / 24;
function E(w) {
  return String(w || "").replace(/[\s:：]+$/u, "");
}
function J(rect, clientX, clientY, w, h) {
  let I = rect.width > 0 ? (clientX - rect.left) / rect.width : 0,
    K = rect.height > 0 ? (clientY - rect.top) / rect.height : 0;
  return { tx: Math.trunc(I * w), ty: Math.trunc(K * h) };
}
function buildT(vao, y, A, x, y2, w, h2) {
  let L = i(h("div", "mhs-t " + (A || ""), y), { x: x, y: y2, w: w, h: h2 });
  vao.append(L);
  return L;
}
function buildT2(vao, y, x, y2, w, I) {
  let K = i(h("div", "mhs-t" + (I ? " mhs-giua" : "")), { x: x, y: y2, w: w }),
    chu = buildChu(y, "the");
  chu.classList.add("mhs-nhan");
  K.append(chu);
  vao.append(K);
  return K;
}
function buildI(w, G) {
  let record = { npcId: 0, ammo: 0, name: "", price: 0, ready: false, w: 0, h: 0 },
    timer = 0,
    win = getWin({
      tieuDe: LABELS["炮弹购买"],
      x: 475,
      y: 51,
      w: 710,
      h: 634,
      tieuDeW: 289,
      ten: "mphao",
      onDong: () => ab(),
    }),
    vao = win.el;
  vao.append(i(h("div", "mhs-i mhs-i-phao-nen"), { x: 493, y: 89.75, w: 677, h: 576.5 }));
  let tElement = i(h("div", "mhs-t mhs-giua"), { x: 632, y: 102, w: 400 });
  tElement.append(buildChu(LABELS["火炮军团"], "the-chon"));
  vao.append(tElement);
  let image = i(h("img", "mphao-ban-do"), NUMBERS);
  image.alt = "";
  image.draggable = false;
  image.dataset.vlTap = "1";
  let absElement = h("div", "gd-abs sg-cannon-me");
  absElement.style.position = "absolute";
  let noElement = h("img", "mphao-no");
  noElement.alt = "";
  noElement.draggable = false;
  i(noElement, { w: D, h: D });
  vao.append(image, absElement, noElement);
  let matElement = i(h("img", "mphao-mat"), { x: 993, y: 172 });
  matElement.alt = "";
  matElement.draggable = false;
  vao.append(matElement);
  buildT2(vao, LABELS["攻城车种类"], 975, 329);
  let camElement = buildT(vao, "", "mhs-cam mhs-giua mhs-cat", 985, 357.5, 160);
  buildT2(vao, LABELS["攻城车威力"], 975, 396);
  let camElement2 = buildT(vao, "", "mhs-cam mhs-giua mhs-cat", 985, 424.5, 160);
  buildT2(vao, LABELS["落点误差范围"], 975, 463);
  let camElement3 = buildT(vao, "", "mhs-cam mhs-giua", 1095, 464.5, 60);
  buildT2(vao, LABELS["伤害溅射范围"], 975, 503);
  let camElement4 = buildT(vao, "", "mhs-cam mhs-giua", 1095, 504.5, 60);
  buildT2(vao, LABELS["现有炮弹数"], 975, 543);
  let soElement = buildT(vao, "", "mhs-so mhs-cam mhs-giua", 975, 579, 70);
  buildNut({
    chu: "Mua thêm",
    kieu: "nho",
    x: 1055,
    y: 570,
    w: 100,
    h: 40,
    vao: vao,
    onBam: () => {
      if (record.price > 0) {
        buy.mo(record.price, record.name, record.ammo);
      }
    },
  });
  let slabElement = buildT(
    vao,
    LABELS["鼠标移动到地图上点击后就会该点发炮发炮的10秒_new"],
    "mhs-slab mhs-xanh",
    514,
    625,
    640,
  );
  slabElement.style.lineHeight = "20px";
  image.addEventListener("click", (event) => {
    if (!record.ready || record.w <= 0 || record.npcId <= 0 || record.ammo <= 0) {
      return;
    }
    let af = J(image.getBoundingClientRect(), event.clientX, event.clientY, record.w, record.h);
    G.fire(record.npcId, record.ammo, af.tx, af.ty);
  });
  function buildAn() {
    if (timer !== 0) {
      clearInterval(timer);
      timer = 0;
    }
    noElement.classList.add("mhs-an");
  }
  function ab() {
    buildAn();
    buy.dong();
  }
  function buildAn2() {
    for (let ae of [camElement, camElement2, camElement3, camElement4, soElement]) {
      ae.textContent = "";
    }
    record.ready = false;
    record.price = 0;
    for (let af of [matElement, image, absElement]) {
      af.classList.add("mhs-an");
    }
  }
  let buy = (() => {
    let win = null,
      af = 0;
    return {
      get root() {
        return win ? win.el : null;
      },
      mo(ag, ah, ai) {
        af = ai;
        if (win) {
          win.huy();
        }
        win = getWin({
          tieuDe: LABELS["炮弹购买"],
          x: 415,
          y: 102,
          w: 450,
          h: 547,
          tieuDeW: 268,
          ten: "mhs-anh mhs-nho-dai mphao-mua",
        });
        win.el.dataset.stack = "modal";
        win.el.style.zIndex = "54";
        win.el.insertBefore(h("div", "mk-che"), win.el.firstChild);
        let vao = win.el;
        vao.append(i(h("div", "mhs-i mhs-i-mua-nen"), { x: 434, y: 139, w: 412, h: 416 }));
        let slabElement = buildT(
          vao,
          LABELS["AmmoBuyPanel#任何战争的背后"].replace(/<br\s*\/?>/gi, "\x0a"),
          "mhs-slab mhs-cam mhs-giua",
          455,
          145,
          370,
        );
        slabElement.style.whiteSpace = "pre-line";
        let matElement = i(h("img", "mphao-mat"), { x: 568, y: 236 });
        matElement.alt = "";
        matElement.src = getSrc("/res/ui/huopao/imgpaodan" + ai + ".png");
        vao.append(matElement);
        buildT(vao, ah, "mhs-giua mhs-cat", 550, 405, 180);
        buildT(vao, E(LABELS["AmmoBuyPanel#每颗炮弹售价"]), "mhs-ngoc", 490, 453.5);
        buildT(vao, String(ag), "mhs-so mhs-cam mhs-giua", 584, 456, 205);
        buildT(vao, E(LABELS["AmmoBuyPanel#购买数量"]), "mhs-ngoc", 490, 498);
        let luckSo = getLuckSo({ x: 590, y: 492, w: 100, khe: 5, min: 1, max: 999999, giaTri: 1 });
        vao.append(luckSo.el);
        buildNut({
          chu: LABELS["确定购买"],
          x: 435,
          y: 564,
          khe: { x: 10 },
          vao: vao,
          onBam: () => {
            let giaTri = luckSo.giaTri;
            this.dong();
            if (record.npcId > 0 && af > 0) {
              G.buy(record.npcId, af, giaTri);
            }
          },
        });
        buildNut({
          chu: LABELS["取消"],
          x: 645,
          y: 564,
          khe: { x: 10 },
          vao: vao,
          onBam: () => this.dong(),
        });
        win.hien();
      },
      open(ag, ah, ai) {
        this.mo(ag, ah, ai);
      },
      dong() {
        if (win) {
          win.huy();
          win = null;
        }
      },
      close() {
        this.dong();
      },
    };
  })();
  return {
    get root() {
      return vao;
    },
    buy: buy,
    isOpen: () => win.mo,
    npcId: () => record.npcId,
    ammo: () => record.ammo,
    open(npcId, ammo, name) {
      buildAn2();
      record.npcId = npcId;
      record.ammo = ammo;
      record.name = name;
      let ah = G.scene();
      record.w = ah ? ah.w : 0;
      record.h = ah ? ah.h : 0;
      win.hien();
      G.ask(npcId, ammo);
    },
    close() {
      win.an();
      ab();
    },
    setInfo(info) {
      if (!win.mo || info.ammo !== record.ammo) {
        return;
      }
      let af = G.scene();
      if (!af) {
        return;
      }
      record.w = af.w;
      record.h = af.h;
      record.price = info.price;
      u(image, "smallMap/" + af.pathName + ".jpg");
      image.classList.remove("mhs-an");
      let ag = G.self();
      if (ag && af.w > 0 && af.h > 0) {
        i(absElement, {
          x: NUMBERS.x + (ag.tx * NUMBERS.w) / af.w,
          y: NUMBERS.y + (ag.ty * NUMBERS.h) / af.h,
        });
        absElement.classList.remove("mhs-an");
      }
      camElement.textContent = record.name;
      camElement2.textContent = G.damageText ? G.damageText(info.damage) : t(info.damage);
      camElement3.textContent = info.miss + LABELS["格"];
      camElement4.textContent = info.scope + LABELS["格"];
      soElement.textContent = String(info.count);
      matElement.src = getSrc("/res/ui/huopao/img" + info.ammo + ".png");
      matElement.classList.remove("mhs-an");
      record.ready = true;
    },
    refresh() {
      if (win.mo && record.npcId > 0 && record.ammo > 0) {
        G.ask(record.npcId, record.ammo);
      }
    },
    explode(ammo, x, y) {
      if (!win.mo || ammo !== record.ammo || record.w <= 0 || record.h <= 0) {
        return;
      }
      buildAn();
      let ah = "/art/res/data/mc/paodan" + (VALUE_502 - (ammo % 2)) + ".swf/0.png";
      i(noElement, {
        x: NUMBERS.x + (x * NUMBERS.w) / record.w - D / 2,
        y: NUMBERS.y + (y * NUMBERS.h) / record.h - D / 2,
      });
      let ai = 1;
      noElement.src = getSrc(ah + "?frame=1");
      noElement.classList.remove("mhs-an");
      timer = setInterval(() => {
        ai++;
        if (ai > VALUE_21) {
          buildAn();
          return;
        }
        noElement.src = getSrc(ah + "?frame=" + ai);
      }, F);
    },
  };
}
function mt(w) {
  w.addStyle("css/m/hslk.css");
  n(buildI);
}
export { buildI as bangPhao, mt as dung, E as nhanGon, J as oDuoiCham };
