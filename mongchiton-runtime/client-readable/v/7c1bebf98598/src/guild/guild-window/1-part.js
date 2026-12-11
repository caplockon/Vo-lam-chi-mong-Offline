import "../../ui-kit/window-bands.js";
import "../guild-art.js";
import "../../ui-kit/title-tooltip.js";
import "../../ui-kit/art-loader.js";
import "../../ui-kit/alert-dialog.js";
import "../../ui-kit/window-placement.js";
import "../../ui-kit/art-cache.js";
var LABELS = Object.freeze({
  帮会: "Bang hội",
  帮旗名称: "Tên cờ",
  帮旗等级: "Cấp cờ bang",
  级: "cấp",
  等级: "Cấp",
  加成属性: "Thuộc tính",
  修改: "Sửa",
  确定: "Đồng ý",
  只有帮主有权限修改公告: "Bang chủ mới có quyền sửa thông báo",
  角色名: "Tên",
  帮中职务: "Chức vụ",
  帮中称号: "Danh hiệu",
  本帮贡献: "Cống hiến",
  帮会列表: "Danh sách",
  帮会旗帜: "Cờ bang",
  帮会武学: "Võ học",
  帮会任务: "Nhiệm vụ",
  本帮派成员可以每日完成的特殊任务: "Nhiệm vụ đặc biệt hằng ngày dành cho thành viên bang",
  "帮旗等级越高，则可以完成的任务种类就越丰富，完成后的任务奖励也越高":
    "Cấp cờ bang càng cao, nhiệm vụ phong phú, thưởng càng nhiều",
  帮会贡献: "Cống hiến",
  襄阳归属: "Sở hữu",
  帮会见闻: "Thông tin",
  成员信息: "Thành viên",
  帮派荣誉: "Vinh dự bang",
  年: "Năm",
  月: "Tháng",
  日: "Ngày",
  "帮主很懒，什么话都没写，大家一起鄙视他": "Bang chủ làm biếng, chúng ta cùng ghét nào!",
  您不能查看其他帮会的帮会任务: "Ngài không thể xem tin nhiệm vụ bang hội của bang hội khác",
  无: "(không)",
  帮主: "Bang chủ",
  副帮主: "Phó bang chủ",
  大长老: "Trưởng lão",
  大师兄: "Đại sư huynh",
  大师姐: "Đại sư tỷ",
  帮会名称: "Tên bang",
  点击可排序: "Nhấp vào để sắp xếp lại.",
  现任帮主: "Bang chủ",
  门派: "Phái",
  帮中人数: "Số người",
  等级总和: "Tổng cấp",
  本周击杀BOSS数: "BOSS trong tuần",
  创建帮会: "Tạo bang",
  上一页: "Trước",
  下一页: "Sau",
  申请入帮: "Xin vào bang",
  每页: "Hiện",
  项: "",
  显示: "Hiện",
  所有帮会: "Tất cả bang",
  自动招人帮会: "Tự động mời",
  招人验证帮会: "Cần xác nhận",
  自动同意任意帮主向本人发出的入帮邀请: "Tự đồng ý lời mời vào bang",
  帮会创建: "Tạo bang hội",
  输入帮会名称: "Nhập tên bang",
  输入帮会公告: "Nhập thông báo bang",
  输入帮旗名称: "Nhập tên cờ bang",
  初始帮旗为一级: "Cờ bang ban đầu là cấp 1",
  可不断升级: "Tiếp tục thăng cấp",
  "帮会名称2-6个字": "Tên bang 2-6 ký tự",
  检测重名: "Kiểm tra tên trùng",
  在此输入公告: "Nhập thông báo (200 chữ)",
  "帮旗名字2-6字": "Tên cờ 2-6 ký tự",
  颜色还原: "Đổi màu cũ",
  创建: "Tạo",
  帮会名字不符合: "Tên không hợp lệ",
  请输入公告: "Nhập thông báo",
  帮旗名字不符合: "Tên cờ không hợp lệ",
  帮会名字最少两个字: "Tên ít nhất phải có 2 ký tự",
  成员信息管理: "Thành viên",
  成员名称: "Tên",
  职务: "Chức vụ",
  帮中昵称: "Biệt danh",
  武功层数: "Võ",
  经脉进度: "Kinh mạch",
  成就进度: "Thành tựu",
  城战声望: "Thành chiến",
  本周BOSS: "BOSS trong tuần",
  开除出帮: "Khai trừ",
  只有帮主和副帮主可以开除成员: "Bang chủ hoặc phó bang chủ mới có thể khai trừ thành viên.",
  添加成员: "Kết nạp",
  只有帮主和副帮主可以添加成员: "Bang chủ hoặc phó bang chủ mới có thể thêm thành viên.",
  解散帮会: "Giải tán bang",
  只有帮主有限解散帮会: "Bang chủ mới có quyền giải tán bang",
  退出本帮: "Rời bang",
  所有: "Tất cả",
  在线: "Online",
  离线: "Rời mạng",
  自动同意任意玩家向本帮发出的入帮申请: "Tự đồng ý lời xin gia nhập bang",
  开除: "Khai trừ",
  取消: "Hủy",
  您确认开除玩家: "Bạn xác định khai trừ người chơi",
  解散: "Giải tán",
  "您确认要解散帮会吗？": "Bạn muốn giải tán bang hội?",
  "解散后，将无法恢复!": "Sau khi giải tán, không thể khôi phục!",
  退出: "Thoát",
  "您确认要退出帮会吗？": "Ngươi muốn rời khỏi bang hội?",
  退出帮会后将不再享受帮旗带来的属性加成: "Rời bang không nhận được thuộc tính cộng thêm của cờ",
  更改称号: "Sửa danh hiệu",
  邀请入帮: "Mời Bang",
  同意入帮: "Đồng ý nhập bang",
  查询玩家: "Xem tin",
  名字: "Tên",
  兑换帮派扩展符: "Bùa Mở Rộng Bang",
  "兑换帮派扩展符需要消耗帮主令18个，青龙令268个，白虎令268个，玄武令268个，铜币168888888":
    "Bùa Mở Rộng Bang cần tiêu hao 1 Bang Chủ Lệnh, 50 Thanh Long Lệnh, 50 Bạch Hổ Lệnh, 50 Chu Tước Lệnh, 50 Huyền Vũ Lệnh, và 5.000.000 đồng.",
  兑换帮派扩展符2:
    "Bùa Mở Rộng Bang cần tiêu hao 1 Bang Chủ Lệnh, 50 Thanh Long Lệnh, 50 Bạch Hổ Lệnh,<br> 50 Chu Tước Lệnh, 50 Huyền Vũ Lệnh, và 5.000.000 đồng. Bạn muốn đổi Bùa Mở Rộng Bang?",
  帮贡铜钱存量: "Đồng cống hiến",
  贡献铜钱: "Góp đồng",
  贡献令牌: "Góp lệnh bài",
  玩家名字: "Người chơi",
  帮主令: "BC Lệnh",
  青龙令: "TL Lệnh",
  白虎令: "BH Lệnh",
  朱雀令: "CT Lệnh",
  玄武令: "HV Lệnh",
  铜钱: "Đồng",
  个人当前剩余帮贡值: "Cống hiến hiện tại còn",
  个人帮贡可用于学习帮会武学: "Cống hiến cá nhân dùng học võ bang hội",
  帮贡: "Cống hiến",
  放入令牌: "Đặt lệnh bài",
  确定贡献: "Xác nhận",
  帮聊查询: "Lịch sử chat",
  "说：": ":\x20",
  本帮已安插帮旗: "Bang đã cắm cờ",
  最大可安插X面帮旗: "Tối đa có thể cắm X cờ",
  地图名字: "Tên",
  坐标: "Tọa độ",
  旗帜名称: "Tên cờ bang",
  所属帮会: "Bang hội",
  帮旗生命: "SL (cờ)",
  帮助信息: "Giúp đỡ",
  帮旗改名: "Đổi tên cờ",
  帮旗更换: "Đổi cờ",
  帮旗升级: "Thăng cấp",
  安插本帮帮旗: "Cắm cờ bang",
  空缺: "Trống",
  其他: "Khác",
  帮派升级: "Thăng cấp Bang",
  效果说明: "Hiệu quả",
  可在主操作栏的武功面板中提升或使用: "Thăng cấp tại bảng võ công hoặc ",
  需要等级: "Cấp cần",
  需要秘籍: "Cần mật tịch",
  需要帮贡: "Cống hiến",
  学习: "Học",
  帮邀: "Mời",
  "PartyPanel#帮会信息":
    "Tên bang: <br>Thời gian lập: <br>Bang chủ: <br>Cấp cờ bang: <br>Số người: <br>Tổng cấp: <br>BOSS tuần: ",
  "Party_createPanel#帮旗加成": "Cấp cờ bang càng cao tăng\ncàng nhiều thuộc tính cho bang.",
  "Party_createPanel#帮旗颜色": "Đỏ: <br>Tpoint: <br>Xanh",
  "Party_createPanel#建立帮会条件":
    "Phí lập bang: 1 triệu đồng và 1 Bang Chủ Lệnh (BOSS Quách Phù rơi ra)",
  "PartyFlagPanel#最大安插帮旗": "Tối đa có thể cắm $0 cờ",
  "PartyFlagPanel#面": " cờ",
  "PartyContributePanel#帮贡":
    "Đây là điểm cống hiến bang hội của bạn<br>dùng để thể hiện vinh dự<br>Khi bạn rời bang, điểm vinh dự là 0, nhưng không ảnh hưởng đến<br>điểm cống hiến hiện tại<br>lợi ích cũng không bị ảnh hưởng",
  "ApplicationJoinPartyPanel#拒绝": "Từ chối",
  "ApplicationJoinPartyPanel#查看资料": "Tra xem",
  "ApplicationJoinPartyPanel#该玩家申请加入您的帮会":
    "Người chơi này xin nhập bang, bạn đồng ý chứ?",
  "PartyFlagHelpPanel#进入帮旗操作界面": "Vào giao diện cờ bang",
  "PartyUpgradePanel#升级": "Nâng cấp",
  "PartyUpgradePanel#四种令牌":
    "<textformat leading='6'>Tiền đồng:<br>Thanh Long:<br>Bạch Hổ:<br>Chu Tước:<br>Huyền Vũ:</textformat>",
  "PartyUpgradePanel#帮旗旗帜造型":
    "<textformat leading='4'>Hãy chọn cờ bang cấp $0, bạn có thể chọn tiếp tục sử dụng cờ ban đầu để nâng cấp.</textformat>",
  "PartyUpgradePanel#旗帜不变升级": "Nâng cấp cố định cờ",
  "PartyUpgradePanel#红值蓝值黄值": "<textformat leading='8'>Đỏ:<br>Vàng:<br>Xanh:</textformat>",
  "PartyUpgradePanel#请选择您的1级帮旗旗面造型":
    "<textformat leading='4'>Hãy chọn cờ bang cấp 1, bạn có thể chọn lại cờ ban đầu để nâng cấp.</textformat>",
  "PartyUpgradePanel#颜色还原": "Màu cũ",
  "Party_changeChenghaoPanel#变更称号": "Đổi tên",
  "Party_changeChenghaoPanel#帮中昵称最多六个字": "Danh hiệu tối đa 6 chữ, để trống sẽ bị huỷ",
  "Party_changeChenghaoPanel#昵称等级门派":
    "<textformat leading='6'>Tên:        \nCấp:             Phái:</textformat>",
  "Party_changeChenghaoPanel#称号更改为": "Đổi tên: ",
  "Party_contribute_copperPanel#您希望贡献多少到帮贡仓库": "Bạn muốn đóng góp bao nhiêu?",
  "Party_contribute_copperPanel#您的背包中拥有铜币": "Tiền đồng hiện có: ",
  "Party_contribute_copperPanel#每捐献30万铜币增加贡献值1":
    "<textformat leading='4'>Quyên góp 300000 đồng sẽ tăng 1 điểm cống hiến,<br>mỗi lần quyên góp tối thiểu là 10000 đồng.</textformat>",
  "Party_contribute_tokenPanel#请放入您希望贡献到帮贡仓库中的令牌":
    "<textformat leading=''>Hãy nhập số lệnh bài muốn cống hiến.<br>Cống hiến 1 lệnh bài sẽ tăng 1 điểm cống hiến.<br>Sau khi cống hiến không thể lấy lại!</textformat>",
  "SearchPlayerPanel#玩家名": "Người chơi",
  "SearchPlayerPanel#查找结果": "Kết quả",
  "SearchPlayerPanel#本处支持模糊玩家名搜索": "Hỗ trợ tìm tên người chơi",
  "SearchPlayerPanel#请输入名字": "Hãy nhập tên!",
  "SearchPlayerPanel#邀请入帮": "Mời vào bang",
  "Banghui_BanghuiListPanelMediator#查看帮主": "Bang chủ",
  "Banghui_BanghuiListPanelMediator#查看帮会": "Bang hội",
  "Banghui_BanghuiListPanelMediator#加为好友": "Hảo Hữu",
  "Banghui_BanghuiListPanelMediator#申请入帮": "Gia nhập",
  "Banghui_BanghuiListPanelMediator#不能申请入帮": "Bạn đã ở trong bang rồi",
  "Banghui_BanghuiListPanelMediator#您已经在帮会内":
    "Bạn đã ở trong bang, không thể tạo bang hội nữa",
  "Banghui_BanghuiListPanelMediator#该玩家当前不在线": "Người chơi này không online",
  "Banghui_BanghuiMemberListPanelMediator#查看资料": "Thông tin",
  "Banghui_BanghuiMemberListPanelMediator#加为好友": "Hảo hữu",
  "Banghui_BanghuiMemberListPanelMediator#更改职务": "Đổi chức",
  "Banghui_BanghuiMemberListPanelMediator#更改称号": "Danh hiệu",
  "Banghui_BanghuiMemberListPanelMediator#禅让帮主": "Nhường ngôi bang chủ",
  "Banghui_BanghuiMemberListPanelMediator#任命副帮主": "Phó bang",
  "Banghui_BanghuiMemberListPanelMediator#任命大长老": "Trưởng lão",
  "Banghui_BanghuiMemberListPanelMediator#任命大师兄": "Sư huynh",
  "Banghui_BanghuiMemberListPanelMediator#任命大师姐": "Sư tỷ",
  "Banghui_BanghuiMemberListPanelMediator#任命帮众": "Bang Chúng",
  "Banghui_BanghuiMemberListPanelMediator#只有帮主有权限更改职务":
    "Chỉ bang chủ mới có quyền đổi chức",
  "Banghui_BanghuiMemberListPanelMediator#您的权限不足": "Không đủ quyền",
  "Banghui_BanghuiMemberListPanelMediator#确认将帮主禅让给":
    "Đồng ý nhường ngôi bang chủ cho $0 không?\nSau khi nhường ngôi bạn sẽ trở thành bang chúng",
  "Banghui_BanghuiInfoPanelMediator#您不能修改其他公会的公告":
    "Không thể sửa thông báo của công hội khác",
  "Banghui_BanghuiInfoPanelMediator#您不能查看其他帮会的帮会武学":
    "Không thể xem võ học của bang hội khác",
  "Banghui_BanghuiInfoPanelMediator#您不能查看其他帮会的帮会见闻":
    "Không thể xem thông tin của bang hội khác",
  "Banghui_BanghuiInfoPanelMediator#您不能查看其他帮会的帮会贡献":
    "Không thể xem cống hiến của bang hội khác",
  "Banghui_BanghuiInfoPanelMediator#您不能查看其他帮会的成员信息":
    "Không thể xem thông tin thành viên của bang hội khác",
  "Banghui_BanghuiInfoPanelMediator#您不能查看其他帮会的旗帜信息":
    "Không thể xem thông tin cờ của bang hội khác",
  "Banghui_BanghuiCreatPanelMediator#帮会创建成功": "Tạo bang thành công",
  "Banghui_BanghuiCreatPanelMediator#帮会名可以使用": "Tên bang có thể sử dụng",
  "Banghui_BangqiBanggongPanelMediator#同时最多贡献6组令牌": "Cống hiến tối đa 6 nhóm lệnh bài",
  "Banghui_BangqiInfoPanelMediator#帮旗单位名称": " cờ",
  "Banghui_BangqiInfoPanelMediator#帮旗等级已达最高级别":
    "Cấp cờ bang đã đạt tối đa, không thể thăng cấp nữa",
  "Banghui_MsgReceivedProxy#帮众称号更改成功": "Đổi danh hiệu bang chúng thành công",
  "Banghui_MsgReceivedProxy#帮会公告修改成功": "Sửa thông báo bang hội thành công",
  "Banghui_MsgReceivedProxy#贡献令牌成功": "Cống hiến lệnh bài thành công",
  "Banghui_MsgReceivedProxy#贡献铜钱成功": "Cống hiến tiền đồng thành công!",
  "Banghui_MsgReceivedProxy#帮旗安插成功": "Cắm cờ bang thành công",
  "AddFriendPanel#查看资料": "Thông tin",
});
var PACKET = Object.freeze({
  List: 450,
  Info: 451,
  Members: 452,
  Applies: 453,
  Create: 454,
  Apply: 455,
  CancelApply: 456,
  AnswerApply: 457,
  Invite: 458,
  AnswerInvite: 459,
  Leave: 460,
  Kick: 461,
  SetRank: 462,
  SetTitle: 463,
  SetNotice: 464,
  SetAutoJoin: 465,
  SetAutoInvite: 466,
  Donate: 467,
  DonateToken: 468,
  LevelUp: 469,
  Expand: 470,
  Disband: 471,
  Chat: 472,
  CheckName: 473,
  Log: 474,
  ListPage: 1800,
  CreateFlag: 1801,
  FlagUp: 1802,
  Search: 1803,
  Tokens: 1804,
  FlagHelp: 1805,
  ApplyRole: 1806,
  Charm: 1807,
  Rename: 1808,
});
var PACKET2 = Object.freeze({
  Self: 475,
  Tags: 476,
  List: 477,
  Info: 478,
  Members: 479,
  Applies: 480,
  Result: 481,
  Invited: 482,
  Chat: 483,
  Dirty: 484,
  NameOk: 485,
  Log: 486,
  ListMore: 1440,
  InfoMore: 1820,
  MembersMore: 1821,
  Search: 1822,
  AppliesMore: 1823,
  InvitedMore: 1824,
});
var VALUE_0 = 0;
var VALUE_1 = 1;
var VALUE_2 = 2;
var VALUE_3 = 3;
var VALUE_4 = 4;
var VALUE_5 = 5;
var V = [
  LABELS["无"],
  LABELS["帮主"],
  LABELS["副帮主"],
  LABELS["大长老"],
  LABELS["大师兄"],
  LABELS["大师姐"],
];
function St(rank) {
  return V[rank] || V[0];
}
function wt(rank) {
  return rank === VALUE_1 || rank === VALUE_2;
}
var VALUE_02 = 0;
var VALUE_12 = 1;
var VALUE_22 = 2;
var VALUE_13 = 1;
var VALUE_23 = 2;
var VALUE_42 = 4;
var VALUE_8 = 8;
var NUMBERS = Object.freeze({
  Create: 1,
  Apply: 2,
  CancelApply: 3,
  AnswerApply: 4,
  Invite: 5,
  AnswerInvite: 6,
  Leave: 7,
  Kick: 8,
  SetRank: 9,
  SetTitle: 10,
  SetNotice: 11,
  SetAutoJoin: 12,
  Donate: 13,
  DonateToken: 14,
  LevelUp: 15,
  Expand: 16,
  Disband: 17,
  FlagUp: 18,
  Tokens: 19,
  Charm: 20,
  FlagHelp: 21,
  Rename: 22,
  RenameOpen: 23,
});
var NUMBERS2 = Object.freeze([1209, 2031, 2032, 2033, 2034]);
var VALUE_43 = 4;
var C = -1;
function readRecord(reader) {
  return {
    id: reader.i32(),
    name: reader.str(),
    rank: reader.u8(),
    level: reader.u8(),
    gong: reader.f64(),
    autoInvite: reader.u8() === 1,
    pending: reader.u16(),
    needLevel: reader.u16(),
    needCopper: reader.f64(),
    needItem: reader.i32(),
  };
}
function readRecord2(reader) {
  let list = [];
  for (let a4 = reader.u16(); a4 > 0 && !reader.bad; a4--) {
    list.push({ id: reader.u32(), name: reader.str() });
  }
  return list;
}
function readRecord3(reader) {
  let record = {
    filter: reader.u8(),
    page: reader.u16(),
    pages: reader.u16(),
    total: reader.u16(),
    search: reader.str(),
    rows: [],
  };
  for (let a4 = reader.u8(); a4 > 0 && !reader.bad; a4--) {
    record.rows.push({
      id: reader.i32(),
      name: reader.str(),
      leaderId: reader.i32(),
      leader: reader.str(),
      leaderOnline: reader.u8() === 1,
      members: reader.u16(),
      max: reader.u16(),
      totalLevel: reader.u32(),
      level: reader.u8(),
      autoJoin: reader.u8() === 1,
      applied: reader.u8() === 1,
    });
  }
  return record;
}
var LABELS2 = ["", "Thiếu Lâm", "Toàn Chân", "Cổ Mộ", "Đào Hoa"];
function readRecord4(reader) {
  let list = [];
  for (let a4 = reader.u8(); a4 > 0 && !reader.bad; a4--) {
    list.push({
      id: reader.i32(),
      party: reader.u8(),
      flagName: reader.str(),
      bossWeek: reader.i32(),
    });
  }
  return list;
}
function readRecord5(reader, a3) {
  let list = [];
  for (let a5 = reader.u8(); a5 > 0 && !reader.bad; a5--) {
    let item = reader.i32(),
      name = a3 ? reader.str() : "";
    list.push({ item: item, name: name, count: reader.f64() });
  }
  return list;
}
export {
  C,
  LABELS,
  LABELS2,
  NUMBERS,
  NUMBERS2,
  PACKET,
  PACKET2,
  St,
  VALUE_0,
  VALUE_02,
  VALUE_1,
  VALUE_12,
  VALUE_13,
  VALUE_2,
  VALUE_22,
  VALUE_23,
  VALUE_3,
  VALUE_4,
  VALUE_42,
  VALUE_43,
  VALUE_5,
  VALUE_8,
  readRecord,
  readRecord2,
  readRecord3,
  readRecord4,
  readRecord5,
  wt,
};
