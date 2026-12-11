import { a as c } from "./rich-text.js";
var NUMBERS = [12, 11, 10, 9, 8],
  VALUE_15 = 15,
  VALUE_1 = 1,
  context,
  map = new Map();
function C(item, size) {
  let g = size + "|" + item,
    h = map.get(g);
  if (h === undefined) {
    if (context === undefined) {
      let canvas = typeof document < "u" ? document.createElement("canvas") : null;
      context = canvas && canvas.getContext ? canvas.getContext("2d") : null;
    }
    if (context) {
      context.font = size + "px " + c;
      h = Number(context.measureText(item).width) || 0;
    } else {
      h = item.length * size * 0.5;
    }
    map.set(g, h);
  }
  return h;
}
function N(count, f) {
  let list = [[]],
    h = (j, m) => {
      if (!(m.length >= f - 1)) {
        for (let p = j; p < count; p++) {
          let q = m.concat(p);
          list.push(q);
          h(p + 1, q);
        }
      }
    };
  h(1, []);
  return list;
}
function P(match, size, w, q) {
  let record = null;
  for (let breaks of N(match.length, q)) {
    let list = [0, ...breaks, match.length],
      lines = [],
      max = 0;
    for (let index = 0; index + 1 < list.length; index++) {
      let joined = match.slice(list[index], list[index + 1]).join("");
      lines.push(joined);
      max = Math.max(max, C(joined.trimEnd(), size));
    }
    if (max + VALUE_1 > w) {
      continue;
    }
    let D = breaks.length > 0 && match[breaks[breaks.length - 1]].startsWith("(") ? 0 : 1,
      score = [lines.length, D, max];
    if (
      !record ||
      score[0] < record.score[0] ||
      (score[0] === record.score[0] &&
        (score[1] < record.score[1] ||
          (score[1] === record.score[1] && score[2] < record.score[2])))
    ) {
      record = { lines: lines, breaks: breaks, score: score };
    }
  }
  return record;
}
function y(textContent, numbers) {
  let line = numbers.line || VALUE_15,
    h = Math.max(numbers.h || line, 1),
    match = String(textContent).match(/[^ ]* |[^ ]+/g) || [""];
  for (let size of NUMBERS) {
    let L = Math.max(1, Math.floor(h / size)),
      O = P(match, size, numbers.w, L);
    if (O) {
      let Q = O.lines.length > 1,
        line2 = Q ? Math.floor(h / O.lines.length) : line,
        S = line2 * O.lines.length,
        top = Q ? (numbers.top !== undefined ? numbers.top : Math.round((line - S) / 2)) : 0;
      return { size: size, breaks: O.breaks, lines: O.lines, lh: line2, top: top, fits: true };
    }
  }
  let size = NUMBERS[NUMBERS.length - 1],
    count = Math.max(1, Math.min(match.length, Math.floor(h / size))),
    breaks = [];
  for (let index = 1; index < count; index++) {
    breaks.push(Math.round((index * match.length) / count));
  }
  let list = [0, ...breaks, match.length],
    lines = list.slice(1).map((item, index) => match.slice(list[index], item).join("")),
    line2 = count > 1 ? Math.floor(h / count) : line;
  return {
    size: size,
    breaks: breaks,
    lines: lines,
    lh: line2,
    top: count > 1 ? Math.round((line - line2 * count) / 2) : 0,
    fits: false,
  };
}
function buildFit(rideName, name, numbers, numbers2) {
  let textContent = String(name ?? "");
  rideName.textContent = "";
  let q = y(textContent, numbers),
    u = numbers2 ? y(textContent, numbers2) : q,
    v = (D) => D.size === NUMBERS[0] && D.lines.length === 1;
  if (v(q) && v(u)) {
    rideName.textContent = textContent;
    return rideName;
  }
  let span = document.createElement("span");
  span.className = "vl-fit vl-fit-pc-" + q.size + " vl-fit-mw-" + u.size;
  span.style.setProperty("--vl-fit-lh-pc", q.lh + "px");
  span.style.setProperty("--vl-fit-top-pc", q.top + "px");
  span.style.setProperty("--vl-fit-lh-mw", u.lh + "px");
  span.style.setProperty("--vl-fit-top-mw", u.top + "px");
  let match = textContent.match(/[^ ]* |[^ ]+/g) || [""],
    text = "";
  match.forEach((item, index) => {
    let G = q.breaks.includes(index),
      H = u.breaks.includes(index);
    if (G || H) {
      span.append(text);
      text = "";
      let I = document.createElement("br");
      I.className = (G ? "vl-br-pc" : "") + (G && H ? "\x20" : "") + (H ? "vl-br-mw" : "");
      span.appendChild(I);
    }
    text += item;
  });
  span.append(text);
  rideName.appendChild(span);
  return rideName;
}
export { C as a, buildFit as b };
