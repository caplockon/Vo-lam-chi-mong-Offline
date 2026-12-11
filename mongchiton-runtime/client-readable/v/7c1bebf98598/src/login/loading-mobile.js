import {
  k as getSrc,
  p as g,
  q as i,
  r as buildChu,
  s as m,
  z as buildFrame,
} from "../ui-kit/mobile-window.js";
import { b as o } from "./loading-screen.js";
import "../ui-kit/art-loader.js";
import "../ui-kit/login-buttons.js";
import { N as p } from "./character-creation.js";
import "../character/avatar-head-url.js";
import "../ui-kit/touch-mode.js";
import "../ui-kit/alert-dialog.js";
import "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import { A as getHref } from "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
var NUMBERS = { x: 143, y: 631, w: 994, h: 9 };
function L(cssMThanhTuuCss) {
  return new Promise((resolve) => {
    let link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = getHref(cssMThanhTuuCss);
    link.onload = link.onerror = () => resolve();
    document.head.appendChild(link);
  });
}
var images = [],
  images2 = [];
function C(s) {
  return Promise.all(
    s.map(
      (src, index) =>
        new Promise((resolve) => {
          let image = new Image();
          images.push(image);
          if (index < 3) {
            images2.push(image);
          }
          let timer = setTimeout(resolve, 4000);
          image.onload = image.onerror = () => {
            clearTimeout(timer);
            resolve();
          };
          image.src = src;
        }),
    ),
  );
}
async function buildNen() {
  await Promise.all([
    L("css/m/tai.css"),
    C([getSrc("tai-nen"), getSrc("tai-thanh"), getSrc("tai-day"), p.age.set[0][0]]),
  ]);
  let taiElement = g("div", "mk-tai hidden"),
    frame = buildFrame({ ten: "mk-tai-khung", an: true });
  frame.before(taiElement);
  let taiTuoiElement = i(g("img", "mk-tai-tuoi"), { x: 20, y: 16, w: 230, h: 55 });
  taiTuoiElement.src = p.age.set[0][0];
  taiTuoiElement.alt = p.age.alt;
  let taiThanhElement = i(g("div", "mk-tai-thanh"), { x: 117, y: 618, w: 1046, h: 35 }),
    taiDayElement = i(g("div", "mk-tai-day"), { x: NUMBERS.x, y: NUMBERS.y, w: 0, h: NUMBERS.h }),
    taiChuElement = i(g("div", "mk-tai-chu"), { x: 0, y: 647, w: 1280, h: 34 }),
    firstChild = buildChu("", "tai");
  taiChuElement.append(firstChild);
  frame.append(taiTuoiElement, taiThanhElement, taiDayElement, taiChuElement);
  let E = () => {
    let rect = taiElement.getBoundingClientRect();
    if (!(rect.width > 0) || !(rect.height > 0)) {
      return;
    }
    let G = Math.min(rect.width / 1280, rect.height / 720);
    for (let H of [taiElement, frame]) {
      H.style.setProperty("--mk-k", String(G));
      H.style.setProperty("--mk-x", (rect.width - 1280 * G) / 2 + "px");
      H.style.setProperty("--mk-y", (rect.height - 720 * G) / 2 + "px");
    }
  };
  window.addEventListener("resize", () => !taiElement.classList.contains("hidden") && E());
  o({
    ve(F) {
      taiElement.classList.toggle("hidden", !F.hien);
      frame.classList.toggle("hidden", !F.hien);
      let flag = !images2.every((image) => image.complete && image.naturalWidth > 0);
      taiElement.classList.toggle("mk-tai-kh", flag);
      frame.classList.toggle("mk-tai-kh", flag);
      if (!F.hien) {
        return;
      }
      E();
      let H = Math.max(0, Math.min(1, Number(F.ti) || 0));
      taiDayElement.style.width = Math.max(NUMBERS.h, Math.round(NUMBERS.w * H)) + "px";
      taiDayElement.style.display = H > 0 ? "" : "none";
      m(firstChild, F.chu);
    },
  });
}
export { buildNen as dung };
