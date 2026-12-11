import "./093-build-kien.js";
import { f as LABELS63 } from "../war-mount/war-mount-cards.js";
import { a as life3, b as buildRb, c as buildQ0 } from "../war-mount/war-mount-announcements.js";
import {
  H as LABELS64,
  I as buildText,
  g as getTextContent2,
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
import { d as ajP } from "../ui-kit/window-placement.js";
import { buildOn2, buildStep, fx } from "./038-build-lead-icon.js";
var w5 = 440;
var head2 = 30;
var w6 = 360;
var VALUE_412 = 4;
var life = 4500;
var life2 = 6000;
var x3 = 74;
var w9 = w6 - x3 - 14;
function buildHud2(al1, env) {
  let root = getRoot2("div", "tc-hud hidden");
  root.style.width = w5 + "px";
  root.style.height = head2 + "px";
  root.appendChild(getWoundFrame("backGroud", 0, 0, w5, head2));
  let hudLineElement = a7q(getRoot2("div", "tc-hud-line"), 30, 6, w5 - 30 - 110),
    root2 = getRoot2("div", "tc-text tc-fs-12 t-bold tc-c-gold-light", "Trợ Chiến"),
    root3 = getRoot2("div", "tc-text tc-fs-12 tc-c-paper tc-nowrap");
  hudLineElement.append(root2, root3);
  let text = buildText("", 11, LABELS64.GOLD_LIGHT, true, {
      x: w5 - 104,
      y: 7,
      w: 40,
      align: "right",
    }),
    text2 = buildText("MIỄN PHÍ", 9, LABELS64.PAPER, true, { x: w5 - 104 - 62, y: 8 });
  text2.classList.add("tc-free-chip");
  a7C(text2, true);
  let claim2 = getClaim2("smallButton", "Dừng", () => env.stop());
  a7q(claim2, w5 - 58, 4, 52, 22);
  claim2.addEventListener("click", (event) => event.stopPropagation());
  root.append(hudLineElement, text, text2, claim2);
  root.addEventListener("click", () => env.open());
  al1.appendChild(root);
  let root4 = getRoot2("div", "tc-toasts");
  root4.style.width = w6 + "px";
  al1.appendChild(root4);
  let list = [],
    timer = 0,
    now = 0;
  function ale() {
    let now2 = performance.now(),
      alj = Math.min(100, now2 - now);
    now = now2;
    for (let alk = list.length - 1; alk >= 0; alk--) {
      let all = list[alk];
      if (!all.hover) {
        all.life -= alj;
      }
      if (all.life <= 0) {
        all.node.remove();
        list.splice(alk, 1);
      }
    }
    if (list.length === 0) {
      clearInterval(timer);
      timer = 0;
    }
  }
  function alf(node, life, key = "") {
    let record = { node: node, life: life, hover: false, key: key };
    node.addEventListener("pointerenter", () => {
      record.hover = true;
    });
    node.addEventListener("pointerleave", () => {
      record.hover = false;
    });
    node.addEventListener("click", () => {
      record.life = 0;
      ale();
    });
    let index = key ? list.findIndex((item) => item.key === key) : -1;
    for (
      index >= 0
        ? (list[index].node.replaceWith(node), (list[index] = record))
        : (root4.prepend(node), list.unshift(record));
      list.length > VALUE_412;
    ) {
      list.pop().node.remove();
    }
    if (!timer) {
      now = performance.now();
      timer = setInterval(ale, 100);
    }
  }
  function buildToast(head) {
    let root = getRoot2("div", "tc-toast");
    root.style.width = w6 + "px";
    root.style.height = head + "px";
    root.appendChild(getWoundFrame("backGroud", 0, 0, w6, head));
    return root;
  }
  function buildSlot(itemID, x, y) {
    let slotElement = a7q(getRoot2("div", "mr-slot"), x, y),
      alm = env.itemDef(itemID),
      src = alm ? getSrc3(alm.icon) : "",
      root = getRoot2("img", "mr-slot-icon" + (src ? "" : " hidden"));
    root.alt = "";
    if (src) {
      root.src = src;
    }
    slotElement.appendChild(root);
    return slotElement;
  }
  return {
    update(ali, alj) {
      a7C(root, !ali.isRunning);
      if (!ali.isRunning) {
        return;
      }
      let textContent = getTextContent2(ali.mode);
      root2.textContent = textContent;
      let statusText = ali.statusText,
        alm = 44 - textContent.length - (alj ? 9 : 0);
      if (statusText.length > alm) {
        statusText = statusText.slice(0, alm - 1) + "…";
      }
      root3.textContent = statusText;
      let runsPlanned = Math.max(ali.runsPlanned, ali.runsDone);
      text.textContent = runsPlanned > 0 ? ali.runsDone + "/" + runsPlanned : "";
      a7C(text2, !alj);
    },
    treasure(record) {
      let node = buildToast(76);
      node.classList.add("is-treasure");
      node.append(
        buildSlot(record.itemID, 18, 18),
        buildText("BẢO VẬT HIỆN THẾ!", 16, LABELS64.GOLD_LIGHT, true, { x: x3, y: 6 }),
        buildText(
          record.name + "\x20x" + Math.max(1, record.count),
          14,
          buildQ0(record.quality),
          true,
          { x: x3, y: 28, w: w9 },
        ),
      );
      let joined = [
        record.source ? "từ " + record.source : "",
        record.mapName ? "tại " + record.mapName : "",
      ]
        .filter(Boolean)
        .join("\x20");
      if (joined) {
        node.appendChild(
          buildText(
            joined.charAt(0).toUpperCase() + joined.slice(1),
            11,
            LABELS64.PAPER_DIM,
            false,
            { x: x3, y: 50, w: w9 },
          ),
        );
      }
      alf(node, life2);
    },
    alert(ali) {
      let name = ali.name || "Kẻ lạ mặt",
        name2 = "BỊ TẤN CÔNG!",
        danger = LABELS64.DANGER,
        name3 = name + " đang tấn công hiệp sĩ" + (ali.mapName ? " tại " + ali.mapName : "");
      if (ali.type === 2) {
        name2 = "TRỌNG THƯƠNG";
        danger = LABELS64.WARN;
        name3 =
          name +
          " đã hạ hiệp sĩ" +
          (ali.count > 0 ? " (lần thứ " + ali.count + ")" : "") +
          ". Đã ghi vào Sổ Ân Oán.";
      } else {
        if (ali.type === 3) {
          name2 = "BÁO THÙ THÀNH CÔNG!";
          danger = LABELS64.GOLD_LIGHT;
          name3 = "Đã hạ " + name + (ali.count > 0 ? " (lần báo thù thứ " + ali.count + ")" : "");
        }
      }
      let node = buildToast(60);
      node.classList.add("is-alert-" + ali.type);
      node.append(
        buildText(name2, 15, danger, true, { x: x3, y: 6 }),
        buildText(name3, 12, LABELS64.PAPER, false, { x: x3, y: 28, w: w9 }),
      );
      alf(node, life);
    },
    streak(record) {
      let node = buildRb(record);
      node.classList.add("tc-toast", "is-streak-" + record.type);
      alf(node, life3, record.type === 1 ? "chuoi" : "");
    },
    text(name, name2) {
      let node = buildToast(56);
      if (name) {
        node.appendChild(buildText(name, 14, LABELS64.GOLD_LIGHT, true, { x: x3, y: 6, w: w9 }));
      }
      node.appendChild(
        buildText(name2, 12, LABELS64.PAPER, false, { x: x3, y: name ? 26 : 12, w: w9 }),
      );
      alf(node, life);
    },
  };
}
var VALUE_25003 = 2500;
var VALUE_200005 = 20000;
var VALUE_30016 = 300;
var VALUE_263 = 26;
var VALUE_193 = 19;
var VALUE_233 = 23;
var VALUE_1_3 = 1.3;
var El = Object.freeze([
  {
    anchor: "icon",
    title: "Trợ Chiến",
    text: "Hộ Pháp Trợ Chiến thay thiếu hiệp lo việc hằng ngày: vượt phó bản, luyện công, áp tiêu... Bấm vào đây để mở bảng Trợ Chiến.",
  },
  {
    anchor: LABELS63.PHO_BAN,
    title: "Phó bản",
    text: "Chọn các phó bản muốn đi rồi bấm Khởi hành: Trợ Chiến tự vào phó bản, đánh quái, qua cổng và nhận thưởng.",
  },
  {
    anchor: LABELS63.TRAIN,
    title: "Train quái",
    text: "Chọn vài bãi quái hợp cấp hoặc lưu chỗ đang đứng. Trợ Chiến tự đi tới treo máy, bãi vắng thì đổi sang bãi khác.",
  },
  {
    anchor: LABELS63.VAN_TIEU,
    title: "Vận tiêu",
    text: "Chọn xe tiêu, nơi giao và phần thưởng muốn nhận. Trợ Chiến tự nhận tiêu, dẫn xe và giao tiêu.",
  },
  {
    anchor: LABELS63.TRUY_KICH,
    title: "Truy kích",
    text: "Ghi tên kẻ thù và khung giờ. Trợ Chiến đuổi theo qua bản đồ, qua kênh rồi giao chiến.",
  },
  {
    anchor: LABELS63.SAN_LUNG,
    title: "Săn lùng",
    text: "Tự đi săn Sóc Báu, Boss, quân Mông Cổ, Tứ linh khi chúng xuất hiện, săn xong thì quay về việc đang làm.",
  },
  {
    anchor: LABELS63.NHAT_TRINH,
    title: "Nhật Trình",
    text: "Một nút cho cả ngày: lần lượt nhận quà Thu Lộc, đi phó bản, vận tiêu, làm nhiệm vụ vòng rồi train quái.",
  },
  {
    anchor: LABELS63.NHIEM_VU,
    title: "Nhiệm vụ vòng",
    text: "Tự nhận, làm và trả nhiệm vụ ngày, nhiệm vụ tuần.",
  },
  {
    anchor: LABELS63.HANH_TRANG,
    title: "Hành Trang",
    text: "Dọn túi tự động: túi đầy thì về tiệm bán trang bị phẩm thấp. Món nào muốn giữ thì đánh dấu giữ lại.",
  },
  {
    anchor: LABELS63.HO_PHAP,
    title: "Hộ Pháp",
    text: "Hộ Pháp lên cấp nhờ tu vi tích được mỗi phút Trợ Chiến chạy. Làm xong nhiệm vụ ngày của Hộ Pháp thì nhận thưởng tại đây.",
  },
  {
    anchor: LABELS63.AN_OAN,
    title: "Ân Oán",
    text: "Sổ ghi những kẻ đã hạ thiếu hiệp. Chọn báo tin, đánh trả hay lánh mặt; đưa kẻ thù sang Truy kích để báo thù.",
  },
  {
    anchor: LABELS63.SAT_TRAN,
    title: "Sát Trận",
    text: "Tự giao tranh khi PK: hộ thân, hộ giá chủ soái, trấn thủ hoặc lùng sát. Có chiến tích và bảng Ma Đầu mỗi tuần.",
  },
  {
    anchor: LABELS63.TONG_QUAT,
    title: "Tổng quát và Chiến Báo",
    text: "Thiết lập chung: phím tắt, chặn lời mời, võ công hỗ trợ. Hết mỗi phiên có Chiến Báo tổng kết kinh nghiệm, tiền và chiến lợi phẩm.",
  },
  {
    anchor: "help",
    title: "Xem lại",
    text: "Muốn xem lại phần giới thiệu này, bấm dấu hỏi trên thanh tiêu đề. Chúc thiếu hiệp hành tẩu thuận lợi!",
  },
]);
var LABELS41 = { next: "Tiếp", done: "Xong", skip: "Bỏ qua", close: "Đóng" };
function Ma(al1, className, textContent) {
  let element = document.createElement(al1);
  element.className = className;
  if (textContent !== undefined) {
    element.textContent = textContent;
  }
  return element;
}
function buildTouch7() {
  return document.documentElement.classList.contains("vl-touch");
}
function buildTip6(fragmentShader) {
  let list = [],
    rect = fragmentShader.getBoundingClientRect(),
    al4 =
      fragmentShader.offsetWidth > 0 && rect.width > 0
        ? rect.width / fragmentShader.offsetWidth
        : 1,
    al5 =
      fragmentShader.offsetHeight > 0 && rect.height > 0
        ? rect.height / fragmentShader.offsetHeight
        : 1;
  for (let al6 of fragmentShader.querySelectorAll(".ico-tips")) {
    let children = [...al6.children].filter((item) => item.classList.contains("ico-tip"));
    if (children.length === 0) {
      continue;
    }
    let rect2 = al6.getBoundingClientRect(),
      al9 = (rect2.left - rect.left) / al4,
      y = (rect2.top - rect.top) / al5;
    for (let alb of children) {
      list.push({
        x: al9 + (parseFloat(alb.style.left) || 0),
        y: y,
        w: alb.offsetWidth || 35,
        h: alb.offsetHeight || 35,
      });
    }
  }
  return list;
}
function Mrt(element) {
  let rect = element.getBoundingClientRect(),
    al3 = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
  return !!al3 && element.contains(al3);
}
function Xd(fragmentShader, element) {
  if (!element || typeof element.getBoundingClientRect != "function") {
    return null;
  }
  let rect = element.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) {
    return null;
  }
  let rect2 = fragmentShader.getBoundingClientRect(),
    al5 =
      fragmentShader.offsetWidth > 0 && rect2.width > 0
        ? rect2.width / fragmentShader.offsetWidth
        : 1,
    al6 =
      fragmentShader.offsetHeight > 0 && rect2.height > 0
        ? rect2.height / fragmentShader.offsetHeight
        : 1;
  return {
    x: (rect.left - rect2.left) / al5,
    y: (rect.top - rect2.top) / al6,
    w: rect.width / al5,
    h: rect.height / al6,
  };
}
function buildWrap(fragmentShader, al2) {
  let al3 = -1,
    al4 = false,
    al5 = false,
    al6 = false,
    al7 = false,
    timer = 0,
    timer2 = 0,
    wrap = null;
  function buildWrap() {
    let wrap = Ma("div", "tci-wrap");
    wrap.dataset.stack = "none";
    let arrow = Ma("div", "lead-arrow tci-arrow"),
      box = Ma("div", "tci-box"),
      title = Ma("div", "tci-title"),
      text = Ma("div", "tci-text"),
      footElement = Ma("div", "tci-foot"),
      count = Ma("span", "tci-count"),
      claim2 = getClaim2("button", LABELS41.skip, () => ali()),
      claim22 = getClaim2("button", LABELS41.next, () => alg(al3 + 1));
    claim2.classList.add("tci-skip");
    claim22.classList.add("tci-next");
    let ibtn = buildIbtn({ skin: "closeButton" }, LABELS41.close, () => ali());
    ibtn.classList.add("tci-close");
    let alv = buildOn2(),
      glow = alv ? Ma("div", "lead-glow") : null,
      alx = alv ? Ma("div", "tci-head") : null,
      dots = alv ? Ma("div", "lead-cham") : null;
    if (alv) {
      wrap.classList.add("lead-mk");
      alx.append(title, count);
      footElement.append(claim2, claim22);
      box.append(alx, dots, text, footElement, ibtn);
      wrap.append(glow);
    } else {
      footElement.append(count, claim2, claim22);
      box.append(title, text, footElement, ibtn);
    }
    wrap.append(arrow, box);
    fragmentShader.append(wrap);
    return {
      wrap: wrap,
      box: box,
      arrow: arrow,
      title: title,
      text: text,
      count: count,
      next: claim22,
      glow: glow,
      dots: dots,
    };
  }
  function alc(alk) {
    if (alk.anchor === "icon") {
      if (buildTouch7()) {
        let element = fragmentShader.querySelector(".vl-ctl-tc");
        if (element && !element.classList.contains("hidden") && Xd(fragmentShader, element)) {
          return element;
        }
        let element2 = fragmentShader.querySelector(".vl-ctl-act");
        return element2 && Xd(fragmentShader, element2)
          ? element2
          : fragmentShader.querySelector(".vl-ctl-grid");
      }
      return fragmentShader.querySelector(".ev-tro-chien");
    }
    return al2.isOpen() ? (alk.anchor === "help" ? al2.helpButton() : al2.rowOf(alk.anchor)) : null;
  }
  function ald(x, y, w, h, offsetWidth, offsetHeight, alq) {
    let element = fragmentShader.querySelector(".hud-target"),
      list = [...fragmentShader.querySelectorAll(".mhh-tuong-tac:not(.hidden) > :not(.hidden)")];
    if ((!element || element.classList.contains("hidden")) && !list.length) {
      return [x, y];
    }
    let map = [
      ...(element && !element.classList.contains("hidden")
        ? [element, ...element.querySelectorAll(".tg-menu:not(.hidden)")]
        : []),
      ...list,
    ]
      .map((element) => Xd(fragmentShader, element))
      .filter((item) => item && item.w > 0 && item.h > 0);
    if (!map.length) {
      return [x, y];
    }
    let map2 = buildTip6(fragmentShader);
    if (alq) {
      map2.push({ x: alq.x - VALUE_263 * 2, y: alq.y, w: alq.w + VALUE_263 * 2, h: alq.h });
    }
    let map3 = ajP()
        .map((element) => Xd(fragmentShader, element))
        .filter((item) => item && item.w > 0 && item.h > 0),
      alx = (map, x, y) =>
        map.some(
          (item) =>
            !(x >= item.x + item.w || x + w <= item.x || y >= item.y + item.h || y + h <= item.y),
        ),
      aly = (x, y) => alx(map, x, y),
      alz = (x, y) => alx(map2, x, y);
    if (!aly(x, y) && !alx(map3, x, y)) {
      return [x, y];
    }
    let list2 = [x],
      list3 = [y];
    for (let alE of [...map, ...map2, ...map3]) {
      list2.push(alE.x - w, alE.x + alE.w);
      list3.push(alE.y + alE.h, alE.y - h);
    }
    let alC = (alF) => {
        let list = null;
        for (let x2 of list2) {
          for (let y2 of list3) {
            if (
              x2 < 0 ||
              y2 < 0 ||
              x2 + w > offsetWidth ||
              y2 + h > offsetHeight ||
              aly(x2, y2) ||
              alz(x2, y2) ||
              (alF && alx(map3, x2, y2))
            ) {
              continue;
            }
            let alJ = Math.abs(x2 - x) + Math.abs(y2 - y);
            if (!list || alJ < list[2]) {
              list = [x2, y2, alJ];
            }
          }
        }
        return list;
      },
      alD = alC(true) || alC(false);
    return alD ? [alD[0], alD[1]] : [x, y];
  }
  function ale() {
    let alk = El[al3],
      all = Xd(fragmentShader, alc(alk));
    if (!wrap || !all) {
      return false;
    }
    let alm = buildTouch7() ? ajP() : [],
      aln = alc(alk),
      alo =
        (alk.anchor !== "icon" && !!al2.currentTab && al2.currentTab() === LABELS63.GOI) ||
        alm.length > alm.findIndex((item) => item.contains(aln)) + 1;
    wrap.wrap.style.visibility = alo ? "hidden" : "";
    if (alo) {
      return true;
    }
    if (wrap.glow) {
      let alz = fx(
        fragmentShader,
        wrap.wrap,
        all,
        wrap.box,
        wrap.arrow,
        wrap.glow,
        alk.anchor === "icon" ? ["left", "top", "bottom", "right"] : null,
      );
      if (alk.anchor === "icon") {
        let [first, second] = ald(
          alz.x,
          alz.y,
          alz.w,
          alz.h,
          fragmentShader.offsetWidth,
          fragmentShader.offsetHeight,
          all,
        );
        wrap.box.style.left = Math.round(first) + "px";
        wrap.box.style.top = Math.round(second) + "px";
      }
      return true;
    }
    let alp = 1;
    if (buildTouch7()) {
      let float = parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue("--vl-text-k"),
      );
      alp = VALUE_1_3 * (float > 0 ? float : 1);
    }
    wrap.box.style.scale = alp === 1 ? "" : String(alp);
    let w = wrap.box.offsetWidth * alp,
      h = wrap.box.offsetHeight * alp,
      offsetWidth = fragmentShader.offsetWidth,
      offsetHeight = fragmentShader.offsetHeight,
      alv,
      alw,
      x,
      y;
    if (alk.anchor === "icon") {
      alv = all.x - VALUE_263;
      alw = all.y + all.h / 2;
      x = alv - VALUE_263 - w;
      y = alw - h / 2;
      wrap.arrow.style.transform = "rotate(-90deg)";
    } else {
      if (alk.anchor === "help") {
        alv = all.x + all.w / 2;
        alw = all.y + all.h + VALUE_263;
        x = alv - 40;
        y = alw + VALUE_263;
        wrap.arrow.style.transform = "rotate(180deg)";
      } else {
        alv = all.x + all.w + VALUE_263;
        alw = all.y + all.h / 2;
        x = alv + VALUE_263;
        y = alw - h / 2;
        wrap.arrow.style.transform = "rotate(90deg)";
      }
    }
    x = Math.max(0, Math.min(x, offsetWidth - w));
    y = Math.max(0, Math.min(y, offsetHeight - h));
    if (alk.anchor === "icon") {
      [x, y] = ald(x, y, w, h, offsetWidth, offsetHeight, all);
    }
    wrap.box.style.left = Math.round(x) + "px";
    wrap.box.style.top = Math.round(y) + "px";
    wrap.arrow.style.left = Math.round(alv - VALUE_193) + "px";
    wrap.arrow.style.top = Math.round(alw - VALUE_233) + "px";
    return true;
  }
  function alf() {
    if (!(al3 < 0)) {
      if (al3 === 0 && al2.isOpen()) {
        alg(1);
        return;
      }
      if (!ale()) {
        ali();
      }
    }
  }
  function alg(alk) {
    if (al2.blocked && al2.blocked()) {
      alh();
      return;
    }
    if (alk >= El.length) {
      ali();
      return;
    }
    al3 = alk;
    let all = El[alk];
    if (all.anchor !== "icon" && all.anchor !== "help") {
      al2.open(all.anchor);
    } else {
      if (all.anchor === "help" && !al2.isOpen()) {
        al2.open();
      }
    }
    let alm = all.anchor !== "icon" ? alc(all) : null;
    if (alm && typeof alm.scrollIntoView == "function") {
      alm.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
    if (!wrap) {
      wrap = buildWrap();
    }
    delete wrap.wrap.dataset.mkSide;
    wrap.title.textContent = all.title;
    wrap.text.textContent = all.text;
    wrap.count.textContent = wrap.dots
      ? "Bước " + (alk + 1) + "/" + El.length
      : alk + 1 + "/" + El.length;
    if (wrap.dots) {
      wrap.dots.replaceChildren(...buildStep("", alk + 1, El.length)[1].children);
    }
    wrap.next.textContent = alk === El.length - 1 ? LABELS41.done : LABELS41.next;
    if (!ale()) {
      ali();
      return;
    }
    if (!timer2) {
      timer2 = setInterval(alf, VALUE_30016);
    }
  }
  function alh() {
    clearTimeout(timer);
    timer = 0;
    if (timer2) {
      clearInterval(timer2);
      timer2 = 0;
    }
    if (wrap) {
      wrap.wrap.remove();
      wrap = null;
    }
    al3 = -1;
  }
  function ali() {
    let alk = al3 >= 0;
    alh();
    if (alk) {
      al2.seen();
    }
    al4 = false;
  }
  function alj(alk, all, value2500) {
    clearTimeout(timer);
    timer = setTimeout(() => {
      timer = 0;
      if (al3 >= 0) {
        return;
      }
      if (buildTouch7() && ajP().length > 0) {
        alj(alk, all, 500);
        return;
      }
      let aln = El[alk],
        element = aln.anchor === "icon" ? alc(aln) : null,
        alp = aln.anchor === "icon" ? Xd(fragmentShader, element) : true,
        alq = alp && buildTouch7() && !Mrt(element);
      if (alp && (!alq || Date.now() >= all)) {
        alg(alk);
      } else {
        if (Date.now() < all) {
          alj(alk, all, 500);
        }
      }
    }, value2500);
  }
  return {
    onServer(intro) {
      if (intro === 2) {
        al5 = true;
        alh();
        alj(0, Date.now() + VALUE_200005, 300);
      } else {
        if (intro === 1 && !al5 && al3 < 0) {
          al5 = true;
          if (al6) {
            al7 = true;
            return;
          }
          alj(0, Date.now() + VALUE_200005, VALUE_25003);
        }
      }
    },
    hold() {
      if (al3 >= 0 || timer) {
        alh();
        al7 = true;
      }
      al6 = true;
    },
    release() {
      if (al6) {
        al6 = false;
        if (al7 && al3 < 0) {
          al7 = false;
          alg(1);
        }
      }
    },
    replay() {
      alh();
      al4 = true;
      alg(1);
    },
    abort() {
      alh();
      al4 = false;
    },
    reset() {
      alh();
      al5 = false;
      al6 = false;
      al7 = false;
      al4 = false;
    },
    get step() {
      return al3;
    },
    get reviewing() {
      return al4;
    },
    next: () => alg(al3 + 1),
    skip: () => ali(),
  };
}
export { buildHud2, buildWrap };
