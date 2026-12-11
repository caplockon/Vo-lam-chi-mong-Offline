import { e as d } from "../ui-kit/art-loader.js";
import { a as e, b as f, c as g } from "../ui-kit/login-buttons.js";
import {
  a as VALUE_1000,
  b as VALUE_580,
  i as href,
  j as href2,
  k as p,
  l as DANG_TAI_GIAO_DIEN_GAME,
  m as t,
  n as u,
  o as NUMBERS2,
} from "./character-creation.js";
import { a as buildTouch } from "../ui-kit/touch-mode.js";
import { a as S } from "../core/event-bus.js";
var z = "Đang tải tập tin thiết lập bản đồ",
  CHUAN_BI_VAO_CANH = "Chuẩn bị vào cảnh",
  NUMBERS = { delayMs: 2000, fadeMs: 700, holdMs: 4000 },
  E = { text: "Đang liên kết kênh server", per: 70 },
  P = { text: "Đang yêu cầu vào map", per: 80 },
  VALUE_8000 = 8000;
function X(dangTaiGiaoDienGame, Y, Z) {
  return Y >= 1
    ? dangTaiGiaoDienGame + " 100%   Toàn  100%"
    : dangTaiGiaoDienGame + "\x20" + Math.floor(Y * 100) + "%   Toàn  " + Math.floor(Z * 100) + "%";
}
function B(src) {
  return new Promise((resolve) => {
    if (typeof Image != "function" || d(src)) {
      resolve();
      return;
    }
    let image = new Image(),
      timer = setTimeout(resolve, VALUE_8000),
      a1 = () => {
        clearTimeout(timer);
        resolve();
      };
    image.onload = a1;
    image.onerror = a1;
    image.src = src;
  });
}
var y = p.bar.y,
  G = p.text.y + p.text.h,
  w = t.w;
function N(node) {
  let innerWidth = typeof window < "u" ? window.innerWidth : 1000,
    innerHeight = typeof window < "u" ? window.innerHeight : 580,
    a0 = Math.min(1, (innerWidth - 24) / w, (innerHeight * 0.3) / (G - y));
  node.style.left = "50%";
  node.style.top = Math.round(innerHeight - Math.max(14, innerHeight * 0.07) - G * a0) + "px";
  node.style.transform = a0 < 1 ? "scale(" + a0 + ")" : "";
  return a0;
}
async function emitNotice(element, Y, Z = {}) {
  let now = Date.now(),
    boot = buildTouch() ? Q(element) : buildBoot(element, !!Z.overlay),
    a2 = -1,
    a3 = (a5) => {
      a5 = Math.max(0, Math.min(1, a5));
      boot.update(a5, X(DANG_TAI_GIAO_DIEN_GAME, a5, Math.min(a2 / Y.length, 1)));
    };
  for (let a5 of Y) {
    a2++;
    a3(0);
    try {
      await a5(a3);
    } catch {
      S.emit("notice", { type: 1, text: "Tải giao diện gặp lỗi, vẫn tiếp tục vào game" });
    }
    a3(1);
  }
  let a4 = (Z.holdMs || 0) - (Date.now() - now);
  if (a4 > 0) {
    await new Promise((resolve) => setTimeout(resolve, a4));
  }
  boot.remove();
}
function buildAbs(node, x, y, a0 = "") {
  let node2 = f(e("div", "lg-abs lg-loading-bar", node), x, y, t.w, t.h),
    [x2, y2, w, h] = t.win,
    node3 = f(e("div", "lg-abs lg-loading-track", node2), x2, y2, w, h),
    node4 = e("div", ("lg-loading-fill " + a0).trim(), node3),
    absElement = f(e("div", "lg-abs lg-loading-fill-img", node4), 0, 0, w, h);
  e("i", "lg-loading-glow", node4);
  let absElement2 = e("div", "lg-abs lg-loading-frame", node2);
  absElement2.style.inset = "0";
  function skin(ab) {
    let ac = u(ab);
    absElement2.style.backgroundImage = 'url("' + t.khung[ac] + "\x22)";
    absElement.style.backgroundImage = 'url("' + t.day[ac] + "\x22)";
  }
  skin(1);
  return {
    skin: skin,
    set: (ab) => {
      node4.style.width = Math.max(0, Math.min(100, ab)) + "%";
    },
  };
}
function buildBoot(node, Y) {
  let Z = 1,
    node2 = e("div", Y ? "lg-boot lg-boot-overlay" : "lg-boot", node),
    node3 = e("div", "lg-boot-center", node2),
    a2 = null;
  if (Y) {
    Z = N(node3);
    a2 = () => {
      Z = N(node3);
      abs.skin(Z);
    };
    if (typeof window < "u") {
      window.addEventListener("resize", a2);
    }
  } else {
    node2.classList.add("lg-boot-nen");
    node2.style.backgroundImage = 'url("' + href + "\x22)";
    g(href2, "lg-loading-logo", node2);
  }
  let abs = buildAbs(node3, p.bar.x, p.bar.y, "lg-boot-fill"),
    absElement = f(e("div", "lg-abs lg-boot-text", node3), p.text.x, p.text.y, p.text.w, p.text.h);
  return {
    update(a5, textContent) {
      abs.set(a5 * 100);
      absElement.textContent = textContent;
    },
    remove() {
      if (a2 && typeof window < "u") {
        window.removeEventListener("resize", a2);
      }
      node2.remove();
    },
  };
}
var c = {
  view: null,
  cover: null,
  coverFill: null,
  coverText: null,
  st: { hien: false, chu: "", ti: 0 },
};
function ne(view) {
  c.view = view;
  if (c.cover) {
    c.cover.remove();
    c.cover = null;
  }
  view.ve(c.st);
}
function buildBoot2(node, Y) {
  c.st = Y;
  if (c.view) {
    c.view.ve(Y);
    return;
  }
  if (!c.cover) {
    let cover = e("div", "lg-boot lg-loading-black hidden", node),
      node2 = e("div", "", cover);
    node2.style.cssText =
      "position:absolute;left:12%;right:12%;bottom:22%;height:12px;border:2px solid #c9b36a;border-radius:8px;background:rgba(10,33,29,.9);overflow:hidden";
    c.coverFill = e("div", "", node2);
    c.coverFill.style.cssText = "height:100%;width:0;background:linear-gradient(#8df08d,#2f9b2f)";
    c.coverText = e("div", "", cover);
    c.coverText.style.cssText =
      "position:absolute;left:0;right:0;bottom:11%;text-align:center;white-space:pre;font-family:var(--font-sans);font-size:18px;line-height:26px;color:#f4ed8a;text-shadow:0 0 3px #000,0 1px 2px #000";
    c.cover = cover;
  }
  c.coverFill.style.width = Math.round(Math.max(0, Math.min(1, Number(Y.ti) || 0)) * 100) + "%";
  c.coverText.textContent = Y.chu;
  c.cover.classList.toggle("hidden", !Y.hien);
}
function Q(node) {
  return {
    update: (Y, chu) => buildBoot2(node, { hien: true, chu: chu, ti: Y }),
    remove: () => buildBoot2(node, { hien: false, chu: "", ti: 0 }),
  };
}
function oe(V) {
  return async (Y) => {
    let Z = 0;
    await Promise.all(V.map((src) => B(src).then(() => Y(++Z / V.length))));
  };
}
function buildTipScene(element) {
  let loading = buildTouch() ? j(element) : buildLoading(element),
    Z = false;
  function a0() {
    Z = false;
    loading.hide();
  }
  function a1(text, per) {
    if (!Z) {
      Z = true;
      loading.show();
    }
    loading.set(text, per);
  }
  let a2 = false;
  S.on("ui:enter", () => {
    a2 = true;
    a1(E.text, E.per);
  });
  S.on("xserver:target", () => {
    a2 = true;
    a1(E.text, E.per);
  });
  S.on("net:state", ({ state }) => {
    if (a2 && state === "open") {
      a1(P.text, P.per);
    }
  });
  let tipSceneElement = e("div", "t-tip-scene scene-tip hidden", element),
    timer = 0,
    timer2 = 0;
  function buildTipRun() {
    clearTimeout(timer);
    clearTimeout(timer2);
    timer = timer2 = 0;
    tipSceneElement.classList.add("hidden");
    tipSceneElement.classList.remove("scene-tip-run");
  }
  S.on("scene:loading", ({ progress, stage, per, text }) => {
    a2 = false;
    buildTipRun();
    a1(
      text || (stage === "config" ? z : CHUAN_BI_VAO_CANH),
      Math.round(Math.max(0, Math.min(1, per === undefined ? progress : per)) * 100),
    );
  });
  S.on("scene:reveal", () => {
    if (Z) {
      a0();
    }
  });
  S.on("scene:load-failed", () => {
    if (Z) {
      a0();
    }
    buildTipRun();
  });
  S.on("scene:enter", (payload) => {
    if (Z) {
      a0();
    }
    buildTipRun();
    let name = payload && payload.name;
    if (name) {
      timer = setTimeout(() => {
        tipSceneElement.textContent = "【\x20" + name + "\x20】";
        tipSceneElement.classList.remove("hidden");
        tipSceneElement.classList.add("scene-tip-run");
        timer2 = setTimeout(buildTipRun, NUMBERS.fadeMs * 2 + NUMBERS.holdMs);
      }, NUMBERS.delayMs);
    }
  });
}
function j(node) {
  return {
    show() {},
    hide: () => buildBoot2(node, { hien: false, chu: "", ti: 0 }),
    set: (Y, Z) => buildBoot2(node, { hien: true, chu: Y + "\x20\x20" + Z + "%", ti: Z / 100 }),
  };
}
function buildLoading(node) {
  let node2 = e("div", "lg-loading hidden", node);
  node2.style.backgroundImage = 'url("' + href + "\x22)";
  B(href);
  B(href2);
  g(href2, "lg-loading-logo", node2);
  let node3 = e("div", "lg-stage", node2),
    abs = buildAbs(node3, t.x, t.y),
    absElement = f(e("div", "lg-abs lg-loading-text", node3), NUMBERS2.x, NUMBERS2.y, NUMBERS2.w);
  function a2() {
    let innerWidth = typeof window < "u" ? window.innerWidth : VALUE_1000,
      innerHeight = typeof window < "u" ? window.innerHeight : VALUE_580,
      a8 = Math.min(1, innerWidth / VALUE_1000, innerHeight / VALUE_580);
    node3.style.transform = a8 < 1 ? "scale(" + a8 + ")" : "";
    abs.skin(a8);
  }
  if (typeof window < "u") {
    window.addEventListener("resize", a2);
  }
  a2();
  function show() {
    abs.set(0);
    node2.classList.remove("hidden");
  }
  function hide() {
    node2.classList.add("hidden");
  }
  function set(a6, a7) {
    abs.set(a7);
    absElement.textContent = a6 + "\x20\x20" + a7 + "%";
  }
  return { show: show, hide: hide, set: set };
}
export { emitNotice as a, ne as b, oe as c, buildTipScene as d };
