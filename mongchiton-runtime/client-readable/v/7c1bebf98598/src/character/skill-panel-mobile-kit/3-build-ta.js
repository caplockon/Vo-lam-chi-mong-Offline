import "./2-build-pane.js";
import {
  M as buildLopChuGiai,
  p as t,
  q as u,
  r as buildChu,
  s as w,
} from "../../ui-kit/mobile-window.js";
import {
  C as ID_50000,
  a as LABELS2,
  u as tab,
  x as VALUE_13,
  y as id2,
  z as id3,
} from "../skill-tree.js";
import { x as getSrc4 } from "../../core/environment.js";
var src = getSrc4("/art/program526/skin/ui.tse/");
var src2 = getSrc4("/art/program526/skin/sceneRes.tse/");
var src3 = src + "ui.kungfu.ico.add.png";
var getSrc3 = (icon) => getSrc4("/res/data/ico_jpg/icon_" + (icon | 0) + ".jpg");
var mn = (a4) => String(a4).replace(/[\s:：]+$/, "");
var Z = (a4) => LABELS2["StudyCanvas#" + a4];
var bn = (a4) => LABELS2["UpgradeCanvas#" + a4];
var Mn = {
  dieuKien: "Điều kiện",
  nangCap: "Nâng cấp",
  phimTat: "Cài đặt phím tắt",
  combo: "Cài đặt combo",
  cgTieuDe: "Cảnh Giới Võ Học",
  cg: [
    "Giang Hồ Tiểu Tốt",
    "Cao Thủ Võ Lâm",
    "Hành Hiệp Giang Hồ",
    "Nhất Đại Tôn Sư",
    "Vấn Thiên Tôn Sư",
    "Anh Hùng Thiên Hạ",
    "Cửu Ngũ Chí Tôn",
  ],
  nhom: ["Hành vi", "Học tập", "Hợp Luyện"],
};
var NUMBERS6 = [154, 229.7, 305.3, 381, 456.7, 532.3, 608];
var pos = {
  1: [380, 154],
  2: [380, 323],
  3: [380, 492],
  4: [264, 211],
  5: [322, 270],
  6: [264, 380],
  7: [322, 439],
  8: [264, 549],
  9: [322, 608],
};
NUMBERS6.forEach((item, index) => {
  pos[10 + index] = [448, item];
});
var lines = [
  { o: 2, g: [403.5, 209, 3, 101, "v"], m: [395, 308] },
  { o: 3, g: [403.5, 378, 3, 101, "v"], m: [395, 477] },
  { o: 4, g: [289, 179, 86, 18, "tl"], m: [279, 196] },
  { o: 5, g: [319, 236, 28, 20, "tr"], m: [337, 255] },
  { o: 6, g: [289, 348, 86, 18, "tl"], m: [279, 365] },
  { o: 7, g: [319, 405, 28, 20, "tr"], m: [337, 424] },
  { o: 8, g: [289, 517, 86, 18, "tl"], m: [279, 534] },
  { o: 9, g: [319, 574, 28, 20, "tr"], m: [337, 593] },
];
[211.8, 287.4, 363.1, 438.8, 514.4, 590.1].forEach((item, index) =>
  lines.push({ o: 11 + index, m: [463, item] }),
);
var VALUE_5 = 5;
var w2 = 25;
var pos2 = {};
[154, 255, 355, 456, 556].forEach((item, index) => {
  pos2[1 + index] = [360, item];
});
[203.4, 305.4, 407.4, 509.4, 608].forEach((item, index) => {
  pos2[6 + index] = [280, item];
});
[204, 305, 407, 508].forEach((item, index) => {
  pos2[11 + index] = [440, item];
});
var lines2 = [];
[209, 309, 410, 510].forEach((item, index) =>
  lines2.push({ o: 2 + index, g: [383.5, item, 3, 32, "v"], m: [375, item + 31] }),
);
[188.4, 290.4, 392.4, 494.4, 593].forEach((item, index) =>
  lines2.push({ o: 6 + index, g: [303.5, item - 11.4, 52, 12, "tl"], m: [295, item] }),
);
lines2.push(
  { o: 12, g: [463.5, 259, 3, 32, "v"], m: [455, 290] },
  { o: 14, g: [463.5, 462, 3, 32, "v"], m: [455, 493] },
);
var NUMBERS7 = [254.5, 324.5, 394.5, 464.5];
var NUMBERS8 = [211, 271, 388, 480, 597];
var pos3 = {};
for (let index = 1; index <= 20; index++) {
  pos3[index] = [NUMBERS7[(index - 1) % 4], NUMBERS8[Math.floor((index - 1) / 4)]];
}
var lines3 = NUMBERS7.map((item, index) => ({
  o: 13 + index,
  g: [item + 23.5, 445, 3, 23, "v"],
  m: [item + 15.5, 466],
}));
var Oo = [
  [359, 165, 52],
  [359.5, 342, 51],
  [351, 551, 68],
];
var wn = [
  { id: VALUE_13, chu: LABELS2["门派绝学"], nen: "nen-phai", pos: pos, lines: lines },
  { id: id2, chu: LABELS2["江湖绝学"], nen: "nen-gh", pos: pos2, lines: lines2 },
  { id: id3, chu: LABELS2["其他绝学"], nen: "nen-khac", pos: pos3, lines: lines3 },
];
var VALUE_1 = 1;
var VALUE_2 = 2;
function zt(def) {
  return def.tab === tab || def.id === ID_50000;
}
function buildI2(vao, nen, x, y, w, h) {
  let aa = u(t("div", "mvc-i mvc-i-" + nen), { x: x, y: y, w: w, h: h });
  vao.append(aa);
  return aa;
}
function getTong(vao, cgTieuDe, a6, x, y, w, h) {
  let ab = u(t("div", "mvc-t " + (a6 || ""), cgTieuDe), { x: x, y: y, w: w, h: h });
  vao.append(ab);
  return ab;
}
function buildNhe(vao, a5, a6, x, y, w, h) {
  let tong = getTong(vao, "", "mvc-nhe " + a6, x, y, w, h),
    match = /^(.*?)(\d+)$/.exec(a5);
  tong.append(match ? match[1] : a5);
  if (match) {
    tong.append(t("span", "mvc-so", match[2]));
  }
  return tong;
}
function buildTen2(vao, x, y, w2) {
  let tenElement = u(t("div", "mvc-ten"), { x: x, y: y, w: w2, h: 27 }),
    firstChild = buildChu("", "the-chon");
  tenElement.append(firstChild);
  vao.append(tenElement);
  return (textContent) => w(firstChild, textContent);
}
function buildTa(neo, a5, xuyen) {
  let dong = [{ chu: a5.name, mau: "rgb(255, 186, 47)" }];
  for (let line of a5.lines) {
    if (line.rule) {
      dong.push(
        {
          chu: a5.desc.map((item) => item.text).join(""),
          kieu: "mo-ta",
          mau: a5.desc[0] ? a5.desc[0].color : undefined,
        },
        { kieu: "ke" },
      );
    } else {
      if (line.text && line.text.trim()) {
        dong.push({ chu: line.text, kieu: "mo-ta", mau: line.color });
      }
    }
  }
  return buildLopChuGiai({ neo: neo, w: 400, dong: dong, xuyen: xuyen });
}
export {
  Mn,
  Oo,
  VALUE_1,
  VALUE_2,
  VALUE_5,
  Z,
  bn,
  buildI2,
  buildNhe,
  buildTa,
  buildTen2,
  getSrc3,
  getTong,
  mn,
  src2,
  src3,
  w2,
  wn,
  zt,
};
