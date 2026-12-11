import "./1-vertex-shader.js";
import { a as l } from "../../ui-kit/rich-text.js";
import { dt } from "./1-vertex-shader.js";
var fragmentShader4 =
  "\nuniform vec3 uColor;\nuniform float uMode;\nuniform float uAlpha;\nvarying float vFade;\nvarying float vAng;\nvarying float vFlip;\nvoid main() {\nvec2 pc = gl_PointCoord - 0.5;\nfloat a;\nvec3 col = uColor;\nif (uMode > 0.5 && uMode < 1.5) {\nfloat cs = cos(vAng);\nfloat sn = sin(vAng);\npc = vec2(cs * pc.x - sn * pc.y, sn * pc.x + cs * pc.y);\npc.x /= max(abs(vFlip), 0.15);\nfloat d = length(vec2(pc.x * 2.1, pc.y * 1.15 + pc.x * pc.x * 1.6));\nfloat notch = smoothstep(0.05, 0.0, abs(pc.x)) * smoothstep(0.32, 0.46, pc.y);\na = smoothstep(0.5, 0.36, d) * (1.0 - notch);\ncol = mix(vec3(1.0, 0.97, 0.96), uColor, smoothstep(0.05, 0.45, d)) * (0.75 + 0.25 * abs(vFlip));\n} else if (uMode > 2.5 && uMode < 3.5) {\nfloat core = exp(-dot(pc, pc) * 60.0);\nfloat flare = exp(-abs(pc.x) * 34.0) * exp(-abs(pc.y) * 5.0) + exp(-abs(pc.y) * 34.0) * exp(-abs(pc.x) * 5.0);\na = core + flare * 0.45;\ncol = mix(uColor, vec3(1.0), core);\n} else {\nfloat d = length(pc) * 2.0;\na = max(0.0, 1.0 - d);\na *= a;\n}\ngl_FragColor = vec4(col, a * vFade * uAlpha);\n}";
var fragmentShader5 =
  "\nuniform sampler2D uMap;\nuniform float uTime;\nuniform float uReveal;\nuniform float uAlpha;\nuniform float uSway;\nuniform vec3 uRim;\nuniform vec3 uEdge;\nuniform vec2 uLight;\nuniform float uAura;\nvarying vec2 vUv;\n" +
  dt +
  "\nvoid main() {\nvec2 uv = vUv;\nfloat feet = 0.14;\nuv.y = feet + (uv.y - feet) / (1.0 + 0.007 * sin(uTime * 1.7));\nfloat side = smoothstep(0.05, 0.22, abs(uv.x - 0.5));\nfloat low = 1.0 - smoothstep(0.12, 0.7, uv.y);\nfloat w = uSway * side * (0.3 + 0.7 * low);\nuv.x += (sin(uv.y * 9.0 - uTime * 1.9) * 0.006 + sin(uv.y * 23.0 - uTime * 3.1) * 0.0022) * w;\nuv.y += sin(uv.x * 7.0 - uTime * 1.4) * 0.003 * w;\nvec4 c = texture2D(uMap, uv);\nfloat toward = texture2D(uMap, uv + uLight * 0.014).a;\nfloat rim = c.a * (1.0 - toward);\nfloat g = 0.0;\nfor (int i = 0; i < 8; i++) {\nfloat an = float(i) * 0.7853982;\ng += texture2D(uMap, uv + vec2(cos(an), sin(an)) * 0.02).a;\n}\ng *= 0.125;\nfloat n = noise(vUv * 9.0) * 0.6 + noise(vUv * 27.0) * 0.4;\nfloat th = 1.0 - uReveal;\nfloat vis = smoothstep(th, th + 0.035, n);\nfloat edge = (1.0 - smoothstep(0.0, 0.07, abs(n - th))) * step(0.001, th) * step(th, 0.999);\nfloat body = c.a * vis;\nvec3 col = c.rgb * 1.04 + uRim * rim * 1.7;\nvec3 rgb = col * body + uEdge * edge * c.a * 2.2 + uRim * g * (1.0 - c.a) * uAura * uReveal;\ngl_FragColor = vec4(rgb * uAlpha, body * uAlpha);\n}";
var fragmentShader6 =
  "\nuniform sampler2D uMap;\nuniform float uAlpha;\nuniform vec3 uTint;\nvarying vec2 vUv;\nvoid main() {\nvec4 c = texture2D(uMap, vUv);\ngl_FragColor = vec4(c.rgb * uTint * c.a * uAlpha, c.a * uAlpha);\n}";
var fragmentShader7 =
  "\nuniform sampler2D uMap;\nuniform sampler2D uMap2;\nuniform float uMix;\nuniform float uAlpha;\nuniform vec3 uTint;\nvarying vec2 vUv;\nvoid main() {\nvec4 c = mix(texture2D(uMap, vUv), texture2D(uMap2, vUv), uMix);\ngl_FragColor = vec4(c.rgb * uTint * c.a * uAlpha, c.a * uAlpha);\n}";
var fragmentShader8 =
  "\nuniform sampler2D uMap;\nuniform float uReveal;\nuniform float uAlpha;\nvarying vec2 vUv;\n" +
  dt +
  "\nvoid main() {\nvec4 c = texture2D(uMap, vUv);\nfloat edge = 1.0 - vUv.y + (noise(vUv * vec2(12.0, 30.0)) - 0.5) * 0.12;\nfloat m = smoothstep(edge - 0.08, edge, uReveal * 1.15);\nfloat a = c.a * m * uAlpha;\ngl_FragColor = vec4(c.rgb * a, a);\n}";
var fragmentShader9 =
  "\nuniform sampler2D uMap;\nuniform float uAlpha;\nuniform float uSel;\nuniform float uTime;\nuniform float uFlash;\nvarying vec2 vUv;\nvoid main() {\nvec4 c = texture2D(uMap, vUv);\nfloat x = vUv.x - vUv.y * 0.3 - (fract(uTime * 0.28) * 2.2 - 0.6);\nfloat band = 1.0 - smoothstep(0.0, 0.09, abs(x));\nvec3 rgb = c.rgb * (1.0 + uFlash) + band * uSel * 0.4 * vec3(1.0, 0.95, 0.8);\nfloat a = c.a * uAlpha;\ngl_FragColor = vec4(rgb * a, a);\n}";
var fragmentShader10 =
  "\nuniform sampler2D uMap;\nuniform vec2 uTexel;\nuniform float uThreshold;\nvarying vec2 vUv;\nvoid main() {\nvec3 c = texture2D(uMap, vUv + uTexel * vec2(-1.0, -1.0)).rgb + texture2D(uMap, vUv + uTexel * vec2(1.0, -1.0)).rgb\n+ texture2D(uMap, vUv + uTexel * vec2(-1.0, 1.0)).rgb + texture2D(uMap, vUv + uTexel * vec2(1.0, 1.0)).rgb;\nc *= 0.25;\nfloat l = dot(c, vec3(0.2126, 0.7152, 0.0722));\ngl_FragColor = vec4(c * smoothstep(uThreshold, 1.0, l), 1.0);\n}";
var fragmentShader11 =
  "\nuniform sampler2D uMap;\nuniform vec2 uDir;\nvarying vec2 vUv;\nvoid main() {\nvec3 s = texture2D(uMap, vUv).rgb * 0.227027;\ns += (texture2D(uMap, vUv + uDir * 1.3846).rgb + texture2D(uMap, vUv - uDir * 1.3846).rgb) * 0.3162162;\ns += (texture2D(uMap, vUv + uDir * 3.2308).rgb + texture2D(uMap, vUv - uDir * 3.2308).rgb) * 0.0702703;\ngl_FragColor = vec4(s, 1.0);\n}";
var fragmentShader12 =
  "\nuniform sampler2D uMap;\nuniform vec2 uLight;\nuniform float uSamples;\nuniform float uDensity;\nuniform float uDecay;\nuniform float uWeight;\nvarying vec2 vUv;\nvoid main() {\nvec2 tc = vUv;\nvec2 delta = (tc - uLight) * uDensity / uSamples;\nfloat illum = 1.0;\nvec3 sum = vec3(0.0);\nfor (int i = 0; i < 48; i++) {\nif (float(i) >= uSamples) {\nbreak;\n}\ntc -= delta;\nsum += texture2D(uMap, tc).rgb * illum * uWeight;\nillum *= uDecay;\n}\ngl_FragColor = vec4(sum, 1.0);\n}";
var fragmentShader13 =
  "\nuniform sampler2D uSharp;\nuniform sampler2D uSoft;\nuniform float uBlur;\nvarying vec2 vUv;\nvoid main() {\nvec3 a = texture2D(uSharp, vUv).rgb;\nvec3 b = texture2D(uSoft, vUv).rgb;\ngl_FragColor = vec4(mix(a, b, uBlur), 1.0);\n}";
var fragmentShader14 =
  "\nuniform sampler2D uScene;\nuniform sampler2D uBloom;\nuniform sampler2D uRays;\nuniform float uBloomK;\nuniform float uRaysK;\nuniform vec3 uRayColor;\nuniform vec3 uGain;\nuniform vec3 uLift;\nuniform float uDim;\nuniform float uVig;\nuniform float uFlash;\nuniform float uGrain;\nuniform float uTime;\nuniform float uAspect;\nuniform vec2 uTexel;\nuniform float uSharp;\nvarying vec2 vUv;\nfloat hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }\nvoid main() {\nvec3 c = texture2D(uScene, vUv).rgb;\nvec3 n = texture2D(uScene, vUv + vec2(0.0, uTexel.y)).rgb;\nvec3 s = texture2D(uScene, vUv - vec2(0.0, uTexel.y)).rgb;\nvec3 e = texture2D(uScene, vUv + vec2(uTexel.x, 0.0)).rgb;\nvec3 w = texture2D(uScene, vUv - vec2(uTexel.x, 0.0)).rgb;\nvec3 lo = min(c, min(min(n, s), min(e, w)));\nvec3 hi = max(c, max(max(n, s), max(e, w)));\nc = clamp(c + (c * 4.0 - n - s - e - w) * uSharp * 0.25, lo, hi);\nc += texture2D(uBloom, vUv).rgb * uBloomK;\nc += texture2D(uRays, vUv).rgb * uRayColor * uRaysK;\nc = c * uGain + uLift;\nc *= 1.0 - uDim;\nvec2 d = (vUv - 0.5) * vec2(uAspect, 1.0);\nc *= mix(1.0, smoothstep(1.2, 0.3, length(d)), uVig);\nc += uFlash;\nc += (hash(vUv * 731.0 + fract(uTime) * 17.0) - 0.5) * uGrain;\ngl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);\n}";
var VALUE_9 = 9;
var LABELS2 = ["login", "servers", "loading", "lobby", "channels"];
var VALUE_45 = 45;
var VALUE_10 = 10;
var VALUE_0_8 = 0.8;
var value08 = -1.2;
var VALUE_30 = 30;
var VALUE_2600 = 2600;
var VALUE_900 = 900;
var VALUE_1700 = 1700;
var VALUE_10000 = 10000;
var VALUE_4000 = 4000;
var VALUE_1300 = 1300;
var font = "16px " + l;
var font2 = "12px " + l;
var ee = {
  login: {
    world: "temple",
    zoom: 1.04,
    blur: 0,
    dim: 0,
    rays: 0.6,
    bloom: 0.35,
    figure: "feature",
    plates: false,
    light: "warm",
  },
  servers: {
    world: "snow",
    zoom: 1.1,
    blur: 0.78,
    dim: 0.06,
    rays: 0.5,
    bloom: 0.4,
    figure: "server",
    plates: true,
    light: "cold",
  },
  loading: {
    world: "river",
    zoom: 1.03,
    blur: 0,
    dim: 0,
    rays: 0.5,
    bloom: 0.35,
    figure: "",
    plates: false,
    light: "dusk",
    push: 0.12,
    pushMs: 9000,
  },
  lobby: {
    world: "river",
    zoom: 1.06,
    blur: 0.9,
    dim: 0.3,
    rays: 0.35,
    bloom: 0.3,
    figure: "",
    plates: false,
    light: "dusk",
  },
  channels: {
    world: "snow",
    zoom: 1.1,
    blur: 0.78,
    dim: 0.12,
    rays: 0.5,
    bloom: 0.4,
    figure: "",
    plates: false,
    light: "cold",
  },
};
var Jo = {
  warm: {
    gain: [1.06, 1, 0.9],
    lift: [0.015, 0.008, 0],
    rim: [1, 0.78, 0.42],
    ray: [1, 0.82, 0.5],
    lit: [1, 0.94, 0.82],
    shade: [0.46, 0.43, 0.5],
    mote: [1, 0.8, 0.45],
    petal: [1, 0.62, 0.74],
    edge: [1, 0.7, 0.3],
    sparkle: [1, 0.85, 0.55],
  },
  cold: {
    gain: [0.92, 1, 1.08],
    lift: [0, 0.01, 0.03],
    rim: [0.55, 0.82, 1],
    ray: [0.6, 0.85, 1],
    lit: [0.86, 0.93, 1],
    shade: [0.22, 0.3, 0.42],
    mote: [0.6, 0.85, 1],
    petal: [0.85, 0.9, 1],
    edge: [0.5, 0.85, 1],
    sparkle: [0.7, 0.9, 1],
  },
  dusk: {
    gain: [1.04, 1, 0.95],
    lift: [0.005, 0.01, 0.02],
    rim: [1, 0.86, 0.6],
    ray: [1, 0.86, 0.58],
    lit: [0.96, 0.9, 0.8],
    shade: [0.28, 0.34, 0.38],
    mote: [1, 0.86, 0.5],
    petal: [1, 0.7, 0.78],
    edge: [1, 0.8, 0.45],
    sparkle: [1, 0.9, 0.6],
  },
};
var Qt = {
  temple: { petals: 1, snow: 0, motes: 0.6, clouds: 1, embers: 0, water: 0 },
  snow: { petals: 0, snow: 1, motes: 0.3, clouds: 0.7, embers: 1, water: 0 },
  river: { petals: 0.45, snow: 0, motes: 1, clouds: 0.3, embers: 0, water: 1 },
};
var LABELS3 = ["temple", "snow", "river"];
function zs(aJ = {}) {
  let dpr = aJ.dpr > 0 ? aJ.dpr : 1,
    aL = Math.min(aJ.width || 1920, aJ.height || 1080) < 600,
    aM = (aJ.cores > 0 && aJ.cores <= 4) || (aJ.memGB > 0 && aJ.memGB <= 3),
    aN = !!aJ.touch || aL;
  if (aJ.force === "high") {
    aM = false;
    aN = false;
  } else {
    if (aJ.force === "mid") {
      aM = false;
      aN = true;
    } else {
      if (aJ.force === "low") {
        aM = true;
        aN = true;
      }
    }
  }
  let aO;
  if (aN) {
    aO = aM
      ? {
          tier: "low",
          pixelRatio: 1,
          snow: 120,
          petals: 60,
          motes: 24,
          sparkles: 30,
          embers: 12,
          fog: 1,
          octaves: 3,
          post: false,
          dof: false,
          bloom: false,
          rays: false,
          raySamples: 0,
        }
      : {
          tier: "mid",
          pixelRatio: Math.min(dpr, 1.5),
          snow: 260,
          petals: 120,
          motes: 50,
          sparkles: 50,
          embers: 24,
          fog: 2,
          octaves: 4,
          post: true,
          dof: true,
          bloom: true,
          rays: true,
          raySamples: 24,
        };
  } else {
    aO = aM
      ? {
          tier: "mid",
          pixelRatio: Math.min(dpr, 2),
          snow: 300,
          petals: 140,
          motes: 60,
          sparkles: 60,
          embers: 30,
          fog: 2,
          octaves: 4,
          post: true,
          dof: true,
          bloom: true,
          rays: true,
          raySamples: 24,
        }
      : {
          tier: "high",
          pixelRatio: Math.min(dpr, 2),
          snow: 700,
          petals: 260,
          motes: 120,
          sparkles: 90,
          embers: 40,
          fog: 2,
          octaves: 5,
          post: true,
          dof: true,
          bloom: true,
          rays: true,
          raySamples: 40,
        };
  }
  aO.touch = !!aJ.touch || aL;
  aO.pinned = !!aJ.force;
  let aP = !!aJ.saveData || /^(slow-2g|2g|3g)$/.test(aJ.net || ""),
    aQ = aJ.memGB >= 6 && aJ.cores >= 8;
  aO.lite =
    aJ.force === "high"
      ? !!aJ.saveData
      : aP || aO.tier === "low" || (aJ.memGB > 0 && aJ.memGB <= 2) || ((!!aJ.touch || aL) && !aQ);
  aO.animate = !aJ.reducedMotion;
  if (!aO.animate) {
    aO.snow = 0;
    aO.petals = 0;
    aO.motes = 0;
    aO.sparkles = 0;
    aO.embers = 0;
  }
  return aO;
}
function ae(aJ, max, aL) {
  return Math.max(max, Math.min(aL, aJ));
}
function J(aJ, aK, exitK) {
  let aM = ae((exitK - aJ) / (aK - aJ), 0, 1);
  return aM * aM * (3 - 2 * aM);
}
function Re(exitK) {
  return exitK < 0.5 ? 4 * exitK * exitK * exitK : 1 - Math.pow(-2 * exitK + 2, 3) / 2;
}
function se(zoom, zoom2, aL) {
  return zoom + (zoom2 - zoom) * aL;
}
function getLookTo(step) {
  let aK = ee[step],
    aL = Jo[aK.light],
    record = { blur: aK.blur, dim: aK.dim, rays: aK.rays, bloom: aK.bloom };
  for (let key of Object.keys(aL)) {
    record[key] = aL[key].slice();
  }
  return record;
}
function Vs(lookFrom, lookTo, aL, look) {
  for (let key of Object.keys(lookTo)) {
    if (Array.isArray(lookTo[key])) {
      look[key] = look[key] || [0, 0, 0];
      for (let index = 0; index < 3; index++) {
        look[key][index] = se(lookFrom[key][index], lookTo[key][index], aL);
      }
    } else {
      look[key] = se(lookFrom[key], lookTo[key], aL);
    }
  }
  return look;
}
function getLookFrom(look) {
  return Vs(look, look, 0, {});
}
export {
  J,
  LABELS2,
  LABELS3,
  Qt,
  Re,
  VALUE_0_8,
  VALUE_10,
  VALUE_10000,
  VALUE_1300,
  VALUE_1700,
  VALUE_2600,
  VALUE_30,
  VALUE_4000,
  VALUE_45,
  VALUE_9,
  VALUE_900,
  Vs,
  ae,
  ee,
  font,
  font2,
  fragmentShader10,
  fragmentShader11,
  fragmentShader12,
  fragmentShader13,
  fragmentShader14,
  fragmentShader4,
  fragmentShader5,
  fragmentShader6,
  fragmentShader7,
  fragmentShader8,
  fragmentShader9,
  getLookFrom,
  getLookTo,
  se,
  value08,
  zs,
};
