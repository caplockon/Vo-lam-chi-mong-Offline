import "../../settings/settings-store.js";
import "../../hud/skill-pad.js";
import "../../rendering/texture-atlas.js";
import "../../rendering/avatar-parts.js";
import { a as ag, b as ah, c as aj } from "../../rendering/walk-grid.js";
import "../../core/session-guard.js";
import "../../core/gm-tools.js";
import "../../chat/gm-badge.js";
import { g as as, h as at, i as av } from "../../ui-kit/rich-text.js";
import "../../ui-kit/ui-scale.js";
import "../../ui-kit/title-tooltip.js";
import "../../hud/hud-frame.js";
import { a as aB } from "../../core/data-fetch.js";
import {
  A as VALUE_24,
  C as VALUE_83,
  D as VALUE_162,
  E as VALUE_322,
  q as VALUE_53,
  r as VALUE_54,
  t as kind,
  z as VALUE_17,
} from "../../core/core-packets.js";
import "../../ui-kit/art-loader.js";
import { a as aX } from "../../ui-kit/art-cache.js";
import "../../core/api-client.js";
import "../../core/browser-support.js";
import "../../core/event-bus.js";
import "../../core/environment.js";
var BANG_HOI = "[Bang hội]";
var fu = Object.freeze([
  {
    mode: 0,
    key: "peace",
    tone: "yellow",
    tipTone: "white",
    line: "[Hòa bình] Bạn không thể PK với bất kỳ ai.",
    tip: ["Loại hiện tại: Hoà Bình", "Không gây sát thương cho bất cứ ai"],
  },
  {
    mode: 1,
    key: "team",
    tone: "blue",
    tipTone: "blue",
    line: "[Tổ đội] Bạn không thể PK với người cùng nhóm.",
    tip: ["Loại hiện tại: Tổ đội", "Không gây sát thương cho thành viên nhóm"],
  },
  {
    mode: 2,
    key: "party",
    tone: "green",
    tipTone: "green",
    line: "[Bang hội] Bạn không thể PK với người cùng bang.",
    tip: ["Loại hiện tại: Bang", "Không gây sát thương cho thành viên bang"],
  },
  {
    mode: 3,
    key: "all",
    tone: "red",
    tipTone: "red",
    line: "[Toàn thể] Bạn có thể PK với tất cả người chơi khác.",
    tip: ["Loại hiện tại: Chung", "Gây sát thương với bất kỳ ai"],
  },
]);
var NHAP_DOI_PK = "Nhấp đổi PK";
var HUONG_DAN_PK = "[Hướng dẫn PK]";
var gu = Object.freeze([
  {
    tone: "red",
    lines: [
      " Sau khi chọn dạng PK，chuột trái vào mục tiêu để PK",
      " Đưa chiêu thức vào thanh kỹ năng，nhấn SHIFT+1-9 để PK ",
    ],
  },
  {
    tone: "green",
    lines: [
      " SHIFT+chuột trái để nhảy, khi nhảy có thể giúp né đòn ",
      "Sẽ không làm gián đoạn khoá mục tiêu của bạn",
    ],
  },
  {
    tone: "yellow",
    lines: [
      "Đơn giản chỉ cần，không ngừng giữ SHIFT+kĩ năng phát ra công kích，sau khi nhìn thấy quả khí công đối phương",
      "，chú ý nhảy để né tránh, có thể hoàn thành một PK đẹp",
    ],
  },
]);
function vo(record, target) {
  return record.team.has(target.id);
}
function Co(record, target) {
  return (
    record.guildTag !== "" &&
    record.guildTags !== undefined &&
    record.guildTags.get(target.id) === record.guildTag
  );
}
function mu(record, target) {
  if (!target || target.kind !== kind || target.isSelf || target.dead) {
    return false;
  }
  switch (record.mode) {
    case 1:
      return !vo(record, target);
    case 2:
      return !Co(record, target);
    case 3:
      return true;
    default:
      return false;
  }
}
var ID_80005 = 80005;
var ID_80002 = 80002;
var ID_80003 = 80003;
function ku(b8, b9) {
  return b8
    ? b8.some(
        (item) => item.id === ID_80005 || (b9 && (item.id === ID_80002 || item.id === ID_80003)),
      )
    : false;
}
var yu = "Chưa gia nhập bang, không thể tấn công cờ bang";
var BAN_DO_NAY_CAM_PK = "Bản đồ này cấm PK";
function bu(info, b9) {
  return !!info && info.permitPvp === false && !b9;
}
function getNameStyle(record, target, bb) {
  return bb ? av : vo(record, target) ? as : Co(record, target) ? at : null;
}
function Au(name, hate) {
  let list = [
    "Khi bạn bị người khác đánh bại, độ thù hận với người này sẽ +1",
    "Khi bạn đánh bại người khác, thù hận với người chơi này sẽ -1",
  ];
  if (hate < 0) {
    list.push("Hiện tại đã đánh bại " + name + "\x20" + -hate + " lần");
  } else {
    if (hate > 0) {
      list.push("Bạn bị " + name + " đánh bại " + hate + " lần");
    }
  }
  return list.join("\x0a");
}
function getGopKn(b8, b9 = 120) {
  let bb = 0,
    timer = null;
  return {
    them(be) {
      bb += be;
      if (timer === null) {
        timer = setTimeout(() => {
          let bf = bb;
          bb = 0;
          timer = null;
          b8(bf);
        }, b9);
      }
    },
    xoa() {
      clearTimeout(timer);
      bb = 0;
      timer = null;
    },
  };
}
var VALUE_1 = 1;
var VALUE_2 = 2;
function getLangba(look) {
  let b9 = 0;
  for (let bb = look.length - 1; bb >= 0; bb--) {
    if (look[bb].kind === VALUE_53) {
      let avatar = look[bb].avatar;
      if (Number.isInteger(avatar)) {
        b9 = avatar & (VALUE_1 | VALUE_2);
      }
      look.splice(bb, 1);
    }
  }
  return b9;
}
function Mu(id) {
  return (
    ((id && typeof id.langba == "number" ? id.langba : 0) & (id.onMount ? VALUE_2 : VALUE_1)) !== 0
  );
}
function getCikeBody(look) {
  let avatar = 0;
  for (let bb = look.length - 1; bb >= 0; bb--) {
    if (look[bb].kind === VALUE_54) {
      let avatar2 = look[bb].avatar;
      if (Number.isInteger(avatar2) && avatar2 > 0) {
        avatar = avatar2;
      }
      look.splice(bb, 1);
    }
  }
  return avatar;
}
function vu(char, b9, sex, avatars) {
  char.sex = sex;
  let pickBag = "mid" + b9,
    body = char.body;
  if (!(body && body.file === pickBag)) {
    char.body = avatars.acquire("clothes", pickBag, 20);
    if (body) {
      avatars.release(body);
    }
  }
}
var VALUE_120 = 120;
function writeRecord(writer, route, routeSent, routeSent2, be = false) {
  let bf = routeSent2 - routeSent,
    bg = be ? -1 : 1;
  writer
    .i16(route[routeSent * 2])
    .i16(route[routeSent * 2 + 1])
    .u8(bf);
  let bh = 0;
  for (let index = 0; index < bf; index++) {
    let bk = (routeSent + index) * 2,
      bm = aj(bg * (route[bk + 2] - route[bk]), bg * (route[bk + 3] - route[bk + 1]));
    if (bm < 0) {
      throw new Error("đường đi có bước không kề nhau tại ô thứ " + (routeSent + index));
    }
    if ((index & 1) === 0) {
      bh = bm << 4;
    } else {
      writer.u8(bh | bm);
    }
  }
  if ((bf & 1) === 1) {
    writer.u8(bh);
  }
}
function readRecord(reader) {
  let b9 = reader.i16(),
    bb = reader.i16(),
    bd = reader.u8(),
    int16Array = new Int16Array((bd + 1) * 2);
  int16Array[0] = b9;
  int16Array[1] = bb;
  for (let bf = 0; bf < bd; bf += 2) {
    let bg = reader.u8();
    for (let index = 0; index < 2 && bf + index < bd; index++) {
      let bj = index === 0 ? (bg >> 4) & 15 : bg & 15;
      if (bj > 7) {
        return null;
      }
      b9 += ag[bj];
      bb += ah[bj];
      int16Array[(bf + index + 1) * 2] = b9;
      int16Array[(bf + index + 1) * 2 + 1] = bb;
    }
  }
  return reader.bad ? null : int16Array;
}
var VALUE_0 = 0;
var VALUE_12 = 1;
var VALUE_22 = 2;
var VALUE_3 = 3;
var VALUE_2001 = 2001;
var VALUE_2099 = 2099;
var VALUE_57001 = 57001;
var VALUE_57099 = 57099;
var VALUE_55000 = 55000;
var VALUE_55099 = 55099;
function Le(b8) {
  return b8 >= VALUE_2001 && b8 <= VALUE_2099
    ? VALUE_12
    : b8 >= VALUE_57001 && b8 <= VALUE_57099
      ? VALUE_22
      : b8 >= VALUE_55000 && b8 <= VALUE_55099
        ? VALUE_3
        : VALUE_0;
}
var text = "Né";
var MAT = "Mất";
var NHAY = "Nhảy";
var TRANH_AM_KHI = "Tránh ám khí";
var BAO = "Bạo";
var CHI_MANG = "Chí mạng ";
var AM_KHI = "Ám khí";
var SAT_THUONG_THUAN = "Sát thương thuần";
var LABELS = { kind: "", text: "" };
function Ho(isSelf, dmg) {
  let bb = LABELS;
  bb.kind = isSelf ? "hurt" : "hit";
  bb.text = "-" + dmg;
  return bb;
}
function Ro(b8, isSelf, dmg, flags, be) {
  let bf = LABELS;
  if (flags & VALUE_24) {
    if (flags & VALUE_322) {
      bf.kind = "anqiMiss";
      bf.text = "";
    } else {
      if (flags & VALUE_83) {
        bf.kind = "miss";
        bf.text = NHAY;
      } else {
        if (Le(be) === VALUE_12) {
          bf.kind = "anqiMiss";
          bf.text = TRANH_AM_KHI;
        } else {
          if (isSelf) {
            bf.kind = "miss";
            bf.text = text;
          } else {
            bf.kind = "lose";
            bf.text = MAT;
          }
        }
      }
    }
    return bf;
  }
  let bg = (flags & VALUE_17) !== 0,
    bh = !bg && (flags & VALUE_162) !== 0;
  return Le(be) === VALUE_3
    ? (bg
        ? ((bf.kind = "crit"), (bf.text = BAO + "\x20-" + dmg))
        : bh
          ? ((bf.kind = "pure"), (bf.text = SAT_THUONG_THUAN + "\x20-" + dmg))
          : ((bf.kind = "hitMount"), (bf.text = "-" + dmg)),
      bf)
    : (b8
        ? bg
          ? ((bf.kind = "crit"), (bf.text = BAO + "\x20-" + dmg))
          : Le(be) === VALUE_12
            ? ((bf.kind = "anqi"), (bf.text = AM_KHI + "\x20-" + dmg))
            : bh
              ? ((bf.kind = "pure"), (bf.text = SAT_THUONG_THUAN + "\x20-" + dmg))
              : ((bf.kind = "hit"), (bf.text = "-" + dmg))
        : isSelf
          ? bg
            ? ((bf.kind = "zhiming"), (bf.text = CHI_MANG + "\x20-" + dmg))
            : bh
              ? ((bf.kind = "pure"), (bf.text = SAT_THUONG_THUAN + "\x20-" + dmg))
              : ((bf.kind = "hurt"), (bf.text = "-" + dmg))
          : bg
            ? ((bf.kind = "crit"), (bf.text = BAO + "\x20-" + dmg))
            : bh
              ? ((bf.kind = "pure"), (bf.text = SAT_THUONG_THUAN + "\x20-" + dmg))
              : ((bf.kind = "hit"), (bf.text = "-" + dmg)),
      bf);
}
function Kt(b8, b9) {
  let bb = Math.floor(b9);
  return bb > 0 ? b8 + "\x20+" + bb : b8 === "" ? String(bb) : b8 + "\x20" + bb;
}
function Ko(x, y, x2, y2) {
  return Math.max(Math.abs(x - x2), Math.abs(y - y2));
}
function Do(b8, x, y, bd = 2) {
  if (!b8) {
    return null;
  }
  let be = null,
    bf = bd + 1;
  for (let bg of b8) {
    if (bg.closed) {
      continue;
    }
    let bh = Ko(x, y, bg.x, bg.y);
    if (bh < bf) {
      be = bg;
      bf = bh;
    }
  }
  return be;
}
function Bo(b8, x, y, steerX, steerY) {
  if (Ko(x, y, b8.x, b8.y) <= 1) {
    return true;
  }
  let bf = b8.x - x,
    bg = b8.y - y,
    distance = Math.hypot(steerX, steerY),
    distance2 = Math.hypot(bf, bg);
  return (
    distance > 0 && distance2 > 0 && (steerX * bf + steerY * bg) / (distance * distance2) >= 0.75
  );
}
function Xo(portalPull, b9, bb, steerX, steerY) {
  let distance = Math.hypot(steerX, steerY),
    distance2 = Math.hypot(portalPull.ux, portalPull.uy);
  return distance === 0
    ? false
    : (distance2 > 0
        ? (steerX * portalPull.ux + steerY * portalPull.uy) / (distance * distance2)
        : -1) < Math.SQRT1_2 && (portalPull.t.x - b9) * steerX + (portalPull.t.y - bb) * steerY < 0;
}
var VALUE_120000 = 120000;
var VALUE_6 = 6;
var VALUE_400 = 400;
var VALUE_3000 = 3000;
var Fo = 0;
var map = new Map();
var map2 = new Map();
var map3 = new Map();
function Du(scenes) {
  for (let b9 of Array.isArray(scenes) ? scenes : []) {
    if (
      b9 &&
      Number.isFinite(Number(b9.id)) &&
      typeof b9.pathName == "string" &&
      b9.pathName !== ""
    ) {
      map.set(Number(b9.id), b9.pathName);
    }
  }
}
function ln(map, pathName) {
  let bb = map.get(pathName);
  return bb && Date.now() - bb.t < VALUE_120000 ? bb : (map.delete(pathName), null);
}
function Uo(map, pathName, bb) {
  let record = { p: bb, t: Date.now() };
  map.set(pathName, record);
  if (map.size > 32) {
    map.delete(map.keys().next().value);
  }
  let be = () => {
    if (map.get(pathName) === record) {
      map.delete(pathName);
    }
  };
  bb.then((result) => {
    if (!result.ok) {
      be();
    }
  }, be);
  return record;
}
function scenePath(pathName, quiet) {
  return aB("/data/scene/" + pathName + ".json", {
    as: "json",
    retry: true,
    what: "cấu hình cảnh " + pathName,
    priority: quiet ? "low" : "high",
    quiet: quiet,
  });
}
function mapPath(pathName, quiet) {
  return aB("/data/map/" + pathName + ".vmap", {
    as: "arrayBuffer",
    retry: true,
    what: "lưới bản đồ " + pathName,
    priority: quiet ? "low" : "high",
    quiet: quiet,
  });
}
function si(pathName, quiet) {
  if (!(!pathName || ln(map3, pathName))) {
    Uo(map3, pathName, mapPath(pathName, quiet));
  }
}
function Go(pathName) {
  si(map.get(pathName), false);
  let b9 = ln(map2, pathName);
  return b9
    ? (map2.delete(pathName),
      b9.p.then(
        (result) => (result.ok ? result : scenePath(pathName, false)),
        () => scenePath(pathName, false),
      ))
    : scenePath(pathName, false);
}
function Bu(_pathName) {
  let b9 = ln(map3, _pathName);
  return b9
    ? (map3.delete(_pathName),
      b9.p.then(
        (result) => (result.ok ? result : null),
        () => null,
      ))
    : Promise.resolve(null);
}
async function Ml(pathName) {
  let b9 = ln(map2, pathName);
  if (!b9) {
    b9 = Uo(map2, pathName, scenePath(pathName, true));
  }
  si(map.get(pathName), true);
  try {
    let bb = await b9.p;
    if (bb.ok && bb.data && !map.has(pathName)) {
      si(bb.data.pathName, true);
    }
  } catch {}
}
function Wo(data, khe) {
  let bb = ++Fo;
  if (!data || khe > 0 || !Array.isArray(data.trans) || typeof setTimeout != "function") {
    return;
  }
  let targets = [];
  for (let tran of data.trans) {
    if (
      tran &&
      tran.target !== data.id &&
      !targets.includes(tran.target) &&
      targets.length < VALUE_6
    ) {
      targets.push(tran.target);
    }
  }
  if (targets.length !== 0) {
    setTimeout(async () => {
      try {
        for (let pathName of targets) {
          if (bb !== Fo) {
            return;
          }
          let connection = typeof navigator < "u" ? navigator.connection : null;
          if (
            (connection && connection.saveData) ||
            (typeof document < "u" && document.visibilityState === "hidden")
          ) {
            return;
          }
          await Ml(pathName);
          await new Promise((resolve) => setTimeout(resolve, VALUE_400));
        }
      } catch (error) {
        aX.debug(
          "net",
          "tải trước cảnh kế bên: " + (error && error.message ? error.message : error),
        );
      }
    }, VALUE_3000);
  }
}
var textEncoder = new TextEncoder();
var textDecoder = new TextDecoder("utf-8");
var Out = class {
  constructor(b8 = 1024) {
    this.buf = new Uint8Array(b8);
    this.view = new DataView(this.buf.buffer);
    this.len = 0;
  }
  reset() {
    this.len = 0;
  }
  ensure(count) {
    if (this.len + count <= this.buf.length) {
      return;
    }
    let bytes = new Uint8Array(Math.max(this.buf.length * 2, this.len + count));
    bytes.set(this.buf.subarray(0, this.len));
    this.buf = bytes;
    this.view = new DataView(bytes.buffer);
  }
  u8(b8) {
    this.ensure(1);
    this.buf[this.len++] = b8 & 255;
    return this;
  }
  u16(page) {
    this.ensure(2);
    this.view.setUint16(this.len, page & 65535);
    this.len += 2;
    return this;
  }
  i16(slot) {
    this.ensure(2);
    this.view.setInt16(this.len, slot);
    this.len += 2;
    return this;
  }
  u32(id) {
    this.ensure(4);
    this.view.setUint32(this.len, id >>> 0);
    this.len += 4;
    return this;
  }
  i32(b8) {
    this.ensure(4);
    this.view.setInt32(this.len, b8);
    this.len += 4;
    return this;
  }
  f64(b8) {
    this.ensure(8);
    this.view.setFloat64(this.len, b8);
    this.len += 8;
    return this;
  }
  str(trim) {
    let b9 = textEncoder.encode(String(trim)),
      count = Math.min(b9.length, 65535);
    this.u16(count);
    this.ensure(count);
    this.buf.set(b9.subarray(0, count), this.len);
    this.len += count;
    return this;
  }
  begin(b8) {
    let len = this.len;
    this.u16(0).i32(b8);
    return len;
  }
  end(len) {
    let b9 = this.len - len;
    if (b9 > 65535) {
      this.len = len;
      throw new Error("gói tin quá lớn (" + b9 + " byte)");
    }
    this.view.setUint16(len, b9);
  }
  bytes() {
    return this.buf.slice(0, this.len);
  }
};
var Reader = class {
  constructor(view, b9 = 0, end = view.byteLength) {
    this.view = view;
    this.p = b9;
    this.end = end;
    this.bad = false;
  }
  reset(view, b9, end) {
    this.view = view;
    this.p = b9;
    this.end = end;
    this.bad = false;
    return this;
  }
  get left() {
    return this.end - this.p;
  }
  take(b8) {
    if (this.p + b8 > this.end) {
      this.bad = true;
      this.p = this.end;
      return -1;
    }
    let b9 = this.p;
    this.p += b8;
    return b9;
  }
  u8() {
    let b8 = this.take(1);
    return b8 < 0 ? 0 : this.view.getUint8(b8);
  }
  u16() {
    let b8 = this.take(2);
    return b8 < 0 ? 0 : this.view.getUint16(b8);
  }
  i16() {
    let b8 = this.take(2);
    return b8 < 0 ? 0 : this.view.getInt16(b8);
  }
  u32() {
    let b8 = this.take(4);
    return b8 < 0 ? 0 : this.view.getUint32(b8);
  }
  i32() {
    let b8 = this.take(4);
    return b8 < 0 ? 0 : this.view.getInt32(b8);
  }
  f64() {
    let b8 = this.take(8);
    return b8 < 0 ? 0 : this.view.getFloat64(b8);
  }
  str() {
    let b8 = this.u16(),
      b9 = this.take(b8);
    return b9 < 0
      ? ""
      : textDecoder.decode(new Uint8Array(this.view.buffer, this.view.byteOffset + b9, b8));
  }
};
export {
  Au,
  BANG_HOI,
  BAN_DO_NAY_CAM_PK,
  Bo,
  Bu,
  Co,
  Do,
  Du,
  Go,
  HUONG_DAN_PK,
  Ho,
  Kt,
  Le,
  Mu,
  NHAP_DOI_PK,
  Out,
  Reader,
  Ro,
  VALUE_120,
  VALUE_3,
  Wo,
  Xo,
  bu,
  fu,
  getCikeBody,
  getGopKn,
  getLangba,
  getNameStyle,
  gu,
  ku,
  mu,
  readRecord,
  vo,
  vu,
  writeRecord,
  yu,
};
