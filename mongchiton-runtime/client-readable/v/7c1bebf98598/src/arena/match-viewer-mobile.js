import { a as d, b as e, c as getInnerHTML, d as LABELS } from "../ui-kit/sect-emblem.js";
import {
  A as getWin,
  B as getThe,
  C as buildBang,
  D as getXem,
  F as buildNut,
  K as getInput,
  M as buildLopChuGiai,
  O as q,
  R as buildHopHoi,
  ea as getArea,
  p as t,
  q as u,
  t as buildAn,
  u as getBuff,
  z as buildFrame,
} from "../ui-kit/mobile-window.js";
import {
  c as VALUE_1,
  d as VALUE_2,
  e as VALUE_12,
  f as VALUE_22,
  i as G,
  j as getTextContent,
  k as K,
  o as L,
  p as M,
  q as N,
} from "./match-viewer-cards.js";
import { a as O } from "./match-viewer-labels.js";
import "../ui-kit/art-loader.js";
import { K as P } from "../login/character-creation.js";
import "../character/avatar-head-url.js";
import "../ui-kit/alert-dialog.js";
import "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
var I = (name) => String(name || "").replace(/^\s*\[[^\]]*\]\s*/, ""),
  perPage = 4;
function dt(xem, R) {
  xem.style.left = "auto";
  xem.style.right = R + "px";
  return xem;
}
function ct(tron, R) {
  tron.style.left = "calc(50% + " + R + "px)";
  return tron;
}
function buildT(vao, players, S, x, y, w, h) {
  let X = u(t("div", "mxt-t " + (S || ""), players), { x: x, y: y, w: w, h: h });
  vao.append(X);
  return X;
}
function buildTron(vao, chat, x, y, U, prev, w = 96, h = 96) {
  let tronElement = buildAn(
    getBuff(u(t("button", "mxt-tron", chat), { x: x, y: y, w: w, h: h }), w, h, { x: 8 }),
  );
  tronElement.type = "button";
  if (prev) {
    tronElement.setAttribute("aria-label", prev);
  }
  tronElement.addEventListener("click", U);
  vao.append(tronElement);
  return tronElement;
}
function buildDs(Y, a0, a1) {
  Y.addStyle("css/m/xem-tran.css");
  let win = getWin({ tieuDe: O.title, x: 40, y: 34, w: 1200, h: 667, tieuDeW: 300, ten: "mxt-ds" }),
    vao = win.el;
  new MutationObserver(() =>
    document.documentElement.classList.toggle("mxt-ds-mo", win.mo),
  ).observe(vao, { attributes: true, attributeFilter: ["class"] });
  let the = getThe({
      ds: [O.tab3v3, O.tabHslk],
      kieu: "trai",
      x: 60,
      y: 110,
      chon: 0,
      vao: vao,
      onChon: (bd) => a1.tab(bd === 0 ? VALUE_1 : VALUE_2),
    }),
    demElement = buildT(vao, "", "mxt-dem", 64, 262, 190, 50),
    xanhElement = buildT(vao, "", "mxt-xanh mxt-nho", 64, 312, 190, 30),
    neo = u(t("button", "mxt-luu-y"), { x: 60, y: 356, w: 200, h: 44 });
  neo.type = "button";
  neo.append(t("span", "mxt-ic", "i"), t("span", "", O.noteTip));
  getBuff(neo, 200, 44);
  q(neo, (xuyen) =>
    buildLopChuGiai({
      neo: neo,
      xuyen: xuyen,
      w: 380,
      dong: [{ chu: O.title, kieu: "dong" }, { kieu: "ke" }, { chu: O.note3v3, kieu: "mo-ta" }],
    }),
  );
  vao.append(neo);
  buildBang({ x: 256, y: 94, w: 970, h: 504, vao: vao });
  let vungElement = u(t("div", "mxt-vung"), { x: 262, y: 100, w: 958, h: 492 });
  vao.append(vungElement);
  let trongElement = u(t("div", "mxt-trong hidden"), { x: 262, y: 100, w: 958, h: 492 }),
    trongHinhElement = t("div", "mxt-trong-hinh");
  trongHinhElement.innerHTML = d;
  let trongTElement = t("div", "mxt-trong-t"),
    trongSElement = t("div", "mxt-trong-s"),
    trongHElement = t("div", "mxt-trong-h", O.emptyHint);
  trongElement.append(trongHinhElement, trongTElement, trongSElement, trongHElement);
  vao.append(trongElement);
  let dongHoElement = u(t("div", "mxt-dong-ho"), { x: 266, y: 606, w: 300, h: 50 }),
    vongElement = t("span", "mxt-vong"),
    ag = t("b", "");
  dongHoElement.append(
    vongElement,
    document.createTextNode(O.autoIn + "\x20"),
    ag,
    document.createTextNode("\x20s"),
  );
  vao.append(dongHoElement);
  let nut = buildNut({
      chu: "◀",
      kieu: "nho",
      x: 800,
      y: 606,
      w: 70,
      h: 48,
      nhan: O.prev,
      khe: 10,
      onBam: () => ao(page - 1),
      vao: vao,
    }),
    trangSoElement = buildT(vao, "", "mxt-trang-so mxt-giua", 872, 612, 96, 36),
    nut2 = buildNut({
      chu: "▶",
      kieu: "nho",
      x: 970,
      y: 606,
      w: 70,
      h: 48,
      nhan: O.next,
      khe: 10,
      onBam: () => ao(page + 1),
      vao: vao,
    });
  buildNut({
    chu: O.refresh,
    kieu: "nho",
    x: 1056,
    y: 606,
    w: 150,
    h: 48,
    khe: 10,
    onBam: () => a1.refresh(),
    vao: vao,
  });
  let page = 1,
    list = [],
    timer = 0;
  function ao(bd) {
    page = bd;
    ay();
  }
  let ap = () => (a0.list ? Math.floor((Date.now() - a0.list.at) / 1000) : 0),
    getTextContent2 = (row) => O.leftShort(row.left >= 0 ? N(row.left - ap()) : "—");
  function ar() {
    let bd = Math.max(0, a0.refreshAt - Date.now());
    ag.textContent = String(Math.ceil(bd / 1000));
    vongElement.innerHTML = getInnerHTML(bd / a0.refreshMs);
    for (let be of list) {
      be.el.textContent = getTextContent2(be.row);
    }
    if (!trongElement.classList.contains("hidden") && a0.list) {
      trongSElement.textContent = getTextContent(
        a0.listKind === VALUE_1 ? O.tab3v3 : O.tabHslk,
        a0.list.sched,
        ap(),
      );
    }
  }
  function buildPha(partyB, be) {
    let bf = t("i", "mxt-pha" + (be ? " is-b" : ""));
    if (LABELS[partyB]) {
      bf.style.backgroundImage = 'url("' + P(LABELS[partyB]) + "\x22)";
    }
    return bf;
  }
  function buildDoi(first, be, partyB, bg) {
    let bh = G(first, be),
      bi = t("div", "mxt-doi" + (bg ? " is-b" : "")),
      doiTElement = t("div", "mxt-doi-t");
    doiTElement.append(t("b", bg ? "mxt-lam" : "mxt-vang", I(bh.name)));
    if (bh.mates > 0) {
      doiTElement.append(t("small", "", O.mates(bh.mates)));
    }
    bi.append(buildPha(partyB, bg), doiTElement);
    return bi;
  }
  let w = 473,
    h = 232;
  function buildCd(row, index, bf) {
    let listKind = a0.listKind,
      tat = row.cap > 0 && row.viewers >= row.cap,
      vao = u(
        t("div", "mxt-cd" + (listKind === VALUE_2 ? " is-hs" : "") + (tat ? " is-day" : "")),
        { x: (index % 2) * (w + 12), y: Math.floor(index / 2) * (h + 14), w: w, h: h },
      ),
      cdTpElement = t("div", "mxt-cd-tp"),
      cdConElement = t("span", "mxt-cd-con", getTextContent2(row));
    list.push({ row: row, el: cdConElement });
    cdTpElement.append(
      t("b", "mxt-cd-so", String(bf)),
      t("span", "mxt-live", O.live),
      t("span", "mxt-sp"),
      cdConElement,
    );
    let cdMdElement = t("div", "mxt-cd-md");
    if (listKind === VALUE_1) {
      let [first, second] = L(row.name),
        cdTsElement = t("div", "mxt-cd-ts");
      cdTsElement.append(
        t("span", "mxt-vang", String(row.yellow)),
        document.createTextNode(":"),
        t("span", "mxt-lam", String(row.blue)),
      );
      cdMdElement.append(
        buildDoi(first, row.nY, row.partyY, false),
        cdTsElement,
        buildDoi(second, row.nB, row.partyB, true),
      );
    } else {
      let kiemElement = t("div", "mxt-kiem");
      kiemElement.innerHTML = e;
      let cdTenElement = t("div", "mxt-cd-ten");
      cdTenElement.append(
        t("b", "mxt-vang", row.name),
        t("small", "", O.peopleFight(row.fighters)),
        t("small", row.sword ? "" : "is-none", O.swordOf(row.sword || O.noSword)),
      );
      cdMdElement.append(kiemElement, cdTenElement);
    }
    let cdBtElement = t("div", "mxt-cd-bt"),
      bn = t("div", "mxt-vien" + (tat ? " is-day" : "")),
      bo = t("i");
    bo.style.width = (row.cap > 0 ? Math.min(100, (row.viewers * 100) / row.cap) : 0) + "%";
    bn.append(bo);
    cdBtElement.append(t("span", tat ? "mxt-do" : "", O.viewersOf(row.viewers, row.cap)), bn);
    vao.append(cdTpElement, cdMdElement, cdBtElement);
    buildNut({
      chu: tat ? O.full : O.watch,
      kieu: tat ? "nho" : "nho-vang",
      x: w - 136,
      y: h - 62,
      w: 120,
      h: 50,
      tat: tat,
      onBam: () => a1.go(listKind, row.id),
      vao: vao,
    });
    return vao;
  }
  function ay() {
    let bd = a0.listKind === VALUE_1;
    the.datChon(bd ? 0 : 1);
    let rows = a0.list ? a0.list.rows : [],
      bf = K(rows, page, perPage);
    page = bf.page;
    trangSoElement.textContent = bf.page + " / " + bf.pages;
    nut.datTat(bf.page <= 1);
    nut2.datTat(bf.page >= bf.pages);
    demElement.textContent = rows.length > 0 ? String(rows.length) : "";
    xanhElement.textContent = rows.length > 0 ? O.countLabel : a0.list ? O.none : "";
    list = [];
    vungElement.replaceChildren(
      ...bf.rows.map((row, index) => buildCd(row, index, bf.from + index + 1)),
    );
    trongElement.classList.toggle("hidden", rows.length > 0);
    if (rows.length === 0) {
      trongTElement.textContent = a0.list ? O.empty : O.loading;
      trongSElement.textContent = "";
      trongHElement.classList.toggle("hidden", !a0.list);
    }
    ar();
  }
  let vao2 = buildFrame({ full: true, ten: "mxt-hud", an: true, z: 31 }),
    topElement = u(t("div", "mxt-top mxt-sb"), { x: 0, y: 8, w: 600, h: 84 });
  vao2.append(topElement);
  let sbSideElement = t("div", "mxt-sb-side"),
    sbSideElement2 = t("div", "mxt-sb-side is-b"),
    sbMidElement = t("div", "mxt-sb-mid"),
    sbGioElement = t("div", "mxt-sb-gio");
  sbMidElement.append(t("div", "mxt-live", O.live), sbGioElement);
  topElement.append(sbSideElement, sbMidElement, sbSideElement2);
  let nut3 = buildNut({
    chu: "",
    kieu: "nho",
    x: 0,
    y: 98,
    w: 220,
    h: 44,
    vao: vao2,
    onBam: () => xem.classList.toggle("hidden"),
  });
  nut3.classList.add("mxt-top2");
  let xem = getXem({ x: 0, y: 150, w: 340, h: 300, kieu: "meo", vao: vao2 });
  xem.classList.add("mxt-ds-xem", "hidden");
  let cotElement = u(t("div", "mxt-cot"), { x: 10, y: 96, w: 206, h: 300 }),
    cotElement2 = dt(u(t("div", "mxt-cot"), { x: 0, y: 140, w: 206, h: 300 }), 10);
  vao2.append(cotElement, cotElement2);
  let xem2 = getXem({ x: 10, y: 96, w: 340, h: 250, kieu: "meo", vao: vao2 });
  xem2.classList.add("hidden");
  buildT(xem2, O.players, "mxt-cam mxt-nho", 14, 8, 300, 28);
  let area = getArea({
      x: 8,
      y: 38,
      w: 324,
      h: 204,
      dongCao: 46,
      khe: 4,
      kieu: "tron",
      vao: xem2,
      veDong: (bd, be, vao) => {
        buildT(
          vao,
          I(bd.name),
          "mxt-lam mxt-cat" + (bd.id === a0.follow ? " mxt-vang" : ""),
          6,
          6,
          280,
          34,
        );
      },
      onChon: (bd) => a1.follow(bd.id),
    }),
    chatElement = u(t("div", "mxt-chat"), { x: 10, y: 536, w: 440, h: 76 }),
    chatLogElement = u(t("div", "mxt-chat-log"), { x: 12, y: 12, w: 416, h: 52 });
  chatElement.append(chatLogElement);
  vao2.append(chatElement);
  let vao3 = ct(u(t("div", "mxt-ai"), { y: 626, w: 380, h: 82 }), -190);
  buildT(vao3, O.watching, "mxt-xanh mxt-nho mxt-giua", 10, 4, 360, 24);
  let tElement = u(t("div", "mxt-t mxt-giua mxt-cat mxt-ai-dong"), { x: 10, y: 30, w: 360, h: 44 }),
    vangElement = t("span", "mxt-vang mxt-to"),
    trangElement = t("span", "mxt-trang mxt-nho");
  tElement.append(vangElement, trangElement);
  vao3.append(tElement);
  vao2.append(vao3);
  let aR = ct(
      buildTron(vao2, "◀", 0, 626, () => a1.follow(M(a0.choices, a0.follow, -1)), O.prev, 90, 82),
      -290,
    ),
    aS = ct(
      buildTron(vao2, "▶", 0, 626, () => a1.follow(M(a0.choices, a0.follow, 1)), O.next, 90, 82),
      200,
    );
  dt(
    buildTron(vao2, O.chat, 0, 626, () => vao4.classList.toggle("hidden"), "", 130, 82),
    10,
  );
  let nut4 = buildNut({ chu: O.leave, kieu: "nho-vang", x: 10, y: 626, w: 170, h: 82, vao: vao2 });
  nut4.classList.add("mxt-roi");
  nut4.addEventListener("click", () => a1.leave());
  let vao4 = dt(getXem({ x: 0, y: 528, w: 640, h: 84, kieu: "meo", vao: vao2 }), 10);
  vao4.classList.add("hidden");
  let input = getInput({
    x: 12,
    y: 16,
    w: 360,
    h: 52,
    goiY: O.chatHint,
    toiDa: 90,
    vao: vao4,
    khe: { x: 10 },
  });
  input.input.addEventListener("keydown", (event) => event.stopPropagation());
  let onBam = () => {
    a1.say(input.giaTri);
    input.datGiaTri("");
  };
  input.input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      onBam();
    }
  });
  buildNut({
    chu: O.chatSend,
    kieu: "nho-vang",
    x: 384,
    y: 22,
    w: 112,
    h: 40,
    khe: { x: 10 },
    vao: vao4,
    onBam: onBam,
  });
  let nut5 = buildNut({
    chu: O.find,
    kieu: "nho",
    x: 508,
    y: 22,
    w: 112,
    h: 40,
    khe: { x: 10 },
    vao: vao4,
    onBam: () => {
      if (a1.follow(0, input.giaTri)) {
        input.datGiaTri("");
      }
    },
  });
  function buildThe(bd) {
    let be = a0.ent(bd.id),
      bf = bd.team === VALUE_22,
      vao = buildAn(
        getBuff(u(t("button", "mxt-the " + (bf ? "is-b" : "is-y")), { w: 206, h: 94 }), 206, 94, {
          y: 6,
        }),
      );
    vao.type = "button";
    vao.classList.toggle("is-dang", bd.id === a0.follow);
    vao.classList.toggle("is-chet", !!(be && be.dead));
    buildT(vao, I(bd.name), (bf ? "mxt-lam" : "mxt-vang") + " mxt-cat mxt-the-ten", 12, 4, 182, 32);
    let hpElement = u(t("div", "mxt-hp"), { x: 12, y: 38, w: 182, h: 14 }),
      bi = t("i");
    bi.style.width =
      (be && be.maxHp > 0 ? Math.max(0, Math.min(100, Math.round((be.hp * 100) / be.maxHp))) : 0) +
      "%";
    hpElement.append(bi);
    vao.append(hpElement);
    let bj = aZ(bd.name);
    if (bj) {
      buildT(vao, O.kd(bj.kills, bj.deaths), "mxt-xanh mxt-nho", 12, 56, 182, 30);
    }
    vao.addEventListener("click", () => a1.follow(bd.id));
    return vao;
  }
  function aZ(name) {
    if (!a0.info) {
      return null;
    }
    let be = (name) => String(name || "").replace(/\s+/g, "");
    return (
      [...a0.info.yellow.members, ...a0.info.blue.members].find(
        (item) => be(item.name) === be(name),
      ) || null
    );
  }
  let text = "";
  function buildHs() {
    let bd = a0.kind === VALUE_1,
      choice = a0.choices.find((choice) => choice.id === a0.follow);
    topElement.classList.toggle("is-hs", !bd);
    let buildSbN = (sbSideElement, bi, blue, bk) =>
      sbSideElement.replaceChildren(t("b", "mxt-sb-n " + bi, bk), t("b", "mxt-sb-ten " + bi, blue));
    if (bd) {
      sbGioElement.textContent = a0.info ? N(a0.info.remain) : "";
      buildSbN(
        sbSideElement,
        "mxt-vang",
        O.yellow,
        a0.info ? String(a0.info.yellow.objective) : "–",
      );
      buildSbN(sbSideElement2, "mxt-lam", O.blue, a0.info ? String(a0.info.blue.objective) : "–");
    } else {
      sbGioElement.textContent = a0.title;
      sbSideElement.replaceChildren();
      sbSideElement2.replaceChildren();
    }
    nut3.datChu(O.viewers(O.viewersOf(a0.viewers.total, a0.cap)));
    buildCam(xem, a0.viewers);
    cotElement.classList.toggle("hidden", !bd);
    cotElement2.classList.toggle("hidden", !bd);
    xem2.classList.toggle("hidden", bd);
    nut5.classList.toggle("hidden", bd);
    if (bd) {
      cotElement.replaceChildren(
        ...a0.choices.filter((choice) => choice.team === VALUE_12).map(buildThe),
      );
      cotElement2.replaceChildren(
        ...a0.choices.filter((choice) => choice.team !== VALUE_12).map(buildThe),
      );
    } else {
      let bh = a0.follow + ":" + a0.choices.map((choice) => choice.id).join(",");
      if (bh !== text) {
        text = bh;
        area.datDs(a0.choices, true);
      }
    }
    vangElement.textContent = choice ? I(choice.name) : "";
    trangElement.textContent =
      bd && choice ? " · " + (choice.team === VALUE_12 ? O.yellow : O.blue) : "";
    let disabled = a0.choices.length < 2;
    aR.disabled = disabled;
    aS.disabled = disabled;
  }
  function buildChatDong() {
    chatLogElement.replaceChildren(
      ...a0.chat.slice(-4).map((item) => {
        let chatDongElement = t("div", "mxt-chat-dong");
        if (item.name) {
          chatDongElement.append(t("span", "mxt-vang", item.name + ":\x20"));
        }
        chatDongElement.append(document.createTextNode(item.text));
        return chatDongElement;
      }),
    );
  }
  let hopHoi = null,
    chu = t("div", "mxt-ket"),
    vangElement2 = t("div", "mxt-vang", ""),
    xanhElement2 = t("div", "mxt-xanh", "");
  chu.append(vangElement2, xanhElement2);
  function b7() {
    if (!a0.end) {
      if (hopHoi) {
        let bd = hopHoi;
        hopHoi = null;
        bd.dong();
      }
      return;
    }
    vangElement2.textContent = a0.end.text;
    xanhElement2.textContent = O.endAuto(a0.end.left);
    if (!hopHoi) {
      hopHoi = buildHopHoi({
        tieuDe: O.title,
        chu: chu,
        dongY: O.endBack,
        huy: null,
        nutDongY: "vang",
      });
      let be = hopHoi;
      be.then((result) => {
        if (hopHoi === be) {
          hopHoi = null;
          if (result) {
            a1.leave();
          }
        }
      });
    }
  }
  let vao5 = buildFrame({ full: true, ten: "mxt-mine", an: true, z: 21 }),
    nut6 = buildNut({
      chu: "",
      kieu: "nho",
      x: 0,
      y: 150,
      w: 220,
      h: 40,
      vao: vao5,
      onBam: () => xem3.classList.toggle("hidden"),
    });
  nut6.classList.add("mxt-giua-ngang");
  let xem3 = getXem({ x: 0, y: 200, w: 340, h: 300, kieu: "meo", vao: vao5 });
  xem3.classList.add("mxt-giua-ngang", "hidden");
  function bb() {
    let mine = a0.mine;
    vao5.classList.toggle("hidden", !(mine.total > 0) || a0.on);
    nut6.datChu(O.viewers(mine.total));
    buildCam(xem3, mine);
  }
  function buildCam(xem, viewers) {
    let key = viewers.total + "|" + viewers.names.join("|");
    if (xem.dataset.key === key) {
      return;
    }
    xem.dataset.key = key;
    let bg = viewers.total - viewers.names.length;
    xem.replaceChildren(
      t("div", "mxt-cam mxt-nho", O.viewerList),
      ...viewers.names.map((name) => t("div", "mxt-lam mxt-nho", name)),
      ...(bg > 0 ? [t("div", "mxt-xanh mxt-nho", O.viewerMore(bg))] : []),
    );
  }
  return {
    listOpen: () => win.mo,
    perPage: perPage,
    render(bd) {
      switch (bd) {
        case "list-open":
          page = 1;
          win.hien();
          ay();
          window.clearInterval(timer);
          timer = window.setInterval(() => {
            if (win.mo) {
              ar();
            } else {
              window.clearInterval(timer);
            }
          }, 1000);
          break;
        case "list":
          ay();
          break;
        case "start":
          win.an();
          vao2.classList.remove("hidden");
          vao4.classList.toggle("hidden", a0.kind === VALUE_1);
          text = "";
          buildHs();
          buildChatDong();
          b7();
          bb();
          break;
        case "chat":
          buildChatDong();
          break;
        case "end":
          b7();
          break;
        case "mine":
          bb();
          break;
        case "stop":
          vao2.classList.add("hidden");
          b7();
          bb();
          break;
        default:
          if (a0.on) {
            buildHs();
          }
      }
    },
  };
}
export { perPage as LIST_PAGE, buildDs as makeView };
