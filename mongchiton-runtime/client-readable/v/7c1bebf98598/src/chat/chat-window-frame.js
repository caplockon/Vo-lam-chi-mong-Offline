import { a as e, n as buildArt } from "./emotes.js";
import { a as i, b as getTransform, r as VALUE_2_2, u as n } from "../ui-kit/window-placement.js";
function s(p, className = "", textContent = "") {
  let element = document.createElement(p);
  if (className) {
    element.className = className;
  }
  if (textContent) {
    element.textContent = textContent;
  }
  return element;
}
function y(className, label, buildTall) {
  let v = s("button", className, label);
  v.type = "button";
  v.addEventListener("click", buildTall);
  return v;
}
function k(target, q) {
  for (let parentNode = target; parentNode; parentNode = parentNode.parentNode) {
    if (parentNode.classList && parentNode.classList.contains(q)) {
      return true;
    }
  }
  return false;
}
var root = null,
  u = { open: null, close: null };
function g() {
  if (root) {
    root.remove();
    root = null;
  }
  if (u.close) {
    u.close();
  }
}
function buildMenu(q, clientX, clientY, menu, A) {
  g();
  if (menu.length === 0 || (u.open && u.open(menu, clientX, clientY, A))) {
    return;
  }
  let root2 = s("div", "sx-menu sx-frame");
  for (let F of menu) {
    root2.append(
      y("sx-menu-item", F.label, (event) => {
        event.stopPropagation();
        g();
        F.run();
      }),
    );
  }
  let E = menu.length * 20 + 8;
  root2.style.left = Math.max(0, Math.min(clientX, window.innerWidth - 110)) + "px";
  root2.style.top = Math.max(0, clientY - E) + "px";
  q.append(root2);
  n(root2, null, { dip: VALUE_2_2 });
  root = root2;
}
function buildWin(q, textContent, buildTall) {
  let win = s("div", "sx-win hidden " + q),
    titlebarElement = s("div", "sx-titlebar sx-frame"),
    title = s("span", "sx-title", textContent),
    closeElement = y("sx-close", "Đóng", buildTall);
  buildArt(closeElement, e);
  titlebarElement.append(title, closeElement);
  let body = s("div", "sx-body sx-frame");
  win.append(titlebarElement, body);
  let record = null;
  titlebarElement.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || event.target === closeElement) {
      return;
    }
    let rect = win.getBoundingClientRect();
    record = { dx: event.clientX - rect.left, dy: event.clientY - rect.top };
  });
  window.addEventListener("pointermove", (event) => {
    if (record) {
      win.style.transform = getTransform(i(win));
      win.style.left =
        Math.max(0, Math.min(event.clientX - record.dx, window.innerWidth - 60)) + "px";
      win.style.top =
        Math.max(0, Math.min(event.clientY - record.dy, window.innerHeight - 30)) + "px";
    }
  });
  window.addEventListener("pointerup", () => {
    record = null;
  });
  return { win: win, body: body, title: title };
}
export { s as a, y as b, k as c, u as d, g as e, buildMenu as f, buildWin as g };
