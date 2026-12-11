import { a as e } from "./title-tooltip.js";
import { x as g } from "./art-loader.js";
function u(h, className = "", textContent = "") {
  let element = document.createElement(h);
  if (className) {
    element.className = className;
  }
  if (textContent !== "") {
    element.textContent = textContent;
  }
  return element;
}
function a(className, label, k, l) {
  let root = u("button", className, label);
  root.type = "button";
  if (k) {
    e(root, k);
  }
  root.addEventListener("click", () => {
    g(root);
    l();
  });
  return root;
}
function getTextContent(total) {
  let j = Math.round(Number(total) || 0),
    k = String(Math.abs(j)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return j < 0 ? "-" + k : k;
}
function m(h, j) {
  h.classList.toggle("hidden", j);
}
export { u as a, a as b, getTextContent as c, m as d };
