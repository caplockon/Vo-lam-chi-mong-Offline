import { x as getSrc } from "../core/environment.js";
var src = getSrc("/art/program526/skin/ui.tse/"),
  x = {
    taskTitle: src + "ui.main.task.title.png",
    tabCurrentUp: src + "ui.main.button.currentTask.up.png",
    tabCurrentDown: src + "ui.main.button.currentTask.down.png",
    tabAbleUp: src + "ui.main.button.ableTask.up.png",
    tabAbleDown: src + "ui.main.button.ableTask.down.png",
  },
  src2 = getSrc("/res/data/ico_big/ico"),
  src3 = getSrc("/res/data/ico_jpg/icon_");
function f(i, className, textContent) {
  let element = document.createElement(i);
  if (className) {
    element.className = className;
  }
  if (textContent !== undefined) {
    element.textContent = textContent;
  }
  return element;
}
function buildImage(portrait, src, className, alt = "") {
  let image = new Image();
  image.className = className;
  image.alt = alt;
  image.draggable = false;
  portrait.dataset.src = src;
  image.onload = () => {
    if (portrait.dataset.src === src) {
      portrait.replaceChildren(image);
      portrait.classList.add("has-image");
    }
  };
  image.src = src;
}
function buildBtn(j, q, v, w) {
  let y = f("button", "art-btn " + j);
  y.type = "button";
  let record = {};
  for (let [key, entry] of Object.entries(q)) {
    let portrait = f("span", "art-face hidden", entry.text);
    buildImage(portrait, entry.url, "art-img", entry.text);
    record[key] = portrait;
    y.append(portrait);
  }
  let set = (G) => {
    for (let [key, entry] of Object.entries(record)) {
      entry.classList.toggle("hidden", key !== G);
    }
  };
  set(v);
  y.addEventListener("click", w);
  return { el: y, set: set };
}
function l(i, className, textContent) {
  let element = document.createElement(i);
  if (className) {
    element.className = className;
  }
  if (textContent !== undefined) {
    element.textContent = textContent;
  }
  return element;
}
function C(className, j, n) {
  let q = l("button", className, j);
  q.type = "button";
  q.addEventListener("click", () => {
    if (typeof q.blur == "function") {
      q.blur();
    }
    n();
  });
  return q;
}
function buildGo(title, q) {
  let list = [];
  for (let s of title) {
    let u = l("span", s.tone ? "q-" + s.tone : "", s.text);
    if (s.go) {
      let v = s.go;
      u.classList.add("q-go");
      u.addEventListener("click", (event) => {
        if (event && typeof event.stopPropagation == "function") {
          event.stopPropagation();
        }
        q(v);
      });
    }
    if (!s.go && typeof s.run == "function") {
      let run = s.run;
      u.classList.add("q-go");
      u.addEventListener("click", (event) => {
        if (event && typeof event.stopPropagation == "function") {
          event.stopPropagation();
        }
        run();
      });
    }
    list.push(u);
  }
  return list;
}
function T(className, j, segs, r) {
  let s = l("div", className);
  if (j) {
    s.append(j);
  }
  s.append(...buildGo(segs, r));
  return s;
}
function h(className, q, live, v) {
  let node = l("div", className),
    timer = 0,
    z = false,
    stop = () => {
      clearInterval(timer);
      timer = 0;
    },
    B = () => {
      node.replaceChildren(q, ...buildGo(live(), v));
    };
  B();
  timer = setInterval(() => {
    if (node.isConnected) {
      z = true;
    } else {
      if (z) {
        stop();
        return;
      }
    }
    B();
  }, 1000);
  return { node: node, stop: stop };
}
function I(box, portrait, q) {
  let record = null;
  portrait.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || (event.target && event.target.tagName === "BUTTON")) {
      return;
    }
    let rect = box.getBoundingClientRect();
    record = { dx: event.clientX - rect.left, dy: event.clientY - rect.top };
    portrait.setPointerCapture(event.pointerId);
  });
  portrait.addEventListener("pointermove", (event) => {
    if (!record) {
      return;
    }
    let v = q(box.getBoundingClientRect());
    box.style.left = Math.round(Math.max(0, Math.min(v.maxX, event.clientX - record.dx))) + "px";
    box.style.top = Math.round(Math.max(0, Math.min(v.maxY, event.clientY - record.dy))) + "px";
    box.style.right = "auto";
    box.style.margin = "0";
  });
  let s = () => {
    record = null;
  };
  portrait.addEventListener("pointerup", s);
  portrait.addEventListener("pointercancel", s);
}
export {
  x as a,
  src2 as b,
  src3 as c,
  buildImage as d,
  buildBtn as e,
  l as f,
  C as g,
  buildGo as h,
  T as i,
  h as j,
  I as k,
};
