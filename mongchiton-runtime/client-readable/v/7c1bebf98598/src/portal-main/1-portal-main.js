import "../login/server-list.js";
import "../core/screen-orientation.js";
import "../login/launcher-download.js";
import "../login/portal-login-panel.js";
import "../ui-kit/scrollbar.js";
import "../ui-kit/login-buttons.js";
import "../shops/discord-link.js";
import "../login/character-creation.js";
import "../character/avatar-head-url.js";
import "../ui-kit/touch-mode.js";
import "../ui-kit/alert-dialog.js";
import "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/saved-login.js";
import "../core/api-client.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import { A as getHref } from "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
var href = new URL("../../vendor/three/three.module.min.js", import.meta.url).href;
var VALUE_26 = 26;
var VALUE_90 = 90;
var LABELS = ["shaolin", "taohua", "quanzhen", "gumu"];
var no = { shaolin: 1026 / 1389, taohua: 762 / 1218, quanzhen: 1063 / 1180, gumu: 903 / 1278 };
var NUMBERS = { shaolin: 0.9, taohua: 1, quanzhen: 1, gumu: 0.9 };
var NUMBERS2 = { shaolin: 0.04, taohua: 0, quanzhen: 0, gumu: 0.04 };
var NUMBERS3 = { shaolin: 0, gumu: 0, taohua: 1, quanzhen: 1 };
var NUMBERS4 = { shaolin: 0.7, gumu: 0.7, taohua: 1, quanzhen: 1 };
var NUMBERS5 = { wide: 0.38, tall: 0.5 };
var VALUE_1_06 = 1.06;
var VALUE_1_3 = 1.3;
var VALUE_64 = 64;
var co = {
  shaolin: { rim: [1, 0.78, 0.48], glow: [1, 0.62, 0.32] },
  quanzhen: { rim: [0.86, 0.94, 1], glow: [0.62, 0.82, 1] },
  gumu: { rim: [1, 0.8, 0.5], glow: [1, 0.58, 0.36] },
  taohua: { rim: [1, 0.86, 0.9], glow: [1, 0.62, 0.72] },
};
var getSrc = (ad) => getHref("img/brand/" + ad);
var nt = {
  bg: { pc: "web-bg-pc", mobile: "web-bg-mobile", formats: ["avif", "webp", "jpg"] },
  cloud: "web-cloud",
  hero: (daNhanTrangThaiTangThem, small) =>
    "web-hero-" + daNhanTrangThaiTangThem + (small ? "-m" : ""),
  title: (daNhanTrangThaiTangThem) => "web-title-" + daNhanTrangThaiTangThem,
  face: (ad) => "web-face-" + ad,
};
function uo(ad = {}) {
  let af = !!ad.touch || Math.min(ad.width || 1920, ad.height || 1080) < 600,
    ag = (ad.cores > 0 && ad.cores <= 4) || (ad.memGB > 0 && ad.memGB <= 3),
    dpr = ad.dpr || 1,
    record;
  if (ad.force === "low" || (af && ag)) {
    record = {
      tier: "low",
      pixelRatio: Math.min(dpr, 1.25),
      petals: 36,
      motes: 18,
      mist: 1,
      rays: false,
      cloud: false,
    };
  } else {
    if (ad.force === "mid" || af || ag) {
      record = {
        tier: "mid",
        pixelRatio: Math.min(dpr, 2),
        petals: 70,
        motes: 30,
        mist: 2,
        rays: true,
        cloud: true,
      };
    } else {
      record = {
        tier: "high",
        pixelRatio: Math.min(dpr, 2),
        petals: 130,
        motes: 56,
        mist: 2,
        rays: true,
        cloud: true,
      };
    }
  }
  record.small =
    record.tier === "low" || Math.max(ad.width || 1920, ad.height || 1080) * dpr < 1300;
  record.animate = !ad.reducedMotion;
  if (!record.animate) {
    record.petals = 0;
    record.motes = 0;
  }
  return record;
}
var Dt = (enter) => Math.max(0, Math.min(1, enter));
var Bt = (enter) => 1 - Math.pow(1 - Dt(enter), 3);
var ho = (phase) => {
  let af = Dt(phase);
  return af < 0.5 ? 4 * af * af * af : 1 - Math.pow(-2 * af + 2, 3) / 2;
};
var Ot = (ad, af, phase) => ad + (af - ad) * phase;
var It = (ad, af, phase) => [
  Ot(ad[0], af[0], phase),
  Ot(ad[1], af[1], phase),
  Ot(ad[2], af[2], phase),
];
var NUMBERS6 = { fade: 1.3, dolly: 3.4, hero: 0.5, title: 1.7 };
var VALUE_1_25 = 1.25;
var VALUE_1_1 = 1.1;
var VALUE_0_15 = 0.15;
var PortalMain = class {
  constructor(ad, party = "") {
    this.q = ad;
    this.t = 0;
    this.introAt = null;
    this.phase = 0;
    this.phaseTo = 0;
    this.burst = 0;
    this.pointer = { x: 0, y: 0, tx: 0, ty: 0, active: false };
    this.favorite = LABELS.includes(party) ? party : "";
    this.heroes = LABELS.map((key, index) => ({ key: key, delay: index * VALUE_0_15, enter: 0 }));
    this.titles = LABELS.map((key, index) => ({ key: key, delay: index * VALUE_0_15, enter: 0 }));
    this.ready = new Set();
    this.sway = false;
  }
  start() {
    if (
      this.introAt === null &&
      ((this.introAt = this.q.animate ? this.t : this.t - 10), !this.q.animate)
    ) {
      for (let ad of [...this.heroes, ...this.titles]) {
        ad.enter = 1;
      }
    }
  }
  get intro() {
    return this.introAt === null ? 0 : this.t - this.introAt;
  }
  setPointer(ad, af) {
    this.pointer.tx = Math.max(-1, Math.min(1, ad));
    this.pointer.ty = Math.max(-1, Math.min(1, af));
    this.pointer.active = true;
  }
  update(ad) {
    this.t += ad;
    let pointer = this.pointer,
      ag = 1 - Math.exp(-ad * 2.2),
      ah = pointer.active || !this.sway ? 0 : 1,
      ai = pointer.tx + ah * 0.35 * Math.sin(this.t * 0.11),
      aj = pointer.ty + ah * 0.2 * Math.sin(this.t * 0.083 + 1.3);
    pointer.x += (ai - pointer.x) * ag;
    pointer.y += (aj - pointer.y) * ag;
    this.phase += (this.phaseTo - this.phase) * (1 - Math.exp(-ad * 1.1));
    this.burst *= Math.exp(-ad * 1.8);
    let intro = this.intro,
      al = this.introAt !== null;
    for (let am of [this.heroes, this.titles]) {
      let an = am === this.titles,
        title = an ? NUMBERS6.title : NUMBERS6.hero;
      for (let aq of am) {
        if (al && this.ready.has(aq.key) && intro >= title + aq.delay) {
          aq.enter = Math.min(1, aq.enter + ad / (an ? VALUE_1_1 : VALUE_1_25));
        }
      }
    }
  }
  get busy() {
    let pointer = this.pointer,
      af = (ag) => this.ready.has(ag.key) && ag.enter < 1;
    return (
      this.intro < NUMBERS6.dolly + 0.2 ||
      Math.abs(this.phaseTo - this.phase) > 0.002 ||
      this.burst > 0.01 ||
      this.heroes.some(af) ||
      this.titles.some(af) ||
      Math.abs(pointer.tx - pointer.x) > 0.002 ||
      Math.abs(pointer.ty - pointer.y) > 0.002
    );
  }
  camera() {
    let intro = this.intro,
      phase = ho(this.phase),
      ag = Bt(intro / NUMBERS6.dolly);
    return {
      zoom: 1 + 0.12 * (1 - ag) + 0.045 * phase + 0.03 * this.burst,
      tilt: -0.07 * (1 - ag) + 0.025 * phase,
      fade: this.introAt === null ? 1 : 1 - Bt(intro / NUMBERS6.fade),
      phase: phase,
    };
  }
  static look(ad, af) {
    let ag = af ? Dt(ad.enter) : Bt(ad.enter);
    return {
      alpha: af ? Math.min(1, ad.enter * 3) : ag,
      blur: (1 - ag) * (af ? 0 : 4.5),
      dx: af ? 0 : -(1 - ag) * 0.09,
      scale: af ? 1 : 1.035 - 0.035 * ag,
      reveal: af ? ag : 1,
    };
  }
};
function mo(box, af = {}, favorite = "") {
  if (box.hidden) {
    return LABELS.map((key) => {
      let record = { x: box.x, y: box.y + box.h, w: 0, h: 0 };
      return {
        key: key,
        ...record,
        title: null,
        glow: { ...record },
        layer: NUMBERS3[key],
        depth: NUMBERS4[key],
        favorite: false,
      };
    });
  }
  let tall = box.portrait ? NUMBERS5.tall : NUMBERS5.wide,
    ai = LABELS.map((key) => {
      let h = NUMBERS[key] * (key === favorite ? VALUE_1_06 : 1),
        heroe = (af.heroes && af.heroes[key]) || no[key];
      return { key: key, h: h, w: h * heroe, aspect: heroe };
    }),
    aj = Array.isArray(box.zones) && box.zones.length === 2,
    zones = aj ? box.zones : [box],
    al = (aj ? [ai.slice(0, 2), ai.slice(2)] : [ai]).map((item, index) => {
      let centers = [item[0].w / 2];
      for (let index = 1; index < item.length; index++) {
        centers.push(centers[index - 1] + ((item[index - 1].w + item[index].w) / 2) * (1 - tall));
      }
      let total = centers[centers.length - 1] + item[item.length - 1].w / 2,
        at = Math.max(...item.map((item) => item.h + NUMBERS2[item.key]));
      return {
        g: item,
        centers: centers,
        total: total,
        fit: Math.min(zones[index].h / at, zones[index].w / total),
      };
    }),
    am = Math.max(1, Math.min(...al.map((item) => item.fit))),
    list = [];
  al.forEach((item, index) => {
    let zone = zones[index],
      as = zone.x + (zone.w - item.total * am) / 2,
      at = zone.y + zone.h;
    item.g.forEach((item2, index) => {
      let h = item2.h * am,
        w = item2.w * am,
        x = as + item.centers[index] * am - w / 2,
        y = at - NUMBERS2[item2.key] * am - h,
        title = (af.titles && af.titles[item2.key]) || 3.4,
        w2 = Math.min(w * (1 - tall) * 0.95, 320),
        title2 = { x: x + w / 2 - w2 / 2, y: y + h - w2 / title - h * 0.01, w: w2, h: w2 / title },
        glow = { x: x + w / 2 - h * 0.62, y: y + h - h * 1.02, w: h * 1.24, h: h };
      list.push({
        key: item2.key,
        x: x,
        y: y,
        w: w,
        h: h,
        title: title2,
        glow: glow,
        layer: NUMBERS3[item2.key],
        depth: NUMBERS4[item2.key],
        favorite: item2.key === favorite,
      });
    });
  });
  if (list.some((item) => item.title.w < VALUE_64)) {
    for (let ap of list) {
      ap.title = null;
    }
  }
  return list;
}
function Wt(view, box, ag, ah, pointer) {
  let w = view.w,
    h = view.h,
    portrait = !!box.portrait,
    am = 1.1,
    an = ag.bg || 1.22,
    w2 = w * am,
    h2 = w2 / an;
  if (h2 < h * am) {
    h2 = h * am;
    w2 = h2 * an;
  }
  w2 *= ah.zoom;
  h2 *= ah.zoom;
  let ar = (portrait ? 0.5 : 0.47) + ah.tilt,
    as = portrait ? 0.5 : 0.5 + 0.02 * ah.phase,
    x = w / 2 - as * w2 - pointer.x * w * 0.008,
    y = h / 2 - ar * h2 + pointer.y * h * 0.006;
  x = Math.min(0, Math.max(w - w2, x));
  y = Math.min(0, Math.max(h - h2, y));
  let record = { x: x, y: y, w: w2, h: h2 },
    heroes = mo(box, ag, ag.favorite || ""),
    x2 = Math.min(...heroes.map((heroe) => heroe.x)),
    ay = Math.max(...heroes.map((heroe) => heroe.x + heroe.w)),
    y2 = Math.min(...heroes.map((heroe) => heroe.y)),
    aA = Math.max(...heroes.map((heroe) => heroe.y + heroe.h)),
    group = { x: x2, y: y2, w: ay - x2, h: aA - y2 },
    w3 = w * 1.35,
    cloud = portrait
      ? { x: -w * 0.18 - pointer.x * w * 0.03, y: box.y + box.h - w3 * 0.22, w: w3, h: w3 * 0.427 }
      : {
          x: -w * 0.15 - pointer.x * w * 0.03,
          y: h - w3 * 0.19 + pointer.y * h * 0.01,
          w: w3,
          h: w3 * 0.427,
        };
  return { bg: record, heroes: heroes, group: group, cloud: cloud, portrait: portrait };
}
function Ie(view, heroe, pointer) {
  return {
    x: pointer.x * view.w * 0.012 * heroe.depth,
    y: -pointer.y * view.h * 0.008 * heroe.depth,
  };
}
function zt(bgAspect, heroImg, titleImg, favorite) {
  let heroes = {},
    titles = {};
  for (let [first, second] of heroImg) {
    heroes[first] = second.aspect;
  }
  for (let [first, second] of titleImg) {
    titles[first] = second.aspect;
  }
  return { bg: bgAspect, heroes: heroes, titles: titles, favorite: favorite };
}
var format = "";
function go(doc, af, ag, fetchPriority) {
  let ai = format && ag.includes(format) ? [format, ...ag.filter((item) => item !== format)] : ag;
  return new Promise((resolve, reject) => {
    let al = 0,
      onerror = () => {
        if (al >= ai.length) {
          reject(new Error("không nạp được " + af));
          return;
        }
        let an = ai[al++],
          image = new Image();
        image.crossOrigin = "anonymous";
        image.decoding = "async";
        if (fetchPriority) {
          image.fetchPriority = fetchPriority;
        }
        image.onload = () => {
          if (!format && an !== "jpg") {
            format = an;
          }
          let aq = () => resolve(image);
          if (typeof image.decode == "function") {
            image.decode().then(aq, aq);
          } else {
            aq();
          }
        };
        image.onerror = onerror;
        image.src = getSrc(af + "." + an);
      };
    onerror();
  });
}
var PortalMain2 = class {
  constructor(doc, af) {
    this.doc = doc;
    this.q = af;
    this.cache = new Map();
  }
  get(ad, af = ["avif", "webp"], fetchPriority = "") {
    if (!this.cache.has(ad)) {
      let ah = go(this.doc, ad, af, fetchPriority);
      ah.catch(() => {});
      this.cache.set(ad, ah);
    }
    return this.cache.get(ad);
  }
  bg(bgPortrait) {
    let af = nt.bg;
    return this.get(bgPortrait ? af.mobile : af.pc, af.formats, "high");
  }
  hero(daNhanTrangThaiTangThem, small) {
    return this.get(nt.hero(daNhanTrangThaiTangThem, this.q.small), undefined, small);
  }
  title(daNhanTrangThaiTangThem, small) {
    return this.get(nt.title(daNhanTrangThaiTangThem), undefined, small);
  }
};
var vertexShader =
  "\nuniform vec4 uRect;\nuniform vec2 uView;\nvarying vec2 vUv;\nvarying vec2 vScr;\nvoid main() {\nvUv = uv;\nvec2 p = vec2(uRect.x + uv.x * uRect.z, uRect.y + (1.0 - uv.y) * uRect.w);\nvScr = vec2(p.x / uView.x, 1.0 - p.y / uView.y);\ngl_Position = vec4(vScr * 2.0 - 1.0, 0.0, 1.0);\n}";
var fragmentShader =
  "\nprecision highp float;\nuniform sampler2D uMap;\nuniform sampler2D uNoise;\nuniform vec2 uPointer, uSun, uAspect;\nuniform float uTime, uPhase, uPar, uRays, uBurst;\nuniform vec3 uSunColor;\nvarying vec2 vUv;\nvarying vec2 vScr;\nvoid main() {\nvec2 uv = vUv;\nfloat lumB = dot(texture2D(uMap, uv, 6.0).rgb, vec3(0.3, 0.59, 0.11));\nfloat side = pow(abs(uv.x - 0.5) * 2.0, 2.0);\nfloat depth = clamp(0.5 * (1.0 - uv.y) + 0.3 * side + 1.1 * (0.76 - lumB), 0.0, 1.0);\nuv += uPointer * (depth - 0.35) * uPar;\nvec3 c = texture2D(uMap, uv, 0.35 + depth * 0.8).rgb;\nfloat l = dot(c, vec3(0.299, 0.587, 0.114));\nc = mix(vec3(l), c, 1.1);\nc = (c - 0.5) * 1.18 + 0.43;\nvec3 shade = mix(vec3(0.84, 0.94, 1.0), vec3(0.9, 0.82, 0.95), uPhase);\nvec3 light = mix(vec3(1.07, 1.0, 0.86), vec3(1.12, 0.9, 0.74), uPhase);\nc *= mix(shade, light, smoothstep(0.15, 0.85, l));\nc *= 0.95 - 0.1 * uPhase;\nvec2 d = (vScr - uSun) * uAspect;\nfloat r = length(d);\nfloat far = 1.0 - depth * 0.7;\nc += uSunColor * (0.1 * exp(-r * 3.0) + 0.09 * exp(-r * 10.0)) * far * (1.0 + uBurst * 2.5);\nfloat ang = atan(d.y, d.x) / 6.2832 * 7.0;\nfloat ray = texture2D(uNoise, vec2(ang, uTime * 0.012)).r * texture2D(uNoise, vec2(ang * 1.7 + 0.3, -uTime * 0.008)).g;\nc += uSunColor * smoothstep(0.2, 0.55, ray) * exp(-r * 2.2) * far * uRays * 0.13;\ngl_FragColor = vec4(c, 1.0);\n}";
var fragmentShader2 =
  "\nprecision highp float;\nuniform sampler2D uNoise;\nuniform float uTime, uAlpha, uSpeed, uSeed;\nuniform vec3 uColor;\nvarying vec2 vUv;\nvoid main() {\nvec2 p = vec2(vUv.x * 1.6 + uTime * uSpeed + uSeed, vUv.y * 0.55 + uSeed * 0.37);\nfloat n = texture2D(uNoise, p).r * 0.62 + texture2D(uNoise, p * 2.1 + vec2(uTime * uSpeed * 1.6, uSeed)).g * 0.38;\nfloat edge = smoothstep(0.0, 0.45, vUv.y) * smoothstep(1.0, 0.5, vUv.y) * smoothstep(0.0, 0.1, vUv.x) * smoothstep(1.0, 0.9, vUv.x);\nfloat a = smoothstep(0.32, 0.78, n) * edge * uAlpha;\ngl_FragColor = vec4(uColor * a, a);\n}";
var fragmentShader3 =
  "\nprecision highp float;\nuniform vec3 uColor;\nuniform float uPower;\nvarying vec2 vUv;\nvoid main() {\nvec2 q = (vUv - vec2(0.5, 0.55)) * vec2(2.0, 2.2);\nfloat d = dot(q, q);\nfloat a = (exp(-d * 2.4) * 0.8 + exp(-d * 9.0) * 0.4) * uPower;\ngl_FragColor = vec4(uColor * a, 0.0);\n}";
var fragmentShader4 =
  "\nprecision highp float;\nuniform sampler2D uMap;\nuniform float uAlpha, uBlur, uBreath;\nuniform vec2 uTexel, uLight;\nuniform vec3 uRim;\nvarying vec2 vUv;\nvoid main() {\nvec4 c = texture2D(uMap, vUv, uBlur);\nif (c.a < 0.003) { discard; }\nfloat aL = texture2D(uMap, vUv + uLight * uTexel * 3.5, uBlur).a;\nfloat rim = smoothstep(0.15, 0.9, c.a - aL) * c.a;\nvec3 col = c.rgb;\nfloat l = dot(col, vec3(0.299, 0.587, 0.114));\ncol = mix(col, col * vec3(1.03, 0.99, 0.93), 0.7);\ncol = (col - 0.5 * c.a) * 1.04 + 0.5 * c.a;\ncol += uRim * rim * 0.32;\ncol *= mix(0.86, 1.04, smoothstep(0.0, 0.7, vUv.y));\ngl_FragColor = vec4(col, c.a) * uAlpha;\n}";
export {
  Ie,
  It,
  LABELS,
  NUMBERS3,
  PortalMain,
  PortalMain2,
  VALUE_1_3,
  VALUE_26,
  VALUE_90,
  Wt,
  co,
  format,
  fragmentShader,
  fragmentShader2,
  fragmentShader3,
  fragmentShader4,
  href,
  nt,
  uo,
  vertexShader,
  zt,
};
