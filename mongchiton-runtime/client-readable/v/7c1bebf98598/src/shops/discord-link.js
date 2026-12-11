import { a as buildTouch } from "../ui-kit/touch-mode.js";
import { g as regExp } from "../core/browser-support.js";
var textContent = "Nếu Discord không mở, hãy sao chép link và mở bằng trình duyệt / app Discord",
  SAO_CHEP_LINK = "Sao chép link";
function f(discord) {
  if (typeof discord != "string" || !/^https:\/\/discord\.gg\/[A-Za-z0-9-]{2,64}$/.test(discord)) {
    return null;
  }
  try {
    return new URL(discord);
  } catch {
    return null;
  }
}
function b(url, userAgent, maxTouchPoints = 0) {
  let p = f(url);
  if (!p) {
    return null;
  }
  let inApp = regExp.test(userAgent || "");
  return /Android/i.test(userAgent || "")
    ? {
        platform: "android",
        newTab: false,
        inApp: inApp,
        url:
          "intent://" +
          p.host +
          p.pathname +
          "#Intent;scheme=https;package=com.discord;S.browser_fallback_url=" +
          encodeURIComponent(url) +
          ";end",
      }
    : /iPhone|iPad|iPod/i.test(userAgent || "") ||
        (/Macintosh/i.test(userAgent || "") && maxTouchPoints > 1)
      ? { platform: "ios", url: url, newTab: false, inApp: inApp }
      : { platform: "pc", url: url, newTab: true, inApp: inApp };
}
function T(link, j = {}) {
  let win = j.win || window,
    navigator = win.navigator || {},
    q = b(link, navigator.userAgent || "", navigator.maxTouchPoints || 0);
  return q
    ? (q.newTab ? win.open(q.url, "_blank", "noopener") : (win.location.href = q.url),
      q.inApp && j.ui && buildTip(j.ui, link, win, j.bus),
      q)
    : null;
}
function buildTip(j, link, win, bus) {
  j.querySelector(".ev-discord-note")?.remove();
  let ownerDocument = j.ownerDocument || document;
  if (buildTouch()) {
    let record = { link: link, win: win, doc: ownerDocument, done: false };
    bus?.emit("discord:m", record);
    if (record.done) {
      return;
    }
  }
  let element = ownerDocument.createElement("div");
  element.className = "hud-tip ev-discord-note";
  let span = ownerDocument.createElement("span");
  span.textContent = textContent;
  let button = ownerDocument.createElement("button");
  button.type = "button";
  button.className = "vl-alert-btn ev-discord-copy";
  button.textContent = SAO_CHEP_LINK;
  let button2 = ownerDocument.createElement("button");
  button2.type = "button";
  button2.className = "ev-discord-close";
  button2.setAttribute("aria-label", "Đóng");
  button2.textContent = "×";
  button2.addEventListener("click", () => element.remove());
  button.addEventListener("click", () =>
    x(
      win,
      ownerDocument,
      link,
      () => {
        button.textContent = "Đã sao chép";
      },
      element,
    ),
  );
  element.append(span, button, button2);
  j.append(element);
}
function x(win, doc, link, q, element = doc.body) {
  let navigator = win.navigator || {},
    y = () => {
      let textarea = doc.createElement("textarea");
      textarea.value = link;
      element.append(textarea);
      textarea.select();
      if (doc.execCommand && doc.execCommand("copy")) {
        q();
      }
      textarea.remove();
    };
  if (navigator.clipboard && win.isSecureContext !== false) {
    navigator.clipboard.writeText(link).then(q, y);
  } else {
    y();
  }
}
export { textContent as a, SAO_CHEP_LINK as b, f as c, T as d, x as e };
