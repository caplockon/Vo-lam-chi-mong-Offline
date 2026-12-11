import {
  a as buildI,
  b as buildT,
  c as buildHinh,
  d as buildDong,
  e as buildSo,
  f as buildKhac,
  g as buildBo,
  h as buildAn,
  i as buildSaoCham,
  j as buildThe,
} from "./character-details-mobile-kit.js";
import {
  A as getWin,
  C as buildBang,
  E as buildMuc,
  F as buildNut,
  H as getMoneyBox,
  p as y,
  q as B,
  r as buildChu,
  t as buildAn2,
  u as getBuff,
  z as buildFrame,
} from "../ui-kit/mobile-window.js";
import { p as H } from "./potential-points.js";
import { a as LABELS2, b as M } from "./character-window.js";
import { a as buildMask } from "../ui-kit/cross-server-mask.js";
import { a as LABELS3 } from "../ui-kit/shared-labels.js";
import { i as P } from "../ui-kit/window-placement.js";
var LEVEL_120 = 120,
  LABELS = ["Tăng tấn công", "Tăng phòng thủ", "Tăng thân pháp", "Tăng sức khoẻ"],
  K = H.map((item) => item.name.replace(/(^|\s)\S/g, (T) => T.toUpperCase()));
function p(other, T, buildVang) {
  let V = other[T].bind(other);
  other[T] = (...W) => {
    let Y = V(...W);
    buildVang(...W);
    return Y;
  };
}
function emitAttrMNoi(S) {
  let record = {};
  S.bus.emit("attr:m-noi", record);
  if (record.panel) {
    S.addStyle("css/m/thuoc-tinh.css");
    buildWin(record);
    buildTay(record);
  }
}
function buildWin({ panel, detailWin }) {
  let plan = panel.plan;
  buildAn(detailWin);
  let win = getWin({
    tieuDe: LABELS3["人物属性"],
    x: 86,
    y: 51,
    w: 1108,
    h: 625,
    tieuDeW: 385,
    ten: "mnv-win",
    onDong: () => panel.close(),
  });
  buildBang({ x: 96, y: 132, w: 1088, h: 534, vao: win.el });
  let { hinhNv, trangBi } = buildHinh(win.el);
  hinhNv.append(panel.flag.node, panel.figure.node);
  trangBi.append(panel.equipHost);
  let the = buildThe(
    win.el,
    () => [...panel.root.querySelectorAll(".cp-menu > .cp-menu-btn")],
    () => [...panel.root.querySelectorAll(".wp-tabs > button")],
    (aA) => aA && aA.click(),
  );
  buildI(win.el, "ten", 699, 149, 466, 46);
  let xanhElement = buildT(win.el, "", "mnv-xanh", 712, 158.5, 360, 27),
    phaiElement = buildT(win.el, "", "mnv-phai", 1012, 158, 138, 27);
  buildMuc({ chu: "Thông tin", x: 702, y: 197, w: 225, vao: win.el });
  buildMuc({ chu: "Chỉ số", x: 937, y: 197, w: 225, vao: win.el });
  let dong = buildDong(win.el, 702, [
      { nhan: "Phái" },
      { nhan: LABELS3["帮派"], kieu: "nhat" },
      { nhan: LABELS3["配偶"], kieu: "nhat" },
      { nhan: "Thành tựu", kieu: "so" },
      { nhan: LABELS3["当前经验"], kieu: "thanh" },
      { nhan: LABELS3["需要真气"], kieu: "thanh" },
    ]),
    dong2 = buildDong(win.el, 937, [
      { nhan: LABELS3["攻　　击"], kieu: "so" },
      { nhan: LABELS3["防　　御"], kieu: "so" },
      { nhan: LABELS3["暴　　击"], kieu: "so" },
      { nhan: LABELS3["闪　　避"], kieu: "so" },
      { nhan: LABELS3["攻击速度"], kieu: "xanh" },
      { nhan: LABELS3["移动速度"], kieu: "xanh" },
      { nhan: "Sinh lực", kieu: "so" },
      { nhan: "Nội lực", kieu: "so" },
      { nhan: "Thể lực", kieu: "so" },
    ]);
  buildMuc({ chu: "Thuộc tính", x: 702, y: 456, w: 460, vao: win.el });
  let ab = buildSo({
      x: 513,
      y: 139,
      onDongY: (left) => {
        if (index >= 0 && left > 0 && !panel.busy && plan.pending === 0) {
          plan.give(index, left);
          panel.renderPoints();
          panel.actions.onConfirm();
          buildVang();
        }
      },
    }),
    index = -1,
    ad = (index2) => {
      if (!(panel.busy || !panel.sheet || plan.left <= 0 || plan.pending > 0)) {
        index = index2;
        ab.mo("Điểm tiềm năng còn", plan.left, 0, LABELS[index2]);
      }
    },
    ae = (aA) => () => {
      if (!panel.busy && aA()) {
        panel.renderPoints();
        buildVang();
      }
    },
    list = [
      [702, 494],
      [942, 494],
      [702, 553],
      [942, 553],
    ],
    ag = H.map((item, index) => {
      let [x, y] = list[index],
        nhan = buildT(win.el, K[index], "mnv-ngoc", x, y, 80, 27),
        moneyBox = getMoneyBox({
          x: x + 80,
          y: y - 6,
          w: 95,
          chu: 0,
          giua: true,
          mau: "var(--mk-cam)",
          vao: win.el,
        });
      moneyBox.el.classList.add("mnv-o-nhom");
      let cong = buildNut({
        kieu: "cong",
        x: x + 175,
        y: y - 6,
        khe: { y: 20 },
        onBam: () => ad(index),
        nhan: "Thêm điểm " + K[index],
        vao: win.el,
      });
      return { x: x, y: y, nhan: nhan, o: moneyBox, cong: cong };
    });
  buildT(win.el, "Tiềm năng", "mnv-ngoc", 702, 612, 80, 27);
  let moneyBox = getMoneyBox({
      x: 782,
      y: 606,
      w: 140,
      chu: 0,
      giua: true,
      mau: "var(--mk-cam)",
      vao: win.el,
    }),
    nut = buildNut({
      kieu: "nho-vang",
      chu: LABELS3["推荐"].trim(),
      x: 942,
      y: 606,
      w: 99,
      khe: { x: 20, y: 20 },
      onBam: ae(() => plan.recommend()),
      vao: win.el,
    }),
    nut2 = buildNut({
      kieu: "nho-vang",
      chu: "Chi tiết",
      x: 1061,
      y: 606,
      w: 99,
      khe: { x: 20, y: 20 },
      onBam: () => as(),
      vao: win.el,
    }),
    nut3 = buildNut({
      kieu: "nho",
      chu: "Chi tiết",
      x: 884,
      y: 606,
      w: 80,
      khe: { x: 6, y: 20 },
      onBam: () => as(),
      vao: win.el,
    }),
    nut4 = buildNut({
      kieu: "nho-vang",
      chu: LABELS3["确定"],
      x: 970,
      y: 606,
      w: 92,
      khe: { x: 6, y: 20 },
      onBam: () => !panel.busy && panel.actions.onConfirm(),
      vao: win.el,
    }),
    nut5 = buildNut({
      kieu: "nho-vang",
      chu: "Hủy",
      x: 1068,
      y: 606,
      w: 92,
      khe: { x: 6, y: 20 },
      onBam: ae(() => {
        plan.clear();
        return true;
      }),
      vao: win.el,
    });
  for (let aA of [nut, nut2, nut3, nut4, nut5]) {
    aA.classList.add("mnv-nut-khac");
  }
  function ao(aB) {
    B(moneyBox.el, { w: aB ? 96 : 140 });
    for (let aC of [nut, nut2]) {
      aC.classList.toggle("hidden", aB);
    }
    for (let aD of [nut3, nut4, nut5]) {
      aD.classList.toggle("hidden", !aB);
    }
  }
  let list2 = [0, 0, 0, 0, 0, 0, 0, 0],
    khac = buildKhac({
      onShop: () => panel.actions.onShop(),
      onDetail: () => {
        khac.an();
        detailWin.toggle();
      },
    }),
    ar = () => khac.dat(list2, panel.other.resistTotals, panel.other.prestigeValue);
  function as() {
    if (panel.sheet) {
      ar();
      khac.hien();
    }
  }
  let at = buildBo(),
    saoCham = buildSaoCham(win.el, () => at.hien(panel.star.counts));
  [0, 1].forEach((item) => {
    let mask = buildMask(win.el, 0, 0, 60, 98);
    mask.classList.add("cross-mask--m");
    mask.style.left = ag[item].x + 175 + "px";
    mask.style.top = ag[0].y - 6 + "px";
  });
  function buildVang() {
    let sheet = panel.sheet;
    if (!sheet) {
      return;
    }
    let info = panel.info;
    xanhElement.textContent = panel.name;
    phaiElement.textContent = "";
    phaiElement.append(y("span", "mnv-vang", "Cấp: "), y("span", "mnv-xanh", String(sheet.level)));
    dong[0].datChu((info && LABELS3[LABELS2[info.party]]) || "", "chu");
    dong[1].datChu(info ? info.guild : "");
    dong[2].datChu(info ? info.spouse : "");
    dong[3].datChu(info ? String(info.achieve) : "");
    if (sheet.level === LEVEL_120) {
      dong[4].thanh.datGiaTri(1, 1);
    } else {
      dong[4].thanh.datGiaTri(sheet.exp, sheet.expNeed);
    }
    dong[5].thanh.datGiaTri(info ? info.qi : 0, info ? info.qiMax : 0);
    [sheet.atk, sheet.def, sheet.crit, sheet.dodge, sheet.attackSpeed, sheet.moveSpeed].forEach(
      (item, index) => dong2[index].datChu(M(item)),
    );
    dong2[6].datChu(Math.floor(sheet.hp) + "/" + Math.floor(sheet.maxHp));
    dong2[7].datChu(info ? info.mp + "/" + info.mpMax : sheet.maxMp + "/" + sheet.maxMp);
    dong2[8].datChu(info ? info.pp + "/" + info.ppMax : sheet.maxPp + "/" + sheet.maxPp);
    let aD = plan.pending > 0;
    ao(aD);
    ag.forEach((item, index) => {
      item.o.datChu(plan.base[index] + plan.add[index]);
      item.cong.datTat(panel.busy || plan.left <= 0);
    });
    moneyBox.datChu(plan.left);
    for (let aE of [nut, nut4, nut5]) {
      aE.datTat(panel.busy);
    }
    saoCham.dat(panel.star.counts);
    if (khac.mo) {
      ar();
    }
  }
  p(panel, "render", buildVang);
  p(panel, "setName", buildVang);
  p(panel, "setBusy", buildVang);
  p(panel.star, "set", buildVang);
  p(panel.other, "setFight", (aB) => {
    list2 = Array.isArray(aB) ? aB.slice() : list2;
    if (khac.mo) {
      ar();
    }
  });
  p(panel.other, "setDetail", () => khac.mo && ar());
  let page = panel.page,
    element = panel.root.querySelector(".cp-body"),
    buildDown = () => {
      let element2 = panel.root.querySelector(".wp-tabs > button");
      return (
        !page.classList.contains("hidden") &&
        !(element && element.classList.contains("hidden")) &&
        !(element2 && !element2.classList.contains("is-down"))
      );
    };
  function buildAn2() {
    let down = panel.visible && buildDown();
    panel.root.classList.toggle("mnv-an", down);
    if (down && !win.mo) {
      the.dung();
      win.hien();
      buildVang();
    } else {
      if (!down && win.mo) {
        win.an();
        ab.an();
        khac.an();
        at.an();
        if (panel.visible) {
          P(panel.root);
        }
      }
    }
  }
  new MutationObserver(buildAn2).observe(panel.root, {
    attributes: true,
    attributeFilter: ["class"],
    subtree: true,
  });
  buildAn2();
}
function buildTay({ panel, resetWin }) {
  let plan = resetWin.plan,
    win = getWin({
      tieuDe: "Tẩy điểm",
      x: 335,
      y: 53,
      w: 610,
      h: 625,
      tieuDeW: 385,
      ten: "mnv-tay",
      onDong: () => resetWin.close(),
    });
  buildBang({ x: 355, y: 92, w: 570, h: 501, vao: win.el });
  buildI(win.el, "tay-nen", 355, 92, 570, 576);
  buildT(win.el, "Tẩy điểm", "mnv-ngoc", 370, 107, 60, 27);
  let a1 = [...resetWin.root.querySelectorAll(".cp-reset-intro, .cp-reset-note")].map(
      (item) => item.textContent,
    ),
    tayDanElement = B(y("div", "mnv-tay-dan"), { x: 365, y: 144, w: 550, h: 50 });
  tayDanElement.append(
    y("div", "mnv-trang", a1[0] || ""),
    y("div", "mnv-vang", a1.slice(1).join("\x20")),
  );
  win.them(tayDanElement);
  buildT(win.el, "Hiện tại phân phối như sau", "mnv-reu mnv-giua", 552, 214, 177, 27);
  let a3 = buildSo({
      x: 931,
      y: 134,
      onDongY: (aj) => {
        if (index >= 0 && !resetWin.busy) {
          plan.keepAll(index);
          plan.remove(index, aj);
          resetWin.render();
          buildVang();
        }
      },
    }),
    index = -1,
    a5 = (aj) => () => {
      if (!resetWin.busy && aj()) {
        resetWin.render();
        buildVang();
      }
    },
    buildNutAnh = (aj, x, y2, am, ao) => {
      let ap = buildAn2(
        getBuff(y("button", "mnv-nut-anh mnv-nut-" + aj), 45, 39, { x: 10, y: 20 }),
      );
      ap.type = "button";
      ap.setAttribute("aria-label", ao);
      B(ap, { x: x, y: y2, w: 45, h: 39 });
      ap.addEventListener("click", am);
      win.them(ap);
      return ap;
    },
    a7 = H.map((item, index2) => {
      let y = 261 + 59 * index2;
      buildT(win.el, K[index2], "mnv-vang-vien", 375, y + 6, 80, 27);
      buildNutAnh(
        "len",
        770,
        y,
        a5(() => plan.removeAll(index2)),
        "Tẩy toàn bộ điểm " + item.name,
      );
      let cong = buildNut({
          kieu: "cong",
          x: 715,
          y: y,
          khe: { x: 10, y: 20 },
          onBam: a5(() => plan.remove(index2, 1)),
          nhan: "Tẩy 1 điểm " + item.name,
          vao: win.el,
        }),
        tay = buildT(win.el, "0", "mnv-so mnv-cam mnv-giua mnv-o-so", 575, y, 130, 39);
      tay.dataset.vlTap = "1";
      tay.addEventListener("click", () => {
        if (!resetWin.busy) {
          index = index2;
          a3.mo("Điểm tiềm năng còn", plan.have[index2], plan.take[index2]);
        }
      });
      let tru = buildNut({
        kieu: "tru",
        x: 520,
        y: y,
        khe: { x: 10, y: 20 },
        onBam: a5(() => plan.keep(index2, 1)),
        nhan: "Giữ lại 1 điểm " + item.name,
        vao: win.el,
      });
      buildNutAnh(
        "xuong",
        465,
        y,
        a5(() => plan.keepAll(index2)),
        "Giữ nguyên điểm " + item.name,
      );
      let soElement = buildT(win.el, "0", "mnv-so mnv-vang mnv-giua", 825, y + 8.5, 80, 22);
      return { cong: cong, tru: tru, tay: tay, co: soElement };
    });
  buildT(win.el, "Điểm tiềm năng sẽ nhận", "mnv-ngoc mnv-phai", 380, 503, 278, 27);
  let soElement = buildT(win.el, "0", "mnv-so mnv-cam mnv-giua", 668, 505.5, 146, 22),
    element = resetWin.root.querySelector(".cp-reset-hint");
  buildT(win.el, element ? element.textContent : "", "mnv-vang mnv-giua", 405, 556, 470, 27);
  let nut = buildNut({
    kieu: "to",
    chu: "Bắt đầu",
    x: 405,
    y: 603,
    onBam: () => !resetWin.busy && resetWin.start(),
    vao: win.el,
  });
  buildNut({
    kieu: "to",
    chu: "Suy nghĩ",
    x: 675,
    y: 603,
    onBam: () => resetWin.close(),
    vao: win.el,
  });
  function buildVang() {
    a7.forEach((item, index) => {
      item.tay.textContent = String(plan.take[index]);
      item.co.textContent = String(plan.have[index]);
      item.cong.datTat(resetWin.busy || plan.take[index] >= plan.have[index]);
      item.tru.datTat(resetWin.busy || plan.take[index] <= 0);
    });
    soElement.textContent = String(plan.total);
    nut.datTat(resetWin.busy);
  }
  let vao = buildFrame({ ten: "mnv-hoi", an: true });
  buildI(vao, "hoi-nen", 398.25, 122, 477.5, 467);
  buildI(vao, "hoi-tieu-de", 505, 104, 268, 60);
  let soTdElement = B(y("div", "mnv-so-td"), { x: 505, y: 113, w: 268, h: 42 });
  soTdElement.append(buildChu("Tẩy điểm", "tieu-de"));
  vao.append(soTdElement);
  let closeElement = buildAn2(getBuff(y("button", "mk-close mnv-so-dong"), 80, 80));
  closeElement.type = "button";
  closeElement.setAttribute("aria-label", "Đóng");
  B(closeElement, { x: 834, y: 98 });
  closeElement.addEventListener("click", () => resetWin.hideConfirm());
  vao.append(closeElement);
  buildI(vao, "hoi-bang", 430, 178, 414, 311);
  let af = K.map((item, index) => {
    buildT(vao, item, "mnv-ngoc", 462, 195 + 39 * index, 120, 27);
    return buildT(vao, "", "mnv-so mnv-vang mnv-phai", 587, 197.5 + 39 * index, 225, 22);
  });
  buildT(vao, "Điểm tiềm năng nhận được", "mnv-vang-vien", 452, 381, 190, 27);
  let soElement2 = buildT(vao, "", "mnv-so mnv-cam mnv-giua", 642, 383.5, 190, 22);
  buildT(vao, "Tẩy Tủy Đơn cần có", "mnv-vang-vien", 452, 445, 190, 27);
  let soElement3 = buildT(vao, "", "mnv-so mnv-cam mnv-giua", 642, 447.5, 190, 22);
  buildNut({
    kieu: "to",
    chu: "Đồng ý",
    x: 432,
    y: 498,
    onBam: () => {
      resetWin.hideConfirm();
      resetWin.actions.onStart();
    },
    vao: vao,
  });
  buildNut({
    kieu: "to",
    chu: "Hủy",
    x: 642,
    y: 498,
    onBam: () => resetWin.hideConfirm(),
    vao: vao,
  });
  p(resetWin, "render", buildVang);
  p(resetWin, "setBusy", buildVang);
  function buildAn() {
    let visible = resetWin.visible;
    resetWin.root.classList.toggle("mnv-an", visible);
    if (visible && !win.mo) {
      win.hien();
      buildVang();
    } else {
      if (!visible && win.mo) {
        win.an();
        a3.an();
      }
    }
    let confirming = visible && resetWin.confirming;
    if (confirming && vao.classList.contains("hidden")) {
      plan.take.forEach((item, index) => (af[index].textContent = String(item)));
      soElement2.textContent = String(plan.total);
      soElement3.textContent = String(plan.cost(resetWin.level));
      vao.classList.remove("hidden");
      P(vao);
    } else {
      if (!confirming) {
        vao.classList.add("hidden");
      }
    }
  }
  new MutationObserver(buildAn).observe(resetWin.root, {
    attributes: true,
    attributeFilter: ["class"],
    subtree: true,
  });
  buildAn();
  return panel;
}
export { K as a, p as b, emitAttrMNoi as c };
