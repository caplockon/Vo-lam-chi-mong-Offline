import { a as LABELS2, c as k } from "../ui-kit/text-format.js";
var LABELS = Object.freeze({
    襄阳归属: "Sở hữu",
    帮会名字: "Tên bang",
    城主: "Thành chủ",
    副城主: "Phó thành",
    兵马元帅: "Nguyên soái",
    政令大臣: "Đại Thần",
    后勤总管: "Hậu cần",
    每日免费领取金锭: "Mỗi ngày nhận Thông tím miễn phí",
    每日免费领取银锭: "Mỗi ngày nhận Thông tím miễn phí",
    每日免费领取铁锭: "Mỗi ngày nhận Thông tím miễn phí",
    领取: "Nhận",
    税率与税收: "Thuế thành",
    城战声望商店购物: "Cửa Hàng DV Thành Chiến",
    攻城规则查询: "Công thành",
    攻城日程查询: "Thời gian",
    提交攻城申请: "Đăng ký",
    襄阳城税率与税收: "Thuế thành",
    确定: "Đồng ý",
    取消: "Hủy",
    无: "(không)",
    炮弹购买: "Mua pháo",
    发射炮弹: "Phóng đạn",
    火炮军团: "Quân đoàn Hỏa Pháo",
    攻城车种类: "Các loại Công Thành Xa",
    攻城车威力: "Uy lực Công Thành Xa",
    落点误差范围: "Sai số điểm rơi",
    伤害溅射范围: "Tầm sát thương",
    现有炮弹数: "Số đạn hiện có",
    鼠标移动到地图上点击后就会该点发炮发炮的10秒_new:
      "Sau khi đưa chuột đến nhấp vào  【phát pháo】， sau 10 giây sẽ bị dừng nếu thực hiện thao tác khác。",
    格: "ô",
    购买: "Mua",
    确定购买: "Đồng ý mua",
    前往参与: "Tham gia",
    "[襄阳城主]": "[Thành chủ Tương Dương]",
    "[襄阳城]": "[Tương Dương]",
    "XiangYangGuiShuPanel#帮主特权":
      "1: Bang chủ có vũ khí đặc thù: Du Long Đao.<br>2: Luyện cấp +20% Kinh Nghiệm, ngồi thiền +5% chân khí.<br>    Gia nhập bang đủ 5 ngày sẽ nhận nhiều hơn.<br>3: Thiết lập thuế thành Tương Dương và nhận thuế.<br>4: Chức vụ nòng cốt mỗi ngày được tặng Thông tím.",
    "GongChengToDoPanel#0":
      "<textformat leading = '6'>Thời gian:<br>Bang thủ:<br>Bang công:</textformat>",
    "RevenuePanel#0": "Thuế suất hiện tại:",
    "RevenuePanel#1": "Thuế suất mới: ",
    "RevenuePanel#2": "Thuế thu hôm qua: ",
    "RevenuePanel#3": "Thuế chưa nhận: ",
    "RevenuePanel#4": "Thiết lập thuế suất: ",
    "RevenuePanel#5": "<font color='$0'>Thuế suất thấp nhất $1%, </font>",
    "RevenuePanel#6":
      "<font color='$0'>thuế suất cao nhất $1%</font><br>Chỉ có thành chủ mới có thể thay đổi thuế suất<br>",
    "RevenuePanel#7":
      "<font color='$0'>Hướng dẫn nhận thuế:</font><br>Chỉ có thành chủ mới  có thể nhận (mỗi ngày 1 lần)<br>",
    "RevenuePanel#8": "<font color='$0'>Mỗi lần tối đa có thể nhận $1% tổng thuế chưa nhận</font>",
    "RevenuePanel#9": "Nhận thuế",
    "SumbitGongChengPanel#0":
      "<font color='$0'>Cách đăng ký công thành:</font><br>Bang chủ mới có thể đăng ký. Sau khi chuẩn bị đủ<br>các vật phẩm, nhấp nút Đăng Ký.",
    "SumbitGongChengPanel#1": "<font color='$0'>Vật phẩm yêu cầu: </font>",
    "SumbitGongChengPanel#2": "<font color='$0'>[Quỹ bang] Bang Chủ Lệnh * 1</font>",
    "SumbitGongChengPanel#3": "Đăng ký",
    "SumbitGongChengPanel#襄阳攻城战将在每周三举行您今日申请成功则会被安排在年月日申请":
      "<textformat leading=''><font color='$0'>Công Thành Chiến mở vào 19-20:00 Thứ Bảy<br>Đăng ký thành công vào ngày $3-$2-$1</font><br><font color='$4'>Sau khi đăng ký thành công, dù thắng hay bại, chỉ cần<br>bang chúng có mặt đủ 20 phút trong map công thành,<br>đều nhận được kinh nghiệm và danh vọng.",
    "AmmoBuyPanel#任何战争的背后":
      "Tất cả các cuộc chiến đều bị ảnh hưởng bởi tài lực,<br>hãy cho họ thấy thực lực của bạn.",
    "AmmoBuyPanel#每颗炮弹售价": "Giá 1 viên:      ",
    "AmmoBuyPanel#购买数量": "Số lượng mua: ",
    "MainUI_MiniMapMediator#游龙之刃": "Du Long Đao",
    "Banghui_GongchengTimePanelMediator#游龙之刃位置":
      "<font color='$0'>Vị trí Du Long Đao: </font>Tàng Long Đàm ($1,$2)\n<font color='$3'> Bang chủ hiện tại: </font>$4\n<font color='$5'>Thời gian hiện tại: </font>$6 phút\n<font color='$7'>Điểm hồi sinh phe thủ thuộc: </font>$8\n<font color='$9'>Giành được vượt quá 20 phút kết thúc công thành sớm</font>\n<font color='$10'>Dừng ở bản đồ công thành: </font>$11 phút\n<font color='$12'>Lưu lại hơn 20 phút mới được tham gia nhận thưởng</font>\n<font color='$13'>Kết thúc công thành còn: </font>$14 phút",
    "Banghui_GongchengTimePanelMediator#游龙之刃位置1":
      "<font color='$0'>Vị trí Du Long Đao: </font>Tàng Long Đàm ($1,$2)\n<font color='$3'>Thời gian giữ: </font>Trên Chú Kiếm Đài chưa rút\n<font color='$4'>Thời gian trong Chú Kiếm Đài: </font>$5 phút\"\n<font color='$6'>Hơn 20 phút không ai rút sẽ kết thúc công thành</font>\n<font color='$7'>Thời gian trong bản đồ Công thành: </font>$8 phút\"\n<font color='%9'>Dừng hơn 20 phút mới được nhận thưởng</font>\n\n<font color='$10'>Kết thúc lúc 21:00 còn: </font>$11 phút",
    "Banghui_GongchengGongchengchePanelMediator#减生命": "Giảm $0 SL",
    "Banghui_ToCanglongtanCommand#正在准备传送": "Đang truyền tống...",
    "Banghui_MsgReceivedProxy#目前没有攻城信息": "Hiện tại chưa có thông tin công thành",
    "Banghui_MsgReceivedProxy#攻城申请提交成功": "Đăng ký công thành thành công",
    "Banghui_MsgReceivedProxy#修改税率成功": "Sửa thuế suất thành công",
    "Banghui_MsgReceivedProxy#领取税收成功": "Nhận thuế thành công",
    "Banghui_MsgReceivedProxy#购买炮弹成功": "Mua đạn pháo thành công!",
    "Banghui_MsgReceivedProxy#炮弹发射中": "Đang phóng đạn...",
    "Banghui_MsgReceivedProxy#炮弹成功发射":
      "Phóng đạn thành công, ($0,$1), trọng thương: $2, tử vong: $3",
    "Banghui_MsgReceivedProxy#拔剑中": "Đang rút kiếm...",
    "Banghui_MsgReceivedProxy#拔剑成功": "Rút kiếm thành công",
  }),
  BANG_HOI = "[Bang hội]",
  u = "Banghui_GongchengTimePanelMediator#",
  f = LABELS[u + "游龙之刃位置1"].replace("color='%9'", "color='$9'").replaceAll('phút"', "phút"),
  BANGHUI_MSG_RECEIVED_PROXY = "Banghui_MsgReceivedProxy#",
  SiegeLabels = class {
    constructor() {
      this.head = { guildId: 0, lordId: 0, guildName: "" };
      this.lordTag = "";
      this.taxRate = 0;
      this.realtime = null;
      this.lord = null;
      this.cannon = null;
    }
    setHead(head) {
      let head2 = this.head;
      return head2.guildId === head.guildId &&
        head2.lordId === head.lordId &&
        head2.guildName === head.guildName
        ? false
        : ((this.head = head),
          (this.lordTag =
            head.guildId !== 0 && head.guildName !== "" ? BANG_HOI + head.guildName : ""),
          true);
    }
    holderId() {
      return this.realtime && this.realtime.held && this.head.lordId > 0 ? this.head.lordId : 0;
    }
    setTax(tax) {
      this.taxRate = Math.max(0, tax) / 10000;
    }
    suffixOf(id, q) {
      let head = this.head;
      return head.lordId !== 0 && id === head.lordId
        ? LABELS["[襄阳城主]"]
        : this.lordTag !== "" && q === this.lordTag
          ? LABELS["[襄阳城]"]
          : "";
    }
    realtimeHtml() {
      let realtime = this.realtime;
      return realtime
        ? this.head.guildId > 0
          ? k(LABELS[u + "游龙之刃位置"], [
              LABELS2.YELLOW,
              realtime.x,
              realtime.y,
              LABELS2.YELLOW,
              a(realtime.leader),
              LABELS2.YELLOW,
              realtime.keep,
              LABELS2.YELLOW,
              a(realtime.guild),
              LABELS2.RED,
              LABELS2.YELLOW,
              realtime.stay,
              LABELS2.RED,
              LABELS2.YELLOW,
              realtime.left,
            ])
          : k(f, [
              LABELS2.YELLOW,
              realtime.x,
              realtime.y,
              LABELS2.YELLOW,
              LABELS2.YELLOW,
              realtime.home,
              LABELS2.RED,
              LABELS2.YELLOW,
              realtime.stay,
              LABELS2.RED,
              LABELS2.YELLOW,
              realtime.left,
            ])
        : "";
    }
  };
function c(dead) {
  return dead.length === 0 ? LABELS["无"] : dead.map((item) => "[" + item + "]").join(",");
}
function R(record) {
  return k(LABELS[BANGHUI_MSG_RECEIVED_PROXY + "炮弹成功发射"], [
    record.x,
    record.y,
    c(record.hurt),
    c(record.dead),
  ]);
}
function b(damage) {
  return k(LABELS["Banghui_GongchengGongchengchePanelMediator#减生命"], [damage]);
}
function y(l) {
  let date = new Date(l.at),
    w = date.getFullYear() + "-" + (date.getMonth() + 1) + "-" + date.getDate(),
    joined = l.attack.map((item) => item + "<br>").join("");
  return (
    "<textformat leading = '6'>" +
    w +
    "    20:00-21:00<br><font color='" +
    LABELS2.BLUE +
    "\x27>" +
    a(l.defend) +
    "</font><br><font color='" +
    LABELS2.RED +
    "\x27>" +
    d(joined) +
    "</font></textformat>"
  );
}
function a(l) {
  return String(l).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function d(joined) {
  return joined.split("<br>").map(a).join("<br>");
}
var p = "SumbitGongChengPanel#襄阳攻城战将在每周三举行您今日申请成功则会被安排在年月日申请",
  $ = LABELS[p].replace("19-20:00 Thứ Bảy", "20-21:00 Chủ Nhật");
function E(now) {
  let date = new Date(now);
  return (
    "<textformat leading='0.1'>" +
    k($.replace(/<\s*textformat[^>]*>/i, ""), [
      LABELS2.GREEN,
      date.getFullYear(),
      date.getMonth() + 1,
      date.getDate(),
      LABELS2.RED,
    ]) +
    "</textformat>"
  );
}
function L(l, q, w) {
  let x = "RevenuePanel#";
  return (
    "<textformat leading='0.5'><font color='" +
    LABELS2.ORANGE +
    "\x27>" +
    LABELS[x + "4"] +
    "</font><br>" +
    k(LABELS[x + "5"], [LABELS2.GREEN, q]) +
    k(LABELS[x + "6"], [LABELS2.RED, w]) +
    k(LABELS[x + "7"], [LABELS2.ORANGE]) +
    k(LABELS[x + "8"], [LABELS2.GREEN, l])
  );
}
function v() {
  let l = "RevenuePanel#";
  return (
    "<textformat leading='0.1'>" +
    k(LABELS[l + "5"], [LABELS2.GREEN]) +
    k(LABELS[l + "6"], [LABELS2.RED]) +
    k(LABELS[l + "7"], [LABELS2.ORANGE]) +
    k(LABELS[l + "8"], [LABELS2.GREEN]) +
    "</textformat>"
  );
}
function M(html) {
  let htmls = [],
    w = /<p[^>]*>([\s\S]*?)<\/p>/gi,
    match;
  for (; (match = w.exec(html)) !== null;) {
    htmls.push(match[1]);
  }
  if (htmls.length === 0 && html !== "") {
    htmls.push(html);
  }
  return htmls;
}
export {
  LABELS as a,
  SiegeLabels as b,
  R as c,
  b as d,
  y as e,
  $ as f,
  E as g,
  L as h,
  v as i,
  M as j,
};
