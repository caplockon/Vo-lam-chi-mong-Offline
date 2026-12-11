import { d as h } from "../ui-kit/item-tooltip-bindings.js";
import { i, s as buildMwBack, t as getTouch } from "../ui-kit/window-placement.js";
import { x as getSrc } from "../core/environment.js";
var NHIEM_VU = "Nhiệm vụ",
  VAN_TIEU_THUONG_NGAY_CUA_CA_NHAN = "Vận tiêu thường ngày của cá nhân",
  N = "Vận tiêu thường ngày của Bang hội",
  NANG_TIEU_XA = "Nâng Tiêu Xa",
  C = "Xin lỗi, chỉ có Bang chủ mới được xem tin và nâng cấp Tiêu Xa",
  MOI_CHON_TIEU_XA = "Mời chọn Tiêu Xa",
  CHON_DIEM_VAN_TIEU = "Chọn điểm vận Tiêu",
  XEM_LO_TRINH_TIEU = "Xem lộ trình Tiêu",
  NHAN_DIEU_KIEN_NHIEM_VU = "Nhận điều kiện nhiệm vụ:",
  textContent = "Phần thưởng hoàn thành nhiệm vụ: ",
  DEN_TIEU_CUC = "Đến Tiêu Cục",
  NHAN_NHIEM_VU_VAN_TIEU = "Nhận nhiệm vụ vận tiêu",
  GIOI_THIEU_VAN_TIEU = "Giới thiệu Vận tiêu",
  THUOC_TINH_TIEU_XA = "Thuộc tính Tiêu Xa:",
  MOI_PHUT_HOI_PHUC = "Mỗi phút hồi phục: ",
  TOC_DO_CHAY = "Tốc độ chạy: ",
  TIEU_XA_BI_CUOP_PHAT = "Tiêu Xa bị cướp, phạt:",
  U = "1. Tiêu bị cướp, trừ điểm cống hiến cá nhân vận tiêu:",
  DIEM = " điểm",
  H = "2. Tiêu bị cướp, trừ tiền bảo đảm vận tiêu của người vận tiêu nộp",
  B = "3. Tiêu bị cướp, trừ quỹ cống hiến B.H người vận tiêu 1 Lệnh Bài",
  D = "(Chú ý: Tiêu Xa dưới Đích Lô,cướp không được nhận thưởng)",
  CAP_NHAN_VAT = "Cấp nhân vật",
  DONG_TRONG_TUI_CA_NHAN = "Đồng trong Túi cá nhân: ",
  CONG_HIEN_CA_NHAN = "Cống hiến cá nhân: ",
  EXP = "Exp: ",
  CHAN_KHI = "Chân khí: ",
  DONG = " Đồng: ",
  textContent2 = "Chọn 1 phần thưởng đạo cụ cửa hàng",
  CO_VO_LAM_LENH_QUA_GIAO_TIEU_X2 = "Có Võ Lâm Lệnh: quà giao tiêu x2",
  VO_LAM_LENH_X2 = "Võ Lâm Lệnh x2",
  PHAN_THUONG = "Phần thưởng: ",
  Q = Object.freeze([
    { gold: true, text: "Vận tiêu cần chú ý: " },
    { text: "Trong lúc vận tiêu xin hãy lưu ý tập kích từ người chơi khác, " },
    { text: "nếu bị tập kích trước khi đến đích cũng xem là vận tiêu thất bại. " },
    { text: "Vận tiêu thất bại sẽ không trả lại phí đã nộp khi nhận tiêu, hãy cẩn thận." },
    { gold: true, text: "Quy tắc cướp tiêu:" },
    { text: "1. Cấp người chơi từ 50 trở lên mới được cướp tiêu." },
    { text: "2. Chỉ thể cướp Tiêu Xa trên mức Đích Lô mới được nhận thưởng." },
    { text: "3. Mỗi người chơi chỉ được cướp 5 lần Tiêu Xa mỗi ngày." },
  ]),
  DONG_Y = "Đồng ý",
  HUY = "Hủy",
  TEN_TIEU_XA = "Tên Tiêu Xa",
  DONG_Y_SUA = "Đồng ý Sửa",
  CAP_TIEU_XA = "Cấp Tiêu Xa",
  THUOC_TINH_TIEU_XA2 = "Thuộc tính Tiêu Xa",
  NANG_CAP_TIEU_HAO = "Nâng cấp tiêu hao",
  text = "Cấp Tiêu Xa càng cao, phần thưởng vận tiêu càng cao",
  NHAP_TEN_TIEU_XA = "Nhập tên Tiêu Xa",
  SL_TIEU_XA = "SL Tiêu Xa",
  TOC_DO_CHAY_CUA_TIEU_XA = "Tốc độ chạy của Tiêu Xa",
  TOC_DO_HOI_SL_CUA_TIEU_XA = "Tốc độ hồi SL của Tiêu Xa",
  KHONG_DE_TRONG_TEN_TIEU_XA = "Không để trống tên Tiêu Xa ",
  TEN_TIEU_XA_IT_NHAT_2_CHU = "Tên Tiêu Xa ít nhất 2 chữ",
  DONG2 = "Đồng",
  MOI_NHIEM_VU_VAN_TIEU_BANG_HOI = "Mời nhiệm vụ vận tiêu bang hội",
  NHAN_NHIEM_VU = "Nhận nhiệm vụ",
  MOI_VAN_TIEU_BANG_HOI_HANG_NGAY = "Mời Vận tiêu bang hội hằng ngày",
  BANG_CHU = "Bang chủ",
  DA_NHAN_NV_VAN_TIEU_BH = " đã nhận NV Vận tiêu BH",
  dn = "Mong có thể tham gia n.vụ Vận tiêu Bang",
  PHAN_THUONG_HOAN_THANH_NHIEM_VU = "Phần thưởng hoàn thành nhiệm vụ",
  EXP2 = "Exp",
  DONG3 = " đồng",
  CHAN_KHI2 = "Chân Khí",
  CHON_1_DAO_CU = "Chọn 1 đạo cụ",
  Gn = "Đếm ngược thời gian nhận nhiệm vụ",
  GIAY = " giây",
  QUA = "Quá",
  LABELS = Object.freeze([
    "Hiện đang trong trạng thái vận tiêu cá nhân",
    "Xác nhận hủy nhiệm vụ vận tiêu cá nhân lần này",
    "Có tham gia nhiệm vụ Vận tiêu bang hội hằng ngày không",
  ]),
  LABELS2 = Object.freeze([
    "Hiện đang trong phó bản",
    "Xác nhận rời khỏi phó bản",
    "Có tham gia nhiệm vụ Vận tiêu bang hội hằng ngày lần nầy không",
  ]),
  TRUYEN_TONG_DIA_DIEM_VAN_TIEU = "Truyền tống địa điểm vận tiêu",
  PHAN_THUONG_VAN_TIEU = "Phần thưởng vận tiêu",
  XIN_CHON_1_VAT_PHAM_THUONG = "Xin chọn 1 vật phẩm thưởng",
  THUONG_EXP = "Thưởng Exp",
  CONG_HIEN = "Cống hiến",
  HOAN_THANH_NHIEM_VU = "Hoàn thành nhiệm vụ",
  Un = "Ngài đã nhận nhiệm vụ Vận tiêu bang hội, đưa Tiêu Xa đến điểm đến trong 30 phút.",
  Xn = "Nhiệm vụ vận tiêu lần này thất bại, xin hủy nhiệm vụ trước rồi nhận lại.",
  Hn =
    "Trong $0 phút hãy trở về phạm vi $1 ô Tiêu Xa, nếu không sẽ thoát nhiệm vụ Vận tiêuụ<br>Vị trí Tiêu Xa: $2<br>Đếm ngược: $3 giây",
  VAN_TIEU_CA_NHAN = "Vận tiêu cá nhân",
  VAN_TIEU_BANG_HOI = "Vận tiêu bang hội",
  BANG_HOI = "Bang hội",
  Kn = "Đồng ý hủy nhiệm vụ Vận tiêu lần này?",
  $n = "Tương Dương Tổng Tiêu Đầu Hàn Nã Sơn nhờ các vị hiệp sĩ hộ tống tiêu xa đến: ",
  wn = "Tương Dương Tổng Tiêu Đầu Hàn Nã Sơn có chuyện cần nhờ, mau đến giúp đỡ",
  CO_BANG = "Cờ bang",
  LABELS3 = Object.freeze(["Tên", "Tọa độ", "Tên cờ bang", "Cấp", "Bang hội", "SL (cờ)"]),
  LABELS4 = Object.freeze(["Tất cả", "Bổn bang", "Bang", "Trống"]),
  CAM_CO_BANG = "Cắm cờ bang",
  CAM_CO_BANG_THANH_CONG = "Cắm cờ bang thành công",
  DOI_TEN_CO = "Đổi tên cờ",
  DOI_CO = "Đổi cờ",
  TEN_CO = "Tên cờ",
  CAP_CO_BANG = "Cấp cờ bang",
  NHAP_TEN_CO_MOI = "Nhập tên cờ mới: ",
  ot = "Đổi tên cờ bang cần 10000000 đồng\nTên cờ bang từ 2-6 chữ",
  TEN_CO_BANG_KHONG_DUOC_DE_TRONG = "Tên cờ bang không được để trống",
  TEN_CO_BANG_IT_NHAT_2_CHU = "Tên cờ bang ít nhất 2 chữ",
  GIUP_DO = "Giúp đỡ",
  THANG_CAP = "Thăng cấp",
  BANG_DA_CAM_CO = "Bang đã cắm cờ",
  TOI_DA_CO_THE_CAM_0_CO = "Tối đa có thể cắm $0 cờ",
  st = " cờ",
  TRONG = "Trống",
  KHAC = "Khác",
  CAP = "Cấp",
  Tt = "Cấp cờ bang đã đạt tối đa, không thể thăng cấp nữa",
  VAO_GIAO_DIEN_CO_BANG = "Vào giao diện cờ bang",
  THANG_CAP_BANG = "Thăng cấp Bang",
  NANG_CAP = "Nâng cấp",
  NANG_CAP_CO_DINH_CO = "Nâng cấp cố định cờ",
  MAU_CU = "Màu cũ",
  lt = "Tiền đồng:\nThanh Long:\nBạch Hổ:\nChu Tước:\nHuyền Vũ:",
  DO_VANG_XANH = "Đỏ:\nVàng:\nXanh:",
  mt = "Hãy chọn cờ bang cấp $0, bạn có thể chọn tiếp tục sử dụng cờ ban đầu để nâng cấp.",
  DOI = "Đổi",
  R_G_B = "R：\nG：\nB：",
  DO_VANG_XANH2 = "Đỏ:\nVàng:\nXanh:",
  It = "Bang hội đạt cấp $0,\ncó thể đổi cờ bang cấp $1.\n\nCần 20000000 đồng để đổi.",
  BANG_0 = "[Bang] $0",
  LABELS5 = Object.freeze({
    name: "Tên cờ: [$0]",
    guild: "Thuộc bang: [$0]",
    level: "Cấp cờ: [$0]",
    ownNear: "Gần đây có cờ của bang hội.",
    otherNear: "Gần đây có cờ của bang hội khác.",
    ownExp: "Trong phạm vi cờ bang, kinh nghiệm đánh quái được cộng thêm.",
    otherExp: "Thành viên bang ở gần kinh nghiệm đánh quái sẽ được cộng thêm.",
    dazuo: "Tăng tốc độ nhận kinh nghiệm và chân khí khi ngồi thiền",
  });
function Rt(s) {
  return String(Math.round(Number(s) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}
function St(s, list) {
  return s.replace(/\$(\d)/g, (a0, a1) => String(list[Number(a1)] ?? ""));
}
function p(s, className = "", textContent = "") {
  let element = document.createElement(s);
  if (className) {
    element.className = className;
  }
  if (textContent !== "") {
    element.textContent = textContent;
  }
  return element;
}
function yt(s, x, y, w, h) {
  s.style.left = x + "px";
  s.style.top = y + "px";
  if (w !== undefined) {
    s.style.width = w + "px";
  }
  if (h !== undefined) {
    s.style.height = h + "px";
  }
  return s;
}
function a(className, label, a0) {
  let a1 = p("button", className, label);
  a1.type = "button";
  a1.addEventListener("click", () => {
    a1.blur();
    a0();
  });
  return a1;
}
function g(list, A) {
  list.classList.toggle("hidden", A);
}
function L(list) {
  list.textContent = "";
}
function Mt(list, doVangXanh) {
  L(list);
  for (let textContent of String(doVangXanh).split(/<br\s*\/?>|\n/i)) {
    list.append(p("div", "", textContent));
  }
}
function buildLine(s) {
  let lineElement = p("div", "pt-line");
  for (let [first, second] of s) {
    lineElement.append(p("span", second || "", String(first)));
  }
  return lineElement;
}
function buildSlot(good) {
  let node = p("div", "pt-slot"),
    slotIconElement = p("div", "pt-slot-icon");
  if (good.icon > 0) {
    slotIconElement.style.backgroundImage =
      'url("' + getSrc("/res/data/ico_jpg/icon_" + Math.floor(good.icon) + ".jpg") + "\x22)";
  }
  node.append(slotIconElement);
  if (good.count > 1) {
    node.append(p("span", "pt-slot-count", String(good.count)));
  }
  h(node, () => good);
  node.dataset.item = String(good.id);
  return node;
}
function l(headElement, root) {
  let a0 = false,
    a1 = 0,
    a2 = 0;
  headElement.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || (event.target && event.target.tagName === "BUTTON")) {
      return;
    }
    let rect = root.getBoundingClientRect();
    a0 = true;
    a1 = event.clientX - rect.left;
    a2 = event.clientY - rect.top;
    headElement.setPointerCapture(event.pointerId);
  });
  headElement.addEventListener("pointermove", (event) => {
    if (!a0) {
      return;
    }
    let rect = root.getBoundingClientRect(),
      a6 = Math.max(0, window.innerWidth - rect.width),
      a7 = Math.max(0, window.innerHeight - 40);
    root.style.left = Math.min(Math.max(event.clientX - a1, 0), a6) + "px";
    root.style.top = Math.min(Math.max(event.clientY - a2, 0), a7) + "px";
    root.style.margin = "0";
  });
  let a3 = (event) => {
    if (a0) {
      a0 = false;
      headElement.releasePointerCapture(event.pointerId);
    }
  };
  headElement.addEventListener("pointerup", a3);
  headElement.addEventListener("pointercancel", a3);
}
function buildPanel(s, A) {
  let root = p("div", "pt-panel " + A.cls + " hidden");
  root.style.width = A.width + "px";
  root.style.height = A.height + "px";
  root.style.margin = -Math.round(A.height / 2) + "px 0 0 " + -Math.round(A.width / 2) + "px";
  let headElement = p("div", "pt-head pt-skin");
  headElement.append(p("span", "pt-title-text", A.title));
  let body = p("div", "pt-body pt-skin");
  body.style.height = A.height - 33 + "px";
  let record = {
      root: root,
      body: body,
      get visible() {
        return !root.classList.contains("hidden");
      },
      open() {
        if (getTouch()) {
          if (buildMwBack(root)) {
            i(root);
          }
        } else {
          root.style.left = "";
          root.style.top = "";
          root.style.margin =
            -Math.round(A.height / 2) + "px 0 0 " + -Math.round(A.width / 2) + "px";
        }
        root.classList.remove("hidden");
        i(root);
      },
      close() {
        if (!root.classList.contains("hidden")) {
          root.classList.add("hidden");
          if (A.onClose) {
            A.onClose();
          }
        }
      },
    },
    closeElement = a("pt-close", "", () => record.close());
  closeElement.setAttribute("aria-label", "Đóng");
  headElement.append(closeElement);
  root.append(headElement, body);
  l(headElement, root);
  s.appendChild(root);
  return record;
}
function buildLabel(s) {
  let text = p("span", "pt-label pt-drop-text", ""),
    btn = a("pt-drop-btn", "", () => g(list, !list.classList.contains("hidden"))),
    list = p("div", "pt-drop pt-skin hidden");
  return {
    text: text,
    btn: btn,
    list: list,
    set(a2, a3) {
      L(list);
      a2.forEach((item, index) => {
        let a6 = a("pt-drop-item" + (item.dim ? " is-dim" : ""), item.label, () => {
          g(list, true);
          s(index);
        });
        list.append(a6);
      });
      text.textContent = a2[a3] ? a2[a3].label : "";
    },
    close() {
      g(list, true);
    },
  };
}
export {
  p as a,
  yt as b,
  a as c,
  g as d,
  L as e,
  Mt as f,
  buildLine as g,
  buildSlot as h,
  buildPanel as i,
  buildLabel as j,
  NHIEM_VU as k,
  VAN_TIEU_THUONG_NGAY_CUA_CA_NHAN as l,
  N as m,
  NANG_TIEU_XA as n,
  C as o,
  MOI_CHON_TIEU_XA as p,
  CHON_DIEM_VAN_TIEU as q,
  XEM_LO_TRINH_TIEU as r,
  NHAN_DIEU_KIEN_NHIEM_VU as s,
  textContent as t,
  DEN_TIEU_CUC as u,
  NHAN_NHIEM_VU_VAN_TIEU as v,
  GIOI_THIEU_VAN_TIEU as w,
  THUOC_TINH_TIEU_XA as x,
  MOI_PHUT_HOI_PHUC as y,
  TOC_DO_CHAY as z,
  TIEU_XA_BI_CUOP_PHAT as A,
  U as B,
  DIEM as C,
  H as D,
  B as E,
  D as F,
  CAP_NHAN_VAT as G,
  DONG_TRONG_TUI_CA_NHAN as H,
  CONG_HIEN_CA_NHAN as I,
  EXP as J,
  CHAN_KHI as K,
  DONG as L,
  textContent2 as M,
  CO_VO_LAM_LENH_QUA_GIAO_TIEU_X2 as N,
  VO_LAM_LENH_X2 as O,
  PHAN_THUONG as P,
  Q,
  DONG_Y as R,
  HUY as S,
  TEN_TIEU_XA as T,
  DONG_Y_SUA as U,
  CAP_TIEU_XA as V,
  THUOC_TINH_TIEU_XA2 as W,
  NANG_CAP_TIEU_HAO as X,
  text as Y,
  NHAP_TEN_TIEU_XA as Z,
  SL_TIEU_XA as _,
  TOC_DO_CHAY_CUA_TIEU_XA as $,
  TOC_DO_HOI_SL_CUA_TIEU_XA as aa,
  KHONG_DE_TRONG_TEN_TIEU_XA as ba,
  TEN_TIEU_XA_IT_NHAT_2_CHU as ca,
  DONG2 as da,
  MOI_NHIEM_VU_VAN_TIEU_BANG_HOI as ea,
  NHAN_NHIEM_VU as fa,
  MOI_VAN_TIEU_BANG_HOI_HANG_NGAY as ga,
  BANG_CHU as ha,
  DA_NHAN_NV_VAN_TIEU_BH as ia,
  dn as ja,
  PHAN_THUONG_HOAN_THANH_NHIEM_VU as ka,
  EXP2 as la,
  DONG3 as ma,
  CHAN_KHI2 as na,
  CHON_1_DAO_CU as oa,
  Gn as pa,
  GIAY as qa,
  QUA as ra,
  LABELS as sa,
  LABELS2 as ta,
  TRUYEN_TONG_DIA_DIEM_VAN_TIEU as ua,
  PHAN_THUONG_VAN_TIEU as va,
  XIN_CHON_1_VAT_PHAM_THUONG as wa,
  THUONG_EXP as xa,
  CONG_HIEN as ya,
  HOAN_THANH_NHIEM_VU as za,
  Un as Aa,
  Xn as Ba,
  Hn as Ca,
  VAN_TIEU_CA_NHAN as Da,
  VAN_TIEU_BANG_HOI as Ea,
  BANG_HOI as Fa,
  Kn as Ga,
  $n as Ha,
  wn as Ia,
  CO_BANG as Ja,
  LABELS3 as Ka,
  CAM_CO_BANG as La,
  CAM_CO_BANG_THANH_CONG as Ma,
  DOI_TEN_CO as Na,
  DOI_CO as Oa,
  TEN_CO as Pa,
  CAP_CO_BANG as Qa,
  NHAP_TEN_CO_MOI as Ra,
  ot as Sa,
  TEN_CO_BANG_KHONG_DUOC_DE_TRONG as Ta,
  TEN_CO_BANG_IT_NHAT_2_CHU as Ua,
  GIUP_DO as Va,
  THANG_CAP as Wa,
  BANG_DA_CAM_CO as Xa,
  TOI_DA_CO_THE_CAM_0_CO as Ya,
  st as Za,
  TRONG as _a,
  KHAC as $a,
  CAP as ab,
  Tt as bb,
  VAO_GIAO_DIEN_CO_BANG as cb,
  THANG_CAP_BANG as db,
  NANG_CAP as eb,
  NANG_CAP_CO_DINH_CO as fb,
  MAU_CU as gb,
  lt as hb,
  DO_VANG_XANH as ib,
  mt as jb,
  DOI as kb,
  R_G_B as lb,
  DO_VANG_XANH2 as mb,
  It as nb,
  BANG_0 as ob,
  LABELS5 as pb,
  Rt as qb,
  St as rb,
};
