import {
  a as getImage,
  b as getNode,
  c as getOkBtn,
  d as buildIconBtn,
  e as buildOff,
} from "./team-window-frame.js";
import { f as n, g as o } from "./team-art.js";
import { a as buildMwCompact } from "../ui-kit/window-bands.js";
import { a as r } from "../ui-kit/title-tooltip.js";
import { f as getBox } from "../ui-kit/alert-dialog.js";
import { a as u, b as getTransform, i as H } from "../ui-kit/window-placement.js";
import { y as N } from "../ui-kit/art-cache.js";
var XAC_NHAN = "Xác nhận",
  HUY_BO = "Hủy bỏ",
  M = Object.freeze({
    panel: ["title", "canvas"],
    panel_btn: ["title", "canvas_btn"],
    sceondPanel_btn: ["sceond_title", "second_canvas_btn"],
  });
function m(node, R, countDy) {
  node.style.left = R + "px";
  node.style.top = countDy + "px";
  return node;
}
function buildText(P, name, U, countDy) {
  return m(getImage("div", "mt-text " + P, name), U, countDy);
}
function buildWin(pop, R, title, V = "panel_btn") {
  let W = M[V],
    win = getImage(
      "div",
      "tm-win mt-win hidden " + R + (V === "sceondPanel_btn" ? " mt-second" : ""),
    ),
    titlebarElement = o(getImage("div", "tm-titlebar"), W[0]),
    image = getImage("span", "tm-title", title),
    record = {
      win: win,
      body: o(getImage("div", "tm-body"), W[1]),
      onClose: null,
      isOpen: () => !win.classList.contains("hidden"),
      open() {
        win.classList.remove("hidden");
        H(win);
      },
      close() {
        return record.isOpen()
          ? (win.classList.add("hidden"), record.onClose && record.onClose(), true)
          : false;
      },
      setTitle(title) {
        image.textContent = title;
      },
    },
    closeElement = buildIconBtn("tm-close", "closeButton", "Đóng", () => record.close());
  titlebarElement.append(image, closeElement);
  win.append(titlebarElement, record.body);
  let record2 = null;
  titlebarElement.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || event.target === closeElement) {
      return;
    }
    let rect = win.getBoundingClientRect();
    record2 = { dx: event.clientX - rect.left, dy: event.clientY - rect.top };
  });
  window.addEventListener("pointermove", (event) => {
    if (record2) {
      O(win, event.clientX - record2.dx, event.clientY - record2.dy);
    }
  });
  window.addEventListener("pointerup", () => {
    record2 = null;
  });
  pop.append(win);
  N(win);
  buildMwCompact(win);
  return record;
}
function O(win, R, U) {
  win.style.transform = getTransform(u(win));
  win.style.right = "auto";
  win.style.left = Math.max(0, Math.min(R, window.innerWidth - 60)) + "px";
  win.style.top = Math.max(0, Math.min(U, window.innerHeight - 30)) + "px";
}
function buildAlert(root, title, text, buttons) {
  let box = getBox({
    root: root,
    cls: "tm-alert mt-alert",
    title: title,
    text: text,
    buttons: buttons,
  });
  return { node: box.node, close: box.close };
}
function buildArt(P) {
  return getImage("div", "mt-art " + P);
}
function E(P, close, label, V) {
  return buildIconBtn(P, close, label, V);
}
function buildSort(P, R) {
  let node = getNode("mt-sort", "", R);
  r(node, P);
  return n(node, "changeButton");
}
function buildPager(P, turn) {
  let node = getImage("div", "mt-pager"),
    okBtn = m(
      getOkBtn("tm-small", "smallButton", P.first, () => turn(1)),
      0,
      0,
    ),
    okBtn2 = m(
      E("mt-page-btn", "previousButton", "Trang trước", () => turn(2)),
      42,
      0,
    ),
    textElement = m(getImage("div", "mt-text mt-page-count", "1/1"), 64, P.countDy || 0),
    okBtn3 = m(
      E("mt-page-btn", "nextButton", "Trang sau", () => turn(3)),
      112,
      0,
    ),
    okBtn4 = m(
      getOkBtn("tm-small", "smallButton", P.last, () => turn(4)),
      112 + P.gap,
      0,
    );
  node.append(okBtn, okBtn2, textElement, okBtn3, okBtn4);
  return {
    node: node,
    set(a1, a2) {
      textElement.textContent = a1 + "/" + a2;
      buildOff(okBtn, a1 !== 1);
      buildOff(okBtn2, a1 !== 1);
      buildOff(okBtn3, a1 !== a2);
      buildOff(okBtn4, a1 !== a2);
    },
  };
}
function G(page, pages, U) {
  let pages2 = page;
  if (U === 1) {
    pages2 = 1;
  } else {
    if (U === 2) {
      pages2 -= 1;
    } else {
      if (U === 3) {
        pages2 += 1;
      } else {
        if (U === 4) {
          pages2 = pages;
        }
      }
    }
  }
  return Math.max(1, Math.min(pages2, Math.max(1, pages)));
}
function getTextContent(name) {
  let R = String(name || "");
  return R.charAt(0) === "[" && R.indexOf("]") !== -1 ? R.split("]")[1] : R;
}
function S(P) {
  return String(P || "")
    .split(/<br\s*\/?>/i)
    .map((item) => item.replace(/<[^>]*>/g, ""));
}
function buildText2(P, R) {
  let image = getImage("div", "mt-text mt-block " + P);
  for (let textContent of S(R)) {
    image.append(getImage("div", "mt-line", textContent));
  }
  return image;
}
export {
  XAC_NHAN as a,
  HUY_BO as b,
  m as c,
  buildText as d,
  buildWin as e,
  O as f,
  buildAlert as g,
  buildArt as h,
  buildSort as i,
  buildPager as j,
  G as k,
  getTextContent as l,
  buildText2 as m,
};
