import { d as f } from "./meridian-mobile-kit.js";
import {
  A as getWin,
  B as getThe,
  C as buildBang,
  E as buildMuc,
  F as buildNut,
  G as getTick,
  H as getMoneyBox,
  S as buildLopLoiBao,
  ba as getHead,
  p as t,
  q as u,
  r as buildChu,
} from "../ui-kit/mobile-window.js";
import { a as id } from "./seclusion-window.js";
import { i as NUMBERS, n as NUMBERS2, p as VALUE_43200 } from "./meridian-packets.js";
import { E as LABELS, a as LABELS2 } from "./progress-labels.js";
import "../settings/canvas-window.js";
import { o as getTextContent } from "../ui-kit/drawer-controls.js";
import "../ui-kit/text-format.js";
import { d as N } from "../ui-kit/item-tooltip-bindings.js";
import "../ui-kit/art-button.js";
import "../ui-kit/ui-scale.js";
import "../ui-kit/title-tooltip.js";
import "../ui-kit/tooltip-placement.js";
import "../ui-kit/art-loader.js";
import "../ui-kit/alert-dialog.js";
import { i as O } from "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
var A = (P) => String(P).replace(/[:\s]+$/, ""),
  buildT = (P, Q, x, y) => {
    let tElement = t("div", "mbq-t");
    tElement.append(buildChu(P, Q));
    return u(tElement, { x: x, y: y });
  },
  buildT2 = (P, Q, x, y, w, h) => u(t("div", "mbq-t mbq-giua " + Q, P), { x: x, y: y, w: w, h: h }),
  buildOVien = (x, y, w, h, T) => {
    let moneyBox = getMoneyBox({ x: x, y: y, w: w, h: h, giua: true, mau: "#ffba2f" });
    moneyBox.el.classList.add(T ? "mbq-o-vien" : "mbq-o-chu");
    return moneyBox;
  },
  m = (className, vao, R) => {
    let S = t("div", className, R);
    vao.append(S);
    return S;
  },
  buildXanh = (camElement, tip) => {
    let [first, second, third] = String(tip).split(/(\[?Bùa Bế Quan\]?)/);
    camElement.replaceChildren(first || "");
    if (second != null) {
      camElement.append(t("span", "mbq-xanh", second), third || "");
    }
  },
  et = {
    x1: [
      "Bạn muốn nhận kinh nghiệm?",
      "Nếu trong túi có 1 [Bùa Bế Quan], có thể nhận phần thưởng bế quan nhân đôi.",
    ],
    x2: [
      "Tiêu hao 1 Bùa Bế Quan nhận kinh nghiệm nhân đôi?",
      "Nếu trong túi có 1 [Bùa Bế Quan], có thể nhận kinh nghiệm nhân đôi.",
    ],
  };
function buildChinh(R) {
  let record = {};
  R.bus.emit("meridian:m-noi", record);
  let biguan = record.biguan;
  if (!biguan) {
    return;
  }
  let confirm = biguan.confirm;
  R.addStyle("css/m/bi-quan.css");
  let onBam = () => record.cx.buyItem(id),
    win = getWin({
      tieuDe: "Treo máy",
      x: 560,
      y: 26,
      w: 680,
      h: 688,
      tieuDeW: 385,
      ten: "mbq-chinh mbq-nua mk-full",
      onDong: () => biguan.close(),
    }),
    vao = m("mbq-noi", win.cs),
    the = getThe({
      ds: ["Bế quan", "Treo máy"],
      x: 0,
      y: 0,
      buoc: 190,
      vao: m("mbq-hang-the", vao),
      chon: 0,
      onChon: (az) => {
        the.datChon(0);
        if (az) {
          biguan.close();
          R.bus.emit("hud:button", { name: "afk-panel", handled: false });
        }
      },
    }),
    vao2 = m("mk-bang mbq-than", vao),
    buildSo2 = (vao, aA) => {
      let moneyBox = getMoneyBox({ w: 90, h: 50, giua: true, mau: "#ffba2f", vao: vao });
      moneyBox.el.classList.add("mbq-so2", ...(aA ? [aA] : []));
      return moneyBox;
    },
    vao3 = m("mbq-hang", vao2);
  m("mbq-t2 mbq-vang-nhat mbq-gian", vao3, A(LABELS.time));
  let so2 = buildSo2(vao3);
  m("mbq-t2", vao3, LABELS.hour);
  let so22 = buildSo2(vao3);
  m("mbq-t2", vao3, LABELS.minute);
  let t2Element = m("mbq-t2 mbq-cam mbq-dong-chu", vao2);
  m("mbq-t2 mbq-ngoc", vao2, A(LABELS.gain));
  let vao4 = m("mbq-hang", vao2);
  m("mbq-t2", vao4, A(LABELS.exp));
  let so23 = buildSo2(vao4, "mbq-gian");
  m("mbq-t2", vao4, LABELS.zhenqi);
  let so24 = buildSo2(vao4, "mbq-so-cq"),
    t2Element2 = m("mbq-t2 mbq-cam mbq-dong-chu", vao2);
  buildXanh(t2Element2, LABELS.tip);
  getTick({ chu: LABELS.autoOpen, bat: true, tat: true, vao: vao2 }).el.addEventListener(
    "click",
    () => buildLopLoiBao(LABELS.autoLocked, { giu: true }),
  );
  m("mbq-t2 mbq-xanh-la mbq-dong-chu", vao2, LABELS.autoNote.replace(/\.$/, ""));
  let vao5 = m("mbq-hang-nut", vao),
    nut = buildNut({
      chu: LABELS.claim,
      kieu: "to",
      w: 200,
      h: 80,
      vao: vao5,
      onBam: () => biguan.ask(false),
    }),
    nut2 = buildNut({
      chu: LABELS.claimDouble,
      kieu: "vang",
      w: 200,
      h: 80,
      vao: vao5,
      onBam: () => biguan.ask(true),
    });
  buildNut({ chu: LABELS.buy, kieu: "vang", w: 200, h: 80, vao: vao5, onBam: onBam });
  let panelSau = () => {
    let az = biguan.st;
    if (!biguan.visible || !az) {
      return;
    }
    so2.datChu(String(Math.floor(az.sec / 3600)));
    so22.datChu(String(Math.floor((az.sec % 3600) / 60)));
    so23.datChu(getTextContent(az.exp));
    so24.datChu(getTextContent(az.zhenqi));
    let aA = az.sec >= VALUE_43200;
    t2Element.textContent = (aA ? LABELS.full : LABELS.note).replace(/\n/g, "\x20");
    t2Element.classList.toggle("mbq-do", aA);
    nut.datTat(biguan.claim.disabled);
    nut2.datTat(biguan.claim2.disabled);
  };
  f(biguan, "render", panelSau);
  let win2 = getWin({
      tieuDe: LABELS2["AffirmancePanel#闭关设定与收益"],
      x: 415,
      y: 177,
      w: 450,
      h: 434,
      tieuDeW: 293,
      ten: "mbq-xn",
      onDong: () => confirm.close(),
    }),
    vao6 = win2.el;
  vao6.prepend(t("div", "mbq-mo"));
  let vangNhatElement = buildT2("", "mbq-vang-nhat mbq-vien-toi", 435.5, 211, 409, 27),
    camElement = buildT2("", "mbq-cam mbq-xuong", 435.5, 258, 409, 54),
    vachNgangElement = u(t("div", "mbq-vach-ngang"), { x: 435.5, y: 247.5, w: 409, h: 1 });
  buildBang({ x: 435.5, y: 322, w: 123, h: 184, vao: vao6 });
  let head = getHead({ x: 467, y: 376, vao: vao6 });
  N(head.el, () => ({ id: id }));
  buildNut({
    chu: LABELS2["AffirmancePanel#购买"],
    kieu: "nho",
    x: 446.5,
    y: 456,
    w: 100,
    h: 40,
    onBam: onBam,
    vao: vao6,
  });
  let muc = buildMuc({ chu: "", x: 568.5, y: 322, w: 276, vao: vao6 }),
    oVien = buildOVien(588.5, 386, 236, 27, true),
    oVien2 = buildOVien(588.5, 450, 236, 27, true),
    av = false,
    nut3 = buildNut({
      chu: "",
      kieu: "to",
      x: 430,
      y: 526,
      w: 200,
      h: 65,
      vao: vao6,
      khe: { x: 10 },
      onBam: () => {
        if (!av) {
          av = true;
          nut3.datTat(true);
          confirm.confirm();
        }
      },
    });
  buildNut({
    chu: LABELS2["AffirmancePanel#我再想想"],
    kieu: "to",
    x: 650,
    y: 526,
    w: 200,
    h: 65,
    vao: vao6,
    khe: { x: 10 },
    onBam: () => confirm.close(),
  });
  vao6.append(
    vangNhatElement,
    camElement,
    vachNgangElement,
    buildT2("Bùa Bế Quan", "mbq-cam", 456.5, 338, 80, 27),
    buildT(A(LABELS2["AffirmancePanel#人物经验值"]), "mbq-ngoc", 588.5, 354),
    buildT(LABELS2["AffirmancePanel#人物真气储量"], "mbq-ngoc", 588.5, 418),
    oVien.el,
    oVien2.el,
  );
  let panelSau2 = () => {
    if (!confirm.visible) {
      return;
    }
    let az = confirm.double ? et.x2 : et.x1;
    vangNhatElement.textContent = az[0];
    buildXanh(camElement, az[1]);
    muc.datChu(confirm.tip1.textContent);
    oVien.datChu(confirm.exp.textContent);
    oVien2.datChu(confirm.zhenqi.textContent);
    nut3.datChu(confirm.ok.textContent);
    let element = confirm.slot.root.querySelector("img");
    head.datDo({
      hinh: (element && element.getAttribute("src")) || "",
      tat: confirm.slot.root.classList.contains("mr-gray"),
    });
  };
  f(confirm, "show", () => {
    av = false;
    nut3.datTat(false);
  });
  f(confirm, "show", panelSau2);
  f(biguan, "onResult", (az) => {
    if (az && az.status === NUMBERS.OK) {
      confirm.show(az.act === NUMBERS2.ClaimDouble, 0, 0);
      av = true;
      nut3.datTat(true);
      setTimeout(() => {
        av = false;
        nut3.datTat(false);
      }, 800);
    }
  });
  f(confirm, "paintCharm", panelSau2);
  let buildAn = (win, win2, panelSau) => {
    let buildAn = () => {
      let visible = win.visible;
      win.root.classList.toggle("mbq-an", visible);
      if (visible && !win2.mo) {
        win2.hien();
      } else {
        if (!visible) {
          win2.an();
        }
      }
      panelSau();
    };
    new MutationObserver(buildAn).observe(win.root, {
      attributes: true,
      attributeFilter: ["class"],
    });
    let aD = win.open.bind(win);
    win.open = () => {
      aD();
      if (win2.mo) {
        O(win2.el);
      }
    };
    buildAn();
  };
  buildAn(biguan.win, win, panelSau);
  buildAn(confirm.win, win2, panelSau2);
}
export { buildChinh as dung };
