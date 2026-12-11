import { f as h, g as i } from "./team-art.js";
import { a as j } from "../ui-kit/title-tooltip.js";
import { f as getBox } from "../ui-kit/alert-dialog.js";
import { a as o, b as getTransform } from "../ui-kit/window-placement.js";
function getImage(q, className = "", textContent = "") {
  let element = document.createElement(q);
  if (className) {
    element.className = className;
  }
  if (textContent) {
    element.textContent = textContent;
  }
  return element;
}
function getNode(className, label, s) {
  let image = getImage("button", className, label);
  image.type = "button";
  image.addEventListener("mousedown", (event) => event.preventDefault());
  image.addEventListener("click", s);
  return image;
}
function getOkBtn(className, close, label, u) {
  return h(getNode(className, label, u), close);
}
function buildIconBtn(q, close, label, u) {
  let node = getNode("tm-icon-btn " + q, label, u);
  if (close.startsWith("target-")) {
    j(node, label);
  }
  return h(node, close);
}
function buildOff(okBtn, r) {
  okBtn.disabled = !r;
  okBtn.classList.toggle("is-off", !r);
}
function buildWin(q, textContent, v) {
  let image = getImage("div", "tm-win hidden " + q),
    titlebarElement = i(getImage("div", "tm-titlebar"), "title"),
    iconBtn = buildIconBtn("tm-close", "closeButton", "Đóng", v);
  titlebarElement.append(getImage("span", "tm-title", textContent), iconBtn);
  let body = i(getImage("div", "tm-body"), "canvas");
  image.append(titlebarElement, body);
  let record = null;
  titlebarElement.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || event.target === iconBtn) {
      return;
    }
    let rect = image.getBoundingClientRect();
    record = { dx: event.clientX - rect.left, dy: event.clientY - rect.top };
  });
  window.addEventListener("pointermove", (event) => {
    if (record) {
      image.style.transform = getTransform(o(image));
      image.style.left =
        Math.max(0, Math.min(event.clientX - record.dx, window.innerWidth - 60)) + "px";
      image.style.top =
        Math.max(0, Math.min(event.clientY - record.dy, window.innerHeight - 30)) + "px";
    }
  });
  window.addEventListener("pointerup", () => {
    record = null;
  });
  return { win: image, body: body };
}
function buildAlert(root, text, buttons, extra, title) {
  let box = getBox({
    root: root,
    cls: "tm-alert",
    text: text,
    extra: extra,
    buttons: buttons,
    title: title,
  });
  return { node: box.node, close: box.close };
}
export {
  getImage as a,
  getNode as b,
  getOkBtn as c,
  buildIconBtn as d,
  buildOff as e,
  buildWin as f,
  buildAlert as g,
};
