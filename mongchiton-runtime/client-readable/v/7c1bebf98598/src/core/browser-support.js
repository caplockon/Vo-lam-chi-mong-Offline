function u(win = globalThis) {
  let navigator = win.navigator || {},
    p = String(navigator.userAgent || ""),
    maxTouchPoints = navigator.maxTouchPoints || 0,
    s = (z) => {
      try {
        return typeof win.matchMedia == "function" && win.matchMedia(z).matches === true;
      } catch {
        return false;
      }
    };
  if (/iPad|iPhone|iPod/.test(p) || (/Macintosh/.test(p) && maxTouchPoints > 1)) {
    return true;
  }
  if (/Android/.test(p)) {
    return maxTouchPoints > 0 || s("(pointer: coarse)");
  }
  if (/Windows|Macintosh/.test(p) || maxTouchPoints === 0) {
    return false;
  }
  let screen = win.screen || {},
    w = Math.min(Number(screen.width) || 0, Number(screen.height) || 0);
  return (w > 0 && w <= 500) || (s("(pointer: coarse)") && !s("(any-pointer: fine)"));
}
function l(win = globalThis) {
  let navigator = win.navigator || {},
    q = String(navigator.userAgent || ""),
    maxTouchPoints = navigator.maxTouchPoints || 0,
    w = (F) => {
      try {
        return typeof win.matchMedia == "function" && win.matchMedia(F).matches === true;
      } catch {
        return false;
      }
    },
    ios = /iPad|iPhone|iPod/.test(q) || (/Macintosh/.test(q) && maxTouchPoints > 1),
    android = /Android/.test(q),
    D = null;
  try {
    let F = new URLSearchParams(win.location ? win.location.search : "").get("mobile");
    if (F === "1" || F === "0") {
      D = F === "1";
    }
  } catch {}
  return {
    touchPrimary: D !== null ? D : u(win),
    ios: ios,
    android: android,
    touchPoints: maxTouchPoints,
    memoryGB: Number(navigator.deviceMemory) || 0,
    cores: Number(navigator.hardwareConcurrency) || 0,
    standalone:
      navigator.standalone === true ||
      w("(display-mode: standalone)") ||
      w("(display-mode: fullscreen)"),
  };
}
var error =
  "Võ Lâm Chân Mệnh hiện chỉ chơi được trên máy tính. Bản điện thoại đang hoàn thiện, bạn vui lòng vào game bằng máy tính.";
function y(win = globalThis) {
  return u(win);
}
function E(win = globalThis) {
  try {
    return u(win) || l(win).touchPrimary || d(win);
  } catch {
    return false;
  }
}
function d(win = globalThis) {
  let navigator = (win && win.navigator) || {},
    userAgent = navigator.userAgent || "";
  return win && win.Android && typeof win.Android.retry == "function"
    ? true
    : regExp.test(userAgent)
      ? false
      : /AppleWebKit/.test(userAgent) &&
        !/Safari\/|CriOS|FxiOS|EdgiOS/.test(userAgent) &&
        (/iPhone|iPad|iPod/.test(userAgent) ||
          (/Macintosh/.test(userAgent) && navigator.maxTouchPoints > 1));
}
var h = [
    ["WeChat", /MicroMessenger/i],
    ["Messenger", /Orca-Android|MessengerForiOS|MessengerLiteForiOS|\bMessenger\b/i],
    ["Instagram", /\bInstagram\b/i],
    ["Facebook Lite", /FBAN\/EMA\b|FB_IAB\/EMA\b/i],
    ["Facebook", /FBAN|FBAV|FB_IAB|FBIOS|FB4A/i],
    ["Zalo", /\bZalo\b/i],
    ["TikTok", /musical_ly|BytedanceWebview|\btrill_|\bTikTok\b/i],
    ["Line", /\bLine\//i],
  ],
  regExp = new RegExp(h.map(([, second]) => second.source).join("|"), "i");
function P(userAgent) {
  let j = String(userAgent || ""),
    o = h.find(([, second]) => second.test(j));
  return o ? o[0] : "";
}
function x(e = globalThis) {
  return [
    ["WebSocket", typeof e.WebSocket == "function"],
    ["Pointer Events", typeof e.PointerEvent == "function"],
    ["Web Worker", typeof e.Worker == "function"],
    ["OffscreenCanvas", typeof e.OffscreenCanvas == "function"],
    ["DecompressionStream", typeof e.DecompressionStream == "function"],
    ["createImageBitmap", typeof e.createImageBitmap == "function"],
  ]
    .filter(([, second]) => !second)
    .map(([first]) => first);
}
function B(e) {
  return (
    "Trình duyệt này thiếu " +
    e.join(",\x20") +
    " nên không chạy được game. Hãy cập nhật trình duyệt: Chrome 80 trở lên, Safari / iOS 16.4 trở lên."
  );
}
function M(error) {
  let j = error && error.message ? String(error.message) : "",
    o = "Không khởi tạo được WebGL2 (đồ hoạ 3D của trình duyệt)",
    p =
      'Hãy bật "Dùng tăng tốc phần cứng khi khả dụng" trong Cài đặt của trình duyệt (Chrome / Edge: Cài đặt → Hệ thống) rồi mở lại trình duyệt; vẫn không được thì dùng Firefox hoặc Edge bản mới. Đóng bớt thẻ đang mở rồi tải lại trang.';
  return /WebGL2/i.test(j) || !j ? o + ".\x20" + p : o + ":\x20" + j + ".\x20" + p;
}
function S(platform) {
  if (!platform.touchPrimary) {
    return {};
  }
  let budgetBytes = 128 * 1048576;
  if (platform.memoryGB > 0 && platform.memoryGB <= 2) {
    budgetBytes = 96 * 1048576;
  } else {
    if (platform.memoryGB >= 6) {
      budgetBytes = 192 * 1048576;
    }
  }
  let perWorker = platform.ios || !(platform.memoryGB > 0) ? 1 : 2;
  return { budgetBytes: budgetBytes, workers: 2, perWorker: perWorker };
}
function T(canvas) {
  try {
    let context = canvas.getContext("webgl2");
    if (!context) {
      return null;
    }
    let parameter = context.getParameter(context.MAX_TEXTURE_SIZE) || 0;
    return { maxTextureSize: parameter, ok: parameter >= 4096 };
  } catch {
    return null;
  }
}
var f = /swiftshader|llvmpipe|softpipe|software|basic render|mesa offscreen/i;
function A(element) {
  try {
    let context = element.getContext("webgl2");
    if (!context) {
      return { gpu: "", soft: false };
    }
    let gpu = m(context).slice(0, 80);
    return { gpu: gpu, soft: f.test(gpu) };
  } catch {
    return { gpu: "", soft: false };
  }
}
function m(context) {
  let extension = context.getExtension("WEBGL_debug_renderer_info");
  return String(
    (extension && context.getParameter(extension.UNMASKED_RENDERER_WEBGL)) ||
      context.getParameter(context.RENDERER) ||
      "",
  );
}
function k(context) {
  try {
    return f.test(m(context));
  } catch {
    return false;
  }
}
export {
  u as a,
  l as b,
  error as c,
  y as d,
  E as e,
  d as f,
  regExp as g,
  P as h,
  x as i,
  B as j,
  M as k,
  S as l,
  T as m,
  A as n,
  k as o,
};
