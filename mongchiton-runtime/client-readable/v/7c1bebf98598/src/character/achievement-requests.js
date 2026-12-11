var Retry = class {
  constructor(now, d = {}) {
    this.now = now;
    this.timeoutMs = d.timeoutMs ?? 1500;
    this.max = d.max ?? 3;
    this.at = 0;
    this.tries = 0;
  }
  ask() {
    this.at = this.now() || 1;
    this.tries = 0;
  }
  answered() {
    this.at = 0;
    this.tries = 0;
  }
  get waiting() {
    return this.at !== 0;
  }
  due() {
    return this.at === 0 || this.now() - this.at < this.timeoutMs
      ? false
      : this.tries >= this.max
        ? (this.answered(), false)
        : (this.tries++, (this.at = this.now() || 1), true);
  }
};
export { Retry as a };
