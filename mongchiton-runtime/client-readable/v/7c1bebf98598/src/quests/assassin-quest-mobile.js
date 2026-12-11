import { a as getCuon } from "./quest-list-mobile-kit.js";
import "./quest-window-mobile-kit.js";
import { c as buildKe, d as buildThe } from "../shops/mall-mobile-kit.js";
import { c as g, d as buildHop } from "../items/bag-mobile-kit.js";
import {
  A as getWin,
  B as getThe,
  C as buildBang,
  F as buildNut,
  H as getMoneyBox,
  L as getLuckSo,
  Q as buildLopThucDon,
  ba as getHead,
  p as t,
  q as u,
  t as buildAn,
  u as getBuff,
} from "../ui-kit/mobile-window.js";
import {
  A as B,
  B as C,
  C as LABELS,
  E as I,
  a as LABELS2,
  p as N,
  u as O,
  v as P,
  w as getTextContent,
  x as R,
  y as S,
  z as getTextContent2,
} from "./assassin-quest.js";
import "./quest-tracker-art.js";
import { b as V, c as X } from "../shops/mall-store.js";
import "./quest-dialog-text.js";
import "../shops/mall-labels.js";
import "../shops/mall-packets.js";
import "./daily-quest-labels.js";
import "../items/expand-bag-prompt.js";
import "../items/item-menu.js";
import "../ui-kit/progress-bar.js";
import "../ui-kit/text-fit.js";
import "../ui-kit/tooltip-close-button.js";
import "../items/item-actions.js";
import "../items/item-store.js";
import "../items/item-descriptions.js";
import "../equipment/equipment-attributes.js";
import "../ui-kit/item-icon-url.js";
import "../ui-kit/item-icon.js";
import "../rewards/reward-text.js";
import { d as Y } from "../ui-kit/item-tooltip-bindings.js";
import "../ui-kit/art-button.js";
import "../ui-kit/rich-text.js";
import "../ui-kit/ui-scale.js";
import { a as a0 } from "../ui-kit/title-tooltip.js";
import { h as a1, i as a2 } from "../core/hotkeys-and-open-events.js";
import "../core/core-packets.js";
import "../ui-kit/tooltip-placement.js";
import "../ui-kit/art-loader.js";
import "../ui-kit/alert-dialog.js";
import "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import { x as getSrc } from "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
var VALUE_20303 = 20303,
  NUMBERS = [5, 10, 15, 20],
  VALUE_32767 = 32767,
  VALUE_5 = 5,
  iconPath = (a4) =>
    a4 && a4.icon > 0 ? getSrc("/res/data/ico_jpg/icon_" + Math.floor(a4.icon) + ".jpg") : "";
function getText(a4, a5, a6, x, y, w, h = 27) {
  let ab = u(t("div", "csm-t " + (a6 || ""), a5), { x: x, y: y, w: w, h: h });
  a4.append(ab);
  return ab;
}
function L(a4) {
  let win = getWin({ hoaVan: false, tieuDeW: 385, dong: false, ...a4 });
  g(win);
  return win;
}
function buildT(a4) {
  let cishaM = a4.game && a4.game.cishaM;
  if (!cishaM || !cishaM.panels) {
    return;
  }
  a4.addStyle("css/m/hanh-ly.css");
  a4.addStyle("css/m/nguyen-bao.css");
  a4.addStyle("css/m/cisha.css");
  let { env, on: a7 } = cishaM,
    record = {},
    id = 0,
    list = [],
    record2 = { rows: [], silver: 0, page: 1, perPage: NUMBERS[NUMBERS.length - 1], far: false },
    record3 = null,
    isOpen = (aF) => !!record[aF] && record[aF].w.mo,
    ae = (aF) => buildNut({ kieu: "vang", ...aF });
  function af(aF, aG, aH) {
    if (!record[aF]) {
      let w = aG.cuaSo({ onDong: () => !aG.silent && a7.sound(false) });
      record[aF] = { w: w, silent: !!aG.silent };
      aH(record[aF], w);
    }
    return record[aF];
  }
  function ag(aF) {
    let aG = record[aF],
      aH = aG.w.mo;
    aG.w.hien();
    if (!aH && !aG.silent) {
      a7.sound(true);
    }
  }
  function ah(key) {
    if (record[key]) {
      record[key].w.dong();
    }
  }
  function ai(aF) {
    return isOpen(aF)
      ? false
      : aF === "order" || aF === "reward"
        ? a1()
          ? (a7.notice(LABELS2["暂无数据"]), true)
          : false
        : a2();
  }
  function showOrder(record) {
    if (ai("order")) {
      return;
    }
    af(
      "order",
      {
        cuaSo: (aG) =>
          L({
            tieuDe: LABELS2["刺杀密令"],
            x: 300,
            y: 90,
            w: 680,
            h: 520,
            ten: "csm csm-order",
            ...aG,
          }),
      },
      (aG, aH) => {
        buildBang({ x: 320, y: 160, w: 640, h: 100, vao: aH.el });
        let tElement = u(t("div", "csm-t csm-xanh"), { x: 340, y: 168, w: 600, h: 84 });
        tElement.append(
          t("div", "csm-lead", LABELS2["别说大姐不帮你，要看你敢不敢去！"]),
          t("div", "csm-lead", LABELS2["拿人钱财替人消灾，你帮我杀了..."]),
        );
        aH.them(tElement);
        buildBang({ x: 320, y: 272, w: 640, h: 200, vao: aH.el });
        aG.body = u(t("div", "csm-order-body"), { x: 340, y: 280, w: 600, h: 184 });
        aH.them(aG.body);
        let aJ = ae({
          kieu: "vang",
          chu: LABELS2["五元宝刷新目标"],
          x: 330,
          y: 495,
          w: 300,
          vao: aH.el,
          onBam: () => a7.refreshTarget(),
        });
        a0(aJ, LABELS2["玩家消耗5元宝可以刷新刺杀信息。"]);
        buildNut({
          kieu: "to",
          chu: LABELS2["退出"],
          x: 830,
          y: 495,
          w: 120,
          vao: aH.el,
          onBam: () => aH.dong(),
        });
        buildNut({
          kieu: "to",
          chu: N.CANCEL,
          x: 645,
          y: 495,
          w: 170,
          vao: aH.el,
          onBam: () => a7.cancelTask(),
        });
      },
    ).body.replaceChildren(
      ...O(record).map((item) => {
        let dongElement = t("div", "csm-dong");
        dongElement.append(
          t("span", "csm-nhan", item.label),
          t("span", "csm-tri", item.value.trim()),
        );
        return dongElement;
      }),
    );
    ag("order");
  }
  function showExplain(aF, aG = null, aH = false) {
    let aI = aH ? "explainGT" : "explain",
      aJ = af(
        aI,
        {
          silent: true,
          cuaSo: (aL) =>
            L({
              tieuDe: LABELS2["刺杀说明"],
              x: 240,
              y: 40,
              w: 800,
              h: 640,
              ten: aH ? "csm csm-explain-gt" : "csm csm-explain",
              dong: true,
              ...aL,
            }),
        },
        (aL, aM) => {
          if (aH) {
            aM.el.insertBefore(t("div", "mk-che"), aM.el.firstChild);
          }
          buildBang({ x: 260, y: 100, w: 760, h: 410, vao: aM.el });
          aL.cuon = getCuon({ x: 275, y: 110, w: 730, h: 390, thanh: true });
          aM.them(aL.cuon.el);
          aL.accept = buildNut({
            kieu: "vang",
            chu: LABELS2["领取任务"],
            x: 540,
            y: 530,
            w: 200,
            vao: aM.el,
            onBam: () => al(aM),
          });
        },
      );
    aJ.accept.classList.toggle("hidden", !aF);
    let noi = aJ.cuon.noi;
    noi.replaceChildren(...R().map((item) => t("div", "csm-dan", item.trim())));
    if (aG) {
      noi.append(...aG.clues.map((clue) => t("div", "csm-tin", P(clue.kind, clue.text))));
    }
    ag(aI);
    aJ.cuon.capNhat(true);
  }
  function al(aF) {
    if (env.sceneId() === VALUE_20303) {
      a7.notice(S);
      return;
    }
    aF.dong();
    ah("intro");
    a7.goNpc();
  }
  function showIntro(intro, aG) {
    let aH = af(
      "intro",
      {
        cuaSo: (aI) =>
          L({
            tieuDe: LABELS2["刺杀说明"],
            x: 240,
            y: 40,
            w: 800,
            h: 640,
            ten: "csm csm-intro",
            dong: true,
            ...aI,
          }),
      },
      (aI, aJ) => {
        buildBang({ x: 260, y: 100, w: 760, h: 410, vao: aJ.el });
        aI.cuon = getCuon({ x: 275, y: 110, w: 730, h: 390, thanh: true });
        aJ.them(aI.cuon.el);
        ae({ chu: LABELS2["领取任务"], x: 300, y: 530, w: 200, vao: aJ.el, onBam: () => al(aJ) });
        buildNut({
          kieu: "to",
          chu: LABELS2["地下钱庄"],
          x: 540,
          y: 530,
          w: 200,
          vao: aJ.el,
          onBam: () => a7.openBank(),
        });
        buildNut({
          kieu: "to",
          chu: LABELS.GUIDE,
          x: 780,
          y: 530,
          w: 200,
          vao: aJ.el,
          onBam: () => showExplain(true, null, true),
        });
      },
    );
    record3 = { intro: intro, st: aG };
    env.askDefs([intro.silverItem]);
    buildDan();
    ag("intro");
    aH.cuon.capNhat(true);
  }
  function buildDan() {
    let intro = record.intro;
    if (!intro || !record3) {
      return;
    }
    let aG = I(record3.intro, record3.st),
      buildDan = (aL, aM) => t("div", "csm-dan" + (aL ? "\x20" + aL : ""), aM),
      aI = env.itemDef(aG.prize.item),
      introThuongElement = t("div", "csm-intro-thuong"),
      head = getHead({
        x: 0,
        y: 0,
        hinh: iconPath(aI),
        so: aG.prize.count,
        hienMot: true,
        nhan: aI ? aI.name : String(aG.prize.item),
        khe: 30,
      });
    Y(head.el, () => ({ id: aG.prize.item, count: aG.prize.count }));
    introThuongElement.append(
      head.el,
      ...aG.prizeLines.map((prizeLine) => buildDan("", prizeLine)),
    );
    intro.cuon.noi.replaceChildren(
      buildDan("csm-xanh", aG.lead),
      buildDan("csm-vang", LABELS.COND),
      ...aG.cond.map((item) => buildDan("", item)),
      ...(aG.noLeft ? [buildDan("csm-do", aG.noLeft)] : []),
      buildDan("csm-vang", LABELS.PLACE),
      buildDan("", aG.where),
      buildDan("csm-vang", LABELS.PRIZE),
      introThuongElement,
    );
    intro.cuon.capNhat(true);
  }
  function closeIntroIfOpen() {
    return isOpen("intro") ? (ah("intro"), true) : false;
  }
  function toggleExplain(aF, aG = null) {
    return isOpen("explain") ? (ah("explain"), false) : (showExplain(aF, aG), true);
  }
  function showReward(amount) {
    if (ai("reward")) {
      return;
    }
    let aG = af(
      "reward",
      {
        cuaSo: (aH) =>
          L({
            tieuDe: LABELS2["刺杀成功"],
            x: 320,
            y: 120,
            w: 640,
            h: 420,
            ten: "csm csm-reward",
            ...aH,
          }),
      },
      (aH, aI) => {
        buildBang({ x: 340, y: 190, w: 600, h: 230, vao: aI.el });
        aH.text = getText(aI.el, "", "csm-trang", 360, 205, 560, 100);
        getText(
          aI.el,
          LABELS2["碎银子：可以在地下钱庄兑换相应数额的金票"],
          "csm-vang",
          360,
          330,
          560,
          60,
        );
        ae({
          chu: LABELS2["确定领取"],
          x: 540,
          y: 445,
          w: 200,
          vao: aI.el,
          onBam: () => {
            aI.dong();
            a7.claim();
          },
        });
      },
    );
    aG.text.textContent = getTextContent(amount);
    ag("reward");
  }
  function showAvenge(aF) {
    if (aF.length > 0 && ai("avenge")) {
      return;
    }
    let aG = af(
      "avenge",
      {
        cuaSo: (aH) =>
          L({
            tieuDe: LABELS2["复仇成功"],
            x: 290,
            y: 100,
            w: 700,
            h: 520,
            ten: "csm csm-avenge",
            ...aH,
          }),
      },
      (aH, aI) => {
        buildBang({ x: 310, y: 170, w: 660, h: 90, vao: aI.el });
        getText(
          aI.el,
          LABELS2["手刃仇人，复仇成功的玩家，可以在以下道具中任选一样，作为你的奖励。"],
          "csm-xanh",
          330,
          178,
          620,
          74,
        );
        buildBang({ x: 310, y: 272, w: 660, h: 160, vao: aI.el });
        aH.grid = u(t("div", "csm-grid"), { x: 330, y: 282, w: 620, h: 140 });
        aI.them(aH.grid);
        ae({
          chu: LABELS2["领取"],
          x: 380,
          y: 455,
          w: 200,
          vao: aI.el,
          onBam: () => {
            if (id !== 0) {
              let picked = id;
              aI.dong();
              a7.avenge(picked);
            }
          },
        });
        let nut = buildNut({
          kieu: "to",
          chu: LABELS2["1元宝刷新"],
          x: 620,
          y: 455,
          w: 280,
          vao: aI.el,
          onBam: () => a7.refreshAvenge(),
        });
        a0(nut, LABELS2["点击后元宝刷新后，将扣除元宝，同时刷新复仇奖励"]);
      },
    );
    if (aF.length === 0) {
      aG.w.dong();
      return;
    }
    id = aF[0].id;
    list = aF;
    env.askDefs(aF.map((item) => item.item));
    renderAvenge();
    ag("avenge");
  }
  function renderAvenge() {
    let avenge = record.avenge;
    if (!avenge || list.length === 0) {
      return;
    }
    let aG = list.map((item, index) => {
      let aJ = env.itemDef(item.item),
        head = getHead({
          x: (index % VALUE_5) * 124,
          y: Math.floor(index / VALUE_5) * 70,
          hinh: iconPath(aJ),
          so: item.count,
          hienMot: true,
          nhan: aJ ? aJ.name : String(item.item),
          chon: item.id === id,
          khe: 30,
          onBam: () => {
            id = item.id;
            aG.forEach((item, index) => item.datChon(list[index].id === id));
          },
        });
      head.el.dataset.row = String(item.id);
      Y(head.el, () => ({ id: item.item, count: item.count }));
      return head;
    });
    avenge.grid.replaceChildren(...aG.map((item) => item.el));
  }
  function onDefs() {
    if (isOpen("intro")) {
      buildDan();
    }
    if (isOpen("bank")) {
      aA();
    }
    if (isOpen("avenge")) {
      renderAvenge();
    }
  }
  let hop = buildHop(),
    record4 = null;
  function showBank(aF) {
    if (ai("bank")) {
      return;
    }
    let flag = !isOpen("bank"),
      aH = af("bank", { cuaSo: () => null }, (aI) => buildGhi(aI));
    record2.rows = aF.rows;
    record2.silver = aF.silver;
    record2.far = !!aF.far;
    env.askDefs(aF.rows.map((row) => row.item));
    if (flag) {
      record2.perPage = NUMBERS[NUMBERS.length - 1];
    }
    record2.page = 1;
    ag("bank");
    aA();
    if (record4 && record4.row) {
      record4.silver = aF.silver;
      record4.refresh();
    }
    return aH;
  }
  function buildGhi(aF) {
    let { w, ds: aH } = buildKe({
      tieuDe: LABELS2["地下钱庄"],
      ten: "csm csm-bank",
      onDong: () => {
        a7.sound(false);
        aB();
        aH.datDs([]);
      },
      veDong: veDong,
    });
    aF.w = w;
    aF.ds = aH;
    getThe({ ds: [LABELS2["常用类"]], x: 119, y: 72, vao: w.el, chon: 0, onChon: () => {} });
    w.them(
      u(t("div", "mnb-ghi", LABELS2["兑换的物品有时间期限，请注意尽早使用。"]), {
        x: 240,
        y: 587,
        w: 800,
        h: 27,
      }),
    );
    let trangElement = t("div", "mnb-trang");
    w.them(trangElement);
    trangElement.append(
      u(t("div", "mhl-nhan-tien", LABELS2["每页显示"]), { x: 109, y: 639.5, w: 80, h: 27 }),
    );
    let neo = u(t("button", "mnb-moi"), { x: 194, y: 638, w: 90, h: 30 });
    neo.type = "button";
    neo.setAttribute("aria-label", LABELS2["每页显示"]);
    aF.moiSo = t("span", "", "");
    neo.append(aF.moiSo, t("i", "mnb-xo"));
    getBuff(neo, 90, 30);
    buildAn(neo);
    neo.addEventListener("click", () =>
      buildLopThucDon({
        neo: neo,
        w: 90,
        chon: NUMBERS.indexOf(record2.perPage),
        ds: NUMBERS.map((perPage) => ({
          chu: String(perPage),
          onBam: () => {
            record2.perPage = perPage;
            record2.page = 1;
            aA();
          },
        })),
      }),
    );
    trangElement.append(neo);
    let getSau = (aL, x, aN, aO) => {
      let neo = u(t("button", "mhl-mui " + aL), { x: x, y: 634, w: 17.5, h: 35 });
      neo.type = "button";
      neo.setAttribute("aria-label", aO);
      getBuff(neo, 17.5, 35, { x: 15 });
      neo.addEventListener("click", () => {
        record2.page += aN;
        aA();
      });
      trangElement.append(neo);
      return neo;
    };
    aF.truoc = getSau("mhl-mui-trai", 568, -1, LABELS2["上页"]);
    aF.sau = getSau("mhl-mui-phai", 695.5, 1, LABELS2["下页"]);
    aF.soTrang = u(t("div", "mhl-trang-o"), { x: 600.5, y: 636.5, w: 80, h: 30 });
    trangElement.append(aF.soTrang);
  }
  function veDong(aF, aG, aH) {
    aF.forEach((offer, index) => {
      let the = buildThe({
        j: index,
        id: offer.id,
        ten: getTextContent2(offer, env.itemDef(offer.item)),
        iconBig: (env.itemDef(offer.item) || {}).iconBig || 0,
        tip: () => B(offer),
        gioiHan: null,
        gia: offer.silver,
        tien: 0,
        chuMua: LABELS2["兑换"],
        tat: false,
        vang: false,
        onMua: () => (record2.far ? a7.notice(C) : buildMua(offer)),
      });
      the.querySelector(".mnb-gia-nhan").textContent = LABELS2["需要碎银子："];
      the.querySelector(".mnb-xu").style.display = "none";
      aH.append(the);
    });
  }
  function aA() {
    let bank = record.bank;
    if (!bank || !bank.w.mo) {
      return;
    }
    let aG = V(record2.rows, record2.page, record2.perPage);
    record2.page = aG.page;
    bank.soTrang.textContent = aG.page + "/" + aG.total;
    let aH = X(aG.page, aG.total);
    bank.truoc.disabled = !aH.prev;
    bank.sau.disabled = !aH.next;
    bank.moiSo.textContent = String(record2.perPage);
    let rows = [];
    for (let aJ = 0; aJ < aG.rows.length; aJ += 3) {
      rows.push(aG.rows.slice(aJ, aJ + 3));
    }
    bank.ds.datDs(rows);
  }
  function aB() {
    if (record4) {
      record4.row = null;
      record4 = null;
    }
    hop.dongHop();
  }
  function buildMua(row) {
    let win = hop.cuaSoHoi({
      tieuDe: LABELS2["物品兑换"],
      x: 413,
      y: 150,
      w: 454,
      h: 391,
      tieuDeW: 268,
      ten: "mtk-mua csm-mua",
      onDong: () => {
        record4 = null;
      },
    });
    g(win);
    let record = { row: row, silver: record2.silver, refresh: () => {} };
    record4 = record;
    buildBang({ x: 432, y: 200, w: 416, h: 141, vao: win.el });
    let aI = env.itemDef(row.item),
      head = getHead({
        x: 443,
        y: 211,
        hinh:
          aI && aI.iconBig > 0
            ? getSrc("/res/data/ico_big/ico" + Math.floor(aI.iconBig) + ".png")
            : "",
        nhan: getTextContent2(row, aI),
        vao: win.el,
      });
    Y(head.el, () => B(record.row));
    let buildMuaChu = (aQ, aR, aS, w, aU = "") => {
      let aV = u(t("div", "mtk-mua-chu " + aU, aQ), { x: aR + 323, y: aS + -41, w: w, h: 27 });
      win.them(aV);
      return aV;
    };
    getMoneyBox({ x: 513, y: 211, w: 324, h: 30, chu: getTextContent2(row, aI), vao: win.el });
    buildMuaChu(LABELS2["需要碎银子："], 190, 293.5, 100);
    getMoneyBox({ x: 613, y: 251, w: 224, h: 30, chu: row.silver, vao: win.el });
    buildMuaChu(LABELS2["兑换数量："], 110, 338, 175);
    let luckSo = getLuckSo({
      x: 613,
      y: 291,
      w: 114,
      khe: 10,
      min: 0,
      max: 999999,
      giaTri: 1,
      vao: win.el,
      onDoi: () => record.refresh(),
    });
    buildMuaChu(LABELS2["您的碎银子："], 110, 402, 175);
    let moneyBox = getMoneyBox({ x: 613, y: 355, w: 224, h: 30, chu: record.silver, vao: win.el }),
      muaChu = buildMuaChu("", 110, 447, 414, "mtk-giua"),
      muaChu2 = buildMuaChu(LABELS2["您的碎银子不足"], 110, 470, 414, "mtk-giua mtk-do"),
      nut = buildNut({
        kieu: "to",
        chu: LABELS2["兑换"],
        x: 540,
        y: 456,
        w: 200,
        vao: win.el,
        onBam: () => {
          let row = record.row;
          if (!row) {
            return;
          }
          let slot = Math.min(luckSo.giaTri, VALUE_32767);
          aB();
          a7.exchange(row.id, slot);
        },
      });
    record.refresh = () => {
      if (!record.row) {
        return;
      }
      let aQ = record.row.silver * luckSo.giaTri;
      muaChu.textContent = LABELS2["总共需花费："] + "\x20" + aQ;
      moneyBox.datChu(record.silver);
      let disabled = aQ > record.silver;
      muaChu2.classList.toggle("hidden", !disabled);
      nut.datTat(disabled);
    };
    record.refresh();
    win.hien();
  }
  function close(key) {
    ah(key);
  }
  function closeAll() {
    for (let key of Object.keys(record)) {
      ah(key);
    }
    aB();
  }
  Object.assign(cishaM.panels, {
    showOrder: showOrder,
    showExplain: showExplain,
    toggleExplain: toggleExplain,
    showReward: showReward,
    showAvenge: showAvenge,
    renderAvenge: renderAvenge,
    onDefs: onDefs,
    showBank: showBank,
    isOpen: isOpen,
    close: close,
    closeAll: closeAll,
    showIntro: showIntro,
    closeIntroIfOpen: closeIntroIfOpen,
  });
}
export { buildT as dung };
