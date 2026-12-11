import { p as c, q as e } from "../ui-kit/mobile-window.js";
var i = false;
function p(h) {
  if (!i && h && typeof h.addStyle == "function") {
    i = true;
    h.addStyle("css/m/hao-huu.css");
  }
}
function buildI(vao, first, x, y, w2, h) {
  let w = e(c("div", "mhh-i mhh-i-" + first), { x: x, y: y, w: w2, h: h });
  vao.append(w);
  return w;
}
function buildT(vao, k, q, x, y2, w, h) {
  let y = e(c("div", "mhh-t " + (q || ""), k), { x: x, y: y2, w: w, h: h });
  vao.append(y);
  return y;
}
function buildAnh(vao, x, y) {
  let anhElement = e(c("div", "mhh-anh"), { x: x, y: y }),
    q = c("img");
  q.alt = "";
  q.draggable = false;
  anhElement.append(q);
  vao.append(anhElement);
  return {
    el: anhElement,
    datAnh(src) {
      if (src) {
        q.src = src;
      } else {
        q.removeAttribute("src");
      }
    },
    datXam: (r) => anhElement.classList.toggle("is-xam", !!r),
  };
}
function g(input) {
  input.addEventListener("keydown", (event) => event.stopPropagation());
  input.addEventListener("keyup", (event) => event.stopPropagation());
}
export { p as a, buildI as b, buildT as c, buildAnh as d, g as e };
