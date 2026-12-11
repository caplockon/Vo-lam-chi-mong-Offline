var PACKET = Object.freeze({ Complete: 1940, Easier: 1941, Richer: 1942 }),
  i = Object.freeze({ State: 1960 }),
  VALUE_1943 = 1943,
  VALUE_1961 = 1961;
function readRecord(reader) {
  let record = { tasks: [], pves: [], bossNext: "", boss: [] };
  for (let a0 = reader.u8(); a0 > 0 && !reader.bad; a0--) {
    record.tasks.push({
      id: reader.i32(),
      name: reader.str(),
      loop: reader.u16(),
      max: reader.u16(),
    });
  }
  for (let a1 = reader.u8(); a1 > 0 && !reader.bad; a1--) {
    record.pves.push({
      name: reader.str(),
      times: reader.u16(),
      max: reader.u16(),
      npcId: reader.i32(),
    });
  }
  record.bossNext = reader.str();
  for (let a2 = reader.u8(); a2 > 0 && !reader.bad; a2--) {
    record.boss.push(reader.str());
  }
  return record;
}
var VALUE_3 = 3,
  VALUE_5 = 5,
  VALUE_6 = 6,
  VALUE_1 = 1,
  VALUE_2 = 2,
  VALUE_1014 = 1014,
  VALUE_52 = 5,
  VALUE_12 = 1,
  VALUE_10 = 10;
function readRecord2(reader) {
  let record = {
      id: reader.i32(),
      type: reader.u8(),
      loop: reader.u16(),
      max: reader.u16(),
      active: false,
      restOnly: false,
    },
    a0 = reader.u8();
  record.active = (a0 & VALUE_1) !== 0;
  record.restOnly = (a0 & VALUE_2) !== 0;
  record.difficulty = reader.u8();
  record.bonus = reader.u8();
  record.zhenqi = reader.i32();
  record.bonusExp = reader.i32();
  record.bonusZhenqi = reader.i32();
  record.pickItem = reader.i32();
  record.pickMount = reader.i32();
  return record;
}
var PACKET2 = Object.freeze({
    Talk: 300,
    Transfer: 301,
    TaskAccept: 302,
    TaskTalk: 303,
    TaskComplete: 304,
    TaskAbandon: 305,
    TaskDebug: 306,
    TaskAcceptable: 307,
  }),
  PACKET3 = Object.freeze({
    Menu: 320,
    TaskInfo: 321,
    TaskUpdate: 322,
    TaskMarks: 323,
    TaskResult: 324,
    TaskSelf: 325,
    Event: 326,
  }),
  VALUE_13 = 1,
  VALUE_22 = 2,
  VALUE_0 = 0,
  VALUE_14 = 1,
  VALUE_23 = 2,
  VALUE_32 = 3,
  VALUE_15 = 1,
  VALUE_24 = 2,
  VALUE_33 = 3,
  VALUE_4 = 4,
  VALUE_02 = 0,
  VALUE_16 = 1,
  VALUE_25 = 2,
  VALUE_34 = 3,
  VALUE_42 = 4,
  VALUE_17 = 1,
  VALUE_26 = 2,
  VALUE_35 = 3,
  VALUE_8 = 8,
  VALUE_9 = 9,
  VALUE_51 = 51,
  VALUE_522 = 52,
  VALUE_53 = 53,
  VALUE_18 = 1,
  VALUE_27 = 2,
  VALUE_36 = 3,
  VALUE_19 = 1,
  VALUE_28 = 2,
  VALUE_37 = 3,
  VALUE_43 = 4,
  VALUE_110 = 1,
  VALUE_29 = 2,
  VALUE_111 = 1,
  VALUE_210 = 2,
  VALUE_30 = 30;
function readRecord3(reader) {
  return {
    id: reader.i32(),
    name: reader.str(),
    sceneId: reader.i32(),
    sceneName: reader.str(),
    x: reader.i16(),
    y: reader.i16(),
  };
}
function readRecord4(reader) {
  let record = {
    npcId: reader.i32(),
    bigIcon: reader.i32(),
    shopType: reader.i32(),
    funcs: [],
    tasks: [],
    trans: [],
    face: false,
    shopNeed: false,
  };
  for (let a0 = reader.u8(); a0 > 0 && !reader.bad; a0--) {
    record.funcs.push({ id: reader.i32(), name: reader.str(), kind: reader.u8() });
  }
  for (let a1 = reader.u8(); a1 > 0 && !reader.bad; a1--) {
    record.tasks.push({ id: reader.i32(), state: reader.u8() });
  }
  for (let a2 = reader.u8(); a2 > 0 && !reader.bad; a2--) {
    record.trans.push({
      func: reader.i32(),
      sceneId: reader.i32(),
      name: reader.str(),
      des: reader.str(),
      levelMin: reader.u16(),
      levelMax: reader.u16(),
      cost: reader.f64(),
      open: reader.u8() === 1,
    });
  }
  record.face = reader.u8() === 1;
  record.shopNeed = !reader.bad && reader.left > 0 ? reader.u8() === 1 : false;
  return record;
}
function readRecord5(reader) {
  let record = {
    id: reader.i32(),
    type: reader.u8(),
    name: reader.str(),
    level: reader.u16(),
    upLevel: reader.u16(),
    endLevel: reader.u16(),
    canAbandon: (reader.u8() & 1) !== 0,
    premise: reader.i32(),
    acceptNpc: readRecord3(reader),
    endNpc: readRecord3(reader),
    exp: reader.f64(),
    copper: reader.f64(),
    rewards: [],
    objectives: [],
    publishDes: "",
    unEndDes: "",
    endDes: "",
    targetDes: "",
    dialogs: [],
  };
  for (let a1 = reader.u8(); a1 > 0 && !reader.bad; a1--) {
    record.rewards.push({
      id: reader.i32(),
      count: reader.i32(),
      party: reader.u8(),
      name: reader.str(),
      icon: reader.i32(),
    });
  }
  for (let a2 = reader.u8(); a2 > 0 && !reader.bad; a2--) {
    record.objectives.push({
      kind: reader.u8(),
      id: reader.i32(),
      need: reader.i32(),
      name: reader.str(),
      sceneId: reader.i32(),
      sceneName: reader.str(),
      x: reader.i16(),
      y: reader.i16(),
    });
  }
  record.publishDes = reader.str();
  record.unEndDes = reader.str();
  record.endDes = reader.str();
  record.targetDes = reader.str();
  for (let a3 = reader.u8(); a3 > 0 && !reader.bad; a3--) {
    let record2 = { type: reader.u8(), npcId: reader.i32(), pages: [] };
    for (let a5 = reader.u8(); a5 > 0 && !reader.bad; a5--) {
      record2.pages.push({
        speakerId: reader.i32(),
        speakerName: reader.str(),
        speakerIcon: reader.i32(),
        text: reader.str(),
        reply: reader.str(),
      });
    }
    record.dialogs.push(record2);
  }
  return record;
}
function readRecord6(reader) {
  let record = { id: reader.i32(), state: reader.u8(), counts: [] };
  for (let a0 = reader.u8(); a0 > 0 && !reader.bad; a0--) {
    record.counts.push(reader.i32());
  }
  return record;
}
function readRecord7(reader) {
  let list = [];
  for (let a0 = reader.u16(); a0 > 0 && !reader.bad; a0--) {
    list.push({ npcId: reader.i32(), mark: reader.u8() });
  }
  return list;
}
function readRecord8(reader) {
  return { act: reader.u8(), taskId: reader.i32(), ok: reader.u8() === 1, npcId: reader.i32() };
}
function readRecord9(reader) {
  return { party: reader.u8() };
}
function readRecord10(reader) {
  let list = [];
  for (let a0 = reader.u16(); a0 > 0 && !reader.bad; a0--) {
    list.push({
      id: reader.i32(),
      name: reader.str(),
      nickname: reader.str(),
      talk: reader.str(),
      model: reader.i32(),
      x: reader.i16(),
      y: reader.i16(),
      direction: reader.u8(),
    });
  }
  return reader.bad ? null : list;
}
export {
  PACKET as a,
  i as b,
  VALUE_1943 as c,
  VALUE_1961 as d,
  readRecord as e,
  VALUE_3 as f,
  VALUE_5 as g,
  VALUE_6 as h,
  VALUE_1014 as i,
  VALUE_52 as j,
  VALUE_12 as k,
  VALUE_10 as l,
  readRecord2 as m,
  PACKET2 as n,
  PACKET3 as o,
  VALUE_13 as p,
  VALUE_22 as q,
  VALUE_0 as r,
  VALUE_14 as s,
  VALUE_23 as t,
  VALUE_32 as u,
  VALUE_15 as v,
  VALUE_24 as w,
  VALUE_33 as x,
  VALUE_4 as y,
  VALUE_02 as z,
  VALUE_16 as A,
  VALUE_25 as B,
  VALUE_34 as C,
  VALUE_42 as D,
  VALUE_17 as E,
  VALUE_26 as F,
  VALUE_35 as G,
  VALUE_8 as H,
  VALUE_9 as I,
  VALUE_51 as J,
  VALUE_522 as K,
  VALUE_53 as L,
  VALUE_18 as M,
  VALUE_27 as N,
  VALUE_36 as O,
  VALUE_19 as P,
  VALUE_28 as Q,
  VALUE_37 as R,
  VALUE_43 as S,
  VALUE_110 as T,
  VALUE_29 as U,
  VALUE_111 as V,
  VALUE_210 as W,
  VALUE_30 as X,
  readRecord4 as Y,
  readRecord5 as Z,
  readRecord6 as _,
  readRecord7 as $,
  readRecord8 as aa,
  readRecord9 as ba,
  readRecord10 as ca,
};
