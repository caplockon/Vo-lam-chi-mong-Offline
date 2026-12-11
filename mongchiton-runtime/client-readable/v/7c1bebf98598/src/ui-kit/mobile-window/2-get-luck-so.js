import "./1-build-on.js";
import { e as k, f as getHuyChoCua, i as m } from "../window-placement.js";
import { At, B, Bt, H, Q, V, Z, _, buildAn, buildChu, getBuff, h, q, v, yn } from "./1-build-on.js";
function J(frame) {
  At(frame, "");
}
var Ht = (s, max, w) => Math.max(max, Math.min(w, s));
function tt(frame, vao) {
  let record = null,
    x = (event) => {
      let target = event.target;
      if (
        record ||
        (event.button !== undefined && event.button > 0) ||
        !target.closest(Bt) ||
        target.closest("button")
      ) {
        return;
      }
      let parentElement = frame.parentElement,
        element = document.querySelector(".mk-do");
      if (!parentElement || !element) {
        return;
      }
      let rect = vao.getBoundingClientRect(),
        element2 = vao.querySelector(".mk-close"),
        a1 = parentElement.getBoundingClientRect().width / parentElement.offsetWidth || 1,
        parts = (frame.style.translate || "").split("\x20"),
        float = parseFloat(parts[0]) || 0,
        float2 = parseFloat(parts[1]) || 0;
      record = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        bx: float,
        by: float2,
        k: a1,
        on: false,
        gh: yn({
          bar: (vao.querySelector(".mk-cs-tieu-de, .mk-cs-keo") || vao).getBoundingClientRect(),
          cs: rect,
          dong: element2 ? element2.getBoundingClientRect() : null,
          vung: element.getBoundingClientRect(),
          k: rect.width / vao.offsetWidth || 1,
        }),
      };
    },
    y = (event) => {
      if (!record || event.pointerId !== record.id) {
        return;
      }
      let E = event.clientX - record.x,
        N = event.clientY - record.y;
      if (!record.on) {
        if (Math.hypot(E, N) < 8) {
          return;
        }
        record.on = true;
        try {
          vao.setPointerCapture(event.pointerId);
        } catch {}
      }
      let O = record.gh,
        Y = Ht(E, O.x0, O.x1),
        a0 = Ht(N, O.y0, O.y1);
      At(frame, record.bx + Y / record.k + "px " + (record.by + a0 / record.k) + "px");
      event.preventDefault();
    },
    C = (event) => {
      if (record && event.pointerId === record.id) {
        record = null;
      }
    };
  vao.addEventListener("pointerdown", x);
  vao.addEventListener("pointermove", y);
  vao.addEventListener("pointerup", C);
  vao.addEventListener("pointercancel", C);
  vao.addEventListener("lostpointercapture", (event) => event.target === vao && C(event));
  for (let D of vao.querySelectorAll(Bt)) {
    D.style.touchAction = "none";
  }
}
var VALUE_56 = 56;
function buildFrame(s = {}) {
  let u = h(
    "div",
    "mk-frame" +
      (s.full ? " mk-full" : "") +
      (s.ten ? "\x20" + s.ten : "") +
      (s.an ? " hidden" : ""),
  );
  if (s.z != null) {
    u.style.zIndex = String(s.z);
  }
  let w = V();
  if (w) {
    w.appendChild(u);
  }
  return u;
}
function getWin(w) {
  let w2 = w.w,
    h2 = w.h,
    x = w.x != null ? w.x : Math.round((1280 - w2) / 2),
    y = w.y != null ? w.y : Math.round((720 - h2) / 2 + 10),
    frame = buildFrame({ ten: w.ten, an: w.an !== false }),
    vao = v(h("div", "mk-cs"), { x: x, y: y, w: w2, h: h2 });
  vao.append(h("div", "mk-cs-than"), h("div", "mk-cs-top"));
  if (w.hoaVan !== false && h2 >= 300) {
    vao.append(h("div", "mk-cs-hoa"));
  }
  let csTieuDeElement = h("div", "mk-cs-tieu-de"),
    firstChild = buildChu(w.tieuDe || "", "tieu-de");
  csTieuDeElement.append(firstChild);
  if (w.tieuDeW) {
    csTieuDeElement.style.width = w.tieuDeW + "px";
    csTieuDeElement.style.padding = "0";
  }
  vao.append(csTieuDeElement);
  frame.append(vao);
  let record = {
    el: frame,
    cs: vao,
    x: x,
    y: y,
    w: w2,
    h: h2,
    nutDong: null,
    them(...a1) {
      frame.append(...a1);
      return record;
    },
    tieuDe(a1) {
      B(firstChild, a1);
    },
    get mo() {
      return !frame.classList.contains("hidden");
    },
    hien() {
      if (frame.classList.contains("hidden")) {
        J(frame);
      }
      frame.classList.remove("hidden");
      m(frame);
      if (w.neCan) {
        Ot(frame, vao);
      }
    },
    an() {
      frame.classList.add("hidden");
    },
    dong() {
      if (!frame.classList.contains("hidden")) {
        frame.classList.add("hidden");
        if (w.onDong) {
          w.onDong();
        }
      }
    },
    huy() {
      frame.remove();
    },
  };
  if (w.neCan) {
    Q(() => {
      if (!frame.classList.contains("hidden")) {
        Ot(frame, vao);
      }
    });
  }
  if (w.dong !== false) {
    let nutDong = buildAn(getBuff(h("button", "mk-close"), 80, 80));
    nutDong.type = "button";
    nutDong.setAttribute("aria-label", "Đóng");
    nutDong.addEventListener("click", () => record.dong());
    vao.append(nutDong);
    record.nutDong = nutDong;
  }
  tt(frame, vao);
  return record;
}
var VALUE_8 = 8;
function Ot(frame, vao) {
  frame.style.translate = "";
  let element = document.querySelector(".vl-joy"),
    element2 = document.querySelector(".mk-do"),
    parentElement = frame.parentElement;
  if (!element || !element2 || !parentElement || !parentElement.offsetWidth) {
    return 0;
  }
  let rect = element.getBoundingClientRect();
  if (!rect.width) {
    return 0;
  }
  let rect2 = vao.getBoundingClientRect(),
    N = Math.floor(element2.getBoundingClientRect().right - VALUE_8 - rect2.right),
    O = Math.max(0, Math.min(Math.ceil(rect.right + VALUE_8 - rect2.left), N));
  if (O > 0) {
    let Y = parentElement.getBoundingClientRect().width / parentElement.offsetWidth || 1;
    frame.style.translate = O / Y + "px 0";
  }
  return O;
}
var VALUE_660 = 660;
function getThe(s) {
  let kieu = s.kieu || "ngang",
    buoc = s.buoc || { ngang: 181, trai: 70, trang: 52 }[kieu];
  if (kieu === "trai" && !s.buoc && s.ds.length > 1) {
    buoc = Math.max(44, Math.min(buoc, Math.floor((VALUE_660 - s.y - 60) / (s.ds.length - 1))));
  }
  let nodes = [],
    y = -1,
    record = {
      nodes: nodes,
      buoc: buoc,
      get chon() {
        return y;
      },
      datChon(D) {
        y = D;
        nodes.forEach((node, index) => {
          node.classList.toggle("is-chon", index === D);
          let element = node.querySelector(".mk-chu");
          if (element) {
            element.className =
              "mk-chu mk-chu--" +
              (kieu === "trai" ? "the-trai" : "the") +
              (index === D ? "-chon" : "");
          }
        });
      },
      datChu(D, textContent) {
        let element = nodes[D] && nodes[D].querySelector(".mk-chu");
        if (element) {
          B(element, textContent);
        } else {
          if (nodes[D]) {
            nodes[D].textContent = textContent;
          }
        }
      },
      hien(D, E) {
        if (nodes[D]) {
          nodes[D].classList.toggle("hidden", !E);
        }
      },
    };
  s.ds.forEach((textContent, index) => {
    let neo = h("button", "mk-the mk-the--" + kieu);
    neo.type = "button";
    if (kieu === "trang") {
      neo.textContent = textContent;
    } else {
      neo.append(buildChu(textContent, "the"));
    }
    let numbers =
      kieu === "ngang" ? { x: s.x + index * buoc, y: s.y } : { x: s.x, y: s.y + index * buoc };
    v(neo, numbers);
    let w = kieu === "trang" ? 107 : 180,
      h2 = kieu === "ngang" ? 50 : kieu === "trai" ? 60 : 42;
    getBuff(neo, w, h2, kieu === "ngang" ? { x: buoc - w } : { y: Math.max(0, buoc - h2) });
    neo.addEventListener("click", () => {
      if (index !== y) {
        record.datChon(index);
        if (s.onChon) {
          s.onChon(index);
        }
      }
    });
    nodes.push(neo);
    if (s.vao) {
      s.vao.append(neo);
    }
  });
  record.datChon(s.chon != null ? s.chon : 0);
  return record;
}
function buildBang(s) {
  let bangElement = v(h("div", "mk-bang"), { x: s.x - 1, y: s.y - 1, w: s.w + 2, h: s.h + 2 });
  if (s.vao) {
    s.vao.append(bangElement);
  }
  return bangElement;
}
function getXem(numbers) {
  let u = v(h("div", "mk-hop-" + (numbers.kieu || "toi")), numbers);
  if (numbers.vao) {
    numbers.vao.append(u);
  }
  return u;
}
function buildMuc(s) {
  let mucElement = v(h("div", "mk-muc"), { x: s.x, y: s.y, w: s.w }),
    mucChuElement = h("span", "mk-muc-chu", s.chu);
  mucElement.append(mucChuElement);
  if (s.vao) {
    s.vao.append(mucElement);
  }
  return { el: mucElement, datChu: (textContent) => (mucChuElement.textContent = textContent) };
}
var Kt = {
  to: { w: 200, h: 65 },
  vang: { w: 200, h: 65 },
  nho: { w: 130, h: 40 },
  "nho-vang": { w: 130, h: 40 },
  cong: { w: 45, h: 39 },
  tru: { w: 45, h: 39 },
  x: { w: 30, h: 26 },
};
var LABELS4 = { to: "vang", nho: "nho-vang" };
function buildNut(s) {
  let u = LABELS4[s.kieu || "to"] || s.kieu || "to",
    w = Kt[u] || Kt.to,
    buff = h("button", "mk-nut mk-nut--" + u, s.chu);
  buff.type = "button";
  let w2 = s.w != null ? s.w : w.w,
    h2 = s.h != null ? s.h : w.h;
  v(buff, { x: s.x, y: s.y, w: w2, h: h2 });
  getBuff(buff, w2, h2, s.khe);
  buildAn(buff);
  if (s.nhan || (!s.chu && u === "x")) {
    buff.setAttribute("aria-label", s.nhan || "Đóng");
  }
  if (s.onBam) {
    buff.addEventListener("click", (event) => s.onBam(event));
  }
  buff.datChu = (textContent) => {
    buff.textContent = textContent;
  };
  buff.datTat = (D) => {
    buff.disabled = !!D;
  };
  buff.datTat(s.tat);
  if (s.vao) {
    s.vao.append(buff);
  }
  return buff;
}
function getTick(s) {
  let neo = h("div", "mk-tick");
  neo.setAttribute("role", "checkbox");
  let tickOElement = h("span", "mk-tick-o"),
    tickChuElement = h("span", "mk-tick-chu", s.chu);
  neo.append(tickOElement, tickChuElement);
  v(neo, { x: s.x, y: s.y });
  getBuff(neo, 300, 32, s.khe);
  let flag = !!s.bat,
    flag2 = !!s.tat,
    buildBat = () => {
      neo.classList.toggle("is-bat", flag);
      neo.classList.toggle("is-tat", flag2);
      neo.setAttribute("aria-checked", flag ? "true" : "false");
    };
  neo.dataset.vlTap = "1";
  neo.addEventListener("click", () => {
    if (!flag2) {
      flag = !flag;
      buildBat();
      if (s.onDoi) {
        s.onDoi(flag);
      }
    }
  });
  buildBat();
  if (s.vao) {
    s.vao.append(neo);
  }
  return {
    el: neo,
    get bat() {
      return flag;
    },
    datBat(E) {
      flag = !!E;
      buildBat();
    },
    datTat(disabled) {
      flag2 = !!disabled;
      buildBat();
    },
    datChu(textContent) {
      tickChuElement.textContent = textContent;
    },
  };
}
function getMoneyBox(s) {
  let u = v(h("div", "mk-dien" + (s.giua ? " is-giua" : "")), {
      x: s.x,
      y: s.y,
      w: s.w,
      h: s.h || 39,
    }),
    w = h("span", "", s.chu != null ? String(s.chu) : "");
  u.append(w);
  if (s.mau) {
    u.style.color = s.mau;
  }
  if (s.vao) {
    s.vao.append(u);
  }
  return { el: u, datChu: (x) => (w.textContent = String(x)) };
}
function buildDien(s) {
  let dienElement = v(h("div", "mk-dien"), { x: s.x, y: s.y, w: s.w, h: s.h || 46 }),
    tienHinhElement = h("span", "mk-tien-hinh");
  if (s.hinh) {
    tienHinhElement.style.backgroundImage = 'url("' + s.hinh + "\x22)";
  } else {
    tienHinhElement.style.display = "none";
  }
  let x = h("span", "", s.so != null ? getTextContent(s.so) : "");
  dienElement.append(tienHinhElement, x);
  if (s.vao) {
    s.vao.append(dienElement);
  }
  return {
    el: dienElement,
    datSo: (y) => (x.textContent = getTextContent(y)),
    datHinh: (y) => {
      tienHinhElement.style.display = y ? "" : "none";
      tienHinhElement.style.backgroundImage = y ? 'url("' + y + "\x22)" : "";
    },
  };
}
function getTextContent(total) {
  return typeof total != "number" || !Number.isFinite(total)
    ? String(total)
    : Math.trunc(total)
        .toString()
        .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}
function getInput(s) {
  let neo = v(h("label", "mk-dien"), { x: s.x, y: s.y, w: s.w, h: s.h || 46 }),
    input = h("input");
  input.type = "text";
  input.autocomplete = "off";
  input.spellcheck = false;
  if (s.goiY) {
    input.placeholder = s.goiY;
  }
  if (s.toiDa) {
    input.maxLength = s.toiDa;
  }
  input.value = s.giaTri || "";
  input.addEventListener("input", () => s.onDoi && s.onDoi(input.value));
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      input.blur();
      if (s.onXong) {
        s.onXong(input.value);
      }
    }
  });
  neo.append(input);
  getBuff(neo, s.w, s.h || 46, s.khe);
  if (s.vao) {
    s.vao.append(neo);
  }
  return {
    el: neo,
    input: input,
    get giaTri() {
      return input.value;
    },
    datGiaTri: (x) => (input.value = x),
  };
}
function getLuckSo(w) {
  let max = w.min != null ? w.min : 1,
    buoc = w.buoc || 1,
    max2 = w.max,
    w2 = w.w || 120,
    x = w.khe != null ? w.khe : 5,
    O = q(w.giaTri != null ? w.giaTri : max, max, max2),
    disabled = false,
    absElement = v(h("div", "mk-abs"), { x: w.x, y: w.y, w: 45 + x + w2 + x + 45, h: 39 }),
    khe = w.kheY != null ? { y: w.kheY } : undefined,
    nut = buildNut({ kieu: "tru", x: 0, y: 0, nhan: "Giảm", khe: khe }),
    nut2 = buildNut({ kieu: "cong", x: 45 + x + w2 + x, y: 0, nhan: "Tăng", khe: khe }),
    neo = v(h("label", "mk-dien is-giua"), { x: 45 + x, y: 0, w: w2, h: 39 });
  getBuff(neo, w2, 39, { x: x, y: w.kheY });
  let a5 = h("input");
  a5.type = "text";
  a5.inputMode = "numeric";
  a5.autocomplete = "off";
  neo.append(a5);
  absElement.append(nut, neo, nut2);
  let a6 = (a8, a9) => {
      let aa = disabled && a9 ? O : q(a8, max, max2),
        ab = aa !== O;
      O = aa;
      a5.value = String(aa);
      nut2.disabled = disabled || aa >= max2;
      nut.disabled = disabled || aa <= max;
      a5.disabled = disabled;
      if (ab && a9 && w.onDoi) {
        w.onDoi(aa);
      }
    },
    a7 = (nut, a9) => {
      let timer = 0,
        timer2 = 0,
        ac = () => {
          clearTimeout(timer);
          clearInterval(timer2);
        };
      nut.addEventListener("pointerdown", () => {
        ac();
        timer = setTimeout(() => {
          timer2 = setInterval(() => a6(O + a9 * buoc, true), 80);
        }, 450);
      });
      for (let ad of ["pointerup", "pointercancel", "pointerleave"]) {
        nut.addEventListener(ad, ac);
      }
      nut.addEventListener("click", () => a6(O + a9 * buoc, true));
    };
  a7(nut2, 1);
  a7(nut, -1);
  a5.addEventListener("change", () => a6(a5.value, true));
  a5.addEventListener("blur", () => a6(a5.value, true));
  a5.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      a5.blur();
    }
  });
  a6(O, false);
  if (w.vao) {
    w.vao.append(absElement);
  }
  return {
    el: absElement,
    get giaTri() {
      return O;
    },
    datGiaTri: (a8) => a6(a8, false),
    datMax(total) {
      max2 = total;
      a6(O, false);
    },
    datTat(disabled2) {
      disabled = !!disabled2;
      a6(O, false);
    },
  };
}
function lt(neo) {
  if (!neo) {
    return { x: 640, y: 360, w: 0, h: 0 };
  }
  if (typeof neo.getBoundingClientRect == "function") {
    let rect = neo.getBoundingClientRect(),
      w = H(),
      x = Z(w, rect.left, rect.top);
    return { x: x.x, y: x.y, w: rect.width / w.k, h: rect.height / w.k };
  }
  return neo;
}
function buildChe(frame, u) {
  let cheElement = h("div", "mk-che");
  cheElement.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    u();
  });
  frame.append(cheElement);
  return cheElement;
}
function buildLopChuGiai(w = {}) {
  let frame = buildFrame({ ten: "mk-lop-chu-giai", z: 58 });
  frame.dataset.stack = "none";
  let w2 = w.w || 327,
    hop = v(h("div", "mk-hop-toi mk-chu-giai"), { w: w2 }),
    noiDung = h("div");
  hop.append(noiDung);
  for (let Y of w.dong || []) {
    if (Y.kieu === "ke") {
      noiDung.append(h("div", "mk-chu-giai-ke"));
      continue;
    }
    let a0 = h("div", Y.kieu === "mo-ta" ? "mk-chu-giai-mo-ta" : "mk-chu-giai-dong", Y.chu || "");
    if (Y.mau) {
      a0.style.color = Y.mau;
    }
    if (Y.phai != null) {
      a0.style.display = "flex";
      a0.style.justifyContent = "space-between";
      let a1 = h("span", "", Y.phai);
      a1.style.cssText =
        "font-family:var(--mk-font-so);font-size:16px;font-weight:600;color:" +
        (Y.mauPhai || "var(--mk-trang)");
      a0.append(a1);
    }
    noiDung.append(a0);
  }
  let huyChoCua = getHuyChoCua(k(), () => record.an()),
    record = {
      el: frame,
      hop: hop,
      noiDung: noiDung,
      datCho() {
        let a2 = H(),
          numbers = _(lt(w.neo), { w: w2, h: hop.offsetHeight || 200 }, { ex: a2.ex, ey: a2.ey });
        v(hop, numbers);
      },
      an() {
        huyChoCua();
        if (frame.isConnected) {
          frame.remove();
          document.removeEventListener("pointerdown", O, true);
          if (w.onAn) {
            w.onAn();
          }
        }
      },
    },
    O = () => record.an();
  if (w.xuyen) {
    frame.style.pointerEvents = "none";
    hop.style.pointerEvents = "none";
    document.addEventListener("pointerdown", O, true);
  } else {
    buildChe(frame, () => record.an());
  }
  frame.append(hop);
  record.datCho();
  return record;
}
export {
  J,
  VALUE_56,
  buildBang,
  buildChe,
  buildDien,
  buildFrame,
  buildLopChuGiai,
  buildMuc,
  buildNut,
  getInput,
  getLuckSo,
  getMoneyBox,
  getTextContent,
  getThe,
  getTick,
  getWin,
  getXem,
  lt,
  tt,
};
