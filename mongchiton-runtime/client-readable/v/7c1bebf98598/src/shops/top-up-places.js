import { a as buildTouch } from "../ui-kit/touch-mode.js";
import { g as regExp } from "../core/browser-support.js";
var NAP = "Nạp",
  i = "Chỉ nạp ở hai nơi này để được đảm bảo.",
  DI_TOI = "Đi tới",
  SAO_CHEP_LINK = "Sao chép link",
  DA_SAO_CHEP = "Đã sao chép",
  l = Object.freeze([
    { name: "Tự nạp tại trang thanh toán", host: "pay.tpl.vn", url: "https://pay.tpl.vn/" },
    { name: "Nạp qua CTV chính thức", host: "ctv.tepaylink.vn", url: "https://ctv.tepaylink.vn/" },
  ]);
function u(url, j = window) {
  j.open(url, "_blank", "noopener");
}
function v(g = window) {
  return buildTouch() || regExp.test((g.navigator && g.navigator.userAgent) || "");
}
export {
  NAP as a,
  i as b,
  DI_TOI as c,
  SAO_CHEP_LINK as d,
  DA_SAO_CHEP as e,
  l as f,
  u as g,
  v as h,
};
