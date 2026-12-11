import {
  A as getWin,
  B as getThe,
  D as getXem,
  F as buildNut,
  G as getTick,
  K as getInput,
  ea as getArea,
  p as n,
  r as buildChu,
  t as buildAn,
} from "../ui-kit/mobile-window.js";
import {
  a as VALUE_100,
  b as VALUE_99,
  c as VALUE_500,
  g as u,
  i as v,
} from "./auto-play-config.js";
import { a as LABELS } from "./auto-play-labels.js";
import { V as Scroll } from "../ui-kit/art-loader.js";
import "../ui-kit/alert-dialog.js";
import "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import { g as y } from "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
var AUTO_FIGHT_PANEL = "AutoFightPanel#",
  Nt = [
    ["isAutoUseWuShenLinTi", "武神临体"],
    ["isAutoUseGeKongDuQi", "隔空渡气"],
    ["isAutoUseFuQiShouHu", "夫妻守护"],
    ["isAutoUseZhanYiJiAng", "战意激昂"],
    ["isAutoUsePuDuCiHang", "普渡慈航"],
    ["isAutoUsePoXueKuangSha", "破血狂杀"],
    ["isAutoUseNingXueLiHun", "凝血离魂"],
  ],
  Ht = (z) => z === 1 || z === true,
  M = (z) => {
    try {
      return y(globalThis.localStorage).getItem("vlcm_" + z) === "1";
    } catch {
      return false;
    }
  },
  Ut = (z, A) => {
    try {
      y(globalThis.localStorage).setItem("vlcm_" + z, A ? "1" : "0");
    } catch {}
  },
  getNoi = (className, noi, B) => {
    let C = n("div", className, B);
    noi.append(C);
    return C;
  },
  buildT = (noi, A, B) => getNoi("mtm-t " + (B || ""), noi, A);
function Jt(z) {
  z.addStyle("css/m/treo-may.css");
  z.bus.on("auto:m", (payload) => {
    if (!payload.panel) {
      payload.panel = getPanel(z, payload.handlers);
    }
  });
}
function getPanel(z, handlers) {
  let bus = z.bus,
    record = {},
    list = [],
    list2 = [],
    charSkill = null,
    mountSkill = null,
    list3 = [],
    a2 = () => list3.forEach((item) => item()),
    buildHang = (cot, aH) => getNoi("mtm-hang" + (aH ? "\x20" + aH : ""), cot);
  function buildG(vao, first, first2, aJ = {}) {
    let tick = getTick({
        chu: "",
        vao: vao,
        onDoi: (aM) => {
          if (aJ.onDoi) {
            aJ.onDoi(aM);
          } else {
            record[first2] = aM ? 1 : 0;
          }
        },
      }),
      element = tick.el.querySelector(".mk-tick-chu");
    for (let aM of [].concat(first)) {
      element.append(typeof aM == "string" ? aM : n("span", "mtm-g", aM.g));
    }
    list3.push(() => tick.datBat(Ht(record[first2])));
    return tick;
  }
  function buildGiua(vao, second, aI) {
    let input = getInput({
      w: 110,
      h: 80,
      toiDa: 4,
      giaTri: "0",
      vao: vao,
      onDoi: (aK) => {
        let aL = u(aK, aI);
        if (aL !== aK) {
          input.datGiaTri(aL);
        }
        record[second] = parseInt(aL, 10) || 0;
      },
    });
    input.el.classList.add("is-giua", "mtm-so");
    input.input.inputMode = "numeric";
    list3.push(() => input.datGiaTri(String(record[second] || 0)));
    return input;
  }
  function a6(aG, aH) {
    let x = 0,
      y = 0;
    for (
      let offsetParent = aG;
      offsetParent && offsetParent !== aH;
      offsetParent = offsetParent.offsetParent
    ) {
      x += offsetParent.offsetLeft;
      y += offsetParent.offsetTop;
    }
    return { x: x, y: y };
  }
  function buildDien(noi, vao, aI) {
    let aJ = n("button", "mk-dien mtm-tha" + (aI.giua ? " is-giua" : ""));
    aJ.type = "button";
    aJ.dataset.vlTap = "1";
    let thaChuElement = n("span", "mtm-tha-chu");
    aJ.append(thaChuElement, n("i", "mtm-tha-mui"));
    let aL = () => {
      let aM = aI.ds().find((item) => item.value === aI.lay());
      thaChuElement.textContent = aM ? aM.show : aI.trong || "";
    };
    aJ.addEventListener("click", () => {
      let aM = aI.ds();
      if (aM.length === 0) {
        return;
      }
      let aN = a6(aJ, noi.el),
        w = Math.max(aJ.offsetWidth, 300),
        count = Math.min(aM.length, 5),
        h = count * 80 + 16,
        y = aN.y + aJ.offsetHeight + 2;
      if (y + h > 712) {
        y = Math.max(8, aN.y - h - 2);
      }
      let cheElement = n("div", "mtm-che"),
        xem = getXem({ x: aN.x + aJ.offsetWidth - w, y: y, w: w, h: h, kieu: "toi" });
      xem.classList.add("mtm-menu");
      let aU = () => {
        cheElement.remove();
        xem.remove();
      };
      cheElement.addEventListener("click", aU);
      let index = aM.findIndex((item) => item.value === aI.lay());
      noi.el.append(cheElement, xem);
      let area = getArea({
        x: 8,
        y: 8,
        w: w - 16,
        h: count * 80,
        dongCao: 80,
        ds: aM,
        chon: index,
        vao: xem,
        veDong: (aX, aY, aZ) => {
          aZ.textContent = aX.show;
        },
        onChon: (aX) => {
          aI.dat(aX.value);
          aL();
          aU();
        },
      });
      area.datDs(aM);
      area.datChon(index);
      if (index >= 0) {
        area.cuonToi(index);
      }
    });
    vao.append(aJ);
    list3.push(aL);
    return { ve: aL };
  }
  function buildNoi(tieuDe, aH, onDong) {
    let win = getWin({
      tieuDe: tieuDe,
      x: 560,
      y: 26,
      w: 680,
      h: 688,
      tieuDeW: 385,
      ten: "mtm mbq-nua mk-full " + aH,
      onDong: onDong,
    });
    win.noi = getNoi("mbq-noi", win.cs);
    return win;
  }
  function buildDs(noi) {
    let noi2 = getNoi("mk-ds mk-bang mtm-cuon", noi),
      noi3 = getNoi("mtm-cuon-view", noi2),
      noi4 = getNoi("mtm-cot", noi3),
      scroll = new Scroll({ parent: noi2, viewport: noi3, content: noi4, x: 0, y: 0, height: 300 });
    return { cot: noi4, el: noi2, cap: () => scroll.update(noi4.offsetHeight, true) };
  }
  let noi = buildNoi(LABELS["智能托管打怪设置"], "mtm-chinh", () => aE()),
    the = getThe({
      ds: ["Bế quan", "Treo máy"],
      x: 0,
      y: 0,
      buoc: 190,
      vao: getNoi("mbq-hang-the", noi.noi),
      chon: 1,
      onChon: (aG) => {
        the.datChon(1);
        if (aG === 0) {
          noi.an();
          aE();
          bus.emit("biguan:open");
        }
      },
    }),
    noi2 = getNoi("mtm-than", noi.noi),
    noi3 = getNoi("mtm-ray", noi2),
    noi4 = getNoi("mtm-trang", noi2),
    list4 = [buildDs(noi4), buildDs(noi4), buildDs(noi4)],
    [first, cot, vao] = list4.map((item) => item.cot),
    list5 = [],
    ak = 0,
    buildRayDau = (aG) => getNoi("mtm-ray-dau", noi3, aG),
    buildKdThe = (aG, aH) => {
      let kdTheElement = buildAn(n("button", "mk-kd-the mtm-the"));
      kdTheElement.type = "button";
      kdTheElement.dataset.vlTap = "1";
      kdTheElement.append(buildChu(aG, "the-trai"));
      kdTheElement.addEventListener("click", () => buildChon(aH));
      noi3.append(kdTheElement);
      list5.push(kdTheElement);
    };
  buildRayDau("Tự đánh");
  buildKdThe("Cơ bản", 0);
  buildKdThe("Mở rộng", 1);
  buildRayDau("Khác");
  buildKdThe("Nhiệm vụ & hoạt động", 2);
  let vao2 = null;
  function buildChon(aG) {
    ak = aG;
    list5.forEach((item, index) => {
      item.classList.toggle("is-chon", index === aG);
      item.firstChild.className = "mk-chu mk-chu--the-trai" + (index === aG ? "-chon" : "");
    });
    list4.forEach((item, index) => item.el.classList.toggle("hidden", index !== aG));
    list4[aG].cap();
    if (vao2) {
      vao2.classList.toggle("hidden", aG === 2);
    }
  }
  getNoi("mtm-muc", first, "Tấn công dùng");
  let vao3 = buildHang(first);
  buildT(vao3, "Nhân vật");
  buildDien(noi, vao3, {
    ds: () => list,
    lay: () => charSkill,
    dat: (aG) => {
      charSkill = aG;
    },
  });
  vao3 = buildHang(first);
  buildT(vao3, "Thú cưỡi");
  buildDien(noi, vao3, {
    ds: () => list2,
    lay: () => mountSkill,
    dat: (aG) => {
      mountSkill = aG;
    },
  });
  vao3 = buildHang(first);
  buildT(vao3, "Phạm vi đánh", "mtm-ngoc mtm-gian");
  buildGiua(vao3, "afkRangeCount", VALUE_99);
  buildT(vao3, "ô", "mtm-ngoc mtm-don-vi");
  vao3 = buildHang(first);
  buildT(vao3, "Thời gian đánh", "mtm-ngoc mtm-gian");
  buildGiua(vao3, "afkTime", VALUE_500);
  buildT(vao3, "phút", "mtm-ngoc mtm-don-vi");
  buildG(first, LABELS[AUTO_FIGHT_PANEL + "自动战斗结束后"], "isAfkOverComeback");
  buildG(first, LABELS[AUTO_FIGHT_PANEL + "自动战斗时"], "isHideBoss");
  buildG(first, LABELS[AUTO_FIGHT_PANEL + "人物死亡后"], "isAutoUseFlower");
  buildG(first, LABELS[AUTO_FIGHT_PANEL + "装备耐久为零时自动使用打磨石修理"], "isAutoUseDaMoShi");
  getNoi("mtm-muc", first, "Võ công hỗ trợ");
  let noi5 = getNoi("mtm-luoi", first);
  Nt.forEach(([first, second]) => buildG(noi5, LABELS[second], first));
  buildG(first, "Dùng tất cả võ công hỗ trợ", "isAutoUseAllSKill", {
    onDoi: (aG) => {
      record.isAutoUseAllSKill = aG ? 1 : 0;
      for (let [first] of Nt) {
        record[first] = aG ? 1 : 0;
      }
      a2();
    },
  });
  let buildGian = (aG, onBam) => {
      let vao = buildHang(cot);
      buildT(vao, aG, "mtm-gian mtm-xuong");
      buildNut({
        chu: "Thiết lập",
        kieu: "to",
        w: 180,
        h: 80,
        vao: vao,
        onBam: onBam,
      }).classList.add("mtm-tl");
    },
    pop = buildPop("Tự dùng vật phẩm hỗ trợ");
  [
    ["isSupplyHP", "hpCount", "hpType", "Sinh lực"],
    ["isSupplyMP", "mpCount", "mpType", "Nội lực"],
    ["isSupplySP", "spCount", "spType", "Thể lực"],
  ].forEach(([first, second, third, fourth]) => {
    let vao = buildHang(pop.cot);
    buildG(vao, fourth + " thấp hơn", first).el.classList.add("mtm-gian");
    buildGiua(vao, second, VALUE_100);
    buildT(vao, "%", "mtm-don-vi");
    let noi = buildHang(pop.cot, "mtm-thut");
    buildT(noi, "tự động dùng thuốc", "mtm-gian");
    buildDien(pop, noi, {
      giua: true,
      ds: () => [
        { value: 1, show: LABELS["从小到大"] },
        { value: 2, show: LABELS["从大到小"] },
      ],
      lay: () => ([1, 2].includes(record[third]) ? record[third] : null),
      dat: (aM) => {
        record[third] = aM;
      },
    });
  });
  getNoi("mtm-vach", pop.cot);
  buildG(pop.cot, ["Tự dùng ", { g: "[Kinh Nghiệm Đơn]" }, " x2 cho nhân vật"], "isAutoUseCharExp");
  buildG(pop.cot, ["Tự dùng ", { g: "[Chân Khí Đơn]" }, " x2 cho nhân vật"], "isAutoUseCharZhenqi");
  buildG(
    pop.cot,
    ["Tự dùng ", { g: "[Kinh Nghiệm Đơn]" }, " x2 cho thú cưỡi"],
    "isAutoUseMountExp",
  );
  let pop2 = buildPop("Tự nhặt đồ");
  buildG(pop2.cot, "Nhặt trang bị", "isAutoPickUpEquip");
  let buildGian2 = (aG, aH) => {
    let noi = buildHang(pop2.cot);
    buildT(noi, aG, "mtm-gian");
    buildDien(pop2, noi, { giua: true, ...aH });
  };
  buildGian2("Cấp trang bị", {
    ds: () =>
      v().map((item) => ({
        value: item,
        show: item === 0 ? LABELS["全部等级"] : item + LABELS[AUTO_FIGHT_PANEL + "级以上"],
      })),
    lay: () => record.equipLevel,
    dat: (equipLevel) => {
      record.equipLevel = equipLevel;
    },
  });
  buildGian2("Môn phái", {
    ds: () =>
      [
        LABELS["全门派"],
        LABELS["少林派"],
        LABELS["全真教"],
        LABELS["古墓派"],
        LABELS["桃花岛"],
      ].map((show, index) => ({ value: index, show: show })),
    lay: () => record.equipMenpai,
    dat: (equipMenpai) => {
      record.equipMenpai = equipMenpai;
    },
  });
  buildGian2("Phẩm chất tối thiểu", {
    ds: () =>
      [
        LABELS["全部品质"],
        LABELS["白品以上"],
        LABELS["蓝品以上"],
        LABELS["绿品以上"],
        LABELS["紫品以上"],
      ].map((show, index) => ({ value: index, show: show })),
    lay: () => record.equipPinZhi,
    dat: (equipPinZhi) => {
      record.equipPinZhi = equipPinZhi;
    },
  });
  getNoi("mtm-vach", pop2.cot);
  let noi6 = getNoi("mtm-luoi", pop2.cot);
  [
    [LABELS["拾取任务品"], "isAutoPickUpTask"],
    [LABELS["拾取材料"], "isAutoPickUpCaiLiao"],
    [LABELS["拾取药品"], "isAutoPickUpDrug"],
    [LABELS["拾取其他"], "isAutoPickUpOther"],
    [LABELS["拾取铜币"], "isAutoPickUpMoney"],
  ].forEach(([first, second]) => buildG(noi6, first, second));
  let pop3 = buildPop("Thiết lập thao tác"),
    tick = getTick({
      chu: "Tự động khinh công",
      vao: pop3.cot,
      bat: M("autoJumpDodge"),
      onDoi: (aG) => Ut("autoJumpDodge", aG && M("autoActionPk")),
    });
  buildGian("Tự sử dụng vật phẩm hỗ trợ", () => pop.hien());
  buildGian("Tự nhặt đồ", () => pop2.hien());
  let vao4 = buildHang(cot),
    tick2 = getTick({
      chu: "Thiết lập thao tác trong giao tranh",
      vao: vao4,
      bat: M("autoActionPk"),
      onDoi: (aG) => Ut("autoActionPk", aG),
    });
  tick2.el.classList.add("mtm-gian", "mtm-xuong");
  buildNut({
    chu: "Thiết lập",
    kieu: "to",
    w: 180,
    h: 80,
    vao: vao4,
    onBam: () => pop3.hien(),
  }).classList.add("mtm-tl");
  list3.push(() => {
    tick2.datBat(M("autoActionPk"));
    tick.datBat(M("autoJumpDodge"));
  });
  let aB = () => z.game.auto && z.game.auto.tuLamNv,
    ticks = [];
  [
    ["ngay", "Làm nhiệm vụ ngày"],
    ["tuan", "Làm nhiệm vụ tuần"],
    ["", "Làm nhiệm vụ chính tuyến & phụ tuyến"],
    ["", "Vượt ải nhanh"],
    ["", "Vận tiêu nhanh"],
    ["", "Tự động săn Boss thế giới"],
    ["", "Tự động săn Sóc báu"],
    ["", "Tự động báo danh sự kiện"],
  ].forEach(([first, second]) => {
    let tick = getTick({
      chu: first ? second : second + " (Sắp mở)",
      vao: vao,
      tat: !first,
      onDoi: (aJ) => {
        let aK = aB();
        if (aJ) {
          ticks.forEach((tick2) => tick2 !== tick && tick2.datBat(false));
        }
        if (aK) {
          aK.chon = aJ ? first : aK.chon === first ? "" : aK.chon;
        }
      },
    });
    if (first) {
      ticks.push(tick);
    } else {
      tick.el.classList.add("mtm-sap-mo");
    }
  });
  list3.push(() =>
    ticks.forEach((tick, index) => tick.datBat(!!aB() && aB().chon === ["ngay", "tuan"][index])),
  );
  vao2 = getNoi("mbq-hang-nut", noi.noi);
  buildNut({
    chu: LABELS["停止挂机"],
    kieu: "to",
    w: 200,
    h: 80,
    vao: vao2,
    onBam: () => handlers.onStop(),
  });
  buildNut({
    chu: LABELS["开始挂机"],
    kieu: "to",
    w: 200,
    h: 80,
    vao: vao2,
    onBam: () => {
      handlers.onStart(record2.read());
      let aG = aB();
      if (aG) {
        aG.batTuTick();
      }
    },
  });
  function buildPop(tieuDe) {
    let noi = buildNoi(tieuDe, "mtm-pop"),
      aI = buildDs(noi.noi);
    noi.cot = aI.cot;
    buildNut({
      chu: "Xác nhận",
      kieu: "vang",
      w: 240,
      h: 80,
      vao: getNoi("mbq-hang-nut mtm-giua", noi.noi),
      onBam: () => noi.an(),
    });
    let hien = noi.hien;
    noi.hien = () => {
      hien();
      aI.cap();
    };
    return noi;
  }
  function aE() {
    pop.an();
    pop2.an();
  }
  let record2 = {
    root: noi.el,
    body: noi.el,
    get visible() {
      return noi.mo;
    },
    open() {
      noi.hien();
      buildChon(ak);
    },
    close() {
      noi.an();
      aE();
    },
    setCharSkills(charSkills) {
      list = charSkills.map((charSkill) => ({ value: charSkill.id, show: charSkill.name }));
      let aH = (charSkill) => list.some((item) => item.value === charSkill),
        charSkill2 = record.charSkill != null ? record.charSkill : 50000;
      charSkill = aH(charSkill2)
        ? charSkill2
        : aH(50000)
          ? 50000
          : list.length
            ? list[0].value
            : null;
      a2();
    },
    setRideSkills(rideSkills) {
      list2 = rideSkills.map((rideSkill) => ({ value: rideSkill.id, show: rideSkill.name }));
      mountSkill =
        rideSkills.length &&
        record.mountSkill != null &&
        list2.some((item) => item.value === record.mountSkill)
          ? record.mountSkill
          : null;
      a2();
    },
    write(cfg) {
      record = { ...cfg };
      a2();
    },
    read() {
      let record2 = { ...record };
      for (let aH of ["hpType", "mpType", "spType"]) {
        record2[aH] = [1, 2].includes(record2[aH]) ? record2[aH] : 2;
      }
      record2.charSkill = charSkill !== null ? charSkill : record2.charSkill || 50000;
      if (mountSkill !== null) {
        record2.mountSkill = mountSkill;
      }
      for (let key of Object.keys(record2)) {
        if (typeof record2[key] == "boolean") {
          record2[key] = record2[key] ? 1 : 0;
        }
      }
      return record2;
    },
  };
  return record2;
}
export { Jt as dung };
