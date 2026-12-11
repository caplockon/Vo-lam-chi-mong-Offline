import { e } from "../shops/discord-link.js";
import "../ui-kit/touch-mode.js";
import { h as f } from "./browser-support.js";
import { A as getHref } from "./environment.js";
import "./export-namespace.js";
var VLCM_INAPP_SKIP = "vlcm.inapp.skip",
  VLCM_INAPP_STEP = "vlcm.inapp.step",
  VALUE_1500 = 1500,
  LABELS = ["t", "ticket", "token", "access_token", "session", "sid", "code", "w", "username"],
  a = {
    tieuDe: "Mở bằng trình duyệt",
    than: (app) =>
      "Bạn đang mở game trong ứng dụng " +
      app +
      " nên không xoay ngang được. Mở bằng trình duyệt để chơi màn ngang, toàn màn hình.",
    chrome: "Mở bằng Chrome",
    macDinh: "Mở bằng trình duyệt",
    saoChep: "Sao chép link",
    daChep: "Đã sao chép",
    tiep: "Chơi tiếp tại đây",
    hong: "Không tự mở được trình duyệt. Bấm «Sao chép link» rồi dán vào Chrome.",
    ios1: (h) =>
      h ? "Bấm nút ⋯ ở góc trên bên phải" : "Bấm nút ⋯ của ứng dụng (thường ở góc trên bên phải)",
    ios2: "Chọn «Mở bằng trình duyệt» / «Mở trong Safari»",
  },
  LABELS2 = ["Facebook", "Facebook Lite", "Messenger", "Instagram"];
function w(userAgent, maxTouchPoints = 0) {
  let app = f(userAgent);
  return app
    ? /Android/i.test(userAgent)
      ? { app: app, os: "android" }
      : /iPhone|iPad|iPod/i.test(userAgent) || (/Macintosh/i.test(userAgent) && maxTouchPoints > 1)
        ? { app: app, os: "ios" }
        : null
    : null;
}
function T(href) {
  let url = new URL(href);
  url.hash = "";
  for (let j of LABELS) {
    url.searchParams.delete(j);
  }
  return url.href;
}
function B(href) {
  let link = T(href),
    url = new URL(link),
    l = url.host + url.pathname + url.search,
    m = url.protocol.replace(":", "");
  return {
    link: link,
    chrome:
      "intent://" +
      l +
      "#Intent;scheme=" +
      m +
      ";package=com.android.chrome;S.browser_fallback_url=" +
      encodeURIComponent(link) +
      ";end",
    macDinh:
      "intent://" +
      l +
      "#Intent;scheme=" +
      m +
      ";action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;end",
  };
}
function b(win, vlcmInappStep) {
  try {
    return win.sessionStorage ? win.sessionStorage.getItem(vlcmInappStep) : null;
  } catch {
    return null;
  }
}
function P(win, vlcmInappSkip, j) {
  try {
    if (win.sessionStorage) {
      win.sessionStorage.setItem(vlcmInappSkip, j);
    }
  } catch {}
}
function buildInappGuide(doc) {
  let i = (className, textContent, element) => {
      let element2 = doc.createElement("div");
      element2.className = className;
      if (textContent) {
        element2.textContent = textContent;
      }
      element.append(element2);
      return element2;
    },
    element = doc.createElement("div");
  element.className = "vl-inapp-guide";
  element.setAttribute("role", "img");
  element.setAttribute("aria-label", "Bấm nút ba chấm rồi chọn Mở bằng trình duyệt");
  let element2 = i("vl-inapp-bar", "", element);
  i("vl-inapp-x", "×", element2);
  i("vl-inapp-url", "trang game", element2);
  i("vl-inapp-dots", "⋯", element2);
  i("vl-inapp-arrow", "", element);
  let element3 = i("vl-inapp-menu", "", element);
  i("vl-inapp-menu-on", "Mở bằng trình duyệt", element3);
  i("", "Sao chép liên kết", element3);
  return element;
}
function buildNut(doc, i, textContent, l) {
  let button = doc.createElement("button");
  button.type = "button";
  button.className = "mk-nut mk-nut--nho vl-inapp-btn " + i;
  button.textContent = textContent;
  button.addEventListener("click", (event) => {
    event.stopPropagation();
    l(event);
  });
  return button;
}
function buildInapp(j = {}) {
  let win = j.win || window,
    doc = j.doc || document,
    navigator = win.navigator || {},
    H = w(navigator.userAgent || "", navigator.maxTouchPoints || 0);
  if (!H || b(win, VLCM_INAPP_SKIP) === "1" || doc.documentElement.querySelector(".vl-inapp")) {
    return null;
  }
  let J = B(win.location.href),
    element = doc.createElement("div");
  element.className = "vl-inapp mk-hop-meo vl-inapp--" + H.os;
  element.setAttribute("role", "dialog");
  element.setAttribute("aria-label", a.tieuDe);
  let element2 = doc.createElement("div");
  element2.className = "vl-inapp-title";
  element2.textContent = a.tieuDe;
  let element3 = doc.createElement("div");
  element3.className = "vl-inapp-text";
  element3.textContent = a.than(H.app);
  let element4 = doc.createElement("div");
  element4.className = "vl-inapp-note hidden";
  element4.textContent = a.hong;
  let element5 = doc.createElement("div");
  element5.className = "vl-inapp-row";
  let nut = buildNut(doc, "vl-inapp-copy", a.saoChep, () =>
      e(
        win,
        doc,
        J.link,
        () => {
          nut.textContent = a.daChep;
        },
        element,
      ),
    ),
    W = () => {
      P(win, VLCM_INAPP_SKIP, "1");
      element.remove();
    },
    nut2 = buildNut(doc, "vl-inapp-stay", a.tiep, W);
  element.append(element2, element3);
  if (H.os === "android") {
    let Y = b(win, VLCM_INAPP_STEP) === "chrome",
      Z = false,
      a0 = () => {
        Z = true;
      };
    doc.addEventListener("visibilitychange", () => {
      if (doc.visibilityState === "hidden") {
        a0();
      }
    });
    win.addEventListener("pagehide", a0);
    win.addEventListener("blur", a0);
    let a1 = () => {
        element4.classList.remove("hidden");
        nut2.classList.add("hidden");
      },
      a2 = () => {
        Z = false;
        win.location.href = J.macDinh;
        win.setTimeout(() => {
          if (!Z) {
            a1();
          }
        }, VALUE_1500);
      },
      nut2 = buildNut(doc, "vl-inapp-open", Y ? a.macDinh : a.chrome, () => {
        if (b(win, VLCM_INAPP_STEP) === "chrome") {
          a2();
          return;
        }
        P(win, VLCM_INAPP_STEP, "chrome");
        Z = false;
        win.location.href = J.chrome;
        win.setTimeout(() => {
          if (!Z) {
            nut2.textContent = a.macDinh;
            a2();
          }
        }, VALUE_1500);
      });
    element5.append(nut2, nut);
  } else {
    let a4 = doc.createElement("ol");
    a4.className = "vl-inapp-steps";
    for (let textContent of [a.ios1(LABELS2.includes(H.app)), a.ios2]) {
      let listItem = doc.createElement("li");
      listItem.textContent = textContent;
      a4.append(listItem);
    }
    element.append(buildInappGuide(doc), a4);
    element5.append(nut);
  }
  element5.append(nut2);
  element.append(element4, element5);
  doc.documentElement.append(element);
  return element;
}
function G() {
  return w(navigator.userAgent || "", navigator.maxTouchPoints || 0)
    ? new Promise((resolve) => {
        let link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = getHref("css/m/trinh-duyet-nhung.css");
        link.onload = link.onerror = () => resolve();
        document.head.appendChild(link);
      }).then(() => {
        buildInapp();
      })
    : Promise.resolve();
}
export {
  VLCM_INAPP_SKIP as SKIP_KEY,
  VLCM_INAPP_STEP as STEP_KEY,
  a as TEXT,
  VALUE_1500 as WAIT_MS,
  G as dung,
  B as inAppLinks,
  w as inAppPlan,
  T as safeLink,
  buildInapp as showInAppPrompt,
};
