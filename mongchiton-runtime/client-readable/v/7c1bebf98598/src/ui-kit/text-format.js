var LABELS = Object.freeze({
    WHITE: "#ffffff",
    BLUE: "#1e90ff",
    BLUE50: "#87ceeb",
    BLUE20: "#b0e0e6",
    GREEN: "#00ff00",
    GREEN_STRONG: "#00c957",
    GOLD: "#ffd700",
    YELLOW: "#ffff00",
    ORANGE: "#ff9912",
    RED: "#ff0000",
    PURPLE: "#9933fa",
    HUISE: "#5c5c5c",
  }),
  VALUE_15 = 15,
  LABELS2 = {
    "&lt;": "<",
    "&gt;": ">",
    "&amp;": "&",
    "&quot;": "\x22",
    "&apos;": "\x27",
    "&nbsp;": "\u00a0",
  };
function b(d) {
  return d.replace(/&(lt|gt|amp|quot|apos|nbsp);/g, (e) => LABELS2[e]);
}
function L(d, list) {
  let g = String(d);
  for (let index = 0; index < list.length; index++) {
    g = g.replace("$" + index, () => String(list[index]));
  }
  return g;
}
function S(d) {
  return String(d)
    .replace(/<>/g, "")
    .replace(/<\s*textformat\s*leading\s*=\s*['"]+[-\d]*['"]+\s*>/gi, "")
    .replace(/<\s*\/\s*textformat\s*>/gi, "");
}
function I(joined, j = LABELS.WHITE) {
  let k = String(joined).replace(/<\s*\/?\s*[a-zA-Z][^<>]*$/, ""),
    lines = [[]],
    list = [j],
    leading = 0,
    y = 0,
    z = 0,
    A = (F) => {
      let parts = b(F).split("\x0a");
      for (let index = 0; index < parts.length; index++) {
        if (index > 0) {
          lines.push([]);
        }
        if (parts[index] !== "") {
          let record = { t: parts[index], c: list[list.length - 1] };
          if (y > 0) {
            record.b = true;
          }
          if (z > 0) {
            record.u = true;
          }
          lines[lines.length - 1].push(record);
        }
      }
    },
    B = /<\s*(\/?)\s*([a-zA-Z]+)([^<>]*)>/g,
    lastIndex = 0,
    match;
  for (; (match = B.exec(k)) !== null;) {
    if (match.index > lastIndex) {
      A(k.slice(lastIndex, match.index));
    }
    lastIndex = B.lastIndex;
    let F = match[1] === "/",
      lowerCase = match[2].toLowerCase();
    if (lowerCase === "br") {
      lines.push([]);
    } else {
      if (lowerCase === "font") {
        if (F) {
          if (list.length > 1) {
            list.pop();
          }
        } else {
          let match2 = /#([0-9a-fA-F]{6})/.exec(match[3]);
          list.push(match2 ? "#" + match2[1].toLowerCase() : list[list.length - 1]);
        }
      } else {
        if (lowerCase === "textformat") {
          if (!F) {
            let match2 = /leading\s*=\s*['"]?\s*(-?\d+)/i.exec(match[3]);
            leading = match2 ? Number(match2[1]) : 0;
          }
        } else {
          if (lowerCase === "b") {
            y += F ? -1 : 1;
          } else {
            if (lowerCase === "u") {
              z += F ? -1 : 1;
            }
          }
        }
      }
    }
  }
  if (lastIndex < k.length) {
    A(k.slice(lastIndex));
  }
  return { lines: lines, leading: leading };
}
function buildLine(d, f, h, j = false) {
  let k = VALUE_15 + (h === undefined ? f.leading : h);
  d.textContent = "";
  for (let line of f.lines) {
    let element = document.createElement("div");
    element.className = "lan-line";
    if (j) {
      element.style.minHeight = k + "px";
    } else {
      element.style.height = k + "px";
    }
    element.style.lineHeight = k + "px";
    for (let s of line) {
      let span = document.createElement("span");
      span.textContent = s.t;
      span.style.color = s.c;
      if (s.b) {
        span.style.fontWeight = "bold";
      }
      if (s.u) {
        span.style.textDecoration = "underline";
      }
      element.appendChild(span);
    }
    d.appendChild(element);
  }
  return d;
}
export { LABELS as a, VALUE_15 as b, L as c, S as d, I as e, buildLine as f };
