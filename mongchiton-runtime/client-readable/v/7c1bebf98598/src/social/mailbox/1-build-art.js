import { b as readRecord, c as readRecord2 } from "../../items/item-store.js";
import "../../items/item-descriptions.js";
import "../../ui-kit/item-icon-url.js";
import "../../ui-kit/item-tooltip-bindings.js";
import "../../ui-kit/art-button.js";
import "../../ui-kit/title-tooltip.js";
import { q as t } from "../../ui-kit/art-loader.js";
import "../../ui-kit/window-placement.js";
import { B as a1, C as a2 } from "../../ui-kit/art-cache.js";
var PACKET = Object.freeze({
  List: 2400,
  Read: 2401,
  Claim: 2402,
  ClaimAll: 2403,
  Delete: 2404,
  DeleteRead: 2405,
  ClaimItem: 2406,
  ReadAll: 2407,
  ClaimMany: 2408,
  DeleteMany: 2409,
});
var PACKET2 = Object.freeze({ Summary: 2420, Page: 2421, Detail: 2422, New: 2423, Result: 2424 });
var VALUE_8 = 8;
var VALUE_100 = 100;
var VALUE_82 = 8;
var VALUE_1 = 1;
var NUMBERS = Object.freeze({ Read: 1, Gift: 2, Claimed: 4, System: 8, Pinned: 16 });
var NUMBERS2 = Object.freeze({ Items: 1, Copper: 2, Gold: 4, Locked: 8, Exp: 16, Zhenqi: 32 });
var NUMBERS3 = Object.freeze({
  Claim: 1,
  ClaimAll: 2,
  Delete: 3,
  DeleteRead: 4,
  Read: 5,
  ClaimItem: 6,
  ReadAll: 7,
  ClaimMany: 8,
  DeleteMany: 9,
});
var NUMBERS4 = Object.freeze({
  OK: 0,
  Gone: 1,
  NoGift: 2,
  BagFull: 3,
  MoneyFull: 4,
  NeedConfirm: 5,
  Busy: 6,
  Nothing: 7,
});
function readRecord3(reader) {
  return {
    total: reader.u16(),
    unread: reader.u16(),
    gifts: reader.u16(),
    flags: reader.u8(),
    rows: reader.u8(),
    boxMax: reader.u16(),
  };
}
function readRecord4(reader) {
  let record = {
      page: reader.u16(),
      pages: reader.u16(),
      total: reader.u16(),
      unread: reader.u16(),
      gifts: reader.u16(),
      rows: [],
    },
    a5 = reader.u8();
  for (let index = 0; index < a5 && !reader.bad; index++) {
    record.rows.push({
      id: reader.i32(),
      flags: reader.u8(),
      from: reader.str(),
      title: reader.str(),
      at: reader.u32(),
      exp: reader.u32(),
      item: reader.i32(),
    });
  }
  return record;
}
function readRecord5(reader) {
  let record = {
      id: reader.i32(),
      flags: reader.u8(),
      from: reader.str(),
      title: reader.str(),
      body: reader.str(),
      at: reader.u32(),
      exp: reader.u32(),
      copper: reader.f64(),
      gold: reader.i32(),
      locked: reader.i32(),
      expGift: reader.f64(),
      got: reader.u8(),
      items: [],
      zhenqi: 0,
      gotLines: 0,
    },
    a5 = reader.u8();
  for (let index = 0; index < a5 && !reader.bad; index++) {
    record.items.push({ id: reader.i32(), count: reader.i32(), bind: reader.u8() !== 0 });
  }
  if (!reader.bad && reader.left >= 4) {
    record.zhenqi = reader.i32();
  }
  if (!reader.bad && reader.left >= 1) {
    for (let a7 = reader.u8(); a7 > 0 && !reader.bad; a7--) {
      let a8 = reader.u8(),
        inst = readRecord2(reader);
      if (!reader.bad && record.items[a8]) {
        record.items[a8].inst = inst;
      }
    }
  }
  if (!reader.bad && reader.left >= 1) {
    for (let aa = reader.u8(); aa > 0 && !reader.bad; aa--) {
      let ab = reader.u8(),
        hours = reader.i32();
      if (!reader.bad && record.items[ab]) {
        record.items[ab].hours = hours;
      }
    }
  }
  if (!reader.bad && reader.left >= 2) {
    record.gotLines = reader.u16();
  }
  readRecord(reader, (ad) => record.items[ad] && record.items[ad].inst);
  return record;
}
function readRecord6(reader) {
  return { id: reader.i32(), flags: reader.u8(), from: reader.str(), title: reader.str() };
}
function readRecord7(reader) {
  return {
    op: reader.u8(),
    code: reader.u8(),
    id: reader.i32(),
    done: reader.u16(),
    left: reader.u16(),
    total: reader.u16(),
    unread: reader.u16(),
    gifts: reader.u16(),
    row: reader.u8(),
  };
}
var LABELS = Object.freeze({
  title: "title",
  body: "canvas",
  close: "closeButton",
  small: "smallButton",
  prev: "previousButton",
  next: "nextButton",
  box: "box",
});
function v(giftLine, a4) {
  return a2(giftLine, LABELS[a4]);
}
function buildArt(nextBtn, a4, a5 = false) {
  return a1(nextBtn, LABELS[a4]).then((result) => {
    if (result && a5) {
      nextBtn.classList.add("has-art");
    }
    return result;
  });
}
function l(a3, className, textContent = "") {
  let element = document.createElement(a3);
  element.className = className;
  if (textContent !== "") {
    element.textContent = textContent;
  }
  return element;
}
function k(className, a4, a5) {
  let a6 = l("button", className, a4);
  a6.type = "button";
  a6.addEventListener("click", () => {
    a6.blur();
    a5();
  });
  return a6;
}
function W(second) {
  let a4 = Math.round(Number(second) || 0),
    a5 = String(Math.abs(a4)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return a4 < 0 ? "-" + a5 : a5;
}
var A = (a3) => String(a3).padStart(2, "0");
var height = 158;
var VALUE_270 = 270;
var VALUE_206 = 206;
var VALUE_318 = 318;
var height2 = 256;
var VALUE_40 = 40;
function j(a3) {
  let date = new Date(a3 * 1000);
  return (
    A(date.getDate()) +
    "/" +
    A(date.getMonth() + 1) +
    "\x20" +
    A(date.getHours()) +
    ":" +
    A(date.getMinutes())
  );
}
function J(a3) {
  let a4 = Math.floor((a3 + 60) / 86400);
  return a4 >= 1
    ? "Còn " + a4 + " ngày"
    : a3 >= 3600
      ? "Còn " + Math.floor(a3 / 3600) + " giờ"
      : a3 > 0
        ? "Sắp hết hạn"
        : "Đã hết hạn";
}
var LABELS2 = Object.freeze({
  title: "Phi Cáp Truyền Thư",
  empty: "Chưa có phong thư nào",
  loading: "Bồ câu đang mang thư về...",
  pick: "Chọn một phong thư để đọc",
  opening: "Đang mở thư...",
  from: "Người gửi: ",
  gift: "Quà đính kèm",
  hasGift: "Có quà",
  claimed: "Đã nhận",
  pinned: "[Ghim]",
  claim: "Nhận",
  claimAll: "Nhận tất cả",
  remove: "Xoá",
  removeRead: "Xoá thư đã đọc",
  readAll: "Đánh dấu đã đọc",
  tickAll: "Chọn hết",
  untick: "Bỏ chọn",
  tick: "Chọn thư",
  confirmMany1: "Trong các thư đã chọn có thư còn quà chưa nhận.",
  count: "Thư: ",
  copper: "Đồng",
  gold: "TPoint",
  locked: "TPoint khoá",
  exp: "Kinh nghiệm:",
  zhenqi: "Chân khí:",
  got: " (đã nhận)",
  confirm1: "Thư này còn quà chưa nhận.",
  confirm2: "Xoá thư thì quà mất theo. Vẫn xoá?",
  yes: "Xác nhận",
  no: "Huỷ",
});
function m(a3, a4) {
  if (a3._text !== a4) {
    a3._text = a4;
    a3.textContent = a4;
  }
}
var pattern = /ξt([^;]{1,80});/g;
var it = { pattern: pattern, node: (a3) => l("span", "ml-hl", a3[1]) };
function et(dBody, body) {
  dBody.textContent = body.includes("ξ") ? "" : body;
  if (body.includes("ξ")) {
    t(dBody, body, [it]);
  }
}
function st(dBody, _text) {
  if (dBody._text !== _text) {
    dBody._text = _text;
    et(dBody, _text);
  }
}
function h(a3, a4, a5) {
  let a6 = "_" + a4;
  if (a3[a6] !== a5) {
    a3[a6] = a5;
    a3.classList.toggle(a4, a5);
  }
}
export {
  J,
  LABELS2,
  NUMBERS,
  NUMBERS2,
  NUMBERS3,
  NUMBERS4,
  PACKET,
  PACKET2,
  VALUE_1,
  VALUE_100,
  VALUE_206,
  VALUE_270,
  VALUE_318,
  VALUE_40,
  VALUE_8,
  VALUE_82,
  W,
  buildArt,
  et,
  h,
  height,
  height2,
  j,
  k,
  l,
  m,
  readRecord3,
  readRecord4,
  readRecord5,
  readRecord6,
  readRecord7,
  st,
  v,
};
