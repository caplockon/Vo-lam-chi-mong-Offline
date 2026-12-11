import { a as e } from "./event-bus.js";
var l = { machine: false, all: false, self: false, tools: true },
  s = false;
function a() {
  return f() && l.tools;
}
function f() {
  return l.machine && (l.all || l.self);
}
function emitGmTools() {
  let g = a();
  if (g !== s) {
    s = g;
    e.emit("gm:tools", { on: g });
  }
}
function m(g) {
  l.machine = !!(g && g.gm);
  l.all = !!(g && g.gm && g.gmAll);
  l.tools = !(g && g.gmTools === false);
  emitGmTools();
}
function c(g) {
  l.self = !!g;
  emitGmTools();
}
export { a, f as b, m as c, c as d };
