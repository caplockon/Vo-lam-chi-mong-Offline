import {
  F as buildNut,
  G as getTick,
  T as buildThanh,
  ba as getHead,
  ea as getArea,
  p as q,
  q as r,
  r as buildChu,
  t as buildAn,
  u as getBuff,
  z as buildFrame,
} from "../../ui-kit/mobile-window.js";
import {
  C as LABELS,
  D as LABELS2,
  a as anqiPath,
  d as getSrc,
  f as McNext,
  g as PACKET,
  i as getTextContent,
  m as X,
} from "../weapon-systems.js";
import "../../ui-kit/shared-labels.js";
import "../../ui-kit/tooltip-close-button.js";
import { d as Z } from "../../ui-kit/item-tooltip-bindings.js";
import "../../ui-kit/art-button.js";
import "../../ui-kit/ui-scale.js";
import "../../ui-kit/title-tooltip.js";
import "../../ui-kit/tooltip-placement.js";
import "../../ui-kit/art-loader.js";
import "../../ui-kit/alert-dialog.js";
import { i as a1 } from "../../ui-kit/window-placement.js";
import "../../ui-kit/art-cache.js";
import "../../core/browser-support.js";
import "../../core/event-bus.js";
import "../../core/environment.js";
import "../../core/resource-decryption.js";
import "../../core/export-namespace.js";
function V(upgrade, a3, panelSau) {
  let a5 = upgrade[a3].bind(upgrade);
  upgrade[a3] = (...a6) => {
    let a7 = a5(...a6);
    panelSau(...a6);
    return a7;
  };
}
function buildI(vao, a3, x, y, w, h) {
  let a8 = r(q("div", "mbk-i mbk-i-" + a3), { x: x, y: y, w: w, h: h });
  vao.append(a8);
  return a8;
}
function buildT(vao, a3, a4, x, y, w, h) {
  let a9 = r(q("div", "mbk-t " + (a4 || ""), a3), { x: x, y: y, w: w, h: h });
  vao.append(a9);
  return a9;
}
function buildTrang(vao, a3) {
  let a4 = q("div", "mbk-trang " + (a3 || ""));
  vao.append(a4);
  return a4;
}
function buildTranh(vao, a3) {
  let tranhElement = r(q("div", "mbk-tranh"), { x: a3.x, y: a3.y, w: a3.w, h: a3.h }),
    a5 = a3.s || Math.min(a3.w / a3.cw, a3.h / a3.ch),
    neoElement = q("div", "mbk-neo");
  neoElement.style.left = (a3.w - a3.cw * a5) / 2 + "px";
  neoElement.style.top = (a3.h - a3.ch * a5) / 2 + "px";
  neoElement.style.transform = "scale(" + a5 + ")";
  let mcNext = new McNext("");
  neoElement.append(mcNext.root);
  tranhElement.append(neoElement);
  vao.append(tranhElement);
  return { fb: mcNext, el: tranhElement };
}
function buildTick(vao, a3) {
  let tick = getTick({
    chu: a3.chu,
    x: a3.x,
    y: a3.y,
    onDoi: a3.onDoi,
    khe: a3.khe || { x: 10, y: 8 },
  });
  tick.el.classList.add("mbk-tick");
  if (a3.kieu) {
    tick.el.classList.add("mbk-tick--" + a3.kieu);
  }
  vao.append(tick.el);
  return tick;
}
function pt(vao, a3, items) {
  let head = getHead({
    khe: { x: 10, y: 10 },
    x: a3.x,
    y: a3.y,
    co: a3.co || 60,
    hinh: getSrc(a3.icon),
    so: a3.count,
    tat: a3.tat,
    onBam: a3.onBam,
    vao: vao,
  });
  if (a3.id > 0) {
    Z(head.el, () => ({ id: a3.id, count: a3.count > 0 ? a3.count : 1 }), items);
  }
  return head;
}
function buildMucLop(vao, a3) {
  let khe = a3.buoc - 33,
    mucLopElement = r(q("div", "mbk-muc-lop"), { x: 920, y: a3.y, w: 206, h: a3.h }),
    iElement = q("div", "mbk-i mbk-i-muc");
  r(iElement, { x: 0, y: 0, w: 228, h: 33 });
  mucLopElement.append(iElement);
  vao.append(mucLopElement);
  let area = getArea({
      x: 920,
      y: a3.y,
      w: 235,
      h: a3.h,
      dongCao: 33,
      khe: khe,
      kieu: "tron",
      vao: vao,
      veDong: (ab, ac, ad) => {
        let ae = a3.veChu(ab, ac);
        ad.classList.add("mbk-dong");
        let dongTrongElement = q("div", "mbk-dong-trong");
        if (ae.dau) {
          dongTrongElement.append(q("span", "mbk-dau mbk-dau--" + ae.dau));
        }
        let dongChuElement = q("span", "mbk-dong-chu", ae.chu);
        if (ae.mau) {
          dongChuElement.style.color = ae.mau;
        }
        dongChuElement.classList.add(
          "mbk-co-" + Math.min(20, Math.floor(300 / Math.max(1, ae.chu.length))),
        );
        dongTrongElement.append(dongChuElement);
        ad.append(dongTrongElement);
      },
      onChon: (ab, ac) => a3.onChon(ac),
    }),
    a8 = () => {
      let chon = area.chon,
        ac = chon * a3.buoc - area.vs.offset - 2;
      iElement.style.display = chon >= 0 && ac > -33 && ac < a3.h ? "" : "none";
      iElement.style.top = ac + "px";
    },
    a9 = area.vs.setOffset.bind(area.vs);
  area.vs.setOffset = (ab) => {
    a9(ab);
    a8();
  };
  let aa = area.datChon.bind(area);
  area.datChon = (ab) => {
    aa(ab);
    a8();
  };
  return {
    ds: area,
    dat(ab, ac, ad = true) {
      area.datDs(ab, ad);
      area.datChon(ac);
    },
  };
}
function buildPop(a2) {
  let vao = buildFrame({ ten: "mbk-pop " + a2.ten, an: true });
  vao.append(q("div", "mbk-toi"));
  buildI(vao, a2.nen[0], a2.nen[1], a2.nen[2], a2.nen[3], a2.nen[4]);
  let trang = buildTrang(vao),
    closeElement = buildAn(getBuff(q("button", "mk-close mbk-dong-x"), 80, 80));
  closeElement.type = "button";
  closeElement.setAttribute("aria-label", "Đóng");
  if (a2.dong) {
    r(closeElement, { x: a2.dong[0], y: a2.dong[1] });
  } else {
    closeElement.style.display = "none";
  }
  closeElement.addEventListener("click", () => a2.onDong());
  vao.append(closeElement);
  return {
    el: vao,
    g: trang,
    get mo() {
      return !vao.classList.contains("hidden");
    },
    hien() {
      vao.classList.remove("hidden");
      a1(vao);
    },
    an() {
      vao.classList.add("hidden");
    },
  };
}
function buildTieuDe(vao, a3, x, y, w, upTitle) {
  buildI(vao, a3, x, y, w, 42);
  let tieuDeElement = r(q("div", "mbk-tieu-de"), { x: x, y: y - 2, w: w, h: 42 });
  tieuDeElement.append(buildChu(upTitle, "tieu-de"));
  vao.append(tieuDeElement);
}
function buildCo(nut, a3, a4 = 0) {
  nut.className = nut.className.replace(/\s*mbk-co-\d+/g, "");
  let a5 = nut.getBoundingClientRect().width / (nut.offsetWidth || 1);
  if (!nut.offsetWidth || !a5) {
    return;
  }
  let range = document.createRange();
  range.selectNodeContents(nut);
  let a7 = range.getBoundingClientRect().width / a5,
    a8 = nut.offsetWidth - 2 * a4;
  if (a7 > a8) {
    nut.classList.add("mbk-co-" + Math.max(6, Math.floor((a3 * a8) / a7)));
  }
}
function buildHoi() {
  let a2 = null,
    pop = buildPop({
      ten: "mbk-hoi",
      nen: ["hoi-nen", 347, 219, 586, 287],
      dong: null,
      onDong: () => a7(false),
    }),
    hoiChuElement = r(q("div", "mbk-hoi-chu"), { x: 402, y: 239, w: 476, h: 172 });
  pop.g.append(hoiChuElement);
  let nut = null,
    nut2 = null,
    a7 = (a8) => {
      let a9 = a2;
      a2 = null;
      pop.an();
      if (a9 && a8) {
        a9();
      }
    };
  nut = buildNut({
    khe: { x: 10, y: 10 },
    kieu: "to",
    chu: "Đồng ý",
    x: 435,
    y: 421,
    onBam: () => a7(true),
    vao: pop.g,
  });
  nut2 = buildNut({
    khe: { x: 10, y: 10 },
    kieu: "to",
    chu: "Hủy",
    x: 645,
    y: 421,
    onBam: () => a7(false),
    vao: pop.g,
  });
  return {
    get visible() {
      return pop.mo;
    },
    ask(list, a9, aa = {}) {
      if (pop.mo) {
        a7(false);
      }
      X(hoiChuElement, list);
      hoiChuElement.scrollTop = 0;
      nut.datChu(aa.okLabel || "Đồng ý");
      nut2.datChu(aa.cancelLabel || "Hủy");
      a2 = a9;
      pop.hien();
      buildCo(nut, 22, 8);
      buildCo(nut2, 22, 8);
    },
    answer(a8) {
      if (pop.mo) {
        a7(!!a8);
      }
    },
    get message() {
      return pop.mo ? hoiChuElement : null;
    },
    get okButton() {
      return pop.mo ? nut : null;
    },
    get cancelButton() {
      return pop.mo ? nut2 : null;
    },
  };
}
var K = LABELS2;
var bt = LABELS;
var St = K.bottomLabels.split("\x0a").map((item) => item.replace(/:\s*$/, "").trim());
function anqi(record, win) {
  let { win: win2, env } = record,
    anqi = win2.pages.anqi,
    { store } = env,
    vao = buildTrang(win.el, "mbk-anqi");
  vao.classList.add("hidden");
  buildI(vao, "am-nen", 302, 152, 858, 492);
  buildI(vao, "phai", 915, 155, 245, 489);
  let tranh = buildTranh(vao, { x: 311.5, y: 161, w: 210, h: 210, cw: 120, ch: 120 });
  tranh.fb.play();
  let aa = (index) => 157 + 37 * index;
  ["Tên", "Cấp", St[1], St[2], St[3], St[4], St[5], St[6]].forEach((item, index) =>
    buildT(vao, item, "mbk-ngoc", 551, aa(index)),
  );
  buildT(vao, K.targets.replace(/:\s*$/, ""), "mbk-ngoc", 551, aa(8));
  buildT(vao, St[7], "mbk-ngoc", 551, 511.5);
  let gtElement = buildT(vao, "", "mbk-gt", 646, aa(0), 246),
    soElement = buildT(vao, "", "mbk-so", 646, aa(1) + 2.5, 246),
    thanh = buildThanh({ x: 646, y: 240.5, w: 246, h: 8, chu: "khong", vao: vao }),
    element = thanh.el.querySelector(".mk-thanh-chu"),
    thanh2 = buildThanh({ x: 646, y: 277.5, w: 246, h: 8, chu: "khong", vao: vao }),
    element2 = thanh2.el.querySelector(".mk-thanh-chu"),
    gtElement2 = buildT(vao, "", "mbk-gt", 646, aa(4), 246),
    soElement2 = buildT(vao, "", "mbk-so", 646, aa(5) + 2.5, 246),
    soElement3 = buildT(vao, "", "mbk-so", 646, aa(6) + 2.5, 246),
    soElement4 = buildT(vao, "", "mbk-so", 646, aa(7) + 2.5, 246),
    soElement5 = buildT(vao, "", "mbk-so", 646, aa(8) + 2.5, 246),
    am = [0, 1, 2].map((item) => r(q("div", "mbk-neo"), { x: 646 + 70 * item, y: 495 }));
  am.forEach((item) => vao.append(item));
  buildT(vao, "", "mbk-slab mbk-mo-ta", 302, 592, 600, 50).textContent = (
    K.intro0 +
    K.intro1 +
    K.intro2
  )
    .replace(/\s+/g, "\x20")
    .trim();
  let mucLop = buildMucLop(vao, {
      y: 160,
      h: 336,
      buoc: 43,
      veChu: (aR, aS) => {
        let aT = as();
        return {
          chu: aR.name,
          mau: aS < aT ? "#6e9e97" : aS === anqi.shown ? "#73eebb" : "#145146",
          dau: aS < aT ? "xam" : aS === aT ? "xanh" : "",
        };
      },
      onChon: (shown) => {
        if (!anqi.env.readOnly) {
          anqi.shown = shown;
          anqi.render();
          buildXanh();
        }
      },
    }),
    tick = buildTick(vao, { chu: K.use, x: 925, y: 522, onDoi: () => anqi.useCheck.box.click() }),
    nut = buildNut({
      khe: { x: 10, y: 10 },
      kieu: "to",
      chu: K.train,
      x: 937.5,
      y: 569,
      onBam: () => {
        if (anqi.trainBtn.disabled) {
          if (!anqi.upBtn.disabled) {
            anqi.upBtn.click();
          }
        } else {
          anqi.trainBtn.click();
        }
      },
      vao: vao,
    }),
    nut2 = buildNut({
      khe: { x: 10, y: 10 },
      kieu: "nho",
      chu: K.grant,
      x: 770,
      y: 600,
      onBam: () => anqi.grantBtn.click(),
      vao: vao,
    });
  function as() {
    let hidden = store.hidden,
      hidden2 = hidden && hidden.have ? env.data.hiddenById.get(hidden.id) : null;
    return hidden2 ? hidden2.grade - 1 : -1;
  }
  let pop = buildPop({
    ten: "mbk-am-tang",
    nen: ["am-tang-nen", 413, 189, 454, 340],
    dong: [837, 176],
    onDong: () => anqi.train.panel.setOpen(false),
  });
  buildT(pop.g, "Đá ám khí", "mbk-cam mbk-giua", 443, 267, 72);
  let vao2 = r(q("div", "mbk-neo"), { x: 449, y: 294 });
  pop.g.append(vao2);
  ["Tên", "Cấp", "Độ luyện"].forEach((item, index) =>
    buildT(pop.g, item, "mbk-ngoc", 545, 268.5 + 40 * index),
  );
  let gtElement3 = buildT(pop.g, "", "mbk-gt mbk-xanh", 620, 268.5, 210),
    soElement6 = buildT(pop.g, "", "mbk-so", 620, 311, 210),
    soElement7 = buildT(pop.g, "", "mbk-so", 620, 351, 210);
  buildT(pop.g, bt.trainHint, "mbk-slab mbk-giua", 482, 387, 316, 27);
  let az = (chu, x, aT) =>
    buildNut({
      khe: { x: 10, y: 10 },
      kieu: "to",
      chu: chu,
      x: x,
      y: 444,
      onBam: () => anqi.train.panel.body.querySelectorAll(".wp-btn2")[aT].click(),
      vao: pop.g,
    });
  az(bt.train, 435, 0);
  az(bt.useAll, 645, 1);
  let pop2 = buildPop({
    ten: "mbk-am-nang",
    nen: ["am-nang-nen", 413, 41, 454, 646],
    dong: [836, 10],
    onDong: () => anqi.upgrade.panel.setOpen(false),
  });
  buildTieuDe(pop2.g, "td-268", 506, 25, 268, bt.upTitle);
  let aB = [81, 239].map((item) =>
    buildTranh(pop2.g, { x: 438, y: item + 5, w: 105, h: 105, cw: 120, ch: 120 }),
  );
  [
    ["Tên", "Cấp", "Tiến độ"],
    ["Tên", "Cấp"],
  ].forEach((item, index) =>
    item.forEach((item, index2) =>
      buildT(pop2.g, item, "mbk-ngoc", 568, [88, 246][index] + 37 * index2),
    ),
  );
  let aC = [88, 246].map((y) => buildT(pop2.g, "", "mbk-gt", 633, y, 204)),
    aD = [125, 283].map((item) => buildT(pop2.g, "", "mbk-so", 633, item + 2.5, 204)),
    thanh3 = buildThanh({ x: 633, y: 171.5, w: 204, h: 8, chu: "khong", vao: pop2.g });
  thanh3.el.querySelector(".mk-thanh-chu").textContent = bt.full;
  buildT(
    pop2.g,
    "Nâng cấp thất bại sẽ tăng điểm may mắn.",
    "mbk-gt",
    568,
    320,
    270,
  ).style.whiteSpace = "normal";
  buildT(pop2.g, "Tiêu hao", "mbk-ngoc", 443, 389.5);
  buildT(pop2.g, "Chân khí", "mbk-ngoc", 443, 429.5);
  buildT(pop2.g, "Đồng", "mbk-ngoc", 443, 469.5);
  let gtElement4 = buildT(pop2.g, "", "mbk-gt", 528, 389.5, 205),
    soElement8 = buildT(pop2.g, "", "mbk-so", 528, 432, 205),
    soElement9 = buildT(pop2.g, "", "mbk-so", 528, 472, 205),
    camElement = buildT(pop2.g, "", "mbk-cam mbk-giua", 757, 388, 88),
    vao3 = r(q("div", "mbk-neo"), { x: 771, y: 415 });
  pop2.g.append(vao3);
  buildT(pop2.g, "Tỉ lệ thành công", "mbk-ngoc", 443, 508);
  buildT(pop2.g, "Điểm may mắn", "mbk-ngoc", 443, 545);
  let thanh4 = buildThanh({ x: 563, y: 517.5, w: 172, h: 8, vao: pop2.g }),
    thanh5 = buildThanh({ x: 563, y: 554.5, w: 172, h: 8, chu: "so", vao: pop2.g }),
    nut3 = buildNut({
      khe: { x: 10, y: 10 },
      kieu: "to",
      chu: bt.start,
      x: 435,
      y: 602,
      onBam: () => anqi.upgrade.startBtn.click(),
      vao: pop2.g,
    }),
    nut4 = buildNut({
      khe: { x: 10, y: 10 },
      kieu: "to",
      chu: bt.auto,
      x: 645,
      y: 602,
      onBam: () => anqi.upgrade.autoBtn.click(),
      vao: pop2.g,
    });
  function aO() {
    let hidden = store.hidden,
      hidden2 = hidden && hidden.have ? env.data.hiddenById.get(hidden.id) : null;
    if (!hidden2 || !anqi.train.panel.open) {
      return;
    }
    gtElement3.textContent = hidden2.name;
    soElement6.textContent = hidden2.grade + bt.gradeUnit.toLowerCase();
    soElement7.textContent = hidden.level + "/" + hidden.levelMax;
    vao2.textContent = "";
    let count = store.count(PACKET.hiddenStone);
    pt(
      vao2,
      {
        x: 0,
        y: 0,
        icon: env.data.itemIcon(PACKET.hiddenStone),
        count: count,
        id: PACKET.hiddenStone,
        tat: count <= 0,
      },
      env.items,
    );
  }
  function aP() {
    let hidden = store.hidden,
      hidden2 = hidden && hidden.have ? env.data.hiddenById.get(hidden.id) : null,
      aT = hidden2 ? env.data.hiddenNext(hidden2.id) : null;
    if (!hidden2 || !aT || !anqi.upgrade.panel.open) {
      return;
    }
    aC[0].textContent = hidden2.name;
    aD[0].textContent = String(hidden2.grade);
    thanh3.datGiaTri(hidden.progress, hidden2.mastery);
    aC[1].textContent = aT.name;
    aD[1].textContent = String(aT.grade);
    aB[0].fb.show(anqiPath(hidden2.grade));
    aB[1].fb.show(anqiPath(aT.grade));
    let aU = store.count(hidden2.upGoodsId) + store.count(PACKET.advanced),
      getColor = (aX) => (aX ? "rgb(56, 255, 38)" : "rgb(255, 36, 36)");
    gtElement4.textContent = env.data.itemName(hidden2.upGoodsId) + "×" + hidden2.upGoodsCount;
    gtElement4.style.color = getColor(aU >= hidden2.upGoodsCount);
    soElement8.textContent = String(hidden2.upZhenqi);
    soElement8.style.color =
      store.zhenqi < 0 || store.zhenqi >= hidden2.upZhenqi ? "" : getColor(false);
    soElement9.textContent = String(hidden2.upCopper);
    soElement9.style.color = store.attr.copper >= hidden2.upCopper ? "" : getColor(false);
    camElement.textContent = env.data.itemName(hidden2.upGoodsId);
    vao3.textContent = "";
    pt(
      vao3,
      {
        x: 0,
        y: 0,
        icon: env.data.itemIcon(hidden2.upGoodsId),
        count: store.count(hidden2.upGoodsId),
        id: hidden2.upGoodsId,
        tat: aU < hidden2.upGoodsCount,
      },
      env.items,
    );
    thanh4.datGiaTri(hidden2.upRate, 10000);
    let aW = hidden2.upMaxCnt * 5;
    thanh5.datGiaTri(Math.min(hidden.luck, aW), aW);
    nut4.datChu(anqi.upgrade.autoBtn.textContent);
    nut3.datTat(anqi.upgrade.startBtn.disabled);
  }
  for (let [upgrade, second, panelSau] of [
    [anqi.train, pop, aO],
    [anqi.upgrade, pop2, aP],
  ]) {
    let panel = upgrade.panel;
    panel.win.classList.add("mbk-an");
    V(panel, "setOpen", (aV) => {
      if (aV) {
        second.hien();
        panelSau();
      } else {
        second.an();
      }
    });
    V(upgrade, "render", panelSau);
  }
  V(anqi.upgrade, "onResult", () => aP());
  function buildXanh() {
    if (!win2.visible || win2.current !== "anqi" || !env.data.ready) {
      return;
    }
    let hidden = store.hidden,
      flag = !!(hidden && hidden.have),
      hidden2 = (flag && env.data.hiddenById.get(hidden.id)) || null,
      hiddenGrades = env.data.hiddenGrades,
      hiddenGrade = hiddenGrades[anqi.shown];
    if (!hiddenGrade) {
      return;
    }
    let list;
    if (hidden2 && hiddenGrade.grade === hidden2.grade) {
      hiddenGrade = hidden2;
      list = [hidden.progress, hidden2.mastery, hidden.level, hidden.levelMax, true];
    } else {
      if (hidden2 && hidden2.grade > hiddenGrade.grade) {
        list = [hiddenGrade.mastery, hiddenGrade.mastery, 2, 1, true];
      } else {
        list = [0, hiddenGrade.mastery, 0, 0, false];
      }
    }
    tranh.fb.show(anqiPath(anqi.shown + 1));
    mucLop.dat(hiddenGrades, anqi.shown);
    if (flag) {
      gtElement.textContent = hiddenGrade.name;
      soElement.textContent = String(hiddenGrade.grade);
      thanh.datGiaTri(list[4] ? list[0] : 0, list[1]);
      element.textContent = list[4] ? list[0] + "/" + list[1] : K.untrained;
      thanh2.datGiaTri(Math.min(list[2], list[3]), list[3]);
      element2.textContent = list[4] ? anqi.barText.textContent || list[2] + "/" + list[3] : "";
      gtElement2.textContent = "";
      gtElement2.append(q("span", "mbk-xanh", hiddenGrade.method));
      soElement2.textContent = getTextContent(store.attr.atk, hiddenGrade.coef);
      buildCo(soElement2, 16);
      soElement3.textContent = hiddenGrade.attackDis + "\x20" + K.tile;
      soElement4.textContent = hiddenGrade.tribLv / 100 + "%";
      soElement5.textContent = String(hiddenGrade.attackTargets);
    } else {
      for (let b3 of [gtElement, soElement, soElement2, soElement3, soElement4, soElement5]) {
        b3.textContent = "";
      }
      thanh.datGiaTri(0, 1);
      element.textContent = "";
      thanh2.datGiaTri(0, 1);
      element2.textContent = "";
      gtElement2.textContent = "";
      gtElement2.append(q("span", "mbk-xanh", K.quest));
    }
    (flag ? hiddenGrade.buffs : []).slice(0, 3).forEach((id, index) => {
      let buff = env.data.buffById.get(id);
      am[index].textContent = "";
      let head = getHead({
          khe: { x: 10, y: 10 },
          x: 0,
          y: 0,
          hinh: buff ? getSrc(buff.icon) : "",
          vao: am[index],
        }),
        b8 = env.skills ? env.skills() : null;
      if (b8 && b8.bindTip) {
        b8.bindTip(head.el, () => ({ skill: { id: id, isLearn: 1, isAnqiSkill: 1 } }));
      }
    });
    for (let b4 = flag ? Math.min(3, hiddenGrade.buffs.length) : 0; b4 < 3; b4++) {
      am[b4].textContent = "";
    }
    tick.datBat(anqi.useCheck.on);
    tick.datTat(anqi.useCheck.box.disabled);
    let flag2 = !anqi.trainBtn.disabled,
      flag3 = !anqi.upBtn.disabled;
    nut.datChu(
      flag2
        ? K.train
        : flag3
          ? K.upgrade
          : anqi.barText.textContent === K.done
            ? K.done
            : anqi.trainBtn.textContent,
    );
    nut.datTat(!flag2 && !flag3);
    nut.classList.toggle("hidden", !!anqi.env.readOnly);
    nut2.classList.toggle("hidden", anqi.grantBtn.classList.contains("hidden"));
  }
  return {
    el: vao,
    ve: buildXanh,
    bat(aV) {
      vao.classList.toggle("hidden", !aV);
      if (aV) {
        tranh.fb.play();
        buildXanh();
      } else {
        tranh.fb.stop();
      }
    },
  };
}
export {
  V,
  anqi,
  buildHoi,
  buildI,
  buildMucLop,
  buildPop,
  buildT,
  buildTick,
  buildTieuDe,
  buildTrang,
  buildTranh,
  pt,
};
