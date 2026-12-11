import "./4-build-stage3d.js";
import { b as c } from "../../core/session-guard.js";
import {
  b as d,
  c as e,
  e as AbsView,
  f as PanelView,
  g as PanelView2,
  h as PanelView3,
  j as RecoverView,
  k,
} from "../character-select.js";
import { d as LauncherView, e as buildDoiTk } from "../launcher-download.js";
import {
  a as PortalLoginView,
  b as p,
  c as r,
  d as s,
  e as getTextContent,
  f as u,
  g as PortalServersView,
  h as LABELS4,
  k as x,
  l as y,
  m as A,
  n as B,
  o as C,
} from "../portal-login-panel.js";
import { a as D, b as E, f as getButton, g as buildAlertOk } from "../../ui-kit/login-buttons.js";
import {
  a as VALUE_1000,
  b as VALUE_580,
  c as url,
  d as w,
  e as h,
  f as VALUE_302,
  g as VALUE_1500,
  h as a1,
  p as a2,
  w as a3,
} from "../character-creation.js";
import { a as a5 } from "../../ui-kit/art-cache.js";
import {
  a as VLCM_LAST_PLAY,
  b as a7,
  c as a8,
  d as a9,
  e as aa,
  f as VLCM_PORTAL_SESSION,
  g as ac,
  h as ad,
  i as af,
  j as ag,
} from "../../core/saved-login.js";
import { b as ah, c as aj, d as ak, e as al, f as am } from "../../core/api-client.js";
import { c as error2, d as ap } from "../../core/browser-support.js";
import { a as au } from "../../core/event-bus.js";
import {
  A as getHref,
  d as khe,
  g as ay,
  h as az,
  j as aA,
  l as aB,
  n as VLCM_O_CHON,
  o as id,
  q as aE,
  r as aF,
  s as aG,
  t as buildStore,
  u as aI,
} from "../../core/environment.js";
import {
  $t,
  Cs,
  HiddenView,
  Ht,
  Notice18View,
  Ss,
  Vt,
  Xt,
  bs,
  buildFig,
  ht,
  ks,
} from "./1-vertex-shader.js";
import {
  DANG_VAO_MAY_CHU,
  FF0000,
  Js,
  THU_LAI,
  VALUE_2800,
  VALUE_3000,
  VALUE_380,
  VALUE_4,
  VALUE_40,
  VALUE_500,
  VALUE_8000,
  VE_TRANG_CHON_MAY_CHU,
  VLCM_GAME_ADDR,
  VLCM_LAST_ACCOUNT,
  VLCM_LAST_GAME_SERVER,
  VLCM_LAST_PARTY,
  VLCM_LAST_SERVER,
  VLCM_O_CONG,
  VLCM_REMEMBER,
  VLCM_SAVED_LOGIN,
  VLCM_TICKET_USED,
  Zs,
  an,
  buildRot,
  buildStage3d,
  di,
  error,
  ii,
  nhac,
  oe,
  oi,
  wi,
  yi,
} from "./4-build-stage3d.js";
function getTenMay(server) {
  return !server || !server.name
    ? ""
    : server.label
      ? server.label + "\x20" + server.name
      : String(server.name);
}
function wt(channels, servers, aL = 0) {
  if (!Array.isArray(servers) || servers.length < 2) {
    return channels.map((channel) => ({ ...channel, channel: channel.id }));
  }
  let servers2 = servers.slice().sort((left, right) => (right.id === aL) - (left.id === aL)),
    list = [];
  for (let server of servers2) {
    for (let channel of channels) {
      list.push({
        ...channel,
        name: server.name + " - " + channel.name,
        channel: channel.id,
        server: server.id,
      });
    }
  }
  return list;
}
var yt = { x: 0, stopped: false };
var BgView = class {
  constructor(node) {
    this.node = D("div", "lg-bg", node);
    this.node.style.backgroundImage = 'url("' + a1 + "\x22)";
    this.band = D("div", "lg-bg-band", this.node);
    this.band.style.backgroundImage = 'url("' + url + "\x22)";
    this.band.style.height = h + "px";
    this.band.style.marginTop = -h / 2 + "px";
    this.frame = 0;
    this.startAt = 0;
    this.x0 = w - (typeof window < "u" ? window.innerWidth || VALUE_1000 : VALUE_1000);
    this.setX(this.x0);
  }
  setX(aJ) {
    let x = ((Math.floor(aJ) % w) + w) % w;
    if (x !== yt.x || !this.band.style.backgroundPositionX) {
      yt.x = x;
      this.band.style.backgroundPositionX = x + "px";
    }
  }
  start() {
    if (this.frame || typeof requestAnimationFrame != "function") {
      return;
    }
    yt.stopped = false;
    let aJ = (aK) => {
      if (!this.startAt) {
        this.startAt = aK + VALUE_1500;
      }
      if (aK > this.startAt) {
        this.setX(this.x0 + ((aK - this.startAt) * VALUE_302) / 1000);
      }
      this.frame = requestAnimationFrame(aJ);
    };
    this.frame = requestAnimationFrame(aJ);
  }
  stop() {
    if (this.frame) {
      cancelAnimationFrame(this.frame);
      this.frame = 0;
    }
    yt.stopped = true;
  }
};
function buildScreen(element, aK = {}) {
  let api = aK.api || al,
    gameApi = aK.gameApi || ak,
    portal = null,
    portal2 = "",
    local =
      aK.storage !== undefined ? aK.storage : typeof localStorage < "u" ? ay(localStorage) : null,
    aQ = khe ? aF(local) : null,
    kenh = aQ ? aQ.kenh : 0,
    dau = aB(),
    aT = dau,
    id2 = aQ ? aQ.nv : 0,
    nvTen = aQ && !id2 ? aQ.nvTen : "",
    text = "",
    want = 0,
    vuaChoi = 0,
    aZ = 0,
    channels = [],
    record = { want: 0, dau: false };
  function b2() {
    aQ = aF(local);
    kenh = aQ.kenh;
    id2 = aQ.nv;
    nvTen = id2 ? "" : aQ.nvTen;
  }
  let node = D("div", "lg-screen hidden", element),
    bgView = new BgView(node),
    node2 = D("div", "lg-stage", node),
    node3 = D("div", "lg-portal hidden", node),
    element2 = D("div", "lg-portal-box", node3),
    node4 = D("div", "lg-cho hidden", node),
    choTextElement = D("div", "lg-cho-text", node4);
  choTextElement.textContent = DANG_VAO_MAY_CHU;
  choTextElement.setAttribute("role", "status");
  let node5 = D("div", "lg-cho-btns hidden", node4),
    button = getButton(THU_LAI, a2, node5, () => {}),
    button2 = getButton(VE_TRANG_CHON_MAY_CHU, a2, node5, () => {});
  button.classList.add("lg-cho-btn");
  button2.classList.add("lg-cho-btn");
  let root = D("div", "lg-alerts", node),
    hiddenView = new HiddenView(node, "lg-brand-portal"),
    hiddenView2 = new HiddenView(node2, "lg-brand-stage"),
    notice18View = new Notice18View(node, "lg-notice-corner"),
    launcherView = new LauncherView(node, window, { asset: getHref }),
    bj = false,
    text2 = "",
    vlcmLoginStage = null;
  function buildTouch() {
    let innerWidth = typeof window < "u" ? window.innerWidth : VALUE_1000,
      innerHeight = typeof window < "u" ? window.innerHeight : VALUE_580,
      cM =
        typeof document < "u" &&
        document.documentElement &&
        document.documentElement.classList.contains("vl-touch"),
      rot = cM ? buildRot(element, window) : null,
      cO = rot ? wi(rot) : Math.min(1, innerWidth / VALUE_1000, innerHeight / VALUE_580);
    node2.style.transform = cO < 1 ? "scale(" + cO + ")" : "";
    node2.style.top = rot && rot.h > 0 ? Math.round(rot.top + rot.h / 2) + "px" : "";
    let cP = Math.min(cM ? 1.5 : 1, (innerWidth - 12) / VALUE_380, (innerHeight - 12) / VALUE_500);
    element2.style.transform = Math.abs(cP - 1) > 0.01 ? "scale(" + Math.max(0.5, cP) + ")" : "";
    buildTouch2();
  }
  function bp(element) {
    if (!element || typeof element.getBoundingClientRect != "function") {
      return null;
    }
    let rect = element.getBoundingClientRect();
    return rect && rect.width > 0 && rect.height > 0
      ? {
          left: rect.left,
          top: rect.top,
          right: rect.left + rect.width,
          bottom: rect.top + rect.height,
        }
      : null;
  }
  function bq() {
    let list = [];
    buildFig(node, notice18View.node, bp, list);
    return list;
  }
  function br() {
    let plateBoxs = [];
    buildFig(node, [notice18View.node, launcherView.node], bp, plateBoxs);
    let plateBox = vlcmLoginStage && vlcmLoginStage.plateBox;
    if (plateBox) {
      plateBoxs.push(plateBox);
    }
    let cM =
      typeof document < "u" && typeof document.querySelector == "function"
        ? bp(document.querySelector(".audio-btn"))
        : null;
    if (cM) {
      plateBoxs.push(cM);
    }
    return plateBoxs;
  }
  function buildTouch2() {
    let cK =
        typeof window < "u"
          ? { w: window.innerWidth, h: window.innerHeight }
          : { w: VALUE_1000, h: VALUE_580 },
      visualViewport = typeof window < "u" ? window.visualViewport : null;
    if (
      visualViewport &&
      visualViewport.height > 0 &&
      typeof document < "u" &&
      document.documentElement.classList.contains("vl-touch") &&
      !document.documentElement.classList.contains("vl-rot")
    ) {
      cK.h = Math.min(cK.h, (visualViewport.offsetTop || 0) + visualViewport.height);
    }
    let cM = text2 === "portal";
    if (cM) {
      let top = bp(element2) || {
          left: cK.w / 2 - VALUE_380 / 2,
          right: cK.w / 2 + VALUE_380 / 2,
          top: cK.h * 0.25,
          bottom: cK.h * 0.75,
        },
        cP = bs(cK, top);
      hiddenView.place(cP.x, cP.y, cP.w);
    }
    hiddenView.show(cM);
    if (text2 === "lobby" || text2 === "account") {
      let cQ = ks(text2);
      hiddenView2.place(cQ.x, cQ.y, cQ.w);
    }
    hiddenView2.show(text2 === "lobby" || text2 === "account");
    launcherView.update(cM, cK, br(), document.documentElement.classList.contains("vl-touch"));
    let flag = bj;
    if (flag) {
      let cR = bq(),
        noticeRect =
          vlcmLoginStage && vlcmLoginStage.noticeShown ? vlcmLoginStage.noticeRect : null;
      flag = !(
        noticeRect &&
        !cR.some(
          (item) =>
            item.left < noticeRect.right &&
            item.right > noticeRect.left &&
            item.top < noticeRect.bottom &&
            item.bottom > noticeRect.top,
        )
      );
      if (flag) {
        let cT = Ss(cK, cR);
        notice18View.place(cT.x, cT.y, cT.w);
      }
    }
    notice18View.show(flag);
  }
  let frameRequest = 0;
  function bw() {
    buildTouch2();
    if (!frameRequest && typeof requestAnimationFrame == "function") {
      frameRequest = requestAnimationFrame(() => {
        frameRequest = 0;
        buildTouch2();
      });
    }
  }
  function bx(cK) {
    text2 = cK;
    bw();
  }
  if (typeof window < "u") {
    window.addEventListener("resize", buildTouch);
    if (window.visualViewport && typeof window.visualViewport.addEventListener == "function") {
      window.visualViewport.addEventListener("resize", buildTouch);
    }
  }
  buildTouch();
  let record2 = {
    token: "",
    channel: null,
    roles: [],
    panel: null,
    recover: null,
    busy: false,
    entered: false,
    roleDelete: false,
    account: "",
    session: "",
    accountName: "",
    server: null,
    wallet: null,
    walletShown: false,
    phoneOK: true,
    phoneWhy: "",
    playAfk: 0,
  };
  function buildLoginOpen(cK) {
    node3.classList.toggle("hidden", !cK);
    if (cK) {
      bx("portal");
    }
    node2.classList.toggle("hidden", cK);
    if (typeof document < "u" && document.documentElement && document.documentElement.classList) {
      document.documentElement.classList.toggle("vl-login-open", cK);
    }
  }
  function bA(cK, cL) {
    try {
      if (local) {
        local.setItem(cK, String(cL));
      }
    } catch (error) {
      a5.warn("login", "không ghi nhớ được " + cK + ":", error);
    }
  }
  function bB(cK) {
    try {
      return (local && local.getItem(cK)) || "";
    } catch {
      return "";
    }
  }
  function bC(vlcmSavedLogin) {
    try {
      if (local && typeof local.removeItem == "function") {
        local.removeItem(vlcmSavedLogin);
      } else {
        if (local) {
          local.setItem(vlcmSavedLogin, "");
        }
      }
    } catch (error) {
      a5.warn("login", "không xoá được " + vlcmSavedLogin + ":", error);
    }
  }
  function bD() {
    let parsed = null;
    try {
      parsed = JSON.parse(bB(VLCM_SAVED_LOGIN) || "null");
    } catch {
      parsed = null;
    }
    let now = aK.now ? aK.now() : Date.now();
    return !parsed ||
      typeof parsed.account != "string" ||
      parsed.account === "" ||
      typeof parsed.token != "string" ||
      !/^[0-9a-f]{64}$/.test(parsed.token) ||
      (typeof parsed.expires == "number" && parsed.expires * 1000 <= now)
      ? null
      : parsed;
  }
  function bE(cK) {
    let cL = bD();
    bC(VLCM_SAVED_LOGIN);
    if (cK && cL && portal) {
      portal.forget(cL.token);
    }
  }
  function bF(cK) {
    if (cK) {
      bA(VLCM_REMEMBER, "1");
      return;
    }
    bC(VLCM_REMEMBER);
    bC(VLCM_LAST_ACCOUNT);
    bE(true);
  }
  function bG(account, password) {
    try {
      let passwordCredential = typeof window < "u" ? window.PasswordCredential : undefined,
        credentials = typeof navigator < "u" ? navigator.credentials : undefined;
      if (
        typeof passwordCredential == "function" &&
        credentials &&
        typeof credentials.store == "function"
      ) {
        credentials
          .store(new passwordCredential({ id: account, password: password, name: account }))
          .catch(() => {});
      }
    } catch {}
  }
  function bH(error, cL = {}) {
    bN();
    return buildAlertOk(root, { lines: Array.isArray(error) ? error : [error], ...cL });
  }
  function bI(cK) {
    bN();
    if (record2.recover) {
      record2.recover.destroy();
      record2.recover = null;
    }
    if (record2.panel) {
      record2.panel.destroy();
    }
    record2.panel = cK();
    bw();
    return record2.panel;
  }
  async function bJ(cK) {
    if (record2.busy) {
      return null;
    }
    record2.busy = true;
    try {
      return await cK();
    } finally {
      record2.busy = false;
    }
  }
  let timer = 0,
    bL = null;
  function bM() {
    node4.classList.remove("hidden");
    node5.classList.add("hidden");
    clearTimeout(timer);
    timer = setTimeout(
      () => node5.classList.remove("hidden"),
      aK.choNutMs !== undefined ? aK.choNutMs : VALUE_8000,
    );
  }
  function bN() {
    clearTimeout(timer);
    timer = 0;
    bL = null;
    node4.classList.add("hidden");
    node5.classList.add("hidden");
  }
  button.addEventListener("click", () => {
    if (bL) {
      bM();
      bL();
    }
  });
  button2.addEventListener("click", () => {
    bN();
    ck(LABELS4.none);
  });
  function bO(cK) {
    return new Promise((resolve) => {
      let cM = 0,
        cN = () => {
          let cO = ++cM;
          Promise.resolve(cK()).then((result) => {
            if (cO === cM || !(result && result.network)) {
              bL = null;
              resolve(result);
            }
          });
        };
      bL = cN;
      cN();
    });
  }
  function bP(step) {
    if (vlcmLoginStage) {
      vlcmLoginStage.setStep(step);
    }
  }
  async function bQ() {
    bN();
    if (!aK.boot) {
      return;
    }
    let flag = !!(vlcmLoginStage && vlcmLoginStage.mode === "3d"),
      cL = flag && !portal2 ? (aK.bootMinMs !== undefined ? aK.bootMinMs : VALUE_2800) : 0;
    try {
      await aK.boot(flag, cL);
    } catch (error) {
      a5.warn("login", "màn hình tải hỏng:", error);
    }
  }
  function bR(error, accountName) {
    buildLoginOpen(true);
    bP("login");
    let remember = bB(VLCM_REMEMBER) === "1",
      cN = remember ? bD() : null,
      account = {
        account: accountName || (remember ? bB(VLCM_LAST_ACCOUNT) : ""),
        remember: remember,
        savedAccount: cN ? cN.account : "",
      },
      cP = bI(
        () =>
          new PortalLoginView(
            element2,
            account,
            (account, password, cS) => bS(account, password, cS, cP),
            bF,
          ),
      );
    if (error) {
      cP.setError(error);
    }
    cP.focus();
  }
  async function bS(account, password, cM, cN) {
    let cO = cM && cM.saved ? bD() : null;
    if (cM && cM.saved && !cO) {
      bC(VLCM_SAVED_LOGIN);
      cN.forgetSaved();
      cN.setError("Vui lòng nhập mật khẩu");
      cN.focus();
      return;
    }
    let flag = !!(cM && cM.remember);
    cN.setBusy(true);
    let cQ = await bJ(() =>
      cO ? portal.loginSaved(account, cO.token) : portal.login(account, password, flag),
    );
    cN.setBusy(false);
    if (!(!cQ || record2.panel !== cN)) {
      if (!cQ.ok) {
        if (cO && cQ.forget) {
          bC(VLCM_SAVED_LOGIN);
          cN.forgetSaved();
        }
        cN.setError(cQ.error || "Đăng nhập thất bại, vui lòng thử lại sau.");
        if (cQ.httpStatus !== 429) {
          cN.clearPassword();
        }
        cN.focus();
        return;
      }
      if (flag) {
        bA(VLCM_REMEMBER, "1");
        bA(VLCM_LAST_ACCOUNT, account);
        let remember = cQ.remember;
        if (
          !cO &&
          remember &&
          typeof remember.token == "string" &&
          /^[0-9a-f]{64}$/.test(remember.token)
        ) {
          let cS = bD();
          bA(
            VLCM_SAVED_LOGIN,
            JSON.stringify({
              account: account,
              token: remember.token,
              expires: Number(remember.expires) || 0,
            }),
          );
          if (cS && cS.token !== remember.token && portal) {
            portal.forget(cS.token);
          }
        }
        if (!cO) {
          bG(account, password);
        }
      } else {
        bC(VLCM_REMEMBER);
        bC(VLCM_LAST_ACCOUNT);
        bE(true);
      }
      record2.session = cQ.session;
      record2.accountName = (cQ.account && cQ.account.name) || account;
      record2.wallet = null;
      a5.info("login", "đã đăng nhập ở máy API");
      portal.wallet(record2.session).then((result) => {
        if (result && result.ok && result.enabled && result.wallet) {
          record2.wallet = result.wallet;
        }
      });
      onRefresh();
    }
  }
  function bT(error) {
    record2.session = "";
    bR(error || "Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.", record2.accountName);
  }
  async function onRefresh() {
    let cK = await bJ(() => portal.servers(record2.session));
    if (!cK) {
      return;
    }
    if (!cK.ok) {
      if (cK.httpStatus === 401) {
        bT(cK.error);
      } else {
        bH(cK.error || "Không lấy được danh sách máy chủ, hãy thử lại", { color: FF0000 });
      }
      return;
    }
    if (record2.accountName) {
      au.emit("login:tk", { account: record2.accountName });
    }
    let servers = Array.isArray(cK.servers) ? cK.servers : [],
      last = cK.last || Number(bB(VLCM_LAST_GAME_SERVER)) || 0;
    buildLoginOpen(true);
    let cN = bI(
      () =>
        new PortalServersView(
          element2,
          { servers: servers, last: last, notice: cK.notice || "", account: record2.accountName },
          {
            onEnter: onEnter,
            onSelect: (selected) => vlcmLoginStage && vlcmLoginStage.select(selected.id),
            onRefresh: onRefresh,
            onLogout: () =>
              buildDoiTk(() => {
                portal.logout(record2.session);
                bC(VLCM_SAVED_LOGIN);
                record2.session = "";
                bR("");
              }),
          },
        ),
    );
    if (vlcmLoginStage) {
      vlcmLoginStage.setServers(
        s(servers, last).map((picked) => {
          let cP = r(picked),
            role = picked.roles && picked.roles[0];
          return {
            id: picked.id,
            name: getTextContent(picked),
            status: cP.text,
            color: cP.color,
            sub: u(picked),
            party: role ? a3(role.party).key : "",
          };
        }),
        cN.selected ? cN.selected.sv.id : 0,
      );
      vlcmLoginStage.setStep("servers");
    }
    cN.focus();
  }
  async function onEnter(picked) {
    if (r(picked).soon) {
      bH(p(picked));
      return;
    }
    let res = await bJ(async () => {
      let cM = await portal.ticket(record2.session, picked.id);
      if (!cM.ok) {
        return { step: "ticket", ...cM };
      }
      let game = gameApi(cM.server.http),
        cO = await game.loginTicket(cM.ticket);
      return { step: "game", game: game, server: cM.server, ...cO };
    });
    if (res) {
      if (!res.ok) {
        if (res.step === "ticket" && res.httpStatus === 401) {
          bT(res.error);
          return;
        }
        bH(res.error || "Không thể vào, hãy refresh hoặc đăng nhập lại", {
          color: FF0000,
          onClose: res.step === "ticket" ? onRefresh : undefined,
        });
        return;
      }
      api = res.game;
      aG.game = res.server.http;
      aG.ws = res.server.ws;
      record2.server = { id: res.server.id, name: res.server.name };
      aG.tenMay = getTenMay(res.server);
      record2.token = res.token;
      record2.account = res.account || "";
      bA(VLCM_LAST_GAME_SERVER, res.server.id);
      a5.info(
        "login",
        "vào máy chủ " + res.server.id + ":\x20" + (res.channels || []).length + " kênh",
      );
      au.emit("login:account", { account: res.account, debug: res.debug === true });
      cq();
      buildLoginOpen(false);
      bI(() => null);
      bx("");
      bP("loading");
      await bQ();
      buildKenh(res, []);
    }
  }
  function bW(error) {
    if (record2.entered) {
      return;
    }
    let item = "";
    try {
      item = (local && local.getItem(VLCM_LAST_ACCOUNT)) || "";
    } catch {
      item = "";
    }
    bP("lobby");
    bx("account");
    let cM = bI(() => new AbsView(node2, item, (cN) => emitLoginAccount(cN, cM)));
    if (error) {
      cM.setError(error);
    }
    cM.focus();
  }
  async function emitLoginAccount(cK, cL) {
    cL.setBusy(true);
    let res = await bJ(() => api.login(cK));
    cL.setBusy(false);
    if (!res) {
      return;
    }
    if (!res.ok) {
      cL.setError(res.error || "Đăng nhập thất bại, hãy thử lại");
      return;
    }
    try {
      if (local) {
        local.setItem(VLCM_LAST_ACCOUNT, cK);
      }
    } catch (error) {
      a5.warn("login", "không ghi nhớ được tên tài khoản:", error);
    }
    record2.token = res.token;
    record2.account = res.account || "";
    let servers = Array.isArray(res.servers) ? res.servers : [];
    a5.info(
      "login",
      "đăng nhập: " +
        res.account +
        ",\x20" +
        res.channels.length +
        " kênh, " +
        servers.length +
        " máy chủ gốc",
    );
    au.emit("login:account", { account: res.account, debug: res.debug === true });
    cq();
    buildKenh(res, servers);
  }
  function bY() {
    try {
      return (local && Number(local.getItem(VLCM_LAST_SERVER))) || 0;
    } catch {
      return 0;
    }
  }
  let record3 = null;
  function buildKenh(res, servers, cM = false) {
    record3 = { res: res, servers: servers };
    au.emit("login:man", { man: "chon-kenh" });
    let cN = record3,
      cO = cM ? null : oi("ChannelPanel", 6000);
    if (cO) {
      cO.then(() => record3 === cN && buildKenh(res, servers, true));
      return;
    }
    record2.phoneOK = res.phoneOK !== false;
    record2.phoneWhy = typeof res.phoneWhy == "string" ? res.phoneWhy : "";
    let cP = wt(res.channels || [], servers, bY());
    if (cP.length === 0) {
      bH("Không thể vào, hãy refresh hoặc đăng nhập lại", { color: FF0000 });
      return;
    }
    let error = "";
    if (khe) {
      oe.dsKenh = cP.map((channel) =>
        Zs(channel, channel.channel !== undefined ? channel.channel : channel.id),
      );
      let dau2 = dau;
      dau = false;
      let want2 = kenh;
      kenh = 0;
      if (want2 > 0 || dau2) {
        let cU = yi(
          cP,
          want2,
          want,
          want2 > 0 ? !!(aQ && aQ.kenhKhac) : true,
          record2.phoneOK,
          text,
          channels,
          record2.phoneWhy,
        );
        text = "";
        oe.nhac = cU.nhac;
        if (cU.row) {
          record = { want: want2, dau: dau2 };
          c1(cU.row, true);
          return;
        }
        error = cU.nhac;
      }
    }
    if (cP.length === 1 && Js) {
      c1(cP[0]);
      return;
    }
    bP(portal2 ? "channels" : "lobby");
    bx("lobby");
    let cR = bI(
      () =>
        new (ii("ChannelPanel", PanelView))(node2, cP, c1, {
          phoneOK: record2.phoneOK,
          onBlocked: (cV) => bH(e(cV.name, record2.phoneWhy), { color: FF0000 }),
          tenMay: aG.tenMay,
          taiKhoan: record2.account,
          vuaChoi: vuaChoi,
        }),
    );
    if (error) {
      bH(error, { color: FF0000 });
    }
    if ((portal || portal2) && cR.setBack) {
      cR.setBack(() => (portal2 ? ck("", false) : onRefresh()));
    } else {
      if (portal || portal2) {
        let button = getButton("Đổi máy chủ", a2, cR.node, () =>
          portal2 ? ck("", false) : onRefresh(),
        );
        button.classList.add("lg-abs");
        E(button, 662, 476);
      }
    }
  }
  async function c1(row, cL = false) {
    let channel = row.channel !== undefined ? row.channel : row.id,
      res = await bJ(() =>
        row.server
          ? api.selectChannel(record2.token, channel, row.server)
          : api.selectChannel(record2.token, channel),
      );
    if (res) {
      if (!res.ok) {
        if (khe && cL === true && !ah(res) && record3) {
          channels.push(channel);
          text =
            String(res.error || "").replace(/, hãy chọn kênh khác$/, "") ||
            String(row.name || "Kênh") + " không vào được";
          kenh = record.want;
          dau = record.dau;
          buildKenh(record3.res, record3.servers, true);
          return;
        }
        bH(res.error || "Không thể vào, hãy refresh hoặc đăng nhập lại", { color: FF0000 });
        return;
      }
      if (row.server) {
        try {
          if (local) {
            local.setItem(VLCM_LAST_SERVER, String(row.server));
          }
        } catch (error) {
          a5.warn("login", "không ghi nhớ được máy chủ đã chọn:", error);
        }
      }
      record2.channel = res.channel;
      if (flag && res.channel) {
        Cs(res.channel.id);
      }
      if (portal2 && res.channel) {
        aa(res.channel.id);
      }
      buildNv(res.roles || [], res);
    }
  }
  function c2(error, cL = {}) {
    return k.hoi ? k.hoi(error, cL) : bH(error, cL);
  }
  function c3() {
    if (record3 && (wt(record3.res.channels || [], record3.servers, bY()).length > 1 || !Js)) {
      if (record2.panel) {
        record2.panel.destroy();
      }
      buildKenh(record3.res, record3.servers);
    } else {
      if (portal2) {
        ck("", false);
      } else {
        if (portal) {
          onRefresh();
        }
      }
    }
  }
  async function buildNv(roles, res) {
    if (res) {
      record2.roleDelete = res.roleDelete === true;
    }
    record2.roles = roles.slice(0, VALUE_4);
    let nhac2 = "";
    if (khe) {
      oe.dsNv = record2.roles.map((role) => ({
        id: role.id,
        ten: String(role.name || ""),
        cap: role.level | 0,
      }));
      let cO = aT;
      aT = false;
      let role = nvTen && record2.roles.find((role) => String(role.name || "") === nvTen);
      nvTen = "";
      if (role && id2 <= 0) {
        id2 = role.id;
      }
      if (id2 <= 0 && cO && record2.roles.length > 0) {
        onEnter2(record2.roles.find((role) => aZ > 0 && role.id === aZ) || record2.roles[0]);
        return;
      }
      if (id2 > 0) {
        let role = record2.roles.find((role) => role.id === id2);
        id2 = 0;
        if (role) {
          onEnter2(role);
          return;
        }
        nhac2 = "Nhân vật đã chọn cho ô không còn ở máy chủ này, hãy chọn nhân vật khác";
        oe.nhac = nhac2;
      }
    }
    if (khe && record2.roles.length === 0) {
      oe.nhac = nhac;
    }
    au.emit("login:man", { man: "chon-nv" });
    if (record2.roles.length === 0) {
      c6(false);
      return;
    }
    let cN = k.lay("chon", PanelView2);
    if (cN instanceof Promise) {
      cN = await cN;
    }
    bI(
      () =>
        new cN(node2, record2.roles, {
          now: aK.now,
          onBack: c3,
          onEnter: onEnter2,
          onCreate: () => c6(true),
          onDelete: onDelete,
          onRecover: onRecover,
        }),
    ).focus();
    if (nhac2) {
      c2(nhac2, { color: FF0000 });
    }
  }
  async function onClose() {
    let res = await bJ(() => api.roleList(record2.token));
    if (res && res.ok) {
      buildNv(res.roles || [], res);
    } else {
      if (res) {
        c2(res.error || "Kết nối thất bại, hãy thử lại", { color: FF0000 });
      }
    }
  }
  async function c6(canReturn) {
    let cL = k.lay("tao", PanelView3);
    if (cL instanceof Promise) {
      cL = await cL;
    }
    let cM = bI(
      () =>
        new cL(node2, {
          canReturn: canReturn,
          onBack: () => buildNv(record2.roles),
          onLeave: c3,
          onAlert: (error) => c2(error, { color: FF0000 }),
          onRandomName: () => c7(cM),
          onCreate: (cN) => c8(cN),
        }),
    );
    c7(cM);
    return cM;
  }
  async function c7(cK) {
    let cL = await api.randomName(record2.token);
    if (cL.ok && record2.panel === cK) {
      cK.setName(cL.name);
    }
  }
  async function c8(cK) {
    let cL = await bJ(() => api.createRole(record2.token, cK.name, cK.party, cK.head));
    if (cL) {
      if (!cL.ok) {
        c2(cL.error || "Tạo nhân vật có thao tác không hợp lệ, hãy liên hệ nhóm vận hành", {
          color: FF0000,
        });
        return;
      }
      onEnter2(cL.role);
    }
  }
  function onDelete(role) {
    if (!record2.roleDelete) {
      c2(error, { color: FF0000 });
      return;
    }
    let cL = a3(role.party);
    c2(["Đồng ý xóa nhân vật không?", role.name, cL.name + "  cấp " + role.level], {
      color: FF0000,
      confirm: true,
      role: role,
      onClose: (cM) => {
        if (cM) {
          ca(role);
        }
      },
    });
  }
  async function ca(role) {
    let cL = await bJ(() => api.deleteRole(record2.token, role.id));
    if (cL) {
      if (cL.ok) {
        onClose();
      } else {
        c2(cL.error || "Xóa nhân vật thất bại", { color: FF0000, onClose: onClose });
      }
    }
  }
  async function onRecover() {
    if (record2.roles.length >= VALUE_4) {
      c2("Danh sách nhân vật đã đầy");
      return;
    }
    let cK = await bJ(() => api.deletedRoles(record2.token));
    if (!cK) {
      return;
    }
    if (!cK.ok) {
      c2(cK.error || "Không có nhân vật xóa trong 30 ngày");
      return;
    }
    if (record2.recover) {
      record2.recover.destroy();
    }
    let cL = k.lay("phucHoi", RecoverView);
    if (cL instanceof Promise) {
      cL = await cL;
    }
    record2.recover = new cL(node2, cK.roles || [], {
      onClose: () => {
        record2.recover.destroy();
        record2.recover = null;
      },
      onRestore: (role) =>
        c2("Xác định khôi phục nhân vật?", {
          confirm: true,
          onClose: (cN) => {
            if (cN) {
              cc(role);
            }
          },
        }),
    });
  }
  async function cc(role) {
    let cL = await bJ(() => api.restoreRole(record2.token, role.id));
    if (cL) {
      if (cL.ok) {
        c2("Khôi phục nhân vật thành công", { onClose: onClose });
      } else {
        c2(cL.error || "Khôi phục nhân vật thất bại", { onClose: onClose });
      }
    }
  }
  function onEnter2(role) {
    if (!record2.entered) {
      record2.entered = true;
      if (oe.nhac === nhac) {
        oe.nhac = "";
      }
      bA(VLCM_LAST_PARTY, a3(role.party).key);
      bj = false;
      bx("");
      bgView.stop();
      bI(() => null);
      a5.info(
        "login",
        "vào game: nhân vật " +
          role.id +
          " ở " +
          (record2.channel ? record2.channel.name : "kênh mặc định"),
      );
      if (vlcmLoginStage) {
        vlcmLoginStage.dispose();
        vlcmLoginStage = null;
        bgView.node.classList.remove("hidden");
      }
      if (flag) {
        Ht(cp(), {
          token: record2.token,
          server: record2.server ? record2.server.id : 0,
          account: record2.account,
          channel: record2.channel ? record2.channel.id : 0,
          roleId: role.id,
        });
      }
      if (portal2) {
        a9(local, {
          account: record2.account,
          server: record2.server ? record2.server.id : 0,
          channel: record2.channel ? record2.channel.id : 0,
          roleId: role.id,
          afk: record2.playAfk,
        });
        record2.playAfk = 0;
        cG();
        if (base) {
          c(cF);
        }
      }
      au.emit("ui:enter", {
        token: record2.token,
        roleId: role.id,
        channel: record2.channel,
        wsUrl: aG.ws || aG.game ? aI() : undefined,
      });
    }
  }
  au.on("scene:reveal", () => {
    if (record2.entered) {
      node.classList.add("hidden");
    }
  });
  au.on("bench:login", async (payload) => {
    if (!payload || !payload.account || record2.entered) {
      return;
    }
    let fail = typeof payload.fail == "function" ? payload.fail : () => {},
      cM = await api.login(payload.account);
    if (!cM.ok) {
      fail(cM.error || "đăng nhập thất bại");
      return;
    }
    record2.token = cM.token;
    au.emit("login:account", { account: cM.account, debug: cM.debug === true });
    let cN = wt(cM.channels || [], Array.isArray(cM.servers) ? cM.servers : [], 0);
    if (cN.length === 0) {
      fail("server không có kênh nào");
      return;
    }
    let cO = (payload.server && cN.find((item) => item.server === payload.server)) || cN[0],
      channel = cO.channel !== undefined ? cO.channel : cO.id,
      cQ = await (payload.server && cO.server
        ? api.selectChannel(record2.token, channel, cO.server)
        : api.selectChannel(record2.token, channel));
    if (!cQ.ok) {
      fail(cQ.error || "không chọn được kênh");
      return;
    }
    record2.channel = cQ.channel;
    let role = (cQ.roles || [])[payload.roleIndex | 0];
    if (!role) {
      let role2 = await api.createRole(
        record2.token,
        payload.roleName || "BenchPc",
        payload.party | 0,
        undefined,
      );
      if (!role2.ok) {
        fail(role2.error || "không tạo được nhân vật");
        return;
      }
      role = role2.role;
    }
    onEnter2(role);
  });
  au.on("scene:enter", () => {
    if (
      record2.entered &&
      (node.classList.add("hidden"),
      record2.wallet && record2.wallet.tpoint > 0 && !record2.walletShown)
    ) {
      record2.walletShown = true;
      let text = "Bạn hiện có: TPoint ví " + record2.wallet.tpoint;
      au.emit("notice", { type: 23, text: text });
      au.emit("notice", { type: 24, text: text });
    }
  });
  au.on("account:left", (payload) => {
    let flag2 = !!(payload && payload.mode === "logout"),
      record = {
        token: record2.token,
        server: record2.server ? record2.server.id : 0,
        account: record2.account,
        channel: record2.channel ? record2.channel.id : 0,
        roleId: 0,
      };
    if (flag2) {
      if (flag) {
        $t(cp(), record2.token);
      }
      a8(local);
      if (portal2) {
        if (!cj(portal2)) {
          ag(local);
        }
        ck(LABELS4.logout);
        return;
      }
      if (portal && record2.session) {
        portal.logout(record2.session);
        bC(VLCM_SAVED_LOGIN);
      }
    } else {
      if (flag) {
        ht(cp(), record);
      }
      if (portal2) {
        a9(local, { ...record, afk: 0 });
      }
    }
    let cN = cf();
    if (aK.navigate) {
      aK.navigate(cN ? cN.href : "", true);
    } else {
      if (cN && typeof cN.reload == "function") {
        cN.reload();
      }
    }
  });
  function cf() {
    return aK.location || (typeof location < "u" ? location : null);
  }
  function cg() {
    if (aK.session !== undefined) {
      return aK.session;
    }
    try {
      return typeof sessionStorage < "u" ? ay(sessionStorage) : null;
    } catch {
      return null;
    }
  }
  function ch() {
    try {
      let cK = cg();
      return (cK && cK.getItem(VLCM_O_CONG)) || "";
    } catch {
      return "";
    }
  }
  function cj(portal) {
    let cL = cf();
    try {
      return !!cL && new URL(portal, cL.href).origin === new URL(cL.href).origin;
    } catch {
      return false;
    }
  }
  function ck(none, cL = true) {
    bN();
    let cM = cf(),
      cN = khe ? ch() : "",
      cO = az(y(cN ? cN + "/" : portal2, none, cM ? cM.href : ""));
    if (none && khe && aB()) {
      cO = cO.replace(/([?&]o=\d+)/, "$1&tu=1");
    }
    a5.info("login", "về trang chọn máy chủ: " + (none || "đổi máy chủ"));
    let cP = aK.location ? cM : cl() || cM;
    if (aK.navigate) {
      aK.navigate(cO, cL);
    } else {
      if (cP && typeof cP.replace == "function") {
        if (cL) {
          cP.replace(cO);
        } else {
          cP.assign(cO);
        }
      }
    }
  }
  function cl() {
    try {
      let top = window.top;
      return top !== window &&
        top.location.origin === location.origin &&
        /\/mobile\/?$/.test(top.location.pathname)
        ? top.location
        : null;
    } catch {
      return null;
    }
  }
  let flag = false;
  function cp() {
    return { session: cg(), local: local };
  }
  function cq() {
    if (flag) {
      ht(cp(), {
        token: record2.token,
        server: record2.server ? record2.server.id : 0,
        account: record2.account,
        channel: 0,
        roleId: 0,
      });
    }
  }
  function cr(value3000) {
    return new Promise((resolve) => setTimeout(resolve, value3000));
  }
  async function emitLoginAccount2(api2, cL, cM, onClose) {
    let res = null;
    for (
      let index = 0;
      (res = await bJ(() => api2.resume(cL.token, cL.channel))),
        !(!res || !res.network || index >= VALUE_40);
      index++
    ) {
      await cr(VALUE_3000);
    }
    if (!res) {
      return false;
    }
    if (!res.ok) {
      return res.network || res.httpStatus === 403 || res.httpStatus === 429
        ? (bH(res.error || "Kết nối thất bại, hãy thử lại", { color: FF0000, onClose: onClose }),
          true)
        : ($t(cp(), cL.token), false);
    }
    api = api2;
    record2.token = res.token;
    record2.account = res.account || "";
    record2.server = { id: res.server || cL.server, name: "" };
    a5.info(
      "login",
      "vào lại bằng thẻ phiên của máy dev: " + (res.channels || []).length + " kênh",
    );
    au.emit("login:account", { account: res.account, debug: res.debug === true });
    bI(() => null);
    bx("");
    if (cM) {
      await bQ();
    }
    ht(cp(), {
      token: record2.token,
      server: record2.server.id,
      account: record2.account,
      channel: cL.channel,
      roleId: cL.roleId,
    });
    let channel =
      cL.channel > 0 && res.channel === cL.channel
        ? (res.channels || []).find((channel) => channel.id === cL.channel)
        : null;
    if (!channel || (channel.mobile && res.phoneOK === false)) {
      buildKenh(res, cM ? [] : Array.isArray(res.servers) ? res.servers : []);
      return true;
    }
    record2.channel = { id: channel.id, name: channel.name };
    let role = cL.roleId > 0 ? (res.roles || []).find((role) => role.id === cL.roleId) : null;
    return role ? (Xt(cL.afk === 1), onEnter2(role), true) : (buildNv(res.roles || [], res), true);
  }
  function buildChoi(res) {
    if (khe && res && !ah(res) && aj(res.error)) {
      au.emit("login:man", { man: "tu-choi" });
    }
  }
  function cw(error, reload = LABELS4.gone) {
    bH(
      [
        error || "Vé vào máy chủ đã hết hạn hoặc đã được dùng.",
        "Hãy chọn máy chủ lại ở trang chọn máy chủ.",
      ],
      { color: FF0000, onClose: () => ck(reload) },
    );
  }
  function cx(account, cL) {
    let cM = cg();
    if (!(!cM || !account || !(cL > 0))) {
      try {
        cM.setItem(VLCM_GAME_ADDR, A(account, cL));
      } catch (error) {
        a5.warn("login", "không cất được máy chủ của tab game:", error);
      }
    }
  }
  function cy(id, ...cL) {
    return cL.find((item) => Number.isInteger(item) && item > 0) || (id > 999 ? id - 999 : id);
  }
  async function cz(cK, cL, cM = false) {
    let portal = aK.portal || am(cK.api);
    portal3 = portal;
    let cO = khe ? a7(local) : null,
      cP = ac(local, aK.now ? aK.now() : Date.now()) || (await cD(portal, cO));
    if (!cP) {
      a8(local);
      ck(LABELS4.expired);
      return null;
    }
    if (cL && cP.account.toLowerCase() !== cL.username.toLowerCase()) {
      ck(LABELS4.none);
      return null;
    }
    let cQ = a7(local),
      cR = await bJ(() => bO(() => portal.servers(cP.session)));
    if (!cR) {
      return null;
    }
    if (!cR.ok) {
      if (cR.httpStatus === 401) {
        ag(local);
        if (!cM && khe && (await cD(portal, cO))) {
          return cz(cK, cL, true);
        }
        ck(LABELS4.expired);
      } else {
        bH(cR.error || "Kết nối thất bại, hãy thử lại", {
          color: FF0000,
          onClose: () => ck(LABELS4.none),
        });
      }
      return null;
    }
    af(local, aK.now ? aK.now() : Date.now());
    let servers = Array.isArray(cR.servers) ? cR.servers : [],
      srv = cL ? cL.srv : cQ && cQ.account === cP.account.toLowerCase() ? cy(cQ.server) : 0,
      server = srv > 0 ? servers.find((server) => cy(server.id, server.no) === srv) : null;
    if (!server) {
      bH(["Server không tồn tại.", "Hãy chọn máy chủ lại ở trang chọn máy chủ."], {
        color: FF0000,
        onClose: () => ck(LABELS4.gone),
      });
      return null;
    }
    let res = await bJ(() => bO(() => portal.ticket(cP.session, server.id)));
    return res
      ? res.ok
        ? (af(local, aK.now ? aK.now() : Date.now()),
          {
            ticket: res.ticket,
            server: server.id,
            no: cy(server.id, server.no),
            wallet: 0,
            where: res.server || null,
          })
        : (res.httpStatus === 401
            ? (ag(local), ck(LABELS4.expired))
            : (buildChoi(res), cw(res.error)),
          null)
      : null;
  }
  async function buildMang(res, cL) {
    record2.playAfk = cL.afk;
    let cM = !!khe && kenh === id,
      cN = cM ? an(wt(res.channels || [], []), res.phoneOK !== false, channels) : null,
      kenh2 = kenh > 0 ? kenh : cM ? (cN ? cN.id : 0) : cL.channel,
      id3 = id2 > 0 ? id2 : cL.roleId,
      cQ = nvTen;
    nvTen = "";
    kenh = 0;
    id2 = 0;
    dau = aT = false;
    let row = kenh2 > 0 ? (res.channels || []).find((channel) => channel.id === kenh2) : null;
    if (!row || (row.mobile && res.phoneOK === false) || (khe && d(row))) {
      if (khe && (kenh2 > 0 || cM)) {
        kenh = cM ? id : kenh2;
        dau = true;
        id2 = id3;
        nvTen = cQ;
      }
      buildKenh(res, []);
      return;
    }
    let res2 = await bJ(() => api.selectChannel(record2.token, row.id));
    if (!res2 || !res2.ok || !res2.channel) {
      if (khe && res2 && !res2.ok && !ah(res2)) {
        channels.push(row.id);
        kenh = cM ? id : kenh2;
        dau = true;
        id2 = id3;
        nvTen = cQ;
        text =
          String(res2.error || "").replace(/, hãy chọn kênh khác$/, "") ||
          row.name + " không vào được";
      }
      buildKenh(res, []);
      if (khe && ah(res2)) {
        au.emit("login:man", { man: "loi-mang" });
      }
      return;
    }
    record2.channel = res2.channel;
    aa(res2.channel.id);
    let role =
      (cQ && (res2.roles || []).find((role) => String(role.name || "") === cQ)) ||
      (id3 > 0 ? (res2.roles || []).find((role) => role.id === id3) : null);
    if (!role) {
      id2 = khe ? id3 : 0;
      buildNv(res2.roles || [], res2);
      return;
    }
    if (khe) {
      oe.dsKenh = (res.channels || []).map((channel) => Zs(channel, channel.id));
      oe.dsNv = (res2.roles || [])
        .slice(0, VALUE_4)
        .map((role) => ({ id: role.id, ten: String(role.name || ""), cap: role.level | 0 }));
      oe.nhac = "";
    }
    Xt(cL.afk === 1);
    onEnter2(role);
  }
  let portal3 = null,
    timer2 = 0;
  async function cD(portal, cL) {
    let cM = khe ? bD() : null;
    if (!cM) {
      return null;
    }
    let cN = await bJ(() => portal.loginSaved(cM.account, cM.token));
    if (!cN || !cN.ok || typeof cN.session != "string" || !/^[0-9a-f]{32}$/.test(cN.session)) {
      if (cN && cN.forget) {
        bC(VLCM_SAVED_LOGIN);
      }
      return null;
    }
    a5.info("login", "ô\x20" + khe + ": hết phiên Web Login, đã vào lại bằng mã ghi nhớ của ô");
    let name = (cN.account && cN.account.name) || cM.account;
    ad(local, { session: cN.session, account: name }, cN.keep === true);
    if (cL && cL.account === name.toLowerCase()) {
      try {
        local.setItem(VLCM_LAST_PLAY, JSON.stringify(cL));
      } catch {}
    }
    return ac(local, aK.now ? aK.now() : Date.now());
  }
  let base = "";
  async function cF() {
    let now = aK.now ? aK.now() : Date.now(),
      cL = ac(local, now);
    if (!cL || !record2.server) {
      return { stop: "" };
    }
    let cM = await (portal3 || (portal3 = aK.portal || am(base))).ticket(
      cL.session,
      record2.server.id,
    );
    if (!cM || !cM.ok) {
      return cM && cM.httpStatus === 401
        ? (ag(local), { stop: "" })
        : cM && aj(cM.error)
          ? { stop: cM.error }
          : { wait: true };
    }
    af(local, now);
    let cN = await api.loginTicket(cM.ticket);
    if (!cN || !cN.ok) {
      return cN && aj(cN.error) ? { stop: cN.error } : { wait: true };
    }
    let cO = a7(local),
      channel = cO ? (cN.channels || []).find((channel) => channel.id === cO.channel) : null;
    if (channel) {
      let cQ = await api.selectChannel(cN.token, channel.id);
      if (!cQ || !cQ.ok) {
        return cQ && aj(cQ.error) ? { stop: cQ.error } : { wait: true };
      }
    }
    record2.token = cN.token;
    a5.info("login", "tự nối lại: máy chủ đã quên mã phiên, đã xin vé mới bằng phiên Web Login");
    return { token: cN.token };
  }
  function cG() {
    let cK = false;
    try {
      cK = !!local && !!local.getItem(VLCM_PORTAL_SESSION);
    } catch {
      cK = false;
    }
    if (!cK) {
      return;
    }
    let cL = ac(local, aK.now ? aK.now() : Date.now());
    if (!(timer2 || !cL || !portal3 || typeof setInterval != "function")) {
      timer2 = setInterval(async () => {
        let cM = ac(local, aK.now ? aK.now() : Date.now());
        if (!cM) {
          clearInterval(timer2);
          timer2 = 0;
          return;
        }
        let cN = await portal3.wallet(cM.session);
        if (cN && cN.ok) {
          af(local, aK.now ? aK.now() : Date.now());
        } else {
          if (cN && cN.httpStatus === 401) {
            ag(local);
            clearInterval(timer2);
            timer2 = 0;
          }
        }
      }, di);
    }
  }
  function cH(cK, cL, cM) {
    let searchParams = new URLSearchParams(String(cK || "").replace(/^#/, ""));
    try {
      let searchParam = searchParams.get("oc");
      if (searchParam && local) {
        local.setItem(VLCM_O_CHON, JSON.stringify(aE(JSON.parse(searchParam))));
        b2();
      }
    } catch (error) {
      a5.warn("login", "lựa chọn của ô trong vé sai dạng:", error);
    }
    let searchParam = searchParams.get("og") || "",
      cP = cf();
    try {
      if (
        cM &&
        searchParam &&
        cP &&
        searchParam !== cP.origin &&
        aA(cP.origin, cL.frameOrigins).includes(searchParam)
      ) {
        cM.setItem(VLCM_O_CONG, searchParam);
      }
    } catch {}
  }
  async function emitLoginAccount3(cK) {
    portal2 = cK.portal;
    base = cK.api || "";
    let cL = cf(),
      cM = x(cL ? cL.hash : ""),
      cN = cg(),
      item = "";
    try {
      item = (cN && cN.getItem(VLCM_GAME_ADDR)) || "";
    } catch {
      item = "";
    }
    let cP = C(cL ? cL.search : "") || C(item);
    if (khe && cM) {
      cH(cL ? cL.hash : "", cK, cN);
    }
    let cQ = cL ? B(cL.pathname, cL.search) : "";
    if (cL && (cL.hash || cQ !== cL.pathname + cL.search)) {
      try {
        (aK.history || history).replaceState(null, "", cQ);
      } catch (error) {
        a5.warn("login", "không xoá được vé khỏi thanh địa chỉ:", error);
      }
    }
    bP("channels");
    bM();
    if (!cM && flag && cK.server >= 0) {
      let cZ = Vt(cp());
      if (
        cZ &&
        ((aG.game = cK.game || ""),
        (aG.ws = ""),
        await emitLoginAccount2(gameApi(cK.game || ""), cZ, true, () => ck(LABELS4.none)))
      ) {
        return;
      }
    }
    let cR = false;
    try {
      cR = !!cN && cN.getItem(VLCM_TICKET_USED) === "1";
    } catch {
      cR = false;
    }
    let cS = null;
    if (!cM) {
      if (!cR && !cP && (aK.location || !cl()) && !(khe && a7(local))) {
        ck(LABELS4.none);
        return;
      }
      if (!cK.api) {
        if (cR) {
          cw("Trang game đã được tải lại nên vé vào máy chủ không còn.", LABELS4.reload);
        } else {
          ck(LABELS4.none);
        }
        return;
      }
      cS = await cz(cK, cP);
      if (!cS) {
        return;
      }
      cM = cS;
    }
    try {
      if (cN) {
        cN.setItem(VLCM_TICKET_USED, "1");
      }
    } catch {}
    let cT;
    if (cK.server >= 0) {
      let list = [cK.server, ...(cK.servers || [])];
      if (cM.server >= 0 && !list.includes(cM.server)) {
        cw("Vé này dành cho máy chủ khác.");
        return;
      }
      cT = gameApi(cK.game || "");
      aG.game = cK.game || "";
      aG.ws = "";
    } else {
      if (cK.api) {
        let server = cS ? cS.where : null;
        if (server) {
          if (!server.http) {
            cw();
            return;
          }
        } else {
          let portal = aK.portal || am(cK.api);
          portal3 = portal;
          let d3 = await bJ(() => bO(() => portal.resolve(cM.ticket)));
          if (!d3 || !d3.ok || !d3.server || !d3.server.http) {
            cw(d3 && d3.error);
            return;
          }
          server = d3.server;
        }
        cT = gameApi(server.http);
        aG.game = server.http;
        aG.ws = server.ws || "";
        aG.tenMay = getTenMay(server);
        cM.no = cM.no || (Number.isInteger(server.no) ? server.no : 0);
      } else {
        cT = gameApi(cK.game || "");
        aG.game = cK.game || "";
        aG.ws = "";
      }
    }
    let res = await bJ(() => bO(() => cT.loginTicket(cM.ticket)));
    if (!res || !res.ok) {
      buildChoi(res);
      cw(res && res.error);
      return;
    }
    api = cT;
    record2.token = res.token;
    record2.account = res.account || "";
    record2.server = { id: res.server || cM.server, name: "" };
    record2.wallet = cM.wallet > 0 ? { tpoint: cM.wallet, tpointBonus: 0 } : null;
    if (cM.server >= 0) {
      bA(VLCM_LAST_GAME_SERVER, cM.server);
    }
    a5.info(
      "login",
      "vào máy chủ " +
        cM.server +
        " từ trang chọn máy chủ: " +
        (res.channels || []).length +
        " kênh",
    );
    au.emit("login:account", { account: res.account, debug: res.debug === true });
    cq();
    cx(res.account, cy(cM.server, cM.no));
    bI(() => null);
    bx("");
    await bQ();
    let cV = cS ? a7(local) : null;
    if (
      cV &&
      cV.account === String(res.account || "").toLowerCase() &&
      cV.server === record2.server.id
    ) {
      await buildMang(res, cV);
      return;
    }
    let cW = a7(local),
      cX =
        !!cW &&
        cW.account === String(res.account || "").toLowerCase() &&
        cW.server === record2.server.id;
    vuaChoi = cX ? cW.channel | 0 : 0;
    if (khe) {
      want = vuaChoi;
      aZ = cX ? cW.roleId | 0 : 0;
    }
    a9(local, { account: record2.account, server: record2.server.id });
    buildKenh(res, []);
  }
  function cJ(cK) {
    if (cK && cK.blockMobile && ap()) {
      a5.warn("login", "blockMobile: máy cảm ứng, không cho đăng nhập");
      let onClose = () => bH(error2, { onClose: onClose });
      onClose();
      return;
    }
    if (cK && cK.failed) {
      a5.warn("login", "không nạp được vlcm.client.json");
      bP("lobby");
      bH(["Không tải được dữ liệu trò chơi.", "Kiểm tra mạng rồi bấm Xác nhận để tải lại."], {
        onClose: () => location.reload(),
      });
      return;
    }
    let base = cK && typeof cK.api == "string" ? cK.api : "";
    flag = !!(cK && cK.devKeep === true);
    if (cK && cK.portal) {
      emitLoginAccount3(cK);
    } else {
      if (aK.portal || base) {
        portal = aK.portal || am(base);
        bR("");
      } else {
        if (cK && cK.game) {
          api = gameApi(cK.game);
        }
        bP("lobby");
        Promise.resolve(aK.boot ? aK.boot(false) : null)
          .catch(() => {})
          .then(async () => {
            let cN = flag ? Vt(cp()) : null;
            if (!cN || !(await emitLoginAccount2(api, cN, false, () => bW("")))) {
              bW("");
            }
          });
      }
    }
  }
  return {
    node: node,
    get stage() {
      return vlcmLoginStage;
    },
    start() {
      node.classList.remove("hidden");
      bj = true;
      bgView.start();
      let stage = aK.stage !== undefined ? aK.stage : buildStage3d;
      if (stage) {
        vlcmLoginStage = stage(node, {
          onNotice: () => buildTouch2(),
          onMode: (mode) => {
            buildTouch2();
            bgView.node.classList.toggle("hidden", mode === "3d");
            if (mode === "3d") {
              bgView.stop();
            } else {
              if (!record2.entered) {
                bgView.start();
              }
            }
          },
          onPick: (cL) => {
            if (
              record2.panel instanceof PortalServersView &&
              record2.panel.selectById(cL) &&
              vlcmLoginStage
            ) {
              vlcmLoginStage.select(cL);
              if (record2.panel.selected && record2.panel.selected.status.soon) {
                record2.panel.enter();
              }
            }
          },
        });
        if (typeof vlcmLoginStage.setFeature == "function") {
          vlcmLoginStage.setFeature(bB(VLCM_LAST_PARTY));
        }
        if (typeof window < "u") {
          window.vlcmLoginStage = vlcmLoginStage;
        }
      }
      if (aK.config === undefined && aK.api && !aK.portal) {
        bP("lobby");
        bW("");
        return;
      }
      Promise.resolve(aK.config !== undefined ? aK.config : buildStore()).then(cJ, () => cJ(null));
    },
  };
}
export { buildScreen };
