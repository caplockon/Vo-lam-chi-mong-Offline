import { b as i, e as l } from "./browser-support.js";
import { d as khe } from "./environment.js";
import { i as o } from "./resource-decryption.js";
var string;
function C(win = globalThis) {
  if (win === globalThis && string !== undefined) {
    return string;
  }
  let string2 = "";
  try {
    let z = win.document,
      canvas = z && typeof z.createElement == "function" ? z.createElement("canvas") : null,
      context = canvas
        ? canvas.getContext("webgl") || canvas.getContext("experimental-webgl")
        : null;
    if (context) {
      let extension = context.getExtension("WEBGL_debug_renderer_info");
      string2 = String(
        (extension && context.getParameter(extension.UNMASKED_RENDERER_WEBGL)) ||
          context.getParameter(context.RENDERER) ||
          "",
      ).slice(0, 160);
      let extension2 = context.getExtension("WEBGL_lose_context");
      if (extension2) {
        extension2.loseContext();
      }
    }
  } catch {
    string2 = "";
  }
  if (win === globalThis) {
    string = string2;
  }
  return string2;
}
function f(win = globalThis) {
  let navigator = win.navigator || {},
    z = (I) => {
      try {
        return typeof win.matchMedia == "function" && win.matchMedia(I).matches === true;
      } catch {
        return false;
      }
    },
    screen = win.screen || {},
    forced = false;
  try {
    forced = new URLSearchParams(win.location ? win.location.search : "").get("mobile") === "1";
  } catch {
    forced = false;
  }
  let userAgentData =
      navigator.userAgentData && typeof navigator.userAgentData == "object"
        ? navigator.userAgentData
        : null,
    record = {
      mtp: Number(navigator.maxTouchPoints) || 0,
      touch: "ontouchstart" in win || typeof win.TouchEvent == "function",
      coarse: z("(pointer: coarse)"),
      hoverNone: z("(hover: none)"),
      anyFine: z("(any-pointer: fine)"),
      anyHover: z("(any-hover: hover)"),
      sw: Number(screen.width) || 0,
      sh: Number(screen.height) || 0,
      dpr: Number(win.devicePixelRatio) || 0,
      ori: String((screen.orientation && screen.orientation.type) || ""),
      plat: String(navigator.platform || ""),
      uad: !!userAgentData,
      gpu: C(win),
      touchUI: i(win).touchPrimary,
      forced: forced,
    };
  if (userAgentData) {
    record.uadMobile = userAgentData.mobile === true;
    record.uadPlat = String(userAgentData.platform || "");
  }
  return record;
}
function D(win = globalThis) {
  try {
    return JSON.stringify(f(win));
  } catch {
    return "";
  }
}
function u() {
  try {
    return f();
  } catch {
    return;
  }
}
var KET_NOI_THAT_BAI_HAY_THU_LAI = "Kết nối thất bại, hãy thử lại";
function p(q) {
  if (q && q.ok) {
    let r = o(q.res);
    if (r) {
      console.error("[resenc] khoá tài nguyên hỏng:", r);
    }
  }
  return q;
}
var VALUE_15000 = 15000;
async function buildStore(method, z, B, session) {
  let abortController = typeof AbortController == "function" ? new AbortController() : null,
    timer = abortController ? setTimeout(() => abortController.abort(), VALUE_15000) : 0;
  try {
    let headers = {};
    if (B !== undefined) {
      headers["Content-Type"] = "application/json";
    }
    if (session) {
      headers.Authorization = "Bearer " + session;
    }
    let response = await fetch(z, {
        method: method,
        headers: headers,
        body: B === undefined ? undefined : JSON.stringify(B),
        cache: "no-store",
        signal: abortController ? abortController.signal : undefined,
      }),
      json = await response.json();
    return json && typeof json == "object"
      ? ((json.httpStatus = response.status),
        response.status === 429 &&
          response.headers &&
          (json.retryAfter = Number(response.headers.get("Retry-After")) || 0),
        json)
      : { ok: false, error: KET_NOI_THAT_BAI_HAY_THU_LAI };
  } catch {
    return { ok: false, error: KET_NOI_THAT_BAI_HAY_THU_LAI, network: true };
  } finally {
    clearTimeout(timer);
  }
}
function J(res) {
  let r = res ? res.httpStatus | 0 : 0;
  return (
    !res ||
    res.network === true ||
    r === 0 ||
    r === 429 ||
    r >= 500 ||
    /bảo trì/i.test(String(res.error || ""))
  );
}
function U(error) {
  return /bị (khóa|khoá)/i.test(String(error || ""));
}
var VLCM_LOGIN_CHO = "vlcm_login_cho:",
  VALUE_150002 = 15000,
  M = 5 * 60000,
  d = 10 * 60000,
  b = d + VALUE_150002,
  map = new Map();
function v(lowerCase) {
  try {
    return JSON.parse(globalThis.localStorage.getItem(VLCM_LOGIN_CHO + lowerCase)) || null;
  } catch {
    return map.get(lowerCase) || null;
  }
}
function w(lowerCase, r) {
  map.set(lowerCase, r);
  try {
    globalThis.localStorage.setItem(VLCM_LOGIN_CHO + lowerCase, JSON.stringify(r));
  } catch {}
}
function _(lowerCase) {
  map.delete(lowerCase);
  try {
    globalThis.localStorage.removeItem(VLCM_LOGIN_CHO + lowerCase);
  } catch {}
}
function k(lan, retryAfter, s = Math.random()) {
  return (
    Math.max(Math.min(retryAfter * 1000, d), Math.min(VALUE_150002 * 2 ** lan, M)) +
    s * VALUE_150002
  );
}
function getError(q, khoa) {
  let s = Math.ceil(q / 1000),
    z =
      s < 60
        ? s + " giây"
        : Math.floor(s / 60) + " phút" + (s % 60 ? "\x20" + (s % 60) + " giây" : "");
  return (
    (khoa ? "Đăng nhập sai quá nhiều lần" : "Đăng nhập quá nhanh") +
    ". Vui lòng chờ " +
    z +
    " rồi thử lại."
  );
}
async function R(account, z) {
  let lowerCase = String(account || "")
      .trim()
      .toLowerCase(),
    F = v(lowerCase),
    now = Date.now();
  if (F && !(F.den - now <= b)) {
    _(lowerCase);
    F = null;
  }
  if (F && now < F.den) {
    return { ok: false, httpStatus: 429, error: getError(F.den - now, F.khoa) };
  }
  let H = await z();
  if (H.httpStatus === 429) {
    let lan = F && now - F.den < d ? F.lan + 1 : 0,
      K = k(lan, H.retryAfter || 0),
      khoa = /tạm kh[oó]a/i.test(String(H.error || ""));
    w(lowerCase, { den: now + K, lan: lan, khoa: khoa });
    H.error = getError(K, khoa);
  } else {
    if (F && !H.network) {
      _(lowerCase);
    }
  }
  return H;
}
function P(base = "") {
  let r = (s, z) => buildStore("POST", base + s, z);
  return {
    base: base,
    login: (account) => r("/api/login", { account: account, hints: u() }).then(p),
    loginTicket: (ticket) => r("/api/login", { ticket: ticket, hints: u() }).then(p),
    resume: (token, channel) =>
      r("/api/session/resume", { token: token, channel: channel, hints: u() }).then(p),
    selectChannel: (token, channel, server) =>
      r(
        "/api/channel/select",
        server
          ? { token: token, channel: channel, server: server, hints: u() }
          : { token: token, channel: channel, hints: u() },
      ),
    roleList: (token) => r("/api/role/list", { token: token }),
    randomName: (token) => r("/api/role/random-name", { token: token }),
    createRole: (token, name, party, head) =>
      r("/api/role/create", { token: token, name: name, party: party, head: head }),
    deleteRole: (token, roleId) => r("/api/role/delete", { token: token, roleId: roleId }),
    deletedRoles: (token) => r("/api/role/deleted", { token: token }),
    restoreRole: (token, roleId) => r("/api/role/restore", { token: token, roleId: roleId }),
  };
}
var $ = P("");
function j(base, khe2 = khe) {
  let record = { ...(khe2 ? { o: khe2 } : {}), ...(l() ? { dt: true } : {}) };
  return {
    base: base,
    login: (account, password, F) =>
      R(account, () =>
        buildStore(
          "POST",
          base + "/login",
          F
            ? { account: account, password: password, remember: true, ...record }
            : { account: account, password: password, ...record },
        ),
      ),
    loginSaved: (account, token) =>
      R(account, () =>
        buildStore("POST", base + "/login", { account: account, token: token, ...record }),
      ),
    forget: (token) => buildStore("POST", base + "/forget", { token: token }),
    servers: (session) => buildStore("GET", base + "/servers", undefined, session),
    ticket: (session, server) => buildStore("POST", base + "/ticket", { server: server }, session),
    wallet: (session) => buildStore("GET", base + "/wallet", undefined, session),
    logout: (session) => buildStore("POST", base + "/logout", {}, session),
    resolve: (ticket) => buildStore("POST", base + "/resolve", { ticket: ticket }),
  };
}
export { D as a, J as b, U as c, P as d, $ as e, j as f };
