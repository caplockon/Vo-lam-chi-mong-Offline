import "./6-build-label.js";
import { h as VALUE_7 } from "../../rendering/avatar-parts.js";
import { a as ax } from "../../ui-kit/title-tooltip.js";
import { k as aV } from "../../ui-kit/art-loader.js";
import { s as LABELS7, t as getSrc2 } from "../../ui-kit/art-cache.js";
import { a as b3 } from "../../core/event-bus.js";
var VALUE_45 = 45;
var VALUE_3002 = 300;
var LABELS6 = Object.freeze({
  qian: "ui.main.qian.btn",
  jie: "ui.main.jie.btn",
  ji: "ui.main.ji.btn",
  jiang: "ui.main.jiang.btn",
  ci: "ui.main.ci.btn",
  fu: "ui.main.fu.btn",
  shi: "ui.main.shi.btn",
  bang: "ui.main.bang.btn",
});
var map4 = new WeakMap();
function buildBar(b8) {
  let record = map4.get(b8);
  if (record && record.root.parentNode === b8) {
    return record;
  }
  let element = document.createElement("div");
  element.className = "guide-bar";
  b8.append(element);
  record = { root: element, items: [] };
  map4.set(b8, record);
  return record;
}
var Ei = null;
function rf(b8) {
  Ei = b8;
}
function dn(bar) {
  let b9 = Ei ? Ei(bar.root, bar.items.length) : null;
  bar.items.forEach((item, index) => {
    item.box.style.left = (b9 ? b9[index].x : VALUE_45 * index) + "px";
    if (b9) {
      item.box.style.top = b9[index].y + "px";
      item.box.style.visibility = b9[index].an ? "hidden" : "";
    }
  });
}
function cf(b8) {
  let bar = map4.get(Ne(b8));
  if (bar) {
    dn(bar);
  }
}
function Ne(b8) {
  return b8 || document.getElementById("ui") || document.body;
}
function buildBox(b8, b9, bb) {
  let bar = buildBar(Ne(bb));
  if (bar.items.some((item) => item.key === b8)) {
    return false;
  }
  let element = document.createElement("div");
  element.className = "guide-box";
  if (element.dataset) {
    element.dataset.guide = b8;
  }
  let button = document.createElement("button");
  button.type = "button";
  button.className = "guide-btn";
  button.style.backgroundImage =
    'url("' + getSrc2(LABELS7.UI, LABELS6[b9.skin] || b9.skin) + "\x22)";
  if (button.dataset) {
    button.dataset.skin = b9.skin;
  }
  button.setAttribute("aria-label", b9.tip);
  ax(button, b9.tip);
  let span = document.createElement("span");
  span.className = "guide-glow";
  aV(span, LABELS7.UI, "ui.main.btn.texiao.mc");
  button.addEventListener("click", () => {
    button.blur();
    Zc(b8, bb);
    b9.onClick();
  });
  element.append(button, span);
  element.style.transition = "none";
  element.style.left = VALUE_3002 + "px";
  bar.root.append(element);
  bar.items.push({ key: b8, box: element });
  element.offsetWidth;
  element.style.transition = "";
  dn(bar);
  return true;
}
function Zc(b8, b9) {
  let bar = map4.get(Ne(b9));
  if (!bar) {
    return;
  }
  let index = bar.items.findIndex((item) => item.key === b8);
  if (!(index < 0)) {
    bar.items[index].box.remove();
    bar.items.splice(index, 1);
    dn(bar);
  }
}
function hf(b8, b9) {
  let bb = map4.get(Ne(b9));
  return !!(bb && bb.items.some((item) => item.key === b8));
}
function Jc(b8) {
  let bar = map4.get(Ne(b8));
  if (bar) {
    for (let item of bar.items) {
      item.box.remove();
    }
    bar.items.length = 0;
    dn(bar);
  }
}
b3.on("self:info", () => {
  if (typeof document < "u") {
    Jc();
  }
});
var mode = 0;
var VALUE_13 = 1;
var VALUE_23 = 2;
var VALUE_35 = 3;
var VALUE_43 = 4;
function gf(look) {
  let avatar = 0,
    value2 = mode,
    partner = 0;
  for (let index = 0; index < look.length; index++) {
    let bf = look[index];
    switch (bf.kind) {
      case VALUE_7:
        avatar = bf.avatar;
        break;
      case 20:
        value2 = VALUE_23;
        partner = bf.avatar >>> 0;
        break;
      case 21:
        value2 = VALUE_35;
        partner = bf.avatar >>> 0;
        break;
      case 22:
        value2 = VALUE_43;
        partner = bf.avatar >>> 0;
        break;
      default:
        break;
    }
  }
  return avatar <= 0
    ? { mode: mode, partner: 0 }
    : { mode: value2 === mode ? VALUE_13 : value2, partner: partner };
}
var id = 100001;
var id2 = 100002;
var id3 = 100003;
var id4 = 100004;
function wa(mode2) {
  return mode2 === mode ? 0 : mode2 === VALUE_23 ? 2 : 1;
}
function vi(mode) {
  return mode === VALUE_35 || mode === VALUE_43 ? mode : 0;
}
function mf(mode, mode2) {
  let list = [],
    bd = () => {
      let bf = wa(mode2);
      if (bf !== wa(mode)) {
        if (bf === 0) {
          list.push({ add: false, id: id }, { add: false, id: id2 });
        } else {
          if (bf === 1) {
            list.push({ add: true, id: id }, { add: false, id: id2 });
          } else {
            list.push({ add: false, id: id }, { add: true, id: id2 });
          }
        }
      }
    },
    be = () => {
      let bf = vi(mode2);
      if (bf !== vi(mode)) {
        if (bf === 0) {
          list.push({ add: false, id: id3 }, { add: false, id: id4 });
        } else {
          if (bf === VALUE_35) {
            list.push({ add: true, id: id3 }, { add: false, id: id4 });
          } else {
            list.push({ add: false, id: id3 }, { add: true, id: id4 });
          }
        }
      }
    };
  if (vi(mode2) === 0) {
    be();
    bd();
  } else {
    bd();
    be();
  }
  return list;
}
var VALUE_82 = 8;
var VALUE_0_003 = 0.003;
var VALUE_02 = 0;
var ou = -VALUE_82 / 2 - 5;
function kf(b8) {
  return VALUE_82 * Math.sin(VALUE_0_003 * b8 + VALUE_02) + ou;
}
function yf(text) {
  return (b9) => (text && text[b9]) || "";
}
function au(b8, b9 = []) {
  let bb = String(b8 || "").replace(/\\n/g, "<br>"),
    record = { leading: 0, lines: [[]] },
    list = [],
    bf = /<[^>]*>|[^<]+/g,
    match;
  for (; (match = bf.exec(bb));) {
    let bh = match[0];
    if (bh[0] !== "<") {
      let text = bh.replace(/\$(\d+)/g, (bm, bn) =>
        b9[Number(bn)] !== undefined ? String(b9[Number(bn)]) : bm,
      );
      record.lines[record.lines.length - 1].push({
        text: text,
        tone: list.length > 0 ? list[list.length - 1] : "",
      });
      continue;
    }
    let lowerCase = bh.toLowerCase();
    if (/^<br\s*\/?>$/.test(lowerCase)) {
      record.lines.push([]);
    } else {
      if (lowerCase.startsWith("<font")) {
        let match = /color=['"]\s*\$(\d+)/.exec(bh),
          bn =
            match && b9[Number(match[1])] !== undefined
              ? String(b9[Number(match[1])])
              : list.length > 0
                ? list[list.length - 1]
                : "";
        list.push(bn);
      } else {
        if (lowerCase.startsWith("</font")) {
          list.pop();
        } else {
          if (lowerCase.startsWith("<textformat")) {
            let match = /leading=['"](\d+)/.exec(bh);
            record.leading = match ? Number(match[1]) : 0;
          }
        }
      }
    }
  }
  for (
    ;
    record.lines.length > 1 &&
    record.lines[record.lines.length - 1].every((item) => item.text.trim() === "");
  ) {
    record.lines.pop();
  }
  return record;
}
function xf(b8, b9 = []) {
  return au(b8, b9)
    .lines.map((line) => line.map((item) => item.text).join(""))
    .join("\x20")
    .replace(/\s+/g, "\x20")
    .trim();
}
export {
  VALUE_23,
  VALUE_35,
  VALUE_43,
  VALUE_45,
  Zc,
  au,
  buildBox,
  cf,
  gf,
  hf,
  kf,
  mf,
  mode,
  rf,
  xf,
  yf,
};
