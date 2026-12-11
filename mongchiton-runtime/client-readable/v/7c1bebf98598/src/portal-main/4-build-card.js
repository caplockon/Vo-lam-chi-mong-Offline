import "./3-build-canvas.js";
import {
  b as c,
  c as d,
  f as e,
  g as IP_DUOC_VAO,
  h,
  i,
  j as k,
  k as l,
  l as n,
  m as o,
  n as LABELS2,
  o as q,
} from "../login/server-list.js";
import { a as RotView } from "../core/screen-orientation.js";
import { b as s, d as LauncherView, e as buildDoiTk } from "../login/launcher-download.js";
import {
  b as v,
  e as getTextContent,
  h as LABELS3,
  i as A,
  j as C,
} from "../login/portal-login-panel.js";
import { c as E, d as G } from "../shops/discord-link.js";
import { N as L } from "../login/character-creation.js";
import { g as M, h as N, i as P, j as R } from "../core/saved-login.js";
import { f as S } from "../core/api-client.js";
import { b as T, c as error, d as a0, f as a1 } from "../core/browser-support.js";
import {
  A as getHref,
  f as a4,
  g as a5,
  h as a6,
  j as a7,
  k as a8,
  l as a9,
  r as aa,
  s as ab,
  t as buildStore,
} from "../core/environment.js";
import { nt } from "./1-portal-main.js";
import {
  VLCM_LAST_ACCOUNT,
  VLCM_REMEMBER,
  VLCM_SAVED_LOGIN,
  buildCanvas,
} from "./3-build-canvas.js";
var VLCM_LAST_GAME_SERVER = "vlcm_last_game_server";
var VLCM_PLAY_MOBILE = "vlcm_play_mobile";
var VLCM_LAST_PARTY = "vlcm_last_party";
var VLCM_WL_ACCT = "vlcm_wl_acct";
function At(account) {
  try {
    document.cookie = account
      ? a4(VLCM_WL_ACCT) +
        "=" +
        encodeURIComponent(String(account).toLowerCase()) +
        "; path=/; max-age=31536000; SameSite=Lax"
      : a4(VLCM_WL_ACCT) + "=; path=/; max-age=0; SameSite=Lax";
  } catch {}
}
var maxLength = 64;
var maxLength2 = 128;
var Bo = "••••••••";
var doc = document;
var vlcmWl = window.VLCM_WL || {
  moc() {},
  bao() {},
  xong() {},
  loi() {
    return false;
  },
};
var local = (() => {
  try {
    return a5(window.localStorage);
  } catch {
    return null;
  }
})();
function I(ad) {
  try {
    return (local && local.getItem(ad)) || "";
  } catch {
    return "";
  }
}
function st(ad, id) {
  try {
    if (local) {
      local.setItem(ad, String(id));
    }
  } catch {}
}
function z(ad) {
  try {
    if (local) {
      local.removeItem(ad);
    }
  } catch {}
}
function f(ad, className, body, textContent) {
  let element = doc.createElement(ad);
  if (className) {
    element.className = className;
  }
  if (textContent !== undefined) {
    element.textContent = textContent;
  }
  if (body) {
    body.appendChild(element);
  }
  return element;
}
function buildBtn(body, af) {
  if (!link) {
    return null;
  }
  let body2 = f("button", ("pt-btn pt-btn-soft pt-discord " + af).trim(), body);
  body2.type = "button";
  let discordMarkElement = f("img", "pt-discord-mark", body2);
  discordMarkElement.alt = "";
  discordMarkElement.draggable = false;
  discordMarkElement.src = getHref("img/brand/discord-mark.svg");
  body2.append(doc.createTextNode("Discord"));
  body2.addEventListener("click", () => G(link, { ui: doc.body }));
  return body2;
}
function Ke(set, alt, className, body) {
  let ai = f("img", className, body);
  ai.alt = alt;
  ai.decoding = "async";
  ai.draggable = false;
  if (set.length > 1) {
    ai.setAttribute(
      "srcset",
      set.map(([first, second]) => first + "\x20" + second + "w").join(",\x20"),
    );
  }
  ai.src = set[0][0];
  return ai;
}
function ft() {
  let parsed = null;
  try {
    parsed = JSON.parse(I(VLCM_SAVED_LOGIN) || "null");
  } catch {
    parsed = null;
  }
  return !parsed ||
    typeof parsed.account != "string" ||
    !parsed.account ||
    typeof parsed.token != "string" ||
    !/^[0-9a-f]{64}$/.test(parsed.token) ||
    (typeof parsed.expires == "number" && parsed.expires * 1000 <= Date.now())
    ? null
    : parsed;
}
var body = f("div", "pt-root", doc.body);
var stageElement = f("div", "pt-stage", body);
var body2 = f("div", "pt-layout", body);
var body3 = f("header", "pt-brand", body2);
var logoElement = Ke(L.logo.set, L.logo.alt, "pt-logo", body3);
logoElement.setAttribute(
  "sizes",
  "(orientation: landscape) and (max-height: 560px) 120px, (max-width: 700px) 130px, (orientation: portrait) 130px, 240px",
);
var ageElement = Ke(L.age.set, L.age.alt, "pt-age", body3);
ageElement.setAttribute("role", "note");
f("h1", "pt-title", body3, "Võ Lâm Chân Mệnh");
var body4 = f("main", "pt-card", body2);
var toastElement = f("div", "pt-toast hidden", body);
toastElement.setAttribute("role", "status");
toastElement.setAttribute("aria-live", "polite");
var launcherView = s(window)
  ? new LauncherView(body, window, {
      asset: getHref,
      say: (ad, onClick) =>
        buildShade(
          "Tải Launcher",
          [ad],
          [
            ...(onClick ? [{ label: "Vẫn tải", primary: true, onClick: onClick }] : []),
            { label: "Đóng" },
          ],
        ),
    })
  : null;
var ze = (ageElement) => {
  let rect = ageElement && ageElement.getBoundingClientRect();
  return rect && rect.width > 0 && rect.height > 0
    ? { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom }
    : null;
};
function buildTouch() {
  let touchElement = doc.documentElement.classList.contains("vl-touch"),
    record = {
      w: body.offsetWidth || window.innerWidth,
      h: body.offsetHeight || window.innerHeight,
    },
    ag = body4.offsetWidth
      ? {
          left: body4.offsetLeft,
          top: body4.offsetTop,
          right: body4.offsetLeft + body4.offsetWidth,
          bottom: body4.offsetTop + body4.offsetHeight,
        }
      : null,
    ah = touchElement ? [] : [ze(logoElement), ze(ageElement), ag].filter(Boolean);
  if (launcherView) {
    launcherView.update(!a9() && !!B, record, ah, touchElement);
  }
}
var Mt = () => requestAnimationFrame(() => requestAnimationFrame(buildTouch));
window.addEventListener("resize", Mt);
logoElement.addEventListener("load", Mt);
if (typeof ResizeObserver == "function") {
  new ResizeObserver(Mt).observe(body4);
}
var timer = 0;
function buildToast(textContent, af = "info", ag = 6000) {
  if (D) {
    D.bao(textContent, af, ag);
    return;
  }
  toastElement.textContent = textContent;
  toastElement.className = "pt-toast pt-toast-" + af;
  clearTimeout(timer);
  if (ag > 0) {
    timer = setTimeout(() => toastElement.classList.add("hidden"), ag);
  }
}
function buildShade(textContent, af, ag) {
  let body2 = f("div", "pt-shade", body),
    body3 = f("div", "pt-dialog", body2);
  body3.setAttribute("role", "dialog");
  body3.setAttribute("aria-modal", "true");
  f("h2", "pt-dialog-title", body3, textContent);
  for (let textContent of af) {
    f("p", "pt-dialog-text", body3, textContent);
  }
  let body4 = f("div", "pt-dialog-actions", body3),
    ak = () => body2.remove();
  for (let an of ag) {
    let ap = an.href
      ? f("a", "pt-btn " + (an.primary ? "pt-btn-main" : "pt-btn-soft"), body4, an.label)
      : f("button", "pt-btn " + (an.primary ? "pt-btn-main" : "pt-btn-soft"), body4, an.label);
    if (an.href) {
      ap.href = an.href;
      ap.target = "_blank";
      ap.rel = "noopener";
    } else {
      ap.type = "button";
    }
    ap.addEventListener("click", () => {
      ak();
      if (an.onClick) {
        an.onClick();
      }
    });
  }
  body2.addEventListener("click", (event) => {
    if (event.target === body2) {
      ak();
    }
  });
  let element = body4.querySelector("a, button");
  if (element) {
    element.focus();
  }
  return ak;
}
var vlcmPortalScene = null;
function Io(innerWidth) {
  return Math.min(880, Math.max(innerWidth - 520, 640), innerWidth - 36);
}
var VALUE_153 = 153;
function Jt() {
  let ad = (af) => typeof window.matchMedia == "function" && window.matchMedia(af).matches;
  return ad("(orientation: portrait), (max-width: 700px)")
    ? "portrait"
    : ad("(orientation: landscape) and (max-height: 560px)")
      ? "landscape"
      : "pc";
}
var bt = (ageElement) => {
  let rect = ageElement.getBoundingClientRect();
  return rect.height > 0 ? rect.bottom : 0;
};
var Ge = (ageElement) => {
  let rect = ageElement.getBoundingClientRect();
  return rect.width > 0 ? rect.right : 0;
};
function buildGrid2() {
  body2.classList.remove("pt-grid2", "pt-pack");
  buildCardScroll();
  let element = body4.querySelector(".pt-grid");
  if (
    Jt() !== "pc" ||
    !body4.offsetWidth ||
    !element ||
    !body4.classList.contains("pt-card-servers")
  ) {
    return;
  }
  let af = () =>
    element.scrollHeight > element.clientHeight + 1 ||
    [...element.querySelectorAll(".pt-server")].some(
      (item) => item.scrollHeight > item.clientHeight + 1,
    );
  if (af()) {
    body2.classList.add("pt-grid2");
    buildCardScroll();
  }
  if (af()) {
    body2.classList.add("pt-pack");
    buildCardScroll();
  }
}
function qe() {
  return body4.scrollHeight + (body4.offsetHeight - body4.clientHeight);
}
function buildCardScroll() {
  body4.style.top = "";
  body4.style.maxHeight = "";
  body4.classList.remove("pt-card-scroll");
  body2.classList.remove("pt-tight", "pt-tight2");
  if (Jt() !== "pc" || !body4.offsetWidth) {
    return;
  }
  let innerHeight = window.innerHeight,
    af = () => ({
      clear: Math.max(bt(logoElement), bt(ageElement)) + 8,
      right: Math.max(Ge(logoElement), Ge(ageElement)) + 8,
    }),
    { clear, right } = af(),
    max = body2.classList.contains("pt-pack") ? 70 : 0,
    aj = () => Math.max(max, body4.offsetLeft < right && body4.offsetTop < clear ? clear : 0);
  if (body4.offsetTop >= aj()) {
    return;
  }
  for (let an of ["pt-tight", "pt-tight2"]) {
    if (qe() <= innerHeight - 14 - aj() + 1) {
      break;
    }
    body2.classList.add(an);
    ({ clear, right } = af());
    if (body4.offsetTop >= aj()) {
      return;
    }
  }
  let ak = aj(),
    al = innerHeight - 14 - ak;
  if (qe() > al + 1) {
    body4.classList.add("pt-card-scroll");
  }
  if (body4.offsetHeight > al) {
    body4.style.maxHeight = Math.max(260, al) + "px";
  }
  let am = ak - body4.offsetTop;
  if (am > 0) {
    body4.style.top = am + "px";
  }
}
function heroBox() {
  buildGrid2();
  let innerWidth = window.innerWidth,
    innerHeight = window.innerHeight,
    record = {
      left: body4.offsetLeft,
      top: body4.offsetTop,
      width: body4.offsetWidth,
      height: body4.offsetHeight,
    };
  if (!record.width) {
    return null;
  }
  let y = Math.max(bt(logoElement), bt(ageElement), innerHeight * 0.1) + 6,
    x = innerWidth * 0.014,
    aj = Jt(),
    ak = aj === "portrait",
    al = aj === "landscape";
  if (ak) {
    return {
      x: x,
      y: y,
      w: innerWidth - x * 2,
      h: Math.max(80, record.top - y - 4),
      portrait: true,
    };
  }
  if (!al) {
    let am = Math.max(record.width, Io(innerWidth)) / 2;
    if (innerWidth / 2 - am - 12 - x < VALUE_153) {
      if (body4.classList.contains("pt-card-servers")) {
        return {
          x: x,
          y: y,
          w: Math.max(60, innerWidth - x * 2),
          h: Math.max(80, innerHeight - y - innerHeight * 0.012),
          portrait: false,
          hidden: true,
        };
      }
      am = record.width / 2;
    }
    let record2 = {
        x: x,
        y: y,
        w: Math.max(60, innerWidth / 2 - am - 12 - x),
        h: Math.max(80, innerHeight - y - innerHeight * 0.012),
      },
      record3 = {
        x: innerWidth / 2 + am + 12,
        y: y,
        w: Math.max(60, innerWidth - x - (innerWidth / 2 + am + 12)),
        h: record2.h,
      };
    return {
      x: record2.x,
      y: y,
      w: record3.x + record3.w - record2.x,
      h: record2.h,
      portrait: false,
      zones: [record2, record3],
    };
  }
  return {
    x: x,
    y: y,
    w: Math.max(120, record.left - 8 - x * 2),
    h: Math.max(80, innerHeight - y - innerHeight * 0.012),
    portrait: false,
  };
}
function buildStatic() {
  vlcmPortalScene = buildCanvas(stageElement, {
    onMode: (mode) => stageElement.classList.toggle("pt-static", mode === "static"),
    heroBox: heroBox,
    party: I(VLCM_LAST_PARTY),
  });
  window.vlcmPortalScene = vlcmPortalScene;
  let ad = () => {
    buildGrid2();
    if (vlcmPortalScene) {
      vlcmPortalScene.relayout();
    }
  };
  logoElement.addEventListener("load", ad);
  window.addEventListener("resize", ad);
  if (typeof ResizeObserver == "function") {
    new ResizeObserver(ad).observe(body4);
  }
}
function Ye(step) {
  Mt();
  if (vlcmPortalScene) {
    vlcmPortalScene.setStep(step);
  }
}
var B = null;
var link = "";
var state = {
  session: "",
  account: "",
  wallet: 0,
  servers: [],
  last: 0,
  picked: null,
  busy: false,
  version: "",
};
function buildBusy(ad, ...af) {
  state.busy = ad;
  for (let ag of af) {
    if (ag) {
      ag.disabled = ad;
      ag.classList.toggle("pt-busy", ad);
    }
  }
}
var $t = false;
var St = false;
var store = null;
function buildThai(ad) {
  if (a9() && store) {
    store
      .then((result) =>
        a8(window.parent, a7(location.origin, result && result.frameOrigins), {
          lenh: "trang-thai",
          ...(state.session && state.account ? { taiKhoan: state.account } : {}),
          ...ad,
        }),
      )
      .catch(() => {});
  }
}
function buildLogin(error = "", textContent = "") {
  Ye("login");
  let ag = $t && !error && I(VLCM_REMEMBER) === "1" ? ft() : null;
  $t = false;
  if (ag) {
    dangNhap(ag.account, "", true, ag, () => {}).then((result) => {
      if (!result.ok) {
        buildThai({ man: "web-login", maHet: result.forget === true });
        buildLogin(result.error || "Đăng nhập thất bại, vui lòng thử lại sau.");
      }
    });
    return;
  }
  St = false;
  if (D) {
    D.hienDangNhap(error, textContent);
    return;
  }
  body4.replaceChildren();
  body4.className = "pt-card pt-card-login";
  f("h2", "pt-card-title", body4, "Đăng nhập");
  f("p", "pt-card-sub", body4, "Dùng tài khoản game của bạn để vào Võ Lâm Chân Mệnh.");
  if (textContent) {
    f("p", "pt-note", body4, textContent);
  }
  let body = f("form", "pt-form", body4);
  body.noValidate = true;
  body.setAttribute("autocomplete", "on");
  let buildField = (textContent, type, name, autocomplete, maxLength) => {
      let body2 = f("label", "pt-field", body);
      f("span", "pt-label", body2, textContent);
      let inputElement = f("input", "pt-input", body2);
      inputElement.type = type;
      inputElement.name = name;
      inputElement.autocomplete = autocomplete;
      inputElement.maxLength = maxLength;
      inputElement.spellcheck = false;
      inputElement.setAttribute("autocapitalize", "none");
      inputElement.setAttribute("autocorrect", "off");
      return inputElement;
    },
    field = buildField("Tài khoản", "text", "username", "username", maxLength),
    field2 = buildField("Mật khẩu", "password", "password", "current-password", maxLength2),
    flag = I(VLCM_REMEMBER) === "1",
    am = flag ? ft() : null;
  field.value = state.account || (flag ? I(VLCM_LAST_ACCOUNT) : "");
  let an = () =>
      !!am && am.account.toLowerCase() === field.value.trim().toLowerCase() && field2.value === "",
    ap = () => {
      field2.placeholder =
        an() || (am && am.account.toLowerCase() === field.value.trim().toLowerCase()) ? Bo : "";
    },
    body2 = f("div", "pt-row", body),
    body3 = f("button", "pt-check", body2);
  body3.type = "button";
  body3.setAttribute("role", "checkbox");
  f("span", "pt-check-box", body3).setAttribute("aria-hidden", "true");
  f("span", "pt-check-text", body3, "Lưu mật khẩu");
  let buildChecked = () => {
    body3.setAttribute("aria-checked", flag ? "true" : "false");
    body3.classList.toggle("on", flag);
  };
  buildChecked();
  body3.addEventListener("click", () => {
    flag = !flag;
    buildChecked();
    doiGhiNho(flag);
    if (!flag) {
      am = null;
    }
    ap();
  });
  let errorElement = f("p", "pt-error", body, error);
  errorElement.setAttribute("role", "alert");
  let btnElement = f("button", "pt-btn pt-btn-main pt-btn-wide", body, "Đăng nhập");
  btnElement.type = "submit";
  body.insertBefore(btnElement, body2);
  let btnElement2 = f("a", "pt-btn pt-btn-soft pt-btn-wide pt-register", body, "Đăng ký");
  btnElement2.href = d;
  btnElement2.target = "_blank";
  btnElement2.rel = "noopener noreferrer";
  buildBtn(body, "pt-btn-wide");
  field.addEventListener("input", ap);
  field2.addEventListener("input", ap);
  ap();
  body.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (state.busy) {
      return;
    }
    let text = field.value.trim(),
      password = field2.value,
      az = an();
    if (!text) {
      errorElement.textContent = LABELS2.noAccount;
      field.focus();
      return;
    }
    if (!password && !az) {
      errorElement.textContent = LABELS2.noPassword;
      field2.focus();
      return;
    }
    errorElement.textContent = "";
    buildBusy(true, btnElement);
    btnElement.textContent = "Đang đăng nhập...";
    let aA = await dangNhap(text, password, flag, az ? am : null, () => {
      buildBusy(false, btnElement);
      btnElement.textContent = "Đăng nhập";
    });
    if (!aA.ok) {
      if (az && aA.forget) {
        am = null;
        ap();
      }
      errorElement.textContent = aA.error || "Đăng nhập thất bại, vui lòng thử lại sau.";
      if (aA.httpStatus !== 429) {
        field2.value = "";
      }
      field2.focus();
    }
  });
  (field.value ? field2 : field).focus();
}
async function dangNhap(account, password, flag, ah, ai) {
  let flag2 = !!ah,
    ak = flag2 ? await B.loginSaved(account, ah.token) : await B.login(account, password, flag);
  ai();
  if (!ak.ok) {
    if (flag2 && ak.forget) {
      z(VLCM_SAVED_LOGIN);
    }
    return ak;
  }
  if (flag) {
    st(VLCM_REMEMBER, "1");
    st(VLCM_LAST_ACCOUNT, account);
    let remember = ak.remember;
    if (
      !flag2 &&
      remember &&
      typeof remember.token == "string" &&
      /^[0-9a-f]{64}$/.test(remember.token)
    ) {
      let am = ft();
      st(
        VLCM_SAVED_LOGIN,
        JSON.stringify({
          account: account,
          token: remember.token,
          expires: Number(remember.expires) || 0,
        }),
      );
      if (am && am.token !== remember.token) {
        B.forget(am.token);
      }
    }
    if (!flag2) {
      Do(account, password);
    }
  } else {
    z(VLCM_REMEMBER);
    z(VLCM_LAST_ACCOUNT);
  }
  state.session = ak.session;
  state.account = (ak.account && ak.account.name) || account;
  state.wallet = 0;
  if (/^[0-9a-f]{32}$/.test(ak.session)) {
    N(local, { session: ak.session, account: state.account }, ak.keep === true);
  } else {
    R(local);
  }
  At(ak.keep === true ? state.account : "");
  B.wallet(state.session).then((result) => {
    if (
      result &&
      result.ok &&
      result.enabled &&
      result.wallet &&
      Number(result.wallet.tpoint) > 0
    ) {
      state.wallet = Number(result.wallet.tpoint);
    }
  });
  buildLogin2(true);
  return ak;
}
function doiGhiNho(flag) {
  if (flag) {
    st(VLCM_REMEMBER, "1");
    return;
  }
  z(VLCM_REMEMBER);
  z(VLCM_LAST_ACCOUNT);
  let af = ft();
  z(VLCM_SAVED_LOGIN);
  if (af && B) {
    B.forget(af.token);
  }
}
function Do(account, password) {
  try {
    let passwordCredential = window.PasswordCredential;
    if (
      typeof passwordCredential == "function" &&
      navigator.credentials &&
      typeof navigator.credentials.store == "function"
    ) {
      navigator.credentials
        .store(new passwordCredential({ id: account, password: password, name: account }))
        .catch(() => {});
    }
  } catch {}
}
function Qe(error) {
  state.session = "";
  R(local);
  At("");
  buildLogin("", error || n);
}
async function buildLogin2(ad = false) {
  let af = await B.servers(state.session);
  if (!af.ok) {
    if (af.httpStatus === 401) {
      Qe(af.error);
    } else {
      let error = af.error || "Không lấy được danh sách máy chủ, hãy thử lại";
      if (!vlcmWl.loi(error)) {
        buildToast(error, "error");
      }
    }
    return;
  }
  P(local);
  buildThai({ man: "web-login" });
  state.servers = Array.isArray(af.servers) ? af.servers : [];
  let last = af.last || Number(I(VLCM_LAST_GAME_SERVER)) || 0,
    server = state.servers.find((server) => server.id === last);
  state.last = server ? server.id : 0;
  let server2 = state.picked && state.servers.find((server) => server.id === state.picked.id);
  state.picked = server2 || l(state.servers, state.last);
  buildCard(af.notice || "");
  if (St) {
    St = false;
    let ak = aa(local).sv;
    state.picked = state.servers.find((server) => server.id === ak) || state.picked;
    if (state.picked && h(state.picked).open) {
      ht(state.picked, null);
      return;
    }
  }
  if (ad) {
    buildToast(LABELS2.success, "ok", 2500);
  }
  if (af.clientVersion && ab.version && af.clientVersion !== ab.version) {
    buildToast("Trang đã có bản mới. Hãy tải lại trang để cập nhật.", "info", 0);
  }
  Ye("servers");
}
function dangXuat() {
  buildDoiTk(Wo);
}
function Wo() {
  B.logout(state.session);
  z(VLCM_SAVED_LOGIN);
  R(local);
  At("");
  state.session = "";
  state.picked = null;
  buildLogin();
}
function buildCard(notice) {
  if (D) {
    D.hienMayChu(notice);
    return;
  }
  body4.replaceChildren();
  body4.className = "pt-card pt-card-servers";
  let body = f("div", "pt-head", body4),
    body2 = f("div", "pt-who", body);
  f("span", "pt-who-label", body2, "Tài khoản");
  f("strong", "pt-who-name", body2, state.account);
  let linkElement = f("button", "pt-link", body, "Đổi tài khoản");
  linkElement.type = "button";
  linkElement.addEventListener("click", dangXuat);
  f("h2", "pt-card-title", body4, "Chọn máy chủ");
  if (notice) {
    f("p", "pt-notice", body4, notice);
  }
  let body3 = f("div", "pt-list pt-grid", body4);
  body3.setAttribute("role", "listbox");
  body3.setAttribute("aria-label", "Danh sách máy chủ");
  let aj = e(state.servers),
    count = aj.length,
    index = Math.max(
      0,
      aj.findIndex((item) =>
        item.some((item) => item.may.some((item) => !!state.picked && item.id === state.picked.id)),
      ),
    ),
    list = [],
    body5 = f("div", "pt-pager", body4),
    btnElement = f("button", "pt-btn pt-btn-soft pt-page-btn", body5, "Trang trước"),
    pageLabelElement = f("span", "pt-page-label", body5);
  pageLabelElement.setAttribute("aria-live", "polite");
  let btnElement2 = f("button", "pt-btn pt-btn-soft pt-page-btn", body5, "Trang sau");
  btnElement.type = "button";
  btnElement2.type = "button";
  body5.classList.toggle("hidden", count <= 1);
  let body6 = f("div", "pt-row pt-mobile-row hidden", body4),
    body7 = f("button", "pt-check", body6);
  body7.type = "button";
  body7.setAttribute("role", "checkbox");
  f("span", "pt-check-box", body7).setAttribute("aria-hidden", "true");
  f("span", "pt-check-text", body7, "Chơi bằng điện thoại");
  let buildChecked = () => {
    let aB = I(VLCM_PLAY_MOBILE) === "1";
    body7.setAttribute("aria-checked", aB ? "true" : "false");
    body7.classList.toggle("on", aB);
  };
  buildChecked();
  body7.addEventListener("click", () => {
    if (I(VLCM_PLAY_MOBILE) === "1") {
      z(VLCM_PLAY_MOBILE);
    } else {
      st(VLCM_PLAY_MOBILE, "1");
    }
    buildChecked();
  });
  let body8 = f("div", "pt-actions", body4),
    btnElement3 = f("button", "pt-btn pt-btn-soft", body8, "Làm mới");
  btnElement3.type = "button";
  btnElement3.addEventListener("click", () => buildLogin2());
  buildBtn(body8, "");
  let cell = f("button", "pt-btn pt-btn-main pt-btn-enter", body8, "Vào game");
  cell.type = "button";
  cell.addEventListener("click", () => ht(state.picked, cell));
  let buildSelected = () => {
      for (let aD of list) {
        let aE = !!state.picked && aD.sv.id === state.picked.id;
        aD.node.classList.toggle("on", aE);
        aD.node.setAttribute("aria-selected", aE ? "true" : "false");
      }
      let aB = state.picked ? h(state.picked) : null;
      cell.disabled = !aB || (!aB.open && !aB.soon);
      cell.textContent = state.picked ? "Vào " + (state.picked.label || "game") : "Vào game";
      let picked = state.picked;
      body6.classList.add("hidden");
      buildStore2(A(picked)).then((result) =>
        body6.classList.toggle("hidden", !result || state.picked !== picked),
      );
      pageLabelElement.textContent = index + 1 + "/" + count;
      btnElement.disabled = index <= 0;
      btnElement2.disabled = index >= count - 1;
    },
    buildCum = () => {
      body3.replaceChildren();
      list = [];
      for (let aB of aj[index]) {
        let body = body3;
        if (aB.gop || aB.moi) {
          let body2 = f("section", aB.moi ? "pt-cum pt-cum-moi" : "pt-cum", body3),
            body4 = f("div", "pt-cum-dau", body2);
          if (aB.gop) {
            body4.innerHTML =
              '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><path d="M6.5 10v4.5a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2V10"/></svg>';
          }
          f("b", "", body4, aB.tieuDe);
          f("span", "pt-cum-phu", body4, " · " + aB.phu);
          body = f("div", "pt-cum-luoi", body2);
        }
        for (let picked of aB.may) {
          list.push(buildServer(body, picked));
        }
      }
      if (state.servers.length === 0) {
        f("p", "pt-empty", body3, "Chưa có máy chủ nào mở.");
      }
      for (let aG of list) {
        aG.node.addEventListener("click", () => {
          state.picked = aG.sv;
          buildSelected();
          if (h(aG.sv).soon) {
            te(aG.sv);
          }
        });
        aG.node.addEventListener("dblclick", () => ht(aG.sv, cell));
        aG.node.addEventListener("keydown", (event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            ht(aG.sv, cell);
          }
        });
      }
      buildSelected();
    };
  btnElement.addEventListener("click", () => {
    index = Math.max(0, index - 1);
    buildCum();
  });
  btnElement2.addEventListener("click", () => {
    index = Math.min(count - 1, index + 1);
    buildCum();
  });
  buildCum();
  let aA = list.find((item) => state.picked && item.sv.id === state.picked.id);
  if (aA && typeof aA.node.scrollIntoView == "function") {
    aA.node.scrollIntoView({ block: "nearest" });
  }
}
function Ze(ad) {
  return new URL("mobile", ad).href;
}
var map = new Map();
function buildStore2(ad) {
  return ad
    ? (map.has(ad) ||
        map.set(
          ad,
          fetch(Ze(ad), { method: "HEAD", cache: "no-store" }).then(
            (response) => response.ok,
            () => false,
          ),
        ),
      map.get(ad))
    : Promise.resolve(false);
}
function buildServer(body, picked) {
  let ag = h(picked),
    node = f("button", "pt-server", body);
  node.type = "button";
  node.setAttribute("role", "option");
  let ai = i(picked),
    faceElement = f("span", "pt-face", node);
  faceElement.setAttribute("aria-hidden", "true");
  if (ai.length > 0) {
    faceElement.textContent = ai[0].party
      .split("\x20")
      .map((item) => item[0])
      .join("");
    faceElement.classList.add("has", "pt-face-" + ai[0].key);
    buildFacePic(faceElement, ai[0].key);
  } else {
    faceElement.textContent = picked.no ? String(picked.no) : "";
  }
  let body2 = f("span", "pt-server-main", node),
    body3 = f("span", "pt-server-top", body2);
  if (picked.label) {
    f("span", "pt-server-label", body3, picked.label);
  }
  f("span", "pt-server-name", body3, picked.name);
  let am = k(picked, state.last),
    body4 = f("span", "pt-server-tags", body3);
  for (let ar of am) {
    f("span", "pt-tag pt-tag-" + ar.kind, body4, ar.text);
  }
  let body5 = f("span", "pt-server-sub", body2),
    note;
  if (ai.length > 0) {
    let as = ai[0];
    note =
      as.name +
      " · Cấp " +
      as.level +
      " · " +
      as.party +
      (ai.length > 1 ? " · +" + (ai.length - 1) + " nhân vật" : "");
  } else {
    note = picked.note || (ag.soon ? "Máy chủ bản PC" : "Chưa có nhân vật");
  }
  if (ag.bypass) {
    f("span", "pt-sub-ip", body5, IP_DUOC_VAO);
    body5.append(" · " + note);
  } else {
    body5.append(note);
  }
  f("span", "pt-status pt-status-" + ag.kind, node, ag.text);
  node.title =
    [picked.label, picked.name].filter(Boolean).join("\x20") +
    " · " +
    ag.text +
    (am.length ? " · " + am.map((item) => item.text).join(",\x20") : "") +
    " · " +
    body5.textContent;
  return { sv: picked, node: node };
}
function te(picked) {
  buildShade(
    getTextContent(picked),
    [v(picked, 200).join("\x20")],
    [{ label: "Đã hiểu", primary: true }],
  );
}
function buildFacePic(faceElement, key) {
  let ag = nt.face(key),
    body = f("picture", "pt-face-pic"),
    ai = f("source", "", body);
  ai.type = "image/avif";
  ai.srcset = getHref("img/brand/" + ag + ".avif");
  let aj = f("img", "", body);
  aj.alt = "";
  aj.decoding = "async";
  aj.draggable = false;
  aj.addEventListener(
    "load",
    () => {
      faceElement.textContent = "";
      faceElement.appendChild(body);
      faceElement.classList.add("pic");
    },
    { once: true },
  );
  aj.src = getHref("img/brand/" + ag + ".webp");
}
async function ht(picked, cell) {
  if (!picked || state.busy) {
    return;
  }
  let ag = h(picked);
  if (ag.soon) {
    te(picked);
    return;
  }
  if (!ag.open) {
    buildToast(q(ag), "error");
    return;
  }
  let ah = A(picked);
  if (!ah) {
    buildToast("Máy chủ này chưa có địa chỉ trang game.", "error");
    return;
  }
  if (vlcmPortalScene) {
    vlcmPortalScene.burst();
  }
  let ai = null,
    aj = a9(),
    ak = !aj && a1(window);
  try {
    ai = aj || ak ? null : window.open("", "_blank");
  } catch {
    ai = null;
  }
  if (ai) {
    try {
      ai.opener = null;
      ai.document.title = "Đang vào " + getTextContent(picked);
      let paragraph = ai.document.createElement("p");
      paragraph.textContent = "Đang vào " + getTextContent(picked) + "...";
      paragraph.style.cssText =
        "font: 16px sans-serif; color: #8a5a20; text-align: center; margin-top: 40vh";
      ai.document.body.appendChild(paragraph);
    } catch {}
  }
  buildBusy(true, cell);
  let al = await B.ticket(state.session, picked.id);
  buildBusy(false, cell);
  if (!al.ok) {
    if (ai) {
      ai.close();
    }
    if (al.httpStatus === 401) {
      Qe(al.error);
      return;
    }
    buildToast(al.error || "Không thể vào máy chủ, hãy thử lại", "error");
    buildLogin2();
    return;
  }
  P(local);
  let am = A(al.server || picked) || ah;
  if (I(VLCM_PLAY_MOBILE) === "1" && (await buildStore2(am))) {
    am = Ze(am);
  }
  let match = /[?&]mobile=([01])(&|#|$)/.exec(location.search);
  if (match) {
    am += (am.includes("?") ? "&" : "?") + "mobile=" + match[1];
  }
  let server = al.server && al.server.id ? al.server : picked,
    href = C(am, { ticket: al.ticket, server: server.id, no: server.no, wallet: state.wallet });
  st(VLCM_LAST_GAME_SERVER, picked.id);
  state.last = picked.id;
  if (aj) {
    let as = encodeURIComponent(JSON.stringify(aa(local)));
    location.replace(
      C(a6(am), { ticket: al.ticket, server: server.id, no: server.no, wallet: state.wallet }) +
        "&oc=" +
        as +
        "&og=" +
        encodeURIComponent(location.origin),
    );
    return;
  }
  if (ak) {
    location.replace(href);
    return;
  }
  if (ai && !ai.closed) {
    ai.location.replace(href);
    buildToast(
      "Đã mở " + getTextContent(picked) + " ở thẻ mới. Trang này vẫn mở để chọn máy chủ khác.",
      "ok",
    );
    return;
  }
  buildShade(
    getTextContent(picked),
    ["Trình duyệt vừa chặn mở thẻ mới.", 'Bấm "Mở game" để vào máy chủ (trong vòng một phút).'],
    [
      {
        label: "Mở game",
        primary: true,
        href: href,
        onClick: () => buildToast("Đã mở " + getTextContent(picked) + " ở thẻ mới.", "ok"),
      },
      { label: "Đóng" },
    ],
  );
}
var touchPrimary = T(window).touchPrimary;
var D = null;
async function buildTouch2(store) {
  let af = await store.catch(() => null);
  if (!af || !af.api || (af.blockMobile && a0())) {
    return false;
  }
  let documentElement = doc.documentElement;
  documentElement.classList.add("vl-touch", "wl-phone");
  body2.style.display = "none";
  let uiElement = f("div", "wl-ui");
  uiElement.style.cssText =
    "position:absolute;inset:0;overflow:hidden;background:#120a05;isolation:isolate";
  body.insertBefore(uiElement, toastElement);
  let rotView = new RotView(window, doc);
  rotView.install();
  let aj = () => {
    let am = rotView.physical();
    rotView.set(am.w < am.h, am.w, am.h);
  };
  aj();
  window.addEventListener("resize", aj);
  vlcmWl.moc("khung");
  let ak = "quá hạn 10 giây",
    al = import("../ui-kit/mobile-shell-mobile.js")
      .then((result) => result.khoiDong({ ui: uiElement, trang: "web-login" }))
      .then(
        () => new Promise(() => {}),
        (error) => {
          console.error("[portal] bộ khung điện thoại:", error);
          ak = String(error);
          return null;
        },
      );
  D = await Promise.race([c(10000), al]);
  return D
    ? (D.noi({
        state: state,
        ghiNho: () => {
          let am = I(VLCM_REMEMBER) === "1";
          return {
            on: am,
            saved: am ? ft() : null,
            account: state.account || (am ? I(VLCM_LAST_ACCOUNT) : ""),
          };
        },
        doiGhiNho: doiGhiNho,
        dangNhap: dangNhap,
        dangXuat: dangXuat,
        lamMoi: () => buildLogin2(),
        chon: (picked) => {
          state.picked = picked;
          if (h(picked).soon) {
            te(picked);
          }
        },
        vao: (picked, cell) => ht(picked, cell),
      }),
      true)
    : (vlcmWl.bao("khung điện thoại không dùng được: " + ak),
      window.removeEventListener("resize", aj),
      rotView.set(false, 0, 0),
      documentElement.classList.remove("vl-touch", "wl-phone"),
      (body2.style.display = ""),
      uiElement.remove(),
      false);
}
async function buildLogin3() {
  if (vlcmWl.cu) {
    return;
  }
  vlcmWl.moc("module");
  let store2 = buildStore();
  $t = St = a9() && new URLSearchParams(location.search).get("tu") === "1";
  if (a9()) {
    store = store2;
    buildThai({ man: "web-login" });
  }
  if (!(touchPrimary && (await buildTouch2(store2)))) {
    buildStatic();
  }
  let textContent = o(location.hash),
    ag = location.hash.replace(/^#/, "") === LABELS3.logout;
  if (location.hash) {
    try {
      history.replaceState(null, "", location.pathname + location.search);
    } catch {}
  }
  let ah = await store2;
  link = E(ah.discord) ? ah.discord : "";
  if (ah.blockMobile && a0()) {
    body4.className = "pt-card pt-blocked-mobile";
    f("p", "pt-note", body4, error);
    return;
  }
  if (!ah.api) {
    body4.className = "pt-card";
    f(
      "p",
      "pt-error",
      body4,
      'Trang chọn máy chủ chưa được nối với máy đăng nhập (thiếu "api" trong vlcm.client.json).',
    );
    return;
  }
  B = S(ah.api);
  let ai = M(local);
  if (ai && ag) {
    state.session = ai.session;
    dangXuat();
    buildToast(textContent, "info", 0);
    return;
  }
  if (ai) {
    state.session = ai.session;
    state.account = ai.account;
    if (!ai.at) {
      At(ai.account);
    }
    B.wallet(state.session).then((result) => {
      if (
        result &&
        result.ok &&
        result.enabled &&
        result.wallet &&
        Number(result.wallet.tpoint) > 0
      ) {
        state.wallet = Number(result.wallet.tpoint);
      }
    });
    if (textContent) {
      buildToast(textContent, "info", 0);
    }
    await buildLogin2();
    return;
  }
  buildLogin("", textContent);
}
export { buildLogin3, buildToast, vlcmWl };
