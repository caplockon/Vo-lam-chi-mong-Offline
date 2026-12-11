import "./1-panel-view.js";
import { a as Scroll } from "../../ui-kit/scrollbar.js";
import {
  a as f,
  b as g,
  d as i,
  e as buildBtn,
  f as getButton,
} from "../../ui-kit/login-buttons.js";
import { I as a0, q as a3 } from "../character-creation.js";
import { a as buildTouch } from "../../ui-kit/touch-mode.js";
function getTextContent2(deletedAt) {
  let date = new Date(deletedAt);
  return date.getFullYear() + "-" + (date.getMonth() + 1) + "-" + date.getDate();
}
var RecoverView = class {
  constructor(node, ae, af) {
    this.node = f("div", "lg-recover", node);
    this.node.style.width = a0.w + "px";
    this.node.style.height = a0.h + "px";
    let headFrame = f("div", "lg-recover-title", this.node);
    i(headFrame, a0.title.url, a0.title.slice);
    f("span", "lg-recover-title-text", headFrame).textContent = "Phục hồi nhân vật";
    let close = a0.close,
      btn = buildBtn(close, "lg-recover-close", this.node, () => af.onClose());
    btn.style.width = close.w + "px";
    btn.style.height = close.h + "px";
    let headFrame2 = f("div", "lg-recover-canvas", this.node);
    i(headFrame2, a0.canvas.url, a0.canvas.slice);
    let node2 = f("div", "lg-recover-body", this.node);
    i(g(f("div", "lg-abs lg-box", node2), 6, 2, 228, 222), a0.box.url, a0.box.slice);
    i(g(f("div", "lg-abs lg-box", node2), 6, 223, 228, 75), a0.box.url, a0.box.slice);
    for (let [textContent, x] of [
      ["Tên người chơi", 22],
      ["Cấp", 103],
      ["Xóa thời gian", 160],
    ]) {
      g(f("div", "lg-abs lg-recover-head", node2), x, 5).textContent = textContent;
    }
    let list = a0.list;
    this.viewport = g(f("div", "lg-abs lg-recover-list", node2), list.x, list.y, list.w, list.h);
    this.list = f("div", "lg-scroll-content", this.viewport);
    this.rows = [];
    this.selected = null;
    for (let role of ae) {
      let row = f("div", "lg-recover-row", this.list);
      row.style.height = a0.row.h + "px";
      let headFrame = f("div", "lg-recover-row-bg", row);
      i(headFrame, a0.row.tile, a0.row.slice);
      g(f("div", "lg-abs lg-recover-name", row), 2, 5).textContent = role.name;
      g(f("div", "lg-abs lg-recover-cell", row), 95, 5).textContent = String(role.level);
      g(f("div", "lg-abs lg-recover-cell", row), 145, 5).textContent = getTextContent2(
        role.deletedAt,
      );
      let record = { role: role, row: row, bg: headFrame, hover: false };
      this.rows.push(record);
      row.addEventListener("mouseenter", () => {
        record.hover = true;
        this.paint(record);
      });
      row.addEventListener("mouseleave", () => {
        record.hover = false;
        this.paint(record);
      });
      row.addEventListener("click", () => {
        if (!this.scroll.dragged()) {
          this.select(record);
        }
      });
    }
    let node3 = g(f("div", "lg-abs lg-recover-note", node2), 10, 225, 222);
    f("div", "", node3).textContent = "Thông báo: ";
    f("div", "", node3).textContent = "Người chơi có thể khôi phục nhân vật bị xóa trong 30 ngày.";
    let button = getButton("Xác định phục hồi", a3, node2, () => {
      if (this.selected) {
        af.onRestore(this.selected.role);
      }
    });
    button.classList.add("lg-abs", "lg-recover-ok");
    g(button, 82, 273);
    this.okBtn = button;
    this.scroll = new Scroll(node2, this.viewport, this.list, {
      x: list.scrollX,
      y: list.y,
      height: list.h,
    });
    this.scroll.update(this.rows.length * a0.row.h);
    this.scroll.enableDrag(this.viewport);
  }
  select(selected) {
    let selected2 = this.selected;
    this.selected = selected;
    if (selected2) {
      this.paint(selected2);
    }
    this.paint(selected);
  }
  paint(ad) {
    let select = ad === this.selected ? a0.row.select : ad.hover ? a0.row.over : a0.row.tile;
    ad.bg.style.borderImageSource = 'url("' + select + "\x22)";
    ad.row.classList.toggle("selected", ad === this.selected);
  }
  destroy() {
    this.scroll.destroy();
    this.node.remove();
  }
};
var VALUE_30000 = 30000;
var M = {};
var list = [];
var wt = {
  dat(ad, ae) {
    M[ad] = ae;
    list = list.filter((item) => item.ten !== ad || (item.xong(), false));
  },
  get hoi() {
    return M.hoi || null;
  },
  lay(ten, ae) {
    return M[ten] || typeof document > "u" || !document.documentElement || !buildTouch()
      ? M[ten] || ae
      : new Promise((resolve) => {
          let record = { ten: ten, xong: () => resolve(M[ten] || ae) };
          list.push(record);
          setTimeout(() => {
            list = list.filter((item) => item !== record);
            resolve(M[ten] || ae);
          }, VALUE_30000);
        });
  },
};
export { RecoverView, getTextContent2, wt };
