import {
  a as LABELS,
  b as e,
  c as buildNhan,
  d as buildDoan,
  e as m,
  g as buildXam,
  h as buildGrey,
  j as buildAn,
} from "../equipment/gem-mobile-kit.js";
import { A as getWin, F as buildNut } from "../ui-kit/mobile-window.js";
import { k as VALUE_2 } from "../equipment/equipment-packets.js";
import { c as getTextContent } from "../equipment/upgrade-progress.js";
import "../items/item-descriptions.js";
import "../equipment/equipment-attributes.js";
import "../ui-kit/item-icon-url.js";
import "../ui-kit/item-icon.js";
import "../rewards/reward-text.js";
import "../ui-kit/item-tooltip-bindings.js";
import "../ui-kit/art-button.js";
import "../ui-kit/ui-scale.js";
import "../ui-kit/title-tooltip.js";
import "../ui-kit/tooltip-placement.js";
import "../ui-kit/art-loader.js";
import "../ui-kit/alert-dialog.js";
import "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
function P(v) {
  v.addStyle("css/m/da-quy.css");
  v.addStyle("css/m/xa-loi.css");
  let w = false,
    y = (equip) => {
      if (!(w || !equip || !equip.amuletWash)) {
        w = true;
        buildAn(equip.amuletWash, () => D(equip.amuletWash));
      }
    };
  y(v.game.equip);
  v.bus.on("equip:ready", y);
}
function D(amuletWash) {
  let record = {},
    y = () => {
      let C = amuletWash.panel === VALUE_2 ? "tt" : "thuong";
      if (!record[C]) {
        record[C] = C === "tt" ? buildCs(amuletWash) : buildCs2(amuletWash);
      }
      return record[C];
    },
    z = () => Object.values(record).forEach((item) => item.win.an()),
    A = amuletWash.setPanelText.bind(amuletWash);
  amuletWash.setPanelText = (...C) => {
    let F = A(...C);
    if (amuletWash.visible) {
      let G = y();
      Object.values(record).forEach((item) => item !== G && item.win.an());
      if (!G.win.mo) {
        G.win.hien();
      }
      G.ve();
    }
    return F;
  };
  return {
    win: {
      hien: () => {
        z();
        y().win.hien();
      },
      an: z,
    },
    ve: () => y().ve(),
  };
}
function buildCs(amuletWash) {
  let win = getWin({
    tieuDe: getTextContent("#神龙护身符传说洗炼"),
    x: 64,
    y: 127,
    w: 550,
    h: 465,
    tieuDeW: 461,
    ten: "mxl-cs mxl-tay-tt",
    onDong: () => amuletWash.close(),
  });
  e("mxl-bg mxl-i-tt-nen", { x: 84, y: 169, w: 510, h: 318 }, "", win.el);
  let doan = buildDoan(win.el, 237, 189, 341, 100);
  m(
    doan,
    "<font color='" +
      LABELS.cam +
      "\x27>" +
      getTextContent("#洗炼规则") +
      "：</font><br><font color='" +
      LABELS.vang +
      "\x27>" +
      [
        getTextContent("#1.将神龙护身符放入洗炼框"),
        getTextContent("#2.请将洗练道具放入包裹"),
        getTextContent("#3.点“开始洗炼”按钮即可开始洗炼操作"),
      ].join("<br>") +
      "</font>",
  );
  let dongElement = e(
      "mdq-dong",
      { x: 237, y: 330, w: 170, h: 27 },
      getTextContent("#所有武功层数"),
      win.el,
    ),
    soElement = e("mdq-so", { x: 410, y: 328, w: 160, h: 30 }, "", win.el),
    doan2 = buildDoan(win.el, 237, 380, 341, 50);
  doan2.style.color = LABELS.xanh;
  let nut = buildNut({
      kieu: "nho",
      chu: "",
      x: 104,
      y: 189,
      w: 110,
      h: 40,
      vao: win.el,
      onBam: () => amuletWash.putBtn.click(),
    }),
    xam = buildXam({
      x: 131,
      y: 240,
      vao: win.el,
      lay: () => buildGrey(amuletWash.equipFace),
      onBam: () => (amuletWash.slot === 0 ? amuletWash.putBtn.click() : undefined),
    });
  buildNhan(win.el, getTextContent("#洗练道具"), 127, 382, 64);
  let xam2 = buildXam({ x: 131, y: 411, vao: win.el, lay: () => buildGrey(amuletWash.matFace) }),
    nut2 = buildNut({
      kieu: "to",
      chu: getTextContent("#开始洗炼"),
      x: 239,
      y: 507,
      w: 200,
      vao: win.el,
      onBam: () => amuletWash.startBtn.click(),
    }),
    M = () => {
      nut.datChu(amuletWash.putBtn.textContent);
      xam.ve();
      xam2.ve();
      nut2.datTat(amuletWash.startBtn.disabled);
      let match = /\+\s*(\d+)/.exec(amuletWash.level.textContent || "");
      dongElement.classList.toggle("hidden", !match);
      soElement.classList.toggle("hidden", !match);
      soElement.textContent = match ? "+" + match[1] + "\x20" + getTextContent("#层") : "";
      let flag = !amuletWash.done.classList.contains("hidden");
      doan2.classList.toggle("hidden", !flag);
      doan2.textContent = flag ? amuletWash.done.textContent : "";
    };
  L(amuletWash, win, M);
  return { win: win, ve: M };
}
function L(amuletWash, win, y) {
  for (let z of ["renderEquip", "renderMaterial", "setDone", "onInfo"]) {
    let A = amuletWash[z].bind(amuletWash);
    amuletWash[z] = (...C) => {
      let F = A(...C);
      if (win.mo) {
        y();
      }
      return F;
    };
  }
}
function buildCs2(amuletWash) {
  let win = getWin({
    tieuDe: getTextContent("#神龙护身符洗炼"),
    x: 64,
    y: 35,
    w: 544,
    h: 677,
    tieuDeW: 300,
    ten: "mxl-cs mxl-tay-luyen",
    onDong: () => amuletWash.close(),
  });
  e("mxl-bg mxl-i-tay-nen", { x: 91, y: 83, w: 508, h: 546 }, "", win.el);
  e("mxl-bg mxl-i-tay-info", { x: 103, y: 485, w: 484, h: 127 }, "", win.el);
  let doan = buildDoan(win.el, 238, 110, 341, 100);
  m(
    doan,
    "<font color='" +
      LABELS.cam +
      "\x27>" +
      getTextContent("#洗炼规则") +
      "：</font><br><font color='" +
      LABELS.vang +
      "\x27>" +
      [
        getTextContent("#1.将神龙护身符放入洗炼框"),
        getTextContent("#2.请将“辟邪剑谱”放入包裹"),
        getTextContent("#3.点“开始洗炼”按钮即可开始洗炼操作"),
      ].join("<br>") +
      "</font>",
  );
  let doan2 = buildDoan(win.el, 238, 338, 341, 135);
  m(
    doan2,
    "<font color='" +
      LABELS.cam +
      "\x27>" +
      getTextContent("#注意") +
      "：</font><br><font color='" +
      LABELS.vang +
      "\x27>" +
      [
        getTextContent("#只有神龙护身符才可以洗炼，洗炼后的护身") +
          getTextContent("#符的武功加成会随机发生变化，增加一层或") +
          getTextContent("#减少一层") +
          "！",
        getTextContent("#最低武功层数不低于10层，最高武功层数不") + getTextContent("#高于20层"),
      ].join("<br>") +
      "</font>",
  );
  let doan3 = buildDoan(win.el, 238, 205, 341, 25);
  doan3.style.color = LABELS.xanh;
  let nut = buildNut({
      kieu: "nho",
      chu: "",
      x: 111,
      y: 109,
      w: 102,
      h: 35,
      vao: win.el,
      onBam: () => amuletWash.putBtn.click(),
    }),
    xam = buildXam({
      x: 133,
      y: 161,
      vao: win.el,
      lay: () => buildGrey(amuletWash.equipFace),
      onBam: () => (amuletWash.slot === 0 ? amuletWash.putBtn.click() : undefined),
    });
  buildNhan(win.el, getTextContent("#辟邪剑谱"), 111, 499, 126);
  let xam2 = buildXam({ x: 135, y: 526, vao: win.el, lay: () => buildGrey(amuletWash.matFace) });
  e("mdq-dong", { x: 238, y: 517.5, w: 160, h: 27 }, getTextContent("#当前武功加成"), win.el);
  let dongElement = e(
      "mdq-dong",
      { x: 238, y: 552.5, w: 160, h: 27 },
      getTextContent("#所有武功层数"),
      win.el,
    ),
    soElement = e("mdq-so", { x: 400, y: 551, w: 163, h: 30 }, "", win.el),
    nut2 = buildNut({
      kieu: "to",
      chu: getTextContent("#开始洗炼"),
      x: 103,
      y: 637,
      w: 200,
      vao: win.el,
      onBam: () => amuletWash.startBtn.click(),
    }),
    nut3 = buildNut({
      kieu: "to",
      chu: getTextContent("#武功还原"),
      x: 385,
      y: 637,
      w: 200,
      vao: win.el,
      onBam: () => amuletWash.restoreBtn.click(),
    }),
    Q = () => {
      nut.datChu(amuletWash.putBtn.textContent);
      xam.ve();
      xam2.ve();
      nut2.datTat(amuletWash.startBtn.disabled);
      nut3.datTat(amuletWash.restoreBtn.disabled);
      let match = /\+\s*(\d+)/.exec(amuletWash.level.textContent || "");
      dongElement.classList.toggle("hidden", !match);
      soElement.classList.toggle("hidden", !match);
      soElement.textContent = match ? "+" + match[1] + "\x20" + getTextContent("#层") : "";
      let flag = !amuletWash.done.classList.contains("hidden");
      doan3.classList.toggle("hidden", !flag);
      doan3.textContent = flag ? amuletWash.done.textContent : "";
    };
  L(amuletWash, win, Q);
  return { win: win, ve: Q };
}
export { P as dung };
