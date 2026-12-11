import { e as d } from "./text-format.js";
import { d as e } from "./item-tooltip-bindings.js";
import { a as g } from "./title-tooltip.js";
import { x as i } from "./art-loader.js";
import { A as n, B as o, C as r, s as LABELS, t as getSrc, x as w } from "./art-cache.js";
import { x as getSrc2 } from "../core/environment.js";
function j(food) {
  return [...(food.children || [])].flatMap((item) => [...(item.children || [])]);
}
function _(joined, white) {
  let list = [];
  d(joined, white).lines.forEach((line, index) => {
    if (index > 0) {
      list.push({ text: "\x0a" });
    }
    for (let U of line) {
      list.push({ text: U.t, color: U.c, u: U.u });
    }
  });
  return list;
}
function getRoot(E, className = "", textContent = "") {
  let element = document.createElement(E);
  if (className) {
    element.className = className;
  }
  if (textContent !== "") {
    element.textContent = textContent;
  }
  return element;
}
function l(root, x, y, w, head) {
  let style = root.style;
  style.position = "absolute";
  style.left = x + "px";
  style.top = y + "px";
  if (w !== undefined) {
    style.width = w + "px";
  }
  if (head !== undefined) {
    style.height = head + "px";
  }
  return root;
}
function buildText(E, L, hintTone, Q = "", T) {
  let root = getRoot("div", "mr-text t-label " + hintTone, Q);
  l(root, E + 2, L + 2);
  if (T !== undefined) {
    root.style.width = T - 4 + "px";
  } else {
    root.style.whiteSpace = "nowrap";
  }
  return root;
}
function H(E, need) {
  E.replaceChildren();
  for (let [first, second] of need) {
    String(first)
      .split("\x0a")
      .forEach((textContent, index) => {
        if (index > 0) {
          E.appendChild(document.createElement("br"));
        }
        if (textContent !== "") {
          E.appendChild(getRoot("span", second || "", textContent));
        }
      });
  }
}
function buildImg(id, arrowX, arrowY, record) {
  let root = getRoot("img", "mr-img");
  root.alt = "";
  root.draggable = false;
  root.src = getSrc((record && record.file) || LABELS.UI, id, record);
  l(root, arrowX, arrowY);
  return root;
}
function getDragonImg(src, x, y) {
  let root = getRoot("img", "mr-img");
  root.alt = "";
  root.draggable = false;
  root.src = src;
  l(root, x, y);
  return root;
}
function getWoundFrame(E, nameX, y, w, head) {
  let tip = l(getRoot("div", "mr-frame"), nameX, y, w, head);
  r(tip, E);
  return tip;
}
function buildLine(x, y, w2) {
  let lineElement = l(getRoot("div", "mr-line"), x, y, w2, 2);
  w(lineElement, LABELS.UI, "ui.line", { mode: "background", fit: false });
  return lineElement;
}
function getClaim2(skin, L, onPut) {
  let root = getRoot("button", "mr-btn t-btn mr-btn-" + skin, L);
  root.type = "button";
  root.addEventListener("click", () => {
    i(root);
    onPut();
  });
  o(root, skin);
  return root;
}
function buildIbtn(E, title, drop) {
  let root = getRoot("button", "mr-ibtn");
  root.type = "button";
  if (title) {
    if (E.skin !== "closeButton") {
      g(root, title);
    }
    root.setAttribute("aria-label", title);
  }
  root.addEventListener("click", () => {
    i(root);
    drop();
  });
  if (E.skin) {
    o(root, E.skin);
  } else {
    n(root, LABELS.UI, E);
  }
  return root;
}
function getBar(name, L, M, Q, T) {
  let root = getRoot("div", "mr-bar");
  root.style.width = L + "px";
  let root2 = getRoot("div", "mr-bar-bg");
  w(root2, LABELS.UI, name, { mode: "background", fit: false });
  let root3 = getRoot("div", "mr-bar-fill");
  root3.style.left = Q + "px";
  root3.style.top = T + "px";
  let root4 = getRoot("div", "mr-bar-num t-bar-num");
  root.append(root2, root3, root4);
  return {
    root: root,
    set(Y, Z, a0) {
      let a1 = Z > 0 ? Math.max(0, Math.min(1, Y / Z)) : 0;
      root3.style.width = Math.round(M * a1) + "px";
      root4.textContent = a0 !== undefined ? a0 : Y + "/" + Z;
    },
  };
}
function buildCheck(E, L) {
  let root = getRoot("button", "mr-check");
  root.type = "button";
  root.setAttribute("role", "checkbox");
  let buildOn = () => {
    root.classList.toggle("is-on", root.dataset.on === "1");
    root.setAttribute("aria-checked", root.dataset.on === "1" ? "true" : "false");
  };
  root.dataset.on = E ? "1" : "0";
  buildOn();
  root.addEventListener("click", () => {
    root.blur();
    root.dataset.on = root.dataset.on === "1" ? "0" : "1";
    buildOn();
    L(root.dataset.on === "1");
  });
  return root;
}
function getTextContent(zhenqi) {
  let L = Math.round(Number(zhenqi) || 0),
    M = String(Math.abs(L)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return L < 0 ? "-" + M : M;
}
function I(E, chanLong) {
  E.classList.toggle("hidden", chanLong);
}
function getSrc3(icon) {
  return icon > 0 ? getSrc2("/res/data/ico_jpg/icon_" + icon + ".jpg") : "";
}
function getSlot() {
  let root = getRoot("div", "mr-slot"),
    root2 = getRoot("img", "mr-slot-icon hidden");
  root2.alt = "";
  root2.draggable = false;
  root.appendChild(root2);
  let M, root3;
  e(root, () => (M && M.id ? { id: M.id } : null));
  return {
    root: root,
    set(T, U) {
      if (U || root3) {
        if (!root3) {
          root3 = getRoot("div", "mr-slot-count");
          root.appendChild(root3);
        }
        root3.textContent = U ? String(U) : "";
      }
      let src = T ? getSrc3(T.icon) : "";
      I(root2, !src);
      if (src && root2.getAttribute("src") !== src) {
        root2.src = src;
      }
      M = T;
    },
  };
}
export {
  j as a,
  _ as b,
  getRoot as c,
  l as d,
  buildText as e,
  H as f,
  buildImg as g,
  getDragonImg as h,
  getWoundFrame as i,
  buildLine as j,
  getClaim2 as k,
  buildIbtn as l,
  getBar as m,
  buildCheck as n,
  getTextContent as o,
  I as p,
  getSrc3 as q,
  getSlot as r,
};
