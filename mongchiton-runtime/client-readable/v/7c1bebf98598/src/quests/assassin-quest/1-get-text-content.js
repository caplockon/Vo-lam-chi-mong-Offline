import "../quest-tracker-art.js";
import {
  f as VALUE_32,
  g as VALUE_5,
  h as VALUE_6,
  k as VALUE_15,
  l as VALUE_10,
} from "../quest-dialog-text.js";
import { a as LABELS5 } from "../daily-quest-labels.js";
import "../../ui-kit/item-tooltip-bindings.js";
import "../../ui-kit/title-tooltip.js";
import "../../ui-kit/alert-dialog.js";
import "../../ui-kit/window-placement.js";
var LABELS = Object.freeze({
  刺杀: "Thích Khách",
  刺客: "Thích Khách",
  刺杀任务: "Nhiệm cụ Thích Khách",
  刺杀密令: "Thích Khách Mật Lệnh",
  刺杀说明: "Nhiệm vụ Thích Khách",
  刺杀说明描述:
    " 1. Tìm Lục Tiểu Phụng nhận nhiệm vụ Thích Khách.<br>Nhấn vào [Thích Khách Mật Lệnh] xem nhiệm vụ.<br>2. Sau khi nhận, phải hoàn thành nhiệm vụ trong 3 giờ<br>mục tiêu là nhân vật trên mật lệnh.<br>3. Hoàn thành sẽ nhận được phần thưởng phong phú.<br>4. Có thể hủy nhiệm vụ tại giao diện nhiệm vụ.<br>5. Hằng ngày có thể nhận nhiệm vụ Thích Khách 1 lần.<br>Người chơi VIP hằng ngày được nhận 2 lần.<br>6. Thích khách có thể tấn công trong thành.<br>Nếu bị thích khách khác đánh bại có thể phục thù.<br>7. Người chơi bị đánh bại có thể thông qua người hiểu<br>rõ sự tình để tìm  thông tin thích khách đánh bại mình.<br>Có thể nhận nhiều nhất 3 thông tin.<br>8. Phục thù thành công sẽ nhận được phần thưởng.",
  领取任务: "Nhận nhiệm vụ",
  "别说大姐不帮你，要看你敢不敢去！":
    "Đừng nói ta không giúp ngươi, phải xem ngươi có dám đi không!",
  "拿人钱财替人消灾，你帮我杀了...": "Nhận của làm thay người, giúp ta tiêu diệt...",
  "姓名：": "Tên: ",
  "等级：": "Cấp: ",
  "帮派：": "Bang: ",
  "身在线数：": "Đang lên mạng:",
  区: "Khu",
  "身在何处：": "Đang ở đâu:",
  玩家不在线: "Không trên mạng",
  五元宝刷新目标: "5 tpoint tạo mới mục tiêu",
  "玩家消耗5元宝可以刷新刺杀信息。": "Người chơi tốn 5 tpoint để tạo mới thông tin ám sát",
  退出: "Thoát",
  刺杀成功: "Thích Khách thành công",
  "你已成功完成了【刺杀密令】的任务，现在确定要领取刺杀成功的奖励":
    "Đã hoàn thành nhiệm vụ [Thích Khách Mật Lệnh], đồng ý nhận thưởng",
  "碎银子吗？": "Bạc lẻ sao?",
  "碎银子：可以在地下钱庄兑换相应数额的金票": "Bạc lẻ: Có thể đổi vật phẩm tại Tiền Trang Ngầm",
  确定领取: "Nhận",
  复仇成功: "Nhiệm vụ thành công",
  "手刃仇人，复仇成功的玩家，可以在以下道具中任选一样，作为你的奖励。":
    "Phục thù thành công, có thể chọn 1 trong những đạo cụ sau làm phần thưởng.",
  领取: "Nhận",
  "1元宝刷新": "1 tpoint tạo mới",
  "点击后元宝刷新后，将扣除元宝，同时刷新复仇奖励":
    "Nhấp [1 tpoint tạo mới], sẽ trừ 1 tpoint, đồng thời tạo mới phần thưởng phục thù",
  "你顺利完成刺杀任务，奖励不要忘记领取，点击领取！":
    "Đã hoàn thành nhiệm vụ Thích Khách, đừng quên nhận thưởng!",
  "你手刃了仇人，奖励不要忘记领取，点击领取！": "Đã tiêu diệt kẻ thù, đừng quên nhận thưởng!",
  完成刺杀密令任务: "Hoàn thành nhiệm vụ Thích Khách Mật Lệnh",
  任务回复: "Trả nhiệm vụ",
  任务已失败: "Nhiệm vụ thất bại",
  点此放弃: "Nhấp chọn hủy",
  "确定放弃该刺杀任务吗？": "Đồng ý hủy nhiệm vụ Thích Khách?",
  未完成: "Chưa xong",
  可交付: "Có thể trả",
  已超时: "Quá giờ",
  已失败: "Thất bại",
  地下钱庄: "Tiền Trang Ngầm",
  金票: "Vé Tpoint",
  兑换: "Đổi",
  "您的碎银子：": "Bạc lẻ:",
  刺客名字里的一个字: "1 ký tự trong tên thích khách",
  刺客的所在帮派: "Bang phái của thích khách",
  刺客的角色门派: "Môn phái của thích khách",
  刺客的等级: "Cấp thích khách",
  刺客所在的区服: "Server hiện tại của thích khách",
  "兑换的物品有时间期限，请注意尽早使用。": "Vật phẩm đổi có thời hạn, hãy tranh thủ sử dụng.",
  常用类: "Thông dụng",
  每页显示: "Mỗi trang",
  项: "",
  上页: "Trước",
  下页: "Sau",
  "需要碎银子：": "Bạc lẻ cần",
  物品兑换: "Đổi vật phẩm",
  "兑换数量：": "Số lượng đổi：",
  "总共需花费：": "Tổng cộng tốn:",
  您的碎银子不足: "Không đủ Bạc lẻ",
  暂无数据: "Hiện chưa có dữ liệu",
});
var PACKET = Object.freeze({
  Order: 1944,
  Reward: 1945,
  Claim: 1946,
  Avenge: 1947,
  Bank: 1948,
  Exchange: 1949,
  Clue: 1950,
});
var PACKET2 = Object.freeze({
  State: 1962,
  Order: 1963,
  Reward: 1964,
  Bank: 1965,
  Clue: 1966,
  Marks: 1967,
});
var VALUE_7 = 7;
var VALUE_20001 = 20001;
var VALUE_1681 = 1681;
var VALUE_56 = 56;
var VALUE_57 = 57;
var STATUS_0 = 0;
var VALUE_1 = 1;
var VALUE_2 = 2;
var STATUS_3 = 3;
var STATUS_4 = 4;
var VALUE_12 = 1;
var VALUE_22 = 2;
var VALUE_4 = 4;
var VALUE_128 = 128;
function readRecord(reader) {
  let record = {
      status: reader.u8(),
      left: reader.i32(),
      taken: reader.u8(),
      limit: reader.u8(),
      reward: false,
      avenge: false,
      foe: false,
      closed: false,
      foeLeft: 0,
      target: 0,
    },
    an = reader.u8();
  record.reward = (an & VALUE_12) !== 0;
  record.avenge = (an & VALUE_22) !== 0;
  record.foe = (an & VALUE_4) !== 0;
  record.closed = (an & VALUE_128) !== 0;
  record.foeLeft = reader.i32();
  record.target = reader.i32();
  return record;
}
function readRecord2(reader) {
  return {
    name: reader.str(),
    level: reader.u16(),
    guild: reader.str(),
    channel: reader.u8(),
    online: reader.u8() === 1,
    map: reader.str(),
    x: reader.i16(),
    y: reader.i16(),
    scene: reader.i32(),
  };
}
function readRecord3(reader) {
  let record = { kind: reader.u8(), amount: 0, items: [], intro: null };
  if (record.kind === 0) {
    record.amount = reader.i32();
    return record;
  }
  if (record.kind === 3) {
    record.intro = {
      silverItem: reader.i32(),
      silverBase: reader.i32(),
      silverStep: reader.i32(),
      avengeChoices: reader.u8(),
      minLevel: reader.u16(),
      minPower: reader.i32(),
      closedFrom: reader.u8(),
      closedTo: reader.u8(),
      minutes: reader.u16(),
      dailyMax: reader.u8(),
      vipMax: reader.u8(),
      npc: {
        id: reader.i32(),
        name: reader.str(),
        sceneId: reader.i32(),
        sceneName: reader.str(),
        x: reader.i16(),
        y: reader.i16(),
      },
    };
    return record;
  }
  for (let an = reader.u8(); an > 0 && !reader.bad; an--) {
    record.items.push({ id: reader.i32(), item: reader.i32(), count: reader.i32() });
  }
  return record;
}
function readRecord4(reader) {
  let record = { silver: reader.i32(), rows: [], far: false };
  for (let an = reader.u8(); an > 0 && !reader.bad; an--) {
    record.rows.push({ id: reader.i32(), item: reader.i32(), silver: reader.i32() });
  }
  record.far = reader.u8() === 0;
  return record;
}
function readRecord5(reader) {
  let record = { npcId: reader.i32(), clues: [], left: 0 };
  for (let an = reader.u8(); an > 0 && !reader.bad; an--) {
    record.clues.push({ kind: reader.u8(), text: reader.str() });
  }
  record.left = reader.u8();
  return record;
}
function readRecord6(reader) {
  let record = { full: reader.u8() === 1, rows: [] };
  for (let an = reader.u16(); an > 0 && !reader.bad; an--) {
    record.rows.push({ id: reader.u32(), on: reader.u8() === 1 });
  }
  return record;
}
var O = Object.freeze({
  TYPE: LABELS["刺杀"],
  NICK: LABELS["刺客"],
  GROUP: LABELS["刺杀任务"],
  GOAL: LABELS["完成刺杀密令任务"],
  REPLY: LABELS["任务回复"],
  FAILED: LABELS["任务已失败"],
  DROP: LABELS["点此放弃"],
  DROP_ASK: LABELS["确定放弃该刺杀任务吗？"],
  CANCEL: "Hủy nhiệm vụ",
  CANCEL_LINK: "Nhấp chọn hủy nhiệm vụ",
  CANCEL_ASK: [
    "Đồng ý hủy nhiệm vụ Thích Khách?",
    "Hết hóa trang Thích Khách, thu lại 1 Thích Khách Mật Lệnh, lượt nhận trong ngày không được trả lại.",
  ],
});
function k(type) {
  return type === VALUE_7;
}
function ne(status) {
  switch (status) {
    case VALUE_2:
      return { text: "【" + LABELS["可交付"] + "】", tone: "ready" };
    case STATUS_3:
      return { text: "【" + LABELS["已超时"] + "】", tone: "todo" };
    case STATUS_4:
      return { text: "【" + LABELS["已失败"] + "】", tone: "todo" };
    case VALUE_1:
    default:
      return { text: "【" + LABELS["未完成"] + "】", tone: "todo" };
  }
}
function mt(status) {
  return status === STATUS_3 || status === STATUS_4;
}
function xt(al) {
  return al ? "(" + al.taken + "/" + al.limit + ")" : "";
}
function ie(record) {
  return [
    { label: LABELS["姓名："], value: "\x20" + record.name },
    { label: LABELS["等级："], value: "\x20" + record.level },
    { label: LABELS["帮派："], value: "\x20" + record.guild },
    {
      label: LABELS["身在线数："],
      value: record.online ? "\x20" + record.channel + LABELS["区"] + "\x20" : "\x20",
    },
    {
      label: LABELS["身在何处："],
      value:
        "\x20" +
        (record.online
          ? record.map + "\x20\x20" + record.x + ":" + record.y
          : LABELS["玩家不在线"]),
    },
  ];
}
var yt = [
  "",
  LABELS["刺客名字里的一个字"],
  LABELS["刺客的所在帮派"],
  LABELS["刺客的角色门派"],
  LABELS["刺客的等级"],
  LABELS["刺客所在的区服"],
];
function se(kind, text) {
  return (yt[kind] || "") + "：" + text;
}
function getTextContent(amount) {
  return (
    LABELS["你已成功完成了【刺杀密令】的任务，现在确定要领取刺杀成功的奖励"] +
    amount +
    LABELS["碎银子吗？"]
  );
}
function oe() {
  return LABELS["刺杀说明描述"].split(/<br\s*\/?>/i);
}
var ce = "Trong phó bản không thể nhận nhiệm vụ Thích Khách!";
function getTextContent2(row, am) {
  return am && am.name ? am.name : String(row.item);
}
function ae(offer) {
  return offer && offer.item > 0 ? { id: offer.item, bind: true } : null;
}
var le = "Hãy đến gặp Lục Tiểu Phụng để đổi vật phẩm";
var LABELS2 = Object.freeze({
  COND: "Điều kiện nhận",
  PLACE: "Nơi nhận",
  PRIZE: "Phần thưởng",
  GUIDE: "Hướng dẫn",
});
function de(cisha) {
  return !!cisha && cisha.status === STATUS_0 && !cisha.reward && !cisha.avenge;
}
function ue(intro, am) {
  let name = intro.npc && intro.npc.name ? intro.npc.name : "Lục Tiểu Phụng",
    ao = intro.minutes % 60 === 0 ? intro.minutes / 60 + " giờ" : intro.minutes + " phút",
    taken = am ? am.taken : 0,
    limit = am ? am.limit : intro.dailyMax,
    cond = [
      "Cấp từ " + intro.minLevel + ", lực chiến từ " + intro.minPower + ".",
      intro.closedFrom !== intro.closedTo
        ? "Không nhận được từ " +
          intro.closedFrom +
          ":00 tới " +
          intro.closedTo +
          ":00 và trong phó bản."
        : "Không nhận được trong phó bản.",
      "Mỗi ngày " +
        intro.dailyMax +
        " lần, VIP " +
        intro.vipMax +
        " lần. Hôm nay đã nhận " +
        taken +
        "/" +
        limit +
        ".",
    ],
    where =
      intro.npc && intro.npc.sceneName
        ? name + " ở " + intro.npc.sceneName + "\x20(" + intro.npc.x + ":" + intro.npc.y + ")"
        : name,
    au =
      intro.silverStep > 0
        ? intro.silverBase +
          " Bạc lẻ, thêm 1 Bạc lẻ cho mỗi " +
          intro.silverStep +
          " cấp của mục tiêu."
        : intro.silverBase + " Bạc lẻ.";
  return {
    lead:
      "Nhận Thích Khách Mật Lệnh ở " +
      name +
      ", trong " +
      ao +
      " hạ người chơi ghi trên mật lệnh để nhận thưởng.",
    cond: cond,
    noLeft: taken >= limit ? "Hôm nay đã hết lượt nhận." : "",
    where: where,
    prize: { item: intro.silverItem, count: intro.silverBase },
    prizeLines: [
      au,
      LABELS["碎银子：可以在地下钱庄兑换相应数额的金票"],
      ...(intro.avengeChoices > 0
        ? [
            "Bị thích khách hạ mà phục thù thành công: chọn 1 trong " +
              intro.avengeChoices +
              " vật phẩm.",
          ]
        : []),
    ],
  };
}
var T = Object.freeze({
  TYPE_DAY: LABELS5["日环"],
  TYPE_WEEK: LABELS5["周环"],
  TYPE_LV: LABELS5["循环"],
  GROUP_LOOP: LABELS5["循环任务"],
  TRACK_LOOP: LABELS5["TaskTrackPan#第...环"],
  TRACK_TUNE: LABELS5["TaskTrackPan#降低任务难度与提升奖励回报"],
  EASIER: LABELS5["AcceptableTaskList#降低任务难度"],
  RICHER: LABELS5["AcceptableTaskList#提升奖励回报"],
  ABANDON_WARN: LABELS5["AcceptableTaskList#环式任务被放弃后将会导致无法领到最终大奖"],
  CURRENT: LABELS5["当前"],
  MIN: LABELS5["最小"],
  MAX: LABELS5["最大"],
  QUICK: LABELS5["直接完成"],
  QUICK_COST: LABELS5["(消耗赏善罚恶令)"].replace(/<[^>]*>/g, ""),
  ACCEPT_OK: LABELS5["Task_MsgReceivedProxy#接循环任务成功"],
  HANDIN_OK: LABELS5["Task_MsgReceivedProxy#交循环任务成功"],
  ABANDON_OK: LABELS5["Task_MsgReceivedProxy#放弃循环任务成功"],
});
function Y(type) {
  return type === VALUE_32 || type === VALUE_5 || type === VALUE_6;
}
function M(type) {
  return type === VALUE_32 || type === VALUE_5;
}
function Et(type) {
  switch (type) {
    case VALUE_32:
      return T.TYPE_DAY;
    case VALUE_5:
      return T.TYPE_WEEK;
    case VALUE_6:
      return T.TYPE_LV;
    default:
      return "";
  }
}
function At(loop) {
  return loop ? loop.loop + 1 : 1;
}
function bt(loop) {
  return loop ? "(" + At(loop) + "/" + loop.max + ")" : "";
}
function xe(loop) {
  return T.TRACK_LOOP.replace("$0", loop ? "[" + At(loop) + "/" + loop.max + "]" : "");
}
function Ee(loop) {
  return (
    !!loop && loop.active && M(loop.type) && (loop.difficulty > VALUE_15 || loop.bonus < VALUE_10)
  );
}
function ft(loop) {
  return "(" + T.CURRENT + ":" + loop.difficulty + "\x20" + T.MIN + ":" + VALUE_15 + ")";
}
function Nt(loop) {
  return "(" + T.CURRENT + ":" + loop.bonus + "\x20" + T.MAX + ":" + VALUE_10 + ")";
}
function getTextContent3(loop) {
  if (!loop || loop.bonusExp <= 0) {
    return "";
  }
  let am = LABELS5["CycTaskPanel#经验+"],
    an = LABELS5["CycTaskPanel#真气+"];
  return loop.bonusZhenqi <= 0
    ? am + loop.bonusExp
    : loop.type === VALUE_5
      ? am + "\x20" + loop.bonusExp + an + loop.bonusZhenqi
      : "" + am + loop.bonusExp + "\x20" + an + loop.bonusZhenqi;
}
function be(record, am) {
  return [
    {
      title: LABELS5["待完成任务"] + "：",
      rows: record.tasks.map((task) => ({
        text: task.name + "（" + task.loop + "/" + task.max + "）",
        run: () => am.task(task.id),
      })),
    },
    {
      title: LABELS5["待闯的副本"] + "：",
      rows: record.pves.map((pve) => ({
        text: pve.name + "（" + pve.times + "/" + pve.max + "）",
        run: pve.npcId > 0 ? () => am.pve(pve.npcId) : undefined,
      })),
    },
    {
      title: LABELS5["下轮BOSS刷新时间"] + "：",
      wide: true,
      rows: record.boss.map((item) => ({
        text: item + "\x20" + record.bossNext,
        cot: [item, record.bossNext],
      })),
    },
  ].filter((item) => item.rows.length > 0);
}
var LABELS3 = Object.freeze({
  PANEL_TITLE: "Bảng nhiệm vụ",
  TAB_ACCEPTED: "Đã nhận",
  TAB_ACCEPTABLE: "Chưa nhận",
  TASK_NAME: "Tên nhiệm vụ",
  TASK_DESC: "Mô tả nhiệm vụ",
  TASK_TRACK: "Theo dõi",
  HANDIN_NPC: "Nhiệm vụ",
  ACCEPT_NPC: "NPC nhận nhiệm vụ",
  REWARD: "Phần thưởng",
  ABANDON: "Hủy",
  SHOW_TRACKER: "Hiện khung theo dõi nhiệm vụ.",
  TASK_COUNT: "Số lượng",
  ABANDON_ASK: "Xác định bỏ nhiệm vụ?",
  REPORT_TO: "Phục mệnh",
  ALERT_OK: "Xác nhận",
  ALERT_CANCEL: "Hủy bỏ",
  DEBUG_SKIP: "Skip",
  DEBUG_GET: "Get",
  DEBUG_SKIP_ASK: "Hoàn thành ngay nhiệm vụ?",
  DEBUG_GET_ASK: "Nhận nhanh nhiệm vụ?",
  DEBUG_NOTE: "Hỗ trợ Tester!!!",
  TASK: "Nhiệm vụ",
  TYPE_MAIN: " Chính tuyến",
  TYPE_LATERAL: "Phụ tuyến",
  LIST_DOING: "Đang làm",
  LIST_READY: "Có thể giao",
  LIST_ABLE: "chưa nhận",
  GROUP_MAIN: "Nhiệm vụ chính tuyến",
  GROUP_LATERAL: "Nhiệm vụ phụ tuyến",
  TRACK_READY: "Có thể trả",
  TRACK_DOING: "Chưa xong",
  TRACK_ABLE: "Chưa nhận",
  TRACK_REPLY: "Trả nhiệm vụ",
  TRACK_ACCEPT: "Nhận nhiệm vụ",
  END_LEVEL: "Cấp hoàn thành",
  NOT_DONE: "Chưa xong",
  DONE: "Hoàn thành",
  KILL: "Đánh bại",
  COLLECT: "Thu thập",
  CATCH: "Bắt",
  FIND: "Tìm",
  FOUND: "Tìm thấy",
  NOT_FOUND: "chưa tìm thấy",
  BUY: "Mua",
  RECHARGE: "Tích lũy nạp thẻ",
  GOLD: "TPoint khoá",
  COPPER: " đồng",
  EXP: "Exp",
  ZHENQI: "Chân Khí",
  LEAVE: "Rời khỏi",
  NPC_TASK_STATES: "đối thoại|nhận|giao|đang làm",
  NOT_DONE_TEXT: "Hãy hoàn thành nhiệm vụ rồi đến tìm ta",
  NOT_DONE_REPLY: "Ta sẽ cố gắng",
  HANDIN_FAIL: "Chưa thỏa điều kiện, giao thất bại",
  ACCEPT_OK: "Nhận nhiệm vụ thành công",
  HANDIN_OK: "Trả nhiệm vụ thành công",
  ABANDON_OK: "Bỏ nhiệm vụ thành công",
  FLOAT_ACCEPT: "Nhận nhiệm vụ [$0]",
  FLOAT_HANDIN: "Hoàn thành nhiệm vụ",
});
export {
  Ee,
  Et,
  LABELS,
  LABELS2,
  LABELS3,
  M,
  Nt,
  O,
  PACKET,
  PACKET2,
  STATUS_3,
  STATUS_4,
  T,
  VALUE_1,
  VALUE_1681,
  VALUE_2,
  VALUE_20001,
  VALUE_56,
  VALUE_57,
  VALUE_7,
  Y,
  ae,
  be,
  bt,
  ce,
  de,
  ft,
  getTextContent,
  getTextContent2,
  getTextContent3,
  ie,
  k,
  le,
  mt,
  ne,
  oe,
  readRecord,
  readRecord2,
  readRecord3,
  readRecord4,
  readRecord5,
  readRecord6,
  se,
  ue,
  xe,
  xt,
};
