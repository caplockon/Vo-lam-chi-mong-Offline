import {
  A as getWin,
  C as buildBang,
  D as getXem,
  F as buildNut,
  ba as getHead,
  p,
  q,
} from "../ui-kit/mobile-window.js";
import { a as r, b as s, c as getTextContent } from "../items/choice-box.js";
import "../settings/canvas-window.js";
import "../ui-kit/drawer-controls.js";
import { e as src } from "../rewards/welfare-art.js";
import "../ui-kit/text-format.js";
import { d as z } from "../ui-kit/item-tooltip-bindings.js";
import "../ui-kit/art-button.js";
import "../ui-kit/ui-scale.js";
import "../ui-kit/title-tooltip.js";
import "../ui-kit/tooltip-placement.js";
import "../ui-kit/art-loader.js";
import "../ui-kit/alert-dialog.js";
import "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
var w = 760,
  h = 520,
  w2 = 162,
  h2 = 216,
  VALUE_14 = 14,
  HintView = class {
    constructor(env) {
      this.env = env;
      this.cur = null;
      this.picked = -1;
      let win = getWin({
        tieuDe: "Hòm tự chọn",
        w: w,
        h: h,
        tieuDeW: 385,
        ten: "mhtc",
        hoaVan: false,
      });
      this.w = win;
      this.win = {
        get visible() {
          return win.mo;
        },
        open: () => win.hien(),
        close: () => win.dong(),
      };
      let x = win.x,
        y = win.y;
      this.x0 = x;
      this.y0 = y;
      this.hint = q(p("div", "mhtc-hint"), { x: x + 30, y: y + 66, w: w - 60, h: 28 });
      buildBang({ x: x + 30, y: y + 96, w: w - 60, h: 224, vao: win.el });
      this.row = q(p("div", "mhtc-row"), { x: 0, y: 0 });
      getXem({ x: x + 30, y: y + 326, w: w - 60, h: 100, kieu: "toi", vao: win.el });
      this.ten = q(p("div", "mhtc-ten"), { x: x + 50, y: y + 332, w: w - 100, h: 30 });
      this.moTa = q(p("div", "mhtc-mo-ta"), { x: x + 50, y: y + 362, w: w - 100, h: 60 });
      this.con = q(p("div", "mhtc-con"), { x: x + 40, y: y + 452, w: 260, h: 40 });
      this.btn = buildNut({
        chu: "Nhận",
        kieu: "vang",
        x: x + Math.round((w - 200) / 2),
        y: y + 440,
        vao: win.el,
        onBam: () => this.take(),
      });
      win.el.append(this.hint, this.row, this.ten, this.moTa, this.con);
      let G = env.items();
      if (G && G.onChange) {
        G.onChange((J) => {
          if (win.mo && this.cur && (J === "bag" || J === "desc" || J === "defs")) {
            this.ve();
          }
        });
      }
    }
    get visible() {
      return this.w.mo;
    }
    def(A) {
      let B = this.env.items();
      return B && B.def ? B.def(A) : null;
    }
    ve() {
      let A = this.env.items(),
        store = A && A.store,
        item = this.picked >= 0 ? this.cur.items[this.picked] : null;
      this.the.forEach((item, index) => item.classList.toggle("is-chon", index === this.picked));
      this.ten.textContent = item
        ? s(this.def(item.id), item.id) + (item.count > 1 ? "\x20x" + item.count : "")
        : "Chưa chọn món nào";
      this.ten.classList.toggle("is-trong", !item);
      this.moTa.textContent = item
        ? getTextContent(store && store.desc ? store.desc(item.id) : "", 130)
        : "Chạm vào một thẻ để chọn; giữ ngón trên ô để xem chú giải.";
      let F = store && store.countOf ? store.countOf(this.cur.box) : 0;
      this.con.textContent = "Còn " + F + " hòm";
      this.btn.datTat(!item);
    }
    show(cur) {
      this.cur = cur;
      this.picked = -1;
      let B = this.def(cur.box);
      this.w.tieuDe(B ? s(B, cur.box) : "Hòm tự chọn");
      let itemCount = cur.items.length;
      this.hint.textContent =
        "Chọn 1 trong " + itemCount + " món dưới đây rồi bấm Nhận (mỗi hòm nhận 1 món)";
      this.row.replaceChildren();
      let F = this.env.items(),
        G = this.x0 + Math.round((w - itemCount * w2 - (itemCount - 1) * VALUE_14) / 2),
        y = this.y0 + 100;
      this.the = cur.items.map((item, index) => {
        let M = this.def(item.id);
        if (F && F.store && F.store.desc) {
          F.store.desc(item.id);
        }
        let x = G + index * (w2 + VALUE_14),
          vao = q(p("div", "mhtc-the"), { x: x, y: y, w: w2, h: h2 });
        vao.dataset.vlTap = "1";
        vao.addEventListener("click", () => {
          this.picked = index;
          this.ve();
        });
        let head = getHead({
          x: 51,
          y: 83,
          hinh: M && M.icon > 0 ? "" + src + M.icon + ".jpg" : "",
          so: item.count > 1 ? item.count : "",
          khoa: item.bind,
          nhan: s(M, item.id),
          vao: vao,
        });
        z(head.el, () => ({ id: item.id, count: item.count, bind: item.bind }));
        vao.append(
          q(p("div", "mhtc-the-ten", s(M, item.id)), { x: 24, y: 166, w: w2 - 48, h: 32 }),
        );
        this.row.append(vao);
        return vao;
      });
      this.w.hien();
      this.ve();
    }
    take() {
      if (this.cur && this.picked >= 0) {
        this.env.take(this.cur.box, this.cur.slot, this.picked);
        this.w.dong();
      }
    }
  };
function W(A) {
  A.addStyle("css/m/hom-tu-chon.css");
  r.tao = (env) => new HintView(env);
}
export { W as dung };
