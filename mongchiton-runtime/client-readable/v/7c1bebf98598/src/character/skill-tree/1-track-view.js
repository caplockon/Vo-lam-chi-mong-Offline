import "../../ui-kit/cross-server-mask.js";
import "../../ui-kit/stat-bar.js";
import { a as LABELS2, e as i } from "../../ui-kit/text-format.js";
import "../../ui-kit/art-button.js";
import { I as n } from "../../core/core-packets.js";
import { R as max, S as VALUE_20, T as VALUE_102 } from "../../ui-kit/art-loader.js";
import { t as getTouch } from "../../ui-kit/window-placement.js";
import "../../core/environment.js";
var LABELS = Object.freeze({
  武功技能: "Kĩ năng võ công",
  门派绝学: "Phái",
  江湖绝学: "Giang Hồ",
  其他绝学: "Kỹ năng khác",
  使用武功升级丹: "Dùng Võ Công Đơn",
  消耗体力: "Thể lực tiêu hao",
  武学境界: "Cảnh giới",
  "很抱歉，未开启功能": "Tính năng hiện chưa mở",
  该道具处于冷却时间内: "Đạo cụ đang chờ sử dụng…",
  该技能处于冷却时间内: "Kỹ năng đang chờ…",
  "很抱歉，对方距离您过远": "Thứ lỗi, khoảng cách với đối phương xa",
  跳跃中不能行走和远距离使用技能: "Đang khinh công không thể di chuyển hoặc sử dụng kỹ năng.",
  该技能需要目标才能释放: "Cần chọn mục tiêu mới có thể xuất chiêu",
  为主人增加生命: "Tăng sinh lực cho chủ",
  为主人增加内力: "Tăng nội lực cho chủ",
  为主人增加体力: "Tăng thể lực cho chủ",
  为主人增加攻击: "Tăng tấn công cho chủ",
  为主人增加防御: "Tăng phòng thủ cho chủ",
  为主人增加暴击: "Tăng bạo kích cho chủ",
  为主人增加闪避: "Tăng né tránh cho chủ",
  为主人增加攻击速度: "Tăng tốc độ đánh cho chủ",
  为主人增加移动速度: "Tăng tốc độ chạy cho chủ",
  等级: "Cấp",
  级: "cấp",
  "下一级需要铜币：": "Cấp tiếp theo cần đồng: ",
  "真气：": "Chân khí: ",
  "点。": "điểm.",
  "JiangHuKungFuCanvas#0": "Kéo biểu tượng đến thanh phím tắt.",
  "OtherCanvas#0": "Tên võ công",
  "OtherCanvas#1": "Hiệu quả: ",
  "StudyCanvas#0": "Tầng: 0",
  "StudyCanvas#3": "Học",
  "StudyCanvas#4": "(Có thể học từ bí kíp)",
  "StudyCanvas#5": "(Không đủ cấp để học)",
  "StudyCanvas#6": "Loại: ",
  "StudyCanvas#7": "Chủ động",
  "StudyCanvas#8": "Mục tiêu: ",
  "StudyCanvas#9": "Bị động",
  "StudyCanvas#10": "Cự ly: ",
  "StudyCanvas#11": "Hiệu quả: ",
  "StudyCanvas#12": "Phạm vi",
  "StudyCanvas#13": "Đẳng cấp yêu cầu:  ",
  "StudyCanvas#14": "Bí kíp cần: ",
  "StudyCanvas#15": "Cống hiến bang: ",
  "StudyCanvas#16": "Đơn lẻ",
  "UpgradeCanvas#2": "Tiền đồng tiêu hao: ",
  "UpgradeCanvas#3": "Chân khí tiêu hao",
  "UpgradeCanvas#4": "Cấp: ",
  "UpgradeCanvas#5": "(Sau khi lên cấp có thể tăng thêm)",
  "UpgradeCanvas#6": "(Hiện tại tối đa có thể nâng đến tầng $0)",
  "UpgradeCanvas#7": "(Đã đủ điều kiện)",
  "UpgradeCanvas#8": "Tiến độ: Đã đạt tối đa",
  "UpgradeCanvas#9": "Tiến độ:",
  "ItemTipData#当前层数": "Cấp hiện tại",
  "ItemTipData#层": "Tầng",
  "ItemTipData#熟练度": "Độ luyện",
  "ItemTipData#冷却间隔": "Thời gian chờ",
  "ItemTipData#秒": "giây",
  "ItemTipData#消耗内力": "NL tiêu hao",
  "ItemTipData#被动加成": "Bị động, không cần sử dụng",
  "ItemTipData#描述信息": "Mô tả chiêu thức",
  "ItemTipData#提升条件": "Điều kiện thăng cấp",
  "ItemTipData#人物等级需求": "Cấp nhân vật: $0",
  "ItemTipData#真气需求": "Chân khí cần",
  "ItemTipData#铜钱需求": "Tiền đồng",
  "ItemTipData#可在武功查看面板中提升": "[Tăng ở mục võ công]",
  "ItemTipData#心法技能，无需使用默认生效": "[Kỹ năng tâm pháp, tự động sử dụng]",
  "ItemTipData#尚未学会": "[Chưa học]",
  "ItemTipData#学习条件": "Điều kiện học",
  "ItemTipData#秘籍需求": "Cần mật tịch",
  "ItemTipData#消耗生命": "SL tiêu hao",
  心法修炼: "Tu Luyện Tâm Pháp",
  "打坐时您不但可以获得经验与真气收益，还可以选择修炼一种心法，增加熟练度":
    "Ngồi thiền không những nhận Exp và chân khí, còn có thể chọn tu luyện một loại tâm pháp.",
  温馨提示: "Nhắc nhở",
  当: "Khi",
  确定: "Đồng ý",
  取消: "Hủy",
  当前层数: "Cấp hiện tại",
  "XinfaPanel#请在本处选择一种心法": "Chọn tâm pháp<br>cần tu luyện",
  "XinfaPanel#武功或心法的熟练度":
    "Độ luyện võ công hoặc tâm pháp</u></font> khi tăng lên sẽ giúp giảm lượng chân khí cần để tăng cấp võ công và tâm pháp.",
  "XinfaPanel#心法层数": "Tên tâm pháp $0 Cấp hiện tại ",
  "XinfaPanel#武功层数信息":
    "Võ công: kỹ năng chủ động<br>Tâm pháp: kỹ năng bị động;<br>Độ luyện: điều kiện để tăng cấp võ công hoặc tâm pháp; ",
  "XinfaPanel#武功熟练度信息":
    "Độ luyện võ công tăng khi dùng võ công đánh quái;<br>Độ luyện tâm pháp có được khi ngồi tu luyện;<br>Khi tăng cấp võ công hoặc tâm pháp, nếu độ luyện không đủ cũng có thể dùng chân khí thay thế; ",
  "XinfaPanel#武功熟练度信息2":
    "Cấp võ công hoặc tâm pháp càng cao, càng tăng uy lực hay thuộc tính<br>Nhấn vào nút tăng cấp võ công trong giao diện chính",
  "Skill_XinFaXiuLian_Mediator#熟练度": " (độ luyện +1)",
  "KungFuLvCanvas#0": "Cấp võ học ≧ $0",
  "KungFuLvCanvas#1": "Tổng số cấp võ học: $0",
  "Fight_proxy#目标不存在": "Mục tiêu không tồn tại",
  "Fight_proxy#该技能处于冷却时间内": "Kỹ năng này đang trong thời gian chờ",
  "Fight_proxy#攻击无效": "Tấn công vô hiệu",
  "Fight_proxy#技能冷却中": "Kỹ năng đang chờ",
  "Fight_proxy#内力值不足": "Điểm NL không đủ",
  "Fight_proxy#生命值不足": "SL không đủ",
  "Fight_proxy#体力值不足": "Điểm TL không đủ",
  "Fight_proxy#公共冷却中": "Đang chờ phục hồi",
  "Fight_HitCharCommand#目标已死亡": "Mục tiêu đã tử vong!",
  "你有武功可以升级。": "Có võ công có thể thăng cấp.",
  "跨服服务器中，禁用此功能": "Không dùng chức năng này trong server liên server",
});
var PACKET = Object.freeze({ Cast: 200, Slot: 201, Upgrade: 1201, Mental: 1402, QuickItem: 1403 });
var PACKET2 = Object.freeze({
  Defs: 210,
  State: 211,
  Mp: 212,
  Cd: 213,
  Cast: 214,
  Fail: 215,
  Sub: 216,
  Knock: 217,
  Proc: 218,
  BuffFx: 219,
  Up: 1212,
  Extra: 1400,
  Train: 1401,
  QuickBar: 1404,
  Mental: 1405,
  Append: 1406,
});
var VALUE_10 = 10;
var MODE_0 = 0;
var VALUE_1 = 1;
var MODE_2 = 2;
var VALUE_3 = 3;
var VALUE_4 = 4;
function Te(def) {
  return !!def && def.mode === MODE_0 && (def.flags & VALUE_4) !== 0;
}
var VALUE_12 = 1;
var VALUE_2 = 2;
var VALUE_32 = 3;
var VALUE_13 = 1;
var VALUE_0 = 0;
var VALUE_14 = 1;
var VALUE_22 = 2;
var VALUE_33 = 3;
for (let [key, entry] of Object.entries(PACKET)) {
  n[entry] = "C.Skill" + key;
}
for (let [key, entry] of Object.entries(PACKET2)) {
  n[entry] = "S.Skill" + key;
}
var FFE21D = "#ffe21d";
var VALUE_50000 = 50000;
var VALUE_2029 = 2029;
var VALUE_200148 = 200148;
var NUMBERS = [80200243, 80200244];
var set = new Set([
  50000, 80001, 80002, 80003, 90001, 99201, 97001, 97002, 97003, 97004, 97005, 97006, 97007, 2029,
  200118, 200132, 80004, 200133, 80200140, 200143, 200148, 200205, 200245, 200157, 200167, 200158,
  200193, 200194, 200197, 200208, 200368, 200210, 200436, 200360, 200361, 200340, 200341, 200332,
  200369, 200328, 200363, 200333, 200259, 200255, 200323, 200316, 200256, 200249, 200248, 200354,
  200364, 200365, 200358, 200246, 200244, 200236, 200221, 200227, 200275, 200276, 200277, 200234,
  200359, 200230, 200494, 200812, 200813, 200814, 200815, 80200301, 80200302, 80200303,
]);
var NUMBERS2 = [40, 62];
var NUMBERS3 = [14, 17, 19, 20, 21, 24, 29, 27, 31];
var set2 = new Set([
  80200140, 200143, 200148, 200205, 200245, 200157, 200167, 200193, 200194, 200208, 200210, 200436,
  200368, 200360, 200361, 200340, 200341, 200332, 200369, 200328, 200363, 200333, 200259, 200255,
  200323, 200316, 200256, 200249, 200248, 200354, 200364, 200365, 200358, 200246, 200244, 200236,
  200221, 200227, 200275, 200276, 200277, 200234, 200359, 200230, 200494, 200812, 200813, 200814,
  200815, 80200301, 80200302, 80200303,
]);
var VALUE_160 = 160;
var dt = (wugongType) => wugongType === 1 || wugongType === 2 || wugongType === 4;
var Gt = (id) => id >= 58001 && id <= 58008;
function Ut(a0) {
  return {
    id: a0.i | 0,
    name: String(a0.n || ""),
    desc: String(a0.d || ""),
    source: String(a0.s || ""),
    icon: a0.a | 0,
    iconBig: a0.g | 0,
    coolingtime: a0.j || 0,
    depParam: a0.p | 0,
    depValue: a0.f || 0,
    useway: a0.u | 0,
    skillType: a0.m | 0,
    wugongType: a0.w | 0,
    book: a0.b | 0,
    bookName: String(a0.bn || ""),
  };
}
var ResTable = class {
  constructor() {
    this.map = new Map();
  }
  load(a0) {
    this.map.clear();
    for (let a1 of (a0 && a0.skills) || []) {
      let a2 = Ut(a1);
      if (a2.id > 0) {
        this.map.set(a2.id, a2);
      }
    }
    return this;
  }
  get(a0) {
    return this.map.get(a0) || null;
  }
};
var NUMBERS4 = { 57002: 60000, 57003: 30000, 57004: 90000, 57006: 90000 };
function Bt(record, adx = VALUE_160) {
  if (typeof record.cdMs == "number") {
    return record.cdMs;
  }
  let res = record.res;
  return NUMBERS4[res.id]
    ? NUMBERS4[res.id]
    : NUMBERS3.includes(res.wugongType) || set2.has(res.id)
      ? res.coolingtime
      : Math.trunc(res.coolingtime / (1 + adx / 1000) / 3);
}
function ut(record) {
  return typeof record.mpCost == "number" && record.mpCost > 0
    ? record.mpCost
    : Math.round(10 + (record.res.depValue * (record.level || 0)) / 10);
}
function ft(a0, a1) {
  let a2 = String(a0);
  a1.forEach((item, index) => {
    a2 = a2.replace("$" + index, () => String(item));
  });
  return a2;
}
function Ht(desc, orange) {
  let joined = String(desc).replace(
      /(color\s*=\s*["']?)#([0-9a-fA-F]{1,5})\b/gi,
      (a6, a7, a8) => a7 + "#" + a8.padStart(6, "0"),
    ),
    lines = i(joined, orange).lines,
    list = [],
    a5 = (text, color) => {
      let a8 = list[list.length - 1];
      if (a8 && a8.color === color) {
        a8.text += text;
      } else {
        list.push({ text: text, color: color });
      }
    };
  lines.forEach((line, index) => {
    if (index > 0) {
      a5("\x0a", list.length > 0 ? list[list.length - 1].color : orange);
    }
    for (let a8 of line) {
      a5(a8.t, a8.c);
    }
  });
  return list;
}
function q(record, a1) {
  let res = record.res,
    a3 = (ad) => LABELS["ItemTipData#" + ad],
    lines = [],
    a5 = (source, color) => lines.push({ text: String(source), color: color }),
    a6 = () => a5("\x20\x20", LABELS2.GREEN),
    a7 = () => {
      a5(a3("描述信息"), LABELS2.WHITE);
      lines.push({ rule: true });
    },
    record2 = {
      name: res.name,
      nameColor: FFE21D,
      worn: false,
      iconBig: res.iconBig,
      lines: lines,
      desc: Ht(res.desc, LABELS2.ORANGE),
      descPending: false,
    },
    wugongType = res.wugongType,
    id = res.id,
    ab = () => Bt(record, a1.adx) / 1000;
  if (!record.isLearn && !record.isOther && !(wugongType === 5 || wugongType === 6)) {
    a5(a3("尚未学会"), LABELS2.RED);
    a6();
    a6();
    a7();
    if (dt(wugongType) || res.book !== 0) {
      let studyLevel = record.studyLevel || 0;
      a5(a3("学习条件"), LABELS2.WHITE);
      a5(
        ft(a3("人物等级需求"), [studyLevel]),
        a1.charLevel < studyLevel ? LABELS2.RED : LABELS2.GREEN,
      );
      a5(a3("秘籍需求") + "：" + res.bookName, LABELS2.GREEN);
    }
    a5(res.source, LABELS2.ORANGE);
    return record2;
  }
  if (
    wugongType === 3 ||
    record.isAnqiSkill ||
    wugongType === 5 ||
    wugongType === 6 ||
    record.isGongJian === 1 ||
    record.isDanTian === 1 ||
    Gt(id) ||
    wugongType === 9 ||
    wugongType === 16
  ) {
    if (res.useway === 1) {
      a5(a3("冷却间隔") + "：" + ab() + a3("秒"), LABELS2.GREEN);
      if (res.depParam === 2) {
        a5(a3("消耗内力") + "：" + ut(record), LABELS2.GREEN);
      }
    }
    a6();
    a6();
    a6();
    a7();
    a6();
    a6();
    return record2;
  }
  let ac = res.skillType === 2 && dt(wugongType);
  if (ac) {
    a5(a3("当前层数") + "：\x20" + (record.level || 0) + a3("层") + "\x20\x20", LABELS2.GREEN);
  }
  if (res.useway === 1) {
    if (
      id !== VALUE_50000 &&
      res.skillType === 2 &&
      !set.has(id) &&
      !NUMBERS2.includes(wugongType)
    ) {
      a5(
        a3("熟练度") + "：\x20" + (record.shulianCurrent || 0) + "/" + (record.shulianTotal || 0),
        LABELS2.GREEN,
      );
    }
    if (
      id !== VALUE_50000 &&
      res.skillType === 2 &&
      id !== VALUE_2029 &&
      wugongType !== 40 &&
      id !== VALUE_200148 &&
      !NUMBERS.includes(id)
    ) {
      a5(a3("冷却间隔") + "：\x20" + ab() + a3("秒"), LABELS2.GREEN);
    }
    if (res.depParam === 1) {
      a5(a3("消耗生命") + "：\x20" + res.depValue, LABELS2.GREEN);
    } else {
      if (res.depParam === 2) {
        a5(a3("消耗内力") + "：\x20" + ut(record), LABELS2.GREEN);
      } else {
        if (res.depParam === 3) {
          a5(LABELS["消耗体力"] + "：\x20" + res.depValue, LABELS2.GREEN);
        } else {
          if (res.depParam !== 4) {
            a6();
          }
        }
      }
    }
  } else {
    a5(a3("被动加成"), LABELS2.BLUE20);
    a6();
    a6();
  }
  if (res.skillType === 1) {
    a6();
  }
  a7();
  if (id !== VALUE_50000 && ac) {
    a5(a3("提升条件"), LABELS2.WHITE);
    let studyLevel = record.studyLevel || 0;
    if (studyLevel > 0) {
      a5(
        "    " + ft(a3("人物等级需求"), [studyLevel]),
        a1.charLevel < studyLevel ? LABELS2.RED : LABELS2.GREEN,
      );
    }
    let zhenqi = record.zhenqi || 0;
    a5("    " + a3("真气需求") + ":" + zhenqi, a1.gqNow < zhenqi ? LABELS2.RED : LABELS2.GREEN);
    let copper = record.copper || 0;
    a5("    " + a3("铜钱需求") + ":" + copper, a1.copper < copper ? LABELS2.RED : LABELS2.GREEN);
  }
  if (id !== VALUE_50000 && res.useway === 1 && ac) {
    a5(a3("可在武功查看面板中提升"), LABELS2.WHITE);
  } else {
    if (res.useway === 2) {
      if (ac) {
        a5(a3("可在武功查看面板中提升"), LABELS2.WHITE);
      }
      a5(a3("心法技能，无需使用默认生效"), LABELS2.WHITE);
    }
  }
  if (record.mount) {
    Kt(record, a5);
  }
  return record2;
}
function Kt(record, a1) {
  let mount = record.mount,
    a3 = [
      "为主人增加生命",
      "为主人增加内力",
      "为主人增加体力",
      "为主人增加攻击",
      "为主人增加防御",
      "为主人增加暴击",
      "为主人增加闪避",
      "为主人增加攻击速度",
      "为主人增加移动速度",
    ].map((item) => LABELS[item]),
    a4 = (now) => {
      if (now !== "") {
        now.split(",").forEach((item, index) => {
          if (item !== "0") {
            a1((a3[index] === undefined ? "undefined" : a3[index]) + "：" + item, LABELS2.WHITE);
          }
        });
      }
    };
  if (mount.lv > 0) {
    a1(LABELS["等级"] + "：" + mount.lv + LABELS["级"], LABELS2.WHITE);
  }
  a4(mount.now || "");
  if (mount.nextZhenqi > 0) {
    a1("\x20\x20", LABELS2.GREEN);
    a1(
      "" +
        LABELS["下一级需要铜币："] +
        mount.nextCopper +
        "   " +
        LABELS["真气："] +
        mount.nextZhenqi +
        LABELS["点。"],
      LABELS2.WHITE,
    );
    a1("【" + record.res.name + "】", FFE21D);
    a1(LABELS["等级"] + "：" + (mount.lv + 1) + LABELS["级"], LABELS2.WHITE);
    a4(mount.next || "");
  }
}
var VALUE_18 = 18;
var slip = 18;
var VALUE_122 = 12;
var VALUE_15 = 15;
var VALUE_500 = 500;
var VALUE_332 = 33;
var VALUE_250 = 250;
var VALUE_8 = 8;
var VALUE_300 = 300;
var VALUE_82 = 8;
var mt = false;
var set3 = new Set();
function vt(panel) {
  for (let a1 of set3) {
    a1(panel);
  }
}
function Jt(clientHeight, scrollHeight) {
  let range = Math.max(0, Math.ceil(scrollHeight) - Math.floor(clientHeight));
  if (range <= 0 || clientHeight <= 0) {
    return { range: 0, slip: slip, travel: 0 };
  }
  let a3 = clientHeight - slip - 2 * VALUE_18,
    slip2 = Math.max(
      getTouch() ? max : VALUE_122,
      Math.min(clientHeight - 2 * VALUE_18, (clientHeight / scrollHeight) * a3),
    );
  return { range: range, slip: slip2, travel: Math.max(0, clientHeight - slip2 - 2 * VALUE_18) };
}
function buildY(style) {
  let propertyValue = style.getPropertyValue("overflow-y") || "",
    propertyValue2 = style.getPropertyValue("overflow") || "",
    text = (propertyValue || propertyValue2.split(/\s+/).pop() || "").trim();
  return text === "auto" || text === "scroll" || text === "overlay";
}
function Qt(selectorText) {
  let selectorTexts = [],
    a2 = 0,
    a3 = 0;
  for (let index = 0; index < selectorText.length; index++) {
    let a5 = selectorText[index];
    if (a5 === "(" || a5 === "[") {
      a2++;
    } else {
      if (a5 === ")" || a5 === "]") {
        a2--;
      } else {
        if (a5 === "," && a2 === 0) {
          selectorTexts.push(selectorText.slice(a3, index));
          a3 = index + 1;
        }
      }
    }
  }
  selectorTexts.push(selectorText.slice(a3));
  return selectorTexts.map((selectorText) => selectorText.trim()).filter(Boolean);
}
function z(cssRules, set) {
  for (let cssRule of cssRules) {
    if (cssRule.selectorText && cssRule.style && buildY(cssRule.style)) {
      for (let a3 of Qt(cssRule.selectorText)) {
        if (!a3.includes("::")) {
          set.add(a3.trim());
        }
      }
    }
    if (cssRule.cssRules) {
      z(cssRule.cssRules, set);
    }
  }
  return set;
}
var TrackView = class {
  constructor(host) {
    this.host = host;
    this.range = 0;
    this.travel = 0;
    this.holdTimer = 0;
    this.repeatTimer = 0;
    this.key = "";
    this.slipTop = "";
    let ownerDocument = host.ownerDocument,
      element = ownerDocument.createElement("div");
    element.className = "vsb vsb-auto hidden";
    let element2 = ownerDocument.createElement("div");
    element2.className = "vsb-track";
    this.up = this.button(ownerDocument, "vsb-up", "Cuộn lên", -1);
    this.down = this.button(ownerDocument, "vsb-down", "Cuộn xuống", 1);
    this.slip = ownerDocument.createElement("div");
    this.slip.className = "vsb-slip";
    element.append(element2, this.up, this.down, this.slip);
    this.node = element;
    element2.addEventListener("pointerdown", (event) => event.preventDefault());
    this.slip.addEventListener("pointerdown", (event) => this.startDrag(event));
    this.swipe = null;
    this.onScroll = () => this.place();
    this.onDown = (event) => this.startSwipe(event);
    host.addEventListener("pointerdown", this.onDown);
    this.onWheel = (event) => {
      if (this.range <= 0 || event.ctrlKey) {
        return;
      }
      let scrollTop = host.scrollTop;
      this.scrollBy((event.deltaY > 0 ? 1 : -1) * VALUE_20);
      if (host.scrollTop !== scrollTop) {
        event.preventDefault();
      }
    };
    host.addEventListener("scroll", this.onScroll, { passive: true });
    host.addEventListener("wheel", this.onWheel, { passive: false });
  }
  button(a0, className, a2, a3) {
    let button = a0.createElement("button");
    button.type = "button";
    button.className = className;
    button.tabIndex = -1;
    button.setAttribute("aria-label", a2);
    let a5 = () => this.stopHold();
    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      event.stopPropagation();
      this.scrollBy(a3 * VALUE_102);
      this.stopHold();
      this.holdTimer = setTimeout(() => {
        this.repeatTimer = setInterval(() => this.scrollBy(a3 * VALUE_102), VALUE_332);
      }, VALUE_500);
    });
    button.addEventListener("pointerup", a5);
    button.addEventListener("pointerleave", a5);
    button.addEventListener("pointercancel", a5);
    return button;
  }
  stopHold() {
    clearTimeout(this.holdTimer);
    clearInterval(this.repeatTimer);
    this.holdTimer = 0;
    this.repeatTimer = 0;
  }
  scrollBy(a0) {
    this.host.scrollTop = Math.max(0, Math.min(this.range, this.host.scrollTop + a0));
    this.place();
  }
  startDrag(event) {
    if (this.range <= 0 || this.travel <= 0) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    this.slip.classList.add("is-down");
    let ownerDocument = this.host.ownerDocument,
      clientY = event.clientY || 0,
      scrollTop = this.host.scrollTop,
      rect = this.node.getBoundingClientRect(),
      a5 = rect.height > 0 && this.node.offsetHeight > 0 ? rect.height / this.node.offsetHeight : 1,
      a6 = (event) => {
        let a9 = ((event.clientY || 0) - clientY) / a5;
        this.host.scrollTop = scrollTop + (a9 / this.travel) * this.range;
        this.place();
      },
      buildDown = () => {
        ownerDocument.removeEventListener("pointermove", a6);
        ownerDocument.removeEventListener("pointerup", buildDown);
        ownerDocument.removeEventListener("pointercancel", buildDown);
        this.slip.classList.remove("is-down");
      };
    ownerDocument.addEventListener("pointermove", a6);
    ownerDocument.addEventListener("pointerup", buildDown);
    ownerDocument.addEventListener("pointercancel", buildDown);
  }
  startSwipe(event) {
    let host = this.host;
    if (
      mt ||
      event.pointerType === "mouse" ||
      (event.button || 0) > 0 ||
      this.range <= 0 ||
      this.swipe ||
      (host.classList && host.classList.contains("vl-swipe"))
    ) {
      return;
    }
    let ancestor =
      event.target && typeof event.target.closest == "function"
        ? event.target.closest(".vl-swipe")
        : null;
    if (
      ancestor &&
      ancestor !== host &&
      host.contains(ancestor) &&
      ancestor.style.touchAction === "none"
    ) {
      return;
    }
    let ownerDocument = host.ownerDocument,
      rect = host.getBoundingClientRect(),
      a5 = rect.height > 0 && host.offsetHeight > 0 ? rect.height / host.offsetHeight : 1,
      swipe = {
        id: event.pointerId,
        y0: event.clientY || 0,
        top0: host.scrollTop,
        k: a5,
        moved: false,
        last: host.scrollTop,
        x: event.clientX || 0,
        y: event.clientY || 0,
      };
    this.swipe = swipe;
    let a7 = (x, y) => {
        if (Math.abs(host.scrollTop - swipe.last) > 1) {
          mt = true;
          return false;
        }
        swipe.x = x;
        swipe.y = y;
        let ai = (y - swipe.y0) / swipe.k;
        if (!(!swipe.moved && Math.abs(ai) < VALUE_82)) {
          swipe.moved = true;
          host.scrollTop = Math.max(0, Math.min(this.range, swipe.top0 - ai));
          swipe.last = host.scrollTop;
          this.place();
        }
        return true;
      },
      a8 = (event) => {
        event.stopPropagation();
        event.preventDefault();
      },
      a9 = () => {
        ownerDocument.removeEventListener("pointermove", aa);
        ownerDocument.removeEventListener("pointerup", af);
        ownerDocument.removeEventListener("pointercancel", af);
        ownerDocument.removeEventListener("touchmove", ac);
        ownerDocument.removeEventListener("touchend", ad);
        ownerDocument.removeEventListener("touchcancel", ad);
        this.swipe = null;
        if (swipe.moved) {
          host.addEventListener("click", a8, true);
          setTimeout(() => host.removeEventListener("click", a8, true), 400);
        }
      },
      aa = (event) => {
        if (
          event.pointerId === swipe.id &&
          (event.defaultPrevented || !a7(event.clientX || 0, event.clientY || 0))
        ) {
          a9();
        }
      },
      ab = (touches) => {
        let touch = null,
          distance = 1 / 0;
        for (let index = 0; touches && index < touches.length; index++) {
          let touch2 = touches[index],
            distance2 = Math.hypot(
              (touch2.clientX || 0) - swipe.x,
              (touch2.clientY || 0) - swipe.y,
            );
          if (distance2 < distance) {
            distance = distance2;
            touch = touch2;
          }
        }
        return touch;
      },
      ac = (ag) => {
        let event = ab(ag.touches);
        if (!event || !a7(event.clientX || 0, event.clientY || 0)) {
          a9();
        }
      },
      ad = (ag) => {
        if (!ag.touches || ag.touches.length === 0 || !ab(ag.touches)) {
          a9();
        }
      },
      af = (event) => {
        if (event.pointerId === swipe.id) {
          if (event.type === "pointercancel") {
            ownerDocument.removeEventListener("pointermove", aa);
            ownerDocument.removeEventListener("pointerup", af);
            ownerDocument.removeEventListener("pointercancel", af);
            ownerDocument.addEventListener("touchmove", ac);
            ownerDocument.addEventListener("touchend", ad);
            ownerDocument.addEventListener("touchcancel", ad);
            return;
          }
          a9();
        }
      };
    ownerDocument.addEventListener("pointermove", aa);
    ownerDocument.addEventListener("pointerup", af);
    ownerDocument.addEventListener("pointercancel", af);
  }
  measure() {
    let host = this.host;
    if (!host.isConnected) {
      return false;
    }
    let parentNode = host.parentNode,
      a2 =
        host.offsetParent !== null && host.clientHeight > 2 * VALUE_18
          ? Jt(host.clientHeight, host.scrollHeight)
          : { range: 0, slip: slip, travel: 0 };
    this.range = a2.range;
    this.travel = a2.travel;
    if (a2.range <= 0 || !parentNode) {
      this.show(false);
      return true;
    }
    if (this.node.parentNode !== parentNode || this.node.previousSibling !== host) {
      parentNode.insertBefore(this.node, host.nextSibling);
    }
    let computedStyle = getComputedStyle(host),
      float = parseFloat(computedStyle.borderRightWidth) || 0,
      a5 = host.offsetWidth - host.clientLeft - host.clientWidth - float,
      a6 = host.offsetLeft + host.clientLeft + host.clientWidth + Math.round((a5 - VALUE_15) / 2),
      a7 = host.offsetTop + host.clientTop,
      zIndex = computedStyle.zIndex !== "auto" ? computedStyle.zIndex : "",
      key = a6 + "," + a7 + "," + host.clientHeight + "," + a2.slip + "," + zIndex;
    if (key !== this.key) {
      this.key = key;
      let style = this.node.style;
      style.left = a6 + "px";
      style.top = a7 + "px";
      style.height = host.clientHeight + "px";
      style.zIndex = zIndex;
      this.slip.style.height = a2.slip + "px";
    }
    this.show(true);
    this.place();
    return true;
  }
  show(a0) {
    if (this.node.classList.contains("hidden") === a0) {
      this.node.classList.toggle("hidden", !a0);
    }
  }
  place() {
    let a0 = this.range > 0 ? Math.min(1, this.host.scrollTop / this.range) : 0,
      a1 = VALUE_18 + Math.round(this.travel * a0) + "px";
    if (a1 !== this.slipTop) {
      this.slipTop = a1;
      this.slip.style.top = a1;
    }
  }
  destroy() {
    this.stopHold();
    this.host.removeEventListener("scroll", this.onScroll);
    this.host.removeEventListener("wheel", this.onWheel);
    this.host.removeEventListener("pointerdown", this.onDown);
    this.node.remove();
  }
};
export {
  LABELS,
  MODE_2,
  PACKET,
  PACKET2,
  ResTable,
  Te,
  TrackView,
  VALUE_0,
  VALUE_1,
  VALUE_10,
  VALUE_12,
  VALUE_13,
  VALUE_14,
  VALUE_160,
  VALUE_2,
  VALUE_22,
  VALUE_250,
  VALUE_3,
  VALUE_300,
  VALUE_32,
  VALUE_33,
  VALUE_8,
  buildY,
  q,
  set3,
  vt,
  z,
};
