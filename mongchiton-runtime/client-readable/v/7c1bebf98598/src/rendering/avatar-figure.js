import {
  A as e,
  B as f,
  a as STAND,
  i as VALUE_02,
  j as type,
  k as VALUE_2,
  l as VALUE_3,
  m as VALUE_8,
  n as o,
  t as p,
  v as q,
  w as r,
  z as s,
} from "./avatar-parts.js";
import { a as t } from "./canvas-image.js";
import { a as u } from "../ui-kit/dom-helpers.js";
import { l as w, p as x, t as getSrc, v as F } from "../ui-kit/art-cache.js";
var VALUE_115 = 115,
  VALUE_260 = 260,
  VALUE_0 = 0,
  D = [VALUE_02, type, VALUE_2, VALUE_3],
  map = new Map();
function z(file, name, Q) {
  let U = file + "|" + name + "|" + Q,
    V = map.get(U);
  if (!V) {
    V = G(file, name, Q).catch(() => null);
    map.set(U, V);
  }
  return V;
}
async function G(file, name, Q) {
  let rel = "res/data/avatar/" + file + ".tse",
    name2 = file.slice(file.lastIndexOf("/") + 1) + "." + name,
    Z = w(rel),
    a0 = Z
      ? Promise.resolve(null)
      : F(rel, name2).then((result) => {
          if (result && typeof Image < "u") {
            new Image().src = getSrc(rel, name2, { version: result.version });
          }
          return result;
        }),
    [first, second, third] = await Promise.all([x(rel), import("./tse-decode.js"), a0]);
  if (!first.ok || (!Z && !third)) {
    return null;
  }
  let { statuses } = await second.decodeTseBuffer(first.data),
    statuse = statuses.find((statuse) => statuse.name === name),
    part = statuse && statuse.parts ? statuse.parts[Q * statuse.frameCount] : null;
  if (!part || !(part.w > 0) || !(part.h > 0)) {
    return null;
  }
  if (Z) {
    let url = await t(statuse, part);
    return url
      ? {
          url: url,
          sheetW: part.w,
          sheetH: part.h,
          sx: 0,
          sy: 0,
          w: part.w,
          h: part.h,
          tx: part.tx,
          ty: part.ty,
          flip: !!part.flip,
        }
      : null;
  }
  return {
    url: getSrc(rel, name2, { version: third.version }),
    sheetW: third.entry.w,
    sheetH: third.entry.h,
    sx: part.sx,
    sy: part.sy,
    w: part.w,
    h: part.h,
    tx: part.tx,
    ty: part.ty,
    flip: !!part.flip,
  };
}
var Figure = class {
  constructor(J = {}) {
    this.centerX = J.centerX ?? VALUE_115;
    this.bottomY = J.bottomY ?? VALUE_260;
    this.middleY = J.middleY;
    this.status = J.status || STAND;
    this.parts = J.parts || D;
    this.node = u("div", J.className ? "cp-figure " + J.className : "cp-figure");
    this.key = "";
    this.token = 0;
  }
  clear() {
    this.key = "";
    this.token++;
    this.node.textContent = "";
  }
  async set(preRideFile, look, Q = true, _cikeBody = 0) {
    preRideFile = _cikeBody > 0 ? "mid" + _cikeBody : s(preRideFile, look);
    let Z = f(look || [], preRideFile, false, Q, false, e(), undefined, _cikeBody),
      files = Z.files;
    if (files[type] === "") {
      files[type] = "clothes/" + preRideFile;
    }
    let joined = this.parts.map((part) => files[part]).join("|");
    if (joined === this.key) {
      return;
    }
    this.key = joined;
    let a2 = ++this.token,
      a3 = o(VALUE_0),
      list = [];
    for (let index = 0; index < VALUE_8; index++) {
      let type = a3[index];
      if (!this.parts.includes(type) || files[type] === "") {
        continue;
      }
      let name = p(type, this.status);
      list.push(
        z(files[type], name, q(type, name, VALUE_0)).then((result) => ({ t: type, fr: result })),
      );
    }
    let a5 = await Promise.all(list);
    if (a2 !== this.token) {
      return;
    }
    if (
      Z.riding &&
      a5.some((item) => item.fr === null && (item.t === type || item.t === VALUE_02))
    ) {
      this.key = "";
      await this.set(preRideFile, look, false, _cikeBody);
      return;
    }
    let a6 = a5.filter((item) => item.fr !== null),
      max = 0,
      a8 = 1 / 0;
    for (let ad of a6) {
      max = Math.max(max, r(ad.t, Z.onMount) - ad.fr.ty + ad.fr.h);
      a8 = Math.min(a8, r(ad.t, Z.onMount) - ad.fr.ty);
    }
    let bottomY =
      this.middleY !== undefined && a6.length > 0 ? this.middleY + (max - a8) / 2 : this.bottomY;
    this.node.textContent = "";
    for (let ae of a6) {
      let af = ae.fr,
        figurePartElement = u("div", "cp-figure-part"),
        style = figurePartElement.style;
      style.left = this.centerX - af.tx + "px";
      style.top = Math.round(bottomY) - max + r(ae.t, Z.onMount) - af.ty + "px";
      style.width = af.w + "px";
      style.height = af.h + "px";
      style.backgroundImage = 'url("' + af.url + "\x22)";
      style.backgroundSize = af.sheetW + "px " + af.sheetH + "px";
      style.backgroundPosition = -af.sx + "px " + -af.sy + "px";
      if (af.flip) {
        style.transform = "scaleX(-1)";
      }
      this.node.appendChild(figurePartElement);
    }
  }
};
export { Figure as a };
