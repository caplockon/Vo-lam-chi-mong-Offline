import { c as getCuon } from "../activities/activity-mobile-kit.js";
import {
  A as getWin,
  D as getXem,
  F as buildNut,
  M as buildLopChuGiai,
  O as i,
  ba as getHead,
  p as n,
  q as o,
  r as buildChu,
  s as r,
  t as buildAn,
  u as getBuff,
} from "../ui-kit/mobile-window.js";
import { a as u, e as LABELS2 } from "./kungfu-pill.js";
import "../activities/activity-readers.js";
import "../activities/activity-packets.js";
import "../rewards/welfare-art.js";
import "../ui-kit/item-tooltip-bindings.js";
import "../ui-kit/art-button.js";
import "../ui-kit/ui-scale.js";
import "../ui-kit/title-tooltip.js";
import "../ui-kit/tooltip-placement.js";
import "../ui-kit/art-loader.js";
import "../ui-kit/alert-dialog.js";
import "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import { x as getSrc } from "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
var src = getSrc("/res/data/ico_jpg/icon_"),
  LABELS = ["mvcd-cam", "mvcd-xanh", "mvcd-do"],
  VALUE_5 = 5,
  w = 25,
  a = -230;
function z(C) {
  return [...C.matchAll(/<font color='\$(\d)'>([^<]*)/g)].map((item) => ({
    mau: LABELS[Number(item[1])] || "",
    chu: u(item[2]),
  }));
}
function emitGiftMPill(C) {
  C.addStyle("css/m/vo-cong.css");
  C.addStyle("css/m/vo-cong-don.css");
  C.bus.emit("gift:m-pill", { panel: (D) => buildT(D) });
}
function buildT(K) {
  let list = [],
    item = null,
    flag = false,
    record = null,
    buildT = (vao, a5, a6, x, y, w, h) => {
      let ab = o(n("div", "mvc-t " + (a6 || ""), a5), { x: x, y: y, w: w, h: h });
      vao.append(ab);
      return ab;
    },
    Z = (item, neo, xuyen) =>
      buildLopChuGiai({
        neo: neo,
        dong: [{ chu: item.name, mau: "var(--mk-vang)" }],
        xuyen: xuyen,
      }),
    a0 = (head, item) => {
      head.el.querySelector(".mk-o-so").textContent = item ? String(item.level) : "";
    };
  function buildI() {
    let win = getWin({
        tieuDe: LABELS2["武功升级丹"],
        x: 420 + a,
        y: 160,
        w: 440,
        h: 445,
        ten: "mvcd",
        onDong: () => close(),
      }),
      vao = win.el;
    vao.append(o(n("div", "mvc-i mvc-i-tp-nen"), { x: 438 + a, y: 200.5, w: 404, h: 326 }));
    let a6 = z(LABELS2["WugongShengjiDanpanel#武功升级丹可以用来提"]),
      moTaElement = o(n("div", "mvcd-mo-ta"), { x: 455 + a, y: 207, w: 370, h: 63 });
    a6.slice(0, 2).forEach((item) => moTaElement.append(n("span", item.mau, item.chu)));
    let moTaElement2 = o(n("div", "mvcd-mo-ta mvcd-note"), { x: 450 + a, y: 413, w: 380, h: 102 });
    a6.slice(2).forEach((item) => moTaElement2.append(n("span", item.mau, item.chu)));
    vao.append(moTaElement, moTaElement2);
    buildT(
      vao,
      LABELS2["WugongShengjiDanpanel#请在本处选择一种武功"].replace(/<br>/g, "\x20"),
      "mvc-muc-chu mvc-giua mvcd-hoi",
      499 + a,
      276,
      282,
      27,
    );
    let tenElement = o(n("div", "mvc-ten"), { x: 489 + a, y: 314, w: 190, h: 27 }),
      ten = buildChu("", "the-chon");
    tenElement.append(ten);
    vao.append(tenElement);
    buildT(vao, LABELS2["当前层数"] + ":", "mvc-ngoc mvc-nhe", 499 + a, 342.5, 85, 27);
    let cap = buildT(vao, "", "mvc-vang mvc-nhe", 584 + a, 342.5, 95, 27),
      head = getHead({ x: 688 + a, y: 313, vao: vao });
    i(head.el, (xuyen) => (item ? Z(item, head.el, xuyen) : null));
    let moBtn = buildAn(
      getBuff(o(n("button", "mvc-tp-mo"), { x: 750 + a, y: 313, w: 22, h: 59 }), 22, 59, { x: 4 }),
    );
    moBtn.type = "button";
    moBtn.setAttribute("aria-label", "Chọn võ công");
    moBtn.addEventListener("click", () => {
      flag = !flag;
      buildMo();
    });
    vao.append(moBtn);
    let ok = buildNut({
      chu: LABELS2["确定"],
      kieu: "nho-vang",
      x: 495 + a,
      y: 545,
      w: 120,
      h: 40,
      vao: vao,
      onBam: () => {
        if (item) {
          K.use(item.id);
        }
        close();
      },
    });
    buildNut({
      chu: LABELS2["取消"],
      kieu: "nho",
      x: 665 + a,
      y: 545,
      w: 120,
      h: 40,
      vao: vao,
      onBam: () => close(),
    });
    let menu = n("div", "mvcd-menu hidden");
    vao.append(menu);
    record = { w: win, ten: ten, cap: cap, o: head, moBtn: moBtn, ok: ok, menu: menu };
  }
  function buildMo() {
    r(record.ten, item ? item.name : "");
    record.cap.textContent = item ? String(item.level) : "";
    record.o.datDo({
      hinh: item ? "" + src + (item.icon | 0) + ".jpg" : "",
      nhan: item ? item.name : "",
    });
    a0(record.o, item);
    record.ok.datTat(list.length === 0);
    record.moBtn.classList.toggle("is-mo", flag);
    record.menu.classList.toggle("hidden", !flag);
    record.menu.textContent = "";
    if (!flag) {
      return;
    }
    let a4 = Math.max(1, Math.ceil(list.length / 4)),
      VALUE_52 = Math.min(a4, VALUE_5),
      a6 = a4 > VALUE_52,
      h = 10 + 70 * VALUE_52,
      xem = getXem({ x: 779 + a, y: 303, w: a6 ? 290 + w : 290, h: h, kieu: "toi" });
    record.menu.append(xem.el || xem);
    let cuon = getCuon({
      x: 779 + a,
      y: 303,
      w: 290,
      h: h,
      thanh: { x: 290, y: 0, w: w, h: h },
      vao: record.menu,
    });
    cuon.noi.style.position = "relative";
    cuon.noi.style.height = 10 + 70 * a4 + "px";
    list.forEach((item2, index) => {
      let head = getHead({
        x: 10 + 70 * (index % 4),
        y: 10 + 70 * Math.floor(index / 4),
        hinh: "" + src + (item2.icon | 0) + ".jpg",
        chon: item === item2,
        nhan: item2.name,
        khe: 10,
        vao: cuon.noi,
        onBam: () => {
          item = item2;
          flag = false;
          buildMo();
        },
      });
      i(head.el, (xuyen) => Z(item2, head.el, xuyen));
      a0(head, item2);
    });
    requestAnimationFrame(() => cuon.capNhat());
  }
  function close() {
    flag = false;
    if (record) {
      record.w.an();
    }
  }
  return {
    open(a4) {
      if (!record) {
        buildI();
      }
      list = a4;
      item = a4.length > 0 ? a4[0] : null;
      flag = false;
      record.w.hien();
      buildMo();
    },
    close: close,
  };
}
export { emitGiftMPill as dung };
