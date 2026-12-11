var PACKET = Object.freeze({
    List: 840,
    Buy: 841,
    Quote: 842,
    Withdraw: 843,
    WalletBalance: 844,
    WalletEvents: 2640,
  }),
  PACKET2 = Object.freeze({
    Wallet: 850,
    List: 851,
    Buy: 852,
    Quote: 853,
    WalletBalance: 854,
    Limits: 855,
    WalletEvents: 2641,
  }),
  VALUE_1 = 1,
  VALUE_4 = 4,
  VALUE_5 = 5,
  VALUE_7 = 7,
  VALUE_12 = 1,
  VALUE_2 = 2;
function p(tab) {
  return tab === VALUE_5 ? VALUE_2 : VALUE_12;
}
function readRecord(reader) {
  return {
    id: reader.i32(),
    itemId: reader.i32(),
    price: reader.i32(),
    origin: reader.i32(),
    hot: reader.u8() === 1,
    off: reader.u8() === 1,
    name: reader.str(),
    iconBig: reader.i32(),
    effect: reader.str(),
    desc: reader.str(),
  };
}
function readRecord2(reader) {
  let record = { tab: reader.u8(), hash: reader.u32(), full: reader.u8() === 1, rows: [] };
  if (record.full) {
    for (let k = reader.u16(); k > 0 && !reader.bad; k--) {
      record.rows.push(readRecord(reader));
    }
  }
  return record;
}
function readRecord3(reader) {
  return {
    rowId: reader.i32(),
    itemId: reader.i32(),
    price: reader.i32(),
    left: reader.i32(),
    tab: reader.u8(),
    name: reader.str(),
    iconBig: reader.i32(),
    effect: reader.str(),
  };
}
function readRecord4(reader) {
  let record = { tab: reader.u8(), resetIn: reader.u32(), rows: [] };
  for (let k = reader.u16(); k > 0 && !reader.bad; k--) {
    record.rows.push({ id: reader.i32(), limit: reader.i32(), bought: reader.i32() });
  }
  return record;
}
function readRecord5(reader) {
  return { itemId: reader.i32(), ok: reader.u8() === 1, kind: reader.u8(), count: reader.i32() };
}
function readRecord6(reader) {
  let record = { gold: reader.f64(), locked: reader.f64() };
  reader.f64();
  return record;
}
function readRecord7(reader) {
  return { tpoint: reader.f64(), bonus: reader.f64(), open: reader.u8() === 1, min: reader.i32() };
}
export {
  PACKET as a,
  PACKET2 as b,
  VALUE_1 as c,
  VALUE_4 as d,
  VALUE_5 as e,
  VALUE_7 as f,
  VALUE_12 as g,
  VALUE_2 as h,
  p as i,
  readRecord2 as j,
  readRecord3 as k,
  readRecord4 as l,
  readRecord5 as m,
  readRecord6 as n,
  readRecord7 as o,
};
