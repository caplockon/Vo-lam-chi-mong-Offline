var VRES = ".vres";
if (new Uint8Array(new Uint32Array([1]).buffer)[0] !== 1) {
  throw new Error("resenc: chỉ chạy trên máy little-endian");
}
var integers = new Uint32Array([
  1116352408, 1899447441, 3049323471, 3921009573, 961987163, 1508970993, 2453635748, 2870763221,
  3624381080, 310598401, 607225278, 1426881987, 1925078388, 2162078206, 2614888103, 3248222580,
  3835390401, 4022224774, 264347078, 604807628, 770255983, 1249150122, 1555081692, 1996064986,
  2554220882, 2821834349, 2952996808, 3210313671, 3336571891, 3584528711, 113926993, 338241895,
  666307205, 773529912, 1294757372, 1396182291, 1695183700, 1986661051, 2177026350, 2456956037,
  2730485921, 2820302411, 3259730800, 3345764771, 3516065817, 3600352804, 4094571909, 275423344,
  430227734, 506948616, 659060556, 883997877, 958139571, 1322822218, 1537002063, 1747873779,
  1955562222, 2024104815, 2227730452, 2361852424, 2428436474, 2756734187, 3204031479, 3329325298,
]);
function X(c) {
  let count = c.length,
    h = ((count + 9 + 63) >> 6) << 6,
    bytes = new Uint8Array(h);
  bytes.set(c);
  bytes[count] = 128;
  let j = count * 8,
    view = new DataView(bytes.buffer);
  view.setUint32(h - 8, Math.floor(j / 4294967296), false);
  view.setUint32(h - 4, j >>> 0, false);
  let integers2 = new Uint32Array([
      1779033703, 3144134277, 1013904242, 2773480762, 1359893119, 2600822924, 528734635, 1541459225,
    ]),
    integers3 = new Uint32Array(64);
  for (let S = 0; S < h; S += 64) {
    for (let index = 0; index < 16; index++) {
      integers3[index] = view.getUint32(S + index * 4, false);
    }
    for (let index = 16; index < 64; index++) {
      let integer = integers3[index - 15],
        integer2 = integers3[index - 2],
        ab =
          ((integer >>> 7) | (integer << 25)) ^
          ((integer >>> 18) | (integer << 14)) ^
          (integer >>> 3),
        ac =
          ((integer2 >>> 17) | (integer2 << 15)) ^
          ((integer2 >>> 19) | (integer2 << 13)) ^
          (integer2 >>> 10);
      integers3[index] = (integers3[index - 16] + ab + integers3[index - 7] + ac) | 0;
    }
    let integer = integers2[0],
      integer2 = integers2[1],
      integer3 = integers2[2],
      integer4 = integers2[3],
      integer5 = integers2[4],
      integer6 = integers2[5],
      integer7 = integers2[6],
      integer8 = integers2[7];
    for (let index = 0; index < 64; index++) {
      let af =
          ((integer5 >>> 6) | (integer5 << 26)) ^
          ((integer5 >>> 11) | (integer5 << 21)) ^
          ((integer5 >>> 25) | (integer5 << 7)),
        ag = (integer5 & integer6) ^ (~integer5 & integer7),
        ah = (integer8 + af + ag + integers[index] + integers3[index]) | 0,
        ai =
          ((integer >>> 2) | (integer << 30)) ^
          ((integer >>> 13) | (integer << 19)) ^
          ((integer >>> 22) | (integer << 10)),
        aj = (integer & integer2) ^ (integer & integer3) ^ (integer2 & integer3),
        ak = (ai + aj) | 0;
      integer8 = integer7;
      integer7 = integer6;
      integer6 = integer5;
      integer5 = (integer4 + ah) | 0;
      integer4 = integer3;
      integer3 = integer2;
      integer2 = integer;
      integer = (ah + ak) | 0;
    }
    integers2[0] += integer;
    integers2[1] += integer2;
    integers2[2] += integer3;
    integers2[3] += integer4;
    integers2[4] += integer5;
    integers2[5] += integer6;
    integers2[6] += integer7;
    integers2[7] += integer8;
  }
  let bytes2 = new Uint8Array(32),
    view2 = new DataView(bytes2.buffer);
  for (let index = 0; index < 8; index++) {
    view2.setUint32(index * 4, integers2[index], false);
  }
  return bytes2;
}
var textEncoder = new TextEncoder();
function N(...c) {
  let d = 0;
  for (let h of c) {
    d += h.length;
  }
  let bytes = new Uint8Array(d),
    g = 0;
  for (let i of c) {
    bytes.set(i, g);
    g += i.length;
  }
  return bytes;
}
function G(c) {
  let text = "";
  for (let f of c) {
    text += (f < 16 ? "0" : "") + f.toString(16);
  }
  return text;
}
function B(rel) {
  return String(rel)
    .replace(/\\/g, "/")
    .replace(/^\/+/, "")
    .replace(/^res\//i, "")
    .toLowerCase()
    .replace(/\.mp3$/, ".bgm");
}
function se(words, integers, a2, a3, a4) {
  let a5 = words[0] | 0,
    a6 = words[1] | 0,
    a7 = words[2] | 0,
    a8 = words[3] | 0,
    a9 = words[4] | 0,
    aa = words[5] | 0,
    ab = words[6] | 0,
    ac = words[7] | 0,
    ad = integers[0] | 0,
    af = integers[1] | 0,
    ag = integers[2] | 0,
    count = a3.length,
    integers2 =
      (a3.byteOffset & 3) === 0 ? new Int32Array(a3.buffer, a3.byteOffset, count >>> 2) : null,
    integers3 = new Int32Array(16),
    bytes = new Uint8Array(integers3.buffer),
    al = a2 | 0;
  for (let am = 0; am < count; am += 64) {
    let an = 1634760805,
      ao = 857760878,
      ap = 2036477234,
      aq = 1797285236,
      ar = a5,
      as = a6,
      at = a7,
      au = a8,
      av = a9,
      aw = aa,
      ax = ab,
      ay = ac,
      az = al,
      aA = ad,
      aB = af,
      aC = ag;
    for (let aD = 0; aD < a4; aD += 2) {
      an = (an + ar) | 0;
      az ^= an;
      az = (az << 16) | (az >>> 16);
      av = (av + az) | 0;
      ar ^= av;
      ar = (ar << 12) | (ar >>> 20);
      an = (an + ar) | 0;
      az ^= an;
      az = (az << 8) | (az >>> 24);
      av = (av + az) | 0;
      ar ^= av;
      ar = (ar << 7) | (ar >>> 25);
      ao = (ao + as) | 0;
      aA ^= ao;
      aA = (aA << 16) | (aA >>> 16);
      aw = (aw + aA) | 0;
      as ^= aw;
      as = (as << 12) | (as >>> 20);
      ao = (ao + as) | 0;
      aA ^= ao;
      aA = (aA << 8) | (aA >>> 24);
      aw = (aw + aA) | 0;
      as ^= aw;
      as = (as << 7) | (as >>> 25);
      ap = (ap + at) | 0;
      aB ^= ap;
      aB = (aB << 16) | (aB >>> 16);
      ax = (ax + aB) | 0;
      at ^= ax;
      at = (at << 12) | (at >>> 20);
      ap = (ap + at) | 0;
      aB ^= ap;
      aB = (aB << 8) | (aB >>> 24);
      ax = (ax + aB) | 0;
      at ^= ax;
      at = (at << 7) | (at >>> 25);
      aq = (aq + au) | 0;
      aC ^= aq;
      aC = (aC << 16) | (aC >>> 16);
      ay = (ay + aC) | 0;
      au ^= ay;
      au = (au << 12) | (au >>> 20);
      aq = (aq + au) | 0;
      aC ^= aq;
      aC = (aC << 8) | (aC >>> 24);
      ay = (ay + aC) | 0;
      au ^= ay;
      au = (au << 7) | (au >>> 25);
      an = (an + as) | 0;
      aC ^= an;
      aC = (aC << 16) | (aC >>> 16);
      ax = (ax + aC) | 0;
      as ^= ax;
      as = (as << 12) | (as >>> 20);
      an = (an + as) | 0;
      aC ^= an;
      aC = (aC << 8) | (aC >>> 24);
      ax = (ax + aC) | 0;
      as ^= ax;
      as = (as << 7) | (as >>> 25);
      ao = (ao + at) | 0;
      az ^= ao;
      az = (az << 16) | (az >>> 16);
      ay = (ay + az) | 0;
      at ^= ay;
      at = (at << 12) | (at >>> 20);
      ao = (ao + at) | 0;
      az ^= ao;
      az = (az << 8) | (az >>> 24);
      ay = (ay + az) | 0;
      at ^= ay;
      at = (at << 7) | (at >>> 25);
      ap = (ap + au) | 0;
      aA ^= ap;
      aA = (aA << 16) | (aA >>> 16);
      av = (av + aA) | 0;
      au ^= av;
      au = (au << 12) | (au >>> 20);
      ap = (ap + au) | 0;
      aA ^= ap;
      aA = (aA << 8) | (aA >>> 24);
      av = (av + aA) | 0;
      au ^= av;
      au = (au << 7) | (au >>> 25);
      aq = (aq + ar) | 0;
      aB ^= aq;
      aB = (aB << 16) | (aB >>> 16);
      aw = (aw + aB) | 0;
      ar ^= aw;
      ar = (ar << 12) | (ar >>> 20);
      aq = (aq + ar) | 0;
      aB ^= aq;
      aB = (aB << 8) | (aB >>> 24);
      aw = (aw + aB) | 0;
      ar ^= aw;
      ar = (ar << 7) | (ar >>> 25);
    }
    an = (an + 1634760805) | 0;
    ao = (ao + 857760878) | 0;
    ap = (ap + 2036477234) | 0;
    aq = (aq + 1797285236) | 0;
    ar = (ar + a5) | 0;
    as = (as + a6) | 0;
    at = (at + a7) | 0;
    au = (au + a8) | 0;
    av = (av + a9) | 0;
    aw = (aw + aa) | 0;
    ax = (ax + ab) | 0;
    ay = (ay + ac) | 0;
    az = (az + al) | 0;
    aA = (aA + ad) | 0;
    aB = (aB + af) | 0;
    aC = (aC + ag) | 0;
    if (integers2 !== null && am + 64 <= count) {
      let aE = am >>> 2;
      integers2[aE] ^= an;
      integers2[aE + 1] ^= ao;
      integers2[aE + 2] ^= ap;
      integers2[aE + 3] ^= aq;
      integers2[aE + 4] ^= ar;
      integers2[aE + 5] ^= as;
      integers2[aE + 6] ^= at;
      integers2[aE + 7] ^= au;
      integers2[aE + 8] ^= av;
      integers2[aE + 9] ^= aw;
      integers2[aE + 10] ^= ax;
      integers2[aE + 11] ^= ay;
      integers2[aE + 12] ^= az;
      integers2[aE + 13] ^= aA;
      integers2[aE + 14] ^= aB;
      integers2[aE + 15] ^= aC;
    } else {
      integers3[0] = an;
      integers3[1] = ao;
      integers3[2] = ap;
      integers3[3] = aq;
      integers3[4] = ar;
      integers3[5] = as;
      integers3[6] = at;
      integers3[7] = au;
      integers3[8] = av;
      integers3[9] = aw;
      integers3[10] = ax;
      integers3[11] = ay;
      integers3[12] = az;
      integers3[13] = aA;
      integers3[14] = aB;
      integers3[15] = aC;
      let aF = Math.min(64, count - am);
      for (let index = 0; index < aF; index++) {
        a3[am + index] ^= bytes[index];
      }
    }
    al = (al + 1) | 0;
  }
}
function buildResKid(c, gen) {
  if (typeof c != "string" || !/^[0-9a-f]{64}$/i.test(c)) {
    throw new Error("resenc: khoá phải là 64 ký tự hex");
  }
  if (!Number.isInteger(gen) || gen < 1 || gen > 255) {
    throw new Error("resenc: thế hệ khoá 1..255");
  }
  let bytes = new Uint8Array(32);
  for (let index = 0; index < 32; index++) {
    bytes[index] = parseInt(c.substr(index * 2, 2), 16);
  }
  let resKidElement = X(N(textEncoder.encode("vlcm-res-kid"), bytes)),
    uint32 = new DataView(resKidElement.buffer).getUint32(0, true);
  return {
    raw: bytes,
    words: new Uint32Array(bytes.slice().buffer),
    gen: gen,
    kid: uint32,
    names: new Map(),
  };
}
function ae(key, rel) {
  let f = B(rel),
    name = key.names.get(f);
  if (name === undefined) {
    let h = G(X(N(key.raw, textEncoder.encode("n"), textEncoder.encode(f))).subarray(0, 16));
    name = h.slice(0, 2) + "/" + h.slice(2) + VRES;
    if (key.names.size > 20000) {
      key.names.clear();
    }
    key.names.set(f, name);
  }
  return name;
}
var ART = "@art/";
function ie(key, file, leaf) {
  let g = "a\x00" + file + "\x00" + leaf,
    name = key.names.get(g);
  if (name === undefined) {
    let i = G(X(N(key.raw, textEncoder.encode("af"), textEncoder.encode(file))).subarray(0, 16)),
      j = G(
        X(
          N(
            key.raw,
            textEncoder.encode("al"),
            textEncoder.encode(file),
            new Uint8Array(1),
            textEncoder.encode(leaf),
          ),
        ).subarray(0, 16),
      );
    name = "a/" + i + "/" + j + VRES;
    if (key.names.size > 20000) {
      key.names.clear();
    }
    key.names.set(g, name);
  }
  return name;
}
function be(file) {
  let parts = String(file).split("/");
  for (let index = 0; index < parts.length; index++) {
    let lowerCase = parts[index].toLowerCase();
    if (lowerCase.endsWith(".swf") || lowerCase.endsWith(".tse")) {
      return { file: parts.slice(0, index + 1).join("/"), rest: parts.slice(index + 1).join("/") };
    }
  }
  return null;
}
function de(key, buffer) {
  let buffer2 = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  if (buffer2.length < 28) {
    throw new Error("resenc: file quá ngắn");
  }
  let view = new DataView(buffer2.buffer, buffer2.byteOffset, 28);
  if (view.getUint32(0, true) !== 826626646) {
    throw new Error("resenc: không phải file .vres");
  }
  let h = buffer2[4];
  if (h !== 8 && h !== 12 && h !== 20) {
    throw new Error("resenc: số vòng lạ " + h);
  }
  if (buffer2[5] !== key.gen || view.getUint32(8, true) !== key.kid) {
    throw new Error("resenc: khoá không khớp (thế hệ " + buffer2[5] + ")");
  }
  let integers = new Uint32Array(buffer2.slice(12, 24).buffer),
    j = buffer2.subarray(28),
    uint32 = view.getUint32(24, true);
  se(
    key.words,
    integers,
    0,
    uint32 === 4294967295 || uint32 >= j.length ? j : j.subarray(0, uint32),
    h,
  );
  return j;
}
var DATA = "@data/",
  Q = Object.freeze({
    avatar: Object.freeze(["data/avatar/"]),
    map: Object.freeze(["data/map1/", "smallmap/"]),
    bgm: Object.freeze(["data/sound/bgsound"]),
    data: Object.freeze([DATA]),
    ico: Object.freeze(["data/ico_big/", "data/ico_jpg/"]),
    ui: Object.freeze(["ui/"]),
    sfx: Object.freeze(["data/sound/sound.tse"]),
    art: Object.freeze(["@art/"]),
  }),
  fe = Object.freeze({
    "program526/skin/skin.tse": Object.freeze([
      "ui.button.up",
      "ui.button.over",
      "ui.button.down",
      "ui.button.close.up",
      "ui.button.close.over",
      "ui.button.close.down",
      "ui.panel.canvas.bg",
      "ui.panel.title.bg",
      "ui.alert.bg",
    ]),
    "program526/skin/ui.tse": Object.freeze([
      "ui.main.map.button.sound.open.up",
      "ui.main.map.button.sound.open.over",
      "ui.main.map.button.sound.open.down",
      "ui.main.map.button.sound.close.up",
      "ui.main.map.button.sound.close.over",
      "ui.main.map.button.sound.close.down",
    ]),
  });
function pe(file, d) {
  let f = fe[file];
  return !!f && f.includes(String(d));
}
var ue = Object.freeze([
    "data/sound/bgsound3319.",
    DATA + "boot.json",
    "ui/login/",
    "ui/xingxiang_",
    "ui/wenzi_",
  ]),
  record = null,
  set = new Set();
function we(c) {
  set.add(c);
  return () => set.delete(c);
}
var Z = 0;
function he() {
  return Z;
}
function xe(c) {
  if (ee() !== c) {
    Z++;
    for (let d of set) {
      try {
        d();
      } catch (error) {
        console.error("[resenc]", error);
      }
    }
  }
}
function ee() {
  return record ? record.hex + "/" + record.key.gen + "/" + [...record.types].join(",") : "";
}
function ge(res) {
  let d = ee(),
    text = "";
  if (!res || typeof res != "object") {
    record = null;
  } else {
    try {
      let key = buildResKid(String(res.k || ""), Number(res.g)),
        set = new Set(
          (Array.isArray(res.t) ? res.t : []).filter((item) =>
            Object.prototype.hasOwnProperty.call(Q, item),
          ),
        );
      record = { key: key, types: set, hex: String(res.k).toLowerCase() };
    } catch (error) {
      record = null;
      text = String(error && error.message ? error.message : error);
    }
  }
  $ = true;
  xe(d);
  for (let j of resolves.splice(0)) {
    j();
  }
  return text;
}
var $ = false,
  resolves = [],
  ne = null;
function me() {
  return $;
}
function ye() {
  return $ ? Promise.resolve() : new Promise((resolve) => resolves.push(resolve));
}
function Ae(ticket) {
  ne = Promise.resolve(ticket).then(
    (result) => result === true,
    () => false,
  );
}
var set2 = null,
  F = false,
  re = Promise.resolve();
function Ee(ticket) {
  F = true;
  re = Promise.resolve(ticket)
    .then(
      (result) => {
        set2 = new Set(Array.isArray(result) ? result.map(String) : []);
      },
      () => {
        set2 = new Set();
      },
    )
    .finally(() => {
      F = false;
    });
}
function Ue(c) {
  return $ ? false : F ? true : set2 !== null && (set2.has(c) || set2.has("*"));
}
function je() {
  return $ || !F;
}
function ke() {
  return re;
}
function Oe() {
  return ne;
}
function Se() {
  return record ? { k: record.hex, g: record.key.gen } : null;
}
function ve(rel) {
  let d = B(rel);
  if (ue.some((item) => d.startsWith(item))) {
    return "";
  }
  for (let [key, entry] of Object.entries(Q)) {
    for (let h of entry) {
      if (d.startsWith(h)) {
        return key;
      }
    }
  }
  return "";
}
function He() {
  return record ? record.key : null;
}
function ze(c) {
  return record !== null && record.types.has(c);
}
function De(file, leaf) {
  if (!record) {
    throw new Error("resenc: chưa có khoá");
  }
  return "rese/" + record.key.gen + "/" + ie(record.key, file, leaf);
}
function Pe(rel) {
  if (!record) {
    throw new Error("resenc: chưa có khoá");
  }
  return "rese/" + record.key.gen + "/" + ae(record.key, rel);
}
export {
  buildResKid as a,
  ART as b,
  be as c,
  de as d,
  DATA as e,
  pe as f,
  we as g,
  he as h,
  ge as i,
  me as j,
  ye as k,
  Ae as l,
  Ee as m,
  Ue as n,
  je as o,
  ke as p,
  Oe as q,
  Se as r,
  ve as s,
  He as t,
  ze as u,
  De as v,
  Pe as w,
};
