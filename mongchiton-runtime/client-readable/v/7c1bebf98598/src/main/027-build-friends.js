import "./026-build-flower.js";
import { a as emitDazuoPair } from "../social/red-packets.js";
import {
  b as buildPsearch,
  c as VALUE_30018,
  d as VALUE_2017,
  e as afj,
  f as afk,
  g as afl,
  h as readRecord179,
  i as writeRecord2,
  j as FriendSearch,
} from "../social/friend-search.js";
import { a as getSrc4 } from "../character/avatar-picker.js";
import { b as afu } from "../social/friend-panels.js";
import { a as LABELS120 } from "../social/friend-labels.js";
import {
  D as VALUE_3015,
  P as kind3,
  Q as VALUE_2114,
  R as VALUE_373,
  b as VALUE_392,
  c as VALUE_393,
  d as VALUE_394,
  e as VALUE_396,
  f as VALUE_397,
  g as VALUE_398,
  i as VALUE_4072,
  m as VALUE_4022,
  n as VALUE_4032,
  o as VALUE_4042,
  p as VALUE_4052,
  q as VALUE_4062,
  r as VALUE_4102,
  s as VALUE_4112,
  t as VALUE_4122,
  v as VALUE_4142,
  w as VALUE_4162,
  x as VALUE_4172,
} from "../social/friend-state.js";
import {
  a as ahD,
  b as ahE,
  e as ahF,
  f as buildMenu,
  g as buildWin4,
} from "../chat/chat-window-frame.js";
import { o as ahI, q as ahK, r as ahL } from "../chat/emotes.js";
import { a as aif } from "../ui-kit/title-tooltip.js";
import { V as Scroll } from "../ui-kit/art-loader.js";
import { a as buildTouch3 } from "../ui-kit/touch-mode.js";
import { f as getBox } from "../ui-kit/alert-dialog.js";
import { i as ajU, s as buildMwBack, v as ak7 } from "../ui-kit/window-placement.js";
import { buildAddreq, buildFlower, cl, getTextContent24 } from "./026-build-flower.js";
var XEM_TIN = "Xem tin";
var MAT = "Mật";
var TO_DOI = "Tổ đội";
var MOI = "Mời";
var GIAO_DICH = "Giao dịch";
var XEM_HANG = "Xem hàng";
var CAU_HON = "Cầu hôn";
var _d = [
  {
    kind: kind3,
    label: LABELS120["好友"],
    add: LABELS120["FriendCanvas#添加好友"],
    note: "",
    head: [LABELS120["FriendCanvas#好友名称"], LABELS120["FriendCanvas#友好度"]],
  },
  {
    kind: VALUE_2114,
    label: LABELS120["黑名单"],
    add: LABELS120["BlackCanvas#添加黑名单"],
    note: LABELS120["BlackCanvas#自动过滤"],
  },
  {
    kind: VALUE_373,
    label: LABELS120["最近"],
    add: "",
    note: LABELS120["TempCanvas#系统自动记录"],
  },
];
var VALUE_206 = 20;
var VALUE_44 = 4;
var VALUE_2005 = 200;
var VALUE_50003 = 5000;
function readRecord184(reader) {
  let record = {
    id: reader.u32(),
    name: reader.str(),
    level: reader.u16(),
    online: false,
    line: reader.u8(),
    scene: reader.str(),
  };
  record.online = record.line !== 0;
  return record;
}
function buildFriends(al1, al2) {
  let al3 = (amH, amI) => al1.socket.send(amH, amI),
    map = new Map(
      _d.map((item) => [
        item.kind,
        new FriendSearch({
          send: (amI, amJ, page, amL, trim) =>
            al3(VALUE_4072, (writer) =>
              writeRecord2(writer.u8(item.kind), amI, amJ, page, amL, trim),
            ),
          noMatch: () => al1.bus.emit("notice", { type: 1, text: afj }),
        }),
      ]),
    );
  for (let amH of _d) {
    amH.list = map.get(amH.kind);
    amH.query = "";
  }
  let map2 = new Map(),
    map3 = new Map(),
    mate = { id: 0, name: "", online: false, favor: 0, head: 0 },
    set = new Set(),
    map4 = new Map(),
    tab = _d[0],
    alb = false,
    touch = buildTouch3(),
    ald = () => {
      if (alb && afu.haoHuu) {
        afu.haoHuu.ve();
      }
    },
    ale = (kind, leader) => {
      leader = String(leader || "").trim();
      if (leader) {
        al3(VALUE_392, (writer) => writer.u8(kind).str(leader));
      }
    },
    alf = (kind, id) => al3(VALUE_393, (writer) => writer.u8(kind).u32(id)),
    { win, body } = buildWin4("sx-friends", LABELS120["好友社交"], () => emitAudioPlay(false)),
    flower = buildFlower(al1, { friendWin: win }),
    psearch = buildPsearch(al1, win),
    topElement = ahD("div", "sx-top"),
    head1Element = ahD("img", "sx-head1");
  head1Element.alt = "";
  head1Element.draggable = false;
  let heartElement = ahD("div", "sx-heart"),
    head2Element = ahD("div", "sx-head2"),
    head2ImgElement = ahD("img", "sx-head2-img hidden");
  head2ImgElement.alt = "";
  head2ImgElement.draggable = false;
  let head2TextElement = ahD("span", "sx-head2-text");
  head2Element.append(head2ImgElement, head2TextElement);
  head2Element.addEventListener("click", () => {
    if (mate.id === 0) {
      getBox({ root: al1.ui, cls: "sx-fa", text: LABELS120["您目前还没有结婚"] });
    }
  });
  let xlElement = ahD("span", "sx-xl"),
    facesElement = ahD("div", "sx-faces"),
    facePickElement = ahD("div", "sx-face-pick hidden"),
    text = "",
    index = 0;
  function buildFace() {
    facesElement.replaceChildren(
      ...[...text].map((item, index2) => {
        let faceElement = ahE("sx-face", "", (event) => {
          event.stopPropagation();
          index = index2;
          facePickElement.style.left = 7 + index2 * 22 + "px";
          facePickElement.classList.toggle("hidden");
        });
        faceElement.style.backgroundImage = 'url("' + (ahI[Number(item)] || ahI[0]) + "\x22)";
        return faceElement;
      }),
    );
  }
  facePickElement.append(
    ...ahI.map((item, index2) => {
      let faceElement = ahE("sx-face", "", (event) => {
        event.stopPropagation();
        facePickElement.classList.add("hidden");
        if (text.length === 4) {
          let trim = text.slice(0, index) + index2 + text.slice(index + 1);
          al3(VALUE_396, (writer) => writer.str(trim));
        }
      });
      faceElement.style.backgroundImage = 'url("' + item + "\x22)";
      return faceElement;
    }),
  );
  let moodElement = ahD("input", "sx-mood");
  moodElement.type = "text";
  moodElement.maxLength = VALUE_3015;
  let text2 = "",
    alz = () => {
      moodElement.value = text2 || LABELS120["今日心情描述文字，点击本处修改"];
    };
  alz();
  moodElement.addEventListener("focus", () => {
    moodElement.value = "";
  });
  moodElement.addEventListener("blur", () => {
    let text = moodElement.value.trim();
    if (text === "") {
      alz();
    } else {
      if (text !== text2) {
        al3(VALUE_397, (writer) => writer.str(text));
      }
    }
  });
  moodElement.addEventListener("keydown", (event) => {
    event.stopPropagation();
    if (event.key === "Enter" || event.key === "Escape") {
      if (event.key === "Escape") {
        moodElement.value = "";
      }
      moodElement.blur();
    }
  });
  topElement.append(
    head1Element,
    heartElement,
    head2Element,
    xlElement,
    facesElement,
    facePickElement,
    moodElement,
  );
  let tabsElement = ahD("div", "sx-tabs"),
    tabs = [..._d],
    map5 = new Map();
  function buildTab() {
    tabsElement.replaceChildren(
      ...tabs.map((tab) => {
        let tabElement = map5.get(tab);
        if (!tabElement) {
          tabElement = ahE("sx-tab sx-frame", tab.label, () => chonThe(tab));
          map5.set(tab, tabElement);
        }
        return tabElement;
      }),
    );
  }
  function chonThe(tab2) {
    if (tab2.custom && tab2.custom.allow && tab !== tab2 && !tab2.custom.allow()) {
      return;
    }
    let amJ = tab !== tab2;
    tab = tab2;
    if (amJ) {
      inputElement.value = tab2.query || "";
      scroll.update(0);
      amb();
    }
    buildActive();
  }
  let searchElement = ahD("div", "sx-search"),
    fieldElement = ahD("div", "sx-field sx-frame"),
    inputElement = ahD("input", "sx-input sx-search-input");
  inputElement.type = "search";
  inputElement.maxLength = VALUE_2017;
  inputElement.placeholder = LABELS120["请输入名字"];
  inputElement.autocomplete = "off";
  inputElement.spellcheck = false;
  fieldElement.append(inputElement);
  let searchBtnElement = ahE("sx-search-btn", "", () => emitNotice(true));
  aif(searchBtnElement, LABELS120["搜索"]);
  searchBtnElement.setAttribute("aria-label", LABELS120["搜索"]);
  searchElement.append(fieldElement, searchBtnElement);
  let timer = 0;
  function emitNotice(amI) {
    clearTimeout(timer);
    if (!amI) {
      timer = setTimeout(() => emitNotice(true), VALUE_30018);
      return;
    }
    let record = tab,
      query = inputElement.value;
    if (afl(query) === afl(record.query || "")) {
      record.query = query;
      return;
    }
    record.query = query;
    let amL = ama(record);
    if (amL) {
      amL.setQuery(query);
    } else {
      if (record.custom && typeof record.custom.search == "function") {
        let amM = afl(query);
        if (record.custom.search(amM) === 0 && amM !== "") {
          al1.bus.emit("notice", { type: 1, text: afj });
        }
      }
    }
    scroll.update(0);
    buildActive();
  }
  inputElement.addEventListener("input", () => emitNotice(false));
  inputElement.addEventListener("keydown", (event) => {
    event.stopPropagation();
    if (event.key === "Enter") {
      emitNotice(true);
    } else {
      if (event.key === "Escape") {
        inputElement.value = "";
        emitNotice(true);
      }
    }
  });
  let parent = ahD("div", "sx-canvas"),
    listHeadElement = ahD("div", "sx-list-head"),
    colNameElement = ahD("span", "sx-col-name", LABELS120["FriendCanvas#好友名称"]),
    colWhereElement = ahD("span", "sx-col-where", LABELS120["FriendCanvas#友好度"]);
  listHeadElement.append(colNameElement, colWhereElement);
  let viewport = ahD("div", "sx-list"),
    content = ahD("div", "sx-list-inner"),
    listPadElement = ahD("div", "sx-list-pad");
  viewport.append(content);
  let noteElement = ahD("div", "sx-note"),
    btn2Element = ahE("sx-btn2 sx-frame sx-add", "", () =>
      tab.custom ? am6(tab) : psearch.open(tab.kind),
    );
  parent.append(listHeadElement, viewport, noteElement, btn2Element);
  let scroll = new Scroll({
    parent: parent,
    viewport: viewport,
    content: content,
    x: 204,
    y: 29,
    height: 255,
    onScroll: () => buildRow2(),
  });
  function alV(flag, amJ = 0) {
    let amK = flag ? 29 : 3,
      height = (flag ? 255 : 281) - amJ;
    scroll.node.style.top = amK + "px";
    scroll.node.style.height = height + "px";
    scroll.height = height;
  }
  let viewElement = ahD("div", "sx-view hidden");
  body.append(topElement, tabsElement, searchElement, viewElement, parent);
  al1.ui.append(win);
  al1.bus.on("attr:head", (payload) => {
    let head = payload && Number(payload.head);
    if (Number.isInteger(head) && head > 0) {
      head1Element.src = getSrc4(head);
    }
  });
  al1.bus.on("scene:enter", () => {
    if (alb) {
      amb();
    }
  });
  al1.bus.on("wedding:self", (payload) => {
    let flag = !!(payload && payload.spouseId),
      amK = mate.id !== (flag ? payload.spouseId : 0);
    Object.assign(
      mate,
      flag
        ? {
            id: payload.spouseId,
            name: String(payload.spouseName || ""),
            online: !!payload.online,
            favor: payload.favor | 0,
            head: payload.head | 0,
          }
        : { id: 0, name: "", online: false, favor: 0, head: 0 },
    );
    heartElement.classList.toggle("is-on", flag);
    let amL = flag && mate.online && mate.head > 0;
    head2ImgElement.classList.toggle("hidden", !amL);
    if (amL) {
      head2ImgElement.src = getSrc4(mate.head);
    } else {
      head2ImgElement.removeAttribute("src");
    }
    head2TextElement.textContent = flag && !mate.online ? LABELS120["不在线"] : "";
    if (alb) {
      if (amK && tab.kind === kind3 && !tab.custom) {
        tab.list.refresh();
      }
      buildRow2();
    }
  });
  let win2 = buildWin4("sx-ask", "", () => win2.win.classList.add("hidden")),
    fieldElement2 = ahD("div", "sx-field sx-frame"),
    inputElement2 = ahD("input", "sx-input");
  inputElement2.type = "text";
  inputElement2.maxLength = 14;
  fieldElement2.append(inputElement2);
  let askLabelElement = ahD("div", "sx-ask-label", "Tên người chơi:"),
    dialogButtonsElement = ahD("div", "sx-dialog-buttons");
  win2.body.append(askLabelElement, fieldElement2, dialogButtonsElement);
  al1.ui.append(win2.win);
  let tab2 = _d[0],
    buildTall = () => win2.win.classList.add("hidden"),
    emitNotice2 = () => {
      if (!inputElement2.value.trim()) {
        al1.bus.emit("notice", { type: 1, text: "Hãy nhập tên!" });
        return;
      }
      if (tab2.custom) {
        if (typeof tab2.custom.addByName == "function") {
          tab2.custom.addByName(inputElement2.value.trim());
        }
      } else {
        ale(tab2.kind, inputElement2.value);
      }
      inputElement2.value = "";
      buildTall();
    },
    btn2Element2 = ahE("sx-btn2 sx-frame", "", emitNotice2);
  dialogButtonsElement.append(btn2Element2, ahE("sx-btn2 sx-frame", "Hủy", buildTall));
  function am6(tab) {
    if (!(!tab || !tab.add)) {
      tab2 = tab;
      win2.title.textContent = tab.add;
      btn2Element2.textContent = tab.add;
      inputElement2.value = "";
      win2.win.classList.remove("hidden");
      ajU(win2.win);
      ak7(win2.win);
      inputElement2.focus();
    }
  }
  inputElement2.addEventListener("keydown", (event) => {
    event.stopPropagation();
    if (event.key === "Enter") {
      emitNotice2();
    } else {
      if (event.key === "Escape") {
        buildTall();
      }
    }
  });
  function am7(amI, event) {
    buildMenu(al1.ui, event.clientX, event.clientY, emitSocialNameMenu(amI));
  }
  function emitSocialNameMenu(amI) {
    let list = [],
      record = { label: LABELS120["删除"], run: () => buildFa(amI) },
      items = [];
    al1.bus.emit("social:name-menu", {
      id: amI.id,
      name: amI.name,
      items: items,
      source: "friend",
    });
    let amM = (cauHon) => items.find((item) => item && item.label === cauHon),
      amN = (amO) => amO && list.push(amO);
    amN(amM(XEM_TIN));
    if (!amI.online) {
      list.push(record);
    } else {
      if (tab.kind !== VALUE_2114) {
        list.push({ label: MAT, run: () => al2.whisper(amI.name) });
        for (let cauHon of [TO_DOI, MOI, GIAO_DICH, XEM_HANG]) {
          amN(amM(cauHon));
        }
        list.push(emitDazuoPair(al1.bus, amI.id));
        list.push({ label: LABELS120["送花"], run: () => flower.open(amI.id, amI.name) });
        amN(amM(CAU_HON));
      }
      list.push(record);
      if (tab.kind !== VALUE_2114) {
        list.push({
          label: LABELS120["成就对比"],
          run: () =>
            al1.bus.emit("achieve:compare", { id: amI.id, name: amI.name, handled: false }),
        });
      }
    }
    return list;
  }
  function buildFa(amI) {
    if (tab.kind === kind3) {
      if (amI.mate) {
        getBox({ root: al1.ui, cls: "sx-fa", text: LABELS120["Friend_Mediator#夫妻之间无法删除"] });
      } else {
        amF(amI);
      }
    } else {
      alf(tab.kind, amI.id);
    }
  }
  function ama(record) {
    return record.custom
      ? record.custom.list && record.custom.row
        ? record.custom.list
        : null
      : record.list;
  }
  function amb() {
    map4.delete(tab);
    if (tab.custom) {
      if (tab.custom.open) {
        tab.custom.open();
      }
    } else {
      tab.list.refresh();
    }
  }
  let timer2 = 0;
  function amd() {
    clearTimeout(timer2);
    timer2 = setTimeout(() => {
      let amI = ama(tab);
      if (alb && amI && amI.stale) {
        amI.refresh();
      }
    }, VALUE_2005);
  }
  function buildRow(textContent, right, off, title, amM, hasHead, amO = null, amP = null) {
    let amQ = ahE("sx-row" + (off ? " is-off" : "") + (hasHead ? " has-head" : ""), "", (event) => {
        event.stopPropagation();
        amo();
        for (let amV of amQ.parentNode ? amQ.parentNode.children : []) {
          if (amV.classList.contains("sx-row")) {
            amV.classList.toggle("is-selected", amV === amQ);
          }
        }
        if (amP && amP.id) {
          map4.set(tab, amP.id);
        }
        amM(event);
      }),
      rowNameElement = ahD("span", "sx-row-name");
    if (amP && amP.mate) {
      rowNameElement.append(
        ahD("span", "sx-row-mate", "【" + LABELS120["夫妻"] + "】"),
        ahD("span", "sx-row-mate-name", textContent),
      );
    } else {
      rowNameElement.textContent = textContent;
    }
    let rowWhereElement = ahD("span", "sx-row-where", right || ""),
      amT = amP && amP.id ? map3.get(amP.id) : 0;
    if (amT === 1 || amT === 2) {
      let amU = ahD("span", "sx-row-ico" + (amT === 2 ? " is-sell" : " is-feast"));
      amU.style.backgroundImage = 'url("' + (amT === 2 ? ahK : ahL) + "\x22)";
      if (amT === 2) {
        amU.addEventListener("click", (event) => {
          event.stopPropagation();
          al1.bus.emit("stall:view", { id: amP.id });
        });
      }
      amQ.append(amU);
    }
    if (amO) {
      rowNameElement.addEventListener("mouseenter", () => amO.name(amQ));
      rowWhereElement.addEventListener("mouseenter", () => amO.value && amO.value(amQ));
      rowNameElement.addEventListener("mouseleave", amo);
      rowWhereElement.addEventListener("mouseleave", amo);
    }
    amQ.append(rowNameElement, rowWhereElement);
    if (amP && amP.id && map4.get(tab) === amP.id) {
      amQ.classList.add("is-selected");
    }
    return amQ;
  }
  let tipElement = ahD("div", "sx-tip sx-frame hidden"),
    tipHeadElement = ahD("div", "sx-tip-head"),
    tipNameElement = ahD("span", "sx-tip-name"),
    tipFacesElement = ahD("span", "sx-tip-faces");
  tipHeadElement.append(tipNameElement, tipFacesElement);
  let tipTextElement = ahD("div", "sx-tip-text");
  tipElement.append(tipHeadElement, tipTextElement);
  al1.ui.append(tipElement);
  let id = 0,
    aml = null,
    map6 = new Map(),
    amn = () => (typeof performance < "u" ? performance.now() : Date.now());
  function amo() {
    id = 0;
    aml = null;
    tipElement.classList.add("hidden");
  }
  function amp(amI, amJ) {
    tipElement.classList.remove("hidden");
    tipHeadElement.classList.toggle("hidden", tipNameElement.textContent === "");
    let rect = amI.getBoundingClientRect(),
      offsetWidth = tipElement.offsetWidth || 160;
    tipElement.style.left =
      Math.max(0, amJ === "left" ? rect.left - offsetWidth : rect.right) + "px";
    tipElement.style.top = Math.max(0, rect.top) + "px";
  }
  function buildBlue(amI, amJ) {
    tipTextElement.classList.remove("is-blue");
    id = amJ.id;
    aml = amI;
    tipNameElement.textContent = amJ.name;
    if (!amJ.online) {
      tipFacesElement.replaceChildren();
      tipTextElement.textContent =
        tab.kind === VALUE_373 ? LABELS120["不在线"] : LABELS120["BlackCanvas#不在线"];
      amp(amI, "left");
      return;
    }
    let record = map6.get(amJ.id);
    if (record && amn() - record.at < VALUE_50003) {
      buildTipFace(record);
      return;
    }
    tipElement.classList.add("hidden");
    al3(VALUE_398, (writer) => writer.u32(amJ.id));
  }
  function buildTipFace(record) {
    tipFacesElement.replaceChildren(
      ...[...record.faces].map((face) => {
        let tipFaceElement = ahD("span", "sx-tip-face");
        tipFaceElement.style.backgroundImage = 'url("' + (ahI[Number(face)] || ahI[0]) + "\x22)";
        return tipFaceElement;
      }),
    );
    tipTextElement.textContent = record.text;
    if (aml) {
      amp(aml, "left");
    }
  }
  function buildBlue2(amI, textContent) {
    id = 0;
    aml = amI;
    tipNameElement.textContent = "";
    tipFacesElement.replaceChildren();
    tipTextElement.textContent = textContent;
    tipTextElement.classList.add("is-blue");
    amp(amI, "right");
  }
  function amt(tab, amJ, hasHead) {
    let favor = amJ.mate ? mate.favor : map2.get(amJ.id) || 0,
      right = tab.kind === kind3 ? String(favor) : "";
    return buildRow(
      amJ.name,
      right,
      !amJ.online,
      "",
      (event) => am7(amJ, event),
      hasHead,
      {
        name: (amN) => buildBlue(amN, amJ),
        value:
          tab.kind === kind3 ? (amN) => buildBlue2(amN, cl(LABELS120["FriendCanvas#0"])) : null,
      },
      { id: amJ.id, mate: !!amJ.mate },
    );
  }
  function amu(query) {
    let amJ = afk(afl(query || ""));
    return !amJ || afk(mate.name).includes(amJ);
  }
  function amv(amI, hasHead) {
    return buildRow(
      amI.name,
      amI.right,
      amI.off,
      amI.title,
      (event) => {
        if (amI.menu && amI.menu.length > 0) {
          buildMenu(al1.ui, event.clientX, event.clientY, amI.menu);
        }
      },
      hasHead,
      amI.id
        ? {
            name: (amK) => buildBlue(amK, { id: amI.id, name: amI.name, online: !amI.off }),
            value: amI.valueTip ? (amK) => buildBlue2(amK, amI.valueTip) : null,
          }
        : null,
      { id: amI.id || 0, mate: false },
    );
  }
  function amw() {
    return {
      id: mate.id,
      name: mate.name,
      level: 0,
      online: mate.online,
      line: mate.online ? 1 : 0,
      scene: "",
      mate: true,
    };
  }
  function nguon(tab) {
    let hasHead = !!(tab.custom ? tab.custom.head : tab.head),
      list = ama(tab);
    if (list) {
      let make = tab.custom
          ? (amN) => amv(tab.custom.row(amN), hasHead)
          : (amN) => amt(tab, amN, hasHead),
        shift = !tab.custom && tab.kind === kind3 && mate.id !== 0 && amu(tab.query) ? 1 : 0;
      return {
        count: (list.loaded ? list.total : 0) + shift,
        get: (amN) => (shift && amN === 0 ? amw() : list.get(amN - shift)),
        make: make,
        list: list,
        hasHead: hasHead,
        shift: shift,
      };
    }
    if (tab.custom && !tab.custom.view && typeof tab.custom.rows == "function") {
      let amN = afk(afl(tab.query || "")),
        rows = tab.custom.rows().filter((row) => !amN || afk(row.name).includes(amN));
      return {
        count: rows.length,
        get: (amP) => rows[amP],
        make: (amP) => amv(amP, hasHead),
        list: null,
        hasHead: hasHead,
      };
    }
    return null;
  }
  let offsetHeight = VALUE_206,
    amz = false;
  function buildRow2() {
    if (touch) {
      ald();
      return;
    }
    if (!alb) {
      return;
    }
    let amI = nguon(tab);
    if (!amI) {
      return;
    }
    let clientHeight = viewport.clientHeight || scroll.height,
      amK = Math.max(0, Math.floor(scroll.offset / offsetHeight) - VALUE_44),
      amL = Math.min(
        amI.count - 1,
        Math.ceil((scroll.offset + clientHeight) / offsetHeight) + VALUE_44,
      );
    listPadElement.style.height = amK * offsetHeight + "px";
    let list = [];
    for (let amO = amK; amO <= amL; amO++) {
      let amP = amI.get(amO);
      list.push(
        amP ? amI.make(amP) : ahD("div", "sx-row is-wait" + (amI.hasHead ? " has-head" : "")),
      );
    }
    content.replaceChildren(listPadElement, ...list);
    content.style.height = amI.count * offsetHeight + "px";
    if (amI.list) {
      let shift = amI.shift || 0;
      amI.list.setView(Math.max(0, amK - shift), Math.max(0, amL - shift));
    }
    if (tab.kind === kind3 && !tab.custom && amK === 0 && !map4.has(tab) && list.length > 0) {
      let amR = amI.get(0);
      if (amR && amR.id) {
        list[0].classList.add("is-selected");
      }
    }
    let offsetHeight2 = (list.length > 0 && list[0].offsetHeight) || 0;
    if (offsetHeight2 > 0 && offsetHeight2 !== offsetHeight && !amz) {
      offsetHeight = offsetHeight2;
      amz = true;
      amB();
      amz = false;
    }
  }
  function amB(amI = true) {
    if (touch) {
      ald();
      return;
    }
    let amJ = nguon(tab),
      amK = (amJ ? amJ.count : 0) * offsetHeight;
    content.style.height = amK + "px";
    scroll.update(amK, amI);
  }
  function buildActive() {
    if (touch) {
      ald();
      return;
    }
    if (!alb) {
      return;
    }
    for (let [first, second] of map5) {
      second.classList.toggle("is-active", first === tab);
    }
    let custom = tab.custom || null,
      view = custom && custom.view ? custom.view : null;
    viewElement.classList.toggle("hidden", !view);
    parent.classList.toggle("hidden", !!view);
    searchElement.classList.toggle("hidden", !!view && typeof custom.search != "function");
    if (
      !(typeof document < "u" && document.activeElement === inputElement) &&
      inputElement.value !== (tab.query || "")
    ) {
      inputElement.value = tab.query || "";
    }
    if (view) {
      if (view.parentNode !== viewElement) {
        viewElement.replaceChildren(view);
      }
      return;
    }
    let head = custom ? custom.head : tab.head,
      flag = !!head;
    parent.classList.toggle("is-friend", flag);
    listHeadElement.classList.toggle("hidden", !flag);
    colNameElement.textContent = flag ? head[0] : "";
    colWhereElement.textContent = flag ? head[1] : "";
    noteElement.textContent = tab.note;
    noteElement.classList.toggle("hidden", !tab.note);
    btn2Element.classList.toggle("hidden", !tab.add);
    btn2Element.classList.toggle("is-right", tab.kind === VALUE_2114);
    parent.classList.toggle("has-add-right", custom !== null && !!custom.add);
    btn2Element.textContent = tab.add;
    alV(flag, custom && custom.add ? 26 : 0);
    amB();
  }
  function emitAudioPlay(amI) {
    let amJ = alb;
    alb = amI;
    win.classList.toggle("hidden", !amI || touch);
    if (touch && afu.haoHuu) {
      afu.haoHuu.mo(amI);
    }
    ahF();
    if (amJ !== amI) {
      al1.bus.emit("audio:play", { id: amI ? "ui.open" : "ui.close" });
    }
    amo();
    facePickElement.classList.add("hidden");
    if (!amI && psearch.visible()) {
      psearch.close();
    }
    if (!amI) {
      tab = tabs[0] || _d[0];
      for (let tab of tabs) {
        tab.query = "";
      }
      inputElement.value = "";
      map4.clear();
      scroll.update(0);
      al1.bus.emit("social:friends-closed");
    }
    if (amI) {
      if (!touch) {
        ajU(win);
      }
      amb();
      buildActive();
    }
  }
  function confirm(error) {
    if (touch && afu.haoHuu) {
      afu.haoHuu.hoi(error);
      return;
    }
    let element = document.createElement("div");
    element.className = "sx-alert-red";
    element.style.color = "#ff0000";
    element.append(
      ...String(error.text)
        .split("\x0a")
        .map((textContent) => {
          let element = document.createElement("div");
          element.textContent = textContent;
          return element;
        }),
    );
    getBox({
      cls: "sx-fa",
      root: al1.ui,
      text: element,
      buttons:
        error.buttons && error.buttons.length
          ? error.buttons
          : [{ label: LABELS120["是"], run: () => {} }],
    });
  }
  function amF(amI) {
    confirm({
      title: "Xóa hảo hữu",
      text: cl(getTextContent24(LABELS120["Friend_Mediator#断绝交情吗"], "#ff0000", amI.name)),
      buttons: [
        { label: LABELS120["是"], run: () => alf(kind3, amI.id) },
        { label: LABELS120["否"], run: () => {} },
      ],
    });
  }
  al1.bus.on("social:add-tab", (custom) => {
    if (
      !custom ||
      !custom.label ||
      (typeof custom.rows != "function" &&
        !(custom.list && typeof custom.row == "function") &&
        !custom.view)
    ) {
      return;
    }
    let record = {
        kind: -1,
        label: String(custom.label),
        add: custom.add ? String(custom.add) : "",
        note: custom.note || "",
        custom: custom,
        query: "",
      },
      tabCount =
        custom.order === undefined ? tabs.length : Math.max(0, Math.min(custom.order, tabs.length));
    tabs.splice(tabCount, 0, record);
    custom.refresh = () => {
      if (tab === record) {
        let amL = ama(record);
        if (amL && amL.stale) {
          amd();
        }
        buildActive();
      }
    };
    custom.confirm = confirm;
    custom.show = () => {
      if (custom.allow && tab !== record && !custom.allow()) {
        return false;
      }
      let amL = tab !== record;
      tab = record;
      if (amL) {
        inputElement.value = record.query;
        scroll.update(0);
      }
      if (alb) {
        ajU(win);
        if (amL) {
          amb();
        }
        buildActive();
      } else {
        emitAudioPlay(true);
      }
      return true;
    };
    custom.shown = () => alb && tab === record;
    custom.win = win;
    buildTab();
    buildActive();
  });
  buildTab();
  let addreq = buildAddreq(al1, {
    isFriend: (id) => set.has(id) || map.get(kind3).find(id) !== undefined,
    answer: (amI, amJ) => al3(VALUE_394, (writer) => writer.u32(amI.id).u8(amJ ? 1 : 0)),
  });
  al1.game.isFriend = (amI) => set.has(amI) || map.get(kind3).find(amI) !== undefined;
  al1.game.askFriends = () => {
    let amI = map.get(kind3);
    if (!(amI.loaded || amI.pending)) {
      amI.last = 32767;
      amI.refresh();
    }
  };
  al1.socket.on(VALUE_4142, (reader) => {
    let amJ = reader.u8(),
      record = readRecord179(reader),
      records = [];
    for (let count = record.count; count > 0 && !reader.bad; count--) {
      records.push(readRecord184(reader));
    }
    let amM = map.get(amJ);
    if (!(reader.bad || !amM)) {
      if (amM.apply(record, records) && alb && tab.list === amM) {
        amB();
      }
    }
  });
  al1.socket.on(VALUE_4022, (reader) => {
    let amJ = reader.u8(),
      record = readRecord184(reader),
      amL = map.get(amJ);
    if (!(reader.bad || !amL)) {
      if (amJ === kind3) {
        set.add(record.id);
      }
      amL.upsert(record);
      if (alb && tab.list === amL) {
        buildRow2();
        amd();
      }
    }
  });
  al1.socket.on(VALUE_4032, (reader) => {
    let amJ = reader.u8(),
      amK = reader.u32(),
      amL = map.get(amJ);
    if (!(reader.bad || !amL)) {
      if (amJ === kind3) {
        set.delete(amK);
      }
      amL.remove(amK);
      if (alb && tab.list === amL) {
        amB();
        amd();
      }
    }
  });
  al1.socket.on(VALUE_4042, (reader) => {
    let amJ = reader.u32(),
      line = reader.u8(),
      online = line !== 0,
      level = reader.u16(),
      amN = reader.str();
    if (reader.bad) {
      return;
    }
    let amO = false;
    for (let [first, second] of map) {
      let amR = second.find(amJ);
      if (amR) {
        amR.online = online;
        amR.line = line;
        amR.level = level;
        amR.scene = first === kind3 ? amN : "";
        amO = true;
      }
    }
    if (amO) {
      buildRow2();
    }
  });
  al1.socket.on(VALUE_4052, (reader) => {
    let record = {
      id: reader.u32(),
      name: reader.str(),
      level: reader.u16(),
      head: reader.u8(),
      party: reader.u8(),
      guild: reader.str(),
    };
    if (!reader.bad) {
      addreq.show(record);
    }
  });
  al1.socket.on(VALUE_4162, (reader) => {
    let amJ = reader.str();
    if (!reader.bad) {
      getBox({
        root: al1.ui,
        cls: "sx-fa",
        text: cl(
          getTextContent24(LABELS120["Friend_MsgReceivedProxy#恭喜您添加好友"], "#ffffff", amJ),
        ),
      });
    }
  });
  al1.socket.on(VALUE_4172, (reader) => {
    let list = [];
    for (let amL = reader.u8(); amL > 0 && !reader.bad; amL--) {
      list.push([reader.u32(), reader.u8()]);
    }
    if (reader.bad) {
      return;
    }
    let amK = false;
    for (let [first, second] of list) {
      if ((map3.get(first) || 0) !== second) {
        amK = true;
        if (second) {
          map3.set(first, second);
        } else {
          map3.delete(first);
        }
      }
    }
    if (amK) {
      buildRow2();
    }
  });
  al1.socket.on(VALUE_4102, (reader) => {
    let list = [];
    for (let amK = reader.u8(); amK > 0 && !reader.bad; amK--) {
      list.push([reader.u32(), reader.i32()]);
    }
    if (!reader.bad) {
      for (let [first, second] of list) {
        map2.set(first, second);
      }
      if (tab.kind === kind3) {
        buildRow2();
      }
    }
  });
  al1.socket.on(VALUE_4112, (reader) => {
    let amJ = reader.str(),
      amK = reader.str(),
      amL = reader.i32();
    if (!reader.bad) {
      text = /^[0-3]{4}$/.test(amJ) ? amJ : "1000";
      text2 = amK;
      buildFace();
      if (typeof document > "u" || document.activeElement !== moodElement) {
        alz();
      }
      xlElement.textContent = String(amL);
      ald();
    }
  });
  al1.socket.on(VALUE_4122, (reader) => {
    let amJ = reader.u32(),
      amK = reader.str(),
      text = reader.str();
    if (reader.bad) {
      return;
    }
    let record = { faces: /^[0-3]{4}$/.test(amK) ? amK : "", text: text, at: amn() };
    map6.set(amJ, record);
    if (touch && afu.haoHuu) {
      afu.haoHuu.tip(amJ, record);
    }
    if (id === amJ) {
      buildTipFace(record);
    }
  });
  al1.socket.on(VALUE_4062, () => {});
  if (touch) {
    al1.game.haoHuu = {
      tabs: tabs,
      the: () => tab,
      chonThe: chonThe,
      nguon: nguon,
      dongTin(amI, amJ, amK) {
        let amL = amJ.get(amK);
        if (!amL) {
          return null;
        }
        if (!amI.custom) {
          let favor = amL.mate ? mate.favor : map2.get(amL.id) || 0;
          return {
            id: amL.id,
            name: amL.name,
            right: amI.kind === kind3 ? String(favor) : "",
            off: !amL.online,
            mate: !!amL.mate,
            act: map3.get(amL.id) || 0,
            online: amL.online,
            menu: () => emitSocialNameMenu(amL),
            valueTip: amI.kind === kind3 ? cl(LABELS120["FriendCanvas#0"]) : "",
          };
        }
        let amM = amJ.list ? amI.custom.row(amL) : amL;
        return {
          id: amM.id || 0,
          name: amM.name,
          right: amM.right || "",
          off: !!amM.off,
          mate: false,
          act: (amM.id && map3.get(amM.id)) || 0,
          online: !amM.off,
          menu: () => amM.menu || [],
          valueTip: amM.valueTip || "",
        };
      },
      mate: mate,
      mo: () => emitAudioPlay(true),
      dong: () => emitAudioPlay(false),
      dangMo: () => alb,
      xl: () => xlElement.textContent,
      mat: () => text,
      tamTrang: () => text2,
      anhMinh: () => head1Element.getAttribute("src") || "",
      datMat(store, amJ) {
        if (text.length === 4) {
          al3(VALUE_396, (writer) =>
            writer.str(text.slice(0, store) + amJ + text.slice(store + 1)),
          );
        }
      },
      datTamTrang(trim) {
        trim = String(trim || "").trim();
        if (trim !== "" && trim !== text2) {
          al3(VALUE_397, (writer) => writer.str(trim));
        }
      },
      tim(amI, amJ) {
        inputElement.value = amI;
        emitNotice(amJ);
      },
      them: () => (tab.custom ? am6(tab) : psearch.open(tab.kind)),
      xinTip(id) {
        let amJ = map6.get(id);
        return amJ && amn() - amJ.at < VALUE_50003
          ? amJ
          : (al3(VALUE_398, (writer) => writer.u32(id)), null);
      },
      bamAnhPhoiNgau: () => head2Element.click(),
    };
  }
  return {
    toggle: () => {
      if (alb && buildMwBack(win)) {
        ajU(win);
        return;
      }
      emitAudioPlay(!alb);
    },
    close: () => {
      let amI =
        alb || !win2.win.classList.contains("hidden") || flower.visible() || addreq.visible();
      addreq.close();
      buildTall();
      flower.close();
      emitAudioPlay(false);
      return amI;
    },
    sendFlower: (amI, amJ) => flower.open(amI, amJ),
    addFriend: (leader) => ale(kind3, leader),
  };
}
export { buildFriends };
