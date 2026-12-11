import "./1-texture-atlas.js";
import { A as d, b as WALK, o as s } from "../avatar-parts.js";
import { e as N, f as P, j as R } from "../../ui-kit/rich-text.js";
import { t as kind, u as kind2 } from "../../core/core-packets.js";
import { getDir2 } from "./1-texture-atlas.js";
var VALUE_502 = 50;
var VALUE_32 = 32;
var ui = 0.55 * 25;
function pi(a6, a7, a8, a9, aa, ab) {
  let ac = aa - a8,
    ad = ab - a9,
    ae = ac * ac + ad * ad,
    af = ae > 0 ? ((a6 - a8) * ac + (a7 - a9) * ad) / ae : 0;
  af = af < 0 ? 0 : af > 1 ? 1 : af;
  return Math.hypot(a6 - a8 - ac * af, a7 - a9 - ad * af);
}
var Glide = class {
  constructor() {
    this.on = false;
    this.stepping = false;
    this.path = null;
    this.lx = 0;
    this.ly = 0;
    this.sx = 0;
    this.sy = 0;
    this.vx = 0;
    this.vy = 0;
    this.x0 = 0;
    this.y0 = 0;
    this.x1 = 0;
    this.y1 = 0;
    this.total = 0;
    this.dir = 0;
    this.wp = new Float64Array(VALUE_32 * 2);
    this.wl = new Float64Array(VALUE_32);
    this.wn = 0;
    this.wi = 0;
  }
};
function gt(main, a7, a8) {
  let path = main.path;
  if (path === null) {
    return 0;
  }
  let aa = 0;
  for (let ab = main.pi; ab * 2 < path.length; ab++) {
    let ac = path[ab * 2] * 25,
      ad = path[ab * 2 + 1] * 25;
    aa += Math.hypot(ac - a7, ad - a8);
    a7 = ac;
    a8 = ad;
  }
  return aa;
}
function bs(main, glide, a8, a9, aa, ab = false) {
  if (glide.stepping) {
    glide.lx = main.px;
    glide.ly = main.py;
    if (!aa) {
      glide.vx = main.px;
      glide.vy = main.py;
    }
  } else {
    if (aa) {
      glide.vx = main.px;
      glide.vy = main.py;
    } else {
      glide.lx = glide.vx = main.px;
      glide.ly = glide.vy = main.py;
    }
  }
  glide.path = main.path;
  glide.x0 = glide.vx;
  glide.y0 = glide.vy;
  glide.x1 = a8;
  glide.y1 = a9;
  glide.total = glide.stepping && aa ? gt(main, glide.sx, glide.sy) : gt(main, glide.lx, glide.ly);
  glide.on = main.path !== null && glide.total > 0;
  glide.wn = 0;
  glide.wi = 0;
  if (ab && glide.on) {
    di(main, glide);
  }
}
function di(main, glide) {
  let path = main.path,
    a9 = glide.wp,
    aa = path.length / 2 - 1,
    ab = 1;
  a9[0] = glide.x0;
  a9[1] = glide.y0;
  let ac = glide.x0,
    ad = glide.y0,
    ae = main.pi;
  for (let ag = main.pi + 1; ag <= aa && ab < VALUE_32 - 1; ag++) {
    let ah = ag === aa ? glide.x1 : path[ag * 2] * 25,
      aj = ag === aa ? glide.y1 : path[ag * 2 + 1] * 25,
      ak = true;
    for (let al = ae; al < ag; al++) {
      if (pi(path[al * 2] * 25, path[al * 2 + 1] * 25, ac, ad, ah, aj) > ui) {
        ak = false;
        break;
      }
    }
    if (!ak) {
      ac = path[(ag - 1) * 2] * 25;
      ad = path[(ag - 1) * 2 + 1] * 25;
      a9[ab * 2] = ac;
      a9[ab * 2 + 1] = ad;
      ab++;
      ae = ag;
    }
  }
  a9[ab * 2] = glide.x1;
  a9[ab * 2 + 1] = glide.y1;
  ab++;
  let af = glide.wl;
  af[0] = 0;
  for (let index = 1; index < ab; index++) {
    af[index] =
      af[index - 1] +
      Math.hypot(a9[index * 2] - a9[index * 2 - 2], a9[index * 2 + 1] - a9[index * 2 - 1]);
  }
  if (!(ab <= 2 || !(af[ab - 1] > 0))) {
    glide.wn = ab;
    glide.wi = 0;
    glide.dir = getDir2(a9[2] - a9[0], a9[3] - a9[1], glide.dir);
  }
}
function As(main, glide, a8) {
  if (main.path !== glide.path) {
    glide.on = false;
    main.stepPath(a8);
    return;
  }
  glide.vx = main.px;
  glide.vy = main.py;
  main.px = glide.sx = glide.lx;
  main.py = glide.sy = glide.ly;
  glide.stepping = true;
  try {
    let ad = main.speed * a8,
      path = main.path;
    main.stepPath(a8);
    if (main.path !== path && main.path !== null && glide.on && glide.path === main.path) {
      let af = ad - Math.hypot(main.px - glide.sx, main.py - glide.sy);
      if (af > 0.01 && main.speed > 0) {
        main.stepPath(af / main.speed);
      }
    }
  } finally {
    glide.stepping = false;
  }
  if (!glide.on) {
    if (main.path !== null) {
      main.px = glide.vx;
      main.py = glide.vy;
    }
    return;
  }
  if (main.path === null) {
    glide.on = false;
    return;
  }
  glide.lx = main.px;
  glide.ly = main.py;
  let a9 =
      glide.total > 0
        ? Math.min(1, Math.max(0, 1 - gt(main, glide.lx, glide.ly) / glide.total))
        : 1,
    aa,
    ab;
  if (glide.wn > 0) {
    let ag = glide.wp,
      ah = glide.wl,
      aj = a9 * ah[glide.wn - 1],
      ak = glide.wi;
    for (; ak < glide.wn - 2 && ah[ak + 1] < aj;) {
      ak++;
    }
    if (ak !== glide.wi) {
      glide.wi = ak;
      glide.dir = getDir2(ag[ak * 2 + 2] - ag[ak * 2], ag[ak * 2 + 3] - ag[ak * 2 + 1], glide.dir);
    }
    let al = ah[ak + 1] - ah[ak],
      am = al > 0 ? Math.min(1, Math.max(0, (aj - ah[ak]) / al)) : 1;
    aa = ag[ak * 2] + (ag[ak * 2 + 2] - ag[ak * 2]) * am;
    ab = ag[ak * 2 + 1] + (ag[ak * 2 + 3] - ag[ak * 2 + 1]) * am;
  } else {
    aa = glide.x0 + (glide.x1 - glide.x0) * a9;
    ab = glide.y0 + (glide.y1 - glide.y0) * a9;
  }
  let ac = VALUE_502;
  if (aa - glide.lx > ac || glide.lx - aa > ac || ab - glide.ly > ac || glide.ly - ab > ac) {
    glide.on = false;
    return;
  }
  glide.vx = aa;
  glide.vy = ab;
  main.px = aa;
  main.py = ab;
  main.dir = glide.dir;
}
var map2 = new WeakMap();
function ws(cullNow, src) {
  if (typeof Image != "function" || !cullNow || typeof cullNow.createTexture != "function") {
    return null;
  }
  let map = map2.get(cullNow);
  if (!map) {
    map = new Map();
    map2.set(cullNow, map);
    if (typeof cullNow.onRestored == "function") {
      cullNow.onRestored(() => map.clear());
    }
  }
  let record = map.get(src);
  if (!record) {
    record = { state: 0, tex: null };
    map.set(src, record);
    let aa = record,
      image = new Image();
    image.onload = () => {
      try {
        aa.tex = cullNow.createTexture(image, { premultiplied: false });
        aa.state = 1;
      } catch {
        aa.state = 2;
      }
    };
    image.onerror = () => {
      aa.state = 2;
    };
    image.src = src;
  }
  return record.state === 1 ? record.tex : null;
}
var VALUE_300 = 300;
var VALUE_75 = 75;
var VALUE_1_6 = 1.6;
var VALUE_3000 = 3000;
var width = 60;
var height = 3;
var VALUE_24 = 2;
var VALUE_02 = 0;
var VALUE_0_4 = 0.4;
var VALUE_16711680 = 16711680;
var VALUE_5002 = 500;
var VALUE_62 = 6;
var VALUE_45 = 4;
var VALUE_3 = 3;
var VALUE_350 = 350;
var VALUE_280 = 280;
var cosine = Math.cos(Math.PI / 4);
var VALUE_1002 = 100;
var VALUE_3002 = 300;
var VALUE_25 = 2;
var VALUE_33 = 3;
var VALUE_46 = 4;
var MOB_TYPE_5 = 5;
var VALUE_102 = 10;
var VALUE_17 = 17;
var VALUE_26 = 26;
var VALUE_252 = 25;
var VALUE_73 = 7;
function gs(want, name) {
  return s(want) || name === WALK;
}
function Ds(value100, value300) {
  return Math.floor(Math.random() * (value300 - value100 + 1)) + value100;
}
var VALUE_14 = 14;
var EFFECT = "effect";
var EID2501 = "eid2501";
var onLost = 100;
var VALUE_15 = 15;
var set = new Set();
function Te(a6) {
  for (let a7 of a6) {
    set.add(a7);
  }
}
function Bs(max, a7) {
  let max2 = Math.min(Math.max(max, 0), 1);
  return Math.min(1, 2 * (a7 === 0 ? 1 - max2 : max2));
}
var VALUE_172 = 17;
var sayMs = 8000;
var VALUE_27 = 2;
var VALUE_28 = 2;
var VALUE_03 = 0;
var VALUE_0_3 = 0.3;
var VALUE_20 = 20;
var VALUE_900 = 900;
var Ui = { [kind]: N, [kind2]: R };
var Hi = P;
var _look = [];
var Ci = d();
var BodyPart = class {
  constructor(type) {
    this.type = type;
    this.res = null;
    this.key = "";
    this.owned = false;
    this.want = "";
    this.name = "";
    this.time = 100;
    this.frames = 0;
    this.frame = 0;
    this.frameAt = 0;
    this.seenReady = false;
    this.oy = 0;
  }
};
export {
  As,
  BodyPart,
  Bs,
  Ci,
  Ds,
  EFFECT,
  EID2501,
  Glide,
  Hi,
  MOB_TYPE_5,
  Te,
  Ui,
  VALUE_02,
  VALUE_03,
  VALUE_0_3,
  VALUE_0_4,
  VALUE_1002,
  VALUE_102,
  VALUE_14,
  VALUE_15,
  VALUE_16711680,
  VALUE_17,
  VALUE_172,
  VALUE_1_6,
  VALUE_20,
  VALUE_24,
  VALUE_25,
  VALUE_252,
  VALUE_26,
  VALUE_27,
  VALUE_28,
  VALUE_280,
  VALUE_3,
  VALUE_300,
  VALUE_3000,
  VALUE_3002,
  VALUE_33,
  VALUE_350,
  VALUE_45,
  VALUE_46,
  VALUE_5002,
  VALUE_62,
  VALUE_73,
  VALUE_75,
  VALUE_900,
  _look,
  bs,
  cosine,
  gs,
  height,
  onLost,
  sayMs,
  set,
  width,
  ws,
};
