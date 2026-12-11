import { t as getTouch, u as h } from "../ui-kit/window-placement.js";
import { C as i, s as LABELS2, x as k } from "../ui-kit/art-cache.js";
var LABELS = Object.freeze({
    战斗力评定: "Đánh giá sức chiến đấu",
    "姓名：": "Tên: ",
    "等级：": "Cấp: ",
    "帮派：": "Bang: ",
    "配偶：": "Phối ngẫu: ",
    "综合战力评定：": "Đánh giá tổng lực",
    "战力排名：": "Hạng lực chiến: ",
    "人物战斗力：": "Lực chiến nhân vật: ",
    "等级加成：": "Đẳng cấp cộng: ",
    "配偶加成：": "Phối ngẫu cộng: ",
    "潜能点加成：": "Tiềm năng cộng: ",
    "武学层数：": "Tầng võ học: ",
    "基础战斗力：": "Lực Chiến cơ bản: ",
    "肉身加成：": "Rèn Luyện cộng: ",
    "丹田加成：": "Đan Điền cộng: ",
    "经脉加成：": "Kinh Mạch cộng: ",
    "暗器加成：": "Ám Khí cộng: ",
    "弓箭加成：": "Cung Tiễn cộng: ",
    "洞箫加成：": "Động Tiêu cộng: ",
    "装备战斗力：": "Lực Chiến trang bị: ",
    "装备等级：": "Cấp trang bị cộng: ",
    "装备星级：": "Cấp sao trang bị cộng: ",
    "附加属性：": "Thuộc Tính cộng: ",
    "护身符加成：": "Hộ Thân Phù (Tăng): ",
    "装备颜色：": "Màu trang bị cộng: ",
    "宝石加成：": "Bảo Thạch cộng: ",
    "战纹加成：": "Chiến Văn cộng: ",
    "玉佩加成：": "Ngọc Bội cộng: ",
    "坐骑战斗力：": "Lực chiến thú cưỡi: ",
    "坐骑等级：": "Cấp Thú cưỡi cộng: ",
    "坐骑品级：": "Phẩm cấp Thú cưỡi cộng: ",
    "坐骑悟性：": "Ngộ tính Thú cưỡi cộng: ",
    "坐骑阶段：": "Giai đoạn thú cưỡi: ",
    "坐骑技能：": "Kỹ năng Thú cưỡi: ",
    "梦幻度：": "Độ Mộng Huyễn:  ",
    "潜能点：": "Tiềm năng cộng: ",
    "武学战斗力：": "Lực chiến đấu võ học: ",
    "降龙十八掌加成：": "GL 18 Chưởng cộng:  ",
    "独孤九剑加成：": "Độc Cô 9 Kiếm cộng: ",
    "易筋经：": "Dịch Cân Kinh cộng: ",
    神兵战斗力: "Lực Chiến Thần Binh",
    "点击展开，战斗力加成项": "Nhấp triển khai, lực chiến thêm dòng ",
    查看战斗力: "Xem lực chiến",
    "跨服服务器中，禁用此功能": "Không dùng chức năng này trong server liên server",
    少林: "Thiếu Lâm",
    全真: "Toàn Chân",
    古墓: "Cổ Mộ",
    桃花: "Đào Hoa",
    "【组合套装自动激活效果列表】": "[Danh sách trang bị tổ hợp tự động kích hoạt]",
    同阶套装效果: "Hiệu quả trang bị cùng cấp ",
    全紫套装效果: "Hiệu quả bộ trang bị Tím",
    满星套装效果: "Hiệu quả trang bị đầy sao",
    满镶嵌套装效果: "Hiệu quả trang bị khảm đầy　",
    满天生套装效果: "Hiệu quả trang bị đầy thiên sinh",
    "【已激活】": "[Đã mở rộng]",
    "CharAttributeOccultIco#未激活": "[Chưa mở rộng  Tiến độ $0/$1]",
    "CharAttributeOccultIco#同阶激活条件":
      "Điều kiện mở rộng: Số cấp trang bị trên người $0 giống nhau<br>    Hiệu quả: Né tránh+$1%, thể lực tối đa+$2%, ",
    "CharAttributeOccultIco#全紫激活条件":
      "Điều kiện mở rộng: Trên người có $0 món trang bị màu tím<br>    Hiệu quả: Bạo kích+$1%, Sinh lực+$2%, ",
    "CharAttributeOccultIco#满星激活条件":
      "Điều kiện mở rộng: Trên người có $0 trang bị đầy sao<br>    Hiệu quả: Tấn công+$1%, Phòng thủ+$2%",
    "CharAttributeOccultIco#满镶嵌激活条件1":
      "Điều kiện mở rộng: $0 trang bị trên người khảm 5 viên Đá Quý loại 5 trở lên<br>    Hiệu quả: nội lực tối đa+$2%",
    "CharAttributeOccultIco#满天生激活条件":
      "Điều kiện mở rộng: Thuộc tính thiên sinh trang bị trên người $0 là 100%<br>    Hiệu quả: Tất cả thuộc tính+$2%, riêng Sinh lực+$1%.<br>                    Tốc độ đánh và Tốc độ chạy không được tăng",
    "CharAttributeOccultIco#温馨提示":
      "Nhắc nhở:<br>Có thể đến Tương Dương gặp NPC Cường Hóa Trang Bị tiến hành cường hóa:<br>    Cường hóa và tẩy luyện trang bị → Được trang bị đầy sao<br>    Tái tạo thuộc tính → Được trang bị tím<br>    Tái tạo thuộc tính thiên → Được trang bị đầy thiên tính<br>Đến Tương Dương gặp NPC Ghép Đá Quý tiến hành ghép đá<br>    Đá sau khi ghép có thể miễn phí khảm lên trang bị và rút từ trang bị",
  }),
  FFFF00 = "#ffff00",
  m = "#1e90ff",
  N = "#00ff00",
  FF9912 = "#ff9912",
  A = "#5c5c5c",
  B0E0E6 = "#b0e0e6",
  VALUE_12 = 12,
  y = [
    ["同阶套装效果", "CharAttributeOccultIco#同阶激活条件", [12, 5, 5]],
    ["全紫套装效果", "CharAttributeOccultIco#全紫激活条件", [12, 5, 5]],
    ["满星套装效果", "CharAttributeOccultIco#满星激活条件", [12, 5, 5]],
    ["满镶嵌套装效果", "CharAttributeOccultIco#满镶嵌激活条件1", [12, 5, 5]],
    ["满天生套装效果", "CharAttributeOccultIco#满天生激活条件", [12, 10, 5]],
  ];
function f(o, third) {
  return String(o).replace(/\$(\d+)/g, (s, x) =>
    third[Number(x)] !== undefined ? String(third[Number(x)]) : s,
  );
}
function T(n) {
  return String(n)
    .split(/<br\s*\/?>/i)
    .map((item) => item.replace(/<[^>]*>/g, ""));
}
function w(counts) {
  return (counts || []).slice(0, y.length).filter((count) => count >= VALUE_12).length;
}
function H(counts) {
  let list = [];
  y.forEach(([first, second, third], index) => {
    let F = Math.max(0, Number((counts || [])[index]) || 0),
      G = F >= VALUE_12;
    list.push([
      { text: LABELS[first], color: G ? FFFF00 : m },
      {
        text: G ? LABELS["【已激活】"] : f(LABELS["CharAttributeOccultIco#未激活"], [F, VALUE_12]),
        color: G ? N : m,
      },
    ]);
    for (let text of T(f(LABELS[second], third))) {
      list.push([{ text: text, color: G ? FF9912 : A }]);
    }
  });
  for (let text of T(LABELS["CharAttributeOccultIco#温馨提示"])) {
    if (text !== "") {
      list.push([{ text: text, color: B0E0E6 }]);
    }
  }
  return list;
}
var Star = class {
  constructor(host) {
    this.counts = [];
    this.shownStar = -1;
    this.node = document.createElement("div");
    this.node.className = "pw-abs pw-star";
    this.tip = document.createElement("div");
    this.tip.className = "pw-star-tip hidden";
    i(this.tip, "backGroud", { mode: "slice" });
    let element = document.createElement("div");
    element.className = "pw-star-title";
    element.textContent = LABELS["【组合套装自动激活效果列表】"];
    this.body = document.createElement("div");
    this.body.className = "pw-star-body";
    this.tip.append(element, this.body);
    host.append(this.tip);
    this.node.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "touch") {
        this.show(event.clientX, event.clientY);
      }
    });
    this.node.addEventListener("pointermove", (event) => {
      if (event.pointerType !== "touch" && this.visible) {
        this.place(event.clientX, event.clientY);
      }
    });
    this.node.addEventListener("pointerleave", (event) => {
      if (event.pointerType !== "touch") {
        this.hide();
      }
    });
    this.node.addEventListener("click", (event) => {
      if (getTouch() || event.pointerType === "touch") {
        if (this.visible) {
          this.hide();
        } else {
          this.show(event.clientX, event.clientY);
        }
      }
    });
    if (typeof document < "u" && typeof document.addEventListener == "function") {
      document.addEventListener(
        "pointerdown",
        (event) => {
          if (
            this.visible &&
            (getTouch() || event.pointerType === "touch") &&
            !this.node.contains(event.target)
          ) {
            this.hide();
          }
        },
        true,
      );
    }
    this.set([]);
  }
  get visible() {
    return !this.tip.classList.contains("hidden");
  }
  set(o) {
    this.counts = Array.isArray(o) ? o : [];
    let shownStar = w(this.counts);
    if (shownStar !== this.shownStar) {
      this.shownStar = shownStar;
      k(this.node, LABELS2.UI, "ui.char.attribute.star." + shownStar, { mode: "background" });
    }
    if (this.visible) {
      this.render();
    }
  }
  render() {
    this.body.textContent = "";
    for (let o of H(this.counts)) {
      let element = document.createElement("div");
      element.className = "pw-star-line";
      for (let s of o) {
        let span = document.createElement("span");
        span.textContent = s.text;
        span.style.color = s.color;
        element.append(span);
      }
      this.body.append(element);
    }
  }
  show(o, q) {
    this.render();
    this.tip.classList.remove("hidden");
    this.place(o, q);
  }
  place(q, x) {
    let clientWidth = (this.tip.parentNode && this.tip.parentNode.clientWidth) || window.innerWidth,
      clientHeight =
        (this.tip.parentNode && this.tip.parentNode.clientHeight) || window.innerHeight,
      offsetWidth = this.tip.offsetWidth,
      offsetHeight = this.tip.offsetHeight,
      G = offsetWidth > clientWidth - q - 35 ? q - offsetWidth - 10 : q + 35,
      I = offsetHeight > clientHeight - x - 35 ? x - offsetHeight : x + 5;
    if (I < 0) {
      I = 20;
    }
    G = Math.max(0, G);
    this.tip.style.left = Math.round(G) + "px";
    this.tip.style.top = Math.round(I) + "px";
    h(this.tip);
  }
  hide() {
    this.tip.classList.add("hidden");
  }
};
export { LABELS as a, w as b, H as c, Star as d };
