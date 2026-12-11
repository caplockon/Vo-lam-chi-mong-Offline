import { a as getImage } from "./team-window-frame.js";
import { c as i } from "../ui-kit/item-tooltip-bindings.js";
import { a as n } from "../ui-kit/title-tooltip.js";
import { x as getSrc } from "../core/environment.js";
function readRecord(reader) {
  return {
    id: reader.i32(),
    skill1: reader.i32(),
    skill2: reader.i32(),
    good1: reader.i32(),
    good2: reader.i32(),
  };
}
function readRecord2(reader) {
  return { at: reader.f64(), who: reader.u8(), id: reader.i32(), text: reader.str() };
}
function readRecord3(reader) {
  let record = {
    spouseId: reader.i32(),
    spouseName: reader.str(),
    jade: reader.i32(),
    showJade: reader.i32(),
    favor: reader.i32(),
    flags: reader.u8(),
    cooldownMs: reader.i32(),
    skills: [],
    husbandName: "",
    wifeName: "",
    marriedAt: 0,
  };
  for (let r = reader.u8(); r > 0; r--) {
    record.skills.push(reader.i32());
  }
  record.husbandName = reader.str();
  record.wifeName = reader.str();
  record.marriedAt = reader.f64();
  record.head = reader.u8();
  return record;
}
function getInfo(reader) {
  let record = { jade: reader.i32(), tag: reader.u8(), spouse: null };
  if (record.tag === 2) {
    record.spouse = {
      id: reader.i32(),
      name: reader.str(),
      level: reader.u16(),
      party: reader.u8(),
      head: reader.u8(),
      guild: reader.str(),
      spouseName: reader.str(),
      exp: reader.f64(),
      expNeed: reader.f64(),
      hp: reader.i32(),
      maxHp: reader.i32(),
      atk: reader.i32(),
      def: reader.i32(),
      crit: reader.f64(),
      dodge: reader.f64(),
      showJade: reader.i32(),
      sceneId: reader.i32(),
      sceneName: reader.str(),
      points: [reader.f64(), reader.f64(), reader.f64(), reader.f64()],
    };
  }
  return record;
}
var LABELS = Object.freeze({
  white: "wd-c-white",
  red: "wd-c-red",
  yellow: "wd-c-yellow",
  green: "wd-c-green",
  orange: "wd-c-orange",
  purple: "wd-c-purple",
  blue: "wd-c-blue",
  blue20: "wd-c-blue20",
});
function getSrc2(icon) {
  return getSrc("/res/data/ico_jpg/icon_" + icon + ".jpg");
}
function getSrc3(iconBig) {
  return iconBig > 0 ? getSrc("/res/data/ico_big/ico" + iconBig + ".png") : "";
}
function buildRich(q, y = [], z = "") {
  let image = getImage("div", "wd-rich");
  for (let B of String(q || "").split(/<br\s*\/?>/i)) {
    let match = /color='\s*\$(\d+)/.exec(B),
      textContent = B.replace(/<[^>]*>/g, "").replace(/^"+|"+;?$/g, "");
    if (textContent.trim() === "" && !/\S/.test(B.replace(/<[^>]*>/g, ""))) {
      continue;
    }
    let K = (match && y[Number(match[1])]) || z;
    image.append(getImage("div", "wd-line" + (K ? "\x20" + K : ""), textContent));
  }
  return image;
}
var c = { skill: null, items: null };
function F(p) {
  Object.assign(c, p);
}
function H(set) {
  let q = c.items && c.items();
  if (q) {
    i(set, q);
  }
}
var VALUE_1500 = 1500;
function m(anchor) {
  let now = -1000000000;
  anchor.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "touch") {
      now = performance.now();
    }
  });
  let s = () => performance.now() - now < VALUE_1500;
  for (let y of ["mouseenter", "mouseleave"]) {
    anchor.addEventListener(y, (event) => {
      if (s() && !event.vlHold) {
        event.stopImmediatePropagation();
      }
    });
  }
  return s;
}
function x(anchor) {
  anchor.addEventListener("contextmenu", (event) => {
    event.preventDefault();
    let mouseEvent = new MouseEvent("mouseenter", {
      clientX: event.clientX,
      clientY: event.clientY,
    });
    mouseEvent.vlHold = true;
    anchor.dispatchEvent(mouseEvent);
  });
}
function D(anchor, id, couple = null) {
  anchor.dataset.vlItemTip = "1";
  let y = m(anchor),
    z = (event) => {
      let B = c.items && c.items();
      if (!B || !B.tooltip) {
        return false;
      }
      if (!B.def(id)) {
        i([id], B);
        return false;
      }
      let item = {
        slot: 0,
        id: id,
        count: 1,
        quality: 1,
        bind: !!couple,
        dur: 0,
        innate: 0,
        stars: [],
        opts: [],
        couple: couple,
      };
      B.tooltip.show(
        id,
        () => {
          let G = B.describe(item, "bag");
          if (G && !couple) {
            G.lines = G.lines.filter((line) => line.tone !== "bind");
          }
          return G;
        },
        event.clientX,
        event.clientY,
        { anchor: anchor, compare: B.compareFor ? B.compareFor(item) : null },
      );
      return true;
    };
  anchor.addEventListener("mouseenter", (event) => {
    z(event);
  });
  anchor.addEventListener("mousemove", (event) => {
    let B = c.items && c.items();
    if (B && B.tooltip) {
      B.tooltip.move(event.clientX, event.clientY);
    }
  });
  anchor.addEventListener("mouseleave", () => {
    let A = c.items && c.items();
    if (A && A.tooltip && A.tooltip.anchor === anchor) {
      A.tooltip.hide();
    }
  });
  anchor.addEventListener("click", (event) => {
    if (y()) {
      z(event);
    }
  });
  x(anchor);
}
function w(anchor, item) {
  if (c.skill && (m(anchor), c.skill(anchor, item.id))) {
    anchor.dataset.vlSkillTip = String(item.id);
    x(anchor);
    return;
  }
  n(anchor, item.descr ? item.name + "\x0a" + item.descr : item.name || "");
}
function J(p) {
  return { husband: p.husbandName || "", wife: p.wifeName || "", at: p.marriedAt || 0 };
}
function buildSlot(item, q, couple = null) {
  let image = getImage("div", "wd-slot");
  if (item && item.icon) {
    let image2 = getImage("img", "wd-slot-icon");
    image2.alt = item.name || "";
    image2.draggable = false;
    image2.src = getSrc2(item.icon);
    image.append(image2);
    if (item.id > 0) {
      if (q) {
        D(image, item.id, couple);
      } else {
        w(image, item);
      }
    }
  }
  return image;
}
function buildJadeRow(p, numbers) {
  let node = getImage("div", "wd-jade-row " + p);
  function set(z) {
    node.textContent = "";
    if (z) {
      [z.jade, z.skill1, z.skill2, z.good1, z.good2].forEach((item, index) => {
        let slot = buildSlot(item, index === 0 || index >= 3);
        slot.style.left = numbers[index] + "px";
        node.append(slot);
      });
    }
  }
  return { node: node, set: set };
}
function getOtherButton(image, q, second) {
  image.style.left = q + "px";
  image.style.top = second + "px";
  return image;
}
export {
  readRecord as a,
  readRecord2 as b,
  readRecord3 as c,
  getInfo as d,
  LABELS as e,
  getSrc3 as f,
  buildRich as g,
  F as h,
  H as i,
  J as j,
  buildSlot as k,
  buildJadeRow as l,
  getOtherButton as m,
};
