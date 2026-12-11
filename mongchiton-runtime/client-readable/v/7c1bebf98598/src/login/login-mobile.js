import { b as LABELS2, d as buildThe, e, f as buildNac, i as buildGoiY } from "./channel-status.js";
import {
  A as getWin,
  C as buildBang,
  F as buildNut,
  ea as getArea,
  p as o,
  q,
} from "../ui-kit/mobile-window.js";
import { b as r } from "./login-scene-3d.js";
import "../core/session-guard.js";
import { b as s, d as t } from "./character-select.js";
import "../ui-kit/rich-text.js";
import "../ui-kit/art-loader.js";
import "./launcher-download.js";
import "./portal-login-panel.js";
import "../ui-kit/scrollbar.js";
import "../ui-kit/login-buttons.js";
import { N as v, u } from "./character-creation.js";
import "../character/avatar-head-url.js";
import "../ui-kit/touch-mode.js";
import "../ui-kit/alert-dialog.js";
import "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/saved-login.js";
import "../core/api-client.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import { A as getHref } from "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
var LABELS = ["Kênh ", " vắng người: vào nhanh, ít giật. Kênh xếp càng về cuối càng đông."];
function buildAlerts(x, nen) {
  let ancestor = x.closest(".lg-screen") || x;
  ancestor.insertBefore(
    nen,
    [...ancestor.children].find((item) => item.classList.contains("lg-alerts")) || null,
  );
}
var DnNenView = class {
  constructor(x, z, F, J = {}) {
    let Q = J.phoneOK !== false,
      onBlocked = typeof J.onBlocked == "function" ? J.onBlocked : () => {};
    this.nen = o("div", "mk-dn-nen");
    buildAlerts(x, this.nen);
    this.screen = x.closest(".lg-screen");
    this.screen?.classList.add("mk-dn-co-kenh");
    this.w = getWin({
      tieuDe: "Mời chọn kênh",
      x: 230,
      y: 78,
      w: 820,
      h: 560,
      tieuDeW: 327,
      onDong: () => this.back && this.back(),
    });
    this.w.el.style.zIndex = "0";
    this.w.el.classList.remove("hidden");
    this.w.nutDong.hidden = true;
    buildAlerts(x, this.w.el);
    this.node = this.w.el;
    let dnTuoiElement = q(o("img", "mk-dn-tuoi"), { x: 20, y: 16, w: 230, h: 55 });
    dnTuoiElement.src = v.age.set[0][0];
    dnTuoiElement.alt = v.age.alt;
    this.w.el.append(dnTuoiElement);
    if (J.tenMay) {
      let dauElement = q(o("div", "mkm-dau", J.tenMay), { x: 264, y: 130, w: 600, h: 34 });
      if (J.taiKhoan) {
        dauElement.append(o("small", "", "·\x20" + J.taiKhoan));
      }
      this.w.el.append(dauElement);
    }
    this.lien = o("button", "mkm-lien hidden", "Đổi máy chủ");
    this.lien.type = "button";
    q(this.lien, { x: 880, y: 130, w: 136, h: 34 });
    this.lien.addEventListener("click", () => this.back && this.back());
    this.w.el.append(this.lien);
    buildBang({ x: 254, y: 174, w: 772, h: 320, vao: this.w.el });
    this.cells = [];
    this.selected = null;
    let list = [];
    for (let a3 = 0; a3 < z.length; a3 += 2) {
      list.push(z.slice(a3, a3 + 2));
    }
    let vuaChoi = J.vuaChoi > 0 ? J.vuaChoi : -1,
      a0 = (row) => (row.channel !== undefined ? row.channel : row.id);
    this.list = getArea({
      x: 266,
      y: 186,
      w: 755,
      h: 296,
      dongCao: 90,
      khe: 10,
      kieu: "tron",
      ds: list,
      vao: this.w.el,
      veDong: (a4, a5, a6) => {
        a4.forEach((row, index) => {
          let full = s(row),
            aa = u[row.status] || u[1],
            blocked = t(row, Q),
            laVua = a0(row) === vuaChoi,
            nhan = [];
          if (laVua) {
            nhan.push({ chu: "Vừa chơi", lop: "vua" });
          }
          if (row.mobile) {
            nhan.push({ chu: "Điện thoại", lop: "dt" });
          }
          let ae = full ? 4 : Math.min(4, Math.max(1, row.status | 0)),
            cell = buildThe({
              x: index * 370,
              y: 0,
              w: 356,
              h: 90,
              ten: row.name,
              lop: LABELS2[ae],
              tt: full ? u[4].text : aa.text,
              nhan: nhan,
              tat: full || blocked,
            });
          cell.classList.add("mk-kenh");
          if (blocked) {
            cell.classList.add("is-chi-dt");
          }
          e(cell, buildNac(ae));
          let record = { row: row, cell: cell, full: full, blocked: blocked, laVua: laVua };
          cell.addEventListener("click", () => {
            if (blocked) {
              onBlocked(row);
            } else {
              if (!full) {
                this.select(record);
                F(row);
              }
            }
          });
          this.cells.push(record);
          a6.append(cell);
        });
      },
    });
    let a1 = (cell) => !cell.full && !cell.blocked;
    if (this.cells.length > 0) {
      this.select(
        this.cells.find((cell) => cell.laVua && a1(cell)) ||
          this.cells.find(a1) ||
          this.cells.find((cell) => !cell.blocked) ||
          this.cells[0],
      );
    }
    this.w.el.append(buildGoiY({ x: 264, y: 504 }, LABELS[0], LABELS[1]));
    this.ok = buildNut({
      chu: "Xuất Chiến Giang Hồ",
      kieu: "vang",
      x: 490,
      y: 548,
      w: 300,
      h: 65,
      vao: this.w.el,
      onBam: () => {
        if (this.selected && this.selected.blocked) {
          onBlocked(this.selected.row);
        } else {
          if (this.selected && !this.selected.full) {
            F(this.selected.row);
          }
        }
      },
    });
  }
  select(selected) {
    if (this.selected) {
      this.selected.cell.classList.remove("is-chon");
    }
    this.selected = selected;
    selected.cell.classList.add("is-chon");
  }
  setBack(back) {
    this.back = back;
    this.lien.classList.remove("hidden");
  }
  destroy() {
    this.screen?.classList.remove("mk-dn-co-kenh");
    this.nen.remove();
    this.w.huy();
  }
};
function G(cssMThanhTuuCss) {
  return new Promise((resolve) => {
    let link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = getHref(cssMThanhTuuCss);
    link.onload = link.onerror = () => resolve();
    document.head.appendChild(link);
  });
}
async function Z() {
  await Promise.all([G("css/m/dang-nhap.css"), G("css/m/the-may.css")]);
  r("ChannelPanel", DnNenView);
}
export { LABELS as GOI_Y_KENH, DnNenView as MChannelPanel, Z as dung };
