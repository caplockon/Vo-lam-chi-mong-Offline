import "./094-build-wrap.js";
import { c as buildQ0, e as vp } from "../war-mount/war-mount-announcements.js";
import {
  E as xj,
  H as LABELS64,
  I as buildText,
  J as buildC,
  M as buildBanner,
  N as buildToggle,
  O as Ap,
  T as buildSection,
  U as Bj,
} from "../war-mount/war-mount-window.js";
import {
  c as getRoot2,
  d as a7q,
  i as getWoundFrame,
  k as getClaim2,
  l as buildIbtn,
  p as a7C,
  q as getSrc3,
} from "../ui-kit/drawer-controls.js";
import { d as agN } from "../ui-kit/item-tooltip-bindings.js";
import { a as agO } from "../ui-kit/art-button.js";
import { V as Scroll } from "../ui-kit/art-loader.js";
var VALUE_247 = 24;
var w10 = 66;
var VALUE_248 = 24;
var section = 10;
var VALUE_300014 = 3000;
var NUMBERS45 = Object.freeze({
  REACT_MASK: 3,
  NONE: 0,
  COUNTER: 1,
  AVOID: 2,
  AUTO_TRUY_KICH: 4,
  ALERT: 8,
});
var Prt = [
  [NUMBERS45.NONE, "Mặc kệ", "Cứ tiếp tục việc đang làm."],
  [
    NUMBERS45.COUNTER,
    "Đánh trả",
    "Bật PK Toàn đánh lại tới khi đối thủ gục hoặc thôi đánh, rồi trả PK cũ.",
  ],
  [NUMBERS45.AVOID, "Lánh mặt", "Đang Train quái thì đổi sang bãi khác."],
];
function getAnOan(al1) {
  let { W: w, H: h, desk } = Ap,
    y = Ap.BH + 8,
    al6 = h - 6,
    nameX = desk ? 4 : 6,
    w2 = desk ? 220 : 230,
    nameX2 = nameX + w2 + (desk ? 4 : 6),
    w3 = desk ? w - nameX2 - 4 : 336,
    alb = desk ? 68 : 48,
    tabElement = a7q(getRoot2("div", "tc-tab"), 0, 0, w, h);
  tabElement.appendChild(Bj(w, h));
  tabElement.appendChild(
    buildBanner(
      w,
      72,
      "SỔ ÂN OÁN",
      "Ai hạ ta, sổ ghi không sót. Bị đánh lúc treo máy, tự liệu đối phó.",
      ["ÂN OÁN", "Phân minh"],
    ).root,
  );
  let info = { isEnabled: true, flags: NUMBERS45.ALERT, maxEntries: 20, entries: [] },
    none = NUMBERS45.NONE,
    set = new Set(),
    alg = false,
    timer = 0,
    w4 = w2 - 12,
    y2 = y + VALUE_248 + 2,
    alk = Prt.map(([first, name, name2]) => {
      let head = desk ? 56 : 52,
        row = a7q(getRoot2("div", "tc-chip tc-react"), nameX + 6, y2, w4, head),
        radio = a7q(getRoot2("div", "tc-radio"), 7, 8, 110, 18);
      radio.append(
        getRoot2("div", "tc-radio-box"),
        buildText(name, 12, LABELS64.PAPER, true, { x: 18, y: 0 }),
      );
      let noteText = buildText(name2, 10, LABELS64.PAPER_DIM, false, { x: 27, y: 25, w: w4 - 33 });
      row.append(radio, noteText);
      row.addEventListener("click", () => {
        if (info.isEnabled && none !== first) {
          none = first;
          buildSelected();
          alD();
        }
      });
      y2 += head + (desk ? 3 : 5);
      return { value: first, row: row, radio: radio, noteText: noteText };
    }),
    all = y2 - (desk ? 3 : 5) + 6;
  tabElement.appendChild(buildSection(nameX, y, w2, all - y, "Khi bị tấn công").root);
  for (let alK of alk) {
    tabElement.appendChild(alK.row);
  }
  let y3 = all + 6;
  tabElement.appendChild(buildSection(nameX, y3, w2, al6 - y3, "Tùy chọn").root);
  let toggle = buildToggle("Tự đưa kẻ hạ mình vào Truy kích", w2 - 24, () => alD());
  a7q(toggle.root, nameX + 12, y3 + VALUE_248 + 6);
  let toggle2 = buildToggle("Báo ngay khi bị tấn công lúc Trợ Chiến chạy", w2 - 24, () => alD());
  toggle2.root.classList.add("tc-toggle-wrap");
  a7q(toggle2.root, nameX + 12, y3 + VALUE_248 + 30);
  let text = buildText("", 10, LABELS64.PAPER_DIM, false, {
    x: nameX + 12,
    y: al6 - (desk ? 32 : 34),
    w: w2 - 24,
  });
  tabElement.append(toggle.root, toggle2.root, text);
  tabElement.appendChild(buildSection(nameX2, y, w3, al6 - y, "Sổ Ân Oán").root);
  let claim2 = getClaim2("smallButton", "XÓA SỔ", () => alG());
  claim2.classList.add("tc-fs-11", "t-bold");
  a7q(claim2, nameX2 + w3 - 8 - 66, y + (Ap.desk ? 6 : 4), 66, 20);
  let text2 = buildText("", 11, LABELS64.PAPER_DIM, false, {
      x: nameX2 + w3 - 8 - 66 - 96,
      y: y + (Ap.desk ? 8 : 6),
      w: 90,
      align: "right",
    }),
    y4 = y + VALUE_248 + 2,
    height = al6 - VALUE_247 - 4 - y4,
    alv = w3 - 16,
    viewport = a7q(getRoot2("div", "tc-view"), nameX2 + 8, y4, alv - 15, height),
    content = a7q(getRoot2("div", "tc-scroll"), 0, 0, alv - 15);
  viewport.appendChild(content);
  let text3 = buildText(
    "Sổ còn trống.\nKẻ nào hạ hiệp sĩ sẽ được ghi tên ở đây.",
    12,
    LABELS64.PAPER_DIM,
    false,
    { x: nameX2 + 20, y: y4 + height / 2 - 16, w: w3 - 40, align: "center" },
  );
  text3.classList.add("tc-pre");
  let ruleElement = a7q(getRoot2("div", "tc-rule"), nameX2 + 10, al6 - VALUE_247 - 1, w3 - 20, 1),
    text4 = buildText("", 11, LABELS64.PAPER_DIM, false, {
      x: nameX2 + 12,
      y: al6 - VALUE_247 + 3,
      w: w3 - 24,
      align: "center",
    });
  tabElement.append(claim2, text2, viewport, text3, ruleElement, text4);
  let scroll = new Scroll({
    parent: tabElement,
    viewport: viewport,
    content: content,
    x: nameX2 + 8 + alv - 15,
    y: y4,
    height: height,
  });
  function getFlags() {
    let alL = none & NUMBERS45.REACT_MASK;
    if (toggle.selected) {
      alL |= NUMBERS45.AUTO_TRUY_KICH;
    }
    if (toggle2.selected) {
      alL |= NUMBERS45.ALERT;
    }
    return alL;
  }
  function alD() {
    info.flags = getFlags();
    al1.save({ section: section, flags: info.flags });
  }
  function buildSelected() {
    for (let alL of alk) {
      let alM = alL.value === none;
      alL.row.classList.toggle("is-selected", alM);
      alL.row.classList.toggle("is-disabled", !info.isEnabled);
      alL.radio.classList.toggle("is-on", alM);
      alL.noteText.classList.toggle("tc-c-paper", alM);
      alL.noteText.classList.toggle("tc-c-paper-dim", !alM);
    }
  }
  function alF() {
    if (timer) {
      clearTimeout(timer);
      timer = 0;
    }
    claim2.textContent = "XÓA SỔ";
  }
  function alG() {
    if (!(!info.isEnabled || info.entries.length === 0 || alg)) {
      if (!timer) {
        claim2.textContent = "BẤM LẦN NỮA";
        timer = setTimeout(alF, VALUE_300014);
        return;
      }
      alF();
      alg = true;
      buildChip();
      al1.action(3, 0);
    }
  }
  function alH(alL, roleID) {
    if (!(!info.isEnabled || set.has(roleID) || alg)) {
      set.add(roleID);
      buildChip();
      al1.action(alL, roleID);
    }
  }
  function buildChip() {
    content.replaceChildren();
    let w = alv - 15;
    info.entries.forEach((entry, index) => {
      let alR = alg || set.has(entry.roleID),
        alS = a7q(
          getRoot2(
            "div",
            "tc-chip tc-ao-row" + (entry.isOnline ? " is-online" : "") + (alR ? " is-pending" : ""),
          ),
          0,
          index * alb + 1,
          w,
          alb - 4,
        ),
        alT = desk ? w - 18 - 27 : w - 39 - (w10 + 4 + 20 + 6) - 6,
        name = entry.isOnline
          ? entry.level > 0
            ? "Cấp " + entry.level
            : "Trực tuyến"
          : entry.level > 0
            ? "Ngoại tuyến · Cấp " + entry.level
            : "Ngoại tuyến",
        text = buildText(
          desk ? entry.name : entry.name + "\x20\x20",
          13,
          entry.isOnline ? LABELS64.GOLD_LIGHT : LABELS64.GREY,
          true,
          { x: 12, y: 0, w: desk ? w - 12 - 6 : alT + 27 },
        );
      text.classList.add("tc-nowrap");
      if (desk) {
        let text = buildText(name, 10, entry.isOnline ? LABELS64.JADE : LABELS64.GREY, false, {
          x: 12,
          y: 19,
          w: w - 12 - (w10 + 4 + 19 + 6) - 4,
        });
        text.classList.add("tc-nowrap");
        alS.appendChild(text);
      } else {
        text.appendChild(
          getRoot2("span", "tc-fs-10 " + (entry.isOnline ? "tc-c-jade" : "tc-c-grey"), name),
        );
      }
      let root = getRoot2("div", "tc-text tc-fs-11 tc-nowrap");
      a7q(root, 12, desk ? 37 : 16);
      root.style.width = alT + 27 + "px";
      root.append(
        getRoot2("span", "tc-c-warn", "Hạ ta " + entry.killedMe + " lần"),
        getRoot2("span", "tc-c-paper-dim", " · "),
        getRoot2(
          "span",
          entry.revenge > 0 ? "tc-c-jade" : "tc-c-paper-dim",
          entry.revenge > 0 ? "Đã báo thù " + entry.revenge + " lần" : "Chưa báo thù",
        ),
      );
      let alX = [entry.lastTime, entry.mapName].filter(Boolean),
        text2 = buildText(
          alX.length > 0 ? "Lần cuối: " + alX.join(" · ") : "Chưa rõ lần cuối",
          10,
          LABELS64.GREY,
          false,
          { x: 12, y: desk ? 52 : 30, w: alT + 27 },
        );
      text2.classList.add("tc-nowrap");
      let claim2 = getClaim2("smallButton", entry.inTruyKich ? "ĐANG TRUY" : "TRUY KÍCH", () =>
        alH(1, entry.roleID),
      );
      claim2.classList.add("tc-fs-10", "tc-remove");
      claim2.disabled = !info.isEnabled || entry.inTruyKich || alR;
      a7q(claim2, w - 6 - 20 - 4 - w10, desk ? 15 : (alb - 20) / 2 - 1, w10, 20);
      let root2 = buildIbtn({ skin: "closeButton" }, "Xoá khỏi sổ", () => alH(2, entry.roleID));
      root2.classList.add("tc-remove");
      root2.disabled = !info.isEnabled || alR;
      a7q(root2, w - 6 - 20, desk ? 16 : (alb - 20) / 2, 19, 18);
      alS.append(text, root, text2, claim2, root2);
      content.appendChild(alS);
    });
    let alM = info.entries.length * alb;
    content.style.height = alM + "px";
    scroll.update(alM);
    a7C(text3, info.entries.length > 0);
    text2.textContent =
      info.entries.length + "/" + Math.max(info.entries.length, info.maxEntries) + " người";
    claim2.disabled = !info.isEnabled || info.entries.length === 0 || alg;
    let alN = 0,
      alO = 0;
    for (let entry of info.entries) {
      alN += entry.killedMe;
      alO += entry.revenge;
    }
    text4.textContent =
      info.entries.length > 0
        ? "Nợ máu " + alN + " lần · đã báo thù " + alO + " lần"
        : "Kẻ nào hạ hiệp sĩ đều được ghi lại.";
  }
  function alJ() {
    none = info.flags & NUMBERS45.REACT_MASK;
    toggle.set((info.flags & NUMBERS45.AUTO_TRUY_KICH) !== 0);
    toggle2.set((info.flags & NUMBERS45.ALERT) !== 0);
    toggle.enabled = info.isEnabled;
    toggle2.enabled = info.isEnabled;
    buildSelected();
    text.textContent = info.isEnabled
      ? "Chỉ phản ứng khi Trợ Chiến đang chạy, ngoài phó bản và vận tiêu."
      : "Ân Oán đang tạm đóng, xin quay lại sau.";
    buildChip();
  }
  alJ();
  return {
    root: tabElement,
    setInfo(info2) {
      info = info2;
      set = new Set();
      alg = false;
      alF();
      alJ();
    },
  };
}
var head3 = 190;
var VALUE_249 = 24;
var VALUE_413 = 4;
var VALUE_2410 = 24;
var section2 = 11;
var name2 =
  "Chỉ bán đồ chưa luyện, chưa khảm, không chiến văn, không cam; đồ khóa nửa giá, không có giá thì 0 đồng.";
function getFlags(isOn, quality, freeSlotThreshold) {
  return (isOn ? 1 : 0) | (quality << 8) | (freeSlotThreshold << 16);
}
function buildItemIcon(itemDef, itemID, al3) {
  let al4 = itemDef(itemID),
    src = al4 ? getSrc3(al4.icon) : "",
    root = getRoot2("img", "tc-item-icon" + (src ? "" : " hidden"));
  root.alt = "";
  root.draggable = false;
  if (src) {
    root.src = src;
  }
  root.style.width = al3 + "px";
  root.style.height = al3 + "px";
  return root;
}
function buildView(parent, x, y, al4, height) {
  let viewElement = a7q(getRoot2("div", "tc-view"), x, y, al4 - 15, height),
    content = a7q(getRoot2("div", "tc-scroll"), 0, 0, al4 - 15);
  viewElement.appendChild(content);
  parent.appendChild(viewElement);
  let scroll = new Scroll({
    parent: parent,
    viewport: viewElement,
    content: content,
    x: x + al4 - 15,
    y: y,
    height: height,
  });
  return {
    view: viewElement,
    content: content,
    width: al4 - 15,
    update(al9) {
      content.style.height = al9 + "px";
      scroll.update(al9);
    },
  };
}
function getHanhTrang(al1) {
  let { W: w, H: h, desk } = Ap,
    y = Ap.BH + 8,
    al6 = h - 6,
    nameX = desk ? 4 : 6,
    w2 = desk ? 240 : 272,
    nameX2 = nameX + w2 + (desk ? 4 : 6),
    w3 = desk ? w - nameX2 - 4 : 294,
    alb = desk ? 36 : 30,
    head = desk ? 46 : 38,
    root = a7q(getRoot2("div", "tc-tab"), 0, 0, w, h);
  root.appendChild(Bj(w, h));
  root.appendChild(
    buildBanner(
      w,
      72,
      "DỌN HÀNH TRANG",
      "Túi sắp đầy thì về tiệm bán trang bị phẩm thấp rồi quay lại train.",
      ["GỌN TÚI", "Tự động"],
    ).root,
  );
  let info = {
      isEnabled: true,
      flags: 0,
      freeSlots: 0,
      bagSize: 0,
      junk: [],
      keep: [],
      equips: [],
      isOn: false,
      maxQuality: 2,
      freeSlotThreshold: 3,
    },
    isOn = false,
    quality = 2,
    freeSlotThreshold = 3,
    set = new Set(),
    x = nameX + (desk ? 8 : 12),
    w4 = w2 - (desk ? 16 : 24),
    y2 = y + VALUE_2410 + 6,
    alm = y2 + 18 + 9 + 27 + 28 + 30 + 28 + 5;
  root.appendChild(buildSection(nameX, y, w2, alm - y, "Thiết lập").root);
  let toggle = buildToggle("Bật Dọn Hành Trang (mặc định tắt)", w4, (am0) => {
    isOn = am0;
    alS();
  });
  a7q(toggle.root, x, y2);
  root.appendChild(toggle.root);
  y2 += 27;
  root.appendChild(buildText("Bán tới phẩm:", 12, LABELS64.PAPER, false, { x: x, y: y2 - 2 }));
  let alo = [1, 2, 3].map((quality2, index) => {
    let opt = a7q(getRoot2("div", "tc-radio tc-qopt"), x + 88 + index * 52, y2 - 2, 50, 18);
    opt.append(
      getRoot2("div", "tc-radio-box"),
      buildText(vp(quality2), 12, buildQ0(quality2), true, { x: 16, y: 0 }),
    );
    opt.addEventListener("click", () => {
      if (info.isEnabled && quality !== quality2) {
        quality = quality2;
        buildOn();
        alS();
      }
    });
    root.appendChild(opt);
    return { q: quality2, opt: opt };
  });
  y2 += 27;
  root.appendChild(buildText("Còn ô trống:", 12, LABELS64.PAPER, false, { x: x, y: y2 - 2 }));
  let alp = a7q(
      buildIbtn({ skin: "previousButton" }, "Bớt một ô", () => alT(-1)),
      x + 80,
      y2 - 2,
      19,
      18,
    ),
    woundFrame = getWoundFrame("inputBg", x + 102, y2 - 3, 34, 20),
    text = buildText("", 13, LABELS64.GOLD_LIGHT, true, {
      x: x + 102,
      y: y2 - 2,
      w: 34,
      align: "center",
    }),
    als = a7q(
      buildIbtn({ skin: "nextButton" }, "Thêm một ô", () => alT(1)),
      x + 139,
      y2 - 2,
      19,
      18,
    );
  root.append(
    alp,
    woundFrame,
    text,
    als,
    buildText("thì đi bán", 12, LABELS64.PAPER, false, { x: x + 162, y: y2 - 2 }),
  );
  y2 += 28;
  let name = buildText("", 11, LABELS64.PAPER, false, { x: x, y: y2 - 2 }),
    progressElement = a7q(getRoot2("div", "tc-progress"), x, y2 + 16, w4, 6),
    root2 = getRoot2("div", "tc-progress-fill"),
    root3 = getRoot2("div", "tc-bag-mark");
  progressElement.append(root2, root3);
  root.append(name, progressElement);
  y2 += 30;
  let name3 = buildText(name2, 10, LABELS64.PAPER_DIM, false, { x: x, y: y2, w: w4 });
  root.appendChild(name3);
  let y3 = alm + 6;
  root.appendChild(buildSection(nameX, y3, w2, al6 - y3, "Sẽ bán khi dọn").root);
  root.appendChild(
    buildText("bấm để giữ lại", 10, LABELS64.PAPER_DIM, false, {
      x: nameX + w2 - 130,
      y: y3 + 7,
      w: 110,
      align: "right",
    }),
  );
  let y4 = y3 + VALUE_2410 + 2,
    height = al6 - VALUE_249 - 4 - y4,
    view = buildView(root, nameX + 8, y4, w2 - 16, height),
    text2 = buildText("Không có món nào để bán.", 12, LABELS64.PAPER_DIM, false, {
      x: nameX + 20,
      y: y4 + height / 2 - 8,
      w: w2 - 40,
      align: "center",
    }),
    ruleElement = a7q(getRoot2("div", "tc-rule"), nameX + 10, al6 - VALUE_249 - 1, w2 - 20, 1),
    text3 = buildText("", 11, LABELS64.PAPER_DIM, false, { x: nameX + 12, y: al6 - VALUE_249 + 3 }),
    text4 = buildText("", 12, LABELS64.GOLD_LIGHT, true, {
      x: nameX + 80,
      y: al6 - VALUE_249 + 2,
      w: w2 - 92,
      align: "right",
    });
  root.append(text2, ruleElement, text3, text4);
  root.appendChild(buildSection(nameX2, y, w3, head3, "Trang bị trong túi · bấm để giữ lại").root);
  let y5 = y + VALUE_2410 + 2,
    height2 = head3 - VALUE_2410 - 8,
    view2 = buildView(root, nameX2 + 8, y5, w3 - 16, height2),
    text5 = buildText("Trong túi chưa có trang bị nào.", 12, LABELS64.PAPER_DIM, false, {
      x: nameX2 + 20,
      y: y5 + height2 / 2 - 8,
      w: w3 - 40,
      align: "center",
    }),
    y6 = y + head3 + 6,
    head2 = al6 - y6;
  root.appendChild(buildSection(nameX2, y6, w3, head2, "Luôn giữ lại").root);
  let text6 = buildText("", 10, LABELS64.PAPER_DIM, false, {
      x: nameX2 + w3 - 170,
      y: y6 + 7,
      w: 150,
      align: "right",
    }),
    y7 = y6 + VALUE_2410 + 2,
    height3 = head2 - VALUE_2410 - 8,
    view3 = buildView(root, nameX2 + 8, y7, w3 - 16, height3),
    text7 = buildText(
      "Chưa giữ món nào.\nBấm trang bị ở trên để giữ lại.",
      12,
      LABELS64.PAPER_DIM,
      false,
      { x: nameX2 + 20, y: y7 + height3 / 2 - 16, w: w3 - 40, align: "center" },
    );
  text7.classList.add("tc-pre");
  root.append(text5, text6, text7);
  function alS() {
    info.flags = getFlags(isOn, quality, freeSlotThreshold);
    al1.save({ section: section2, flags: info.flags });
  }
  function alT(am0) {
    let am1 = Math.max(1, Math.min(20, freeSlotThreshold + am0));
    if (!(!info.isEnabled || am1 === freeSlotThreshold)) {
      freeSlotThreshold = am1;
      alV();
      alS();
    }
  }
  function buildOn() {
    for (let { q: am0, opt } of alo) {
      opt.classList.toggle("is-on", am0 === quality);
      opt.classList.toggle("is-disabled", !info.isEnabled);
    }
  }
  function alV() {
    text.textContent = String(freeSlotThreshold);
    alp.disabled = !info.isEnabled || freeSlotThreshold <= 1;
    als.disabled = !info.isEnabled || freeSlotThreshold >= 20;
    let bagSize = info.bagSize;
    if (bagSize <= 0) {
      buildC(name, "Túi: chưa rõ số ô trống", LABELS64.PAPER_DIM);
      root2.style.width = "0";
      a7C(root3, true);
      return;
    }
    let bagSize2 = Math.max(0, Math.min(bagSize, info.freeSlots)),
      am2 = bagSize2 <= freeSlotThreshold;
    buildC(
      name,
      "Túi: " + bagSize2 + "/" + bagSize + " ô trống",
      am2 ? LABELS64.DANGER : LABELS64.PAPER,
    );
    root2.style.width = Math.round((w4 * (bagSize - bagSize2)) / bagSize) + "px";
    a7C(root3, false);
    root3.style.left =
      Math.max(
        2,
        Math.min(w4 - 2, Math.round((w4 * Math.max(0, bagSize - freeSlotThreshold)) / bagSize)),
      ) -
      1 +
      "px";
  }
  function buildPending(node, itemID) {
    node.classList.toggle("is-pending", set.has(itemID));
    node.addEventListener("click", () => {
      if (!(!info.isEnabled || itemID <= 0 || set.has(itemID))) {
        set.add(itemID);
        for (let am2 of root.querySelectorAll('[data-item="' + itemID + "\x22]")) {
          am2.classList.add("is-pending");
        }
        al1.keep(itemID);
      }
    });
    node.dataset.item = String(itemID);
    agO(node);
  }
  function buildChip() {
    view.content.replaceChildren();
    let am0 = 0,
      am1 = 0,
      width = view.width;
    info.junk.forEach((item, index) => {
      let node = a7q(getRoot2("div", "tc-chip tc-hrow"), 0, index * alb, width, alb - 2),
        root = buildItemIcon(al1.itemDef, item.itemID, 24);
      a7q(root, 3, desk ? 6 : 2);
      let text = buildText(
          xj(Math.max(0, item.price)) + " đồng",
          11,
          LABELS64.GOLD_LIGHT,
          true,
          desk ? { x: 31, y: 19 } : { x: width - 106, y: 6, w: 100, align: "right" },
        ),
        text2 = buildText(
          item.name + "\x20x" + Math.max(1, item.count),
          12,
          buildQ0(item.quality),
          true,
          { x: 31, y: desk ? 3 : 5, w: desk ? width - 31 - 6 : width - 31 - 110 },
        );
      text2.classList.add("tc-nowrap");
      agN(node, () => ({ id: item.itemID, count: item.count, quality: item.quality }));
      node.append(root, text2, text);
      buildPending(node, item.itemID);
      view.content.appendChild(node);
      am0 += Math.max(1, item.count);
      am1 += Math.max(0, item.price);
    });
    view.update(info.junk.length * alb);
    let chanLong = info.junk.length > 0;
    a7C(text2, chanLong);
    a7C(ruleElement, !chanLong);
    text3.textContent = chanLong ? am0 + " món" : "";
    text4.textContent = chanLong ? "Tổng ≈ " + xj(am1) + " đồng" : "";
  }
  function buildChip2(view, equips, am2, set) {
    view.content.replaceChildren();
    let w = Math.floor((view.width - VALUE_413) / 2);
    equips.forEach((equip, index) => {
      let am7 = am2 ? " is-keep" : set.has(equip.itemID) ? " is-sell" : "",
        node = a7q(
          getRoot2("div", "tc-chip tc-hcell" + am7),
          (index % 2) * (w + VALUE_413),
          Math.floor(index / 2) * (head + VALUE_413),
          w,
          head,
        ),
        root = buildItemIcon(al1.itemDef, equip.itemID, 32);
      a7q(root, 3, 3);
      let text = buildText(equip.name, 11, buildQ0(equip.quality), true, {
        x: 39,
        y: 4,
        w: w - 43,
      });
      text.classList.add(desk ? "tc-clip3" : "tc-clip2");
      agN(node, () => ({ id: equip.itemID, count: equip.count, quality: equip.quality }));
      node.append(root, text);
      if (am7 === " is-sell") {
        node.appendChild(a7q(getRoot2("div", "tc-sell-mark tc-fs-9 t-bold", "Bán"), 2, 26));
      }
      buildPending(node, equip.itemID);
      view.content.appendChild(node);
    });
    view.update(Math.ceil(equips.length / 2) * (head + VALUE_413));
  }
  function buildDisabled() {
    isOn = info.isOn;
    quality = info.maxQuality;
    freeSlotThreshold = info.freeSlotThreshold;
    toggle.set(isOn);
    toggle.enabled = info.isEnabled;
    buildOn();
    alV();
    buildC(
      name3,
      info.isEnabled ? name2 : "Dọn Hành Trang đang tạm đóng, xin quay lại sau.",
      info.isEnabled ? LABELS64.PAPER_DIM : LABELS64.WARN,
    );
    let set = new Set(info.junk.map((item) => item.itemID));
    buildChip();
    buildChip2(view2, info.equips, false, set);
    a7C(text5, info.equips.length > 0);
    buildChip2(view3, info.keep, true, set);
    a7C(text7, info.keep.length > 0);
    text6.textContent = info.keep.length > 0 ? info.keep.length + " món · bấm để bỏ giữ" : "";
    for (let am1 of [view, view2, view3]) {
      am1.view.classList.toggle("is-disabled", !info.isEnabled);
    }
  }
  buildDisabled();
  return {
    root: root,
    setInfo(info2) {
      info = info2;
      set = new Set();
      buildDisabled();
    },
  };
}
export { getAnOan, getHanhTrang };
