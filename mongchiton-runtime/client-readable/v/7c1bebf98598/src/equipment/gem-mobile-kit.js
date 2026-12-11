import {
  F as buildNut,
  ba as getHead,
  p as e,
  q as i,
  z as buildFrame,
} from "../ui-kit/mobile-window.js";
import { d as o } from "./upgrade-progress.js";
import { a as iconPath } from "../ui-kit/item-icon-url.js";
import { d as s } from "../ui-kit/item-tooltip-bindings.js";
var LABELS = Object.freeze({
  cam: "#ffba2f",
  xanh: "#38ff26",
  vang: "#f4ed8a",
  ngoc: "#73eebb",
  do: "#ff3a3a",
});
function r(className, numbers, textContent, vao) {
  let H = i(e("div", className, textContent), numbers);
  if (vao) {
    vao.append(H);
  }
  return H;
}
function buildNhan(vao, textContent, x, y, w, h = 27) {
  return r("mdq-nhan", { x: x, y: y, w: w, h: h }, textContent, vao);
}
function buildDoan(vao, x, y, w, h, I = "") {
  return r("mdq-doan " + I, { x: x, y: y, w: w, h: h }, "", vao);
}
function D(doan, joined, A = {}) {
  doan.textContent = "";
  for (let G of o(joined)) {
    let H = e("span", "", A.bo ? G.text.replace(A.bo, "") : G.text),
      color = G.color && ((A.doiMau && A.doiMau[G.color]) || G.color);
    if (color) {
      H.style.color = color;
    }
    doan.append(H);
  }
  return doan;
}
function k(textContent) {
  return o(textContent)
    .map((item) => item.text)
    .join("");
}
function buildXam(t) {
  let head = getHead({ x: t.x, y: t.y, onBam: t.onBam, vao: t.vao });
  s(head.el, () => {
    let v = t.lay();
    return v.def
      ? {
          id: v.def.id,
          count: v.inst ? v.inst.count : 1,
          inst: v.inst && v.inst.stars ? v.inst : undefined,
        }
      : null;
  });
  return {
    el: head.el,
    ve() {
      let v = t.lay(),
        def = v.def,
        inst = v.inst;
      head.datDo(
        def
          ? {
              hinh: iconPath(def.icon),
              so: inst ? inst.count : 1,
              pc: inst && inst.quality >= 2 ? inst.quality : "",
              khoa: !!(inst && inst.bind),
              nhan: def.name,
            }
          : {},
      );
      head.el.classList.toggle("mdq-xam", !!(def && v.xam));
    },
  };
}
function buildGrey(t) {
  return { def: t.def, inst: t.inst, xam: t.root.classList.contains("eq-grey") };
}
function T(material, v, A = "render") {
  let G = material[A].bind(material);
  material[A] = (...H) => {
    let I = G(...H);
    v();
    return I;
  };
}
function buildAn(win, v) {
  let A = null,
    G = () => {
      if (!A) {
        A = v();
      }
      return A;
    };
  win.root.classList.add("mdq-an");
  win.root.style.display = "none";
  let H = win.open.bind(win);
  win.open = (...J) => {
    H(...J);
    let K = G();
    K.win.hien();
    K.ve();
  };
  let I = win.close.bind(win);
  win.close = (...J) => {
    I(...J);
    if (A) {
      A.win.an();
    }
  };
  return { win: () => A };
}
function buildCho(u) {
  let vao = buildFrame({ ten: "mdq-cho " + u.ten, an: true });
  vao.dataset.stack = "none";
  vao.append(e("div", "mdq-cho-bat"));
  if (u.tam) {
    let tamBox = u.tamBox;
    r(
      "mdq-cho-tam is-" + u.tam,
      { x: tamBox.x - 0.75, y: tamBox.y - 7.5, w: tamBox.w + 1.5, h: tamBox.h + 15 },
      "",
      vao,
    );
  }
  r("mdq-cho-vong", { x: u.vong.x, y: u.vong.y, w: 171.5, h: 171.5 }, "", vao);
  r("mdq-cho-khung", { x: u.hop.x, y: u.hop.y }, "", vao);
  let choChuElement = r("mdq-cho-chu", { x: u.hop.x, y: u.hop.y + 4, w: 350, h: 27 }, "", vao),
    choThanhElement = r("mdq-cho-thanh", { x: u.hop.x + 24, y: u.hop.y + 35.5 }, "", vao),
    choDayElement = e("div", "mdq-cho-day");
  choThanhElement.append(choDayElement);
  let nut = buildNut({
    kieu: "vang",
    chu: u.chuDung || "Dừng",
    x: 531,
    y: 637,
    w: 200,
    vao: vao,
    onBam: () => u.onDung && u.onDung(),
  });
  nut.classList.add("hidden");
  let J = null,
    documentElement = document.documentElement;
  return {
    el: vao,
    get mo() {
      return !vao.classList.contains("hidden");
    },
    hien(N, duration, P) {
      choChuElement.textContent = N || "";
      vao.classList.remove("hidden");
      nut.classList.toggle("hidden", !P);
      documentElement.classList.add("mdq-cho-on");
      if (J) {
        J.cancel();
      }
      J = null;
      if (duration > 0 && typeof choDayElement.animate == "function") {
        J = choDayElement.animate([{ width: "0px" }, { width: "300px" }], {
          duration: duration,
          easing: "linear",
          fill: "forwards",
        });
      } else {
        choDayElement.style.width = "0px";
      }
    },
    datDung(auto) {
      nut.classList.toggle("hidden", !auto);
    },
    an() {
      vao.classList.add("hidden");
      documentElement.classList.remove("mdq-cho-on");
      if (J) {
        J.cancel();
        J = null;
      }
    },
  };
}
function F(wait, cho, A, G) {
  let H = wait.show.bind(wait),
    I = wait.hide.bind(wait);
  wait.show = (J, K) => {
    H(J, K);
    if (A()) {
      cho.hien(J, K, G ? G() : false);
    }
  };
  wait.hide = () => {
    I();
    cho.an();
  };
}
export {
  LABELS as a,
  r as b,
  buildNhan as c,
  buildDoan as d,
  D as e,
  k as f,
  buildXam as g,
  buildGrey as h,
  T as i,
  buildAn as j,
  buildCho as k,
  F as l,
};
