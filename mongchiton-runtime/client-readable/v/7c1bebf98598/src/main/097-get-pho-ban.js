import "./096-get-nhat-trinh.js";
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
  d as VALUE_1210,
  e as VALUE_137,
  f as VALUE_237,
} from "../war-mount/war-mount-window.js";
import {
  c as getRoot2,
  d as a7q,
  i as getWoundFrame,
  p as a7C,
} from "../ui-kit/drawer-controls.js";
import { V as Scroll } from "../ui-kit/art-loader.js";
import { t as getSrc7 } from "../ui-kit/art-cache.js";
var head10 = 178;
var VALUE_2413 = 24;
var NUMBERS48 = Object.freeze({ NGAY: 1, TUAN: 2, LENH: 4, MUA: 8, CHINH: 16, PHU: 32 });
var NK = NUMBERS48.NGAY | NUMBERS48.TUAN | NUMBERS48.CHINH | NUMBERS48.PHU;
var zrt = [
  [NUMBERS48.NGAY, 3002, "Nhiệm Vụ Ngày", "20 vòng mỗi ngày · Năng Động"],
  [NUMBERS48.TUAN, 3001, "Nhiệm Vụ Tuần", "200 vòng mỗi tuần · mốc 100, 200"],
];
function getNhiemVu(al1) {
  let { W: w, H: h, desk } = Ap,
    y = Ap.BH + 8,
    y2 = Ap.desk ? h - 58 : h - 56,
    w2 = desk ? 246 : 283,
    root = a7q(getRoot2("div", "tc-tab"), 0, 0, w, h);
  root.appendChild(Bj(w, h));
  root.appendChild(
    buildBanner(
      w,
      72,
      "NHIỆM VỤ VÒNG",
      "Trưởng Lão Kim Tiền Bang giao việc, hiệp khách tự nhận, tự làm, tự về trả.",
      ["TỰ LÀM", "Kim Tiền"],
    ).root,
  );
  let info = {
      isEnabled: true,
      flags: NUMBERS48.NGAY | NUMBERS48.TUAN | NUMBERS48.MUA,
      tasks: [],
      lenhCount: 0,
    },
    status = { isRunning: false, mode: 0, statusText: "", runsDone: 0, runsPlanned: 0 },
    alb = zrt.map(([flag, taskID, textContent, name], index) => {
      let x = (desk ? 4 : 6) + index * (w2 + (desk ? 4 : 6)),
        card = a7q(getRoot2("div", "tc-nvcard"), x, y, w2, head10);
      card.appendChild(getWoundFrame("backGroud", 0, 0, w2, head10));
      let toggle = buildToggle(textContent, 170, () => aln());
      toggle.root.classList.add("tc-toggle-bold");
      a7q(toggle.root, 12, 10);
      let text = buildText(name, 10, LABELS64.PAPER_DIM, false, { x: 32, y: 30, w: w2 - 32 - 92 });
      if (!desk) {
        text.classList.add("tc-nowrap");
      }
      let loopText = buildText("", 16, LABELS64.GOLD_LIGHT, true, {
          x: w2 - 86,
          y: 12,
          w: 76,
          align: "center",
        }),
        text2 = buildText("vòng", 9, LABELS64.PAPER_DIM, false, {
          x: w2 - 86,
          y: 34,
          w: 76,
          align: "center",
        }),
        progressElement = a7q(getRoot2("div", "tc-progress"), 12, 58, w2 - 24, 6),
        root2 = getRoot2("div", "tc-progress-fill");
      progressElement.appendChild(root2);
      let text3 = buildText("Mục tiêu hiện tại", 11, LABELS64.GOLD, true, { x: 12, y: 80 }),
        target = buildText("", 11, LABELS64.PAPER, false, { x: 12, y: 98, w: w2 - 24 });
      target.classList.add("tc-clip4");
      let reward = buildText("", 10, LABELS64.JADE, false, {
        x: 12,
        y: head10 - (desk ? 32 : 22),
        w: w2 - 24,
      });
      if (desk) {
        target.style.maxHeight = "45px";
      } else {
        reward.classList.add("tc-nowrap");
      }
      card.append(toggle.root, text, loopText, text2, progressElement, text3, target, reward);
      root.appendChild(card);
      return {
        flag: flag,
        taskID: taskID,
        card: card,
        on: toggle,
        loopText: loopText,
        fill: root2,
        target: target,
        reward: reward,
      };
    }),
    y3 = y + head10 + 6;
  root.appendChild(
    buildSection(desk ? 4 : 6, y3, w - (desk ? 8 : 12), y2 - 8 - y3, "Cách làm").root,
  );
  let toggle = buildToggle(
    "Nhiệm vụ thu thập: tự mua vật phẩm ở tiệm có bán (tốn đồng)",
    w - 40,
    () => aln(),
  );
  a7q(toggle.root, 18, y3 + VALUE_2413 + 4);
  let toggle2 = buildToggle(
    "Nhiệm vụ khó: dùng 5 Thưởng Phạt Lệnh hoàn thành nhanh",
    w - (desk ? 136 : 150),
    () => aln(),
  );
  a7q(toggle2.root, 18, y3 + VALUE_2413 + 26);
  let name = buildText("", 11, LABELS64.GOLD_LIGHT, true, {
      x: w - (desk ? 116 : 130),
      y: y3 + VALUE_2413 + 26,
      w: desk ? 100 : 110,
      align: "right",
    }),
    toggle3 = buildToggle("Làm nhiệm vụ chính tuyến", 230, () => aln());
  a7q(toggle3.root, 18, y3 + VALUE_2413 + 48);
  let toggle4 = buildToggle("Làm nhiệm vụ phụ tuyến", 230, () => aln());
  a7q(toggle4.root, desk ? 258 : 290, y3 + VALUE_2413 + 48);
  let text = buildText(
    "Diệt quái: tới bãi tự treo máy · Thu thập: mua ở tiệm · Bắt ngựa: tự bắt ngựa hoang · Không làm được thì bỏ qua. Tắt treo máy ở bãi nhiệm vụ là Trợ Chiến dừng.",
    10,
    LABELS64.PAPER_DIM,
    false,
    { x: 18, y: y3 + VALUE_2413 + 70, w: w - 36 },
  );
  root.append(toggle.root, toggle2.root, name, toggle3.root, toggle4.root, text);
  root.appendChild(a7q(getRoot2("div", "tc-rule"), 8, y2 - 4, w - 16, 1));
  let text2 = buildText("", 12, LABELS64.GOLD_LIGHT, true, { x: Ap.desk ? 14 : 10, y: y2 + 4 }),
    text3 = buildText(
      "Chạy nhiệm vụ ngày, nhiệm vụ tuần, rồi chính tuyến, phụ tuyến.",
      10,
      LABELS64.PAPER_DIM,
      false,
      { x: Ap.desk ? 14 : 10, y: y2 + 24, w: w - Ap.AW - (Ap.desk ? 30 : 22) },
    ),
    action = buildAction(() => {
      if (status.isRunning) {
        al1.stop();
        return;
      }
      al1.start({ flags: getFlags() });
    });
  a7q(action.root, w - Ap.AW - (Ap.desk ? 8 : 4), y2);
  root.append(text2, text3, action.root);
  function getFlags() {
    let alr = 0;
    for (let als of alb) {
      if (als.on.selected) {
        alr |= als.flag;
      }
    }
    if (toggle.selected) {
      alr |= NUMBERS48.MUA;
    }
    if (toggle2.selected) {
      alr |= NUMBERS48.LENH;
    }
    if (toggle3.selected) {
      alr |= NUMBERS48.CHINH;
    }
    if (toggle4.selected) {
      alr |= NUMBERS48.PHU;
    }
    return alr;
  }
  function aln() {
    info.flags = getFlags();
    al1.save({ section: 9, flags: info.flags });
    buildOn();
    alp();
  }
  function buildOn() {
    for (let alr of alb) {
      let als = (info.flags & alr.flag) !== 0,
        task = info.tasks.find((task) => task.taskID === alr.taskID);
      alr.on.set(als);
      alr.on.enabled = !status.isRunning;
      alr.card.classList.toggle("is-on", als);
      let loop = task ? task.loop : 0,
        alw = task ? Math.max(1, task.maxLoop) : 1;
      alr.loopText.textContent = loop + "/" + alw;
      alr.fill.style.width = Math.round((w2 - 24) * Math.min(1, loop / alw)) + "px";
      let textContent;
      if (task) {
        if (task.isAvailable) {
          if (loop >= alw) {
            textContent = "Đã xong hết vòng, hẹn lần sau.";
          } else {
            if (task.isGet) {
              textContent = task.target;
            } else {
              textContent = "Chưa nhận vòng mới, Trợ Chiến sẽ tới Trưởng Lão nhận.";
            }
          }
        } else {
          textContent = "Cần đạt cấp " + task.level + ".";
        }
      } else {
        textContent = "Chưa có dữ liệu nhiệm vụ.";
      }
      buildC(alr.target, textContent, task && task.isAvailable ? LABELS64.PAPER : LABELS64.GREY);
      alr.reward.textContent =
        task && task.isGet && (task.exp > 0 || task.copper > 0)
          ? "Thưởng vòng này: " + xj(task.exp) + " kinh nghiệm · " + xj(task.copper) + " đồng"
          : "";
    }
  }
  function alp() {
    let alr = status.isRunning && status.mode === NUMBERS71.NHIEM_VU;
    text2.textContent = alr
      ? "Đã xong " + status.runsDone + " vòng"
      : "Nhiệm vụ ngày, tuần, chính tuyến, phụ tuyến";
    let flags = getFlags(),
      alu,
      alv;
    if (!info.isEnabled) {
      alu = "Tạm đóng";
      alv = "Nhiệm vụ vòng đang tạm đóng, xin quay lại sau.";
    } else {
      if ((flags & NK) === 0) {
        alu = "Chưa chọn";
        alv = "Chọn ít nhất một loại nhiệm vụ.";
      } else {
        let alw = 0;
        for (let alx of alb) {
          let task = info.tasks.find((task) => task.taskID === alx.taskID);
          if ((flags & alx.flag) !== 0 && task && task.isAvailable) {
            alw += Math.max(0, task.maxLoop - task.loop);
          }
        }
        alu = "Sẵn sàng";
        alv =
          alw > 0
            ? "Còn " + alw + " vòng hôm nay."
            : (flags & (NUMBERS48.CHINH | NUMBERS48.PHU)) !== 0
              ? "Làm nhiệm vụ chính / phụ tuyến."
              : "Không còn vòng nào để làm.";
      }
    }
    action.apply(
      status,
      NUMBERS71.NHIEM_VU,
      alu,
      alv,
      info.isEnabled && (flags & NK) !== 0,
      "vòng",
    );
  }
  function alq() {
    toggle.set((info.flags & NUMBERS48.MUA) !== 0);
    toggle2.set((info.flags & NUMBERS48.LENH) !== 0);
    toggle3.set((info.flags & NUMBERS48.CHINH) !== 0);
    toggle4.set((info.flags & NUMBERS48.PHU) !== 0);
    buildC(
      name,
      "Đang có " + info.lenhCount + " lệnh",
      info.lenhCount >= 5 ? LABELS64.GOLD_LIGHT : LABELS64.GREY,
    );
    buildOn();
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
      buildOn();
      alp();
    },
    setFree() {},
  };
}
var VALUE_815 = 8;
var VALUE_326 = 3;
var VALUE_183 = 18;
var VALUE_185 = 185;
var VALUE_516 = 5;
var VALUE_155 = 15;
var NUMBERS49 = { 1: 8, 2: 9, 3: 10, 4: 11, 5: 12, 6: 13, 7: 15, 13: 16 };
var RES_UI_HUODONG = "res/ui/huodong/";
function getPhoBan(al1) {
  let { W: w, H: h, desk } = Ap,
    head = desk ? Ap.BH : 54,
    al6 = desk ? 4 : 6,
    y = head + 8,
    y2 = desk ? h - 76 : 366,
    y3 = desk ? h - 58 : h - 56,
    x = desk ? 14 : 10,
    w2 = w - Ap.AW - (desk ? 8 : 4) - x - (desk ? 6 : 8),
    head2 = desk ? 136 : 144,
    height = y2 - 4 - y,
    root = getRoot2("div", "tc-tab");
  a7q(root, 0, 0, w, h);
  root.appendChild(Bj(w, h));
  let banner = buildBanner(
    w,
    head,
    "TRỢ CHIẾN PHÓ BẢN",
    "Chọn phó bản, hiệp khách tự vượt ải, tự lĩnh thưởng trọn ngày.",
    ["MIỄN PHÍ", "Tạm thời"],
  );
  root.appendChild(banner.root);
  let viewport = a7q(getRoot2("div", "tc-view"), 0, y, w, height),
    content = a7q(getRoot2("div", "tc-cards tc-scroll"), 0, 0, w);
  viewport.appendChild(content);
  root.appendChild(viewport);
  let scroll = new Scroll({
    parent: root,
    viewport: viewport,
    content: content,
    x: w - VALUE_155,
    y: y,
    height: height,
  });
  root.appendChild(a7q(getRoot2("div", "tc-rule"), 8, y2 - 4, w - 16, 1));
  let info = {
      isEnabled: true,
      isFollower: false,
      isUseFlower: true,
      isAutoAcceptTeam: true,
      phoBans: [],
      status: null,
      muc: 0,
      mucs: [],
    },
    muc = 0,
    status = { isRunning: false, mode: 0, statusText: "", runsDone: 0, runsPlanned: 0 },
    ids = [],
    list = [],
    toggle = buildToggle("Hồi sinh bằng Hoa Hồng", w2, () => alz()),
    toggle2 = buildToggle("Tự mua Hoa Hồng khi thiếu", w2, () => alA()),
    toggle3 = buildToggle("Tự theo lời mời đội trưởng", w2, () => alz()),
    toggle4 = buildToggle("Tự ghép đội với người cùng phó bản", w2, () => {
      alA();
      alF();
    });
  [toggle, toggle2, toggle3, toggle4].forEach((item, index) =>
    a7q(item.root, x, y2 + (desk ? 1 : 2) + (desk ? 17 : VALUE_183) * index),
  );
  let x2 = w - Ap.AW - (desk ? 8 : 4),
    text = buildText("Độ khó:", 12, LABELS64.PAPER, false, { x: x2, y: y2 });
  root.appendChild(text);
  let list2 = [];
  function buildRadio() {
    let mucs = info.mucs && info.mucs.length ? info.mucs : [{ name: "Sơ", minLevel: 0 }];
    if (list2.length === mucs.length) {
      return;
    }
    for (let alI of list2) {
      alI.opt.remove();
    }
    let alH = Math.floor((Ap.AW - 50) / 4);
    list2 = mucs.map((muc2, index) => {
      let opt = a7q(
          getRoot2("div", "tc-radio tc-qopt tc-muc"),
          x2 + 50 + index * alH,
          y2,
          alH - 2,
          18,
        ),
        name = buildText(muc2.name, 12, LABELS64.PAPER, true, { x: 16, y: 0 });
      opt.append(getRoot2("div", "tc-radio-box"), name);
      opt.addEventListener("click", () => {
        if (!(status.isRunning || muc === index || opt.classList.contains("is-locked"))) {
          muc = index;
          buildOn();
          alz();
        }
      });
      root.appendChild(opt);
      return { lv: index, opt: opt, name: name };
    });
  }
  function buildOn() {
    let alG = al1.level(),
      mucs = info.mucs || [];
    for (let alI of list2) {
      let minLevel = mucs[alI.lv] ? mucs[alI.lv].minLevel : 0;
      alI.opt.classList.toggle("is-on", alI.lv === muc);
      alI.opt.classList.toggle("is-locked", alG < minLevel);
      alI.opt.classList.toggle("is-disabled", status.isRunning || alG < minLevel);
      alI.opt.title = alG < minLevel ? "Cần đạt cấp " + minLevel : "";
    }
  }
  let action = buildAction(() => {
    if (status.isRunning) {
      al1.stop();
      return;
    }
    al1.start({
      useFlower: toggle.selected,
      autoAcceptTeam: toggle3.selected,
      ids: ids.slice(),
      muc: muc,
    });
  });
  a7q(action.root, w - Ap.AW - (desk ? 8 : 4), y3);
  root.append(toggle.root, toggle2.root, toggle3.root, toggle4.root, action.root);
  function alz() {
    al1.save({
      section: NUMBERS71.PHO_BAN,
      useFlower: toggle.selected,
      autoAcceptTeam: toggle3.selected,
      ids: ids.slice(),
      muc: muc,
    });
  }
  function alA() {
    al1.save({
      section: VALUE_1210,
      flags: (toggle4.selected ? VALUE_137 : 0) | (toggle2.selected ? VALUE_237 : 0),
    });
  }
  function buildPcard(id, index, value3, alJ) {
    let w2 =
        !desk && value3 === VALUE_326 && !alJ
          ? VALUE_185
          : Math.floor((w - 2 * al6 - alJ - (value3 - 1) * VALUE_815) / value3),
      root = a7q(
        getRoot2("div", "tc-pcard"),
        al6 + (index % value3) * (w2 + VALUE_815),
        Math.floor(index / value3) * (head2 + VALUE_815),
        w2,
        head2,
      );
    root.appendChild(getWoundFrame("backGroud", 0, 0, w2, head2));
    let root2 = getRoot2("img", "tc-pcard-pic");
    root2.alt = "";
    root2.draggable = false;
    if (NUMBERS49[id]) {
      root2.src = getSrc7(RES_UI_HUODONG + NUMBERS49[id] + ".swf", "0");
    } else {
      root2.classList.add("hidden");
    }
    a7q(root2, 2, 2);
    let root3 = getRoot2("img", "tc-pcard-pic hidden");
    root3.alt = "";
    root3.draggable = false;
    root3.src = getSrc7(RES_UI_HUODONG + "weikaiqi.swf", "0");
    a7q(root3, 2, 2);
    let root4 = getRoot2("img", "tc-pcard-pic hidden");
    root4.alt = "";
    root4.draggable = false;
    root4.src = getSrc7(RES_UI_HUODONG + "selected.swf", "0");
    a7q(root4, 2, 2);
    if (w2 !== VALUE_185) {
      for (let alY of [root2, root3, root4]) {
        alY.style.width = w2 - 4 + "px";
        alY.style.height = Math.round(((w2 - 4) * 106) / 180) + "px";
      }
    }
    let alP = desk ? Math.round(((w2 - 4) * 106) / 180) : 106,
      alQ = desk && w2 < 140,
      y = desk ? alP + 5 : 110,
      alS = w2 !== VALUE_185,
      text = buildText("", alS ? 12 : 15, LABELS64.GOLD_LIGHT, true, {
        x: desk ? 10 : 8,
        y: desk ? 8 : 6,
        w: w2 - (alS ? 38 : 44),
      });
    if (!alQ) {
      text.classList.add("tc-nowrap");
    }
    let name = buildText("", 11, LABELS64.PAPER, false, { x: 8, y: y }),
      name2 = buildText(
        "",
        11,
        LABELS64.PAPER,
        false,
        alQ ? { x: 8, y: y + 14 } : { x: 70, y: y, w: w2 - 78, align: "right" },
      );
    name2.classList.add("tc-nowrap");
    let name3 = buildText("", 11, LABELS64.PAPER, false, {
        x: 8,
        y: alQ ? y + 28 : desk ? y + 15 : 126,
        w: w2 - 16,
      }),
      text2 = buildText("", 13, LABELS64.GOLD_LIGHT, true, {
        x: w2 - 30,
        y: 4,
        w: 24,
        align: "center",
      });
    text2.classList.add("tc-badge");
    root.append(root2, root3, root4, text, name, name2, name3, text2);
    root.addEventListener("click", () => {
      if (status.isRunning) {
        return;
      }
      let index = ids.indexOf(id);
      if (index >= 0) {
        ids.splice(index, 1);
      } else {
        ids.push(id);
      }
      alD();
      alF();
      alz();
    });
    content.appendChild(root);
    return {
      id: id,
      root: root,
      apply(alZ) {
        let am0 = al1.level(),
          am1 = Math.max(0, alZ.maxCount - alZ.enterCount),
          am2 = am0 >= alZ.levelLimit,
          isOpenToday = alZ.isOpenToday;
        text.textContent = getTextContent(alZ.name);
        root.dataset.map = String(alZ.mapID);
        buildC(name, "Cấp " + alZ.levelLimit + "+", am2 ? LABELS64.PAPER : LABELS64.LOW_LEVEL);
        buildC(name2, alZ.openDays, isOpenToday ? LABELS64.PAPER : LABELS64.GREY);
        let text2 = "";
        if (am2) {
          if (isOpenToday) {
            if (am1 <= 0) {
              text2 = "Đã hết lượt hôm nay";
            }
          } else {
            text2 = "Hôm nay đóng cửa";
          }
        } else {
          text2 = "Cần đạt cấp " + alZ.levelLimit;
        }
        buildC(
          name3,
          text2 || "Lượt hôm nay: " + am1 + "/" + alZ.maxCount,
          text2 ? LABELS64.WARN : LABELS64.PAPER_DIM,
        );
        a7C(root3, !text2);
        root.classList.toggle("is-dim", !!text2);
      },
      setOrder(alZ, isRunning) {
        a7C(root4, alZ <= 0);
        text2.textContent = alZ > 0 ? String(alZ) : "";
        a7C(text2, alZ <= 0);
        root.classList.toggle("is-selected", alZ > 0);
        root.classList.toggle("is-locked", isRunning);
      },
    };
  }
  function alC() {
    if (
      list.length !== info.phoBans.length ||
      list.some((item, index) => item.id !== info.phoBans[index].id)
    ) {
      content.replaceChildren();
      let phoBanCount = info.phoBans.length,
        VALUE_3 = phoBanCount > 2 * VALUE_326 ? VALUE_326 + 1 : VALUE_326,
        alI = Math.ceil(phoBanCount / VALUE_3);
      list = info.phoBans.map((phoBan, index) =>
        buildPcard(phoBan.id, index, VALUE_3, alI > 2 ? VALUE_155 : 0),
      );
      let alJ = alI * (head2 + VALUE_815) - VALUE_815;
      content.style.height = alJ + "px";
      scroll.update(alJ);
    }
    info.phoBans.forEach((phoBan, index) => list[index].apply(phoBan));
    alD();
  }
  function alD() {
    for (let alG of list) {
      alG.setOrder(ids.indexOf(alG.id) + 1, status.isRunning);
    }
  }
  function alE() {
    let alG = "Đã chọn " + ids.length + " phó bản";
    return ids.indexOf(VALUE_516) < 0
      ? alG + ", bấm Khởi hành."
      : alG +
          (toggle4.selected
            ? ", Lưỡng Nghi chờ ghép đủ nam nữ."
            : ", Lưỡng Nghi thiếu nam nữ thì bỏ qua.");
  }
  function alF() {
    let isRunning = status.isRunning;
    toggle.enabled = !isRunning;
    toggle2.enabled = !isRunning;
    toggle3.enabled = !isRunning;
    toggle4.enabled = !isRunning;
    buildOn();
    alD();
    let alH, statusText;
    if (info.isEnabled) {
      if (info.isFollower) {
        alH = "Theo đội trưởng";
        statusText = "Đang trong tổ đội: bấm Khởi hành để tự theo đội trưởng vào phó bản.";
      } else {
        if (ids.length === 0) {
          alH = "Chưa chọn";
          statusText = "Bấm thẻ để chọn, số trên thẻ là thứ tự chạy.";
        } else {
          alH = "Sẵn sàng";
          statusText = status.statusText || alE();
        }
      }
    } else {
      alH = "Tạm đóng";
      statusText = "Trợ Chiến đang tạm đóng, xin quay lại sau.";
    }
    let alJ = info.isEnabled && (ids.length > 0 || info.isFollower);
    action.apply(status, NUMBERS71.PHO_BAN, alH, statusText, alJ, "lượt");
  }
  alF();
  return {
    root: root,
    setInfo(info2) {
      info = info2;
      status = info2.status;
      ids = info2.phoBans
        .filter((phoBan) => phoBan.order > 0)
        .sort((left, right) => left.order - right.order)
        .map((phoBan) => phoBan.id);
      muc = info2.muc | 0;
      buildRadio();
      alC();
      toggle.set(info2.isUseFlower);
      toggle3.set(info2.isAutoAcceptTeam);
      alF();
    },
    setStatus(status2) {
      status = status2;
      alF();
    },
    setFlags(ghepDoi, muaHoa) {
      toggle4.set(ghepDoi);
      toggle2.set(!!muaHoa);
      alF();
    },
    setFree(free) {
      banner.setSeal(free ? "MIỄN PHÍ" : "", free ? "Tạm thời" : "");
    },
  };
}
export { getNhiemVu, getPhoBan };
