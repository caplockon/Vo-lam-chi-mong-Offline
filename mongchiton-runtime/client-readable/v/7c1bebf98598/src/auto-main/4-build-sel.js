import "./3-build-bm-o.js";
import { a as d, b as KeepScreenAwake } from "../core/keep-screen-awake.js";
import { b as g, f as j } from "../core/api-client.js";
import {
  A as getHref,
  e as n,
  f as o,
  o as id,
  q as y,
  t as buildStore,
} from "../core/environment.js";
import {
  LABELS,
  Ln,
  NUMBERS,
  St,
  VALUE_10,
  VALUE_4,
  VALUE_4000,
  VALUE_62,
  VALUE_8,
  VLCM_BAN_DA_TAB,
  Xt,
  Zt,
  be,
  buildDanh,
  buildHidden,
  buildKenh,
  getSrc,
  h2,
  ke,
} from "./1-build-hidden.js";
import {
  Le,
  Mn,
  buildDa,
  buildDkDong,
  buildDkTt,
  buildLogin,
  buildNhap,
  buildVao,
  nn,
} from "./2-build-dk-dong.js";
import { _e, buildBmO } from "./3-build-bm-o.js";
function Dn(A) {
  return A.dnLoi
    ? "dung"
    : A.nhoMk &&
        (!A.ma ||
          (Number(A.ma.expires) > 0 &&
            Number(A.ma.expires) * (Number(A.ma.expires) < 1000000000000 ? 1000 : 1) <= A.now) ||
          A.maHet)
      ? "mk"
      : "khung";
}
var R = document;
var localStorage = window.localStorage;
var keepScreenAwake =
  d(window) === "ok"
    ? new KeepScreenAwake({ nav: navigator, visible: () => R.visibilityState !== "hidden" })
    : null;
if (keepScreenAwake) {
  R.addEventListener("visibilitychange", () => keepScreenAwake.onVisible());
  window.addEventListener("pageshow", () => keepScreenAwake.onVisible());
  R.addEventListener("pointerup", () => keepScreenAwake.onTap(), { capture: true, passive: true });
}
var L = Xt(localStorage);
var map = new Map(L.cells.map((cell) => [cell.khe, JSON.stringify(cell)]));
var xoa = L.xoa;
var nen = buildHidden(h2("div", "ab-nen", R.body));
var body = h2("aside", "ab-cot", R.body);
var body2 = h2("div", "ab-brand", body);
var logoElement = h2("img", "ab-logo", body2);
logoElement.src = getHref("img/brand/logo-vlcm-origin-400.webp");
logoElement.alt = "Võ Lâm Chân Mệnh";
h2("h1", "ab-title", body2, "Bàn đa tab");
var countElement = h2("span", "ab-count", body2);
var dsElement = h2("div", "ab-ds", body);
dsElement.setAttribute("role", "list");
var body3 = h2("button", "ab-them", body);
body3.type = "button";
h2("span", "ab-them-chu", body3, "＋ Thêm ô");
var body4 = h2("div", "ab-cot-chan", body);
var btnElement = h2("button", "ab-btn ab-btn-main ab-sm", body4, "Bật tất cả");
var btnElement2 = h2("button", "ab-btn ab-sm", body4, "Tắt tất cả");
var icElement = h2("button", "ab-ic ab-nut-menu", body4, "⚙");
icElement.title = "Cài đặt chung";
icElement.setAttribute("aria-label", "Cài đặt chung");
icElement.setAttribute("aria-expanded", "false");
var body5 = h2("div", "ab-menu ab-hidden", body);
body5.setAttribute("role", "menu");
var miElement = h2("button", "ab-mi ab-btn-chuong", body5);
var miElement2 = h2("button", "ab-mi ab-btn-nen", body5);
var miElement3 = h2("button", "ab-mi ab-hidden", body5, "Cài thành ứng dụng");
var hintElement = h2(
  "p",
  "ab-hint",
  body5,
  "Gợi ý: cài trang này thành ứng dụng (menu trình duyệt → Ứng dụng → Cài đặt trang này) để chạy cửa sổ riêng, trình duyệt không cho trang ngủ khi bạn làm việc khác. Alt+1…9: đổi ô lớn.",
);
h2("p", "ab-mi ab-mi-phim", body5, "Phím tắt: Alt+1…9 đổi ô đang xem");
var body6 = h2("main", "ab-main", R.body);
var body7 = h2("div", "ab-thanh", body6);
var body8 = h2("section", "ab-stage", body6);
var body9 = h2("div", "ab-trong ab-hidden", body8);
var body10 = h2("div", "ab-toast ab-hidden", body8);
body10.setAttribute("role", "alert");
var body11 = h2("aside", "ab-alarms", body6);
var body12 = h2("h2", "ab-alarms-title", body11, "Báo động");
h2("span", "ab-alarms-goi-y", body12, "bấm để về ô đó");
var alarmListElement = h2("ol", "ab-alarm-list", body11);
var map2 = new Map();
var ln = window.matchMedia ? window.matchMedia("(max-width: 1000px), (pointer: coarse)") : null;
var flag = false;
var xem = 0;
var wt = false;
var body13 = h2("div", "ab-noi ab-hidden", R.body);
var btnElement3 = h2("button", "ab-btn ab-btn-main ab-noi-ql", body13, "Quản lý");
var btnElement4 = h2("button", "ab-btn ab-noi-ke", body13, "Ô kế ›");
btnElement3.title = "Về bảng quản lý tài khoản";
btnElement4.title = "Xem ô đang bật kế tiếp";
function $t(A) {
  return (flag ? A.khe === xem : A.khe === L.xem) ? "xem" : "nen";
}
function Sn(A) {
  return St({
    ...A.luu,
    khe: A.khe,
    taiKhoan: A.st.taiKhoan || A.luu.taiKhoan,
    mayChu: A.st.mayChu || A.luu.mayChu,
    ten: A.st.ten || A.luu.ten,
  });
}
function Ie() {
  return [...map2.values()].map(Sn);
}
function luu() {
  let cells = Ie(),
    C = Ln(localStorage, { cells: cells, xem: L.xem, chuong: L.chuong, xoa: xoa }, map);
  map = C.goc;
  xoa = C.xoa;
  L.cells = C.cells;
  for (let cell of cells) {
    be(localStorage, cell);
  }
  for (let E of map2.values()) {
    Kt(E, "chon");
  }
  $e(C.cells);
}
function $e(cells) {
  let C = false,
    set = new Set(cells.map((cell) => cell.khe));
  for (let cell of cells) {
    let G = map2.get(cell.khe);
    if (G) {
      if (JSON.stringify({ ...cell, bat: 0 }) !== JSON.stringify({ ...Sn(G), bat: 0 })) {
        G.luu = { ...cell, bat: G.luu.bat };
        map.set(cell.khe, JSON.stringify(St({ ...G.luu, khe: G.khe })));
        C = true;
      } else {
        map.set(cell.khe, JSON.stringify(Sn(G)));
      }
    } else {
      if (map2.size < VALUE_8) {
        let H = moO({ ...cell, bat: false }, false);
        map.set(cell.khe, JSON.stringify(St(H.luu)));
        C = true;
      }
    }
  }
  for (let key of [...map2.keys()]) {
    if (!set.has(key)) {
      Je(key);
      map.delete(key);
      C = true;
    }
  }
  if (C) {
    veLai();
  }
}
window.addEventListener("storage", (event) => {
  if (event.storageArea === localStorage && (event.key === VLCM_BAN_DA_TAB || event.key === null)) {
    let cells;
    if (localStorage.getItem(VLCM_BAN_DA_TAB) === null) {
      cells = [];
    } else {
      let D = Ln(localStorage, { cells: Ie(), xoa: xoa }, map, true);
      map = D.goc;
      xoa = D.xoa;
      cells = D.cells;
    }
    L.chuong = Xt(localStorage).chuong;
    $e(cells);
  }
});
function Kt(A, lenh) {
  if (A.frame) {
    try {
      A.frame.contentWindow.postMessage(
        { vlcm: "o", lenh: lenh, chon: y(A.luu) },
        A.nguon || location.origin,
      );
    } catch {}
  }
}
function moO(cell, C) {
  let khe = cell.khe;
  if (C) {
    localStorage.setItem(n("vlcm_remember", khe), "1");
  }
  let card = h2("div", "ab-row", null);
  card.setAttribute("role", "listitem");
  card.tabIndex = 0;
  let G = [...dsElement.children].find((item) => Number(item.dataset.khe) > khe);
  dsElement.insertBefore(card, G || null);
  card.dataset.khe = String(khe);
  let record = {
    khe: khe,
    frame: null,
    card: card,
    luu: {
      ...cell,
      bat: cell.bat !== false,
      tuVaoLai: cell.tuVaoLai !== false,
      toiDaLan: NUMBERS.includes(cell.toiDaLan) ? cell.toiDaLan : VALUE_10,
    },
    st: {},
    vaoLai: { matTu: 0, lan: 0 },
    baoDen: 0,
    cho: false,
  };
  card.addEventListener("click", (event) => {
    if (!event.target.closest("button")) {
      chon(khe);
    }
  });
  card.addEventListener("keydown", (event) => {
    if ((event.key === "Enter" || event.key === "\x20") && event.target === card) {
      event.preventDefault();
      chon(khe);
    }
  });
  map2.set(khe, record);
  if (record.luu.bat) {
    xepHang(record);
  }
  return record;
}
function buildFrame(record) {
  if (record.frame || record.dangMk) {
    return;
  }
  let khe = record.khe,
    D = Dn({ ma: maCuaO(khe), nhoMk: record.luu.nhoMk, dnLoi: record.luu.dnLoi, now: Date.now() });
  if (D === "dung") {
    return;
  }
  if (D === "mk" && !record.quaMk) {
    Ge(record).then((result) => {
      if (result !== "sai" && record.luu.bat && !record.frame) {
        record.quaMk = true;
        buildFrame(record);
        record.quaMk = false;
      }
      veLai();
    });
    return;
  }
  let frame = h2("iframe", "ab-frame", body8);
  frame.title = "Ô\x20" + khe;
  frame.allow = "autoplay; fullscreen 'none'";
  frame.src = getSrc(khe, localStorage, true);
  frame.addEventListener("load", () => {
    try {
      frame.contentWindow.addEventListener("keydown", oa, true);
    } catch {}
    Kt(record, $t(record));
  });
  record.frame = frame;
  record.st = {};
  record.manLuc = Date.now();
  record.vaoLai = { matTu: 0, lan: 0 };
}
var khoMk = _e();
async function Ge(A) {
  let now = Date.now();
  if (A.dangMk || now - (A.mkLuc || 0) < 120000) {
    return "tam";
  }
  A.dangMk = true;
  A.mkLuc = now;
  zn(A);
  try {
    let D = await khoMk.doc(A.khe);
    if (!D) {
      A.luu.nhoMk = false;
      luu();
      return "khong";
    }
    let E = j(await apiGoc(), A.khe),
      res = await E.login(D.acc, D.pw, true);
    if (res && res.ok) {
      let remember = res.remember || {},
        J = maCuaO(A.khe),
        token =
          typeof remember.token == "string" && /^[0-9a-f]{64}$/.test(remember.token)
            ? remember.token
            : "";
      Mn(localStorage, A.khe, {
        acc: (res.account && res.account.name) || D.acc,
        session: res.session,
        keep: res.keep === true,
        token: token,
        expires: Number(remember.expires) || 0,
      });
      if (J && token && J.token !== token) {
        E.forget(J.token);
      }
      return "ok";
    }
    return g(res)
      ? "tam"
      : ((A.luu.dnLoi = (res && res.error) || "Đăng nhập bằng mật khẩu đã lưu không được"),
        luu(),
        "sai");
  } catch {
    return "tam";
  } finally {
    A.dangMk = false;
  }
}
function qe(A) {
  if (!(
    !A.frame ||
    Dn({ ma: null, nhoMk: A.luu.nhoMk, dnLoi: A.luu.dnLoi, now: Date.now(), maHet: true }) !== "mk"
  )) {
    Ge(A).then((result) => {
      if (result === "ok" && A.frame) {
        A.frame.src = "/?o=" + A.khe + "&tu=1";
        A.manLuc = Date.now();
      } else {
        if (result === "sai" && A.frame) {
          A.frame.remove();
          A.frame = null;
          A.st = {};
        }
      }
      veLai();
    });
  }
}
function thuLai(record) {
  record.luu.dnLoi = "";
  record.mkLuc = 0;
  record.luu.bat = true;
  luu();
  if (record.frame) {
    Qe(record);
    return;
  }
  xepHang(record);
  veLai();
}
var hang = [];
var An = 0;
function xepHang(record) {
  if (!ze(record)) {
    if (!record.frame && !hang.includes(record.khe)) {
      hang.push(record.khe);
      record.cho = true;
    }
    Re();
  }
}
function Re() {
  let now = Date.now();
  for (; hang.length && now >= An;) {
    let C = map2.get(hang.shift());
    if (!(!C || !C.luu.bat || C.frame)) {
      C.cho = false;
      buildFrame(C);
      An = now + VALUE_4000;
      veLai();
    }
  }
}
setInterval(Re, 500);
function ze(record) {
  return [...map2.values()].filter((item) => item !== record && item.luu.bat).length < VALUE_62
    ? false
    : ((record.luu.bat = false),
      luu(),
      buildHoi(
        "Bàn đa tab tối đa " + VALUE_62 + "\x20ô",
        "Đang bật đủ " + VALUE_62 + " ô. Tắt bớt một ô rồi bật ô " + record.khe + ".",
        null,
      ),
      true);
}
function batO(khe) {
  let record = map2.get(khe);
  if (!(!record || record.luu.bat)) {
    record.luu.bat = true;
    luu();
    xepHang(record);
    veLai();
  }
}
function tatO(khe) {
  let C = map2.get(khe);
  if (!C || !C.luu.bat) {
    return;
  }
  C.luu.bat = false;
  C.cho = false;
  let index = hang.indexOf(khe);
  if (index >= 0) {
    hang.splice(index, 1);
  }
  if (C.frame) {
    C.frame.remove();
    C.frame = null;
  }
  C.st = {};
  if (xem === khe) {
    quanLy();
  }
  luu();
  veLai();
}
function vaoXem(xem2) {
  let record = map2.get(xem2);
  if (!(!record || (!record.luu.bat && ze(record)))) {
    record.luu.bat = true;
    if (!record.frame) {
      let index = hang.indexOf(xem2);
      if (index >= 0) {
        hang.splice(index, 1);
      }
      record.cho = false;
      buildFrame(record);
      An = Date.now() + VALUE_4000;
    }
    record.baoCuoi = null;
    record.baoDen = 0;
    L.xem = xem2;
    if (flag) {
      xem = xem2;
    } else {
      wt = false;
    }
    buildDt();
    luu();
    veLai();
  }
}
function quanLy() {
  xem = 0;
  text = "";
  buildDt();
  veLai();
}
function La() {
  let map = [...map2.values()]
    .filter((item) => item.frame)
    .map((item) => item.khe)
    .sort((left, right) => left - right);
  if (map.length) {
    vaoXem(map[(map.indexOf(xem) + 1) % map.length]);
  }
}
btnElement3.addEventListener("click", quanLy);
btnElement4.addEventListener("click", La);
function buildDt() {
  flag = !!(ln && ln.matches);
  if (!flag || !map2.has(xem)) {
    xem = 0;
  }
  let documentElement = R.documentElement;
  documentElement.classList.toggle("ab-dt", flag);
  documentElement.classList.toggle("ab-dt-xem", !!xem);
  documentElement.classList.toggle("ab-dk-mo", !flag && wt);
  body13.classList.toggle("ab-hidden", !xem);
  body15.classList.toggle("ab-hidden", flag ? !!xem : !wt);
  for (let C of [miElement, miElement2, miElement3]) {
    if (C.parentNode !== (flag ? body17 : body5)) {
      (flag ? body17 : body5).insertBefore(C, flag ? null : hintElement);
    }
    C.classList.toggle("ab-btn", flag);
    C.classList.toggle("ab-mi", !flag);
  }
  if (flag) {
    moMenu(false);
  }
}
function chon(xem2) {
  if (!map2.has(xem2)) {
    return;
  }
  if (flag && xem) {
    vaoXem(xem2);
    return;
  }
  map2.get(xem2).baoCuoi = null;
  L.xem = xem2;
  let C = map2.get(xem2);
  C.baoDen = 0;
  if (body10.dataset.khe === String(xem2)) {
    buildHidden2();
  }
  luu();
  veLai();
}
function buildHoi(textContent, textContent2, D) {
  R.querySelector(".ab-hoi")?.remove();
  let body = h2("div", "ab-hoi", R.body),
    body2 = h2("div", "ab-hoi-hop", body);
  body2.setAttribute("role", "dialog");
  body2.setAttribute("aria-modal", "true");
  body2.setAttribute("aria-labelledby", "ab-hoi-tieu-de");
  h2("h2", "ab-hoi-tieu-de", body2, textContent).id = "ab-hoi-tieu-de";
  h2("p", "ab-hoi-loi", body2, textContent2);
  let body3 = h2("div", "ab-hoi-nut", body2),
    J = D ? h2("button", "ab-btn ab-btn-main", body3, "Đồng ý") : null,
    btnElement = h2("button", "ab-btn", body3, D ? "Huỷ" : "Đóng"),
    M = () => {
      window.removeEventListener("keydown", N, true);
      body.remove();
    };
  function N(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      M();
    }
  }
  window.addEventListener("keydown", N, true);
  body.addEventListener("click", (event) => {
    if (event.target === body) {
      M();
    }
  });
  btnElement.addEventListener("click", M);
  J?.addEventListener("click", () => {
    M();
    D();
  });
  btnElement.focus();
}
function quen(khe) {
  if (map2.has(khe)) {
    buildHoi(
      "Quên ô " + khe + "?",
      "Ô sẽ đóng; mã ghi nhớ đăng nhập của ô bị thu hồi, mật khẩu đã lưu của ô bị xoá; lần sau phải gõ lại mật khẩu. Tài khoản, nhân vật, đồ trên máy chủ và các ô khác không bị đụng.",
      () => Ca(khe),
    );
  }
}
var store = buildStore();
var apiGoc = async () => (await store).api || "/lapi";
function maCuaO(khe) {
  try {
    let parsed = JSON.parse(localStorage.getItem(n("vlcm_saved_login", khe)) || "null");
    return parsed && typeof parsed.token == "string" && typeof parsed.account == "string"
      ? parsed
      : null;
  } catch {
    return null;
  }
}
function Ca(khe) {
  if (map2.get(khe)) {
    xoaKhoaO(khe);
    Je(khe);
    luu();
    veLai();
  }
}
function Je(key) {
  let C = map2.get(key);
  if (C) {
    if (C.frame) {
      C.frame.remove();
    }
    C.card.remove();
    map2.delete(key);
    if (L.xem === key) {
      L.xem = map2.size ? [...map2.keys()][0] : 0;
    }
    if (xem === key) {
      quanLy();
    }
  }
}
async function xoaKhoaO(khe) {
  khoMk.xoa(khe);
  let C = maCuaO(khe),
    parsed = null;
  try {
    parsed = JSON.parse(localStorage.getItem(n("vlcm_portal_session", khe)) || "null");
  } catch {}
  for (let G of LABELS) {
    localStorage.removeItem(n(G, khe));
  }
  for (let H of [localStorage, window.sessionStorage]) {
    for (let J = H.length - 1; J >= 0; J--) {
      let slot = H.key(J);
      if (slot && slot.endsWith("@o" + khe)) {
        H.removeItem(slot);
      }
    }
  }
  R.cookie = o("vlcm_wl_acct", khe) + "=; path=/; max-age=0; SameSite=Lax";
  let E = j(await apiGoc(), khe);
  if (C) {
    E.forget(C.token);
  }
  if (parsed && typeof parsed.session == "string") {
    E.logout(parsed.session);
  }
}
function them() {
  let A = Zt([...map2.values()]);
  if (A) {
    moO({ khe: A, taiKhoan: "", mayChu: 0, ten: "", bat: true, kenh: id }, true);
    L.xem = A;
    luu();
    veLai();
  }
}
function buildBar(A, C, D, body) {
  let body2 = h2("span", "ab-bar " + A, body),
    barFillElement = h2("span", "ab-bar-fill", body2);
  barFillElement.style.width = D > 0 ? Math.max(0, Math.min(100, (C / D) * 100)) + "%" : "0%";
  body2.title = D > 0 ? C + " / " + D : "";
  return body2;
}
function ttO(A) {
  let C = A.st || {};
  return buildVao(
    {
      bat: A.luu.bat,
      cho: A.cho || !!A.dangMk,
      dangVaoLai: !!A.vaoLai.dangVao,
      quaHan: !!A.frame && buildNhap(C.man, A.manLuc, Date.now()),
      dnLoi: A.luu.dnLoi,
      hetLan: A.vaoLai.het ? A.luu.toiDaLan : 0,
      lan: A.vaoLai.lan,
      toiDa: A.luu.toiDaLan,
    },
    A.frame ? C : {},
  );
}
function buildLogin2(A) {
  let C = A.st;
  return (
    A.luu.goi ||
    C.ten ||
    A.luu.ten ||
    C.taiKhoan ||
    A.luu.taiKhoan ||
    { "web-login": "Đăng nhập", "chon-kenh": "Chọn kênh", "chon-nv": "Chọn nhân vật" }[C.man] ||
    "Ô\x20" + A.khe
  );
}
function buildGame2(A) {
  let C = A.st,
    mayChu = C.mayChu || A.luu.mayChu,
    ten =
      A.frame && C.man === "trong-game" && C.kenh > 0
        ? ((A.luu.dsKenh || []).find((item) => item && item.id === C.kenh) || {}).ten ||
          "Kênh " + C.kenh
        : "";
  return [
    C.cap && A.frame ? "Cấp " + C.cap : "",
    mayChu ? "S" + (mayChu > 999 ? mayChu - 999 : mayChu) : "",
    ten,
  ]
    .filter(Boolean)
    .join(" · ");
}
function getTextContent(A) {
  let C = A.st;
  return (
    nn(C) || (C.treoMay ? "Treo máy" : C.troChien ? "Trợ Chiến đang chạy" : "Chưa làm việc gì")
  );
}
function Y(body, className, textContent, buildHidden) {
  let G = h2("button", className, body, textContent);
  G.type = "button";
  G.addEventListener("click", (event) => {
    event.stopPropagation();
    buildHidden();
  });
  return G;
}
function Qe(record) {
  record.st = { ...record.st, ketNoi: "chua", lyDo: "" };
  record.vaoLai = { matTu: 0, lan: 0, dangVao: record.luu.tuVaoLai !== false };
  record.frame.src = getSrc(record.khe, localStorage, true);
  veLai();
}
function buildDa2(record, body, D) {
  if (
    D.ma === "loi" &&
    (record.luu.dnLoi ||
      record.vaoLai.het ||
      !record.frame ||
      buildDa(record.st.ketNoi, record.st.lyDo) !== "bi-da")
  ) {
    Y(body, "ab-relogin", "Thử lại", () => thuLai(record));
    Y(body, "ab-relogin ab-relogin-phu", "Sửa tài khoản", () => bmO.mo(record.khe));
  } else {
    if (record.frame) {
      if (
        buildDa(record.st.ketNoi, record.st.lyDo) === "bi-da" ||
        (record.luu.tuVaoLai === false && D.ma === "mat-ket-noi")
      ) {
        Y(body, "ab-relogin", "Vào lại", () => Qe(record));
      }
    } else {
      Y(body, "ab-relogin", record.luu.bat ? "Đang chờ" : "Bật", () => batO(record.khe));
    }
  }
}
function buildBuoc(A, C, body) {
  let kenh = A.luu.dnLoi || !A.frame ? 1 : buildKenh(A.st.man),
    body2 = h2("div", "ab-buoc", body);
  body2.title = ["Đang đăng nhập", "Đang chọn kênh", "Đang vào game", "Trong game"][kenh - 1];
  for (let index = 1; index <= 4; index++) {
    h2(
      "i",
      index < kenh
        ? "xong"
        : index > kenh
          ? ""
          : C.ma === "loi"
            ? "loi"
            : C.ma === "trong-game"
              ? "xong"
              : "dang",
      body2,
    );
  }
}
function buildSel(record) {
  let C = record.st,
    card = record.card,
    E = ttO(record);
  card.textContent = "";
  card.dataset.tt = E.ma;
  card.classList.toggle("ab-sel", record.khe === L.xem);
  card.classList.toggle("ab-alarm", record.baoDen > Date.now() && record.khe !== L.xem);
  card.classList.toggle("ab-row-bao", !!record.baoCuoi);
  card.classList.toggle("ab-row-warn", E.ma === "mat-ket-noi" || E.ma === "loi");
  card.setAttribute("aria-current", record.khe === L.xem ? "true" : "false");
  let body = h2("div", "ab-r1", card);
  h2("span", "ab-dot ab-dot-" + E.ma, body).title = E.chu;
  h2("b", "ab-name", body, buildLogin2(record));
  if (record.frame && C.man === "trong-game") {
    let M = h2("span", "ab-tc-cham" + (C.troChien ? " on" : ""), body, "TC");
    M.title = C.troChien ? "Trợ Chiến: chạy" : "Trợ Chiến: dừng";
  }
  h2("span", "ab-key", body, record.khe <= 9 ? "Alt+" + record.khe : "Ô\x20" + record.khe);
  let rowMenuElement = Y(body, "ab-row-menu", "⋮", () => moMenuO(record.khe, rowMenuElement));
  rowMenuElement.title = "Menu ô " + record.khe;
  rowMenuElement.setAttribute("aria-label", "Menu ô " + record.khe);
  let game = buildGame2(record);
  h2("div", "ab-r2", card, game || (record.luu.taiKhoan ? "Chưa vào game" : "Chưa có tài khoản"));
  if (record.frame && C.man === "trong-game" && E.ma === "trong-game") {
    let body = h2("div", "ab-r3", card);
    buildBar("ab-hp", C.mau | 0, C.mauMax | 0, body);
    buildBar("ab-mp", C.noiLuc | 0, C.noiLucMax | 0, body);
  } else {
    if (E.ma !== "tat") {
      buildBuoc(record, E, card);
    }
  }
  let body2 = h2("div", "ab-r4", card);
  if (record.baoCuoi && E.ma === "trong-game") {
    body2.classList.add("ab-r4-bao");
    h2("span", "ab-r4-chu", body2, "!\x20" + record.baoCuoi.chu);
    body2.title = "Báo động " + record.baoCuoi.gio + ":\x20" + record.baoCuoi.chu;
  } else {
    if (E.ma !== "trong-game") {
      body2.classList.add("ab-r4-tt", "ab-r4-" + E.ma);
      h2("span", "ab-r4-chu", body2, E.chu).title = E.chu;
    } else {
      body2.textContent = getTextContent(record);
    }
  }
  if (E.ma !== "trong-game") {
    buildDa2(record, h2("div", "ab-rb", card), E);
  }
}
function buildCur() {
  let record = map2.get(L.xem);
  body7.textContent = "";
  body9.textContent = "";
  if (!record) {
    h2("div", "ab-cur", body7).appendChild(h2("b", "ab-cur-ten", null, "Chưa có ô nào"));
    body9.classList.remove("ab-hidden");
    h2("p", "", body9, "Chưa có ô nào. Bấm «＋ Thêm ô» để thêm tài khoản.");
    return;
  }
  let C = record.st,
    D = ttO(record),
    body = h2("div", "ab-cur", body7);
  h2("b", "ab-cur-ten", body, buildLogin2(record));
  h2(
    "span",
    "ab-cur-meta",
    body,
    [buildGame2(record), record.frame && C.man === "trong-game" ? C.banDo : ""]
      .filter(Boolean)
      .join(" · ") || "Ô\x20" + record.khe,
  );
  let body2 = h2("div", "ab-cur-viec", body7);
  if (D.ma === "trong-game") {
    h2("span", "ab-mute", body2, "Đang làm: ");
    h2("b", "", body2, getTextContent(record));
  } else {
    h2("span", "ab-dk-tt ab-dk-tt-" + D.ma, body2, D.chu);
    buildDa2(record, body2, D);
  }
  if (record.frame && C.man === "trong-game") {
    h2(
      "span",
      "ab-tcchip" + (C.troChien ? " on" : ""),
      body7,
      C.troChien ? "Trợ Chiến: chạy" : "Trợ Chiến: dừng",
    );
  }
  Y(body7, "ab-btn ab-sm ab-thanh-bat", record.luu.bat ? "Tắt ô" : "Bật ô", () =>
    record.luu.bat ? tatO(record.khe) : batO(record.khe),
  );
  Y(body7, "ab-btn ab-btn-main ab-sm ab-thanh-cai", "Cài đặt ô ›", () => moDk(!wt)).setAttribute(
    "aria-expanded",
    wt ? "true" : "false",
  );
  body9.classList.toggle("ab-hidden", !!record.frame);
  if (!record.frame) {
    h2(
      "p",
      "",
      body9,
      record.luu.bat
        ? "Ô\x20" + record.khe + " đang chờ tới lượt vào."
        : "Ô\x20" + record.khe + " đang tắt.",
    );
    if (!record.luu.bat) {
      Y(body9, "ab-btn ab-btn-main", "Bật ô", () => batO(record.khe));
    }
  }
}
function zn(A) {
  buildSel(A);
  if (A.khe === L.xem) {
    buildCur();
  }
}
function veLai() {
  let size = map2.size;
  countElement.textContent = size + "/" + VALUE_62 + "\x20ô";
  miElement.textContent = flag
    ? L.chuong
      ? "Chuông: bật"
      : "Chuông: tắt"
    : L.chuong
      ? "Chuông báo động: bật"
      : "Chuông báo động: tắt";
  let C = nen.khongHoTro ? "không hỗ trợ" : nen.tatHieuUng ? "tắt" : "bật";
  miElement2.textContent = (flag ? "Hiệu ứng: " : "Hiệu ứng nền 3D: ") + C;
  miElement.setAttribute("aria-pressed", L.chuong ? "true" : "false");
  miElement2.disabled = nen.khongHoTro;
  buildGame3();
  if (flag) {
    let rect = body8.getBoundingClientRect();
    for (let H of map2.values()) {
      H.card.classList.add("ab-hidden");
      let frame = H.frame;
      if (frame) {
        frame.style.transform = "";
        frame.style.left = -rect.left + "px";
        frame.style.top = -rect.top + "px";
        frame.style.width = R.documentElement.clientWidth + "px";
        frame.style.height = window.innerHeight + "px";
        frame.classList.remove("ab-frame-small");
        frame.classList.toggle("ab-frame-xem", H.khe === xem);
        Kt(H, $t(H));
      }
    }
    btnElement3.classList.toggle(
      "ab-co-bao",
      [...map2.values()].some((item) => item.khe !== xem && item.baoCuoi),
    );
    buildHidden4();
    return;
  }
  let clientWidth = Math.max(320, body8.clientWidth),
    clientHeight = Math.max(180, body8.clientHeight);
  for (let K of map2.values()) {
    K.card.classList.remove("ab-hidden");
    buildSel(K);
    let frame = K.frame;
    if (!frame) {
      continue;
    }
    let N = K.khe === L.xem;
    frame.style.transform = "";
    frame.style.left = "0px";
    frame.style.top = "0px";
    frame.style.width = clientWidth + "px";
    frame.style.height = clientHeight + "px";
    frame.classList.toggle("ab-frame-small", !N);
    frame.classList.toggle("ab-frame-xem", N);
    Kt(K, N ? "xem" : "nen");
  }
  buildCur();
  buildHidden4();
}
function buildGame3() {
  nen.dat(
    flag || [...map2.values()].filter((item) => item.st.man === "trong-game").length >= VALUE_4,
  );
  let inGame = flag && [...map2.values()].some((item) => item.st.man === "trong-game");
  if (keepScreenAwake && keepScreenAwake.inGame !== inGame) {
    keepScreenAwake.setInGame(inGame);
  }
}
function moMenu(A) {
  body5.classList.toggle("ab-hidden", !A);
  icElement.setAttribute("aria-expanded", A ? "true" : "false");
  if (A) {
    moMenuO(0);
  }
}
var body14 = h2("div", "ab-menu ab-menu-o ab-hidden", R.body);
body14.setAttribute("role", "menu");
function moMenuO(khe, rowMenuElement) {
  body14.textContent = "";
  body14.classList.toggle("ab-hidden", !khe);
  if (!khe || !map2.has(khe)) {
    return;
  }
  body5.classList.add("ab-hidden");
  let D = map2.get(khe),
    buildMi = (textContent, J, K = "") =>
      Y(body14, "ab-mi " + K, textContent, () => {
        moMenuO(0);
        J();
      });
  buildMi(D.luu.bat ? "Tắt ô" : "Bật ô", () => (D.luu.bat ? tatO(khe) : batO(khe)));
  buildMi("Cài đặt ô", () => {
    chon(khe);
    moDk(true);
  });
  buildMi(D.luu.taiKhoan || D.st.taiKhoan || maCuaO(khe) ? "Sửa tài khoản" : "Nhập tài khoản", () =>
    bmO.mo(khe),
  );
  buildMi("Quên ô này", () => quen(khe), "ab-mi-do");
  let rect = rowMenuElement.getBoundingClientRect();
  body14.style.left = Math.round(rect.right + 6) + "px";
  body14.style.top =
    Math.round(Math.min(rect.top, window.innerHeight - body14.offsetHeight - 8)) + "px";
}
R.addEventListener(
  "click",
  (event) => {
    let target = event.target;
    if (!body5.contains(target) && target !== icElement) {
      moMenu(false);
    }
    if (!body14.contains(target) && !target.closest(".ab-row-menu")) {
      moMenuO(0);
    }
  },
  true,
);
window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    moMenu(false);
    moMenuO(0);
  }
});
var timer = 0;
function buildHidden2() {
  body10.classList.add("ab-hidden");
  delete body10.dataset.khe;
}
function buildToastChu(A, gio, chu) {
  body10.textContent = "";
  body10.dataset.khe = String(A.khe);
  let body = h2("div", "ab-toast-chu", body10);
  h2("b", "", body, buildLogin2(A));
  body.append(" (ô " + A.khe + ") · ");
  h2("em", "", body, gio);
  h2("br", "", body);
  body.append(chu);
  Y(body10, "ab-btn ab-btn-main ab-sm", "Xem ô " + A.khe, () => chon(A.khe));
  Y(body10, "ab-toast-x", "✕", buildHidden2).setAttribute("aria-label", "Đóng");
  body10.classList.remove("ab-hidden");
  clearTimeout(timer);
  timer = setTimeout(buildHidden2, 10000);
}
var body15 = h2("section", "ab-dk ab-hidden", R.body);
body15.setAttribute("role", "dialog");
body15.setAttribute("aria-label", "Cài đặt ô");
var body16 = h2("div", "ab-dk-hop", body15);
var body17 = h2("div", "ab-dk-dau", body16);
var dkTieuDeElement = h2("h2", "ab-dk-tieu-de", body17, "Cài đặt ô");
var dkDemElement = h2("span", "ab-dk-dem", body17);
var btnElement5 = h2("button", "ab-btn ab-btn-main ab-dk-nut-them", body17, "Thêm tài khoản");
var btnElement6 = h2("button", "ab-btn ab-btn-main", body17, "Bật tất cả");
var btnElement7 = h2("button", "ab-btn", body17, "Tắt tất cả");
var btnElement8 = h2("button", "ab-btn ab-dk-nut-dong", body17, "Đóng");
btnElement8.title = "Đóng Cài đặt ô";
h2(
  "p",
  "ab-dk-goi-y",
  body16,
  'Bật ô: tự đăng nhập bằng mã ghi nhớ của ô (không lưu mật khẩu; ô chưa có tài khoản thì bấm "Thêm tài khoản" hoặc "Nhập tài khoản"), vào máy chủ đã chọn, kênh và nhân vật đã chọn, rồi làm các việc đã tick theo thứ tự. Nhiều ô bật một lúc thì vào lần lượt. Đổi kênh / nhân vật có hiệu lực ở lần bật sau.',
);
var body18 = h2("div", "ab-dk-ds", body16);
var map3 = new Map();
var text = "";
function moDk(A) {
  if (flag) {
    if (A) {
      quanLy();
    }
    return;
  }
  wt = A;
  text = "";
  buildDt();
  buildHidden4();
  buildCur();
}
btnElement8.addEventListener("click", () => moDk(false));
body15.addEventListener("click", (event) => {
  if (event.target === body15) {
    moDk(false);
  }
});
var na = () => [...map2.keys()].sort((left, right) => left - right).forEach(batO);
var ea = () => [...map2.keys()].forEach(tatO);
btnElement5.addEventListener("click", () => bmO.mo(0));
btnElement6.addEventListener("click", na);
btnElement7.addEventListener("click", ea);
btnElement.addEventListener("click", na);
btnElement2.addEventListener("click", ea);
var Ka = {
  cells: map2,
  luu: luu,
  batO: batO,
  tatO: tatO,
  vaoXem: vaoXem,
  quen: quen,
  ttO: ttO,
  maCuaO: maCuaO,
  khoMk: khoMk,
  moBieuMau: (khe) => bmO.mo(khe),
  lamMoi: () => {
    text = "";
    buildHidden4();
  },
  dt: () => flag,
};
function buildHidden3(A) {
  let record = map3.get(A.khe);
  if (!(!record || body15.classList.contains("ab-hidden"))) {
    buildDkTt(record, A, !!maCuaO(A.khe));
  }
}
function buildHidden4() {
  if (body15.classList.contains("ab-hidden")) {
    return;
  }
  let count = [...map2.values()].filter((item) => item.luu.bat).length;
  dkDemElement.textContent = count + "/" + map2.size + " ô đang bật (tối đa " + VALUE_62 + " ô)";
  dkTieuDeElement.textContent = flag ? "Quản lý tài khoản" : "Cài đặt ô " + L.xem;
  let C = [...map2.keys()].sort((left, right) => left - right).join() + (flag ? ":dt" : ":pc");
  if (C !== text) {
    text = C;
    body18.textContent = "";
    map3.clear();
    for (let key of [...map2.keys()].sort((left, right) => left - right)) {
      let dkDong = buildDkDong(Ka, map2.get(key), body18);
      dkDong.viec.open = !flag;
      map3.set(key, dkDong);
    }
    if (!map2.size) {
      h2(
        "p",
        "ab-dk-goi-y",
        body18,
        'Chưa có tài khoản nào. Bấm "Thêm tài khoản" để nhập tài khoản cho một ô.',
      );
    }
  }
  for (let [first, second] of map3) {
    second.node.classList.toggle("ab-dk-sel", first === L.xem);
  }
  for (let J of map2.values()) {
    buildHidden3(J);
  }
}
var bmO = buildBmO({
  cells: map2,
  ls: localStorage,
  dt: () => flag,
  maCuaO: maCuaO,
  apiGoc: apiGoc,
  xoaKhoaO: xoaKhoaO,
  quen: quen,
  moO: moO,
  xepHang: xepHang,
  khoMk: khoMk,
  xong: () => {
    luu();
    text = "";
    veLai();
  },
  moTrong: (khe) => {
    if (!khe) {
      them();
      return;
    }
    batO(khe);
    chon(khe);
  },
});
var _t = null;
function Oa() {
  if (L.chuong) {
    try {
      _t = _t || new AudioContext();
      let currentTime = _t.currentTime;
      for (let [key, entry] of [880, 660].entries()) {
        let oscillator = _t.createOscillator(),
          gain = _t.createGain();
        oscillator.frequency.value = entry;
        gain.gain.setValueAtTime(0.0001, currentTime + key * 0.18);
        gain.gain.exponentialRampToValueAtTime(0.25, currentTime + key * 0.18 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, currentTime + key * 0.18 + 0.16);
        oscillator.connect(gain).connect(_t.destination);
        oscillator.start(currentTime + key * 0.18);
        oscillator.stop(currentTime + key * 0.18 + 0.17);
      }
    } catch {}
  }
}
function buildAlarmItem(A, data) {
  let chu = buildDanh(data);
  if (!chu) {
    return;
  }
  let body = h2("li", "ab-alarm-item", null);
  body.dataset.loai = String(data.loai);
  h2("span", "ab-alarm-ic", body);
  let date = new Date();
  for (
    h2(
      "span",
      "ab-alarm-time",
      body,
      String(date.getHours()).padStart(2, "0") + ":" + String(date.getMinutes()).padStart(2, "0"),
    ),
      h2(
        "span",
        "ab-alarm-cell",
        body,
        (A.st.ten || A.luu.ten || "Ô\x20" + A.khe) + (" (ô " + A.khe + ")"),
      ),
      h2("span", "ab-alarm-text", body, chu),
      body.setAttribute("role", "button"),
      body.tabIndex = 0,
      body.dataset.khe = String(A.khe),
      body.addEventListener("click", () => chon(A.khe)),
      alarmListElement.insertBefore(body, alarmListElement.firstChild);
    alarmListElement.children.length > 50;
  ) {
    alarmListElement.lastChild.remove();
  }
  A.baoDen = Date.now() + 10000;
  A.baoCuoi = {
    loai: data.loai,
    gio:
      String(date.getHours()).padStart(2, "0") + ":" + String(date.getMinutes()).padStart(2, "0"),
    chu: chu,
  };
  if (!flag && A.khe !== L.xem) {
    buildToastChu(A, A.baoCuoi.gio, chu);
  }
  Oa();
  veLai();
  setTimeout(veLai, 10050);
}
window.addEventListener("message", (event) => {
  let C = [...map2.values()]
      .filter((item) => item.frame)
      .map((cell) => ({ win: () => cell.frame.contentWindow, cell: cell })),
    D = ke(event, location.origin, C);
  if (!D) {
    return;
  }
  D.nguon = event.origin;
  let data = event.data;
  if (data.lenh === "san-sang") {
    Kt(D, $t(D));
  } else {
    if (data.lenh === "trang-thai") {
      let json = JSON.stringify([D.st.ten, D.st.taiKhoan, D.st.mayChu]);
      if (data.man !== D.st.man) {
        D.manLuc = Date.now();
      }
      D.st = data;
      if (
        D.baoCuoi &&
        D.baoCuoi.loai === "mat-ket-noi" &&
        data.man === "trong-game" &&
        buildDa(data.ketNoi, data.lyDo) === "mo"
      ) {
        D.baoCuoi = null;
        D.baoDen = 0;
      }
      if (data.maHet) {
        qe(D);
      }
      if (data.che && data.che !== $t(D)) {
        Kt(D, $t(D));
      }
      let H =
        json !== JSON.stringify([data.ten, data.taiKhoan, data.mayChu]) &&
        data.man === "trong-game";
      for (let [first, second] of [
        ["dsKenh", "dsKenh"],
        ["dsNv", "dsNv"],
      ]) {
        if (
          Array.isArray(data[first]) &&
          data[first].length &&
          JSON.stringify(data[first]) !== JSON.stringify(D.luu[second])
        ) {
          D.luu[second] = data[first];
          H = true;
        }
      }
      for (let M of ["taiKhoan", "mayChu", "ten"]) {
        if (data[M] && D.luu[M] !== data[M]) {
          D.luu[M] = data[M];
          H = true;
        }
      }
      if (H) {
        luu();
      }
      if (!flag) {
        zn(D);
      }
      buildGame3();
      buildHidden3(D);
    } else {
      if (data.lenh === "doi-tk") {
        D.luu.taiKhoan = "";
        D.luu.mayChu = 0;
        D.luu.ten = "";
        D.st = {};
        luu();
        veLai();
      } else {
        if (data.lenh === "bao-dong") {
          buildAlarmItem(D, data);
        } else {
          if (data.lenh === "doi-tc" && data.v && typeof data.v.moiChieu == "boolean") {
            let N = map3.get(D.khe);
            if (N && N.menu && N.menu.datTick) {
              N.menu.datTick("moiChieu", data.v.moiChieu);
            } else {
              D.luu.tc = y({
                tc: { ...D.luu.tc, v: { ...D.luu.tc.v, moiChieu: data.v.moiChieu } },
              }).tc;
              luu();
            }
          }
        }
      }
    }
  }
});
function buildLogin3() {
  let now = Date.now();
  for (let C of map2.values()) {
    buildHidden3(C);
    if (
      !C.frame ||
      !C.st.man ||
      (C.st.man === "web-login" && now - (C.manLuc || now) > 8000 && qe(C),
      C.luu.tuVaoLai === false)
    ) {
      continue;
    }
    let dangVao = C.vaoLai.dangVao,
      flag2 = !!C.vaoLai.het,
      login = buildLogin(
        C.vaoLai,
        buildDa(C.st.ketNoi, C.st.lyDo),
        C.st.man,
        now,
        navigator.onLine,
        C.luu.toiDaLan,
      );
    if (login) {
      C.frame.src = getSrc(C.khe, localStorage, true);
      C.manLuc = now;
    }
    if (login || dangVao !== C.vaoLai.dangVao || flag2 !== !!C.vaoLai.het) {
      if (!flag) {
        zn(C);
      }
    }
  }
}
setInterval(buildLogin3, 2000);
window.addEventListener("online", () => {
  for (let A of map2.values()) {
    Le(A.vaoLai, buildDa(A.st.ketNoi, A.st.lyDo));
  }
  buildLogin3();
});
function oa(event) {
  if (event.altKey && !event.ctrlKey && !event.metaKey && /^Digit[1-9]$/.test(event.code)) {
    let keys = [...map2.keys()].sort((left, right) => left - right),
      D = Number(event.code.slice(5));
    if (map2.has(D) || keys[D - 1]) {
      event.preventDefault();
      event.stopPropagation();
      chon(map2.has(D) ? D : keys[D - 1]);
    }
  }
}
window.addEventListener("keydown", oa, true);
body3.addEventListener("click", () => bmO.mo(0));
icElement.addEventListener("click", () => moMenu(body5.classList.contains("ab-hidden")));
miElement2.addEventListener("click", () => {
  nen.tat(!nen.tatHieuUng);
  veLai();
});
miElement.addEventListener("click", () => {
  L.chuong = !L.chuong;
  luu();
  veLai();
});
var event = null;
window.addEventListener("beforeinstallprompt", (event2) => {
  event2.preventDefault();
  event = event2;
  miElement3.classList.remove("ab-hidden");
});
miElement3.addEventListener("click", async () => {
  if (event) {
    event.prompt();
    event = null;
    miElement3.classList.add("ab-hidden");
  }
});
if (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) {
  hintElement.classList.add("ab-hidden");
}
buildDt();
if (ln) {
  ln.addEventListener("change", () => {
    text = "";
    buildDt();
    veLai();
  });
}
export {
  L,
  batO,
  bmO,
  body8,
  chon,
  flag,
  hang,
  khoMk,
  localStorage,
  map2,
  moDk,
  moMenu,
  moMenuO,
  moO,
  nen,
  quanLy,
  quen,
  tatO,
  them,
  thuLai,
  vaoXem,
  veLai,
  wt,
  xem,
};
