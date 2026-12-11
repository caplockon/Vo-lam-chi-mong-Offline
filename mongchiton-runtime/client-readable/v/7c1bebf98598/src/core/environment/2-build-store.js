import "./1-build-dk-viec.js";
import { G, Q, VLCM_O_CHON } from "./1-build-dk-viec.js";
function Mt(local) {
  try {
    return G(JSON.parse((local && local.getItem(VLCM_O_CHON)) || "null"));
  } catch {
    return G(null);
  }
}
var VLCM_CLIENT_JSON = "vlcm.client.json";
var h = {
  api: "",
  game: "",
  ws: "",
  assets: "",
  version: "",
  tenMay: "",
  portal: "",
  devKeep: false,
  blockMobile: false,
  frameOrigins: [],
};
function k(assets, f = false) {
  if (typeof assets != "string") {
    return "";
  }
  let g = assets.trim().replace(/\/+$/, "");
  return (f ? /^(wss?|https?):\/\/[^\s/?#]+/i : /^https?:\/\/[^\s/?#]+/i).test(g) ? g : "";
}
function N(api) {
  return typeof api == "string" && /^\/[A-Za-z0-9_-]+(\/[A-Za-z0-9_-]+)*\/?$/.test(api.trim())
    ? api.trim().replace(/\/+$/, "")
    : k(api);
}
function mt(portal) {
  if (typeof portal != "string") {
    return "";
  }
  let text = portal.trim();
  return /^https?:\/\/[^\s/?#]+(\/[^\s?#]*)?$/i.test(text) ||
    (/^(\.\/)?[A-Za-z0-9_-]+(\/[A-Za-z0-9_-]+)*(\.html)?\/?$/.test(text) && !text.includes(".."))
    ? text
    : "";
}
function X(hostname) {
  return (
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === "[::1]" ||
    /\.localhost$/.test(hostname)
  );
}
function pt(json, location = {}) {
  let json2 = json && typeof json == "object" ? json : {},
    record = {
      api: N(json2.api),
      game: k(json2.game),
      assets: k(json2.assets),
      version: typeof json2.version == "string" ? json2.version.slice(0, 40) : "",
      portal: mt(json2.portal),
      server: Number.isInteger(json2.server) && json2.server >= 0 ? json2.server : -1,
      servers: Array.isArray(json2.servers)
        ? json2.servers.filter((server) => Number.isInteger(server) && server >= 0).slice(0, 64)
        : [],
      devLogin: json2.devLogin === true,
      devKeep: json2.devLogin === true && json2.devKeep === true,
      blockMobile: json2.blockMobile === true,
      discord: typeof json2.discord == "string" ? json2.discord.trim() : "",
      frameOrigins: Array.isArray(json2.frameOrigins) ? Q("", json2.frameOrigins).slice(0, 8) : [],
    };
  if (
    record.portal &&
    record.devLogin &&
    typeof location.search == "string" &&
    /[?&]api=off(&|#|$)/.test(location.search)
  ) {
    record.portal = "";
    record.api = "";
  }
  if (
    record.api.startsWith("/") &&
    typeof location.search == "string" &&
    /[?&]api=off(&|#|$)/.test(location.search)
  ) {
    record.api = "";
  }
  if (X(location.hostname || "") && typeof location.search == "string") {
    let match = /[?&]api=([^&#]*)/.exec(location.search);
    if (match) {
      let api = "";
      try {
        api = decodeURIComponent(match[1]);
      } catch {
        api = "";
      }
      record.api = api === "off" ? "" : N(api) || record.api;
    }
  }
  return record;
}
async function buildStore(d = {}) {
  let fetch2 = d.fetch || (typeof fetch == "function" ? fetch : null),
    location2 = d.location || (typeof location < "u" ? location : {}),
    json = null;
  if (fetch2) {
    try {
      let response = await fetch2(VLCM_CLIENT_JSON, { cache: "no-store" });
      json = response && response.ok ? await response.json() : null;
    } catch {
      json = null;
    }
  }
  let m = pt(json, location2);
  m.failed = json === null && !X(location2.hostname || "");
  h.api = m.api;
  h.game = m.game;
  h.assets = m.assets;
  h.version = m.version;
  h.portal = m.portal;
  h.devKeep = m.devKeep;
  h.blockMobile = m.blockMobile;
  h.frameOrigins = m.frameOrigins;
  h.ws = "";
  return m;
}
function Rt() {
  return h.ws
    ? h.ws
    : h.game
      ? h.game.replace(/^http/i, "ws") + "/ws"
      : typeof location > "u"
        ? ""
        : (location.protocol === "https:" ? "wss://" : "ws://") + location.host + "/ws";
}
var O = { names: { "boot.json": "2780df8cf61327e1638e077c.vdat" }, dataEnc: true };
var L = globalThis;
var vlcmBoot = L.VLCM_BOOT && typeof L.VLCM_BOOT == "object" ? L.VLCM_BOOT : null;
var config =
  vlcmBoot && vlcmBoot.config && typeof vlcmBoot.config == "object" ? vlcmBoot.config : {};
var split = vlcmBoot !== null;
var build = vlcmBoot ? String(vlcmBoot.build || config.version || "") : "";
var href = new URL("../../../", import.meta.url).href;
var href2 = split ? new URL("../../", href).href : "";
var V = split ? (k(config.assets) !== "" ? k(config.assets) + "/" : href2) : "";
var M = split ? V + "art/" : "/art/";
var $ = split ? V + "res/" : "/res/";
var vt = split ? href + "data/" : "/data/";
function bt(hinh) {
  let index = hinh.indexOf("?");
  if (index < 0) {
    return M + hinh;
  }
  let hinh2 = hinh.slice(0, index),
    int = 0,
    text = "",
    int2 = -1,
    list = [];
  for (let A of hinh.slice(index + 1).split("&")) {
    let index = A.indexOf("="),
      I = index < 0 ? A : A.slice(0, index),
      T = index < 0 ? "" : A.slice(index + 1);
    if (I === "frame") {
      int = parseInt(T, 10) || 0;
    } else {
      if (I === "tick") {
        int2 = Math.max(0, parseInt(T, 10) || 0);
      } else {
        if (I === "state") {
          text = decodeURIComponent(T);
        } else {
          if (A !== "") {
            list.push(A);
          }
        }
      }
    }
  }
  if (hinh2.endsWith(".png")) {
    let text2 = "";
    if (int > 1) {
      text2 += "@" + int;
    }
    if (text !== "" && text !== "up") {
      text2 += "@" + encodeURIComponent(text);
    }
    if (int2 >= 0) {
      text2 += "@t" + int2;
    }
    hinh2 = hinh2.slice(0, -4) + text2 + ".png";
  }
  return M + hinh2 + (list.length > 0 ? "?" + list.join("&") : "");
}
function getSrc(hinh) {
  return !split || typeof hinh != "string"
    ? hinh
    : hinh.startsWith("/art/")
      ? bt(hinh.slice(5))
      : hinh.startsWith("/res/")
        ? $ + hinh.slice(5)
        : hinh.startsWith("/rese/")
          ? V + hinh.slice(1)
          : hinh.startsWith("/data/")
            ? vt + hinh.slice(6)
            : hinh;
}
var hrefs = null;
function kt() {
  if (hrefs === null) {
    let hrefs2 = [$];
    try {
      let href = new URL($, typeof location < "u" ? location.href : "http://localhost/").href;
      if (href !== $) {
        hrefs2.push(href);
      }
    } catch {}
    hrefs = hrefs2;
  }
  return hrefs;
}
function Kt(url) {
  if (typeof url != "string") {
    return "";
  }
  for (let f of kt()) {
    if (url.startsWith(f)) {
      let url2 = url.slice(f.length),
        i = url2.search(/[?#]/);
      if (i >= 0) {
        url2 = url2.slice(0, i);
      }
      try {
        url2 = decodeURIComponent(url2);
      } catch {
        return "";
      }
      return url2;
    }
  }
  return "";
}
var hrefs2 = null;
function yt() {
  if (hrefs2 === null) {
    let hrefs = [M];
    try {
      let href = new URL(M, typeof location < "u" ? location.href : "http://localhost/").href;
      if (href !== M) {
        hrefs.push(href);
      }
    } catch {}
    hrefs2 = hrefs;
  }
  return hrefs2;
}
function Ht(url) {
  if (typeof url != "string") {
    return null;
  }
  let url2 = null;
  for (let a4 of yt()) {
    if (url.startsWith(a4)) {
      url2 = url.slice(a4.length);
      break;
    }
  }
  if (url2 === null) {
    return null;
  }
  let index = url2.indexOf("#");
  if (index >= 0) {
    url2 = url2.slice(0, index);
  }
  let url3 = "",
    index2 = url2.indexOf("?");
  if (index2 >= 0) {
    url3 = url2.slice(index2 + 1);
    url2 = url2.slice(0, index2);
  }
  let Y;
  try {
    Y = url2.split("/").map(decodeURIComponent);
  } catch {
    return null;
  }
  if (Y.length === 1 && Y[0] === "skin.json") {
    return { skin: true };
  }
  let index3 = -1;
  for (let index = 0; index < Y.length - 1; index++) {
    let lowerCase = Y[index].toLowerCase();
    if (lowerCase.endsWith(".swf") || lowerCase.endsWith(".tse")) {
      index3 = index;
      break;
    }
  }
  if (index3 < 0) {
    return null;
  }
  let joined = Y.slice(0, index3 + 1).join("/"),
    a2 = Y.slice(index3 + 1),
    a3 = a2.pop();
  if (url3 !== "" && a3.endsWith(".png")) {
    let int = 0,
      text = "",
      int2 = -1;
    for (let ab of url3.split("&")) {
      let index = ab.indexOf("="),
        ad = index < 0 ? ab : ab.slice(0, index),
        ae = index < 0 ? "" : ab.slice(index + 1);
      if (ad === "frame") {
        int = parseInt(ae, 10) || 0;
      } else {
        if (ad === "state") {
          try {
            text = decodeURIComponent(ae);
          } catch {
            text = ae;
          }
        } else {
          if (ad === "tick") {
            int2 = Math.max(0, parseInt(ae, 10) || 0);
          }
        }
      }
    }
    let text2 = "";
    if (int > 1) {
      text2 += "@" + int;
    }
    if (text !== "" && text !== "up") {
      text2 += "@" + text;
    }
    if (int2 >= 0) {
      text2 += "@t" + int2;
    }
    a3 = a3.slice(0, -4) + text2 + ".png";
  }
  return { file: joined, leaf: a2.length > 0 ? a2.join("/") + "/" + a3 : a3 };
}
function getHref(cssMThanhTuuCss) {
  return split ? href + String(cssMThanhTuuCss).replace(/^\/+/, "") : cssMThanhTuuCss;
}
var dataVersion = "";
function B() {
  return h.game || (split ? k(config.game) : "");
}
function Vt(dataVersion2) {
  dataVersion = typeof dataVersion2 == "string" ? dataVersion2 : "";
}
function Wt() {
  return dataVersion;
}
function zt(d) {
  return B() + d;
}
function P(d) {
  return dataVersion === ""
    ? d
    : d + (d.includes("?") ? "&" : "?") + "dv=" + encodeURIComponent(dataVersion);
}
function Zt() {
  if (h.ws) {
    return P(h.ws);
  }
  let d = B();
  if (d !== "") {
    return P(d.replace(/^http/i, "ws") + "/ws");
  }
  let location = L.location;
  return P((location.protocol === "https:" ? "wss://" : "ws://") + location.host + "/ws");
}
function Ft() {
  let d = h.ws || B();
  if (d === "") {
    return L.location;
  }
  let url = new URL(d);
  return {
    protocol: url.protocol === "wss:" || url.protocol === "https:" ? "https:" : "http:",
    host: url.host,
    hostname: url.hostname,
  };
}
function Gt(debugClientError) {
  if (!split) {
    return h.game ? h.game + debugClientError : debugClientError;
  }
  let assets = typeof config.log == "string" && config.log !== "" ? config.log : "game";
  if (assets === "off") {
    return "";
  }
  if (assets === "game") {
    let l = B();
    if (l === "" && debugClientError === "/debug/client-error") {
      let m = N(config.api) || N(h.api);
      return m === "" ? "" : m + debugClientError;
    }
    return l === "" ? "" : l + debugClientError;
  }
  let g = k(assets);
  return g === "" ? "" : g + debugClientError;
}
function Qt(url) {
  let f = String(url),
    g = true;
  try {
    g = !L.location || !/^https?:/.test(f) || new URL(f).origin === L.location.origin;
  } catch {
    g = true;
  }
  if (g) {
    return new Worker(url, { type: "module" });
  }
  let blob = new Blob(["import " + JSON.stringify(f) + ";"], { type: "text/javascript" });
  return new Worker(URL.createObjectURL(blob), { type: "module" });
}
function Xt() {
  return { build: build, dataVersion: dataVersion, server: B(), split: split };
}
var names = O && O.names && typeof O.names == "object" ? O.names : {};
function Jt(d) {
  return "/data/" + (Object.prototype.hasOwnProperty.call(names, d) ? names[d] : d);
}
var flag = !!(O && O.dataEnc);
function tn(d) {
  return split ? href + d : "/" + d;
}
export {
  B,
  Ft,
  Gt,
  Ht,
  Jt,
  Kt,
  Mt,
  Qt,
  Rt,
  Vt,
  Wt,
  Xt,
  Zt,
  build,
  buildStore,
  flag,
  getHref,
  getSrc,
  h,
  split,
  tn,
  zt,
};
