import {
  F as buildNut,
  e,
  l as dang,
  n as g,
  p as h,
  q as i,
  r as buildChu,
  s as l,
  t as buildAn,
  u as getBuff,
  z as buildFrame,
} from "../ui-kit/mobile-window.js";
import { g as p } from "./chat-box.js";
import "../core/gm-tools.js";
import "./gm-badge.js";
import "../social/friend-labels.js";
import "../social/friend-state.js";
import { d as r } from "./chat-window-frame.js";
import "./emotes.js";
import "../ui-kit/rich-text.js";
import "../hud/hud-frame.js";
import "../core/data-fetch.js";
import "../core/hotkeys-and-open-events.js";
import "../core/core-packets.js";
import "../ui-kit/tooltip-placement.js";
import { A as s } from "../ui-kit/art-loader.js";
import "../login/character-creation.js";
import "../character/avatar-head-url.js";
import "../ui-kit/touch-mode.js";
import "../ui-kit/alert-dialog.js";
import { i as t } from "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
var TRO_CHUYEN = "Trò chuyện",
  x = null,
  record = null,
  S = false;
function doiMat(u, v) {
  let element = x && x.ui.querySelector(".chat-panel .sx-chat-field");
  if (element) {
    if (v && u) {
      element.dataset.toi = "Mật › " + u;
    } else {
      delete element.dataset.toi;
    }
  }
}
function chayLoa(v, y) {
  let element = x && x.ui.querySelector(".chat-panel"),
    text = String(y || "")
      .replace(/<[^>]*>/g, "")
      .replace(/ξ[^;]*;?/g, "")
      .trim();
  if (!element || !text || s("loa")) {
    return;
  }
  let element2 = element.querySelector(":scope > .mkc-loa-chay");
  if (!element2) {
    element2 = h("div", "mkc-loa-chay");
    element2.append(h("span"));
    element.append(element2);
  }
  let firstChild = element2.firstChild;
  firstChild.textContent = text;
  firstChild.getAnimations().forEach((getAnimation) => getAnimation.cancel());
  element2.classList.remove("is-tat");
  element.classList.add("mkc-co-loa");
  let Z = 575,
    a0 = -(firstChild.offsetWidth + 32),
    a1 = firstChild.animate(
      [{ transform: "translateX(" + Z + "px)" }, { transform: "translateX(" + a0 + "px)" }],
      { duration: Math.max(450, (((Z - a0) * 0.01) / 0.55) * 1000), easing: "linear" },
    );
  a1.onfinish = () => {
    element2.classList.add("is-tat");
    setTimeout(() => {
      if (element2.classList.contains("is-tat")) {
        element.classList.remove("mkc-co-loa");
      }
    }, 200);
  };
}
function J() {
  return S;
}
function _(u = true, v = {}) {
  if (x) {
    if (u) {
      let nen = buildNen();
      if (!nen) {
        return;
      }
      if (!S) {
        S = true;
        nen.vao();
      }
      nen.f.classList.remove("hidden");
      t(nen.f);
      nen.capNhat();
      if (v.nhap) {
        let element = nen.panel.querySelector(".chat-input");
        if (element) {
          element.focus();
        }
      }
    } else {
      if (record && S) {
        S = false;
        record.ra();
        record.f.classList.add("hidden");
      }
    }
  }
}
function Q(u) {
  x = u;
  u.addStyle("css/m/chat.css");
  u.bus.on("m:chat", (payload) => _(!payload || payload.open !== false, payload || {}));
  let element = u.ui.querySelector(".chat-panel > .chat-horn");
  if (element) {
    element.remove();
  }
  r.open = open;
  r.close = close;
  p.anTienTo = true;
  p.doiMat = doiMat;
  p.chayLoa = chayLoa;
}
function buildNen() {
  if (record) {
    return record;
  }
  let element = x.ui.querySelector(".chat-panel");
  if (!element || !element.querySelector(".chat-tabs .sx-tab")) {
    return null;
  }
  let frame = buildFrame({ ten: "mkc", an: true }),
    nenElement = i(h("div", "mkc-nen"), { x: 127, y: 115, w: 704, h: 553.5 }),
    firstChild = buildChu(TRO_CHUYEN, "chat-tieu"),
    tieuElement = i(h("div", "mkc-tieu"), { x: 158, y: 128, w: 300 });
  tieuElement.append(firstChild);
  let closeElement = buildAn(getBuff(h("button", "mkc-close"), 56, 56, { y: 2 }));
  closeElement.type = "button";
  closeElement.setAttribute("aria-label", "Thu nhỏ");
  i(closeElement, { x: 765, y: 116, w: 56, h: 56 });
  let a1 = buildDs(element.querySelector(".chat-log")),
    list = [tieuElement, closeElement, a1.el],
    record2 = { parent: element.parentNode, next: element.nextSibling },
    a4 = false,
    element2 = element.querySelector(".chat-log"),
    element3 = element.querySelector(".chat-tabs"),
    element4 = element.querySelector(".sx-channel-menu"),
    element5 = element.querySelector(".sx-channel"),
    a9 = () => {
      let element = element3.querySelector(".sx-tab.is-active .sx-tab-pc");
      l(firstChild, element ? element.textContent : TRO_CHUYEN);
    };
  new MutationObserver(a9).observe(element3, {
    attributes: true,
    attributeFilter: ["class"],
    subtree: true,
  });
  let buildMo = () => {
    let ab = !!element4 && !element4.classList.contains("hidden");
    if (element5) {
      element5.classList.toggle("is-mo", ab);
    }
    let element = element5 && element5.querySelector(".sx-channel-label.is-on");
    if (element4 && element) {
      for (let ad of element4.children) {
        ad.classList.toggle("is-chon", ad.textContent === element.textContent);
      }
    }
  };
  if (element4) {
    new MutationObserver(buildMo).observe(element4, {
      attributes: true,
      attributeFilter: ["class"],
    });
  }
  frame.addEventListener("pointerdown", () => t(frame));
  closeElement.addEventListener("click", () => {
    _(false);
    x.bus.emit("m:chat:dong");
  });
  record = {
    f: frame,
    panel: element,
    vao() {
      a4 = element.classList.contains("hidden");
      element.classList.remove("is-tall", "hidden");
      element.classList.add("mkc-panel");
      frame.append(element);
      element.prepend(nenElement);
      element.append(...list);
    },
    ra() {
      nenElement.remove();
      list.forEach((item) => item.remove());
      element.classList.remove("mkc-panel");
      element.classList.toggle("hidden", a4);
      if (record2.parent) {
        record2.parent.insertBefore(
          element,
          record2.next && record2.next.parentNode === record2.parent ? record2.next : null,
        );
      }
      close();
      let activeElement = document.activeElement;
      if (
        activeElement &&
        element.contains(activeElement) &&
        typeof activeElement.blur == "function"
      ) {
        activeElement.blur();
      }
    },
    capNhat() {
      a9();
      buildMo();
      element2.scrollTop = element2.scrollHeight;
      a1.dong();
    },
  };
  return record;
}
function buildDs(element) {
  let dsElement = i(h("div", "mk-ds mkc-sb"), { x: 800, y: 174, w: 25, h: 423 }),
    U = 367,
    V = h("div", "vsb"),
    upElement = h("button", "vsb-up"),
    downElement = h("button", "vsb-down");
  upElement.type = "button";
  downElement.type = "button";
  upElement.setAttribute("aria-label", "Cuộn lên");
  downElement.setAttribute("aria-label", "Cuộn xuống");
  let slipElement = h("div", "vsb-slip");
  V.append(h("div", "vsb-track"), upElement, downElement, slipElement);
  dsElement.append(V);
  let dong = () => {
    let a6 = element.scrollHeight - element.clientHeight;
    V.classList.toggle("hidden", !(a6 > 1));
    let a7 = 387,
      a8 =
        a6 > 1
          ? Math.min(a7, Math.max(36, (element.clientHeight / element.scrollHeight) * a7))
          : 20;
    slipElement.style.height = a8 + "px";
    U = a7 - a8;
    let a9 = a6 > 0 ? Math.max(0, Math.min(1, element.scrollTop / a6)) : 0;
    slipElement.style.top = 18 + Math.round(U * a9) + "px";
  };
  element.addEventListener("scroll", dong);
  new MutationObserver(() => dong()).observe(element, { childList: true });
  let timer = 0,
    a4 = () => {
      clearInterval(timer);
      timer = 0;
    };
  for (let [first, second] of [
    [upElement, -1],
    [downElement, 1],
  ]) {
    first.addEventListener("pointerdown", (event) => {
      if ((event.button || 0) !== 0) {
        return;
      }
      let a9 = () => element.scrollBy(0, second * 25);
      a9();
      a4();
      timer = setInterval(a9, 100);
    });
    for (let a8 of ["pointerup", "pointerleave", "pointercancel"]) {
      first.addEventListener(a8, a4);
    }
  }
  let record = null;
  slipElement.addEventListener("pointerdown", (event) => {
    record = { y: event.clientY, top: element.scrollTop };
    slipElement.classList.add("is-down");
    if (typeof slipElement.setPointerCapture == "function") {
      slipElement.setPointerCapture(event.pointerId);
    }
  });
  slipElement.addEventListener("pointermove", (event) => {
    if (record) {
      let aa = g().k || 1;
      element.scrollTop =
        record.top +
        ((event.clientY - record.y) / aa / Math.max(1, U)) *
          (element.scrollHeight - element.clientHeight);
    }
  });
  for (let a9 of ["pointerup", "pointercancel"]) {
    slipElement.addEventListener(a9, () => {
      record = null;
      slipElement.classList.remove("is-down");
    });
  }
  return { el: dsElement, dong: dong };
}
var frame = null;
function close() {
  if (frame) {
    frame.remove();
    frame = null;
  }
}
function open(y, left, top, U) {
  if (!x || !dang()) {
    return false;
  }
  let frame2 = buildFrame({ ten: "mkc-menu-khung", z: 58 });
  frame2.dataset.stack = "none";
  let menuElement = h("div", "sx-menu mkc-menu");
  frame2.append(menuElement);
  let w = 150,
    h2 = 10 + y.length * 50,
    a2 = e(g(), left, top),
    a3 = U ? U.y + U.h + 4 : 0,
    y2 = U
      ? a3 + h2 <= 712
        ? a3
        : Math.max(8, U.y - 4 - h2)
      : Math.round(Math.max(8, Math.min(a2.y - 20, 712 - h2))),
    x2 = Math.round(U ? Math.min(U.x, 1272 - w) : Math.max(8, Math.min(a2.x + 10, 1272 - w))),
    vao = i(h("div", "mkc-m"), { x: x2, y: y2, w: w, h: h2 });
  y.forEach((item, index) =>
    buildNut({
      chu: item.label,
      kieu: "nho",
      x: 10,
      y: 10 + index * 50,
      w: 130,
      h: 40,
      khe: { y: 10 },
      onBam: () => {
        close();
        item.run();
      },
      vao: vao,
    }),
  );
  menuElement.append(vao);
  frame = frame2;
  return true;
}
export { J as chatDangMo, Q as dung, _ as moChat };
