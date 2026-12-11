import "./044-page-view.js";
import { j as NUMBERS75 } from "../martial-arts/meridian-packets.js";
import {
  a as LABELS74,
  d as TOAN_BO,
  e as LABELS76,
  f as LABELS77,
  g as buildCWhite,
  h as buildCGreen,
  i as a0G,
  j as a0H,
  k as buildCBlue20,
  l as a0J,
  m as NANG_CAP,
  o as getTextContent4,
  u as LABELS80,
} from "../martial-arts/progress-labels.js";
import {
  c as getRoot2,
  d as a7q,
  e as buildText3,
  f as a7s,
  g as buildImg,
  h as getDragonImg,
  i as getWoundFrame,
  j as buildLine,
  k as getClaim2,
  l as buildIbtn,
  m as getBar2,
  o as getTextContent15,
  p as a7C,
} from "../ui-kit/drawer-controls.js";
import {
  a as LABELS114,
  b as VALUE_1510,
  c as afC,
  e as afD,
  f as buildLine3,
} from "../ui-kit/text-format.js";
import { a as aif } from "../ui-kit/title-tooltip.js";
import { s as LABELS122, t as getSrc7 } from "../ui-kit/art-cache.js";
import { x as getSrc8 } from "../core/environment.js";
import { BreakPanel, Impact, QihaiPanel } from "./046-impact.js";
var vb = { id: 1715, dx: -1.45, dy: -1.45, w: 13, h: 13 };
var y4 = [
  {
    symbol: "ui.attribute.venation.yangwei",
    base: 1722,
    names: [
      "Kim Môn",
      "Dương Giao",
      "Nao Du",
      "Thiên Liêu",
      "Kiên Tỉnh",
      "Đầu Duy",
      "Dương Bản",
      "Dương Bạch",
      "Dương Lâm",
      "Dương Mục",
      "Dương Chính",
      "Dương Thừa",
      "Dương Não",
      "Dương Phong",
      "Phong Phủ",
      "Á Môn",
      "Vân Môn",
      "Xích Trạch",
      "Khổng Tối",
      "Liệt Khuyết",
      "Kinh Cừ",
      "Thái Uyên",
      "Ngư Tế",
      "Thiếu Thương",
    ],
    points: [
      [103.05, 25.15],
      [98.95, 14.3],
      [92.2, 5.55],
      [79.45, 5.55],
      [71.95, 14.55],
      [67.95, 26.8],
      [77.95, 27.55],
      [87.2, 33.8],
      [92.95, 47.05],
      [94.2, 60.05],
      [94.95, 75.05],
      [91.2, 89.05],
      [88.95, 101.8],
      [89.95, 114.05],
      [88.2, 126.05],
      [85.7, 137.05],
      [85.45, 147.3],
      [86, 157.85],
      [90.5, 172.1],
      [94, 181.85],
      [93.25, 193.85],
      [91.25, 207.85],
      [90.5, 217.85],
      [90.5, 232.9],
    ],
  },
  {
    symbol: "ui.attribute.venation.yinwei",
    base: 1707,
    names: [
      "Phủ Xá",
      "Đại Hoành",
      "Âm Dương",
      "Phúc Ai",
      "Kỳ Môn",
      "Liêm Tuyền",
      "Cục Tuyền",
      "Thanh Linh",
      "Thiếu Hải",
      "Linh Đạo",
      "Thông Lý",
      "Âm Khích",
      "Thần Môn",
      "Thiếu Phủ",
      "Thiếu Xung",
      "Trúc Tân",
    ],
    points: [
      [95.8, 17.3],
      [95.85, 29.55],
      [90.1, 41.8],
      [89.85, 54.8],
      [90.85, 67.8],
      [89.1, 84.8],
      [89.85, 97.8],
      [90.1, 109.55],
      [84.6, 122.55],
      [80.85, 136.05],
      [80.05, 147.8],
      [80.05, 162.05],
      [81.1, 179.35],
      [81.1, 193.1],
      [80.05, 208.85],
      [80.3, 222.9],
    ],
  },
  {
    symbol: "ui.attribute.venation.yangqiao",
    base: 1725,
    names: [
      "Thân Mạch",
      "Bộc Sâm",
      "Phu Dương",
      "Cư Liêu",
      "Đại Nao",
      "Kiên Ngung",
      "Cự Cốt",
      "Địa Thương",
      "Cự Liêu",
      "Thừa Khắp",
      "Ngư Phong",
      "Toản Trúc",
      "Kiên Xung",
      "Khúc Sai",
      "Ngũ Xứ",
      "Thừa Quang",
      "Thiên Thông",
      "Lạc Khước",
      "Ngọc Chẩm",
      "Thiên Trụ",
      "Thừa Sơn",
      "Phi Dương",
      "Côn Luân",
    ],
    points: [
      [97.8, 9.8],
      [81.8, 5.55],
      [75.05, 15.55],
      [79.55, 26.3],
      [85.8, 35.55],
      [95.8, 41.8],
      [94.05, 51.8],
      [93.55, 62.8],
      [92.05, 77.8],
      [92.55, 88.8],
      [85.05, 97.8],
      [80.55, 112.8],
      [78.8, 122.55],
      [79.8, 133.8],
      [83.05, 144.8],
      [85.8, 154.55],
      [88.05, 165.8],
      [88.8, 176.55],
      [89.3, 188.3],
      [88.8, 198.8],
      [91.05, 218.8],
      [92.3, 233.55],
      [81.8, 227.8],
    ],
  },
  {
    symbol: "ui.attribute.venation.yinqiao",
    base: 1719,
    names: [
      "Nhiên Cốc",
      "Chiếu Hải",
      "Giao Tín",
      "Âm Cốc",
      "Hoành Cốc",
      "Âm Khí",
      "Nhũ Căn",
      "Bồn Khuyết",
      "Nhân Nghi",
      "Tinh Minh",
      "Bất Dung",
      "Lương Môn",
      "Hoành Tị",
      "Túc Tam",
      "Phong Long",
      "Giải Khê",
      "Xung Dương",
      "Thuộc Đoài",
    ],
    points: [
      [84.9, 9.5],
      [82.5, 19.9],
      [89.3, 28.1],
      [84.9, 39.3],
      [83.3, 54.9],
      [83.3, 65.7],
      [88.5, 76.1],
      [88.1, 95.7],
      [86.1, 106.1],
      [88.5, 116.9],
      [89.3, 128.1],
      [86.9, 138.9],
      [86.1, 150.9],
      [90.1, 167.3],
      [92.1, 184.9],
      [90.1, 196.5],
      [90.1, 215.3],
      [82.9, 228.1],
    ],
  },
  {
    symbol: "ui.attribute.venation.dai",
    base: 1734,
    names: [
      "Đới Huyệt",
      "Ngũ Xu",
      "Duy Đạo",
      "Thiên Xung",
      "Phù Bạch",
      "Đầu Khiếu",
      "Hoàn Cốt",
      "Đới Bản",
      "Đới Dương",
      "Đới Lâm",
      "Đới Mục",
      "Đới Chính",
      "Đới Thừa",
      "Đới Não",
      "Ngoại Khâu",
      "Quang Minh",
      "Dương Phụ",
      "Huyền Trung",
      "Khâu Hư",
    ],
    points: [
      [63.8, 58.3],
      [70.8, 48.8],
      [76.8, 40.3],
      [83.3, 31.3],
      [101.3, 30.8],
      [106.8, 39.3],
      [110.8, 53.8],
      [109.8, 66.3],
      [101.3, 78.3],
      [96.8, 99.3],
      [94.8, 109.3],
      [94.8, 130.8],
      [96.8, 143.8],
      [98.8, 157.3],
      [102.3, 170.3],
      [99.8, 183.8],
      [99.3, 201.3],
      [98.3, 214.3],
      [82.3, 228.8],
    ],
  },
  {
    symbol: "ui.attribute.venation.cong",
    base: 1737,
    names: [
      "Hội Âm",
      "Âm Giao",
      "Khí Xung",
      "Hoành Cốt",
      "Xung Đại",
      "Khí Huyệt",
      "Tứ Mãn",
      "Xung Chú",
      "Mang Du",
      "Thương Khúc",
      "Thạch Qua",
      "Âm Đô",
      "Thông Cốc",
      "U Môn",
      "Quan Môn",
      "Thái Ất",
      "Thiên Xu",
      "Đại Cự",
      "Quy Lai",
      "Hoạt Nhục",
      "Ngoại Lăng",
      "Thủy Đạo",
      "Thủy Đột",
      "Khí Xá",
    ],
    points: [
      [61.3, 9.3],
      [69.65, 17.1],
      [79.75, 20.5],
      [88.65, 30],
      [90.4, 40.05],
      [87, 54.6],
      [82.55, 64.1],
      [77.55, 73.6],
      [70.25, 87.05],
      [70.8, 97.65],
      [72.5, 109.95],
      [73.05, 127.25],
      [74.2, 140.7],
      [75.25, 156.3],
      [73.05, 166.95],
      [94.25, 216.7],
      [92.05, 204.4],
      [90.35, 193.2],
      [90.35, 173.65],
      [104.9, 218.95],
      [109.95, 210],
      [108.25, 197.1],
      [106.05, 184.25],
      [102.7, 163.6],
    ],
  },
  {
    symbol: "ui.attribute.venation.ren",
    base: 1728,
    names: [
      "Khúc Cốt",
      "Trung Cực",
      "Quan Nguyên",
      "Hạ Quản",
      "Trung Quản",
      "Thượng Quản",
      "Thiên Đột",
      "Nhâm Liêm",
      "Thừa Tương",
      "Đại Trung",
      "Thủy Tuyền",
      "Nhâm Đại",
      "Linh Hư",
      "Cơ Môn",
      "Thông Tuyền",
      "Thần Phong",
      "Địa Cơ",
      "Huyết Hải",
      "Phục Thông",
      "Bộ Lang",
      "Thần Tàng",
      "Du Phủ",
      "Phúc Lưu",
      "Âm Lăng",
    ],
    points: [
      [88.8, 5],
      [88.4, 15.15],
      [88.4, 25.25],
      [88, 35.3],
      [88, 45],
      [88.4, 54.3],
      [88.8, 65.25],
      [88, 75.35],
      [88.4, 85.45],
      [88.4, 95.15],
      [88.8, 105.25],
      [88.4, 114.95],
      [88.4, 125.45],
      [88, 135.2],
      [88.4, 145.25],
      [88, 155.4],
      [88.4, 165.05],
      [88.4, 175.2],
      [88.4, 184.85],
      [88, 195],
      [88.8, 205.55],
      [88.4, 215.25],
      [88.4, 225.75],
      [88, 235.85],
    ],
  },
  {
    symbol: "ui.attribute.venation.du",
    base: 1731,
    names: [
      "Trường Ca",
      "Yên Du",
      "Nhập Mệnh",
      "Huyền Xu",
      "Tích Trung",
      "Chí Trung",
      "Cân Thúc",
      "Quy Linh",
      "Thần Đạo",
      "Thân Trụ",
      "Đào Đạo",
      "Đại Chủy",
      "Liên Phong",
      "Não Hộ",
      "Cường Gián",
      "Hậu Đỉnh",
      "Bách Hội",
      "Thông Tín",
      "Thượng Ti",
      "Thần Đình",
      "Tố Tâm",
      "Thủy Câu",
      "Đoái Đoan",
      "Ngân Giao",
    ],
    points: [
      [88.1, 5.7],
      [88.1, 15.3],
      [88.1, 24.9],
      [88.5, 34.9],
      [88.1, 45.3],
      [88.1, 54.9],
      [88.1, 65.3],
      [88.1, 75.7],
      [88.1, 85.3],
      [88.1, 95.3],
      [88.1, 104.9],
      [88.5, 115.7],
      [88.1, 125.7],
      [88.1, 135.7],
      [88.1, 145.3],
      [88.1, 155.7],
      [87.7, 165.3],
      [87.7, 175.7],
      [88.1, 185.3],
      [88.1, 195.7],
      [88.1, 205.3],
      [88.1, 214.9],
      [88.1, 225.3],
      [88.1, 235.3],
    ],
  },
];
var x4 = [
  [52, 34],
  [58, 55],
  [106, 61],
  [153, 29],
  [205, 30],
  [216, 60],
  [269, 46],
  [318, 33],
];
var head = 18;
var x = -90;
var y2 = 382;
var w2 = 445;
var VALUE_49 = 4;
var MR_RED_ONLY = "mr-red-only";
function buildHidden() {
  if (typeof document > "u" || document.getElementById(MR_RED_ONLY)) {
    return;
  }
  let al1 = "http://www.w3.org/2000/svg",
    elementNS = document.createElementNS(al1, "svg");
  elementNS.setAttribute("width", "0");
  elementNS.setAttribute("height", "0");
  elementNS.setAttribute("aria-hidden", "true");
  elementNS.style.position = "absolute";
  let elementNS2 = document.createElementNS(al1, "filter");
  elementNS2.id = MR_RED_ONLY;
  elementNS2.setAttribute("color-interpolation-filters", "sRGB");
  let elementNS3 = document.createElementNS(al1, "feColorMatrix");
  elementNS3.setAttribute("type", "matrix");
  elementNS3.setAttribute("values", "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0");
  elementNS2.appendChild(elementNS3);
  elementNS.appendChild(elementNS2);
  document.body.appendChild(elementNS);
}
function T4(add, add2) {
  for (let index = 0; index < 7; index++) {
    add[index] += add2[index];
  }
}
var PageView3 = class {
  constructor(record) {
    this.cx = record;
    this.cfg = null;
    this.st = null;
    this.branch = 0;
    this.picked = null;
    this.root = getRoot2("div", "mr-page mr-ven hidden");
    this.buildOverview();
    this.buildDetail();
    this.buildMenu();
    this.buildWound();
    this.impact = new Impact(record);
    this.breakPanel = new BreakPanel(record);
    this.qihaiPanel = new QihaiPanel(record);
  }
  buildOverview() {
    let flag = !!this.cx.readOnly,
      root = (this.all = getRoot2("div", "mr-layer"));
    root.append(
      getWoundFrame("box", 0, 0, 403, 368),
      getWoundFrame("box_transparence", 90, 3, 310, 256),
      getWoundFrame("box", 2, 258, 398, 107),
      buildLine(97, 90, 300),
      buildLine(97, 185, 300),
    );
    this.titleImg = buildImg("ui.attribute.venation.jingmaijingdu", 188, 7);
    this.bar = getBar2("ui.char.attribute.venation.jindutiao", 281, 273, 4, 3);
    a7q(this.bar.root, 104, 24);
    this.total = buildText3(94, 38, "mr-c-white mr-lead-4 mr-ven-total", "", 300);
    this.total.style.height = (flag ? 60 : 55) - 2 + "px";
    this.potential = buildText3(94, 90, "mr-c-orange", "", 300);
    this.share = buildText3(94, flag ? 195 : 193, "mr-c-blue50 mr-lead-1", "", flag ? 300 : 310);
    let al3 = (this.dragon = a7q(getRoot2("div", "mr-layer"), 5, 260, 392, 102));
    this.dragonImg = getDragonImg(getSrc8("/res/ui/venation_long.png"), 0, 0);
    al3.appendChild(this.dragonImg);
    this.dragonPoints = x4.map(([arrowX, arrowY]) => {
      let img = buildImg("ui.char.attribute.venation.ico.point", arrowX, arrowY);
      al3.appendChild(img);
      return img;
    });
    this.markImg = buildImg("ui.attribute.venation.zhulongjindu", 325, 328);
    this.hutiProgress = buildText3(150, 296, "mr-c-red mr-lead-4 mr-pre", "", 392);
    this.hutiStats = buildText3(flag ? 32 : 10, 312, "mr-c-green mr-lead-4 mr-pre", "", 392);
    root.append(
      this.titleImg,
      this.bar.root,
      this.total,
      this.potential,
      this.share,
      al3,
      this.markImg,
      this.hutiProgress,
      this.hutiStats,
    );
    this.root.appendChild(root);
  }
  buildDetail() {
    let root = (this.detail = getRoot2("div", "mr-layer hidden"));
    root.appendChild(buildImg("ui.char.attribute.venation.point.ui", 0, 0));
    this.chart = a7q(getRoot2("div", "mr-ven-chart"), 91, 5, 308, 249);
    this.chartBase = a7q(getRoot2("img", "mr-img"), 0, 0);
    this.chartBase.alt = "";
    this.chartBase.draggable = false;
    this.chartDots = getRoot2("div", "mr-layer");
    this.chart.append(this.chartBase, this.chartDots);
    this.intro = buildText3(10, 265, "mr-c-white", "", 298);
    this.award = buildText3(10, 326, "", "", 390);
    let flag = !!this.cx.readOnly;
    this.nodeLabels = buildText3(flag ? 225 : 222, 262, "mr-c-white mr-lead-8", "", 80);
    a7s(this.nodeLabels, [[a0J, ""]]);
    this.nodeInfo = buildText3(294, flag ? 262 : 260, "mr-c-white mr-lead-6", "", 108);
    this.qihaiBtn = a7q(
      buildIbtn({ button: "ui.qihai.btn" }, LABELS80.title, () => this.openQihai()),
      285,
      8,
    );
    this.qihaiDone = a7q(
      buildIbtn({ button: "ui.qihai.btn.complete" }, LABELS80.title, () => this.openQihai()),
      285,
      8,
    );
    root.append(
      this.chart,
      this.intro,
      this.award,
      this.nodeLabels,
      this.nodeInfo,
      this.qihaiBtn,
      this.qihaiDone,
    );
    this.root.appendChild(root);
  }
  buildMenu() {
    this.menu = [];
    let al1 = (this.menuLabels = [TOAN_BO].concat(LABELS76));
    this.menuLabelsDragon = [
      "真龙总揽",
      "真龙·阳维",
      "真龙·阴维",
      "真龙·阳跷",
      "真龙·阴跷",
      "真龙·带脉",
      "真龙·冲脉",
      "真龙·任脉",
      "真龙·督脉",
    ].map((item) => LABELS74["Venation#" + item]);
    this.menuDragon = false;
    al1.forEach((item, index) => {
      let al4 = a7q(
        getClaim2("secondButton", item, () => this.select(index)),
        12,
        8 + 25 * index,
      );
      al4.classList.add("mr-ven-menu");
      this.menu.push(al4);
      this.root.appendChild(al4);
    });
    this.breakBtn = a7q(
      getClaim2("secondButton", NANG_CAP, () => this.breakPanel.open(this.cfg, this.st)),
      12,
      233,
    );
    this.breakBtn.classList.add("mr-ven-menu", "mr-ven-break");
    buildHidden();
    this.root.appendChild(this.breakBtn);
  }
  buildWound() {
    this.woundAt = 0;
    let al1 = (this.woundBox = a7q(getRoot2("div", "mr-ven-wound hidden"), x, y2, w2, 0));
    this.woundFrame = getWoundFrame("canvas1", 0, 0, w2, 0);
    this.woundUnder = getWoundFrame("backGroud", 0, 0, w2, 0);
    a7C(this.woundUnder, true);
    this.woundText = buildText3(7, 20, "mr-c-orange");
    this.woundCure = buildText3(10, 70, "mr-c-green", LABELS74["Venation#经脉重伤治疗"], 405);
    al1.append(this.woundUnder, this.woundFrame, this.woundText, this.woundCure);
    this.root.appendChild(al1);
  }
  renderWound() {
    let al1 = this.st,
      cfg = this.cfg,
      list = [];
    if (al1 && cfg && !this.cx.readOnly) {
      let al8 = Math.floor(performance.now() / 1000),
        al9 = Math.floor(this.woundAt / 1000);
      for (let ala of al1.damaged || []) {
        let alb =
          ala.branch >= 1 && ala.branch <= 8 ? cfg.branches[this.tier()][ala.branch - 1] : null;
        if (alb && alb.award) {
          list.push([alb.award.name, Math.max(0, ala.sec - (al8 - al9))]);
        }
      }
    }
    if (list.length === 0) {
      a7C(this.woundBox, true);
      return;
    }
    let joined = "<textformat leading=''>";
    for (let [first, second] of list) {
      joined +=
        afC(LABELS74["Venation#经脉重伤"], [
          LABELS114.RED,
          first,
          Math.floor(second / 60),
          second % 60,
        ]) + "<br>";
    }
    joined += "</textformat>";
    let al5 = afD(joined, LABELS114.ORANGE);
    buildLine3(this.woundText, al5, 0);
    a7C(this.woundBox, false);
    let al6 = al5.lines.length * VALUE_1510 + VALUE_49 + 30;
    this.woundCure.style.top = al6 + 2 + "px";
    let al7 = this.woundCure.offsetHeight + VALUE_49 + al6 + 15;
    this.woundBox.style.height = al7 + "px";
    this.woundFrame.style.height = al7 + "px";
    this.woundUnder.style.height = al7 + "px";
    this.placeWound();
  }
  placeWound() {
    let woundBox = this.woundBox;
    woundBox.style.top = y2 + "px";
    a7C(this.woundUnder, true);
    let al2 = this.cx.ui;
    if (!al2 || !woundBox.offsetHeight) {
      return;
    }
    let rect = woundBox.getBoundingClientRect(),
      al4 = rect.bottom - al2.getBoundingClientRect().bottom;
    if (al4 > 0) {
      let al5 = rect.height / woundBox.offsetHeight || 1;
      woundBox.style.top = Math.max(0, y2 - Math.ceil(al4 / al5)) + "px";
      a7C(this.woundUnder, false);
    }
  }
  setConfig(config) {
    this.cfg = config;
    this.renderWound();
    this.render();
  }
  setState(state) {
    this.st = state;
    this.woundAt = performance.now();
    this.renderWound();
    this.impact.setState(state);
    this.breakPanel.refresh(this.cfg, state);
    this.qihaiPanel.refresh(this.cfg, state);
    this.render();
  }
  onZhenqi() {
    this.impact.render();
    this.breakPanel.refresh(this.cfg, this.st);
    this.qihaiPanel.refresh(this.cfg, this.st);
  }
  onResult(al1) {
    if (al1.act === NUMBERS75.Activate) {
      this.impact.onResult(al1);
    } else {
      if (al1.act === NUMBERS75.Break) {
        this.breakPanel.onResult(al1);
      } else {
        if (al1.act === NUMBERS75.Qihai) {
          this.qihaiPanel.onResult(al1);
        }
      }
    }
  }
  closePanels() {
    this.impact.close();
    this.breakPanel.close();
    this.qihaiPanel.close();
  }
  select(branch) {
    this.branch = branch;
    this.picked = null;
    this.render();
  }
  tier() {
    return this.st && this.st.chanLong ? 1 : 0;
  }
  tierTotal(al1) {
    return this.cfg.branches[al1].reduce((total, al3) => total + al3.nodes.length, 0);
  }
  renderMenuLabels(menuDragon) {
    if (this.menuDragon === menuDragon) {
      return;
    }
    this.menuDragon = menuDragon;
    let menuLabelsDragon = menuDragon ? this.menuLabelsDragon : this.menuLabels;
    this.menu.forEach((item, index) => {
      item.textContent = menuLabelsDragon[index];
      item.style.left = (menuDragon ? 7 : 12) + "px";
      item.classList.toggle("mr-pre", menuDragon);
    });
  }
  renderHuti(al1) {
    let longChauAdd = al1.longChauAdd || [],
      hoThe = al1.hoThe || al1.longChauPct > 0 || longChauAdd.some((item) => item > 0);
    a7C(this.hutiProgress, !hoThe);
    a7C(this.hutiStats, !hoThe);
    if (!hoThe) {
      return;
    }
    a7s(this.hutiProgress, [[LABELS74["真龙护体激活进度："] + al1.longChauPct + "%"]]);
    let need = [
      [
        ["攻击：", "防御：", "血量：", "暴击：", "闪避："]
          .map((item, index) => LABELS74[item] + (longChauAdd[index] || 0))
          .join("\x20\x20") + "\x0a",
      ],
    ];
    if (al1.hoThe) {
      need.push(["     "], [LABELS74["真龙全通激活隐藏属性100%免疫弹指神通技能"], "mr-c-yellow"]);
    }
    a7s(this.hutiStats, need);
  }
  doneCount(index) {
    let al2 = this.cfg.branches[this.tier()][index],
      al3 = this.st.process[index] || 0;
    if (al3 === 0) {
      return 0;
    }
    if (al2.award && al3 === al2.award.id) {
      return al2.nodes.length;
    }
    let al4 = 0;
    for (let node of al2.nodes) {
      if (node.id <= al3) {
        al4++;
      }
    }
    return al4;
  }
  openQihai() {
    if (this.branch > 0 && !this.cx.readOnly) {
      this.qihaiPanel.open(this.cfg, this.st, this.branch);
    }
  }
  render() {
    let cfg = this.cfg,
      al2 = this.st;
    if (!cfg || !al2) {
      return;
    }
    let al3 = this.tier();
    this.renderMenuLabels(!!al2.chanLong);
    this.menu.forEach((item, index) => item.classList.toggle("is-down", index === this.branch));
    a7C(this.all, this.branch !== 0);
    a7C(this.detail, this.branch === 0);
    let al4 = 0,
      al5 = 0,
      list = [];
    for (let index = 0; index < 8; index++) {
      let al8 = this.doneCount(index),
        nodeCount = cfg.branches[al3][index].nodes.length;
      al4 += al8;
      al5 += nodeCount;
      list.push(nodeCount > 0 && al8 >= nodeCount);
    }
    a7C(this.breakBtn, al2.chanLong || al5 === 0 || al4 < al5 || !!this.cx.readOnly);
    if (this.branch === 0) {
      let chanLong = al2.chanLong;
      this.titleImg.src = getSrc7(
        LABELS122.UI,
        chanLong ? "ui.attribute.venation.zhenlongmaijindu" : "ui.attribute.venation.jingmaijingdu",
      );
      this.titleImg.style.left = (chanLong ? 218 : 188) + "px";
      let alb = chanLong ? this.tierTotal(0) : 0;
      this.bar.set(al4, al5, alb + al4 + "/" + (alb + al5));
      a7s(this.total, buildCGreen(al2.add));
      a7s(this.potential, chanLong ? a0H : a0G);
      this.potential.classList.toggle("mr-lead-6", chanLong);
      a7s(this.share, buildCBlue20(al2.share));
      this.dragonImg.src = al2.hoThe
        ? getSrc8("/res/ui/venation_long2.jpg")
        : getSrc8("/res/ui/venation_long.png");
      this.renderHuti(al2);
      let alc = chanLong
        ? "ui.char.attribute.venation.zhenlong.ico.point"
        : "ui.char.attribute.venation.ico.point";
      this.dragonPoints.forEach((dragonPoint, index) => {
        dragonPoint.src = getSrc7(LABELS122.UI, alc);
        a7C(dragonPoint, !list[index]);
      });
      this.markImg.src = getSrc7(
        LABELS122.UI,
        chanLong ? "ui.attribute.venation.zhenlongjindu" : "ui.attribute.venation.zhulongjindu",
      );
      return;
    }
    this.renderBranch(this.branch - 1, al3, list[this.branch - 1]);
  }
  renderBranch(index, al2, al3) {
    let cfg = this.cfg,
      al5 = this.st,
      al6 = cfg.branches[al2][index],
      al7 = y4[index],
      al8 = this.doneCount(index),
      src = getSrc7(LABELS122.UI, al7.base);
    if (this.chartBase.getAttribute("src") !== src) {
      this.chartBase.src = src;
    }
    this.chartDots.replaceChildren();
    let pointCount = Math.min(al7.points.length, al6.nodes.length);
    for (let index = 0; index < pointCount; index++) {
      let [first, second] = al7.points[index],
        node = al6.nodes[index];
      if (index < al8) {
        this.chartDots.appendChild(buildImg(vb.id, first + vb.dx, second + vb.dy));
      }
      let venNodeElement = a7q(
        getRoot2("button", "mr-ven-node"),
        first + 5 - head / 2,
        second + 5 - head / 2,
        head,
        head,
      );
      venNodeElement.type = "button";
      aif(venNodeElement, node.name);
      venNodeElement.setAttribute("aria-label", node.name);
      venNodeElement.addEventListener("click", () => {
        venNodeElement.blur();
        this.pick(node, index === al8);
      });
      this.chartDots.appendChild(venNodeElement);
    }
    a7s(this.intro, [[LABELS77[index], ""]]);
    a7s(this.award, buildCWhite(al6.award ? getTextContent4(al6.award.add) : "", al5.chanLong));
    let picked =
      this.picked && this.picked.branch === index + 1 && this.picked.tier === al2
        ? this.picked
        : al6.nodes[al8] || null;
    if (picked) {
      a7s(this.nodeInfo, [
        [
          picked.name +
            "\x0a" +
            getTextContent4(picked.add) +
            "\x0a" +
            getTextContent15(picked.zhenqi),
          "",
        ],
      ]);
    } else {
      this.nodeInfo.textContent = "";
    }
    a7C(this.nodeLabels, !picked);
    let alc = al5.qihai[index],
      ald = al5.chanLong && al5.qihaiOpen && al3 && !!alc;
    a7C(this.qihaiBtn, !(ald && !alc.done) || !!this.cx.readOnly);
    a7C(this.qihaiDone, !(ald && alc.done));
  }
  pick(picked, al2) {
    this.picked = picked;
    this.render();
    if (al2 && !this.cx.readOnly) {
      this.impact.open(this.cfg, this.st, picked);
    }
  }
  isManual(node) {
    return !!node && this.impact.manualNode === node;
  }
  impactNodeId() {
    return this.impact.node ? this.impact.node.id : 0;
  }
  reopenImpact(node) {
    if (!this.cfg || !this.st || this.cx.readOnly) {
      return;
    }
    let al2 = this.cfg.branches[this.tier()][Math.floor(node / 100) - 1],
      node2 = al2 && al2.nodes.find((node2) => node2.id === node);
    if (node2) {
      this.impact.open(this.cfg, this.st, node2);
    }
  }
};
export { PageView3, T4, x4 };
