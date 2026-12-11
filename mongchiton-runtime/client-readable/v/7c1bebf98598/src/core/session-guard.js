import { c as e } from "./api-client.js";
import { s as h } from "./environment.js";
var NUMBERS = [0, 1500, 3000, 6000, 10000, 15000],
  VALUE_12000 = 12000,
  VALUE_15000 = 15000,
  y = 180 * 1000,
  VALUE_30000 = 30000,
  E = 1800 * 1000,
  VALUE_1000 = 1000,
  KET_NOI_LAI_THANH_CONG = "Kết nối lại thành công",
  b = "Mất kết nối với máy chủ, hãy đăng nhập lại",
  f = "Phiên đăng nhập hết hạn, hãy đăng nhập lại",
  x = "Tài khoản đang được dùng ở nơi khác",
  I = [
    "Gói đăng nhập sai định dạng",
    "Không tìm thấy nhân vật",
    "Chưa đăng nhập",
    x,
    "Bạn đăng nhập ở nơi khác, bị ngắt kết nối với server.",
  ];
function L(reason) {
  return /tải lại trang|bản cập nhật|phiên bản client/i.test(String(reason || ""));
}
var sessionGuard = null,
  d = null;
function B(j) {
  d = typeof j == "function" ? j : null;
}
function P(reason, l = false) {
  return sessionGuard !== null && sessionGuard.soft(reason, l);
}
function z() {
  return (
    sessionGuard !== null &&
    sessionGuard.wanted !== null &&
    !sessionGuard.kicked &&
    !sessionGuard.gaveUp
  );
}
var SessionGuard = class {
  constructor(env) {
    this.env = env;
    this.now = env.now || (() => Date.now());
    this.setTimer = env.setTimer || ((j, l) => setTimeout(j, l));
    this.clearTimer = env.clearTimer || ((j) => clearTimeout(j));
    this.notify = env.notify || (() => {});
    this.status = env.status || (() => {});
    this.endless = typeof env.endless == "function" ? env.endless : () => env.endless === true;
    this.wanted = null;
    this.kicked = false;
    this.online = false;
    this.connecting = false;
    this.attempt = 0;
    this.timer = null;
    this.visible = true;
    this.frozen = false;
    this.lastIn = 0;
    this.lastInAt = 0;
    this.resumedAt = 0;
    this.recovered = 0;
    this.reconnecting = false;
    this.lostAt = 0;
    this.gaveUp = false;
    this.needTicket = false;
    this.shown = false;
  }
  enter(token, roleId, l) {
    this.wanted = { token: token, roleId: roleId, url: l || "" };
    this.kicked = false;
    this.attempt = 0;
    this.reconnecting = false;
    this.needTicket = false;
    this.gaveUp = false;
  }
  onWelcome() {
    this.online = true;
    this.connecting = false;
    this.attempt = 0;
    this.cancelTimer();
    this.lastIn = this.env.inBytes();
    this.lastInAt = this.now();
    this.gaveUp = false;
    if (this.reconnecting) {
      this.reconnecting = false;
      this.recovered++;
      this.notify(KET_NOI_LAI_THANH_CONG, false);
    }
    if (this.shown) {
      this.shown = false;
      this.status("back");
    }
  }
  onKick() {
    this.kicked = true;
    this.online = false;
    this.reconnecting = false;
    this.cancelTimer();
    if (this.shown) {
      this.shown = false;
      this.status("stop");
    }
  }
  soft(error, j = false) {
    return this.wanted === null || this.kicked || this.wanted.url
      ? false
      : j
        ? true
        : !this.reconnecting || this.online || !error || e(error) || L(error) || I.includes(error)
          ? false
          : error !== f || (typeof this.env.canRelogin == "function" && this.env.canRelogin());
  }
  onSoftKick(reason) {
    this.online = false;
    if (reason === f) {
      this.needTicket = true;
    }
  }
  onState(state, expected) {
    if (state === "closed") {
      this.online = false;
      this.connecting = false;
      if (!(
        expected ||
        this.wanted === null ||
        this.kicked ||
        this.gaveUp ||
        this.timer !== null
      )) {
        if (!this.reconnecting) {
          this.lostAt = this.now();
        }
        if (this.awake()) {
          this.schedule();
        }
      }
    }
  }
  onVisible(visible) {
    this.visible = visible;
    if (visible) {
      this.frozen = false;
      this.resume();
    }
  }
  onFreeze() {
    this.frozen = true;
  }
  onResume() {
    this.frozen = false;
    this.resume();
  }
  awake() {
    return this.visible || !this.frozen;
  }
  resume() {
    this.resumedAt = this.now();
    if (
      this.wanted !== null &&
      !this.kicked &&
      !this.gaveUp &&
      !this.online &&
      !this.connecting &&
      this.awake()
    ) {
      this.cancelTimer();
      this.attempt = 0;
      if (!this.lostAt) {
        this.lostAt = this.now();
      }
      this.schedule();
    }
  }
  tick() {
    if (!this.online || !this.visible) {
      return;
    }
    let now = this.now(),
      lastIn = this.env.inBytes();
    if (lastIn !== this.lastIn) {
      this.lastIn = lastIn;
      this.lastInAt = now;
      return;
    }
    if (now - Math.max(this.lastInAt, this.resumedAt) > VALUE_12000) {
      this.online = false;
      this.attempt = 0;
      this.lostAt = now;
      this.cancelTimer();
      this.schedule();
    }
  }
  cancelTimer() {
    if (this.timer !== null) {
      this.clearTimer(this.timer);
      this.timer = null;
    }
  }
  schedule() {
    if (this.gaveUp) {
      return;
    }
    let value15000,
      j = this.now() - this.lostAt;
    if (this.attempt < NUMBERS.length) {
      value15000 = NUMBERS[this.attempt++];
    } else {
      if (this.endless()) {
        value15000 = VALUE_15000;
      } else {
        if (j < E) {
          value15000 = j < y ? VALUE_15000 : VALUE_30000;
        } else {
          this.reconnecting = false;
          this.gaveUp = true;
          this.shown = false;
          this.cancelTimer();
          this.status("giveup");
          this.notify(b, true);
          return;
        }
      }
    }
    if (!this.shown) {
      this.shown = true;
      this.status("retry");
    }
    this.timer = this.setTimer(() => {
      this.timer = null;
      this.run();
    }, value15000);
  }
  run() {
    let wanted = this.wanted;
    if (!(wanted === null || this.kicked || this.online || this.connecting)) {
      this.connecting = true;
      this.reconnecting = true;
      this.env.drop();
      if (this.needTicket) {
        this.relog(wanted);
        return;
      }
      this.dial(wanted);
    }
  }
  relog(wanted) {
    let j = () => {
        this.connecting = false;
        if (
          this.wanted === wanted &&
          this.timer === null &&
          !this.online &&
          !this.kicked &&
          this.awake()
        ) {
          this.schedule();
        }
      },
      l;
    try {
      l = Promise.resolve(this.env.relogin());
    } catch (error) {
      l = Promise.reject(error);
    }
    l.then((result) => {
      if (!(this.wanted !== wanted || this.kicked || this.online)) {
        if (result && typeof result.token == "string" && result.token) {
          this.needTicket = false;
          wanted.token = result.token;
          this.dial(wanted);
        } else {
          if (result && typeof result.stop == "string") {
            this.connecting = false;
            this.onKick();
            (this.env.stop || (() => {}))(result.stop || f);
          } else {
            j();
          }
        }
      }
    }, j);
  }
  dial(wanted) {
    let ticket;
    try {
      ticket = this.env.connect(wanted.token, wanted.roleId, wanted.url);
    } catch (error) {
      ticket = Promise.reject(error);
    }
    Promise.resolve(ticket).then(
      () => {},
      () => {
        this.connecting = false;
        if (this.timer === null && !this.online && !this.kicked && this.awake()) {
          this.schedule();
        }
      },
    );
  }
};
function buildGiuThe(locks) {
  if (!locks || typeof locks.request != "function") {
    return () => {};
  }
  let resolve = () => {},
    promise = new Promise((resolve2) => {
      resolve = resolve2;
    });
  Promise.resolve(
    locks.request("vlcm-giu-the-" + Math.random().toString(36).slice(2), () => promise),
  ).catch(() => {});
  return () => resolve();
}
function R(game, socket) {
  let n = socket.ws;
  if (n) {
    n.onmessage = null;
    n.onclose = null;
    n.onerror = null;
  }
  socket.close();
  socket.queue.length = 0;
  game.loading = true;
  game.route = null;
  game.autoAttack = false;
  game.pursueId = 0;
  game.keyWalking = false;
}
function getReconnect(j) {
  let { game, socket, bus } = j,
    doc = j.doc || document,
    win = j.win || window,
    sessionGuard2 = new SessionGuard({
      connect: (J, roleId, url) => game.start(J, roleId, url, true),
      drop: () => R(game, socket),
      inBytes: () => socket.stats.inBytes,
      now: () => performance.now(),
      notify: (text, K) => bus.emit("notice", { type: K ? 1 : 0, text: text }),
      endless: j.endless !== undefined ? j.endless : () => h.devKeep === true,
      status: (state) => bus.emit("net:relog", { state: state }),
      relogin: () => d(),
      canRelogin: () => d !== null,
      stop: (reason) => bus.emit("kick", { reason: reason }),
    });
  sessionGuard = sessionGuard2;
  let G = null,
    H = () => {
      if (G) {
        G();
        G = null;
      }
    };
  bus.on("ui:enter", ({ token, roleId }) => {
    sessionGuard2.enter(token, roleId);
    G = G || buildGiuThe(win.navigator && win.navigator.locks);
  });
  bus.on("net:relog", ({ state }) => {
    if (state === "giveup") {
      H();
    }
  });
  bus.on("xserver:target", ({ token, roleId, url }) => {
    sessionGuard2.cancelTimer();
    sessionGuard2.enter(token, roleId, url);
  });
  bus.on("self:info", () => sessionGuard2.onWelcome());
  bus.on("kick", () => {
    sessionGuard2.onKick();
    H();
  });
  bus.on("relog:kick", ({ reason }) => sessionGuard2.onSoftKick(reason));
  bus.on("net:state", ({ state, expected }) => sessionGuard2.onState(state, expected));
  sessionGuard2.visible = doc.visibilityState !== "hidden";
  doc.addEventListener("visibilitychange", () =>
    sessionGuard2.onVisible(doc.visibilityState !== "hidden"),
  );
  doc.addEventListener("freeze", () => sessionGuard2.onFreeze());
  doc.addEventListener("resume", () => sessionGuard2.onResume());
  win.addEventListener("pageshow", () => sessionGuard2.onVisible(doc.visibilityState !== "hidden"));
  win.addEventListener("online", () => sessionGuard2.resume());
  setInterval(() => sessionGuard2.tick(), VALUE_1000);
  return sessionGuard2;
}
export { L as a, B as b, P as c, z as d, R as e, getReconnect as f };
