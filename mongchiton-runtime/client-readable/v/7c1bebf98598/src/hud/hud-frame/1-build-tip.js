import { a as c } from "../../core/data-fetch.js";
import { a as LABELS2, e, i as f } from "../../core/hotkeys-and-open-events.js";
import {
  t as kind,
  u as kind2,
  v as VALUE_3,
  x as VALUE_3221225472,
} from "../../core/core-packets.js";
import { b as n, c as o } from "../../ui-kit/tooltip-placement.js";
import { N as p } from "../../login/character-creation.js";
import { e as s } from "../../character/avatar-head-url.js";
import { a as buildTouch } from "../../ui-kit/touch-mode.js";
import { a as u } from "../../core/event-bus.js";
import { x as getSrc } from "../../core/environment.js";
import { Lt, getTextContent } from "./2-get-text-content.js";
function buildHao(glow, x, y) {
  if (!glow.querySelector(":scope > .lg-vien")) {
    glow.replaceChildren();
    let P = (className) => {
      let element = document.createElement("div");
      element.className = className;
      return element;
    };
    glow.append(P("lg-hao"), P("lg-vien"));
    let softElement = document.documentElement.classList.contains("cpu-soft");
    for (let index = 0; index < (softElement ? 0 : 4); index++) {
      glow.append(P("lg-sao"));
    }
    delete glow.dataset.lgk;
  }
  let lgk = Math.round(x) + "x" + Math.round(y);
  if (glow.dataset.lgk === lgk) {
    return;
  }
  glow.dataset.lgk = lgk;
  let element = glow.querySelector(":scope > .lg-vien"),
    B =
      ((typeof getComputedStyle == "function" &&
        parseFloat(getComputedStyle(element).paddingTop)) ||
        3) / 2,
    list = [
      [B, B],
      [x - B, B],
      [x - B, y - B],
      [B, y - B],
      [B, B],
    ],
    list2 = [0];
  for (let index = 1; index < list.length; index++) {
    list2.push(
      list2[index - 1] +
        Math.hypot(list[index][0] - list[index - 1][0], list[index][1] - list[index - 1][1]),
    );
  }
  let H = list2[list2.length - 1] || 1,
    I = list.map(([first, second], index) => ({
      transform: "translate(" + first + "px, " + second + "px)",
      offset: list2[index] / H,
    }));
  glow.querySelectorAll(":scope > .lg-sao").forEach((item, index) => {
    if (typeof item.animate == "function") {
      item.getAnimations().forEach((getAnimation) => getAnimation.cancel());
      item.animate(I, {
        duration: 3200,
        iterations: 1 / 0,
        delay: -(index / 4) * 3200 - (index % 2) * 300,
      });
    }
  });
}
function ne(glow) {
  if (glow.firstChild && glow.replaceChildren) {
    glow.replaceChildren();
  }
  if (glow.dataset) {
    delete glow.dataset.lgk;
  }
}
var src = getSrc("/art/program526/skin/ui.tse/");
var src2 = getSrc("/art/program526/skin/loginui.tse/");
var Dt = src2 + "ui.login.head.head_1_0.png";
var Pt = src2 + "ui.login.head.head_3_0.png";
var src3 = src + "ui.item.0.png";
var VALUE_7211 = 7211;
var VALUE_7213 = 7213;
var DATA_TARGET_JSON = "/data/target.json";
function getSrc2(head) {
  let x = s(head);
  if (x) {
    return x;
  }
  let y = String(head | 0);
  return /^[1-9]\d$/.test(y) ? src2 + "ui.login.head.head_" + y[0] + "_" + y[1] + ".png" : "";
}
function iconPath(w) {
  return w > 0 ? getSrc("/res/data/ico_jpg/icon_" + (w | 0) + ".jpg") : "";
}
var Rt = "/art/program526/skin/ui.tse/ui.main.function.circle.purple.png";
function Ft(now, max) {
  return max > 0 ? Math.max(1, Math.min(100, Math.floor((Math.max(0, now) / max) * 100))) : 50;
}
var VALUE_120 = 120;
var Gt = [
  { name: "char", x: 40, tip: "Nhân vật", key: "KeyC" },
  { name: "backpack", x: 80, tip: "Túi đồ", key: "KeyB" },
  { name: "skill", x: 120, tip: "Võ công", key: "KeyV" },
  { name: "ride", x: 160, tip: "Thú cưỡi", key: "KeyN" },
  { name: "task", x: 203, tip: "Nhiệm vụ", key: "KeyQ" },
  { name: "team", x: 755, tip: "Tổ đội", key: "KeyT" },
  { name: "friend", x: 795, tip: "Hảo hữu", key: "KeyF" },
  { name: "party", x: 835, tip: "Bang hội", key: "KeyG" },
  { name: "mall", x: 875, tip: "Cửa Hàng", key: "KeyO" },
  { name: "mail", x: 915, tip: "Phi Cáp Truyền Thư", ext: true },
];
var LABELS = { name: "study", key: "KeyS" };
var VALUE_50 = 50;
var VALUE_45 = 45;
var VALUE_10 = 10;
var VALUE_6 = 6;
var text = "Hệ thống chưa hỗ trợ tính năng này!";
var VALUE_3000 = 3000;
var VALUE_800 = 800;
var St = -1000000000;
var timer = 0;
var Et = false;
var Ct = () =>
  typeof performance < "u" && typeof performance.now == "function" ? performance.now() : Date.now();
var Tt = () => Ct() - St < VALUE_800;
function Yt() {
  let w = globalThis.window;
  if (Et || !w || typeof w.addEventListener != "function") {
    return;
  }
  Et = true;
  let x = (y) => {
    if (!(y.pointerType !== "touch" && !String(y.type).startsWith("touch"))) {
      St = Ct();
      if (y.type === "pointerdown" || y.type === "touchstart") {
        buildTip2();
      }
    }
  };
  for (let y of ["pointerdown", "pointerup", "touchstart", "touchend"]) {
    w.addEventListener(y, x, { capture: true, passive: true });
  }
}
var T;
var eventsElement = null;
var records = [];
var tipElement;
var targetElement;
function r(w, className, textContent) {
  let element = document.createElement(w);
  element.className = className;
  if (textContent !== undefined) {
    element.textContent = textContent;
  }
  return element;
}
function buildBar(w, x, y) {
  let root = r("div", "hud-bar " + w),
    fill = r("div", "hud-bar-fill"),
    num = r("span", "hud-bar-num", "");
  root.append(fill, num);
  let record = {
    root: root,
    fill: fill,
    num: num,
    cur: -1,
    max: -1,
    set(cur, max) {
      cur = Math.floor(cur);
      max = Math.floor(max);
      if (cur === record.cur && max === record.max) {
        return;
      }
      record.cur = cur;
      record.max = max;
      let I = max > 0 && cur <= max ? Math.max(0, (cur / max) * 100) : 100;
      fill.style.width = I + "%";
      num.textContent = cur === -100 && max === -100 ? "" : cur + "/" + max;
    },
    clear() {
      record.cur = -1;
      record.max = -1;
      fill.style.width = "0%";
      num.textContent = "";
    },
  };
  record.clear();
  if (x) {
    buildTip(
      root,
      () => (record.max >= 0 ? x + ":" + record.cur + "    " + y + ":" + record.max : ""),
      "is-white",
    );
  }
  return record;
}
function buildTip(w, tip, y = "") {
  let buildTip = (event) => {
    if (!tipElement) {
      return;
    }
    let textContent = tip();
    if (!textContent || textContent.length === 0) {
      buildTip2();
      return;
    }
    if (typeof textContent == "string") {
      tipElement.textContent = textContent;
    } else {
      tipElement.replaceChildren(
        ...textContent.map((item) => {
          let span = document.createElement("span");
          span.textContent = item.text;
          if (item.tone) {
            span.className = item.tone;
          }
          if (item.color) {
            span.style.color = item.color;
          }
          if (item.u) {
            span.style.textDecoration = "underline";
          }
          return span;
        }),
      );
    }
    tipElement.className = "hud-tip " + y;
    let offsetWidth = tipElement.offsetWidth,
      offsetHeight = tipElement.offsetHeight,
      { sw: innerWidth, sh: innerHeight } = o(),
      P = n(event.clientX, event.clientY, offsetWidth, offsetHeight, innerWidth, innerHeight);
    tipElement.style.left = Math.max(0, P.x) + "px";
    tipElement.style.top = Math.max(0, P.y) + "px";
    clearTimeout(timer);
    if (Tt()) {
      timer = setTimeout(buildTip2, VALUE_3000);
    }
  };
  Yt();
  w.addEventListener("mouseenter", buildTip);
  w.addEventListener("mousemove", buildTip);
  w.addEventListener("mouseleave", buildTip2);
  w.addEventListener("click", () => {
    if (Tt() && String(w.tagName).toUpperCase() === "BUTTON") {
      buildTip2();
    }
  });
}
var set = new Set(["afk-panel", "afk-toggle", "zhandouli"]);
function emitHudButton(name) {
  if ((!set.has(name) && f()) || (LABELS2.includes(name) && e())) {
    return;
  }
  let record = { name: name, handled: false };
  u.emit("hud:button", record);
  if (!record.handled) {
    u.emit("notice", { type: 1, text: text });
  }
}
function Qt(count) {
  let list = [];
  for (let index = 0; index < count; index++) {
    list.push({
      x: (index % VALUE_6) * (VALUE_50 + VALUE_10),
      y: Math.floor(index / VALUE_6) * (VALUE_45 + VALUE_10),
    });
  }
  return list;
}
function Jt(count) {
  let count2 = Math.min(count, VALUE_6),
    y = Math.ceil(count / VALUE_6);
  return {
    w: Math.max(270, count2 * (VALUE_50 + VALUE_10)),
    h: Math.max(70, 70 + (y - 1) * (VALUE_45 + VALUE_10)),
  };
}
function buildEventsMask() {
  let records2 = records
      .filter((item) => item.visible)
      .sort((left, right) => left.order - right.order),
    x = Qt(records2.length),
    parentNode = eventsElement && eventsElement.parentNode;
  if (parentNode && parentNode.classList.contains("hud-events-mask")) {
    let z = Jt(records2.length);
    parentNode.style.width = z.w + "px";
    parentNode.style.height = z.h + "px";
  }
  records2.forEach((item, index) => {
    item.el.style.left = x[index].x + "px";
    item.el.style.top = x[index].y + item.dy + "px";
    item.el.style.order = String(index);
  });
}
function buildEvent(w) {
  let x = r("button", "hud-event hidden " + w.className);
  x.type = "button";
  x.setAttribute("aria-label", w.label);
  x.addEventListener("click", () => {
    x.blur();
    if (!(!w.cross && f())) {
      w.onClick();
    }
  });
  if (w.tip) {
    buildTip(x, w.tip, "is-white");
  }
  let dotElement = null,
    record = { key: w.key, order: w.order, el: x, visible: false, dy: w.dy || 0, handle: null };
  records.push(record);
  if (eventsElement) {
    eventsElement.append(x);
  }
  record.handle = {
    el: x,
    show(A) {
      if (record.visible !== !!A) {
        record.visible = !!A;
        x.classList.toggle("hidden", !A);
        buildEventsMask();
      }
    },
    visible: () => record.visible,
    dot(A) {
      if (!dotElement && A) {
        dotElement = r("span", "hud-dot");
        x.append(dotElement);
      }
      if (dotElement) {
        dotElement.classList.toggle("hidden", !A);
      }
    },
  };
  return record.handle;
}
function buildLabel() {
  return records
    .slice()
    .sort((left, right) => left.order - right.order)
    .map((item) => ({
      key: item.key,
      label: item.el.getAttribute("aria-label") || item.key,
      el: item.el,
      visible: item.handle.visible,
    }));
}
function ge(w) {
  let record = records.find((item) => item.key === w);
  return record ? record.handle : null;
}
function buildLabel2(className, x, tip, z) {
  let A = r("button", className);
  A.type = "button";
  A.setAttribute("aria-label", x);
  A.addEventListener("click", () => {
    A.blur();
    z(A);
  });
  if (tip) {
    buildTip(A, tip, "is-white");
  }
  return A;
}
function buildTip2() {
  clearTimeout(timer);
  if (tipElement) {
    tipElement.className = "hud-tip hidden";
  }
}
function ye() {
  buildTip2();
}
function _t(code) {
  if (typeof KeyboardEvent == "function" && typeof window.dispatchEvent == "function") {
    window.dispatchEvent(new KeyboardEvent("keydown", { code: code, bubbles: true }));
  }
}
function xe(w) {
  return T ? T.querySelector(".hud-fn-" + w) : null;
}
var VALUE_1001 = 1001;
function te(innerWidth) {
  return !(innerWidth > 0) || innerWidth >= VALUE_1001
    ? 1
    : Math.max(0.5, Math.floor((innerWidth / VALUE_1001) * 1000) / 1000);
}
function buildTip3(element) {
  if (
    typeof window < "u" &&
    typeof document < "u" &&
    document.documentElement &&
    document.documentElement.style
  ) {
    let aF = () =>
      document.documentElement.style.setProperty("--vl-hud-k", String(te(window.innerWidth)));
    aF();
    window.addEventListener("resize", aF);
  }
  T = r("div", "hud hidden");
  tipElement = r("div", "hud-tip hidden");
  let selfElement = r("div", "hud-self"),
    headImgElement = r("img", "hud-head-img");
  headImgElement.alt = "";
  headImgElement.draggable = false;
  let barsElement = r("div", "hud-bars"),
    bar = buildBar("hud-hp", "SL hiện tại", "Sinh lực"),
    bar2 = buildBar("hud-mp", "NL hiện tại", "Nội lực"),
    bar3 = buildBar("hud-pp", "TL hiện tại", "Thể lực");
  barsElement.append(bar.root, bar2.root, bar3.root);
  let nameElement = r("div", "hud-name self-name", ""),
    levelElement = r("div", "hud-level self-level", ""),
    avatarElement = r("div", "frame-avatar"),
    label = buildLabel2(
      "hud-auto",
      "Treo máy",
      () => [
        { text: "Giao diện thiết lập tự đánh " },
        { text: "(Ctrl+Z)\n", tone: "is-green" },
        { text: "Mở/Tắt tự đánh " },
        { text: "(Z)", tone: "is-green" },
      ],
      () => emitHudButton("afk-panel"),
    ),
    label2 = buildLabel2(
      "hud-zhan",
      "Lực chiến",
      () => "Xem lực chiến hiện tại",
      () => emitHudButton("zhandouli"),
    ),
    ab = r("div", "hud-18"),
    newElement = r("img", "hud-18-new");
  newElement.src = p.age.set[0][0];
  newElement.alt = p.age.alt;
  newElement.draggable = false;
  ab.append(newElement);
  buildTip(
    ab,
    () => "Chơi quá 180 phút một ngày sẽ\nảnh hưởng xấu đến sức khỏe",
    "is-white is-lead6",
  );
  let eventsMaskElement = r("div", "hud-events-mask");
  eventsElement = r("div", "hud-events");
  for (let record of records) {
    eventsElement.append(record.el);
  }
  eventsMaskElement.append(eventsElement);
  let label3 = buildLabel2(
    "hud-events-toggle",
    "Ẩn / hiện dãy nút",
    () => (eventsElement.classList.contains("is-away") ? "Hiện" : "Ẩn"),
    (aH) => {
      let awayElement = eventsElement.classList.toggle("is-away");
      aH.classList.toggle("is-next", awayElement);
    },
  );
  selfElement.append(
    r("div", "hud-head-bg"),
    headImgElement,
    label,
    barsElement,
    r("div", "hud-head-ui"),
    nameElement,
    levelElement,
    avatarElement,
    label2,
    ab,
    eventsMaskElement,
    label3,
  );
  buildEventsMask();
  targetElement = r("div", "hud-target hidden");
  let bar4 = buildBar("hud-hp", "", ""),
    bar5 = buildBar("hud-mp", "", ""),
    bar6 = buildBar("hud-pp", "", ""),
    nameElement2 = r("div", "hud-name target-name", ""),
    levelElement2 = r("div", "hud-level target-level", ""),
    targetImgElement = r("img", "hud-target-img");
  targetImgElement.alt = "";
  targetImgElement.draggable = false;
  targetImgElement.src = src3;
  targetElement.append(
    bar4.root,
    bar5.root,
    bar6.root,
    r("div", "hud-target-ui"),
    targetImgElement,
    nameElement2,
    levelElement2,
  );
  let functionElement = r("div", "hud-function"),
    bar7 = buildBar("hud-exp", "Kinh nghiệm", "Exp cấp này"),
    circleElement = r("div", "hud-circle"),
    qiElement = r("div", "hud-qi");
  circleElement.append(qiElement);
  let record = { now: -1, max: -1, frame: 0 };
  buildTip(
    qiElement,
    () => [
      {
        text: "Chân khí: " + Math.max(0, record.now) + "/" + Math.max(0, record.max),
        tone: "is-purple",
      },
      { text: "\nNgồi thiền giúp tích tụ chân khí", tone: "is-yellow" },
      {
        text: "\nChân khí có thể đả thông huyệt vị, thăng cấp võ công, luyện trang bị...",
        tone: "is-dodger",
      },
      { text: "\nSong tu hoặc ", tone: "is-green" },
    ],
    "is-white",
  );
  u.on("zhenqi", (payload) => {
    if (!payload) {
      return;
    }
    record.now = payload.now | 0;
    record.max = payload.max | 0;
    let frame = Ft(record.now, record.max);
    if (frame !== record.frame) {
      record.frame = frame;
      qiElement.style.backgroundImage = 'url("' + getSrc(Rt + "?frame=" + frame) + "\x22)";
    }
  });
  functionElement.append(
    circleElement,
    bar7.root,
    r("div", "hud-function-ui"),
    r("div", "hud-shortcuts"),
  );
  for (let aH of Gt) {
    let aI = r("button", "hud-fn hud-fn-" + aH.name);
    aI.type = "button";
    aI.style.left = aH.x + "px";
    aI.setAttribute("aria-label", aH.tip);
    if (aH.key) {
      aI.addEventListener("click", () => {
        aI.blur();
        u.emit("ui:function", { name: aH.name, key: aH.key });
        _t(aH.key);
      });
    } else {
      if (!aH.ext) {
        aI.classList.add("is-disabled");
        aI.disabled = true;
      }
    }
    if (!aH.ext) {
      buildTip(aI, () => aH.tip, "is-blue");
    }
    functionElement.append(aI);
  }
  let aq = LABELS;
  functionElement.append(
    buildLabel2(
      "hud-circle-btn hud-set",
      "Thiết lập",
      () => "Thiết Lập",
      () => {
        u.emit("ui:function", { name: "study", key: aq.key });
        _t(aq.key);
      },
    ),
    buildLabel2(
      "hud-circle-btn hud-autofight",
      "Tự đánh",
      () => [{ text: "Mở/Tắt tự đánh\n" }, { text: "(Phím tắt: Z)", tone: "is-green" }],
      () => emitHudButton("afk-toggle"),
    ),
  );
  let label4 = buildTouch()
      ? buildLabel2(
          "hud-helper",
          "Trợ Chiến",
          () => "Mở chức năng trợ chiến",
          () => emitHudButton("trochien"),
        )
      : null,
    hintsElement = r(
      "div",
      "key-hints",
      "↑↓←→ di chuyển · Bấm quái tấn công · Enter chat · F2 bảng debug",
    );
  T.append(selfElement, targetElement, functionElement, hintsElement);
  if (label4) {
    T.append(label4);
    let glow = r("div", "lead-glow lead-glow-lon hud-helper-glow");
    label4.append(glow);
    buildHao(glow, 61, 58);
  }
  element.append(T, tipElement);
  let level = 0,
    id = 0,
    map = new Map(),
    map2 = new Map(),
    record2 = null,
    az = false,
    record3 = null;
  u.on("self:info", ({ id: id2, name, sex }) => {
    id = id2;
    nameElement.textContent = name;
    headImgElement.src = getSrc2(map.get(id2)) || (sex === 1 ? Pt : Dt);
  });
  u.on("self:name", ({ name }) => {
    nameElement.textContent = name;
  });
  u.on("scene:enter", (payload) => {
    map2.clear();
    for (let aL of (payload && payload.npcs) || []) {
      if (aL.icon > 0) {
        map2.set(aL.id, aL.icon);
      }
    }
  });
  function aB(src) {
    targetImgElement.src = src3;
    targetImgElement.dataset.want = src;
    if (!src || typeof Image != "function") {
      if (src) {
        targetImgElement.src = src;
      }
      return;
    }
    let image = new Image();
    image.onload = () => {
      if (targetImgElement.dataset.want === src) {
        targetImgElement.src = src;
      }
    };
    image.src = src;
  }
  function aC(aK) {
    return record2
      ? record2[aK] || {}
      : (!az &&
          typeof fetch == "function" &&
          ((az = true),
          c(DATA_TARGET_JSON)
            .then((result) => (result.ok ? result.data : {}))
            .then((result) => {
              record2 = result || {};
              emitUiPlayerHead();
            })
            .catch(() => {
              record2 = {};
            })),
        null);
  }
  function emitUiPlayerHead() {
    let aK = record3;
    if (!aK) {
      return;
    }
    let src = "";
    if (aK.kind === kind2 && !aK.object) {
      let aM = aK.id - VALUE_3221225472;
      src = iconPath(map2.get(aM) || (aC("npcs") || {})[aM] || 0);
    } else {
      if (aK.kind === VALUE_3 || aK.object) {
        src = iconPath((aC("monsters") || {})[aK.cfgId] || 0);
      } else {
        if (aK.kind === kind && aK.masked) {
          src = iconPath(aK.sex === 1 ? VALUE_7213 : VALUE_7211);
        } else {
          if (aK.kind === kind) {
            if (map.has(aK.id)) {
              src = getSrc2(map.get(aK.id));
            } else {
              u.emit("ui:player-head", { id: aK.id });
            }
          }
        }
      }
    }
    if (targetImgElement.dataset.want !== src || src === "") {
      aB(src);
    }
  }
  u.on("player:head", ({ id: id2, head }) => {
    map.set(id2, head);
    if (id2 === id && getSrc2(head)) {
      headImgElement.src = getSrc2(head);
    }
    if (record3 && record3.id === id2) {
      emitUiPlayerHead();
    }
  });
  u.on("self:attr", ({ level: level2, hp, maxHp, exp, expNeed }) => {
    if (level2 !== level) {
      level = level2;
      levelElement.textContent = "LV:" + level2;
      bar7.root.classList.toggle("is-max", level2 >= VALUE_120);
    }
    bar.set(hp, maxHp);
    if (level2 >= VALUE_120) {
      bar7.set(0, 0);
    } else {
      bar7.set(exp, expNeed);
    }
  });
  u.on("skill:mp", ({ mp, mpMax }) => bar2.set(mp, mpMax));
  let aE = false;
  u.on("self:pp", ({ pp, ppMax }) => {
    aE = true;
    bar3.set(pp, ppMax);
  });
  u.on("attr:sheet", (payload) => {
    if (!aE && payload && payload.maxPp > 0) {
      bar3.set(payload.maxPp, payload.maxPp);
    }
  });
  u.on("target", (payload) => {
    if (!payload) {
      record3 = null;
      targetElement.classList.add("hidden");
      return;
    }
    let aL = !record3 || record3.id !== payload.id || record3.masked !== !!payload.masked;
    record3 = {
      id: payload.id,
      kind: payload.kind,
      cfgId: payload.cfgId,
      sex: payload.sex,
      masked: !!payload.masked,
      object: !!payload.object,
    };
    targetElement.classList.remove("hidden");
    targetElement.classList.toggle("is-masked", record3.masked);
    nameElement2.textContent = getTextContent(payload.name);
    if (payload.object) {
      levelElement2.textContent = "LV:" + (payload.level || 1);
      bar4.set(-100, -100);
      bar5.set(1, 1);
      bar6.set(1, 1);
    } else {
      if (payload.kind === kind2) {
        levelElement2.textContent = "LV:?";
        bar4.set(-100, -100);
        bar5.set(-100, -100);
        bar6.set(-100, -100);
      } else {
        if (payload.kind === kind) {
          levelElement2.textContent = "LV:" + (record3.masked ? "?" : payload.level);
          bar4.set(payload.hp, payload.maxHp);
          Lt(bar5, payload.mp, payload.mpMax);
          Lt(bar6, payload.pp, payload.ppMax);
        } else {
          levelElement2.textContent = "LV:" + payload.level;
          bar4.set(payload.hp, payload.maxHp);
          bar5.set(1, 1);
          bar6.set(1, 1);
        }
      }
    }
    if (aL) {
      targetImgElement.dataset.want = "\x00";
      emitUiPlayerHead();
    }
  });
}
export {
  Ft,
  Rt,
  T,
  buildEvent,
  buildHao,
  buildLabel,
  buildTip,
  buildTip3,
  emitHudButton,
  ge,
  getSrc2,
  ne,
  xe,
  ye,
};
