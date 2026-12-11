import "../../ui-kit/drawer-controls.js";
import { I as s } from "../../core/core-packets.js";
import "../../ui-kit/window-placement.js";
import "../../ui-kit/art-cache.js";
var PACKET = Object.freeze({
  PhoBanOpen: 50611,
  PhoBanStart: 50613,
  Stop: 50615,
  TrainOpen: 50617,
  TrainStart: 50619,
  VanTieuOpen: 50621,
  VanTieuStart: 50623,
  Save: 50625,
  SettingGet: 50627,
  TrainMark: 50629,
  TruyKichOpen: 50633,
  TruyKichStart: 50635,
  TruyKichTarget: 50637,
  SanLungOpen: 50639,
  SanLungStart: 50641,
  ReportGet: 50643,
  ThuLocClaim: 50647,
  NhatTrinhOpen: 50649,
  NhatTrinhStart: 50651,
  SatTranOpen: 50655,
  SatTranStart: 50657,
  SatTranName: 50659,
  SatTranConfirm: 50661,
  GoiOpen: 50663,
  GoiMua: 50665,
  NhiemVuOpen: 50685,
  NhiemVuStart: 50687,
  AnOanOpen: 50689,
  AnOanAction: 50691,
  HanhTrangOpen: 50693,
  HanhTrangKeep: 50695,
  HoPhapOpen: 50697,
  HoPhapClaim: 50699,
});
var PACKET2 = Object.freeze({
  PhoBan: 50612,
  Status: 50614,
  Train: 50618,
  VanTieu: 50622,
  Setting: 50626,
  TruyKich: 50634,
  SanLung: 50640,
  Report: 50644,
  Treasure: 50646,
  ThuLoc: 50648,
  NhatTrinh: 50650,
  SatTran: 50656,
  Streak: 50660,
  SatAsk: 50662,
  Goi: 50664,
  NhiemVu: 50686,
  AnOan: 50690,
  Alert: 50692,
  HanhTrang: 50694,
  HoPhap: 50698,
});
for (let [key, entry] of Object.entries(PACKET)) {
  s[entry] = "C.TroChien" + key;
}
for (let [key, entry] of Object.entries(PACKET2)) {
  s[entry] = "S.TroChien" + key;
}
var NUMBERS = Object.freeze({
  NONE: 0,
  PHO_BAN: 1,
  TRAIN: 2,
  VAN_TIEU: 3,
  TRUY_KICH: 4,
  SAN_LUNG: 5,
  HIEN_THI: 6,
  NHAT_TRINH: 7,
  NHIEM_VU: 8,
  AN_OAN: 9,
  HANH_TRANG: 10,
  HO_PHAP: 11,
  SAT_TRAN: 12,
});
var VALUE_12 = 12;
var VALUE_1 = 1;
var VALUE_2 = 2;
function getTextContent(mode) {
  switch (mode) {
    case NUMBERS.PHO_BAN:
      return "Phó bản";
    case NUMBERS.TRAIN:
      return "Train quái";
    case NUMBERS.VAN_TIEU:
      return "Vận tiêu";
    case NUMBERS.TRUY_KICH:
      return "Truy kích";
    case NUMBERS.SAN_LUNG:
      return "Săn lùng";
    case NUMBERS.HIEN_THI:
      return "Hiển thị";
    case NUMBERS.NHAT_TRINH:
      return "Nhật Trình";
    case NUMBERS.NHIEM_VU:
      return "Nhiệm vụ vòng";
    case NUMBERS.AN_OAN:
      return "Ân Oán";
    case NUMBERS.HANH_TRANG:
      return "Hành Trang";
    case NUMBERS.HO_PHAP:
      return "Hộ Pháp";
    case NUMBERS.SAT_TRAN:
      return "Sát Trận";
  }
  return "Trợ Chiến";
}
function readRecord(reader) {
  return reader.str().replace(/\x00+$/, "");
}
function getStatus(reader) {
  return {
    isRunning: reader.u8() === 1,
    mode: reader.u8(),
    state: reader.u8(),
    targetID: reader.i32(),
    statusText: readRecord(reader),
    runsDone: reader.i16(),
    runsPlanned: reader.i16(),
  };
}
function ae() {
  return {
    isRunning: false,
    mode: 0,
    state: 0,
    targetID: 0,
    statusText: "",
    runsDone: 0,
    runsPlanned: 0,
  };
}
function readRecord2(reader) {
  let record = {
      isEnabled: reader.u8() === 1,
      isFollower: reader.u8() === 1,
      isUseFlower: reader.u8() === 1,
      isAutoAcceptTeam: reader.u8() === 1,
      phoBans: [],
    },
    B = reader.u16();
  for (let index = 0; index < B && !reader.bad; index++) {
    record.phoBans.push({
      id: reader.i32(),
      mapID: reader.i32(),
      name: readRecord(reader),
      levelLimit: reader.i16(),
      enterCount: reader.i16(),
      maxCount: reader.i16(),
      isOpenToday: reader.u8() === 1,
      openDays: readRecord(reader),
      order: reader.u8(),
    });
  }
  record.status = getStatus(reader);
  record.muc = 0;
  record.mucs = [];
  if (reader.left > 0) {
    record.muc = reader.u8();
    for (let H = reader.u8(); H > 0 && !reader.bad; H--) {
      record.mucs.push({ name: readRecord(reader), minLevel: reader.u16() });
    }
  }
  return record;
}
function readRecord3(reader, record) {
  let record2 = {
    isEnabled: reader.u8() === 1,
    autoMinutes: reader.i32(),
    maxSelect: reader.u8(),
    switchSeconds: reader.i16(),
    selected: [],
    bookmarks: [],
  };
  for (let H = reader.u8(); H > 0 && !reader.bad; H--) {
    record2.selected.push({
      sceneID: reader.i32(),
      monsterID: reader.i32(),
      x: reader.i16(),
      y: reader.i16(),
    });
  }
  let hash = reader.i32();
  if (reader.u8() === 1) {
    let maps = [];
    for (let M = reader.u16(); M > 0 && !reader.bad; M--) {
      maps.push({ sceneID: reader.i32(), name: readRecord(reader), levelLimit: reader.i16() });
    }
    let spots = [];
    for (let N = reader.u16(); N > 0 && !reader.bad; N--) {
      spots.push({
        sceneID: reader.i32(),
        monsterID: reader.i32(),
        monsterName: readRecord(reader),
        level: reader.i16(),
        count: reader.i16(),
        isSuggested: reader.u8() === 1,
      });
    }
    record.hash = hash;
    record.maps = maps;
    record.spots = spots;
  }
  record2.maps = record.maps;
  record2.spots = record.spots;
  for (let R = reader.u8(); R > 0 && !reader.bad; R--) {
    record2.bookmarks.push({
      sceneID: reader.i32(),
      x: reader.i16(),
      y: reader.i16(),
      mapName: readRecord(reader),
    });
  }
  record2.status = getStatus(reader);
  return record2;
}
function readRecord4(reader) {
  let record = {
    isEnabled: reader.u8() === 1,
    canUse: reader.u8() === 1,
    hint: readRecord(reader),
    timesLeft: reader.i16(),
    copperCost: reader.i32(),
    bangGongNeed: reader.i32(),
    bangGongNow: reader.i32(),
    selectedTransportID: reader.i32(),
    selectedSceneID: reader.i32(),
    selectedRewardItemID: reader.i32(),
    carts: [],
  };
  for (let B = reader.u8(); B > 0 && !reader.bad; B--) {
    let record2 = {
      id: reader.i32(),
      name: readRecord(reader),
      isLearn: reader.u8() === 1,
      hp: reader.i32(),
      speed: reader.i32(),
      destinations: [],
      rewards: [],
    };
    for (let H = reader.u8(); H > 0 && !reader.bad; H--) {
      record2.destinations.push({
        sceneID: reader.i32(),
        mapName: readRecord(reader),
        levelLimit: reader.i16(),
      });
    }
    for (let I = reader.u8(); I > 0 && !reader.bad; I--) {
      record2.rewards.push({ itemID: reader.i32(), name: readRecord(reader), count: reader.i16() });
    }
    record.carts.push(record2);
  }
  record.status = getStatus(reader);
  return record;
}
function readRecord5(reader) {
  let record = {
    isEnabled: reader.u8() === 1,
    maxTargets: reader.u8(),
    maxWindows: reader.u8(),
    priority: reader.u8(),
    windows: [],
    targets: [],
  };
  for (let B = reader.u8(); B > 0 && !reader.bad; B--) {
    record.windows.push({ start: reader.i16(), end: reader.i16() });
  }
  for (let C = reader.u8(); C > 0 && !reader.bad; C--) {
    record.targets.push({
      roleID: reader.i32(),
      name: readRecord(reader),
      isOnline: reader.u8() === 1,
      level: reader.i16(),
    });
  }
  record.status = getStatus(reader);
  return record;
}
function readRecord6(reader) {
  let record = { isEnabled: reader.u8() === 1, flags: reader.i32() };
  for (let B of ["SocTuongDuong", "SocBanDo", "Boss", "MongCo", "TuLinh"]) {
    record["next" + B] = readRecord(reader);
    record["alive" + B] = reader.i16();
  }
  record.status = getStatus(reader);
  return record;
}
function readRecord7(reader) {
  let record = {
    isEnabled: reader.u8() === 1,
    flags: reader.i32(),
    freeSlots: reader.i16(),
    bagSize: reader.i16(),
    junk: [],
    keep: [],
    equips: [],
  };
  for (let B = reader.u8(); B > 0 && !reader.bad; B--) {
    record.junk.push({
      itemID: reader.i32(),
      name: readRecord(reader),
      quality: reader.u8(),
      count: reader.i32(),
      price: reader.i32(),
    });
  }
  for (let C = reader.u8(); C > 0 && !reader.bad; C--) {
    record.keep.push({ itemID: reader.i32(), name: readRecord(reader), quality: reader.u8() });
  }
  for (let H = reader.u8(); H > 0 && !reader.bad; H--) {
    record.equips.push({ itemID: reader.i32(), name: readRecord(reader), quality: reader.u8() });
  }
  record.isOn = (record.flags & 1) !== 0;
  record.maxQuality = Math.max(1, Math.min(3, (record.flags >> 8) & 255));
  record.freeSlotThreshold = Math.max(1, Math.min(20, (record.flags >> 16) & 255));
  return record;
}
function readRecord8(reader) {
  let record = {
    isEnabled: reader.u8() === 1,
    flags: reader.i32(),
    maxEntries: reader.u8(),
    entries: [],
  };
  for (let B = reader.u8(); B > 0 && !reader.bad; B--) {
    record.entries.push({
      roleID: reader.i32(),
      name: readRecord(reader),
      killedMe: reader.i32(),
      revenge: reader.i32(),
      lastTime: readRecord(reader),
      mapName: readRecord(reader),
      isOnline: reader.u8() === 1,
      level: reader.i16(),
      inTruyKich: reader.u8() === 1,
    });
  }
  return record;
}
function readRecord9(reader) {
  return {
    type: reader.u8(),
    roleID: reader.i32(),
    name: readRecord(reader),
    mapName: readRecord(reader),
    count: reader.i32(),
  };
}
function getSources(reader) {
  let list = [];
  for (let B = reader.u8(); B > 0 && !reader.bad; B--) {
    list.push({
      flag: reader.i32(),
      name: readRecord(reader),
      state: reader.u8(),
      detail: readRecord(reader),
    });
  }
  return list;
}
function readRecord10(reader) {
  let record = { isManual: reader.u8() === 1, flags: reader.i32(), claimed: [] };
  for (let B = reader.u8(); B > 0 && !reader.bad; B--) {
    record.claimed.push({
      source: readRecord(reader),
      itemID: reader.i32(),
      name: readRecord(reader),
      quality: reader.u8(),
      count: reader.i32(),
    });
  }
  record.sources = getSources(reader);
  return record;
}
function readRecord11(reader) {
  let record = {
    isEnabled: reader.u8() === 1,
    flags: reader.i32(),
    steps: [],
    actives: [],
    awards: [],
  };
  for (let B = reader.u8(); B > 0 && !reader.bad; B--) {
    record.steps.push({
      flag: reader.i32(),
      name: readRecord(reader),
      state: reader.u8(),
      note: readRecord(reader),
    });
  }
  record.score = reader.i32();
  record.maxScore = reader.i32();
  for (let C = reader.u8(); C > 0 && !reader.bad; C--) {
    record.actives.push({
      name: readRecord(reader),
      current: reader.i32(),
      max: reader.i32(),
      score: reader.i32(),
      coveredBy: readRecord(reader),
    });
  }
  for (let H = reader.u8(); H > 0 && !reader.bad; H--) {
    record.awards.push({
      itemID: reader.i32(),
      name: readRecord(reader),
      score: reader.i32(),
      state: reader.u8(),
    });
  }
  record.thuLocFlags = reader.i32();
  record.thuLocSources = getSources(reader);
  record.status = getStatus(reader);
  return record;
}
function readRecord12(reader) {
  let record = { isEnabled: reader.u8() === 1, flags: reader.i32(), tasks: [] };
  for (let B = reader.u8(); B > 0 && !reader.bad; B--) {
    record.tasks.push({
      taskID: reader.i32(),
      name: readRecord(reader),
      level: reader.i16(),
      isAvailable: reader.u8() === 1,
      loop: reader.i16(),
      maxLoop: reader.i16(),
      isGet: reader.u8() === 1,
      target: readRecord(reader),
      exp: reader.i32(),
      copper: reader.i32(),
    });
  }
  record.lenhCount = reader.i16();
  record.status = getStatus(reader);
  return record;
}
function readRecord13(reader) {
  let record = {
    isEnabled: reader.u8() === 1,
    openThes: reader.u8(),
    flags: reader.i32(),
    radius: reader.i16(),
    maxRadius: reader.i16(),
    leaderName: readRecord(reader),
    isLungSatZone: reader.u8() === 1,
    zoneText: readRecord(reader),
    maxNames: reader.u8(),
    names: [],
    tops: [],
  };
  for (let C = reader.u8(); C > 0 && !reader.bad; C--) {
    record.names.push({
      roleID: reader.i32(),
      name: readRecord(reader),
      type: reader.u8(),
      isOnline: reader.u8() === 1,
      level: reader.i16(),
    });
  }
  record.kills = reader.i32();
  record.deaths = reader.i32();
  record.assists = reader.i32();
  record.streak = reader.i16();
  record.bestStreak = reader.i16();
  record.weekKills = reader.i32();
  record.weekRank = reader.i16();
  record.isTitleOn = reader.u8() === 1;
  for (let H = reader.u8(); H > 0 && !reader.bad; H--) {
    record.tops.push({ name: readRecord(reader), value: reader.i32() });
  }
  let B = reader.u8();
  record.runningThe = B === 255 ? -1 : B;
  record.postText = readRecord(reader);
  record.confirmSeconds = reader.i16();
  record.status = getStatus(reader);
  return record;
}
function readRecord14(reader) {
  return {
    type: reader.u8(),
    name: readRecord(reader),
    streak: reader.i16(),
    best: reader.i16(),
    weekKills: reader.i32(),
  };
}
function readRecord15(reader) {
  return { seconds: reader.i16(), message: readRecord(reader) };
}
function readRecord16(reader) {
  let record = { flags: reader.i32(), buffs: [] };
  for (let B = reader.u8(); B > 0 && !reader.bad; B--) {
    record.buffs.push(reader.i32());
  }
  if (reader.left >= 4) {
    record.display = reader.i32();
  }
  if (reader.left >= 8) {
    record.baoVat = reader.i32();
    let C = reader.i32();
    record.ghepDoi = (C & VALUE_1) !== 0;
    record.muaHoa = (C & VALUE_2) !== 0;
  }
  if (reader.left >= 3) {
    record.hoPhapLevel = reader.u8();
    record.hoPhapTitle = readRecord(reader);
  }
  if (reader.left >= 5) {
    record.isFree = reader.u8() === 1;
    record.freeEnd = readRecord(reader);
    record.freeMessage = readRecord(reader);
  }
  if (reader.left >= 1) {
    record.intro = reader.u8();
  }
  return record;
}
function readRecord17(reader) {
  if (reader.u8() !== 1) {
    return { hasReport: false };
  }
  let record = {
    hasReport: true,
    isNew: reader.u8() === 1,
    mode: reader.u8(),
    modeName: readRecord(reader),
    startText: readRecord(reader),
    durationSec: reader.i32(),
    exp: reader.f64(),
    copper: reader.i32(),
    soldCopper: reader.i32(),
    kills: reader.i32(),
    eliteKills: reader.i32(),
    bossKills: reader.i32(),
    playerKills: reader.i32(),
    deaths: reader.i32(),
    runs: reader.i16(),
    stopReason: readRecord(reader),
    items: [],
    assists: 0,
    bestStreak: 0,
  };
  for (let C = reader.u8(); C > 0 && !reader.bad; C--) {
    record.items.push({
      itemID: reader.i32(),
      name: readRecord(reader),
      quality: reader.u8(),
      count: reader.i32(),
    });
  }
  if (reader.left >= 6) {
    record.assists = reader.i32();
    record.bestStreak = reader.i16();
  }
  record.soldItems = reader.left >= 4 ? reader.i32() : 0;
  let B = reader.left >= 12;
  record.repairs = B ? reader.i32() : 0;
  record.repairCost = B ? reader.i32() : 0;
  record.repairPoor = B ? reader.i32() : 0;
  return record;
}
export {
  NUMBERS,
  PACKET,
  PACKET2,
  VALUE_1,
  VALUE_12,
  VALUE_2,
  ae,
  getStatus,
  getTextContent,
  readRecord,
  readRecord10,
  readRecord11,
  readRecord12,
  readRecord13,
  readRecord14,
  readRecord15,
  readRecord16,
  readRecord17,
  readRecord2,
  readRecord3,
  readRecord4,
  readRecord5,
  readRecord6,
  readRecord7,
  readRecord8,
  readRecord9,
};
