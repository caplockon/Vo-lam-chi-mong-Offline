import "./097-get-pho-ban.js";
import {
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
  l as buildIbtn,
} from "../ui-kit/drawer-controls.js";
import { t as getSrc7 } from "../ui-kit/art-cache.js";
var head11 = 94;
var x8 = 66;
var VALUE_223 = 22;
var VALUE_2414 = 24;
var NUMBERS50 = Object.freeze({
  SOC_TD: 1,
  SOC_BD: 2,
  BOSS: 4,
  CHEN_NGANG: 8,
  MONG_CO: 16,
  TU_LINH: 32,
});
var oC = [
  {
    flag: NUMBERS50.SOC_TD,
    key: "SocTuongDuong",
    art: 6,
    title: "Sóc báu Tương Dương",
    schedule: "13:00 và 19:00 · Tương Dương, mọi kênh",
    note: "Thành an toàn, săn xong về chỗ cũ.",
  },
  {
    flag: NUMBERS50.SOC_BD,
    key: "SocBanDo",
    art: 6,
    title: "Sóc báu bản đồ",
    schedule: "Mỗi 3 giờ · bản đồ ngẫu nhiên, mọi kênh",
    note: "Ở kênh 2 bắt buộc PK Toàn, coi chừng bị đánh. Săn xong về kênh cũ.",
    warn: true,
  },
  {
    flag: NUMBERS50.BOSS,
    key: "Boss",
    art: 5,
    title: "Boss thế giới",
    schedule: "8:30 · 12:30 · 17:30 · 23:30 · mọi bản đồ",
    note: "Ưu tiên Boss cùng kênh, gần nhất; chết 3 lần thì tạm bỏ Boss đó.",
  },
  {
    flag: NUMBERS50.MONG_CO,
    key: "MongCo",
    art: 7,
    title: "Quân Mông Cổ",
    schedule: "20:10 - 22:00 · T3, T5, CN\nChiến Trường Tương Dương",
    note: "Mỗi 10 phút một toán, nhiều kinh nghiệm.",
    live: "Đang công thành",
  },
  {
    flag: NUMBERS50.TU_LINH,
    key: "TuLinh",
    art: 5,
    title: "Tứ linh thú",
    schedule: "14:00 Chu Tước · 15:00 Bạch Hổ\n16:00 Huyền Vũ · 19:00 Thanh Long",
    note: "Vào Cổ Mộ Mật Thất: tốn phí, PK Toàn.",
    warn: true,
    tag: "Cấp 50+",
  },
];
function buildEcard(def, x, y, w, al5) {
  let root = a7q(getRoot2("div", "tc-ecard"), x, y, w, head11);
  root.appendChild(getWoundFrame("backGroud", 0, 0, w, head11));
  let root2 = getRoot2("img", "tc-ecard-pic");
  root2.alt = "";
  root2.draggable = false;
  root2.src = getSrc7("res/ui/huodong/" + def.art + ".swf", "0");
  a7q(root2, 5, 10, 56, 33);
  let text = buildText(def.title, 14, LABELS64.GOLD_LIGHT, true, { x: x8 - 1, y: Ap.desk ? 6 : 3 }),
    text2 = buildText(def.schedule, 11, LABELS64.PAPER, false, { x: x8, y: 22, w: w - x8 - 8 });
  text2.classList.add("tc-pre");
  let count = def.schedule.split("\x0a").length,
    text3 = buildText(def.note, 10, def.warn ? LABELS64.WARN : LABELS64.PAPER_DIM, false, {
      x: x8,
      y: 22 + count * 15,
      w: w - x8 - 8,
    });
  text3.classList.add("tc-clip" + (count > 1 ? "1" : "2"));
  let slBlockElement = null;
  if (Ap.desk) {
    slBlockElement = a7q(getRoot2("div", "tc-sl-block"), x8, 22, w - x8 - 8);
    for (let alg of [text2, text3]) {
      alg.style.position = "static";
      alg.style.maxHeight = "none";
      alg.style.width = "auto";
      slBlockElement.appendChild(alg);
    }
  }
  let toggle = buildToggle("", 20, () => al5());
  a7q(toggle.root, w - (Ap.desk ? 30 : 26), Ap.desk ? 8 : 6);
  let name = buildText("", 10, LABELS64.GREY, true, {
      x: x8 - 2,
      y: head11 - VALUE_223 + (Ap.desk ? 8 : 4),
    }),
    text4 = buildText("", 10, LABELS64.PAPER_DIM, false, {
      x: w - 130,
      y: head11 - VALUE_223 + (Ap.desk ? 8 : 4),
      w: 124,
      align: "right",
    });
  root.append(
    root2,
    text,
    ...(slBlockElement ? [slBlockElement] : [text2, text3]),
    toggle.root,
    name,
    text4,
  );
  if (def.tag) {
    let text = buildText(def.tag, 9, LABELS64.PAPER, true, {
      x: x8 + 6 + def.title.length * 8,
      y: 6,
    });
    text.classList.add("tc-tag");
    root.appendChild(text);
  }
  root.addEventListener("click", (event) => {
    if (!toggle.root.contains(event.target)) {
      toggle.set(!toggle.selected);
      al5();
    }
  });
  return {
    root: root,
    def: def,
    get on() {
      return toggle.selected;
    },
    set on(ali) {
      toggle.set(ali);
      root.classList.toggle("is-on", ali);
    },
    setLive(ali, alj) {
      let alk = ali > 0;
      buildC(
        name,
        alk
          ? (def.live || "Đang xuất hiện") +
              (ali > 1 ? "\x20(" + (ali > 99 ? "99+" : ali) + ")" : "")
          : "Chưa thấy bóng",
        alk ? LABELS64.JADE : LABELS64.GREY,
      );
      text4.textContent = alj ? "Lần tới: " + alj : "";
      root.classList.toggle("is-live", alk);
    },
    sync() {
      root.classList.toggle("is-on", toggle.selected);
    },
  };
}
function getSanLung(al1) {
  let { W: w, H: h, desk } = Ap,
    al5 = Ap.BH + 8,
    y = Ap.desk ? h - 58 : h - 56,
    al7 = desk ? 4 : 6,
    al8 = desk ? 4 : 6,
    w2 = Math.floor((w - al7 * 2 - al8) / 2),
    ala = (count) => al7 + (count % 2) * (w2 + al8),
    alb = (count) => al5 + Math.floor(count / 2) * (head11 + al8),
    root = a7q(getRoot2("div", "tc-tab"), 0, 0, w, h);
  root.appendChild(Bj(w, h));
  let banner = buildBanner(
    w,
    72,
    "TRỢ CHIẾN SĂN LÙNG",
    "Sóc báu, Boss, giặc Mông Cổ, Tứ linh thú vừa hiện là lên đường săn.",
    ["MIỄN PHÍ", "Tạm thời"],
  );
  root.appendChild(banner.root);
  let ale = oC.map((def, index) => {
      let ecard = buildEcard(def, ala(index), alb(index), w2, () => alo());
      root.appendChild(ecard.root);
      return ecard;
    }),
    nameX = ala(oC.length),
    y2 = alb(oC.length);
  root.appendChild(buildSection(nameX, y2, w2, head11, "Chen ngang").root);
  root.appendChild(
    buildText("săn xong tự quay lại", 10, LABELS64.PAPER_DIM, false, {
      x: nameX + w2 - (desk ? 136 : 130),
      y: y2 + (desk ? 8 : 6),
      w: 110,
      align: "right",
    }),
  );
  let toggle = buildToggle(
    "Đang Train quái, Truy kích, Nhiệm vụ vòng hoặc Nhật Trình thì tạm dừng để đi săn",
    w2 - 24,
    () => alo(),
  );
  toggle.root.classList.add("tc-toggle-wrap");
  a7q(toggle.root, nameX + 12, y2 + VALUE_2414 + 16);
  root.appendChild(toggle.root);
  root.appendChild(a7q(getRoot2("div", "tc-rule"), 8, y - 4, w - 16, 1));
  let text = buildText("", 12, LABELS64.GOLD_LIGHT, true, { x: Ap.desk ? 14 : 10, y: y + 4 }),
    text2 = buildText(
      "Khởi hành để đứng chờ giờ săn; hoặc bật chen ngang rồi cứ làm việc khác như thường.",
      10,
      LABELS64.PAPER_DIM,
      false,
      { x: Ap.desk ? 14 : 10, y: y + 22, w: w - Ap.AW - (Ap.desk ? 30 : 22) },
    ),
    action = buildAction(() => {
      if (status.isRunning) {
        al1.stop();
        return;
      }
      al1.start({ flags: aln() });
    });
  a7q(action.root, w - Ap.AW - (Ap.desk ? 8 : 4), y);
  root.append(text, text2, action.root);
  let info = { isEnabled: true, flags: 0 },
    status = { isRunning: false, mode: 0, statusText: "", runsDone: 0, runsPlanned: 0 };
  function aln() {
    let alr = 0;
    for (let als of ale) {
      if (als.on) {
        alr |= als.def.flag;
      }
    }
    if (toggle.selected) {
      alr |= NUMBERS50.CHEN_NGANG;
    }
    return alr;
  }
  function alo() {
    for (let alr of ale) {
      alr.sync();
    }
    al1.save({ section: NUMBERS71.SAN_LUNG, flags: aln() });
    alp();
  }
  function alp() {
    let alr = status.isRunning && status.mode === NUMBERS71.SAN_LUNG;
    text.textContent =
      alr && status.runsDone > 0
        ? "Đã săn được " + status.runsDone + " lần"
        : "Săn theo giờ xuất hiện";
    let als = aln(),
      count = ale.filter((item) => item.on).length,
      alv,
      alw;
    if (info.isEnabled) {
      if (count === 0) {
        alv = "Chưa bật";
        alw = "Bấm vào sự kiện để bật săn.";
      } else {
        alv = "Sẵn sàng";
        alw =
          "Bật " +
          count +
          " sự kiện" +
          ((als & NUMBERS50.CHEN_NGANG) !== 0 ? ", chen ngang việc đang làm." : ".");
      }
    } else {
      alv = "Tạm đóng";
      alw = "Săn lùng đang tạm đóng, xin quay lại sau.";
    }
    action.apply(status, NUMBERS71.SAN_LUNG, alv, alw, info.isEnabled && count > 0, "");
  }
  function alq() {
    for (let alr of ale) {
      alr.on = (info.flags & alr.def.flag) !== 0;
      alr.setLive(info["alive" + alr.def.key] || 0, info["next" + alr.def.key] || "");
    }
    toggle.set((info.flags & NUMBERS50.CHEN_NGANG) !== 0);
    alp();
  }
  alq();
  return {
    root: root,
    setInfo(info2) {
      info = info2;
      status = info2.status;
      alq();
    },
    setStatus(status2) {
      status = status2;
      alp();
    },
    setFree(free) {
      banner.setSeal(free ? "MIỄN PHÍ" : "", free ? "Tạm thời" : "");
    },
  };
}
var VALUE_309 = 30;
var VALUE_2415 = 24;
var Nn = Object.freeze({
  HO_THAN: 0,
  HO_GIA: 1,
  TRAN_THU: 2,
  LUNG_SAT: 3,
  THE_MASK: 3,
  PRIO_SHIFT: 2,
  CHONG_BAT: 16,
  HO_DONG_DOI: 32,
  TREO_MAY: 64,
  COMBO: 128,
  GAP_SHIFT: 8,
  RET_SHIFT: 16,
  HOI_THANH: 1 << 23,
  KHOE: 1 << 24,
});
var UK = [
  ["Hộ Thân", "Mặc định", "Bị đánh thì đánh trả, xong lại về chỗ cũ."],
  ["Hộ Giá", "Bang chiến", "Theo chủ soái, đánh đúng kẻ chủ soái đánh."],
  ["Trấn Thủ", "Giữ bãi · boss", "Giữ chỗ đang đứng, địch vào là đánh."],
  ["Lùng Sát", "", "Tự tìm đối thủ khắp bản đồ, mỗi giờ hỏi lại."],
];
var LABELS42 = ["Bảo vệ", "Báo thù", "Kết liễu", "Gần nhất"];
var LABELS43 = [
  "Đánh kẻ đang đánh mình và đồng đội trước.",
  "Ưu tiên người trong Sổ Ân Oán, danh sách Truy kích.",
  "Ưu tiên kẻ đang ít máu nhất.",
  "Đánh người ở gần nhất.",
];
function buildStepper(value20, max, al3, al4, al5, w, al7, al8) {
  let width = 22 + w + 3 + 19,
    root = getRoot2("div", "tc-stepper");
  root.style.width = width + "px";
  root.style.height = "20px";
  let woundFrame = getWoundFrame("inputBg", 22, 0, w, 20),
    text = buildText("", 12, LABELS64.GOLD_LIGHT, true, { x: 22, y: 2, w: w, align: "center" }),
    ald = a7q(
      buildIbtn({ skin: "previousButton" }, "Giảm", () => ali(-al4)),
      0,
      1,
      19,
      18,
    ),
    ale = a7q(
      buildIbtn({ skin: "nextButton" }, "Tăng", () => ali(al4)),
      22 + w + 3,
      1,
      19,
      18,
    );
  root.append(woundFrame, text, ald, ale);
  let max2 = value20,
    enabled = true;
  function buildDisabled() {
    text.textContent = al8 && max2 <= max ? al8 : max2 + "\x20" + al5;
    ald.disabled = !enabled || max2 <= max;
    ale.disabled = !enabled || max2 >= al3;
    root.classList.toggle("is-disabled", !enabled);
  }
  function ali(alj) {
    let max3 = Math.max(max, Math.min(al3, max2 + alj));
    if (max3 !== max2) {
      max2 = max3;
      buildDisabled();
      al7();
    }
  }
  buildDisabled();
  return {
    root: root,
    width: width,
    get value() {
      return max2;
    },
    set value(alj) {
      max2 = Math.max(max, Math.min(al3, alj | 0));
      buildDisabled();
    },
    set max(max) {
      al3 = max;
      max2 = Math.min(max2, al3);
      buildDisabled();
    },
    set enabled(enabled2) {
      enabled = enabled2;
      buildDisabled();
    },
  };
}
export { LABELS42, LABELS43, Nn, UK, VALUE_2415, VALUE_309, buildStepper, getSanLung };
