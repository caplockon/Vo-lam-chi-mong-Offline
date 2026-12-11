import "./1-get-goi.js";
import {
  H as LABELS3,
  I as buildText,
  J as buildC,
  K as head,
  L as buildWindow,
  O as k,
  P as m,
  c as NUMBERS,
  g as getTextContent,
} from "../war-mount-window.js";
import {
  c as getRoot,
  d as r,
  i as getWoundFrame,
  l as buildIbtn,
  p as v,
} from "../../ui-kit/drawer-controls.js";
import { a as w } from "../../ui-kit/title-tooltip.js";
import {
  B,
  Et,
  LABELS2,
  VALUE_116,
  VALUE_22,
  VALUE_222,
  VALUE_25,
  VALUE_38,
  VALUE_44,
  VALUE_469,
  VALUE_48,
  VALUE_640,
  VALUE_790,
  VALUE_80,
  buildGoiNhac,
  buildLock,
  nameX,
  y,
} from "./1-get-goi.js";
var M = [
  { label: LABELS2.HO_PHAP, sub: "Cấp của Trợ Chiến", mode: NUMBERS.HO_PHAP, hero: true },
  { label: LABELS2.GOI, sub: "Miễn phí · Premium · VIP", mode: NUMBERS.NONE, goi: true },
  { label: LABELS2.TONG_QUAT, sub: "Thiết lập chung", mode: NUMBERS.NONE },
  { label: LABELS2.NHAT_TRINH, sub: "Một nút cả ngày", mode: NUMBERS.NHAT_TRINH },
  { label: LABELS2.PHO_BAN, sub: "Tự vượt các phó bản", mode: NUMBERS.PHO_BAN },
  { label: LABELS2.TRAIN, sub: "Treo máy nhiều bãi", mode: NUMBERS.TRAIN },
  { label: LABELS2.VAN_TIEU, sub: "Áp tiêu cá nhân", mode: NUMBERS.VAN_TIEU },
  { label: LABELS2.NHIEM_VU, sub: "Ngày · tuần · chính · phụ", mode: NUMBERS.NHIEM_VU },
  { label: LABELS2.SAT_TRAN, sub: "Auto PK · liên trảm", mode: NUMBERS.SAT_TRAN },
  { label: LABELS2.TRUY_KICH, sub: "Dí đánh kẻ thù", mode: NUMBERS.TRUY_KICH },
  { label: LABELS2.AN_OAN, sub: "Sổ thù · đánh trả", mode: NUMBERS.AN_OAN },
  { label: LABELS2.SAN_LUNG, sub: "Sóc · Boss · Mông Cổ", mode: NUMBERS.SAN_LUNG },
  { label: LABELS2.HANH_TRANG, sub: "Dọn túi tự động", mode: NUMBERS.HANH_TRANG },
  { label: LABELS2.HIEN_THI, sub: "Zoom · giảm lag", mode: NUMBERS.HIEN_THI },
  { label: "Bí kíp mới", sub: "Sắp ra mắt", mode: NUMBERS.NONE, locked: true },
];
function Zt(info) {
  let map = new Map();
  if (info && info.on) {
    for (let feature of info.features) {
      if (feature.the) {
        map.set(feature.the, Math.max(map.get(feature.the) || 0, feature.goi));
      }
    }
  }
  return (I) => map.get(I.label) || 0;
}
function It(info, tier, feature) {
  let tier2 = Zt(info)(feature);
  return tier2 > tier ? "Cần gói " + B(info, tier2).ten : "";
}
function ge(mode) {
  let G = mode !== NUMBERS.NONE ? M.find((item) => item.mode === mode && !item.locked) : null;
  return G ? G.label : LABELS2.PHO_BAN;
}
function buildMw(I, opts) {
  let desk = !document.documentElement.classList.contains("vl-mw");
  m(desk);
  let w2 = desk ? VALUE_116 : 178,
    VALUE_802 = desk ? VALUE_80 : 88,
    a1 = VALUE_802 + 8,
    head2 = desk ? k.H : 440,
    x = desk ? nameX + w2 + 6 : 196,
    win = buildWindow(I, {
      title: "Trợ Chiến",
      w: desk ? VALUE_640 : VALUE_790,
      h: desk ? VALUE_469 : 34 + y + head2 + 10,
      className: desk ? "tc-main tc-nb" : "tc-main",
      onClose: opts.onClose,
    }),
    body = win.body,
    root = getRoot("div", "tc-free-chip tc-free-badge tc-fs-11 t-bold"),
    a7 = Math.floor((head - 18) / 2);
  root.style.right = 19 + a7 + 12 + "px";
  root.style.top = Math.round((head - 1 - 20) / 2) + "px";
  v(root, true);
  win.root.appendChild(root);
  let root2 = getRoot("div", "tc-free-chip tc-free-badge tc-goi-badge tc-fs-11 t-bold");
  root2.style.right = root.style.right;
  root2.style.top = root.style.top;
  v(root2, true);
  root2.addEventListener("click", () => record.showTab(LABELS2.GOI));
  win.root.appendChild(root2);
  let helpButton = buildIbtn({ skin: "helpBtn" }, "Xem lại giới thiệu Trợ Chiến", () => {
    if (opts.onHelp) {
      opts.onHelp();
    }
  });
  helpButton.classList.add("tc-help");
  r(helpButton, 10, Math.floor((head - 25) / 2), 25, 25);
  win.root.appendChild(helpButton);
  let woundFrame = getWoundFrame("box", nameX, y, w2, head2);
  woundFrame.classList.add("tc-sidebar");
  body.appendChild(woundFrame);
  let woundFrame2 = getWoundFrame("canvas1", 3, 3, w2 - 6, VALUE_802 - 6);
  woundFrame2.classList.add("tc-hero");
  let x2 = desk ? 10 : 77,
    text = buildText("HỘ PHÁP", 10, LABELS3.GOLD, true, { x: x2, y: 7 }),
    text2 = buildText("Hộ Vệ Tập Sự", 12, LABELS3.GOLD_LIGHT, true, { x: x2, y: desk ? 19 : 21 }),
    text3 = buildText("Cấp 1", 10, LABELS3.PAPER, true, { x: x2, y: desk ? 33 : 38 }),
    w3 = desk ? w2 - 6 - 2 * x2 - 2 : w2 - 92,
    progressElement = r(getRoot("div", "tc-progress"), x2, desk ? 48 : 55, w3, 6),
    root3 = getRoot("div", "tc-progress-fill");
  progressElement.appendChild(root3);
  let name = buildText("Đang nghỉ ngơi", 10, LABELS3.PAPER_DIM, false, {
    x: 1,
    y: VALUE_802 - (desk ? 20 : 18) - 3,
    w: w2 - 8,
    align: "center",
  });
  woundFrame2.append(text, text2, text3, progressElement, name);
  woundFrame.appendChild(woundFrame2);
  let heroLineElement = r(getRoot("div", "tc-hero-line"), 16, VALUE_802 + 2, w2 - 32, 1);
  woundFrame.appendChild(heroLineElement);
  let list = [],
    index = -1,
    none = NUMBERS.NONE,
    info = null,
    tier = 0,
    aq = () => !!(info && info.on),
    index2 = M.findIndex((item) => item.goi),
    root4 = buildLock();
  r(root4, desk ? w2 - 26 : 10, 10);
  v(root4, true);
  woundFrame2.appendChild(root4);
  let au = (index) => az(index, true);
  M.forEach((feature, index) => {
    if (feature.hero) {
      woundFrame2.classList.add("tc-clickable");
      woundFrame2.addEventListener("click", () => au(index));
      list.push(null);
      return;
    }
    let root = getRoot(
      "div",
      "tc-item" + (feature.locked ? " is-locked" : "") + (feature.goi ? " tc-goi-item" : ""),
    );
    root.style.left = desk ? "9px" : "6px";
    root.style.width = w2 - (desk ? 18 : 12) + "px";
    let name = buildText(feature.label, 12, feature.locked ? LABELS3.GREY : LABELS3.PAPER, true, {
        x: desk ? 18 : 33,
        y: 4,
      }),
      sub = buildText(feature.sub, 10, LABELS3.PAPER_DIM, false, { x: 45, y: 21 }),
      lock = buildLock();
    lock.style.left = desk ? "5px" : "14px";
    let need = buildText("", 10, LABELS3.GOLD, true, {
      x: w2 - 12 - 66,
      y: 6,
      w: 62,
      align: "right",
    });
    if (desk) {
      need.style.display = "none";
    }
    need.classList.add("tc-nowrap");
    root.append(name, sub, lock, need);
    if (!feature.locked) {
      root.addEventListener("click", () => au(index));
    }
    woundFrame.appendChild(root);
    list.push({ row: root, name: name, sub: sub, lock: lock, need: need, feature: feature });
  });
  function buildMwCompact() {
    let aB = a1,
      mwCompactElement = document.documentElement.classList.contains("vl-mw-compact"),
      VALUE_442 = mwCompactElement ? VALUE_44 : desk ? VALUE_22 : VALUE_25,
      VALUE_482 = mwCompactElement ? VALUE_48 : desk ? VALUE_222 : VALUE_38,
      aF = (VALUE_482 - (desk ? VALUE_222 : VALUE_38)) / 2;
    list.forEach((item, index2) => {
      if (!item) {
        return;
      }
      let feature = item.feature;
      v(item.row, !!feature.goi && !aq());
      if (feature.goi && !aq()) {
        return;
      }
      let aL = It(info, tier, feature),
        VALUE_48 = index2 === index ? VALUE_482 : VALUE_442;
      v(item.lock, !aL);
      item.lock.style.top = Math.round((VALUE_48 - 10) / 2) + "px";
      item.need.textContent = aL.replace("Cần gói ", "");
      item.need.style.top = Math.round((VALUE_48 - 14) / 2) + "px";
      w(item.row, aL ? aL + ". Bấm để xem thử thẻ này." : "");
      item.row.classList.toggle("is-need", !!aL);
      let aN = index2 === index,
        VALUE_483 = aN ? VALUE_482 : VALUE_442;
      item.row.style.top = aB + "px";
      item.row.style.height = VALUE_483 + "px";
      item.row.classList.toggle("is-selected", aN);
      item.name.style.left = desk ? "18px" : (aN ? 44 : 33) + "px";
      item.name.style.top = (aN && !desk ? 3 + aF : Math.round((VALUE_483 - 18) / 2)) + "px";
      item.sub.style.top = 21 + aF + "px";
      v(item.sub, !aN || desk);
      let aP = !feature.locked && feature.mode > 0 && feature.mode === none,
        paper = LABELS3.PAPER;
      if (feature.locked) {
        paper = LABELS3.GREY;
      } else {
        if (aL) {
          paper = LABELS3.PAPER_DIM;
        } else {
          if (aN) {
            paper = LABELS3.GOLD_LIGHT;
          } else {
            if (aP) {
              paper = LABELS3.JADE;
            }
          }
        }
      }
      buildC(item.name, feature.label, paper);
      aB += VALUE_483;
    });
    woundFrame2.classList.toggle("is-selected", index === 0);
    let aG = It(info, tier, M[0]);
    v(root4, !aG);
    w(woundFrame2, aG ? aG + ". Bấm để xem thử thẻ này." : "");
    if (none === NUMBERS.NONE) {
      buildC(name, aG || "Đang nghỉ ngơi", aG ? LABELS3.GOLD : LABELS3.PAPER_DIM);
    }
    let aH = index >= 0 ? It(info, tier, M[index]) : "";
    goiNhac.set(aH);
    contentElement.classList.toggle("is-goi-khoa", !!aH);
  }
  let contentElement = r(getRoot("div", "tc-content"), x, y, k.W, head2);
  body.appendChild(contentElement);
  let goiNhac = buildGoiNhac(() => record.showTab(LABELS2.GOI));
  r(goiNhac.root, 0, 0, k.W, k.BH);
  contentElement.appendChild(goiNhac.root);
  let map = new Map();
  function az(index2, aC) {
    if (
      index2 < 0 ||
      index2 >= M.length ||
      M[index2].locked ||
      (M[index2].goi && !aq()) ||
      (aC && index2 === index)
    ) {
      return;
    }
    index = index2;
    buildMwCompact();
    let label = M[index2].label;
    for (let [first, second] of map) {
      v(second.root, first !== label);
    }
    let aE = map.get(label);
    if (aE && aE.onShow) {
      aE.onShow();
    }
    if (label !== LABELS2.TONG_QUAT) {
      opts.onTabOpen(label);
    }
  }
  let record = {
    win: win,
    get visible() {
      return win.visible;
    },
    open() {
      win.open();
    },
    close() {
      win.close();
    },
    addTab(aB, aC) {
      map.set(aB, aC);
      v(aC.root, true);
      contentElement.appendChild(aC.root);
    },
    showTab(aB) {
      let index = M.findIndex((item) => item.label === aB && !item.locked);
      az(index >= 0 ? index : M.findIndex((item) => item.label === LABELS2.TONG_QUAT), false);
    },
    rowOf(anchor) {
      let index = M.findIndex((item) => item.label === anchor);
      return index < 0 ? null : M[index].hero ? woundFrame2 : list[index] ? list[index].row : null;
    },
    helpButton: helpButton,
    get currentTab() {
      return index >= 0 ? M[index].label : LABELS2.TONG_QUAT;
    },
    setStatus(status) {
      none = status.isRunning ? status.mode : NUMBERS.NONE;
      buildC(
        name,
        status.isRunning ? "Đang lo " + getTextContent(status.mode) : "Đang nghỉ ngơi",
        status.isRunning ? LABELS3.JADE : LABELS3.PAPER_DIM,
      );
      buildMwCompact();
      record.tickGoi();
      for (let aC of map.values()) {
        if (aC.setStatus) {
          aC.setStatus(status);
        }
      }
    },
    setFree(aB, aC, aD) {
      root.textContent = aC ? "MIỄN PHÍ ĐẾN " + aC : "TẠM MIỄN PHÍ";
      w(
        root,
        aD || "Trợ Chiến đang trong thời gian miễn phí thử nghiệm. Hết thời hạn sẽ tính phí.",
      );
      v(root, !aB);
    },
    setGoi(record2, tier2) {
      info = record2;
      tier = tier2;
      buildMwCompact();
      record.tickGoi();
      if (!aq() && index === index2) {
        record.showTab(LABELS2.TONG_QUAT);
      }
    },
    get goiTier() {
      return tier;
    },
    tickGoi() {
      v(root2, !aq());
      if (aq()) {
        root2.textContent = Et(info, none !== NUMBERS.NONE).toUpperCase();
        root2.classList.toggle("is-vip", tier === 2);
      }
    },
    setHoPhap(hoPhapLevel, textContent, levelRate) {
      text2.textContent = textContent;
      text3.textContent = "Cấp " + hoPhapLevel;
      if (levelRate !== undefined) {
        root3.style.width = Math.round(w3 * Math.max(0, Math.min(1, levelRate))) + "px";
      }
    },
  };
  return record;
}
export { It, M, buildMw, ge };
