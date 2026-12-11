import { B as e } from "../shops/mall-labels.js";
import { g as VALUE_1, h as VALUE_2 } from "../shops/mall-packets.js";
import { x as getSrc } from "../core/environment.js";
var LABELS = Object.freeze({ [VALUE_1]: "mall-ico-gold", [VALUE_2]: "mall-ico-locked" });
function f(j, className = "", textContent = "") {
  let element = document.createElement(j);
  if (className) {
    element.className = className;
  }
  if (textContent !== "") {
    element.textContent = textContent;
  }
  return element;
}
function y(ok, k, l) {
  ok.style.left = k + "px";
  ok.style.top = l + "px";
  return ok;
}
function getOk(className, label, l) {
  let m = f("button", className, label);
  m.type = "button";
  m.addEventListener("click", () => {
    m.blur();
    l();
  });
  return m;
}
function O(drop, k) {
  drop.classList.toggle("hidden", k);
}
function x(image) {
  image.textContent = "";
}
function L(icon, iconBig) {
  icon.style.backgroundImage =
    iconBig > 0
      ? 'url("' + getSrc("/res/data/ico_big/ico" + Math.floor(iconBig) + ".png") + "\x22)"
      : "";
}
function w(image, desc) {
  x(image);
  for (let l of e(desc)) {
    let m = f("span", "", l.text);
    if (l.color) {
      m.style.color = l.color;
    }
    image.appendChild(m);
  }
}
function N(headElement, root) {
  let m = false,
    q = 0,
    r = 0;
  headElement.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || (event.target && event.target.tagName === "BUTTON")) {
      return;
    }
    let rect = root.getBoundingClientRect();
    m = true;
    q = event.clientX - rect.left;
    r = event.clientY - rect.top;
    headElement.setPointerCapture(event.pointerId);
  });
  headElement.addEventListener("pointermove", (event) => {
    if (!m) {
      return;
    }
    let rect = root.getBoundingClientRect(),
      A = Math.max(0, window.innerWidth - rect.width),
      B = Math.max(0, window.innerHeight - 40);
    root.style.left = Math.min(Math.max(event.clientX - q, 0), A) + "px";
    root.style.top = Math.min(Math.max(event.clientY - r, 0), B) + "px";
    root.style.margin = "0";
  });
  let u = (event) => {
    if (m) {
      m = false;
      headElement.releasePointerCapture(event.pointerId);
    }
  };
  headElement.addEventListener("pointerup", u);
  headElement.addEventListener("pointercancel", u);
}
export { LABELS as a, f as b, y as c, getOk as d, O as e, x as f, L as g, w as h, N as i };
