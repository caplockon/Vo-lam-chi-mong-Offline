import { b as e } from "./art-button.js";
var items = null,
  VALUE_3000 = 3000,
  record = null,
  set = new WeakSet();
function m(items2) {
  items = items2;
}
function D() {
  return items;
}
function T(f) {
  if (!(!f || set.has(f) || typeof f.onChange != "function")) {
    set.add(f);
    f.onChange((g) => {
      if (g !== "defs" || !record) {
        return;
      }
      let i = record;
      if (Date.now() - i.at > VALUE_3000) {
        record = null;
        return;
      }
      if (i.api() !== f || !f.def(i.it.id)) {
        return;
      }
      record = null;
      let j = i.node.vlItemTip ? i.node.vlItemTip.get() : i.it;
      d(i.node, j && j.id === i.it.id ? j : i.it, f);
    });
  }
}
function y(anchor) {
  let rect =
    typeof anchor.getBoundingClientRect == "function" ? anchor.getBoundingClientRect() : null;
  return rect ? [rect.left + rect.width / 2, rect.top + rect.height / 2] : [0, 0];
}
function d(anchor, i, j, event) {
  if (!j.def(i.id)) {
    return false;
  }
  let inst = i.inst || {
      slot: 0,
      id: i.id,
      count: Math.max(i.count || 1, 1),
      quality: i.quality || 1,
      bind: i.bind,
      dur: 0,
      innate: 0,
      stars: [],
      opts: [],
      hours: i.hours,
    },
    [first, second] = event ? [event.clientX, event.clientY] : y(anchor);
  j.tooltip.show(i.id, () => j.describe(inst, "bag"), first, second, {
    anchor: anchor,
    compare: j.compareFor ? j.compareFor(inst) : null,
  });
  return true;
}
function k(set, g = items) {
  if (g && typeof g.askDefs == "function") {
    g.askDefs([...set].filter((item) => item > 0 && !g.def(item)));
  }
}
function I(node, get, api = () => items) {
  let vlItemTip = node.vlItemTip;
  node.vlItemTip = { get: get, api: api };
  if (node.dataset) {
    node.dataset.vlItemTip = "1";
  }
  if (vlItemTip || typeof node.addEventListener != "function") {
    return;
  }
  let q = () => node.vlItemTip,
    r = (event) => {
      let w = q().get(),
        x = q().api();
      return !x || !x.tooltip || !w || !(w.id > 0)
        ? false
        : (T(x),
          d(node, w, x, event)
            ? ((record = null), true)
            : ((record = { node: node, it: w, api: q().api, at: Date.now() }),
              typeof x.askDefs == "function" && x.askDefs([w.id]),
              true));
    };
  node.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "touch" && e(node)) {
      let w = q().get(),
        x = q().api();
      if (
        x &&
        w &&
        w.id > 0 &&
        typeof x.def == "function" &&
        !x.def(w.id) &&
        typeof x.askDefs == "function"
      ) {
        x.askDefs([w.id]);
      }
      return;
    }
    r(event);
  });
  node.addEventListener("contextmenu", (event) => {
    if (event.pointerType === "touch" && r(event)) {
      event.preventDefault();
    }
  });
  node.addEventListener("pointermove", (event) => {
    let w = q().api();
    if (w && w.tooltip) {
      w.tooltip.move(event.clientX, event.clientY);
    }
  });
  node.addEventListener("pointerleave", (event) => {
    if (record && record.node === node && (!event || event.pointerType === "mouse")) {
      record = null;
    }
    let w = q().api();
    if (w && w.tooltip) {
      w.tooltip.hide();
    }
  });
}
export { m as a, D as b, k as c, I as d };
