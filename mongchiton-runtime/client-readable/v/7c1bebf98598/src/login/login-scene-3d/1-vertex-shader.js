import "../../core/session-guard.js";
import "../character-select.js";
import "../../ui-kit/rich-text.js";
import "../launcher-download.js";
import "../portal-login-panel.js";
import { a as D } from "../../ui-kit/login-buttons.js";
import { N as Q } from "../character-creation.js";
import "../../ui-kit/touch-mode.js";
import "../../ui-kit/art-cache.js";
import "../../core/saved-login.js";
import "../../core/api-client.js";
import "../../core/browser-support.js";
import { a as au } from "../../core/event-bus.js";
import { f as ax } from "../../core/environment.js";
var xs = { lobby: { x: 8, y: 6, w: 236 }, account: { x: 8, y: 6, w: 236 } };
var VALUE_230 = 230;
var VALUE_64 = 64;
var VALUE_220 = 220;
var max = 84;
var VALUE_250 = 250;
var NUMBERS = [1, 0.85, 0.7, 0.6];
var max2 = 130;
var BrandView = class {
  constructor(node, aK, art) {
    this.art = art;
    this.node = D("div", "lg-brand hidden " + aK, node);
    let img = D("img", "lg-brand-img", this.node);
    img.alt = art.alt;
    img.draggable = false;
    img.decoding = "async";
    if (art.set.length > 1) {
      img.setAttribute(
        "srcset",
        art.set.map(([first, second]) => first + "\x20" + second + "w").join(",\x20"),
      );
    }
    img.src = art.set[0][0];
    this.img = img;
    this.shown = false;
    this.rect = null;
  }
  place(x, y, w) {
    let h = (w * this.art.h) / this.art.w,
      style = this.node.style;
    style.left = Math.round(x) + "px";
    style.top = Math.round(y) + "px";
    style.width = Math.round(w) + "px";
    style.height = Math.round(h) + "px";
    this.rect = { x: x, y: y, w: w, h: h };
    if (this.art.set.length > 1) {
      this.img.setAttribute("sizes", Math.round(w) + "px");
    }
  }
  show(shown) {
    this.shown = shown;
    this.node.classList.toggle("hidden", !shown);
  }
};
var HiddenView = class extends BrandView {
  constructor(node, aK) {
    super(node, aK, Q.logo);
    this.node.setAttribute("aria-hidden", "true");
  }
};
var Notice18View = class extends BrandView {
  constructor(node, aK) {
    super(node, "lg-notice18 " + aK, Q.age);
    this.node.setAttribute("role", "note");
  }
};
function bs(aJ, top) {
  let top2 =
      typeof top == "number" ? { left: aJ.w / 2, right: aJ.w / 2, top: top, bottom: aJ.h } : top,
    aM = Q.logo.w / Q.logo.h,
    top3 = top2.top,
    max2 = Math.max(4, top3 * 0.06),
    VALUE_2302 = Math.min(VALUE_230, top3 - max2 * 2),
    w = VALUE_2302 * aM,
    aR = Math.min(aJ.w * 0.42, 360);
  if (w > aR) {
    w = aR;
    VALUE_2302 = w / aM;
  }
  if (VALUE_2302 >= VALUE_64) {
    return { x: (aJ.w - w) / 2, y: Math.max(max2, (top3 - VALUE_2302) / 2), w: w };
  }
  let left = top2.left,
    aT = aJ.w - top2.right,
    left2 = Math.max(left, aT),
    w2 = Math.max(max, Math.min(VALUE_220, left2 - 16, aJ.h * 0.24 * aM));
  return {
    x:
      left >= aT
        ? Math.max(4, (left - w2) / 2)
        : Math.min(aJ.w - w2 - 4, top2.right + (aT - w2) / 2),
    y: 6,
    w: w2,
  };
}
function ks(text) {
  return xs[text] || xs.lobby;
}
function Bo(record, aK) {
  let aL = Math.min(record.x + record.w, aK.right) - Math.max(record.x, aK.left),
    aM = Math.min(record.y + record.h, aK.bottom) - Math.max(record.y, aK.top);
  return aL > 0 && aM > 0 ? aL * aM : 0;
}
var set = new Set(["INPUT", "BUTTON", "LABEL", "TEXTAREA", "SELECT"]);
var LABELS = [
  "lg-brand",
  "lg-account",
  "lg-portal-panel",
  "lg-channel-frame",
  "lg-role-row",
  "lg-head-frame",
  "lg-role-text",
  "lg-recover",
  "lg-btn",
  "lg-text-btn",
  "lg-boot-fill",
  "lg-boot-text",
  "lg-alert",
  "lg-head",
];
function Oo(node) {
  let childNodes = node.childNodes || [];
  for (let index = 0; index < childNodes.length; index++) {
    let childNode = childNodes[index];
    if (childNode && childNode.nodeType === 3 && String(childNode.nodeValue || "").trim() !== "") {
      return true;
    }
  }
  return false;
}
function buildFig(node, node2, aL, list = []) {
  let children = node && node.children ? node.children : [];
  for (let index = 0; index < children.length; index++) {
    let node = children[index];
    if (
      !node ||
      node === node2 ||
      (Array.isArray(node2) && node2.includes(node)) ||
      (node.classList && (node.classList.contains("hidden") || node.classList.contains("lg-fig")))
    ) {
      continue;
    }
    if (
      set.has(node.tagName) ||
      (node.classList &&
        !node.classList.contains("mk-frame") &&
        LABELS.some((item) => node.classList.contains(item))) ||
      (node.tagName === "IMG" && String(node.alt || "").trim() !== "") ||
      Oo(node)
    ) {
      let aQ = aL(node);
      if (aQ) {
        list.push(aQ);
      }
      continue;
    }
    buildFig(node, node2, aL, list);
  }
  return list;
}
function Ss(aJ, aK) {
  let age = Q.age,
    aM = 6,
    VALUE_2502 = Math.min(VALUE_250, aJ.w * 0.32),
    aO = aK.filter((item) => item && item.right > item.left && item.bottom > item.top),
    record = null,
    aQ = (aS, aT) => [
      { x: aM, y: aM },
      { x: aM, y: aJ.h - aT - aM },
      { x: aJ.w - aS - aM, y: aJ.h - aT - aM },
      { x: aJ.w - aS - aM, y: aM },
    ],
    aR = (aS, aT) => [
      { x: (aJ.w - aS) / 2, y: aJ.h - aT - aM },
      { x: (aJ.w - aS) / 2, y: aM },
    ];
  for (let aS of [aQ, aR]) {
    for (let aT of NUMBERS) {
      let w = Math.max(max2, VALUE_2502 * aT),
        h = (w * age.h) / age.w;
      for (let aW of aS(w, h)) {
        let record2 = { x: Math.max(0, aW.x), y: Math.max(0, aW.y), w: w, h: h },
          aY = 0;
        for (let b0 of aO) {
          aY += Bo(record2, b0);
        }
        if (aY === 0) {
          return { x: record2.x, y: record2.y, w: w };
        }
        let share = aY / (w * h);
        if (record === null || share < record.share - 0.000001) {
          record = { x: record2.x, y: record2.y, w: w, share: share };
        }
      }
    }
  }
  return { x: record.x, y: record.y, w: record.w };
}
var VLCM_DEV_CARD = "vlcm_dev_card";
var Io = /^[0-9a-f]{32}$/;
var Go = /^[a-z0-9_]{2,24}$/;
function As(parsed) {
  if (!parsed || typeof parsed != "object" || parsed.v !== 1) {
    return null;
  }
  let aK = (aL, aM, aN) => Number.isInteger(aL) && aL >= aM && aL <= aN;
  return typeof parsed.token != "string" ||
    !Io.test(parsed.token) ||
    typeof parsed.account != "string" ||
    !Go.test(parsed.account) ||
    !aK(parsed.server, 0, 2147483647) ||
    !aK(parsed.channel, 0, 255) ||
    !aK(parsed.roleId, 0, 2147483647)
    ? null
    : {
        v: 1,
        token: parsed.token,
        server: parsed.server,
        account: parsed.account,
        channel: parsed.channel,
        roleId: parsed.roleId,
        afk: parsed.afk === 1 ? 1 : 0,
        t: Number.isFinite(parsed.t) ? parsed.t : 0,
      };
}
function Kt(local) {
  if (!local) {
    return null;
  }
  try {
    return As(JSON.parse(local.getItem(VLCM_DEV_CARD) || "null"));
  } catch {
    return null;
  }
}
function Ms(local, card) {
  try {
    if (local) {
      local.setItem(VLCM_DEV_CARD, JSON.stringify(card));
    }
  } catch {}
}
function Ts(local, token) {
  try {
    let aL = local ? Kt(local) : null;
    if (local && (!token || !aL || aL.token === token)) {
      local.removeItem(VLCM_DEV_CARD);
    }
  } catch {}
}
function Vt(aJ, aK = Uo()) {
  let aL = Kt(aJ.session);
  if (aL) {
    return aL;
  }
  let aM = Kt(aJ.local);
  return aM && (!aK || aK === aM.account) ? aM : null;
}
function Uo(aJ = typeof document < "u" ? document : null) {
  try {
    let match =
      aJ && typeof aJ.cookie == "string"
        ? new RegExp("(?:^|;\\s*)" + ax(VLCM_WL_ACCT) + "=([^;]*)").exec(aJ.cookie)
        : null;
    return match ? decodeURIComponent(match[1]).toLowerCase() : "";
  } catch {
    return "";
  }
}
var VLCM_WL_ACCT = "vlcm_wl_acct";
function $t(aJ, token) {
  Ts(aJ.session, token);
  Ts(aJ.local, token);
}
var z = null;
function ht(stores, record) {
  Ht(stores, record);
}
function Cs(channel) {
  if (z && Number.isInteger(channel) && channel >= 0 && channel <= 255) {
    z.card.channel = channel;
    z.card.roleId = 0;
    ft();
  }
}
var flag = false;
function ft() {
  if (z) {
    z.card.t = Date.now();
    Ms(z.stores.session, z.card);
    Ms(z.stores.local, z.card);
  }
}
function Ht(stores, record) {
  let card = As({
    v: 1,
    token: record.token,
    server: record.server | 0,
    account: String(record.account || "").toLowerCase(),
    channel: record.channel | 0,
    roleId: record.roleId | 0,
    afk: 0,
    t: 0,
  });
  z = card ? { stores: stores, card: card } : null;
  ft();
}
function Xt(aJ) {
  flag = !!aJ;
}
function Ti() {
  let aJ = flag;
  flag = false;
  return aJ;
}
au.on("self:channel", (payload) => {
  if (
    z &&
    payload &&
    Number.isInteger(payload.id) &&
    payload.id > 0 &&
    payload.id <= 255 &&
    payload.id !== z.card.channel
  ) {
    z.card.channel = payload.id;
    ft();
  }
});
au.on("auto:state", (payload) => {
  let afk = payload && payload.on ? 1 : 0;
  if (z && z.card.afk !== afk) {
    z.card.afk = afk;
    ft();
  }
});
var vertexShader =
  "\nvarying vec2 vUv;\nvoid main() {\nvUv = uv;\ngl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);\n}";
var dt =
  "\nfloat hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }\nfloat noise(vec2 p) {\nvec2 i = floor(p); vec2 f = fract(p);\nf = f * f * (3.0 - 2.0 * f);\nreturn mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);\n}";
var fragmentShader =
  "\nuniform sampler2D uMap;\nuniform vec4 uCrop;\nuniform vec4 uView;\nuniform vec2 uPar;\nuniform float uWrap;\nuniform float uAlpha;\nuniform vec3 uTint;\nuniform float uTime;\nuniform vec4 uWater;\nuniform vec4 uBoat;\nuniform float uFade;\nuniform sampler2D uStamp;\nuniform vec4 uStampRect;\nuniform vec2 uStampPx;\nuniform float uStampOn;\nuniform float uStampBlend;\nvarying vec2 vUv;\n" +
  dt +
  "\nvoid main() {\nvec2 s = vec2(vUv.x, 1.0 - vUv.y);\nfloat depth = 0.25 + s.y * s.y;\nvec2 q = uView.xy + (s - 0.5) * uView.zw + uPar * depth;\nvec2 p = uCrop.xy + q * uCrop.zw;\nfloat wet = 0.0;\nif (uWater.y > 0.0) {\nwet = smoothstep(uWater.x, uWater.x + 0.03, p.y);\nfloat boat = smoothstep(uBoat.x - 0.02, uBoat.x, p.x) * (1.0 - smoothstep(uBoat.y, uBoat.y + 0.02, p.x)) * smoothstep(uBoat.z - 0.03, uBoat.z, p.y);\nwet *= (1.0 - boat) * uWater.y;\nfloat far = max(p.y - uWater.x, 0.004);\np.x += (sin(p.y * 260.0 / (0.2 + far * 4.0) - uTime * 1.6) * 0.0011 + sin(p.x * 90.0 + uTime * 0.9) * 0.0006) * wet;\np.y += sin(p.x * 140.0 - uTime * 1.2) * 0.0007 * wet;\n}\nif (uWrap > 0.5) {\np.x = fract(p.x);\n}\nvec4 c = texture2D(uMap, vec2(p.x, 1.0 - clamp(p.y, 0.0, 1.0)));\nif (uStampOn > 0.5) {\nvec2 sq = (p - uStampRect.xy) / uStampRect.zw;\nif (sq.x >= 0.0 && sq.x <= 1.0 && sq.y >= 0.0 && sq.y <= 1.0) {\nvec4 st = texture2D(uStamp, vec2(sq.x, 1.0 - sq.y));\nfloat edge = min(min(sq.x, 1.0 - sq.x) * uStampPx.x, min(sq.y, 1.0 - sq.y) * uStampPx.y);\nc.rgb = mix(c.rgb, st.rgb, smoothstep(0.0, uStampBlend, edge));\n}\n}\nif (wet > 0.0) {\nfloat g = noise(vec2(p.x * 900.0, p.y * 2400.0 - uTime * 0.6));\nfloat lum = dot(c.rgb, vec3(0.3, 0.59, 0.11));\nc.rgb += pow(g, 14.0) * wet * (0.35 + lum) * vec3(1.0, 0.92, 0.75);\n}\nfloat a = uAlpha * (uFade > 0.0 ? 1.0 - smoothstep(1.0 - uFade, 1.0, vUv.y) : 1.0);\ngl_FragColor = vec4(c.rgb * uTint, a);\n}";
var fragmentShader2 =
  "\nuniform float uTime;\nuniform float uSeed;\nuniform float uAlpha;\nuniform vec3 uLit;\nuniform vec3 uShade;\nuniform vec2 uPan;\nuniform float uScale;\nuniform float uDive;\nuniform float uOct;\nuniform float uCover;\nuniform vec2 uAspect;\nvarying vec2 vUv;\n" +
  dt +
  "\nfloat fbm(vec2 p) {\nfloat v = 0.0;\nfloat a = 0.5;\nfor (int i = 0; i < 6; i++) {\nif (float(i) >= uOct) {\nbreak;\n}\nv += a * noise(p);\np = p * 2.03 + vec2(1.7, 9.2);\na *= 0.5;\n}\nreturn v;\n}\nvoid main() {\nvec2 c = (vUv - 0.5) * uAspect / uDive;\nvec2 p = c * uScale + vec2(uSeed, uSeed * 0.37) + uPan;\np.x += uTime * 0.035;\nfloat warp = fbm(p * 0.6 + vec2(uTime * 0.02, -uTime * 0.013));\nfloat d = fbm(p + warp * 0.9);\nfloat lit = clamp((d - fbm(p + warp * 0.9 + vec2(0.06, 0.09))) * 6.0 + 0.55, 0.0, 1.0);\nfloat band = smoothstep(0.0, 0.08, vUv.y) * (1.0 - smoothstep(0.45, 1.0, vUv.y));\nband = mix(band, 1.0, uCover);\nfloat a = smoothstep(0.38 - uCover * 0.25, 0.78, d) * band * uAlpha;\ngl_FragColor = vec4(mix(uShade, uLit, lit), a);\n}";
var fragmentShader3 =
  "\nuniform vec3 uColor;\nuniform float uPower;\nuniform float uSquash;\nuniform float uRing;\nvarying vec2 vUv;\nvoid main() {\nvec2 d = (vUv - 0.5) * 2.0;\nd.y /= max(uSquash, 0.05);\nfloat r = length(d);\nfloat a = pow(max(0.0, 1.0 - r), 2.2);\nif (uRing > 0.0) {\na += uRing * exp(-pow((r - 0.62) * 9.0, 2.0)) * 0.8;\n}\na *= uPower;\ngl_FragColor = vec4(uColor * a, a);\n}";
var vertexShader2 =
  "\nattribute vec4 aSeed;\nuniform float uTime;\nuniform vec3 uBox;\nuniform float uMode;\nuniform float uSize;\nuniform float uScale;\nuniform float uBurst;\nvarying float vFade;\nvarying float vAng;\nvarying float vFlip;\nfloat wrap(float v, float h) { return mod(v + h, 2.0 * h) - h; }\nvoid main() {\nvec3 p = position * uBox;\nvAng = 0.0;\nvFlip = 1.0;\nfloat t = uTime;\nif (uMode < 0.5) {\np.y = wrap(p.y - t * (0.6 + aSeed.y * 1.4) * uBox.y * 0.25, uBox.y);\np.x = wrap(p.x + t * 0.35 + sin(t * (0.4 + aSeed.w) + aSeed.x * 6.283) * 0.6, uBox.x);\nvFade = 0.55 + 0.45 * aSeed.z;\n} else if (uMode < 1.5) {\np.y = wrap(p.y - t * (0.35 + aSeed.y * 0.55) * uBox.y * 0.22, uBox.y);\np.x = wrap(p.x + t * (0.55 + aSeed.w * 0.6) + sin(t * (0.7 + aSeed.w) + aSeed.x * 6.283) * 0.7, uBox.x);\np.z += sin(t * 0.5 + aSeed.y * 6.283) * 0.4;\nvAng = t * (0.8 + aSeed.y * 2.2) + aSeed.x * 6.283;\nvFlip = cos(t * (1.2 + aSeed.z * 2.5) + aSeed.x * 12.0);\nvFade = 0.6 + 0.4 * aSeed.z;\n} else if (uMode < 2.5) {\np.x += sin(t * (0.2 + aSeed.w * 0.3) + aSeed.x * 6.283) * 0.5;\np.y = wrap(p.y + t * 0.06 * uBox.y + sin(t * 0.5 + aSeed.y * 6.283) * 0.25, uBox.y);\nfloat tw = sin(t * (1.2 + aSeed.z * 3.0) + aSeed.x * 30.0);\nvFade = 0.25 + 0.75 * tw * tw;\n} else if (uMode < 3.5) {\nfloat life = fract(t * (0.07 + aSeed.y * 0.1) + aSeed.x);\nfloat ang = aSeed.x * 6.283 + t * (aSeed.w - 0.5) * 0.8;\nfloat r = 0.18 + aSeed.z * 0.32;\nfloat burst = uBurst < 1.6 ? (1.0 - uBurst / 1.6) : 0.0;\nr += burst * burst * (0.4 + aSeed.y * 0.6);\np = vec3(cos(ang) * r, -0.42 + life * 0.95, sin(ang) * r * 0.5);\nfloat tw = sin(t * (2.0 + aSeed.w * 4.0) + aSeed.x * 50.0);\nvFade = sin(3.1416 * life) * (0.35 + 0.65 * tw * tw) + burst * 0.8;\n} else {\nfloat life = fract(t * (0.12 + aSeed.y * 0.2) + aSeed.x);\np = vec3(position.x, position.y + life * (1.5 + aSeed.z * 2.0), 0.0);\np.x += sin(life * 6.283 * (1.0 + aSeed.w) + aSeed.x * 6.283) * 0.35 * life;\nvFade = (1.0 - life) * (0.5 + 0.5 * sin(t * 9.0 + aSeed.x * 40.0));\n}\nvec4 mv = modelViewMatrix * vec4(p, 1.0);\ngl_Position = projectionMatrix * mv;\nfloat persp = uMode > 3.5 ? 1.0 : max(1.0, -mv.z);\ngl_PointSize = uSize * (0.5 + aSeed.z) * uScale / persp;\n}";
export {
  $t,
  Cs,
  HiddenView,
  Ht,
  Notice18View,
  Ss,
  Ti,
  Vt,
  Xt,
  bs,
  buildFig,
  dt,
  fragmentShader,
  fragmentShader2,
  fragmentShader3,
  ht,
  ks,
  vertexShader,
  vertexShader2,
};
