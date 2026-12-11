import {
  b as buildT,
  c as getAuto,
  d as f,
  e as buildChe,
  q as h,
  r as buildI,
  s as buildT2,
} from "../guild-mobile-kit.js";
import {
  A as getWin,
  B as getThe,
  C as buildBang,
  F as buildNut,
  da as VALUE_25,
  ea as getArea,
  p as s,
  q as t,
  r as buildChu,
  u as getBuff,
} from "../../ui-kit/mobile-window.js";
import { a as getSrc } from "../guild-flag.js";
import {
  $a as KHAC,
  Ja as CO_BANG,
  Ka as LABELS,
  La as CAM_CO_BANG,
  Na as DOI_TEN_CO,
  Oa as DOI_CO,
  Pa as TEN_CO,
  Qa as CAP_CO_BANG,
  R as DONG_Y,
  Ra as NHAP_TEN_CO_MOI,
  S as HUY,
  Sa as L,
  Ta as TEN_CO_BANG_KHONG_DUOC_DE_TRONG,
  Ua as TEN_CO_BANG_IT_NHAT_2_CHU,
  Va as GIUP_DO,
  Wa as THANG_CAP,
  Xa as BANG_DA_CAM_CO,
  Ya as TOI_DA_CO_THE_CAM_0_CO,
  Za as Z,
  _a as TRONG,
  ab as CAP,
  bb as a2,
  cb as VAO_GIAO_DIEN_CO_BANG,
  eb as NANG_CAP,
  fb as NANG_CAP_CO_DINH_CO,
  hb as a6,
  jb as a7,
  kb as DOI,
  nb as a9,
  rb as aa,
} from "../../quests/escort-labels.js";
import { D as NUMBERS, W as getPlaceholder } from "../guild-window.js";
import "../../core/list-row.js";
import "../../ui-kit/window-bands.js";
import { d as iconPath, e as ae } from "../guild-art.js";
import "../../ui-kit/item-tooltip-bindings.js";
import "../../ui-kit/art-button.js";
import "../../ui-kit/ui-scale.js";
import "../../ui-kit/title-tooltip.js";
import "../../ui-kit/tooltip-placement.js";
import { l as af } from "../../ui-kit/art-loader.js";
import "../../ui-kit/alert-dialog.js";
import "../../ui-kit/window-placement.js";
import "../../ui-kit/art-cache.js";
import "../../core/browser-support.js";
import "../../core/event-bus.js";
import "../../core/environment.js";
import "../../core/resource-decryption.js";
import "../../core/export-namespace.js";
var jn = [
  [445, 163],
  [608, 68],
  [676, 108],
  [784, 50],
  [834, 119],
  [953, 90],
];
var VALUE_16 = 16;
var x = 476.4;
var w = 575;
function buildT3(vao, ah, ai, x, y, w, h) {
  let an = t(s("div", "mbh-t mcb-slab " + (ai || "")), { x: x, y: y, w: w, h: h });
  for (let [first, second] of ah) {
    an.append(s("span", second || "", first));
  }
  vao.append(an);
  return an;
}
function buildVung(vao, x, y, w, h, al) {
  let vungElement = s("button", "mcb-vung");
  vungElement.type = "button";
  t(vungElement, { x: x, y: y, w: w, h: h });
  vungElement.addEventListener("click", al);
  vao.append(vungElement);
  return vungElement;
}
function buildMui(vao, x, y, aj, ak) {
  let neo = s("button", "mbh-mui mbh-i " + (aj ? "mbh-i-mui-phai" : "mbh-i-mui-trai"));
  neo.type = "button";
  t(neo, { x: x, y: y, w: 21, h: 43.5 });
  getBuff(neo, 21, 43.5, { x: 12 });
  neo.addEventListener("click", () => !neo.disabled && ak());
  vao.append(neo);
  return neo;
}
function buildCo(vao, x, y, w, h) {
  let coElement = s("img", "mbh-co hidden");
  t(coElement, { x: x, y: y, w: w, h: h });
  coElement.alt = "";
  coElement.draggable = false;
  vao.append(coElement);
  return coElement;
}
function buildOy(vao, x, y, w, h, al, am) {
  let an = t(s("div", "mcb-oy " + (am || ""), al), { x: x, y: y, w: w, h: h });
  vao.append(an);
  return an;
}
function buildTg(ag, ah) {
  let tgElement = h("nen-tg", 192, 15, 948, 701),
    che = buildChe({
      x: tgElement.x,
      y: tgElement.y,
      w: tgElement.w,
      h: tgElement.h,
      nen: "nen-tg",
      dong: { x: 1096, y: 5 },
      ten: "mcb-tro-giup",
      den: true,
    }),
    vao = che.el;
  buildT(vao, "Đánh BOSS nhận được [Thánh Thú Lệnh]", "mcb-vang-to", 223, 45, 300, 25);
  NUMBERS.slice(1).forEach((id, index) => {
    let icoElement = t(s("div", "mcb-ico"), { x: 238.25 + 70 * index, y: 80, w: 60, h: 60 }),
      ap = ag(),
      aq = ap && ap.env ? iconPath(ap.env.actions.itemIconOf(id)) : "";
    if (aq) {
      icoElement.style.backgroundImage = 'url("' + aq + "\x22)";
    }
    vao.append(icoElement);
  });
  buildT(vao, "Cống nạp vào kho bang", "mcb-vang-to", 223, 150, 300, 25);
  buildT(vao, "Tăng lệnh bài và tiền đồng trong kho", "mcb-vang-to", 223, 175, 300, 25);
  buildI(vao, "lui-y", 222, 225, 300, 29);
  buildT(vao, "1. Cách thăng cấp Cờ bang?", "mbh-ngoc", 222, 264, 300, 27);
  buildT3(
    vao,
    [
      ["Vào giao diện bang hội, chọn Cờ bang và nhấp "],
      ["“Thăng Cấp”", "mbh-cam"],
      [", nếu trong kho có đủ "],
      ["Lệnh Bài", "mbh-xanh"],
      [" và "],
      ["Tiền Đồng", "mbh-xanh"],
      [" sẽ thăng cấp ngay."],
    ],
    "mcb-trang",
    222,
    296,
    300,
    75,
  );
  buildT(vao, "2. Cách cắm Cờ bang?", "mbh-ngoc", 222, 376, 300, 27);
  buildT3(
    vao,
    [
      ["Vào giao diện "],
      ["Bang Hội", "mbh-cam"],
      [", chọn "],
      ["Cờ Bang", "mbh-cam"],
      [" và nhấn "],
      ["“Cắm Cờ”", "mbh-cam"],
      [", chọn vị trí cắm cờ đang trống và tiêu hao 10000000 đồng trong quỹ bang."],
    ],
    "mcb-trang",
    222,
    408,
    300,
    100,
  );
  buildT(vao, "3. Thời gian cắm cờ và tấn công Cờ bang?", "mbh-ngoc", 222, 513, 300, 27);
  buildT3(
    vao,
    [
      [
        "Thứ 2,4, 6, 7 từ 19h-21h có thể cắm và tấn công Cờ bang, thành công cắm và bảo vệ sẽ được thêm nhiều lợi ích chân khí và kinh nghiệm. ",
      ],
      ["Lưu ý: Chỉ có thể cắm và tấn công cờ trong thời gian trên.", "mbh-cam"],
    ],
    "mcb-trang",
    222,
    545,
    300,
    150,
  );
  buildT(vao, "Tăng cấp Cờ bang", "mcb-pill mbh-giua", 774, 45, 135, 27);
  buildT(vao, "Cắm Cờ bang", "mcb-pill mbh-giua", 788.5, 348, 105, 27);
  [
    ["+2% tấn công, +2% phòng thủ, +5% HP tối đa", "+60%", "5%", 50],
    ["+4% tấn công, +4% phòng thủ, +7% HP tối đa", "+90%", "10%", 100],
    ["+6% tấn công, +6% phòng thủ, +8% HP tối đa", "+120%", "15%", 150],
  ].forEach(([text, second, third, fourth], index) => {
    let ar = index + 1;
    for (let [first, second2] of [
      [91, "tren"],
      [394, "duoi"],
    ]) {
      let av = first + 82 * index,
        icoCoElement = t(s("img", "mcb-ico-co"), { x: 574, y: av + 2, w: 56, h: 56 });
      icoCoElement.src = getSrc(ar * 10 + 1);
      icoCoElement.alt = "";
      vao.append(icoCoElement);
      if (second2 === "tren") {
        buildT(
          vao,
          "[Cờ bang cấp " + ar + "] Tăng thuộc tính cho tất cả thành viên (mọi bản đồ)",
          "mbh-xanh-nhat",
          642,
          av - 9,
          470,
          27,
        );
        buildT(vao, "Cộng thêm cho mỗi thành viên:", "mbh-trang", 642, av + 18, 470, 27);
        buildT(vao, text, "mcb-slab mbh-trang", 642, av + 45, 470, 25);
      } else {
        buildT(
          vao,
          "[Cờ bang cấp " + ar + "] Tăng hiệu quả luyện cấp và ngồi thiền (bản đồ cắm cờ)",
          "mbh-xanh",
          642,
          av - 9,
          480,
          27,
        );
        buildT3(
          vao,
          [
            ["Kinh nghiệm đánh quái " + second, "mbh-do"],
            [
              ", tốc độ nhận EXP và chân khí khi ngồi tăng " +
                third +
                "; mỗi giây tự hồi HP " +
                fourth,
            ],
          ],
          "mcb-trang",
          642,
          av + 18,
          470,
          50,
        );
      }
    }
  });
  buildI(vao, "mui-vang-dai", 540, 94, 28.5, 295);
  let auto = getAuto({
    chu: "Bỏ qua giao diện trợ giúp này",
    x: 562,
    y: 659,
    vao: vao,
    onDoi: (flagHelp) => {
      let an = ag();
      if (an && an.actions) {
        an.actions.setFlagHelp(flagHelp);
      }
    },
  });
  buildNut({
    kieu: "nho-vang",
    chu: VAO_GIAO_DIEN_CO_BANG,
    x: 897,
    y: 656,
    w: 223,
    h: 40,
    vao: vao,
    onBam: () => {
      che.an();
      ah();
    },
  });
  return {
    show() {
      let am = ag(),
        an = am && am.store ? am.store.more.get(am.store.self.id) : null;
      auto.datBat(!!(an && an.skipHelp));
      che.hien();
    },
    close: () => che.an(),
  };
}
function Zn(ag, text) {
  let ai = ag.guild ? ag.guild() : null,
    alert = ai && ai.env && ai.env.alert;
  if (alert && alert.tell) {
    alert.tell([text]);
  } else {
    ag.alert([{ text: text }]);
  }
}
function buildTen(store, ah) {
  let tenElement = h("pop-ten", 418, 172, 444, 349),
    che = buildChe({
      x: tenElement.x,
      y: tenElement.y,
      w: tenElement.w,
      h: tenElement.h,
      nen: "pop-ten",
      dong: { x: 818, y: 162 },
      modal: true,
    }),
    vao = che.el;
  buildT(vao, NHAP_TEN_CO_MOI.trim().replace(/:$/, ""), "mbh-nhan mbh-giua", 490, 238, 300, 27);
  let oGoElement = s("input", "mbh-o-go mbh-giua mbh-co-ten");
  oGoElement.type = "text";
  oGoElement.maxLength = 12;
  oGoElement.placeholder = getPlaceholder("帮旗名字2-6字");
  oGoElement.autocomplete = "off";
  oGoElement.spellcheck = false;
  oGoElement.setAttribute("aria-label", TEN_CO);
  t(oGoElement, { x: 490, y: 270, w: 300, h: 30 });
  vao.append(oGoElement);
  let vangNhieuElement = buildT2(vao, [""], "mcb-vang-nhieu", 458, 325, 364, 81),
    onBam = () => {
      let trim = oGoElement.value.normalize("NFC");
      if (trim === "") {
        Zn(ah, TEN_CO_BANG_KHONG_DUOC_DE_TRONG);
      } else {
        if ([...trim].length < 2) {
          Zn(ah, TEN_CO_BANG_IT_NHAT_2_CHU);
        } else {
          che.an();
          store.renameFlag(trim);
        }
      }
    };
  oGoElement.addEventListener("keydown", (event) => event.key === "Enter" && onBam());
  buildNut({
    kieu: "to",
    chu: DONG_Y,
    x: 435,
    y: 436,
    w: 200,
    h: 65,
    khe: { x: 10 },
    vao: vao,
    onBam: onBam,
  });
  buildNut({
    kieu: "to",
    chu: HUY,
    x: 645,
    y: 436,
    w: 200,
    h: 65,
    khe: { x: 10 },
    vao: vao,
    onBam: () => che.an(),
  });
  return {
    show() {
      oGoElement.value = "";
      let flagInfo = store.flagInfo;
      vangNhieuElement.textContent = "";
      for (let ap of L.replace(
        "10000000",
        String(flagInfo ? Math.round(flagInfo.renameCost) : 10000000),
      ).split("\x0a")) {
        vangNhieuElement.append(s("div", "", ap));
      }
      che.hien();
    },
    close: () => che.an(),
  };
}
function buildDoi(store) {
  let doiElement = h("nen-doi", 247, 40, 786, 670),
    level = 1,
    list = [1, 1, 1],
    che = buildChe({
      x: doiElement.x,
      y: doiElement.y,
      w: doiElement.w,
      h: doiElement.h,
      nen: "nen-doi",
      dong: { x: 989, y: 15 },
      modal: true,
      den: true,
      onDong: () => au(),
    }),
    vao = che.el;
  buildT(vao, "Chọn màu", "mbh-ngoc mbh-giua", 462, 76, 147, 27);
  buildT(vao, "Xem cờ", "mbh-ngoc mbh-giua", 751, 76, 120, 27);
  ["mau-do", "mau-luc", "mau-lam"].forEach((item, index) =>
    buildI(vao, item, 421, 120 + 67 * index, 263, 39),
  );
  for (let [x, y] of [
    [489, 111],
    [567, 178],
    [448, 245],
  ]) {
    buildI(vao, "thumb", x, y, 27, 57);
  }
  let flag = buildCo(vao, 721.5, 112.5, 180, 180),
    tElement = t(s("div", "mbh-t mcb-vang-dong mbh-giua"), { x: 413, y: 322, w: 465, h: 27 });
  vao.append(tElement);
  let ao = [267, 519, 771].map((x, index) => {
    let nen = buildI(vao, "the-thuong", x, 359, 242, 281),
      theTenElement = t(s("div", "mcb-the-ten"), { x: x, y: 370, w: 242, h: 33 }),
      chu = buildChu("Cờ cấp " + (index + 1), "the");
    theTenElement.append(chu);
    vao.append(theTenElement);
    let img = buildCo(vao, x + 27, 426, 187, 187);
    img.classList.remove("hidden");
    let chip = buildT(vao, "1/4", "mbh-so mbh-ngoc mbh-giua", x + 90, 583, 64, 22),
      prev = buildMui(vao, x + 3.25, 497, false, () => as(index + 1, -1)),
      mui = buildMui(vao, x + 217.25, 497, true, () => as(index + 1, 1));
    buildVung(vao, x + 22, 419, 200, 200, () => ar(index + 1));
    return { nen: nen, t: chu, img: img, chip: chip, prev: prev, next: mui };
  });
  buildNut({
    kieu: "vang",
    chu: DOI,
    x: 415,
    y: 640,
    w: 200,
    h: 65,
    khe: { x: 25 },
    vao: vao,
    onBam: () => {
      if (level >= 1 && level <= 3 && store.flagInfo) {
        store.setFlagImage(level * 10 + list[level - 1]);
      }
      che.dong();
    },
  });
  buildNut({
    kieu: "to",
    chu: HUY,
    x: 665,
    y: 640,
    w: 200,
    h: 65,
    khe: { x: 25 },
    vao: vao,
    onBam: () => che.dong(),
  });
  function ap(index) {
    let ay = list[index - 1],
      az = ao[index - 1];
    ae(az.img, index * 10 + ay);
    az.prev.disabled = ay === 1;
    az.next.disabled = ay === 4;
    az.chip.textContent = ay + "/4";
  }
  function buildITheChon() {
    ao.forEach((item, index) => {
      let az = index + 1 === level;
      item.nen.classList.toggle("mcb-i-the-chon", az);
      item.nen.classList.toggle("mcb-i-the-thuong", !az);
      item.prev.classList.toggle("mcb-mui-v", az);
      item.next.classList.toggle("mcb-mui-v", az);
      item.t.className = "mk-chu mk-chu--the" + (az ? "-chon" : "");
    });
  }
  function ar(ax) {
    level = ax;
    buildITheChon();
    ae(flag, level * 10 + list[level - 1]);
    flag.classList.remove("hidden");
  }
  function as(index, ay) {
    list[index - 1] = Math.min(4, Math.max(1, list[index - 1] + ay));
    ap(index);
    if (index === level && !flag.classList.contains("hidden")) {
      ae(flag, level * 10 + list[level - 1]);
    }
  }
  function au() {
    for (let ax of [flag, ...ao.map((item) => item.img)]) {
      af(ax);
    }
  }
  return {
    show() {
      let flagInfo = store.flagInfo;
      if (!flagInfo) {
        return;
      }
      level = Math.min(3, Math.max(1, flagInfo.level));
      list.fill(1);
      let ay = flagInfo.imageCost > 0 ? String(Math.round(flagInfo.imageCost)) : "20000000";
      tElement.textContent = aa(a9, [level, level])
        .split("\x0a")
        .filter((item) => item !== "")
        .join("\x20")
        .replace("20000000", ay);
      af(flag);
      flag.classList.add("hidden");
      flag.removeAttribute("src");
      for (let index = 1; index <= 3; index++) {
        ap(index);
      }
      buildITheChon();
      che.hien();
    },
    close: () => che.dong(),
  };
}
function buildTc(ag) {
  let tcElement = h("nen-tc", 194, 132, 892, 460),
    che = buildChe({
      x: tcElement.x,
      y: tcElement.y,
      w: tcElement.w,
      h: tcElement.h,
      nen: "nen-tc",
      dong: { x: 1042, y: 107 },
      modal: true,
      den: true,
    }),
    vao = che.el,
    ak = 2,
    al = 1,
    img = 0,
    an = (aA, x, w) => {
      let the = getThe({ ds: [aA], kieu: "ngang", x: x, y: 170, vao: vao });
      the.nodes[0].style.width = w + "px";
      the.nodes[0].style.pointerEvents = "none";
      buildBang({ x: x, y: 220, w: w, h: 267, vao: vao });
      return the;
    },
    ao = an("Cờ cấp 2", 214, 242),
    iElement = t(s("div", "mbh-i mbh-i-co-khung"), { x: 236, y: 253, w: 200, h: 200 });
  vao.append(iElement);
  let flag = buildCo(vao, 242.5, 259.5, 187, 187);
  flag.classList.remove("hidden");
  let mui = buildMui(vao, 216.25, 332, false, () => az(al - 1)),
    mui2 = buildMui(vao, 431.25, 332, true, () => az(al + 1)),
    iElement2 = t(s("div", "mbh-i mbh-i-o-trang"), { x: 304, y: 414, w: 64, h: 30 });
  vao.append(iElement2);
  let soElement = buildT(vao, "1/4", "mbh-so mbh-ngoc mbh-giua", 304, 418, 64, 22);
  buildI(vao, "nen-mau", 482, 170, 333, 317);
  an("Yêu cầu", 824, 242);
  let aw = a6.split("\x0a").map((item, index) => {
      buildT(vao, item.replace(/:$/, ""), "mbh-nhan", 835, 229.5 + 35 * index, 90, 27);
      return buildOy(vao, 921, 228 + 35 * index, 135, 30, "0", "mcb-yc");
    }),
    vangNhieuElement = buildT2(vao, [""], "mcb-vang-nhieu mcb-deu", 835, 403, 220, 75),
    ay = (aA) => () => {
      che.an();
      let aB = ag();
      if (aB && aB.actions) {
        aB.actions.flagUp(aA());
      }
    };
  buildNut({
    kieu: "vang",
    chu: NANG_CAP,
    x: 276,
    y: 507,
    w: 200,
    h: 65,
    khe: { x: 25 },
    vao: vao,
    onBam: ay(() => ak * 10 + al),
  });
  buildNut({
    kieu: "vang",
    chu: NANG_CAP_CO_DINH_CO,
    x: 526,
    y: 507,
    w: 228,
    h: 65,
    khe: { x: 25 },
    vao: vao,
    onBam: ay(() => img),
  });
  buildNut({
    kieu: "to",
    chu: HUY,
    x: 804,
    y: 507,
    w: 200,
    h: 65,
    khe: { x: 25 },
    vao: vao,
    onBam: () => che.an(),
  });
  function az(aA) {
    al = Math.min(4, Math.max(1, aA));
    ae(flag, ak * 10 + al);
    mui.disabled = al === 1;
    mui2.disabled = al === 4;
    soElement.textContent = al + "/4";
  }
  return {
    show(aA, aB) {
      ak = aA.level + 1;
      img = aA.img;
      ao.datChu(0, "Cờ cấp " + ak);
      vangNhieuElement.textContent = "";
      vangNhieuElement.append(s("div", "", a7.replace("$0", String(ak))));
      [-1, 2031, 2032, 2033, 2034].forEach((item, index) => {
        let aE = aB.find((item2) => item2.item === item);
        aw[index].textContent = aE ? String(aE.count) : "0";
      });
      az(1);
      che.hien();
    },
    close: () => che.an(),
  };
}
function buildCb(store, ah) {
  let ai = () => (ah.guild ? ah.guild() : null),
    win = getWin({
      tieuDe: CO_BANG,
      x: 175,
      y: 51,
      w: 938,
      h: 633,
      tieuDeW: 385,
      ten: "mcb-cb",
      onDong: () => aH(),
    }),
    ak = f(win, { onClose: () => aH() }),
    vao = win.el;
  buildI(vao, "nen-cb", 195, 87, 898, 579);
  buildI(vao, "nen-the-luc", 455, 144, 618, 87);
  buildI(vao, "nen-cot", 215, 149, 220, 450);
  let pillElement = buildT(vao, "Thông tin Bang", "mcb-pill mbh-giua", 264, 107, 121, 27),
    vungElement = s("button", "mcb-vung");
  vungElement.type = "button";
  t(vungElement, { x: 242, y: 100, w: 165, h: 42 });
  vungElement.addEventListener("click", () => ah.openGuild && ah.openGuild());
  vao.append(vungElement);
  pillElement.style.pointerEvents = "none";
  buildT(vao, "Danh sách cắm cờ", "mcb-pill mbh-giua", 695, 241, 137, 27);
  buildT(vao, TEN_CO + ":", "mbh-nhan", 225, 159, 195, 27);
  let slabElement = buildT(vao, "", "mcb-slab mbh-xanh", 235, 193.5, 180, 25);
  buildT(vao, CAP_CO_BANG + ":", "mbh-nhan", 225, 226, 195, 27);
  let slabElement2 = buildT(vao, "", "mcb-slab mbh-xanh", 235, 260.5, 180, 25),
    flag = buildCo(vao, 235, 304, 180, 180);
  buildT(vao, BANG_DA_CAM_CO, "mbh-nhan", 225, 498, 195, 27);
  let slabElement3 = buildT(vao, "", "mcb-slab mbh-xanh", 235, 532.5, 180, 25),
    camElement = buildT(vao, "", "mbh-cam", 225, 565, 205, 27);
  buildT(vao, "Số cờ", "mbh-nhan", 470, 158.5, 40, 27);
  let slabElement4 = buildT(vao, "", "mcb-slab mbh-xanh", 519, 159.5, 60, 25),
    av = [
      ["mbh-tim", 627.3],
      ["mbh-xanh", 775],
      ["mbh-lam", 922.7],
    ].map(([first, second]) =>
      buildT(vao, "", "mcb-slab mbh-giua " + first, second - 24.5, 159.5, 152, 25),
    );
  buildI(vao, "thanh-khung", 475, 198, 578, 11.4);
  let thanhElement = t(s("div", "mcb-thanh"), { x: x, y: 199.4, w: w, h: 8.5 }),
    ax = ["mcb-i-thanh-tim", "mcb-i-thanh-luc", "mcb-i-thanh-lam"].map((item) => {
      let aL = s("div", "mcb-thanh-doan " + item);
      thanhElement.append(aL);
      return aL;
    });
  vao.append(thanhElement);
  let ay = LABELS;
  jn.forEach(([x, w], index) =>
    buildT(vao, ay[index], "mbh-ngoc mbh-giua mbh-cat", x, 282.5, w, 27),
  );
  let id = 0,
    area = getArea({
      x: 445,
      y: 316,
      w: 1053 + VALUE_25 - 445,
      rong: 598,
      thanh: { x: 608, y: 3, h: 279 },
      h: 283,
      dongCao: 43,
      khe: 5,
      vao: vao,
      veDong: (aK, aL, aM) => {
        aM.classList.add("mbh-dong");
        aM.classList.toggle("mbh-chon", aK.id === id);
        let list = [
          [aK.sceneName, "mbh-vang"],
          [aK.x + "," + aK.y, "mbh-so mbh-vang"],
          [aK.taken ? aK.flagName : "", "mbh-vang"],
          [aK.taken ? String(aK.level) : "", "mbh-so mbh-vang"],
          [aK.taken ? aK.guildName : "", "mbh-vang"],
          [
            aK.taken
              ? Math.floor(Math.max(0, Math.min(1, aK.maxHp > 0 ? aK.hp / aK.maxHp : 0)) * 100) +
                "%"
              : "",
            "mbh-so mbh-vang",
          ],
        ];
        aM.textContent = "";
        jn.forEach(([first, w], index) =>
          aM.append(
            t(s("div", "mcb-o " + list[index][1], list[index][0]), {
              x: first - 445,
              y: 0,
              w: w,
              h: 43,
            }),
          ),
        );
        aM.dataset.vlTap = "1";
        aM.onclick = () => {
          id = aK.id;
          render();
        };
      },
    }),
    aB = (chu, aL, onBam) =>
      buildNut({
        kieu: "nho",
        chu: chu,
        x: 215 + 173.6 * aL,
        y: 609,
        w: 163.6,
        h: 40,
        khe: { x: 10 },
        vao: vao,
        onBam: onBam,
      });
  aB(GIUP_DO, 0, () => aG.show());
  aB(DOI_TEN_CO, 1, () => ten.show());
  aB(DOI_CO, 2, () => doi.show());
  aB(THANG_CAP, 3, () => {
    let flagInfo = store.flagInfo,
      aL = ai(),
      upgrade = aL && aL.store.info ? aL.store.info.upgrade : null;
    if (flagInfo && flagInfo.level < 3 && upgrade && upgrade.length > 0) {
      aF.show(flagInfo, upgrade);
    } else {
      if (ah.notice) {
        ah.notice(a2);
      }
    }
  });
  let aC = aB(CAM_CO_BANG, 4, () => {
      if (id > 0) {
        store.putFlag(id);
      }
    }),
    ten = buildTen(store, ah),
    doi = buildDoi(store),
    aF = buildTc(ai),
    aG = buildTg(ai, () => {
      if (!ak.visible) {
        open();
      }
    });
  function aH() {
    ten.close();
    doi.close();
    aF.close();
  }
  function render() {
    let flags = store.flags,
      flagInfo = store.flagInfo;
    flag.classList.toggle("hidden", !flagInfo);
    slabElement.textContent = flagInfo ? flagInfo.name : "";
    slabElement2.textContent = flagInfo ? flagInfo.level + CAP : "";
    if (flagInfo) {
      ae(flag, flagInfo.img);
    }
    if (!flags) {
      area.datDs([], true);
      return;
    }
    let pointCount = flags.points.length;
    slabElement3.textContent = flags.mine + Z;
    camElement.textContent = TOI_DA_CO_THE_CAM_0_CO.replace("$0", String(pointCount));
    let [first, second] = flags.top,
      count = VALUE_16 - first.count - second.count,
      getTextContent = (aY, name, count) =>
        (count > 0 || aY === 3 ? name : TRONG) + ":\x20" + count + Z;
    av[0].textContent = getTextContent(1, first.name, first.count);
    av[1].textContent = getTextContent(2, second.name, second.count);
    av[2].textContent = getTextContent(3, KHAC, count);
    slabElement4.textContent = VALUE_16 + Z;
    let aR = (count) => (count === 0 ? 0 : Math.trunc((count / VALUE_16) * 100) / 100),
      aS = aR(first.count),
      aT = aR(second.count),
      aU = [
        first.count === 0 ? 1 : 400 * aS,
        second.count === 0 ? 1 : 400 * aT,
        400 * (1 - aS - aT),
      ].map((item) => Math.max(0, Math.round(item * 100) / 100)),
      aV = 0;
    aU.forEach((item, index) => {
      let b0 = (item / 400) * w,
        b1 = ax[index];
      b1.style.left = aV + "px";
      b1.style.width = b0 + "px";
      b1.style.backgroundSize = "100% 100%";
      b1.classList.toggle("hidden", b0 <= 0);
      aV += b0;
    });
    let points = flags.points;
    if (!points.some((point) => point.id === id)) {
      id = points.length > 0 ? points[0].id : 0;
    }
    area.datDs(points, true);
    let point = points.find((point) => point.id === id);
    aC.datTat(!point || point.taken);
  }
  function open() {
    ak.open();
    store.needFlags(true);
    let aK = ai();
    if (aK && aK.store && typeof aK.store.ask == "function") {
      aK.store.ask("info", true);
    }
    render();
  }
  store.on("flags", () => ak.visible && render());
  store.on("flagInfo", () => ak.visible && render());
  return {
    get visible() {
      return ak.visible;
    },
    open: open,
    enter() {
      let aK = ai(),
        aL = aK && aK.store ? aK.store.more.get(aK.store.self.id) : null;
      if (!aK || (aL && aL.skipHelp)) {
        if (ak.visible) {
          ak.close();
        } else {
          open();
        }
      } else {
        aG.show();
      }
    },
    close() {
      ak.close();
      aG.close();
    },
    closeDialogs() {
      aH();
    },
    render: render,
  };
}
export { buildCb };
