import "../avatar-parts.js";
import "../walk-grid.js";
import "../../chat/gm-badge.js";
import { a as J, c as glow, d as glow2 } from "../../ui-kit/rich-text.js";
import { o as VALUE_51, p as VALUE_52 } from "../../core/core-packets.js";
import { x as getSrc } from "../../core/environment.js";
var VALUE_1024 = 1024;
var VALUE_256 = 256;
var VALUE_4096 = 4096;
var VALUE_4 = 4;
var Cs = 48 * 1024 * 1024;
var VALUE_42 = 4;
var VALUE_1000 = 1000;
var VALUE_2000 = 2000;
var VALUE_0_25 = 0.25;
var VALUE_500 = 500;
var VALUE_30000 = 30000;
var VALUE_10000 = 10000;
var VALUE_2 = 2;
var VALUE_1 = 1;
function ls(a6) {
  return rs(a6 * textScale);
}
function rs(size) {
  return Math.ceil(size * 1.4) + VALUE_2 * 2 + 2;
}
var textScale = 1;
var $s = Object.freeze({});
var floats = new Float32Array(0);
var floats2 = new Float32Array(0);
function hs(floats, floats2, height, height2, width, width2, max) {
  let ad = Math.max((max - 1) / 2, 0),
    ae = Math.floor(ad),
    af = ad - ae,
    ag = 1 / Math.max(max, 1);
  for (let index = 0; index < height; index++) {
    let aj = index * width2;
    for (let index = 0; index < height2; index++) {
      let al = 0,
        am = Math.max(index - ae, 0),
        an = Math.min(index + ae, height2 - 1);
      for (let ao = am; ao <= an; ao++) {
        al += floats[aj + ao * width];
      }
      if (af > 0) {
        if (index - ae - 1 >= 0) {
          al += floats[aj + (index - ae - 1) * width] * af;
        }
        if (index + ae + 1 < height2) {
          al += floats[aj + (index + ae + 1) * width] * af;
        }
      }
      floats2[aj + index * width] = al * ag;
    }
  }
}
function ns(bytes, width, height, a9, aa, ab, alpha, max, strength) {
  let af = width * height;
  if (strength > 0 && alpha > 0) {
    if (floats.length < af) {
      floats = new Float32Array(af);
      floats2 = new Float32Array(af);
    }
    for (let index = 0; index < af; index++) {
      floats[index] = bytes[index * 4 + 3] / 255;
    }
    hs(floats, floats2, height, width, 1, width, max);
    hs(floats2, floats, width, height, width, 1, max);
  }
  for (let index = 0; index < af; index++) {
    let aj = index * 4,
      ak = bytes[aj + 3] / 255,
      al = 0;
    if (strength > 0 && alpha > 0) {
      al = Math.min(floats[index] * strength, 1) * alpha * (1 - ak);
    }
    bytes[aj] = Math.round(bytes[aj] * ak + a9 * al);
    bytes[aj + 1] = Math.round(bytes[aj + 1] * ak + aa * al);
    bytes[aj + 2] = Math.round(bytes[aj + 2] * ak + ab * al);
    bytes[aj + 3] = Math.round((ak + al) * 255);
  }
}
function Vs(stroke) {
  let match = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(stroke);
  if (!match) {
    return null;
  }
  let a8 = match[1];
  if (a8.length === 3) {
    a8 = a8[0] + a8[0] + a8[1] + a8[1] + a8[2] + a8[2];
  }
  let int = parseInt(a8, 16);
  return [(int >> 16) & 255, (int >> 8) & 255, int & 255];
}
var TextureAtlas = class {
  constructor(_renderer) {
    this._renderer = _renderer;
    this._byStyle = new WeakMap();
    this._byKey = new Map();
    this._canvas = new OffscreenCanvas(512, 64);
    this._ctx = this._canvas.getContext("2d", { willReadFrequently: true });
    this._scale = 0;
    this._size = 0;
    this._pages = [];
    this._maxPages = 1;
    this._noPage = { tex: null, shelves: [], curY: 0, count: 0, live: 0 };
    this._empty = { tex: null, sx: 0, sy: 0, w: 0, h: 0, page: this._noPage, stamp: 0 };
    this.rebuilds = 0;
    this.deferred = 0;
    this._ticked = false;
    this._now = 0;
    this._spent = 0;
    this._resetAt = -1 / 0;
    this._fullUntil = -1 / 0;
    this._trimAt = 0;
    this._build(this._wantScale());
    _renderer.onRestored(() => {
      this._pages.length = 0;
      this._build(this._wantScale());
    });
  }
  get _tex() {
    return this._pages.length > 0 ? this._pages[0].tex : null;
  }
  get pages() {
    return this._pages.length;
  }
  _wantScale() {
    let dpr = this._renderer.dpr;
    return dpr > 0 ? dpr : 1;
  }
  tick(a6) {
    this._ticked = true;
    this._now = a6;
    this._spent = 0;
    if (a6 - this._trimAt >= VALUE_10000) {
      this._trimAt = a6;
      this._trim();
    }
  }
  _trim() {
    if (!(this._pages.length < 2)) {
      this._census(this._now - VALUE_30000);
      for (let a6 = this._pages.length - 1; a6 >= 1; a6--) {
        let _page = this._pages[a6];
        if (_page.live === 0) {
          this._recycle(_page);
          _page.tex.destroy();
          this._pages.splice(a6, 1);
        }
      }
    }
  }
  _build(_scale) {
    let _size = Math.min(Math.ceil((VALUE_1024 * _scale) / VALUE_256) * VALUE_256, VALUE_4096);
    if (this._pages.length === 0 || _size !== this._size) {
      for (let _page of this._pages) {
        _page.tex.destroy();
      }
      this._pages.length = 0;
      this._size = _size;
      this._maxPages = Math.max(1, Math.min(VALUE_4, Math.floor(Cs / (_size * _size * 4))));
    }
    this._scale = _scale;
    if (this._pages.length === 0) {
      this._addPage();
    }
    for (let _page of this._pages) {
      _page.tex.width = _size / _scale;
      _page.tex.height = _size / _scale;
    }
    this._empty.tex = this._pages[0].tex;
    this._reset();
  }
  _addPage() {
    let _size = this._size,
      texture = this._renderer.createTexture(
        { width: _size, height: _size, data: new Uint8Array(_size * _size * 4) },
        { sharp: false },
      );
    texture.snap = true;
    texture.width = _size / this._scale;
    texture.height = _size / this._scale;
    let record = { tex: texture, shelves: [], curY: 0, count: 0, live: 0 };
    this._pages.push(record);
    return record;
  }
  _reset() {
    for (let a6 of this._byKey.values()) {
      a6.map.clear();
    }
    for (let _page of this._pages) {
      _page.shelves.length = 0;
      _page.curY = 0;
    }
  }
  _recycle(_page) {
    for (let a7 of this._byKey.values()) {
      for (let [first, second] of a7.map) {
        if (second.page === _page) {
          a7.map.delete(first);
        }
      }
    }
    _page.shelves.length = 0;
    _page.curY = 0;
  }
  _census(a6) {
    for (let _page of this._pages) {
      _page.count = 0;
      _page.live = 0;
    }
    for (let a8 of this._byKey.values()) {
      for (let a9 of a8.map.values()) {
        a9.page.count++;
        if (a9.stamp >= a6) {
          a9.page.live++;
        }
      }
    }
  }
  _allocIn(page, width, h) {
    let _size = this._size;
    for (let shelve of page.shelves) {
      if (shelve.h >= h && shelve.h <= h * 2 && shelve.x + width <= _size) {
        let x = shelve.x;
        shelve.x += width + VALUE_1;
        return { page: page, x: x, y: shelve.y };
      }
    }
    if (page.curY + h > _size) {
      return null;
    }
    let record = { y: page.curY, h: h, x: width + VALUE_1 };
    page.shelves.push(record);
    page.curY += h + VALUE_1;
    return { page: page, x: 0, y: record.y };
  }
  _alloc(width, h) {
    for (let _page of this._pages) {
      let a9 = this._allocIn(_page, width, h);
      if (a9 !== null) {
        return a9;
      }
    }
    return null;
  }
  _makeRoom(width, h) {
    if (this._pages.length < this._maxPages) {
      return this._allocIn(this._addPage(), width, h);
    }
    if (!this._ticked) {
      this.rebuilds++;
      this._reset();
      return this._alloc(width, h);
    }
    let _now = this._now;
    if (_now < this._fullUntil) {
      return null;
    }
    this._census(_now - VALUE_1000);
    let _page = this._pages[0];
    for (let _page2 of this._pages) {
      if (_page2.live < _page.live) {
        _page = _page2;
      }
    }
    let aa = _page.live === 0;
    return aa ||
      (_page.count - _page.live >= _page.count * VALUE_0_25 && _now - this._resetAt >= VALUE_2000)
      ? (aa || (this._resetAt = _now),
        this.rebuilds++,
        this._recycle(_page),
        this._allocIn(_page, width, h))
      : ((this._fullUntil = _now + VALUE_500), null);
  }
  setTextScale(textScale2) {
    textScale2 = textScale2 > 0 ? textScale2 : 1;
    if (textScale2 !== textScale) {
      textScale = textScale2;
      this._byKey.clear();
      this._byStyle = new WeakMap();
      this._reset();
      this.rebuilds++;
    }
  }
  _entry(a6) {
    let size = (a6.size || 12) * textScale,
      color = a6.color || "#fff",
      stroke = a6.stroke === undefined ? "#000" : a6.stroke,
      bold = !!a6.bold,
      font = a6.font || J,
      glow3 = a6.glow || (a6.strokeWidth >= 3 ? glow2 : glow),
      ad =
        size +
        "|" +
        color +
        "|" +
        stroke +
        "|" +
        bold +
        "|" +
        glow3.alpha +
        "|" +
        glow3.blur +
        "|" +
        glow3.strength +
        "|" +
        font,
      record = this._byKey.get(ad);
    if (record === undefined) {
      record = {
        size: size,
        color: color,
        stroke: stroke,
        bold: bold,
        family: font,
        glow: glow3,
        rgb: null,
        map: new Map(),
      };
      this._byKey.set(ad, record);
    }
    this._byStyle.set(a6, record);
    return record;
  }
  _glowColor(a6) {
    if (a6.rgb === null) {
      let rgb = Vs(a6.stroke);
      if (rgb === null) {
        let _ctx = this._ctx;
        _ctx.clearRect(0, 0, 1, 1);
        _ctx.fillStyle = a6.stroke;
        _ctx.fillRect(0, 0, 1, 1);
        let data = _ctx.getImageData(0, 0, 1, 1).data;
        rgb = [data[0], data[1], data[2]];
      }
      a6.rgb = rgb;
    }
    return a6.rgb;
  }
  get(a6, a7 = $s) {
    let _scale = this._wantScale();
    if (_scale !== this._scale) {
      this._build(_scale);
    }
    let a9 = this._byStyle.get(a7);
    if (a9 === undefined) {
      a9 = this._entry(a7);
    }
    let aa = a9.map.get(a6);
    if (aa === undefined) {
      aa = this._rasterize(a6, a9);
      if (aa === null) {
        this.deferred++;
        return this._empty;
      }
      a9.map.set(a6, aa);
    }
    aa.stamp = this._now;
    return aa;
  }
  _rasterize(a6, a7) {
    let _ticked = this._ticked;
    if (_ticked && this._spent >= VALUE_42) {
      return null;
    }
    let now = _ticked ? performance.now() : 0,
      _scale = this._scale,
      font = "" + (a7.bold ? "bold " : "") + a7.size * _scale + "px " + a7.family,
      _ctx = this._ctx;
    _ctx.font = font;
    let w = Math.ceil(_ctx.measureText(a6).width / _scale) + VALUE_2 * 2 + 2,
      h = rs(a7.size),
      width = Math.ceil(w * _scale),
      height = Math.ceil(h * _scale);
    if (width > this._size || height > this._size) {
      return this._empty;
    }
    let ah = this._alloc(width, height);
    if (ah === null && ((ah = this._makeRoom(width, height)), ah === null)) {
      return null;
    }
    let _canvas = this._canvas;
    if (_canvas.width < width || _canvas.height < height) {
      _canvas.width = Math.max(_canvas.width, Math.ceil(width / 256) * 256);
      _canvas.height = Math.max(_canvas.height, Math.ceil(height / 64) * 64);
      _ctx = this._ctx = _canvas.getContext("2d", { willReadFrequently: true });
    }
    _ctx.clearRect(0, 0, width, height);
    _ctx.font = font;
    _ctx.textBaseline = "top";
    _ctx.fillStyle = a7.color;
    let ak = Math.round((VALUE_2 + 1) * _scale);
    _ctx.fillText(a6, ak, ak);
    let bytes = new Uint8Array(_ctx.getImageData(0, 0, width, height).data.buffer);
    if (a7.stroke) {
      let an = this._glowColor(a7),
        glow = a7.glow;
      ns(bytes, width, height, an[0], an[1], an[2], glow.alpha, glow.blur * _scale, glow.strength);
    } else {
      ns(bytes, width, height, 0, 0, 0, 0, 0, 0);
    }
    let page = ah.page;
    this._renderer.updateTexture(
      page.tex,
      { width: width, height: height, data: bytes },
      ah.x,
      ah.y,
    );
    if (_ticked) {
      this._spent += performance.now() - now;
    }
    return {
      tex: page.tex,
      sx: ah.x / _scale,
      sy: ah.y / _scale,
      w: w,
      h: h,
      page: page,
      stamp: 0,
    };
  }
};
var VALUE_0 = 0;
var VALUE_12 = 1;
var VALUE_22 = 2;
var as = Object.freeze({
  [VALUE_12]: {
    text: "PC",
    style: Object.freeze({
      size: 10,
      color: "#87ceeb",
      stroke: "#300b00",
      bold: false,
      glow: glow,
    }),
  },
  [VALUE_22]: {
    text: "ĐT",
    style: Object.freeze({
      size: 10,
      color: "#ffa54f",
      stroke: "#300b00",
      bold: false,
      glow: glow,
    }),
  },
});
var VALUE_43 = 4;
function getDevice(look) {
  let avatar = VALUE_0;
  for (let a8 = look.length - 1; a8 >= 0; a8--) {
    if (look[a8].kind === VALUE_51) {
      let avatar2 = look[a8].avatar;
      if (avatar2 === VALUE_12 || avatar2 === VALUE_22) {
        avatar = avatar2;
      }
      look.splice(a8, 1);
    }
  }
  return avatar;
}
function ji(a6) {
  return a6 && a6.touchPrimary ? VALUE_22 : VALUE_12;
}
function fs(px, w, nameY, h, w2, h2) {
  return { x: px - (w >> 1) - w2 + VALUE_43, y: nameY + h - h2 };
}
var VALUE_7 = 7;
var VALUE_30 = 30;
var VALUE_23 = 2;
var src = getSrc("/art/program526/skin/sceneRes.tse/");
function getRealm(look) {
  let avatar = 0;
  for (let a8 = look.length - 1; a8 >= 0; a8--) {
    if (look[a8].kind === VALUE_52) {
      let avatar2 = look[a8].avatar;
      if (Number.isInteger(avatar2) && avatar2 >= 1 && avatar2 <= VALUE_7) {
        avatar = avatar2;
      }
      look.splice(a8, 1);
    }
  }
  return avatar;
}
function ys(a6, nameY, h) {
  return { x: a6 - VALUE_23 - VALUE_30, y: Math.round(nameY + (h - VALUE_30) / 2) };
}
function getSrc2(realm) {
  return src + ("ui.jingjie.j" + realm + ".png");
}
var state = 0;
var state2 = 1;
var state3 = 2;
var map = new WeakMap();
function ms(cullNow, realm) {
  if (
    !(realm >= 1 && realm <= VALUE_7) ||
    typeof Image != "function" ||
    !cullNow ||
    typeof cullNow.createTexture != "function"
  ) {
    return null;
  }
  let map2 = map.get(cullNow);
  if (!map2) {
    map2 = new Map();
    map.set(cullNow, map2);
    if (typeof cullNow.onRestored == "function") {
      cullNow.onRestored(() => map2.clear());
    }
  }
  let record = map2.get(realm);
  if (!record) {
    record = { state: state, tex: null };
    map2.set(realm, record);
    let aa = record,
      image = new Image();
    image.onload = () => {
      try {
        aa.tex = cullNow.createTexture(image, { premultiplied: false });
        aa.state = state2;
      } catch {
        aa.state = state3;
      }
    };
    image.onerror = () => {
      aa.state = state3;
    };
    image.src = getSrc2(realm);
  }
  return record.state === state2 ? record.tex : null;
}
var VALUE_6 = 6;
var max = 2;
var VALUE_44 = 4;
var VALUE_10 = 10;
var VALUE_0_252 = 0.25;
var VALUE_0_75 = 0.75;
var VALUE_0_268 = 0.268;
var VALUE_0_5 = 0.5;
var li = [1, 1, 0, -1, -1, -1, 0, 1];
var ri = [0, 1, 1, 1, 0, -1, -1, -1];
var VALUE_0_9962 = 0.9962;
var VALUE_0_866 = 0.866;
var VALUE_100 = 100;
var VALUE_220 = 220;
var VALUE_50 = 50;
var VALUE_72 = 7;
function getDir2(steerX, steerY, dir) {
  let a9 = (Math.atan2(steerY, steerX) * 180) / Math.PI - 90;
  a9 = ((a9 % 360) + 360) % 360;
  if (dir >= 0) {
    let aa = Math.abs(a9 - (dir & 7) * 45) % 360;
    if (aa > 180) {
      aa = 360 - aa;
    }
    if (aa <= 22.5 + VALUE_72) {
      return dir & 7;
    }
  }
  return Math.round(a9 / 45) & 7;
}
var SteerPlan = class {
  constructor() {
    this.pts = new Int16Array((VALUE_6 + VALUE_10 * 2 + 4) * 2);
    this.n = 0;
    this.tx = 0;
    this.ty = 0;
    this.exact = false;
    this.side = 0;
    this.sideUx = 0;
    this.sideUy = 0;
    this.dist = null;
    this.par = null;
    this.seen = null;
    this.heap = null;
    this.chain = null;
    this.stamp = 0;
    this.bx = 0;
    this.by = 0;
  }
  line(grid, line, a8, a9, aa, ab, ac) {
    let pts = this.pts,
      x = line,
      y = a8,
      ag = ab;
    pts[ag * 2] = x;
    pts[ag * 2 + 1] = y;
    ag++;
    let ah = Math.abs(a9 - line),
      aj = Math.abs(aa - a8),
      ak = a9 > line ? 1 : -1,
      al = aa > a8 ? 1 : -1,
      am = ah - aj;
    this.bx = 0;
    this.by = 0;
    let an = 0;
    for (; (x !== a9 || y !== aa) && an < ac && ag * 2 < pts.length;) {
      let ao = am * 2,
        x2 = x,
        y2 = y,
        ar = am;
      if (ao > -aj) {
        ar -= aj;
        x2 += ak;
      }
      if (ao < ah) {
        ar += ah;
        y2 += al;
      }
      if (!grid.canStep(x, y, x2, y2)) {
        this.bx = x2 - x;
        this.by = y2 - y;
        break;
      }
      am = ar;
      x = x2;
      y = y2;
      pts[ag * 2] = x;
      pts[ag * 2 + 1] = y;
      ag++;
      an++;
    }
    this.n = ag;
    return x === a9 && y === aa;
  }
  start(grid, line, a8, a9, aa, sideUx, sideUy) {
    let ad = a9 + sideUx * VALUE_6 * 25,
      ae = aa + sideUy * VALUE_6 * 25;
    return this.line(grid, line, a8, Math.round(ad / 25), Math.round(ae / 25), 0, VALUE_6 + 2) &&
      this.n >= 2
      ? ((this.exact = true), (this.tx = ad), (this.ty = ae), this.n)
      : this.bend(grid, line, a8, sideUx, sideUy);
  }
  bend(grid, line, a8, sideUx, sideUy) {
    this.exact = false;
    if (!this.detour(grid, line, a8, sideUx, sideUy)) {
      this.n = 1;
      this.pts[0] = line;
      this.pts[1] = a8;
    }
    let ab = this.n - 1;
    this.tx = this.pts[ab * 2] * 25;
    this.ty = this.pts[ab * 2 + 1] * 25;
    return this.n;
  }
  detour(grid, line, a8, sideUx, sideUy) {
    let ab = VALUE_10,
      ac = ab * 2 + 1,
      ad = ab * 10;
    if (this.dist === null) {
      this.dist = new Int32Array(ac * ac);
      this.par = new Int16Array(ac * ac);
      this.seen = new Uint32Array(ac * ac);
      this.heap = new Int32Array(ac * ac * 8);
      this.chain = new Int16Array(ac * ac);
    }
    if (this.side !== 0 && this.sideUx * sideUx + this.sideUy * sideUy < VALUE_0_866) {
      this.side = 0;
    }
    let dist = this.dist,
      par = this.par,
      seen = this.seen,
      heap = this.heap;
    this.stamp = (this.stamp + 1) >>> 0;
    if (this.stamp === 0) {
      seen.fill(0);
      this.stamp = 1;
    }
    let stamp = this.stamp,
      ak = ab * ac + ab;
    dist[ak] = 0;
    par[ak] = -1;
    seen[ak] = stamp;
    let al = 0;
    heap[al++] = ak;
    let am = -1,
      an = 0,
      ao = 0,
      ap = 0,
      side = this.side;
    for (; al > 0;) {
      let az = heap[0],
        aA = heap[--al];
      if (al > 0) {
        let aH = 0;
        for (;;) {
          let aI = aH * 2 + 1;
          if (aI >= al) {
            break;
          }
          let aJ = aI + 1 < al && heap[aI + 1] < heap[aI] ? aI + 1 : aI;
          if (heap[aJ] >= aA) {
            break;
          }
          heap[aH] = heap[aJ];
          aH = aJ;
        }
        heap[aH] = aA;
      }
      let aB = az & 1023,
        aC = az >> 10;
      if (aC !== dist[aB]) {
        continue;
      }
      let aD = (aB % ac) - ab,
        aE = (aB - (aB % ac)) / ac - ab;
      if (aC > 0) {
        let aK = aD * sideUx + aE * sideUy,
          aL = aE * sideUx - aD * sideUy,
          aM = aK - VALUE_0_268 * Math.abs(aL);
        if (aK >= VALUE_0_75 && aM >= VALUE_0_5 && aK >= (VALUE_0_252 * aC) / 10) {
          let aN = am < 0 || aM > an + 0.05;
          if (!aN && aM > an - 0.05) {
            if (aC !== ao) {
              aN = aC < ao;
            } else {
              if (side !== 0 && Math.sign(aL) !== Math.sign(ap)) {
                aN = Math.sign(aL) === side;
              } else {
                aN = Math.abs(aL) < Math.abs(ap);
              }
            }
          }
          if (aN) {
            am = aB;
            an = aM;
            ao = aC;
            ap = aL;
          }
        }
      }
      let x = line + aD,
        y = a8 + aE;
      for (let index = 0; index < 8; index++) {
        let aP = li[index],
          aQ = ri[index],
          aR = aD + aP,
          aS = aE + aQ,
          aT = aC + (aP !== 0 && aQ !== 0 ? 14 : 10);
        if (aT > ad || aR < -ab || aR > ab || aS < -ab || aS > ab) {
          continue;
        }
        let aU = (aS + ab) * ac + aR + ab;
        if ((seen[aU] === stamp && dist[aU] <= aT) || !grid.canStep(x, y, x + aP, y + aQ)) {
          continue;
        }
        seen[aU] = stamp;
        dist[aU] = aT;
        par[aU] = aB;
        let aV = aT * 1024 + aU,
          aW = al++;
        for (; aW > 0;) {
          let aX = (aW - 1) >> 1;
          if (heap[aX] <= aV) {
            break;
          }
          heap[aW] = heap[aX];
          aW = aX;
        }
        heap[aW] = aV;
      }
    }
    if (am < 0) {
      return false;
    }
    if (Math.abs(ap) >= 1) {
      this.side = Math.sign(ap);
      this.sideUx = sideUx;
      this.sideUy = sideUy;
    }
    let chain = this.chain,
      au = 0;
    for (let aY = am; aY !== -1; aY = par[aY]) {
      chain[au++] = aY;
    }
    let line2 = line,
      aw = a8,
      ax = 1;
    this.pts[0] = line;
    this.pts[1] = a8;
    let ay = au - 1;
    for (; ay > 0;) {
      let aZ = 0,
        b0 = 0,
        b1 = 0;
      for (; aZ < ay; aZ++) {
        let b2 = chain[aZ];
        b0 = line + (b2 % ac) - ab;
        b1 = a8 + (b2 - (b2 % ac)) / ac - ab;
        if (aZ === ay - 1 || this.clear(grid, line2, aw, b0, b1)) {
          break;
        }
      }
      this.line(grid, line2, aw, b0, b1, ax - 1, ac * 2);
      ax = this.n;
      line2 = b0;
      aw = b1;
      ay = aZ;
    }
    this.n = ax;
    return ax >= 2;
  }
  clear(a6, a7, a8, a9, aa) {
    let x = a7,
      y = a8,
      ad = Math.abs(a9 - a7),
      ae = Math.abs(aa - a8),
      af = a9 > a7 ? 1 : -1,
      ag = aa > a8 ? 1 : -1,
      ah = ad - ae;
    for (; x !== a9 || y !== aa;) {
      let aj = ah * 2,
        x2 = x,
        y2 = y;
      if (aj > -ae) {
        ah -= ae;
        x2 += af;
      }
      if (aj < ad) {
        ah += ad;
        y2 += ag;
      }
      if (!a6.canStep(x, y, x2, y2)) {
        return false;
      }
      x = x2;
      y = y2;
    }
    return true;
  }
  extend(grid, line, a8, steerUx, steerUy) {
    if (!this.exact) {
      return this.start(grid, line, a8, line * 25, a8 * 25, steerUx, steerUy);
    }
    let ab = this.tx + steerUx * VALUE_44 * 25,
      ac = this.ty + steerUy * VALUE_44 * 25;
    return this.line(grid, line, a8, Math.round(ab / 25), Math.round(ac / 25), 0, VALUE_44 + 2) &&
      this.n >= 2
      ? ((this.tx = ab), (this.ty = ac), this.n)
      : this.bend(grid, line, a8, steerUx, steerUy);
  }
  take() {
    return this.pts.slice(0, this.n * 2);
  }
};
export {
  SteerPlan,
  TextureAtlas,
  VALUE_0_866,
  VALUE_0_9962,
  VALUE_100,
  VALUE_220,
  VALUE_30,
  VALUE_50,
  as,
  fs,
  getDevice,
  getDir2,
  getRealm,
  ji,
  ls,
  max,
  ms,
  ys,
};
