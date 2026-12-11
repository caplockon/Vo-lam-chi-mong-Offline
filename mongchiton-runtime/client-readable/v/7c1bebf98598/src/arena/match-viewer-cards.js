import { a as f } from "./match-viewer-labels.js";
var PACKET = Object.freeze({ List: 1720, Go: 1721, Follow: 1722 }),
  PACKET2 = Object.freeze({ List: 1730, Start: 1731, Viewers: 1732, End: 1733 }),
  VALUE_1 = 1,
  VALUE_2 = 2,
  VALUE_12 = 1,
  VALUE_22 = 2,
  VALUE_20 = 20,
  STATE_1 = 1,
  STATE_2 = 2;
function readRecord(reader) {
  let record = { kind: reader.u8(), rows: [], sched: null };
  for (let o = reader.u16(); o > 0 && !reader.bad; o--) {
    record.rows.push({
      id: reader.i32(),
      name: reader.str(),
      fighters: reader.u16(),
      viewers: reader.u16(),
      cap: reader.u16(),
      yellow: reader.u8(),
      blue: reader.u8(),
      left: -1,
      partyY: 0,
      nY: 0,
      partyB: 0,
      nB: 0,
      sword: "",
    });
  }
  if (!reader.bad && reader.left > 0) {
    record.sched = { state: reader.u8(), secs: reader.u32(), hhmm: reader.u16() };
    for (let row of record.rows) {
      Object.assign(row, {
        left: reader.u32(),
        partyY: reader.u8(),
        nY: reader.u8(),
        partyB: reader.u8(),
        nB: reader.u8(),
        sword: reader.str(),
      });
    }
  }
  return record;
}
function w(first, k) {
  let split = String(first || "")
    .split(",\x20")
    .filter(Boolean);
  return { name: split[0] || "", mates: Math.max(0, (k || split.length) - 1) };
}
function i(j) {
  let k = Math.max(0, Math.floor(j));
  return String(Math.floor(k / 3600)).padStart(2, "0") + ":" + p(k % 3600);
}
function c(hhmm) {
  return (
    String(Math.floor(hhmm / 60) % 24).padStart(2, "0") + ":" + String(hhmm % 60).padStart(2, "0")
  );
}
function getTextContent(j, sched, q) {
  if (!sched || sched.state === STATE_2) {
    return "";
  }
  let s = i(sched.secs - q);
  return sched.state === STATE_1 ? f.openNow(j, s) : f.nextOpen(j, c(sched.hhmm), s);
}
function T(rows, page, perPage) {
  let pages = Math.max(1, Math.ceil(rows.length / perPage)),
    page2 = Math.min(Math.max(1, page), pages);
  return {
    page: page2,
    pages: pages,
    rows: rows.slice((page2 - 1) * perPage, page2 * perPage),
    from: (page2 - 1) * perPage,
  };
}
function readRecord2(reader) {
  let record = {
    kind: reader.u8(),
    key: reader.i32(),
    sceneId: reader.i32(),
    follow: reader.u32(),
    x: reader.i16(),
    y: reader.i16(),
    first: reader.u8() === 1,
    choices: [],
  };
  for (let o = reader.u16(); o > 0 && !reader.bad; o--) {
    record.choices.push({ id: reader.u32(), name: reader.str(), team: reader.u8() });
  }
  return record;
}
function readRecord3(reader) {
  let record = { total: reader.u16(), names: [] };
  for (let o = reader.u16(); o > 0 && !reader.bad; o--) {
    record.names.push(reader.str());
  }
  return record;
}
function readRecord4(reader) {
  return { reason: reader.u8(), text: reader.str(), seconds: reader.u8() };
}
function L(name) {
  let k = String(name || ""),
    index = k.indexOf(" VS ");
  return index < 0 ? [k, ""] : [k.slice(0, index), k.slice(index + 4)];
}
function O(choices, follow, q) {
  if (choices.length === 0) {
    return 0;
  }
  let index = choices.findIndex((choice) => choice.id === follow);
  return index < 0 ? choices[0].id : choices[(index + q + choices.length) % choices.length].id;
}
function p(remain) {
  let remain2 = Math.max(0, Math.floor(remain));
  return (
    String(Math.floor(remain2 / 60)).padStart(2, "0") + ":" + String(remain2 % 60).padStart(2, "0")
  );
}
export {
  PACKET as a,
  PACKET2 as b,
  VALUE_1 as c,
  VALUE_2 as d,
  VALUE_12 as e,
  VALUE_22 as f,
  VALUE_20 as g,
  readRecord as h,
  w as i,
  getTextContent as j,
  T as k,
  readRecord2 as l,
  readRecord3 as m,
  readRecord4 as n,
  L as o,
  O as p,
  p as q,
};
