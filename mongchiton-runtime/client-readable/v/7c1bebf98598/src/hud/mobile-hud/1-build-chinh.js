import { a as c } from "../mobile-hud-layout.js";
import { n as u, p as w, q as x } from "../../ui-kit/mobile-window.js";
import "../../game/network-and-world.js";
import "../../martial-arts/progress-labels.js";
import "../../ui-kit/ui-scale.js";
import "../hud-frame.js";
import "../../core/core-packets.js";
import "../../character/auto-play-labels.js";
import "../../ui-kit/art-loader.js";
import "../../ui-kit/window-placement.js";
import "../../core/environment.js";
import { suaBoCuc } from "./2-build-tin-i.js";
var VLCM_MHUD_CHINH_V1 = "vlcm_mhud_chinh_v1";
var LABELS = {
  chon: "Chạm một phần tử HUD để chọn",
  cha: "Khung cha",
  luu: "Lưu",
  daLuu: "Đã lưu",
  chep: "Chép vị trí",
  daChep: "Đã chép",
  veZeplin: "Về Zeplin",
  thoat: "Thoát",
  doiThanh: "Dời thanh",
  chuaDoi: "Chưa đổi phần tử nào",
};
var map = new Map(c.map((item) => [item.id, item.ax]));
var Rt = (() => {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
})();
function buildDk(parentElement, pkHop) {
  return !(parentElement instanceof HTMLElement) || parentElement === pkHop
    ? false
    : parentElement.classList.contains("mkh-dk")
      ? true
      : pkHop.contains(parentElement) &&
        [...parentElement.classList].some(
          (item) => (item.startsWith("mkh-") && item !== "mkh-nut") || item === "hud-event",
        );
}
function buildDk2(parentElement, pkHop) {
  let a2 = [...parentElement.classList].find((item) => item.startsWith("mkh-dk-"));
  if (a2) {
    return a2.slice(4);
  }
  if (parentElement.classList.contains("hud-event")) {
    return (
      "su-kien:" +
      ([...parentElement.classList].find((item) => item !== "hud-event" && item !== "hidden") ||
        "?")
    );
  }
  let a3 =
      [...parentElement.classList].find(
        (item) => item.startsWith("mkh-") && item !== "mkh-nut" && !item.startsWith("mkh-i-"),
      ) || [...parentElement.classList].find((item) => item.startsWith("mkh-i-")),
    list = [...pkHop.querySelectorAll("." + a3)];
  return list.length > 1 ? a3 + "#" + (list.indexOf(parentElement) + 1) : a3;
}
function io(parentElement) {
  return [...parentElement.childNodes].some(
    (childNode) => childNode.nodeType === 3 && childNode.textContent.trim() !== "",
  );
}
function buildDk3(parentElement, pkHop) {
  let a2 = [...parentElement.classList].find((item) => item.startsWith("mkh-dk-"));
  if (a2) {
    return { ax: map.get(a2.slice(7)) || "l", ay: "b" };
  }
  let parentElement2 = parentElement;
  for (; parentElement2.parentElement && parentElement2.parentElement !== pkHop;) {
    parentElement2 = parentElement2.parentElement;
  }
  let style = parentElement2.style;
  return {
    ax: style.right !== "" ? "r" : style.left.includes("calc") ? "c" : "l",
    ay: style.bottom !== "" ? "b" : "t",
  };
}
function Go(rect, a1, a2, a3) {
  let a4 = rect.width / a2,
    a5 = rect.height / a2,
    a6 = (rect.left - a1.left) / a2;
  if (a3.ax === "r") {
    a6 = 1280 - (a1.right - rect.right) / a2 - a4;
  } else {
    if (a3.ax === "c") {
      a6 = 640 + ((rect.left + rect.right) / 2 - (a1.left + a1.right) / 2) / a2 - a4 / 2;
    }
  }
  let a7 = a3.ay === "b" ? 720 - (a1.bottom - rect.bottom) / a2 - a5 : (rect.top - a1.top) / a2,
    a8 = (a9) => Math.round(a9 * 10) / 10;
  return { x: a8(a6), y: a8(a7), w: a8(a4), h: a8(a5) };
}
function Vo(pkHop, parsed) {
  let a2 = u().k || 1;
  for (let [key, entry] of Object.entries(parsed)) {
    let parentElement = ao(pkHop, key);
    if (parentElement) {
      buildSize(parentElement, pkHop, entry, a2);
    }
  }
}
function ao(pkHop, key) {
  let parentElement = null;
  try {
    if (key.startsWith("dk-")) {
      parentElement = document.querySelector(".vl-pad .mkh-dk-" + CSS.escape(key.slice(3)));
    } else {
      if (key.startsWith("su-kien:")) {
        parentElement = pkHop.querySelector(".hud-event." + CSS.escape(key.slice(8)));
      } else {
        let [first, second] = key.split("#");
        parentElement = second
          ? pkHop.querySelectorAll("." + CSS.escape(first))[Number(second) - 1] || null
          : pkHop.querySelector("." + CSS.escape(first));
      }
    }
  } catch {
    return null;
  }
  return parentElement && buildDk(parentElement, pkHop) && buildDk2(parentElement, pkHop) === key
    ? parentElement
    : null;
}
var map2 = new WeakMap();
var LABELS2 = ["translate", "scale", "width", "height", "font-size"];
function Ot(parentElement, a1, a2) {
  if (!map2.has(parentElement)) {
    map2.set(
      parentElement,
      LABELS2.map((item) => [
        item,
        parentElement.style.getPropertyValue(item),
        parentElement.style.getPropertyPriority(item),
      ]),
    );
  }
  if (a2) {
    parentElement.style.setProperty(a1, a2, "important");
    return;
  }
  let a3 = map2.get(parentElement).find(([first]) => first === a1);
  if (a3 && a3[1]) {
    parentElement.style.setProperty(a1, a3[1], a3[2]);
  } else {
    parentElement.style.removeProperty(a1);
  }
}
function buildSize(parentElement, pkHop, entry, a3) {
  let a4 = pkHop.contains(parentElement),
    a5 = a4 ? 1 : a3,
    a6 = parentElement.parentElement === pkHop ? "var(--mkh-doi, 0px) + " : "";
  Ot(
    parentElement,
    "translate",
    entry.dx || entry.dy
      ? "calc(" + a6 + (entry.dx || 0) * a5 + "px) " + (entry.dy || 0) * a5 + "px"
      : "",
  );
  if (!a4) {
    Ot(parentElement, "scale", entry.s && entry.s !== 1 ? String(entry.s) : "");
    return;
  }
  Ot(parentElement, "width", entry.w ? entry.w + "px" : "");
  Ot(parentElement, "height", entry.h ? entry.h + "px" : "");
  Ot(parentElement, "font-size", entry.co ? entry.co + "px" : "");
}
function Fo(parentElement) {
  if (map2.has(parentElement)) {
    for (let a1 of LABELS2) {
      Ot(parentElement, a1, "");
    }
  }
}
function buildChinh(pkHop, ctx) {
  let parsed = {};
  try {
    let parsed2 = Rt && JSON.parse(Rt.getItem(VLCM_MHUD_CHINH_V1) || "null");
    if (parsed2 && typeof parsed2 == "object") {
      parsed = parsed2;
    }
  } catch {}
  let record = null,
    a4 = () => Vo(pkHop, parsed);
  a4();
  if (Object.keys(parsed).length > 0 || so()) {
    setInterval(() => !record && a4(), 1500);
  }
  ctx.bus.on("scene:enter", () => setTimeout(a4, 0));
  if (!so()) {
    return null;
  }
  let documentElement = document.documentElement;
  documentElement.classList.add("mkh-chinh");
  let chinhPhuElement = w("div", "mkh-chinh-phu"),
    chinhHopElement = w("div", "mkh-chinh-hop hidden"),
    chinhGocElement = w("div", "mkh-chinh-goc");
  chinhHopElement.append(chinhGocElement);
  let chinhThanhElement = w("div", "mkh-chinh-thanh"),
    chinhNhanElement = w("span", "mkh-chinh-nhan", LABELS.chon),
    buildChinhNut = (as, au) => {
      let chinhNutElement = w("button", "mkh-chinh-nut", as);
      chinhNutElement.type = "button";
      chinhNutElement.addEventListener("click", (event) => {
        event.stopPropagation();
        au(chinhNutElement);
      });
      chinhThanhElement.append(chinhNutElement);
      return chinhNutElement;
    },
    chinhJsonElement = w("textarea", "mkh-chinh-json hidden");
  chinhJsonElement.readOnly = true;
  document.body.append(chinhPhuElement, chinhHopElement, chinhThanhElement, chinhJsonElement);
  let parentElement = null,
    ae = () => (parentElement ? buildDk2(parentElement, pkHop) : ""),
    af = () => u().k || 1,
    ag = (parentElement) => {
      let rect = pkHop.getBoundingClientRect(),
        ancestor = pkHop.contains(parentElement) ? null : parentElement.closest(".vl-pad"),
        aw = Go(
          parentElement.getBoundingClientRect(),
          ancestor
            ? {
                left: rect.left,
                right: rect.right,
                top: rect.top,
                bottom: ancestor.getBoundingClientRect().bottom,
              }
            : rect,
          af(),
          buildDk3(parentElement, pkHop),
        ),
        ancestor2 = parentElement.closest("[data-mkh-doi]");
      if (ancestor2) {
        aw.x = Math.round((aw.x - Number(ancestor2.dataset.mkhDoi)) * 10) / 10;
      }
      return aw;
    },
    ah = () => {
      if (!parentElement || !parentElement.isConnected) {
        chinhHopElement.classList.add("hidden");
        chinhNhanElement.textContent = LABELS.chon;
        return;
      }
      let rect = parentElement.getBoundingClientRect();
      Object.assign(chinhHopElement.style, {
        left: rect.left + "px",
        top: rect.top + "px",
        width: rect.width + "px",
        height: rect.height + "px",
      });
      chinhHopElement.classList.remove("hidden");
      let au = ag(parentElement),
        av = parsed[ae()],
        aw =
          av && av.co
            ? " cỡ chữ " + av.co
            : io(parentElement)
              ? " cỡ chữ " + Math.round(parseFloat(getComputedStyle(parentElement).fontSize))
              : "";
      chinhNhanElement.textContent =
        ae() + ": x " + au.x + ", y " + au.y + ", w " + au.w + ", h " + au.h + aw;
    },
    aj = (parentElement2) => {
      parentElement = parentElement2;
      ah();
    },
    buildChinhDo = (clientX, clientY) => {
      chinhPhuElement.style.pointerEvents = "none";
      documentElement.classList.add("mkh-chinh-do");
      let av = document.elementsFromPoint(clientX, clientY);
      documentElement.classList.remove("mkh-chinh-do");
      chinhPhuElement.style.pointerEvents = "";
      return av.find((parentElement) => buildDk(parentElement, pkHop)) || null;
    };
  chinhPhuElement.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    chinhJsonElement.classList.add("hidden");
    let rect = chinhGocElement.getBoundingClientRect(),
      av =
        parentElement &&
        event.clientX >= rect.left - 8 &&
        event.clientX <= rect.right + 8 &&
        event.clientY >= rect.top - 8 &&
        event.clientY <= rect.bottom + 8;
    if (!av) {
      aj(buildChinhDo(event.clientX, event.clientY));
    }
    if (!parentElement) {
      return;
    }
    let record2 = { ...(parsed[ae()] || {}) },
      rect2 = parentElement.getBoundingClientRect();
    record = {
      co: av,
      x: event.clientX,
      y: event.clientY,
      c: record2,
      r: rect2,
      chu: io(parentElement),
      trong: pkHop.contains(parentElement),
      fs: parseFloat(getComputedStyle(parentElement).fontSize) || 18,
    };
    chinhPhuElement.setPointerCapture(event.pointerId);
  });
  chinhPhuElement.addEventListener("pointermove", (event) => {
    if (!record || !parentElement) {
      return;
    }
    let au = af(),
      av = (event.clientX - record.x) / au,
      aw = (event.clientY - record.y) / au,
      entry = { ...record.c };
    if (record.co) {
      if (record.trong) {
        if (record.chu) {
          entry.co = Math.max(
            6,
            Math.round((record.fs * (record.r.height / au + aw)) / (record.r.height / au)),
          );
        } else {
          entry.w = Math.max(4, Math.round(record.r.width / au + av));
          entry.h = Math.max(4, Math.round(record.r.height / au + aw));
        }
      } else {
        entry.s = Math.max(
          0.3,
          Math.round(
            (((record.c.s || 1) * (record.r.width / au + av)) / (record.r.width / au)) * 100,
          ) / 100,
        );
      }
    } else {
      entry.dx = Math.round((record.c.dx || 0) + av);
      entry.dy = Math.round((record.c.dy || 0) + aw);
    }
    parsed[ae()] = entry;
    buildSize(parentElement, pkHop, entry, au);
    ah();
  });
  let al = () => {
    record = null;
  };
  chinhPhuElement.addEventListener("pointerup", al);
  chinhPhuElement.addEventListener("pointercancel", al);
  buildChinhNut(LABELS.cha, () => {
    let parentElement2 = parentElement && parentElement.parentElement;
    for (; parentElement2 && !buildDk(parentElement2, pkHop);) {
      parentElement2 = parentElement2.parentElement;
    }
    if (parentElement2) {
      aj(parentElement2);
    }
  });
  buildChinhNut(LABELS.luu, (as) => {
    try {
      if (Rt) {
        Rt.setItem(VLCM_MHUD_CHINH_V1, JSON.stringify(parsed));
      }
      as.textContent = LABELS.daLuu;
    } catch {}
    setTimeout(() => (as.textContent = LABELS.luu), 1200);
  });
  buildChinhNut(LABELS.chep, (as) => {
    let json2 = json();
    chinhJsonElement.value = json2;
    chinhJsonElement.classList.remove("hidden");
    chinhJsonElement.select();
    let av = () => {
      as.textContent = LABELS.daChep;
      setTimeout(() => (as.textContent = LABELS.chep), 1200);
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(json2).then(av, () => document.execCommand("copy") && av());
    } else {
      if (document.execCommand("copy")) {
        av();
      }
    }
  });
  buildChinhNut(LABELS.veZeplin, () => {
    for (let parentElement of [
      ...pkHop.querySelectorAll("*"),
      ...document.querySelectorAll(".vl-pad .mkh-dk"),
    ]) {
      if (buildDk(parentElement, pkHop)) {
        Fo(parentElement);
      }
    }
    parsed = {};
    try {
      if (Rt) {
        Rt.removeItem(VLCM_MHUD_CHINH_V1);
      }
    } catch {}
    chinhJsonElement.classList.add("hidden");
    ah();
  });
  buildChinhNut(LABELS.doiThanh, () => {
    chinhThanhElement.classList.toggle("o-duoi");
    chinhJsonElement.classList.toggle("o-duoi", chinhThanhElement.classList.contains("o-duoi"));
  });
  buildChinhNut(LABELS.thoat, () => {
    buildChinh();
  });
  chinhThanhElement.append(chinhNhanElement);
  function json() {
    let record = {};
    for (let [key, entry] of Object.entries(parsed)) {
      let parentElement = an(key);
      if (!parentElement) {
        continue;
      }
      let ay = ag(parentElement);
      record[key] = [ay.x, ay.y, ay.w, ay.h];
      if (entry.co) {
        record[key].push({ co: entry.co });
      } else {
        if (entry.s) {
          record[key].push({ phong: entry.s });
        }
      }
    }
    let au = Object.entries(record).map(
      ([key, entry]) => "\x20\x20" + JSON.stringify(key) + ":\x20" + JSON.stringify(entry),
    );
    return au.length > 0 ? "{\x0a" + au.join(",\x0a") + "\x0a}" : LABELS.chuaDoi;
  }
  function an(key) {
    return ao(pkHop, key);
  }
  function buildChinh() {
    chinhPhuElement.remove();
    chinhHopElement.remove();
    chinhThanhElement.remove();
    chinhJsonElement.remove();
    documentElement.classList.remove("mkh-chinh");
    parentElement = null;
  }
  window.addEventListener("resize", () => requestAnimationFrame(ah));
  let __mkhChinh = {
    chon: (key) => aj(an(key)),
    doi: (key, au) => {
      let parentElement = an(key);
      if (parentElement) {
        parsed[key] = { ...(parsed[key] || {}), ...au };
        buildSize(parentElement, pkHop, parsed[key], af());
        aj(parentElement);
      }
      return !!parentElement;
    },
    hop: (key) => {
      let parentElement = an(key);
      return parentElement ? ag(parentElement) : null;
    },
    ten: (clientX, clientY) => {
      let parentElement = buildChinhDo(clientX, clientY);
      return parentElement ? buildDk2(parentElement, pkHop) : "";
    },
    nhan: () => chinhNhanElement.textContent,
    json: json,
    bam: (as) =>
      [...chinhThanhElement.querySelectorAll("button")]
        .find((item) => item.textContent === as)
        ?.click(),
  };
  window.__mkhChinh = __mkhChinh;
  return __mkhChinh;
}
function so() {
  try {
    return new URLSearchParams(window.location.search).get("chinh") === "1";
  } catch {
    return false;
  }
}
var khe = { x: 10, y: 10 };
function lo(ctx) {
  ctx.addStyle("css/m/cai-dat-dk.css");
  return { suaBoCuc: suaBoCuc };
}
var buildT = (frame, a1, x2, y, w2, a5 = "") => {
  let a6 = x(w("div", "mdk-t mdk-nhan " + a5, a1), { x: x2, y: y, w: w2 });
  frame.append(a6);
  return a6;
};
export { buildChinh, buildT, khe, lo };
