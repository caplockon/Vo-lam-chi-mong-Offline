import "./2-build-tips-m.js";
import { V as Scroll } from "../../ui-kit/art-loader.js";
import { f as getBox } from "../../ui-kit/alert-dialog.js";
import { r as VALUE_2_2, u as a0 } from "../../ui-kit/window-placement.js";
import {
  CENTER,
  I,
  buildHasArt,
  buildTipsM,
  c,
  getPageText,
  getPlaceholder,
  j,
  l,
  q,
  u,
  v,
  x,
} from "./2-build-tips-m.js";
function getAuto(a2) {
  let editing = false,
    flag = true,
    root = u("gd-abs gd-check", "", () => {
      if (flag) {
        editing = !editing;
        x(root, "is-on", editing);
        a2(editing);
      }
    });
  return {
    root: root,
    set(a6) {
      editing = !!a6;
      x(root, "is-on", editing);
    },
    get: () => editing,
    enable(blend) {
      flag = !!blend;
      x(root, "is-off", !flag);
    },
  };
}
function buildAbs5(a2 = {}) {
  let root = c("div", "gd-abs gd-field gd-skin"),
    input = q(a2.multiline ? "gd-input gd-input-area" : "gd-input", a2);
  root.appendChild(input);
  return { root: root, input: input };
}
function getPrev(a2, listX, btnY, third) {
  return l(u("gd-abs gd-ico gd-ico-" + a2, "", third), listX, btnY);
}
function buildAbs6(listX, listY, fifth, third) {
  let absElement = l(u("gd-abs gd-sort", "", third), listX, listY);
  absElement.disabled = !fifth;
  vt(absElement, () => getPlaceholder("点击可排序"));
  return absElement;
}
function getFilterDrop(canvas, a3) {
  canvas.appendChild(l(c("div", "gd-abs gd-field gd-skin"), a3.x, a3.y, a3.w, 20));
  let pageText = getPageText(a3.items[0].text, a3.x + 2, a3.y, a3.w - 4, 20);
  canvas.appendChild(pageText);
  let absElement = l(
      c("div", "gd-abs gd-drop gd-skin hidden"),
      a3.listX,
      a3.listY,
      a3.listW,
      a3.listH,
    ),
    id = a3.items[0].id,
    absElement2 = l(c("div", "gd-abs"), 5, 2, a3.rowW);
  absElement.appendChild(absElement2);
  let buildSelected = () => {
    for (let tabChat of absElement2.children) {
      x(tabChat, "is-selected", Number(tabChat.dataset.id) === id);
    }
  };
  for (let item of a3.items) {
    let dropRowElement = u("gd-drop-row", item.text, () => {
      id = item.id;
      pageText.textContent = item.text;
      v(absElement, true);
      buildSelected();
      a3.onPick(item.id);
    });
    dropRowElement.dataset.id = String(item.id);
    absElement2.appendChild(dropRowElement);
  }
  buildSelected();
  canvas.appendChild(
    getPrev("down", a3.btnX === undefined ? a3.x + a3.w : a3.btnX, a3.btnY, () =>
      v(absElement, !absElement.classList.contains("hidden")),
    ),
  );
  canvas.appendChild(absElement);
  return {
    get value() {
      return id;
    },
    close: () => v(absElement, true),
  };
}
var root = null;
function buildTip(parentNode) {
  if (!root) {
    root = c("div", "gd-tip gd-skin hidden");
    buildHasArt(root);
  }
  if (root.parentNode !== parentNode) {
    parentNode.appendChild(root);
  }
  return root;
}
function yt(tabChat) {
  let parentNode = tabChat;
  for (; parentNode.id !== "ui" && parentNode.parentNode && parentNode.parentNode.classList;) {
    parentNode = parentNode.parentNode;
  }
  return parentNode;
}
function buildLine(tabChat, a3, a4) {
  let parentNode = yt(tabChat),
    root = buildTip(parentNode);
  j(root);
  for (let textContent of Array.isArray(a3) ? a3 : String(a3).split("\x0a")) {
    root.appendChild(
      typeof textContent == "string"
        ? c("div", "gd-line", textContent)
        : c("div", "gd-line " + (textContent.cls || ""), textContent.text),
    );
  }
  root.classList.remove("hidden");
  let a7 = I(parentNode) || 1,
    rect = parentNode.getBoundingClientRect(),
    a9 = a4(root, (ac, ad) => [(ac - rect.left) / a7, (ad - rect.top) / a7]),
    aa = parentNode.clientWidth - root.offsetWidth;
  root.style.left = Math.round(Math.max(0, aa > 0 ? Math.min(a9[0], aa) : a9[0])) + "px";
  root.style.top = Math.round(Math.max(0, a9[1])) + "px";
  a0(root);
}
function w() {
  if (root) {
    root.classList.add("hidden");
  }
}
function vt(a2, a3) {
  let a4 = (event) => {
    let a6 = a3();
    if (!a6 || a6.length === 0) {
      w();
      return;
    }
    buildLine(a2, a6, (a7, a8) => {
      let [first, second] = a8(event.clientX, event.clientY);
      return [first + 15, second + 25];
    });
  };
  a2.addEventListener("mouseenter", a4);
  a2.addEventListener("mousemove", a4);
  a2.addEventListener("mouseleave", w);
}
function Dn(tabChat, name) {
  tabChat.addEventListener("mouseenter", () => {
    if (name) {
      buildLine(tabChat, [name], (a4, a5) => {
        let rect = tabChat.getBoundingClientRect(),
          [first, second] = a5(rect.left, rect.top);
        return [first - a4.offsetWidth, second];
      });
    }
  });
  tabChat.addEventListener("mouseleave", w);
}
var MenuView = class {
  constructor(a2) {
    this.root = c("div", "gd-menu gd-skin hidden");
    this.root.addEventListener("pointerdown", (event) => event.stopPropagation());
    buildHasArt(this.root);
    a2.appendChild(this.root);
    this.outside = () => this.close();
  }
  get visible() {
    return !this.root.classList.contains("hidden");
  }
  openAt(id, event) {
    let parentNode = this.root.parentNode,
      a5 = I(parentNode) || 1,
      rect = parentNode.getBoundingClientRect();
    this.open(id, (event.clientX - rect.left) / a5, (event.clientY - rect.top) / a5);
  }
  open(a2, a3, a4) {
    this.root.textContent = "";
    for (let a8 of a2) {
      let menuRowElement = u("gd-menu-row", a8.text, () => {
        this.close();
        a8.onPick();
      });
      menuRowElement.disabled = !!a8.disabled;
      this.root.appendChild(menuRowElement);
    }
    let parentNode = this.root.parentNode,
      a6 = (parentNode.clientWidth || window.innerWidth) - 130,
      a7 = (parentNode.clientHeight || window.innerHeight) - 24 * a2.length - 20;
    this.root.style.left = Math.max(0, Math.min(a6, a3)) + "px";
    this.root.style.top = Math.max(0, Math.min(a7, a4)) + "px";
    this.root.classList.remove("hidden");
    a0(this.root, null, { dip: VALUE_2_2 });
    window.addEventListener("pointerdown", this.outside);
  }
  close() {
    if (this.visible) {
      this.root.classList.add("hidden");
      window.removeEventListener("pointerdown", this.outside);
    }
  }
};
var AlertView = class {
  constructor(parent) {
    this.parent = parent;
    this.box = null;
  }
  get visible() {
    return this.box !== null && this.box.isOpen;
  }
  lines(kind) {
    return (Array.isArray(kind) ? kind : String(kind).split("\x0a")).map((item) =>
      typeof item == "string" ? item : { text: item.text, cls: item.cls },
    );
  }
  ask(
    kind,
    run,
    label = getPlaceholder("确定"),
    label2 = getPlaceholder("取消"),
    run2 = undefined,
  ) {
    this.close();
    this.box = getBox({
      root: this.parent,
      cls: "gd-alert",
      text: this.lines(kind),
      buttons: [
        { label: label, run: run },
        { label: label2, run: run2 },
      ],
    });
  }
  tell(placeholder) {
    this.close();
    this.box = getBox({
      root: this.parent,
      cls: "gd-alert",
      text: this.lines(placeholder),
      buttons: [{ label: getPlaceholder("确定") }],
    });
  }
  close() {
    if (this.box) {
      this.box.close();
      this.box = null;
    }
  }
};
var TipIcoView = class {
  constructor(parent) {
    this.parent = parent;
    this.items = new Map();
  }
  add(a2, a3, a4) {
    if (this.items.has(a2)) {
      return;
    }
    let node = u(
      "gd-tip-ico",
      "",
      () => {
        this.remove(a2);
        a4();
      },
      a3,
    );
    this.items.set(a2, node);
    buildTipsM(CENTER, node, this.parent);
  }
  has(a2) {
    return this.items.has(a2);
  }
  remove(a2) {
    let item = this.items.get(a2);
    if (item) {
      if (item.parentNode) {
        item.parentNode.removeChild(item);
      }
      this.items.delete(a2);
    }
  }
  prune(a2, set) {
    for (let key of [...this.items.keys()]) {
      if (key.startsWith(a2) && !set.has(key)) {
        this.remove(key);
      }
    }
  }
  clear() {
    for (let key of [...this.items.keys()]) {
      this.remove(key);
    }
  }
};
function getArea(canvas, a3, listX, listY, a6, height, x, parent = canvas, y = listY) {
  let ab = l(c("div", "gd-abs gd-scroll " + a3), listX, listY, a6, height),
    content = c("div", "gd-scroll-inner");
  ab.appendChild(content);
  canvas.appendChild(ab);
  let scroll = new Scroll({
    parent: parent,
    viewport: ab,
    content: content,
    x: x,
    y: y,
    height: height,
  });
  return {
    view: ab,
    content: content,
    fit: (ae) => scroll.update(ae === undefined ? content.offsetHeight || 0 : ae, true),
  };
}
function buildCell(tabChat, a3, first, second, gray = "") {
  let a7 = c("span", "gd-cell " + gray, a3);
  a7.style.left = first + "px";
  a7.style.width = second + "px";
  tabChat.appendChild(a7);
  return a7;
}
function Xn(prev, a3, pageText, pageNo, a6) {
  pageText.textContent = pageNo + "/" + a6;
  if (pageNo === 1 && a6 === 1) {
    prev.disabled = a3.disabled = true;
    return;
  }
  prev.disabled = pageNo === 1;
  if (pageNo === a6) {
    a3.disabled = true;
    prev.disabled = false;
  } else {
    a3.disabled = false;
  }
}
function $n() {
  return [10, 30, 50, 100].map((id) => ({ id: id, text: id + getPlaceholder("项") }));
}
export {
  $n,
  AlertView,
  Dn,
  MenuView,
  TipIcoView,
  Xn,
  buildAbs5,
  buildAbs6,
  buildCell,
  getArea,
  getAuto,
  getFilterDrop,
  getPrev,
  vt,
  w,
};
