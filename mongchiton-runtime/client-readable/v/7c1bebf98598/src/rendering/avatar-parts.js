import {
  d as VALUE_12,
  e as kind,
  f as VALUE_32,
  g as VALUE_42,
  h as VALUE_52,
  i as VALUE_62,
  j as VALUE_82,
  k as VALUE_9,
  l as VALUE_10,
  m as VALUE_11,
  n as VALUE_122,
} from "../core/core-packets.js";
var STAND = "stand",
  WALK = "walk",
  ATTACK = "attack",
  MOUNT_ATTACK = "mount_attack",
  INJURED = "injured",
  DEATH = "death",
  SIT = "sit",
  JUMP = "jump",
  VALUE_7 = 7,
  VALUE_0 = 0,
  type = 1,
  VALUE_2 = 2,
  VALUE_3 = 3,
  VALUE_4 = 4,
  VALUE_5 = 5,
  VALUE_6 = 6,
  VALUE_72 = 7,
  VALUE_8 = 8,
  nt = [-100, 0, 22, -21, -23, -22, 29, 29],
  rt = [-100, 0, 22, 21, 24, 23, 29, 29];
function it(value0) {
  return value0 === 3 || value0 === 4 || value0 === 5;
}
function z(s) {
  let indexs = [];
  for (let index = 0; index < VALUE_8; index++) {
    indexs.push(index);
  }
  indexs.sort((left, right) => s[left] - s[right] || left - right);
  return Uint8Array.from(indexs);
}
var ct = z(nt),
  st = z(rt);
function _t(value0) {
  return it(value0) ? st : ct;
}
function ut(name) {
  return name === STAND || name === WALK || name === SIT;
}
var VALUE_02 = 0,
  VALUE_1 = 1,
  VALUE_22 = 2;
function Q(index) {
  return index === VALUE_6 || index === VALUE_72;
}
function xt(type, status) {
  if (Q(type)) {
    return STAND;
  }
  if (type === VALUE_0) {
    if (status === JUMP) {
      return WALK;
    }
    if (status === ATTACK) {
      return MOUNT_ATTACK;
    }
  }
  return status;
}
function Tt(type2, want, jumping) {
  return jumping && type2 === type && want === JUMP
    ? WALK
    : type2 === type || type2 === VALUE_0
      ? STAND
      : "";
}
function mt(type, name, value0) {
  return Q(type) || name === DEATH ? 0 : value0;
}
var at = -18;
function At(index, onMount) {
  return index === VALUE_6 && onMount ? at : 0;
}
function Ot(preRideFile) {
  return /^mid\d+$/.test(preRideFile) ? "midm" + preRideFile.slice(3) : "";
}
function ft(_look) {
  for (let index = 0; index < _look.length; index++) {
    if (_look[index].kind === VALUE_82) {
      return _look[index].avatar;
    }
  }
  return 0;
}
function Nt(preRideFile, look) {
  let A = ft(look || []);
  return A > 0 ? "mid" + A : preRideFile;
}
function ht() {
  return {
    files: new Array(VALUE_8).fill(""),
    onMount: false,
    riding: false,
    sitting: false,
    mount: 0,
  };
}
function Pt(_look, preRideFile, dead, a3, a4, a5, jumpWear = VALUE_02, _cikeBody = 0) {
  let mount = 0,
    avatar = 0,
    avatar2 = 0,
    avatar3 = 0,
    avatar4 = 0,
    avatar5 = 0,
    avatar6 = 0,
    text = "",
    text2 = "",
    avatar7 = 0;
  for (let index = 0; index < _look.length; index++) {
    let avatar8 = _look[index].avatar;
    switch (_look[index].kind) {
      case kind:
        mount = avatar8;
        break;
      case VALUE_12:
        avatar = avatar8;
        break;
      case VALUE_52:
        avatar2 = avatar8;
        break;
      case VALUE_32:
        avatar3 = avatar8;
        break;
      case VALUE_42:
        avatar4 = avatar8;
        break;
      case VALUE_62:
        avatar5 = avatar8;
        break;
      case VALUE_7:
        avatar6 = avatar8;
        break;
      case VALUE_9:
        text = avatar8 > 0 ? "clothes/mid" + avatar8 : text;
        break;
      case VALUE_10:
        text = avatar8 > 0 ? "clothes/midf" + avatar8 : text;
        break;
      case VALUE_11:
        if (avatar8 > 0) {
          text2 = "clothes/mid";
          avatar7 = avatar8;
        }
        break;
      case VALUE_122:
        if (avatar8 > 0) {
          text2 = "clothes/midf";
          avatar7 = avatar8;
        }
        break;
      default:
        break;
    }
  }
  let ai = jumpWear !== VALUE_02 && !dead,
    files = a5.files;
  if (_cikeBody > 0) {
    let riding = mount > 0 && a3;
    files[VALUE_0] = riding && jumpWear !== VALUE_22 ? "clothes/mid" + mount : "";
    files[type] = riding ? (ai ? "clothes/mid" : "clothes/midm") + _cikeBody : "";
    files[VALUE_2] = riding && !ai ? text : "";
    files[VALUE_3] = "";
    files[VALUE_4] = "";
    files[VALUE_5] = "";
    files[VALUE_6] = "";
    files[VALUE_72] = "";
    a5.onMount = mount > 0;
    a5.riding = riding;
    a5.sitting = false;
    a5.mount = mount;
    return a5;
  }
  let sitting = avatar6 > 0 && !dead && a4 && !ai,
    riding = mount > 0 && !dead && !sitting && a3,
    am = riding && !ai ? Ot(preRideFile) : "";
  files[VALUE_0] = riding && jumpWear !== VALUE_22 ? "clothes/mid" + mount : "";
  files[type] = am ? "clothes/" + am : "";
  if (riding) {
    files[VALUE_2] = ai ? "" : text2 ? text2 + avatar7 : text;
  } else {
    if (text2) {
      files[VALUE_2] = !sitting && !ai ? text2 + (avatar7 + 1) : "";
    } else {
      files[VALUE_2] = avatar > 0 && !sitting && !ai ? "clothes/mid" + avatar : "";
    }
  }
  files[VALUE_3] =
    avatar2 > 0 && !sitting && !ai ? (riding ? "clothes/midm" : "clothes/mid") + avatar2 : "";
  files[VALUE_4] = avatar3 > 0 ? "clothes/mid" + avatar3 : "";
  files[VALUE_5] = avatar4 > 0 ? "clothes/mid" + avatar4 : "";
  files[VALUE_6] = avatar5 > 0 ? "effect/eid" + avatar5 : "";
  files[VALUE_72] = sitting ? "effect/eid" + avatar6 : "";
  a5.onMount = mount > 0;
  a5.riding = riding;
  a5.sitting = sitting;
  a5.mount = mount;
  return a5;
}
export {
  STAND as a,
  WALK as b,
  ATTACK as c,
  INJURED as d,
  DEATH as e,
  SIT as f,
  JUMP as g,
  VALUE_7 as h,
  VALUE_0 as i,
  type as j,
  VALUE_2 as k,
  VALUE_3 as l,
  VALUE_8 as m,
  _t as n,
  ut as o,
  VALUE_02 as p,
  VALUE_1 as q,
  VALUE_22 as r,
  Q as s,
  xt as t,
  Tt as u,
  mt as v,
  At as w,
  Ot as x,
  ft as y,
  Nt as z,
  ht as A,
  Pt as B,
};
