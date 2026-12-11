var LABELS = Object.freeze({
  人物属性: "Thuộc tính",
  角色: "Nhân vật",
  功法: "Công pháp",
  兵器: "Binh khí",
  基础: "Cơ bản",
  确定: "Đồng ý",
  推荐: "Đề cử ",
  当前经验: "Kinh nghiệm",
  本级经验: "Exp cấp này",
  当前真气: "Chân khí hiện tại",
  修炼上限: "Giới hạn tu luyện",
  帮派: "Bang",
  配偶: "Phối ngẫu",
  需要真气: "Chân khí",
  生命: "SL",
  内力: "NL",
  体力: "TL",
  "攻\u3000\u3000击": "Tấn công",
  "防\u3000\u3000御": "Phòng thủ",
  "暴\u3000\u3000击": "Bạo kích",
  "闪\u3000\u3000避": "Né tránh",
  攻击速度: "Tốc độ đánh",
  移动速度: "Tốc độ chạy",
  进攻型: "T.công",
  防御型: "P.thủ",
  轻身型: "T.pháp",
  健体型: "S.khỏe",
  等级在60级以上的玩家将拥有更多战斗属性:
    "Người chơi trên cấp 60 sẽ có thêm nhiều thuộc tính chiến đấu",
  "很抱歉，未开启功能": "Tính năng hiện chưa mở",
  无: "(không)",
  少林派: "Thiếu Lâm",
  全真教: "Toàn Chân",
  古墓派: "Cổ Mộ",
  桃花岛: "Đào Hoa",
  白驼山: "Bạch Đà",
  明教: "Minh Giáo",
  请选择头像: "Chọn hình đại diện",
  点击头像可更换头像: "Nhấp đổi hình đại diện",
  战纹属性: "Thuộc tính Chiến Văn",
  攻击增强比例: "Tăng tấn công",
  伤害反弹比例: "Tăng phản đòn",
  忽视防御比例: "Bỏ qua phòng thủ",
  伤害减免比例: "Giảm sát thương",
  抵抗加成: "Kháng tăng",
  爆击伤害减免比例: "Giảm ST Bạo Kích",
  暗器伤害减免比例: "Giảm ST Ám Khí",
  抵抗对方暗器几率: "Kháng Ám Khí",
  抵抗对方弓箭几率: "Kháng Cung Tiễn",
  抵抗丹田武学几率: "Kháng Đan Điền",
  拥有声望点数: "Danh vọng hiện có",
  襄阳城战声望: "DV thành chiến TD",
  城战声望商店: "DV Thành Chiến",
  鼠标放到属性上可查看注解: "  Rê chuột đến tên TT xem chú thích",
  "Attribute#人物基本属性标题":
    "<textformat leading='0'>Tên:                                        Cấp:                                      Phái:<br>Bang:                             Phối ngẫu:                            Thành tựu:<br>Kinh nghiệm:                                      Chân khí:",
  "Attribute#生命内力体力": "<textformat leading='2'>SL<br>NL<br>TL</textformat>",
  "Attribute#攻击防御暴击闪避":
    "<textformat leading='6'>Tấn công<br>Phòng thủ<br>Bạo kích<br>Né tránh<br><font color='$0'>Tốc độ đánh<br>Tốc độ chạy</font></textformat>",
  "Attribute#进攻型防御型轻身型健体型潜能点":
    "<textformat leading='13'>T.công<br>P.thủ<br>T.pháp<br>S.khỏe<br>T.năng</textformat>",
  "Attribute#潜能点": "T.năng",
  "Attribute#帮派提示信息":
    "<textformat leading=''><font color='$0'>Sau khi gia nhập có thể học võ học bang hội, nhận nhiệm vụ bang hội<br></font><font color='$1'>Có thể tham gia Công Thành Chiến<br></font></textformat>",
  "Attribute#配偶提示信息":
    "<textformat leading=''><font color='$0'>Sau khi kết hôn có thể học võ học phu thê, nhận nhiệm vụ phu thê<br></font><font color='$1'>Có thể tham gia những trận pháp phó bản chỉ dành cho phu thê<br></font></textformat>",
  "Attribute#当前经验提示信息":
    "<textformat leading=''><font color='$0'>Cách nhận:<br>Treo máy đánh quái, hoàn thành nhiệm vụ hàng ngày, ngồi thiền, bế quan<br></font><font color='$1'>Sau khi lên cấp, nhân vật có thể sử dụng trang bị và thú cưỡi cấp cao, giúp nhân vật trở nên mạnh mẽ.<b",
  "Attribute#在线打坐，离线闭关均可以获得真气":
    "<textformat leading=''><font color='$0'>Cách nhận:<br>Ngồi thiền, bế quan<br>Khi đạt mức tối đa sẽ không thể nhận thêm<br></font><font color='$1'>Có thể dùng để:<br>Tăng cấp võ công, đả thông kinh mạch, cường hóa trang bị</font></textformat>",
  "Attribute#生命为0将会死亡复活":
    "<textformat leading=''><font color='$0'>Thể hiện sự tồn tại của bạn, khi SL=0 sẽ tử vong hồi sinh<br></font></textformat>",
  "Attribute#使用武功攻击时将会消耗内力":
    "<textformat leading=''><font color='$0'>Khi tấn công bằng võ công sẽ tiêu hao NL<br></font></textformat>",
  "Attribute#使用轻功跳跃时将会消耗体力":
    "<textformat leading=''><font color='$0'>Khi nhảy bằng khinh công sẽ tiêu hao TL<br></font></textformat>",
  "Attribute#攻击值越高则战斗中造成的伤害越大":
    "<textformat leading=''><font color='$0'>Điểm tấn công càng cao sẽ gây sát thương càng nhiều<br></font></textformat>",
  "Attribute#防御值越高则战斗中受到的伤害越小":
    "<textformat leading=''><font color='$0'>Điểm phòng thủ càng cao sát thương phải chịu càng ít<br></font></textformat>",
  "Attribute#爆击值越高则战斗中出现爆击的几率越大":
    "<textformat leading=''><font color='$0'>Điểm bạo kích càng cao thì xác suất xuất hiện bạo kích càng lớn<br></font></textformat>",
  "Attribute#闪避值越高则战斗中出现闪避的几率越大":
    "<textformat leading=''><font color='$0'>Điểm né tránh càng cao xác xuất né tránh càng lớn<br></font></textformat>",
  "Attribute#攻击速度值越高则出招的速度就会越快":
    "<textformat leading=''><font color='$0'>Tốc độ đánh càng cao thì tốc độ xuất chiêu càng nhanh<br></font></textformat>",
  "Attribute#移动速度值越高则跑动或跳跃时的速度就会越快":
    "<textformat leading=''><font color='$0'>Điểm tốc độ di chuyển càng cao thì tốc độ chạy và nhảy càng nhanh<br></font></textformat>",
  "Attribute#进攻型加点将提高您的攻击力":
    "<textformat leading=''><font color='$0'>Cộng điểm tấn công sẽ tăng tấn công<br></font><font color='$1'>Có thể đến chỗ NPC \"Thần Y\" ở Tương Dương tẩy điểm, trước cấp 30 được miễn phí<br></font></textformat>",
  "Attribute#防御型加点将提高您的防御力":
    "<textformat leading=''><font color='$0'>Cộng điểm phòng thủ sẽ tăng phòng thủ<br></font><font color='$1'>Có thể đến chỗ NPC \"Thần Y\" ở Tương Dương tẩy điểm, trước cấp 30 được miễn phí<br></font></textformat>",
  "Attribute#轻身型加点将提高您的闪避和爆击能力":
    "<textformat leading=''><font color='$0'>Cộng điểm thân pháp sẽ tăng Né tránh và Bạo kích<br></font><font color='$1'>Có thể đến chỗ NPC \"Thần Y\" ở Tương Dương tẩy điểm, trước cấp 30 được miễn phí<br></font></textformat>",
  "Attribute#健体型加点将提高生命，内力与体力值":
    "<textformat leading=''><font color='$0'>Tăng thêm điểm SL, NL và TL<br></font><font color='$1'>Có thể đến chỗ NPC \"Thần Y\" ở Tương Dương tẩy điểm, trước cấp 30 được miễn phí<br></font></textformat>",
  "Attribute#人物升级后将获得一定数量的潜能点":
    "<textformat leading=''><font color='$0'>Lên cấp nhận được điểm tiềm năng nhất định<br></font><font color='$1'>Tìm \"Thần Y\" ở Tương Dương tẩy điểm, trước cấp 30 miễn phí<br></font></textformat>",
  "Attribute#将剩余的潜能点全部分配到进攻型":
    "<textformat leading=''><font color='$0'>Tất cả điểm tiềm năng còn lại phân phối vào tấn công<br></font><font color='$1'>Có thể đến chỗ NPC \"Thần Y\" ở Tương Dương tẩy điểm, trước cấp 30 được miễn phí<br></font></textformat>",
  "Attribute#将1点潜能点分配到进攻型":
    "<textformat leading=''><font color='$1'>Phân chia 1 điểm tiềm năng vào loại tấn công<br></font><font color='$1'>Có thể đến chỗ NPC \"Thần Y\" ở Tương Dương tẩy điểm, trước cấp 30 được miễn phí<br></font></textformat>",
  "Attribute#将未确定分配的1个点数还原到潜能点上":
    "<textformat leading=''><font color='$0'>Đưa điểm tiểm năng chưa phân phối trở về trạng thái ban đầu<br></font><font color='$1'>Có thể đến chỗ NPC \"Thần Y\" ở Tương Dương tẩy điểm, trước cấp 30 được miễn phí<br></font></textformat>",
  "Attribute#将全部未确定分配的点数还原到潜能点上":
    "<textformat leading=''><font color='$0'>Tất cả điểm tiềm năng chưa phân phối trở về trạng thái ban đầu<br></font><font color='$1'>Có thể đến chỗ NPC \"Thần Y\" ở Tương Dương tẩy điểm, trước cấp 30 được miễn phí<br></font></textformat>",
  "Attribute#将剩余的潜能点全部分配到防御型":
    "<textformat leading=''><font color='$0'>Tất cả điểm tiềm năng còn lại phân phối vào phòng thủ<br></font><font color='$1'>Có thể đến chỗ NPC \"Thần Y\" ở Tương Dương tẩy điểm, trước cấp 30 được miễn phí<br></font></textformat>",
  "Attribute#将1点潜能点分配到防御型":
    "<textformat leading=''><font color='$0'>Tất cả điểm tiềm năng chưa phối trở về trạng thái ban đầu<br></font><font color='$1'>Có thể đến chỗ NPC \"Thần Y\" ở Tương Dương để tẩy điểm, dưới cấp 30 sẽ được miễn phí<br></font></textformat>",
  "Attribute#将剩余的潜能点全部分配到轻身型":
    "<textformat leading=''><font color='$0'>Tất cả điểm tiềm năng còn lại phân phối vào thân pháp<br></font><font color='$1'>Có thể đến chỗ NPC \"Thần Y\" ở Tương Dương tẩy điểm, trước cấp 30 được miễn phí<br></font></textformat>",
  "Attribute#将1点潜能点分配到轻身型":
    "<textformat leading=''><font color='$0'>Phân chia 1 điểm tiềm năng vào thân pháp<br></font><font color='$1'>Có thể đến chỗ NPC \"Thần Y\" ở Tương Dương tẩy điểm, trước cấp 30 được miễn phí<br></font></textformat>",
  "Attribute#将剩余的潜能点全部分配到健体型":
    "<textformat leading=''><font color='$0'>Tất cả điểm tiềm năng còn lại phân phối vào sức khỏe<br></font><font color='$1'>Có thể đến chỗ NPC \"Thần Y\" ở Tương Dương tẩy điểm, trước cấp 30 được miễn phí<br></font></textformat>",
  "Attribute#将1点潜能点分配到健体型":
    "<textformat leading=''><font color='$0'>Phân chia 1 điểm tiềm năng vào sức khỏe<br></font><font color='$1'>Có thể đến chỗ NPC \"Thần Y\" ở Tương Dương tẩy điểm, trước cấp 30 được miễn phí<br></font></textformat>",
  "Attribute#将未确定分配的1个点数还原到潜能点上2":
    "<textformat leading=''><font color='$0'>Đưa điểm tiểm năng chưa phân phối trở về trạng thái ban đầu<br></font><font color='$1'>Có thể đến chỗ NPC \"Thần Y\" ở Tương Dương tẩy điểm, trước cấp 30 được miễn phí<br></font></textformat>",
  "Attribute#将全部未确定分配的点数还原到潜能点上2":
    "<textformat leading=''><font color='$0'>Tất cả điểm tiềm năng chưa phân phối trở về trạng thái ban đầu<br></font><font color='$1'>Có thể đến chỗ NPC \"Thần Y\" ở Tương Dương tẩy điểm, trước cấp 30 được miễn phí<br></font></textformat>",
  "Attribute#分配潜能点之后，点确定按钮让分配方案生效":
    "<textformat leading=''><font color='$0'>Sau khi phân phối điểm tiềm năng, nhấp vào nút đồng ý<br></font></textformat>",
  "Attribute#推荐新手":
    "<textformat leading=''><font color='$0'>Nếu bạn chưa có kinh nghiệm, có thể nhờ hệ thống phân phối giúp.<br></textformat>",
  "Attribute#经验获得途径":
    "<font color='$0'>Cách nhận:<br>Treo máy đánh quái, hoàn thành nhiệm vụ hàng ngày, ngồi thiền, bế quan<br></font><font color='$1'>Sau khi lên cấp, nhân vật có thể mặc vào những trang bị mạnh hơn, bắt được những con thú cưỡi thật khủng<br>Qua đó tăng sức mạnh, mở khóa kỹ năng mới và tham gia các hoạt động khó hơn trong game.",
  "Attribute#真气获得途径":
    "<font color='$0'>Cách nhận:<br>Ngồi thiền, bế quan<br>Khi đạt mức tối đa sẽ không thể nhận thêm<br></font><font color='$1'>Có thể dùng để:<br>Tăng cấp võ công, đả thông kinh mạch, cường hóa trang bị</font></textformat>",
  "OtherAttributeCanvas#攻击增强比例提示":
    "<font color='$0'>Khi chiến đấu, tăng sức tấn công theo tỷ lệ nhất định<br></font><font color='$1'>Nhận được khi dùng [Đồ Chiến Văn] khắc \"Thanh Long Chiến\" lên trang bị.<br></font><font color='$2'>[Thần long hiện thế, thiên quân thoái tị]</font>",
  "OtherAttributeCanvas#伤害反弹比例提示":
    "<font color='$0'>Khi chiến đấu, có xác suất phản đòn sát thương theo tỷ lệ nhất định<br></font><font color='$1'>Nhận được khi dùng [Đồ Chiến Văn] khắc \"Chu Tước Chiến\" lên trang bị;<br>nếu đạt đến cấp [Thần Lực Quán Thể] có thể tăng tỷ lệ phản đòn.<br></f",
  "OtherAttributeCanvas#忽视防御比例提示":
    "<font color='$0'>Khi chiến đấu, có xác suất giảm phòng thủ của đối phương theo tỷ lệ nhất định<br></font><font color='$1'>Nhận được khi dùng [Đồ Chiến Văn] khắc \"Bạch Hổ Chiến\" lên trang bị.<br></font><font color='$2'>[Hổ tiếu sơn lâm, độc cô cầu bại]</fo",
  "OtherAttributeCanvas#伤害减免比例提示":
    "<font color='$0'>Khi chiến đấu, có xác suất giảm sát thương, giúp tăng khả năng sinh tồn và khả năng chiến đấu trên chiến trường<br></font><font color='$1'>Nhận được khi dùng [Đồ Chiến Văn] khắc \"Huyền Vũ Chiến\" lên trang bị;<br>nếu đạt đến cấp [Bất Hoại]",
  "OtherAttributeCanvas#爆击伤害减免比例提示":
    "Khi chịu sát thương Bạo Kích, có tỷ lệ miễn giảm sát thương nhất định",
  "OtherAttributeCanvas#暗器伤害减免比例提示":
    "Khi chịu sát thương Ám Khí, có tỷ lệ miễn giảm sát thương nhất định",
  "OtherAttributeCanvas#抵抗对方暗器几率提示":
    "Thuộc tính này giúp giảm đáng kể xác suất bị tấn công bằng Ám Khí",
  "OtherAttributeCanvas#抵抗对方弓箭几率提示":
    "Thuộc tính này giúp giảm đáng kể xác suất bị tấn công bằng Cung Tiễn",
  "OtherAttributeCanvas#抵抗丹田武学几率":
    "Thuộc tính này giúp giảm đáng kể xác suất bị tấn công bằng Đan Điền",
  "OtherAttributeCanvas#襄阳城战声望提示":
    "<textformat leading=''><font color='$0'>Bạn nhận được danh vọng thành chiến tích lũy qua chiến đấu ở Tương Dương<br>có thể mua nguyên liệu và trang bị ở khu danh vọng<br><font color='$1'>Không nên tích trữ danh vọng vì sẽ được tạo mới vào 7:00 thứ hai hàn",
  装备: "Trang bị",
  战纹: "Chiến Văn",
  弓箭: "Cung tiễn",
  肉身: "Rèn luyện",
  "MyConsort#弹出详细资料": "Xem chi tiết",
  "你有新的潜能点可支配。": "Có điểm tiềm năng mới.",
  "Fight_proxy#经验": "Kinh nghiệm +",
  "Fight_proxy#真气": "Chân khí +",
  城战声望: "Thành chiến",
  论剑声望: "Luận Kiếm",
  战魂: "Chiến hồn",
});
export { LABELS as a };
