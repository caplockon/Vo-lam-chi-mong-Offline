import { W as e } from "../ui-kit/art-loader.js";
import { f as getBox } from "../ui-kit/alert-dialog.js";
import { i as j, u as n } from "../ui-kit/window-placement.js";
import { B as o, C as p, s as LABELS2, t as getSrc, x as t } from "../ui-kit/art-cache.js";
import { x as getSrc2 } from "../core/environment.js";
var E = Object.freeze({
    lockBg: [LABELS2.UI, "ui.kongminglock.ui"],
    lockPrize: [LABELS2.UI, "ui.jiemiJiangpin.txt"],
    lockTreasure: [LABELS2.UI, "ui.mizangZhenpin.txt"],
    lockRare: [LABELS2.UI, "ui.huoyueZhenpin.txt"],
    squirrelBg: [LABELS2.UI, "ui.squirrel.ui"],
    squirrel: [LABELS2.UI, "ui.squirrel"],
    pineBlue: [LABELS2.UI, "ui.squirrel.pinecone.blue.up"],
    pineGreen: [LABELS2.UI, "ui.squirrel.pinecone.green.up"],
    pinePurple: [LABELS2.UI, "ui.squirrel.pinecone.purple.up"],
    pineGold: [LABELS2.UI, "ui.squirrel.pinecone.gold"],
    barBg: [LABELS2.UI, "ui.kungfu.exp.bg"],
    barGreen: [LABELS2.UI, "ui.main.color.green"],
    barRed: [LABELS2.UI, "ui.main.color.red"],
    slot: [LABELS2.UI, "ui.tiem.slot"],
    hot: [LABELS2.UI, "ui.squirrel.nonsuch"],
    giftMask: [LABELS2.UI, "ui.item.gift.mask"],
    packBg: [LABELS2.UI, "ui.aojianyouli.ui"],
    copper: [LABELS2.UI, "ui.ico.money.copper"],
    locked: [LABELS2.UI, "ui.ico.money.silver"],
    hammerBg: [LABELS2.UI, "ui.qianchuibailian.ui"],
  }),
  LABELS = Object.freeze({
    title: "title",
    canvas: "canvas",
    canvasBtn: "canvas_btn",
    close: "closeButton",
    second: "secondButton",
    check: "checkBox",
    tip: "backGroud",
    box: "box",
    list: "list",
    drop: "bottomButton",
    pineBlue: "pinecone_blue",
    pineGreen: "pinecone_green",
    pinePurple: "pinecone_purple",
    forge: "qianchuibailian_xuliBtn",
    lead: "menuBg",
    alert: "alert",
    button: "button",
  }),
  F = Object.freeze({
    dig: { file: "res/data/mc/wabao.swf", frames: 30, w: 224, h: 189 },
    hammer: { file: "res/data/mc/qianchuibailian/qichui.swf", frames: 29, w: 175, h: 185 },
  }),
  VALUE_30 = 30,
  src = getSrc2("/res/data/ico_jpg/icon_"),
  G = /^#[0-9a-f]{6}$/i,
  VALUE_34 = 34;
function l(z, className = "", textContent = "") {
  let element = document.createElement(z);
  if (className) {
    element.className = className;
  }
  if (textContent !== "") {
    element.textContent = textContent;
  }
  return element;
}
function et(node, markX, value40, V, Y) {
  node.style.left = markX + "px";
  node.style.top = value40 + "px";
  if (V !== undefined) {
    node.style.width = V + "px";
  }
  if (Y !== undefined) {
    node.style.height = Y + "px";
  }
  return node;
}
var VALUE_2500 = 2500;
function h(z, opEnabled) {
  z.classList.toggle("hidden", !!opEnabled);
}
function nt(z, opEnabled) {
  z.disabled = !opEnabled;
}
function it(z, J = []) {
  let Q = String(z || "");
  J.forEach((item, index) => {
    Q = Q.replace("$" + index, () => String(item));
  });
  return Q;
}
function q(text) {
  let list = [],
    list2 = [],
    V = /<\s*(\/?)\s*([a-zA-Z]+)([^>]*)>/g,
    Y = 0,
    Z = (a1) => {
      if (a1 !== "") {
        let text = a1
          .replace(/&nbsp;/g, "\x20")
          .replace(/&lt;/g, "<")
          .replace(/&gt;/g, ">")
          .replace(/&amp;/g, "&");
        list.push({ text: text, color: list2.length > 0 ? list2[list2.length - 1] : null });
      }
    },
    a0 = String(text || "");
  for (let match = V.exec(a0); match !== null; match = V.exec(a0)) {
    Z(a0.slice(Y, match.index));
    Y = match.index + match[0].length;
    let lowerCase = match[2].toLowerCase();
    if (lowerCase === "br") {
      Z("\x0a");
    } else {
      if (lowerCase === "font") {
        if (match[1] === "/") {
          list2.pop();
        } else {
          let match2 = /color\s*=\s*["']?\s*([^"'\s>]+)/i.exec(match[3]),
            a4 = list2.length > 0 ? list2[list2.length - 1] : null,
            a5 = match2 ? (match2[1].startsWith("#") ? match2[1] : "#" + match2[1]) : "";
          list2.push(G.test(a5) ? a5.toLowerCase() : a4);
        }
      }
    }
  }
  Z(a0.slice(Y));
  return list;
}
function getHelp(z, text) {
  z.textContent = "";
  for (let Q of q(text)) {
    let span = document.createElement("span");
    span.textContent = Q.text;
    if (Q.color) {
      span.style.color = Q.color;
    }
    z.appendChild(span);
  }
  return z;
}
function buildArt(goButton, J) {
  J.then((result) => goButton.classList.toggle("has-art", result));
  return goButton;
}
function getBtn(z, cook, second, V) {
  let goButton = l("button", "tg-btn " + z, cook);
  goButton.type = "button";
  goButton.addEventListener("click", () => {
    goButton.blur();
    if (!goButton.disabled) {
      V();
    }
  });
  return buildArt(goButton, o(goButton, second));
}
function buildIconBtn(z, drop, cook, V) {
  let btn = getBtn("tg-icon-btn " + z, cook, drop, V);
  btn.setAttribute("aria-label", cook);
  return btn;
}
function k(goButton, mark, Q) {
  let [file, name] = E[mark];
  return buildArt(goButton, t(goButton, file, name, Q));
}
function O(tip, J, Q) {
  return buildArt(tip, p(tip, J, Q));
}
var tipElement = null;
function buildTip(z) {
  if (!tipElement) {
    tipElement = O(l("div", "tg-tip hidden"), LABELS.tip, { mode: "slice" });
    z.appendChild(tipElement);
  }
  return tipElement;
}
function D() {
  if (tipElement) {
    h(tipElement, true);
  }
}
function rt(z, J, Q, V = {}) {
  let dx = V.dx === undefined ? 4 : V.dx,
    dy = V.dy === undefined ? 4 : V.dy,
    a0 = (event) => {
      let root = buildTip(z);
      root.style.left = event.clientX + dx + "px";
      root.style.top = event.clientY + dy + "px";
      n(root);
    };
  J.addEventListener("pointerenter", (event) => {
    let tip = buildTip(z);
    getHelp(tip, typeof Q == "function" ? Q() : Q);
    h(tip, false);
    a0(event);
  });
  J.addEventListener("pointermove", a0);
  J.addEventListener("pointerleave", D);
}
var map = new Map();
function buildIcon(absElement, src) {
  let buildIcon = (buildIcons) => {
      if (buildIcons) {
        absElement.style.backgroundImage = 'url("' + src + "\x22)";
        absElement.classList.add("has-icon");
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
  if (typeof Image > "u") {
    buildIcon(true);
    return;
  }
  let list = [buildIcon];
  map.set(src, list);
  let image = new Image(),
    a0 = (a1) => {
      map.set(src, a1);
      for (let a2 of list) {
        a2(a1);
      }
    };
  image.onload = () => a0(true);
  image.onerror = () => a0(false);
  image.src = src;
}
function buildAbs(z, J = {}) {
  let absElement = l("div", "tg-abs tg-face");
  absElement.append(l("span", "tg-face-name", z ? z.name : ""));
  if (z && z.icon > 0) {
    buildIcon(absElement, "" + src + z.icon + ".jpg");
  }
  if (J.quality >= 2 && J.quality <= 6) {
    let light = l("div", "tg-face-light tg-q" + J.quality);
    absElement.append(light);
    e(light, J.quality);
  }
  if (J.count) {
    absElement.append(l("span", "tg-face-count", String(J.count)));
  }
  if (J.hot) {
    absElement.append(k(l("div", "tg-face-hot"), "hot"));
  }
  let faceMaskElement = null;
  absElement.select = (Z) => {
    if (Z && !faceMaskElement) {
      faceMaskElement = k(l("div", "tg-face-mask"), "giftMask");
    }
    if (faceMaskElement) {
      if (Z) {
        absElement.append(faceMaskElement);
      } else {
        faceMaskElement.remove();
      }
    }
    absElement.classList.toggle("is-selected", !!Z);
  };
  return absElement;
}
function at(anchor, items, id, V) {
  anchor.addEventListener("pointerenter", (event) => {
    let Z = items();
    if (Z && Z.tooltip) {
      Z.tooltip.show(id, V, event.clientX, event.clientY, { anchor: anchor });
    }
  });
  anchor.addEventListener("pointermove", (event) => {
    let Z = items();
    if (Z && Z.tooltip) {
      Z.tooltip.move(event.clientX, event.clientY);
    }
  });
  anchor.addEventListener("pointerleave", () => {
    let Y = items();
    if (Y && Y.tooltip) {
      Y.tooltip.hide();
    }
  });
}
function getCheck1(z) {
  let node = l("button", "tg-abs tg-check");
  node.type = "button";
  node.setAttribute("role", "checkbox");
  let record = {
    node: node,
    checked: false,
    set(V) {
      record.checked = !!V;
      node.classList.toggle("is-checked", record.checked);
      node.setAttribute("aria-checked", record.checked ? "true" : "false");
    },
  };
  node.addEventListener("click", () => {
    node.blur();
    record.set(!record.checked);
    z(record.checked);
  });
  record.set(false);
  return record;
}
function getBar(z, w, h2, V = {}) {
  let node = l("div", "tg-abs tg-bar");
  node.style.width = w + "px";
  node.style.height = h2 + "px";
  let barFillElement = l("div", "tg-bar-fill"),
    [file, second] = E[z];
  barFillElement.style.backgroundImage = 'url("' + getSrc(file, second) + "\x22)";
  let barNumElement = l("div", "t-bar-num tg-bar-num");
  h(barNumElement, !V.number);
  node.append(barFillElement, barNumElement);
  return {
    node: node,
    set(a3, a4) {
      let a5 = a4 > 0 ? Math.max(0, Math.min(a3, a4)) : 0;
      barFillElement.style.width = (a4 > 0 ? (a5 / a4) * w : 0) + "px";
      barNumElement.textContent = V.percent
        ? (a4 > 0 ? Math.trunc((a3 / a4) * 100) : 0) + "%"
        : a3 + "/" + a4;
    },
  };
}
var VALUE_60000 = 60000,
  AbsView = class {
    constructor(z, movie) {
      this.movie = movie;
      this.node = l("img", "tg-abs tg-movie " + z);
      this.node.alt = "";
      this.node.draggable = false;
      this.node.width = movie.w;
      this.node.height = movie.h;
      this.brokenUntil = 0;
      this.node.addEventListener("error", () => {
        this.brokenUntil = Date.now() + VALUE_60000;
        this.stop();
        h(this.node, true);
      });
      this.timer = 0;
      this.frame = 1;
    }
    isBroken() {
      return Date.now() < this.brokenUntil;
    }
    url(frame) {
      return getSrc(this.movie.file, 0, { frame: frame });
    }
    show(frame = 1) {
      this.stop();
      if (this.isBroken()) {
        h(this.node, true);
        return;
      }
      this.frame = frame;
      h(this.node, false);
      this.node.src = this.url(frame);
    }
    play(z) {
      this.stop();
      if (this.isBroken()) {
        h(this.node, true);
        if (z) {
          z();
        }
        return;
      }
      this.frame = 1;
      h(this.node, false);
      this.node.src = this.url(1);
      this.timer = setInterval(
        () => {
          this.frame++;
          if (this.frame > this.movie.frames) {
            this.stop();
            if (z) {
              z();
            }
            return;
          }
          this.node.src = this.url(this.frame);
        },
        Math.round(1000 / VALUE_30),
      );
    }
    stop() {
      if (this.timer) {
        clearInterval(this.timer);
        this.timer = 0;
      }
    }
    hide() {
      this.stop();
      h(this.node, true);
    }
  };
function buildAlert(root, J) {
  return {
    close: getBox({
      root: root,
      cls: "tg-alert",
      text: getHelp(l("div", "tg-alert-rich"), J.text),
      buttons: J.buttons,
    }).close,
  };
}
var Win = class {
    constructor(z, opts) {
      this.opts = opts;
      this.visible = false;
      this.root = l("div", "tg-window hidden " + (opts.className || ""));
      let style = this.root.style;
      style.width = opts.width + "px";
      style.height = opts.height + "px";
      this.bar = O(l("div", "tg-title"), LABELS.title, { mode: "slice" });
      this.titleText = l("span", "t-title tg-title-text", opts.title);
      this.bar.append(this.titleText);
      this.bar.append(getBtn("tg-close", "Đóng", LABELS.close, () => this.close()));
      this.canvas = O(l("div", "tg-canvas"), opts.canvas || LABELS.canvas, { mode: "slice" });
      this.canvas.style.top = VALUE_34 - 1 + "px";
      this.canvas.style.height = opts.height - VALUE_34 + 1 + "px";
      this.root.append(this.canvas, this.bar);
      z.append(this.root);
      this.root.addEventListener("pointerdown", () => j(this.root));
      if (opts.drag !== false) {
        this.enableDrag();
      }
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
        D();
        if (this.opts.onClose) {
          this.opts.onClose();
        }
      }
    }
    enableDrag() {
      let z = false,
        J = 0,
        Q = 0;
      this.bar.classList.add("is-drag");
      this.bar.addEventListener("pointerdown", (event) => {
        if (
          event.button !== 0 ||
          (event.target && event.target.tagName === "BUTTON") ||
          (this.opts.canDrag && !this.opts.canDrag())
        ) {
          return;
        }
        if (this.opts.onDragStart) {
          this.opts.onDragStart();
        }
        let rect = this.root.getBoundingClientRect();
        z = true;
        J = event.clientX - rect.left;
        Q = event.clientY - rect.top;
        this.bar.setPointerCapture(event.pointerId);
      });
      this.bar.addEventListener("pointermove", (event) => {
        if (!z) {
          return;
        }
        let style = this.root.style;
        style.left = Math.max(0, event.clientX - J) + "px";
        style.top = Math.max(0, event.clientY - Q) + "px";
      });
      let V = (event) => {
        if (z) {
          z = false;
          this.bar.releasePointerCapture(event.pointerId);
        }
      };
      this.bar.addEventListener("pointerup", V);
      this.bar.addEventListener("pointercancel", V);
    }
  },
  NUMBERS = Object.freeze([3100, 3200, 3300]),
  NUMBERS2 = Object.freeze([3011, 3012, 3013, 3014, 3015]),
  NUMBERS3 = Object.freeze([7004, 9180, 9221, 9222]),
  VALUE_18 = 18,
  VALUE_2 = 2;
function readRecord(reader) {
  let record = {
    id: reader.i32(),
    pos: reader.i32(),
    quality: reader.u8(),
    count: reader.i16(),
    hot: reader.u8() === 1,
    stars: reader.u8(),
    opts: [],
  };
  for (let Q = reader.u8(); Q > 0 && !reader.bad; Q--) {
    record.opts.push({ type: reader.u8(), val: reader.i32() });
  }
  record.bind = reader.u8() === 1;
  return record;
}
function readRecord2(reader) {
  let panel = reader.u8(),
    Q = reader.u8(),
    unclaimed = Q === 1,
    resume = Q === 2,
    awards = [];
  for (let a3 = reader.u8(); a3 > 0 && !reader.bad; a3--) {
    awards.push(readRecord(reader));
  }
  let hit = readRecord(reader),
    box = reader.i32(),
    result = hit.pos > 0 ? awards.findIndex((award) => award.pos === hit.pos) + 1 : 0;
  return {
    panel: panel,
    unclaimed: unclaimed,
    resume: resume,
    awards: awards,
    hit: hit,
    result: result,
    box: box,
  };
}
function readRecord3(reader) {
  return { effect: reader.u8() === 1, box: reader.i32(), pos: reader.i32() };
}
function readRecord4(reader) {
  let record = { points: reader.i32(), awards: [] };
  for (let Q = reader.u8(); Q > 0 && !reader.bad; Q--) {
    record.awards.push(reader.i16());
  }
  return record;
}
function readRecord5(reader) {
  let record = {
    box: reader.i32(),
    slot: reader.i16(),
    level: reader.i16(),
    copper: reader.i32(),
    locked: reader.i32(),
    items: [],
  };
  for (let Q = reader.u8(); Q > 0 && !reader.bad; Q--) {
    record.items.push({
      id: reader.i32(),
      count: reader.i32(),
      quality: reader.u8(),
      bind: reader.u8() === 1,
    });
  }
  return record;
}
function readRecord6(reader) {
  let record = { box: reader.i32(), slot: reader.i16(), items: [] };
  for (let Q = reader.u8(); Q > 0 && !reader.bad; Q--) {
    record.items.push({ id: reader.i32(), count: reader.i32(), bind: reader.u8() === 1 });
  }
  return record;
}
function readRecord7(reader) {
  return { rate: reader.i16(), text: reader.str() };
}
function readRecord8(reader) {
  let accepted = reader.u8() === 1,
    win = accepted && reader.u8() === 1,
    slot = win ? reader.i16() : 0;
  return { accepted: accepted, win: win, slot: slot };
}
function St(award, J) {
  let durability = J && J.durability > 0 ? J.durability : 0;
  return {
    slot: award.pos,
    id: award.id,
    count: award.count,
    quality: award.quality,
    bind: award.bind,
    dur: durability,
    innate: 0,
    stars: new Array(award.stars).fill(1),
    opts: award.opts.map((opt) => ({ type: opt.type, val: opt.val })),
    durMax: durability,
    gems: [],
    cvType: 0,
    cvVal: 0,
    ascend: 0,
  };
}
export {
  LABELS as a,
  F as b,
  l as c,
  et as d,
  VALUE_2500 as e,
  h as f,
  nt as g,
  it as h,
  getHelp as i,
  getBtn as j,
  buildIconBtn as k,
  k as l,
  O as m,
  rt as n,
  buildAbs as o,
  at as p,
  getCheck1 as q,
  getBar as r,
  AbsView as s,
  buildAlert as t,
  Win as u,
  NUMBERS as v,
  NUMBERS2 as w,
  VALUE_18 as x,
  VALUE_2 as y,
  readRecord2 as z,
  readRecord3 as A,
  readRecord4 as B,
  readRecord5 as C,
  readRecord6 as D,
  readRecord7 as E,
  readRecord8 as F,
  St as G,
};
