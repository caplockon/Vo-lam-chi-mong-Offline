import "./1-build-cs.js";
import { b as e, j as buildAn, k as buildCho } from "../gem-mobile-kit.js";
import { A as getWin, F as buildNut } from "../../ui-kit/mobile-window.js";
import { buildBg, buildXam, dn, getTextContent, kn, pn } from "./1-build-cs.js";
function buildCho3(w, amulet) {
  let thanLongWin = amulet.thanLongWin;
  buildAn(thanLongWin.win, () => buildCs3(w, amulet));
  let cho = buildCho({
    ten: "mxl-cho",
    tam: "",
    vong: { x: 244.75, y: 281.25 },
    hop: { x: 155.5, y: 561 },
  });
  pn(amulet, thanLongWin, cho);
  amulet.chaoCho.push([thanLongWin, cho]);
  kn(amulet, amulet.chaoCho);
}
function buildCs3(w, amulet) {
  let thanLongWin = amulet.thanLongWin,
    F = amulet.t,
    items = w.game.items,
    win = getWin({
      tieuDe: thanLongWin.win.titleText.textContent,
      x: 29,
      y: 83,
      w: 603,
      h: 568,
      tieuDeW: 377,
      ten: "mxl-cs mxl-than-long",
      onDong: () => thanLongWin.win.close(),
    });
  buildBg(win.el, "tl-bg1", 48, 123, 565, 160);
  buildBg(win.el, "tl-list", 49, 261, 563, 144);
  buildBg(win.el, "tl-bg2", 49, 415, 563, 158);
  let record = { target: null, holder: null, pearl: null },
    xam = buildXam(items, { x: 86, y: 159, vao: win.el }),
    O = String(F("ShenLongFuLianZiPanel#属性加成"))
      .replace(/<[^>]*>/g, "\x0a")
      .split(/[;\n]/)
      .map((item) => item.trim())
      .filter(Boolean)
      .map((item) => {
        let match = /^(.*?)\s*(\+\s*\d+.*)$/.exec(item);
        return match
          ? [match[1].charAt(0).toUpperCase() + match[1].slice(1), match[2].replace(/\+\s*/, "+")]
          : [item, ""];
      }),
    list = [
      { nx: 222, vx: 397 },
      { nx: 417, vx: 592 },
    ];
  O.slice(0, 6).forEach(([textContent, textContent2], index) => {
    let aa = list[index % 2],
      y = 137.5 + Math.floor(index / 2) * 36;
    e("mdq-dong", { x: aa.nx, y: y, w: 130, h: 27 }, textContent, win.el);
    let giaTriElement = e(
      "mdq-gia-tri",
      { x: aa.vx - 90, y: y, w: 90, h: 27 },
      textContent2,
      win.el,
    );
  });
  let map = String(F("ShenLongFuLianZiPanel#炼制所需材料"))
      .replace(/<br\s*\/?>/gi, "\x0a")
      .replace(/<[^>]*>/g, "")
      .split("\x0a")
      .map((item) => item.trim())
      .filter(Boolean),
    S = (a7) => {
      let match = /^(.*?)\s*\*\s*(.*)$/.exec(a7);
      return match
        ? [match[1], "x\x20" + match[2]]
        : (() => {
            let match = /^(.*?)[:：]\s*(.*)$/.exec(a7);
            return match ? [match[1], match[2]] : [a7, ""];
          })();
    },
    [first, second, third, fourth, fifth] = map;
  e(
    "mdq-dong",
    { x: 59, y: 265.5, w: 300, h: 27 },
    getTextContent(first || ""),
    win.el,
  ).textContent = first || "";
  let buildDong = (a7, x, y, x2, w, textAlign) => {
    if (!a7) {
      return;
    }
    let [textContent, textContent2] = S(a7);
    e("mdq-dong", { x: x, y: y, w: 150, h: 27 }, textContent, win.el);
    let giaTriElement = e("mdq-gia-tri", { x: x2, y: y, w: w, h: 27 }, textContent2, win.el);
    if (textAlign) {
      giaTriElement.style.textAlign = textAlign;
    }
  };
  buildDong(second, 59, 301.5, 215, 387);
  buildDong(third, 59, 337.5, 215, 105);
  buildDong(fourth, 341, 337.5, 427, 175);
  buildDong(fifth, 59, 373.5, 462.8, 139.3);
  let nut = buildNut({
    kieu: "nho-vang",
    chu: "",
    x: 133,
    y: 435,
    w: 128,
    h: 40,
    vao: win.el,
    onBam: () => thanLongWin.putBtn.click(),
  });
  nut.classList.add("mxl-nut-vang");
  let nut2 = buildNut({ kieu: "nho-vang", chu: "", x: 401, y: 435, w: 128, h: 40, vao: win.el });
  nut2.classList.add("mxl-nut-vang", "mxl-nut-nhan");
  nut2.tabIndex = -1;
  let xam2 = buildXam(items, {
      x: 167,
      y: 491,
      vao: win.el,
      chon: true,
      onTrong: () => thanLongWin.putBtn.click(),
    }),
    xam3 = buildXam(items, { x: 435, y: 491, vao: win.el });
  buildNut({
    kieu: "nho",
    chu: F("#开始炼制"),
    x: 266,
    y: 591,
    w: 130,
    h: 40,
    vao: win.el,
    onBam: () => thanLongWin.hooks.start(),
  });
  let buildTat = () => {
    win.tieuDe(thanLongWin.win.titleText.textContent);
    xam.dat(record.target);
    xam2.dat(record.holder);
    xam3.dat(record.pearl);
    xam3.el.classList.toggle("is-tat", !record.holder);
    nut.datChu(thanLongWin.putBtn.textContent);
    let def = amulet.defOf(9106);
    nut2.datChu(def ? def.name : "Tụ Linh Châu");
  };
  dn(
    thanLongWin,
    "update",
    (target, holder, pearl) => {
      record = { target: target, holder: holder, pearl: pearl };
    },
    () => {
      if (win.mo) {
        buildTat();
      }
    },
  );
  return { win: win, ve: buildTat };
}
export { buildCho3 };
