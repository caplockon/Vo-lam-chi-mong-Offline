import { a as e } from "../../core/event-bus.js";
import { H as f, J as g, x as getSrc } from "../../core/environment.js";
import {
  d as m,
  h as r,
  k as t,
  n as u,
  p as v,
  s as w,
  t as F,
  u as S,
  w as a0,
} from "../../core/resource-decryption.js";
var list = new Array(500);
var M = 0;
var U = 0;
var St = [];
var kt = (() => {
  let a1 = globalThis;
  if (!a1.VLCM_BOOT) {
    return false;
  }
  try {
    return a1.localStorage.getItem("vlcm_log") !== "1";
  } catch {
    return true;
  }
})();
function qt(a1) {
  return a1
    .map((item) => {
      if (item instanceof Error) {
        return item.stack ? item.message + "\x0a" + item.stack : item.message;
      }
      if (typeof item == "object" && item !== null) {
        try {
          return JSON.stringify(item);
        } catch {
          return String(item);
        }
      }
      return String(item);
    })
    .join("\x20");
}
function P(level, tag, a3) {
  let record = { t: Date.now(), level: level, tag: tag, msg: qt(a3) };
  list[M] = record;
  M = (M + 1) % 500;
  if (U < 500) {
    U++;
  }
  let tag2 = "[" + tag + "]";
  switch (level) {
    case "debug":
      if (!kt) {
        console.debug(tag2, ...a3);
      }
      break;
    case "info":
      if (!kt) {
        console.info(tag2, ...a3);
      }
      break;
    case "warn":
      console.warn(tag2, ...a3);
      break;
    case "error":
      console.error(tag2, ...a3);
      break;
  }
  for (let a6 of St) {
    try {
      a6(record);
    } catch {}
  }
}
var d = {
  debug(tag, ...a2) {
    P("debug", tag, a2);
  },
  info(tag, ...a2) {
    P("info", tag, a2);
  },
  warn(tag, ...a2) {
    P("warn", tag, a2);
  },
  error(tag, ...a2) {
    P("error", tag, a2);
  },
  get entries() {
    return U < 500 ? list.slice(0, U) : list.slice(M).concat(list.slice(0, M));
  },
  onEntry(a1) {
    St.push(a1);
  },
};
var map = new Map();
var set = new Set();
var Q = { text: "Mạng chập chờn, đang tải lại…" };
var Xt = /Failed to fetch|NetworkError|Load failed|quá \d+ giây/i;
var Zt = /HTTP [0-9]{3}/;
var $ = 0;
var now = 0;
var VALUE_20 = 20;
var DEBUG_CLIENT_ERROR = "/debug/client-error";
var VALUE_5 = 5;
var E = [];
var timer = 0;
var NUMBERS = [1000, 3000, 8000];
var map2 = new WeakMap();
function Qt(target) {
  let attribute = target.getAttribute("src") || "";
  if (attribute === "" || /^(data|blob):/i.test(attribute)) {
    return false;
  }
  let a3 = map2.get(target),
    a4 = a3 && a3.src === attribute ? a3.n : 0;
  return a4 >= NUMBERS.length
    ? false
    : (map2.set(target, { src: attribute, n: a4 + 1 }),
      setTimeout(() => {
        if (target.getAttribute("src") === attribute) {
          target.src = attribute;
        }
      }, NUMBERS[a4]),
      true);
}
var Yt = /(chrome|moz|safari-web)-extension:\/\//i;
var te = /ResizeObserver loop (limit exceeded|completed with undelivered notifications)/i;
function ee(a1) {
  try {
    let now2 = Date.now();
    if (now2 - now > 60000) {
      $ = 0;
      now = now2;
    }
    if ($ >= VALUE_20) {
      return;
    }
    let a3 = f(DEBUG_CLIENT_ERROR);
    if (a3 === "") {
      if (E.length < VALUE_5) {
        E.push(a1);
      }
      if (!timer) {
        timer = setInterval(() => {
          let a4 = f(DEBUG_CLIENT_ERROR);
          if (a4 !== "") {
            for (clearInterval(timer), timer = 0; E.length > 0 && $ < VALUE_20;) {
              $++;
              V(a4, E.shift());
            }
          }
        }, 2000);
      }
      return;
    }
    for (; E.length > 0 && $ < VALUE_20 - 1;) {
      $++;
      V(a3, E.shift());
    }
    $++;
    V(a3, a1);
  } catch {}
}
function V(a1, a2) {
  let a3 = g(),
    extra = a3.split
      ? { ...(a2.extra || {}), build: a3.build, dataVersion: a3.dataVersion, server: a3.server }
      : a2.extra;
  fetch(a1, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(a3.split ? { ...a2, extra: extra } : a2),
    keepalive: true,
  }).catch(() => {});
}
function ne(message) {
  return String(message)
    .replace(/:?\s*https?:\/\/\S+/gi, "")
    .trim();
}
function re(message, a2) {
  if (a2 && a2.text) {
    return a2.text;
  }
  let a3 = a2 !== undefined ? String(a2) : ne(message).replace(/^UnhandledRejection:\s*/, "");
  return Xt.test(a3) ? Q.text : Zt.test(a3) ? "" : "Lỗi: " + a3;
}
function emitNotice(message, stack, filename, a4, a5) {
  try {
    let a6 = message + "|" + filename,
      a7 = map.get(a6) || 0;
    map.set(a6, a7 + 1);
    d.error(
      "errors",
      "" + message + (stack ? "\x0a" + stack : "") + (filename ? " @ " + filename : ""),
    );
    if (a7 === 0 && a5 !== null) {
      let text = re(message, a5);
      if (text !== "" && !set.has(text)) {
        set.add(text);
        try {
          e.emit("notice", { type: 1, text: text });
        } catch {}
      }
    }
    ee({
      message: message,
      stack: stack,
      url: filename || location.href,
      extra: { ...a4, count: a7 + 1 },
    });
  } catch {}
}
function Ce() {
  window.addEventListener(
    "error",
    (event) => {
      try {
        if (event.target && event.target !== window) {
          if (
            (event.target.dataset && event.target.dataset.optional !== undefined) ||
            (event.target.tagName === "IMG" && Qt(event.target))
          ) {
            return;
          }
          let src = event.target.src || event.target.href || "(unknown)";
          emitNotice(
            "Không tải được tài nguyên: " + src,
            "",
            location.href,
            { tagName: event.target.tagName },
            "Không tải được một tài nguyên của trò chơi",
          );
        } else {
          if (te.test(event.message || "")) {
            d.debug("errors", event.message);
          } else {
            emitNotice(
              event.message || "(không có thông điệp)",
              event.error?.stack || "",
              event.filename || "",
              { lineno: event.lineno, colno: event.colno },
            );
          }
        }
      } catch {}
    },
    true,
  );
  window.addEventListener("unhandledrejection", (event) => {
    try {
      let reason = event.reason,
        message =
          reason instanceof Error
            ? reason.message
            : typeof reason == "string"
              ? reason
              : JSON.stringify(reason),
        stack = (reason instanceof Error && reason.stack) || "";
      if (Yt.test(stack)) {
        d.debug("errors", "UnhandledRejection từ tiện ích: " + message);
        return;
      }
      emitNotice("UnhandledRejection: " + message, stack, "", { reason: String(reason) });
    } catch {}
  });
}
function W(error, a2, a3) {
  try {
    let message = error instanceof Error ? error.message : String(error),
      stack = (error instanceof Error && error.stack) || "";
    emitNotice(message, stack, "", a2, a3);
  } catch {}
}
function Y(error, a2) {
  try {
    let message = error instanceof Error ? error.message : String(error),
      stack = (error instanceof Error && error.stack) || "";
    emitNotice(message, stack, "", a2, null);
  } catch {}
}
function emitNotice2(text) {
  if (!set.has(text)) {
    set.add(text);
    try {
      e.emit("notice", { type: 1, text: text });
    } catch {}
  }
}
var result = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
var set2 = new Set();
function He(url) {
  return /(^|\/)undefined(\?.*)?$/.test(String(url).trim());
}
function ze(url, id) {
  try {
    let stack = new Error("img src undefined").stack || "",
      joined = stack.split("\x0a").slice(2, 6).join("|");
    if (set2.has(joined)) {
      return;
    }
    set2.add(joined);
    emitNotice(
      'Hình đặt src "' + url + '" (bỏ qua, không gửi yêu cầu)',
      stack,
      "",
      { name: id || "" },
      null,
    );
  } catch {}
}
var NUMBERS2 = [6000, 10000, 20000];
var VALUE_3 = 3;
var VALUE_45000 = 45000;
function ie(a1) {
  if (!a1) {
    return 1;
  }
  let a2 = String(a1.effectiveType || ""),
    a3 = Number(a1.rtt) || 0;
  return a2 === "slow-2g" || a2 === "2g" || a3 >= 800 ? 2.5 : a2 === "3g" || a3 >= 400 ? 1.5 : 1;
}
function ce(timeoutsMs, index, a3) {
  let timeoutsM = timeoutsMs[Math.min(index, timeoutsMs.length) - 1];
  return Math.min(Math.round(timeoutsM * a3), Math.max(timeoutsM, VALUE_45000));
}
var b = () => (typeof performance < "u" && performance.now ? performance.now() : Date.now());
var inflight = 0;
var NUMBERS3 = { fail: 8, ok: 4, dead: 3, resfail: 8, resok: 4, resdead: 3 };
var NUMBERS4 = { fail: 0, ok: 0, dead: 0, resfail: 0, resok: 0, resdead: 0 };
function tt(url) {
  let record = { inflight: inflight };
  try {
    let connection = typeof navigator < "u" ? navigator.connection : null;
    if (connection) {
      record.net = {
        type: connection.effectiveType,
        rtt: connection.rtt,
        down: connection.downlink,
      };
    }
  } catch {}
  try {
    let match = /[?&]o=(\d{1,2})(?:&|$)/.exec(typeof location < "u" ? location.search : "");
    record.khe = match ? Number(match[1]) : 0;
  } catch {}
  try {
    let href = typeof location < "u" ? new URL(url, location.href).href : url,
      entriesByName =
        typeof performance < "u" && performance.getEntriesByName
          ? performance.getEntriesByName(href)
          : [];
    if (entriesByName.length > 0) {
      record.proto = entriesByName[entriesByName.length - 1].nextHopProtocol || "";
    }
  } catch {}
  try {
    record.vis = typeof document < "u" ? document.visibilityState : "";
  } catch {}
  return record;
}
function et(a1, what) {
  if (String(what).startsWith("res ")) {
    a1 = "res" + a1;
  }
  return NUMBERS4[a1] >= NUMBERS3[a1] ? false : (NUMBERS4[a1]++, true);
}
async function Rt(url, a2) {
  let what = a2.what || url,
    tries = a2.tries || VALUE_3,
    timeoutsMs = a2.timeoutsMs || (a2.timeoutMs ? [a2.timeoutMs] : NUMBERS2),
    a6 =
      a2.timeoutMs || a2.timeoutsMs ? 1 : ie(typeof navigator < "u" ? navigator.connection : null),
    fetchImpl = a2.fetchImpl || fetch,
    signal = a2.signal || null,
    a9 = () => Object.assign(new Error(what + ": đã huỷ"), { name: "AbortError" }),
    aa = b(),
    failedMs = [],
    error = null;
  inflight++;
  try {
    for (let index = 1; index <= tries; index++) {
      if (signal && signal.aborted) {
        throw a9();
      }
      let af = ce(timeoutsMs, index, a6),
        abortController = typeof AbortController == "function" ? new AbortController() : null,
        timer = 0,
        ai = null,
        promise = new Promise((resolve, reject) => {
          timer = setTimeout(() => {
            if (abortController) {
              abortController.abort();
            }
            reject(
              new Error(
                what +
                  ": quá " +
                  Math.round(af / 1000) +
                  " giây chưa tải xong (lượt " +
                  index +
                  "/" +
                  tries +
                  ")",
              ),
            );
          }, af);
          if (signal) {
            ai = () => {
              if (abortController) {
                abortController.abort();
              }
              reject(a9());
            };
            signal.addEventListener("abort", ai, { once: true });
          }
        }),
        ak = b(),
        record = {};
      if (abortController) {
        record.signal = abortController.signal;
      }
      if (a2.priority) {
        record.priority = a2.priority;
      }
      try {
        let am = await Promise.race([
          (async () => {
            let ao = await fetchImpl(url, Object.keys(record).length > 0 ? record : undefined);
            if (!ao.ok) {
              return { ok: false, status: ao.status, data: null };
            }
            let data = a2.as === "json" ? await ao.json() : await ao.arrayBuffer();
            return { ok: true, status: ao.status, data: data };
          })(),
          promise,
        ]);
        clearTimeout(timer);
        if (signal && ai) {
          signal.removeEventListener("abort", ai);
        }
        if (index > 1 && !a2.quiet && et("ok", what)) {
          Y(
            new Error(
              what +
                ": tải xong ở lượt " +
                index +
                "/" +
                tries +
                " sau " +
                Math.round(b() - aa) +
                " ms",
            ),
            {
              where: "fetchRetry",
              what: what,
              url: url,
              outcome: "ok",
              try: index,
              ms: Math.round(b() - ak),
              totalMs: Math.round(b() - aa),
              failedMs: failedMs,
              ...tt(url),
            },
          );
        }
        return am;
      } catch (error2) {
        clearTimeout(timer);
        if (signal && ai) {
          signal.removeEventListener("abort", ai);
        }
        if (signal && signal.aborted) {
          throw a9();
        }
        error = error2;
        let ms = Math.round(b() - ak);
        failedMs.push(ms);
        d.warn("net", what + ":\x20" + (error2 && error2.message ? error2.message : error2));
        if (index === 1 && !a2.quiet && et("fail", what)) {
          W(
            error2,
            {
              where: "fetchRetry",
              what: what,
              url: url,
              try: index,
              outcome: "fail",
              ms: ms,
              ...tt(url),
            },
            Q,
          );
        }
      }
    }
    if (!a2.quiet && et("dead", what)) {
      Y(new Error(what + ": hết " + tries + " lượt, " + Math.round(b() - aa) + " ms"), {
        where: "fetchRetry",
        what: what,
        url: url,
        outcome: "dead",
        totalMs: Math.round(b() - aa),
        failedMs: failedMs,
        ...tt(url),
      });
    }
    throw error || new Error(what + ": không tải được");
  } finally {
    inflight--;
  }
}
function k(rel) {
  return String(rel)
    .replace(/^\/+/, "")
    .replace(/^res\//i, "");
}
var Ot = false;
function getSrc2(rel) {
  return getSrc("/res/" + k(rel));
}
function Qe(rel) {
  return H(rel);
}
function H(what) {
  let a2 = w(k(what));
  return a2 !== "" && S(a2);
}
function Ye(rel) {
  return rt(w(k(rel)));
}
async function rt(a1) {
  for (let index = 0; index < 4; index++) {
    if (a1 === "") {
      return "plain";
    }
    if (S(a1) && F()) {
      return "enc";
    }
    if (!u(a1)) {
      return "plain";
    }
    await Promise.race([t(), v()]);
  }
  await t();
  return S(a1) && F() ? "enc" : "plain";
}
var timeoutsMs = [10000, 20000];
async function Nt(src, what, a3) {
  if (a3.timed) {
    return Rt(src, {
      as: "arrayBuffer",
      what: "res " + what,
      tries: 2,
      timeoutsMs: timeoutsMs,
      signal: a3.signal,
      priority: a3.priority,
    });
  }
  let response = await fetch(src, { signal: a3.signal });
  return response.ok
    ? { ok: true, status: response.status, data: await response.arrayBuffer() }
    : { ok: false, status: response.status, data: null };
}
async function le(rel, a2 = {}) {
  let what = k(rel),
    key = F();
  if (key && H(what)) {
    let src = getSrc("/" + a0(what)),
      text = "";
    try {
      let a8 = await Nt(src, what, a2);
      if (a8.ok) {
        return { ok: true, status: a8.status, data: m(key, a8.data), enc: true };
      }
      text = "HTTP " + a8.status;
    } catch (error) {
      if (error && error.name === "AbortError") {
        throw error;
      }
      text = String(error && error.message ? error.message : error);
    }
    if (!Ot) {
      Ot = true;
      W(
        new Error("tài nguyên mã hoá hỏng (" + text + "), thử đường trần"),
        { where: "resfetch", what: what },
        { text: "Mạng chập chờn, đang tải lại…" },
      );
    }
  }
  let a5 = await Nt(getSrc2(what), what, a2);
  return a5.ok
    ? { ok: true, status: a5.status, data: new Uint8Array(a5.data) }
    : { ok: false, status: a5.status, data: null };
}
function de(a1) {
  let lowerCase = a1.toLowerCase();
  return lowerCase.endsWith(".jpg") || lowerCase.endsWith(".jpeg")
    ? "image/jpeg"
    : lowerCase.endsWith(".png")
      ? "image/png"
      : lowerCase.endsWith(".bgm")
        ? "audio/mpeg"
        : "application/octet-stream";
}
async function pe(rel, a2 = {}) {
  let a3 = await le(rel, a2);
  return a3.ok ? new Blob([a3.data], { type: de(k(rel)) }) : null;
}
var VALUE_24 = 24;
var map3 = new Map();
function he(rel) {
  let rel2 = k(rel);
  if (!H(rel2)) {
    return Promise.resolve(getSrc2(rel2));
  }
  let a3 = r() + "|" + rel2.toLowerCase(),
    a4 = map3.get(a3);
  if (a4 === undefined) {
    a4 = pe(rel2)
      .then(
        (result) => (result ? URL.createObjectURL(result) : ""),
        () => "",
      )
      .then((result) => (result === "" ? (map3.delete(a3), getSrc2(rel2)) : result));
    map3.set(a3, a4);
    if (map3.size > VALUE_24) {
      let [first, second] = map3.entries().next().value;
      map3.delete(first);
      second.then((result) => {
        if (result.startsWith("blob:")) {
          setTimeout(() => URL.revokeObjectURL(result), 10000);
        }
      });
    }
  } else {
    map3.delete(a3);
    map3.set(a3, a4);
  }
  return a4;
}
export { Ce, H, He, Q, Qe, Rt, W, Y, Ye, d, emitNotice2, getSrc2, he, k, le, pe, result, rt, ze };
