import { a as e } from "./title-tooltip.js";
function d(h, className = "", textContent = "") {
  let element = document.createElement(h);
  if (className) {
    element.className = className;
  }
  if (textContent !== "") {
    element.textContent = textContent;
  }
  return element;
}
function g(className, textContent, j, second) {
  let p = d("button", className, textContent);
  p.type = "button";
  if (j) {
    e(p, j);
  }
  p.addEventListener("click", () => {
    p.blur();
    second();
  });
  return p;
}
function m(h, i) {
  h.classList.toggle("hidden", i);
}
function l(h) {
  h.textContent = "";
}
var map = new Map();
function buildNoicon(icon, i) {
  if (
    icon.dataset.icon === i ||
    ((icon.dataset.icon = i),
    (icon.style.backgroundImage = ""),
    icon.classList.toggle("it-noicon", i === ""),
    i === "")
  ) {
    return;
  }
  let buildNoicon = (buildNoicons) => {
      if (icon.dataset.icon === i) {
        if (buildNoicons) {
          icon.style.backgroundImage = 'url("' + i + "\x22)";
        } else {
          icon.classList.add("it-noicon");
        }
      }
    },
    buildNoicons = map.get(i);
  if (buildNoicons === true || buildNoicons === false) {
    buildNoicon(buildNoicons);
    return;
  }
  if (Array.isArray(buildNoicons)) {
    buildNoicons.push(buildNoicon);
    return;
  }
  if (typeof Image > "u") {
    buildNoicon(true);
    return;
  }
  let list = [buildNoicon];
  map.set(i, list);
  let image = new Image(),
    u = (v) => {
      map.set(i, v);
      for (let w of list) {
        w(v);
      }
    };
  image.onload = () => u(true);
  image.onerror = () => u(false);
  image.src = i;
}
export { d as a, g as b, m as c, l as d, buildNoicon as e };
