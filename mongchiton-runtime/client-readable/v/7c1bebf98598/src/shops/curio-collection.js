import { f as getBox } from "../ui-kit/alert-dialog.js";
import { i as h, u as i } from "../ui-kit/window-placement.js";
import { B as j, C as k, s as LABELS2, x as n } from "../ui-kit/art-cache.js";
import { x as getSrc } from "../core/environment.js";
var O = Object.freeze({
    bg: [LABELS2.UI, "ui.curio.collect.ui"],
    text1: [LABELS2.UI, "ui.curio.collect.text.1"],
    text2: [LABELS2.UI, "ui.curio.collect.text.2"],
    barBg: [LABELS2.UI, "ui.char.attribute.accomplishment.colorBar.bg"],
    barFill: [LABELS2.UI, "ui.main.color.green"],
    open: [LABELS2.SKIN, "ui.button.sub.up"],
    closed: [LABELS2.SKIN, "ui.button.sum.up"],
  }),
  LABELS = Object.freeze({
    title: "title",
    canvas: "canvas",
    close: "closeButton",
    small: "smallButton",
    alert: "alert",
    button: "button",
    tip: "toolTip",
  }),
  src = getSrc("/res/data/ico_jpg/icon_"),
  A = /^#[0-9a-f]{6}$/i,
  VALUE_34 = 34;
function getBarText(r, className = "", textContent = "") {
  let element = document.createElement(r);
  if (className) {
    element.className = className;
  }
  if (textContent !== "") {
    element.textContent = textContent;
  }
  return element;
}
function D(barText, s, B, H, J) {
  barText.style.left = s + "px";
  barText.style.top = B + "px";
  if (H !== undefined) {
    barText.style.width = H + "px";
  }
  if (J !== undefined) {
    barText.style.height = J + "px";
  }
  return barText;
}
function F(r, barTexts) {
  r.textContent = "";
  r.append(...barTexts);
  return r;
}
function Y(r, s = []) {
  let B = String(r || "");
  s.forEach((item, index) => {
    B = B.replace("$" + index, () => String(item));
  });
  return B;
}
function U(B) {
  let list = [],
    list2 = [],
    P = /<\s*(\/?)\s*([a-zA-Z]+)([^>]*)>/g,
    R = 0,
    V = (Z) => {
      if (Z !== "") {
        let text = Z.replace(/&nbsp;/g, "\x20")
          .replace(/&lt;/g, "<")
          .replace(/&gt;/g, ">")
          .replace(/&amp;/g, "&");
        list.push({ text: text, color: list2.length > 0 ? list2[list2.length - 1] : null });
      }
    },
    X = String(B || "");
  for (let match = P.exec(X); match !== null; match = P.exec(X)) {
    V(X.slice(R, match.index));
    R = match.index + match[0].length;
    let lowerCase = match[2].toLowerCase();
    if (lowerCase === "br") {
      V("\x0a");
    } else {
      if (lowerCase === "font") {
        if (match[1] === "/") {
          list2.pop();
        } else {
          let match2 = /color\s*=\s*["']?\s*([^"'\s>]+)/i.exec(match[3]),
            a2 = list2.length > 0 ? list2[list2.length - 1] : null;
          list2.push(match2 && A.test(match2[1]) ? match2[1].toLowerCase() : a2);
        }
      }
    }
  }
  V(X.slice(R).replace(/<[^>]*$/, ""));
  return list;
}
function T(barText, s) {
  barText.textContent = "";
  for (let B of U(s)) {
    let span = document.createElement("span");
    span.textContent = B.text;
    if (B.color) {
      span.style.color = B.color;
    }
    barText.appendChild(span);
  }
  return barText;
}
function buildArt(barText, s) {
  s.then((result) => barText.classList.toggle("has-art", result));
  return barText;
}
function buildBtn(r, textContent, small, H) {
  let barText = getBarText("button", "sj-btn " + r, textContent);
  barText.type = "button";
  barText.addEventListener("click", () => {
    barText.blur();
    if (!barText.disabled) {
      H();
    }
  });
  return buildArt(barText, j(barText, small));
}
function getBarFill(barText, s, B) {
  let [file, name] = O[s];
  return buildArt(barText, n(barText, file, name, B));
}
function getBar(barText, s, B) {
  return buildArt(barText, k(barText, s, B));
}
var map = new Map();
function buildIcon(barText, src) {
  let buildIcon = (buildIcons) => {
      if (buildIcons) {
        barText.style.backgroundImage = 'url("' + src + "\x22)";
        barText.classList.add("has-icon");
      }
    },
    buildIcons = map.get(src);
  if (buildIcons === true || buildIcons === false) {
    buildIcon(buildIcons);
    return;
  }
  if (Array.isArray(buildIcons)) {
    buildIcons.push(buildIcon);
    return;
  }
  let list = [buildIcon];
  map.set(src, list);
  let image = new Image(),
    X = (Z) => {
      map.set(src, Z);
      for (let a0 of list) {
        a0(Z);
      }
    };
  image.onload = () => X(true);
  image.onerror = () => X(false);
  image.src = src;
}
function buildAbs(name, s, B) {
  let barText = getBarText("div", "sj-abs sj-face");
  barText.append(getBarText("span", "sj-face-name", name));
  if (s > 0) {
    buildIcon(barText, "" + src + s + ".jpg");
  }
  barText.append(getBarText("span", "sj-face-count", String(B)));
  return barText;
}
var Win = class {
  constructor(r, opts) {
    this.opts = opts;
    this.visible = false;
    this.root = getBarText("div", "sj-window hidden");
    let style = this.root.style;
    style.width = opts.width + "px";
    style.height = opts.height + "px";
    style.marginLeft = -Math.round(opts.width / 2) + "px";
    style.marginTop = -Math.round(opts.height / 2) + "px";
    this.bar = getBar(getBarText("div", "sj-title"), LABELS.title, { mode: "slice" });
    this.bar.append(getBarText("span", "t-title sj-title-text", opts.title));
    this.bar.append(buildBtn("sj-close", "Đóng", LABELS.close, () => this.close()));
    this.canvas = getBar(getBarText("div", "sj-canvas"), LABELS.canvas, { mode: "slice" });
    this.canvas.style.top = VALUE_34 - 1 + "px";
    this.canvas.style.height = opts.height - VALUE_34 + 1 + "px";
    this.root.append(this.canvas, this.bar);
    r.append(this.root);
    this.root.addEventListener("pointerdown", () => h(this.root));
    this.enableDrag();
  }
  open() {
    if (!this.visible) {
      this.visible = true;
      this.root.classList.remove("hidden");
      if (this.opts.onOpen) {
        this.opts.onOpen();
      }
    }
    h(this.root);
  }
  close() {
    if (this.visible) {
      this.visible = false;
      this.root.classList.add("hidden");
      if (this.opts.onClose) {
        this.opts.onClose();
      }
    }
  }
  enableDrag() {
    let r = false,
      s = 0,
      t = 0;
    this.bar.addEventListener("pointerdown", (event) => {
      if (event.button !== 0 || (event.target && event.target.tagName === "BUTTON")) {
        return;
      }
      let rect = this.root.getBoundingClientRect();
      r = true;
      s = event.clientX - rect.left;
      t = event.clientY - rect.top;
      this.bar.setPointerCapture(event.pointerId);
    });
    this.bar.addEventListener("pointermove", (event) => {
      if (!r) {
        return;
      }
      let style = this.root.style;
      style.marginLeft = "0";
      style.marginTop = "0";
      style.left = Math.max(0, event.clientX - s) + "px";
      style.top = Math.max(0, event.clientY - t) + "px";
    });
    let B = (event) => {
      if (r) {
        r = false;
        this.bar.releasePointerCapture(event.pointerId);
      }
    };
    this.bar.addEventListener("pointerup", B);
    this.bar.addEventListener("pointercancel", B);
  }
};
function buildAlert(root, s) {
  getBox({
    root: root,
    cls: "sj-alert",
    text: T(getBarText("div", "sj-alert-rich"), s),
    buttons: [{ label: "Xác nhận" }],
  });
}
function buildTip(r) {
  let bar = getBar(getBarText("div", "sj-tip hidden"), LABELS.tip, { mode: "slice" });
  r.append(bar);
  let B = () => bar.classList.add("hidden");
  return (H, J) => {
    let P = (event) => {
      T(bar, J);
      bar.classList.remove("hidden");
      let offsetWidth = bar.offsetWidth || 0,
        offsetHeight = bar.offsetHeight || 0,
        innerWidth = typeof window < "u" ? window.innerWidth : 0,
        innerHeight = typeof window < "u" ? window.innerHeight : 0,
        a1 =
          innerWidth > 0 && event.clientX + offsetWidth + 10 > innerWidth
            ? event.clientX - offsetWidth
            : event.clientX + 10,
        a2 =
          innerHeight > 0 && event.clientY + offsetHeight + 10 > innerHeight
            ? event.clientY - offsetHeight
            : event.clientY + 10;
      bar.style.left = Math.max(0, a1) + "px";
      bar.style.top = Math.max(0, a2) + "px";
      i(bar, H.getBoundingClientRect());
    };
    H.addEventListener("pointerenter", P);
    H.addEventListener("pointermove", P);
    H.addEventListener("pointerleave", B);
  };
}
function readRecord(reader) {
  let map = new Map();
  for (let J = reader.u8(); J > 0 && !reader.bad; J--) {
    let P = reader.i32(),
      record = { state: reader.u8(), got: new Map() };
    for (let V = reader.u8(); V > 0 && !reader.bad; V--) {
      let X = reader.i32();
      record.got.set(X, reader.i32());
    }
    map.set(P, record);
  }
  return map;
}
function readRecord2(reader) {
  return { id: reader.i32(), points: [reader.i16(), reader.i16(), reader.i16(), reader.i16()] };
}
export {
  LABELS as a,
  getBarText as b,
  D as c,
  F as d,
  Y as e,
  U as f,
  T as g,
  buildBtn as h,
  getBarFill as i,
  buildAbs as j,
  Win as k,
  buildAlert as l,
  buildTip as m,
  readRecord as n,
  readRecord2 as o,
};
