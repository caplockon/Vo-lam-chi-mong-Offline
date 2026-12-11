var PACKET = Object.freeze({
    Lord: 1580,
    Gift: 1581,
    List: 1582,
    Date: 1583,
    Register: 1584,
    TaxInfo: 1585,
    TaxSet: 1586,
    TaxTake: 1587,
    CannonInfo: 1588,
    CannonBuy: 1589,
    CannonFire: 1590,
    TakeSword: 1591,
    Enter: 1592,
    Auto: 1593,
  }),
  PACKET2 = Object.freeze({
    Lord: 1600,
    Gift: 1601,
    List: 1602,
    Date: 1603,
    Register: 1604,
    TaxInfo: 1605,
    TaxSet: 1606,
    TaxTake: 1607,
    CannonInfo: 1608,
    CannonBuy: 1609,
    CannonDelay: 1610,
    CannonResult: 1611,
    SwordBar: 1612,
    SwordResult: 1613,
    Realtime: 1614,
    Head: 1615,
    Tax: 1616,
    CannonFx: 1617,
    Tip: 1618,
    Close: 1620,
  }),
  VALUE_20037 = 20037,
  VALUE_20002 = 20002,
  VALUE_1680 = 1680,
  VALUE_22 = 22,
  VALUE_500 = 500,
  VALUE_600 = 600,
  VALUE_501 = 501,
  VALUE_502 = 502,
  T = Object.freeze({ 1761: VALUE_501, 1762: VALUE_502 }),
  VALUE_21000 = 21000,
  MID10062 = "mid10062",
  VALUE_3 = 3;
function readRecord(reader) {
  return { guildId: reader.i32(), lordId: reader.i32(), guildName: reader.str() };
}
function readRecord2(reader) {
  let record = {
      guildId: reader.i32(),
      leader: reader.str(),
      guildName: reader.str(),
      names: {},
      ids: {},
    },
    q = reader.u8();
  for (let index = 0; index < q && !reader.bad; index++) {
    let s = reader.u8();
    record.ids[s] = reader.i32();
    record.names[s] = reader.str();
  }
  reader.i32();
  return record;
}
function readRecord3(reader) {
  let list = [],
    q = reader.u8();
  for (let index = 0; index < q && !reader.bad; index++) {
    let w = reader.f64();
    reader.f64();
    let defend = "";
    if (reader.u8() === 1) {
      reader.i32();
      defend = reader.str();
    }
    let attack = [],
      B = reader.u16();
    for (let index = 0; index < B && !reader.bad; index++) {
      reader.i32();
      attack.push(reader.str());
    }
    list.push({ at: w, defend: defend, attack: attack });
  }
  return list;
}
function readRecord4(reader) {
  return {
    rate: reader.i32(),
    yesterday: reader.f64(),
    left: reader.f64(),
    a: reader.u8(),
    b: reader.u8(),
    c: reader.u8(),
  };
}
function readRecord5(reader) {
  return {
    npcId: reader.i32(),
    ammo: reader.i32(),
    damage: reader.i32(),
    miss: reader.i16(),
    scope: reader.i16(),
    count: reader.i32(),
    price: reader.i32(),
  };
}
function readRecord6(reader) {
  let record = { ok: reader.u8() === 1, text: "", ammo: 0, x: 0, y: 0, hurt: [], dead: [] };
  if (!record.ok) {
    record.text = reader.str();
    return record;
  }
  record.ammo = reader.i32();
  record.x = reader.i16();
  record.y = reader.i16();
  reader.i16();
  for (let q of [record.hurt, record.dead]) {
    let r = reader.u16();
    for (let index = 0; index < r && !reader.bad; index++) {
      q.push(reader.str());
    }
  }
  return record;
}
function readRecord7(reader) {
  let held = reader.u8() === 1;
  return held
    ? {
        held: held,
        x: reader.i16(),
        y: reader.i16(),
        leader: reader.str(),
        keep: reader.u8(),
        guild: reader.str(),
        stay: reader.u8(),
        left: reader.u8(),
      }
    : {
        held: held,
        x: reader.i16(),
        y: reader.i16(),
        home: reader.u8(),
        stay: reader.u8(),
        left: reader.u8(),
      };
}
function readRecord8(reader) {
  return { ammo: reader.i32(), x: reader.i16(), y: reader.i16(), scope: reader.i16() };
}
function readRecord9(reader) {
  return { title: reader.str(), html: reader.str(), npcId: reader.i32() };
}
export {
  PACKET as a,
  PACKET2 as b,
  VALUE_20037 as c,
  VALUE_20002 as d,
  VALUE_1680 as e,
  VALUE_22 as f,
  VALUE_500 as g,
  VALUE_600 as h,
  VALUE_501 as i,
  VALUE_502 as j,
  T as k,
  VALUE_21000 as l,
  MID10062 as m,
  VALUE_3 as n,
  readRecord as o,
  readRecord2 as p,
  readRecord3 as q,
  readRecord4 as r,
  readRecord5 as s,
  readRecord6 as t,
  readRecord7 as u,
  readRecord8 as v,
  readRecord9 as w,
};
