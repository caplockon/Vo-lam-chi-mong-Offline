import { e } from "../character/avatar-head-url.js";
import { B as j, C as n, s as LABELS4, x as q } from "../ui-kit/art-cache.js";
var LABELS = Object.freeze({
    hudTitle: "ui.main.team.title",
    leader: "ui.main.team.leader.ico",
    aloof: "ui.team.text.aloof",
    tip: "ui.scene.team.tip",
  }),
  LABELS2 = Object.freeze({
    1: "ui.login.select.char.ico.shaolin",
    2: "ui.login.select.char.ico.quanzhen",
    3: "ui.login.select.char.ico.gumu",
    4: "ui.login.select.char.ico.taohua",
  }),
  LABELS3 = Object.freeze({ 1: "Thiếu Lâm", 2: "Toàn Chân", 3: "Cổ Mộ", 4: "Đào Hoa" });
function getTextContent(party) {
  return LABELS3[party] || "";
}
function g(head, v = false) {
  return "ui.login.head.head_" + String(head).split("").join("_") + (v ? "_40" : "");
}
function buildArt(span, v) {
  v.then((result) => {
    if (result) {
      span.classList.add("has-art");
    }
  });
  return span;
}
function buildArt2(v, login, name, textContent, B) {
  let span = document.createElement("span");
  span.className = "tm-art " + v;
  span.textContent = textContent;
  return buildArt(span, q(span, login, name, B));
}
function A(r, v, textContent) {
  return buildArt2(r, LABELS4.UI, v, textContent);
}
function buildArt3(v, head, x = false) {
  let z = e(head);
  if (z) {
    let span = document.createElement("span");
    span.className = "tm-art has-art " + v;
    Object.assign(span.style, {
      backgroundImage: 'url("' + z + "\x22)",
      backgroundSize: "100% 100%",
      backgroundRepeat: "no-repeat",
    });
    return span;
  }
  return buildArt2(v, LABELS4.LOGIN, g(head, x), "", { fit: false });
}
function buildArt4(r, party) {
  let name = LABELS2[party];
  if (!name) {
    let span = document.createElement("span");
    span.className = "tm-art " + r;
    span.textContent = getTextContent(party);
    return span;
  }
  return buildArt2(r, LABELS4.LOGIN, name, getTextContent(party));
}
function y(node, close) {
  return buildArt(node, j(node, close));
}
function L(image, second) {
  return buildArt(image, n(image, second));
}
export { LABELS as a, getTextContent as b, A as c, buildArt3 as d, buildArt4 as e, y as f, L as g };
