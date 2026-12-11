function u(win) {
  if (!win) {
    return "none";
  }
  let navigator = win.navigator;
  return navigator && navigator.wakeLock && typeof navigator.wakeLock.request == "function"
    ? "ok"
    : win.isSecureContext === false
      ? "insecure"
      : "none";
}
var KeepScreenAwake = class {
  constructor(c) {
    this.nav = c.nav;
    this.visible = c.visible;
    this.now = c.now || (() => Date.now());
    this.setTimer = c.setTimer || ((f, g) => setTimeout(f, g));
    this.clearTimer = c.clearTimer || ((f) => clearTimeout(f));
    this.warn = c.warn || (() => {});
    this.supported = !!(
      this.nav &&
      this.nav.wakeLock &&
      typeof this.nav.wakeLock.request == "function"
    );
    this.wanted = true;
    this.inGame = false;
    this.sentinel = null;
    this.pending = false;
    this.failedAt = 0;
    this.timer = null;
    this.warned = false;
    this.granted = 0;
  }
  want() {
    return this.supported && this.wanted && this.inGame && this.visible();
  }
  get active() {
    return this.sentinel !== null;
  }
  setWanted(wanted) {
    this.wanted = !!wanted;
    this.failedAt = 0;
    this.update();
  }
  setInGame(inGame) {
    this.inGame = !!inGame;
    this.failedAt = 0;
    this.update();
  }
  onVisible() {
    this.failedAt = 0;
    this.update();
  }
  onTap() {
    if (this.failedAt !== 0 && this.sentinel === null && this.now() - this.failedAt >= 5000) {
      this.failedAt = 0;
      this.update();
    }
  }
  update() {
    if (this.want()) {
      if (this.sentinel === null && !this.pending && this.failedAt === 0) {
        this.request();
      }
      return;
    }
    if (this.timer !== null) {
      this.clearTimer(this.timer);
      this.timer = null;
    }
    this.drop();
  }
  drop() {
    let sentinel = this.sentinel;
    if (sentinel !== null) {
      this.sentinel = null;
      Promise.resolve()
        .then(() => sentinel.release())
        .catch(() => {});
    }
  }
  request() {
    this.pending = true;
    let c;
    try {
      c = Promise.resolve(this.nav.wakeLock.request("screen"));
    } catch (error) {
      c = Promise.reject(error);
    }
    c.then(
      (result) => {
        this.pending = false;
        if (!!result) {
          this.granted++;
          if (!this.want()) {
            Promise.resolve()
              .then(() => result.release())
              .catch(() => {});
            return;
          }
          this.sentinel = result;
          if (typeof result.addEventListener == "function") {
            result.addEventListener("release", () => this.onReleased(result));
          }
        }
      },
      (error) => {
        this.pending = false;
        this.failedAt = Math.max(1, this.now());
        if (!this.warned) {
          this.warned = true;
          this.warn("không giữ sáng được màn hình: " + ((error && error.name) || error));
        }
      },
    );
  }
  onReleased(result) {
    if (this.sentinel === result) {
      this.sentinel = null;
      if (this.want() && this.timer === null) {
        this.timer = this.setTimer(() => {
          this.timer = null;
          this.update();
        }, 1000);
      }
    }
  }
};
function getWake(c) {
  let { win, doc, bus, game } = c;
  if (u(win) !== "ok") {
    return null;
  }
  let keepScreenAwake = new KeepScreenAwake({
      nav: win.navigator,
      visible: () => doc.visibilityState !== "hidden",
      now: () => Date.now(),
      warn: c.warn,
    }),
    getWanted = () => {
      let settings = game && game.settings,
        setting =
          settings && typeof settings.get == "function" ? settings.get("mobWake") : undefined;
      return typeof setting == "number" ? setting !== 0 : true;
    };
  bus.on("settings:changed", (payload) => {
    if (payload && payload.key === "mobWake") {
      keepScreenAwake.setWanted(payload.value !== 0);
    }
  });
  bus.on("scene:enter", () => {
    keepScreenAwake.wanted = getWanted();
    keepScreenAwake.setInGame(true);
  });
  bus.on("net:state", (payload) => {
    if (payload && payload.state === "closed") {
      keepScreenAwake.setInGame(false);
    }
  });
  bus.on("kick", () => keepScreenAwake.setInGame(false));
  doc.addEventListener("visibilitychange", () => keepScreenAwake.onVisible());
  if (typeof win.addEventListener == "function") {
    win.addEventListener("pageshow", () => keepScreenAwake.onVisible());
  }
  doc.addEventListener("pointerup", () => keepScreenAwake.onTap(), {
    capture: true,
    passive: true,
  });
  return keepScreenAwake;
}
export { u as a, KeepScreenAwake as b, getWake as c };
