import "./095-get-hanh-trang.js";
import {
  E as xj,
  H as LABELS64,
  I as buildText,
  J as buildC,
  M as buildBanner,
  N as buildToggle,
  O as Ap,
  S as buildAction,
  T as buildSection,
  U as Bj,
  c as NUMBERS71,
} from "../war-mount/war-mount-window.js";
import {
  c as getRoot2,
  d as a7q,
  i as getWoundFrame,
  k as getClaim2,
  p as a7C,
  q as getSrc3,
} from "../ui-kit/drawer-controls.js";
import { d as agN } from "../ui-kit/item-tooltip-bindings.js";
import { a as aif } from "../ui-kit/title-tooltip.js";
import { V as Scroll } from "../ui-kit/art-loader.js";
var x6 = 12;
var head4 = 58;
var VALUE_515 = 5;
var head5 = 223;
var VALUE_229 = 229;
var head6 = 78;
var VALUE_3132 = 313;
var VALUE_2411 = 24;
function buildProgress(x, y, w, head) {
  let root = a7q(getRoot2("div", "tc-progress"), x, y, w, head),
    root2 = getRoot2("div", "tc-progress-fill");
  root.appendChild(root2);
  return {
    root: root,
    set(al7) {
      root2.style.width = Math.round(w * Math.max(0, Math.min(1, al7))) + "px";
    },
  };
}
function getHoPhap(al1) {
  let { W: w, H: h, desk } = Ap,
    y = Ap.BH + 8,
    nameX = desk ? 4 : 6,
    w2 = desk ? 222 : 236,
    head = desk ? h - y - 6 : 436 - y,
    w3 = w2 - 24,
    nameX2 = nameX + w2 + (desk ? 4 : 6),
    w4 = desk ? w - nameX2 - 4 : 330,
    w5 = w4 - 16,
    ald = desk ? 40 : 0,
    w6 = desk ? 72 : 80,
    w7 = desk ? 84 : 128,
    root = a7q(getRoot2("div", "tc-tab"), 0, 0, w, h);
  root.appendChild(Bj(w, h));
  let banner = buildBanner(
    w,
    72,
    "HỘ PHÁP TRỢ CHIẾN",
    "Trợ Chiến hành tẩu càng lâu, Hộ Pháp tu vi càng thâm hậu.",
    ["TU VI", "Hộ thân"],
  );
  root.appendChild(banner.root);
  let section = buildSection(nameX, y, w2, head, "Hộ Pháp"),
    name = buildText("", 11, LABELS64.GOLD_LIGHT, true, {
      x: w2 - 100,
      y: 6,
      w: 90,
      align: "right",
    }),
    name2 = buildText("", 14, LABELS64.GOLD_LIGHT, true, {
      x: 0,
      y: 70 - ald,
      w: w2,
      align: "center",
    }),
    text = buildText("", 11, LABELS64.PAPER, false, { x: 0, y: 92 - ald, w: w2, align: "center" }),
    text2 = buildText("Tu vi", 10, LABELS64.PAPER_DIM, false, { x: x6 - 2, y: 151 - ald }),
    text3 = buildText("", 10, LABELS64.GOLD_LIGHT, true, {
      x: x6 + w3 + 2 - 150,
      y: 151 - ald,
      w: 150,
      align: "right",
    }),
    progress = buildProgress(x6, 167 - ald, w3, 9),
    text4 = buildText("Tu vi hôm nay từ giờ chạy", 10, LABELS64.PAPER_DIM, false, {
      x: x6 - 2,
      y: 177 - ald,
    }),
    text5 = buildText("", 10, LABELS64.GOLD_LIGHT, true, {
      x: x6 + w3 + 2 - 80,
      y: 177 - ald,
      w: 80,
      align: "right",
    }),
    progress2 = buildProgress(x6, 193 - ald, w3, 5),
    text6 = buildText("Đặc quyền theo cấp", 10, LABELS64.GOLD, true, {
      x: 0,
      y: 198 - ald,
      w: w2,
      align: "center",
    }),
    unlocksElement = a7q(getRoot2("div", "tc-unlocks"), 8, 212 - ald, w2 - 16, head - 216 + ald);
  section.root.append(
    name,
    name2,
    text,
    text2,
    text3,
    progress.root,
    text4,
    text5,
    progress2.root,
    text6,
    unlocksElement,
  );
  root.appendChild(section.root);
  let section2 = buildSection(nameX2, y, w4, head5, "Nhiệm vụ ngày"),
    text7 = buildText("", 11, LABELS64.GOLD_LIGHT, true, {
      x: w4 - 142,
      y: 5,
      w: 120,
      align: "right",
    }),
    text8 = buildText("", 11, LABELS64.PAPER_DIM, false, {
      x: 10,
      y: 104,
      w: w4 - 20,
      align: "center",
    });
  section2.root.append(text7, text8);
  let list = [];
  for (let index = 0; index < 3; index++) {
    let woundFrame = getWoundFrame(
        "backGroud",
        8,
        VALUE_2411 + 4 + index * (head4 + VALUE_515),
        w5,
        head4,
      ),
      title = buildText("", 11, LABELS64.PAPER, true, { x: 48, y: 5, w: w5 - 56 });
    title.classList.add("tc-nowrap");
    let bar = buildProgress(50, 29, w7, 6),
      progress = buildText("", 10, LABELS64.GOLD_LIGHT, true, { x: 50 + w7 + 3, y: 25 }),
      exp = buildText("", 10, LABELS64.JADE, true, { x: 48, y: 38 }),
      copper = buildText("", 10, LABELS64.GOLD, true, { x: desk ? 104 : 110, y: 38 }),
      claim2 = getClaim2("secondButton", "NHẬN", () => al1.claim(index));
    a7q(claim2, w5 - 8 - w6, 26, w6, 24);
    woundFrame.append(title, bar.root, progress, exp, copper, claim2);
    section2.root.appendChild(woundFrame);
    list.push({
      card: woundFrame,
      title: title,
      bar: bar,
      progress: progress,
      exp: exp,
      copper: copper,
      button: claim2,
    });
  }
  root.appendChild(section2.root);
  let section3 = buildSection(nameX2, y + VALUE_229, w4, head6, "Thưởng hoàn tất"),
    root2 = getRoot2("div", "mr-slot");
  a7q(root2, 12, 30);
  let root3 = getRoot2("img", "mr-slot-icon hidden");
  root3.alt = "";
  root2.appendChild(root3);
  let text9 = buildText("", 12, LABELS64.GOLD_LIGHT, true, { x: 56, y: desk ? 28 : 30 }),
    text10 = buildText("", 10, LABELS64.JADE, true, { x: 56, y: 48 }),
    claim2 = getClaim2("secondButton", "NHẬN", () => al1.claim(3));
  a7q(claim2, w4 - 8 - w6, desk ? 46 : 40, w6, 24);
  section3.root.append(root2, text9, text10, claim2);
  root.appendChild(section3.root);
  let text11 = buildText(
    "Mỗi phút Trợ Chiến chạy được 1 tu vi. Nhiệm vụ ngày đổi lúc 0 giờ.",
    10,
    LABELS64.PAPER_DIM,
    false,
    { x: nameX2 + 8, y: y + VALUE_3132, w: w4 - 16 },
  );
  root.appendChild(text11);
  return {
    root: root,
    setInfo(info) {
      buildC(name, "Cấp " + info.level);
      buildC(name2, info.title);
      text.textContent = info.isEnabled ? "Cấp " + info.level + " / 10" : "Hộ Pháp đang tạm đóng";
      text3.textContent =
        info.nextExp > 0 ? xj(info.exp) + " / " + xj(info.nextExp) : xj(info.exp) + " (tối đa)";
      progress.set(info.levelRate);
      text5.textContent = info.minuteExp + " / " + info.minuteMax;
      progress2.set(info.minuteMax > 0 ? info.minuteExp / info.minuteMax : 0);
      unlocksElement.replaceChildren();
      info.unlocks.forEach((unlock, index) => {
        let text = buildText(
          "Cấp " + unlock.level + ":\x20" + unlock.text,
          10,
          unlock.isOpen ? LABELS64.JADE : LABELS64.PAPER_DIM,
          unlock.isOpen,
          { x: 0, y: index * 14, w: w2 - 16 },
        );
        if (desk) {
          text.style.position = "relative";
          text.style.top = "0";
          text.style.left = "0";
        } else {
          text.classList.add("tc-nowrap");
        }
        unlocksElement.appendChild(text);
      });
      let taskCount = info.tasks.filter((task) => task.progress >= task.target).length;
      text7.textContent =
        info.tasks.length > 0 ? taskCount + "/" + info.tasks.length + " xong" : "";
      a7C(text8, info.tasks.length > 0);
      text8.textContent = info.isEnabled ? "Chưa có nhiệm vụ hôm nay." : "Hộ Pháp đang tạm đóng.";
      list.forEach((item, index) => {
        let task = info.tasks[index];
        a7C(item.card, !task);
        if (!task) {
          return;
        }
        let alW = task.progress >= task.target;
        buildC(item.title, task.title, task.isClaimed ? LABELS64.PAPER_DIM : LABELS64.PAPER);
        item.bar.set(task.target > 0 ? task.progress / task.target : 0);
        item.progress.textContent = Math.min(task.progress, task.target) + "/" + task.target;
        item.exp.textContent = "+" + task.exp + " tu vi";
        item.copper.textContent = task.copper > 0 ? "+" + xj(task.copper) + " đồng" : "";
        item.button.textContent = task.isClaimed ? "ĐÃ NHẬN" : "NHẬN";
        item.button.disabled = task.isClaimed || !alW || !info.isEnabled;
      });
      let alQ = info.tasks.length > 0 && info.tasks.every((task) => task.isClaimed),
        alR = info.giftID > 0 ? al1.itemDef(info.giftID) : undefined,
        src = alR ? getSrc3(alR.icon) : "";
      a7C(root3, !src);
      if (src) {
        root3.src = src;
      }
      agN(root2, () => (info.giftID > 0 ? { id: info.giftID, count: info.giftCount } : null));
      text9.textContent =
        info.giftID > 0 ? info.giftName + "\x20x" + info.giftCount : "Hoàn tất 3 nhiệm vụ ngày";
      text10.textContent = "+" + info.allExp + " tu vi";
      claim2.textContent = info.allClaimed ? "ĐÃ NHẬN" : "NHẬN";
      claim2.disabled = info.allClaimed || !alQ || !info.isEnabled;
    },
    setFree() {},
  };
}
var head7 = 30;
var VALUE_2412 = 24;
var head8 = 32 + 5 * head7 + 4;
var head9 = 37;
var VALUE_321 = 3;
var VALUE_308 = 30;
var VALUE_442 = 44;
var NUMBERS46 = Object.freeze({ THU_LOC: 1, PHO_BAN: 2, VAN_TIEU: 4, NHIEM_VU: 8, TRAIN: 16 });
var NUMBERS47 = Object.freeze({ SOURCES: 63, TU_NHAN: 256 });
var Wrt = [
  [NUMBERS46.THU_LOC, "Thu Lộc", "Quà miễn phí đang chờ"],
  [NUMBERS46.PHO_BAN, "Phó bản", "Các phó bản đã chọn"],
  [NUMBERS46.VAN_TIEU, "Vận tiêu", "Tiêu xa đã chọn"],
  [NUMBERS46.NHIEM_VU, "Nhiệm vụ vòng", "Nhiệm vụ ngày, tuần"],
  [NUMBERS46.TRAIN, "Train quái", "Các bãi đã chọn, hết giờ thì nghỉ"],
];
var IK = {
  0: ["Chờ lượt", LABELS64.PAPER],
  1: ["Đang chạy", LABELS64.JADE],
  2: ["Đã xong", LABELS64.GOLD_LIGHT],
  3: ["Bỏ qua", LABELS64.WARN],
  4: ["Tắt", LABELS64.GREY],
};
function getNhatTrinh(al1) {
  let { W: w, H: h, desk } = Ap,
    y = Ap.BH + 8,
    y2 = Ap.desk ? h - 58 : h - 56,
    nameX = desk ? 4 : 6,
    w2 = desk ? 262 : 290,
    nameX2 = nameX + w2 + (desk ? 4 : 6),
    w3 = desk ? w - nameX2 - 4 : 276,
    VALUE_44 = desk ? VALUE_442 : VALUE_308,
    x = desk ? nameX + 8 : 12,
    w4 = desk ? w2 - 16 : w2 - 12,
    tabElement = a7q(getRoot2("div", "tc-tab"), 0, 0, w, h);
  tabElement.appendChild(Bj(w, h));
  tabElement.appendChild(
    buildBanner(
      w,
      72,
      "NHẬT TRÌNH GIANG HỒ",
      "Một lần khởi hành, cả ngày hành tẩu từ Thu Lộc tới train quái.",
      ["MỘT NÚT", "Cả ngày"],
    ).root,
  );
  let info = {
      isEnabled: true,
      flags: 31,
      steps: [],
      actives: [],
      awards: [],
      score: 0,
      maxScore: 100,
      thuLocFlags: NUMBERS47.SOURCES,
      thuLocSources: [],
    },
    status = { isRunning: false, mode: 0, statusText: "", runsDone: 0, runsPlanned: 0 };
  tabElement.appendChild(buildSection(nameX, y, w2, head8, "Lộ trình trong ngày").root);
  let alh = Wrt.map(([flag, name, hint], index) => {
      let ntrowElement = a7q(
          getRoot2("div", "tc-ntrow"),
          x,
          y + VALUE_2412 + 2 + index * head7,
          w4,
          head7,
        ),
        toggle = buildToggle("", 18, () => alz());
      a7q(toggle.root, 4, 6);
      let text = buildText(String(index + 1), 10, LABELS64.GOLD, true, { x: 30, y: 2 }),
        nameText = buildText(name, 12, LABELS64.PAPER, true, { x: 42, y: -1 }),
        note = buildText(hint, 10, LABELS64.PAPER_DIM, false, {
          x: 42,
          y: 14,
          w: desk ? w4 - 42 - 4 : w2 - 12 - 42 - 84,
        });
      note.classList.add("tc-nowrap");
      let pill = desk
        ? a7q(getRoot2("div", "tc-pill tc-text tc-fs-10 t-bold"), w4 - 66 - 4, 0, 66, 14)
        : a7q(getRoot2("div", "tc-pill tc-text tc-fs-10 t-bold"), w2 - 96, 6, 70, 18);
      if (desk) {
        pill.style.lineHeight = "14px";
      }
      ntrowElement.append(toggle.root, text, nameText, note, pill);
      tabElement.appendChild(ntrowElement);
      return { flag: flag, hint: hint, on: toggle, nameText: nameText, note: note, pill: pill };
    }),
    y3 = y + head8 + 6;
  tabElement.appendChild(buildSection(nameX, y3, w2, y2 - 8 - y3, "Thu Lộc").root);
  let toggle = buildToggle("Tự nhận mỗi phút", 124, () => alA());
  a7q(toggle.root, desk ? 80 : 72, y3 + 6);
  let claim2 = getClaim2("smallButton", "NHẬN NGAY", () => al1.claim());
  claim2.classList.add("tc-fs-11", "t-bold");
  a7q(claim2, nameX + w2 - (desk ? 84 : 94), y3 + 4, desk ? 72 : 88, 20);
  let layerElement = a7q(
    getRoot2("div", "tc-layer"),
    x,
    y3 + VALUE_2412 + 2,
    desk ? w4 : w2 - 24,
    2 * head9 + VALUE_321,
  );
  tabElement.append(toggle.root, claim2, layerElement);
  tabElement.appendChild(buildSection(nameX2, y, w3, y2 - 8 - y, "Năng Động hôm nay").root);
  let text = buildText("", 11, LABELS64.GOLD_LIGHT, true, {
      x: nameX2 + w3 - 122,
      y: y + 5,
      w: 110,
      align: "right",
    }),
    progressElement = a7q(
      getRoot2("div", "tc-progress"),
      nameX2 + 12,
      y + VALUE_2412 + 4,
      w3 - 24,
      7,
    ),
    root = getRoot2("div", "tc-progress-fill");
  progressElement.appendChild(root);
  let layerElement2 = a7q(
      getRoot2("div", "tc-layer"),
      nameX2 + 12,
      y + VALUE_2412 + 14,
      w3 - 24,
      44,
    ),
    y4 = y + VALUE_2412 + 62,
    height = y2 - 14 - y4,
    viewport = a7q(getRoot2("div", "tc-view"), nameX2 + 8, y4, w3 - 16 - 15, height),
    content = a7q(getRoot2("div", "tc-scroll"), 0, 0, w3 - 16 - 15);
  viewport.appendChild(content);
  tabElement.append(text, progressElement, layerElement2, viewport);
  let scroll = new Scroll({
    parent: tabElement,
    viewport: viewport,
    content: content,
    x: nameX2 + w3 - 23,
    y: y4,
    height: height,
  });
  tabElement.appendChild(a7q(getRoot2("div", "tc-rule"), 8, y2 - 4, w - 16, 1));
  let text2 = buildText(
      "Việc nào hết lượt hay chưa chọn thì tự bỏ qua. Săn lùng có chen ngang vẫn đi săn giữa chừng.",
      11,
      LABELS64.PAPER_DIM,
      false,
      { x: Ap.desk ? 14 : 10, y: y2 + 4, w: w - Ap.AW - (Ap.desk ? 30 : 24) },
    ),
    action = buildAction(() => {
      if (status.isRunning) {
        al1.stop();
        return;
      }
      al1.start({ flags: getFlags() });
    });
  a7q(action.root, w - Ap.AW - (Ap.desk ? 8 : 4), y2);
  tabElement.append(text2, action.root);
  function getFlags() {
    let alG = 0;
    for (let alH of alh) {
      if (alH.on.selected) {
        alG |= alH.flag;
      }
    }
    return alG;
  }
  function alz() {
    info.flags = getFlags();
    al1.save({ section: 8, flags: info.flags });
    alE();
  }
  function alA() {
    let sources = info.thuLocFlags & NUMBERS47.SOURCES;
    if (sources === 0) {
      sources = NUMBERS47.SOURCES;
    }
    if (toggle.selected) {
      sources |= NUMBERS47.TU_NHAN;
    }
    info.thuLocFlags = sources;
    al1.save({ section: 7, flags: sources });
  }
  function alB() {
    let alG = status.isRunning && status.mode === NUMBERS71.NHAT_TRINH;
    for (let alH of alh) {
      let alI = (info.flags & alH.flag) !== 0;
      alH.on.set(alI);
      alH.on.enabled = !status.isRunning;
      let step = info.steps.find((step) => step.flag === alH.flag),
        state = alI ? 0 : 4,
        note = "";
      if (step && alG) {
        state = step.state;
        note = step.note;
      }
      alH.note.textContent = note || alH.hint;
      buildC(alH.nameText, alH.nameText.textContent, alI ? LABELS64.PAPER : LABELS64.GREY);
      let [textContent, paper] = IK[state] || IK[0];
      buildC(alH.pill, textContent, paper);
      alH.pill.dataset.state = String(state);
    }
  }
  function buildChip() {
    layerElement.replaceChildren();
    let w = ((desk ? w4 : w2 - 24) - 8) / 3;
    info.thuLocSources.forEach((thuLocSource, index) => {
      let alJ = a7q(
          getRoot2("div", "tc-chip tc-tlchip is-state-" + thuLocSource.state),
          (index % 3) * (w + 4),
          Math.floor(index / 3) * (head9 + VALUE_321),
          w,
          head9,
        ),
        text = buildText(
          thuLocSource.name,
          10,
          thuLocSource.state === 3 ? LABELS64.GREY : LABELS64.GOLD_LIGHT,
          true,
        ),
        text2 = buildText(thuLocSource.detail, 9, LABELS64.PAPER_DIM, false);
      aif(alJ, thuLocSource.name + ":\x20" + thuLocSource.detail);
      alJ.append(text, text2);
      layerElement.appendChild(alJ);
    });
  }
  function buildSlot() {
    let maxScore = Math.max(1, info.maxScore);
    root.style.width = Math.round((w3 - 24) * Math.min(1, info.score / maxScore)) + "px";
    text.textContent = info.score + " / " + maxScore + " điểm";
    layerElement2.replaceChildren();
    let alH = info.awards.length > 0 ? (w3 - 24) / info.awards.length : 0;
    info.awards.forEach((award, index) => {
      let alM = al1.itemDef(award.itemID),
        src = alM ? getSrc3(alM.icon) : "",
        node = a7q(
          getRoot2("div", "mr-slot tc-award" + (award.state === 2 ? " is-done" : "")),
          Math.round(index * alH + (alH - 39) / 2),
          -4,
        ),
        root = getRoot2("img", "mr-slot-icon" + (src ? "" : " hidden"));
      root.alt = "";
      if (src) {
        root.src = src;
      }
      node.appendChild(root);
      agN(node, () => (award.itemID > 0 ? { id: award.itemID } : null));
      let text = buildText(
        award.state === 2 ? "Đã nhận" : award.score + " điểm",
        9,
        award.state === 1 ? LABELS64.GOLD_LIGHT : LABELS64.PAPER_DIM,
        award.state === 1,
        { x: Math.round(index * alH), y: 34, w: Math.round(alH), align: "center" },
      );
      layerElement2.append(node, text);
    });
    content.replaceChildren();
    let w = w3 - 16 - 15;
    info.actives.forEach((active, index) => {
      let alM = active.max > 0 && active.current >= active.max,
        alN = a7q(
          getRoot2("div", "tc-chip tc-actrow" + (alM ? " is-selected" : "")),
          0,
          index * VALUE_44 + 1,
          w,
          VALUE_44 - 3,
        ),
        text = buildText(active.name, 11, alM ? LABELS64.JADE : LABELS64.PAPER, true, {
          x: 8,
          y: desk ? 1 : 0,
          w: desk ? w - 8 - 90 : w - 110,
        });
      if (!desk) {
        text.classList.add("tc-nowrap");
      }
      let text2 = buildText(
        active.coveredBy ? "Trợ Chiến lo: " + active.coveredBy : "Tự tham gia",
        9,
        active.coveredBy ? LABELS64.GOLD : LABELS64.PAPER_DIM,
        false,
        { x: desk ? 8 : 22, y: desk ? 29 : 14, w: desk ? w - 12 : w - 112 },
      );
      text2.classList.add("tc-nowrap");
      let text3 = buildText(
          active.current + "/" + active.max,
          11,
          alM ? LABELS64.JADE : LABELS64.GOLD_LIGHT,
          true,
          { x: w - 90, y: desk ? 12 : 6, w: 44, align: "right" },
        ),
        text4 = buildText("+" + active.score, 10, LABELS64.PAPER_DIM, false, {
          x: w - 42,
          y: desk ? 13 : 7,
          w: 36,
          align: "right",
        });
      alN.append(text, text2, text3, text4);
      content.appendChild(alN);
    });
    let alJ = info.actives.length * VALUE_44;
    content.style.height = alJ + "px";
    scroll.update(alJ);
  }
  function alE() {
    alB();
    let count = alh.filter((item) => (info.flags & item.flag) !== 0).length,
      alH,
      alI;
    if (info.isEnabled) {
      if (count === 0) {
        alH = "Chưa bật";
        alI = "Bật ít nhất một việc trong lộ trình.";
      } else {
        alH = "Sẵn sàng";
        alI = count + " việc, chạy lần lượt từ trên xuống.";
      }
    } else {
      alH = "Tạm đóng";
      alI = "Nhật Trình đang tạm đóng, xin quay lại sau.";
    }
    action.apply(status, NUMBERS71.NHAT_TRINH, alH, alI, info.isEnabled && count > 0, "lượt");
  }
  function alF() {
    toggle.set((info.thuLocFlags & NUMBERS47.TU_NHAN) !== 0);
    buildChip();
    buildSlot();
    alE();
  }
  alF();
  return {
    root: tabElement,
    setInfo(info2) {
      info = info2;
      status = info2.status;
      alF();
    },
    setThuLoc(thuLoc) {
      info.thuLocFlags = thuLoc.flags;
      info.thuLocSources = thuLoc.sources;
      toggle.set((thuLoc.flags & NUMBERS47.TU_NHAN) !== 0);
      buildChip();
    },
    setStatus(status2) {
      status = status2;
      alE();
    },
    setFree() {},
  };
}
export { getHoPhap, getNhatTrinh };
