var MOI_PHIM_TAT = "Mọi phím tắt",
  NUMBERS = Object.freeze([52006, 52007, 52009, 52008]),
  MODE_2 = 2,
  VALUE_100 = 100,
  VALUE_99 = 99,
  VALUE_500 = 500,
  n = Object.freeze([
    ["isSupplyHP", "u8"],
    ["hpCount", "u8"],
    ["hpType", "u8"],
    ["isSupplyMP", "u8"],
    ["mpCount", "u8"],
    ["mpType", "u8"],
    ["isSupplySP", "u8"],
    ["spCount", "u8"],
    ["spType", "u8"],
    ["isAutoUseCharExp", "u8"],
    ["isAutoUseCharZhenqi", "u8"],
    ["isAutoUseMountExp", "u8"],
    ["isAutoPickUpEquip", "u8"],
    ["equipMenpai", "u8"],
    ["equipLevel", "i32"],
    ["equipPinZhi", "u8"],
    ["isAutoPickUpTask", "u8"],
    ["isAutoPickUpDrug", "u8"],
    ["isAutoPickUpCaiLiao", "u8"],
    ["isAutoPickUpOther", "u8"],
    ["isAutoPickUpMoney", "u8"],
    ["charSkill", "i32"],
    ["mountSkill", "i32"],
    ["isAutoUseWuShenLinTi", "u8"],
    ["isAutoUseZhanYiJiAng", "u8"],
    ["afkRangeCount", "u8"],
    ["afkTime", "i32"],
    ["isAfkOverComeback", "u8"],
    ["isHideBoss", "u8"],
    ["isAutoUseFlower", "u8"],
    ["isAutoUseMountCaoLiao", "u8"],
    ["isAutoUseHuoLiShenDan", "u8"],
    ["isAutoUseDaMoShi", "u8"],
    ["isAutoUseGeKongDuQi", "u8"],
    ["isAutoUsePuDuCiHang", "u8"],
    ["isAutoUseFuQiShouHu", "u8"],
    ["isAutoUsePoXueKuangSha", "u8"],
    ["isAutoUseNingXueLiHun", "u8"],
    ["isAutoUseAllSKill", "u8"],
  ]);
function l() {
  let record = {};
  for (let [first] of n) {
    record[first] = 0;
  }
  record.charSkill = 0;
  return record;
}
function readRecord(reader) {
  let record = {};
  for (let [first, second] of n) {
    record[first] = second === "i32" ? reader.i32() : reader.u8();
  }
  return reader.bad ? null : record;
}
function writeRecord(writer, cfg) {
  for (let [first, second] of n) {
    let v = Number(cfg[first]) || 0;
    if (second === "i32") {
      writer.i32(v | 0);
    } else {
      writer.u8(Math.max(0, Math.min(255, v | 0)));
    }
  }
}
function m(g, value100) {
  let int = parseInt(String(g).replace(/[^0-9]/g, ""), 10) || 0;
  return String(int > value100 ? value100 : int);
}
function x(known) {
  let list = [];
  for (let k of known) {
    let def = k.def;
    if (!def || NUMBERS.includes(def.id)) {
      continue;
    }
    let v = def.mode !== MODE_2 && (def.tab === 1 || def.tab === 2 || def.tab === 4);
    if (def.id === 50000 || v) {
      list.push({ id: def.id, name: def.name });
    }
  }
  list.sort((left, right) => left.id - right.id);
  list.unshift({ id: 0, name: MOI_PHIM_TAT });
  return list;
}
function U() {
  let indexs = [0];
  for (let index = 7; index < 101; index++) {
    indexs.push(index);
  }
  return indexs;
}
var max = -3,
  VALUE_132 = 132;
function M(float) {
  return Math.max(0, Math.min(100, Math.trunc(((float - max) / VALUE_132) * 100)));
}
function d(g) {
  return (Math.max(0, Math.min(100, g)) / 100) * VALUE_132 + max;
}
function _(g, i) {
  return String(g).replace(/\$(\d+)/g, (j, k) =>
    i[Number(k)] !== undefined ? String(i[Number(k)]) : j,
  );
}
export {
  VALUE_100 as a,
  VALUE_99 as b,
  VALUE_500 as c,
  l as d,
  readRecord as e,
  writeRecord as f,
  m as g,
  x as h,
  U as i,
  max as j,
  VALUE_132 as k,
  M as l,
  d as m,
  _ as n,
};
