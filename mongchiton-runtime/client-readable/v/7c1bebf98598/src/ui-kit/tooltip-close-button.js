import { e as f, f as getHuyChoCua, t as getTouch } from "./window-placement.js";
var map = new WeakMap();
function buildTipX(root, j) {
  if (!root || typeof root.querySelector != "function") {
    return;
  }
  let touch = getTouch();
  root.classList.toggle("vl-tip-x", touch);
  let m = map.get(root);
  if (m) {
    m();
  }
  map.set(root, touch ? getHuyChoCua(f(), j) : () => {});
  let element =
    [...(root.children || [])].find(
      (item) => item.classList && item.classList.contains("it-tip-x"),
    ) || null;
  if (!touch) {
    if (element) {
      element.remove();
    }
    return;
  }
  if (!element) {
    element = document.createElement("div");
    element.className = "it-tip-x";
    element.setAttribute("role", "button");
    element.setAttribute("aria-label", "Đóng");
    element.addEventListener("click", (event) => {
      event.stopPropagation();
      j();
    });
  }
  root.appendChild(element);
}
export { buildTipX as a };
