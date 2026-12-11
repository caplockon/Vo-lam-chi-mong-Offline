var CaptureWorklet = class extends AudioWorkletProcessor {
  constructor() {
    super();
    this.buf = new Float32Array(2048);
    this.n = 0;
    this.on = true;
    this.port.onmessage = (c) => {
      if (c.data === "stop") {
        this.flush();
        this.on = false;
      }
    };
  }
  flush() {
    if (this.n > 0) {
      let buf = this.buf.slice(0, this.n);
      this.port.postMessage(buf, [buf.buffer]);
      this.n = 0;
    }
  }
  process(c) {
    let d = c[0] && c[0][0];
    if (d && this.on) {
      for (let index = 0; index < d.length; index++) {
        this.buf[this.n++] = d[index];
        if (this.n === this.buf.length) {
          this.flush();
        }
      }
    }
    return this.on;
  }
};
registerProcessor("vlcm-voice-capture", CaptureWorklet);
