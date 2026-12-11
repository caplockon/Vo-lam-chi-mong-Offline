import { a as buildResKid, d } from "../core/resource-decryption.js";
import { d as f } from "../rendering/swf-frame-reader.js";
import "../core/export-namespace.js";
var record = null;
function x(buffer, key) {
  return key
    ? ((!record || record.hex !== key.k || record.key.gen !== key.g) &&
        (record = { hex: key.k, key: buildResKid(key.k, key.g) }),
      d(record.key, buffer))
    : buffer;
}
async function b(jpeg, alpha) {
  let blob = new Blob([jpeg], { type: "image/jpeg" }),
    imageBitmap = await createImageBitmap(blob),
    { width, height } = imageBitmap,
    offscreenCanvas = new OffscreenCanvas(width, height),
    context = offscreenCanvas.getContext("2d", { willReadFrequently: true });
  if (!context) {
    imageBitmap.close();
    throw new Error("không tạo được canvas " + width + "x" + height + " (hết bộ nhớ canvas)");
  }
  context.drawImage(imageBitmap, 0, 0);
  imageBitmap.close();
  let imageData = context.getImageData(0, 0, width, height);
  offscreenCanvas.width = 0;
  offscreenCanvas.height = 0;
  let data = imageData.data;
  if (alpha && alpha.length === width * height) {
    for (let index = 0, I = width * height; index < I; index++) {
      let J = alpha[index],
        K = index << 2;
      data[K + 3] = J;
      if (data[K] > J) {
        data[K] = J;
      }
      if (data[K + 1] > J) {
        data[K + 1] = J;
      }
      if (data[K + 2] > J) {
        data[K + 2] = J;
      }
    }
  }
  let bytes = new Uint8Array(data.buffer.slice(0));
  return { width: width, height: height, pixels: bytes };
}
async function k(url, key, plain) {
  let error;
  try {
    let response = await fetch(url);
    if (response.ok) {
      return x(await response.arrayBuffer(), key);
    }
    error = new Error("HTTP " + response.status + "\x20" + url);
  } catch (error2) {
    error = error2;
  }
  if (!key || !plain) {
    throw error;
  }
  let response = await fetch(plain);
  if (!response.ok) {
    throw new Error(
      (error && error.message ? error.message : error) + "; đường trần HTTP " + response.status,
    );
  }
  return response.arrayBuffer();
}
self.addEventListener("message", async (event) => {
  let { id, url, key, plain } = event.data;
  try {
    let { statuses } = await f(await k(url, key, plain)),
      statuses2 = [],
      buffers = [];
    for (let statuse of statuses) {
      let width = 0,
        height = 0,
        pixels;
      if (statuse.jpeg) {
        let I = await b(statuse.jpeg, statuse.alpha);
        width = I.width;
        height = I.height;
        pixels = I.pixels;
      } else {
        pixels = new Uint8Array(0);
      }
      buffers.push(pixels.buffer);
      statuses2.push({
        name: statuse.name,
        time: statuse.time,
        frames: statuse.frameCount,
        parts: statuse.parts,
        width: width,
        height: height,
        pixels: pixels.buffer,
      });
    }
    self.postMessage({ id: id, ok: true, statuses: statuses2 }, buffers);
  } catch (error) {
    self.postMessage({ id: id, ok: false, error: String(error?.message ?? error) });
  }
});
