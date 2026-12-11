import { a as j } from "./event-bus.js";
var VLCM_LAST_PLAY = "vlcm_last_play";
function u(parsed) {
  if (!parsed || typeof parsed != "object" || parsed.v !== 1) {
    return null;
  }
  let n = (q, v, w) => Number.isInteger(q) && q >= v && q <= w;
  return typeof parsed.account != "string" ||
    parsed.account === "" ||
    parsed.account.length > 64 ||
    !n(parsed.server, 0, 2147483647) ||
    !n(parsed.channel, 0, 255) ||
    !n(parsed.roleId, 0, 2147483647)
    ? null
    : {
        v: 1,
        account: parsed.account.toLowerCase(),
        server: parsed.server,
        channel: parsed.channel,
        roleId: parsed.roleId,
        afk: parsed.afk === 1 ? 1 : 0,
        t: Number.isFinite(parsed.t) ? parsed.t : 0,
      };
}
function g(local) {
  if (!local) {
    return null;
  }
  try {
    return u(JSON.parse(local.getItem(VLCM_LAST_PLAY) || "null"));
  } catch {
    return null;
  }
}
function f(local) {
  r = null;
  try {
    if (local) {
      local.removeItem(VLCM_LAST_PLAY);
    }
  } catch {}
}
var r = null;
function c() {
  if (r) {
    r.play.t = Date.now();
    try {
      if (r.store) {
        r.store.setItem(VLCM_LAST_PLAY, JSON.stringify(r.play));
      }
    } catch {}
  }
}
function d(store, o) {
  let play = u({
    v: 1,
    account: String(o.account || ""),
    server: o.server | 0,
    channel: o.channel | 0,
    roleId: o.roleId | 0,
    afk: o.afk === 1 ? 1 : 0,
    t: 0,
  });
  r = play ? { store: store, play: play } : null;
  c();
}
function x(channel) {
  if (r && Number.isInteger(channel) && channel >= 0 && channel <= 255) {
    r.play.channel = channel;
    r.play.roleId = 0;
    c();
  }
}
j.on("self:channel", (payload) => {
  if (
    r &&
    payload &&
    Number.isInteger(payload.id) &&
    payload.id > 0 &&
    payload.id <= 255 &&
    payload.id !== r.play.channel
  ) {
    r.play.channel = payload.id;
    c();
  }
});
j.on("auto:state", (payload) => {
  let afk = payload && payload.on ? 1 : 0;
  if (r && r.play.afk !== afk) {
    r.play.afk = afk;
    c();
  }
});
var VLCM_PORTAL_SESSION = "vlcm_portal_session",
  m = 1800 * 1000,
  h = 720 * 60 * 1000,
  y = /^[0-9a-f]{32}$/,
  VALUE_64 = 64;
function O(local, now = Date.now()) {
  if (!local) {
    return null;
  }
  let parsed = null;
  try {
    parsed = JSON.parse(local.getItem(VLCM_PORTAL_SESSION) || "null");
  } catch {
    parsed = null;
  }
  return !(
    parsed &&
    typeof parsed.session == "string" &&
    y.test(parsed.session) &&
    typeof parsed.account == "string" &&
    parsed.account !== "" &&
    parsed.account.length <= VALUE_64
  ) ||
    (Number.isFinite(parsed.at) &&
      Number.isFinite(parsed.last) &&
      (now - parsed.last > m || now - parsed.at > h))
    ? (p(local), null)
    : parsed;
}
function k(local, v, keep = false, z = Date.now()) {
  if (!local || !y.test(v.session)) {
    return;
  }
  let A = keep
    ? { session: v.session, account: v.account }
    : { session: v.session, account: v.account, at: z, last: z };
  try {
    local.setItem(VLCM_PORTAL_SESSION, JSON.stringify(A));
  } catch {}
}
function P(local, last = Date.now()) {
  if (local) {
    try {
      let parsed = JSON.parse(local.getItem(VLCM_PORTAL_SESSION) || "null");
      if (parsed && Number.isFinite(parsed.at) && Number.isFinite(parsed.last)) {
        parsed.last = last;
        local.setItem(VLCM_PORTAL_SESSION, JSON.stringify(parsed));
      }
    } catch {}
  }
}
function p(local) {
  try {
    if (local) {
      local.removeItem(VLCM_PORTAL_SESSION);
    }
  } catch {}
  f(local);
}
export {
  VLCM_LAST_PLAY as a,
  g as b,
  f as c,
  d,
  x as e,
  VLCM_PORTAL_SESSION as f,
  O as g,
  k as h,
  P as i,
  p as j,
};
