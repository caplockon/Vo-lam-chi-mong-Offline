import { b as c } from "../../character/character-panel-mobile-kit.js";
import "../../character/character-details-mobile-kit.js";
import {
  A as getWin,
  B as getThe,
  C as buildBang,
  F as buildNut,
  G as getTick,
  J as getTextContent,
  M as buildLopChuGiai,
  Q as buildLopThucDon,
  R as buildHopHoi,
  S as buildLopLoiBao,
  ea as getArea,
  p,
  q,
  t as buildAn,
  u as getBuff,
} from "../../ui-kit/mobile-window.js";
import {
  a as LABELS,
  c as PACKET,
  e as VALUE_600,
  f as VALUE_619,
  g as slot,
  h as VALUE_20,
  n as E,
  o as buildFace,
} from "../war-soul-window.js";
import "../../character/potential-points.js";
import "../../character/character-window.js";
import "../../character/other-attributes.js";
import "../../character/formula-details.js";
import "../../ui-kit/cross-server-mask.js";
import "../../ui-kit/stat-bar.js";
import "../../rendering/avatar-figure.js";
import "../../rendering/avatar-parts.js";
import "../../character/attribute-details.js";
import "../../rendering/canvas-image.js";
import "../../guild/guild-art.js";
import { a as LABELS2 } from "../../ui-kit/shared-labels.js";
import "../../ui-kit/dom-helpers.js";
import "../../ui-kit/text-format.js";
import "../../ui-kit/art-button.js";
import "../../ui-kit/ui-scale.js";
import "../../ui-kit/title-tooltip.js";
import "../../core/hotkeys-and-open-events.js";
import "../../core/core-packets.js";
import "../../ui-kit/tooltip-placement.js";
import "../../ui-kit/art-loader.js";
import "../../ui-kit/alert-dialog.js";
import "../../ui-kit/window-placement.js";
import "../../ui-kit/art-cache.js";
import "../../core/browser-support.js";
import "../../core/event-bus.js";
import "../../core/environment.js";
import "../../core/resource-decryption.js";
import "../../rendering/swf-frame-reader.js";
import "../../core/export-namespace.js";
import { buildQuy, buildShop } from "./2-build-shop.js";
var Lt = [
  [-38.5, -100.5],
  [48.5, -100.5],
  [110.5, -38.5],
  [110.5, 48.5],
  [48.5, 110.5],
  [-38.5, 110.5],
  [-100.5, 48.5],
  [-100.5, -38.5],
].map(([first, second]) => [first * 0.8, second * 0.8]);
var NUMBERS = { x: 480, y: 167, w: 288, h: 289 };
var VALUE_47 = 47;
function buildI(frame, M, x, y, w, h) {
  let S = q(p("div", "mchh-i mchh-i-" + M), { x: x, y: y, w: w, h: h });
  frame.append(S);
  return S;
}
function buildT(I, M, N, x, y, w, h) {
  let T = q(p("div", "mchh-t " + (N || ""), M), { x: x, y: y, w: w, h: h });
  I.append(T);
  return T;
}
function tt(neo, gem, price) {
  let { lines } = E(gem, price);
  buildLopChuGiai({
    neo: neo,
    w: 260,
    dong: lines.map((line) => ({ chu: line.map((item) => item.t).join(""), mau: line[0].c })),
  });
}
function buildMc(neo, holeGem, value47, { ten: ten = true, lv: R = true } = {}) {
  neo.textContent = "";
  if (!holeGem) {
    return "";
  }
  let face = buildFace(holeGem, { lv: false }),
    element = face.querySelector(".ch-name"),
    color = (element && element.style.color) || "#ffffff";
  if (element) {
    element.remove();
  }
  let mcElement = p("div", "mchh-mc");
  mcElement.style.transform = "scale(" + value47 / 60 + ")";
  mcElement.append(face);
  neo.append(mcElement);
  if (ten) {
    let nElement = p("div", "mchh-n", holeGem.name);
    nElement.style.color = color;
    neo.append(nElement);
    if (R) {
      let lvElement = p("div", "mchh-lv", "Lv. " + holeGem.level);
      neo.append(lvElement);
    }
  }
  return color;
}
function Ct(page) {
  return page.desc.classList.contains("hidden")
    ? []
    : (
        (page.desc.textContent || "")
          .slice((LABELS["战魂属性加成"] + "：").length)
          .match(/[^:：]+[:：]\s*-?[\d.]+%?/g) || []
      ).map((item) => item.trim());
}
function emitChienhonMNoi(I) {
  let record = {};
  I.bus.emit("chienhon:m-noi", record);
  let record2 = {};
  I.bus.emit("attr:m-noi", record2);
  if (!record.page || !record2.panel) {
    return;
  }
  I.addStyle("css/m/chien-hon.css");
  let O = buildAn2();
  sendLock(I, record, record2, O);
  buildOn(I, record, O);
  buildQuy(record);
  buildShop(record);
}
function Ht(I, M) {
  let N = M.view("chienhon"),
    item = M.win.tabs.items.get("chienhon");
  return !N || !item
    ? false
    : (I.addStyle("css/m/chien-hon.css"),
      sendLock(
        I,
        { page: N.m.page, charWin: M.win.root, tab: item.button },
        { panel: M.panel },
        buildAn2(),
        true,
      ),
      true);
}
function buildAn2() {
  let record = { the: false, bang: false, uu: "", cua: { the() {}, bang() {} } },
    set = new Set();
  record.xep = () => {
    let N = record.the && !(record.bang && record.uu === "bang"),
      O = record.bang && !(record.the && record.uu === "the");
    record.cua.the(N);
    record.cua.bang(O);
    let P = [...document.querySelectorAll(".mk-frame.mchh-win, .mk-frame.mchh-bang")]
      .filter((item) => !item.classList.contains("hidden"))
      .map((item) => parseInt(item.style.zIndex, 10));
    if (!P.length) {
      set.forEach((item) => item.classList.remove("mchh-an"));
      set.clear();
      return;
    }
    let R = Math.min(...P);
    for (let S of document.querySelectorAll(".mk-frame:not(.hidden):not(.mk-full)")) {
      if (!/mchh-/.test(S.className) && parseInt(S.style.zIndex, 10) < R) {
        S.classList.add("mchh-an");
        set.add(S);
      }
    }
  };
  return record;
}
function nt(I) {
  let M = false;
  return () => {
    if (!M) {
      M = true;
      queueMicrotask(() => {
        M = false;
        I();
      });
    }
  };
}
function sendLock(S, record, record2, a2, a3 = false) {
  let { page, charWin, tab } = record,
    hooks = page.hooks,
    win = getWin({
      tieuDe: LABELS2["人物属性"],
      x: 84,
      y: 51,
      w: 1108,
      h: 625,
      tieuDeW: 385,
      ten: "mchh-win",
      onDong: () => record2.panel.close(),
    });
  buildBang({ x: 94, y: 132, w: 1088, h: 534, vao: win.el });
  buildI(win.el, "sub", 289, 142, 880, 514);
  buildI(win.el, "bg1", 302, 152, 644, 494);
  buildI(win.el, "bg2", 308, 167, 632, 472);
  if (!a3) {
    buildI(win.el, "tui-khung", 308, 496, 632, 143);
    buildI(win.el, "tui-td", 313, 464, 622, 27);
    buildT(win.el, LABELS["战魂袋"], "mchh-reu mchh-giua", 477, 464, 324, 27);
  }
  buildI(win.el, "vong", NUMBERS.x, NUMBERS.y, NUMBERS.w, NUMBERS.h);
  buildI(win.el, "tt-khung", 956, 152, 206, 495);
  if (!a3) {
    buildI(win.el, "tt-khung2", 964, 321, 190, 238);
  }
  buildI(win.el, "diem", 325, 161, 127, 30);
  buildI(win.el, "diem-icon", 312, 159, 33, 33);
  let soElement = buildT(win.el, "0", "mchh-so mchh-giua", 355, 165, 90, 22);
  buildT(win.el, LABELS["战魂属性加成"], "mchh-vang", 964, 165, 190, 27).classList.add("mchh-giua");
  let vao = q(p("div", "mchh-abs"), { x: 0, y: 0, w: 0, h: 0 });
  win.el.append(vao);
  let ab = () =>
      [...charWin.querySelectorAll(".cp-menu > .cp-menu-btn")].filter(
        (item) => !item.classList.contains("hidden"),
      ),
    ac = () =>
      [...record2.panel.root.querySelectorAll(".wp-tabs > button")].filter(
        (item) => !item.classList.contains("hidden"),
      ),
    ad = () => {
      vao.textContent = "";
      let ax = ab(),
        ay = ac(),
        az = (aC) => (aC.textContent || "").trim(),
        the = getThe({
          ds: ax.map(az),
          x: 104,
          y: 142,
          kieu: "trai",
          vao: vao,
          chon: Math.max(0, ax.indexOf(tab)),
          onChon: (aC) => {
            the.datChon(Math.max(0, ax.indexOf(tab)));
            if (ax[aC] !== tab) {
              ax[aC].click();
            }
          },
        }),
        the2 = getThe({
          ds: ay.length ? ay.map(az) : [LABELS2["角色"]],
          x: ay.length > 2 ? 369 : 459.5,
          y: 84,
          kieu: "ngang",
          vao: vao,
          onChon: (aC) => {
            the2.datChon(0);
            if (ay[aC]) {
              ay[aC].click();
            }
          },
        });
    },
    ae = page.equipButtons.map((equipButton, index) => {
      let monElement = buildAn(getBuff(p("button", "mchh-mon"), 100, 31, { y: 15 }));
      monElement.type = "button";
      monElement.append(p("span", "", page.equipButtons[index].textContent));
      q(monElement, { x: index < 6 ? 316 : 832, y: 202 + 46 * (index % 6), w: 100, h: 31 });
      monElement.addEventListener("click", () => page.equipButtons[index].click());
      win.el.append(monElement);
      return monElement;
    }),
    list = [],
    record3 = null,
    record4 = { at: -1, t: 0 },
    ai = (kind, index) => (kind === "hole" ? page.holeGems[index] : page.bag.get(index)) || null,
    buildChon = () => {
      for (let ax of list) {
        ax.el.classList.toggle(
          "is-chon",
          !!record3 && record3.kind === ax.kind && record3.at === ax.at,
        );
      }
    },
    ak = (kind, index) => {
      let now = Date.now();
      if (kind === "bag" && record4.at === index && now - record4.t < 350 && ai(kind, index)) {
        record4 = { at: -1, t: 0 };
        record3 = null;
        buildChon();
        hooks.onBagDouble(index);
        return;
      }
      if (record3) {
        let drag = record3;
        record3 = null;
        buildChon();
        if (drag.kind === kind && drag.at === index) {
          return;
        }
        if (kind === "hole") {
          hooks.onHoleDrop(index, drag);
        } else {
          hooks.onBagDrop(index, drag);
        }
        return;
      }
      if (ai(kind, index)) {
        if (kind === "hole") {
          hooks.onHoleClick(index);
          return;
        }
        record4 = { at: index, t: now };
        record3 = { kind: kind, at: index };
        buildChon();
      }
    },
    sendLock = (neo, kind, slot) => {
      let gem = ai(kind, slot);
      if (!gem) {
        if (kind === "hole" && slot > page.open) {
          buildLopChuGiai({
            neo: neo,
            w: 260,
            dong: [{ chu: LABELS["需要" + slot + "阶装备才可以开启"] }],
          });
        }
        return;
      }
      let list = [{ chu: "Chú giải", onBam: () => tt(neo, gem) }];
      if (kind === "hole") {
        list.push({
          chu: "Chuyển lỗ",
          onBam: () => {
            record3 = { kind: kind, at: slot };
            buildChon();
          },
        });
      } else {
        if (slot >= VALUE_600 && slot <= VALUE_619) {
          list.push({
            chu: gem.locked ? LABELS["解锁"] : LABELS["锁定"],
            onBam: () =>
              S.socket.send(PACKET.Lock, (writer) => writer.i16(slot).u8(gem.locked ? 0 : 1)),
          });
        }
      }
      buildLopThucDon({ neo: neo, ds: list });
    },
    am = (neo, kind, slot) => {
      let gem = ai(kind, slot);
      if (gem) {
        tt(neo, gem);
      } else {
        if (kind === "hole" && slot > page.open) {
          buildLopChuGiai({
            neo: neo,
            w: 260,
            dong: [{ chu: LABELS["需要" + slot + "阶装备才可以开启"] }],
          });
        }
      }
    },
    buildO = (kind, slot, x, y) => {
      let neo = q(p("div", "mchh-o"), { x: x, y: y, w: VALUE_47, h: VALUE_47 });
      neo.dataset.vlTap = "1";
      neo.addEventListener("click", () => (a3 ? am(neo, kind, slot) : ak(kind, slot)));
      neo.addEventListener("contextmenu", (event) => {
        event.preventDefault();
        if (a3) {
          am(neo, kind, slot);
        } else {
          sendLock(neo, kind, slot);
        }
      });
      win.el.append(neo);
      list.push({ el: neo, kind: kind, at: slot });
      return neo;
    },
    ao = Lt.map(([first, second], index) =>
      buildO(
        "hole",
        index + 1,
        NUMBERS.x + NUMBERS.w / 2 + first - VALUE_47 / 2,
        NUMBERS.y + NUMBERS.h / 2 + second - VALUE_47 / 2,
      ),
    ),
    list2 = [],
    neo = null;
  if (!a3) {
    for (let index = 0; index < VALUE_20; index++) {
      list2.push(
        buildO(
          "bag",
          VALUE_600 + index,
          322 + 62 * (index % 10),
          506 + 67 * Math.floor(index / 10),
        ),
      );
    }
    neo = buildO("bag", slot, 1035, 332);
    buildT(
      win.el,
      LABELS[
        "放入要升级的【战魂】，点击【一键吞噬】将吞噬掉比该战魂等级低或同等级，且未【锁定】的战魂。"
      ],
      "mchh-slab",
      974,
      384,
      170,
      120,
    );
    buildNut({
      chu: LABELS["一键吞噬"],
      kieu: "nho",
      x: 974,
      y: 509,
      w: 170,
      khe: { y: 20 },
      vao: win.el,
      onBam: () => hooks.onDevourAll(),
    });
    buildNut({
      chu: LABELS["前往战魂"],
      kieu: "vang",
      x: 964,
      y: 569,
      w: 190,
      khe: { y: 20 },
      vao: win.el,
      onBam: () => hooks.onGo(),
    });
  }
  let area = getArea({
    x: 964,
    y: 202,
    w: 191,
    h: 108,
    dongCao: 54,
    kieu: "tron",
    vao: win.el,
    veDong: (ay, az, aA) => aA.append(p("div", "mchh-attr", ay)),
  });
  area.vs.node.style.top = "1px";
  let { tishi } = record;
  if (!a3) {
    let hopHoi = null,
      az = () => hopHoi && hopHoi.dong(),
      buildLine = (className, aD) => {
        let aE = p("div", className);
        aE.style.whiteSpace = "pre-line";
        aE.textContent = [...tishi.root.querySelectorAll(aD)]
          .map((item) => item.textContent)
          .join("\x0a");
        return aE;
      },
      chu = p("div", "mchh-tishi");
    chu.append(
      buildLine("mchh-tishi-cam", ".ch-tishi-head > div:not(.ch-tishi-title)"),
      buildLine("mchh-tishi-do", ".ch-tishi-warn > div"),
    );
    tishi.showUnlessMuted = () => {
      if (tishi.check.classList.contains("is-on") || hopHoi) {
        return;
      }
      let hopHoi2 = buildHopHoi({
        tieuDe: LABELS["温馨提示"],
        chu: chu,
        huy: null,
        dongY: LABELS["确定"],
        nenToi: true,
        tick: { chu: tishi.check.textContent || "", bat: false, onDoi: () => tishi.check.click() },
      });
      hopHoi = hopHoi2;
      hopHoi2.then(() => {
        hopHoi = null;
      });
    };
    new MutationObserver(() => {
      if (hopHoi && (win.el.classList.contains("hidden") || charWin.classList.contains("hidden"))) {
        az();
      }
    }).observe(win.el, { attributes: true, attributeFilter: ["class"] });
    new MutationObserver(() => hopHoi && charWin.classList.contains("hidden") && az()).observe(
      charWin,
      { attributes: true, attributeFilter: ["class"] },
    );
  }
  let buildVang = nt(() => {
    ae.forEach((item, index) => item.classList.toggle("is-chon", page.equip === index + 1));
    ao.forEach((neo, index) => {
      let aE = index + 1;
      buildMc(neo, page.holeGems[aE], VALUE_47, { ten: false });
      if (aE > page.open && !page.holeGems[aE]) {
        neo.append(p("div", "ch-lock mchh-khoa"));
      }
    });
    list2.forEach((neo, index) => buildMc(neo, page.bag.get(VALUE_600 + index), VALUE_47));
    if (neo) {
      buildMc(neo, page.bag.get(slot), VALUE_47);
    }
    soElement.textContent = page.point.textContent || "0";
    soElement.classList.toggle("hidden", page.point.classList.contains("hidden"));
    area.datDs(Ct(page));
    buildChon();
  });
  for (let aC of ["setInfo", "setBag", "setEquip"]) {
    c(page, aC, buildVang);
  }
  let element = a3 ? null : S.ui.querySelector(".chp-bagwin");
  a2.cua.the = (aD) => {
    if (aD && !win.mo) {
      ad();
      win.hien();
      buildVang();
    } else {
      if (!aD && win.mo) {
        record3 = null;
        win.an();
      }
    }
  };
  let buildOn = () => {
    let the =
      !charWin.classList.contains("hidden") &&
      page.visible &&
      !charWin.classList.contains("kf-on") &&
      !charWin.classList.contains("wp-on");
    charWin.classList.toggle("mchh-an", the);
    if (element) {
      element.classList.toggle("mchh-an", the);
    }
    if (the !== a2.the) {
      a2.the = the;
      a2.uu = the ? "the" : a2.uu;
      a2.xep();
    }
  };
  new MutationObserver(buildOn).observe(charWin, { attributes: true, attributeFilter: ["class"] });
  new MutationObserver(buildOn).observe(page.root, {
    attributes: true,
    attributeFilter: ["class"],
  });
  buildOn();
}
function buildOn(O, record, S) {
  let { board } = record,
    hooks = board.hooks,
    { askBox } = record,
    onChieuHon = hooks.onChieuHon;
  hooks.onChieuHon = () => {
    if (askBox.muted) {
      onChieuHon();
      return;
    }
    let aj = false;
    buildHopHoi({
      chu: LABELS["使用乾坤一掷，需要消耗200元宝，是否继续？"],
      dongY: LABELS["确定"],
      huy: LABELS["取消"],
      tick: {
        chu: LABELS["下次不弹出本提示"],
        onDoi: (ak) => {
          aj = ak;
        },
      },
      nenToi: true,
    }).then((result) => {
      if (result) {
        askBox.check.classList.add("is-on");
        onChieuHon();
        askBox.check.classList.toggle("is-on", aj);
      }
    });
  };
  let win = getWin({
    tieuDe: LABELS["战魂"],
    x: 140,
    y: 51,
    w: 1000,
    h: 624,
    tieuDeW: 385,
    ten: "mchh-bang",
    onDong: () => board.close(),
  });
  buildI(win.el, "bd-nen", 160, 90, 960, 563.5);
  let absElement = q(p("div", "mchh-abs"), { x: 0, y: 0, w: 0, h: 0 });
  win.el.append(absElement);
  let a5 = [190, 353, 516, 679, 842].map((x) => {
      let npcElement = q(p("div", "mchh-npc"), { x: x, y: 390, w: 100, h: 100 });
      win.el.append(npcElement);
      return npcElement;
    }),
    a6 = () =>
      board.npcButtons.forEach((npcButton, index) => {
        if (npcButton.parentElement !== a5[index]) {
          a5[index].append(npcButton);
        }
        let offsetWidth = npcButton.offsetWidth,
          offsetHeight = npcButton.offsetHeight;
        npcButton.style.setProperty(
          "--s",
          offsetWidth && offsetHeight
            ? String(Math.min(1, 92 / offsetWidth, 92 / offsetHeight))
            : "1",
        );
      }),
    khamElement = buildAn(getBuff(p("button", "mchh-kham"), 129, 65));
  khamElement.type = "button";
  q(khamElement, { x: 966, y: 409, w: 129, h: 65 });
  khamElement.append(p("span", "", "Khảm nạm"));
  khamElement.addEventListener("click", () => hooks.onInlay());
  buildI(win.el, "kham-d1", 1020, 443, 95, 41.3);
  buildI(win.el, "kham-d2", 959, 405, 41, 17.8);
  win.el.append(khamElement);
  let a8 = (chu, x, onBam) =>
    buildNut({
      chu: chu,
      kieu: "nho",
      x: x,
      y: 520,
      w: 164,
      vao: win.el,
      onBam: onBam,
      khe: { x: 30 },
    });
  a8(LABELS["橙色战魂"], 170, () => board.cardBtn.click());
  a8(LABELS["乾坤一掷战魂"], 364, () => board.chieuBtn.click());
  a8(LABELS["一键战魂"], 558, () => board.autoBtn.click());
  a8(LABELS["一键拾取"], 752, () => board.pickAllBtn.click());
  a8(LABELS["一键卖出"], 946, () => board.sellAllBtn.click());
  buildT(win.el, "Tích điểm", "mchh-nhan", 160, 609, 80, 27);
  buildT(win.el, "Đồng", "mchh-nhan", 906, 591, 60, 27);
  buildT(win.el, LABELS["战魂宝石"] || "Chiến Hồn Thạch", "mchh-nhan", 906, 625, 130, 27);
  let soElement = buildT(win.el, "0", "mchh-so", 239, 611.5, 140, 22),
    soElement2 = buildT(win.el, "0", "mchh-so", 957, 593.5, 150, 22),
    soElement3 = buildT(win.el, "0", "mchh-so", 1034, 627.5, 80, 22),
    tick = getTick({
      chu: LABELS["借力用力"],
      x: 172,
      y: 566,
      vao: win.el,
      onDoi: () => board.check.click(),
    });
  tick.el.classList.add("mchh-muon");
  buildNut({
    chu: LABELS["兑换"],
    kieu: "to",
    x: 384,
    y: 590,
    w: 164.3,
    vao: win.el,
    onBam: () => hooks.onExchange(),
  });
  buildNut({
    chu: LABELS["战魂规则"],
    kieu: "to",
    x: 558.3,
    y: 590,
    w: 164.3,
    vao: win.el,
    onBam: () => hooks.onRules(),
  });
  buildNut({
    chu: LABELS["战魂兑换"],
    kieu: "vang",
    x: 732.7,
    y: 590,
    w: 164.3,
    vao: win.el,
    onBam: () => hooks.onShop(),
  });
  let ad = 0,
    total = 0,
    af = 0,
    ag = nt(() => {
      soElement.textContent = String(ad);
      soElement2.textContent = getTextContent(total);
      soElement3.textContent = String(af);
    });
  c(board, "setPoint", (aj) => {
    ad = aj;
    ag();
  });
  c(board, "setCopper", (aj) => {
    total = aj;
    ag();
  });
  c(board, "setStone", (aj) => {
    af = aj;
    ag();
  });
  let buildVang = nt(() => {
    absElement.textContent = "";
    board.gems.slice(0, 20).forEach((gem, index) => {
      let x = 224 + 87 * (index % 10),
        y = 132 + 117 * Math.floor(index / 10),
        neo = q(p("div", "mchh-o"), { x: x, y: y, w: VALUE_47, h: VALUE_47 });
      neo.dataset.vlTap = "1";
      let color = buildMc(neo, gem, VALUE_47, { ten: false }),
        bdTenElement = q(p("div", "mchh-bd-ten", gem.name), {
          x: x - 9,
          y: y + 46.5,
          w: 65,
          h: 40,
        });
      bdTenElement.style.color = color;
      absElement.append(neo, bdTenElement);
      let aq = gem.quality === 1;
      neo.addEventListener("click", () => {
        if (aq) {
          hooks.onSell(gem.tid);
        } else {
          buildLopThucDon({
            neo: neo,
            ds: [
              { chu: LABELS["拾取"], onBam: () => hooks.onPick(gem.tid) },
              { chu: LABELS["卖出"], onBam: () => hooks.onSell(gem.tid) },
            ],
          });
        }
      });
      neo.addEventListener("contextmenu", (event) => {
        event.preventDefault();
        tt(neo, gem, gem.price);
      });
    });
    a6();
    tick.datBat(board.borrow);
    ag();
  });
  for (let aj of ["setData", "setNpcs", "setGems", "addGem", "removeGems"]) {
    c(board, aj, buildVang);
  }
  board.popText = (ak) => buildLopLoiBao(ak.textContent || "");
  let record2 = { open: board.open.bind(board), close: board.close.bind(board) };
  S.cua.bang = (ak) => {
    if (ak && !win.mo) {
      win.hien();
      buildVang();
      setTimeout(a6, 600);
    } else {
      if (!ak && win.mo) {
        win.an();
      }
    }
  };
  board.open = () => {
    record2.open();
    S.bang = true;
    S.uu = "bang";
    S.xep();
    buildVang();
  };
  board.close = () => {
    record2.close();
    S.bang = false;
    S.xep();
  };
}
export { Ht, buildI, buildMc, buildT, emitChienhonMNoi, nt, tt };
