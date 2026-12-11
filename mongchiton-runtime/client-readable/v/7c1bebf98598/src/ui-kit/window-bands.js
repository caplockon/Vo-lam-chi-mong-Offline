import { t as getTouch } from "./window-placement.js";
var set = new Set(),
  mutationObserver = null;
function b(propertyValue) {
  let text = String(propertyValue || "").trim();
  return text.length >= 2 &&
    (text[0] === "\x22" || text[0] === "\x27") &&
    text[text.length - 1] === text[0]
    ? text.slice(1, -1)
    : text;
}
function p(propertyValue) {
  return b(propertyValue)
    .split(/[\s,]+/)
    .map(Number)
    .filter((item) => Number.isFinite(item))
    .sort((left, right) => left - right);
}
function h(f, j) {
  let k = 0;
  for (let q of j) {
    if (f >= q) {
      k++;
    }
  }
  return k;
}
function v(f, j) {
  let offsetTop = f.offsetTop;
  if (f.offsetParent !== j && f.offsetParent && j.offsetParent === f.offsetParent) {
    offsetTop -= j.offsetTop;
  }
  return offsetTop;
}
function buildMwCompact(root) {
  if (root.classList.contains("hidden") || !(root.offsetWidth > 0)) {
    return;
  }
  let mwCompactElement = document.documentElement.classList.contains("vl-mw-compact"),
    computedStyle = getComputedStyle(root),
    w = mwCompactElement ? p(computedStyle.getPropertyValue("--vl-mw-bands")) : [],
    x = b(computedStyle.getPropertyValue("--vl-mw-band-host")),
    list = [root];
  if (x) {
    try {
      list = [...root.querySelectorAll(x)];
    } catch {
      list = [];
    }
  }
  for (let z of list) {
    for (let A of z.children) {
      let B =
          w.length > 0 && !A.classList.contains("vl-mw-band-keep") && A.offsetParent
            ? h(v(A, z), w)
            : 0,
        C = B > 0 ? String(B) : null;
      if (A.getAttribute("data-mw-band") !== C) {
        if (C) {
          A.setAttribute("data-mw-band", C);
        } else {
          A.removeAttribute("data-mw-band");
        }
      }
    }
  }
}
function buildMwCompact2(root) {
  if (!root || set.has(root) || !getTouch() || typeof MutationObserver != "function") {
    return;
  }
  set.add(root);
  let frameRequest = 0,
    k = () => {
      if (!frameRequest) {
        frameRequest = requestAnimationFrame(() => {
          frameRequest = 0;
          buildMwCompact(root);
        });
      }
    };
  new MutationObserver(k).observe(root, {
    attributes: true,
    attributeFilter: ["class", "style"],
    childList: true,
    subtree: true,
  });
  if (!mutationObserver) {
    let mwCompactElement = document.documentElement.classList.contains("vl-mw-compact");
    mutationObserver = new MutationObserver(() => {
      let mwCompactElement2 = document.documentElement.classList.contains("vl-mw-compact");
      if (mwCompactElement2 !== mwCompactElement) {
        mwCompactElement = mwCompactElement2;
        for (let root of set) {
          buildMwCompact(root);
        }
      }
    });
    mutationObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
  }
  k();
}
export { buildMwCompact2 as a };
