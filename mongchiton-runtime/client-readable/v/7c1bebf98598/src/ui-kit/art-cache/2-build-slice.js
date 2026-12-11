import "./1-emit-notice.js";
import { x as getSrc } from "../../core/environment.js";
import {
  b as ART,
  c as l,
  d as m,
  f as n,
  g as o,
  j as s,
  n as u,
  t as F,
  v as T,
  w as a0,
} from "../../core/resource-decryption.js";
import { H, d, getSrc2, he, k, rt } from "./1-emit-notice.js";
var map4 = new WeakMap();
function tn(image, src) {
  let rel = k(src);
  map4.set(image, rel);
  if (!H(rel)) {
    image.src = getSrc2(rel);
    return;
  }
  he(rel).then((result) => {
    if (map4.get(image) === rel) {
      image.src = result;
    }
  });
}
var LABELS = Object.freeze({
  SKIN: "program526/skin/skin.tse",
  UI: "program526/skin/ui.tse",
  LOGIN: "program526/skin/loginui.tse",
  SCENE: "program526/skin/sceneRes.tse",
});
var set3 = new Set([
  "ui.panel.canvas.bg",
  "ui.panel.canvas.noBtn.bg",
  "ui.sceondPanel.canvas.bg",
  "ui.secondPanel.canvas.noBtn.bg",
]);
var map5 = new Map();
function ut(file) {
  return String(file).split("/").map(encodeURIComponent).join("/");
}
function getSrc3(file, a2, record) {
  let hinh = "/art/" + ut(file) + "/" + encodeURIComponent(String(a2)) + ".png",
    list = [];
  if (record) {
    if (record.frame > 1) {
      list.push("frame=" + Math.floor(record.frame));
    }
    if (record.state && record.state !== "up") {
      list.push("state=" + encodeURIComponent(record.state));
    }
    if (Number.isInteger(record.tick) && record.tick >= 0) {
      list.push("tick=" + record.tick);
    }
    if (record.version) {
      list.push("Ver=" + encodeURIComponent(record.version));
    }
  }
  if (list.length) {
    hinh += "?" + list.join("&");
  }
  return getSrc(hinh);
}
function Ut(file, result) {
  let map = new Map(),
    images = Array.isArray(result.images) ? result.images : [];
  for (let image of images) {
    if (image.name && !map.has(image.name)) {
      map.set(image.name, image);
    }
  }
  for (let image of images) {
    let a7 = String(image.id);
    if (!map.has(a7)) {
      map.set(a7, image);
    }
  }
  return {
    file: file,
    version: result.version || "",
    images: images,
    get: (a8) => map.get(String(a8)),
  };
}
function Bt(a1) {
  let map = new Map();
  for (let a3 of (a1 && a1.components) || []) {
    if (!map.has(a3.name)) {
      map.set(a3.name, a3.parts || []);
    }
  }
  return map;
}
function Ct(file) {
  let a2 = map5.get(file);
  if (!a2) {
    a2 = zt(file, "/art/" + ut(file) + "/index.json")
      .catch((error) => {
        throw new Error(
          "không nạp được danh sách hình của " + file + "\x20(" + error.message + ")",
        );
      })
      .then((result) => Ut(file, result));
    a2.catch(() => map5.delete(file));
    map5.set(file, a2);
  }
  return a2;
}
async function ye(file, name) {
  let a3 = Dt() && n(file, String(name)) ? await je(file) : await Ct(file),
    entry = a3.get(name);
  if (!(!entry || entry.error)) {
    return { entry: entry, version: a3.version };
  }
}
function ft(w, h, grid) {
  return {
    top: Math.max(0, grid.y),
    right: Math.max(0, w - grid.x - grid.w),
    bottom: Math.max(0, h - grid.y - grid.h),
    left: Math.max(0, grid.x),
  };
}
function getBorderImage(src, w, h, grid) {
  let a5 = ft(w, h, grid),
    a6 = a5.top + "\x20" + a5.right + "\x20" + a5.bottom + "\x20" + a5.left + " fill",
    a7 = a5.top + "px " + a5.right + "px " + a5.bottom + "px " + a5.left + "px";
  return "" + (src ? 'url("' + src + '") ' : "") + a6 + " / " + a7 + " / 0 stretch";
}
function buildBox(element, file, entry, record = {}) {
  let name = entry.name || entry.id,
    src = getSrc3(file, name, record),
    grid = record.grid || entry.grid,
    mode = record.mode && record.mode !== "auto" ? record.mode : grid ? "slice" : "background",
    style = element.style;
  if (mode === "slice" && grid) {
    let aa = ft(entry.w, entry.h, grid);
    style.boxSizing = "border-box";
    style.borderStyle = "solid";
    style.borderColor = "transparent";
    style.borderWidth = record.inset
      ? aa.top + "px " + aa.right + "px " + aa.bottom + "px " + aa.left + "px"
      : "0";
    style.borderImage = getBorderImage(src, entry.w, entry.h, grid);
    let ab = file === LABELS.SKIN && set3.has(name);
    element.classList.toggle("vl-body2", ab);
    if (ab) {
      style.setProperty("--vl-body2", style.borderImage);
    } else {
      style.removeProperty("--vl-body2");
    }
    style.minWidth = aa.left + aa.right + "px";
    style.minHeight = aa.top + aa.bottom + "px";
    style.backgroundImage = "";
    return;
  }
  style.borderImage = "";
  element.classList.remove("vl-body2");
  style.removeProperty("--vl-body2");
  style.backgroundImage = 'url("' + src + "\x22)";
  style.backgroundRepeat = "no-repeat";
  if (record.fit === false) {
    style.backgroundSize = "100% 100%";
  } else {
    style.backgroundSize = entry.w + "px " + entry.h + "px";
    style.width = entry.w + "px";
    style.height = entry.h + "px";
  }
}
function $e(a1, file, name, a4 = {}) {
  return D(a1, ke(a1, file, name, a4));
}
async function ke(element, file, name, a4) {
  try {
    let a5 = await ye(file, name);
    return a5
      ? (buildBox(element, file, a5.entry, { ...a4, version: a5.version }), true)
      : (d.warn("art", "không có hình " + name + " trong " + file), false);
  } catch (error) {
    d.warn("art", error.message);
    return false;
  }
}
var VALUE_8000 = 8000;
var set4 = new Set();
var map6 = new Map();
var set5 = new Set();
var images = [];
function D(a1, slice) {
  let record = { el: a1, p: slice };
  set4.add(record);
  let a4 = () => set4.delete(record);
  slice.then(a4, a4);
  return slice;
}
function _e(src) {
  let promise = map6.get(src);
  if (!promise) {
    promise = new Promise((resolve) => {
      let image = new Image();
      image.onload = () => {
        images.push(image);
        set5.add(src);
        resolve(true);
      };
      image.onerror = () => {
        map6.delete(src);
        resolve(false);
      };
      image.src = src;
    });
    map6.set(src, promise);
  }
  return promise;
}
function Kt(root, a2 = new Set()) {
  let style = root.style;
  if (style) {
    let computedStyle = typeof getComputedStyle == "function" ? getComputedStyle(root) : null,
      joined = computedStyle
        ? (computedStyle.backgroundImage || "") + "\x20" + (computedStyle.borderImageSource || "")
        : Object.values(style).join("\x20");
    for (let a6 of joined.matchAll(/url\("([^"]+)"\)/g)) {
      a2.add(a6[1]);
    }
  }
  for (let root2 of root.children || []) {
    Kt(root2, a2);
  }
  return a2;
}
function Ht(root) {
  return [...set4].filter((item) => root.contains(item.el)).map((item) => item.p);
}
function lt(root, a2 = new Set()) {
  let a3 = [...Kt(root)].filter(
    (item) => item.includes("/art/") && !set5.has(item) && !a2.has(item),
  );
  return a3.length
    ? (a3.forEach((item) => a2.add(item)),
      Promise.all([...a3.map(_e), ...Ht(root)]).then(() => lt(root, a2) || undefined))
    : null;
}
function Ee(root) {
  let a2 = Ht(root);
  return Promise.all(a2).then(() => (a2.length ? Ee(root) : lt(root) || undefined));
}
function getCancelShow(root) {
  let a2 = lt(root);
  if (!a2) {
    root.classList.remove("hidden");
    return () => {};
  }
  let a3 = true,
    a4 = () => {
      if (a3) {
        a3 = false;
        clearTimeout(timer);
        root.classList.remove("hidden");
      }
    },
    timer = setTimeout(a4, VALUE_8000);
  a2.then(a4);
  return () => {
    a3 = false;
    clearTimeout(timer);
  };
}
var ART_BUTTON = "art-button";
var Pt = false;
function Ie() {
  if (Pt) {
    return;
  }
  Pt = true;
  let style = document.createElement("style");
  style.dataset.art = "button";
  style.textContent =
    "\x0a." +
    ART_BUTTON +
    " { background-color: transparent; cursor: pointer; }\n." +
    ART_BUTTON +
    ".art-slice { border-image-source: var(--art-up); }\n." +
    ART_BUTTON +
    ".art-slice:hover { border-image-source: var(--art-over, var(--art-up)); }\n." +
    ART_BUTTON +
    ".art-slice:active, ." +
    ART_BUTTON +
    ".art-slice.is-down { border-image-source: var(--art-down, var(--art-over, var(--art-up))); }\n." +
    ART_BUTTON +
    ".art-plain { background-image: var(--art-up); }\n." +
    ART_BUTTON +
    ".art-plain:hover { background-image: var(--art-over, var(--art-up)); }\n." +
    ART_BUTTON +
    ".art-plain:active, ." +
    ART_BUTTON +
    ".art-plain.is-down { background-image: var(--art-down, var(--art-over, var(--art-up))); }\n." +
    ART_BUTTON +
    ":disabled, ." +
    ART_BUTTON +
    ".is-disabled { filter: grayscale(1); cursor: default; pointer-events: none; }\n";
  document.head.appendChild(style);
}
function Ae(inlayBtn, file, a3, a4 = {}) {
  return D(inlayBtn, buildSlice(inlayBtn, file, a3, a4));
}
async function buildSlice(inlayBtn, file, a3, a4) {
  try {
    let a5 = await Ct(file),
      button = a3.button || a3.up,
      a7 = a5.get(button);
    if (!a7 || a7.error) {
      d.warn("art", "không có hình " + button + " trong " + file);
      return false;
    }
    let version = a5.version,
      record = {};
    if (a3.button) {
      let states = a7.states || ["up"];
      for (let state of ["up", "over", "down"]) {
        if (states.includes(state)) {
          record[state] = getSrc3(file, a3.button, { state: state, version: version });
        }
      }
    } else {
      for (let ag of ["up", "over", "down"]) {
        let ah = a3[ag] && a5.get(a3[ag]);
        if (ah && !ah.error) {
          record[ag] = getSrc3(file, a3[ag], { version: version });
        }
      }
    }
    Ie();
    let grid = a4.grid || a7.grid,
      ab = a4.mode === "slice" || (a4.mode !== "background" && !!grid),
      style = inlayBtn.style;
    inlayBtn.classList.add(ART_BUTTON);
    inlayBtn.classList.toggle("art-slice", ab && !!grid);
    inlayBtn.classList.toggle("art-plain", !(ab && grid));
    for (let ai of ["up", "over", "down"]) {
      if (record[ai]) {
        style.setProperty("--art-" + ai, 'url("' + record[ai] + "\x22)");
        if (ai !== "up") {
          new Image().src = record[ai];
        }
      } else {
        style.removeProperty("--art-" + ai);
      }
    }
    if (ab && grid) {
      let aj = ft(a7.w, a7.h, grid);
      style.boxSizing = "border-box";
      style.borderStyle = "solid";
      style.borderColor = "transparent";
      style.borderWidth = a4.inset
        ? aj.top + "px " + aj.right + "px " + aj.bottom + "px " + aj.left + "px"
        : "0";
      style.borderImageSlice =
        aj.top + "\x20" + aj.right + "\x20" + aj.bottom + "\x20" + aj.left + " fill";
      style.borderImageWidth =
        aj.top + "px " + aj.right + "px " + aj.bottom + "px " + aj.left + "px";
      style.borderImageOutset = "0";
      style.borderImageRepeat = "stretch";
      style.minWidth = aj.left + aj.right + "px";
      style.minHeight = aj.top + aj.bottom + "px";
    } else {
      style.backgroundRepeat = "no-repeat";
      style.borderStyle = "none";
      if (a4.fit === false) {
        style.backgroundSize = "100% 100%";
      } else {
        style.backgroundSize = a7.w + "px " + a7.h + "px";
        style.width = a7.w + "px";
        style.height = a7.h + "px";
      }
    }
    return true;
  } catch (error) {
    d.warn("art", error.message);
    return false;
  }
}
var A = null;
function Te() {
  if (!A) {
    A = zt(null, "/art/skin.json")
      .catch((error) => {
        throw new Error("không nạp được bảng thành phần giao diện (" + error.message + ")");
      })
      .then(Bt);
    A.catch(() => {
      A = null;
    });
  }
  return A;
}
function cn(goButton, close, a3 = {}) {
  return D(goButton, Re(goButton, close, a3));
}
async function Re(goButton, close, a3) {
  try {
    let a4 = await Ft(close),
      a5 = (a9) => a4 && a4.find((item) => item.part === a9 && item.file),
      a6 = a5("upImage");
    if (!a6) {
      d.warn("art", "thành phần " + close + " không có hình trong SWF");
      return false;
    }
    let a7 = a5("overImage"),
      a8 = a5("downImage");
    return Ae(
      goButton,
      a6.file,
      {
        up: a6.name,
        over: a7 && a7.file === a6.file ? a7.name : undefined,
        down: a8 && a8.file === a6.file ? a8.name : undefined,
      },
      { mode: a6.grid ? "slice" : "background", ...a3, grid: a6.grid },
    );
  } catch (error) {
    d.warn("art", error.message);
    return false;
  }
}
function un(tip, a2, a3 = {}) {
  return D(tip, Oe(tip, a2, a3));
}
async function Oe(tip, close, a3) {
  try {
    let a4 = await Ft(close),
      a5 = a4 && a4.find((item) => item.part === "backgroundImage" && item.file);
    return a5
      ? $e(tip, a5.file, a5.name, { ...a3, grid: a3.grid || a5.grid })
      : (d.warn("art", "thành phần " + close + " không có ảnh nền trong SWF"), false);
  } catch (error) {
    d.warn("art", error.message);
    return false;
  }
}
async function Ne(bytes) {
  if (
    bytes.length >= 2 &&
    bytes[0] === 31 &&
    bytes[1] === 139 &&
    typeof DecompressionStream == "function"
  ) {
    let a2 = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
    return JSON.parse(await new Response(a2).text());
  }
  return JSON.parse(new TextDecoder().decode(bytes));
}
async function zt(file, hinh) {
  if ((await rt("art")) === "enc") {
    let key = F(),
      a4 = file === null ? null : l(file);
    if (file !== null && !a4) {
      return Lt(hinh);
    }
    let a5 =
      file === null
        ? a0(ART + "skin.json")
        : T(a4.file, a4.rest ? a4.rest + "/index.json" : "index.json");
    try {
      let response = await fetch(getSrc("/" + a5));
      if (response.ok && key) {
        return await Ne(m(key, await response.arrayBuffer()));
      }
    } catch {}
  }
  return Lt(hinh);
}
async function Lt(hinh) {
  let response = await fetch(getSrc(hinh));
  if (!response.ok) {
    throw new Error("HTTP " + response.status);
  }
  return response.json();
}
function Dt() {
  return u("art") && !s();
}
var map7 = new Map();
o(() => {
  map5.clear();
  A = null;
});
function je(file) {
  let a2 = map7.get(file);
  if (!a2) {
    a2 = fetch(getSrc("/art/" + ut(file) + "/index.json"))
      .then((response) => {
        if (!response.ok) {
          throw new Error(
            "không nạp được danh sách hình của " + file + " (HTTP " + response.status + ")",
          );
        }
        return response.json();
      })
      .then((result) => Ut(file, result));
    a2.catch(() => map7.delete(file));
    map7.set(file, a2);
  }
  return a2;
}
var at = null;
async function Ft(close) {
  if (Dt()) {
    if (!at) {
      at = fetch(getSrc("/art/skin.json"))
        .then((response) => (response.ok ? response.json() : { components: [] }))
        .then(Bt, () => new Map());
    }
    let a2 = (await at).get(close);
    if (a2) {
      return a2;
    }
  }
  return (await Te()).get(close);
}
export { $e, Ae, Ct, Ee, LABELS, buildBox, cn, getCancelShow, getSrc3, tn, un, ye };
