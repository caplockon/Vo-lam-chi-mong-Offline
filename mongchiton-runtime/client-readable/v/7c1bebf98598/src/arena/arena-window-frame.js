import { a as e, b as getTransform } from "../ui-kit/window-placement.js";
function a(i, className = "", textContent = "") {
  let element = document.createElement(i);
  if (className) {
    element.className = className;
  }
  if (textContent) {
    element.textContent = textContent;
  }
  return element;
}
function m(className, j, k) {
  let l = a("button", className, j);
  l.type = "button";
  l.addEventListener("click", () => {
    l.blur();
    k();
  });
  return l;
}
function buildOff(batchBtn, flag) {
  batchBtn.disabled = !flag;
  batchBtn.classList.toggle("is-off", !flag);
}
function L(mark, j, k) {
  mark.style.left = j + "px";
  mark.style.top = k + "px";
  return mark;
}
function getTextContent(name) {
  let j = String(name || "");
  return j.charAt(0) === "[" && j.indexOf("]") !== -1 ? j.split("]")[1] : j;
}
function b(win, titlebarElement) {
  let record = null;
  titlebarElement.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || (event.target && event.target.tagName === "BUTTON")) {
      return;
    }
    let rect = win.getBoundingClientRect();
    record = { dx: event.clientX - rect.left, dy: event.clientY - rect.top };
  });
  window.addEventListener("pointermove", (event) => {
    if (record) {
      win.style.transform = getTransform(e(win));
      win.style.left =
        Math.max(0, Math.min(event.clientX - record.dx, window.innerWidth - 60)) + "px";
      win.style.top =
        Math.max(0, Math.min(event.clientY - record.dy, window.innerHeight - 30)) + "px";
    }
  });
  window.addEventListener("pointerup", () => {
    record = null;
  });
}
function buildWin(j, k, title, q, s = {}) {
  let win = a("div", "ar-win ar-win-" + j + " hidden " + k),
    titlebarElement = a("div", "ar-titlebar");
  titlebarElement.append(a("span", "ar-title", title));
  if (q) {
    let closeElement = m("ar-close", "", q);
    closeElement.setAttribute("aria-label", "Đóng");
    titlebarElement.append(closeElement);
  }
  let body = a("div", "ar-body");
  win.append(titlebarElement, body);
  if (s.drag !== false) {
    b(win, titlebarElement);
  }
  return { win: win, body: body };
}
function N(text) {
  return (j) => (text && typeof text[j] == "string" ? text[j] : "");
}
function R(j, item, list = []) {
  j.replaceChildren();
  let v = (F) =>
      F.replace(/\$(\d+)/g, (G, H) =>
        list[Number(H)] !== undefined ? String(list[Number(H)]) : G,
      ),
    list2 = [],
    B = /<\s*(\/?)\s*([a-zA-Z]+)([^>]*)>/g,
    C = String(item || ""),
    D = 0,
    E = (F) => {
      if (F === "") {
        return;
      }
      let G = a("span", "", v(F)),
        color = list2[list2.length - 1];
      if (color) {
        G.style.color = color;
      }
      j.append(G);
    };
  for (let match = B.exec(C); match; match = B.exec(C)) {
    E(C.slice(D, match.index));
    D = match.index + match[0].length;
    let lowerCase = match[2].toLowerCase();
    if (lowerCase === "br") {
      j.append(a("br"));
    } else {
      if (lowerCase === "font" && match[1] === "/") {
        list2.pop();
      } else {
        if (lowerCase === "font") {
          let match2 = /color\s*=\s*['"]?\s*([^'"\s>]+)/i.exec(match[3]),
            I = match2 ? v(match2[1]) : "";
          list2.push(/^#[0-9a-fA-F]{6}$/.test(I) ? I : list2[list2.length - 1] || "");
        }
      }
    }
  }
  E(C.slice(D));
  return j;
}
var LABELS = Object.freeze({
  WHITE: "#ffffff",
  GREEN: "#00ff00",
  RED: "#ff0000",
  YELLOW: "#ffff00",
  ORANGE: "#ff9912",
  BLUE: "#1e90ff",
  BLUE50: "#87ceeb",
  SKY_BLUE: "#00ffff",
  PURPLE: "#9933fa",
  PURPLE50: "#da70d6",
  GRAY: "#5c5c5c",
});
export {
  a,
  m as b,
  buildOff as c,
  L as d,
  getTextContent as e,
  buildWin as f,
  N as g,
  R as h,
  LABELS as i,
};
