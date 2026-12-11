import {
  a as LABELS,
  c as LABELS2,
  d as buildThe,
  e as h,
  g as buildMat,
  h as buildChuThich,
} from "./channel-status.js";
import {
  A as getWin,
  B as getThe,
  C as buildBang,
  F as buildNut,
  G as getTick,
  S as buildLopLoiBao,
  ea as getArea,
  p as s,
  q as t,
  z as buildFrame,
} from "../ui-kit/mobile-window.js";
import "../ui-kit/art-loader.js";
import {
  a as v,
  c as w,
  d as x,
  e as y,
  g as IP_DUOC_VAO,
  h as C,
  i as D,
  j as E,
  n as LABELS3,
  o as H,
} from "./server-list.js";
import { d as K, e as getTextContent } from "./portal-login-panel.js";
import "../ui-kit/scrollbar.js";
import "../ui-kit/login-buttons.js";
import { N as M } from "./character-creation.js";
import "../character/avatar-head-url.js";
import "../ui-kit/alert-dialog.js";
import "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import { A as getHref, s as O } from "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
var maxLength = 64,
  maxLength2 = 128,
  Xt = "••••••••",
  VALUE_20 = 20;
function _t(cssMThanhTuuCss) {
  return new Promise((resolve) => {
    let link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = getHref(cssMThanhTuuCss);
    link.onload = link.onerror = () => resolve();
    document.head.appendChild(link);
  });
}
function buildWlNut(x, R, S, T) {
  let wlNutElement = s("button", "mk-wl-nut");
  wlNutElement.type = "button";
  t(wlNutElement, { x: x, y: R - 16, w: 300, h: 105 });
  let wlNutChuElement = s("span", "mk-wl-nut-chu", S);
  wlNutElement.append(wlNutChuElement);
  wlNutElement.addEventListener("pointerdown", () => wlNutElement.classList.add("is-an"));
  for (let W of ["pointerup", "pointercancel", "pointerleave"]) {
    wlNutElement.addEventListener(W, () => wlNutElement.classList.remove("is-an"));
  }
  wlNutElement.addEventListener("click", T);
  wlNutElement.datChu = (textContent) => (wlNutChuElement.textContent = textContent);
  return wlNutElement;
}
function Zt(P) {
  return Promise.all([_t("css/m/web-login.css"), _t("css/m/the-may.css")]).then(() => {
    if (!P.ui || P.ui.isConnected) {
      buildWlNen(P);
    }
  });
}
function buildWlNen() {
  let panels = null,
    wlNenElement = s("div", "mk-wl-nen");
  (document.querySelector(".wl-ui") || document.body).prepend(wlNenElement);
  let frame = buildFrame({ ten: "mk-wl-tuoi" }),
    wlTuoiAnhElement = t(s("img", "mk-wl-tuoi-anh"), { x: 20, y: 16, w: 230, h: 55 });
  wlTuoiAnhElement.src = M.age.set[0][0];
  wlTuoiAnhElement.alt = M.age.alt;
  frame.append(wlTuoiAnhElement);
  let frame2 = buildFrame({ ten: "mk-wl-logo" }),
    wlLogoAnhElement = t(s("img", "mk-wl-logo-anh"), { x: 510, y: 6, w: 260, h: 200 });
  wlLogoAnhElement.src = M.logo.set[1][0];
  wlLogoAnhElement.alt = M.logo.alt;
  frame2.append(wlLogoAnhElement);
  let frame3 = getWin({
      tieuDe: "Đăng nhập",
      dong: false,
      hoaVan: false,
      x: 410,
      y: 190,
      w: 460,
      h: 436,
      tieuDeW: 260,
      ten: "mk-wl-dn",
      an: true,
    }).el,
    wlLoiElement = t(s("div", "mk-wl-loi is-bao"), { x: 240, y: 640, w: 800, h: 30 }),
    wlFormElement = s("form", "mk-wl-form");
  wlFormElement.noValidate = true;
  wlFormElement.setAttribute("autocomplete", "on");
  let buildWlO = (y, type, name, autocomplete, maxLength, placeholder) => {
      let wlOElement = t(s("label", "mk-wl-o"), { x: 455, y: y, w: 370, h: 86 }),
        wlInputElement = s("input", "mk-wl-input");
      wlInputElement.type = type;
      wlInputElement.name = name;
      wlInputElement.autocomplete = autocomplete;
      wlInputElement.maxLength = maxLength;
      wlInputElement.spellcheck = false;
      wlInputElement.placeholder = placeholder;
      wlInputElement.setAttribute("aria-label", placeholder);
      wlInputElement.setAttribute("autocapitalize", "none");
      wlInputElement.setAttribute("autocorrect", "off");
      wlOElement.append(wlInputElement);
      wlFormElement.append(wlOElement);
      return wlInputElement;
    },
    wlO = buildWlO(258, "text", "username", "username", maxLength, "Tên tài khoản"),
    wlO2 = buildWlO(356, "password", "password", "current-password", maxLength2, "Mật khẩu"),
    wlLoiElement2 = t(s("div", "mk-wl-loi"), { x: 420, y: 506, w: 440, h: 28 });
  wlLoiElement2.setAttribute("role", "alert");
  let saved = null,
    ae = () =>
      !!saved &&
      saved.account.toLowerCase() === wlO.value.trim().toLowerCase() &&
      wlO2.value === "",
    af = () => {
      wlO2.placeholder =
        saved && saved.account.toLowerCase() === wlO.value.trim().toLowerCase() ? Xt : "Mật khẩu";
    };
  wlO.addEventListener("input", af);
  wlO2.addEventListener("input", af);
  let tick = getTick({
      chu: "Lưu mật khẩu",
      x: 455,
      y: 468,
      khe: { x: 20 },
      onDoi: (aN) => {
        panels.doiGhiNho(aN);
        if (!aN) {
          saved = null;
        }
        af();
      },
    }),
    nut = buildNut({
      chu: "Đăng ký",
      kieu: "nho",
      x: 695,
      y: 464,
      khe: { x: 20 },
      onBam: () => window.open(w, "_blank", "noopener,noreferrer"),
    }),
    wlNut = buildWlNut(490, 540, "Đăng nhập", () => wlFormElement.requestSubmit()),
    aj = s("button");
  aj.type = "submit";
  aj.hidden = true;
  wlFormElement.append(aj);
  wlFormElement.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (panels.state.busy) {
      return;
    }
    let text = wlO.value.trim(),
      aP = wlO2.value,
      aQ = ae();
    if (!text) {
      wlLoiElement2.textContent = LABELS3.noAccount;
      return;
    }
    if (!aP && !aQ) {
      wlLoiElement2.textContent = LABELS3.noPassword;
      return;
    }
    wlLoiElement2.textContent = "";
    panels.state.busy = true;
    wlNut.disabled = true;
    wlNut.datChu("Đang đăng nhập...");
    let aR = await panels.dangNhap(text, aP, tick.bat, aQ ? saved : null, () => {
      panels.state.busy = false;
      wlNut.disabled = false;
      wlNut.datChu("Đăng nhập");
    });
    if (!aR.ok) {
      if (aQ && aR.forget) {
        saved = null;
        af();
      }
      wlLoiElement2.textContent = aR.error || "Đăng nhập thất bại, vui lòng thử lại sau.";
      if (aR.httpStatus !== 429) {
        wlO2.value = "";
      }
    }
  });
  frame3.append(wlLoiElement, wlFormElement, wlLoiElement2, tick.el, nut, wlNut);
  let ak = false,
    timer = 0,
    am = () => document.activeElement === wlO || document.activeElement === wlO2,
    buildGo = () => {
      clearTimeout(timer);
      timer = setTimeout(
        () => {
          let aN = am() || ak;
          frame3.classList.toggle("is-go", aN);
          frame2.classList.toggle("is-go", aN);
        },
        am() ? 0 : 350,
      );
    };
  for (let aN of [wlO, wlO2]) {
    aN.addEventListener("focus", buildGo);
    aN.addEventListener("blur", buildGo);
  }
  frame3.addEventListener("pointerdown", () => (ak = true));
  for (let aO of ["pointerup", "pointercancel"]) {
    window.addEventListener(aO, () => {
      if (ak) {
        ak = false;
        buildGo();
      }
    });
  }
  let frame4 = buildFrame({ ten: "mk-wl-chan-khung", an: true }),
    wlChanElement = t(s("div", "mk-wl-chan", "GROWX - TEPAYLINK., JSC"), {
      x: 340,
      y: 687,
      w: 600,
      h: 27,
    }),
    wlBanElement = t(s("div", "mk-wl-ban"), { x: 40, y: 687, w: 300, h: 25 });
  frame4.append(wlChanElement, wlBanElement);
  let win = getWin({
    tieuDe: "Chọn máy chủ",
    x: 70,
    y: 66,
    w: 1140,
    h: 620,
    tieuDeW: 327,
    dong: false,
  });
  win.el.classList.add("mk-wl-mc");
  let vao = s("div", "mk-abs mk-wl-the mkm-the-trai");
  win.el.append(vao);
  buildBang({ x: 322, y: 128, w: 866, h: 452, vao: win.el });
  let area = getArea({
    x: 332,
    y: 140,
    w: 854,
    h: 428,
    dongCao: 100,
    khe: 8,
    kieu: "tron",
    ds: [],
    vao: win.el,
    caoDong: (item) => (item.cum ? aE + aF * 2 + aH(item.cum) * 100 + (aH(item.cum) - 1) * 8 : 100),
    veDong: (aP, aQ, aR) => {
      if (!aP.cum) {
        aP.cap.forEach((picked, index) => aR.append(buildWlOMay(picked, index * (w2 + 8), 0, w2)));
        return;
      }
      let aS = t(s("div", aP.cum.moi ? "mk-wl-cum mk-wl-cum-moi" : "mk-wl-cum"), {
          x: 0,
          y: 0,
          w: 825,
          h: aE + aF * 2 + aH(aP.cum) * 100 + (aH(aP.cum) - 1) * 8,
        }),
        wlCumDauElement = s("div", "mk-wl-cum-dau");
      wlCumDauElement.append(s("b", "", aP.cum.tieuDe), s("span", "", " · " + aP.cum.phu));
      aS.append(wlCumDauElement);
      aR.append(aS);
      aP.cum.may.forEach((picked, index) =>
        aR.append(
          buildWlOMay(
            picked,
            12 + (index % 3) * (w2 + 8),
            aE + aF + Math.floor(index / 3) * 108,
            w2,
          ),
        ),
      );
    },
  });
  area.el.classList.add("mk-wl-luoi");
  let trongDsElement = s("div", "mkm-trong-ds hidden", "Chưa có máy chủ nào mở.");
  t(trongDsElement, { x: 322, y: 300, w: 866, h: 40 });
  win.el.append(trongDsElement);
  win.el.append(buildChuThich({ x: 100, y: 606 }));
  let nut2 = buildNut({
      chu: "Làm mới",
      kieu: "nho",
      x: 1028,
      y: 602,
      w: 150,
      khe: { x: 18 },
      onBam: () => panels.lamMoi(),
    }),
    wlTkElement = t(s("div", "mk-wl-tk"), { x: 600, y: 604, w: 230, h: 35 }),
    wlTkTenElement = s("span", "mk-wl-tk-ten");
  wlTkElement.append(wlTkTenElement);
  let nut3 = buildNut({
    chu: "Đổi tài khoản",
    kieu: "nho",
    x: 846,
    y: 602,
    w: 170,
    khe: { x: 18 },
    onBam: () => panels.dangXuat(),
  });
  win.el.append(wlTkElement, nut3, nut2);
  let wlLoiElement3 = t(s("div", "mk-wl-loi is-bao"), { x: 760, y: 2, w: 300, h: 50 });
  wlLoiElement3.style.fontSize = "16px";
  wlLoiElement3.style.lineHeight = "22px";
  win.el.append(wlLoiElement3);
  let ten = "",
    the = null;
  function aD() {
    let state = panels.state,
      aQ = x(state.servers),
      list = [],
      aS = K(state.servers, state.last).filter(
        (picked) => picked.id === state.last || D(picked).length > 0,
      );
    if (aS.length > 0) {
      list.push({ ten: "Máy đã chơi", ds: aS, so: aS.length });
    }
    let aT = K(state.servers, state.last).filter((item) => item.recommended || item.new);
    if (aT.length > 0) {
      list.push({ ten: "Đề cử", ds: aT });
    }
    let map = new Map();
    for (let aV of aQ) {
      let aW = Math.max(0, Math.floor(((aV.no || 0) - 1) / VALUE_20));
      if (!map.has(aW)) {
        map.set(aW, []);
      }
      map.get(aW).push(aV);
    }
    for (let [first, second] of [...map].sort((left, right) => left[0] - right[0])) {
      list.push({
        ten: "S" + (first * VALUE_20 + 1) + " – S" + (first + 1) * VALUE_20,
        ds: second,
      });
    }
    return list;
  }
  let aE = 34,
    aF = 8,
    w2 = 261,
    aH = (cum) => Math.ceil(cum.may.length / 3);
  function buildWlOMay(picked, x, y = 0, w = w2) {
    let aT = C(picked),
      aU = D(picked),
      chon = !!panels.state.picked && picked.id === panels.state.picked.id,
      nhan = E(picked, panels.state.last).map((item) => ({
        chu: item.text,
        lop: LABELS2[item.kind] || "moi",
      })),
      cell = buildThe({
        x: x,
        y: y,
        w: w,
        h: 100,
        ten: getTextContent(picked),
        lop: LABELS[aT.kind] || "nhanh",
        tt: aT.text,
        nhan: nhan,
        chon: chon,
        tat: !aT.open,
      });
    cell.classList.add("mk-wl-o-may");
    cell.querySelector(".mkm-ten").classList.add("mk-wl-o-ten");
    let mats = [];
    if (aT.bypass) {
      mats.push(s("span", "mkm-chu-ip", IP_DUOC_VAO));
    }
    if (aT.kind === "closed") {
      mats.push(s("span", "mkm-gio", "Đang bảo trì"));
    } else {
      if (aT.soon) {
        mats.push(s("span", "mkm-gio", picked.note || "Máy chủ bản PC"));
      } else {
        if (aU.length > 0) {
          let aZ = aU[0];
          mats.push(
            buildMat(aZ.key),
            s(
              "span",
              "",
              aZ.name +
                " · Cấp " +
                aZ.level +
                " · " +
                aZ.party +
                (aU.length > 1 ? " (+" + (aU.length - 1) + ")" : ""),
            ),
          );
        } else {
          mats.push(s("span", "mkm-trong", picked.note || "Chưa có nhân vật"));
        }
      }
    }
    h(cell, ...mats);
    cell.addEventListener("click", () => {
      if (!aT.open && !aT.soon) {
        buildLopLoiBao(H(aT), { giu: true });
        return;
      }
      panels.chon(picked);
      if (!aT.soon) {
        panels.vao(picked, cell);
      }
      buildSo();
    });
    return cell;
  }
  let aJ = (frame, aQ) => frame.classList.toggle("hidden", !aQ);
  function buildSo() {
    let aP = aD(),
      index = aP.findIndex((item) => item.ten === ten),
      aR = index >= 0;
    if (index < 0) {
      let picked = panels.state.picked;
      index =
        aP[0] && aP[0].so
          ? 0
          : Math.max(
              0,
              aP.findIndex((item) => !!picked && item.ds.some((item) => item.id === picked.id)),
            );
    }
    vao.textContent = "";
    the = aP.length
      ? getThe({
          ds: aP.map((item) => item.ten),
          x: 92,
          y: 130,
          kieu: "trai",
          chon: index,
          vao: vao,
          onChon: (aT) => {
            ten = aP[aT].ten;
            aL(aP[aT].ds, false);
          },
        })
      : null;
    if (the) {
      the.nodes.forEach((node, index) => {
        node.style.width = "214px";
        if (aP[index].so) {
          node.append(s("span", "mkm-so", String(aP[index].so)));
        }
      });
    }
    ten = aP[index] ? aP[index].ten : "";
    aL(aP[index] ? aP[index].ds : [], aR);
    wlTkTenElement.textContent = panels.state.account;
    wlBanElement.textContent = O.version || "";
  }
  function aL(aP, aQ) {
    let list = [],
      list2 = [],
      aT = () => {
        for (let aW = 0; aW < list2.length; aW += 3) {
          list.push({ cap: list2.slice(aW, aW + 3) });
        }
        list2 = [];
      };
    for (let cum of y(aP, panels.state.servers)) {
      if (cum.gop || cum.moi) {
        aT();
        list.push({ cum: cum });
      } else {
        list2.push(...cum.may);
      }
    }
    aT();
    area.datDs(list, aQ);
    trongDsElement.classList.toggle("hidden", aP.length > 0);
    let picked = panels.state.picked,
      index = picked
        ? list.findIndex((item) =>
            (item.cum ? item.cum.may : item.cap).some((item) => item.id === picked.id),
          )
        : -1;
    if (index >= 0 && !aQ) {
      area.cuonToi(index);
    }
  }
  let lopLoiBao = null;
  v({
    bao(parentElement, aQ, aR) {
      if (lopLoiBao) {
        lopLoiBao.remove();
      }
      lopLoiBao = buildLopLoiBao(parentElement, {
        giu: true,
        ms: aR > 0 ? aR : 12000,
        mau: aQ === "error" ? "rgb(255, 58, 58)" : aQ === "ok" ? "rgb(56, 255, 38)" : undefined,
      });
    },
    noi(panels2) {
      panels = panels2;
    },
    hienDangNhap(error, textContent) {
      let aR = panels.ghiNho();
      saved = aR.saved;
      tick.datBat(aR.on);
      wlO.value = aR.account;
      wlO2.value = "";
      af();
      wlLoiElement2.textContent = error || "";
      wlLoiElement.textContent = textContent || "";
      win.el.classList.add("hidden");
      wlNenElement.classList.remove("is-ds");
      aJ(frame2, true);
      aJ(frame4, false);
      aJ(frame3, true);
    },
    hienMayChu(notice) {
      wlLoiElement3.textContent = notice || "";
      aJ(frame3, false);
      aJ(frame2, false);
      aJ(frame4, true);
      wlNenElement.classList.add("is-ds");
      if (win.el.classList.contains("hidden")) {
        ten = "";
        win.el.classList.remove("hidden");
      }
      buildSo();
    },
  });
}
export { Zt as dung };
