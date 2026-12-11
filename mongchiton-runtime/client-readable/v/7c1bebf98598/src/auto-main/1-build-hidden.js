import "../core/keep-screen-awake.js";
import "../core/saved-login.js";
import "../core/api-client.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import {
  A as getHref,
  e as n,
  i as VLCM_O,
  n as VLCM_O_CHON,
  p as w,
  q as y,
} from "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
import { ye } from "./2-build-dk-dong.js";
var VLCM_BAN_NEN3D = "vlcm_ban_nen3d";
var ia = 1000 / 30;
var VALUE_4 = 4;
var re = (cssMThanhTuuCss) => new URL(getHref(cssMThanhTuuCss), document.baseURI).href;
var vertexShader =
  "attribute vec3 aSeed; uniform float uTime; uniform float uSize; varying float vA;\nvoid main() {\nvec3 p = position;\np.y = mod(p.y + uTime * (0.12 + 0.2 * aSeed.x) + 4.5, 9.0) - 4.5;\np.x += sin(uTime * 0.4 + aSeed.y * 6.2832) * 0.25;\nvec4 mv = modelViewMatrix * vec4(p, 1.0);\ngl_Position = projectionMatrix * mv;\ngl_PointSize = uSize * (0.5 + aSeed.z) * (10.0 / -mv.z);\nvA = (0.35 + 0.65 * aSeed.z) * (0.6 + 0.4 * sin(uTime * 1.3 + aSeed.x * 9.0));\n}";
var fragmentShader =
  "precision mediump float; varying float vA;\nvoid main() {\nfloat d = length(gl_PointCoord - 0.5);\ngl_FragColor = vec4(1.0, 0.82, 0.45, smoothstep(0.5, 0.0, d) * vA);\n}";
function ua(A) {
  try {
    let context = A.createElement("canvas").getContext("webgl"),
      extension = context && context.getExtension("WEBGL_lose_context");
    if (extension) {
      extension.loseContext();
    }
    return !!context;
  } catch {
    return false;
  }
}
function buildHidden(A) {
  let C = window,
    D = document,
    tatHieuUng = false;
  try {
    tatHieuUng = C.localStorage.getItem(VLCM_BAN_NEN3D) === "0";
  } catch {
    tatHieuUng = false;
  }
  let record = {
      banDung: false,
      raf: 0,
      last: 0,
      t0: 0,
      khung: 0,
      ve: null,
      canvas: null,
      loi: "",
    },
    matches = C.matchMedia && C.matchMedia("(prefers-reduced-motion: reduce)").matches,
    J = () => !!record.ve && !D.hidden && !record.banDung && !tatHieuUng && !matches;
  function K(last) {
    record.raf = 0;
    if (J()) {
      record.raf = C.requestAnimationFrame(K);
      if (!(last - record.last < ia - 1)) {
        record.last = last;
        record.khung++;
        record.ve(last);
      }
    }
  }
  function buildHidden() {
    if (record.canvas) {
      record.canvas.classList.toggle("ab-hidden", tatHieuUng);
    }
    if (J() && !record.raf) {
      record.raf = C.requestAnimationFrame(K);
    }
  }
  D.addEventListener("visibilitychange", buildHidden);
  if (ua(D)) {
    import(re("vendor/three/three.module.min.js"))
      .then((result) => buildNen(result))
      .catch((error) => {
        record.loi = String((error && error.message) || error);
      });
  } else {
    record.loi = "không có WebGL";
  }
  async function N(result, cssMThanhTuuCss) {
    let async = await new result.TextureLoader().loadAsync(re(cssMThanhTuuCss));
    async.minFilter = result.LinearFilter;
    async.generateMipmaps = false;
    return async;
  }
  async function buildNen(result) {
    let canvas = D.createElement("canvas");
    canvas.className = "ab-nen-3d";
    let a0;
    try {
      a0 = new result.WebGLRenderer({
        canvas: canvas,
        antialias: false,
        alpha: false,
        powerPreference: "low-power",
      });
    } catch {
      record.loi = "không có WebGL";
      return;
    }
    a0.setPixelRatio(1);
    if ("outputColorSpace" in a0 && result.LinearSRGBColorSpace) {
      a0.outputColorSpace = result.LinearSRGBColorSpace;
    }
    let a1 = C.innerWidth < C.innerHeight,
      [map, second] = await Promise.all([
        N(result, "img/brand/web-bg-" + (a1 ? "mobile" : "pc") + ".webp"),
        N(result, "img/brand/web-cloud.webp"),
      ]),
      a4 = new result.Scene(),
      a5 = new result.PerspectiveCamera(40, 1, 0.1, 50),
      a6 = new result.Mesh(
        new result.PlaneGeometry(1, 1),
        new result.MeshBasicMaterial({ map: map, color: new result.Color(0.5, 0.55, 0.5) }),
      );
    a4.add(a6);
    let a7 = [
        [2.5, 0.42, 0.01, -1.6],
        [5.2, 0.28, 0.018, -1.9],
      ].map(([first, opacity, toc, y]) => {
        let map = second.clone();
        map.wrapS = result.RepeatWrapping;
        map.needsUpdate = true;
        let am = new result.Mesh(
          new result.PlaneGeometry(1, 1),
          new result.MeshBasicMaterial({
            map: map,
            transparent: true,
            opacity: opacity,
            depthWrite: false,
            color: new result.Color(1, 0.93, 0.8),
          }),
        );
        am.position.set(0, y, first);
        am.userData = { toc: toc, y: y };
        a4.add(am);
        return am;
      }),
      a8 = 110,
      floats = new Float32Array(a8 * 3),
      floats2 = new Float32Array(a8 * 3);
    for (let index = 0; index < a8; index++) {
      floats.set(
        [(Math.random() - 0.5) * 12, (Math.random() - 0.5) * 9, 0.5 + Math.random() * 6.5],
        index * 3,
      );
      floats2.set([Math.random(), Math.random(), Math.random()], index * 3);
    }
    let ac = new result.BufferGeometry();
    ac.setAttribute("position", new result.BufferAttribute(floats, 3));
    ac.setAttribute("aSeed", new result.BufferAttribute(floats2, 3));
    let ad = new result.ShaderMaterial({
      vertexShader: vertexShader,
      fragmentShader: fragmentShader,
      transparent: true,
      depthWrite: false,
      blending: result.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uSize: { value: 7 } },
    });
    a4.add(new result.Points(ac, ad));
    let record2 = { x: 0, y: 0, tx: 0, ty: 0 };
    C.addEventListener(
      "pointermove",
      (event) => {
        record2.tx = (event.clientX / C.innerWidth - 0.5) * 2;
        record2.ty = (event.clientY / C.innerHeight - 0.5) * 2;
      },
      { passive: true },
    );
    function ag() {
      let innerWidth = C.innerWidth,
        innerHeight = C.innerHeight;
      a0.setSize(innerWidth, innerHeight, false);
      a5.aspect = innerWidth / innerHeight;
      a5.updateProjectionMatrix();
      let ak = 20 * Math.tan((a5.fov * Math.PI) / 360) * 1.15,
        max = ak * a5.aspect,
        am = map.image.width / map.image.height;
      a6.scale.set(Math.max(max, ak * am), Math.max(max, ak * am) / am, 1);
      for (let ao of a7) {
        let ap = (10 - ao.position.z) / 10;
        ao.scale.set(max * ap * 1.1, max * ap * 0.45, 1);
      }
    }
    ag();
    C.addEventListener("resize", () => {
      ag();
      if (!J() && record.ve) {
        record.ve(performance.now());
      }
    });
    record.t0 = performance.now();
    record.ve = (ai) => {
      let aj = (ai - record.t0) / 1000;
      record2.x += (record2.tx - record2.x) * 0.05;
      record2.y += (record2.ty - record2.y) * 0.05;
      let ak = 1 - (1 - Math.min(1, aj / 2.2)) ** 3;
      a5.position.set(
        Math.sin(aj * 0.05) * 0.35 + record2.x * 0.3,
        Math.cos(aj * 0.04) * 0.18 - record2.y * 0.18,
        7.6 + 2.4 * ak,
      );
      a5.lookAt(0, 0, 0);
      for (let al of a7) {
        al.material.map.offset.x = (aj * al.userData.toc) % 1;
        al.position.y = al.userData.y + Math.sin(aj * 0.2 + al.position.z) * 0.06;
      }
      ad.uniforms.uTime.value = aj;
      a0.render(a4, a5);
    };
    record.ve(performance.now());
    record.canvas = canvas;
    A.appendChild(canvas);
    C.requestAnimationFrame(() => canvas.classList.add("on"));
    buildHidden();
  }
  return {
    dat(Q) {
      record.banDung = !!Q;
      buildHidden();
    },
    tat(Q) {
      tatHieuUng = !!Q;
      try {
        C.localStorage.setItem(VLCM_BAN_NEN3D, tatHieuUng ? "0" : "1");
      } catch {}
      buildHidden();
    },
    get khongHoTro() {
      return !!record.loi;
    },
    get tatHieuUng() {
      return tatHieuUng;
    },
    get dangChay() {
      return J();
    },
    stats: () => ({
      coWebGL: !!record.ve,
      dangChay: J(),
      banDung: record.banDung,
      tatHieuUng: tatHieuUng,
      khung: record.khung,
      loi: record.loi,
    }),
  };
}
function h2(A, className, body, textContent) {
  let element = document.createElement(A);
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
function hopTick(body, ten, checked, E) {
  let nut = h2("button", "ab-dk-tick", body);
  nut.type = "button";
  nut.setAttribute("role", "checkbox");
  h2("span", "ab-dk-tick-o", nut).setAttribute("aria-hidden", "true");
  h2("span", "ab-dk-tick-chu", nut, ten);
  let record = {
    nut: nut,
    get checked() {
      return nut.getAttribute("aria-checked") === "true";
    },
    set checked(checked) {
      nut.setAttribute("aria-checked", checked ? "true" : "false");
      nut.classList.toggle("on", !!checked);
    },
  };
  record.checked = checked;
  nut.addEventListener("click", () => {
    record.checked = !record.checked;
    E(record.checked);
  });
  return record;
}
var VALUE_6 = 6;
var VALUE_62 = 6;
var VALUE_8 = 8;
var VALUE_4000 = 4000;
var VALUE_90000 = 90000;
var VLCM_BAN_DA_TAB = "vlcm_ban_da_tab";
var VALUE_20000 = 20000;
var ha = 5 * 60000;
var LABELS = [
  "vlcm_saved_login",
  "vlcm_portal_session",
  "vlcm_remember",
  "vlcm_last_account",
  "vlcm_last_play",
];
function St(luu) {
  let C = y(luu);
  return {
    khe: Number(luu.khe) | 0,
    taiKhoan: B(luu.taiKhoan, 64),
    mayChu: Number(luu.mayChu) | 0,
    ten: B(luu.ten, 32),
    bat: luu.bat !== false,
    goi: B(luu.goi, 32),
    sv: C.sv,
    nvTen: C.nvTen,
    kenh: C.kenh,
    kenhKhac: C.kenhKhac,
    nv: C.nv,
    viec: C.viec,
    dsKenh: le(luu.dsKenh, 20, false),
    dsNv: le(luu.dsNv, 12, true),
    tc: C.tc,
    nhoMk: luu.nhoMk === true,
    dnLoi: B(luu.dnLoi, 100),
    tuVaoLai: luu.tuVaoLai !== false,
    toiDaLan: NUMBERS.includes(luu.toiDaLan) ? luu.toiDaLan : VALUE_10,
    rev: pn(luu.rev),
  };
}
function pn(rev) {
  let C = Number(rev);
  return Number.isFinite(C) && C > 0 ? C : 0;
}
var NUMBERS = [10, 5, 3, 0];
var VALUE_10 = 10;
function le(dsKenh, C, D) {
  let list = [];
  for (let G of Array.isArray(dsKenh) ? dsKenh : []) {
    let id = G && Number(G.id);
    if (
      Number.isInteger(id) &&
      id > 0 &&
      id <= 2147483647 &&
      !list.some((item) => item.id === id) &&
      list.length < C
    ) {
      if (D) {
        list.push({ id: id, ten: B(G.ten, 32), cap: Number(G.cap) | 0 });
        continue;
      }
      let J = Number(G.so),
        K = Number(G.tt);
      list.push({
        id: id,
        ten: B(G.ten, 40),
        so: Number.isInteger(J) && J >= 0 ? J : -1,
        tt: Number.isInteger(K) && K >= 0 && K <= 9 ? K : 0,
        day: G.day === true,
      });
    }
  }
  return list;
}
function de(A) {
  let C = A.day ? "Đầy" : ["", "Nhanh", "Khá", "Đông", "Đầy"][A.tt] || "";
  return [A.ten || "Kênh " + A.id, C, !A.day && A.so >= 0 ? A.so + " người" : ""]
    .filter(Boolean)
    .join(" · ");
}
function buildKenh(man) {
  return { "chon-kenh": 2, "chon-nv": 3, "tu-choi": 3, "trong-game": 4 }[man] || 1;
}
function Xt(localStorage) {
  let parsed = null;
  try {
    parsed = JSON.parse((localStorage && localStorage.getItem(VLCM_BAN_DA_TAB)) || "null");
  } catch {
    parsed = null;
  }
  let cells = [];
  for (let luu of parsed && Array.isArray(parsed.cells) ? parsed.cells : []) {
    let J = luu && Number(luu.khe);
    if (
      Number.isInteger(J) &&
      J >= 1 &&
      J <= VALUE_8 &&
      !cells.some((cell) => cell.khe === J) &&
      cells.length < VALUE_8
    ) {
      cells.push(St(luu));
    }
  }
  let E = 0;
  for (let cell of cells) {
    if (cell.bat && ++E > VALUE_62) {
      cell.bat = false;
    }
  }
  let xem =
    parsed && cells.some((cell) => cell.khe === parsed.xem)
      ? parsed.xem
      : cells[0]
        ? cells[0].khe
        : 0;
  return {
    cells: cells,
    xem: xem,
    chuong: !(parsed && parsed.chuong === false),
    xoa: xn(parsed && parsed.xoa),
  };
}
function xn(xoa) {
  let record = {};
  for (let [key, entry] of Object.entries(xoa && typeof xoa == "object" ? xoa : {})) {
    if (Number(key) >= 1 && Number(key) <= VALUE_8 && pn(entry)) {
      record[Number(key)] = pn(entry);
    }
  }
  return record;
}
function ge(record) {
  let xoa = xn(record.xoa);
  return JSON.stringify({
    cells: record.cells.map(St),
    xem: record.xem,
    chuong: record.chuong,
    ...(Object.keys(xoa).length ? { xoa: xoa } : {}),
  });
}
function ma(localStorage, record) {
  try {
    localStorage.setItem(VLCM_BAN_DA_TAB, ge(record));
  } catch {}
}
function Ln(localStorage, C, map, E = false) {
  let G = Xt(localStorage),
    xoa = { ...G.xoa };
  for (let [key, entry] of Object.entries(xn(C.xoa))) {
    xoa[key] = Math.max(xoa[key] || 0, entry);
  }
  let rev =
      Math.max(
        Date.now(),
        ...[...G.cells, ...C.cells].map((item) => item.rev),
        ...Object.values(xoa),
      ) + 1,
    set = new Set(C.cells.map((cell) => cell.khe));
  if (!E) {
    for (let key of map.keys()) {
      if (!set.has(key)) {
        xoa[key] = rev;
      }
    }
  }
  let map2 = new Map();
  for (let cell of C.cells) {
    map2.set(
      cell.khe,
      !E && map.get(cell.khe) !== JSON.stringify(cell) ? { ...cell, rev: rev } : cell,
    );
  }
  for (let cell of G.cells) {
    let a3 = map2.get(cell.khe);
    if (!a3 || cell.rev >= a3.rev) {
      map2.set(cell.khe, cell);
    }
  }
  let cells = [];
  for (let a4 of [...C.cells, ...G.cells].map((item) => item.khe)) {
    let a5 = map2.get(a4);
    if (a5 && !cells.includes(a5) && !(xoa[a4] >= a5.rev)) {
      cells.push(a5);
      delete xoa[a4];
    }
  }
  cells.splice(VALUE_8);
  let xem = C.xem === undefined ? G.xem : C.xem,
    xem2 = cells.some((cell) => cell.khe === xem) ? xem : cells[0] ? cells[0].khe : 0,
    record = {
      cells: cells,
      xem: xem2,
      chuong: C.chuong === undefined ? G.chuong : C.chuong,
      xoa: xoa,
    },
    item = null;
  try {
    item = localStorage.getItem(VLCM_BAN_DA_TAB);
  } catch {
    item = null;
  }
  if (item !== ge(record)) {
    ma(localStorage, record);
  }
  return { ...record, goc: new Map(cells.map((cell) => [cell.khe, JSON.stringify(cell)])) };
}
function be(localStorage, cell) {
  try {
    localStorage.setItem(n(VLCM_O_CHON, cell.khe), JSON.stringify(y(cell)));
  } catch {}
}
function B(A, C) {
  return typeof A == "string" ? A.slice(0, C) : "";
}
function Zt(A) {
  for (let index = 1; index <= VALUE_62; index++) {
    if (!A.some((item) => item.khe === index)) {
      return index;
    }
  }
  return 0;
}
function getSrc(khe, localStorage, D = false) {
  let flag = false;
  try {
    flag = !!(localStorage && localStorage.getItem(n("vlcm_last_play", khe)));
  } catch {
    flag = false;
  }
  return flag ? "/choi/?o=" + khe : "/?o=" + khe + (D ? "&tu=1" : "");
}
function ke(event, origin, D) {
  if (
    !event ||
    !w(event.origin, origin) ||
    !event.data ||
    event.data.vlcm !== VLCM_O ||
    typeof event.data.lenh != "string"
  ) {
    return null;
  }
  let E = D.find((item) => item.win() === event.source);
  return E ? E.cell : null;
}
function buildDanh(data) {
  switch (data && data.loai) {
    case "chet":
      return "Nhân vật đã chết";
    case "bi-danh":
      return "Bị đánh" + (data.ten ? " bởi " + B(data.ten, 32) : "");
    case "mat-ket-noi":
      return data.ketNoi === "bi-da"
        ? ye(data.lyDo)
        : data.ketNoi === "noi-lai"
          ? "Mất kết nối, đang nối lại"
          : "Mất kết nối";
    case "tui-day":
      return "Túi đầy";
    case "tin-rieng":
      return (
        "Tin riêng" +
        (data.tu ? " từ " + B(data.tu, 32) : "") +
        (data.noiDung ? ":\x20" + B(data.noiDung, 120) : "")
      );
    case "do-quy":
      return (
        (data.cach === "nhat" ? "Nhặt được đồ quý" : "Đồ quý rơi gần") +
        (data.ten ? ":\x20" + B(data.ten, 40) : "")
      );
    case "bao-vat":
      return "Nhặt được Bảo Vật" + (data.ten ? ":\x20" + B(data.ten, 40) : "");
    case "tro-chien":
      return B(data.chu, 100) ? "Trợ chiến: " + B(data.chu, 100) : "";
    default:
      return "";
  }
}
export {
  B,
  LABELS,
  Ln,
  NUMBERS,
  St,
  VALUE_10,
  VALUE_20000,
  VALUE_4,
  VALUE_4000,
  VALUE_6,
  VALUE_62,
  VALUE_8,
  VALUE_90000,
  VLCM_BAN_DA_TAB,
  Xt,
  Zt,
  be,
  buildDanh,
  buildHidden,
  buildKenh,
  de,
  getSrc,
  h2,
  ha,
  hopTick,
  ke,
};
