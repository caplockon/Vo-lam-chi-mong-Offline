import "./111-build-mut-tip.js";
import {
  a as PACKET21,
  c as VALUE_825,
  d as VALUE_10013,
  f as VALUE_136,
  g as NUMBERS67,
  h as NUMBERS68,
  i as NUMBERS69,
  j as NUMBERS70,
  k as readRecord2,
  l as readRecord3,
  m as readRecord4,
  n as readRecord5,
  o as readRecord6,
} from "../social/mailbox.js";
import { f as buildTip3, l as aiq } from "../hud/hud-frame.js";
import { Vg } from "./009-build-fly.js";
var VALUE_199 = 199;
var VALUE_1532 = 153;
var VALUE_2008 = 200;
var VALUE_420 = 420;
var VALUE_552 = 55;
var VALUE_173 = 17;
var VALUE_352 = 35;
var VALUE_2013 = 20;
var VALUE_50015 = 500;
var PHI_CAP_TRUYEN_THU_PHIM_TAT_H = "Phi Cáp Truyền Thư (phím tắt: H)";
var PHI_CAP_TOI = "Phi cáp tới";
function buildHud3(al1, al2) {
  let button = document.createElement("button");
  button.type = "button";
  button.className = "mail-hud hidden";
  button.setAttribute("aria-label", "Phi Cáp Truyền Thư");
  let span = document.createElement("span");
  span.className = "mail-hud-glow";
  let span2 = document.createElement("span");
  span2.className = "mail-hud-note";
  span2.textContent = PHI_CAP_TOI;
  button.append(span, span2);
  button.addEventListener("click", () => {
    button.blur();
    al2.onClick();
  });
  let tip = () => {
    let alb = al2.counts(),
      list = [{ text: PHI_CAP_TRUYEN_THU_PHIM_TAT_H }];
    if (alb.unread > 0 || alb.gifts > 0) {
      list.push({
        text: "\x0a" + alb.unread + " thư chưa đọc, " + alb.gifts + " thư còn quà",
        tone: "is-green",
      });
    }
    return list;
  };
  buildTip3(button, tip, "is-white");
  let al7 = aiq("mail");
  if (al7) {
    let span = document.createElement("span");
    span.className = "mail-hud-glow";
    let span2 = document.createElement("span");
    span2.className = "mail-hud-note";
    span2.textContent = PHI_CAP_TOI;
    al7.append(span, span2);
    al7.addEventListener("click", () => {
      al7.blur();
      al2.onClick();
    });
    buildTip3(al7, tip, "is-blue");
  }
  let al8 = () => !!al7 && (al7.offsetParent === undefined || al7.offsetParent !== null),
    element = document.createElement("div");
  element.className = "mail-fly hidden";
  element.addEventListener("animationend", () => element.classList.add("hidden"));
  al1.append(button, element);
  let attention = false;
  return {
    button: button,
    fly: element,
    show(ald) {
      button.classList.toggle("hidden", !ald);
      if (!ald) {
        element.classList.add("hidden");
      }
    },
    setAttention(attention2) {
      if (attention !== attention2) {
        attention = attention2;
        button.classList.toggle("is-new", attention2);
        if (al7) {
          al7.classList.toggle("is-new", attention2);
        }
        if (!attention2) {
          element.classList.add("hidden");
        }
      }
    },
    get attention() {
      return attention;
    },
    arrive(ald = 0) {
      if (button.classList.contains("hidden") || !element.classList.contains("hidden")) {
        return;
      }
      let clientWidth = al1.clientWidth || 0,
        clientHeight = al1.clientHeight || 0,
        alg = al8();
      if (!alg && document.documentElement.classList.contains("vl-touch")) {
        let alh = Vg();
        if (!alh) {
          if (ald < VALUE_2013) {
            setTimeout(() => this.arrive(ald + 1), VALUE_50015);
          }
          return;
        }
        let ali = alh.left + (alh.width - VALUE_352) / 2,
          alj = alh.top + (alh.height - VALUE_352) / 2;
        Object.assign(element.style, { left: ali + "px", top: alj + "px", margin: "0" });
        element.style.setProperty(
          "--mail-fly-dx",
          Math.round((clientWidth - VALUE_352) / 2 - ali) + "px",
        );
        element.style.setProperty("--mail-fly-dy", Math.round(VALUE_2008 - VALUE_173 - alj) + "px");
        element.classList.remove("hidden");
        return;
      }
      element.classList.toggle("is-bar", alg);
      if (element.style.setProperty) {
        if (alg) {
          element.style.setProperty("--mail-fly-dx", "-" + (VALUE_420 + VALUE_173) + "px");
          element.style.setProperty(
            "--mail-fly-dy",
            Math.round(VALUE_2008 - VALUE_173 - (clientHeight - VALUE_552)) + "px",
          );
        } else {
          let alk = Math.round(Math.max(0, clientWidth / 2 - VALUE_199 - 6));
          element.style.setProperty("--mail-fly-dx", "-" + alk + "px");
          element.style.setProperty("--mail-fly-dy", VALUE_2008 - VALUE_1532 + 6 + "px");
        }
      }
      element.classList.remove("hidden");
    },
  };
}
var VALUE_3503 = 350;
var VALUE_180 = 180;
var VALUE_2421 = 24;
var ky = class {
  constructor(send, al2 = {}) {
    this.send = send;
    this.now = al2.now || (() => Date.now());
    this.setTimeout = al2.setTimeout || ((al3, al4) => setTimeout(al3, al4));
    this.clearTimeout = al2.clearTimeout || ((al3) => clearTimeout(al3));
    this.reset();
    this.onCounts = () => {};
    this.onPage = () => {};
    this.onWarm = () => {};
    this.onRow = () => {};
    this.onDetail = () => {};
    this.onNew = () => {};
    this.onAttention = () => {};
    this.onConfirm = () => {};
    this.onConfirmMany = () => {};
    this.onTicks = () => {};
    this.onResult = () => {};
  }
  reset() {
    this.counts = { total: 0, unread: 0, gifts: 0 };
    this.boxMax = VALUE_10013;
    this.page = 1;
    this.pages = 1;
    this.rows = [];
    this.loaded = false;
    this.details = new Map();
    this.attention = false;
    this.viewing = false;
    this.cache = new Map();
    this._target = 1;
    this._listAt = -1000000000;
    this._listTimer = 0;
    this._wantPage = 0;
    this._askedPage = 0;
    this._readAt = -1000000000;
    this._readTimer = 0;
    this._wantRead = 0;
    this.ticked = new Map();
    this._delMany = [];
  }
  setTick(id, al2) {
    let row = this.rows.find((row) => row.id === id);
    if (!(!row || al2 === this.ticked.has(id))) {
      if (al2) {
        this.ticked.set(id, row.flags);
      } else {
        this.ticked.delete(id);
      }
      this.onTicks();
    }
  }
  pageTicked() {
    return this.rows.length > 0 && this.rows.every((row) => this.ticked.has(row.id));
  }
  tickPage() {
    for (let row of this.rows) {
      this.ticked.set(row.id, row.flags);
    }
    this.onTicks();
  }
  clearTicks() {
    if (this.ticked.size > 0) {
      this.ticked.clear();
      this.onTicks();
    }
  }
  _keepPageTicks() {
    let set = new Set(this.rows.map((row) => row.id));
    for (let key of this.ticked.keys()) {
      if (!set.has(key)) {
        this.ticked.delete(key);
      }
    }
  }
  tickedGift() {
    for (let al1 of this.ticked.values()) {
      if ((al1 & NUMBERS67.Gift) !== 0 && (al1 & NUMBERS67.Claimed) === 0) {
        return true;
      }
    }
    return false;
  }
  setAttention(attention) {
    if (this.attention !== attention) {
      this.attention = attention;
      this.onAttention(attention);
    }
  }
  handleSummary(reader) {
    let record = readRecord2(reader);
    if (!reader.bad) {
      this.counts = { total: record.total, unread: record.unread, gifts: record.gifts };
      this.boxMax = record.boxMax || VALUE_10013;
      this.onCounts();
      if ((record.flags & VALUE_136) !== 0 && !this.viewing) {
        this.setAttention(true);
      }
    }
  }
  handleNew(reader) {
    let record = readRecord5(reader);
    if (!reader.bad) {
      this.counts.total = Math.min(this.counts.total + 1, this.boxMax);
      this.counts.unread = Math.min(this.counts.unread + 1, this.boxMax);
      if ((record.flags & NUMBERS67.Gift) !== 0) {
        this.counts.gifts = Math.min(this.counts.gifts + 1, this.boxMax);
      }
      this.onCounts();
      this.onNew(record);
      if (this.viewing) {
        this.requestPage(this.page, true);
      } else {
        this.setAttention(true);
      }
    }
  }
  handlePage(reader) {
    let record = readRecord3(reader);
    if (!reader.bad) {
      this._askedPage = 0;
      this.pages = Math.max(1, record.pages);
      this.counts = { total: record.total, unread: record.unread, gifts: record.gifts };
      this.cache.set(record.page, record.rows);
      for (let key of this.cache.keys()) {
        if (key > this.pages) {
          this.cache.delete(key);
        }
      }
      if (record.page !== this._target && this._target <= this.pages && this.loaded) {
        this.onCounts();
        this.onWarm(record.rows);
        this._prefetch();
        return;
      }
      this._target = record.page;
      this.page = record.page;
      this.rows = record.rows;
      this.loaded = true;
      for (let row of record.rows) {
        if (this.ticked.has(row.id)) {
          this.ticked.set(row.id, row.flags);
        }
        let detail = this.details.get(row.id);
        if (detail && detail.flags !== row.flags) {
          this.details.delete(row.id);
        }
      }
      this._keepPageTicks();
      this.onCounts();
      this.onPage();
      this._prefetch();
    }
  }
  _prefetch() {
    if (!(!this.viewing || this._wantPage !== 0 || this._listTimer)) {
      for (let _wantPage of [this.page + 1, this.page - 1]) {
        if (_wantPage >= 1 && _wantPage <= this.pages && !this.cache.has(_wantPage)) {
          this._queueList(_wantPage);
          return;
        }
      }
    }
  }
  handleDetail(reader) {
    let record = readRecord4(reader);
    if (reader.bad) {
      return;
    }
    for (
      this.details.delete(record.id), this.details.set(record.id, record);
      this.details.size > VALUE_2421;
    ) {
      this.details.delete(this.details.keys().next().value);
    }
    let row = this.rows.find((row) => row.id === record.id);
    if (row && row.flags !== record.flags) {
      if ((row.flags & NUMBERS67.Read) === 0 && (record.flags & NUMBERS67.Read) !== 0) {
        this.counts.unread = Math.max(0, this.counts.unread - 1);
        this.onCounts();
      }
      row.flags = record.flags;
      this.onRow(record.id);
    }
    this.onDetail(record.id);
  }
  handleResult(reader) {
    let record = readRecord6(reader);
    if (reader.bad) {
      return;
    }
    if (record.op !== NUMBERS69.Read || record.code !== NUMBERS70.Busy) {
      this.counts = { total: record.total, unread: record.unread, gifts: record.gifts };
      this.onCounts();
    }
    let row = this.rows.find((row) => row.id === record.id);
    switch (record.op) {
      case NUMBERS69.Claim:
        if (
          record.code === NUMBERS70.OK ||
          record.code === NUMBERS70.NoGift ||
          record.code === NUMBERS70.MoneyFull
        ) {
          if (row && record.row !== 0) {
            row.flags = record.row;
            this.onRow(record.id);
          }
          let detail = this.details.get(record.id);
          if (detail && record.row !== 0) {
            detail.flags = record.row;
            if ((record.row & NUMBERS67.Claimed) !== 0) {
              detail.got =
                NUMBERS68.Items |
                NUMBERS68.Copper |
                NUMBERS68.Gold |
                NUMBERS68.Locked |
                NUMBERS68.Exp |
                NUMBERS68.Zhenqi;
            } else {
              if (record.code === NUMBERS70.MoneyFull) {
                this.details.delete(record.id);
                this.read(record.id);
              }
            }
            this.onDetail(record.id);
          }
        } else {
          if (record.code === NUMBERS70.Gone) {
            this.details.delete(record.id);
            this.requestPage(this.page, true);
          }
        }
        break;
      case NUMBERS69.ClaimItem:
        if (row && record.row !== 0 && row.flags !== record.row) {
          row.flags = record.row;
          this.onRow(record.id);
        }
        if (record.code === NUMBERS70.Gone) {
          this.details.delete(record.id);
          this.requestPage(this.page, true);
        }
        break;
      case NUMBERS69.ReadAll:
        if (record.done > 0) {
          for (let row of this.rows) {
            row.flags |= NUMBERS67.Read;
          }
          for (let detail of this.details.values()) {
            detail.flags |= NUMBERS67.Read;
          }
          this.onPage();
          this.requestPage(this.page, true);
        }
        break;
      case NUMBERS69.ClaimMany:
      case NUMBERS69.DeleteMany:
        if (record.op === NUMBERS69.DeleteMany && record.code === NUMBERS70.NeedConfirm) {
          this.onConfirmMany(this._delMany);
          break;
        }
        if (record.done > 0) {
          this.clearTicks();
          this.details.clear();
          this.requestPage(this.page, true);
        }
        break;
      case NUMBERS69.ClaimAll:
        if (record.done > 0) {
          this.details.clear();
          this.requestPage(this.page, true);
        }
        break;
      case NUMBERS69.Delete:
        if (record.code === NUMBERS70.NeedConfirm) {
          this.onConfirm(record.id);
        } else {
          if (record.code === NUMBERS70.OK || record.code === NUMBERS70.Gone) {
            this.details.delete(record.id);
            this.requestPage(this.page, true);
          }
        }
        break;
      case NUMBERS69.DeleteRead:
        if (record.done > 0) {
          this.details.clear();
          this.requestPage(this.page, true);
        }
        break;
      case NUMBERS69.Read:
        if (record.code === NUMBERS70.Gone) {
          this.details.delete(record.id);
          this.requestPage(this.page, true);
        }
        break;
      default:
        break;
    }
    this.onResult(record);
  }
  requestPage(page, al2 = false) {
    page = Math.max(1, Math.floor(page) || 1);
    this._target = page;
    if (al2) {
      this.cache.clear();
    } else {
      let rows = this.cache.get(page);
      if (rows && (page !== this.page || this.rows !== rows)) {
        this.page = page;
        this.rows = rows;
        this.loaded = true;
        this._keepPageTicks();
        this.onPage();
      }
    }
    if (!(
      !al2 &&
      page === this._askedPage &&
      this._wantPage === 0 &&
      this.now() - this._listAt < 3000
    )) {
      this._queueList(page);
    }
  }
  _queueList(_wantPage) {
    this._wantPage = _wantPage;
    if (this._listTimer) {
      return;
    }
    let al2 = this._listAt + VALUE_3503 - this.now();
    if (al2 > 0) {
      this._listTimer = this.setTimeout(() => {
        this._listTimer = 0;
        this._sendList();
      }, al2);
      return;
    }
    this._sendList();
  }
  _sendList() {
    let _wantPage = this._wantPage;
    this._wantPage = 0;
    this._askedPage = _wantPage;
    this._listAt = this.now();
    this.send(PACKET21.List, (writer) => writer.u16(Math.min(_wantPage, 65535)).u8(VALUE_825));
  }
  read(_wantRead) {
    if (this.details.has(_wantRead)) {
      return true;
    }
    this._wantRead = _wantRead;
    if (this._readTimer) {
      return false;
    }
    let al2 = this._readAt + VALUE_180 - this.now();
    return al2 > 0
      ? ((this._readTimer = this.setTimeout(() => {
          this._readTimer = 0;
          this._sendRead();
        }, al2)),
        false)
      : (this._sendRead(), false);
  }
  _sendRead() {
    let _wantRead = this._wantRead;
    this._wantRead = 0;
    if (!(!_wantRead || this.details.has(_wantRead))) {
      this._readAt = this.now();
      this.send(PACKET21.Read, (writer) => writer.i32(_wantRead));
    }
  }
  claim(al1) {
    this.send(PACKET21.Claim, (writer) => writer.i32(al1));
  }
  claimAll() {
    this.send(PACKET21.ClaimAll);
  }
  claimItem(id, index) {
    this.send(PACKET21.ClaimItem, (writer) => writer.i32(id).u8(index));
  }
  readAll() {
    this.send(PACKET21.ReadAll);
  }
  tickedIds() {
    return [...this.ticked.keys()].slice(0, VALUE_10013);
  }
  claimMany(al1) {
    if (al1.length > 0) {
      this.send(PACKET21.ClaimMany, (writer) =>
        al1.reduce((total, al4) => total.i32(al4), writer.u8(al1.length)),
      );
    }
  }
  removeMany(_delMany, al2) {
    if (_delMany.length > 0) {
      this._delMany = _delMany;
      this.send(PACKET21.DeleteMany, (writer) =>
        _delMany.reduce((total, al5) => total.i32(al5), writer.u8(al2 ? 1 : 0).u8(_delMany.length)),
      );
    }
  }
  remove(al1, al2) {
    this.send(PACKET21.Delete, (writer) => writer.i32(al1).u8(al2 ? 1 : 0));
  }
  removeRead() {
    this.send(PACKET21.DeleteRead);
  }
  opened() {
    this.viewing = true;
    this.setAttention(false);
    this.requestPage(1, true);
  }
  closed() {
    this.viewing = false;
    this.clearTicks();
  }
};
export { buildHud3, ky };
