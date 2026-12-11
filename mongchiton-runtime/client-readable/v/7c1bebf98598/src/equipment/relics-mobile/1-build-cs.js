import {
  a as LABELS,
  b as e,
  c as buildNhan,
  d as buildDoan,
  e as h,
  j as buildAn,
  k as buildCho,
} from "../gem-mobile-kit.js";
import {
  A as getWin,
  B as getThe,
  F as buildNut,
  T as buildThanh,
  ba as getHead,
  ca as buildLuoi,
  p as s,
} from "../../ui-kit/mobile-window.js";
import "../amulet-readers.js";
import { f as t } from "../amulet-window.js";
import "../upgrade-progress.js";
import "../../items/item-descriptions.js";
import "../equipment-attributes.js";
import { a as iconPath } from "../../ui-kit/item-icon-url.js";
import "../../ui-kit/item-icon.js";
import "../../rewards/reward-text.js";
import "../../ui-kit/item-tooltip-bindings.js";
import "../../ui-kit/art-button.js";
import "../../ui-kit/ui-scale.js";
import "../../ui-kit/title-tooltip.js";
import "../../ui-kit/tooltip-placement.js";
import "../../ui-kit/art-loader.js";
import "../../ui-kit/alert-dialog.js";
import "../../ui-kit/window-placement.js";
import "../../ui-kit/art-cache.js";
import "../../core/browser-support.js";
import "../../core/event-bus.js";
import "../../core/environment.js";
import "../../core/resource-decryption.js";
import "../../core/export-namespace.js";
import { buildCho3 } from "./2-build-cs.js";
var NUMBERS = [1, 2, 3];
function buildNhom(w) {
  let nhomElement = s("div", "mdq-nhom");
  w.append(nhomElement);
  return nhomElement;
}
var buildBg = (vao, x, x2, y, w, h) => e("mxl-bg mxl-i-" + x, { x: x2, y: y, w: w, h: h }, "", vao);
var hn = (w) => String(w || "").replace(/<[^>]*$/, "");
var on = (w) =>
  String(w).replace(
    /^(\s*<textformat[^>]*>)?\s*<font[^>]*>[^<]*(?:<br>)?<\/font>\s*(?:<br>)?/,
    "$1",
  );
var getTextContent = (w) =>
  String(w)
    .replace(/<[^>]*>/g, "")
    .replace(/[\s:：]+$/, "")
    .trim();
function buildXam(items, x) {
  let y = null,
    onGiu = () => {
      if (y && y.def) {
        items.tooltip.show(y.def.id, y.tip || (() => null), 0, 0, { anchor: head.el });
      }
    },
    head = getHead({
      x: x.x,
      y: x.y,
      vao: x.vao,
      onGiu: onGiu,
      onBam: () => {
        if (y) {
          onGiu();
        } else {
          if (x.onTrong) {
            x.onTrong();
          }
        }
      },
    });
  return {
    el: head.el,
    dat(C) {
      y = C && C.def ? C : null;
      head.datDo(
        y
          ? {
              hinh: iconPath(y.def.icon),
              so: y.count > 1 ? y.count : "",
              nhan: y.def.name,
              chon: x.chon,
            }
          : { chon: x.chon },
      );
      head.el.classList.toggle("mdq-xam", !!(y && y.gray));
    },
    an(C) {
      head.el.classList.toggle("hidden", C);
    },
  };
}
function dn(w, x, y, A) {
  let B = w[x].bind(w);
  w[x] = (...C) => {
    if (y) {
      y(...C);
    }
    let D = B(...C);
    A();
    return D;
  };
}
function Hn(w) {
  w.addStyle("css/m/da-quy.css");
  w.addStyle("css/m/xa-loi.css");
  let x = false,
    y = (amulet) => {
      if (!(x || !amulet)) {
        x = true;
        amulet.chaoCho = [];
        buildCho2(w, amulet);
        Mn(w, amulet);
        buildCho3(w, amulet);
      }
    };
  y(w.game.amulet);
  w.bus.on("amulet:ready", y);
}
function pn(amulet, refineWin, cho) {
  let A = refineWin.setBusy.bind(refineWin);
  refineWin.setBusy = (B) => {
    A(B);
    refineWin.busyM = !!B;
    if (B) {
      cho.hien("", 0, false);
      Promise.resolve().then(() => {
        if (refineWin.busyM) {
          cho.hien(amulet.refine.barText || "", 0, false);
        }
      });
    } else {
      cho.an();
    }
  };
}
function kn(amulet, chaoCho) {
  let y = amulet.bar.show.bind(amulet.bar);
  amulet.bar.show = (A, B) => {
    y(A, B);
    for (let [first, second] of chaoCho) {
      if (first.busyM) {
        second.hien(A, B, false);
      }
    }
  };
}
function buildCho2(w, amulet) {
  let refineWin = amulet.refineWin;
  buildAn(refineWin.win, () => buildCs(w, amulet));
  let cho = buildCho({
    ten: "mxl-cho",
    tam: "xl",
    tamBox: { x: 14, y: 33, w: 630, h: 677 },
    vong: { x: 250, y: 288 },
    hop: { x: 465, y: 561 },
  });
  pn(amulet, refineWin, cho);
  amulet.chaoCho.push([refineWin, cho]);
}
function buildCs(w, amulet) {
  let refineWin = amulet.refineWin,
    F = amulet.t,
    items = w.game.items,
    win = getWin({
      tieuDe: refineWin.win.titleText.textContent,
      x: 14,
      y: 33,
      w: 630,
      h: 675,
      tieuDeW: 300,
      ten: "mxl-cs mxl-cuong-hoa",
      onDong: () => refineWin.win.close(),
    }),
    the = getThe({
      ds: NUMBERS.map((item) => refineWin.tabButtons.get(item).textContent),
      x: 66,
      y: 66,
      buoc: 175.5,
      kieu: "ngang",
      vao: win.el,
      onChon: (a4) => {
        the.datChon(Math.max(0, NUMBERS.indexOf(refineWin.kind)));
        refineWin.tabButtons.get(NUMBERS[a4]).click();
      },
    });
  the.nodes.forEach((node, index) => {
    node.style.width = "175px";
    node.style.left = 66 + index * 175.5 + "px";
  });
  let record = {},
    O = () => ({
      placed: false,
      faces: [],
      data: { cost: 0, ec: false, need: 0, en: false, rate: 0 },
    });
  NUMBERS.forEach((item) => {
    record[item] = O();
  });
  let record2 = {},
    buildSo = (vao, x, y, w) => e("mdq-so", { x: x, y: y, w: w, h: 30 }, "", vao),
    S = (doan, a5) => h(doan, t(hn(a5), ["#ffffff", "#ffffff", "#ffffff", "#ffffff"])),
    U = (doan, a5) => h(doan, t(hn(a5), [LABELS.cam, LABELS.cam, LABELS.cam, LABELS.cam])),
    W = (buocElement, a5) =>
      h(buocElement, t(hn(a5), [LABELS.vang, LABELS.vang, LABELS.vang, LABELS.vang]));
  function buildCong(kind) {
    let vao = buildNhom(win.el);
    buildBg(vao, "nen-12", 32, 112, 594, 513);
    if (kind === 1) {
      buildBg(vao, "cot", 44, 124, 94, 367);
      buildBg(vao, "o-cong", 59.5, 183.5, 63, 119.5);
      buildBg(vao, "mui-ten", 60, 324, 62, 54.5);
      buildBg(vao, "o-ket-qua", 59.5, 392.5, 63, 88.5);
    } else {
      buildNhan(vao, "Kết quả", 65.5, 454, 51);
    }
    let pillElement = e("mdq-pill", { x: 289, y: 131, w: 184, h: 27 }, "", vao);
    e("mdq-pill", { x: 314.5, y: 228, w: 133, h: 27 }, "Hướng dẫn", vao);
    let doan = buildDoan(vao, 158, 168, 446, 60, "is-trang mxl-j"),
      buocElement = e("mxl-buoc", { x: 158, y: 262, w: 446, h: 84 }, "", vao),
      doan2 = buildDoan(vao, 158, 366, 446, 125, "mxl-j");
    doan2.style.color = LABELS.cam;
    if (kind === 1) {
      pillElement.textContent = getTextContent(F("#护身符进阶合成"));
      S(doan, on(F("AmuletMakeCanvas#护身符进阶合成")));
      W(buocElement, on(F("AmuletMakeCanvas#进阶合成步骤说明")));
      U(doan2, F("AmuletMakeCanvas#若进阶失败只回收聚灵珠和铜币"));
    } else {
      pillElement.textContent = getTextContent(F("SheliziMakeCanvas#舍利子进阶合成："));
      S(doan, F("SheliziMakeCanvas#合成成功后您将获得更高级别舍利子"));
      W(buocElement, on(F("SheliziMakeCanvas#进阶合成步骤说明")));
      U(doan2, F("SheliziMakeCanvas#若进阶失败只回收聚灵珠和铜币不会"));
    }
    doan.classList.add("mxl-gioi");
    let aa = (aj) => record[kind].faces[aj],
      xam = buildXam(items, {
        x: 61,
        y: 185,
        vao: vao,
        onTrong: () => refineWin.canvasOf(kind).putBtn.click(),
      }),
      xam2 = buildXam(items, { x: 61, y: 394, vao: vao }),
      xam3 = buildXam(items, { x: 79, y: 534, vao: vao }),
      nhanElement = e("mdq-nhan", { x: 64, y: 506, w: 88, h: 27 }, "", vao);
    e("mdq-dong", { x: 180, y: 507.5, w: 124, h: 27 }, "Tiền Đồng cần", vao);
    let dongElement = e("mdq-dong", { x: 180, y: 542.5, w: 124, h: 27 }, "Tụ Linh Châu cần", vao);
    e("mdq-dong", { x: 180, y: 576, w: 124, h: 27 }, "Tỉ lệ thành công", vao);
    let ag = buildSo(vao, 304, 506, 290),
      ah = buildSo(vao, 304, 541, 290),
      thanh = buildThanh({ x: 304, y: 585.5, w: 290, h: 8, giaTri: 0, toiDa: 100, vao: vao });
    record2[kind] = {
      g: vao,
      ve() {
        let aj = record[kind],
          faces = aj.faces;
        xam.dat(faces[0]);
        let al = faces.length >= 3;
        xam2.an(!al);
        xam2.dat(al ? faces[1] : null);
        xam3.dat(faces.length >= 2 ? faces[faces.length - 1] : null);
        let def = amulet.defOf(9106);
        nhanElement.textContent = def ? def.name : "Tụ Linh Châu";
        dongElement.textContent = (def ? def.name : "Tụ Linh Châu") + " cần";
        ag.textContent = String(aj.data.cost);
        ag.classList.toggle("is-do", aj.placed && !aj.data.ec);
        ah.textContent = String(aj.data.need);
        ah.classList.toggle("is-do", aj.placed && !aj.data.en);
        thanh.datGiaTri(aj.data.rate, 100);
      },
    };
  }
  function buildTaiTao() {
    let kind = 3,
      vao = buildNhom(win.el);
    buildBg(vao, "nen-tai-tao", 32, 112, 594, 513);
    e("mdq-pill", { x: 314.5, y: 132, w: 133, h: 27 }, "Hướng dẫn", vao);
    let buocElement = e("mxl-buoc", { x: 158, y: 170, w: 446, h: 84 }, "", vao);
    W(buocElement, on(F("ResetGestCanvas#武功类型重置步骤说明")));
    let doan = buildDoan(vao, 158, 274, 446, 125, "mxl-j");
    doan.style.color = LABELS.cam;
    U(doan, F("ResetGestCanvas#重置成功后舍利子加成的武功层数不变"));
    let xam = buildXam(items, {
        x: 61,
        y: 185,
        vao: vao,
        onTrong: () => refineWin.canvasOf(kind).putBtn.click(),
      }),
      xam2 = buildXam(items, { x: 68, y: 488, vao: vao }),
      xam3 = buildXam(items, { x: 165, y: 488, vao: vao }),
      nhanElement = e("mdq-nhan", { x: 34, y: 460, w: 128, h: 27 }, "", vao),
      nhanElement2 = e("mdq-nhan", { x: 152, y: 460, w: 86, h: 27 }, "", vao);
    e("mdq-dong", { x: 258, y: 463.5, w: 124, h: 27 }, "Tiền Đồng cần", vao);
    let dongElement = e("mdq-dong", { x: 258, y: 498.5, w: 124, h: 27 }, "Đá Tinh Luyện cần", vao);
    e("mdq-dong", { x: 258, y: 532, w: 124, h: 27 }, "Tỉ lệ thành công", vao);
    let dongElement2 = e("mdq-dong", { x: 258, y: 570, w: 114, h: 27 }, "", vao),
      af = buildSo(vao, 382, 462, 222),
      ag = buildSo(vao, 382, 497, 222),
      thanh = buildThanh({ x: 382, y: 541.5, w: 222, h: 8, giaTri: 0, toiDa: 100, vao: vao }),
      soElement = e("mdq-so is-giua", { x: 428, y: 563, w: 121, h: 40 }, "1", vao);
    soElement.style.lineHeight = "40px";
    let nut = buildNut({
        kieu: "tru",
        x: 373,
        y: 564,
        vao: vao,
        nhan: "Bớt Đá May Mắn",
        khe: { x: 8 },
        onBam: () => am(-1),
      }),
      nut2 = buildNut({
        kieu: "cong",
        x: 559,
        y: 564,
        vao: vao,
        nhan: "Thêm Đá May Mắn",
        khe: { x: 8 },
        onBam: () => am(1),
      }),
      al = () => (refineWin.luckOn ? refineWin.luckValue() : 0);
    function am(ao) {
      let ap = al(),
        luckHave = Math.min(amulet.luckMax(), refineWin.luckHave);
      if (ao > 0) {
        if (refineWin.luckOn) {
          if (ap < luckHave) {
            refineWin.onLuckPick(ap + 1);
          }
        } else {
          refineWin.luckCheck.click();
        }
      } else {
        if (refineWin.luckOn) {
          if (ap <= 1) {
            refineWin.luckCheck.click();
          } else {
            refineWin.onLuckPick(ap - 1);
          }
        }
      }
    }
    record2[kind] = {
      g: vao,
      ve() {
        let ao = record[kind],
          faces = ao.faces;
        xam.dat(faces[0]);
        xam2.dat(faces[1]);
        xam3.dat(faces[2]);
        let def = amulet.defOf(1003),
          def2 = amulet.defOf(1011);
        nhanElement.textContent = def ? def.name : "Đá Tinh Luyện";
        nhanElement2.textContent = def2 ? def2.name : "Đá May Mắn";
        dongElement2.textContent = def2 ? def2.name : "Đá May Mắn";
        dongElement.textContent = def ? def.name + " cần" : "Đá Tinh Luyện cần";
        af.textContent = String(ao.data.cost);
        af.classList.toggle("is-do", ao.placed && !ao.data.ec);
        ag.textContent = String(ao.data.need);
        ag.classList.toggle("is-do", ao.placed && !ao.data.en);
        thanh.datGiaTri(ao.data.rate, 100);
        soElement.textContent = String(al());
        nut.datTat(al() <= 0);
        nut2.datTat(refineWin.luckOn && al() >= Math.min(amulet.luckMax(), refineWin.luckHave));
      },
    };
  }
  buildCong(1);
  buildCong(2);
  buildTaiTao();
  let nut = buildNut({
    kieu: "nho",
    chu: "Đặt vào",
    x: 54,
    y: 134,
    w: 74,
    h: 35,
    vao: win.el,
    onBam: () => refineWin.canvasOf(refineWin.kind || 1).putBtn.click(),
  });
  nut.classList.add("mxl-nut-dat");
  let nut2 = buildNut({
      kieu: "to",
      chu: "",
      x: 233,
      y: 633,
      w: 200,
      vao: win.el,
      onBam: () => refineWin.canvasOf(refineWin.kind || 1).startBtn.click(),
    }),
    a2 = () => {
      let kind = refineWin.kind || 1;
      the.datChon(Math.max(0, NUMBERS.indexOf(kind)));
      win.tieuDe(refineWin.win.titleText.textContent);
      NUMBERS.forEach((item) => record2[item].g.classList.toggle("hidden", item !== kind));
      record2[kind].ve();
      let canvas = refineWin.canvasOf(kind);
      nut.datChu(canvas.placed ? "Lấy ra" : "Đặt vào");
      nut2.datChu(canvas.startBtn.textContent);
    };
  for (let a4 of ["setFaces", "setData", "showTab", "setLuckChecked", "setLuckHave"]) {
    dn(
      refineWin,
      a4,
      a4 === "setFaces"
        ? (a5, placed, a7) => {
            record[a5].placed = placed;
            record[a5].faces = a7.map((item) => ({
              def: item.def,
              count: item.count,
              gray: item.gray,
              tip: item.tip,
            }));
          }
        : a4 === "setData"
          ? (a5, cost, a7, need, a9, rate) => {
              record[a5].data = { cost: cost, ec: a7, need: need, en: a9, rate: rate };
            }
          : null,
      () => {
        if (win.mo) {
          a2();
        }
      },
    );
  }
  let a3 = refineWin.resetTab.bind(refineWin);
  refineWin.resetTab = (a5) => {
    record[a5] = O();
    a3(a5);
    if (win.mo) {
      a2();
    }
  };
  return { win: win, ve: a2 };
}
function Mn(w, amulet) {
  let inlayWin = amulet.inlayWin;
  buildAn(inlayWin.win, () => buildCs2(w, amulet));
}
function buildCs2(w, amulet) {
  let inlayWin = amulet.inlayWin,
    E = amulet.t,
    items = w.game.items,
    win = getWin({
      tieuDe: inlayWin.win.titleText.textContent,
      x: 76,
      y: 87,
      w: 485,
      h: 570,
      tieuDeW: 270,
      ten: "mxl-cs mxl-kham",
      onDong: () => inlayWin.win.close(),
    });
  buildBg(win.el, "kham-nen", 75, 56, 487, 601);
  let record = { holder: null, max: 0, relics: [] },
    xam = buildXam(items, { x: 106, y: 136, vao: win.el }),
    dongElement = e("mdq-dong", { x: 176, y: 136, w: 330, h: 27 }, "", win.el),
    dongElement2 = e("mdq-dong", { x: 176, y: 163, w: 330, h: 27 }, "", win.el),
    buildDong = (y, a1, a2) => {
      let dongElement = e("mdq-dong", { x: 106, y: y, w: 425, h: 27 }, "", win.el),
        a4 = s("span", "", getTextContent(a1) + " : "),
        a5 = s("span", "", a2);
      a5.style.color = LABELS.vang;
      dongElement.append(a4, a5);
    };
  buildDong(226, E("#镶嵌"), E("#将背包中的舍利子拖入本窗口"));
  buildDong(253, E("#取出"), E("#鼠标点击本窗口中的舍利子即可"));
  let doan = buildDoan(win.el, 106, 401, 425, 54, "is-giua");
  doan.style.color = LABELS.xanh;
  doan.append(
    s("div", "", E("#舍利子镶嵌与取出不消耗任何费用")),
    s("div", "", E("#成功几率为100%，镶嵌后舍利子绑定")),
  );
  e("mdq-pill", { x: 263.5, y: 475, w: 110, h: 27 }, "Hiện có", win.el);
  let vao = s("div", "mdq-nhom");
  win.el.append(vao);
  let list = [],
    luoi = buildLuoi({
      x: 126,
      y: 513,
      cot: 6,
      hang: 2,
      co: 60,
      buocX: 65.3,
      buocY: 64.6,
      tong: 0,
      vao: win.el,
      layDo: (a0) => {
        let a1 = list[a0] ? amulet.defOf(list[a0].inst.id) : null;
        return a1
          ? {
              hinh: iconPath(a1.icon),
              so: list[a0].inst.count,
              pc: list[a0].inst.quality >= 2 ? list[a0].inst.quality : "",
              khoa: !!list[a0].inst.bind,
              nhan: a1.name,
            }
          : {};
      },
      onBam: (a0) => {
        if (list[a0]) {
          amulet.askInlay(list[a0].slot);
        }
      },
      onGiu: (a0) => {
        let a1 = list[a0],
          a2 = a1 ? amulet.defOf(a1.inst.id) : null;
        if (a2) {
          items.tooltip.show(a2.id, () => items.describe(a1.inst, "bag"), 0, 0, {
            anchor: luoi.cells[a0 % 12].el,
          });
        }
      },
    });
  function X() {
    let list2 = [];
    for (let [slot, inst] of items.store.slots) {
      let def = amulet.defOf(inst.id);
      if (def && def.kind === 23) {
        list2.push({ slot: slot, inst: inst });
      }
    }
    list2.sort((left, right) => left.slot - right.slot);
    list = list2;
    luoi.datTong(list2.length);
  }
  let buildXanh = () => {
    let a0 = record;
    xam.dat(a0.holder ? { def: a0.holder.def, tip: a0.holder.tip } : null);
    let map = t(E("SheliziEnchasePanel#镶嵌舍利子"), [a0.max])
        .replace(/<[^>]*>/g, "\x0a")
        .split("\x0a")
        .map((item) => item.trim())
        .filter(Boolean),
      textContent = map[0] || "",
      match = /^(.*?)([:：]?)\s*(\d+)\s*$/.exec(textContent);
    dongElement.textContent = "";
    if (match) {
      dongElement.append(s("span", "", match[1].trim() + " : "), s("span", "mxl-xanh", match[3]));
    } else {
      dongElement.textContent = textContent;
    }
    let textContent2 = map[1] || "",
      index = textContent2.indexOf("[");
    dongElement2.textContent = "";
    if (index >= 0) {
      dongElement2.append(
        s("span", "", textContent2.slice(0, index).trim() + " : "),
        s("span", "mxl-xanh", textContent2.slice(index)),
      );
    } else {
      dongElement2.textContent = textContent2;
    }
    vao.textContent = "";
    for (let index = 0; index < 6; index++) {
      let x = 126 + index * 65.3;
      if (index < a0.relics.length) {
        let relic = a0.relics[index],
          xam = buildXam(items, { x: x, y: 311, vao: vao });
        xam.dat({ def: relic.def, tip: relic.tip });
        xam.el.addEventListener("click", () => inlayWin.hooks.remove(index));
      } else {
        if (index < a0.max) {
          getHead({ x: x, y: 311, vao: vao });
        }
      }
    }
    X();
  };
  dn(
    inlayWin,
    "update",
    (holder, max, relics) => {
      record = { holder: holder, max: max, relics: relics };
    },
    () => {
      if (win.mo) {
        buildXanh();
      }
    },
  );
  items.onChange((a0) => {
    if (a0 === "bag" && win.mo) {
      X();
    }
  });
  return { win: win, ve: buildXanh };
}
export { Hn, buildBg, buildXam, dn, getTextContent, kn, pn };
