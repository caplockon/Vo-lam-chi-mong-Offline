import { a as d } from "../ui-kit/login-buttons.js";
import { f as getBox } from "../ui-kit/alert-dialog.js";
import { d as h } from "../core/browser-support.js";
import { d as khe, g as j, k as l } from "../core/environment.js";
var $ = "http://151.158.65.42/eflashdir0918/launcher/VLCM-Launcher-Dev.exe",
  C = "https://cdn-mct.tepaylink.vn/launcher/VLCM-Launcher.exe",
  A = /(^|\.)(mongchiton\.vn|idmct\.tpl\.vn|tepaylink\.vn)$/i;
function getUrl(hostname, o = Date.now()) {
  return A.test(hostname || "") ? C + "?ver=" + Math.floor(o / 3600000) : $;
}
function _(win = globalThis) {
  return !!(
    win &&
    ((win.chrome && win.chrome.webview) ||
      /VLCMLauncher/i.test((win.navigator && win.navigator.userAgent) || ""))
  );
}
function E(win = globalThis) {
  return !_(win) && !h(win) && getUrl((win.location && win.location.hostname) || "") !== "";
}
function H(n = window) {
  let url = getUrl(n.location.hostname);
  if (url) {
    n.open(url, "_blank", "noopener");
  }
  return url;
}
var IMG_BRAND_NUT_LAUNCHER = "img/brand/nut-launcher-",
  D = "Launcher dành cho máy tính Windows";
function P(win = globalThis) {
  let userAgent = (win.navigator && win.navigator.userAgent) || "";
  return /Windows/i.test(userAgent) && !/Phone|Mobile|Android/i.test(userAgent);
}
var VALUE_8 = 8,
  VALUE_0_36 = 0.36,
  NUMBERS = [290, 250, 210, 180, 150, 130],
  R = (x2, y, w, x, obstacle, B) =>
    x2 < obstacle.right + B &&
    x2 + w > obstacle.left - B &&
    y < obstacle.bottom + B &&
    y + x > obstacle.top - B;
function V(p, q = {}) {
  let obstacles = (q.obstacles || []).filter(
      (obstacle) => obstacle && obstacle.right > obstacle.left && obstacle.bottom > obstacle.top,
    ),
    record;
  if (q.touch) {
    record = { x: 24, y: 130, w: Math.min(200, p.w * 0.45) };
  } else {
    let w = Math.min(290, p.w * 0.24);
    record = { x: p.w - w - 30, y: 24, w: w };
  }
  let B = (x, y, w) =>
    !obstacles.some((obstacle) => R(x, y, w, w * VALUE_0_36, obstacle, VALUE_8 / 2));
  if (B(record.x, record.y, record.w)) {
    return record;
  }
  let record2 = null;
  for (let J of NUMBERS) {
    let w = Math.min(J, record.w);
    if (!(record2 && w === record2.w)) {
      for (let y = VALUE_8; y + w * VALUE_0_36 <= p.h - VALUE_8; y += VALUE_8) {
        for (let x = VALUE_8; x + w <= p.w - VALUE_8; x += VALUE_8) {
          let cost = Math.hypot(x - record.x, y - record.y) + (record.w - w) * 3;
          if ((!record2 || cost < record2.cost) && B(x, y, w)) {
            record2 = { x: x, y: y, w: w, cost: cost };
          }
        }
      }
    }
  }
  return record2 || record;
}
var LauncherView = class {
  constructor(node, win = window, opt = {}) {
    this.win = win;
    this.opt = opt;
    this.node = d("div", "lg-launcher hidden", node);
    this.pc = this.make("pc", "Tải Launcher cho PC (có Auto)", () => this.onPc());
    this.url = getUrl((win.location && win.location.hostname) || "");
  }
  make(p, title, t) {
    let node = d("button", "lg-launcher-btn lg-launcher-" + p, this.node);
    node.type = "button";
    let asset = this.opt.asset || ((F) => F);
    node.setAttribute("aria-label", title);
    node.title = title;
    let launcherImgElement = d("img", "lg-launcher-img", node);
    launcherImgElement.alt = "";
    launcherImgElement.draggable = false;
    launcherImgElement.decoding = "async";
    launcherImgElement.srcset =
      asset("" + IMG_BRAND_NUT_LAUNCHER + p + ".png") +
      " 1x, " +
      asset("" + IMG_BRAND_NUT_LAUNCHER + p + "@2x.png") +
      " 2x";
    launcherImgElement.src = asset("" + IMG_BRAND_NUT_LAUNCHER + p + ".png");
    node.addEventListener("click", t);
    return node;
  }
  onPc() {
    if (P(this.win)) {
      this.download();
    } else {
      this.say(D, true);
    }
  }
  download() {
    this.win.open(this.url, "_blank", "noopener");
  }
  say(o, p) {
    if (this.opt.say) {
      this.opt.say(o, p ? () => this.download() : null);
      return;
    }
    let buttons = p
      ? [
          { label: "Vẫn tải", cls: "lg-launcher-go", run: () => this.download() },
          { label: "Đóng", cls: "lg-launcher-close", cancel: true },
        ]
      : [{ label: "Đóng", cls: "lg-launcher-close" }];
    getBox({
      root: this.node.parentElement || undefined,
      cls: "lg-alert lg-launcher-alert",
      text: [o],
      buttons: buttons,
    });
  }
  update(p, q, obstacles = [], touch = false) {
    let z = p && E(this.win);
    this.node.classList.toggle("hidden", !z);
    if (!z) {
      return;
    }
    let B = V(q, { touch: touch, obstacles: obstacles }),
      style = this.node.style;
    style.left = Math.round(B.x) + "px";
    style.top = Math.round(B.y) + "px";
    style.width = Math.round(B.w) + "px";
  }
};
function buildTk() {
  try {
    l(
      window.parent !== window ? window.parent : null,
      [location.origin, ...(location.ancestorOrigins || [])],
      { lenh: "doi-tk" },
    );
  } catch {}
}
function buildDoiTk(p, q = khe) {
  if (!q || typeof document > "u") {
    p();
    return;
  }
  document.getElementById("hoi-doi-tk")?.remove();
  let element = document.createElement("div");
  element.id = "hoi-doi-tk";
  element.style.cssText =
    "position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.6);padding:12px;box-sizing:border-box";
  let element2 = document.createElement("div");
  element2.setAttribute("role", "dialog");
  element2.setAttribute("aria-modal", "true");
  element2.setAttribute("aria-labelledby", "hoi-doi-tk-td");
  element2.style.cssText =
    "max-width:420px;max-height:100%;overflow:auto;background:#2a1d14;color:#f3e6c8;border:2px solid #b98a3e;border-radius:8px;padding:14px 16px;font-family:var(--font-sans);font-size:var(--fs-14);line-height:1.45;box-sizing:border-box";
  let heading = document.createElement("h2");
  heading.id = "hoi-doi-tk-td";
  heading.textContent = "Đổi tài khoản ở ô " + q + "?";
  heading.style.cssText = "margin:0 0 8px;font-size:var(--fs-16);color:#ffd77a";
  let paragraph = document.createElement("p");
  paragraph.textContent =
    "Ô\x20" +
    q +
    " sẽ về trạng thái trống và mã ghi nhớ đăng nhập của ô này bị bỏ; lần sau phải gõ lại tài khoản và mật khẩu. Các ô khác, nhân vật và đồ trên máy chủ không bị đụng.";
  paragraph.style.cssText = "margin:0 0 12px";
  let element3 = document.createElement("div");
  element3.style.cssText = "display:flex;gap:10px;justify-content:flex-end";
  let M = (textContent, X) => {
      let button = document.createElement("button");
      button.type = "button";
      button.textContent = textContent;
      button.style.cssText =
        "min-width:96px;min-height:38px;padding:6px 14px;border-radius:6px;border:1px solid #b98a3e;font:inherit;cursor:pointer;" +
        (X ? "background:#b3412b;color:#fff" : "background:#4a3523;color:#f3e6c8");
      element3.appendChild(button);
      return button;
    },
    N = M("Huỷ", false),
    Q = M("Đổi tài khoản", true);
  element2.append(heading, paragraph, element3);
  element.appendChild(element2);
  document.body.appendChild(element);
  let S = () => {
    window.removeEventListener("keydown", U, true);
    element.remove();
  };
  function U(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      S();
    }
  }
  window.addEventListener("keydown", U, true);
  element.addEventListener("click", (event) => {
    if (event.target === element) {
      S();
    }
  });
  N.addEventListener("click", S);
  Q.addEventListener("click", () => {
    S();
    buildTk();
    try {
      j(localStorage).removeItem("vlcm_last_account");
    } catch {}
    p();
  });
  N.focus();
}
export { getUrl as a, E as b, H as c, LauncherView as d, buildDoiTk as e };
