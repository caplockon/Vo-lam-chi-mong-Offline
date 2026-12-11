import { a as c } from "./swf-frame-reader.js";
var E = [
    null,
    [0, 32, 64, 96, 128, 160, 192, 224, 256, 288, 320, 352, 384, 416, 448],
    [0, 32, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 384],
    [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320],
  ],
  _ = [
    null,
    [0, 32, 48, 56, 64, 80, 96, 112, 128, 144, 160, 176, 192, 224, 256],
    [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160],
    [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160],
  ],
  T = [[11025, 12000, 8000], null, [22050, 24000, 16000], [44100, 48000, 32000]];
function w(d, start) {
  if (start + 4 > d.length || d[start] !== 255 || (d[start + 1] & 224) !== 224) {
    return null;
  }
  let h = (d[start + 1] >> 3) & 3,
    j = (d[start + 1] >> 1) & 3,
    m = d[start + 2] >> 4,
    p = (d[start + 2] >> 2) & 3;
  if (h === 1 || j === 0 || m === 0 || m === 15 || p === 3) {
    return null;
  }
  let layer = 4 - j,
    z = h === 3,
    kbps = (z ? E : _)[layer][m],
    rate = T[h][p],
    H = (d[start + 2] >> 1) & 1,
    size,
    samples;
  if (layer === 1) {
    size = (Math.floor((12000 * kbps) / rate) + H) * 4;
    samples = 384;
  } else {
    if (layer === 2 || z) {
      size = Math.floor((144000 * kbps) / rate) + H;
      samples = 1152;
    } else {
      size = Math.floor((72000 * kbps) / rate) + H;
      samples = 576;
    }
  }
  return {
    version: z ? 1 : h === 2 ? 2 : 2.5,
    layer: layer,
    kbps: kbps,
    rate: rate,
    size: size,
    samples: samples,
    channels: d[start + 3] >> 6 === 3 ? 1 : 2,
  };
}
function U(d) {
  return d.length < 10 || d[0] !== 73 || d[1] !== 68 || d[2] !== 51
    ? 0
    : 10 +
        (((d[6] & 127) << 21) | ((d[7] & 127) << 14) | ((d[8] & 127) << 7) | (d[9] & 127)) +
        (d[5] & 16 ? 10 : 0);
}
function k(d, f = 0) {
  let start = U(d),
    h = w(d, start);
  if (!h) {
    return null;
  }
  let record = {
      start: start,
      frames: 0,
      samples: 0,
      rate: h.rate,
      channels: h.channels,
      version: h.version,
      layer: h.layer,
      kbpsMin: h.kbps,
      kbpsMax: h.kbps,
      tail: 0,
      truncated: false,
    },
    start2 = start;
  for (; start2 < d.length;) {
    let m = w(d, start2);
    if (!m || m.rate !== h.rate || m.layer !== h.layer) {
      break;
    }
    if (start2 + m.size > d.length) {
      record.truncated = true;
      break;
    }
    record.frames++;
    record.samples += m.samples;
    if (m.kbps < record.kbpsMin) {
      record.kbpsMin = m.kbps;
    }
    if (m.kbps > record.kbpsMax) {
      record.kbpsMax = m.kbps;
    }
    start2 += m.size;
    if (f > 0 && record.frames >= f) {
      break;
    }
  }
  record.tail = d.length - start2;
  return record;
}
var VALUE_0 = 0,
  VALUE_14 = 14,
  VALUE_56 = 56,
  VALUE_76 = 76,
  VALUE_2 = 2,
  LABELS = [
    "PCM",
    "ADPCM",
    "MP3",
    "PCM-LE",
    "Nellymoser16",
    "Nellymoser8",
    "Nellymoser",
    "",
    "",
    "",
    "",
    "Speex",
  ],
  NUMBERS = [5512, 11025, 22050, 44100],
  textDecoder = new TextDecoder();
function P(buffer) {
  return ArrayBuffer.isView(buffer)
    ? new Uint8Array(buffer.buffer, buffer.byteOffset, buffer.byteLength)
    : new Uint8Array(buffer);
}
function M(d) {
  return d.length < 8 || d[1] !== 87 || d[2] !== 83
    ? ""
    : d[0] === 70
      ? "FWS"
      : d[0] === 67
        ? "CWS"
        : d[0] === 90
          ? "ZWS"
          : "";
}
async function C(cfg) {
  let decompressionStream = new DecompressionStream("deflate"),
    writer = decompressionStream.writable.getWriter();
  writer.write(cfg).catch(() => {});
  writer.close().catch(() => {});
  let reader = decompressionStream.readable.getReader(),
    list = [],
    m = 0;
  try {
    for (;;) {
      let { done, value: x } = await reader.read();
      if (done) {
        break;
      }
      list.push(x);
      m += x.length;
    }
  } catch (error) {
    if (m === 0) {
      throw error;
    }
  }
  let bytes = new Uint8Array(m),
    q = 0;
  for (let A of list) {
    bytes.set(A, q);
    q += A.length;
  }
  return bytes;
}
async function $(buffer) {
  let q = P(buffer),
    z = M(q);
  if (!z) {
    q = c(q);
    z = M(q);
  }
  if (!z) {
    throw new Error("không phải SWF (kể cả sau khi giải XOR)");
  }
  if (z === "ZWS") {
    throw new Error("SWF nén LZMA (ZWS) chưa được hỗ trợ");
  }
  let version = q[3],
    H = (q[4] | (q[5] << 8) | (q[6] << 16) | (q[7] << 24)) >>> 0,
    body = z === "CWS" ? await C(q.subarray(8)) : q.subarray(8);
  if (body.length + 8 < H) {
    throw new Error("SWF bị cụt: có " + (body.length + 8) + " byte, tiêu đề ghi " + H);
  }
  let view = new DataView(body.buffer, body.byteOffset, body.byteLength),
    sounds = [],
    map = new Map(),
    V = Math.ceil((5 + (body[0] >> 3) * 4) / 8) + 4;
  for (; V + 2 <= body.length;) {
    let uint16 = view.getUint16(V, true);
    V += 2;
    let a0 = uint16 >> 6,
      uint32 = uint16 & 63;
    if (uint32 === 63) {
      if (V + 4 > body.length) {
        break;
      }
      uint32 = view.getUint32(V, true);
      V += 4;
    }
    let a2 = V + uint32;
    if (a2 > body.length) {
      throw new Error("tag " + a0 + " ở vị trí " + V + " dài quá cuối file");
    }
    if (a0 === VALUE_14 && uint32 >= 7) {
      sounds.push(R(body, view, V, a2));
    } else {
      if (a0 === VALUE_76 || a0 === VALUE_56) {
        let a3 = V + 2;
        for (let uint16 = view.getUint16(V, true); uint16 > 0 && a3 + 2 < a2; uint16--) {
          let uint16 = view.getUint16(a3, true);
          a3 += 2;
          let a6 = a3;
          for (; a6 < a2 && body[a6] !== 0;) {
            a6++;
          }
          map.set(uint16, textDecoder.decode(body.subarray(a3, a6)));
          a3 = a6 + 1;
        }
      }
    }
    V = a2;
    if (a0 === VALUE_0) {
      break;
    }
  }
  let set = new Set();
  for (let sound of sounds) {
    sound.name = map.get(sound.charId) || "";
    set.add(sound.charId);
  }
  let otherSymbols = [];
  for (let [first, second] of map) {
    if (!set.has(first)) {
      otherSymbols.push(second);
    }
  }
  return { version: version, body: body, sounds: sounds, otherSymbols: otherSymbols };
}
function R(body, view, g, h) {
  let uint16 = view.getUint16(g, true),
    j = body[g + 2],
    format = j >> 4,
    record = {
      name: "",
      charId: uint16,
      format: format,
      formatName: LABELS[format] || "#" + format,
      rate: NUMBERS[(j >> 2) & 3],
      channels: (j & 1) + 1,
      sampleCount: view.getUint32(g + 3, true),
      seekSamples: 0,
      streamSamples: 0,
      offset: g + 7,
      length: h - (g + 7),
      playable: false,
    };
  if (format === VALUE_2 && record.length > 2) {
    record.seekSamples = Math.max(0, view.getInt16(g + 7, true));
    record.offset += 2;
    record.length -= 2;
    let q = k(body.subarray(record.offset, record.offset + record.length));
    if (q && q.frames > 0) {
      record.rate = q.rate;
      record.channels = q.channels;
      record.streamSamples = q.samples;
      record.playable = true;
    }
  }
  return record;
}
export { $ as a };
