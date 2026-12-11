import { d as VALUE_20002 } from "./cannon-packets.js";
var NUMBERS = { rate: 0, sceneId: 0 };
function x(tax) {
  NUMBERS.rate = tax > 0 ? Math.floor(tax) : 0;
}
function c(g) {
  NUMBERS.sceneId = g || 0;
}
function o() {
  return NUMBERS.sceneId === VALUE_20002;
}
function r(price) {
  return price > 0 && NUMBERS.rate > 0 ? Math.floor((price * NUMBERS.rate) / 10000) : 0;
}
function f(price) {
  return o() ? r(price) : 0;
}
export { x as a, c as b, o as c, r as d, f as e };
