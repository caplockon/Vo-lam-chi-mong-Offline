import { a as l, e as src } from "../rewards/welfare-art.js";
import { d as o } from "./item-tooltip-bindings.js";
import { A as p, B as q, C as r, x as t } from "./art-cache.js";
function c(x, className = "", textContent = "") {
  let element = document.createElement(x);
  if (className) {
    element.className = className;
  }
  if (textContent !== "") {
    element.textContent = textContent;
  }
  return element;
}
function g(luck, x, y, w, h) {
  luck.style.left = x + "px";
  luck.style.top = y + "px";
  if (w !== undefined) {
    luck.style.width = w + "px";
  }
  if (h !== undefined) {
    luck.style.height = h + "px";
  }
  return luck;
}
function buildAbs(w, name, x, y, w2) {
  return g(c("div", "dl-abs " + w, name), x, y, w2);
}
function buildArt(w, B) {
  B.then((result) => w.classList.toggle("has-art", result));
  return w;
}
function buildBtn(w, btn, second, E) {
  let goButton = c("button", "dl-btn " + w, btn);
  goButton.type = "button";
  goButton.addEventListener("click", () => {
    goButton.blur();
    if (!goButton.disabled) {
      E();
    }
  });
  return buildArt(goButton, q(goButton, second));
}
function N(pane, B, C) {
  let [file, name] = l[B];
  return buildArt(pane, t(pane, file, name, C));
}
function h(tip, box) {
  return buildArt(tip, r(tip, box));
}
function getBoxBtn(inlayBtn, giftBox) {
  return buildArt(
    inlayBtn,
    p(inlayBtn, giftBox.file, { up: giftBox.up, over: giftBox.over, down: giftBox.down }),
  );
}
var map = new Map();
function buildIcon(itemIconElement, src) {
  let buildIcon = (buildIcons) => {
      if (buildIcons) {
        itemIconElement.style.backgroundImage = 'url("' + src + "\x22)";
        itemIconElement.classList.add("has-icon");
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
    K = (Q) => {
      map.set(src, Q);
      for (let S of list) {
        S(Q);
      }
    };
  image.onload = () => K(true);
  image.onerror = () => K(false);
  image.src = src;
}
function buildItem(reward, B = {}) {
  let node = B.slot === false ? c("div", "dl-item") : N(c("div", "dl-item"), "slot");
  o(node, () => reward);
  let itemIconElement = c("div", "dl-item-icon", reward.name);
  node.append(itemIconElement);
  if (reward.icon > 0) {
    buildIcon(itemIconElement, "" + src + reward.icon + ".jpg");
  }
  if (reward.count > 0) {
    node.append(c("span", "dl-item-count", String(reward.count)));
  }
  return node;
}
function v(w, cardNodes) {
  w.textContent = "";
  w.append(...cardNodes);
  return w;
}
var PACKET = Object.freeze({
    SignInfo: 530,
    SignCheck: 531,
    SignClaim: 532,
    OnlineInfo: 533,
    LoginClaim: 534,
    BoxClaim: 535,
    ActiveInfo: 536,
    ActiveCheck: 537,
    ChestClaim: 538,
    BenefitInfo: 539,
    CodeCheck: 540,
    CodeRedeem: 541,
    PendingTake: 542,
    Affiche: 543,
  }),
  PACKET2 = Object.freeze({
    Sign: 550,
    Online: 551,
    Box: 552,
    Active: 553,
    Benefit: 554,
    Code: 555,
    CodeDone: 556,
    Pending: 557,
    Hint: 558,
    Affiche: 559,
    Open: 560,
  }),
  VALUE_1 = 1,
  VALUE_2 = 2,
  VALUE_12 = 1,
  VALUE_22 = 2,
  VALUE_4 = 4,
  VALUE_8 = 8,
  VALUE_16 = 16,
  VALUE_13 = 1,
  VALUE_23 = 2,
  VALUE_100 = 100;
export {
  c as a,
  g as b,
  buildAbs as c,
  buildBtn as d,
  N as e,
  h as f,
  getBoxBtn as g,
  buildItem as h,
  v as i,
  PACKET as j,
  PACKET2 as k,
  VALUE_1 as l,
  VALUE_2 as m,
  VALUE_12 as n,
  VALUE_22 as o,
  VALUE_4 as p,
  VALUE_8 as q,
  VALUE_16 as r,
  VALUE_13 as s,
  VALUE_23 as t,
  VALUE_100 as u,
};
