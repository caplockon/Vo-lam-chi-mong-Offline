import "./4-build-btn.js";
import { B as g, C as VALUE_640, D as i, F as k, G as l } from "../../hud/skill-pad.js";
import { t as kind } from "../../core/core-packets.js";
import { A as getHref, x as getSrc3 } from "../../core/environment.js";
import { MUC_TIEU_KHONG_TON_TAI } from "./3-emit-notice.js";
var VALUE_80002 = 8000;
var VALUE_15002 = 1500;
var VALUE_20000 = 20000;
var DANG_TAN_CONG_BAN = " đang tấn công bạn!";
var VALUE_16727088 = 16727088;
var VALUE_16757575 = 16757575;
function counterMode(b8, target) {
  return b8.hasTeam() && !b8.sameTeam(target) ? 1 : b8.hasGuild() && !b8.sameGuild(target) ? 2 : 3;
}
function emitNotice3(b8) {
  let { game, scene, bus, combat } = b8,
    threat = { id: 0, name: "", at: 0 },
    pending = { id: 0, until: 0 },
    restore = { mode: -1, set: -1, quietAt: 0 },
    record = { hitMe: combat.hitMe, now: 0 },
    error = false;
  function emitNotice(text, by) {
    bus.emit("notice", by ? { type: 1, text: text, noi: true } : { type: 1, text: text });
  }
  let bn = () => game.nowMs || 0,
    bp = () => game.pk || null;
  function bq(target) {
    if (scene.target !== target) {
      game.setTarget(target);
    }
    if (b8.opt("padPkLock") === 1) {
      combat.lockOn(target);
    }
    restore.quietAt = 0;
    combat.attack(target, false);
  }
  function engage(target) {
    let by = bp();
    if (
      !target ||
      target.dead ||
      target.kind !== kind ||
      target.isSelf ||
      target === scene.main ||
      !by ||
      !scene.main ||
      by.sameTeam(target) ||
      by.sameGuild(target)
    ) {
      return false;
    }
    let text = typeof by.blockReason == "function" ? by.blockReason(target) : "";
    if (text) {
      if (scene.target !== target) {
        game.setTarget(target);
      }
      emitNotice(text);
      return false;
    }
    let auto = game.auto;
    if (auto && auto.state && auto.state.isStart && typeof auto.stop == "function") {
      auto.stop();
    }
    return typeof game.canHitPlayer == "function" && !game.canHitPlayer(target) && !by.locked()
      ? (restore.mode < 0 && (restore.mode = by.mode()),
        (restore.set = counterMode(by, target)),
        by.setMode(restore.set),
        (pending.id = target.id),
        (pending.until = bn() + VALUE_15002),
        scene.target !== target && game.setTarget(target),
        true)
      : (bq(target), true);
  }
  bus.on("pk:mode", (payload) => {
    if (restore.mode >= 0 && payload && payload.mode !== restore.set) {
      restore.mode = -1;
      restore.quietAt = 0;
    }
    if (pending.id === 0) {
      return;
    }
    let char = scene.chars.get(pending.id),
      bz =
        bn() <= pending.until &&
        char &&
        !char.dead &&
        typeof game.canHitPlayer == "function" &&
        game.canHitPlayer(char);
    pending.id = 0;
    if (bz) {
      bq(char);
    }
  });
  bus.on("pk:refuse", (payload) => {
    if (payload && combat.lock.on && combat.lock.id === payload.id) {
      combat.unlock();
    }
    if (payload && pending.id === payload.id) {
      pending.id = 0;
    }
  });
  bus.on("scene:enter", () => {
    threat.id = 0;
    pending.id = 0;
  });
  function bt(main) {
    return (
      main.moving === true &&
      !game.keyWalking &&
      !game.autoAttack &&
      !b8.steering() &&
      !main.jumping
    );
  }
  function bv(char) {
    let by = bn(),
      bz = threat.id !== char.id || by - threat.at > VALUE_80002;
    threat.id = char.id;
    threat.name = char.name || "";
    threat.at = by;
    restore.quietAt = 0;
    if (!bz) {
      return;
    }
    emitNotice(threat.name + DANG_TAN_CONG_BAN, true);
    let main = scene.main,
      auto = game.auto;
    if (auto && auto.state && auto.state.isStart) {
      let bC = b8.opt("padPkAfk");
      if (bC >= 1 && typeof auto.stop == "function") {
        auto.stop();
      }
      if (bC === 2) {
        engage(char);
      }
    } else {
      if (main && bt(main)) {
        let bD = b8.opt("padPkPath");
        if (bD >= 1 && typeof game.haltRoute == "function") {
          game.haltRoute();
        }
        if (bD === 2) {
          engage(char);
        }
      }
    }
  }
  function bw(bx) {
    let id = game.self ? game.self.id : 0;
    if (!bx || id === 0 || bx.targetId !== id || bx.attackerId === 0 || bx.attackerId === id) {
      return;
    }
    let char = scene.chars.get(bx.attackerId);
    if (char && char.kind === kind && !char.dead) {
      bv(char);
    }
  }
  bus.on("combat:swing", bw);
  bus.on("combat:hit", bw);
  return {
    threat: threat,
    pending: pending,
    restore: restore,
    engage: engage,
    counterMode: counterMode,
    get alert() {
      return error;
    },
    tap() {
      let now = bn(),
        lock = combat.lock;
      if (error && !(lock.on && lock.id === threat.id)) {
        let char = scene.chars.get(threat.id);
        if (char && engage(char)) {
          return true;
        }
      }
      record.now = now;
      let target = i(scene, game, b8.steerX(), b8.steerY(), record, lock.on ? lock.id : 0);
      return target ? engage(target) : (lock.on || emitNotice(MUC_TIEU_KHONG_TON_TAI), false);
    },
    aimAt(angle) {
      return g(scene, game, angle, VALUE_640 / 1.4, kind);
    },
    release() {
      combat.unlock();
      pending.id = 0;
    },
    update(quietAt) {
      if (pending.id !== 0 && quietAt > pending.until) {
        pending.id = 0;
      }
      let error2 = false;
      if (threat.id !== 0) {
        let char = scene.chars.get(threat.id);
        if (char && !char.dead && quietAt - threat.at <= VALUE_80002) {
          error2 = true;
        } else {
          if ((char && char.dead) || quietAt - threat.at > VALUE_80002 * 2) {
            threat.id = 0;
          }
        }
      }
      if (error2 !== error) {
        error = error2;
        b8.onAlert(error2);
      }
      if (restore.mode >= 0) {
        let bA = bp();
        if (error2 || combat.lock.on || pending.id !== 0) {
          restore.quietAt = 0;
        } else {
          if (restore.quietAt === 0) {
            restore.quietAt = quietAt;
          } else {
            if (quietAt - restore.quietAt >= VALUE_20000) {
              if (bA && !bA.locked() && bA.mode() !== restore.mode) {
                bA.setMode(restore.mode);
              }
              restore.mode = -1;
              restore.quietAt = 0;
            }
          }
        }
      }
    },
    draw(bx) {
      let main = scene.main;
      if (main) {
        if (error) {
          let char = scene.chars.get(threat.id);
          if (char) {
            k(bx, char.px, char.py, VALUE_16727088);
            l(bx, main.px, main.py, char.px, char.py, VALUE_16727088);
          }
        }
        if (combat.lock.on && !(error && combat.lock.id === threat.id)) {
          let char = scene.chars.get(combat.lock.id);
          if (char) {
            k(bx, char.px, char.py, VALUE_16757575);
          }
        }
      }
    },
  };
}
var VALUE_102 = 10;
var VALUE_40 = 40;
var max = 351;
var VALUE_8 = 8;
var VALUE_103 = 10;
var VALUE_4003 = 400;
var VALUE_220 = 220;
var VALUE_14 = 14;
var VALUE_2502 = 250;
var VALUE_700 = 700;
var VALUE_60002 = 6000;
var VALUE_9000 = 9000;
var VALUE_2500 = 2500;
var VALUE_100 = 100;
var VALUE_10002 = 1000;
var VALUE_20 = 20;
var VALUE_15003 = 1500;
var src = 3310;
var src2 = 3317;
var VALUE_3312 = 3312;
var VALUE_3315 = 3315;
var VALUE_3318 = 3318;
var VALUE_3311 = 3311;
var VALUE_50001 = 50001;
var getSrc = (icon) => getSrc3("/res/data/ico_jpg/icon_" + (icon | 0) + ".jpg");
var src3 = getSrc3("/art/program526/skin/ui.tse/ui.main.function.backpack.png");
var href = getHref("img/brand/thu-up@2x.png");
var href2 = getHref("img/brand/tro-chien-up@2x.png");
var src4 = getSrc3("/art/program526/skin/ui.tse/ui.main.map.button.show.up.png");
var src5 = getSrc3("/art/program526/skin/ui.tse/ui.button.pk.all.up.png");
var src6 = getSrc3("/art/program526/skin/ui.tse/ui.button.lock.up.png");
var src7 = getSrc3("/art/program526/skin/ui.tse/ui.main.map.button.jing.up.png");
var src8 = getSrc3("/art/program526/skin/skin.tse/ui.button.page.previous.up.png");
var src9 = getSrc3("/art/program526/skin/ui.tse/ui.main.function.study.png");
var HUY = "Hủy";
var CHON_NHANH_MUC_TIEU = "Chọn nhanh mục tiêu";
var NHAT_NHANH = "Nhặt nhanh";
var TAN_CONG = "Tấn Công";
var KHINH_CONG = "Khinh Công";
var TU_DANH = "Tự Đánh";
var CUOI_NGUA = "Cưỡi Ngựa";
var NGOI_THIEN = "Ngồi Thiền";
var KHONG_CO_CHO_DAP = "Không có chỗ đáp";
var KHONG_CO_MUC_TIEU_O_PHIA_DO = "Không có mục tiêu ở phía đó";
var mc = "PK";
var PHAN_CONG = "Phản công";
var CHE_DO_PK_AN_GIAO_DIEN = "Chế độ PK: ẩn giao diện";
var CHIEU_THU = "Chiêu thú ";
var TRANG_CHIEU = "Trang chiêu";
var TRANG = "Trang ";
var LABELS5 = ["Thuốc sinh lực", "Thuốc nội lực", "Thuốc thể lực"];
var MOI_CHUC_NANG = "Mọi chức năng";
var CHAT_NHANH = "Chat nhanh";
var BUFF = "BUFF";
var HANH_DONG = "Hành động";
var HANH_TRANG = "Hành trang";
var PHI_CAP_TRUYEN_THU = "Phi Cáp Truyền Thư";
var TRO_CHIEN = "Trợ Chiến";
var PHI_CAP_TOI = "Phi cáp tới";
var DA_KHOA_MUC_TIEU = "Đã khoá mục tiêu";
var BO_KHOA_MUC_TIEU = "Bỏ khoá mục tiêu";
var text7 =
  "Khoá mục tiêu: giữ đúng kẻ đang chọn, không tự đổi sang kẻ khác. Chạm lần nữa để bỏ khoá";
var CHUA_HOC_VO_CONG_HO_TRO_NAO = "Chưa học võ công hỗ trợ nào";
var CHUOI_CHIEU = "Chuỗi chiêu";
var PK_TU_DANH_MOI_KY_NANG_PHIM_TAT = "PK: tự đánh mọi kỹ năng phím tắt";
var text8 = "Màn hình đã đủ nút, hãy cất bớt vào nút lưới";
var KHOA_MUC_TIEU = "Khoá mục tiêu";
var AN_HIEN_O_KY_NANG = "Ẩn / hiện ô kỹ năng";
var CHUYEN_TRANG_GIAO_DIEN = "Chuyển trang giao diện";
var QUAY_LAI_MAN_CHOI = "Quay lại màn chơi";
var yi = {
  fly: "Khinh Công",
  sit: "Ngồi",
  act: "Hành động",
  ride: "Ngựa",
  bag: "Hành trang",
  auto: "Tự đánh",
  buff: "BUFF",
  tc: "Trợ Chiến",
  chain: CHUOI_CHIEU,
};
var NUMBERS = Object.freeze([52006, 52007, 52008, 52009]);
var VALUE_350 = 350;
var VALUE_60003 = 6000;
var VALUE_450 = 450;
var Ai = Object.freeze([
  [30100, 30199],
  [30200, 30299],
  [30300, 30399],
]);
var bi = [
  ["mobHideTask", "vl-hide-task"],
  ["mobHideEvents", "vl-hide-events"],
  ["mobHideChat", "vl-hide-chat"],
  ["mobHideMap", "vl-hide-map"],
  ["mobHideInfo", "vl-hide-info"],
  ["mobHideTeam", "vl-hide-team"],
];
var Ma = [1, 1, 0, -1, -1, -1, 0, 1];
var Pa = [0, 1, 1, 1, 0, -1, -1, -1];
var NetworkAndWorld2 = class {
  constructor(b8 = {}) {
    this.setKeys = b8.setKeys || (() => {});
    this.setVector = b8.setVector || (() => {});
    this.scale = b8.scale || (() => 1);
    this.free = false;
    this.aimOnly = false;
    this.id = -1;
    this.cx = 0;
    this.cy = 0;
    this.vx = 0;
    this.vy = 0;
    this.sector = -1;
    this.dx = 0;
    this.dy = 0;
    this.ux = 0;
    this.uy = 0;
    this.nudged = false;
    this.nx = 0;
    this.ny = 0;
    this.pushed = false;
    this.bounds = null;
  }
  dip() {
    let b8 = this.scale();
    return 1 / (b8 > 0 ? b8 : 1);
  }
  get active() {
    return this.id !== -1;
  }
  get steering() {
    return this.sector !== -1 && !this.aimOnly;
  }
  start(id, b9, bb, bd = b9, be = bb, bounds = null) {
    return this.id !== -1
      ? false
      : ((this.id = id),
        (this.cx = bd),
        (this.cy = be),
        (this.bounds = bounds),
        (this.nx = b9),
        (this.ny = bb),
        (this.nudged = false),
        (this.pushed = false),
        this.apply(b9, bb),
        true);
  }
  move(b8, b9, bb) {
    return b8 !== this.id ? false : (this.apply(b9, bb), true);
  }
  end(b8) {
    return b8 !== this.id ? false : (this.reset(), true);
  }
  reset() {
    this.id = -1;
    this.vx = 0;
    this.vy = 0;
    this.nudged = false;
    this.setSector(-1, 0, 0);
  }
  apply(b8, b9) {
    let bb = this.dip(),
      bd = b8 - this.cx,
      be = b9 - this.cy,
      distance = Math.hypot(bd, be),
      bg = VALUE_40 * bb;
    if (distance > bg) {
      let bn = (distance - bg) / distance,
        max = this.cx + bd * bn,
        max2 = this.cy + be * bn,
        bounds = this.bounds;
      if (bounds !== null) {
        max = Math.min(Math.max(max, bounds.x0), bounds.x1);
        max2 = Math.min(Math.max(max2, bounds.y0), bounds.y1);
      }
      this.cx = max;
      this.cy = max2;
      bd = b8 - max;
      be = b9 - max2;
      let distance2 = Math.hypot(bd, be);
      if (distance2 > bg) {
        bd *= bg / distance2;
        be *= bg / distance2;
      }
    }
    this.vx = bd;
    this.vy = be;
    let bh = VALUE_102 * bb * (this.sector === -1 ? 1 : 0.6),
      sector = -1;
    if (Math.min(distance, bg) >= bh) {
      let bv = (Math.atan2(be, bd) * 180) / Math.PI;
      sector = ((Math.round(bv / 45) % 8) + 8) % 8;
      if (this.sector !== -1 && sector !== this.sector) {
        let bw = Math.abs(bv - this.sector * 45) % 360;
        if (bw > 180) {
          bw = 360 - bw;
        }
        if (bw <= 22.5 + VALUE_8) {
          sector = this.sector;
        }
      }
    }
    let bk = VALUE_103 * bb;
    if ((b8 - this.nx) * (b8 - this.nx) + (b9 - this.ny) * (b9 - this.ny) >= bk * bk) {
      this.nx = b8;
      this.ny = b9;
      this.nudged = true;
    }
    let distance2 = Math.hypot(bd, be);
    this.setSector(
      sector,
      sector === -1 || !(distance2 > 0) ? 0 : bd / distance2,
      sector === -1 || !(distance2 > 0) ? 0 : be / distance2,
    );
  }
  setSector(sector, steerX, steerY) {
    let bd = sector !== this.sector;
    if (this.aimOnly) {
      this.sector = sector;
      this.ux = steerX;
      this.uy = steerY;
      if (sector !== -1) {
        this.pushed = true;
      }
      return;
    }
    if (bd) {
      this.sector = sector;
      this.dx = sector === -1 ? 0 : Ma[sector];
      this.dy = sector === -1 ? 0 : Pa[sector];
      if (sector !== -1) {
        this.pushed = true;
      }
    }
    if (this.free) {
      if (steerX !== this.ux || steerY !== this.uy) {
        this.ux = steerX;
        this.uy = steerY;
        this.setVector(steerX, steerY);
      }
    } else {
      this.ux = steerX;
      this.uy = steerY;
      if (bd) {
        this.setKeys(this.dx, this.dy);
      }
    }
  }
  takeNudge() {
    let nudged = this.nudged;
    this.nudged = false;
    return nudged;
  }
};
function Ea(dir, record = { x: 0, y: 0 }) {
  let bb = (((dir & 7) * 45 + 90) * Math.PI) / 180;
  record.x = Math.round(Math.cos(bb) * 1000) / 1000;
  record.y = Math.round(Math.sin(bb) * 1000) / 1000;
  return record;
}
var VALUE_384 = 384;
var VALUE_844 = 844;
function Wc(b8, b9) {
  if (!(b8 > 0) || !(b9 > 0)) {
    return 1;
  }
  let bb = Math.max(0.86, Math.min(1, b9 / VALUE_384, b8 / VALUE_844));
  return Math.floor(bb * 1000) / 1000;
}
function jc(index, slots, bb, level) {
  let [first, second] = Ai[index] || [1, 0],
    map = new Map();
  for (let slot of slots) {
    if (slot && slot.id >= first && slot.id <= second) {
      map.set(slot.id, (map.get(slot.id) || 0) + slot.count);
    }
  }
  let first2 = 0,
    limitGrade = -1;
  for (let [first, second] of map) {
    let bp = bb(first),
      limitGrade2 = bp && bp.limitGrade > 0 ? bp.limitGrade : 0;
    if (!(limitGrade2 > level)) {
      if (limitGrade2 > limitGrade || (limitGrade2 === limitGrade && second > map.get(first2))) {
        first2 = first;
        limitGrade = limitGrade2;
      }
    }
  }
  return first2;
}
function Yc(code) {
  return code >= 10 ? String(Math.ceil(code / 10)) : "0." + code;
}
export {
  AN_HIEN_O_KY_NANG,
  Ai,
  BO_KHOA_MUC_TIEU,
  BUFF,
  CHAT_NHANH,
  CHE_DO_PK_AN_GIAO_DIEN,
  CHIEU_THU,
  CHON_NHANH_MUC_TIEU,
  CHUA_HOC_VO_CONG_HO_TRO_NAO,
  CHUOI_CHIEU,
  CHUYEN_TRANG_GIAO_DIEN,
  CUOI_NGUA,
  DA_KHOA_MUC_TIEU,
  Ea,
  HANH_DONG,
  HANH_TRANG,
  HUY,
  KHINH_CONG,
  KHOA_MUC_TIEU,
  KHONG_CO_CHO_DAP,
  KHONG_CO_MUC_TIEU_O_PHIA_DO,
  LABELS5,
  MOI_CHUC_NANG,
  Ma,
  NGOI_THIEN,
  NHAT_NHANH,
  NUMBERS,
  NetworkAndWorld2,
  PHAN_CONG,
  PHI_CAP_TOI,
  PHI_CAP_TRUYEN_THU,
  PK_TU_DANH_MOI_KY_NANG_PHIM_TAT,
  Pa,
  QUAY_LAI_MAN_CHOI,
  TAN_CONG,
  TRANG,
  TRANG_CHIEU,
  TRO_CHIEN,
  TU_DANH,
  VALUE_100,
  VALUE_10002,
  VALUE_14,
  VALUE_15003,
  VALUE_20,
  VALUE_220,
  VALUE_2500,
  VALUE_2502,
  VALUE_3311,
  VALUE_3312,
  VALUE_3315,
  VALUE_3318,
  VALUE_350,
  VALUE_40,
  VALUE_4003,
  VALUE_450,
  VALUE_50001,
  VALUE_60002,
  VALUE_60003,
  VALUE_700,
  VALUE_9000,
  Wc,
  Yc,
  bi,
  emitNotice3,
  getSrc,
  href,
  href2,
  jc,
  max,
  mc,
  src,
  src2,
  src3,
  src4,
  src5,
  src6,
  src7,
  src8,
  src9,
  text7,
  text8,
  yi,
};
