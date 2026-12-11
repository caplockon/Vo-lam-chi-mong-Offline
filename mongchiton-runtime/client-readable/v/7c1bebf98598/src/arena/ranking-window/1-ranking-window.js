import { b as getSrc } from "../../character/achievement-art.js";
import "../../items/bag-window.js";
import "../ranking-equipment.js";
import {
  a as PACKET,
  e as scope2,
  j as VALUE_65535,
  n as readRecord,
  o as readRecord2,
  p as readRecord3,
  q as readRecord4,
  r as readRecord5,
  s as readRecord6,
  t as readRecord7,
  u as writeRecord,
} from "../../character/titles.js";
import "../../ui-kit/text-fit.js";
import "../../items/item-descriptions.js";
import "../../ui-kit/item-icon.js";
import "../../ui-kit/title-tooltip.js";
import "../../ui-kit/art-loader.js";
import "../../ui-kit/window-placement.js";
import { B as al, s as LABELS6, t as getSrc2 } from "../../ui-kit/art-cache.js";
var LABELS = Object.freeze({
  left: "ui.ranklist.ui",
  list: "ui.ranklist.player.ui",
  ride: "ui.ranklist.ride.ui",
  total: "ui.rankinglist.total.bg",
  rideValue: "ui.ride.value.title",
  dream: "ui.ride.dreamBar.bg",
});
var LABELS2 = Object.freeze({
  small: "smallButton",
  second: "secondButton",
  tab: "tabBarButton",
  list: "list",
  prev: "previousButton",
  next: "nextButton",
  input: "inputBg",
  tip: "backGroud",
});
function qt(button, ap) {
  return al(button, LABELS2[ap]);
}
var NUMBERS = Object.freeze({
  4: 15,
  6: 1,
  7: 2,
  9: 3,
  11: 4,
  13: 5,
  15: 7,
  17: 8,
  18: 9,
  20: 10,
  22: 11,
  24: 12,
});
var NUMBERS2 = Object.freeze({ 30: 6, 60: 990702, 27: 37, 28: 38 });
function ht(type) {
  let ap = NUMBERS[type];
  return ap
    ? getSrc2(LABELS6.SCENE, "ui.paihang.ph" + ap)
    : NUMBERS2[type]
      ? getSrc(NUMBERS2[type])
      : "";
}
var LABELS3 = Object.freeze({
  4: "Vang Danh",
  6: "Cao Thủ",
  7: "Hào Phú",
  9: "Thần Thú",
  11: "Sát Thần",
  13: "Hiệp Sĩ",
  15: "Tôn Sư",
  17: "Kinh Mạch",
  18: "Tài Hoa",
  20: "Sát Thủ",
  22: "Bá Vương",
  24: "Vương Giả",
  30: "Ma Đầu",
  60: "Thích Khách",
  27: "Top Nạp",
  28: "Top Tiêu",
});
function ot(type) {
  return LABELS3[type] ? "Lọt Top 20 nhận danh hiệu " + LABELS3[type] : "";
}
var LABELS4 = Object.freeze({
  查看: "Xem tin",
  私聊: "Mật",
  加友: "Thêm bạn",
  帮邀: "Mời",
  看摊: "Xem hàng",
  送花: "Tặng hoa",
  成就对比: "Thành tựu",
  查看战斗力: "Xem lực chiến",
  排行榜: "Xếp hạng",
  排名: "Hạng",
  搜: "Tìm",
  "RankingListPanel#0": "(06:00 mỗi ngày cập nhật bảng xếp hạng)",
  "RankingListPanel#支持模糊搜索": "Hỗ trợ tìm kiếm",
  "RankingListPanel#江湖榜": "Giang hồ",
  "RankingListPanel#同级榜": "Cùng cấp",
  "RankingListPanel#统计": "Tổng",
  "PlayerRankingListCanvas#姓名": "Tên",
  "PlayerRankingListCanvas#等级": "Cấp",
  "PlayerRankingListCanvas#您的当前排名": "Hạng hiện tại",
  "PlayerRankingListCanvas#首页": "Đầu",
  "PlayerRankingListCanvas#尾页": "Cuối",
  "PlayerRankingListCanvas#玩家不在线": "Không trên mạng",
  "PlayerRankingListCanvas#崇拜鄙视次数": "Thích:                                     G",
  "PlayerRankingListCanvas#崇拜一下": "Thích",
  "PlayerRankingListCanvas#鄙视一下": "Ghét",
  每日凌晨6点更新排行数据: "(Sáng 6h mỗi ngày cập nhật bảng xếp hạng)",
  "跨服服务器中，禁用此功能": "Không dùng chức năng này trong server liên server",
  江湖榜: "Giang Hồ",
  同级榜: "Cùng cấp",
  支持模糊搜索: "Hỗ trợ tìm",
  "RankingListPanel#同类榜": "Cùng loại",
  "Rank_RankMediator#坐骑主人": "Chủ nhân thú cưỡi",
  "Rank_RankMediator#请您先骑乘坐骑方可查看排行榜":
    "<font color='$0'>Cưỡi ngựa mới có thể xem xếp hạng</font>",
  "InstanceTimeRankingPanel#xml赋值副本排行榜名称韩3":
    '<list><node label="Đua tốc liên trảm" id="1"/><node label="Đua tốc Thiên Quan" id="2"/></list>',
  "Rank_FBRankMediator#暂无数据": "Hiện chưa có dữ liệu này!",
  "Rank_FBRankMediator#暂时没有包含该关键字的角色名上榜":
    "Hiện chưa bao gồm từ khóa này trên danh sách tên nhân vật",
  "Rank_MsgReceivedProxy#分": " phút ",
  "Rank_MsgReceivedProxy#秒": " giây",
  神圣战斗力: "Lực chiến thần thánh",
  "您的当前排名：": "Hạng hiện tại: ",
  未上榜: "Chưa có",
  "RankingListTotalCanvas#全部排行榜名称":
    "Đẳng cấp\nTài phú\nThú cưỡi\nLiên trảm\nĐánh BOSS\nCảnh giới\nKinh mạch\nThành tựu\nÁm khí",
  "RankingListTotalCanvas#全部排行榜名称2":
    "Liên Trảm\nThiên Quan\nDoanh Trại\nThành Chiến\nLực Chiến\nTop Nạp\nTop Tiêu",
  "RankingListTotalCanvas#江湖榜": "Xếp hạng",
  "RankingListTotalCanvas#同级榜": "Đồng cấp",
  "RankingListTotalCanvas#名次": "Hạng $0\n",
  "RideRankingListCanvas#名称悟性": "Tên: 　　　　　　　Ngộ tính: ",
  "RideRankingListCanvas#攻击潜力": "Công",
  "RideRankingListCanvas#防御潜力": "Thủ",
  "RideRankingListCanvas#轻身潜力": "Thân",
  "RideRankingListCanvas#健体潜力": "Sức",
  "Rank_RankMediator#暂无数据": "Tạm chưa có dữ liệu",
  "Rank_RankMediator#暂时没有包含该关键字的角色名上榜":
    "Tạm chưa bao gồm từ khóa trên danh sách tên nhân vật",
  "RankingListPanel#请输入搜索内容": "Nhập nội dung!",
  战斗力排行榜: "Xếp hạng lực chiến",
  等级排行榜: "Đẳng cấp",
  财富排行榜: "Tài phú",
  坐骑身价榜: "Thú cưỡi",
  连斩次数榜: "Liên trảm",
  BOSS击杀榜: "Đánh BOSS",
  武功境界榜: "Cảnh giới",
  经脉进度榜: "Kinh mạch",
  成就进度榜: "Thành tựu",
  暗器修炼榜: "Ám Khí",
  城战排行榜: "Thành chiến",
  论剑声望榜: "Luận Kiếm",
  查看排行榜信息: "Xem xếp hạng",
});
var VALUE_4 = 4;
function Gt(row, type, id, ar, instance = false, pickedOnline = true) {
  let id2 = row.id,
    name = String(row.name || ""),
    list = [
      { label: LABELS4["查看"], run: () => ar("look:open", { id: id2, rank: true }) },
      { label: LABELS4["私聊"], run: () => ar("social:whisper", { name: name }) },
      { label: LABELS4["加友"], run: () => ar("social:add-friend", { id: id2, name: name }) },
      { label: LABELS4["帮邀"], run: () => ar("guild:invite-player", { id: id2, name: name }) },
      { label: LABELS4["看摊"], run: () => ar("stall:view", { id: id2 }) },
      { label: LABELS4["送花"], run: () => ar("social:send-flower", { id: id2, name: name }) },
      { label: LABELS4["成就对比"], run: () => ar("achieve:compare", { id: id2, name: name }) },
      { label: LABELS4["查看战斗力"], run: () => ar("power:open", { id: id2, rank: true }) },
    ];
  return pickedOnline
    ? instance
      ? id2 === id
        ? []
        : list.slice(0, list.length - 1)
      : id2 === id && type === VALUE_4
        ? [list[list.length - 1]]
        : list
    : [list[0]];
}
var VALUE_5000 = 5000;
var gapMs = 250;
var gapMs2 = 400;
var gapMs3 = 1100;
var VALUE_1500 = 1500;
var RankingWindow = class {
  constructor(gapMs, now, timer) {
    this.gapMs = gapMs;
    this.now = now;
    this.timer = timer;
    this.nextAt = -1 / 0;
    this.pending = new Map();
    this.armed = false;
  }
  run(ao, ap = "") {
    if (this.now() >= this.nextAt && !this.armed) {
      this.nextAt = this.now() + this.gapMs;
      ao();
      return;
    }
    this.pending.delete(ap);
    this.pending.set(ap, ao);
    this.arm();
  }
  arm() {
    if (!(this.armed || this.pending.size === 0)) {
      this.armed = true;
      this.timer(
        () => {
          this.armed = false;
          let [first, second] = this.pending.entries().next().value;
          this.pending.delete(first);
          this.nextAt = this.now() + this.gapMs;
          second();
          this.arm();
        },
        Math.max(this.nextAt - this.now(), 0),
      );
    }
  }
};
var RankingWindow2 = class d {
  constructor(send, now = () => Date.now(), timer = (ar, as) => setTimeout(ar, as)) {
    this.send = send;
    this.now = now;
    this.timer = timer;
    this.boards = [];
    this.hash = 0;
    this.version = 0;
    this.gm = false;
    this.hour = 6;
    this.catalogAt = -1 / 0;
    this.pages = new Map();
    this.sent = null;
    this.seq = 0;
    this.stats = null;
    this.statsAt = -1 / 0;
    this.awardHash = 0;
    this.awardRows = [];
    this.awardStatus = [];
    this.listGate = new RankingWindow(gapMs, now, timer);
    this.infoGate = new RankingWindow(gapMs2, now, timer);
    this.playerGate = new RankingWindow(gapMs2, now, timer);
    this.voteGate = new RankingWindow(gapMs2, now, timer);
    this.awardGate = new RankingWindow(gapMs3, now, timer);
    this.onCatalog = () => {};
    this.onPage = (ar) => {};
    this.onStats = (ar) => {};
    this.onPlayer = (ar) => {};
    this.onEquip = (ar) => {};
    this.onVote = (ar) => {};
    this.onAward = () => {};
  }
  reset() {
    this.pages.clear();
    this.sent = null;
    this.stats = null;
    this.statsAt = -1 / 0;
    this.catalogAt = -1 / 0;
    this.awardStatus = [];
  }
  board(type) {
    return this.boards.find((board) => board.id === type) || null;
  }
  static key(ao, ap, aq, ar) {
    return ao + "|" + ap + "|" + aq + "|" + ar;
  }
  requestCatalog(ao = false) {
    if (!(!ao && this.now() - this.catalogAt < VALUE_5000)) {
      this.catalogAt = this.now();
      this.infoGate.run(
        () => this.send(PACKET.Catalog, (writer) => writer.u32(this.hash)),
        "catalog",
      );
    }
  }
  handleCatalog(reader) {
    let record = readRecord(reader);
    if (!reader.bad) {
      if (record.boards) {
        this.boards = record.boards;
      }
      this.hash = record.hash;
      this.gm = record.gm;
      this.hour = record.hour;
      this.catalogAt = this.now();
      this.setVersion(record.version);
      this.onCatalog();
    }
  }
  setVersion(version) {
    if (version !== this.version) {
      this.version = version;
      this.pages.clear();
      this.stats = null;
      this.statsAt = -1 / 0;
    }
  }
  want(type, scope, aq, page, search) {
    let key = d.key(type, scope, page, search),
      page2 = this.pages.get(key) || null;
    if (page2 && scope === scope2 && aq !== null && page2.page.level !== aq) {
      this.pages.delete(key);
      page2 = null;
    }
    if (!page2 || this.now() - page2.at >= VALUE_5000) {
      this.listGate.run(() => {
        let page2 = this.pages.get(key),
          id = page2 ? page2.page.version : 0;
        this.seq = (this.seq + 1) & 255;
        let sent = {
          type: type,
          scope: scope,
          page: page,
          search: search,
          seq: this.seq,
          tries: this.sent && this.sent.key === key ? this.sent.tries + 1 : 0,
          key: key,
        };
        this.sent = sent;
        this.send(PACKET.List, (writer) =>
          writeRecord(writer, type, scope, page, sent.seq, id, search),
        );
        this.timer(() => {
          if (this.sent === sent && sent.tries < 2) {
            this.want(type, scope, aq, page, search);
          }
        }, VALUE_1500);
      });
    }
    return page2;
  }
  handleList(reader) {
    let page = readRecord2(reader),
      sent = this.sent;
    if (
      reader.bad ||
      !sent ||
      sent.seq !== page.seq ||
      sent.type !== page.type ||
      sent.scope !== page.scope
    ) {
      return;
    }
    this.sent = null;
    this.setVersion(page.version);
    let ar = d.key(sent.type, sent.scope, sent.page, sent.search),
      page2 = this.pages.get(ar);
    if (page.same) {
      if (!page2) {
        return;
      }
      page2.at = this.now();
    } else {
      page2 = { page: page, search: sent.search, at: this.now() };
      this.pages.set(ar, page2);
    }
    this.onPage(page2);
  }
  requestStats(ao = 0) {
    if (this.stats && this.now() - this.statsAt < VALUE_5000) {
      this.onStats(this.stats);
      return;
    }
    this.infoGate.run(() => {
      let statsAt = this.statsAt;
      this.send(PACKET.Stats);
      this.timer(() => {
        if (this.statsAt === statsAt && ao < 2) {
          this.requestStats(ao + 1);
        }
      }, VALUE_1500);
    }, "stats");
  }
  handleStats(reader) {
    let stats = readRecord3(reader);
    if (!reader.bad) {
      this.stats = stats;
      this.statsAt = this.now();
      this.onStats(stats);
    }
  }
  requestPlayer(id) {
    this.playerGate.run(() => this.send(PACKET.Player, (writer) => writer.i32(id)), "player");
  }
  handlePlayer(reader) {
    let record = readRecord4(reader);
    if (!reader.bad) {
      this.onPlayer(record);
    }
  }
  handleEquip(reader) {
    let record = readRecord5(reader);
    if (!reader.bad) {
      this.onEquip(record);
    }
  }
  vote(ao, ap) {
    this.voteGate.run(() => this.send(PACKET.Vote, (writer) => writer.i32(ao).u8(ap)));
  }
  handleVote(reader) {
    let record = readRecord6(reader);
    if (!reader.bad) {
      this.onVote(record);
    }
  }
  requestAward() {
    this.infoGate.run(
      () => this.send(PACKET.AwardInfo, (writer) => writer.u32(this.awardHash)),
      "award",
    );
  }
  claimAward(ao) {
    this.awardGate.run(() => this.send(PACKET.AwardClaim, (writer) => writer.u8(ao)));
  }
  handleAward(reader) {
    let record = readRecord7(reader);
    if (!reader.bad) {
      if (record.rows) {
        this.awardRows = record.rows;
      }
      this.awardHash = record.hash;
      this.awardStatus = record.status;
      this.onAward();
    }
  }
  refreshNow() {
    this.awardGate.run(() => this.send(PACKET.Refresh));
  }
};
function Tt(ao) {
  let ap = Math.max(0, Math.floor(Number(ao) || 0)),
    aq = (ar) => (ar < 10 ? "0" : "") + ar;
  return (
    aq(Math.floor(ap / 60)) +
    LABELS4["Rank_MsgReceivedProxy#分"] +
    aq(ap % 60) +
    LABELS4["Rank_MsgReceivedProxy#秒"]
  );
}
function Rt(ao) {
  let map = new Map();
  for (let aq of String(ao || "").matchAll(/<node\s+label="([^"]*)"\s+id="(\d+)"\s*\/>/g)) {
    map.set(Number(aq[2]), aq[1]);
  }
  return map;
}
function Lt(desc) {
  return String(desc || "").replace(/<[^>]*>/g, "");
}
function getTextContent(name) {
  let ap = String(name);
  return ap.charAt(0) === "[" && ap.indexOf("]") !== -1 ? ap.split("]")[1] : ap;
}
var types = Object.freeze([6, 7, 9, 11, 13, 15, 17, 18, 20, 0]);
var types2 = Object.freeze([1, 2, 3, 24, 4, 27, 28]);
function pt(types, stats) {
  let aq = (all) =>
      all === VALUE_65535
        ? "\x0a"
        : LABELS4["RankingListTotalCanvas#名次"].replace("$0", String(all)),
    text = "",
    text2 = "";
  for (let type of types) {
    if (type === 0) {
      text += "\x0a";
      text2 += "\x0a";
      continue;
    }
    let stat = stats.find((stat) => stat.type === type) || { all: 0, same: 0 };
    text += aq(stat.all);
    text2 += aq(stat.same);
  }
  return [text, text2];
}
var Ct = Object.freeze([
  [4, LABELS4["战斗力排行榜"]],
  [6, LABELS4["等级排行榜"]],
  [7, LABELS4["财富排行榜"]],
  [9, LABELS4["坐骑身价榜"]],
  [11, LABELS4["连斩次数榜"]],
  [13, LABELS4["BOSS击杀榜"]],
  [15, LABELS4["武功境界榜"]],
  [17, LABELS4["经脉进度榜"]],
  [18, LABELS4["成就进度榜"]],
  [20, LABELS4["暗器修炼榜"]],
  [24, LABELS4["城战排行榜"]],
  [22, LABELS4["论剑声望榜"]],
  [1, "Liên Trảm"],
  [3, "Doanh Trại"],
  [2, "Thiên quan"],
  [27, "Top Nạp"],
  [28, "Top Tiêu"],
]);
var p = (() => {
  let leftColW = Math.floor(96.96),
    rightColX = leftColW + 8,
    rightColInnerW = 412 - rightColX,
    ar = rightColInnerW - 1 - 71 - 12;
  return {
    top: 50,
    leftColW: leftColW,
    rightColX: rightColX,
    rightColInnerW: rightColInnerW,
    viewH: 218,
    rowH: 28,
    cellW: ar / 6,
    fullW: rightColInnerW - 1 - 12,
  };
})();
var textContent =
  "Phần thưởng sẽ được gửi qua thư khi chốt bảng lúc 06:00 mỗi ngày, không cần bấm nhận.";
var viewH = 34;
var At = Rt(LABELS4["InstanceTimeRankingPanel#xml赋值副本排行榜名称韩3"]);
var Bt = Lt(LABELS4["Rank_RankMediator#请您先骑乘坐骑方可查看排行榜"]);
var textContent2 = LABELS4["未上榜"];
var Mt = LABELS4["Rank_RankMediator#暂无数据"];
var Pt = LABELS4["Rank_RankMediator#暂时没有包含该关键字的角色名上榜"];
var _t = LABELS4["Rank_FBRankMediator#暂无数据"];
var Et = LABELS4["Rank_FBRankMediator#暂时没有包含该关键字的角色名上榜"];
var Nt = LABELS4["RankingListPanel#请输入搜索内容"];
var textContent3 = LABELS4["PlayerRankingListCanvas#玩家不在线"];
var v = (ao) => LABELS4["PlayerRankingListCanvas#" + ao];
var y = (ao) => LABELS4["RideRankingListCanvas#" + ao];
function h(ao, item, top, ar, viewH) {
  ao.style.left = item + "px";
  ao.style.top = top + "px";
  if (ar !== undefined) {
    ao.style.width = ar + "px";
  }
  if (viewH !== undefined) {
    ao.style.height = viewH + "px";
  }
  return ao;
}
export {
  At,
  Bt,
  Ct,
  Et,
  Gt,
  LABELS4,
  Lt,
  Mt,
  Nt,
  Pt,
  RankingWindow2,
  Tt,
  VALUE_5000,
  _t,
  getTextContent,
  h,
  ht,
  ot,
  p,
  pt,
  qt,
  textContent,
  textContent2,
  textContent3,
  types,
  types2,
  v,
  viewH,
  y,
};
