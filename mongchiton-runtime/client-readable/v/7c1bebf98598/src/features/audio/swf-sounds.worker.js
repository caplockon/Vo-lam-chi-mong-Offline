import { a as c } from "../../rendering/swf-sound-reader.js";
import "../../rendering/swf-frame-reader.js";
import "../../core/export-namespace.js";
self.addEventListener("message", async (event) => {
  let { url, buffer } = event.data;
  try {
    let buffer2 = buffer;
    if (!buffer2) {
      let response = await fetch(url);
      if (!response.ok) {
        throw new Error("HTTP " + response.status);
      }
      buffer2 = await response.arrayBuffer();
    }
    let j = await c(buffer2),
      buffer3 =
        j.body.byteOffset === 0 && j.body.byteLength === j.body.buffer.byteLength
          ? j.body.buffer
          : j.body.slice().buffer;
    self.postMessage(
      {
        ok: true,
        version: j.version,
        buffer: buffer3,
        sounds: j.sounds,
        otherSymbols: j.otherSymbols,
      },
      [buffer3],
    );
  } catch (error) {
    self.postMessage({ ok: false, error: String(error?.message ?? error) });
  }
});
