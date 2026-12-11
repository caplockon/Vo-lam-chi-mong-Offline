var LABELS = Object.freeze({
    上次未领取奖励: "Lần trước chưa nhận",
    无: "(không)",
    购买: "Mua",
    取消: "Hủy",
    领取奖励: "Nhận",
    退回玄黄石: "Trả lại Đá Huyền Hoàng",
    "您可以选择领取奖励，或者放弃奖励而退回5块玄黄石。":
      "Bạn có thể chọn nhận thưởng, hoặc bỏ phần thưởng, trả lại 5 Đá Huyền Hoàng. ",
    确定: "Đồng ý",
    开始一局普通模式:
      "Bắt đầu 1 ván thường cần dùng <font color='#ff0000'>1 Đá Huyền Hoàng</font>, mở không?\nGiải thích: \n1. Mỗi ván gồm 4 lượt, xong hết có thể <font color='#ff0000'>miễn phí rút thưởng</font>\n2. Mỗi lần mở 1 Bát Quái Kinh sẽ được vật phẩm tương ứng",
    开始一局乾坤一掷:
      "Bắt đầu 1 ván Càn Khôn Nhất Trịch cần dùng<font color='#ff0000'>15 Đá Huyền Hoàng</font>, mở không?\nGiải thích: \n1. Mỗi ván gồm  4 lượt, hoàn thành hết sẽ được <font color='#ff0000'>miễn phí rút thưởng</font>\n2. Mỗi ván có thể chọn hoặc bỏ phần thưở",
    普通模式: "Thường",
    乾坤一掷: "Càn Khôn Nhất Trịch",
    "请选择开启模式？普通模式\x20或\x20乾坤一掷":
      "Chọn mô hình mở? Thường hoặc Càn Khôn Nhất Trịch",
    免费抽取奖品: "Miễn phí rút thưởng",
    免费抽取超级大奖: "Miễn phí rút phần thưởng siêu cấp",
    "本局游戏有机会获得的极品有:": "Các cực phẩm có cơ hội nhận được trong trò chơi lần này: ",
    "如果对当前的物品不满意，可以点击免费刷新按钮进行刷新。":
      "Nếu không vừa ý với vật phẩm hiện tại, có thể nhấp chọn nút Mới để làm mới.",
    免费刷新: "Làm mới miễn phí",
    开始游戏: "Bắt đầu trò chơi",
    购买玄黄石: "Mua Đá Huyền Hoàng",
    玄黄石: "Đá Huyền Hoàng",
    再来一局: "Chơi lại",
    "关闭本界面可能给您造成不必要的损失，仍然要关闭并退出本游戏？":
      "Đóng giao diện này có thể sẽ gây tổn thất không đáng có, xác nậhn đóng và thoát game?",
    当前混沌之气: "Hỗn Độn Khí hiện tại",
    当混沌之气达到满值时将有一定几率触发免费的超级大奖:
      "Hỗn Độn Khí đầy sẽ có tỷ lệ được rút thưởng miễn phí",
    关闭: "Đóng",
    "QianKunGift_Mediator#您拥有的乾坤袋数量不足，不能开启游戏。":
      "Bạn không đủ số lượng $0, không thể khởi động trò chơi.",
    "QianKunGift_Mediator#继续翻转八卦镜需要使用1":
      "Lần thứ $1 quay Kính Bát Quái cần $2 Đá Huyền Hoàng, \nxác nhận tiếp tục?",
  }),
  s = { CardPanel: null, DrawPanel: null, ask: null, alert: null, chonKieu: null },
  PACKET = Object.freeze({ Start: 1143, Flip: 1144, Rest: 1145, Draw: 1146, Claim: 1147 }),
  PACKET2 = Object.freeze({
    Select: 1314,
    Board: 1315,
    Flip: 1316,
    Rest: 1317,
    Draw: 1318,
    Claimed: 1319,
    Unclaimed: 1320,
  }),
  VALUE_9256 = 9256,
  goods = 9150,
  VALUE_3 = 3,
  VALUE_4 = 4,
  VALUE_1 = 1,
  VALUE_2 = 2,
  VALUE_32 = 3;
function readRecord(reader) {
  let record = {
    id: reader.i32(),
    count: reader.i16(),
    quality: reader.u8(),
    hot: reader.u8() === 1,
  };
  reader.i32();
  reader.u8();
  record.stars = reader.u8();
  record.opts = [];
  for (let k = reader.u8(); k > 0 && !reader.bad; k--) {
    record.opts.push({ type: reader.u8(), val: reader.i32() });
  }
  return record;
}
function readRecord2(reader) {
  let records = [];
  for (let k = reader.u8(); k > 0 && !reader.bad; k--) {
    records.push(readRecord(reader));
  }
  return records;
}
function readRecord3(reader) {
  let record = { goods: reader.i32(), mode: reader.u8() },
    list = readRecord2(reader);
  return {
    ...record,
    list: list,
    hunDun: reader.u8(),
    hot: reader.str(),
    refresh: reader.u8(),
    started: reader.u8() === 1,
  };
}
function readRecord4(reader) {
  let record = { goods: reader.i32(), mode: reader.u8(), card: reader.u8() },
    item = readRecord(reader);
  return {
    ...record,
    item: item,
    hunDun: reader.u8(),
    flips: reader.u8(),
    next: reader.i16(),
    super: reader.u8() !== 0,
  };
}
function readRecord5(reader) {
  let record = { goods: reader.i32(), mode: reader.u8() },
    list = readRecord2(reader);
  return { ...record, list: list, hunDun: reader.u8() };
}
function readRecord6(reader) {
  let record = { goods: reader.i32(), kind: reader.u8() },
    list = readRecord2(reader),
    won = readRecord(reader);
  return { ...record, list: list, won: won };
}
function readRecord7(reader) {
  let record = { goods: reader.i32(), mode: reader.u8() };
  reader.u8();
  let k = reader.u8();
  return { ...record, draw: k > 127 ? k - 256 : k };
}
function readRecord8(reader) {
  return { ...{ goods: reader.i32(), mode: reader.u8() }, list: readRecord2(reader) };
}
export {
  LABELS as a,
  s as b,
  PACKET as c,
  PACKET2 as d,
  VALUE_9256 as e,
  goods as f,
  VALUE_3 as g,
  VALUE_4 as h,
  VALUE_1 as i,
  VALUE_2 as j,
  VALUE_32 as k,
  readRecord3 as l,
  readRecord4 as m,
  readRecord5 as n,
  readRecord6 as o,
  readRecord7 as p,
  readRecord8 as q,
};
