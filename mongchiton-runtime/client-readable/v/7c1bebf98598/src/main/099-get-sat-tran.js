import "./098-get-san-lung.js";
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
  l as buildIbtn,
  p as a7C,
} from "../ui-kit/drawer-controls.js";
import { V as Scroll } from "../ui-kit/art-loader.js";
import {
  LABELS42,
  LABELS43,
  Nn,
  UK,
  VALUE_2415,
  VALUE_309,
  buildStepper,
} from "./098-get-san-lung.js";
function getSatTran(al1) {
  let { W: w, H: h, desk } = Ap,
    y = desk ? Ap.BH + 7 : 79,
    head = desk ? 92 : 88,
    al7 = desk ? 4 : 6,
    nameX = desk ? 4 : 6,
    w2 = desk ? 248 : 280,
    w3 = desk ? Math.floor((w - 2 * nameX - 3 * al7) / 4) : 138,
    y2 = desk ? y + head + 6 : 173,
    y3 = h - 56,
    ald = desk ? y3 - 6 : 378,
    x = nameX + w2 + (desk ? 4 : 6),
    w4 = desk ? w - x - 4 : 286,
    alg = desk
      ? {
          radio: 28,
          radio2: 20,
          note: 70,
          rule: 98,
          gap: 102,
          gapT: 104,
          team: 128,
          rad: 150,
          radL: 151,
          lead: 174,
          leadBg: 171,
          leadBox: 172,
        }
      : {
          radio: 30,
          radio2: 22,
          note: 77,
          rule: 96,
          gap: 103,
          gapT: 105,
          team: 129,
          rad: 151,
          radL: 152,
          lead: 178,
          leadBg: 175,
          leadBox: 176,
        },
    root = a7q(getRoot2("div", "tc-tab"), 0, 0, w, h);
  root.appendChild(Bj(w, h));
  root.appendChild(
    buildBanner(w, 72, "SÁT TRẬN", "Bày thế trận, kẻ nào phạm đến tự chuốc lấy họa.", [
      "SÁT TRẬN",
      "Liên trảm",
    ]).root,
  );
  let info = {
      isEnabled: true,
      openThes: 15,
      flags: 0,
      radius: 12,
      maxRadius: 25,
      leaderName: "",
      isLungSatZone: false,
      zoneText: "",
      maxNames: 20,
      names: [],
      kills: 0,
      deaths: 0,
      assists: 0,
      streak: 0,
      bestStreak: 0,
      weekKills: 0,
      weekRank: 0,
      isTitleOn: false,
      tops: [],
      runningThe: -1,
      postText: "",
      confirmSeconds: 0,
    },
    status = { isRunning: false, mode: 0, statusText: "", runsDone: 0, runsPlanned: 0 },
    hoThan = Nn.HO_THAN,
    index = 0,
    timer = 0,
    aln = UK.map(([name, name2, name3], index) => {
      let card = a7q(
          getRoot2("div", "tc-chip tc-thecard"),
          nameX + 1 + index * (w3 + al7),
          y,
          w3,
          head,
        ),
        text = buildText(name, 14, LABELS64.PAPER, true, { x: 12, y: desk ? 12 : 7 }),
        text2 = buildText(name2, 10, LABELS64.GOLD, false, {
          x: 13,
          y: desk ? 30 : 26,
          w: w3 - 20,
        });
      text2.classList.add("tc-nowrap");
      let text3 = buildText(name3, 10, LABELS64.PAPER_DIM, false, {
          x: 7,
          y: desk ? 46 : 44,
          w: w3 - 14,
        }),
        run = buildText(
          "ĐANG BÀY",
          9,
          LABELS64.JADE,
          true,
          desk
            ? { x: w3 - 76, y: 1, w: 70, align: "right" }
            : { x: w3 - 76, y: head - 15, w: 70, align: "right" },
        );
      card.append(text, text2, text3, run);
      card.addEventListener("click", () => {
        if (!(!info.isEnabled || !amb(index) || index === hoThan)) {
          hoThan = index;
          buildSelected2();
          buildDisabled();
          ame();
          amn();
        }
      });
      root.appendChild(card);
      return { card: card, run: run };
    });
  root.appendChild(buildSection(nameX, y2, w2, ald - y2, "Mục tiêu").root);
  let w5 = (w2 - 24) / 2,
    alp = LABELS42.map((name, index2) => {
      let radioElement = a7q(
        getRoot2("div", "tc-radio"),
        nameX + 12 + (index2 % 2) * w5,
        y2 + alg.radio + Math.floor(index2 / 2) * alg.radio2,
        w5,
        18,
      );
      radioElement.append(
        getRoot2("div", "tc-radio-box"),
        buildText(name, 12, LABELS64.PAPER, false, { x: 18, y: 0 }),
      );
      radioElement.addEventListener("click", () => {
        index = index2;
        buildOn();
        ame();
      });
      root.appendChild(radioElement);
      return radioElement;
    }),
    text = buildText("", 10, LABELS64.PAPER_DIM, false, {
      x: nameX + 12,
      y: y2 + alg.note,
      w: w2 - 24,
    });
  root.append(text, a7q(getRoot2("div", "tc-rule"), nameX + 12, y2 + alg.rule, w2 - 24, 1));
  let stepper = buildStepper(10, 5, 60, 5, "cấp", desk ? 40 : 50, () => ame());
  a7q(stepper.root, nameX + w2 - 12 - stepper.width, y2 + alg.gap);
  let toggle = buildToggle("Tha người thấp hơn", w2 - stepper.width - 40, () => ame());
  a7q(toggle.root, nameX + 12, y2 + alg.gapT);
  let toggle2 = buildToggle("Bảo vệ cả đồng đội trong tổ đội", w2 - 24, () => ame());
  a7q(toggle2.root, nameX + 12, y2 + alg.team);
  let stepper2 = buildStepper(12, 5, 25, 1, "ô", desk ? 40 : 50, () => ame());
  a7q(stepper2.root, nameX + w2 - 12 - stepper2.width, y2 + alg.rad);
  let name = buildText("Bán kính canh giữ", 12, LABELS64.PAPER, false, {
      x: nameX + 12,
      y: y2 + alg.radL,
    }),
    name2 = buildText("Chủ soái", 12, LABELS64.PAPER, false, { x: nameX + 12, y: y2 + alg.lead }),
    woundFrame = getWoundFrame("inputBg", nameX + 74, y2 + alg.leadBg, w2 - 24 - 62, 22),
    root2 = getRoot2("input", "tc-input tc-fs-12");
  root2.type = "text";
  root2.maxLength = 32;
  root2.placeholder = "Trống = đội trưởng";
  root2.autocomplete = "off";
  a7q(root2, nameX + 78, y2 + alg.leadBox, w2 - 24 - 70, 20);
  root2.addEventListener("keydown", (event) => event.stopPropagation());
  root2.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(ame, 800);
  });
  root.append(
    stepper.root,
    toggle.root,
    toggle2.root,
    stepper2.root,
    name,
    name2,
    woundFrame,
    root2,
  );
  root.appendChild(buildSection(x, y2, w4, ald - y2, "").root);
  let list = ["Chiến pháp", "Danh sách", "Chiến tích"],
    alB = desk ? (w4 - 12) / list.length : (w4 - 40) / list.length,
    list2 = [],
    alD = list.map((name, index) => {
      let chipElement = a7q(
        getRoot2("div", "tc-chip tc-pagetab"),
        (desk ? x + 6 : x + 20) + index * alB + 4,
        y2 + (desk ? 6 : 4),
        alB - 8,
        20,
      );
      chipElement.appendChild(
        buildText(name, 12, LABELS64.PAPER_DIM, true, { x: 0, y: 2, w: alB - 8, align: "center" }),
      );
      chipElement.addEventListener("click", () => buildSelected(index));
      root.appendChild(chipElement);
      let layerElement = a7q(getRoot2("div", "tc-layer"), x, y2, w4, ald - y2);
      root.appendChild(layerElement);
      list2.push(layerElement);
      return chipElement;
    });
  if (desk) {
    for (let amp of list2) {
      root.insertBefore(amp, alD[0]);
    }
  }
  let alE = list2[0],
    y4 = VALUE_2415 + 8,
    stepper3 = buildStepper(30, 0, 90, 5, "%", desk ? 58 : 64, () => ame(), "Không rút");
  a7q(stepper3.root, w4 - 12 - stepper3.width, y4);
  alE.append(
    stepper3.root,
    buildText("Rút lui khi máu dưới", 12, LABELS64.PAPER, false, { x: 12, y: y4 }),
    buildText("Bị vây từ 2 người, hoặc đánh tay đôi mà đang thua.", 10, LABELS64.PAPER_DIM, false, {
      x: 12,
      y: y4 + 20,
      w: w4 - 24,
    }),
  );
  y4 += desk ? 46 : 40;
  let alH = desk ? 22 : 24,
    alI = (textContent, y) => {
      let toggle = buildToggle(textContent, w4 - 24, () => ame());
      a7q(toggle.root, 12, y);
      alE.appendChild(toggle.root);
      return toggle;
    },
    alJ = alI("Rút xong dùng Hồi Thành Phù", y4),
    alK = alI("Ra đòn theo bảng combo trong game", y4 + alH),
    alL = alI("Rảnh thì treo máy đánh quái tại chỗ", y4 + alH * 2),
    alM = alI("Liên trảm thì báo toàn máy chủ", y4 + alH * 3);
  alE.appendChild(
    buildText(
      "Không đánh tổ đội, bang, hảo hữu, phu thê, sư đồ. Giữ nguyên luật PK của game.",
      10,
      LABELS64.GREY,
      false,
      { x: 12, y: ald - y2 - 34, w: w4 - 24 },
    ),
  );
  let parent = list2[1],
    y5 = VALUE_2415 + 2,
    woundFrame2 = getWoundFrame("inputBg", 12, y5, w4 - 24 - 128, 24),
    root3 = getRoot2("input", "tc-input tc-fs-12");
  root3.type = "text";
  root3.maxLength = 32;
  root3.placeholder = "Tên nhân vật...";
  root3.autocomplete = "off";
  a7q(root3, 16, y5 + 2, w4 - 24 - 136, 20);
  root3.addEventListener("keydown", (event) => {
    event.stopPropagation();
    if (event.key === "Enter") {
      amg(1);
    }
  });
  let claim2 = getClaim2("smallButton", "BỎ QUA", () => amg(1)),
    claim22 = getClaim2("smallButton", "ƯU TIÊN", () => amg(2));
  for (let amq of [claim2, claim22]) {
    amq.classList.add("tc-fs-11", "t-bold");
  }
  a7q(claim2, w4 - 12 - 124, y5, 60, 24);
  a7q(claim22, w4 - 12 - 60, y5, 60, 24);
  let text2 = buildText("", 10, LABELS64.PAPER_DIM, false, { x: 12, y: y5 + 27, w: w4 - 24 }),
    y6 = y5 + 44,
    height = ald - y2 - y6 - 6,
    viewport = a7q(getRoot2("div", "tc-view"), 10, y6, w4 - 20 - 15, height),
    content = a7q(getRoot2("div", "tc-scroll"), 0, 0, w4 - 20 - 15);
  viewport.appendChild(content);
  let text3 = buildText(
    "Bỏ qua: không bao giờ đánh.\nƯu tiên: thấy là đánh trước.",
    11,
    LABELS64.PAPER_DIM,
    false,
    { x: 20, y: y6 + 34, w: w4 - 40, align: "center" },
  );
  text3.classList.add("tc-pre");
  parent.append(woundFrame2, root3, claim2, claim22, text2, viewport, text3);
  let scroll = new Scroll({
      parent: parent,
      viewport: viewport,
      content: content,
      x: w4 - 25,
      y: y6,
      height: height,
    }),
    am0 = list2[2],
    list3 = ["Hạ gục", "Bị hạ", "Hỗ trợ", "Liên trảm", "Kỷ lục", "Tuần này"],
    w6 = (w4 - 24 - 8) / 3,
    am3 = list3.map((name, index) => {
      let amt = a7q(
          getRoot2("div", "tc-chip tc-stat" + (index === 1 ? " is-danger" : "")),
          12 + (index % 3) * (w6 + 4),
          VALUE_2415 + 2 + Math.floor(index / 3) * 36,
          w6,
          32,
        ),
        text = buildText("0", 14, index === 1 ? LABELS64.WARN : LABELS64.GOLD_LIGHT, true, {
          x: 0,
          y: 13,
          w: w6,
          align: "center",
        });
      amt.append(
        buildText(name, 10, LABELS64.PAPER_DIM, false, { x: 0, y: 1, w: w6, align: "center" }),
        text,
      );
      am0.appendChild(amt);
      return text;
    }),
    y7 = VALUE_2415 + 2 + 72 + 2,
    name3 = buildText("", 9, LABELS64.PAPER_DIM, false, {
      x: w4 - 172,
      y: y7 + 3,
      w: 160,
      align: "right",
    }),
    layerElement = a7q(getRoot2("div", "tc-layer"), 12, y7 + 18, w4 - 24, 80);
  am0.append(
    buildText("Ma Đầu tuần", 12, LABELS64.GOLD_LIGHT, true, { x: 14, y: y7 }),
    name3,
    layerElement,
  );
  root.appendChild(a7q(getRoot2("div", "tc-rule"), 8, y3 - 4, w - 16, 1));
  let text4 = buildText("", 12, LABELS64.GOLD_LIGHT, true, {
    x: desk ? 14 : 10,
    y: y3 + (desk ? 6 : 4),
    w: w - Ap.AW - (desk ? 26 : 100),
  });
  text4.classList.add("tc-nowrap");
  let name4 = buildText("", 10, LABELS64.PAPER_DIM, false, {
      x: desk ? 14 : 10,
      y: y3 + (desk ? 26 : 22),
      w: w - Ap.AW - (desk ? 26 : 22),
    }),
    action = buildAction(() => {
      if (status.isRunning) {
        al1.stop();
        return;
      }
      amf();
    });
  a7q(action.root, w - Ap.AW - 4, y3);
  let claim23 = getClaim2("smallButton", "ĐỔI THẾ", () => amf());
  claim23.classList.add("tc-fs-11", "t-bold");
  a7q(claim23, w - Ap.AW - 4 - 84, y3 + 2, 78, 22);
  root.append(text4, name4, action.root, claim23);
  let amb = (hoThan) => (info.openThes & (1 << hoThan)) !== 0;
  function getFlags() {
    let amr = hoThan & Nn.THE_MASK;
    amr |= (index & 3) << Nn.PRIO_SHIFT;
    if (toggle.selected) {
      amr |= Nn.CHONG_BAT;
    }
    if (toggle2.selected) {
      amr |= Nn.HO_DONG_DOI;
    }
    if (alL.selected) {
      amr |= Nn.TREO_MAY;
    }
    if (alK.selected) {
      amr |= Nn.COMBO;
    }
    if (alJ.selected) {
      amr |= Nn.HOI_THANH;
    }
    if (alM.selected) {
      amr |= Nn.KHOE;
    }
    amr |= (stepper.value & 255) << Nn.GAP_SHIFT;
    amr |= (stepper3.value & 127) << Nn.RET_SHIFT;
    return amr;
  }
  function amd() {
    return { flags: getFlags(), radius: stepper2.value, leader: root2.value.trim() };
  }
  function ame() {
    clearTimeout(timer);
    info.flags = getFlags();
    al1.save({ section: 14, ...amd() });
    amn();
  }
  function amf() {
    info.flags = getFlags();
    al1.start(amd());
  }
  function amg(action) {
    let text = root3.value.trim();
    if (text) {
      root3.value = "";
      al1.edit({ action: action, name: text });
    }
  }
  function buildSelected(index) {
    alD.forEach((item, index2) => {
      item.classList.toggle("is-selected", index2 === index);
      a7C(list2[index2], index2 !== index);
    });
  }
  function buildSelected2() {
    aln.forEach((item, index) => {
      item.card.classList.toggle("is-selected", index === hoThan);
      item.card.classList.toggle("is-disabled", !amb(index));
      a7C(
        item.run,
        !(status.isRunning && status.mode === NUMBERS71.SAT_TRAN && info.runningThe === index),
      );
    });
  }
  function buildOn() {
    alp.forEach((item, index2) => item.classList.toggle("is-on", index2 === index));
    text.textContent = LABELS43[Math.max(0, Math.min(3, index))];
  }
  function buildDisabled() {
    let amr = hoThan === Nn.HO_GIA,
      chanLong = hoThan === Nn.LUNG_SAT;
    buildC(
      name,
      chanLong ? "Bán kính: cả bản đồ" : amr ? "Bán kính quanh chủ soái" : "Bán kính canh giữ",
      chanLong ? LABELS64.PAPER_DIM : LABELS64.PAPER,
    );
    a7C(stepper2.root, chanLong);
    root2.disabled = !amr;
    woundFrame.classList.toggle("is-disabled", !amr);
    buildC(name2, "Chủ soái", amr ? LABELS64.PAPER : LABELS64.GREY);
  }
  function buildChip() {
    content.replaceChildren();
    let w = w4 - 20 - 15;
    info.names.forEach((name, index) => {
      let amw = a7q(
          getRoot2("div", "tc-chip tc-namerow" + (name.type === 1 ? " is-selected" : "")),
          0,
          index * VALUE_309,
          w,
          VALUE_309 - 3,
        ),
        text = buildText(name.name, 12, name.isOnline ? LABELS64.PAPER : LABELS64.GREY, true, {
          x: 8,
          y: 0,
          w: w - 100,
        });
      text.classList.add("tc-nowrap");
      let text2 = buildText(
          (name.type === 1 ? "Ưu tiên" : "Bỏ qua") +
            " · " +
            (name.isOnline ? "Cấp " + name.level : "Ngoại tuyến"),
          9,
          name.type === 1 ? LABELS64.GOLD : LABELS64.PAPER_DIM,
          false,
          { x: 8, y: 14, w: w - 100 },
        ),
        root = buildIbtn({ skin: "closeButton" }, "Xoá khỏi danh sách", () =>
          al1.edit({ action: 3, roleID: name.roleID }),
        );
      root.classList.add("tc-remove");
      a7q(root, w - 26, 4, 19, 18);
      amw.append(text, text2, root);
      content.appendChild(amw);
    });
    let ams = info.names.length * VALUE_309;
    content.style.height = ams + "px";
    scroll.update(ams);
    a7C(text3, info.names.length > 0);
    let nameCount = info.names.filter((name) => name.type !== 1).length;
    text2.textContent =
      info.names.length +
      "/" +
      info.maxNames +
      " người · " +
      nameCount +
      " bỏ qua · " +
      (info.names.length - nameCount) +
      " ưu tiên";
    claim2.disabled = claim22.disabled = !info.isEnabled || info.names.length >= info.maxNames;
  }
  function buildNowrap() {
    let list = [
      info.kills,
      info.deaths,
      info.assists,
      info.streak,
      info.bestStreak,
      info.weekKills,
    ];
    am3.forEach((item, index) => {
      item.textContent =
        xj(list[index]) + (index === 5 && info.weekRank > 0 ? " · hạng " + info.weekRank : "");
    });
    buildC(
      name3,
      info.isTitleOn ? "Top 20 được danh hiệu Ma Đầu" : "Danh hiệu chưa mở",
      info.isTitleOn ? LABELS64.PAPER_DIM : LABELS64.GREY,
    );
    layerElement.replaceChildren();
    if (info.tops.length === 0) {
      layerElement.appendChild(
        buildText("Tuần này chưa ai hạ được người chơi nào.", 10, LABELS64.GREY, false, {
          x: 0,
          y: 20,
          w: w4 - 24,
          align: "center",
        }),
      );
      return;
    }
    let ams = (w4 - 24 - 6) / 2;
    info.tops.slice(0, 10).forEach((top, index) => {
      let amv = Math.floor(index / 5) * (ams + 6),
        y = (index % 5) * 15,
        text = buildText(top.name, 10, index < 3 ? LABELS64.PAPER : LABELS64.PAPER_DIM, index < 3, {
          x: amv + 18,
          y: y,
          w: ams - 18 - 24,
        });
      text.classList.add("tc-nowrap");
      layerElement.append(
        buildText(
          String(index + 1),
          10,
          index < 3 ? LABELS64.GOLD_LIGHT : LABELS64.PAPER_DIM,
          true,
          { x: amv - 2, y: y, w: 17, align: "right" },
        ),
        text,
        buildText(String(top.value), 10, index < 3 ? LABELS64.WARN : LABELS64.PAPER_DIM, true, {
          x: amv + ams - 22,
          y: y,
          w: 22,
          align: "right",
        }),
      );
    });
  }
  function amn() {
    let amr = status.isRunning && status.mode === NUMBERS71.SAT_TRAN,
      ams = UK[hoThan][0];
    if (amr) {
      text4.textContent =
        status.runsDone > 0
          ? "Phiên này hạ " + status.runsDone + " người · liên trảm " + info.streak
          : info.postText || "Đang bày " + ams;
    } else {
      text4.textContent =
        info.streak >= 2
          ? "Đang liên trảm " + info.streak + " người"
          : "Hạ gục " + xj(info.kills) + " người · tuần này " + info.weekKills;
    }
    let textContent;
    if (hoThan === Nn.LUNG_SAT) {
      textContent =
        "Lùng Sát chỉ ở " +
        (info.zoneText || "nơi máy chủ cho phép") +
        ". Mỗi giờ hỏi lại một lần.";
    } else {
      if (amr && info.postText && status.runsDone > 0) {
        textContent = info.postText;
      } else {
        textContent = "Giao chiến thì tắt treo máy, tự bật PK Toàn, xong việc trả lại PK cũ.";
      }
    }
    buildC(
      name4,
      textContent,
      hoThan === Nn.LUNG_SAT && !info.isLungSatZone ? LABELS64.WARN : LABELS64.PAPER_DIM,
    );
    let amu = info.isEnabled && amb(hoThan) && (hoThan !== Nn.LUNG_SAT || info.isLungSatZone),
      amv,
      amw;
    if (info.isEnabled) {
      if (amb(hoThan)) {
        if (hoThan === Nn.LUNG_SAT && !info.isLungSatZone) {
          amv = "Ngoài vùng";
          amw = "Chỗ này không được Lùng Sát.";
        } else {
          amv = "Sẵn sàng";
          amw = "Bày thế " + ams + " tại chỗ đang đứng.";
        }
      } else {
        amv = "Tạm đóng";
        amw = "Thế " + ams + " đang tạm đóng.";
      }
    } else {
      amv = "Tạm đóng";
      amw = "Sát Trận đang tạm đóng, xin quay lại sau.";
    }
    action.apply(status, NUMBERS71.SAT_TRAN, amv, amw, amu, "");
    let amx = amr && info.runningThe >= 0 && info.runningThe !== hoThan && amu;
    a7C(claim23, !amx);
    if (desk) {
      text4.style.width = (amx ? w - Ap.AW - 108 : w - Ap.AW - 22) + "px";
    }
    buildSelected2();
  }
  function amo() {
    let flags = info.flags;
    hoThan = flags & Nn.THE_MASK;
    index = (flags >> Nn.PRIO_SHIFT) & 3;
    toggle.set((flags & Nn.CHONG_BAT) !== 0);
    toggle2.set((flags & Nn.HO_DONG_DOI) !== 0);
    alL.set((flags & Nn.TREO_MAY) !== 0);
    alK.set((flags & Nn.COMBO) !== 0);
    alJ.set((flags & Nn.HOI_THANH) !== 0);
    alM.set((flags & Nn.KHOE) !== 0);
    stepper.value = Math.max(1, (flags >> Nn.GAP_SHIFT) & 255);
    stepper3.value = (flags >> Nn.RET_SHIFT) & 127;
    stepper2.max = info.maxRadius;
    stepper2.value = info.radius;
    if (document.activeElement !== root2) {
      root2.value = info.leaderName;
    }
    buildOn();
    buildDisabled();
    buildChip();
    buildNowrap();
    amn();
  }
  buildSelected(0);
  amo();
  return {
    root: root,
    setInfo(info2) {
      info = info2;
      status = info2.status;
      amo();
    },
    setStatus(status2) {
      status = status2;
      amn();
    },
    setFree() {},
  };
}
export { getSatTran };
