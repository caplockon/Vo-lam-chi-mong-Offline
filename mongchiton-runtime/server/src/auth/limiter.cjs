// Fixed-window attempt counter used against password guessing and registration spam.
class Limiter {
  constructor({ limit, windowMs, now = Date.now, max = 50000 }) {
    Object.assign(this, { limit, windowMs, now, max });
    this.entries = new Map();
  }
  entry(key) {
    const now = this.now();
    let entry = this.entries.get(key);
    if (!entry || entry.reset <= now) {
      if (this.entries.size >= this.max)
        for (const [key, entry] of this.entries) if (entry.reset <= now) this.entries.delete(key);
      entry = { count: 0, reset: now + this.windowMs };
      if (this.entries.size < this.max) this.entries.set(key, entry);
    }
    return entry;
  }
  // Seconds until the key may try again, or 0 when allowed.
  blocked(key) {
    const entry = this.entry(key);
    return entry.count >= this.limit ? Math.ceil((entry.reset - this.now()) / 1000) : 0;
  }
  hit(key) {
    this.entry(key).count++;
  }
  clear(key) {
    this.entries.delete(key);
  }
}
module.exports = { Limiter };
