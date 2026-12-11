var PACKET = Object.freeze({ Sheet: 370, Add: 371, Reset: 372 }),
  PACKET2 = Object.freeze({ Sheet: 380, Result: 381 }),
  VALUE_1 = 1,
  VALUE_2 = 2,
  VALUE_0 = 0,
  VALUE_12 = 1,
  VALUE_22 = 2,
  VALUE_4 = 4;
function readRecord(reader) {
  return {
    level: reader.u16(),
    exp: reader.f64(),
    expNeed: reader.f64(),
    hp: reader.i32(),
    maxHp: reader.i32(),
    maxMp: reader.i32(),
    maxPp: reader.i32(),
    atk: reader.i32(),
    def: reader.i32(),
    crit: reader.i32(),
    dodge: reader.i32(),
    attackSpeed: reader.u16(),
    moveSpeed: reader.u16(),
    free: reader.i32(),
    points: [reader.i32(), reader.i32(), reader.i32(), reader.i32()],
    copper: reader.f64(),
  };
}
function readRecord2(reader) {
  return { op: reader.u8(), code: reader.u8(), text: reader.str() };
}
function writeRecord(writer, add) {
  for (let index = 0; index < VALUE_4; index++) {
    writer.i32(add[index] | 0);
  }
}
var v = Object.freeze({ Head: 1200 }),
  PACKET3 = Object.freeze({ Info: 1210, Head: 1211, Fight: 1213, Sets: 1214, FightDetail: 1215 });
function readRecord3(reader) {
  let list = [];
  for (let q = reader.u8(); q > 0 && !reader.bad; q--) {
    list.push(reader.u8());
  }
  return list;
}
function readRecord4(reader) {
  let id = reader.u32(),
    values = [];
  for (let index = 0; index < 8; index++) {
    values.push(reader.i32());
  }
  return { id: id, values: values };
}
function readRecord5(reader) {
  return {
    party: reader.u8(),
    head: reader.u8(),
    guild: reader.str(),
    spouse: reader.str(),
    achieve: reader.i32(),
    qi: reader.i32(),
    qiMax: reader.i32(),
    mp: reader.i32(),
    mpMax: reader.i32(),
    pp: reader.i32(),
    ppMax: reader.i32(),
    prestige: reader.i32(),
    flag: reader.u8(),
  };
}
var f = Object.freeze([
    {
      short: "T.công",
      name: "tấn công",
      tip: "Cộng điểm tấn công sẽ tăng tấn công",
      effect: { atk: 2 },
    },
    {
      short: "P.thủ",
      name: "phòng thủ",
      tip: "Cộng điểm phòng thủ sẽ tăng phòng thủ",
      effect: { def: 2 },
    },
    {
      short: "T.pháp",
      name: "thân pháp",
      tip: "Cộng điểm thân pháp sẽ tăng Né tránh và Bạo kích",
      effect: { crit: 1, dodge: 2 },
    },
    {
      short: "S.khỏe",
      name: "sức khỏe",
      tip: "Tăng thêm điểm SL, NL và TL",
      effect: { maxHp: 8, maxMp: 4, maxPp: 1 },
    },
  ]),
  VALUE_30 = 30;
function r() {
  return new Array(VALUE_4).fill(0);
}
function o(j) {
  let n = 0;
  for (let q of j) {
    n += q;
  }
  return n;
}
function p(base, points) {
  for (let index = 0; index < VALUE_4; index++) {
    if (base[index] !== points[index]) {
      return false;
    }
  }
  return true;
}
var PotentialPoints = class {
    constructor() {
      this.base = r();
      this.add = r();
      this.free = 0;
    }
    get pending() {
      return o(this.add);
    }
    get left() {
      return this.free - this.pending;
    }
    get spent() {
      return o(this.base);
    }
    sync(j) {
      let flag = !p(this.base, j.points);
      this.base = j.points.slice(0, VALUE_4);
      this.free = Math.max(0, j.free);
      if (flag || this.pending > this.free) {
        this.clear();
      }
    }
    clear() {
      this.add = r();
    }
    give(index, left) {
      let left2 = Math.min(left, this.left);
      return left2 <= 0 ? false : ((this.add[index] += left2), true);
    }
    giveAll(index) {
      return this.give(index, this.left);
    }
    take(j, q) {
      let t = Math.min(q, this.add[j]);
      return t <= 0 ? false : ((this.add[j] -= t), true);
    }
    takeAll(i) {
      return this.take(i, this.add[i]);
    }
    recommend() {
      if (this.free <= 0) {
        return false;
      }
      let i = Math.floor(this.free * 0.2);
      this.add = [this.free - 3 * i, i, i, i];
      return true;
    }
    preview() {
      let record = { atk: 0, def: 0, crit: 0, dodge: 0, maxHp: 0, maxMp: 0, maxPp: 0 };
      for (let index = 0; index < VALUE_4; index++) {
        let effect = f[index].effect;
        for (let key in effect) {
          record[key] += effect[key] * this.add[index];
        }
      }
      return record;
    }
  },
  PotentialPoints2 = class {
    constructor() {
      this.have = r();
      this.take = r();
    }
    get total() {
      return o(this.take);
    }
    sync(j) {
      let flag = !p(this.have, j.points);
      this.have = j.points.slice(0, VALUE_4);
      if (flag) {
        this.clear();
      }
    }
    clear() {
      this.take = r();
    }
    remove(j, q) {
      let t = Math.min(q, this.have[j] - this.take[j]);
      return t <= 0 ? false : ((this.take[j] += t), true);
    }
    removeAll(index) {
      return this.remove(index, this.have[index]);
    }
    keep(index, worst) {
      let worst2 = Math.min(worst, this.take[index]);
      return worst2 <= 0 ? false : ((this.take[index] -= worst2), true);
    }
    keepAll(index) {
      return this.keep(index, this.take[index]);
    }
    cost(i) {
      return i > VALUE_30 ? this.total : 0;
    }
  };
export {
  PACKET as a,
  PACKET2 as b,
  VALUE_1 as c,
  VALUE_2 as d,
  VALUE_0 as e,
  VALUE_12 as f,
  VALUE_22 as g,
  readRecord as h,
  readRecord2 as i,
  writeRecord as j,
  v as k,
  PACKET3 as l,
  readRecord3 as m,
  readRecord4 as n,
  readRecord5 as o,
  f as p,
  PotentialPoints as q,
  PotentialPoints2 as r,
};
