import "../achievement-art.js";
import "../../core/feature-registry.js";
import "../../social/team-window-frame.js";
import "../../rendering/avatar-figure.js";
import "../../ui-kit/title-tooltip.js";
import "../../core/core-packets.js";
import "../../ui-kit/art-loader.js";
import "../../ui-kit/touch-mode.js";
import "../../ui-kit/window-placement.js";
import "../../ui-kit/art-cache.js";
var PACKET = Object.freeze({
  Catalog: 570,
  Info: 571,
  UseTitle: 572,
  Claim: 573,
  Search: 574,
  Compare: 575,
  TitleList: 576,
  TitleToggle: 577,
  TitleToggleAll: 578,
});
var PACKET2 = Object.freeze({
  Catalog: 580,
  Info: 581,
  Done: 582,
  Claim: 583,
  Search: 584,
  Compare: 585,
  TitleList: 586,
  HeadTitles: 587,
});
var VALUE_1 = 1;
var VALUE_2 = 2;
var VALUE_12 = 1;
var VALUE_22 = 2;
var VALUE_13 = 1;
function readRecord(reader) {
  let hash = reader.u32(),
    R = reader.u8(),
    record = {
      hash: hash,
      same: (R & VALUE_1) !== 0,
      last: (R & VALUE_2) !== 0,
      achieves: [],
      titles: [],
    };
  if (record.same) {
    return record;
  }
  for (let a0 = reader.u16(); a0 > 0 && !reader.bad; a0--) {
    record.achieves.push({
      id: reader.i32(),
      kind: reader.u8(),
      count: reader.i32(),
      point: reader.i32(),
      ico: reader.i32(),
      goodId: reader.i32(),
      name: reader.str(),
      title: reader.str(),
      desc: reader.str(),
      note: reader.str(),
      goodName: reader.str(),
    });
  }
  for (let a1 = reader.u16(); a1 > 0 && !reader.bad; a1--) {
    record.titles.push({
      id: reader.i32(),
      name: reader.str(),
      valid: reader.i32(),
      atk: reader.i32(),
      def: reader.i32(),
      crit: reader.i32(),
      eva: reader.i32(),
      moveSpeed: reader.i32(),
      atkSpeed: reader.i32(),
    });
  }
  return record;
}
function readRecord2(reader) {
  let record = {
    points: reader.i32(),
    max: reader.i32(),
    title: reader.i32(),
    owed: reader.f64(),
    done: new Map(),
    prog: new Map(),
  };
  for (let R = reader.u16(); R > 0 && !reader.bad; R--) {
    let T = reader.i32();
    record.done.set(T, (reader.u8() & VALUE_12) !== 0);
  }
  for (let a0 = reader.u16(); a0 > 0 && !reader.bad; a0--) {
    let a1 = reader.i32();
    record.prog.set(a1, reader.f64());
  }
  return record;
}
function readRecord3(reader) {
  let id = reader.i32(),
    R = reader.u8();
  return {
    id: id,
    pending: (R & VALUE_12) !== 0,
    mailed: (R & VALUE_22) !== 0,
    points: reader.i32(),
  };
}
function readRecord4(reader) {
  return { id: reader.i32(), ok: reader.u8() === 1 };
}
function readRecord5(reader) {
  let record = { page: reader.u16(), rows: [] };
  for (let R = reader.u8(); R > 0 && !reader.bad; R--) {
    record.rows.push({
      id: reader.i32(),
      name: reader.str(),
      level: reader.u16(),
      party: reader.u8(),
    });
  }
  return record;
}
function readRecord6(reader) {
  let record = {
    id: reader.i32(),
    name: reader.str(),
    points: reader.i32(),
    done: new Set(),
    prog: new Map(),
  };
  for (let R = reader.u16(); R > 0 && !reader.bad; R--) {
    record.done.add(reader.i32());
  }
  for (let T = reader.u16(); T > 0 && !reader.bad; T--) {
    let a0 = reader.i32();
    record.prog.set(a0, reader.f64());
  }
  return record;
}
function readRecord7(reader) {
  let record = { showAll: reader.u8() === 1, rows: [] };
  for (let R = reader.u16(); R > 0 && !reader.bad; R--) {
    record.rows.push({
      id: reader.i32(),
      owned: reader.u8() === VALUE_13,
      show: reader.u8() === 1,
      days: reader.i32(),
    });
  }
  return record;
}
function readRecord8(reader) {
  let list = [];
  for (let R = reader.u16(); R > 0 && !reader.bad; R--) {
    let record = { id: reader.u32(), achieve: reader.i32(), text: reader.str(), titles: [] };
    for (let a0 = reader.u8(); a0 > 0 && !reader.bad; a0--) {
      record.titles.push(reader.i32());
    }
    list.push(record);
  }
  return list;
}
var VLCM_ACHIEVE_CATALOG_V1 = "vlcm.achieve.catalog.v1";
var VALUE_1200 = 1200;
var VALUE_5000 = 5000;
var VALUE_400 = 400;
var VALUE_12002 = 1200;
var tt = Object.freeze([
  { id: 0, name: "Chăm Chỉ" },
  { id: 1, name: "Kinh Nghiệm" },
  { id: 2, name: "Cao Thủ" },
  { id: 3, name: "Thần Binh" },
  { id: 4, name: "Chiến Công" },
]);
function Yt() {
  try {
    let item = globalThis.localStorage
        ? globalThis.localStorage.getItem(VLCM_ACHIEVE_CATALOG_V1)
        : null,
      parsed = item ? JSON.parse(item) : null;
    if (
      parsed &&
      typeof parsed.hash == "number" &&
      Array.isArray(parsed.achieves) &&
      Array.isArray(parsed.titles)
    ) {
      return parsed;
    }
  } catch {}
  return null;
}
function Wt(O) {
  try {
    if (globalThis.localStorage) {
      globalThis.localStorage.setItem(VLCM_ACHIEVE_CATALOG_V1, JSON.stringify(O));
    }
  } catch {}
}
var F = class {
  constructor(send, now = () => Date.now()) {
    this.send = send;
    this.now = now;
    this.achieves = new Map();
    this.byKind = [];
    this.titles = new Map();
    this.titleList = [];
    this.hash = 0;
    this.catalogReady = false;
    this.pendingParts = null;
    this.catalogAskedAt = -1 / 0;
    this.infoReady = false;
    this.points = 0;
    this.maxPoints = 0;
    this.title = 0;
    this.owed = 0;
    this.done = new Map();
    this.mailed = new Set();
    this.prog = new Map();
    this.infoAskedAt = -1 / 0;
    this.showAll = true;
    this.owned = new Map();
    this.titlesReady = false;
    this.titlesAskedAt = -1 / 0;
    this.searchAskedAt = -1 / 0;
    this.heads = new Map();
    this.selfId = 0;
    this.onCatalog = () => {};
    this.onInfo = () => {};
    this.onDone = () => {};
    this.onClaim = () => {};
    this.onTitles = () => {};
    this.onSelfHead = () => {};
    this.onSearch = () => {};
    this.onCompare = () => {};
    let R = Yt();
    if (R) {
      this.setCatalog(R.hash, R.achieves, R.titles, false);
      this.catalogReady = false;
    }
  }
  reset() {
    this.infoReady = false;
    this.points = this.title = this.owed = 0;
    this.done.clear();
    this.mailed.clear();
    this.prog.clear();
    this.owned.clear();
    this.titlesReady = false;
    this.showAll = true;
    this.heads.clear();
    this.catalogReady = false;
    this.pendingParts = null;
    this.catalogAskedAt = this.infoAskedAt = this.titlesAskedAt = this.searchAskedAt = -1 / 0;
  }
  setCatalog(hash, achieves, titles, T) {
    this.hash = hash;
    this.achieves.clear();
    this.byKind = [];
    for (let achieve of achieves) {
      this.achieves.set(achieve.id, achieve);
      (this.byKind[achieve.kind] = this.byKind[achieve.kind] || []).push(achieve);
    }
    for (let a1 of this.byKind) {
      if (a1) {
        a1.sort((left, right) => left.id - right.id);
      }
    }
    this.titles.clear();
    this.titleList = titles.slice().sort((left, right) => left.id - right.id);
    for (let title of this.titleList) {
      this.titles.set(title.id, title);
    }
    this.catalogReady = true;
    if (T) {
      Wt({ hash: hash, achieves: achieves, titles: titles });
    }
  }
  askCatalog() {
    if (this.catalogReady) {
      return true;
    }
    let now = this.now();
    if (now - this.catalogAskedAt >= VALUE_5000) {
      this.catalogAskedAt = now;
      this.pendingParts = null;
      let hash = this.hash;
      this.send(PACKET.Catalog, (writer) => writer.u32(hash));
    }
    return false;
  }
  handleCatalog(reader) {
    let record = readRecord(reader);
    if (!reader.bad) {
      if (record.same) {
        this.catalogReady = this.achieves.size > 0;
        if (this.catalogReady) {
          this.onCatalog();
        } else {
          this.hash = 0;
        }
        return;
      }
      if (!this.pendingParts || this.pendingParts.hash !== record.hash) {
        this.pendingParts = { hash: record.hash, achieves: [], titles: [] };
      }
      this.pendingParts.achieves.push(...record.achieves);
      this.pendingParts.titles.push(...record.titles);
      if (record.last) {
        let pendingParts = this.pendingParts;
        this.pendingParts = null;
        this.setCatalog(pendingParts.hash, pendingParts.achieves, pendingParts.titles, true);
        this.onCatalog();
      }
    }
  }
  askInfo(synth) {
    if (this.infoReady && !synth) {
      return;
    }
    let now = this.now();
    if (now - this.infoAskedAt >= VALUE_1200) {
      this.infoAskedAt = now;
      this.send(PACKET.Info);
    }
  }
  handleInfo(reader) {
    let record = readRecord2(reader);
    if (!reader.bad) {
      this.infoReady = true;
      this.points = record.points;
      this.maxPoints = record.max;
      this.title = record.title;
      this.owed = record.owed;
      this.done = record.done;
      this.prog = record.prog;
      this.onInfo();
    }
  }
  handleDone(reader) {
    let record = readRecord3(reader);
    if (!reader.bad) {
      this.points = record.points;
      this.done.set(record.id, record.pending);
      if (record.mailed) {
        this.mailed.add(record.id);
      } else {
        this.mailed.delete(record.id);
      }
      this.prog.delete(record.id);
      this.onDone(record);
    }
  }
  handleClaim(reader) {
    let record = readRecord4(reader);
    if (!reader.bad) {
      if (record.ok && this.done.has(record.id)) {
        this.done.set(record.id, false);
      }
      this.onClaim(record);
    }
  }
  claim(O) {
    this.send(PACKET.Claim, (writer) => writer.i32(O));
  }
  useTitle(picked) {
    this.send(PACKET.UseTitle, (writer) => writer.i32(picked));
  }
  progressOf(item) {
    return this.done.has(item.id) ? item.count : Math.min(this.prog.get(item.id) || 0, item.count);
  }
  ownedAchieveTitles() {
    let achieves = [];
    for (let key of this.done.keys()) {
      let achieve = this.achieves.get(key);
      if (achieve && achieve.title) {
        achieves.push(achieve);
      }
    }
    return achieves.sort((left, right) => left.id - right.id);
  }
  askTitles(O) {
    if (this.titlesReady && !O) {
      return;
    }
    let now = this.now();
    if (now - this.titlesAskedAt >= VALUE_400) {
      this.titlesAskedAt = now;
      this.send(PACKET.TitleList);
    }
  }
  handleTitleList(reader) {
    let record = readRecord7(reader);
    if (!reader.bad) {
      this.showAll = record.showAll;
      this.owned.clear();
      for (let row of record.rows) {
        this.owned.set(row.id, { owned: row.owned, show: row.show, days: row.days });
      }
      this.titlesReady = true;
      this.onTitles();
    }
  }
  toggleTitle(id, Q) {
    this.send(PACKET.TitleToggle, (writer) => writer.i32(id).u8(Q ? 1 : 0));
  }
  toggleAllTitles(O) {
    this.send(PACKET.TitleToggleAll, (writer) => writer.u8(O ? 1 : 0));
  }
  handleHeadTitles(reader) {
    let record = readRecord8(reader);
    if (reader.bad) {
      return;
    }
    let R = false;
    for (let T of record) {
      if (T.achieve === 0 && T.titles.length === 0) {
        this.heads.delete(T.id);
      } else {
        this.heads.set(T.id, { achieve: T.achieve, text: T.text, titles: T.titles });
      }
      if (T.id === this.selfId) {
        R = true;
        this.title = T.achieve;
      }
    }
    if (R) {
      this.onSelfHead();
    }
  }
  search(page, trim) {
    let now = this.now();
    return now - this.searchAskedAt < VALUE_12002
      ? false
      : ((this.searchAskedAt = now),
        this.send(PACKET.Search, (writer) => writer.u16(page).str(trim)),
        true);
  }
  compare(O) {
    let now = this.now();
    return now - this.searchAskedAt < VALUE_12002
      ? false
      : ((this.searchAskedAt = now), this.send(PACKET.Compare, (writer) => writer.i32(O)), true);
  }
  handleSearch(reader) {
    let record = readRecord5(reader);
    if (!reader.bad) {
      this.onSearch(record);
    }
  }
  handleCompare(reader) {
    let record = readRecord6(reader);
    if (!reader.bad) {
      this.onCompare(record);
    }
  }
};
var LABELS = Object.freeze({
  成就与称号: "Thành tựu và danh hiệu",
  启用: "Dùng",
  隐藏: "Ẩn",
  成就比比看: "So sánh",
  天道酬勤: "Chăm Chỉ      ",
  江湖历练: "Kinh Nghiệm",
  强者之路: "Cao Thủ        ",
  神兵神骑: "Thần Binh     ",
  浴血沙场: "Chiến Công   ",
  每页: "Hiện",
  显示: "Hiện",
  "3项": "3",
  "6项": "6",
  "9项": "9",
  "12项": "12",
  所有: "Tất cả",
  已达成: "Đạt",
  未达成: "Chưa đạt",
  刷新: "Mới",
  上一页: "Trước",
  下一页: "Sau",
  领取: "Nhận",
  达成新成就: "Đạt được thành tựu mới",
  启用称号: "Sử dụng",
  个人称号: "Cá nhân",
  普通称号: "Thường",
  专属称号: "Sự kiện",
  称号隐藏: "Ẩn",
  称号显示: "Hiện",
  天: "ngày",
  勾选显示称号: "Hiện danh hiệu",
  "专属称号玩家只能选择显示一个。普通称号类型和专属称号类型玩家可同时显示。":
    "Danh hiệu chuyên dùng chỉ hiển thị 1. Danh hiệu thường và danh hiệu chuyên dùng có thể cùng hiển thị.",
  "AccomplishmentPanel#当前称号": "     Hiện tại: ",
  "AccomplishmentPanel#已获称号": "     Đã nhận: ",
  "AccomplishmentPanel#获得称号个数": "Danh hiệu đã nhận:",
  "AccomplishmentPanel#累计成就点数": "Điểm thành tựu: ",
  "AccomplishmentPanel#每点成就=1点血量": "1 thành tựu=1 điểm SL",
  "AccomplishmentPanel#成就系统已加成血量": "SL được cộng thêm:",
  "AccomplishmentPanel#每点成就=1个礼金": "1 thành tựu=1 tpoint khóa",
  "AccomplishmentPanel#成就系统已奖励礼金": "Tpoint khóa được thưởng",
  "AccomplishmentPanel#成就激活自动获得": "[Tự động nhận]",
  "AccomplishmentListRender#成就目标": "Mục tiêu",
  "AccomplishmentListRender#成就点数": "Thành tựu",
  "AccomplishmentListRender#奖励称号": "Danh hiệu",
  "AccomplishmentListRender#特殊奖励": "Thưởng",
  "AchieveAccomplishmentPanel#成就目标": "Mục tiêu: ",
  "AchieveAccomplishmentPanel#成就点数": "Điểm: ",
  "AchieveAccomplishmentPanel#奖励称号": "Danh hiệu: ",
  "AchieveAccomplishmentPanel#特殊奖励": "Phần thưởng: ",
  "AccomplishmentContrastPanel#比较对象": "So sánh với:",
  "AccomplishmentContrastPanel#更换": "Chọn",
  "AccomplishmentContrastPanel#成就点数": "Điểm t.tựu",
  "AccomplishmentContrastPanel#称号个数": "Danh hiệu",
  "AccomplishmentContrastSearchPlayerPanel#查询玩家": "Xem tin",
  "AccomplishmentContrastSearchPlayerPanel#玩家名": "Tên",
  "AccomplishmentContrastSearchPlayerPanel#查找结果": "Kết quả",
  "AccomplishmentContrastSearchPlayerPanel#名字": "Tên",
  "AccomplishmentContrastSearchPlayerPanel#等级": "Cấp",
  "AccomplishmentContrastSearchPlayerPanel#门派": "Phái",
  "AccomplishmentContrastSearchPlayerPanel#本处支持模糊玩家名搜索": "Hỗ trợ tìm tên người chơi",
  "AccomplishmentContrastSearchPlayerPanel#查看资料": "Thông tin",
  "AccomplishmentContrastSearchPlayerPanel#开始成就比较": "So Sánh",
  "AccomplishmentContrastSearchPlayerPanel#取消": "Hủy",
  "AccomplishmentContrastSearchPlayerPanel#请输入名字": "Hãy nhập tên vào",
  "成就点数：": "Điểm thành tựu: ",
  "加成血量：": "Sinh lực: ",
  "奖励礼金：": "Tpoint khoá",
  "成就状态：": "Trạng thái: ",
  "【已达成】": "(đã đạt)",
  确定: "Đồng ý",
});
function a(O, className = "", textContent = "") {
  let element = document.createElement(O);
  if (className) {
    element.className = className;
  }
  if (textContent !== "") {
    element.textContent = textContent;
  }
  return element;
}
function w(className, Q, R) {
  let T = a("button", className, Q);
  T.type = "button";
  T.addEventListener("click", () => {
    T.blur();
    if (!T.disabled) {
      R();
    }
  });
  return T;
}
export { F, LABELS, PACKET2, a, tt, w };
