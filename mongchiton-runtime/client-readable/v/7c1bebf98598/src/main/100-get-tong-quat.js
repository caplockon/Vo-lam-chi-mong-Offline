import "./099-get-sat-tran.js";
import {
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
  k as getClaim2,
  l as buildIbtn,
} from "../ui-kit/drawer-controls.js";
import { a as aif } from "../ui-kit/title-tooltip.js";
import { NUMBERS38, NUMBERS39, NUMBERS41, VALUE_2011, VALUE_506 } from "./093-build-kien.js";
import { buildStepper } from "./098-get-san-lung.js";
function buildSatask(al1, al2) {
  let al3 = al2.makeWindow(al1, { title: "SÁT TRẬN", w: 400, h: 188, className: "tc-satask" });
  al3.root.style.left = "calc(50% - 200px)";
  al3.root.style.top = "28%";
  let body = al3.body,
    text = buildText("", 11, LABELS64.PAPER, false, { x: 22, y: 50, w: 274 }),
    text2 = buildText("", 12, LABELS64.WARN, true, { x: 22, y: 96 }),
    claim2 = getClaim2("button", "DỪNG SÁT TRẬN", () => {
      al2.stop();
      alb();
    }),
    claim22 = getClaim2("button", "TIẾP TỤC LÙNG SÁT", () => {
      al2.confirm();
      alb();
    });
  for (let alc of [claim2, claim22]) {
    alc.classList.add("tc-fs-12", "t-bold");
  }
  a7q(claim2, 72, 110, 130, 30);
  a7q(claim22, 210, 110, 168, 30);
  body.append(
    buildText("Hiệp sĩ còn ngồi đó chứ?", 15, LABELS64.GOLD_LIGHT, true, { x: 22, y: 14 }),
    text,
    text2,
    claim2,
    claim22,
  );
  let timer = 0,
    ala = 0;
  function alb() {
    clearInterval(timer);
    timer = 0;
    al3.close();
  }
  return {
    show(ald, textContent) {
      if (ald <= 0) {
        alb();
        return;
      }
      text.textContent = textContent;
      ala = ald;
      text2.textContent = "Còn " + ala + " giây";
      clearInterval(timer);
      timer = setInterval(() => {
        ala--;
        text2.textContent = "Còn " + Math.max(0, ala) + " giây";
        if (ala <= 0) {
          alb();
        }
      }, 1000);
      al3.open();
    },
  };
}
var head12 = 150;
var VALUE_2416 = 24;
var section3 = 6;
var tlt = [
  [NUMBERS38.HIDE_PLAYERS, "Ẩn hình người chơi khác"],
  [NUMBERS38.HIDE_NAMES, "Ẩn tên người chơi khác"],
  [NUMBERS38.HIDE_OTHER_HP, "Ẩn số sinh lực của người khác"],
  [NUMBERS38.HIDE_ALL_HP, "Ẩn mọi số sinh lực (cả mình, quái)"],
  [NUMBERS38.NO_SHAKE, "Tắt rung màn hình"],
  [NUMBERS38.NO_FULLSCREEN_FX, "Tắt tuyết, hoa, pháo hoa toàn màn hình"],
];
var LABELS44 = ["Thấp · mượt nhất (mặc định)", "Vừa", "Cao · mịn nhất khi phóng to"];
var flags =
  (1 << NUMBERS38.HIDE_PLAYERS) |
  (1 << NUMBERS38.HIDE_OTHER_HP) |
  (1 << NUMBERS38.HIDE_ALL_HP) |
  (1 << NUMBERS38.NO_SHAKE) |
  (1 << NUMBERS38.NO_FULLSCREEN_FX);
function getHienThi(al1) {
  let display = al1.display,
    { W: w, H: h, desk } = Ap,
    y = Ap.BH + 8,
    al7 = Ap.desk ? h - 58 : h - 56,
    nameX = desk ? 4 : 6,
    w2 = desk ? 218 : 286,
    nameX2 = nameX + w2 + (desk ? 4 : 6),
    w3 = w - nameX2 - (desk ? 4 : 6),
    alc = desk ? 40 : 48,
    w4 = w2 - 2 * alc,
    w5 = desk ? 176 : 200,
    w6 = desk ? 96 : 112,
    root = a7q(getRoot2("div", "tc-tab"), 0, 0, w, h);
  root.appendChild(Bj(w, h));
  root.appendChild(
    buildBanner(
      w,
      72,
      "TRỢ CHIẾN HIỂN THỊ",
      "Thu phóng khung nhìn, chỉnh chất lượng, bớt hiệu ứng cho game mượt hơn.",
      ["GIẢM LAG", "Mượt mà"],
    ).root,
  );
  let selected = { ...display.state };
  root.appendChild(buildSection(nameX, y, w2, head12, "Khung nhìn").root);
  let text = buildText("100%", 26, LABELS64.GOLD_LIGHT, true, {
      x: nameX + (w2 - 120) / 2,
      y: y + 30,
      w: 120,
      align: "center",
    }),
    alj = a7q(
      buildIbtn({ skin: "previousButton" }, "Thu nhỏ", () => alr(alq() - 1)),
      nameX + 12,
      y + 74,
      19,
      18,
    ),
    alk = a7q(
      buildIbtn({ skin: "nextButton" }, "Phóng to", () => alr(alq() + 1)),
      nameX + w2 - 40,
      y + 74,
      19,
      18,
    ),
    progressElement = a7q(getRoot2("div", "tc-progress"), nameX + alc, y + 85, w4, 6),
    root2 = getRoot2("div", "tc-progress-fill");
  progressElement.appendChild(root2);
  let zoomHitElement = a7q(getRoot2("div", "tc-zoom-hit"), nameX + alc, y + 78, w4, 20);
  aif(zoomHitElement, "Bấm để chọn mức thu phóng");
  zoomHitElement.addEventListener("click", (event) => {
    let rect = zoomHitElement.getBoundingClientRect(),
      alM = rect.width > 0 ? Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)) : 0;
    alr(Math.round(alM * (NUMBERS39.length - 1)));
  });
  let text2 = buildText(
      "Thu nhỏ: nhìn rộng hơn · Phóng to: nhẹ máy hơn",
      10,
      LABELS64.PAPER_DIM,
      false,
      { x: nameX + 12, y: y + (desk ? 97 : 108), w: w2 - 24, align: "center" },
    ),
    claim2 = getClaim2("smallButton", "100%", () => alr(NUMBERS39.indexOf(100)));
  claim2.classList.add("tc-fs-11");
  a7q(claim2, nameX + (w2 - 60) / 2, y + head12 - 26, 60, 20);
  root.append(text, alj, alk, progressElement, zoomHitElement, text2, claim2);
  function alq() {
    let index = NUMBERS39.indexOf(selected.zoom);
    return index < 0 ? NUMBERS39.indexOf(100) : index;
  }
  function alr(index) {
    let zoom = NUMBERS39[Math.max(0, Math.min(NUMBERS39.length - 1, index))];
    if (zoom !== selected.zoom) {
      selected.zoom = zoom;
      alF();
    }
  }
  let y2 = y + head12 + 6,
    head = al7 - 8 - y2;
  root.appendChild(buildSection(nameX, y2, w2, head, "Chất lượng hình ảnh").root);
  let alv = LABELS44.map((name, index) => {
    let radioElement = a7q(
      getRoot2("div", "tc-radio"),
      nameX + 12,
      y2 + VALUE_2416 + 8 + index * 26,
      w2 - 24,
      18,
    );
    radioElement.append(
      getRoot2("div", "tc-radio-box"),
      buildText(name, 12, LABELS64.PAPER, false, { x: 18, y: 0 }),
    );
    radioElement.addEventListener("click", () => {
      if (selected.quality !== index) {
        selected.quality = index;
        alF();
      }
    });
    root.appendChild(radioElement);
    return radioElement;
  });
  root.appendChild(
    buildText(
      "Máy yếu nên để Thấp. Cao làm mịn hình nhưng tốn máy hơn.",
      10,
      LABELS64.PAPER_DIM,
      false,
      { x: nameX + 12, y: y2 + head - 34, w: w2 - 24 },
    ),
  );
  let head2 = al7 - 8 - y;
  root.appendChild(buildSection(nameX2, y, w3, head2, "Giảm lag").root);
  let alx = tlt.map(([bit, textContent], index) => {
      let toggle = buildToggle(textContent, w3 - (desk ? 16 : 24), (alO) => {
        selected.flags = alO ? selected.flags | (1 << bit) : selected.flags & ~(1 << bit);
        alF();
      });
      a7q(toggle.root, nameX2 + (desk ? 8 : 12), y + VALUE_2416 + 10 + index * 32);
      if (desk) {
        toggle.root.classList.add("tc-toggle-wrap");
      }
      root.appendChild(toggle.root);
      return { bit: bit, t: toggle };
    }),
    y3 = y + head2 - 54;
  root.appendChild(a7q(getRoot2("div", "tc-rule"), nameX2 + 10, y3 - 7, w3 - 20, 1));
  let name = buildText("Khung hình: --", 12, LABELS64.GOLD_LIGHT, true, {
      x: nameX2 + 12,
      y: y3,
      w: w3 - 24,
    }),
    progressElement2 = a7q(getRoot2("div", "tc-progress"), nameX2 + 12, y3 + 24, w3 - 24, 6),
    root3 = getRoot2("div", "tc-progress-fill");
  progressElement2.appendChild(root3);
  root.append(name, progressElement2);
  root.appendChild(a7q(getRoot2("div", "tc-rule"), 8, al7 - 4, w - 16, 1));
  let claim22 = getClaim2("button", "CHẾ ĐỘ SIÊU MƯỢT", () => {
    selected = { ...selected, quality: 0, flags: flags };
    alF();
  });
  claim22.classList.add("tc-fs-15", "t-bold");
  a7q(claim22, w - w5 - w6 - (Ap.desk ? 14 : 10), al7 + 2, w5, 48);
  let claim23 = getClaim2("button", "MẶC ĐỊNH", () => {
    selected = { flags: 0, zoom: 100, quality: 0 };
    alF();
  });
  claim23.classList.add("tc-fs-14", "t-bold");
  a7q(claim23, w - w6 - (Ap.desk ? 8 : 4), al7 + 2, w6, 48);
  root.append(
    claim22,
    claim23,
    buildText(
      "Lưu theo nhân vật, vào game tự áp lại. Siêu mượt: chất lượng thấp, ẩn người khác, tắt số sinh lực, rung, hiệu ứng toàn màn hình.",
      10,
      LABELS64.PAPER_DIM,
      false,
      { x: Ap.desk ? 14 : 10, y: al7 + 6, w: w - w5 - w6 - (Ap.desk ? 38 : 28) },
    ),
  );
  function buildOn() {
    text.textContent = selected.zoom + "%";
    let alK = alq();
    root2.style.width = Math.max(6, Math.round((w4 * alK) / (NUMBERS39.length - 1))) + "px";
    alj.disabled = alK <= 0;
    alk.disabled = alK >= NUMBERS39.length - 1;
    alv.forEach((item, index) => item.classList.toggle("is-on", index === selected.quality));
    for (let alL of alx) {
      alL.t.set((selected.flags & (1 << alL.bit)) !== 0);
    }
  }
  function alF() {
    buildOn();
    al1.save({ section: section3, flags: display.change(selected) });
  }
  let alG = 0,
    alH = 0,
    frameRequest = 0;
  function alJ(alK) {
    frameRequest = 0;
    if (!(!root.isConnected || root.offsetParent === null)) {
      alG++;
      if (alH === 0) {
        alH = alK;
      } else {
        if (alK - alH >= 500) {
          let alL = (alG * 1000) / (alK - alH);
          alG = 0;
          alH = alK;
          let alM = al1.fpsTarget(),
            alN = Math.max(0, Math.min(1, alL / alM)),
            paper =
              alN >= 0.85 ? LABELS64.JADE : alN >= 0.6 ? LABELS64.GOLD_LIGHT : LABELS64.DANGER;
          buildC(
            name,
            "Khung hình: " +
              Math.round(alL) +
              " / " +
              alM +
              (alN >= 0.85 ? " · mượt" : alN >= 0.6 ? " · hơi giật" : " · đang lag"),
            paper,
          );
          root3.style.width = Math.max(6, Math.round((w3 - 24) * alN)) + "px";
        }
      }
      frameRequest = requestAnimationFrame(alJ);
    }
  }
  buildOn();
  return {
    root: root,
    refresh() {
      selected = { ...display.state };
      buildOn();
    },
    onShow() {
      alG = 0;
      alH = 0;
      if (!frameRequest) {
        frameRequest = requestAnimationFrame(alJ);
      }
    },
  };
}
var head13 = 214;
var VALUE_3010 = 30;
var VALUE_224 = 22;
var VALUE_612 = 6;
var VALUE_2417 = 24;
var VALUE_1204 = 120;
var head14 = 26;
var section4 = 13;
var VALUE_128 = 1;
var VALUE_225 = 2;
function getTongQuat(al1) {
  let general = al1.general,
    { W: w, H: h, desk } = Ap,
    y = Ap.BH + 8,
    head = h - 6 - y,
    nameX = desk ? 4 : 6,
    w2 = desk ? 244 : 280,
    nameX2 = desk ? 252 : 292,
    w3 = desk ? 248 : 286,
    alc = desk ? 8 : 12,
    w4 = desk ? VALUE_1204 : 136,
    root = a7q(getRoot2("div", "tc-tab"), 0, 0, w, h);
  root.appendChild(Bj(w, h));
  root.appendChild(
    buildBanner(
      w,
      72,
      "TRỢ CHIẾN TỔNG QUÁT",
      "Thiết lập chung khi giao chiến và hành tẩu giang hồ, tick là lưu ngay.",
      null,
    ).root,
  );
  let list = [],
    pill,
    stepper,
    stepper2;
  function buildPill(textContent, w, x, y, name, alC) {
    let toggle = buildToggle(textContent, w, alC);
    a7q(toggle.root, x, y);
    if (name) {
      let w2 = 10 + name.length * 7,
        text = buildText(name, 10, LABELS64.PAPER, true, {
          x: w - w2,
          y: -1,
          w: w2,
          align: "center",
        });
      text.classList.add("tc-pill", "tc-keycap");
      text.style.height = "18px";
      toggle.root.appendChild(text);
      toggle.root.querySelector(".tc-toggle-label").style.maxWidth = w - 22 - w2 - 4 + "px";
    }
    root.appendChild(toggle.root);
    return toggle;
  }
  function alk(bit, textContent, w, x, y, name) {
    let pill = buildPill(textContent, w, x, y, name, (alE) => general.set(bit, alE));
    list.push({ bit: bit, t: pill });
    return pill;
  }
  root.appendChild(buildSection(nameX, y, w2, head, "Giao chiến").root);
  {
    let x = nameX + alc,
      y2 = y + VALUE_2417 + 8,
      w = w2 - 2 * alc;
    alk(NUMBERS41.AUTO_USE_ALL_SKILL, "Tự dùng tất cả kỹ năng", w, x, y2, "F2 / ~");
    alk(NUMBERS41.AUTO_JUMP, "Tự động nhảy", w, x, y2 + VALUE_3010, "F4");
    pill = buildPill("Nhảy 2 bước (Lăng Ba Vi Bộ)", w, x, y2 + VALUE_3010 * 2, "", (alE) =>
      general.set(NUMBERS41.NO_DOUBLE_JUMP, !alE),
    );
    alk(NUMBERS41.AUTO_JUMP_DOANH_TRAI, "Tự nhảy trong Doanh Trại", w, x, y2 + VALUE_3010 * 3);
    alk(
      NUMBERS41.AUTO_MOUNT_ON_REVIVE,
      "Tự cưỡi thú khi hồi sinh",
      w,
      x,
      y2 + VALUE_3010 * 4,
      "F9",
    );
    alk(NUMBERS41.AUTO_USE_DA_MO_SHI, "Tự dùng đá mài sửa trang bị", w, x, y2 + VALUE_3010 * 5);
    let alA = alk(NUMBERS41.AUTO_REPAIR, "Tự sửa trang bị bằng đồng", w, x, y2 + VALUE_3010 * 6),
      alB =
        "Đang Trợ Chiến mà có món đang mặc còn độ bền dưới mốc (hoặc đã hỏng) thì tự sửa cả bộ như Sửa đặc biệt ở Vương Quần, không cần về NPC. Giá bằng giá NPC cộng phí sửa từ xa và thuế thành, trừ đồng. Thiếu đồng thì báo và treo tiếp.";
    aif(alA.root, alB);
    stepper2 = buildStepper(VALUE_2011, 5, 95, 5, "%", 40, () => {
      general.repairPct = stepper2.value;
    });
    let alC = y2 + VALUE_3010 * 7,
      text = buildText("Sửa khi độ bền dưới", 12, LABELS64.PAPER, false, {
        x: x + 22,
        y: alC + 1,
        w: w - 22 - stepper2.width - 4,
      });
    root.append(text, a7q(stepper2.root, x + w - stepper2.width, alC - 1));
    aif(stepper2.root, alB);
    alk(
      NUMBERS41.SKIP_PROTECTED_PK_TARGET,
      "Không PK người có bảo vệ, vô địch",
      w,
      x,
      y2 + VALUE_3010 * 8,
    );
    root.appendChild(
      buildText("Phím tắt dùng được cả khi đóng bảng.", 11, LABELS64.PAPER_DIM, false, {
        x: x,
        y: y + head - 20,
        w: w,
      }),
    );
  }
  let y2 = y;
  root.appendChild(buildSection(nameX2, y2, w3, head13, "Yên tĩnh hành tẩu").root);
  {
    let x = nameX2 + alc,
      y = y2 + VALUE_2417 + 6,
      w = w3 - 2 * alc;
    alk(NUMBERS41.BLOCK_TEAM_SPAM, "Chặn mời tổ đội liên tục", w, x, y);
    alk(NUMBERS41.BLOCK_SHUANG_XIU_SPAM, "Chặn mời song tu liên tục", w, x, y + VALUE_224);
    alk(NUMBERS41.BLOCK_SHI_TU_INTRO_SPAM, "Chặn giới thiệu đệ tử", w, x, y + VALUE_224 * 2);
    alk(
      NUMBERS41.SHOW_DU_LONG_DAO_LINE,
      "Hiện người cầm Du Long Đao",
      w,
      x,
      y + VALUE_224 * 3,
      "Ctrl+F1",
    );
    let y3 = y + VALUE_224 * 4 - 2;
    root.appendChild(a7q(getRoot2("div", "tc-rule"), x, y3, w, 1));
    let alI = alk(NUMBERS41.AUTO_BIGUAN, "Tự nhận thưởng Bế Quan", w, x, y3 + 5);
    aif(
      alI.root,
      "Vào game, hoặc bế quan đủ 12 giờ khi đang chơi: Trợ Chiến tự nhận kinh nghiệm và chân khí bế quan (mức thường).",
    );
    let alJ = alk(NUMBERS41.BIGUAN_DOUBLE, "Có Bùa Bế Quan thì nhận x2", w, x, y3 + 5 + VALUE_224);
    aif(
      alJ.root,
      "Khi tự nhận thưởng Bế Quan: trong túi có Bùa Bế Quan thì chờ bế quan đủ 12 giờ rồi dùng 1 bùa nhận gấp đôi. Không tiêu TPoint hay đồng.",
    );
    let alK = alk(NUMBERS41.AUTO_MERIDIAN, "Tự nâng mạch", w, x, y3 + 5 + VALUE_224 * 2);
    aif(
      alK.root,
      "Đủ chân khí thì Trợ Chiến tự xung huyệt như bấm tay, xoay vòng đều 8 mạch (mỗi mạch một huyệt rồi sang mạch kế), cả mạch Chân Long (dùng Chân Long Đồng Nhân có trong túi). Chỉ dùng món có sẵn trong túi, không tự mua, không tiêu TPoint.",
    );
    stepper = buildStepper(VALUE_506, 10, 100, 5, "%", 40, () => {
      general.meridianRate = stepper.value;
    });
    let y4 = y3 + 5 + VALUE_224 * 3,
      alM = alk(NUMBERS41.MERIDIAN_LUCK, "Dùng Đồng Nhân cho đủ", w - stepper.width - 4, x, y4);
    root.appendChild(a7q(stepper.root, x + w - stepper.width, y4 - 1));
    let alN =
      "Tỉ lệ thành công của huyệt thấp hơn số đặt bên phải thì Trợ Chiến tự dùng thêm Kinh Mạch Đồng Nhân có trong túi (mỗi viên +5%, tối đa 9 viên) cho đủ. Trong túi không đủ thì chờ, không xung. Không tự mua, không tiêu TPoint. Mạch Chân Long: Đồng Nhân không cộng tỉ lệ nên không dùng thêm.";
    aif(alM.root, alN);
    aif(stepper.root, alN);
  }
  let y3 = y + head13 + VALUE_612,
    head2 = h - 6 - y3;
  root.appendChild(buildSection(nameX2, y3, w3, head2, "Bảo Vật · Chiến Báo").root);
  let flags = VALUE_128,
    alp = () => {
      flags = (pill2.selected ? VALUE_128 : 0) | (pill3.selected ? VALUE_225 : 0);
      al1.save({ section: section4, flags: flags });
    },
    pill2 = buildPill(
      "Hiện bảng khi nhặt được bảo vật",
      w3 - 2 * alc,
      nameX2 + alc,
      y3 + VALUE_2417 + 6,
      "",
      alp,
    ),
    pill3 = buildPill(
      "Báo cả kênh thế giới (giãn cách)",
      w3 - 2 * alc,
      nameX2 + alc,
      y3 + VALUE_2417 + 32,
      "",
      alp,
    );
  pill2.set(true);
  let y4 = y3 + head2 - head14 - 8,
    claim2 = getClaim2("smallButton", "XEM CHIẾN BÁO", () => al1.showReport());
  claim2.classList.add("tc-fs-12", "t-bold");
  a7q(claim2, nameX2 + w3 - alc - w4, y4, w4, head14);
  let text = buildText("Tổng kết phiên\ntrợ chiến gần nhất.", 10, LABELS64.PAPER_DIM, false, {
    x: nameX2 + alc,
    y: y4 - 1,
    w: w3 - 2 * alc - w4 - 6,
  });
  text.classList.add("tc-pre");
  root.append(claim2, text);
  function alw() {
    for (let alO of list) {
      alO.t.set(general.on(alO.bit));
    }
    pill.set(!general.on(NUMBERS41.NO_DOUBLE_JUMP));
    stepper.value = general.meridianRate;
    stepper.enabled = general.on(NUMBERS41.MERIDIAN_LUCK);
    stepper2.value = general.repairPct;
    stepper2.enabled = general.on(NUMBERS41.AUTO_REPAIR);
    pill.enabled = general.learnedSecond;
    aif(pill.root, general.learnedSecond ? "" : "Cần học Lăng Ba Vi Bộ");
  }
  general.onChange(alw);
  alw();
  return {
    root: root,
    setBaoVat(baoVat) {
      flags = baoVat;
      pill2.set((baoVat & VALUE_128) !== 0);
      pill3.set((baoVat & VALUE_225) !== 0);
    },
  };
}
export { buildSatask, getHienThi, getTongQuat };
