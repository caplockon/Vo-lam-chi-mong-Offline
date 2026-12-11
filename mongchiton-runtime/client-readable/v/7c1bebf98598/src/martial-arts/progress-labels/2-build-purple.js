import "./1-build-cwhite.js";
import { LABELS, i } from "./1-build-cwhite.js";
var k = [
  [
    "Huyệt vị ẩn chứa những tiềm năng đáng kinh ngạc\nHãy tích trữ chân khí thông qua ngồi thiền hay bế quan\nKhi lượng chân khí đã đủ, có thể đả thông huyệt đạo\nĐả thông huyệt đạo giúp tăng thêm điểm thuộc tính\n",
    "mr-c-green",
  ],
  [
    "Nếu toàn bộ kinh mạch được đả thông sẽ nhận thêm vô số thuộc tính, giúp nâng cao năng lực nhân vật",
    "mr-c-orange",
  ],
];
var b = [
  ["[Mạch Chân Long, đỉnh điểm của võ học]\n", "mr-c-orange"],
  [
    "Sau khi toàn bộ huyệt Chân Long được đả thông, tất cả cấp võ công đều được +3\nVí dụ: Cấp võ công hiện tại của bạn là 60, sau khi tăng lên sẽ là 63.",
    "mr-c-green",
  ],
];
function buildCBlue20(share) {
  return [
    [
      "Đả thông kinh mạch cần một lượng lớn chân khí, lượng chân\nkhí này mang lại nhiều điểm Exp cho những người xung quanh\n",
      "mr-c-blue20",
    ],
    ["Mỗi ngày có 24 lần nhận kinh nghiệm, hiện còn " + share + " lần", "mr-c-gold mr-t13"],
  ];
}
var y = "Tên huyệt:\nThuộc tính:\nChân khí cần:";
var NANG_CAP = "Nâng cấp";
var LABELS5 = ["Tấn công", "Phòng thủ", "Bạo kích", "Né tránh", "Sinh lực", "Nội lực", "Thể lực"];
function getTextContent(add) {
  let list = [];
  add.forEach((item, index) => {
    if (item) {
      list.push(LABELS5[index] + "\x20+" + item);
    }
  });
  return list.join("\x20");
}
var LABELS6 = {
  title: "Xung mạch",
  node: "Huyệt vị",
  gain: "Đả thông nhận được",
  have: "Chân khí hiện có",
  tip: "Xung huyệt sẽ tăng nhiều kinh nghiệm cho người bên cạnh,hãy cùng hảo hữu bên cạnh rồi hãy xung huyệt",
  tipDragon: "Khi xung mạch Chân Long điểm kinh nghiệm tăng gấp đôi bình thường",
  cost: "Tốn chân khí",
  odds: "Tỷ lệ thành công: ",
  use: "Dùng",
  useUnit: "KMĐN",
  item: "Đạo cụ:",
  itemNone: "Không cần",
  ok: "Xung huyệt",
};
var N = "Xung huyệt thất bại, hãy cố gắng hơn.";
var LABELS7 = {
  title: "Nâng cấp",
  cur: "Huyệt và mạch được đả thông, tăng thêm: ",
  keep: "Thuộc tính thêm ở Trúc Long sẽ giữ nguyên khi lên Chân Long",
  total: "Tổng thuộc tính nhận được khi đạt Chân Long: ",
  skill:
    "Toàn bộ huyệt Chân Long được đả thông, tất cả cấp võ công được +3\nVí dụ: Cấp võ công hiện tại của bạn là 60, sau\nkhi tăng lên sẽ là 63,\nsau này nếu cấp võ công tăng lên 61, sẽ được tăng lên 64",
};
function L(add) {
  return (
    "Tấn công: " +
    add[0] +
    " Phòng thủ: " +
    add[1] +
    " Bạo kích: " +
    add[2] +
    " Né tránh: " +
    add[3] +
    " \nSinh lực: " +
    add[4] +
    " Nội lực: " +
    add[5] +
    " Thể lực: " +
    add[6] +
    "\x20"
  );
}
function buildCYellow(breakLongChau, textContent, w) {
  return [
    [
      "Nâng cấp cần tiêu hao " +
        breakLongChau +
        " Long Châu, " +
        textContent +
        " chân khí\nXác suất: " +
        w +
        "%\x0a",
      "mr-c-yellow",
    ],
    ["Long Châu có thể đổi ở chỗ Sóc Báu hoặc thu thập tại [Doanh trại]", "mr-c-blue50"],
  ];
}
var LABELS8 = {
  title: "Tu luyện khí hải",
  cost: "Tu luyện cần tiêu hao: ",
  copper: "Đồng: ",
  odds: "Tỷ lệ thành công: ",
  zhenqi: "Chân khí: ",
  add: "Thêm: ",
  zhufu: "Chúc phúc: ",
  ok: "Tu luyện",
};
var LABELS9 = [
  "Sinh lực",
  "Nội lực",
  "Thể lực",
  "Công",
  "Phòng",
  "Tốc đánh",
  "Chạy",
  "Phản đòn",
  "Giảm đòn",
  "Tỷ lệ ám khí",
];
function getTextContent2(index, r, w) {
  return index === 7 || index === 8
    ? r + "%/" + w + "%"
    : index === 9
      ? Math.trunc((r / 10000) * 100 * 100) / 100 + "%/" + (w / 10000) * 100 + "%"
      : r + "/" + w;
}
var LABELS10 = {
  upgrade: "Nâng cảnh giới",
  item: "Bồ Đề Đơn",
  zhufu: "   Chúc phúc",
  start: "Bắt đầu",
  auto: "Tự động",
  stop: "Dừng",
  useMagic: "Dùng Bồ Đề Đơn Thần Kỳ",
  feed: "Dùng",
};
function buildCWhite2(j, itemCount, w, prob) {
  return [
    ["Cần:", "mr-c-white"],
    ["" + j + itemCount + " viên" + i, w ? "mr-c-green" : "mr-c-red"],
    ["Tỷ lệ thành công:" + prob / 100 + "%", "mr-c-white"],
  ];
}
var tip = [
  ["Mỗi lần tăng cảnh thất bại sẽ được tăng trị chúc phúc" + i, "mr-c-red"],
  ["Trị chúc phúc đạt 900 điểm sẽ lên cảnh giới" + i, "mr-c-green"],
  ["Chú ý: Trị chúc phúc được giữ qua ngày", "mr-c-yellow"],
];
var LABELS11 = [
  "Cấp 1 [Càn]",
  "Cấp 2 [Đoài]",
  "Cấp 3 [Ly]",
  "Cấp 4 [Chấn]",
  "Cấp 5 [Tốn]",
  "Cấp 6 [Khảm]",
  "Cấp 7 [Cấn]",
  "Cấp 8 [Khôn]",
];
var _ = LABELS["Dantian#第一气旋："].replace("Đang Điền", "Đan Điền");
var LABELS12 = {
  intro:
    "Đan Điền là căn cơ của võ học,\nTu luyện Đan Điền để tăng số tầng võ công, mức độ tu luyện võ học rất quan trọng!",
  level: "Cấp luyện Đan Điền:  ",
  upgrade: "Đẳng cấp nâng cấp",
  attr: "Thuộc tính cộng thêm: ",
  skill: "Số tầng võ học cộng thêm: ",
  learn: "Đẳng cấp Đan Điền ứng với võ công mới có thể học (Cần bí kíp): ",
  zhufu: "Chúc phúc: ",
  zhufuTip: "Nâng cấp thất bại sẽ tăng điểm chúc phúc\nChúc phúc càng cao thì thành công càng cao",
  need: "Cần:",
  unit: " viên",
  odds: "Tỷ lệ thành công:",
  start: "Nâng cấp",
  auto: "Tự động",
  stop: "Dừng",
  closed: "Chức năng chưa mở",
};
var V = {
  weilieGain:
    "Tăng thuộc tính nhân vật: Tấn công 8888, phòng thủ 5888, sinh lực 288888, bạo kích 288, né tránh 588",
};
var LABELS13 = {
  title: "Thiết lập bế quan",
  time: "Thời gian bế quan:",
  hour: "giờ",
  minute: "phút",
  tip: "Nhắc nhở: Dùng 1 Bùa Bế Quan lợi ích x2",
  gain: "Thu hoạch bế quan nhận được: ",
  exp: "Kinh nghiệm: ",
  zhenqi: "Chân khí",
  note: "Chú ý: Bế quan sau 12 giờ sẽ tự động dừng.\nHãy mau nhận để mở đợt bế quan kế tiếp.",
  full: "Bế quan đã đủ 12 giờ, lợi ích tạm dừng.\nHãy nhận phần thưởng để mở đợt bế quan sau.",
  claim: "Phần thưởng x1",
  claimDouble: "Phần thưởng x2",
  buy: "Mua lệnh bài",
  autoOpen: "Tự mở bế quan (sau khi nhận tự động bắt đầu đợt kế tiếp)",
  autoNote: "Chọn mục này dù không online vẫn nhận lợi ích.",
  autoLocked: "Máy chủ luôn tự mở đợt bế quan kế tiếp sau khi nhận thưởng.",
};
function buildPurple(now, max) {
  return [
    { text: "Chân khí: " + now + "/" + max + "\x0a", tone: "is-purple" },
    { text: "Ngồi thiền giúp tích tụ chân khí\n", tone: "is-yellow" },
    {
      text: "Chân khí có thể đả thông huyệt vị, thăng cấp võ công, luyện trang bị...\n",
      tone: "is-dodger",
    },
    { text: "Song tu hoặc bế quan giúp tích tụ chân khí nhanh hơn", tone: "is-green" },
  ];
}
export {
  L,
  LABELS10,
  LABELS11,
  LABELS12,
  LABELS13,
  LABELS5,
  LABELS6,
  LABELS7,
  LABELS8,
  LABELS9,
  N,
  NANG_CAP,
  V,
  _,
  b,
  buildCBlue20,
  buildCWhite2,
  buildCYellow,
  buildPurple,
  getTextContent,
  getTextContent2,
  k,
  tip,
  y,
};
