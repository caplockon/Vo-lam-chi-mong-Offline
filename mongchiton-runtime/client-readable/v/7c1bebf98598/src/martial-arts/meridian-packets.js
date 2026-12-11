var PACKET = Object.freeze({
    Open: 740,
    Meridian: 741,
    Dantian: 742,
    Jingjie: 743,
    Biguan: 744,
    Lianti: 745,
    Zhenqi: 746,
  }),
  PACKET2 = Object.freeze({
    Config: 750,
    Zhenqi: 751,
    MeridianState: 752,
    MeridianEvent: 753,
    DantianState: 754,
    JingjieState: 755,
    BiguanState: 756,
    LiantiState: 757,
    Result: 758,
    BiguanTip: 759,
  }),
  VALUE_747 = 747,
  VALUE_40 = 40,
  VALUE_41 = 41,
  VALUE_42 = 42,
  VALUE_43 = 43,
  NUMBERS = Object.freeze({ Meridian: 1, Dantian: 2, Jingjie: 3, Biguan: 4, Lianti: 5, Zhenqi: 6 }),
  NUMBERS2 = Object.freeze({ Fail: 0, OK: 1, Refused: 2 }),
  NUMBERS3 = Object.freeze({ Activate: 1, Break: 2, Qihai: 3, LongChau: 4, HoThe: 5 }),
  NUMBERS4 = Object.freeze({ Start: 1, Success: 2, Fail: 3, Branch: 4, Break: 5 }),
  NUMBERS5 = Object.freeze({ Upgrade: 1, Learn: 2, Book: 3, Panel: 4 }),
  NUMBERS6 = Object.freeze({ Upgrade: 1, Weilie: 2 }),
  NUMBERS7 = Object.freeze({ Claim: 1, ClaimDouble: 2 }),
  NUMBERS8 = Object.freeze({ Feed: 1, Upgrade: 2, UpgradeMagic: 3 }),
  VALUE_43200 = 43200;
function readRecord(reader) {
  let map = new Map(),
    s = reader.u8();
  for (let index = 0; index < s && !reader.bad; index++) {
    let id = reader.i32();
    map.set(id, { id: id, name: reader.str(), icon: reader.i32() });
  }
  return map;
}
function readRecord2(reader) {
  let l = reader.u8(),
    list = [];
  for (let index = 0; index < l && !reader.bad; index++) {
    list.push(reader.i32());
  }
  return list;
}
function readRecord3(reader) {
  let E = reader.u16(),
    nodes = [];
  for (let index = 0; index < E && !reader.bad; index++) {
    let record = {
      id: reader.u16(),
      tier: reader.u8(),
      branch: reader.u8(),
      name: reader.str(),
      add: [],
      zhenqi: 0,
      odds: 0,
      itemId: 0,
      itemCount: 0,
    };
    for (let index = 0; index < 7; index++) {
      record.add.push(reader.i32());
    }
    record.zhenqi = reader.i32();
    record.odds = reader.u16();
    record.itemId = reader.i32();
    record.itemCount = reader.u16();
    nodes.push(record);
  }
  let qihai = [],
    H = reader.u8();
  for (let index = 0; index < H && !reader.bad; index++) {
    qihai.push({
      id: reader.u8(),
      name: reader.str(),
      atk: reader.i32(),
      def: reader.i32(),
      hp: reader.i32(),
      crit: reader.i32(),
      dodge: reader.i32(),
      maxZhufu: reader.i32(),
      zhenqi: reader.i32(),
      copper: reader.f64(),
      probShow: reader.u16(),
    });
  }
  let record = {
    nodes: nodes,
    qihai: qihai,
    luckStoneMax: reader.u8(),
    itemLuck: reader.i32(),
    itemLuckDragon: reader.i32(),
    itemLongChau: reader.i32(),
    itemHoThe: reader.i32(),
    breakZhenqi: reader.i32(),
    breakLongChau: reader.u8(),
    longChauMax: reader.u16(),
    longChauAdd: [reader.i32(), reader.i32(), reader.i32(), reader.i32(), reader.i32()],
    items: readRecord(reader),
    branches: [[], []],
  };
  for (let index = 0; index < 2; index++) {
    for (let index2 = 0; index2 < 8; index2++) {
      record.branches[index].push({ award: null, nodes: [] });
    }
  }
  for (let node of nodes) {
    let Z =
      node.tier < 2 && node.branch >= 1 && node.branch <= 8
        ? record.branches[node.tier][node.branch - 1]
        : null;
    if (Z) {
      if (node.id % 100 === 1) {
        Z.award = node;
      } else {
        Z.nodes.push(node);
      }
    }
  }
  return record;
}
function read(reader) {
  let record = {
      chanLong: reader.u8() !== 0,
      process: [],
      add: [],
      share: 0,
      hoTheOpen: false,
      hoThe: false,
      longChauPct: 0,
      longChauAdd: [],
      hidden: false,
      longChauUsed: 0,
      qihaiOpen: false,
      qihai: [],
      pendingMs: 0,
      pendingNode: 0,
      damaged: [],
    },
    u = reader.u8();
  for (let index = 0; index < u && !reader.bad; index++) {
    record.process.push(reader.u16());
  }
  for (let index = 0; index < 7; index++) {
    record.add.push(reader.i32());
  }
  record.share = reader.i32();
  record.hoTheOpen = reader.u8() !== 0;
  record.hoThe = reader.u8() !== 0;
  record.longChauPct = reader.i32();
  for (let index = 0; index < 5; index++) {
    record.longChauAdd.push(reader.i32());
  }
  record.hidden = reader.u8() !== 0;
  record.longChauUsed = reader.i32();
  record.qihaiOpen = reader.u8() !== 0;
  let w = reader.u8();
  for (let index = 0; index < w && !reader.bad; index++) {
    record.qihai.push({ done: reader.u8() !== 0, zhufu: reader.i32() });
  }
  record.pendingMs = reader.i32();
  record.pendingNode = reader.u16();
  let E = reader.u8();
  for (let index = 0; index < E && !reader.bad; index++) {
    record.damaged.push({ branch: reader.u8(), sec: reader.i32() });
  }
  return record;
}
function readRecord4(reader) {
  return { role: reader.u32(), kind: reader.u8(), node: reader.u16(), ms: reader.i32() };
}
function readRecord5(reader) {
  let top = reader.u8(),
    levels = [];
  for (let index = 0; index < top && !reader.bad; index++) {
    levels.push({
      id: reader.u8(),
      name: reader.str(),
      maxSkill: reader.u8(),
      atk: reader.i32(),
      def: reader.i32(),
      crit: reader.i32(),
      dodge: reader.i32(),
      hp: reader.i32(),
      school: reader.u8(),
      gangster: reader.u8(),
      others: reader.u8(),
      itemName: reader.str(),
      itemId: reader.i32(),
      itemCount: reader.i32(),
      rate: reader.u16(),
      luckyMin: reader.i32(),
      luckyMax: reader.i32(),
      schoolSkills: readRecord2(reader),
      gangsterSkills: readRecord2(reader),
      otherSkills: readRecord2(reader),
    });
  }
  let skills = [],
    E = reader.u8();
  for (let index = 0; index < E && !reader.bad; index++) {
    skills.push({
      id: reader.i32(),
      name: reader.str(),
      desc: reader.str(),
      icon: reader.i32(),
      iconBig: reader.i32(),
      coolMs: reader.i32(),
      useway: reader.u8(),
      depParam: reader.u8(),
      depValue: reader.i32(),
    });
  }
  return {
    top: top,
    levels: levels,
    skills: skills,
    itemPill: reader.i32(),
    itemAdvanced: reader.i32(),
    items: readRecord(reader),
  };
}
function read2(reader) {
  let record = {
    open: reader.u8() !== 0,
    unlocked: reader.u8() !== 0,
    level: reader.u8(),
    lucky: reader.i32(),
    learned: reader.u8(),
    party: 0,
    spouseParty: 0,
    wife: 0,
  };
  if (reader.left >= 3) {
    record.party = reader.u8();
    record.spouseParty = reader.u8();
    record.wife = reader.u8();
  }
  return record;
}
function readRecord6(reader) {
  let top = reader.u8(),
    levels = [];
  for (let index = 0; index < top && !reader.bad; index++) {
    levels.push({
      id: reader.u8(),
      name: reader.str(),
      desc: reader.str(),
      descTupo: reader.str(),
      atk: reader.i32(),
      def: reader.i32(),
      hp: reader.i32(),
      mp: reader.i32(),
      sp: reader.i32(),
      attPhai: reader.u8(),
      attGiangHo: reader.u8(),
      attOther: reader.u8(),
      itemId: reader.i32(),
      itemCount: reader.i32(),
      prob: reader.u16(),
      zhufuMax: reader.i32(),
    });
  }
  return { top: top, levels: levels, itemStone: reader.i32(), items: readRecord(reader) };
}
function read3(reader) {
  return {
    open: reader.u8() !== 0,
    level: reader.u8(),
    floor: reader.u8(),
    zhufu: reader.i32(),
    weilie: reader.u8() !== 0,
  };
}
function read4(reader) {
  return { sec: reader.i32(), exp: reader.i32(), zhenqi: reader.i32() };
}
function readRecord7(reader) {
  let top = reader.u8(),
    levels = [];
  for (let index = 0; index < top && !reader.bad; index++) {
    let record = {
      id: reader.u8(),
      name: reader.str(),
      desc: reader.str(),
      descTupo: reader.str(),
      values: [],
      itemId: 0,
      itemCount: 0,
      luckyMin: 0,
      foodId: 0,
      foodName: "",
      foodCount: 0,
      foodMap: "",
      foodMonster: "",
      location: "",
      prob: 0,
    };
    for (let index = 0; index < 10; index++) {
      record.values.push(reader.i32());
    }
    record.itemId = reader.i32();
    record.itemCount = reader.i32();
    record.luckyMin = reader.i32();
    record.foodId = reader.i32();
    record.foodName = reader.str();
    record.foodCount = reader.i32();
    record.foodMap = reader.str();
    record.foodMonster = reader.str();
    record.location = reader.str();
    record.prob = reader.i32();
    levels.push(record);
  }
  return {
    top: top,
    levels: levels,
    luckyGoal: reader.i32(),
    itemMagic: reader.i32(),
    magicMinRealm: reader.u8(),
    itemAdvanced: reader.i32(),
    items: readRecord(reader),
  };
}
function read5(reader) {
  let record = { realm: reader.u8(), used: reader.i32(), lucky: reader.i32(), values: [] };
  for (let index = 0; index < 10; index++) {
    record.values.push(reader.i32());
  }
  return record;
}
function readRecord8(reader) {
  return {
    now: reader.i32(),
    max: reader.i32(),
    dollLeft: reader.u8(),
    soulCount: reader.u16(),
    dollPerDay: reader.u8(),
  };
}
function readRecord9(reader) {
  return {
    system: reader.u8(),
    act: reader.u8(),
    status: reader.u8(),
    a: reader.i32(),
    b: reader.i32(),
  };
}
export {
  PACKET as a,
  PACKET2 as b,
  VALUE_747 as c,
  VALUE_40 as d,
  VALUE_41 as e,
  VALUE_42 as f,
  VALUE_43 as g,
  NUMBERS as h,
  NUMBERS2 as i,
  NUMBERS3 as j,
  NUMBERS4 as k,
  NUMBERS5 as l,
  NUMBERS6 as m,
  NUMBERS7 as n,
  NUMBERS8 as o,
  VALUE_43200 as p,
  readRecord3 as q,
  read as r,
  readRecord4 as s,
  readRecord5 as t,
  read2 as u,
  readRecord6 as v,
  read3 as w,
  read4 as x,
  readRecord7 as y,
  read5 as z,
  readRecord8 as A,
  readRecord9 as B,
};
