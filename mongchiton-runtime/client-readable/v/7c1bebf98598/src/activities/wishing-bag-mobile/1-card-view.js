import { k as getSrc } from "../../ui-kit/mobile-window.js";
import { a as LABELS3, g as VALUE_3, h as VALUE_4 } from "../wishing-bag.js";
import { G as o, c as s, i as getHelp, o as buildAbs } from "../treasure-window-frame.js";
import { d as S } from "../../ui-kit/item-tooltip-bindings.js";
import "../../ui-kit/art-button.js";
import "../../ui-kit/ui-scale.js";
import "../../ui-kit/title-tooltip.js";
import "../../ui-kit/tooltip-placement.js";
import "../../ui-kit/art-loader.js";
import "../../ui-kit/alert-dialog.js";
import "../../ui-kit/window-placement.js";
import "../../ui-kit/art-cache.js";
import "../../core/browser-support.js";
import "../../core/event-bus.js";
import "../../core/environment.js";
import "../../core/resource-decryption.js";
import "../../core/export-namespace.js";
var w = 844;
var h = 390;
var LABELS = ["khung", "up", "ngua", "orb0", "orb1", "nn", "nc", "bt"];
var VALUE_118 = 118;
var VALUE_64 = 64;
var w2 = 74;
var h2 = 94;
var VALUE_280 = 280;
var LABELS2 = {
  cucPham: "Cực phẩm có cơ hội xuất hiện ở ván này",
  gopY: "Không vừa ý, bấm «Làm mới miễn phí» để đổi bộ thẻ.",
  honDon: "Hỗn Độn Khí đầy: có tỉ lệ Miễn phí rút phần thưởng siêu cấp",
  hetLuot: "Đã hết lượt làm mới miễn phí. Bấm «Bắt đầu trò chơi» để chơi bộ thẻ này.",
  lat: "Chạm thẻ úp để lật. Đã lật",
  batDau: "Bắt đầu trò chơi",
  lamMoi: "Làm mới miễn phí",
  choiLai: "Chơi lại",
  nhan: "Nhận",
  rut: "Miễn phí rút thưởng",
  dong: "Đóng",
  thongBao: "Thông báo",
  chonKieu: "Chọn kiểu mở",
  ketQua: "Kết quả ván này",
  cham: "Chạm vào thẻ để xem chú giải.",
  chonThe: "Chạm một thẻ để rút thưởng.",
  cucPhamNhan: "Cực phẩm",
};
var record = null;
function k(fill, x, second, w, h) {
  fill.style.left = x + "px";
  fill.style.top = second + "px";
  if (w !== undefined) {
    fill.style.width = w + "px";
  }
  if (h !== undefined) {
    fill.style.height = h + "px";
  }
  return fill;
}
function buildA(a0, x, second, w, h, win, cucPham) {
  let fill = s("div", "tny-a " + a0, cucPham || "");
  k(fill, x, second, w, h);
  if (win) {
    win.append(fill);
  }
  return fill;
}
function E() {
  if (!record) {
    return;
  }
  let clientWidth = record.ui.clientWidth || window.innerWidth,
    clientHeight = record.ui.clientHeight || window.innerHeight,
    a2 = Math.min(clientWidth / w, clientHeight / h);
  record.st.style.transform =
    "translate(" +
    (clientWidth - w * a2) / 2 +
    "px, " +
    (clientHeight - h * a2) / 2 +
    "px) scale(" +
    a2 +
    ")";
}
function buildSt(a0) {
  if (record) {
    return record;
  }
  let root = s("div", "tny hidden");
  for (let a3 of LABELS) {
    root.style.setProperty("--tny-" + a3, 'url("' + getSrc("tny-" + a3) + "\x22)");
  }
  let stElement = s("div", "tny-st");
  root.append(stElement);
  a0.append(root);
  record = { root: root, st: stElement, ui: a0, pops: new Set(), wins: new Set() };
  window.addEventListener("resize", E);
  if (typeof ResizeObserver == "function") {
    new ResizeObserver(E).observe(a0);
  }
  E();
  return record;
}
function L() {
  if (!record) {
    return;
  }
  let a0 = record.pops.size > 0 || [...record.wins].some((win) => win.visible);
  record.root.classList.toggle("hidden", !a0);
  if (a0) {
    E();
  }
}
function buildA2(a0, cham, a2) {
  a0.textContent = "";
  let a3 = s("span", "", cham);
  a0.append(a3);
  if (a2 !== undefined) {
    a0.className = "tny-a tny-t " + a2;
  }
}
function buildA3(win, a1, x, second, w, h, a6, a7) {
  let fill = s("button", "tny-a tny-btn " + a1, "");
  fill.type = "button";
  k(fill, x, second, w, h);
  fill.append(s("span", "", a6));
  fill.addEventListener("click", () => {
    if (!fill.disabled) {
      a7();
    }
  });
  win.append(fill);
  fill.setLabel = (textContent) => {
    fill.firstChild.textContent = textContent;
  };
  return fill;
}
function buildImg(win, x, second, w, h, cham, a6) {
  let win2 = buildA("tny-img tny-khung", x, second, w, h, win),
    title = buildA("tny-t tny-tt", x + w * 0.34, second + h * 0.005, w * 0.32, h * 0.075, win);
  buildA2(title, cham);
  let a9 = x + w - h * 0.1 - 6 + (h * 0.1) / 2,
    aa = second + 3 + (h * 0.1) / 2,
    close = s("button", "tny-a tny-x", "");
  close.type = "button";
  close.setAttribute("aria-label", LABELS2.dong);
  k(close, a9 - 24, aa - 24, 48, 48);
  close.addEventListener("click", a6);
  win.append(close);
  return {
    win: win2,
    title: title,
    close: close,
    inner: { x: x + 0.019 * w, y: second + 0.148 * h, w: 0.961 * w, h: 0.815 * h },
  };
}
function getSummary(a0, w2, h2, chonKieu, a4, a5) {
  let a6 = buildSt(a0),
    node = s("div", "tny-dim"),
    x = (w - w2) / 2,
    second = (h - h2) / 2,
    close = () => {
      node.remove();
      a6.pops.delete(node);
      L();
    },
    img = buildImg(node, x, second, w2, h2, chonKieu, () => {
      close();
      if (a5) {
        a5();
      }
    });
  a4(img.inner, close, node);
  a6.st.append(node);
  a6.pops.add(node);
  L();
  return { close: close, node: node };
}
function alert(a0, a1) {
  let buttons = a1.buttons && a1.buttons.length ? a1.buttons : [{ label: LABELS3["确定"] }];
  return getSummary(a0, 420, 230, LABELS2.thongBao, (a3, a4, win) => {
    let msg2Element = buildA("tny-msg2", a3.x + 10, a3.y + 6, a3.w - 20, a3.h - 62, win);
    getHelp(msg2Element, a1.text);
    let count = buttons.length,
      w = count === 1 ? 190 : 170;
    buttons.forEach((button, index) => {
      let x =
        count === 1 ? a3.x + a3.w / 2 - w / 2 : index === 0 ? a3.x + 16 : a3.x + a3.w - 16 - w;
      buildA3(
        win,
        index === 0 ? "tny-nc" : "tny-nn",
        x,
        a3.y + a3.h - 52,
        w,
        44,
        button.label,
        () => {
          a4();
          if (button.run) {
            button.run();
          }
        },
      );
    });
  });
}
function ask(a0, text, label, label2, run, run2) {
  return alert(a0, {
    text: text,
    buttons: [
      { label: label, run: run },
      { label: label2, run: run2 },
    ],
  });
}
function chonKieu(a0, a1) {
  return getSummary(a0, 520, 300, LABELS2.chonKieu, (a2, a3, win) => {
    buildA(
      "tny-t tny-gold2",
      a2.x,
      a2.y + 2,
      a2.w,
      16,
      win,
      "Mỗi ván tốn 1 Túi Như Ý, lật tối đa 4 thẻ.",
    );
    [
      [
        LABELS3["普通模式"],
        [
          "Ván mới: 1 Huyền Hoàng Thạch",
          "Lật thẻ 2 / 3 / 4: thêm 2 / 3 / 4 đá",
          "Lật đủ 4 thẻ: 1 lần rút thưởng miễn phí",
        ],
        "Chọn Thường",
        "tny-nn",
        VALUE_3,
      ],
      [
        LABELS3["乾坤一掷"],
        [
          "Trọn ván 15 Huyền Hoàng Thạch",
          "Chọn nhận quà hoặc bỏ, trả lại 5 đá",
          "Có tăng Hỗn Độn Khí",
        ],
        "Chọn Càn Khôn",
        "tny-nc",
        VALUE_4,
      ],
    ].forEach((item, index) => {
      let x = a2.x + 8 + index * (a2.w / 2 - 4),
        w = a2.w / 2 - 12;
      buildA("tny-img tny-bt", x, a2.y + 24, w, a2.h - 30, win);
      buildA("tny-t tny-gold", x, a2.y + 28, w, 16, win, item[0]);
      item[1].forEach((cucPham, index) =>
        buildA("tny-t tny-ln", x + 10, a2.y + 50 + index * 18, w - 14, 16, win, cucPham),
      );
      buildA3(win, item[3], x + w / 2 - 70, a2.y + a2.h - 66, 140, 44, item[2], () => {
        a3();
        a1(item[4]);
      });
    });
  });
}
function U(env, goods) {
  let a2 = env.def(goods.id),
    inst =
      a2 && (goods.stars > 0 || (goods.opts && goods.opts.length))
        ? o({ ...goods, pos: 0, bind: true }, a2)
        : undefined;
  return { id: goods.id, count: goods.count, quality: goods.quality, bind: true, inst: inst };
}
function buildIc(env, win, x, second, w, h, goods, a7) {
  let icElement = buildA("tny-ic", x, second, w, h, win),
    node = buildAbs(env.def(goods.id), { quality: goods.quality });
  node.style.transform = "scale(" + Math.min(w, h) / 35 + ")";
  S(node, () => (!a7 || a7() ? U(env, goods) : null));
  icElement.append(node);
  return icElement;
}
var CardView = class {
  constructor(env, x, second, w, h, layer) {
    this.env = env;
    this.w = w;
    this.h = h;
    this.node = buildA("tny-card", x, second, w, h, layer);
    this.in = s("div", "tny-in");
    this.fr = s("div", "tny-a tny-fr tny-img tny-ngua");
    this.bk = s("div", "tny-a tny-bk tny-img tny-up");
    this.in.append(this.fr, this.bk);
    this.node.append(this.in);
    this.goods = null;
    this.open = true;
    this.rest = false;
  }
  setItem(item) {
    this.goods = item;
    this.fr.replaceChildren();
    if (!item) {
      return;
    }
    let w = this.w,
      h = this.h;
    buildIc(this.env, this.fr, w * 0.2, h * 0.087, w * 0.59, h * 0.447, item, () => this.open);
    if (item.count > 1) {
      buildA("tny-t tny-num", w * 0.35, h * 0.43, w * 0.42, h * 0.1, this.fr, String(item.count));
    }
    if (item.hot) {
      buildA("tny-t tny-hot", 2, 2, 20, 10, this.fr, "Hot");
    }
    let a3 = this.env.def(item.id),
      cucPham = a3 ? a3.name : "",
      tElement = buildA("tny-t tny-nm", w * 0.06, h * 0.655, w * 0.88, h * 0.125, this.fr, cucPham);
    if (cucPham.length > 11) {
      tElement.classList.add("tny-nm-s");
    }
  }
  redraw() {
    let goods = this.goods;
    this.setItem(goods);
  }
  flip(open) {
    this.open = open;
    this.in.style.transform = open ? "rotateY(0deg)" : "rotateY(180deg)";
  }
  set clickable(clickable) {
    this.node.classList.toggle("is-click", clickable);
    this.node.dataset.vlTap = clickable ? "1" : "0";
  }
  get clickable() {
    return this.node.classList.contains("is-click");
  }
  select(a0) {
    this.node.classList.toggle("is-sel", a0);
  }
  dim(a0) {
    this.node.classList.toggle("is-dim", a0);
  }
};
var Orb = class {
  constructor(win, x, second, h) {
    let w = (h * 645) / 750,
      a5 = (332 / 750) * h,
      a6 = (215 / 750) * h;
    this.top = (117 / 750) * h;
    this.bot = (547 / 750) * h;
    this.h = h;
    this.w = w;
    this.node = buildA("tny-orb", x, second, w, h, win);
    buildA("tny-a tny-img tny-orb0", 0, 0, w, h, this.node);
    this.fill = buildA("tny-orbfill", 0, 0, w, h, this.node);
    this.fillIn = buildA("tny-img tny-orb1", 0, 0, w, h, this.fill);
    this.fillIn.style.clipPath = "circle(" + a6 + "px at " + w / 2 + "px " + a5 + "px)";
    this.pc = buildA("tny-t tny-pc", 0, a5 - 9, w, 18, this.node);
    this.value = 0;
    this.tip = buildA("tny-tip hidden", 0, 0, undefined, undefined, this.node);
    this.node.addEventListener("click", (event) => {
      event.stopPropagation();
      this.tip.classList.toggle("hidden");
      if (!this.tip.classList.contains("hidden")) {
        getHelp(
          this.tip,
          "<font color='#ffff00'>" +
            LABELS3["当前混沌之气"] +
            ":\x20" +
            this.value +
            "%</font>\n<font color='#00ff00'>" +
            LABELS3["当混沌之气达到满值时将有一定几率触发免费的超级大奖"] +
            "</font>",
        );
        this.tip.style.left = "-60px";
        this.tip.style.top = h + 4 + "px";
      }
    });
    this.update(0);
  }
  update(a0) {
    this.value = a0;
    let a1 = Math.max(0, Math.min(100, a0)),
      second = this.bot - ((this.bot - this.top) * a1) / 100;
    k(this.fill, 0, second, this.w, this.h - second);
    k(this.fillIn, 0, -second, this.w, this.h);
    buildA2(this.pc, a1 + "%");
  }
};
export {
  CardView,
  L,
  LABELS2,
  Orb,
  U,
  VALUE_118,
  VALUE_280,
  VALUE_64,
  alert,
  ask,
  buildA,
  buildA2,
  buildA3,
  buildIc,
  buildImg,
  buildSt,
  chonKieu,
  getSummary,
  h,
  h2,
  w,
  w2,
};
