import { f as c } from "../core/hotkeys-and-open-events.js";
function buildMask(page, f, g, h, i) {
  let element = document.createElement("div");
  element.className = "cross-mask hidden";
  element.style.left = f + "px";
  element.style.top = g + "px";
  element.style.width = h + "px";
  element.style.height = i + "px";
  page.appendChild(element);
  c((k) => element.classList.toggle("hidden", !k));
  return element;
}
export { buildMask as a };
