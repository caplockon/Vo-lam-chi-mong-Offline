import "./119-part.js";
import { c as NUMBERS71 } from "../war-mount/war-mount-window.js";
import { j as PACKET68, l as VALUE_194 } from "../ui-kit/activity-item-slot.js";
import { m as akP } from "../core/environment.js";
import { iK, kinds2, sK } from "./090-build-window.js";
import { H_ } from "./091-send-stop.js";
var VALUE_100015 = 1000;
var VALUE_80008 = 8000;
var VALUE_300017 = 3000;
var VALUE_60003 = 6000;
var VALUE_336 = 3;
var MayView = class {
  constructor(env) {
    this.env = env;
    this.ds = [];
    this.viec = new Map();
    this.chay = false;
    this.tuLuc = 0;
    this.tuChoi = false;
    this.nghi = false;
  }
  tamNghi(nghi) {
    if (this.nghi !== nghi) {
      this.nghi = nghi;
      if (nghi && this.tuChoi) {
        this.tatTuChoi();
      }
    }
  }
  chiConTreo() {
    let al1 = [...this.viec.values()].find(
      (item) => !item.nen && (item.tt === "cho" || item.tt === "dang"),
    );
    return this.chay && (!al1 || al1.ma === "treo-may");
  }
  dat(al1) {
    let map = akP.map((item) => item.ma).filter((item) => Array.isArray(al1) && al1.includes(item));
    if (map.join() === this.ds.join()) {
      return;
    }
    let tuChoi = this.tuChoi;
    this.ds = map;
    this.lamMoi();
    if (
      tuChoi &&
      !map.some((item) => item === "nv-chinh" || item === "nv-ngay" || item === "treo-may")
    ) {
      this.tatTuChoi();
    }
  }
  lamMoi() {
    this.viec = new Map(
      this.ds.map((item) => [
        item,
        {
          ma: item,
          tt: "cho",
          chu: "Chờ tới lượt",
          nen: !!(akP.find((item2) => item2.ma === item) || {}).nen,
        },
      ]),
    );
    this.tuChoi = false;
  }
  batDau(al1) {
    if (!this.chay) {
      this.chay = true;
      this.tuLuc = al1 + VALUE_300017;
      this.lamMoi();
    }
  }
  dung() {
    this.chay = false;
    this.lamMoi();
  }
  coDuLieu(what) {
    for (let al2 of this.viec.values()) {
      if (al2.cho === what) {
        al2.cho = "";
      }
    }
  }
  tienDo() {
    return [...this.viec.values()].map((item) => ({
      ma: item.ma,
      tt: item.tt,
      chu: item.chu,
      ...(item.nen ? { nen: true } : {}),
    }));
  }
  buoc(now) {
    if (!this.chay || now < this.tuLuc || this.viec.size === 0) {
      return;
    }
    let al2 = this.env.selfPlay();
    if (!this.nghi && this.tuChoi && al2 && !al2.state.on) {
      this.tuChoi = false;
      for (let al5 of this.viec.values()) {
        if (al5.tt === "cho" || al5.tt === "dang") {
          di(al5, "dung", "Người chơi tự điều khiển: đã dừng");
        }
      }
      return;
    }
    let al3 = false,
      al4 = this.nghi
        ? null
        : [...this.viec.values()].find(
            (item) => !item.nen && (item.tt === "cho" || item.tt === "dang"),
          );
    if (al4) {
      al3 = this.lam(al4, now);
    } else {
      if (!this.nghi && this.tuChoi && al2) {
        this.tatTuChoi();
      }
    }
    for (let al6 of this.viec.values()) {
      if (al6.nen && (al6.tt === "cho" || al6.tt === "dang") && !al3) {
        al3 = this.lam(al6, now);
      }
    }
  }
  tatTuChoi() {
    let al1 = this.env.selfPlay();
    this.tuChoi = false;
    if (al1 && al1.state.on) {
      al1.off();
    }
  }
  lam(al1, now) {
    if (al1.cho && now < al1.han) {
      return false;
    }
    al1.cho = "";
    if (al1.tt === "cho") {
      al1.tt = "dang";
      al1.chu = "Đang làm";
      al1.gui = new Set();
      al1.nhan = 0;
    }
    let al3 = (al5, al6, cho) => {
        this.env.send(al5, al6);
        al1.cho = cho;
        al1.han = now + VALUE_80008;
        return true;
      },
      al4 = this.env.daily();
    switch (al1.ma) {
      case "diem-danh": {
        if (!al1.xin) {
          al1.xin = true;
          return al3(PACKET68.SignInfo, undefined, "sign");
        }
        let sign = al4 && al4.sign;
        if (!sign || !sign.open) {
          return di(al1, "bo", "Điểm danh chưa mở (tính năng đóng hoặc chưa đủ cấp)");
        }
        if (!(sign.mask & (1 << sign.today))) {
          return al1.gui.has("check")
            ? di(al1, "bo", "Chưa điểm danh được hôm nay")
            : (al1.gui.add("check"), al3(PACKET68.SignCheck, undefined, "sign"));
        }
        let tier = sign.tiers.find(
          (tier) => tier.state === VALUE_194 && !al1.gui.has("m" + tier.day),
        );
        return tier
          ? (al1.gui.add("m" + tier.day),
            al1.nhan++,
            (al1.chu = "Nhận quà mốc " + tier.day + " ngày"),
            al3(PACKET68.SignClaim, (writer) => writer.i32(tier.day), "sign"))
          : di(
              al1,
              "xong",
              "Đã điểm danh hôm nay" + (al1.nhan ? ", nhận " + al1.nhan + " mốc quà" : ""),
            );
      }
      case "nang-dong": {
        if (!al1.xin) {
          al1.xin = true;
          return al3(PACKET68.ActiveInfo, undefined, "active");
        }
        let active = al4 && al4.active;
        if (!active) {
          return di(al1, "bo", "Bảng năng động chưa mở");
        }
        if (!active.checked) {
          return al1.gui.has("check")
            ? di(al1, "bo", "Chưa báo danh được hôm nay")
            : (al1.gui.add("check"),
              (al1.chu = "Báo danh năng động"),
              al3(PACKET68.ActiveCheck, undefined, "active"));
        }
        let index = active.chests.findIndex(
          (chest, index) => chest.state === VALUE_194 && !al1.gui.has("r" + index),
        );
        return index >= 0
          ? (al1.gui.add("r" + index),
            al1.nhan++,
            (al1.chu = "Mở rương năng động " + (index + 1)),
            al3(PACKET68.ChestClaim, (writer) => writer.u8(index + 1), "active"))
          : di(
              al1,
              "xong",
              "Đã báo danh, năng động " +
                (active.score | 0) +
                (al1.nhan ? ", mở " + al1.nhan + " rương" : ""),
            );
      }
      case "qua-dang-nhap": {
        if (!al1.xin) {
          al1.xin = true;
          return al3(PACKET68.OnlineInfo, undefined, "online");
        }
        let online = al4 && al4.online;
        if (!online) {
          return di(al1, "bo", "Bảng quà đăng nhập chưa mở");
        }
        let login = online.logins.find(
          (login) => login.state === VALUE_194 && !al1.gui.has("d" + login.day),
        );
        if (login) {
          al1.gui.add("d" + login.day);
          al1.nhan++;
          al1.chu = "Nhận quà đăng nhập " + login.day + " ngày";
          return al3(PACKET68.LoginClaim, (writer) => writer.i32(login.day), "online");
        }
        let alb = (al4.pending || []).find((item) => item.id > 0 && !al1.gui.has("p" + item.id));
        return alb
          ? (al1.gui.add("p" + alb.id),
            al1.nhan++,
            (al1.chu = "Nhận quà chưa nhận"),
            al3(PACKET68.PendingTake, (writer) => writer.i32(alb.id), "pending"))
          : di(
              al1,
              "xong",
              al1.nhan ? "Đã nhận " + al1.nhan + " phần quà" : "Không có quà đăng nhập để nhận",
            );
      }
      case "hop-online": {
        if (!al4 || !al4.box) {
          return al1.gui.has("xin")
            ? di(al1, "bo", "Hộp quà online chưa mở")
            : (al1.gui.add("xin"), al3(PACKET68.OnlineInfo, undefined, "box"));
        }
        let alc = al4.boxLeft(now);
        return alc < 0
          ? di(
              al1,
              "xong",
              "Hết hộp quà online hôm nay" + (al1.nhan ? " (nhận " + al1.nhan + " hộp)" : ""),
            )
          : alc > 0
            ? ((al1.lan = 0),
              (al1.chu =
                "Hộp quà online kế: còn " +
                Math.ceil(alc / 60) +
                " phút" +
                (al1.nhan ? " (đã nhận " + al1.nhan + ")" : "")),
              false)
            : (al1.lan = (al1.lan | 0) + 1) > VALUE_336
              ? di(al1, "bo", "Chưa nhận được hộp quà online (túi đầy hoặc túi đang khoá)")
              : (al1.nhan++,
                (al1.chu = "Nhận hộp quà online"),
                al3(PACKET68.BoxClaim, undefined, "box"));
      }
      case "nv-chinh":
      case "nv-ngay":
      case "treo-may":
        return this.lamTuChoi(al1, now);
      default:
        return di(al1, "bo", "Không rõ việc");
    }
  }
  lamTuChoi(al1, now) {
    let al3 = this.env.selfPlay();
    if (!al3) {
      return di(al1, "bo", "Chưa có chế độ tự chơi");
    }
    let kinds = al1.ma === "nv-chinh" ? kinds2 : al1.ma === "nv-ngay" ? sK : iK;
    if (al1.ma !== "treo-may") {
      let al5 = this.env.tasks();
      if (
        (al5
          ? H_(al5, this.env.level(), (al6) => al3.state.skip.has(al6), kinds)
          : { kind: "grind" }
        ).kind === "grind"
      ) {
        al1.ranhTu = al1.ranhTu || now;
        if (now - al1.ranhTu >= VALUE_60003) {
          return di(
            al1,
            "xong",
            al1.ma === "nv-chinh"
              ? "Không còn nhiệm vụ chính làm được (chờ lên cấp)"
              : "Hết nhiệm vụ ngày làm được (hết lượt, chưa đủ cấp hoặc phải tự chọn món nộp)",
          );
        }
      } else {
        al1.ranhTu = 0;
      }
    }
    if (al3.state.kinds !== kinds || !al3.state.on) {
      let al6 = this.env.tuLamNv && this.env.tuLamNv();
      if (al6 && al6.dangChay) {
        return di(al1, "dung", "Đang chạy Tự chơi nhiệm vụ, hãy dừng trước");
      }
      al3.on(kinds);
      this.tuChoi = true;
    }
    al1.chu = (al1.ma === "treo-may" ? "Treo máy: " : "") + (al3.state.status || "bắt đầu");
    return false;
  }
};
function di(al1, al2, chu) {
  al1.tt = al2;
  al1.chu = chu;
  al1.cho = "";
  return false;
}
var VALUE_300018 = 3000;
var VALUE_165 = 16;
var VALUE_150005 = 15000;
var VALUE_337 = 3;
var VALUE_3000004 = 300000;
var VALUE_50008 = 5000;
var VALUE_600002 = 60000;
var VALUE_31000 = 31000;
var VALUE_50009 = 5000;
var VALUE_618 = 6;
var VALUE_180000 = 180000;
var VALUE_362 = 36;
var VALUE_284 = 28;
var VALUE_500010 = 5000;
var NUMBERS64 = [6, 10, 14, 20, 28, 36, 46, 56, 66];
var VALUE_80009 = 8000;
var VALUE_619 = 6;
var VALUE_817 = 8;
var VALUE_414 = 4;
var VALUE_462 = 46;
var zdt = 2 * VALUE_462;
var VALUE_25006 = 2500;
var VALUE_20008 = 2000;
var Xdt = /truyền tống, còn: (\d+) giây/;
var ID_1019 = 1019;
var set13 = new Set([20002, 20001]);
var DRUG_TYPE_16 = 16;
var VALUE_07 = 0;
var VALUE_338 = 3;
var VALUE_415 = 4;
var VALUE_620 = 6;
var VALUE_7 = 7;
var VALUE_818 = 8;
var VALUE_1110 = 11;
var sut = {
  sanlung: NUMBERS71.SAN_LUNG,
  nhattrinh: NUMBERS71.NHAT_TRINH,
  nhiemvu: NUMBERS71.NHIEM_VU,
  train: NUMBERS71.TRAIN,
};
var LABELS57 = {
  sanlung: "Săn lùng",
  nhattrinh: "Nhật Trình",
  nhiemvu: "Nhiệm vụ vòng",
  train: "Train quái",
};
function d7(al1) {
  return (
    (al1.slSocTd ? 1 : 0) |
    (al1.slSocBd ? 2 : 0) |
    (al1.slBoss ? 4 : 0) |
    (al1.slChen ? 8 : 0) |
    (al1.slMongCo ? 16 : 0) |
    (al1.slTuLinh ? 32 : 0)
  );
}
function out(al1) {
  return {
    5: d7(al1),
    7: 63 | (al1.thuLoc ? 256 : 0),
    10: (al1.biDanh === 1 || al1.biDanh === 2 ? al1.biDanh : 0) | 8,
    11: (al1.donTui ? 1 : 0) | (al1.donPham << 8) | (al1.donTuiO << 16),
  };
}
function aut(cfg, al2) {
  let al3 = (al5) => (al5 ? 1 : 0),
    record = { ...cfg };
  record.afkRangeCount = al2.phamVi;
  record.isAutoUseWuShenLinTi =
    record.isAutoUseZhanYiJiAng =
    record.isAutoUseGeKongDuQi =
    record.isAutoUsePuDuCiHang =
      al3(al2.hoTro);
  record.isAutoUseCharExp = record.isAutoUseCharZhenqi = al3(al2.danX2);
  record.isHideBoss = al3(al2.neBoss);
  record.isSupplyHP = al3(al2.mau);
  record.hpCount = al2.mauPt;
  record.isSupplyMP = al3(al2.noiLuc);
  record.mpCount = al2.noiLucPt;
  record.isSupplySP = al3(al2.theLuc);
  record.spCount = al2.theLucPt;
  record.isAutoUseFlower = al3(al2.hoaHong);
  record.isAutoUseDaMoShi = al3(al2.daMai);
  record.isAutoPickUpEquip = al3(al2.trangBi >= 0);
  if (al2.trangBi >= 0) {
    record.equipPinZhi = al2.trangBi;
  }
  record.isAutoPickUpTask = al3(al2.nhatNv);
  record.isAutoPickUpDrug = al3(al2.nhatThuoc);
  record.isAutoPickUpCaiLiao = al3(al2.nhatNl);
  record.isAutoPickUpOther = al3(al2.nhatKhac);
  record.isAutoPickUpMoney = al3(al2.nhatDong);
  return record;
}
export {
  DRUG_TYPE_16,
  ID_1019,
  LABELS57,
  MayView,
  NUMBERS64,
  VALUE_07,
  VALUE_100015,
  VALUE_1110,
  VALUE_150005,
  VALUE_165,
  VALUE_180000,
  VALUE_20008,
  VALUE_25006,
  VALUE_284,
  VALUE_3000004,
  VALUE_300018,
  VALUE_31000,
  VALUE_337,
  VALUE_338,
  VALUE_362,
  VALUE_414,
  VALUE_415,
  VALUE_462,
  VALUE_500010,
  VALUE_50008,
  VALUE_50009,
  VALUE_600002,
  VALUE_618,
  VALUE_619,
  VALUE_620,
  VALUE_7,
  VALUE_80009,
  VALUE_817,
  VALUE_818,
  Xdt,
  aut,
  d7,
  out,
  set13,
  sut,
  zdt,
};
