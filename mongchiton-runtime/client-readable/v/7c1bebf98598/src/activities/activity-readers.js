import { k as VALUE_2 } from "./activity-packets.js";
function readRecord(reader) {
  let record = { next: reader.str(), secs: reader.i32(), rows: [] };
  for (let k = reader.u8(); k > 0 && !reader.bad; k--) {
    record.rows.push({
      id: reader.i32(),
      name: reader.str(),
      level: reader.u16(),
      model: reader.i32(),
      map: reader.str(),
      sceneId: reader.i32(),
      x: reader.i16(),
      y: reader.i16(),
      percent: reader.u8(),
      killer: reader.str(),
      killerId: reader.i32(),
      killerOnline: reader.u8() !== 0,
      des: reader.str(),
      skill: reader.str(),
    });
  }
  return record;
}
function readRecord2(reader) {
  let record = { tab: reader.u8(), page: reader.u16(), pages: reader.u16(), rows: [] };
  for (let k = reader.u8(); k > 0 && !reader.bad; k--) {
    let record2 = {
      id: reader.i32(),
      activeId: reader.u8(),
      name: reader.str(),
      time: reader.str(),
      type: reader.str(),
      cond: reader.str(),
      text: reader.str(),
      counted: reader.u8() !== 0,
      done: 0,
      max: 0,
      awards: [],
      btn: false,
      btnType: 0,
      npcId: 0,
      panel: 0,
      sceneId: 0,
      x: 0,
      y: 0,
      hot: false,
      open: false,
      isNew: false,
      countdown: 0,
    };
    if (record2.counted) {
      record2.done = reader.i32();
      record2.max = reader.i32();
    }
    for (let q = reader.u8(); q > 0 && !reader.bad; q--) {
      record2.awards.push(reader.u8());
    }
    record2.btn = reader.u8() !== 0;
    if (record2.btn) {
      record2.btnType = reader.u8();
      let r = reader.i32();
      if (record2.btnType === VALUE_2) {
        record2.panel = r;
      } else {
        record2.npcId = r;
      }
      record2.sceneId = reader.i32();
      record2.x = reader.i16();
      record2.y = reader.i16();
    }
    record2.hot = reader.u8() !== 0;
    record2.open = reader.u8() !== 0;
    record2.isNew = reader.u8() !== 0;
    record2.countdown = reader.i32();
    record.rows.push(record2);
  }
  return record;
}
var set = new Set([3, 7, 19]),
  l = (row) => row.open && (row.hot || row.countdown < 0 || (!row.btn && !set.has(row.activeId)));
function readRecord3(reader) {
  return { kind: reader.u8(), name: reader.str() };
}
function f(h) {
  let j = Math.max(0, Math.floor(h)),
    k = (m) => (m < 10 ? "0" + m : String(m));
  return k(Math.floor(j / 3600)) + ":" + k(Math.floor(j / 60) % 60) + ":" + k(j % 60);
}
export { readRecord as a, readRecord2 as b, l as c, readRecord3 as d, f as e };
