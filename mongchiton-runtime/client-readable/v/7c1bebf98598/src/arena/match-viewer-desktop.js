import { a as d, c as getInnerHTML, d as LABELS } from "../ui-kit/sect-emblem.js";
import {
  c as VALUE_1,
  d as VALUE_2,
  e as VALUE_12,
  f as VALUE_22,
  i as l,
  j as getTextContent,
  k as n,
  o,
  p,
  q,
} from "./match-viewer-cards.js";
import { b as getTextContent2 } from "../social/team-art.js";
import { a as s, b as u, c as buildOff, d as w, f as buildWin } from "./arena-window-frame.js";
import { a as y } from "./match-viewer-labels.js";
import { K as z } from "../login/character-creation.js";
import "../character/avatar-head-url.js";
import { i as A } from "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/event-bus.js";
import "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
var M = (name) => String(name || "").replace(/^\s*\[[^\]]*\]\s*/, ""),
  perPage = 6;
function buildPha(party, C) {
  let D = s("i", "wt-pha" + (C ? " is-b" : ""));
  if (LABELS[party]) {
    D.style.backgroundImage = 'url("' + z(LABELS[party]) + "\x22)";
    D.title = getTextContent2(party);
  }
  return D;
}
function buildTip() {
  let tipElement = s("span", "wt-tip");
  tipElement.tabIndex = 0;
  let popElement = s("span", "wt-pop");
  popElement.append(s("b", "", y.title), document.createTextNode(" — " + y.note3v3));
  tipElement.append(s("span", "wt-ic", "i"), popElement);
  return tipElement;
}
function buildBtn(B, C, N) {
  B.addStyle("css/watch.css");
  let S = B.ui,
    { win, body } = buildWin("panel-btn", "wt-list", y.title, () => win.classList.add("hidden")),
    tabsElement = s("div", "ar-tabs wt-tabs"),
    tabElement = u("ar-tab", y.tab3v3, () => N.tab(VALUE_1)),
    tabElement2 = u("ar-tab", y.tabHslk, () => N.tab(VALUE_2));
  tabsElement.append(tabElement, tabElement2);
  let frameElement = w(s("div", "wt-frame"), 10, 24),
    hdElement = s("div", "wt-hd"),
    rowsElement = s("div", "wt-rows"),
    emptyElement = s("div", "wt-empty hidden"),
    emptyArtElement = s("div", "wt-empty-art");
  emptyArtElement.innerHTML = d;
  let emptyTElement = s("div", "wt-empty-t"),
    emptySElement = s("div", "wt-empty-s"),
    emptyHElement = s("div", "wt-empty-h", y.emptyHint);
  emptyElement.append(emptyArtElement, emptyTElement, emptySElement, emptyHElement);
  frameElement.append(hdElement, rowsElement, emptyElement);
  let footElement = w(s("div", "wt-foot"), 12, 374),
    noteElement = s("div", "wt-note");
  noteElement.append(buildTip(), s("span", "wt-note-t", y.noteShort));
  let countListElement = s("span", "wt-count-list"),
    batchBtn = u("ar-page-prev", "", () => as(page - 1)),
    pageElement = s("span", "wt-page"),
    batchBtn2 = u("ar-page-next", "", () => as(page + 1));
  batchBtn.setAttribute("aria-label", y.prev);
  batchBtn2.setAttribute("aria-label", y.next);
  let pagerElement = s("div", "wt-pager");
  pagerElement.append(batchBtn, pageElement, batchBtn2);
  let btnElement = u("ar-btn wt-refresh", y.refresh, () => N.refresh()),
    clockElement = s("span", "wt-clock"),
    ringElement = s("span", "wt-ring"),
    ao = s("b", "");
  clockElement.append(
    ringElement,
    document.createTextNode(y.autoIn + "\x20"),
    ao,
    document.createTextNode("\x20s"),
  );
  footElement.append(noteElement, countListElement, pagerElement, btnElement, clockElement);
  body.append(tabsElement, frameElement, footElement);
  S.append(win);
  let page = 1,
    list = [],
    timer = 0;
  function as(bk) {
    page = bk;
    buildActive();
  }
  let au = () => (C.list ? Math.floor((Date.now() - C.list.at) / 1000) : 0),
    getTextContent2 = (row) => (row.left >= 0 ? q(row.left - au()) : "—");
  function aw() {
    let bk = Math.max(0, C.refreshAt - Date.now());
    ao.textContent = String(Math.ceil(bk / 1000));
    ringElement.innerHTML = getInnerHTML(bk / C.refreshMs);
    for (let bl of list) {
      bl.left.textContent = getTextContent2(bl.row);
    }
    if (!emptyElement.classList.contains("hidden") && C.list) {
      emptySElement.textContent = getTextContent(
        C.listKind === VALUE_1 ? y.tab3v3 : y.tabHslk,
        C.list.sched,
        au(),
      );
    }
  }
  function ax(className, name) {
    return s("div", className, name);
  }
  function buildC(first, bl, partyB, bn) {
    let bo = l(first, bl),
      bp = s("div", "wt-c wt-team" + (bn ? " is-b" : "")),
      tElement = s("div", "wt-t");
    tElement.append(s("b", bn ? "wt-blue" : "ar-yellow", M(bo.name)));
    if (bo.mates > 0) {
      tElement.append(s("small", "", y.mates(bo.mates)));
    }
    bp.append(buildPha(partyB, bn), tElement);
    return bp;
  }
  function buildActive() {
    let listKind = C.listKind,
      bl = listKind === VALUE_1;
    tabElement.classList.toggle("is-active", bl);
    tabElement2.classList.toggle("is-active", !bl);
    frameElement.classList.toggle("is-hs", !bl);
    hdElement.replaceChildren(
      ...(bl
        ? [y.colNo, y.colYellow, y.colScore, y.colBlue, y.colLeft, y.colViewers, ""]
        : [y.colNo, y.colLine, y.colFighters, y.colSword, y.colLeft, y.colViewers, ""]
      ).map((name) => ax("wt-c", name)),
    );
    let rows = C.list ? C.list.rows : [],
      bn = n(rows, page, perPage);
    page = bn.page;
    pageElement.textContent = bn.page + " / " + bn.pages;
    buildOff(batchBtn, bn.page > 1);
    buildOff(batchBtn2, bn.page < bn.pages);
    countListElement.textContent = rows.length > 0 ? y.count(rows.length) : "";
    list = [];
    emptyElement.classList.toggle("hidden", rows.length > 0);
    if (rows.length === 0) {
      rowsElement.replaceChildren();
      emptyTElement.textContent = C.list ? y.empty : y.loading;
      emptySElement.textContent = "";
      emptyHElement.classList.toggle("hidden", !C.list);
      aw();
      return;
    }
    rowsElement.replaceChildren(
      ...bn.rows.map((row, index) => {
        let bq = row.cap > 0 && row.viewers >= row.cap,
          batchBtn = u(bq ? "ar-btn wt-go is-full" : "ar-btn wt-go", bq ? y.full : y.watch, () =>
            N.go(listKind, row.id),
          );
        buildOff(batchBtn, !bq);
        let cElement = s("div", "wt-c wt-no");
        cElement.append(s("b", "", String(bn.from + index + 1)), s("span", "wt-live", y.live));
        let cElement2 = s("div", "wt-c wt-kg"),
          bv = s("div", "wt-vien" + (bq ? " is-full" : "")),
          bw = s("i");
        bw.style.width = (row.cap > 0 ? Math.min(100, (row.viewers * 100) / row.cap) : 0) + "%";
        bv.append(bw);
        cElement2.append(s("span", bq ? "ar-red" : "", y.viewersOf(row.viewers, row.cap)), bv);
        let left = ax("wt-c wt-left", getTextContent2(row));
        list.push({ row: row, left: left });
        let by = s("div", "wt-dg" + (index % 2 ? " is-alt" : "") + (bq ? " is-full" : ""));
        if (bl) {
          let [first, second] = o(row.name),
            cElement3 = s("div", "wt-c wt-score");
          cElement3.append(
            s("span", "ar-yellow", String(row.yellow)),
            document.createTextNode(" : "),
            s("span", "wt-blue", String(row.blue)),
          );
          by.append(
            cElement,
            buildC(first, row.nY, row.partyY, false),
            cElement3,
            buildC(second, row.nB, row.partyB, true),
            left,
            cElement2,
            s("div", "wt-c wt-act"),
          );
        } else {
          by.append(
            cElement,
            ax("wt-c wt-line ar-yellow", row.name),
            ax("wt-c wt-n", y.people(row.fighters)),
            ax("wt-c wt-sword" + (row.sword ? "" : " is-none"), row.sword || y.noSword),
            left,
            cElement2,
            s("div", "wt-c wt-act"),
          );
        }
        by.lastChild.append(batchBtn);
        return by;
      }),
    );
    aw();
  }
  let hudElement = s("div", "wt-hud hidden"),
    topElement = s("div", "wt-top"),
    boxElement = s("div", "wt-box wt-sb"),
    sbSideElement = s("div", "wt-sb-side"),
    sbMidElement = s("div", "wt-sb-mid"),
    sbSideElement2 = s("div", "wt-sb-side is-b"),
    top1Element = s("div", "wt-top1");
  sbMidElement.append(s("div", "wt-live", y.live), top1Element);
  boxElement.append(sbSideElement, sbMidElement, sbSideElement2);
  let btnElement2 = u("ar-btn wt-mine-btn wt-top2", "", () =>
      boxElement2.classList.toggle("hidden"),
    ),
    boxElement2 = s("div", "wt-box wt-mine-list wt-view-list hidden");
  topElement.append(boxElement, btnElement2, boxElement2);
  let teamColElement = s("div", "wt-team-col wt-y"),
    teamColElement2 = s("div", "wt-team-col wt-b"),
    boxElement3 = s("div", "wt-box wt-hs"),
    hsListElement = s("div", "wt-hs-list"),
    inputElement = s("input", "wt-input wt-find");
  inputElement.placeholder = y.findHint;
  inputElement.maxLength = 20;
  let btnElement3 = u("ar-btn wt-find-btn", y.find, () => {
    if (N.follow(0, inputElement.value)) {
      inputElement.value = "";
    }
  });
  inputElement.addEventListener("keydown", (event) => {
    event.stopPropagation();
    if (event.key === "Enter") {
      btnElement3.click();
    }
  });
  let findRowElement = s("div", "wt-find-row");
  findRowElement.append(inputElement, btnElement3);
  boxElement3.append(
    s("div", "ar-label ar-orange wt-hs-title", y.players),
    hsListElement,
    findRowElement,
  );
  let boxElement4 = s("div", "wt-box wt-bar"),
    whoElement = s("div", "wt-who"),
    labelElement = s("div", "ar-label ar-blue20", y.watching),
    whoNameElement = s("span", "wt-who-name ar-yellow"),
    whoSubElement = s("span", "wt-who-sub"),
    whoLineElement = s("div", "wt-who-line");
  whoLineElement.append(whoNameElement, whoSubElement);
  whoElement.append(labelElement, whoLineElement);
  let batchBtn3 = u("ar-btn wt-step", "◀", () => N.follow(p(C.choices, C.follow, -1))),
    batchBtn4 = u("ar-btn wt-step", "▶", () => N.follow(p(C.choices, C.follow, 1)));
  batchBtn3.setAttribute("aria-label", y.prev);
  batchBtn4.setAttribute("aria-label", y.next);
  boxElement4.append(batchBtn3, whoElement, batchBtn4);
  let btnElement4 = u("ar-btn wt-leave", y.leave, () => N.leave()),
    boxElement5 = s("div", "wt-box wt-chat"),
    chatLogElement = s("div", "wt-chat-log"),
    inputElement2 = s("input", "wt-input wt-say");
  inputElement2.placeholder = y.chatHint;
  inputElement2.maxLength = 90;
  let btnElement5 = u("ar-btn", y.chatSend, () => {
    N.say(inputElement2.value);
    inputElement2.value = "";
  });
  inputElement2.addEventListener("keydown", (event) => {
    event.stopPropagation();
    if (event.key === "Enter") {
      btnElement5.click();
    }
  });
  let findRowElement2 = s("div", "wt-find-row wt-say-row");
  findRowElement2.append(inputElement2, btnElement5);
  boxElement5.append(chatLogElement, findRowElement2);
  let btnElement6 = u("ar-btn wt-chat-btn", y.chat, () => {
    boxElement5.classList.toggle("is-open");
    if (boxElement5.classList.contains("is-open")) {
      inputElement2.focus();
    }
  });
  hudElement.append(
    topElement,
    teamColElement,
    teamColElement2,
    boxElement3,
    boxElement5,
    btnElement6,
    boxElement4,
    btnElement4,
  );
  S.append(hudElement);
  let win2 = buildWin("second", "wt-end", y.title, null, { drag: false });
  win2.win.dataset.stack = "modal";
  let labelElement2 = s("div", "ar-label ar-yellow wt-end-text"),
    labelElement3 = s("div", "ar-label ar-blue20 wt-end-left"),
    btnElement7 = u("ar-btn wt-end-btn", y.endBack, () => N.leave());
  win2.body.append(labelElement2, labelElement3, btnElement7);
  S.append(win2.win);
  let mineElement = s("div", "wt-mine hidden"),
    btnElement8 = u("ar-btn wt-mine-btn", "", () => boxElement6.classList.toggle("hidden")),
    boxElement6 = s("div", "wt-box wt-mine-list hidden");
  mineElement.append(btnElement8, boxElement6);
  S.append(mineElement);
  function buildMem(bk) {
    let bl = C.ent(bk.id),
      bm = u("wt-mem" + (bk.id === C.follow ? " is-on" : ""), "", () => N.follow(bk.id)),
      bn = s("div", "wt-mem-name " + (bk.team === VALUE_22 ? "wt-blue" : "ar-yellow"), M(bk.name));
    bn.title = bk.name;
    let hpElement = s("div", "wt-hp");
    bm.classList.add(bk.team === VALUE_22 ? "is-b" : "is-y");
    let bp = s("i"),
      bq =
        bl && bl.maxHp > 0 ? Math.max(0, Math.min(100, Math.round((bl.hp * 100) / bl.maxHp))) : 0;
    bp.style.width = bq + "%";
    hpElement.append(bp);
    let br = bd(bk.name),
      memRowElement = s("div", "wt-mem-row");
    memRowElement.append(bn);
    if (br) {
      memRowElement.append(s("div", "wt-mem-kd", y.kd(br.kills, br.deaths)));
    }
    bm.append(memRowElement, hpElement);
    if (bl && bl.dead) {
      bm.classList.add("is-dead");
    }
    return bm;
  }
  function bd(name) {
    let info = C.info;
    if (!info) {
      return null;
    }
    let bm = (name) => String(name || "").replace(/\s+/g, "");
    for (let bn of [...info.yellow.members, ...info.blue.members]) {
      if (bm(bn.name) === bm(name)) {
        return bn;
      }
    }
    return null;
  }
  function buildHs() {
    let bk = C.kind === VALUE_1,
      choice = C.choices.find((choice) => choice.id === C.follow),
      choices = C.choices.filter((choice) => choice.team === VALUE_12),
      choices2 = C.choices.filter((choice) => choice.team !== VALUE_12);
    boxElement.classList.toggle("is-hs", !bk);
    let buildSbT = (sbSideElement, br, blue, choices, textContent) => {
      let sbTElement = s("div", "wt-sb-t");
      sbTElement.append(
        s("b", "wt-sb-name " + br, blue),
        s("small", "", choices.map((choice) => M(choice.name)).join(" · ")),
      );
      sbSideElement.replaceChildren(s("b", "wt-sb-n " + br, textContent), sbTElement);
    };
    if (bk) {
      top1Element.textContent = C.info ? q(C.info.remain) : "";
      buildSbT(
        sbSideElement,
        "ar-yellow",
        y.yellow,
        choices,
        C.info ? String(C.info.yellow.objective) : "–",
      );
      buildSbT(
        sbSideElement2,
        "wt-blue",
        y.blue,
        choices2,
        C.info ? String(C.info.blue.objective) : "–",
      );
      teamColElement.replaceChildren(...choices.map(buildMem));
      teamColElement2.replaceChildren(...choices2.map(buildMem));
    } else {
      top1Element.textContent = C.title;
      sbSideElement.replaceChildren();
      sbSideElement2.replaceChildren();
      hsListElement.replaceChildren(
        ...C.choices.map((choice) =>
          u("wt-hs-row" + (choice.id === C.follow ? " is-on" : ""), M(choice.name), () =>
            N.follow(choice.id),
          ),
        ),
      );
    }
    teamColElement.classList.toggle("hidden", !bk);
    teamColElement2.classList.toggle("hidden", !bk);
    boxElement3.classList.toggle("hidden", bk);
    btnElement2.textContent = y.viewers(y.viewersOf(C.viewers.total, C.cap));
    buildLabel(boxElement2, C.viewers);
    whoNameElement.textContent = choice ? M(choice.name) : "";
    whoSubElement.textContent =
      bk && choice ? "·\x20" + (choice.team === VALUE_12 ? y.yellow : y.blue) : "";
    let bp = C.choices.length < 2;
    buildOff(batchBtn3, !bp);
    buildOff(batchBtn4, !bp);
  }
  function buildChatLine() {
    chatLogElement.replaceChildren(
      ...C.chat.map((item) => {
        let chatLineElement = s("div", "wt-chat-line");
        if (item.name) {
          chatLineElement.append(s("span", "ar-yellow", item.name + ":\x20"));
        }
        chatLineElement.append(document.createTextNode(item.text));
        return chatLineElement;
      }),
    );
  }
  function bh() {
    if (!C.end) {
      win2.win.classList.add("hidden");
      return;
    }
    labelElement2.textContent = C.end.text;
    labelElement3.textContent = y.endAuto(C.end.left);
    if (win2.win.classList.contains("hidden")) {
      win2.win.classList.remove("hidden");
      A(win2.win);
    }
  }
  function bi() {
    let mine = C.mine;
    mineElement.classList.toggle("hidden", !(mine.total > 0));
    btnElement8.textContent = y.viewers(mine.total);
    buildLabel(boxElement6, mine);
  }
  function buildLabel(boxElement, viewers) {
    let key = viewers.total + "|" + viewers.names.join("|");
    if (boxElement.dataset.key === key) {
      return;
    }
    boxElement.dataset.key = key;
    let bn = viewers.total - viewers.names.length;
    boxElement.replaceChildren(
      s("div", "ar-label ar-orange", y.viewerList),
      ...viewers.names.map((name) => s("div", "wt-mine-name", name)),
      ...(bn > 0 ? [s("div", "ar-label ar-blue20", y.viewerMore(bn))] : []),
    );
  }
  return {
    listOpen: () => !win.classList.contains("hidden"),
    render(bk) {
      switch (bk) {
        case "list-open":
          page = 1;
          win.classList.remove("hidden");
          A(win);
          buildActive();
          window.clearInterval(timer);
          timer = window.setInterval(() => {
            if (win.classList.contains("hidden")) {
              window.clearInterval(timer);
            } else {
              aw();
            }
          }, 1000);
          break;
        case "list":
          buildActive();
          break;
        case "start":
          win.classList.add("hidden");
          hudElement.classList.remove("hidden");
          boxElement5.classList.remove("is-open");
          buildHs();
          buildChatLine();
          bh();
          break;
        case "chat":
          buildChatLine();
          break;
        case "end":
          bh();
          break;
        case "mine":
          bi();
          break;
        case "stop":
          hudElement.classList.add("hidden");
          bh();
          break;
        default:
          if (C.on) {
            buildHs();
          }
      }
    },
  };
}
export { perPage as LIST_PAGE, buildBtn as makeView };
