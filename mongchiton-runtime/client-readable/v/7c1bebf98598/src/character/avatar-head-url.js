import { A as getHref } from "../core/environment.js";
var NUMBERS = [10, 30],
  VALUE_100 = 100,
  VALUE_20 = 20;
function p(sex, anhChon) {
  return NUMBERS[sex === 1 ? 1 : 0] + (anhChon < 10 ? anhChon : VALUE_100 + anhChon - 10);
}
function E(head) {
  let g = head | 0;
  if (g < VALUE_100 + 10 || g >= VALUE_100 + 40) {
    return "";
  }
  let h = g - VALUE_100;
  return getHref("img/brand/avatar-head_" + Math.floor(h / 10) + "_" + ((h % 10) + 10) + ".png");
}
export { NUMBERS as a, VALUE_100 as b, VALUE_20 as c, p as d, E as e };
