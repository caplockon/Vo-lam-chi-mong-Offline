import { a as e, b as buildFit } from "./text-fit.js";
import { a as buildTipX } from "./tooltip-close-button.js";
import { k as buildSlot, l as buildFilled } from "../items/item-descriptions.js";
import { a as l, b as n, e as buildNoicon } from "./item-icon.js";
import { u as p } from "./window-placement.js";
import { C as r } from "./art-cache.js";
import { x as getSrc } from "../core/environment.js";
var LABELS = Object.freeze({
    WHITE: "#ffffff",
    ORANGE: "#ff9912",
    GREEN: "#00ff00",
    RED: "#ff0000",
    YELLOW: "#ffff00",
    BLUE: "#1e90ff",
    BLUE20: "#b0e0e6",
    BLUE50: "#87ceeb",
    ORANGE_RED: "#ff4500",
  }),
  LABELS2 = ["#ffffff", "#ffffff", "#1e90ff", "#00ff00", "#9933fa", "#ff9912", "#ff9912"],
  _ = /^#[0-9a-f]{6}$/i,
  text = {},
  map = new Map();
function V(t) {
  text = (t && t.text) || {};
  map.clear();
  for (let u of (t && t.skills) || []) {
    map.set(u.id, u);
  }
}
function Z(skill) {
  return map.get(skill);
}
function getTextContent(tieu, F = []) {
  let G = text[tieu];
  if (typeof G != "string") {
    return "";
  }
  if (F.length === 0) {
    return G;
  }
  let set = new Set();
  return G.replace(/\$(\d+)/g, (K, U) => {
    let a0 = Number(U);
    return a0 >= F.length || set.has(a0) ? K : (set.add(a0), String(F[a0]));
  });
}
function g(root, second, y, w, height) {
  root.style.left = second + "px";
  root.style.top = y + "px";
  if (w !== undefined) {
    root.style.width = w + "px";
  }
  if (height !== undefined) {
    root.style.height = height + "px";
  }
  return root;
}
function I(F) {
  let list = [],
    list2 = [],
    K = 0,
    link = "",
    a0 = /<\s*(\/?)\s*([a-zA-Z]+)([^>]*)>/g,
    a1 = String(F || ""),
    a2 = 0,
    a3 = (a4) => {
      if (a4 !== "") {
        let text = a4
          .replace(/&nbsp;/g, "\x20")
          .replace(/&lt;/g, "<")
          .replace(/&gt;/g, ">")
          .replace(/&amp;/g, "&");
        list.push({
          text: text,
          color: list2.length > 0 ? list2[list2.length - 1] : "",
          underline: K > 0,
          link: link,
        });
      }
    };
  for (let match = a0.exec(a1); match !== null; match = a0.exec(a1)) {
    a3(a1.slice(a2, match.index));
    a2 = match.index + match[0].length;
    let lowerCase = match[2].toLowerCase(),
      a6 = match[1] === "/";
    if (lowerCase === "br") {
      a3("\x0a");
    } else {
      if (lowerCase === "font") {
        if (a6) {
          list2.pop();
        } else {
          let match2 = /color\s*=\s*["']?\s*(#[0-9a-fA-F]{6})/i.exec(match[3]);
          list2.push(
            match2 ? match2[1].toLowerCase() : list2.length > 0 ? list2[list2.length - 1] : "",
          );
        }
      } else {
        if (lowerCase === "u") {
          K += a6 ? -1 : 1;
        } else {
          if (lowerCase === "a") {
            if (a6) {
              link = "";
            } else {
              let match2 = /href\s*=\s*["']event:([^"']*)["']/i.exec(match[3]);
              link = match2 ? match2[1] : "";
            }
          }
        }
      }
    }
  }
  a3(a1.slice(a2));
  return list;
}
function buildU(u, joined) {
  u.textContent = "";
  for (let G of I(joined)) {
    let H = l("span", "", G.text);
    if (G.color && _.test(G.color)) {
      H.style.color = G.color;
    }
    if (G.underline) {
      H.classList.add("zq-u");
    }
    if (G.link) {
      H.classList.add("zq-link");
      H.dataset.link = G.link;
    }
    u.appendChild(H);
  }
  return u;
}
function buildT(u, second, y, textContent = "", w) {
  let U = g(l("div", "zq-t " + u), second, y, w);
  if (w !== undefined) {
    U.classList.add("zq-wrap");
  }
  if (textContent !== "") {
    buildU(U, textContent);
  }
  return U;
}
function getLabelLines(textContent) {
  return String(textContent)
    .replace(/<br\s*\/?>/gi, "|")
    .replace(/<[^>]*>/g, "")
    .split("|");
}
function buildSize(list, F, G, H, K = 3) {
  let U = (size) =>
      F.map((item) => Math.ceil(Math.max(0, ...item.map((item) => e(item, size)))) + 1),
    size = 8;
  for (let size2 of [12, 11, 10, 9, 8]) {
    size = size2;
    if (U(size2).reduce((total, a4) => total + a4, 0) + K * (list.length - 1) <= H) {
      break;
    }
  }
  let a1 = G;
  U(size).forEach((item, index) => {
    list[index].style.left = a1 - 2 + "px";
    list[index].style.width = item + 4 + "px";
    if (size < 12) {
      list[index].style.fontSize = size + "px";
    } else {
      list[index].style.removeProperty("font-size");
    }
    a1 += item + K;
  });
}
function it(u, F, G) {
  let H = u.map((item) => Math.max(1, ...item.map((item) => item.length)) + 0.5),
    K = H.reduce((total, a2) => total + a2, 0),
    size = Math.max(9, Math.min(14, Math.floor((G / (K * 0.62)) * 10) / 10)),
    x = F;
  return H.map((item) => {
    let w = (G * item) / K,
      record = { x: x, w: w, size: size };
    x += w;
    return record;
  });
}
var VALUE_15 = 15;
function W(u, F = 0, value17 = VALUE_15) {
  return Math.max(1, Math.floor((u - 2 - value17) / (value17 + F)) + 1);
}
function buildFit2(zone, F, G, H = 0, value17 = VALUE_15) {
  zone.style.width = F + "px";
  zone.style.height = 4 + W(G, H, value17) * (value17 + H) + "px";
  zone.classList.add("zq-fit");
  return zone;
}
function buildArt(u, second, y) {
  return g(l("div", "zq-art zq-art-" + u), second, y);
}
var VALUE_16 = 16,
  BarView = class {
    constructor(w, F, percent = false) {
      this.w = w;
      this.percent = percent;
      this.root = l("div", "zq-bar");
      this.root.style.width = w + "px";
      this.root.style.height = F + "px";
      this.fill = l("div", "zq-bar-fill");
      this.num = l("div", "zq-bar-num", "0/0");
      this.num.style.top = (F - VALUE_16) / 2 - 1 + "px";
      this.root.append(this.fill, this.num);
    }
    setValue(u, F, extra = 0) {
      if (this.percent) {
        let K = Math.trunc((u / F) * 100);
        this.num.textContent = (Number.isFinite(K) ? K : 0) + "%";
      } else {
        let U = extra > 0 ? "+" + extra : "";
        this.num.textContent = u + U + "/" + F + U;
      }
      let flag = !(u <= F && F !== 0);
      this.fill.style.width = (flag ? this.w : Math.max(0, (u / F) * this.w)) + "px";
    }
  },
  TipView = class {
    constructor(t) {
      this.root = l("div", "zq-tip hidden");
      this.body = l("div", "zq-tip-text");
      this.root.appendChild(this.body);
      t.appendChild(this.root);
      r(this.root, "backGroud").then((result) => this.root.classList.toggle("has-art", result));
    }
    show(joined, F, G) {
      buildU(this.body, joined);
      buildTipX(this.root, () => this.hide());
      this.root.classList.remove("hidden");
      this.move(F, G);
    }
    move(u, F) {
      if (this.root.classList.contains("hidden")) {
        return;
      }
      let offsetWidth = this.root.offsetWidth || 0,
        offsetHeight = this.root.offsetHeight || 0,
        K = (typeof window < "u" ? window.innerWidth : 0) - offsetWidth,
        U = (typeof window < "u" ? window.innerHeight : 0) - offsetHeight,
        a0 = u + 15,
        a1 = F + 25;
      if (K > 0 && a0 > K) {
        a0 = Math.max(0, u - offsetWidth);
      }
      if (U > 0 && a1 > U) {
        a1 = Math.max(0, F - offsetHeight);
      }
      this.root.style.left = a0 + "px";
      this.root.style.top = a1 + "px";
      p(this.root);
    }
    hide() {
      this.root.classList.add("hidden");
    }
    attach(u, F) {
      let G = () => (typeof F == "function" ? F() : F);
      u.addEventListener("pointerenter", (event) => {
        let K = G();
        if (K) {
          this.show(K, event.clientX, event.clientY);
        }
      });
      u.addEventListener("pointermove", (event) => this.move(event.clientX, event.clientY));
      u.addEventListener("pointerleave", () => this.hide());
    }
  },
  FaceView = class {
    constructor(u, items) {
      this.items = items;
      this.view = buildSlot("zq-face " + u);
      this.root = this.view.root;
      this.id = 0;
      this.root.addEventListener("pointerenter", (event) => {
        let H = this.items();
        if (H && this.id > 0 && H.def(this.id)) {
          H.tooltip.show(
            this.id,
            () => H.describe({ id: this.id, count: 1, quality: 1 }),
            event.clientX,
            event.clientY,
            { anchor: this.root },
          );
        }
      });
      this.root.addEventListener("pointermove", (event) => {
        let H = this.items();
        if (H) {
          H.tooltip.move(event.clientX, event.clientY);
        }
      });
      this.root.addEventListener("pointerleave", () => {
        let G = this.items();
        if (G) {
          G.tooltip.hide();
        }
      });
    }
    set(id, count, grey) {
      let H = this.items(),
        def = H && id > 0 ? H.def(id) : undefined;
      this.id = def ? id : 0;
      if (H && id > 0 && !def && typeof H.askDefs == "function") {
        this.want = { id: id, count: count, grey: grey };
        if (!this.hooked && typeof H.onChange == "function") {
          this.hooked = true;
          H.onChange((U) => {
            let want = this.want;
            if (U === "defs" && want && H.def(want.id)) {
              this.want = null;
              this.set(want.id, want.count, want.grey);
            }
          });
        }
        H.askDefs([id]);
      } else {
        this.want = null;
      }
      buildFilled(this.view, def, def ? { count: count, quality: 1, bind: false } : null);
      this.root.draggable = false;
      this.root.classList.toggle("zq-grey", !!def && grey);
    }
  },
  Check = class {
    constructor(u, F) {
      this.on = false;
      this.root = n("zq-check " + u, "", "", () => {
        this.set(!this.on);
        F(this.on);
      });
    }
    set(t) {
      this.on = !!t;
      this.root.classList.toggle("is-on", this.on);
    }
  };
function buildSkill(id, tip) {
  let G = map.get(id),
    skillElement = l("div", "zq-skill"),
    icon = l("div", "zq-skill-icon");
  skillElement.appendChild(icon);
  if (G) {
    buildNoicon(icon, G.icon > 0 ? getSrc("/res/data/ico_jpg/icon_" + G.icon + ".jpg") : "");
    let U = tip.skillBar && tip.skillBar();
    if (U && U.bindTip) {
      U.bindTip(skillElement, () => ({ skill: { id: id, isLearn: 1, level: 1 } }));
    } else {
      tip.attach(
        skillElement,
        "<font color='" +
          LABELS.ORANGE +
          "\x27>" +
          G.name +
          "</font><br><font color='" +
          LABELS.WHITE +
          "\x27>" +
          G.desc +
          "</font>",
      );
    }
  }
  return skillElement;
}
var VALUE_35 = 35,
  VALUE_24 = 24;
function buildSkillsMore(skills, F, G) {
  skills.textContent = "";
  F.forEach((root, index) =>
    skills.appendChild(g(root, (index % G.cols) * G.dx, Math.floor(index / G.cols) * G.dy)),
  );
  let H = F.length > G.cols * G.rows;
  skills.classList.toggle("zq-skills-more", H);
  skills.style.width = H ? (G.cols - 1) * G.dx + VALUE_35 + "px" : "";
  skills.style.height = H ? (G.rows - 1) * G.dy + VALUE_35 + "px" : "";
  skills.scrollTop = 0;
  skills.skillPager = H ? { dy: G.dy, last: Math.ceil(F.length / G.cols) - G.rows } : null;
  if (H && !skills.skillPagerOn) {
    skills.skillPagerOn = true;
    let K = (a1) => {
      let skillPager = skills.skillPager;
      if (skillPager) {
        let last = Math.min(
          Math.max(Math.round(skills.scrollTop / skillPager.dy) + a1, 0),
          skillPager.last,
        );
        skills.scrollTop = last * skillPager.dy;
      }
    };
    skills.addEventListener(
      "wheel",
      (event) => {
        if (skills.skillPager && event.deltaY) {
          event.preventDefault();
          K(Math.sign(event.deltaY));
        }
      },
      { passive: false },
    );
    let clientY = null;
    skills.addEventListener("pointerdown", (event) => {
      clientY = event.pointerType === "touch" && skills.skillPager ? event.clientY : null;
    });
    skills.addEventListener("pointermove", (event) => {
      if (clientY !== null && Math.abs(event.clientY - clientY) >= VALUE_24) {
        K(event.clientY < clientY ? 1 : -1);
        clientY = event.clientY;
      }
    });
    let a0 = () => {
      clientY = null;
    };
    skills.addEventListener("pointerup", a0);
    skills.addEventListener("pointercancel", a0);
  }
}
function lt(t, canCraft) {
  t.disabled = !canCraft;
}
function ct() {
  return [...map.values()].sort((left, right) => left.id - right.id);
}
function X(rideName, name) {
  return buildFit(rideName, name, { w: 92, h: 20, line: 20 }, { w: 92, h: 32, line: 32 });
}
function buildRow(u, F) {
  let G = l("div", "zq-row" + (F.on ? " is-on" : ""));
  if (F.riding) {
    G.appendChild(l("span", "zq-row-state zq-art-ride-state-qi"));
  }
  let color = LABELS2[u.quality] || LABELS2[0],
    rowNameElement = X(l("span", "zq-row-name"), u.name),
    rowLevelElement = l("span", "zq-row-level", String(u.grade));
  rowNameElement.style.color = color;
  rowLevelElement.style.color = color;
  G.append(rowNameElement, rowLevelElement);
  G.addEventListener("click", F.onClick);
  return G;
}
var RadioView = class {
  constructor(textContent, F) {
    this.on = false;
    this.root = n("zq-radio", "", "", () => F());
    this.label = l("span", "zq-radio-text", textContent);
    this.root.appendChild(this.label);
  }
  get text() {
    return this.label.textContent;
  }
  set(t) {
    this.on = !!t;
    this.root.classList.toggle("is-on", this.on);
  }
};
export {
  LABELS as a,
  LABELS2 as b,
  V as c,
  Z as d,
  getTextContent as e,
  g as f,
  I as g,
  buildU as h,
  buildT as i,
  getLabelLines as j,
  buildSize as k,
  it as l,
  buildFit2 as m,
  buildArt as n,
  BarView as o,
  TipView as p,
  FaceView as q,
  Check as r,
  buildSkill as s,
  buildSkillsMore as t,
  lt as u,
  ct as v,
  X as w,
  buildRow as x,
  RadioView as y,
};
