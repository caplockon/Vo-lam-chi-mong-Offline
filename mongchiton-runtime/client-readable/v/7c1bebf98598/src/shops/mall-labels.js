import {
  c as VALUE_1,
  d as VALUE_4,
  e as VALUE_5,
  f as VALUE_7,
  g as VALUE_12,
  h as VALUE_2,
} from "./mall-packets.js";
var CUA_HANG_NGUYEN_BAO = "Cửa hàng nguyên bảo",
  f = Object.freeze([
    { tab: VALUE_1, label: "Thông dụng" },
    { tab: VALUE_7, label: "Bảo thạch" },
    { tab: VALUE_4, label: "Hoạt động" },
    { tab: VALUE_5, label: "TPoint khoá" },
  ]),
  MOI_TRANG = "Mỗi trang",
  text = "",
  NUMBERS = Object.freeze([5, 10, 15, 20]),
  NUMBERS2 = Object.freeze([9, 12, 15]),
  TRUOC = "Trước",
  SAU = "Sau",
  GIA = "Giá",
  GOC = "Gốc",
  MUA = "Mua",
  NAP_THE = "Nạp thẻ",
  TPOINT = "TPoint",
  TPOINT_KHOA_HIEN_CO = "Tpoint khóa hiện có",
  name = "TPoint khóa là do hệ thống tặng, dùng để mua vật phẩm khóa trong cửa hàng.";
function S(bought, limit) {
  return "Hôm nay đã mua: " + bought + "/" + limit;
}
function getTextContent(resetIn) {
  let w = Math.max(Math.ceil(resetIn / 1000), 0),
    x = Math.floor(w / 3600),
    E = Math.floor((w % 3600) / 60),
    F = w % 60,
    J = (Q) => (Q < 10 ? "0" + Q : String(Q));
  return "Làm mới sau: " + J(x) + ":" + J(E) + ":" + J(F);
}
var HET_LUOT = "Hết lượt",
  MUA_DAO_CU = "Mua đạo cụ",
  GIA2 = "Giá：",
  SO_LUONG_MUA = "Số lượng mua：",
  NAP = "Nạp",
  LABELS = Object.freeze({ [VALUE_12]: "Tpoint", [VALUE_2]: "TPoint khoá" });
function getTextContent2(money) {
  return LABELS[money] + " cần dùng：";
}
function getTextContent3(money) {
  return LABELS[money] + " hiện có：";
}
function getTextContent4(money) {
  return "Không đủ " + LABELS[money] + ", hãy nạp thẻ";
}
function j(left) {
  return "Còn có thể mua [" + left + "]\x20";
}
function W(desc) {
  let list = [],
    list2 = [],
    F = /<\s*(\/?)\s*([a-zA-Z]+)([^>]*)>/g,
    J = 0,
    Q = (X) => {
      if (X === "") {
        return;
      }
      let text = X.replace(/&nbsp;/g, "\x20")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&amp;/g, "&");
      list.push({ text: text, color: list2.length > 0 ? list2[list2.length - 1] : null });
    },
    V = String(desc || "");
  for (let match = F.exec(V); match !== null; match = F.exec(V)) {
    Q(V.slice(J, match.index));
    J = match.index + match[0].length;
    let lowerCase = match[2].toLowerCase();
    if (lowerCase === "br") {
      Q("\x0a");
    } else {
      if (lowerCase === "font") {
        if (match[1] === "/") {
          list2.pop();
        } else {
          let match2 = /color\s*=\s*["']?\s*(#[0-9a-fA-F]{6})/i.exec(match[3]);
          list2.push(
            match2 ? match2[1].toLowerCase() : list2.length > 0 ? list2[list2.length - 1] : null,
          );
        }
      }
    }
  }
  Q(V.slice(J));
  return list;
}
export {
  CUA_HANG_NGUYEN_BAO as a,
  f as b,
  MOI_TRANG as c,
  text as d,
  NUMBERS as e,
  NUMBERS2 as f,
  TRUOC as g,
  SAU as h,
  GIA as i,
  GOC as j,
  MUA as k,
  NAP_THE as l,
  TPOINT as m,
  TPOINT_KHOA_HIEN_CO as n,
  name as o,
  S as p,
  getTextContent as q,
  HET_LUOT as r,
  MUA_DAO_CU as s,
  GIA2 as t,
  SO_LUONG_MUA as u,
  NAP as v,
  LABELS as w,
  getTextContent2 as x,
  getTextContent3 as y,
  getTextContent4 as z,
  j as A,
  W as B,
};
