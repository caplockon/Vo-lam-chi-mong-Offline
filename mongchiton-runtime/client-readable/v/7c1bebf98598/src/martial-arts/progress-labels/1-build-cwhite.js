var LABELS = Object.freeze({
  生命: "SL",
  内力: "NL",
  体力: "TL",
  攻击: "Công",
  防御: "Phòng",
  暴击: "Bạo",
  闪避: "Né",
  抵抗暗器: "Kháng ám khí",
  抵抗弓箭: "Kháng cung",
  生命上限: "Sinh lực",
  "门派武学包含：": "Võ học môn phái:",
  "江湖绝学包含：": "Võ học giang hồ: ",
  "其他绝学包含：": "Võ học khác:",
  "LiantiResManager#当前炼体境界描述":
    "Sử dụng $0 để cường hóa thân thể. Tìm $1 thông qua đánh $2 (sau khi có $3, nhấn chuột trái 2 lần để sử dụng).",
  "Lianti_MaincharLiantiPanelMediator#肉身境界": "Cảnh giới: <font color='$0'>[$1]</font>",
  "Lianti_MaincharLiantiPanelMediator#铸造状态":
    "\nTrạng thái rèn luyện: <font color='$0'>[Thành công]</font>",
  "Lianti_MaincharLiantiPanelMediator#铸造状态1":
    "\nTrạng thái rèn luyện: <font color='$0'>[Đang rèn luyện]</font>",
  "Lianti_MaincharLiantiPanelMediator#铸造状态2":
    "\nTrạng thái rèn luyện: <font color='$0'>[Thất bại]</font>",
  "Lianti_MaincharLiantiPanelMediator#境界描述": "\nMô tả: <font color='$0'>$1</font>",
  "Lianti_MaincharLiantiPanelMediator#境界提升":
    "\nTăng cảnh giới: Thuộc tính đạt tối đa, dùng [$2] để tăng lên cảnh giới [$4]",
  "Lianti_MaincharLiantiPanelMediator#提升肉身境界以便能够获得更多的属性加成":
    "Sử dụng ngay [$0] tăng cảnh giới để được cộng thêm nhiều thuộc tính\nCảnh giới tiếp theo: [$1]\nTối đa có thể tăng thêm: ",
  "Lianti_MaincharLiantiPanelMediator#炼体提升成功": "Tăng cấp luyện thể thành công!",
  "Lianti_MaincharLiantiPanelMediator#您选择了使用神奇菩提丹":
    "Sử dụng Bồ Đề Đơn thần kỳ, lần tăng này không tiêu hao Bồ Đề Đơn nào",
  "Lianti_MaincharLiantiPanelMediator#您的背包中没有神奇菩提丹":
    "Trong túi không có Bồ Đề Đơn thần kỳ",
  "Lianti_MaincharLiantiPanelMediator#您的包裹中没有足够突破道具已停止自动提升炼体":
    "Trong túi không đủ đạo cụ nâng cấp, dừng tự động tăng",
  "Lianti_MaincharLiantiPanelMediator#使用神奇菩提丹只能手动提升":
    "Dùng Bồ Đề Đơn thần kỳ chỉ có thể tăng bằng tay!",
  "SmithingBody#肉身境界提升简介":
    "<textformat leading='6'><font color='$0'>Cảnh giới hiện tại: </font><font color='$1'>[$2]</font><font color='$3'> Tối đa tăng đến: </font></textformat>",
  "SmithingBody#提升肉身境界": "Nâng cảnh giới",
  "SmithingBodyAdvanceCanvas#提升祝福值": "   Chúc phúc",
  "SmithingBodyAdvanceCanvas#菩提丹X颗":
    "<textformat leading='6'><font color='$0'>Lần này cần: </font><font color='$1'>Bồ Đề Xcái</font><br><font color='$2'>tỷ lệ thành công: XX%</font></textformat>",
  "SmithingBodyAdvanceCanvas#祝福值清零倒计时（6点清零）":
    "<font color='$0'>Mỗi lần tăng cảnh thất bại sẽ được tăng trị chúc phúc</font><br/><font color='$1'>Trị chúc phúc đạt 900 điểm sẽ lên cảnh giới</font><br/><font color='$2'>Chú ý: Trị chúc phúc được giữ qua ngày</font>",
  "SmithingBodyAdvanceCanvas#提升境界所需菩提丹为副本通关奖励":
    "Bồ Đề Đơn là phần thưởng phó bản  có ở Cửa Hàng hay nhận ở Sóc Báu.",
  "SmithingBodyAdvanceCanvas#购买": "Mua",
  "Dantian#丹田乃大乘武学之基石":
    "Đan Điền là căn cơ của võ học,<br>Tu luyện Đan Điền để tăng số tầng võ công, mức độ tu luyện võ học rất quan trọng!",
  "Dantian#丹田修炼等级：": "Cấp luyện Đan Điền:  ",
  "Dantian#丹田等级带来的人物属性加成：": "Thuộc tính cộng thêm: ",
  "Dantian#丹田等级带来的武学层数加成：": "Số tầng võ học cộng thêm: ",
  "Dantian#丹田等级对应可学新武学（需秘籍书）：":
    "Đẳng cấp Đan Điền ứng với võ công mới có thể học (Cần bí kíp): ",
  "Dantian#第一气旋：":
    "<textformat leading='6'><font color='$0'>Luồng khí 1:<br>Sau khi tăng cấp Đang Điền, luồng khí tạo thành sẽ thay đổi tương ứng</font><br><font color='$1'>Luồng khí 2:<br>Khi bạn kết hôn, luồng khí Đan Điền của phối ngẫu sẽ hiện</font><br><font color='$2'>",
  "Dantian#所有门派武学江湖绝学其他绝学":
    "<font color='$0'><u>Võ học môn phái</u>: </font>+$3 tầng   <font color='$1'><u>Võ học giang hồ</u>: </font>+$4 tầng  <font color='$2'><u>Võ học khác</u>: </font>+$5 tầng",
  "Dantian#丹田突破祝福值重要提示：":
    "<textformat leading=''><font color='$0'> Nhắc nhở nâng cấp Đan Điền：<br></font><font color='$1'> Nâng cấp Đan Điền thất bại sẽ tăng điểm chúc phúc；<br> Điểm chúc phúc càng cao tỷ lệ nâng cấp thành công lần sau sẽ cao。",
  "Dantian#顶级激活进度：": "Tiến độ kích hoạt<br>đỉnh: ",
  "Jingmai_MsgReceivedProxy#冲穴成功":
    "Xung huyệt thành công, thuộc tính tăng, người chơi xung quanh tăng kinh nghiệm",
  "Jingmai_MsgReceivedProxy#恭喜您成功打通一条经脉": "Bạn đã đả thông 1 kinh mạch",
  "DantianTupoCanvas#突破失败将会增加一定幅度的祝福值":
    "<textformat leading='3'><font color='$0'> Nâng cấp thất bại sẽ tăng điểm chúc phúc<br>Chúc phúc càng cao thì thành công càng cao</textformat>",
  已开始自动提升: "Đã bắt đầu tự động",
  已停止自动提升: "Đã đừng tự động",
  丹田气旋突破成功: "Nâng cấp Đan Điền thành công!",
  已开始自动突破: "Đã bắt đầu tự động nâng cấp",
  已停止自动突破: "Đã ngưng Tự động",
  "数量不足，已停止自动突破": "SL không đủ, đã ngưng tự động",
  "【闭关满12小时】": "[Bế quan đủ 12 giờ]",
  领取闭关收益: "Nhận lợi ích bế quan",
  "ImageLeadCanvas#恭喜您闭关已达12小时":
    "<textformat leading='6'><font color='$0'>Bế quan đủ 12 giờ<br>Hiệu quả bế quan:<br>[Kinh nghiệm] và [Chân khí] đã đầy<br><br></font><font color='$1'>Hãy nhận ngay.<br>Hệ thống sẽ tự tích lũy hiệu quả bế quan tiếp theo</font></textformat>",
  "AffirmancePanel#闭关设定与收益": "Thiết lập bế quan",
  "AffirmancePanel#确认领取单倍闭关收益":
    "<textformat leading='4'><font color='$0'>Bạn muốn nhận kinh nghiệm?</font><br><font color='$1'>Nếu trong túi có 1 Bùa Bế Quan có thể nhận kinh nghiệm bế quan x2.</font></textformat>",
  "AffirmancePanel#消耗一个闭关令符":
    "<textformat leading='4'><font color='$0'>Tiêu hao 1 Bùa Bế Quan nhận kinh nghiệm x2?</font><br><font color='$1'>Nếu trong túi có 1 Bùa Bế Quan có thể nhận kinh nghiệm x2.</font></textformat>",
  "AffirmancePanel#单倍收益如下": "Phần thưởng x1",
  "AffirmancePanel#双倍收益如下": "Phần thưởng x2",
  "AffirmancePanel#人物经验值": "Kinh nghiệm:",
  "AffirmancePanel#人物真气储量": "Chân khí",
  "AffirmancePanel#购买": "Mua",
  "AffirmancePanel#领取单倍": "Nhận",
  "AffirmancePanel#领取双倍": "Nhận x2",
  "AffirmancePanel#我再想想": "Ta suy nghĩ lại",
  "Biguan_BiguanMediator#您的背包中没有闭关令符": "Khômg tìm thấy bùa bế quan trong hành trang.",
  "Biguan_BiguanMediator#闭关收益领取": "Nhận hiệu quả bế quan",
  "Biguan_MsgReceivedProxy#领取闭关收益成功":
    "Nhận hiệu quả bế quan thành công, kinh nghiệm tăng $0, chân khí tăng $1",
  "Biguan_MsgReceivedProxy#领取双倍闭关收益成功":
    "Nhận hiệu quả bế quan x2 thành công, kinh nghiệm tăng $0, chân khí tăng $1",
  "Venation#经脉重伤":
    "<font color='$0'>[$1] tổn thương kinh mạch: </font>Hiệu quả cộng thêm<br>của mạch này đã vô hiệu, thời gian còn: $2 phút $3 giây",
  "Venation#经脉重伤治疗":
    "Tổn thương kinh mạch có thể tìm người chơi khác trị giúp hoặc dùng [Hắc Ngọc Đoạn Tục Cao] để hồi phục ngay",
  "真龙护体激活进度：": "Tiến độ kích hoạt Chân Long Hộ Thể:",
  "攻击：": "Tấn công: ",
  "防御：": "Phòng Thủ: ",
  "血量：": "Sinh lực:",
  "暴击：": "Bạo kích:   ",
  "闪避：": "Né tránh: ",
  "真龙全通激活隐藏属性100%免疫弹指神通技能":
    "Chân Long Toàn Thông kích hoạt thuộc tính ẩn 100% miễn dịch Đạn Chỉ Thần Thông",
  "Venation#真龙总揽": "Toàn     bộ",
  "Venation#真龙·阳维": "Dương Duy",
  "Venation#真龙·阴维": "Âm      Duy",
  "Venation#真龙·阳跷": "DươngKiều",
  "Venation#真龙·阴跷": "Âm     Kiều",
  "Venation#真龙·带脉": "Đới    Mạch",
  "Venation#真龙·冲脉": "Xung  Mạch",
  "Venation#真龙·任脉": "Nhâm Mạch",
  "Venation#真龙·督脉": "Đốc   Mạch",
  神奇丹田武学丹: "Đan Điền Võ Học Đơn",
  "您当前丹田修炼等级：": "Cấp Đan Điền hiện tại:",
  "当前等级下可以学习丹田武学：": "Võ học Đan Điền có thể học với cấp hiện tại: ",
  "神奇丹田武学丹：": "Đan Điền Võ Học Đơn: ",
  "操作步骤：": "Các bước: ",
  学习: "Học",
  "一级【乾】": "Cấp 1 [Càn]",
  "二级【兑】": "Cấp 2 [Đoài]",
  "三级【离】": "Cấp 3 [Ly]",
  "四级【震】": "Cấp 4 [Chấn]",
  "五级【巽】": "Cấp 5 [Tốn]",
  "六级【坎】": "Cấp 6 [Khảm]",
  "七级【艮】": "Cấp 7 [Cấn]",
  "八级【坤】": "Cấp 8 [Khôn]",
  使用建议: "Đề nghị dùng",
  "DantianWuxueDanPanel#可以让您在不":
    "Có thể học bất kỳ một võ học Đan Điền nào mà không cần đến Sách Kỹ Năng",
  "DantianWuxueDanPanel#请在上述武学面板中选择":
    "1. Hãy chọn một trong những loại võ học Đan Điền chưa học<br>2. Sau khi chọn, nhấp nút Bắt đầu học, sẽ được học ngay<br>Trong quá trình học sẽ không mất bất kỳ Sách Kỹ Năng Đan Điền nào, nhưng sẽ mất 1 Đan Điền Võ Học Đơn",
  "DantianWuxuedanJianyiCanvas#丹田等级最高级为":
    'Cấp cao nhất của Đan Điền là "Cấp 8 [Khôn]", có thể học 8 loại võ học Đan Điền<br>khác nhau.Khi chưa đạt đến cấp cao nhất của việc tu luyện Đan Điền,chúng tôi<br>đề nghị tốt nhất nên đạt cấp cao nhất rồi hãy dùng Đan Điền Võ Học Đơn',
  已领悟: "Đã ngộ",
  开始领悟: "Bắt đầu",
  未领悟: "Chưa lĩnh ngộ",
  "生命：": "Sinh lực: ",
  "内力：": "Nội lực: ",
  "体力：": "Thể lực: ",
  "门派绝学：": "Phái: ",
  "江湖绝学：": "Giang Hồ: ",
  "其他绝学：": "Kỹ năng khác: ",
  层: "Tầng",
  境界说明: "cảnh giới nói rõ",
  "本境界获得属性提升：": "Cảnh giới này được tăng thuộc tính: ",
  "境界-位列仙班已激活": "Liệt Tiên Ban đã kích hoạt ",
  "境界-位列仙班特技:10%的几率触发无敌状态效果3秒；人物防御属性提升20%、生命属性提升50%": "",
  关闭面板: "Đóng giao diện",
  继续提升: "Tiếp tục",
  自动突破: "Tự động",
  停止突破: "Dừng",
  开始突破: "Nâng cấp",
  "突破祝福值：": "            Chúc phúc: ",
  "本次提升需要：": "Cần:",
  本: " Quyển",
  "本次提升成功率：": "Tỷ lệ thành công:",
  关闭: "Đóng",
  开始自动领悟: "Bắt đầu tự lĩnh ngộ",
  取消: "Hủy",
  "已开始自动领悟！": "Đã bắt đầu tự lĩnh ngộ!",
  "已停止自动领悟！": "Đã ngừng tự lĩnh ngộ!",
  "境界名称：": "Tên cảnh giới",
  "境界状态：": "Trạng thái cảnh giới: ",
  已突破: "Đã nâng cấp",
  尚未突破: "Chưa nâng cấp",
  不可突破: "Không thể nâng cấp",
  "突破前提（副本）：": "Tiền đề nâng cấp (phó bản): ",
  已达成: "Đạt",
  通过藏经阁第: "Thông qua Tàng Kinh Các thứ ",
  "突破前提（境界）：": "Tiền đề nâng cấp (cảnh giới): ",
  领悟上一境界: "Lĩnh ngộ cảnh giới trước",
  "突破方法：": "Cách nâng cấp:",
  "JingJieTuPoCanvas#突破失败将会增加一定幅度的祝福值祝福值越高则下次突破成功几率":
    "<textformat leading='4'><font color='$0'>Nâng cấp thất bại sẽ tăng điểm chúc phúc,<br>Điểm chúc phúc càng cao thì tỷ lệ nâng cấp<br>thành công lần sau càng cao.</font>",
  "JingJieTuPoCanvas#境界突破祝福值重要提示境界突破失败将会增加一定幅度的祝福值祝":
    "<textformat leading=''><font color='$0'>Gợi ý điểm chúc phúc nâng cấp cảnh giới: <br></font><font color='$1'>Nâng cấp cảnh giới thất bại sẽ tăng điểm chúc phúc;<br></font><font color='$2'>điểm chúc phúc càng cao xác suất nâng cấp thành công càng cao.<br><",
  "JingJieshuoming#朝廷积弱铁骑犯境大侠郭靖为救百姓于水火邀天下英雄于少林寺商讨":
    "<textformat leading='6'><font color='$0'>Triều đình suy yếu, giặc xâm phạm.Quách Tĩnh mời anh hùng đến Thiếu Lâm Tự bàn việc kháng Mông. <br>Trong thiên hạ, lấy 10 người mạnh nhất đưa vào Tàng Kinh Các đọc võ học<br>,thống lĩnh võ lâm kháng Mông. Lúc này,nhân sĩ đến Tàng Kinh Các khiêu chiến 10 đại hiệp<br>, người khiêu chiến thành công nhận được bí kíp trong Tàng Kinh Các, cơ hội nâng cao cảnh giới!<br></font><font color='$1'>1.  Từ[Hàng ngày] có thể vào Phó Bản cấp 60——Tàng Kinh Các<br>2. Tàng Kinh Các có 10 tầng, mỗi tầng do top 10 người chơi (ảnh)của server trấn thủ<br>3. Đánh bại người chơi (ảnh) của mỗi tầng, mới có thể nâng cao cảnh giới tương ứng mỗi tầng<br>4. Nâng cấp cảnh giới tầng trước, mới có thể nâng tầng tiếp theo, không thể nâng vượt cảnh giới<br>5. Nâng cấp cần thu thập đủ 《Tàng Kinh Bí Quyển》, nâng cấp thành công tăng thực lực rất nhiều<br></font>",
  "Dugujiujian_LingwuPanelMediator#您希望自动使用背包中的领悟道具领悟本阶招式1":
    "<font color='$0'>Muốn tự động dùng Đạo cụ lĩnh ngộ trong túi để nâng cấp chiêu thức không?</font>\n\n<font color='$1'>Hệ thống sẽ tự động dừng khi: \n1.Đạo cụ nâng cấp trong túi đã dùng hết\n2. Lĩnh ngộ thành công chiêu thức này\n3. Nhấp nút Ngừng lĩnh ngộ hoặc đóng giao diện Lĩnh ngộ</font>",
});
var i = "\x0a";
var LABELS2 = { meridian: "Mạch", lianti: "Rèn luyện", jingjie: "Cảnh Giới", dantian: "Đan điền" };
var e = "Hoàn thành nhiệm vụ phụ tuyến cấp 65 có thể tu luyện cấp kế tiếp";
var TOAN_BO = "Toàn bộ";
var LABELS3 = [
  "Dương Duy",
  "Âm Duy",
  "Dương Kiều",
  "Âm Kiều",
  "Đới Mạch",
  "Xung Mạch",
  "Nhâm Mạch",
  "Đốc Mạch",
];
var LABELS4 = [
  "Dương Duy:\nMột mạch trong kỳ kinh bát mạch, giúp \nkết nối các cơ quan lại với nhau.",
  "Âm Duy: đi từ bụng đến ngực\nlà mạch nối những cơ quan quan trọng\nnhư tim, bụng, đầu và cổ.",
  "Dương Kiều: nuôi dưỡng bộ phận đầu\nchi phối phần mắt, mặt, và các cơ quan\nvận động, chủ về dương.",
  "Âm Kiều: nuôi dưỡng bộ phận tai, chi phối\nphần mắt, mặt, và các cơ quan vận động,\nchủ về âm.",
  "Đới Mạch: kết nối Âm Dương Duy và\nÂm Dương Kiều, tăng cường sự kết nối\nvới các kinh mạch khác.",
  "Xung Mạch: điều tiết 12 kinh khí huyết\nbắt đầu từ bào trung, đi đến mặt trong của\ncột sống, gọi là [Kinh Lạc Chi Hải]",
  "Nhâm Mạch: chủ phần kinh mạch âm\nđiều tiết âm kinh khí huyết, gọi là\n[Âm Mạch Chi Hải]",
  "Đốc Mạch: chủ phần kinh mạch dương\nđiều tiết dương kinh khí huyết, gọi là\n[Dương Mạch Chi Hải]",
];
function buildCWhite(j, chanLong) {
  return [
    ["Đả thông kinh mạch sẽ tăng thuộc tính nhân vật và nhận thêm: " + j + "\x0a", "mr-c-white"],
    [
      chanLong
        ? "Khi toàn bộ mạch Chân Long được đả thông, tất cả cấp võ công sẽ được +3"
        : "Hãy nhấp vào huyệt cụ thể để bắt đầu đả thông.",
      "mr-c-orange",
    ],
  ];
}
function buildCGreen(add) {
  return [
    ["Đả thông kinh mạch tăng thêm:\n", "mr-c-green"],
    [
      "Tấn công: " +
        add[0] +
        " Phòng thủ: " +
        add[1] +
        " Bạo kích: " +
        add[2] +
        " Né tránh: " +
        add[3] +
        "\nSL: " +
        add[4] +
        " NL: " +
        add[5] +
        " TL: " +
        add[6] +
        "\x20",
      "mr-c-white",
    ],
  ];
}
export { LABELS, LABELS2, LABELS3, LABELS4, TOAN_BO, buildCGreen, buildCWhite, e, i };
