import "./100-get-tong-quat.js";
import {
  C as wZ,
  D as getTextContent,
  G as xt,
  H as LABELS64,
  I as buildText,
  J as buildC,
  M as buildBanner,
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
var VALUE_264 = 26;
var VALUE_802 = 80;
var head15 = 46;
var VALUE_2418 = 24;
function buildCHard(level, al2) {
  let al3 = level - al2;
  return al3 >= 3
    ? "tc-c-hard"
    : al3 >= -3
      ? LABELS64.GOLD_LIGHT
      : al3 >= -9
        ? LABELS64.JADE
        : LABELS64.GREY;
}
function getTrain(al1) {
  let { W: w, H: h, desk } = Ap,
    y = Ap.BH + 8,
    y2 = Ap.desk ? h - 58 : h - 56,
    nameX = desk ? 4 : 6,
    w2 = desk ? 136 : 180,
    nameX2 = nameX + w2 + (desk ? 4 : 6),
    w3 = desk ? w - nameX2 - 4 : 386,
    w4 = Math.floor((w3 - 8 - 15 - 6) / 2),
    head = desk ? 32 : VALUE_264,
    tabElement = a7q(getRoot2("div", "tc-tab"), 0, 0, w, h);
  tabElement.appendChild(Bj(w, h));
  let banner = buildBanner(
    w,
    72,
    "TRỢ CHIẾN TRAIN QUÁI",
    "Chọn nhiều bãi khắp giang hồ, bãi vắng quái thì tự chuyển sang bãi kế tiếp.",
    ["MIỄN PHÍ", "Tạm thời"],
  );
  tabElement.appendChild(banner.root);
  let woundFrame = getWoundFrame("inputBg", nameX, y, w2, 26),
    root = getRoot2("input", "tc-input tc-fs-12");
  root.type = "text";
  root.maxLength = 32;
  root.placeholder = "Tìm quái / bản đồ...";
  root.autocomplete = "off";
  a7q(root, nameX + 4, y + 3, w2 - 8, 20);
  let woundFrame2 = getWoundFrame("box", nameX, y + 32, w2, y2 - 8 - y - 32),
    height = y2 - 8 - y - 40,
    viewport = a7q(getRoot2("div", "tc-view"), nameX + 4, y + 36, w2 - 8 - 15, height),
    content = a7q(getRoot2("div", "tc-scroll"), 0, 0, w2 - 8 - 15);
  viewport.appendChild(content);
  tabElement.append(woundFrame, root, woundFrame2, viewport);
  let scroll = new Scroll({
      parent: tabElement,
      viewport: viewport,
      content: content,
      x: nameX + w2 - 17,
      y: y + 36,
      height: height,
    }),
    section = buildSection(nameX2, y, w3, y2 - 8 - y, ""),
    text = buildText("", 11, LABELS64.PAPER_DIM, false, {
      x: w3 - 140,
      y: 6,
      w: 120,
      align: "right",
    });
  section.root.appendChild(text);
  let height2 = y2 - 8 - y - VALUE_2418 - 8,
    viewport2 = a7q(
      getRoot2("div", "tc-view"),
      nameX2 + 4,
      y + VALUE_2418 + 4,
      w3 - 8 - 15,
      height2,
    ),
    content2 = a7q(getRoot2("div", "tc-scroll"), 0, 0, w3 - 8 - 15);
  viewport2.appendChild(content2);
  let text2 = buildText("", 12, LABELS64.PAPER_DIM, false, {
    x: nameX2 + 20,
    y: y + 120,
    w: w3 - 40,
    align: "center",
  });
  tabElement.append(section.root, viewport2, text2);
  let scroll2 = new Scroll({
    parent: tabElement,
    viewport: viewport2,
    content: content2,
    x: nameX2 + w3 - 19,
    y: y + VALUE_2418 + 4,
    height: height2,
  });
  tabElement.appendChild(a7q(getRoot2("div", "tc-rule"), 8, y2 - 4, w - 16, 1));
  let text3 = buildText("", 12, LABELS64.GOLD_LIGHT, true, { x: Ap.desk ? 14 : 10, y: y2 }),
    text4 = buildText("", 11, LABELS64.PAPER, false, {
      x: Ap.desk ? 14 : 10,
      y: y2 + 17,
      w: w - Ap.AW - (Ap.desk ? 30 : 24),
    });
  text4.classList.add(desk ? "tc-clip2" : "tc-nowrap");
  let text5 = buildText("", 10, LABELS64.PAPER_DIM, false, {
    x: Ap.desk ? 14 : 10,
    y: y2 + (desk ? 43 : 34),
    w: w - Ap.AW - (Ap.desk ? 30 : 24),
  });
  text5.classList.add("tc-nowrap");
  let action = buildAction(() => {
    if (status.isRunning) {
      al1.stop();
      return;
    }
    if (list.length > 0) {
      al1.start({ points: list.slice() });
    }
  });
  a7q(action.root, w - Ap.AW - (Ap.desk ? 8 : 4), y2);
  tabElement.append(text3, text4, text5, action.root);
  let info = {
      isEnabled: true,
      autoMinutes: 500,
      maxSelect: 5,
      switchSeconds: 60,
      selected: [],
      maps: [],
      spots: [],
      bookmarks: [],
    },
    status = { isRunning: false, mode: 0, statusText: "" },
    list = [],
    first = "suggest",
    text6 = "",
    list2 = [];
  root.addEventListener("keydown", (event) => event.stopPropagation());
  root.addEventListener("input", () => {
    if (root.value.replace(/\s+/g, "").length > 0) {
      first = "search";
    } else {
      if (first === "search") {
        first = "suggest";
      }
    }
    buildFrow();
    alJ();
  });
  function alE(sceneID) {
    let map = info.maps.find((map) => map.sceneID === sceneID);
    if (map) {
      return map.name;
    }
    let bookmark = info.bookmarks.find((bookmark) => bookmark.sceneID === sceneID);
    return bookmark ? bookmark.mapName : String(sceneID);
  }
  function alF(alN) {
    if (alN.monsterID > 0) {
      let spot = info.spots.find(
        (spot) => spot.sceneID === alN.sceneID && spot.monsterID === alN.monsterID,
      );
      return spot ? getTextContent(spot.monsterName) : "Bãi " + alN.monsterID;
    }
    return getTextContent(alE(alN.sceneID)) + "\x20(" + alN.x + "," + alN.y + ")";
  }
  function alG(sceneID, monsterID, x, y) {
    let alR = xt(sceneID, monsterID, x, y);
    return list.findIndex((item) => xt(item.sceneID, item.monsterID, item.x, item.y) === alR);
  }
  function buildFrow() {
    content.replaceChildren();
    let list = [
      [
        "suggest",
        "Gợi ý hợp cấp",
        String(info.spots.filter((spot) => spot.isSuggested).length),
        true,
      ],
      ["bookmark", "Điểm đã lưu", String(info.bookmarks.length), true],
    ];
    for (let map of info.maps) {
      list.push(["map:" + map.sceneID, getTextContent(map.name), "Cấp " + map.levelLimit, false]);
    }
    list.forEach(([first2, name, name2, isOpen], index) => {
      let alU = a7q(
          getRoot2("div", "tc-frow" + (first2 === first ? " is-selected" : "")),
          0,
          index * head,
          w2 - 8 - 15,
          head,
        ),
        text = buildText(name, 12, isOpen ? LABELS64.GOLD_LIGHT : LABELS64.PAPER, isOpen, {
          x: 6,
          y: desk ? 1 : 4,
          w: desk ? w2 - 8 - 15 - 52 : w2 - 8 - 15 - 60,
        });
      if (!desk) {
        text.classList.add("tc-nowrap");
      }
      alU.append(
        text,
        buildText(name2, 10, LABELS64.PAPER_DIM, false, {
          x: w2 - 8 - 15 - (desk ? 44 : 54),
          y: desk ? 9 : 5,
          w: desk ? 40 : 50,
          align: "right",
        }),
      );
      alU.addEventListener("click", () => {
        root.value = "";
        first = first2;
        buildFrow();
        alJ();
      });
      content.appendChild(alU);
    });
    content.style.height = list.length * head + "px";
    scroll.update(list.length * head, true);
  }
  function buildScard() {
    let count = list2.length,
      card = a7q(
        getRoot2("div", "tc-scard"),
        (count % 2) * (w4 + 6),
        Math.floor(count / 2) * (head15 + 6),
        w4,
        head15,
      );
    card.appendChild(getWoundFrame("backGroud", 0, 0, w4, head15));
    let name = buildText("", 13, LABELS64.PAPER, true, {
      x: 10,
      y: 4,
      w: desk ? w4 - 60 : w4 - 76,
    });
    name.classList.add("tc-nowrap");
    let text = buildText(
        "",
        11,
        LABELS64.GOLD_LIGHT,
        true,
        desk
          ? { x: w4 - 50, y: 5, w: 44, align: "right" }
          : { x: w4 - 66, y: 5, w: 60, align: "right" },
      ),
      infoText = buildText("", 11, LABELS64.PAPER_DIM, false, { x: 10, y: 24, w: w4 - 34 });
    infoText.classList.add("tc-nowrap");
    let badge = buildText("", 11, LABELS64.GOLD_LIGHT, true, {
      x: w4 - 26,
      y: 24,
      w: 20,
      align: "center",
    });
    badge.classList.add("tc-badge");
    let claim2 = getClaim2("smallButton", "Xóa", () =>
      al1.mark({ action: 2, sceneID: record.sceneID, x: record.x, y: record.y }),
    );
    claim2.classList.add("tc-remove");
    a7q(claim2, w4 - 40, 24, 34, 18);
    a7C(claim2, true);
    card.append(name, text, infoText, badge, claim2);
    content2.appendChild(card);
    let record = {
      card: card,
      name: name,
      lv: text,
      infoText: infoText,
      badge: badge,
      remove: claim2,
      isAction: false,
      isBookmark: false,
      sceneID: 0,
      monsterID: 0,
      x: 0,
      y: 0,
    };
    card.addEventListener("click", () => alL(record));
    claim2.addEventListener("click", (event) => event.stopPropagation());
    list2.push(record);
    return record;
  }
  function alJ() {
    content2.replaceChildren();
    list2 = [];
    let textContent,
      spots = [],
      alP = true;
    if (first === "bookmark") {
      textContent = "Điểm đã lưu";
      let scard = buildScard();
      scard.isAction = true;
      buildC(scard.name, "Lưu chỗ đang đứng", LABELS64.GOLD_LIGHT);
      scard.infoText.textContent = "Đứng ở bãi muốn train rồi bấm vào đây";
      a7C(scard.lv, true);
      for (let bookmark of info.bookmarks) {
        let scard = buildScard();
        scard.isBookmark = true;
        scard.sceneID = bookmark.sceneID;
        scard.card.dataset.scene = String(bookmark.sceneID);
        scard.x = bookmark.x;
        scard.y = bookmark.y;
        buildC(scard.name, getTextContent(bookmark.mapName), LABELS64.PAPER);
        scard.infoText.textContent = "Điểm tự lưu (" + bookmark.x + "," + bookmark.y + ")";
        a7C(scard.lv, true);
        a7C(scard.remove, false);
      }
      text.textContent = info.bookmarks.length + " điểm";
    } else {
      if (first === "suggest") {
        textContent = "Gợi ý hợp cấp";
        spots = info.spots
          .filter((spot) => spot.isSuggested)
          .sort((left, right) => right.level - left.level);
      } else {
        if (first === "search") {
          let alV = wZ(root.value);
          textContent = "Tìm: " + root.value;
          for (let spot of info.spots) {
            if (
              wZ(spot.monsterName + "\x20" + alE(spot.sceneID)).indexOf(alV) >= 0 &&
              (spots.push(spot), spots.length >= VALUE_802)
            ) {
              break;
            }
          }
          spots.sort((left, right) => left.level - right.level);
        } else {
          let sceneID = Number(first.slice(4));
          textContent = getTextContent(alE(sceneID));
          alP = false;
          spots = info.spots
            .filter((spot) => spot.sceneID === sceneID)
            .sort((left, right) => left.level - right.level);
        }
      }
      let alU = al1.level();
      for (let spot of spots) {
        let scard = buildScard();
        scard.sceneID = spot.sceneID;
        scard.card.dataset.scene = String(spot.sceneID);
        scard.monsterID = spot.monsterID;
        buildC(scard.name, getTextContent(spot.monsterName), LABELS64.PAPER);
        buildC(scard.lv, "Cấp " + spot.level, buildCHard(spot.level, alU));
        scard.infoText.textContent = alP
          ? getTextContent(alE(spot.sceneID)) + " · " + spot.count + " con"
          : spot.count + " con quái" + (spot.isSuggested ? " · hợp cấp" : "");
      }
      text.textContent = spots.length + " bãi";
    }
    section.title.textContent = textContent;
    a7C(text2, list2.length > 0);
    text2.textContent =
      first === "search"
        ? 'Không thấy bãi nào khớp. Thử gõ tên khác, hoặc tới tận nơi rồi dùng "Lưu chỗ đang đứng".'
        : "Chưa có bãi nào ở đây.";
    let alQ = Math.ceil(list2.length / 2) * (head15 + 6);
    content2.style.height = alQ + "px";
    scroll2.update(alQ);
    buildSelected();
  }
  function buildSelected() {
    let alN = status.isRunning && status.mode === NUMBERS71.TRAIN;
    for (let alO of list2) {
      let alP = alO.isAction ? 0 : alG(alO.sceneID, alO.monsterID, alO.x, alO.y) + 1;
      alO.badge.textContent = alP > 0 ? String(alP) : "";
      a7C(alO.badge, alP <= 0 || (alO.isBookmark && !alP));
      alO.card.classList.toggle("is-selected", alP > 0);
      alO.card.classList.toggle("is-locked", alN && !alO.isAction);
    }
  }
  function alL(record) {
    if (record.isAction) {
      al1.mark({ action: 1 });
      return;
    }
    if (status.isRunning && status.mode === NUMBERS71.TRAIN) {
      return;
    }
    let alO = alG(record.sceneID, record.monsterID, record.x, record.y);
    text6 = "";
    if (alO >= 0) {
      list.splice(alO, 1);
    } else {
      if (list.length >= info.maxSelect) {
        text6 = "Chọn tối đa " + info.maxSelect + " bãi, bỏ bớt một bãi trước.";
      } else {
        list.push({
          sceneID: record.sceneID,
          monsterID: record.monsterID,
          x: record.x,
          y: record.y,
        });
      }
    }
    buildSelected();
    alM();
    al1.save({ section: NUMBERS71.TRAIN, points: list.slice() });
  }
  function alM() {
    let alN = list.map(alF);
    text3.textContent = "Đã chọn " + list.length + "/" + info.maxSelect + " bãi";
    text4.textContent =
      alN.length > 0
        ? alN.join(", rồi ")
        : "Bấm vào bãi để chọn, số trên thẻ là thứ tự luân phiên.";
    text5.textContent = "Vắng quái " + info.switchSeconds + " giây thì đổi bãi";
    let alO, text;
    if (info.isEnabled) {
      if (text6) {
        alO = "Lưu ý";
        text = text6;
      } else {
        if (list.length === 0) {
          alO = "Chưa chọn";
          text = "Chọn một hoặc nhiều bãi để luyện công.";
        } else {
          alO = "Sẵn sàng";
          text = "Đi từ " + alN[0] + (alN.length > 1 ? ", vắng quái thì sang bãi kế." : ".");
        }
      }
    } else {
      alO = "Tạm đóng";
      text = "Trợ Chiến đang tạm đóng, xin quay lại sau.";
    }
    action.apply(status, NUMBERS71.TRAIN, alO, text, info.isEnabled && list.length > 0, "");
  }
  buildFrow();
  alJ();
  alM();
  return {
    root: tabElement,
    setInfo(info2) {
      info = info2;
      status = info2.status;
      list = info2.selected.map((item) => ({
        sceneID: item.sceneID,
        monsterID: item.monsterID,
        x: item.x,
        y: item.y,
      }));
      buildFrow();
      alJ();
      alM();
    },
    setStatus(status2) {
      status = status2;
      buildSelected();
      alM();
    },
    setFree(free) {
      banner.setSeal(free ? "MIỄN PHÍ" : "", free ? "Tạm thời" : "");
    },
  };
}
var head16 = 124;
var VALUE_2419 = 24;
var VALUE_862 = 86;
var VALUE_517 = 5;
var LABELS45 = ["Theo thứ tự", "Gần nhất", "Ít máu nhất", "Cấp thấp nhất"];
var LABELS46 = [
  "Đánh lần lượt từ người đầu danh sách.",
  "Ưu tiên người ở gần mình nhất.",
  "Ưu tiên người đang ít máu nhất.",
  "Ưu tiên người cấp thấp nhất.",
];
var dlt = [
  [1200, 1320],
  [720, 780],
  [1320, 1410],
  [480, 540],
  [1080, 1140],
];
function getTextContent27(end) {
  let al2 = ((end % 1440) + 1440) % 1440;
  return String(Math.floor(al2 / 60)).padStart(2, "0") + ":" + String(al2 % 60).padStart(2, "0");
}
function buildStepper2(minute, al2) {
  let root = getRoot2("div", "tc-stepper");
  root.style.width = VALUE_862 + "px";
  root.style.height = "18px";
  let end = 0,
    woundFrame = getWoundFrame("inputBg", 19, 0, 48, 18),
    text = buildText("", 12, LABELS64.GOLD_LIGHT, true, { x: 19, y: 1, w: 48, align: "center" }),
    al7 = a7q(
      buildIbtn({ skin: "previousButton" }, "Lùi 30 phút", () => ala(-30)),
      0,
      0,
      19,
      18,
    ),
    al8 = a7q(
      buildIbtn({ skin: "nextButton" }, "Tới 30 phút", () => ala(30)),
      70,
      0,
      19,
      18,
    );
  root.append(woundFrame, text, al7, al8);
  function al9(minute) {
    end = ((minute % 1440) + 1440) % 1440;
    text.textContent = getTextContent27(end);
  }
  function ala(alb) {
    al9(end + alb);
    al2();
  }
  al9(minute);
  return {
    root: root,
    get minute() {
      return end;
    },
    set minute(minute) {
      al9(minute);
    },
    set enabled(enabled) {
      al7.disabled = !enabled;
      al8.disabled = !enabled;
      root.classList.toggle("is-disabled", !enabled);
    },
  };
}
export {
  LABELS45,
  LABELS46,
  VALUE_2419,
  VALUE_517,
  VALUE_862,
  buildStepper2,
  dlt,
  getTextContent27,
  getTrain,
  head16,
};
