import { a as q } from "./event-bus.js";
var K = "Không dùng chức năng này trong server liên server",
  LABELS = Object.freeze(["KeyQ", "KeyT", "KeyF", "KeyG", "KeyO", "KeyD", "KeyH", "KeyK", "KeyA"]),
  LABELS2 = Object.freeze([
    "achieve:open",
    "title:open",
    "daily:open",
    "depot:open",
    "equip:repair-open",
    "feast:open",
    "gift:open",
    "guild:open",
    "shop:open",
    "mall:open",
    "mentor:open",
    "biguan:open",
    "task:open",
    "partytask:open",
    "partytask:flag-open",
    "prestige:open",
    "siege:open",
    "attr:reset-open",
    "social:add-friend",
    "social:send-flower",
    "arena:open",
    "arena:open-hoason",
  ]),
  THICH_KHACH_KHONG_THE_VAO = "Thích khách không thể vào!",
  LABELS3 = Object.freeze([
    "partytask:open",
    "partytask:flag-open",
    "siege:open",
    "arena:open",
    "arena:open-hoason",
    "biguan:open",
    "depot:open",
    "shop:open",
    "mall:open",
    "prestige:open",
    "feast:open",
    "mentor:open",
    "social:add-friend",
    "social:send-flower",
  ]),
  LABELS4 = Object.freeze(["trochien", "biguan"]),
  d = Object.freeze(["KeyT"]),
  set = new Set(LABELS),
  set2 = new Set(d),
  i = () => false,
  l = () => false,
  u = () => {},
  set3 = new Set(),
  h = () => false,
  y = () => {},
  p = false;
function w(v, z, A) {
  i = typeof v == "function" ? v : () => false;
  u = typeof z == "function" ? z : () => {};
  l = typeof A == "function" ? A : () => false;
  _();
}
function D(s, v) {
  h = typeof s == "function" ? s : () => false;
  y = typeof v == "function" ? v : () => {};
}
function x() {
  try {
    return !!h();
  } catch {
    return false;
  }
}
function C() {
  return x() ? (y(THICH_KHACH_KHONG_THE_VAO), true) : false;
}
function O() {
  try {
    return t() && !!l();
  } catch {
    return false;
  }
}
function L(s) {
  return typeof s != "function" ? () => {} : (set3.add(s), s(t()), () => set3.delete(s));
}
function _() {
  let s = t();
  if (s !== p) {
    p = s;
    for (let v of set3) {
      try {
        v(s);
      } catch {}
    }
  }
}
q.gate("meridian:open", (s) => (!s || !s.tab || s.tab === "meridian") && a());
var set4 = new Set(LABELS2),
  set5 = new Set(LABELS3);
for (let e of new Set([...LABELS2, ...LABELS3])) {
  q.gate(e, () => (set4.has(e) && a()) || (set5.has(e) && C()));
}
function t() {
  try {
    return !!i();
  } catch {
    return false;
  }
}
function a() {
  return t() ? (u(K), true) : false;
}
function j(code) {
  return !set.has(code) || (set2.has(code) && O()) ? false : a();
}
export { LABELS4 as a, w as b, D as c, x as d, C as e, L as f, _ as g, t as h, a as i, j };
