import { i as e, l as h } from "../ui-kit/art-loader.js";
import { f as getBox } from "../ui-kit/alert-dialog.js";
import { i as j } from "../ui-kit/window-placement.js";
import { B as n, C as o, s as LABELS2, t as getSrc, x as t } from "../ui-kit/art-cache.js";
import { x as getSrc2 } from "../core/environment.js";
var m = Object.freeze({
    refineBg: [LABELS2.UI, "ui.amulet.sarira.refine.ui"],
    resetBg: [LABELS2.UI, "ui.amulet.kungfu.reset.ui"],
    inlayBg: [LABELS2.UI, "ui.amulet.sarira.option.ui"],
    thanLongBg: [LABELS2.UI, "ui.amulet.shenlong.ui"],
    textPearl: [LABELS2.UI, "ui.amulet.text.julingzhu"],
    textRefine: [LABELS2.UI, "ui.amulet.text.jinglianshi"],
    textLuck: [LABELS2.UI, "ui.amulet.text.luckstone"],
    slot: [LABELS2.UI, "ui.tiem.slot"],
    checkOn: [LABELS2.SKIN, "ui.checkBox.select"],
    checkOff: [LABELS2.SKIN, "ui.checkBox.unSelect"],
    bar: [LABELS2.UI, "ui.loadingbar.small"],
  }),
  LABELS = Object.freeze({
    title: "title",
    canvasBtn: "canvas_btn",
    secondTitle: "sceond_title",
    secondCanvas: "second_canvas",
    close: "closeButton",
    second: "secondButton",
    small: "smallButton",
    tab: "tabBarButton",
    alert: "alert",
    button: "button",
    drop: "bottomButton",
    list: "backGroud",
  }),
  src = getSrc2("/res/data/ico_jpg/icon_"),
  _ = /^#[0-9a-f]{6}$/i;
function l(D, className = "", textContent = "") {
  let element = document.createElement(D);
  if (className) {
    element.className = className;
  }
  if (textContent !== "") {
    element.textContent = textContent;
  }
  return element;
}
function A(btn, x, y, S, V) {
  btn.style.left = x + "px";
  btn.style.top = y + "px";
  if (S !== undefined) {
    btn.style.width = S + "px";
  }
  if (V !== undefined) {
    btn.style.height = V + "px";
  }
  return btn;
}
function F(D, list) {
  D.textContent = "";
  D.append(...list);
  return D;
}
function G(luckList, K) {
  luckList.classList.toggle("hidden", K);
}
function H(barText, K = []) {
  let P = String(barText || "");
  K.forEach((item, index) => {
    P = P.replace("$" + index, () => String(item));
  });
  return P;
}
function O(text) {
  let list = [],
    list2 = [],
    V = /<\s*(\/?)\s*([a-zA-Z]+)([^>]*)>/g,
    W = 0,
    X = (a0) => {
      if (a0 !== "") {
        let text = a0
          .replace(/&nbsp;/g, "\x20")
          .replace(/&lt;/g, "<")
          .replace(/&gt;/g, ">")
          .replace(/&amp;/g, "&");
        list.push({ text: text, color: list2.length > 0 ? list2[list2.length - 1] : null });
      }
    },
    Y = String(text || "");
  for (let match = V.exec(Y); match !== null; match = V.exec(Y)) {
    X(Y.slice(W, match.index));
    W = match.index + match[0].length;
    let lowerCase = match[2].toLowerCase();
    if (lowerCase === "br") {
      X("\x0a");
    } else {
      if (lowerCase === "font") {
        if (match[1] === "/") {
          list2.pop();
        } else {
          let match2 = /color\s*=\s*["']?\s*([^"'\s>]+)/i.exec(match[3]),
            a3 = list2.length > 0 ? list2[list2.length - 1] : null;
          list2.push(match2 && _.test(match2[1]) ? match2[1].toLowerCase() : a3);
        }
      }
    }
  }
  X(Y.slice(W).replace(/<[^>]*$/, ""));
  return list;
}
function U(cost, text) {
  cost.textContent = "";
  for (let P of O(text)) {
    let span = document.createElement("span");
    span.textContent = P.text;
    if (P.color) {
      span.style.color = P.color;
    }
    cost.appendChild(span);
  }
  return cost;
}
function getCount(D, text, x, y, V) {
  return A(U(l("div", "am-abs " + D), text), x, y, V);
}
function buildArt(luckCheck, K) {
  K.then((result) => luckCheck.classList.toggle("has-art", result));
  return luckCheck;
}
function buildBtn(D, putLabel, P, S) {
  let goButton = l("button", "am-btn " + D, putLabel);
  goButton.type = "button";
  goButton.addEventListener("click", () => {
    goButton.blur();
    if (!goButton.disabled) {
      S();
    }
  });
  return buildArt(goButton, n(goButton, P));
}
function getRoot(luckCheck, K, P) {
  let [file, name] = m[K];
  return buildArt(luckCheck, t(luckCheck, file, name, P));
}
function B(tip, K, P) {
  return buildArt(tip, o(tip, K, P));
}
var map = new Map();
function buildIcon(D, src) {
  let buildIcon = (buildIcons) => {
      if (buildIcons) {
        D.style.backgroundImage = 'url("' + src + "\x22)";
        D.classList.add("has-icon");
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
    X = (Y) => {
      map.set(src, Y);
      for (let a0 of list) {
        a0(Y);
      }
    };
  image.onload = () => X(true);
  image.onerror = () => X(false);
  image.src = src;
}
function buildAbs(def, K = {}) {
  let P = l("div", "am-abs am-face" + (K.gray ? " am-gray" : ""));
  if (def) {
    P.append(l("span", "am-face-name", def.name));
    if (def.icon > 0) {
      buildIcon(P, "" + src + def.icon + ".jpg");
    }
    if (K.count !== undefined) {
      P.append(l("span", "am-face-count", String(K.count)));
    }
  }
  return P;
}
var R = {
    panel_btn: { title: LABELS.title, body: LABELS.canvasBtn, head: 34, textY: 7 },
    sceondPanel: { title: LABELS.secondTitle, body: LABELS.secondCanvas, head: 25, textY: 2 },
  },
  Win = class {
    constructor(D, opts) {
      this.opts = opts;
      this.visible = false;
      let P = R[opts.kind];
      this.root = l("div", "am-window " + opts.className + " hidden");
      let style = this.root.style;
      style.width = opts.width + "px";
      style.height = opts.height + "px";
      style.marginLeft = -Math.round(opts.width / 2) + "px";
      style.marginTop = -Math.round(opts.height / 2) + "px";
      this.bar = B(l("div", "am-title"), P.title, { mode: "slice" });
      this.bar.style.height = P.head + "px";
      this.titleText = l("span", "t-title am-title-text", opts.title);
      this.titleText.style.top = P.textY + 2 + "px";
      this.bar.append(this.titleText);
      let V = Math.floor((P.head - 18) / 2),
        btn = buildBtn("am-close", "Đóng", LABELS.close, () => this.close());
      btn.style.top = V + "px";
      btn.style.right = V + "px";
      this.bar.append(btn);
      this.canvas = B(l("div", "am-canvas"), P.body, { mode: "slice" });
      this.canvas.style.top = P.head - 1 + "px";
      this.canvas.style.height = opts.height - P.head + 1 + "px";
      this.root.append(this.canvas, this.bar);
      D.append(this.root);
      this.root.addEventListener("pointerdown", () => j(this.root));
      this.enableDrag();
    }
    setTitle(title) {
      this.titleText.textContent = title;
    }
    open() {
      if (!this.visible) {
        this.visible = true;
        this.root.classList.remove("hidden");
        if (this.opts.onOpen) {
          this.opts.onOpen();
        }
      }
      j(this.root);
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
      let D = false,
        K = 0,
        P = 0;
      this.bar.addEventListener("pointerdown", (event) => {
        if (event.button !== 0 || (event.target && event.target.tagName === "BUTTON")) {
          return;
        }
        let rect = this.root.getBoundingClientRect();
        D = true;
        K = event.clientX - rect.left;
        P = event.clientY - rect.top;
        this.bar.setPointerCapture(event.pointerId);
      });
      this.bar.addEventListener("pointermove", (event) => {
        if (!D) {
          return;
        }
        let style = this.root.style;
        style.marginLeft = "0";
        style.marginTop = "0";
        style.left = Math.max(0, event.clientX - K) + "px";
        style.top = Math.max(0, event.clientY - P) + "px";
      });
      let S = (event) => {
        if (D) {
          D = false;
          this.bar.releasePointerCapture(event.pointerId);
        }
      };
      this.bar.addEventListener("pointerup", S);
      this.bar.addEventListener("pointercancel", S);
    }
  };
function buildAlert(root, K) {
  return {
    close: getBox({
      root: root,
      cls: "am-alert",
      title: K.title,
      text: U(l("div", "am-alert-rich"), K.text),
      buttons: K.buttons,
    }).close,
  };
}
var Buffer = class {
    constructor(element) {
      this.root = l("div", "am-buffer hidden");
      this.icon = l("div", "am-buffer-icon");
      this.root.append(this.icon);
      element.append(this.root);
    }
    show() {
      this.root.classList.remove("hidden");
      e(this.icon);
    }
    hide() {
      this.root.classList.add("hidden");
      h(this.icon);
    }
  },
  BarView = class {
    constructor(D) {
      this.root = l("div", "am-bar hidden");
      this.text = l("div", "am-bar-text");
      this.img = l("div", "am-bar-img");
      this.root.append(this.text, this.img);
      D.append(this.root);
      this.timer = 0;
    }
    show(textContent, K) {
      this.hide();
      let P = Math.max(1, Math.floor(K / 500)),
        S = 0,
        [file, second] = m.bar;
      this.text.textContent = textContent;
      this.img.style.backgroundImage = 'url("' + getSrc(file, second, { frame: 1 }) + "\x22)";
      this.root.classList.remove("hidden");
      this.timer = setInterval(() => {
        S++;
        let frame = Math.ceil((100 / P) * S);
        if (frame >= 100) {
          this.hide();
        } else {
          this.img.style.backgroundImage =
            'url("' + getSrc(file, second, { frame: frame }) + "\x22)";
        }
      }, 500);
    }
    hide() {
      if (this.timer !== 0) {
        clearInterval(this.timer);
        this.timer = 0;
      }
      this.root.classList.add("hidden");
    }
  };
export {
  LABELS as a,
  l as b,
  A as c,
  F as d,
  G as e,
  H as f,
  U as g,
  getCount as h,
  buildBtn as i,
  getRoot as j,
  B as k,
  buildAbs as l,
  Win as m,
  buildAlert as n,
  Buffer as o,
  BarView as p,
};
