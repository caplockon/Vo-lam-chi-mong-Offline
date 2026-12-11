import "./1-build-rl.js";
import { a as buildI, b as buildT, f as buildVua } from "../meridian-mobile-kit.js";
import {
  F as buildNut,
  p,
  q as s,
  t as buildAn,
  u as getBuff,
  z as buildFrame,
} from "../../ui-kit/mobile-window.js";
import { x as LABELS4 } from "../progress-labels.js";
import { i as U } from "../../ui-kit/window-placement.js";
import { G } from "./1-build-rl.js";
function buildRlHoi(lianti, drawer, rlPa) {
  let vao = buildFrame({ ten: "mkm-rl-hoi", an: true });
  vao.dataset.stack = "modal";
  vao.style.zIndex = "55";
  vao.append(p("div", "mk-che"));
  buildI(vao, "hoi-nen", 362.25, 430, 593.5, 272);
  let nhan = buildT(vao, "", "mkm-slab mkm-hoi-do", 419, 450, 476, 27),
    slabElement = buildT(vao, "", "mkm-slab mkm-hoi-ds", 419, 487, 476, 108),
    a3 = () => vao.classList.add("hidden");
  buildNut({
    kieu: "to",
    chu: "Xác Nhận",
    x: 452,
    y: 605,
    onBam: () => {
      a3();
      drawer.toggleAuto();
    },
    vao: vao,
  });
  buildNut({ kieu: "to", chu: "Hủy Bỏ", x: 662, y: 605, onBam: a3, vao: vao });
  rlPa.xinTuDong = () => {
    if (drawer.auto || lianti.magic) {
      drawer.toggleAuto();
      return;
    }
    let cfg = lianti.cfg,
      a5 = lianti.st,
      level = cfg && a5 ? cfg.levels[a5.realm - 1] : null,
      item = level ? cfg.items.get(level.itemId) : null;
    nhan.textContent =
      "Muốn tự động dùng [" +
      (item ? item.name : LABELS4.item) +
      "] trong túi để tăng cảnh giới không ?";
    G(slabElement, [
      [
        "Dừng tự động tăng khi:\n1. Đạo cụ tăng trong túi đã dùng hết.\n2. Cảnh giới tăng thành công đến cấp tiếp theo.\n3. Thử tăng bằng tay hoặc tiếp tục tăng tự động.",
        "yellow",
      ],
    ]);
    vao.classList.remove("hidden");
    U(vao);
    buildVua(nhan);
  };
  return { dong: a3 };
}
function buildRlTip(lianti) {
  let vao = buildFrame({ ten: "mkm-rl-tip", an: true });
  buildI(vao, "tip-nen", 571.25, 66, 593.5, 624.5);
  let closeElement = buildAn(getBuff(p("button", "mk-close mkm-xh-dong"), 80, 80));
  closeElement.type = "button";
  closeElement.setAttribute("aria-label", "Đóng");
  s(closeElement, { x: 1121, y: 15 });
  closeElement.addEventListener("click", () => record.an());
  vao.append(closeElement);
  buildT(vao, "Bồ Đề Đơn Thần Kỳ", "mkm-slab mkm-trang mkm-giua mkm-tip-tieu", 612, 102, 511, 25);
  let slabElement = buildT(vao, "", "mkm-slab mkm-tip-k", 612, 147, 511, 50),
    slabElement2 = buildT(vao, "", "mkm-slab mkm-tip-k", 612, 212, 511, 100),
    slabElement3 = buildT(vao, "", "mkm-slab mkm-tip-k", 612, 327, 511, 200),
    slabElement4 = buildT(vao, "", "mkm-slab mkm-tip-k", 612, 537, 511, 50),
    slabElement5 = buildT(vao, "", "mkm-slab mkm-tip-k", 612, 597, 511, 50),
    record = {
      hien() {
        let cfg = lianti.cfg;
        if (!cfg) {
          return;
        }
        let magicMinRealm = cfg.magicMinRealm,
          level = cfg.levels[magicMinRealm - 1],
          list = [];
        for (let aa = magicMinRealm; aa < cfg.top; aa++) {
          list.push([
            "\n •  Khi cảnh giới rèn luyện đạt cấp " +
              aa +
              ": 1 Bồ Đề Đơn thần kỳ = " +
              cfg.levels[aa - 1].itemCount +
              " Bồ Đề Đơn",
            "green",
          ]);
        }
        G(slabElement, [
          ["Khi cảnh giới rèn luyện đạt đến cấp " + magicMinRealm + "\x20", "teal"],
          ["[" + (level ? level.name : "") + "]", "green"],
          [", có thể sử dụng ", "teal"],
          ["[Bồ Đề Đơn thần kỳ]", "orange"],
          [" để nâng đến cảnh giới rèn luyện tiếp theo", "teal"],
        ]);
        G(slabElement2, [
          ["Tác dụng của Bồ Đề Đơn thần kỳ: ", "yellow"],
          [
            "Có thể thay thế cho toàn bộ Bồ Đề Đơn cần thiết khi nâng cảnh giới rèn luyện; khi sử dụng Bồ Đề Đơn thần kỳ, sẽ không hao phí Bồ Đề Đơn cho lần nâng cấp này.",
            "green",
          ],
        ]);
        G(slabElement3, [
          ["Ví dụ:", "yellow"],
          ...list,
          [
            "\nKhi sử dụng ở mức thành tựu càng cao, thì hiệu quả càng hiển nhiên.\nCảnh giới khi chưa đạt đến cấp " +
              magicMinRealm +
              " không thể dùng Bồ Đề Đơn thần kỳ.",
            "yellow",
          ],
        ]);
        G(slabElement4, [
          ["[Đặc biệt] ", "yellow"],
          [
            "Cảnh giới tu luyện chưa đạt cấp " +
              magicMinRealm +
              " không thể sử dụng Bồ Đề Đơn thần kỳ.",
            "green",
          ],
        ]);
        G(slabElement5, [
          ["[Thật đáng tiếc] ", "yellow"],
          [
            "Cảnh giới tu luyện chưa đạt cấp " +
              magicMinRealm +
              " không thể sử dụng Bồ Đề Đơn thần kỳ.",
            "green",
          ],
        ]);
        vao.classList.remove("hidden");
        U(vao);
      },
      an() {
        vao.classList.add("hidden");
      },
    };
  return record;
}
export { buildRlHoi, buildRlTip };
