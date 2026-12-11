import { a as c } from "./tooltip-placement.js";
var map = new WeakMap();
function y(j, k) {
  let l = Array.isArray(k) ? k.filter((item) => item && item.text) : null,
    vlTitle = l ? l.map((item) => item.text).join("") : k ? String(k) : "";
  if (l && l.some((item) => item.tone)) {
    map.set(j, l);
  } else {
    map.delete(j);
  }
  if (j.dataset) {
    if (vlTitle) {
      j.dataset.vlTitle = vlTitle;
    } else {
      delete j.dataset.vlTitle;
    }
  } else {
    j.vlTitle = vlTitle;
  }
}
var showTip = null;
function E(showTip2) {
  showTip = showTip2;
}
function C(ancestor) {
  ancestor.addEventListener("click", (event) => {
    let j = g(ancestor);
    if (showTip && j && event.pointerType !== "mouse") {
      showTip(j, event.clientX, event.clientY, h(ancestor));
    }
  });
}
function h(ancestor) {
  return (ancestor && map.get(ancestor)) || null;
}
function T(element, textContent, l) {
  let ownerDocument = element.ownerDocument || (typeof document < "u" ? document : null);
  if (!l || !ownerDocument || typeof element.replaceChildren != "function") {
    element.textContent = textContent;
    return;
  }
  element.replaceChildren(
    ...l.map((item) => {
      let span = ownerDocument.createElement("span");
      span.textContent = item.text;
      if (item.tone) {
        span.className = item.tone;
      }
      return span;
    }),
  );
}
function g(ancestor) {
  return (ancestor && (ancestor.dataset ? ancestor.dataset.vlTitle : ancestor.vlTitle)) || "";
}
function x(target, element) {
  for (
    let parentElement = target;
    parentElement && parentElement !== element.parentNode;
    parentElement = parentElement.parentElement
  ) {
    if (parentElement.hasAttribute && parentElement.hasAttribute("title")) {
      parentElement.removeAttribute("title");
    }
  }
}
function buildTip(element) {
  let ownerDocument = element.ownerDocument || (typeof document < "u" ? document : null);
  if (
    !ownerDocument ||
    typeof ownerDocument.addEventListener != "function" ||
    typeof ownerDocument.createElement != "function"
  ) {
    return;
  }
  let element2 = ownerDocument.createElement("div");
  element2.className = "hud-tip vl-title-tip hidden";
  element.appendChild(element2);
  let ancestor = null,
    r = () => {
      ancestor = null;
      element2.classList.add("hidden");
    },
    s = (ancestor) => {
      let rect = element.getBoundingClientRect(),
        z = element.offsetWidth > 0 ? rect.width / element.offsetWidth : 1,
        rect2 = ancestor.getBoundingClientRect(),
        rect3 = {
          left: (rect2.left - rect.left) / z,
          top: (rect2.top - rect.top) / z,
          right: (rect2.right - rect.left) / z,
          bottom: (rect2.bottom - rect.top) / z,
        },
        D = c(
          rect3,
          element2.offsetWidth,
          element2.offsetHeight,
          element.offsetWidth,
          element.offsetHeight,
        );
      element2.style.left = Math.max(0, Math.round(D.x)) + "px";
      element2.style.top = Math.max(0, Math.round(D.y)) + "px";
    };
  ownerDocument.addEventListener(
    "pointerover",
    (event) => {
      if (
        !(event.target instanceof Element) ||
        !element.contains(event.target) ||
        event.target.closest("#debug-overlay") ||
        (x(event.target, element), event.pointerType === "touch")
      ) {
        return;
      }
      let ancestor2 = event.target.closest("[data-vl-title]"),
        vlTitle = (ancestor2 && element.contains(ancestor2) && ancestor2.dataset.vlTitle) || "";
      if (!ancestor2 || !vlTitle) {
        r();
        return;
      }
      if (ancestor !== ancestor2) {
        ancestor = ancestor2;
        T(element2, vlTitle, h(ancestor2));
        element2.classList.remove("hidden");
        s(ancestor2);
      }
    },
    true,
  );
  ownerDocument.addEventListener(
    "pointermove",
    () => {
      if (ancestor && (!ancestor.isConnected || !ancestor.dataset.vlTitle)) {
        r();
      }
    },
    true,
  );
  ownerDocument.addEventListener(
    "pointerout",
    (event) => {
      if (
        ancestor &&
        (!(event.relatedTarget instanceof Node) || !ancestor.contains(event.relatedTarget))
      ) {
        r();
      }
    },
    true,
  );
  ownerDocument.addEventListener("pointerdown", r, true);
}
export { y as a, E as b, C as c, h as d, T as e, buildTip as f };
