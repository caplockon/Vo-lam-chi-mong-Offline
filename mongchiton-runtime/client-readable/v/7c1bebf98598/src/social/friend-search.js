import { b as c } from "./friend-panels.js";
import { a as LABELS2 } from "./friend-labels.js";
import {
  P as kind,
  Q as VALUE_2,
  T as VALUE_0,
  U as VALUE_1,
  V as VALUE_64,
  W as VALUE_12,
  X as VALUE_5,
  Y as VALUE_122,
  j as VALUE_408,
  k as VALUE_409,
  y as VALUE_415,
} from "./friend-state.js";
import { a as t, b as u, g as buildWin } from "../chat/chat-window-frame.js";
import { a as w } from "../ui-kit/title-tooltip.js";
import { a as buildTouch } from "../ui-kit/touch-mode.js";
import { f as getBox } from "../ui-kit/alert-dialog.js";
import { g as A, i as B, v as C } from "../ui-kit/window-placement.js";
var LABELS = Object.freeze({ 1: "Thiếu Lâm", 2: "Toàn Chân", 3: "Cổ Mộ", 4: "Đào Hoa" });
function getTextContent(party) {
  return LABELS[party] || "";
}
var VALUE_450 = 450,
  VALUE_1050 = 1050;
function buildPsearch(S, element = null) {
  let win = buildWin("sx-psearch", LABELS2["查询玩家"], () => close());
  A(win.win, element);
  let psearchArtElement = t("div", "sx-psearch-art"),
    psearchLabelElement = t(
      "div",
      "sx-psearch-label sx-psearch-who",
      LABELS2["SearchPlayerPanel#玩家名"],
    ),
    fieldElement = t("div", "sx-field sx-frame sx-psearch-field"),
    inputElement = t("input", "sx-input sx-psearch-input");
  inputElement.type = "text";
  inputElement.maxLength = VALUE_122;
  inputElement.autocomplete = "off";
  inputElement.spellcheck = false;
  fieldElement.append(inputElement);
  let searchBtnElement = u("sx-search-btn sx-psearch-find", "", () => aA(true));
  w(searchBtnElement, LABELS2["搜索"]);
  searchBtnElement.setAttribute("aria-label", LABELS2["搜索"]);
  let psearchLabelElement2 = t(
      "div",
      "sx-psearch-label sx-psearch-result",
      LABELS2["SearchPlayerPanel#查找结果"],
    ),
    psearchLabelElement3 = t("div", "sx-psearch-label sx-psearch-col-name", LABELS2["名字"]),
    psearchLabelElement4 = t("div", "sx-psearch-label sx-psearch-col-level", LABELS2["等级"]),
    psearchLabelElement5 = t("div", "sx-psearch-label sx-psearch-col-party", LABELS2["门派"]),
    psearchListElement = t("div", "sx-psearch-list"),
    psearchHintElement = t(
      "div",
      "sx-psearch-hint",
      LABELS2["SearchPlayerPanel#本处支持模糊玩家名搜索"],
    ),
    psearchPrevElement = u("sx-psearch-prev", "", () => aB(-1));
  psearchPrevElement.setAttribute("aria-label", "Trang trước");
  let psearchCountElement = t("div", "sx-psearch-count", "1/1"),
    psearchNextElement = u("sx-psearch-next", "", () => aB(1));
  psearchNextElement.setAttribute("aria-label", "Trang sau");
  let btn2Element = u(
      "sx-btn2 sx-frame sx-psearch-look",
      LABELS2["AddFriendPanel#查看资料"],
      () => {
        let aE = ax();
        if (aE) {
          S.bus.emit("look:open", { id: aE.id });
        }
      },
    ),
    btn2Element2 = u("sx-btn2 sx-frame sx-psearch-add", "", () => {
      let aE = ax();
      if (aE) {
        S.socket.send(VALUE_409, (writer) => writer.u8(value2).u32(aE.id));
      }
    }),
    btn2Element3 = u("sx-btn2 sx-frame sx-psearch-cancel", LABELS2["取消"], () => close());
  win.body.append(
    psearchArtElement,
    psearchLabelElement,
    fieldElement,
    searchBtnElement,
    psearchLabelElement2,
    psearchLabelElement3,
    psearchLabelElement4,
    psearchLabelElement5,
    psearchListElement,
    psearchHintElement,
    psearchPrevElement,
    psearchCountElement,
    psearchNextElement,
    btn2Element,
    btn2Element2,
    btn2Element3,
  );
  S.ui.append(win.win);
  let value2 = kind,
    text = "",
    al = 1,
    am = true,
    list = [],
    id = 0,
    timer = 0,
    timer2 = 0,
    now = -1 / 0,
    touch = buildTouch(),
    au = false,
    visible = () => (touch ? au : !win.win.classList.contains("hidden")),
    record = {
      get kind() {
        return value2;
      },
      get rows() {
        return list;
      },
      get selected() {
        return id;
      },
      get page() {
        return al;
      },
      get isEnd() {
        return am;
      },
      get query() {
        return text;
      },
      chuThem: () => btn2Element2.textContent,
      chon(aE) {
        id = aE;
        buildRow();
      },
      tim(aE, aF) {
        inputElement.value = aE;
        if (aF) {
          aA(true);
        } else {
          clearTimeout(timer);
          timer = setTimeout(() => aA(false), VALUE_450);
        }
      },
      lat: (second) => aB(second),
      xem: () => btn2Element.click(),
      them: () => btn2Element2.click(),
      dong: () => close(),
    };
  function ax() {
    return list.find((item) => item.id === id) || null;
  }
  function buildRow() {
    psearchListElement.replaceChildren(
      ...list.map((item) => {
        let rowElement = u("sx-row sx-psearch-row", "", () => {
          id = item.id;
          buildRow();
        });
        rowElement.classList.toggle("is-selected", item.id === id);
        rowElement.append(
          t("span", "sx-psearch-c-name", item.name),
          t("span", "sx-psearch-c-level", String(item.level)),
          t("span", "sx-psearch-c-party", getTextContent(item.party)),
        );
        return rowElement;
      }),
    );
    let disabled = list.length === 0;
    btn2Element.disabled = btn2Element2.disabled = disabled;
    btn2Element.classList.toggle("is-disabled", disabled);
    btn2Element2.classList.toggle("is-disabled", disabled);
    psearchCountElement.textContent = disabled && text === "" ? "1/1" : String(al);
    if (touch && au && c.timNguoi) {
      c.timNguoi.ve(record);
    }
  }
  function az(text, page) {
    clearTimeout(timer2);
    let aG = now + VALUE_1050 - performance.now();
    if (aG > 0) {
      timer2 = setTimeout(() => az(text, page), aG);
      return;
    }
    now = performance.now();
    S.socket.send(VALUE_408, (writer) => writer.u16(page).str(text));
  }
  function aA(aE) {
    clearTimeout(timer);
    let text2 = inputElement.value.trim();
    if (text2 === "") {
      if (aE) {
        getBox({
          root: S.ui,
          text: "\x20\x20" + LABELS2["SearchPlayerPanel#请输入名字"] + "\x20\x20",
        });
      }
      return;
    }
    if (text2 !== text) {
      list = [];
      id = 0;
    }
    text = text2;
    al = 1;
    buildRow();
    az(text2, 1);
  }
  function aB(second) {
    if (text !== "") {
      if (second < 0) {
        az(text, Math.max(1, al - 1));
      } else {
        if (!am) {
          az(text, al + 1);
        }
      }
    }
  }
  inputElement.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(() => aA(false), VALUE_450);
  });
  inputElement.addEventListener("keydown", (event) => {
    event.stopPropagation();
    if (event.key === "Enter") {
      aA(true);
    } else {
      if (event.key === "Escape") {
        close();
      }
    }
  });
  S.socket.on(VALUE_415, (reader) => {
    let aF = reader.u16(),
      aG = reader.str(),
      list2 = [];
    for (let aI = reader.u8(); aI > 0; aI--) {
      list2.push({ id: reader.u32(), name: reader.str(), level: reader.u16(), party: reader.u8() });
    }
    if (!(reader.bad || aG !== text || !visible())) {
      al = aF;
      am = list2.length < VALUE_5;
      list = list2;
      id = list.length > 0 ? list[0].id : 0;
      buildRow();
    }
  });
  function open(aE) {
    value2 = aE === VALUE_2 ? VALUE_2 : kind;
    btn2Element2.textContent =
      value2 === VALUE_2
        ? LABELS2["SearchPlayerPanel#添加黑名单"]
        : LABELS2["FriendCanvas#添加好友"];
    if (touch && c.timNguoi) {
      au = true;
      c.timNguoi.mo(record);
      buildRow();
      return;
    }
    win.win.classList.remove("hidden");
    B(win.win);
    C(win.win);
    buildRow();
    inputElement.focus();
  }
  function close() {
    clearTimeout(timer);
    clearTimeout(timer2);
    win.win.classList.add("hidden");
    if (au && c.timNguoi) {
      au = false;
      c.timNguoi.dong();
    }
    inputElement.value = "";
    text = "";
    al = 1;
    am = true;
    list = [];
    id = 0;
    buildRow();
  }
  buildRow();
  return { open: open, close: close, visible: visible };
}
var VALUE_40 = 40,
  VALUE_1500 = 1500,
  VALUE_3 = 3,
  VALUE_300 = 300,
  VALUE_20 = 20,
  Dt = "Người chơi bạn tìm không có hoặc không online";
function It(name) {
  return String(name || "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase();
}
function _t(query) {
  let text = String(query || "")
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .trim();
  for (
    text = [...text].slice(0, VALUE_20).join("");
    new TextEncoder().encode(text).length > VALUE_64;
  ) {
    text = [...text].slice(0, -1).join("");
  }
  return text;
}
function readRecord(reader) {
  return {
    token: reader.u32(),
    flags: reader.u8(),
    query: reader.str(),
    total: reader.u16(),
    offset: reader.u16(),
    count: reader.u8(),
  };
}
function writeRecord(writer, F, G, page, I, trim) {
  return writer
    .u8(F)
    .u32(G >>> 0)
    .u16(page)
    .u8(I)
    .str(trim);
}
var FriendSearch = class {
  constructor(E) {
    this.send = E.send;
    this.noMatch = E.noMatch || null;
    this.warned = "";
    this.query = "";
    this.token = 0;
    this.total = 0;
    this.rows = [];
    this.loaded = false;
    this.stale = false;
    this.pending = null;
    this.timer = 0;
    this.first = 0;
    this.last = VALUE_40 - 1;
  }
  pageOf(first) {
    return Math.max(0, Math.floor(first / VALUE_40) * VALUE_40);
  }
  refresh() {
    this.request(VALUE_1, this.loaded ? this.pageOf(this.first) : 0);
  }
  setQuery(query) {
    let query2 = _t(query);
    return query2 === this.query
      ? false
      : ((this.query = query2),
        this.reset(),
        (this.first = 0),
        (this.last = VALUE_40 - 1),
        this.request(VALUE_1, 0),
        true);
  }
  reset() {
    this.token = 0;
    this.total = 0;
    this.rows = [];
    this.loaded = false;
  }
  setView(E, F) {
    this.first = Math.max(0, E);
    this.last = Math.max(this.first, F);
    this.fill();
  }
  fill() {
    if (!this.loaded || this.pending) {
      return;
    }
    let last = Math.min(this.last, this.total - 1);
    for (let first = this.first; first <= last; first++) {
      if (this.rows[first] === undefined) {
        this.request(VALUE_0, this.pageOf(first));
        return;
      }
    }
  }
  request(mode, offset) {
    this.pending = { mode: mode, offset: offset, query: this.query, tries: 0 };
    this.sendPending();
  }
  sendPending() {
    let pending = this.pending;
    if (pending) {
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.retry(), VALUE_1500);
      this.send(
        pending.mode,
        this.loaded ? this.token : 0,
        pending.offset,
        VALUE_40,
        pending.query,
      );
    }
  }
  retry() {
    let pending = this.pending;
    if (pending) {
      if (pending.tries >= VALUE_3) {
        this.pending = null;
        return;
      }
      pending.tries++;
      this.sendPending();
    }
  }
  apply(E, F) {
    return E.query !== this.query
      ? false
      : ((this.pending = null),
        clearTimeout(this.timer),
        (E.flags & VALUE_12) !== 0 && this.loaded && E.token === this.token
          ? ((this.total = E.total), (this.stale = false), this.fill(), false)
          : ((!this.loaded || E.token !== this.token) && ((this.rows = []), (this.token = E.token)),
            (this.loaded = true),
            (this.stale = false),
            (this.total = E.total),
            this.query !== "" && this.total === 0 && this.warned !== this.query
              ? ((this.warned = this.query), this.noMatch && this.noMatch(this.query))
              : (this.query === "" || this.total > 0) && (this.warned = ""),
            F.forEach((item, index) => {
              this.rows[E.offset + index] = item;
            }),
            this.rows.length > this.total && (this.rows.length = this.total),
            this.fill(),
            true));
  }
  get(E) {
    return this.rows[E];
  }
  indexOf(E) {
    return this.rows.findIndex((row) => row !== undefined && row.id === E);
  }
  find(E) {
    let index = this.indexOf(E);
    return index >= 0 ? this.rows[index] : undefined;
  }
  upsert(record) {
    let index = this.indexOf(record.id);
    if (index >= 0) {
      this.rows[index] = record;
    }
    this.stale = true;
    return index >= 0;
  }
  remove(E) {
    let index = this.indexOf(E);
    if (index >= 0) {
      this.rows.splice(index, 1);
      this.total = Math.max(0, this.total - 1);
    }
    this.stale = true;
    return index >= 0;
  }
};
export {
  getTextContent as a,
  buildPsearch as b,
  VALUE_300 as c,
  VALUE_20 as d,
  Dt as e,
  It as f,
  _t as g,
  readRecord as h,
  writeRecord as i,
  FriendSearch as j,
};
