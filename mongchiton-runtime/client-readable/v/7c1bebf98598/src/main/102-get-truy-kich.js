import "./101-get-train.js";
import {
  D as getTextContent,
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
import { a as aif } from "../ui-kit/title-tooltip.js";
import { V as Scroll } from "../ui-kit/art-loader.js";
import {
  LABELS45,
  LABELS46,
  VALUE_2419,
  VALUE_517,
  VALUE_862,
  buildStepper2,
  dlt,
  getTextContent27,
  head16,
} from "./101-get-train.js";
function getTruyKich(al1) {
  let { W: w, H: h, desk } = Ap,
    y = Ap.BH + 8,
    y2 = Ap.desk ? h - 58 : h - 56,
    nameX = desk ? 4 : 6,
    w2 = desk ? 250 : 266,
    w3 = desk ? w - 2 * nameX - 4 - w2 : 300,
    nameX2 = nameX + w3 + (desk ? 4 : 6),
    alb = desk ? 38 : 34,
    tabElement = a7q(getRoot2("div", "tc-tab"), 0, 0, w, h);
  tabElement.appendChild(Bj(w, h));
  let banner = buildBanner(
    w,
    72,
    "TRỢ CHIẾN TRUY KÍCH",
    "Ghi tên kẻ thù, tới giờ hiệp khách tự truy lùng khắp giang hồ.",
    ["TRUY NÃ", "Khắp giang hồ"],
  );
  tabElement.appendChild(banner.root);
  tabElement.appendChild(buildSection(nameX, y, w3, y2 - 8 - y, "Danh sách truy kích").root);
  let text = buildText("", 11, LABELS64.PAPER_DIM, false, {
      x: nameX + w3 - 100,
      y: y + 6,
      w: 80,
      align: "right",
    }),
    y3 = y + VALUE_2419 + 2,
    woundFrame = getWoundFrame("inputBg", nameX + 8, y3, w3 - 96, 26),
    root = getRoot2("input", "tc-input tc-fs-12");
  root.type = "text";
  root.maxLength = 32;
  root.placeholder = "Gõ tên nhân vật...";
  root.autocomplete = "off";
  a7q(root, nameX + 12, y3 + 3, w3 - 104, 20);
  let claim2 = getClaim2("button", "THÊM", () => alE());
  claim2.classList.add("tc-fs-12", "t-bold");
  a7q(claim2, nameX + w3 - (Ap.desk ? 84 : 80), y3, 70, 26);
  let y4 = y3 + 34,
    height = y2 - 14 - y4,
    all = w3 - 16,
    viewport = a7q(getRoot2("div", "tc-view"), nameX + 8, y4, all - 15, height),
    content = a7q(getRoot2("div", "tc-scroll"), 0, 0, all - 15);
  viewport.appendChild(content);
  let text2 = buildText(
    "Chưa có ai. Gõ tên nhân vật đang trực tuyến rồi bấm Thêm.",
    12,
    LABELS64.PAPER_DIM,
    false,
    { x: nameX + 20, y: y4 + 70, w: w3 - 40, align: "center" },
  );
  tabElement.append(text, woundFrame, root, claim2, viewport, text2);
  let scroll = new Scroll({
    parent: tabElement,
    viewport: viewport,
    content: content,
    x: nameX + 8 + all - 15,
    y: y4,
    height: height,
  });
  root.addEventListener("keydown", (event) => {
    event.stopPropagation();
    if (event.key === "Enter") {
      alE();
    }
  });
  tabElement.appendChild(buildSection(nameX2, y, w2, head16, "Ưu tiên đánh").root);
  let alq = LABELS45.map((name, index) => {
      let radioElement = a7q(
        getRoot2("div", "tc-radio"),
        nameX2 + 12 + (index % 2) * ((w2 - 24) / 2),
        y + VALUE_2419 + 8 + Math.floor(index / 2) * 28,
        (w2 - 24) / 2,
        18,
      );
      radioElement.append(
        getRoot2("div", "tc-radio-box"),
        buildText(name, 12, LABELS64.PAPER, false, { x: 18, y: 0 }),
      );
      radioElement.addEventListener("click", () => {
        priority = index;
        buildOn();
        alF();
      });
      tabElement.appendChild(radioElement);
      return radioElement;
    }),
    text3 = buildText("", 11, LABELS64.PAPER_DIM, false, {
      x: nameX2 + 12,
      y: y + head16 - 24,
      w: w2 - 24,
    });
  tabElement.appendChild(text3);
  let y5 = y + head16 + 6,
    head = y2 - 8 - y5;
  tabElement.appendChild(buildSection(nameX2, y5, w2, head, "Khung giờ truy kích").root);
  let alv = y5 + VALUE_2419 + 8,
    alw = dlt.map(([minute, minute2]) => {
      let toggle = buildToggle("", 20, () => alK()),
        start = buildStepper2(minute, () => alK()),
        dash = buildText("đến", 11, LABELS64.GOLD, true),
        end = buildStepper2(minute2, () => alK());
      tabElement.append(toggle.root, start.root, dash, end.root);
      return { on: toggle, start: start, end: end, dash: dash };
    }),
    text4 = buildText(
      "Không bật khung nào thì truy kích cả ngày. Khung qua nửa đêm vẫn được.",
      10,
      LABELS64.PAPER_DIM,
      false,
      { x: nameX2 + 12, y: y5 + head - 32, w: w2 - 24 },
    );
  tabElement.appendChild(text4);
  tabElement.appendChild(a7q(getRoot2("div", "tc-rule"), 8, y2 - 4, w - 16, 1));
  let name = buildText("", 12, LABELS64.GOLD_LIGHT, true, {
      x: Ap.desk ? 14 : 10,
      y: y2 + (desk ? 2 : 4),
    }),
    text5 = buildText(
      "Giao chiến thì tự bật PK Toàn, hết giờ trả lại. Chỉ truy ở bản đồ cho phép PK, theo đúng luật PK.",
      10,
      LABELS64.PAPER_DIM,
      false,
      { x: Ap.desk ? 14 : 10, y: y2 + (desk ? 17 : 22), w: w - Ap.AW - (Ap.desk ? 30 : 22) },
    ),
    action = buildAction(() => {
      if (status.isRunning) {
        al1.stop();
        return;
      }
      al1.start({ priority: priority, windows: alJ() });
    });
  a7q(action.root, w - Ap.AW - (Ap.desk ? 8 : 4), y2);
  tabElement.append(name, text5, action.root);
  let info = {
      isEnabled: true,
      maxTargets: 10,
      maxWindows: 3,
      priority: 0,
      windows: [],
      targets: [],
    },
    status = {
      isRunning: false,
      mode: 0,
      targetID: 0,
      statusText: "",
      runsDone: 0,
      runsPlanned: 0,
    },
    priority = 0;
  function alE() {
    let text = root.value.trim();
    if (text) {
      root.value = "";
      al1.edit({ action: 1, name: text });
    }
  }
  function alF() {
    al1.save({ section: NUMBERS71.TRUY_KICH, priority: priority, windows: alJ() });
  }
  function buildOn() {
    alq.forEach((item, index) => item.classList.toggle("is-on", index === priority));
    text3.textContent = LABELS46[Math.max(0, Math.min(3, priority))];
  }
  function alH() {
    let VALUE_5 = Math.max(3, Math.min(VALUE_517, info.maxWindows)),
      alP = VALUE_5 > 3 ? 23 : 30;
    alw.forEach((item, index) => {
      let alS = index < VALUE_5,
        y = alv + index * alP;
      a7q(item.on.root, nameX2 + 14, y + 2);
      a7q(item.start.root, nameX2 + 40, y);
      a7q(item.dash, nameX2 + 40 + VALUE_862 + 6, y + 1);
      a7q(item.end.root, nameX2 + 40 + VALUE_862 + 32, y);
      for (let alU of [item.on.root, item.start.root, item.dash, item.end.root]) {
        a7C(alU, !alS);
      }
      if (!alS) {
        item.on.set(false);
      }
    });
    a7C(text4, VALUE_5 >= VALUE_517);
  }
  function alI() {
    for (let alO of alw) {
      let selected = alO.on.selected;
      alO.start.enabled = selected;
      alO.end.enabled = selected;
    }
  }
  function alJ() {
    let list = [],
      maxWindows = Math.max(1, info.maxWindows);
    for (let alQ of alw) {
      if (alQ.on.selected && list.length < maxWindows) {
        list.push({ start: alQ.start.minute, end: alQ.end.minute });
      }
    }
    return list;
  }
  function alK() {
    alI();
    alF();
    alM();
  }
  function buildChip() {
    content.replaceChildren();
    let w = all - 15,
      alP = status.isRunning && status.mode === NUMBERS71.TRUY_KICH;
    info.targets.forEach((target, index) => {
      let alT = alP && target.roleID === status.targetID,
        alU = a7q(
          getRoot2("div", "tc-chip tc-tk-row" + (alT ? " is-selected" : "")),
          0,
          index * alb + 1,
          w,
          alb - 4,
        ),
        text = buildText(String(index + 1), 11, LABELS64.GOLD_LIGHT, true, {
          x: 5,
          y: 7,
          w: 20,
          align: "center",
        });
      text.classList.add("tc-badge");
      let text2 = buildText(target.name, 13, alT ? LABELS64.GOLD_LIGHT : LABELS64.PAPER, true, {
        x: 30,
        y: 0,
        w: desk ? w - 30 - 6 : w - 110,
      });
      text2.classList.add("tc-nowrap");
      if (desk) {
        aif(text2, target.name);
      }
      let name =
          desk && alT
            ? "Đang truy · " + (target.isOnline ? "Cấp " + target.level : "ngoại tuyến")
            : (target.isOnline ? "Trực tuyến · Cấp " + target.level : "Ngoại tuyến") +
              (alT ? " · đang truy" : ""),
        text3 = buildText(name, 10, target.isOnline ? LABELS64.PAPER_DIM : LABELS64.GREY, false, {
          x: 30,
          y: desk ? 20 : 16,
          w: desk ? w - 30 - 66 : w - 110,
        });
      text3.classList.add("tc-nowrap");
      let claim2 = getClaim2("smallButton", "Lên", () =>
        al1.edit({ action: 3, roleID: target.roleID }),
      );
      claim2.classList.add("tc-remove");
      aif(claim2, "Đưa lên đầu danh sách");
      claim2.disabled = index === 0;
      a7q(claim2, w - 62, desk ? 17 : 6, 34, 18);
      let root = buildIbtn({ skin: "closeButton" }, "Xoá khỏi danh sách", () =>
        al1.edit({ action: 2, roleID: target.roleID }),
      );
      root.classList.add("tc-remove");
      a7q(root, w - 24, desk ? 17 : 6, 19, 18);
      alU.append(text, text2, text3, claim2, root);
      content.appendChild(alU);
    });
    let alQ = info.targets.length * alb;
    content.style.height = alQ + "px";
    scroll.update(alQ);
    a7C(text2, info.targets.length > 0);
    text.textContent = info.targets.length + "/" + info.maxTargets + " người";
  }
  function alM() {
    let alO = status.isRunning && status.mode === NUMBERS71.TRUY_KICH;
    buildC(name, alO ? "Đã hạ gục " + status.runsDone + " người" : "Truy kích theo khung giờ");
    let alP = alJ().map((item) => getTextContent27(item.start) + "-" + getTextContent27(item.end)),
      alQ,
      alR;
    if (info.isEnabled) {
      if (info.targets.length === 0) {
        alQ = "Chưa có ai";
        alR = "Thêm ít nhất một nhân vật cần truy kích.";
      } else {
        alQ = "Sẵn sàng";
        alR = info.targets.length + " người · " + (alP.length > 0 ? alP.join(",\x20") : "cả ngày");
      }
    } else {
      alQ = "Tạm đóng";
      alR = "Truy kích đang tạm đóng, xin quay lại sau.";
    }
    action.apply(
      status,
      NUMBERS71.TRUY_KICH,
      alQ,
      alR,
      info.isEnabled && info.targets.length > 0,
      "",
    );
  }
  function alN() {
    priority = info.priority;
    buildOn();
    alH();
    alw.forEach((item, index) => {
      let alQ = info.windows[index];
      item.on.set(!!alQ);
      if (alQ) {
        item.start.minute = alQ.start;
        item.end.minute = alQ.end;
      }
    });
    alI();
    buildChip();
    alM();
  }
  alN();
  return {
    root: tabElement,
    setInfo(info2) {
      info = info2;
      status = info2.status;
      alN();
    },
    setStatus(status2) {
      let alP =
        status2.targetID !== status.targetID ||
        status2.isRunning !== status.isRunning ||
        status2.mode !== status.mode;
      status = status2;
      if (alP) {
        buildChip();
      }
      alM();
    },
    setFree() {},
  };
}
var VALUE_283 = 28;
var head17 = 92;
var VALUE_255 = 25;
var VALUE_2420 = 24;
function buildChip(layerElement, x, y, w, head, al6, al7) {
  let root = a7q(getRoot2("div", "tc-chip"), x, y, w, head),
    text = buildText(
      "",
      12,
      LABELS64.PAPER,
      true,
      al6
        ? { x: 2, y: Math.round((head - 18) / 2), w: w - 4, align: "center" }
        : { x: 8, y: Math.round((head - 18) / 2), w: w - 56 },
    );
  text.classList.add("tc-nowrap");
  let text2 = buildText("", 11, LABELS64.PAPER_DIM, false, {
    x: w - 52,
    y: Math.round((head - 17) / 2),
    w: 46,
    align: "right",
  });
  text2.classList.add("tc-nowrap");
  root.append(text, text2);
  layerElement.appendChild(root);
  let record = {
    root: root,
    data: null,
    disabled: false,
    locked: false,
    setText(textContent, icon) {
      text.textContent = textContent;
      aif(text, textContent);
      text2.textContent = icon || "";
    },
    set(alc) {
      root.classList.toggle("is-selected", alc);
      root.classList.toggle("is-disabled", record.disabled);
      root.classList.toggle("is-locked", record.locked);
    },
  };
  root.addEventListener("click", () => {
    if (!record.disabled && !record.locked) {
      al7(record);
    }
  });
  return record;
}
function getVanTieu(al1) {
  let { W: w, H: h, desk } = Ap,
    y = Ap.BH + 8,
    y2 = Ap.desk ? h - 58 : h - 56,
    nameX = desk ? 4 : 6,
    w2 = desk ? 208 : 262,
    nameX2 = nameX + w2 + (desk ? 4 : 6),
    w3 = desk ? w - nameX2 - 4 : 304,
    root = a7q(getRoot2("div", "tc-tab"), 0, 0, w, h);
  root.appendChild(Bj(w, h));
  let banner = buildBanner(
    w,
    72,
    "TRỢ CHIẾN VẬN TIÊU",
    "Nhận tiêu ở Tiêu Cục, hộ tống tiêu xa tới nơi, giao tiêu lĩnh thưởng.",
    ["MIỄN PHÍ", "Tạm thời"],
  );
  root.appendChild(banner.root);
  let head = y2 - 8 - y;
  root.appendChild(buildSection(nameX, y, w2, head, "Tiêu xa của bang").root);
  let layerElement = a7q(
      getRoot2("div", "tc-layer"),
      nameX + 8,
      y + VALUE_2420 + 2,
      w2 - 16,
      head - VALUE_2420 - 6,
    ),
    text = buildText("", 12, LABELS64.PAPER_DIM, false, {
      x: nameX + 12,
      y: y + 100,
      w: w2 - 24,
      align: "center",
    });
  root.append(layerElement, text);
  root.appendChild(buildSection(nameX2, y, w3, head17, "Điểm đến").root);
  let layerElement2 = a7q(
      getRoot2("div", "tc-layer"),
      nameX2 + 8,
      y + VALUE_2420 + 2,
      w3 - 16,
      head17 - VALUE_2420 - 4,
    ),
    y3 = y + head17 + 6,
    head2 = head - head17 - 6;
  root.appendChild(buildSection(nameX2, y3, w3, head2, "Phần thưởng muốn lấy").root);
  let layerElement3 = a7q(
    getRoot2("div", "tc-layer"),
    nameX2 + 8,
    y3 + VALUE_2420 + 2,
    w3 - 16,
    head2 - VALUE_2420 - 4,
  );
  root.append(layerElement2, layerElement3);
  root.appendChild(a7q(getRoot2("div", "tc-rule"), 8, y2 - 4, w - 16, 1));
  let name = buildText("Lượt hôm nay còn 0", 12, LABELS64.GOLD_LIGHT, true, {
      x: Ap.desk ? 14 : 10,
      y: y2 + 5,
    }),
    name2 = buildText("", 11, LABELS64.PAPER_DIM, false, {
      x: Ap.desk ? 14 : 10,
      y: y2 + 26,
      w: w - Ap.AW - (Ap.desk ? 30 : 24),
    }),
    action = buildAction(() => {
      if (status.isRunning) {
        al1.stop();
        return;
      }
      al1.start(alx());
    });
  a7q(action.root, w - Ap.AW - (Ap.desk ? 8 : 4), y2);
  root.append(name, name2, action.root);
  let info = {
      isEnabled: true,
      canUse: false,
      hint: "",
      timesLeft: 0,
      copperCost: 0,
      bangGongNeed: 0,
      bangGongNow: 0,
      carts: [],
    },
    status = { isRunning: false, mode: 0, statusText: "", runsDone: 0, runsPlanned: 0 },
    transportID = 0,
    sceneID = 0,
    rewardItemID = 0,
    list = [],
    list2 = [],
    list3 = [],
    alw = (transportID) => info.carts.find((cart) => cart.id === transportID) || null,
    alx = () => ({ transportID: transportID, sceneID: sceneID, rewardItemID: rewardItemID });
  function aly() {
    layerElement.replaceChildren();
    list = info.carts.map((cart, index) => {
      let chip = buildChip(layerElement, 0, index * VALUE_283, w2 - 16, VALUE_283 - 3, false, alC);
      chip.data = cart;
      chip.setText(cart.name, cart.isLearn ? "" : "Chưa học");
      chip.disabled = !cart.isLearn;
      return chip;
    });
    text.textContent = info.canUse ? "" : info.hint;
  }
  function alz() {
    let alG = alw(transportID),
      destinations = alG ? alG.destinations : [],
      rewards = alG ? alG.rewards : [];
    if (!destinations.some((destination) => destination.sceneID === sceneID)) {
      sceneID = destinations.length > 0 ? destinations[0].sceneID : 0;
    }
    if (!rewards.some((reward) => reward.itemID === rewardItemID)) {
      rewardItemID = rewards.length > 0 ? rewards[0].itemID : 0;
    }
    layerElement2.replaceChildren();
    let w = (w3 - 16 - 8) / 3;
    list2 = destinations.map((data, index) => {
      let chip = buildChip(
        layerElement2,
        (index % 3) * (w + 4),
        Math.floor(index / 3) * 54,
        w,
        50,
        true,
        alD,
      );
      chip.data = data;
      chip.setText(getTextContent(data.mapName), "");
      return chip;
    });
    layerElement3.replaceChildren();
    let w2 = (w3 - 16 - 4) / 2;
    list3 = rewards.map((data, index) => {
      let chip = buildChip(
        layerElement3,
        (index % 2) * (w2 + 4),
        Math.floor(index / 2) * VALUE_255,
        w2,
        VALUE_255 - 3,
        false,
        alE,
      );
      chip.data = data;
      chip.setText(data.name, "x" + data.count);
      return chip;
    });
    alA();
  }
  function alA() {
    let isRunning = status.isRunning;
    for (let alH of list) {
      alH.locked = isRunning;
      alH.set(alH.data.id === transportID);
    }
    for (let alI of list2) {
      alI.locked = isRunning;
      alI.set(alI.data.sceneID === sceneID);
    }
    for (let alJ of list3) {
      alJ.locked = isRunning;
      alJ.set(alJ.data.itemID === rewardItemID);
    }
  }
  function alB() {
    alF();
    al1.save({ section: NUMBERS71.VAN_TIEU, ...alx() });
  }
  function alC(alG) {
    transportID = alG.data.id;
    alz();
    alB();
  }
  function alD(alG) {
    sceneID = alG.data.sceneID;
    alB();
  }
  function alE(alG) {
    rewardItemID = alG.data.itemID;
    alB();
  }
  function alF() {
    alA();
    let alG = alw(transportID),
      alH = !!alG && alG.isLearn && sceneID > 0,
      alI,
      hint;
    if (!info.isEnabled) {
      alI = "Tạm đóng";
      hint = "Trợ Chiến đang tạm đóng, xin quay lại sau.";
    } else {
      if (!info.canUse) {
        alI = "Chưa đủ điều kiện";
        hint = info.hint;
      } else {
        if (info.timesLeft <= 0) {
          alI = "Hết lượt";
          hint = "Hôm nay đã hết lượt vận tiêu cá nhân.";
        } else {
          if (!alH) {
            alI = "Chưa chọn";
            hint = "Chọn tiêu xa và điểm đến rồi bấm Khởi hành.";
          } else {
            let destination = alG.destinations.find(
              (destination) => destination.sceneID === sceneID,
            );
            alI = "Sẵn sàng";
            hint =
              "Áp " +
              alG.name +
              " tới " +
              getTextContent(destination ? destination.mapName : "") +
              ", còn " +
              info.timesLeft +
              " chuyến.";
          }
        }
      }
    }
    let alK = info.isEnabled && info.canUse && info.timesLeft > 0 && alH;
    action.apply(status, NUMBERS71.VAN_TIEU, alI, hint, alK, "chuyến");
  }
  alF();
  return {
    root: root,
    setInfo(info2) {
      info = info2;
      status = info2.status;
      transportID = info2.selectedTransportID;
      sceneID = info2.selectedSceneID;
      rewardItemID = info2.selectedRewardItemID;
      let alH = alw(transportID);
      if (!alH || !alH.isLearn) {
        transportID = 0;
        for (let cart of info.carts) {
          if (cart.isLearn) {
            transportID = cart.id;
          }
        }
      }
      aly();
      alz();
      buildC(name, "Lượt hôm nay còn " + info.timesLeft);
      let alI = info.canUse && info.bangGongNow >= info.bangGongNeed;
      buildC(
        name2,
        info.canUse
          ? "Cọc " +
              xj(info.copperCost) +
              " đồng · Cống hiến " +
              info.bangGongNow +
              "/" +
              info.bangGongNeed
          : info.hint,
        alI ? LABELS64.PAPER_DIM : LABELS64.DANGER,
      );
      alF();
    },
    setStatus(status2) {
      status = status2;
      alF();
    },
    setFree(free) {
      banner.setSeal(free ? "MIỄN PHÍ" : "", free ? "Tạm thời" : "");
    },
  };
}
export { getTruyKich, getVanTieu };
