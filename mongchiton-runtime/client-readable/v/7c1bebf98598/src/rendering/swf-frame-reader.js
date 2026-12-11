function M(d) {
  let bytes;
  if (ArrayBuffer.isView(d)) {
    bytes = new Uint8Array(d.buffer.slice(d.byteOffset, d.byteOffset + d.byteLength));
  } else {
    bytes = new Uint8Array(d.slice(0));
  }
  let g = 0;
  for (; g < bytes.length;) {
    let byteCount = Math.min(g + 39, bytes.length);
    for (let i = g; i < byteCount; i++) {
      bytes[i] ^= 121;
    }
    g += 336;
  }
  return bytes;
}
async function k(alpha) {
  let decompressionStream = new DecompressionStream("deflate"),
    writer = decompressionStream.writable.getWriter(),
    reader = decompressionStream.readable.getReader();
  writer.write(alpha).catch(() => {});
  writer.close().catch(() => {});
  let list = [],
    p = 0;
  try {
    for (;;) {
      let { done, value: w } = await reader.read();
      if (done) {
        break;
      }
      list.push(w);
      p += w.length;
    }
  } catch (error) {
    if (list.length === 0) {
      throw error;
    }
  }
  let bytes = new Uint8Array(p),
    r = 0;
  for (let y of list) {
    bytes.set(y, r);
    r += y.length;
  }
  return bytes;
}
async function X(d) {
  let f = String.fromCharCode(d[0], d[1], d[2]);
  if (f === "FWS") {
    return { version: d[3], body: d.subarray(8) };
  }
  if (f === "CWS") {
    let body = await k(d.subarray(8));
    return { version: d[3], body: body };
  }
  throw new Error('Không phải SWF, header="' + f + "\x22");
}
function W(body) {
  let f = body[0] >> 3;
  return Math.ceil((5 + f * 4) / 8) + 4;
}
function* K(body, f, count) {
  let view = new DataView(body.buffer, body.byteOffset, body.byteLength),
    start = f;
  for (; start + 2 <= count;) {
    let uint16 = view.getUint16(start, true);
    start += 2;
    let code = uint16 >> 6,
      uint32 = uint16 & 63;
    if (uint32 === 63) {
      if (start + 4 > count) {
        break;
      }
      uint32 = view.getUint32(start, true);
      start += 4;
    }
    if (start + uint32 > count) {
      break;
    }
    yield { code: code, start: start, end: start + uint32 };
    start += uint32;
    if (code === 0) {
      return;
    }
  }
}
var textDecoder = new TextDecoder();
function S(body, start) {
  let g = start;
  for (; g < body.length && body[g] !== 0;) {
    g++;
  }
  return { text: textDecoder.decode(body.subarray(start, g)), next: g + 1 };
}
function b(body, start) {
  let g = 0,
    h = 0;
  for (; start < body.length;) {
    let i = body[start++];
    g |= (i & 127) << h;
    if (!(i & 128)) {
      break;
    }
    h += 7;
  }
  return { value: g >>> 0, next: start };
}
function L(body, h) {
  let start = h.start;
  if (h.code === 82) {
    start += 4;
    start = S(body, start).next;
  }
  start += 4;
  let l = b(body, start);
  start = l.next;
  let m = l.value;
  for (let index = 1; index < m; index++) {
    l = b(body, start);
    start = l.next;
  }
  l = b(body, start);
  start = l.next;
  let p = l.value;
  for (let index = 1; index < p; index++) {
    l = b(body, start);
    start = l.next;
  }
  l = b(body, start);
  start = l.next;
  let q = l.value;
  if (q > 1) {
    start += (q - 1) * 8;
  }
  l = b(body, start);
  start = l.next;
  let r = l.value,
    list = [];
  for (let index = 1; index < r; index++) {
    l = b(body, start);
    start = l.next;
    let B = l.value;
    if (start + B > body.length) {
      break;
    }
    list.push(textDecoder.decode(body.subarray(start, start + B)));
    start += B;
  }
  return list;
}
function U(d) {
  let bytes = d;
  if (
    bytes.length > 4 &&
    bytes[0] === 255 &&
    bytes[1] === 217 &&
    bytes[2] === 255 &&
    bytes[3] === 216
  ) {
    bytes = bytes.subarray(4);
  }
  for (let index = 1; index < bytes.length - 4; index++) {
    if (
      bytes[index] === 255 &&
      bytes[index + 1] === 217 &&
      bytes[index + 2] === 255 &&
      bytes[index + 3] === 216
    ) {
      let bytes2 = new Uint8Array(bytes.length - 4);
      bytes2.set(bytes.subarray(0, index));
      bytes2.set(bytes.subarray(index + 4), index);
      bytes = bytes2;
      break;
    }
  }
  return bytes;
}
function D(jpeg) {
  let f = 0;
  for (; f < jpeg.length - 8;) {
    if (jpeg[f] !== 255) {
      f++;
      continue;
    }
    let g = jpeg[f + 1];
    if (g >= 192 && g <= 207 && g !== 196 && g !== 200 && g !== 204) {
      let height = (jpeg[f + 5] << 8) | jpeg[f + 6];
      return { width: (jpeg[f + 7] << 8) | jpeg[f + 8], height: height };
    }
    if (g === 216 || g === 217) {
      f += 2;
      continue;
    }
    if (f + 3 >= jpeg.length) {
      break;
    }
    let h = (jpeg[f + 2] << 8) | jpeg[f + 3];
    f += 2 + h;
  }
  return null;
}
function O(d) {
  let map = new Map(),
    g = /(\w+)="([^"]*)"/g,
    match;
  for (; (match = g.exec(d)) !== null;) {
    map.set(match[1], match[2]);
  }
  g.lastIndex = 0;
  return map;
}
function T(text, map) {
  let list = [],
    B = /<s\s([^>]+)>([\s\S]*?)<\/s>/g,
    match;
  for (; (match = B.exec(text)) !== null;) {
    let G = O(match[1]),
      name = G.get("k") || "",
      int = parseInt(G.get("t") || "100", 10),
      int2 = parseInt(G.get("f") || "1", 10);
    if (!name || !map.has(name)) {
      continue;
    }
    let P = match[2],
      map2 = new Map(),
      V = /<p\s([^/]+)\/>/g,
      match2;
    for (; (match2 = V.exec(P)) !== null;) {
      let a2 = O(match2[1]),
        int = parseInt(a2.get("a") || "0", 10),
        int2 = parseInt(a2.get("f") || "0", 10),
        int3 = parseInt(a2.get("sx") || "0", 10),
        int4 = parseInt(a2.get("sy") || "0", 10),
        int5 = parseInt(a2.get("w") || "0", 10),
        int6 = parseInt(a2.get("h") || "0", 10),
        a9 = parseInt(a2.get("tx") || "0", 10) + parseInt(a2.get("ox") || "0", 10),
        aa = parseInt(a2.get("ty") || "0", 10) + parseInt(a2.get("oy") || "0", 10);
      map2.set(int + "_" + int2, {
        angle: int,
        frameIdx: int2,
        sx: int3,
        sy: int4,
        w: int5,
        h: int6,
        tx: a9,
        ty: aa,
        flip: false,
      });
    }
    let list2 = [7, 6, 5];
    for (let index = 0; index < 3; index++) {
      let angle = index + 1,
        ad = list2[index];
      for (let index = 0; index < int2; index++) {
        let af = angle + "_" + index;
        if (map2.has(af)) {
          continue;
        }
        let ag = map2.get(ad + "_" + index);
        if (ag) {
          map2.set(af, {
            angle: angle,
            frameIdx: index,
            sx: ag.sx,
            sy: ag.sy,
            w: ag.w,
            h: ag.h,
            tx: ag.w - ag.tx,
            ty: ag.ty,
            flip: true,
          });
        }
      }
    }
    let parts = new Array(8 * int2).fill(null);
    for (let ah of map2.values()) {
      if (ah.angle < 8 && ah.frameIdx < int2) {
        parts[ah.angle * int2 + ah.frameIdx] = ah;
      }
    }
    let a1 = map.get(name);
    list.push({
      name: name,
      time: int,
      frameCount: int2,
      parts: parts,
      jpeg: a1.jpeg,
      alpha: a1.alphaRaw,
    });
  }
  return list;
}
function $(text, map) {
  let list = [],
    z = /<status\s([^/]+)\/>/g,
    match;
  for (; (match = z.exec(text)) !== null;) {
    let C = O(match[1]),
      name = C.get("type") || "",
      int = parseInt(C.get("frame") || "1", 10),
      int2 = parseInt(C.get("time") || "100", 10),
      int3 = parseInt(C.get("width") || "0", 10),
      int4 = parseInt(C.get("height") || "0", 10),
      int5 = parseInt(C.get("tx") || "0", 10),
      int6 = parseInt(C.get("ty") || "0", 10);
    if (!name || !map.has(name)) {
      continue;
    }
    let list2 = [0, -1, -1, -1, 4, 3, 2, 1],
      parts = new Array(8 * int).fill(null);
    for (let angle of [0, 4, 5, 6, 7]) {
      let a2 = list2[angle];
      for (let index = 0; index < int; index++) {
        parts[angle * int + index] = {
          angle: angle,
          frameIdx: index,
          sx: index * int3,
          sy: a2 * int4,
          w: int3,
          h: int4,
          tx: int5,
          ty: int6,
          flip: false,
        };
      }
    }
    let list3 = [1, 2, 3];
    for (let index = 0; index < 3; index++) {
      let angle = index + 1,
        a6 = list3[index];
      for (let index = 0; index < int; index++) {
        let a8 = index;
        parts[angle * int + index] = {
          angle: angle,
          frameIdx: index,
          sx: a8 * int3,
          sy: a6 * int4,
          w: int3,
          h: int4,
          tx: int3 - int5,
          ty: int6,
          flip: true,
        };
      }
    }
    let a0 = map.get(name);
    list.push({
      name: name,
      time: int2,
      frameCount: int,
      parts: parts,
      jpeg: a0.jpeg,
      alpha: a0.alphaRaw,
    });
  }
  return list;
}
async function E(d) {
  let j = M(d),
    { body } = await X(j),
    view = new DataView(body.buffer, body.byteOffset, body.byteLength),
    v = W(body),
    map = new Map(),
    map2 = new Map(),
    C = null;
  for (let N of K(body, v, body.length)) {
    if (N.code === 35) {
      let uint16 = view.getUint16(N.start, true),
        uint32 = view.getUint32(N.start + 2, true),
        V = N.start + 6,
        Y = body.subarray(V, V + uint32),
        Z = V + uint32;
      map.set(uint16, { jpeg: U(Y), alphaRaw: Z < N.end ? body.subarray(Z, N.end) : null });
      continue;
    }
    if (N.code === 36) {
      let uint16 = view.getUint16(N.start, true);
      map.set(uint16, { jpeg: null, alphaRaw: null, lossless2: body.subarray(N.start, N.end) });
      continue;
    }
    if (N.code === 21) {
      let uint16 = view.getUint16(N.start, true),
        a2 = body.subarray(N.start + 2, N.end);
      map.set(uint16, { jpeg: U(a2), alphaRaw: null });
      continue;
    }
    if (N.code === 76 || N.code === 56) {
      let uint16 = view.getUint16(N.start, true),
        start = N.start + 2;
      for (let index = 0; index < uint16; index++) {
        let uint16 = view.getUint16(start, true);
        start += 2;
        let a7 = S(body, start);
        start = a7.next;
        map2.set(uint16, a7.text);
      }
      continue;
    }
    if ((N.code === 82 || N.code === 72) && C === null) {
      C = N;
    }
  }
  let text = "",
    isOldFormat = false;
  if (C) {
    let a8 = L(body, C);
    for (let a9 of a8) {
      if (a9.startsWith("<r>") || a9.startsWith("<r ")) {
        text = a9;
        break;
      }
      if (a9.includes("<status")) {
        text = a9;
        isOldFormat = true;
        break;
      }
    }
  }
  if (!text) {
    throw new Error("Không tìm thấy XML frame trong file");
  }
  let map3 = new Map();
  for (let [first, second] of map2) {
    let index = second.indexOf(".");
    if (index < 0) {
      continue;
    }
    let ad = second.substring(index + 1);
    if (!ad || ad === second) {
      continue;
    }
    let ae = map.get(first);
    if (ae) {
      map3.set(ad, ae);
    }
  }
  let statuses;
  if (isOldFormat) {
    statuses = $(text, map3);
  } else {
    statuses = T(text, map3);
  }
  if (statuses.length === 0) {
    throw new Error("Không tìm thấy trạng thái hợp lệ");
  }
  let J = statuses.map(async (statuse) => {
    if (statuse.alpha && statuse.alpha.length > 0) {
      try {
        statuse.alpha = await k(statuse.alpha);
      } catch {
        statuse.alpha = null;
      }
    }
  });
  await Promise.all(J);
  return { statuses: statuses, isOldFormat: isOldFormat };
}
export { M as a, U as b, D as c, E as d };
