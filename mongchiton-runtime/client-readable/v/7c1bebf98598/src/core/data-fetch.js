import { a as g, b as i, d, f as emitNotice, j as n } from "../ui-kit/art-cache.js";
import { a as o } from "./event-bus.js";
import { A as getHref, L as flag, M as t, v as split, x as getSrc } from "./environment.js";
import {
  d as M,
  e as DATA,
  j as U,
  k as V,
  q as W,
  t as X,
  u as Y,
  w as Z,
} from "./resource-decryption.js";
function H(dataMountJson) {
  let hinh = String(dataMountJson);
  if (hinh.startsWith("/data/")) {
    return { rel: hinh.slice(6), plain: getSrc(hinh) };
  }
  if (hinh.startsWith("data/")) {
    return { rel: hinh.slice(5), plain: getHref(hinh) };
  }
  throw new Error('datafetch: đường dẫn phải bắt đầu bằng "data/" hoặc "/data/": ' + hinh);
}
function y() {
  return X() !== null && Y("data") && (!split || flag);
}
function I() {
  if (U()) {
    return y() ? "enc" : "plain";
  }
  let a0 = () => V().then(() => (y() ? "enc" : "plain"));
  if (split) {
    return flag ? a0() : "plain";
  }
  let a1 = W();
  return a1 === null
    ? "plain"
    : a1.then((result) => (result && !U() ? a0() : y() ? "enc" : "plain"));
}
var f = false,
  S = null;
function F() {
  return S !== null ? S : split && flag;
}
async function _(a0) {
  let buffer = a0.slice().buffer;
  return a0.length < 2 || a0[0] !== 31 || a0[1] !== 139
    ? buffer
    : new Response(
        new Blob([buffer]).stream().pipeThrough(new DecompressionStream("gzip")),
      ).arrayBuffer();
}
function z(bytes, a1) {
  return a1 === "arrayBuffer" ? bytes : JSON.parse(new TextDecoder().decode(bytes));
}
function m(plain, a1) {
  let a2 = a1.as || "json";
  return a1.retry
    ? n(plain, { as: a2, what: a1.what, priority: a1.priority, quiet: a1.quiet })
    : fetch(plain).then((response) =>
        response.ok
          ? (a2 === "json" ? response.json() : response.arrayBuffer()).then((result) => ({
              ok: true,
              status: response.status,
              data: result,
            }))
          : { ok: false, status: response.status, data: null },
      );
}
function O(text, what, a2) {
  if (!f && !a2.quiet) {
    f = true;
    d(
      new Error("cấu hình mã hoá hỏng (" + text + "), không có đường trần"),
      { where: "datafetch", what: what },
      null,
    );
  }
}
async function R(what, plain, a2) {
  let key = X(),
    url = t(Z(DATA + what)),
    text = "",
    error = null;
  try {
    let a8;
    if (a2.retry) {
      a8 = await n(url, {
        as: "arrayBuffer",
        what: a2.what,
        priority: a2.priority,
        quiet: a2.quiet,
      });
    } else {
      let response = await fetch(url);
      a8 = response.ok
        ? { ok: true, status: response.status, data: await response.arrayBuffer() }
        : { ok: false, status: response.status, data: null };
    }
    if (a8.ok) {
      let bytes = await _(M(key, a8.data));
      return { ok: true, status: a8.status, data: z(bytes, a2.as || "json"), enc: true };
    }
    text = "HTTP " + a8.status;
    if (F()) {
      O(text, what, a2);
      return { ok: false, status: a8.status, data: null };
    }
  } catch (error2) {
    text = String(error2 && error2.message ? error2.message : error2);
    error = error2;
  }
  if (F() && error) {
    O(text, what, a2);
    throw error;
  }
  if (!f && !a2.quiet) {
    f = true;
    d(
      new Error("cấu hình mã hoá hỏng (" + text + "), thử đường trần"),
      { where: "datafetch", what: what },
      null,
    );
  }
  let a7 = await m(plain, a2);
  if (a7.ok) {
    emitNotice(i.text);
  }
  return a7;
}
function J(dataMountJson, a1 = {}) {
  let { rel, plain } = H(dataMountJson),
    a4 = I();
  return a4 === "plain"
    ? m(plain, a1)
    : a4 === "enc"
      ? R(rel, plain, a1)
      : a4.then((result) => (result === "enc" ? R(rel, plain, a1) : m(plain, a1)));
}
function G(a0) {
  return J(a0, { as: "json" }).then((result) => {
    if (!result.ok) {
      throw new Error("HTTP " + result.status);
    }
    return result.data;
  });
}
var L = /^Không (nạp|tải) được dữ liệu /;
o.gate("notice", (a0) =>
  a0 && typeof a0.text == "string" && L.test(a0.text) ? (g.warn("net", a0.text), true) : false,
);
export { J as a, G as b };
