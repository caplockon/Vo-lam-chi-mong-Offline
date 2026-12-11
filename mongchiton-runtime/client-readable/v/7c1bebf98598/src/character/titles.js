import { a as readRecord, c as readRecord2 } from "../items/item-store.js";
var PACKET = Object.freeze({
    Catalog: 500,
    List: 501,
    Stats: 502,
    Player: 503,
    Vote: 504,
    AwardInfo: 505,
    AwardClaim: 506,
    Refresh: 507,
  }),
  PACKET2 = Object.freeze({
    Catalog: 510,
    List: 511,
    Stats: 512,
    Player: 513,
    Vote: 514,
    AwardInfo: 515,
    Equip: 1780,
  }),
  VALUE_16 = 16,
  scope = 0,
  scope2 = 1,
  VALUE_1 = 1,
  VALUE_2 = 2,
  VALUE_12 = 1,
  VALUE_22 = 2,
  VALUE_4 = 4,
  NUMBERS = [1, 2, 3, 61, 29, 62, 63, 64],
  LABELS = ["Sơ", "Trung", "Cao", "Siêu"];
function E(id) {
  let u = id - 100,
    z = Math.floor(u / 10),
    F = (u % 10) - 1;
  return u > 0 && z >= 1 && z <= 3 && F >= 0 && F < NUMBERS.length ? z : 0;
}
function R(id) {
  return E(id) ? NUMBERS[((id - 100) % 10) - 1] : id;
}
function C(q, muc) {
  let index = NUMBERS.indexOf(q);
  return muc > 0 && index >= 0 ? 100 + 10 * muc + index + 1 : q;
}
var VALUE_8 = 8,
  VALUE_162 = 16,
  VALUE_65535 = 65535,
  VALUE_0 = 0,
  VALUE_13 = 1,
  VALUE_10 = 10;
function readRecord3(reader) {
  let hash = reader.u32(),
    F = reader.u8(),
    record = {
      hash: hash,
      same: (F & VALUE_1) !== 0,
      gm: (F & VALUE_2) !== 0,
      version: reader.u32(),
      hour: reader.u8(),
      boards: null,
    };
  if (!record.same) {
    record.boards = [];
    for (let H = reader.u8(); H > 0 && !reader.bad; H--) {
      let id = reader.u8(),
        Q = reader.u8();
      record.boards.push({
        id: id,
        sameLevel: (Q & VALUE_12) !== 0,
        sameKind: (Q & VALUE_22) !== 0,
        instance: (Q & VALUE_4) !== 0,
        hidden: (Q & VALUE_8) !== 0,
        time: (Q & VALUE_162) !== 0,
        name: reader.str(),
        column: reader.str(),
        rule: reader.str(),
        ruleSame: reader.str(),
      });
    }
  }
  return record;
}
function readRecord4(reader) {
  let record = {
    type: reader.u8(),
    scope: reader.u8(),
    level: reader.i32(),
    page: reader.u8(),
    seq: reader.u8(),
    version: reader.u32(),
    same: false,
    pages: 0,
    mine: 0,
    rows: [],
  };
  record.same = (reader.u8() & VALUE_1) !== 0;
  if (!record.same) {
    record.pages = reader.u8();
    record.mine = reader.u16();
    for (let u = reader.u8(); u > 0 && !reader.bad; u--) {
      record.rows.push({
        id: reader.i32(),
        name: reader.str(),
        value: reader.f64(),
        rank: reader.u16(),
        guild: reader.str(),
      });
    }
  }
  return record;
}
function readRecord5(reader) {
  let list = [];
  for (let u = reader.u8(); u > 0 && !reader.bad; u--) {
    list.push({ type: reader.u8(), all: reader.u16(), same: reader.u16() });
  }
  return list;
}
function readRecord6(reader) {
  return { id: reader.i32(), online: reader.u8() === 1, like: reader.i32(), dislike: reader.i32() };
}
function readRecord7(reader) {
  let record = { id: reader.i32(), body: reader.i32(), look: [], items: [], sets: [] };
  for (let z = reader.u8(); z > 0 && !reader.bad; z--) {
    record.look.push({ kind: reader.u8(), avatar: reader.i32() });
  }
  for (let F = reader.u8(); F > 0 && !reader.bad; F--) {
    let record2 = readRecord2(reader);
    if (!reader.bad) {
      record.items.push(record2);
    }
  }
  for (let H = reader.u8(); H > 0 && !reader.bad; H--) {
    record.sets.push(reader.u8());
  }
  readRecord(reader, record.items, VALUE_16);
  return record;
}
function readRecord8(reader) {
  return { kind: reader.u8(), id: reader.i32(), like: reader.i32(), dislike: reader.i32() };
}
function readRecord9(reader) {
  let record = { hash: reader.u32(), same: false, rows: null, status: [] };
  record.same = (reader.u8() & VALUE_1) !== 0;
  if (!record.same) {
    record.rows = [];
    for (let u = reader.u16(); u > 0 && !reader.bad; u--) {
      record.rows.push({
        type: reader.u8(),
        top: reader.u8(),
        item: reader.i32(),
        count: reader.i32(),
      });
    }
  }
  for (let z = reader.u8(); z > 0 && !reader.bad; z--) {
    record.status.push({ type: reader.u8(), top: reader.u8(), status: reader.u8() });
  }
  return record;
}
function writeRecord(writer, type, scope, page, seq, id, search) {
  writer.u8(type).u8(scope).u8(page).u8(seq).u32(id).str(search);
}
export {
  PACKET as a,
  PACKET2 as b,
  VALUE_16 as c,
  scope as d,
  scope2 as e,
  LABELS as f,
  E as g,
  R as h,
  C as i,
  VALUE_65535 as j,
  VALUE_0 as k,
  VALUE_13 as l,
  VALUE_10 as m,
  readRecord3 as n,
  readRecord4 as o,
  readRecord5 as p,
  readRecord6 as q,
  readRecord7 as r,
  readRecord8 as s,
  readRecord9 as t,
  writeRecord as u,
};
