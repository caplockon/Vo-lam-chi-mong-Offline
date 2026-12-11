import {
  A as getWin,
  F as buildNut,
  L as getLuckSo,
  R as buildHopHoi,
  p as l,
  q as m,
  t as buildAn,
  u as getBuff,
} from "../ui-kit/mobile-window.js";
import {
  a as LABELS,
  b as RUT_TPOINT,
  c as HUONG_DAN,
  d as NHAP_TPOINT_CAN_RUT,
  f as getTextContent,
  h as getTextContent2,
  i as z,
  k as A,
} from "./withdraw-tpoint.js";
import "./mall-packets.js";
import "../ui-kit/art-loader.js";
import "../ui-kit/alert-dialog.js";
import "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import { x as getSrc } from "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
var hinh = "/art/program526/skin/ui.tse/ui.ico.money.silver.png",
  VALUE_143 = 143;
function buildRut(J) {
  let { bus } = J;
  J.addStyle("css/m/hanh-ly.css");
  J.addStyle("css/m/nguyen-bao.css");
  let win = null,
    nhanTienElement = null,
    rutMinElement = null,
    rutSoElement = null,
    U = null,
    luckSo = null,
    W = () => J.game.withdraw;
  function buildRut() {
    win = getWin({
      tieuDe: RUT_TPOINT,
      x: 290,
      y: 115 + VALUE_143,
      w: 700,
      h: 251,
      tieuDeW: 300,
      ten: "mhl-rut",
    });
    win.them(m(l("div", "mnb-rut-nen"), { x: 310, y: 157 + VALUE_143, w: 660, h: 104 }));
    let a0 = (nhapTpointCanRut, className, x, a6, w, h = 27) => {
      let a9 = m(l("div", className, nhapTpointCanRut), { x: x, y: a6 + VALUE_143, w: w, h: h });
      win.them(a9);
      return a9;
    };
    nhanTienElement = a0("", "mhl-nhan-tien", 310, 172, 330);
    rutSoElement = m(l("div", "mnb-rut-so"), { x: 349, y: 213 + VALUE_143, w: 256, h: 30 });
    let xuElement = l("i", "mnb-xu");
    xuElement.style.backgroundImage = 'url("' + getSrc(hinh) + "\x22)";
    U = l("span", "", "");
    rutSoElement.append(xuElement, U);
    win.them(rutSoElement);
    rutMinElement = a0("", "mnb-rut-min", 315, 243, 320, 14);
    a0(NHAP_TPOINT_CAN_RUT, "mhl-nhan-tien", 670, 172, 270);
    luckSo = getLuckSo({
      x: 695,
      y: 203 + VALUE_143,
      w: 110,
      khe: 10,
      min: 0,
      max: 0,
      giaTri: 0,
      vao: win.el,
    });
    luckSo.el.classList.add("mnb-rut-nhap");
    let buff = m(l("button", "mnb-lm"), { x: 920, y: 203 + VALUE_143, w: 45, h: 39 });
    buff.type = "button";
    buff.setAttribute("aria-label", LABELS["取出金币5"]);
    getBuff(buff, 45, 39, { x: 5 });
    buildAn(buff);
    buff.addEventListener("click", () => W().refresh());
    win.them(buff);
    buildNut({
      kieu: "vang",
      chu: LABELS["确定"],
      x: 435,
      y: 281 + VALUE_143,
      w: 190,
      onBam: () => Z(),
      vao: win.el,
      khe: { x: 30 },
    }).classList.add("mnb-rut-dongy");
    buildNut({
      kieu: "to",
      chu: LABELS["取消"],
      x: 655,
      y: 281 + VALUE_143,
      w: 190,
      onBam: () => win.dong(),
      vao: win.el,
      khe: { x: 30 },
    });
    buildNut({
      kieu: "nho",
      chu: HUONG_DAN,
      x: 860,
      y: 286 + VALUE_143,
      w: 105,
      khe: { y: 11 },
      vao: win.el,
      onBam: () => W().guide && W().guide.replay(),
    });
    W().onChange((a3) => {
      if (win.mo) {
        if (a3 === "balance") {
          Y(true);
        } else {
          if (a3 === "reset") {
            win.dong();
          }
        }
      }
    });
  }
  function Y(a0) {
    let state = W().state;
    nhanTienElement.textContent = getTextContent2(state.tpoint);
    U.textContent = getTextContent(Math.floor(Math.max(0, state.tpoint)));
    rutMinElement.textContent = state.min > 0 ? z(state.min) : "";
    luckSo.datMax(Math.max(0, state.tpoint));
    if (a0) {
      luckSo.datGiaTri(0);
    }
  }
  function Z() {
    let a0 = W(),
      a1 = A(String(luckSo.giaTri), a0.state.tpoint, a0.state.min);
    if ("error" in a1) {
      buildHopHoi({ tieuDe: RUT_TPOINT, chu: a1.error, huy: null });
      return;
    }
    buildHopHoi({
      tieuDe: RUT_TPOINT,
      chu: a1.confirm,
      dongY: LABELS["确定"],
      huy: LABELS["取消"],
    }).then((result) => {
      if (result) {
        a0.withdraw(a1.amount);
      }
    });
  }
  bus.on("mall:m-rut", () => {
    let a0 = W();
    if (!(!a0 || !a0.state.available)) {
      if (!win) {
        buildRut();
      }
      Y(true);
      win.hien();
    }
  });
  bus.on("self:info", () => win && win.an());
}
export { buildRut as dung };
