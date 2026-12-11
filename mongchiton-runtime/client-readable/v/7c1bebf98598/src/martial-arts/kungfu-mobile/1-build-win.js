import {
  A as getWin,
  B as getThe,
  C as buildBang,
  F as buildNut,
  G as getTick,
  ba as getHead,
  ea as getArea,
  p as n,
  q as o,
} from "../../ui-kit/mobile-window.js";
import { e as getSrc, w as LABELS2 } from "../kungfu-window.js";
import { a as LABELS3 } from "../../ui-kit/shared-labels.js";
import "../../ui-kit/item-tooltip-bindings.js";
import "../../ui-kit/art-button.js";
import "../../ui-kit/ui-scale.js";
import { a as B } from "../../ui-kit/title-tooltip.js";
import "../../ui-kit/tooltip-placement.js";
import "../../ui-kit/art-loader.js";
import "../../ui-kit/login-buttons.js";
import "../../ui-kit/alert-dialog.js";
import { i as C } from "../../ui-kit/window-placement.js";
import "../../ui-kit/art-cache.js";
import "../../core/browser-support.js";
import "../../core/event-bus.js";
import "../../core/environment.js";
import "../../core/resource-decryption.js";
import "../../core/export-namespace.js";
import { buildAnBang, buildLn } from "./2-build-ln.js";
function O(D, E, buildXong) {
  let G = D[E].bind(D);
  D[E] = (...I) => {
    let K = G(...I);
    buildXong(...I);
    return K;
  };
}
function buildI(vao, E, x, y, w, h) {
  let L = o(n("div", "mkf-i mkf-i-" + E), { x: x, y: y, w: w, h: h });
  vao.append(L);
  return L;
}
function buildT(vao, textContent, F, x, y, w, h) {
  let M = o(n("div", "mkf-t " + (F || ""), textContent), { x: x, y: y, w: w, h: h });
  vao.append(M);
  return M;
}
function buildSlab(vao, E, x, y, w, h) {
  return buildT(vao, "", "mkf-slab " + (E || ""), x, y, w, h);
}
function buildDong(D, E, F) {
  D.classList.add("mkf-dong");
  D.append(n("span", "mkf-dong-tich"), n("span", "mkf-dong-ten", E));
  D.dataset.so = String(F);
}
function ask(D, E) {
  let F = false,
    G = (N) => {
      if (!F) {
        F = true;
        win.huy();
        E(N);
      }
    },
    win = getWin({
      tieuDe: "",
      x: 318,
      y: 249,
      w: 598,
      h: 302,
      hoaVan: false,
      ten: "mkf-hoi",
      onDong: () => G(false),
    });
  win.el.dataset.stack = "modal";
  win.el.style.zIndex = "54";
  win.el.insertBefore(n("div", "mk-che"), win.el.firstChild);
  buildI(win.el, "hoi-nen", 314.25, 243.25, 605.5, 313.5);
  let [textContent, ...L] = D.filter((item) => item.trim() !== "");
  buildSlab(win.el, "mkf-do", 344, 288, 546, 25).textContent = textContent;
  let slab = buildSlab(win.el, "mkf-vang", 338, 323, 558, 125);
  slab.style.whiteSpace = "pre-line";
  slab.textContent = L.join("\x0a");
  win.them(buildNut({ kieu: "to", chu: "Xác Nhận", x: 412, y: 458, w: 200, onBam: () => G(true) }));
  win.them(buildNut({ kieu: "to", chu: "Hủy Bỏ", x: 622, y: 458, w: 200, onBam: () => G(false) }));
  win.hien();
}
var NUMBERS = [332, 485, 565, 645, 725];
var y = 577;
var Ht = [
  ["atk", "attack"],
  ["def", "defence"],
  ["mp", "mp"],
  ["hp", "hp"],
  ["pp", "sp"],
  ["crit", "crit"],
  ["dodge", "dodge"],
];
var Ot = (first) => LABELS2[first].replace(/:\s*\+$/, "");
function buildG(F, win, gl18, S = false) {
  let vao = o(n("div", "mkf-g"), { x: 0, y: 0, w: 0, h: 0 });
  win.el.append(vao);
  buildI(vao, "gl-nen", 300, 144.5, 862, 503);
  let kepElement = o(n("div", "mkf-kep"), { x: 311, y: 162, w: 208, h: 208 }),
    giuElement = o(n("div", "mkf-giu"), { x: 104 - 111.5, y: 104 - 109.5, w: 0, h: 0 });
  giuElement.append(gl18.movie.img);
  kepElement.append(giuElement);
  vao.append(kepElement);
  buildT(vao, LABELS2.propTitle.trim().replace(/:$/, ""), "mkf-ngoc mkf-giua", 648, 145, 148);
  let a1 = Ht.map((item, index) => {
    let x = index % 2 ? 729 : 549,
      y = 176.5 + 28 * (index >> 1);
    return [
      buildT(vao, "", "mkf-ngoc", x, y, 100, 27),
      buildT(vao, "", "mkf-vang mkf-giua mkf-so", x + 72, y + 2.5, 100, 22),
    ];
  });
  buildT(vao, LABELS2.skillTitle.trim().replace(/:$/, ""), "mkf-ngoc mkf-giua", 640, 264, 158);
  let a2 = [LABELS2.party, LABELS2.gangster, LABELS2.other].map((textContent, index) => {
    buildT(vao, textContent, "mkf-xanh mkf-gach", 549, 295.5 + 28 * index, 260);
    return buildT(vao, "", "mkf-vang mkf-phai", 689, 295.5 + 28 * index, 200, 27);
  });
  buildT(
    vao,
    gl18.root.querySelector(".kf-gl-name-title").textContent,
    "mkf-cam mkf-gach",
    312,
    390,
    300,
    25,
  );
  let slab = buildSlab(vao, "mkf-ngoc", 312, 415, 577, 100);
  slab.style.textAlign = "left";
  slab.textContent = gl18.root.querySelector(".kf-gl-intro").textContent;
  buildT(vao, "Tổ hợp kỹ năng", "mkf-vang", 312, 539, 150);
  let xanhElement = buildT(vao, LABELS2.special, "mkf-xanh mkf-gach", 464, 539, 140);
  xanhElement.style.setProperty("pointer-events", "auto", "important");
  B(xanhElement, gl18.root.querySelector(".kf-gl-combo-link").dataset.vlTitle);
  buildT(vao, "Đặt vào phím tắt, khi dùng + thêm uy lực", "mkf-cam", 612, 539, 290);
  let a5 = NUMBERS.slice(1).map((x) => {
      buildI(vao, "gl-o", x - 1.5, y - 1.5, 63, 63);
      return buildT(vao, "+", "mkf-cong", x, y + 15, 60, 32);
    }),
    element = gl18.root.querySelector(".kf-gl-slots");
  o(element, { x: 0, y: 0 });
  element.classList.add("mkf-gl-host");
  gl18.mixButtons.forEach((mixButton, index) => {
    o(mixButton.node, { x: NUMBERS[index + 1], y: y, w: 60, h: 60 });
    mixButton.node.dataset.vlTap = "1";
  });
  o(gl18.mainIcon, { x: NUMBERS[0] + 2, y: y + 2, w: 56, h: 56 });
  vao.append(element);
  let area = getArea({
      x: 920,
      y: 160,
      w: 235,
      h: 291,
      dongCao: 33,
      khe: 10,
      kieu: "tron",
      vao: vao,
      ds: Array.from({ length: 18 }, (ai, aj) => aj + 1),
      veDong: (ai, aj, ak) => buildDong(ak, "Thức " + ai, ai),
      onChon: (view) => {
        if (!gl18.api.readOnly) {
          gl18.follow = false;
          gl18.view = view;
          gl18.render();
        }
      },
    }),
    giuaElement = buildT(vao, "", "mkf-giua mkf-ten-thuc", 925, 465, 225, 80),
    nut = buildNut({
      kieu: "to",
      chu: gl18.learnBtn.textContent,
      x: 937.5,
      y: 561,
      khe: { y: 5 },
      vao: vao,
      onBam: () => gl18.learnBtn.click(),
    }),
    buildXong = () => {
      let row = gl18.rows.find((row) => row.show === gl18.view);
      if (!row) {
        return;
      }
      area.rows.forEach((row, index) => {
        row.classList.toggle("is-xong", index + 1 <= gl18.st.grade);
        row.classList.toggle("is-chon", index + 1 === gl18.view);
      });
      area.cuonToi(gl18.view - 1);
      let map = Ht.map(([first, second]) => [Ot(first), row[second]])
        .filter((item) => item[1])
        .slice(0, 6);
      a1.forEach(([first, second], index) => {
        first.textContent = map[index] ? map[index][0] : "";
        second.textContent = map[index] ? "+" + map[index][1] : "";
      });
      a2.forEach((item, index) => {
        item.textContent = "";
        let soElement = n("span", "mkf-so", "+" + row.skillGrade);
        item.append(soElement, n("span", "mkf-tang", "\x20" + LABELS2.layer));
        item.dataset.i = String(index);
      });
      giuaElement.textContent = gl18.level.textContent;
      nut.datChu(gl18.learnBtn.textContent);
      nut.datTat(gl18.learnBtn.disabled);
      nut.classList.toggle("hidden", gl18.learnBtn.classList.contains("hidden"));
      a5.forEach((item, index) =>
        item.classList.toggle("hidden", !(index < gl18.st.unlock && !gl18.st.mix[index])),
      );
    };
  O(gl18, "render", buildXong);
  if (S) {
    return {
      g: vao,
      ve: buildXong,
      datDs: () => area.datDs(Array.from({ length: 18 }, (ai, aj) => aj + 1)),
      dongChon: () => {},
    };
  }
  let win2 = getWin({
    tieuDe: "Chọn võ học",
    x: 239,
    y: 247,
    w: 651,
    h: 255,
    tieuDeW: 300,
    ten: "mkf-chon",
  });
  buildI(win2.el, "chon-nen", 256.5, 290, 615, 194.5);
  let dragFrom = -1,
    mixSkills = gl18.data.special.mixSkills,
    ae = Array.from({ length: 16 }, (ai, aj) => {
      let mixSkill = mixSkills[aj] || 0,
        head = getHead({
          x: 289 + 70 * (aj % 8),
          y: 322 + 70 * (aj >> 3),
          khe: 10,
          vao: win2.el,
          onBam: () => {
            if (mixSkill && dragFrom >= 0) {
              let dragFrom2 = dragFrom;
              win2.dong();
              gl18.placeMix(dragFrom2, mixSkill);
            }
          },
        }),
        cap = n("div", "mkf-chon-so mkf-inter");
      head.el.append(cap);
      if (mixSkill && gl18.api.skillTip) {
        gl18.api.skillTip(head.el, () => ({
          skill: { id: mixSkill, isLearn: af(mixSkill) ? 1 : 0 },
        }));
      }
      return { id: mixSkill, o: head, cap: cap };
    }),
    af = (id) => (F.game && F.game.skillBar ? F.game.skillBar.known(id) : null),
    ag = (dragFrom2) => {
      dragFrom = dragFrom2;
      for (let aj of ae) {
        let ak = aj.id ? af(aj.id) : null;
        aj.o.datDo({
          hinh: aj.id ? getSrc(gl18.skillInfo(aj.id).icon) : "",
          tat: !!aj.id && !ak,
          nhan: aj.id ? gl18.skillInfo(aj.id).name : "",
        });
        aj.cap.textContent = ak ? String(ak.level) : "";
      }
      win2.hien();
    },
    ah = gl18.clickMix.bind(gl18);
  gl18.clickMix = (dragFrom) => {
    if (gl18.mixOpen(dragFrom) && !gl18.armed() && !gl18.st.mix[dragFrom]) {
      ag(dragFrom);
      return;
    }
    ah(dragFrom);
  };
  return {
    g: vao,
    ve: buildXong,
    datDs: () => area.datDs(Array.from({ length: 18 }, (ai, aj) => aj + 1)),
    dongChon: () => win2.an(),
  };
}
var id = 90001;
var LABELS = ["dugu", "dck", "gl18"];
var $t = (text) => (String(text).match(/★/g) || []).length;
function Zt(D, E) {
  let F = LABELS.map((item) => E.view(item)),
    tabs = E.win.tabs;
  if (F.some((item) => !item) || LABELS.some((item) => !tabs.items.get(item))) {
    return false;
  }
  let record = {
    frame: E.win.root,
    pages: Object.fromEntries(LABELS.map((item, index) => [item, F[index].m.page])),
    buttons: Object.fromEntries(LABELS.map((item) => [item, tabs.items.get(item).button])),
    get current() {
      return tabs.active && tabs.active.tab === "kungfu" ? tabs.active.key : "";
    },
    dangMo: () => E.win.visible,
  };
  D.addStyle("css/m/cong-phap.css");
  buildWin(D, record, E.panel, true);
  return true;
}
function emitKungfuMNoi(D) {
  let emitKungfuMNoi = () => {
      let record = {},
        record2 = {};
      D.bus.emit("kungfu:m-noi", record);
      D.bus.emit("attr:m-noi", record2);
      let record3 = record.lay && record.lay();
      return !record3 || !record3.shared || !record2.panel
        ? false
        : (D.addStyle("css/m/cong-phap.css"), buildWin(D, record3, record2.panel), true);
    },
    F = emitKungfuMNoi();
  if (!F) {
    D.bus.on("kungfu:ready", () => {
      F = F || emitKungfuMNoi();
    });
  }
}
function buildWin(L, record, panel, a1 = false) {
  let frame = record.frame,
    win = getWin({
      tieuDe: LABELS3["人物属性"],
      x: 84,
      y: 51,
      w: 1108,
      h: 625,
      tieuDeW: 385,
      ten: "mkf-win",
      onDong: () => panel.close(),
    });
  buildBang({ x: 94, y: 132, w: 1088, h: 534, vao: win.el });
  let vao = o(n("div", "mkf-the"), { x: 0, y: 0, w: 0, h: 0 });
  win.el.append(vao);
  let the = null,
    the2 = null,
    list = [],
    buildDown = (aK) => aK.classList.contains(a1 ? "is-down" : "kf-char-tab"),
    a9 = () => {
      vao.textContent = "";
      let querySelectorAll = [...frame.querySelectorAll(".wp-tabs > button")].filter(
        (item) => !item.classList.contains("hidden"),
      );
      the = getThe({
        ds: querySelectorAll.map((item) => (item.textContent || "").trim()),
        x: querySelectorAll.length > 2 ? 369 : 459.5,
        y: 84,
        kieu: "ngang",
        vao: vao,
        onChon: (aL) => {
          querySelectorAll[aL].click();
          the.datChon(querySelectorAll.findIndex(buildDown));
        },
      });
      the.datChon(querySelectorAll.findIndex(buildDown));
      list = ["dugu", "dck", "gl18"].filter(
        (item) => !record.buttons[item].classList.contains("hidden"),
      );
      the2 = getThe({
        ds: list.map((item) => (record.buttons[item].textContent || "").trim()),
        x: 104,
        y: 142,
        kieu: "trai",
        vao: vao,
        onChon: (aL) => {
          record.buttons[list[aL]].click();
          the2.datChon(list.indexOf(record.current));
        },
      });
      the2.datChon(list.indexOf(record.current));
    },
    dugu = record.pages.dugu,
    vao2 = o(n("div", "mkf-g"), { x: 0, y: 0, w: 0, h: 0 });
  win.el.append(vao2);
  buildI(vao2, "dg-nen", 288.5, 139.25, 886, 519.5);
  buildI(vao2, "ds-nen", 915, 155, 245, 489);
  buildI(vao2, "dg-nhan", 302, 152, 230, 230);
  let kepElement = o(n("div", "mkf-kep"), { x: 306, y: 156, w: 222, h: 222 }),
    giuElement = o(n("div", "mkf-giu"), { x: -189, y: 2, w: 0, h: 0 });
  giuElement.append(dugu.figure.node, dugu.movie.img, dugu.yanhua.node);
  kepElement.append(giuElement);
  vao2.append(kepElement);
  let tick = getTick({
    chu: dugu.auraBox.textContent || "Hiển thị ngoài",
    x: 350,
    y: 343,
    khe: { y: 10 },
    vao: vao2,
    onDoi: () => dugu.auraBox.click(),
  });
  tick.el.classList.add("mkf-aura");
  buildI(vao2, "dg-stat", 302, 383, 230, 170);
  buildT(vao2, "Thuộc tính thêm", "mkf-ngoc mkf-giua", 363, 381, 108, 27);
  let list2 = [
      ["Tấn công", "attack"],
      ["Phòng thủ", "defence"],
      ["Sinh lực", "hp"],
      ["Nội lực", "mp"],
      ["Thể lực", "sp"],
    ],
    ag = list2.map(([textContent], index) => {
      buildT(vao2, textContent, "mkf-ngoc", 312, 413.5 + 28 * index, 90, 27);
      return buildT(vao2, "", "mkf-vang mkf-giua mkf-so", 407, 416 + 28 * index, 115, 22);
    }),
    slab = buildSlab(vao2, "mkf-cam", 302, 558, 230, 100);
  slab.style.textAlign = "left";
  buildI(vao2, "dg-info", 542, 152, 360, 497);
  buildT(
    vao2,
    dugu.root.querySelector(".kf-dugu-title").textContent,
    "mkf-cam mkf-giua",
    645,
    157,
    155,
    27,
  );
  let slab2 = buildSlab(vao2, "", 552, 189, 340, 175);
  [...dugu.root.querySelectorAll(".kf-dugu-intro > span")].forEach((item, index) => {
    let aM = n("span", "mkf-gt" + index, item.textContent);
    slab2.append(aM, index < 2 ? n("br") : "");
  });
  buildI(vao2, "dg-skill", 552, 374, 340, 110);
  let iconElement = o(n("div", "mkf-icon"), { x: 566, y: 402, w: 54, h: 54 });
  vao2.append(iconElement);
  buildT(vao2, "Độ khó", "mkf-ngoc", 632, 383, 75, 27);
  buildT(vao2, ":", "mkf-ngoc", 712, 383, 4, 27);
  let ak = buildT(vao2, "", "", 721, 383, 140, 27);
  buildT(vao2, "Độ khó", "mkf-ngoc", 632, 415, 75, 27);
  buildT(vao2, ":", "mkf-ngoc", 712, 415, 4, 27);
  buildT(vao2, "Cấp thưởng", "mkf-ngoc", 632, 447, 75, 27);
  buildT(vao2, ":", "mkf-ngoc", 712, 447, 4, 27);
  let buildSao = (y, aL) => {
      let vao = o(n("div", "mkf-sao"), { x: 721, y: y, w: 140, h: 24 }),
        list = [];
      for (let index = 0; index < 5; index++) {
        list.push(buildI(vao, aL, 29.1 * index, 0, 24, 23.6));
      }
      vao2.append(vao);
      return (aP) => list.forEach((item, index) => item.classList.toggle("hidden", index >= aP));
    },
    sao = buildSao(416.7, "sao-do"),
    sao2 = buildSao(448.7, "sao-luc"),
    nut = buildNut({
      kieu: "to",
      chu: dugu.hiddenBtn.textContent,
      x: 937.5,
      y: 499,
      khe: { y: 5 },
      vao: vao2,
      onBam: () => dugu.hiddenBtn.click(),
    }),
    xanhElement = buildT(
      vao2,
      dugu.hiddenDone.textContent,
      "mkf-xanh mkf-giua",
      937.5,
      515,
      200,
      33,
    ),
    nut2 = buildNut({
      kieu: "to",
      chu: dugu.learnBtn.textContent,
      x: 937.5,
      y: 569,
      khe: { y: 5 },
      vao: vao2,
      onBam: () => dugu.learnBtn.click(),
    }),
    area = getArea({
      x: 920,
      y: 160,
      w: 235,
      h: 330,
      dongCao: 33,
      khe: 10,
      kieu: "tron",
      vao: vao2,
      ds: dugu.rows,
      veDong: (aK, aL, aM) => buildDong(aM, aK.name.split(":")[0], aL + 1),
      onChon: (aK) => dugu.select(aK.id, true),
    }),
    buildXong = () => {
      let aK = dugu.st;
      area.rows.forEach((row, index) => {
        row.classList.toggle("is-xong", index + 1 <= aK.grade);
        row.classList.toggle("is-chon", dugu.rows[index].id === dugu.selected);
      });
      let row = dugu.rows[dugu.selected - 1];
      if (row) {
        list2.forEach(([, second], index) => (ag[index].textContent = "+" + row[second]));
        slab.textContent = row.mainDesc;
        ak.textContent = row.degree.text;
        ak.style.color = row.degree.color;
        sao($t(row.degreeXj.text));
        sao2($t(row.richLevel.text));
        iconElement.style.backgroundImage = 'url("' + getSrc(row.icon) + "\x22)";
        iconElement.classList.toggle("mkf-xam", row.id > dugu.st.grade);
        nut2.datTat(dugu.learnBtn.disabled);
      }
      let disabled = dugu.learnBtn.disabled;
      nut2.datTat(disabled);
      nut.classList.toggle("hidden", dugu.hiddenBtn.classList.contains("hidden"));
      nut.datTat(dugu.hiddenBtn.disabled);
      xanhElement.classList.toggle("hidden", dugu.hiddenDone.classList.contains("hidden"));
      tick.datBat(aK.aura);
      tick.datTat(dugu.auraBox.disabled);
    };
  O(dugu, "render", () => {
    buildXong();
  });
  iconElement.dataset.vlTap = "1";
  if (dugu.api.skillTip) {
    dugu.api.skillTip(iconElement, () => ({
      skill: {
        id: 59000 + dugu.selected,
        isLearn: dugu.selected <= dugu.st.grade ? 1 : 0,
        level: 0,
      },
    }));
  }
  let dck = record.pages.dck,
    vao3 = o(n("div", "mkf-g"), { x: 0, y: 0, w: 0, h: 0 });
  win.el.append(vao3);
  buildI(vao3, "dck-nen", 292, 142, 880, 514);
  buildI(vao3, "ds-nen", 915, 155, 245, 489);
  let kepElement2 = o(n("div", "mkf-kep mkf-kep-c"), { x: 304, y: 154, w: 596, h: 206 });
  kepElement2.append(dck.pose);
  vao3.append(kepElement2);
  buildT(
    vao3,
    dck.root.querySelector(".kf-dck-gain-title").textContent,
    "mkf-giua mkf-toi",
    491,
    379,
    219,
    27,
  );
  let list3 = [
      ["Tấn công", "attack", 318, 383],
      ["Phòng thủ", "defence", 433, 507],
      ["Sinh lực", "hp", 548, 605],
      ["Nội lực", "mp", 663, 714],
      ["Thể lực", "sp", 778, 831],
    ],
    ay = list3.map(([textContent, , x, x2]) => {
      buildT(vao3, textContent, "mkf-ngoc", x, 421, 90, 27);
      return buildT(vao3, "", "mkf-vang", x2, 421, 50, 27);
    }),
    az = [
      [323, 454],
      [610.5, 741.5],
    ].map(([x, x2]) => [
      buildT(vao3, "", "mkf-ngoc", x, 460.5, 180, 27),
      buildT(vao3, "", "mkf-vang", x2, 460.5, 50, 27),
    ]),
    slab3 = buildSlab(vao3, "mkf-vang", 312, 500, 580, 50);
  slab3.textContent = dck.root.querySelector(".kf-dck-intro").textContent;
  let iconElement2 = o(n("div", "mkf-icon"), { x: 318, y: 583, w: 50, h: 50 });
  vao3.append(iconElement2);
  let slab4 = buildSlab(vao3, "mkf-cam", 382, 566, 510, 75);
  slab4.style.whiteSpace = "pre-line";
  slab4.textContent = dck.root.querySelector(".kf-dck-skill-text").textContent;
  let nut3 = buildNut({
      kieu: "to",
      chu: dck.learnBtn.textContent,
      x: 937.5,
      y: 569,
      khe: { y: 5 },
      vao: vao3,
      onBam: () => dck.learnBtn.click(),
    }),
    area2 = getArea({
      x: 920,
      y: 160,
      w: 235,
      h: 404,
      dongCao: 33,
      khe: 10,
      kieu: "tron",
      vao: vao3,
      ds: dck.rows,
      veDong: (aK, aL, aM) => buildDong(aM, "Thức " + (aL + 1), aL + 1),
      onChon: (aK, aL) => {
        if (!dck.api.readOnly) {
          dck.follow = false;
          dck.view = aL + 1;
          dck.render();
        }
      },
    }),
    buildXong2 = () => {
      let row = dck.rows[dck.view - 1];
      if (!row) {
        return;
      }
      area2.rows.forEach((row, index) => {
        row.classList.toggle("is-xong", index + 1 <= dck.st.grade);
        row.classList.toggle("is-chon", index + 1 === dck.view);
      });
      list3.forEach(([, second], index) => (ay[index].textContent = "+" + row[second]));
      let special = dck.data.special;
      [
        ["skillCachKhong", "skillCachKhong"],
        ["skillTuHang", "skillTuHang"],
      ].forEach(([first, second], index) => {
        az[index][0].textContent = dck.skillInfo(special[first]).name;
        az[index][1].textContent = "+" + row[second];
      });
      let aM = dck.skillInfo(special.skillHoatHuyet);
      iconElement2.style.backgroundImage = 'url("' + getSrc(aM.icon) + "\x22)";
      iconElement2.classList.toggle("mkf-xam", !dck.st.hoatHuyet);
      nut3.datChu(dck.learnBtn.textContent);
      nut3.datTat(dck.learnBtn.disabled);
      nut3.classList.toggle("hidden", dck.learnBtn.classList.contains("hidden"));
    };
  O(dck, "render", buildXong2);
  iconElement2.dataset.vlTap = "1";
  if (dck.api.skillTip) {
    dck.api.skillTip(iconElement2, () => ({ skill: { id: id, isLearn: 1 } }));
  }
  iconElement2.addEventListener("click", () => {
    let skillBar = a1 ? null : L.game.skillBar;
    if (skillBar && skillBar.known(id) && skillBar.bar && !skillBar.known(id).slot) {
      let index = skillBar.bar.findIndex((item) => !item);
      if (index >= 0) {
        skillBar.place(id, index + 1);
      }
    }
  });
  let aG = buildG(L, win, record.pages.gl18, a1);
  if (!a1) {
    buildLn(L, dck, "dck");
    buildLn(L, dugu, "dugu");
    buildLn(L, record.pages.gl18, "gl18");
    buildAnBang(L, dugu);
  }
  let buildOn = () =>
      (a1
        ? record.dangMo()
        : !frame.classList.contains("hidden") && frame.classList.contains("kf-on")) &&
      LABELS.includes(record.current),
    text = "";
  function buildAn() {
    let aK = buildOn();
    frame.classList.toggle("mkf-an", aK);
    if (aK) {
      let aL = !win.mo || text !== record.current;
      text = record.current;
      if (!win.mo) {
        win.hien();
      }
      if (aL) {
        a9();
        vao2.classList.toggle("hidden", record.current !== "dugu");
        vao3.classList.toggle("hidden", record.current !== "dck");
        aG.g.classList.toggle("hidden", record.current !== "gl18");
        if (record.current === "dugu") {
          area.datDs(dugu.rows);
        } else {
          if (record.current === "dck") {
            area2.datDs(dck.rows);
          } else {
            aG.datDs();
          }
        }
      }
      if (record.current === "dugu") {
        buildXong();
      } else {
        if (record.current === "dck") {
          buildXong2();
        } else {
          aG.ve();
        }
      }
    } else {
      if (win.mo) {
        text = "";
        aG.dongChon();
        win.an();
        if (!frame.classList.contains("hidden")) {
          C(frame);
        }
      }
    }
  }
  new MutationObserver(buildAn).observe(frame, {
    attributes: true,
    attributeFilter: ["class"],
    subtree: true,
  });
  buildAn();
}
export { O, Zt, ask, buildI, buildSlab, buildT, emitKungfuMNoi };
