import { a as XAC_NHAN, b as HUY_BO, f as getBox } from "./alert-dialog.js";
function a(k, className, node) {
  let element = document.createElement(k);
  element.className = className;
  if (node) {
    node.appendChild(element);
  }
  return element;
}
function b(k, x, y, w, h) {
  k.style.left = x + "px";
  k.style.top = y + "px";
  if (w !== undefined) {
    k.style.width = w + "px";
  }
  if (h !== undefined) {
    k.style.height = h + "px";
  }
  return k;
}
function f(src, className, node, alt = "") {
  let u = a("img", className, node);
  u.alt = alt;
  u.draggable = false;
  u.src = src;
  return u;
}
function m(headFrame, url, slice) {
  headFrame.style.borderStyle = "solid";
  headFrame.style.borderColor = "transparent";
  headFrame.style.borderWidth = slice.map((item) => item + "px").join("\x20");
  headFrame.style.borderImage = 'url("' + url + '") ' + slice.join("\x20") + " fill";
  return headFrame;
}
function buildBtn(k, q, node, y) {
  let node2 = a("button", "lg-btn " + q, node);
  node2.type = "button";
  node2.setAttribute("aria-label", k.alt || "");
  let btnImgElement = f(k.up, "lg-btn-img", node2, k.alt || ""),
    B = k,
    C = false,
    D = (F) => {
      let src = B[F] || B.up;
      if (btnImgElement.src !== src) {
        btnImgElement.src = src;
      }
    };
  node2.setArt = (F) => {
    B = F;
    D(C ? "over" : "up");
  };
  node2.addEventListener("mouseenter", () => {
    C = true;
    D("over");
  });
  node2.addEventListener("mouseleave", () => {
    C = false;
    D("up");
  });
  node2.addEventListener("mousedown", () => D("down"));
  node2.addEventListener("mouseup", () => D(C ? "over" : "up"));
  node2.addEventListener("click", () => y());
  if (k.x !== undefined) {
    b(node2, k.x, k.y, k.w, k.h);
  }
  node2.classList.toggle("lg-btn-sized", k.w !== undefined);
  return node2;
}
function getButton(textContent, q, node, y) {
  let headFrame = a("button", "lg-text-btn", node);
  headFrame.type = "button";
  m(headFrame, q.up, q.slice);
  let textBtnLabelElement = a("span", "lg-text-btn-label", headFrame);
  textBtnLabelElement.textContent = textContent;
  let [first, second, third, fourth] = q.slice,
    G = first + third + 1;
  headFrame.style.height = G + "px";
  textBtnLabelElement.style.margin =
    -first + "px " + (8 - second) + "px " + -third + "px " + (8 - fourth) + "px";
  textBtnLabelElement.style.lineHeight = G + "px";
  headFrame.addEventListener("mouseenter", () => {
    headFrame.style.borderImageSource = 'url("' + q.over + "\x22)";
  });
  headFrame.addEventListener("mouseleave", () => {
    headFrame.style.borderImageSource = 'url("' + q.up + "\x22)";
  });
  headFrame.addEventListener("mousedown", () => {
    headFrame.style.borderImageSource = 'url("' + q.down + "\x22)";
  });
  headFrame.addEventListener("mouseup", () => {
    headFrame.style.borderImageSource = 'url("' + q.over + "\x22)";
  });
  headFrame.addEventListener("click", () => y());
  return headFrame;
}
function buildAlertOk(root, q) {
  let buttons = [{ label: XAC_NHAN, cls: "lg-alert-ok" }];
  if (q.confirm) {
    buttons.push({ label: HUY_BO, cls: "lg-alert-cancel" });
  }
  let box = getBox({
    root: root,
    cls: "lg-alert",
    text: q.lines,
    buttons: buttons,
    onClose: (u) => {
      if (q.onClose) {
        q.onClose(u === 0);
      }
    },
  });
  if (q.color && !box.kit) {
    let element = box.node.querySelector(".lg-alert-text");
    element.style.color = q.color;
  }
  return { close: (w) => (w ? box.answer(0) : box.close()), node: box.layer };
}
export { a, b, f as c, m as d, buildBtn as e, getButton as f, buildAlertOk as g };
