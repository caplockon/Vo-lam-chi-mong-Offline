import "./3-build-no-cors.js";
import { a as s } from "../../core/event-bus.js";
import { fo } from "./1-win.js";
import { Co, VALUE_30, li, map20 } from "./3-build-no-cors.js";
function Oo(file, light, mode = "auto") {
  let aa = file + "|" + light + "|" + mode,
    ab = map20.get(aa);
  if (!ab) {
    ab = ai(file, light, mode)
      .catch(() => null)
      .then((result) => {
        if (!result) {
          map20.delete(aa);
        }
        return result;
      });
    map20.set(aa, ab);
  }
  return ab;
}
async function ai(file, light, mode) {
  if (
    typeof Blob != "function" ||
    typeof URL > "u" ||
    typeof URL.createObjectURL != "function" ||
    typeof fetch != "function"
  ) {
    return null;
  }
  let aa = await Co(file, light, mode);
  if (!aa) {
    return null;
  }
  let ab = await Promise.all(
      aa.urls.map(async (url) => {
        let af = await fo(url);
        if (!af) {
          throw new Error("không tải được " + url);
        }
        return af;
      }),
    ),
    ac = li(ab, 1, VALUE_30);
  return ac ? URL.createObjectURL(new Blob([ac], { type: "image/png" })) : null;
}
var VALUE_302 = 30;
var VALUE_300002 = 30000;
var VALUE_15 = 15;
var top = 18;
var VALUE_100 = 100;
var Nt = [
  { id: 0, label: "Thường" },
  { id: 1, label: "Thế giới" },
];
var panelElement;
var logElement;
var hornElement;
var inputElement;
var tabsElement;
var scrollElement;
var scrollSlipElement;
var channel = 0;
var Ro = false;
var timer4 = 0;
var P = { onSubmit: null, onMessage: null, system: null, outgoing: [], links: [] };
function di(text) {
  for (let a8 of P.outgoing) {
    text = a8(text);
  }
  return text;
}
function an(span, chu, a9 = []) {
  let list = [];
  for (let kind of [...a9, ...P.links]) {
    for (let af of chu.matchAll(kind.pattern)) {
      list.push({ at: af.index, m: af, kind: kind });
    }
  }
  list.sort((left, right) => left.at - right.at);
  let ab = 0,
    ac = (count) => {
      if (count > ab) {
        let span2 = document.createElement("span");
        span2.textContent = chu.slice(ab, count);
        span.appendChild(span2);
      }
    };
  for (let ag of list) {
    if (ag.at < ab) {
      continue;
    }
    let ah = ag.kind.node(ag.m);
    if (ah) {
      ac(ag.at);
      span.appendChild(ah);
      ab = ag.at + ag.m[0].length;
    }
  }
  ac(chu.length);
}
function H(a7, className) {
  let element = document.createElement(a7);
  element.className = className;
  return element;
}
function No(clientHeight, scrollHeight, scrollTop) {
  let height = Math.max(0, clientHeight - 2 * top);
  if (!(scrollHeight > clientHeight + 1) || height <= 0) {
    return { show: false, top: top, height: height };
  }
  let height2 = Math.max(8, Math.min(height, Math.round((clientHeight / scrollHeight) * height))),
    ac = scrollHeight - clientHeight,
    ad = ac > 0 ? Math.max(0, Math.min(1, scrollTop / ac)) : 0;
  return { show: true, top: top + Math.round((height - height2) * ad), height: height2 };
}
var VALUE_3 = 3;
function Ho() {
  let scrollTop = Math.round((logElement.scrollTop || 0) / VALUE_15) * VALUE_15;
  if (scrollTop !== logElement.scrollTop) {
    logElement.scrollTop = scrollTop;
  }
}
function st() {
  if (!scrollElement || !logElement) {
    return;
  }
  let a7 = No(
    logElement.clientHeight || 0,
    logElement.scrollHeight || 0,
    logElement.scrollTop || 0,
  );
  scrollElement.classList.toggle("hidden", !a7.show);
  scrollSlipElement.style.top = a7.top + "px";
  scrollSlipElement.style.height = a7.height + "px";
}
function mi() {
  if (logElement) {
    logElement.scrollTop = logElement.scrollHeight;
    st();
  }
}
function Nr(clone) {
  if (hornElement) {
    hornElement.appendChild(clone);
    hornElement.classList.remove("hidden");
    hornElement.scrollTop = hornElement.scrollHeight;
    clearTimeout(timer4);
    timer4 = setTimeout(() => {
      hornElement.replaceChildren();
      hornElement.classList.add("hidden");
    }, VALUE_300002);
  }
}
function buildScroll() {
  scrollElement = H("div", "chat-scroll hidden");
  let scrollUpElement = H("button", "chat-scroll-up"),
    scrollDownElement = H("button", "chat-scroll-down");
  scrollSlipElement = H("div", "chat-scroll-slip");
  scrollUpElement.type = "button";
  scrollDownElement.type = "button";
  scrollUpElement.setAttribute("aria-label", "Cuộn lên");
  scrollDownElement.setAttribute("aria-label", "Cuộn xuống");
  scrollElement.append(
    H("div", "chat-scroll-track"),
    scrollUpElement,
    scrollDownElement,
    scrollSlipElement,
  );
  let timer = 0,
    aa = () => {
      clearInterval(timer);
      timer = 0;
    },
    ab = (second) => (ag) => {
      if (ag.button !== undefined && ag.button !== 0) {
        return;
      }
      let ah = () => {
        logElement.scrollTop += second * VALUE_15;
        st();
      };
      ah();
      aa();
      timer = setInterval(ah, VALUE_100);
    };
  for (let [first, second] of [
    [scrollUpElement, -1],
    [scrollDownElement, 1],
  ]) {
    first.addEventListener("pointerdown", ab(second));
    first.addEventListener("pointerup", aa);
    first.addEventListener("pointerleave", aa);
    first.addEventListener("pointercancel", aa);
    first.addEventListener("click", () => first.blur());
  }
  let record = null;
  scrollSlipElement.addEventListener("pointerdown", (event) => {
    if (!(event.button !== undefined && event.button !== 0)) {
      record = { y: event.clientY, top: logElement.scrollTop };
      scrollSlipElement.classList.add("is-down");
      if (
        typeof scrollSlipElement.setPointerCapture == "function" &&
        event.pointerId !== undefined
      ) {
        scrollSlipElement.setPointerCapture(event.pointerId);
      }
    }
  });
  scrollSlipElement.addEventListener("pointermove", (event) => {
    if (!record) {
      return;
    }
    let clientHeight = logElement.clientHeight || 0,
      ak = No(clientHeight, logElement.scrollHeight || 0, 0),
      al = clientHeight - 2 * top - ak.height;
    if (al > 0) {
      logElement.scrollTop =
        record.top + ((event.clientY - record.y) / al) * (logElement.scrollHeight - clientHeight);
      Ho();
      st();
    }
  });
  let buildDown = () => {
    record = null;
    scrollSlipElement.classList.remove("is-down");
  };
  scrollSlipElement.addEventListener("pointerup", buildDown);
  scrollSlipElement.addEventListener("pointercancel", buildDown);
  return scrollElement;
}
function buildPanel(element) {
  panelElement = H("div", "chat-panel hidden");
  hornElement = H("div", "chat-horn hidden");
  logElement = H("div", "chat-log");
  tabsElement = H("div", "chat-tabs");
  let inputRowElement = H("div", "chat-input-row");
  inputElement = H("input", "chat-input");
  inputElement.type = "text";
  inputElement.maxLength = 90;
  inputElement.autocomplete = "off";
  inputElement.setAttribute("enterkeyhint", "send");
  inputRowElement.append(inputElement);
  panelElement.append(
    H("div", "chat-bg"),
    hornElement,
    buildScroll(),
    logElement,
    tabsElement,
    inputRowElement,
  );
  element.appendChild(panelElement);
  logElement.addEventListener("scroll", st);
  if (typeof window < "u" && typeof window.addEventListener == "function") {
    window.addEventListener(
      "wheel",
      (event) => {
        if (panelElement.classList.contains("hidden")) {
          return;
        }
        let rect = logElement.getBoundingClientRect();
        if (
          event.clientX >= rect.left &&
          event.clientX < rect.right &&
          event.clientY >= rect.top &&
          event.clientY < rect.bottom
        ) {
          logElement.scrollTop += Math.sign(event.deltaY) * VALUE_3 * VALUE_15;
          Ho();
          st();
        }
      },
      { passive: true },
    );
    window.addEventListener("resize", st);
  }
  for (let a9 of Nt) {
    tabsElement.appendChild(buildTab(a9));
  }
  inputElement.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.stopPropagation();
      if (emitUiChat(inputElement.value)) {
        inputElement.value = "";
      }
    } else {
      if (event.key === "Escape") {
        event.stopPropagation();
        inputElement.blur();
      }
    }
  });
  s.on("chat", (payload) => {
    if (P.onMessage && P.onMessage(payload)) {
      return;
    }
    let { channel, name, text } = payload,
      label = Nt.find((item) => item.id === channel)?.label ?? "Kênh " + channel;
    buildLine("『" + label + "』\x20", name, "\x20：", { rich: String(text) });
  });
  document.addEventListener("keydown", (event) => {
    if (Ro && event.key === "Enter" && document.activeElement !== inputElement) {
      event.preventDefault();
      inputElement.focus();
    }
  });
}
function emitUiChat(a7) {
  let text = di(String(a7).trim());
  if (!text) {
    return false;
  }
  let a9 = Nt.find((item) => item.id === channel);
  if (!(P.onSubmit && P.onSubmit(text))) {
    if (a9 && a9.send) {
      a9.send(text);
    } else {
      s.emit("ui:chat", { channel: channel, text: text });
    }
  }
  return true;
}
function Pr() {
  Ro = true;
  panelElement.classList.remove("hidden");
  st();
}
function buildTab(a7) {
  let button = document.createElement("button");
  button.type = "button";
  button.className = "chat-tab" + (a7.id === channel ? " active" : "");
  button.textContent = a7.label;
  button.dataset.ch = a7.id;
  button.addEventListener("click", () => vi(a7.id));
  return button;
}
function buildLine(...a7) {
  let element = document.createElement("div");
  element.className = "chat-line";
  for (let textContent of a7) {
    let span = document.createElement("span");
    if (typeof textContent == "string") {
      span.textContent = textContent;
    } else {
      an(span, textContent.rich);
    }
    element.appendChild(span);
  }
  for (logElement.appendChild(element); logElement.children.length > VALUE_302;) {
    logElement.removeChild(logElement.firstChild);
  }
  mi();
}
function vi(id) {
  channel = id;
  tabsElement.querySelectorAll(".chat-tab").forEach((item) => {
    item.classList.toggle("active", Number(item.dataset.ch) === id);
  });
}
function Fr(a7) {
  if (!Nt.some((item) => item.id === a7.id)) {
    Nt.push(a7);
    if (tabsElement) {
      if (!P.onSubmit) {
        tabsElement.appendChild(buildTab(a7));
      }
    }
  }
}
function getPanelSau(a7) {
  let frameRequest = 0,
    a9 = () => {
      frameRequest = 0;
      a7();
    },
    aa = () => {
      if (typeof requestAnimationFrame != "function") {
        a7();
      } else {
        if (!frameRequest) {
          frameRequest = requestAnimationFrame(a9);
        }
      }
    };
  aa.huy = () => {
    if (frameRequest) {
      cancelAnimationFrame(frameRequest);
      frameRequest = 0;
    }
  };
  return aa;
}
function Ur(root) {
  if (typeof requestAnimationFrame != "function") {
    root.blur();
    return;
  }
  if (!root.__boTieuDiem) {
    root.__boTieuDiem = requestAnimationFrame(() => {
      root.__boTieuDiem = 0;
      if (document.activeElement === root) {
        root.blur();
      }
    });
  }
}
var bi = [
  ["chan", "Chữ bay chân", "22"],
  ["chan0", "Chữ bay chân kèm góc phải", "0 / 1"],
  ["phai", "Dòng góc phải", "5 / 23 / 25"],
  ["vang", "Chữ vàng giữa màn", "6"],
  ["do", "Chữ đỏ giữa màn", "7"],
  ["chay", "Chữ chạy ngang", "4"],
  ["ghim", "Dòng ghim trên giữa", "8"],
  ["loa", "Lời Loa chạy trong khung chat", ""],
  ["chat", "Tin kênh Hệ thống", "24"],
];
var VLCM_AN_TB = "vlcm_an_tb_";
var id = 0;
var set10 = new Set();
function xi() {
  try {
    let item = window.localStorage.getItem(VLCM_AN_TB + id);
    return item ? new Set(JSON.parse(item)) : new Set();
  } catch {
    return set10;
  }
}
function Do() {
  try {
    window.localStorage.setItem(VLCM_AN_TB + id, JSON.stringify([...set10]));
  } catch {}
}
var zr = () => id;
var fn = (first) => set10.has(first);
function qr(first, a8) {
  if (a8) {
    set10.add(first);
  } else {
    set10.delete(first);
  }
  Do();
}
function $r(a7) {
  set10 = a7 ? new Set(bi.map((item) => item[0])) : new Set();
  Do();
}
function Gr() {
  try {
    return window.localStorage.getItem(VLCM_AN_TB + "goiy_" + id) === "1";
  } catch {
    return true;
  }
}
function Kr() {
  try {
    window.localStorage.setItem(VLCM_AN_TB + "goiy_" + id, "1");
  } catch {}
}
s.on("self:info", (payload) => {
  let id2 = payload && payload.id > 0 ? payload.id : 0;
  if (id2 !== id) {
    id = id2;
    set10 = xi();
    s.emit("an-tb:doi", {});
  }
});
var Uo = { on: false };
var type = 3;
var VALUE_4 = 4;
var type2 = 5;
var type3 = 6;
var VALUE_7 = 7;
var VALUE_8 = 8;
var VALUE_22 = 22;
var type4 = 23;
var VALUE_24 = 24;
var VALUE_26 = 26;
var type5 = 25;
var LENH_GM = "Lệnh GM";
var VALUE_10 = 10;
var VALUE_40000 = 40000;
var VALUE_5000 = 5000;
var VALUE_1002 = 100;
var VALUE_5 = 5;
var VALUE_23 = 2;
var max = 40;
var VALUE_42 = 4;
var VALUE_2502 = 250;
var VALUE_3700 = 3700;
var VALUE_8000 = 8000;
var VALUE_52 = 5;
var max2 = 26;
var VALUE_43 = 4;
var VALUE_3000 = 3000;
var VALUE_55 = 55;
var VALUE_53 = 5;
var VALUE_102 = 10;
var VALUE_44 = 4;
var VALUE_15002 = 1500;
var VALUE_5002 = 500;
var $i = { vaoDanhSach: false };
var set11 = new Set([VALUE_4, type3, VALUE_26, VALUE_8]);
var Ki =
  "#game, .vl-stick, .vl-joy, .vl-pad-cancel, .vl-ctl-attack, .vl-ctl-skill, .vl-ctl-jump, .vl-ctl-fly, .vl-ctl-chain, .vl-ctl-tab, .vl-ctl-lock, .vl-ctl-counter, .vl-ctl-auto, .vl-ctl-mount";
var VALUE_30002 = 3000;
function E(className, root) {
  let element = document.createElement("div");
  element.className = className;
  if (root) {
    root.appendChild(element);
  }
  return element;
}
function buildTouch() {
  let documentElement = typeof document < "u" ? document.documentElement : null;
  if (
    !documentElement ||
    !documentElement.classList ||
    !documentElement.classList.contains("vl-touch")
  ) {
    return 1;
  }
  let float = Number.parseFloat(documentElement.style.getPropertyValue("--vl-text-k"));
  return float > 0 ? float : 1;
}
function buildTouch2() {
  let documentElement = typeof document < "u" ? document.documentElement : null;
  return !!(
    documentElement &&
    documentElement.classList &&
    documentElement.classList.contains("vl-touch")
  );
}
var VALUE_0_82 = 0.82;
var VALUE_12 = 12;
function Qi(a7, offsetWidth) {
  let a9 = (offsetWidth * VALUE_0_82) / 1.5 / buildTouch();
  if (!(a9 > 0)) {
    return;
  }
  a7.style.whiteSpace = "nowrap";
  for (let index = 36; index >= VALUE_12; index--) {
    a7.style.fontSize = index + "px";
    a7.style.lineHeight = Math.round(index * 1.14) + "px";
    if (Math.max(a7.offsetWidth, a7.scrollWidth) <= a9) {
      return;
    }
  }
  let aa = (VALUE_12 * a9) / Math.max(a7.offsetWidth, a7.scrollWidth);
  for (let index = 0; index < 4; index++) {
    a7.style.fontSize = aa + "px";
    a7.style.lineHeight = Math.round(aa * 1.14 * 10) / 10 + "px";
    let offsetWidth = Math.max(a7.offsetWidth, a7.scrollWidth);
    if (offsetWidth <= a9) {
      return;
    }
    aa *= (a9 / offsetWidth) * 0.99;
  }
}
export {
  $i,
  $r,
  E,
  Fr,
  Gr,
  Ki,
  Kr,
  LENH_GM,
  Nr,
  Oo,
  P,
  Pr,
  Qi,
  Uo,
  Ur,
  VALUE_10,
  VALUE_1002,
  VALUE_102,
  VALUE_15002,
  VALUE_22,
  VALUE_23,
  VALUE_24,
  VALUE_2502,
  VALUE_26,
  VALUE_3000,
  VALUE_30002,
  VALUE_302,
  VALUE_3700,
  VALUE_4,
  VALUE_40000,
  VALUE_42,
  VALUE_43,
  VALUE_44,
  VALUE_5,
  VALUE_5000,
  VALUE_5002,
  VALUE_52,
  VALUE_53,
  VALUE_55,
  VALUE_7,
  VALUE_8,
  VALUE_8000,
  an,
  bi,
  buildPanel,
  buildTouch,
  buildTouch2,
  di,
  fn,
  getPanelSau,
  max,
  max2,
  qr,
  set11,
  st,
  type,
  type2,
  type3,
  type4,
  type5,
  zr,
};
