import { n as c, o as d } from "../ui-kit/mobile-window.js";
var D = [
    { id: "joy", x: 217, y: 383, w: 190, h: 190, ax: "l" },
    { id: "auto", x: 20, y: 132, w: 60, h: 60, ax: "l" },
    { id: "tuchoi", x: 20, y: 214, w: 60, h: 67, ax: "l" },
    { id: "jump", x: 20, y: 296, w: 60, h: 60, ax: "l" },
    { id: "act", x: 444, y: 588, w: 60, h: 60, ax: "c" },
    { id: "sit", x: 522, y: 588, w: 60, h: 60, ax: "c" },
    { id: "buff", x: 920, y: 312, w: 50, h: 50, ax: "r", tat: 1 },
    { id: "pick", x: 1060, y: 242, w: 50, h: 50, ax: "r" },
    { id: "ride", x: 1130, y: 242, w: 50, h: 50, ax: "r" },
    { id: "lock", x: 953, y: 477, w: 50, h: 50, ax: "r", cum: 1 },
    { id: "kc", x: 1190, y: 297, w: 74, h: 74, ax: "r" },
    { id: "s0", x: 1112, y: 555, w: 106, h: 106, ax: "r", cum: 1, o10: 1 },
    { id: "s1", x: 1015, y: 635, w: 74, h: 74, ax: "r", cum: 1, o10: 1 },
    { id: "s2", x: 1015, y: 550, w: 74, h: 74, ax: "r", cum: 1, o10: 1 },
    { id: "s3", x: 1100, y: 465, w: 74, h: 74, ax: "r", cum: 1, o10: 1 },
    { id: "s4", x: 1185, y: 465, w: 74, h: 74, ax: "r", cum: 1, o10: 1 },
    { id: "s5", x: 930, y: 635, w: 74, h: 74, ax: "r", cum: 1, o10: 1 },
    { id: "s6", x: 930, y: 550, w: 74, h: 74, ax: "r", cum: 1, o10: 1 },
    { id: "s7", x: 1015, y: 465, w: 74, h: 74, ax: "r", cum: 1, o10: 1 },
    { id: "s8", x: 1100, y: 380, w: 74, h: 74, ax: "r", cum: 1, o10: 1 },
    { id: "s9", x: 1185, y: 380, w: 74, h: 74, ax: "r", cum: 1, o10: 1 },
    { id: "tab", x: 1035, y: 392, w: 50, h: 50, ax: "r", cum: 1 },
    { id: "pk", x: 934, y: 467, w: 50, h: 50, ax: "r", tat: 1 },
    { id: "chain", x: 1100, y: 561, w: 106, h: 106, ax: "r", cum: 1, combo: 1 },
    { id: "spage", x: 1220, y: 545, w: 30, h: 30, ax: "r", cum: 1 },
    { id: "pkf", x: 824, y: 412, w: 74, h: 74, ax: "r", cum: 1 },
    { id: "m0", x: 365, y: 343, w: 50, h: 50, ax: "l" },
    { id: "m1", x: 409, y: 396, w: 50, h: 50, ax: "l" },
    { id: "m2", x: 422, y: 449, w: 50, h: 50, ax: "l" },
    { id: "m3", x: 413, y: 502, w: 50, h: 50, ax: "l" },
    { id: "m4", x: 375, y: 555, w: 50, h: 50, ax: "l" },
  ],
  NUMBERS = { x: 1200, y: 242, w: 50, h: 50 },
  N = { an: [], thuoc: [] },
  VLCM_MHUD_ZEPLIN_V1 = "vlcm_mhud_zeplin_v1",
  NUMBERS2 = {
    joy: 5,
    auto: 5,
    jump: 6,
    buff: 5,
    ride: 5,
    pick: 5,
    lock: 6,
    kc: 6,
    tab: 6,
    pkf: 6,
    act: 5,
    sit: 5,
    s0: 6,
    s1: 6,
    s2: 6,
    s3: 6,
    s4: 6,
    s5: 6,
    s6: 6,
    s7: 6,
    s8: 6,
    s9: 6,
    chain: 6,
    spage: 6,
  },
  VALUE_1280 = 1280,
  VALUE_720 = 720;
function Y(e, f, g, fit) {
  let k = e.x + e.w / 2,
    l = e.y + e.h / 2,
    m = f.k / (g * fit),
    p = e.ax === "r" ? (VALUE_1280 - k) * m : e.ax === "c" ? (f.ex + k) * m : k * m;
  return {
    anchor: "b" + (e.ax === "r" ? "r" : "l"),
    x: Math.round(p),
    y: Math.round((VALUE_720 - l) * m),
  };
}
function tt(float, float2, g, angle) {
  if (!(float > 0 || float2 > 0)) {
    return null;
  }
  let k = ((Number(angle) % 360) + 360) % 360,
    cam = float > float2 ? "l" : float2 > float ? "r" : k === 90 ? "l" : k === 270 ? "r" : "";
  if (!cam) {
    return null;
  }
  let float3 = Math.max(float, float2),
    p = Math.round(VALUE_10 * g * 100) / 100;
  return { sl: p, sr: p, cam: cam, D: (float === float2 ? VALUE_0_8 : 1) * float3, G: float3 };
}
var VALUE_10 = 10,
  VALUE_0_8 = 0.8,
  VALUE_4 = 4,
  VALUE_85 = 85,
  VALUE_1 = 1;
function st(e, ben, g, h) {
  let max = 0;
  if (ben === g.cam && e.t < h / 2 + VALUE_85 && e.b > h / 2 - VALUE_85) {
    max = g.D + VALUE_4;
  }
  for (let l of [e.t, h - e.b]) {
    if (l < g.G) {
      max = Math.max(
        max,
        g.G - Math.sqrt(Math.max(0, (g.G + VALUE_1) ** 2 - (g.G - Math.max(0, l)) ** 2)),
      );
    }
  }
  return Math.max(0, max - e.e);
}
var at = [
  {
    ben: "l",
    hud: [".mkh-nv", ".mkh-pk", ".mkh-nvu", ".mkh-i-tuoi"],
    pad: ["auto", "tuchoi", "jump"],
  },
  { ben: "l", pad: ["joy", "m0", "m1", "m2", "m3", "m4"] },
  { ben: "l", hud: [".mkh-info"] },
  { ben: "r", hud: [".mkh-bd", ".mkh-buff", ".mkh-sub", ".mkh-i-sub-mui"] },
  {
    ben: "r",
    hud: [".mkh-i-nguoi", ".mkh-i-luoi", ".mkh-bd-maintip"],
    pad: D.filter((item) => item.ax === "r").map((item) => item.id),
  },
  { ben: "r", hud: [".mkh-luoi"] },
];
function $(height2, height3) {
  if (height3 > height2 - VALUE_80) {
    height = height3;
  }
  return height > 0 ? Math.min(height2, height) : height2;
}
var VALUE_80 = 80,
  height = 0;
function buildRot(html) {
  let computedStyle = element ? getComputedStyle(element) : null,
    element2 = document.getElementById("ui"),
    rect = element2 ? element2.getBoundingClientRect() : { width: 0, height: 0 },
    visualViewport = window.visualViewport,
    orientation = screen.orientation;
  return [
    html.style.getPropertyValue("--vl-scale"),
    computedStyle
      ? computedStyle.paddingLeft + computedStyle.paddingRight + computedStyle.paddingBottom
      : "",
    orientation ? orientation.angle : window.orientation,
    rect.width,
    rect.height,
    visualViewport ? visualViewport.width + "x" + $(rect.height, visualViewport.height) : "",
    html.classList.contains("vl-rot"),
  ].join("|");
}
var Q = null,
  element = null;
function buildRot2(html, f) {
  if (!element) {
    element = document.createElement("div");
    element.style.cssText =
      "position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:0 env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)";
    document.body.appendChild(element);
  }
  let computedStyle = getComputedStyle(element),
    orientation = screen.orientation,
    angle =
      orientation && Number.isFinite(orientation.angle) ? orientation.angle : window.orientation,
    l = html.classList.contains("vl-rot")
      ? null
      : tt(
          parseFloat(computedStyle.paddingLeft) || 0,
          parseFloat(computedStyle.paddingRight) || 0,
          f,
          angle,
        ),
    style = html.style;
  if (l) {
    l.sb = parseFloat(computedStyle.paddingBottom) || 0;
    l.S = Number.parseFloat(style.getPropertyValue("--vl-scale")) || 1;
    style.setProperty("--mkh-sl", l.sl + "px");
    style.setProperty("--mkh-sr", l.sr + "px");
    style.setProperty("--mkh-dx", (l.sl - l.sr) / 2 + "px");
  } else {
    style.removeProperty("--mkh-sl");
    style.removeProperty("--mkh-sr");
    style.removeProperty("--mkh-dx");
  }
  Q = l;
  return l;
}
function buildLuoi(g, l, p) {
  let map = new Map(),
    element = document.querySelector(".mk-frame.mkh"),
    element2 = document.getElementById("ui"),
    E = l.k;
  for (let I of at) {
    let map2 = element
        ? (I.hud || []).map((item) => element.querySelector(":scope > " + item)).filter(Boolean)
        : [],
      max = 0;
    if (g && element2) {
      let { width, height } = element2.getBoundingClientRect(),
        a1 = g.S,
        visualViewport = window.visualViewport,
        width2 = visualViewport ? Math.min(width, visualViewport.width) : width,
        height2 = visualViewport ? $(height, visualViewport.height) : height,
        a5 = l.y - l.ey * E,
        a6 = I.ben === "l" ? g.sl : g.sr,
        a7 = (a8, a9, aa) => {
          let ab = I.ben === "r" ? a8 - (width - width2) : a8;
          max = Math.max(
            max,
            st({ e: ab * a1, t: a9 * a1, b: aa * a1 }, I.ben, g, height2 * a1) / a1,
          );
        };
      for (let a8 of map2) {
        for (let a9 of a8.style.width
          ? [a8]
          : a8.classList.contains("mkh-luoi")
            ? [...a8.children]
            : []) {
          let style = a9.style,
            float = parseFloat(style.width),
            float2 = parseFloat(style.height),
            float3 = parseFloat(I.ben === "r" ? style.right : style.left);
          if (
            !(float > 0 && float2 > 0) ||
            !Number.isFinite(float3) ||
            style.left.includes("calc")
          ) {
            continue;
          }
          let ae =
            style.bottom !== ""
              ? height - (parseFloat(style.bottom) + float2) * E
              : a5 + parseFloat(style.top) * E;
          a7(a6 + float3 * E, ae, ae + float2 * E);
        }
      }
      for (let af of I.pad || []) {
        let ag = p(af);
        if (!ag) {
          continue;
        }
        let ah = height - g.sb - (VALUE_720 - ag.y - ag.h) * E;
        a7(a6 + (I.ben === "r" ? VALUE_1280 - ag.x - ag.w : ag.x) * E, ah - ag.h * E, ah);
      }
    }
    let W = (Math.round((max / E) * 100) / 100) * (I.ben === "r" ? -1 : 1);
    for (let ai of map2) {
      if (W) {
        ai.style.setProperty("--mkh-doi", W + "px");
        ai.dataset.mkhDoi = String(W);
      } else {
        ai.style.removeProperty("--mkh-doi");
        delete ai.dataset.mkhDoi;
      }
    }
    for (let aj of I.pad || []) {
      map.set(aj, W);
    }
  }
  return map;
}
function lt(e, f, g, h, fit) {
  let l = (h * fit) / g.k,
    m = VALUE_720 - e.y * l,
    p;
  if (e.anchor[1] === "r") {
    p = VALUE_1280 - e.x * l;
  } else {
    p = f.ax === "c" ? e.x * l - g.ex : e.x * l;
  }
  return { x: Math.round(p - f.w / 2), y: Math.round(m - f.h / 2) };
}
function buildEmpty(l) {
  let { pad, html, ctx } = l;
  if (!pad) {
    return null;
  }
  let I = (() => {
      try {
        return window.localStorage;
      } catch {
        return null;
      }
    })(),
    map = new Map(D.map((item) => [item.id, item])),
    list = [{}, {}, {}];
  try {
    let parsed = I && JSON.parse(I.getItem(VLCM_MHUD_ZEPLIN_V1) || "null");
    if (Array.isArray(parsed) && parsed.length === 3) {
      list = parsed.map((item) => (item && typeof item == "object" ? item : {}));
      for (let ai of list) {
        for (let [key, entry] of Object.entries(NUMBERS2)) {
          if (ai[key] && ai[key].v !== entry) {
            delete ai[key].x;
            delete ai[key].y;
          }
        }
      }
    }
  } catch {}
  let W = () => Math.max(0, Math.min(2, pad.opt("padPreset") | 0)),
    luoi = false,
    flag = false,
    flag2 = false,
    flag3 = false,
    record = null,
    set = new Set(),
    joined = "",
    buildEmpty = (item) => {
      let am = pad.ctl[item];
      return !!am && !am.el.classList.contains("is-empty") && !am.el.classList.contains("is-out");
    };
  function a7() {
    let computedStyle = getComputedStyle(html),
      float = parseFloat(computedStyle.getPropertyValue("--vl-fit")) || 1;
    return {
      u: 1 / ((ctx.mobile && typeof ctx.mobile.scale == "function" ? ctx.mobile.scale() : 1) || 1),
      fit: float,
    };
  }
  let map2 = new Map();
  function dung() {
    let al = ag(),
      { u: am, fit } = a7(),
      ctl = {},
      ap = list[W()],
      flag4 = !flag3,
      thuoc = N.thuoc.filter((item) => !flag4 || buildEmpty(item));
    joined = N.thuoc.map(buildEmpty).join();
    set = new Set();
    let set2 = new Set(),
      au = (av) => {
        let aw = ap[av.id] || {},
          record = {
            ...av,
            x: Number.isFinite(aw.x) ? aw.x : av.x,
            y: Number.isFinite(aw.y) ? aw.y : av.y,
          };
        if (!flag4) {
          return record;
        }
        let index = thuoc.indexOf(av.id);
        if (N.thuoc.includes(av.id)) {
          set.add(av.id);
          if (index < 0) {
            set2.add(av.id);
          }
        } else {
          if (flag2 && N.an.includes(av.id)) {
            set.add(av.id);
            set2.add(av.id);
          }
        }
        return record;
      };
    map2 = buildLuoi(Q, al, (av) => au(map.get(av)));
    for (let av of D) {
      let aw = ap[av.id] || {},
        ax = au(av);
      ax.x += map2.get(av.id) || 0;
      let ay = Y(ax, al, am, fit),
        az =
          (av.cum && luoi) ||
          set2.has(av.id) ||
          !!av.tat ||
          (av.o10 && flag && !flag3) ||
          (av.combo && !flag && !flag3);
      ctl[av.id] = {
        ...ay,
        scale: Number.isFinite(aw.scale) ? aw.scale : 1,
        alpha: Number.isFinite(aw.alpha) ? aw.alpha : 1,
        on: !az && aw.on !== false,
      };
    }
    record = { ctl: ctl, joy: true, dups: [] };
    pad.usePage(record);
    for (let aA of D) {
      let aB = pad.ctl[aA.id];
      if (aB) {
        if (map2.get(aA.id)) {
          aB.el.dataset.mkhDoi = String(map2.get(aA.id));
        } else {
          delete aB.el.dataset.mkhDoi;
        }
      }
    }
    buildDk();
  }
  function buildDk() {
    for (let al of D) {
      let am = pad.ctl[al.id];
      if (!am) {
        continue;
      }
      let an = record && record.ctl[al.id];
      am.el.style.setProperty("--mz", String(al.w * (an ? an.scale : 1)));
      am.el.classList.add("mkh-dk", "mkh-dk-" + al.id);
      if (/^s[0-9]$/.test(al.id)) {
        am.el.dataset.mkhSo = String((Number(al.id[1]) + 1) % 10);
      }
    }
  }
  function save() {
    if (!record) {
      return false;
    }
    let al = ag(),
      { u: am, fit } = a7(),
      record2 = {};
    for (let ap of D) {
      let aq = record.ctl[ap.id];
      if (!aq) {
        continue;
      }
      if (set.has(ap.id)) {
        if (list[W()][ap.id]) {
          record2[ap.id] = list[W()][ap.id];
        }
        continue;
      }
      let ar = lt(aq, ap, al, am, fit);
      ar.x -= map2.get(ap.id) || 0;
      record2[ap.id] = {
        x: ar.x,
        y: ar.y,
        scale: aq.scale,
        alpha: aq.alpha,
        on: ap.cum && luoi ? (list[W()][ap.id] || {}).on !== false : aq.on !== false,
      };
      if (NUMBERS2[ap.id]) {
        record2[ap.id].v = NUMBERS2[ap.id];
      }
      if (
        (N.thuoc.includes(ap.id) || N.an.includes(ap.id) || ap.id === "act" || ap.id === "sit") &&
        Math.abs(ar.x - ap.x) <= 2 &&
        Math.abs(ar.y - ap.y) <= 2
      ) {
        delete record2[ap.id].x;
        delete record2[ap.id].y;
      }
    }
    list[W()] = record2;
    try {
      if (I) {
        I.setItem(VLCM_MHUD_ZEPLIN_V1, JSON.stringify(list));
      }
    } catch {}
    buildDk();
    return true;
  }
  pad.setPageHooks({
    save: save,
    reset() {
      list[W()] = {};
      ac();
      dung();
    },
  });
  function ac() {
    try {
      if (I) {
        I.setItem(VLCM_MHUD_ZEPLIN_V1, JSON.stringify(list));
      }
    } catch {}
  }
  ctx.bus.on("settings:changed", (payload) => {
    if (payload && payload.key === "padPreset") {
      dung();
    }
    if (payload && payload.key === "padPage" && (pad.opt("padPage") | 0) !== 0) {
      pad.setOpt("padPage", 0);
    }
  });
  if ((pad.opt("padPage") | 0) !== 0) {
    pad.setOpt("padPage", 0);
  }
  ctx.bus.on("pad:chuyen-cum", () => {
    flag = !flag;
    if (!flag && ctx.game && ctx.game.pkChain && ctx.game.pkChain.state.on) {
      ctx.game.pkChain.stop();
    }
    dung();
  });
  let timer = 0;
  ctx.bus.on("pad:editing", (payload) => {
    let am = flag3;
    flag3 = !!(payload && payload.on);
    if (flag3 !== am && (flag2 || joined.includes("false"))) {
      dung();
    }
    clearInterval(timer);
    if (payload && payload.on) {
      timer = setInterval(buildDk, 300);
    } else {
      buildDk();
    }
  });
  if (ctx.mobile && typeof ctx.mobile.onChange == "function") {
    ctx.mobile.onChange(() => requestAnimationFrame(dung));
  }
  d(() => dung());
  let text = "",
    af = () =>
      requestAnimationFrame(() => {
        let rot = buildRot(html);
        if (rot !== text) {
          text = rot;
          dung();
        }
      });
  window.addEventListener("orientationchange", af);
  window.addEventListener("resize", af);
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", af);
  }
  if (screen.orientation && typeof screen.orientation.addEventListener == "function") {
    screen.orientation.addEventListener("change", af);
  }
  if (typeof MutationObserver == "function") {
    new MutationObserver(af).observe(html, {
      attributes: true,
      attributeFilter: ["style", "class"],
    });
  }
  pad.setMenu(l.menu);
  if (typeof MutationObserver == "function") {
    let mutationObserver = new MutationObserver(() => {
      if (N.thuoc.map(buildEmpty).join() !== joined) {
        dung();
      }
    });
    for (let am of N.thuoc) {
      if (pad.ctl[am]) {
        mutationObserver.observe(pad.ctl[am].el, { attributes: true, attributeFilter: ["class"] });
      }
    }
  }
  dung();
  return {
    dung: dung,
    get luoi() {
      return luoi;
    },
    datLuoi(an) {
      luoi = !!an;
      l.onLuoi(luoi);
      dung();
    },
    get gap() {
      return flag2;
    },
    datGap(an) {
      if (flag2 !== !!an) {
        flag2 = !!an;
        dung();
      }
    },
  };
  function ag() {
    let an = c(),
      rot = buildRot2(html, an.k);
    if (!rot) {
      return an;
    }
    let element = document.getElementById("ui"),
      width = element ? element.getBoundingClientRect().width : window.innerWidth;
    return {
      ...an,
      ex: Math.round((((width - rot.sl - rot.sr) / an.k - VALUE_1280) / 2) * 100) / 100,
    };
  }
}
export { D as a, NUMBERS as b, buildEmpty as c };
