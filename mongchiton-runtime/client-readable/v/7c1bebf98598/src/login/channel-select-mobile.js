import { b as LABELS, d as buildThe, e, f as buildNac, i as buildGoiY } from "./channel-status.js";
import {
  A as getWin,
  C as buildBang,
  F as buildNut,
  S as buildLopLoiBao,
  ea as getArea,
  p as r,
  q as s,
} from "../ui-kit/mobile-window.js";
import "../ui-kit/art-loader.js";
import { u as t } from "./character-creation.js";
import "../character/avatar-head-url.js";
import "../ui-kit/alert-dialog.js";
import "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
function buildKenh(y) {
  let record = {};
  y.bus.emit("channel:m-noi", record);
  if (!record.dat) {
    return;
  }
  y.addStyle("css/m/the-may.css");
  let win = getWin({
      tieuDe: "Chuyển kênh",
      x: 300,
      y: 82,
      w: 680,
      h: 560,
      tieuDeW: 300,
      ten: "mkn-kenh",
    }),
    dauElement = s(r("div", "mkm-dau"), { x: 330, y: 134, w: 620, h: 34 });
  win.el.append(dauElement);
  buildBang({ x: 322, y: 176, w: 636, h: 318, vao: win.el });
  let item = null,
    nut = buildNut({
      chu: "Chuyển kênh",
      kieu: "vang",
      x: 500,
      y: 544,
      w: 280,
      h: 65,
      vao: win.el,
      onBam: () => {
        if (item) {
          win.an();
          record.doi(item.id);
        }
      },
    }),
    area = getArea({
      x: 330,
      y: 186,
      w: 625,
      h: 298,
      dongCao: 90,
      khe: 10,
      kieu: "tron",
      ds: [],
      vao: win.el,
      veDong: (I, J, K) =>
        I.forEach((item2, index) => {
          let nhan = [];
          if (item2.here) {
            nhan.push({ chu: "Đang ở", lop: "vua" });
          }
          if (item2.mobile) {
            nhan.push({ chu: "Điện thoại", lop: "dt" });
          }
          let Q = Math.min(4, Math.max(1, item2.status | 0)),
            cell = buildThe({
              x: index * 304,
              y: 0,
              w: 292,
              h: 90,
              ten: item2.name,
              lop: LABELS[Q],
              tt: (t[Q] || t[1]).text,
              nhan: nhan,
              tat: !item2.enabled,
              chon: !!item && item.id === item2.id,
            });
          cell.classList.add("mkn-the");
          e(cell, buildNac(Q));
          cell.addEventListener("click", () => {
            if (!item2.enabled) {
              buildLopLoiBao(
                item2.here ? "Bạn đang ở kênh này" : "Kênh đã đầy, mời chọn kênh khác",
              );
              return;
            }
            item = item2;
            for (let T of win.el.querySelectorAll(".mkn-the")) {
              T.classList.toggle("is-chon", T === cell);
            }
            nut.datChu("Chuyển sang " + item2.name);
            nut.datTat(false);
          });
          K.append(cell);
        }),
    });
  win.el.append(
    buildGoiY({ x: 330, y: 504 }, "Đổi kênh giữ nguyên bản đồ, vị trí. Kênh ", " vắng người."),
  );
  record.dat((I) => {
    if (!I) {
      win.an();
      return;
    }
    dauElement.textContent = I.tenMay || "";
    if (I.dangO) {
      let K = r("small", "", I.tenMay ? "· đang ở " : "đang ở ");
      K.append(r("b", "", I.dangO));
      dauElement.append(K);
    }
    item = null;
    nut.datChu("Chuyển kênh");
    nut.datTat(true);
    let items = [];
    for (let N = 0; N < I.items.length; N += 2) {
      items.push(I.items.slice(N, N + 2));
    }
    area.datDs(items);
    win.hien();
  });
  y.bus.on("self:channel", () => win.an());
  y.bus.on("self:info", () => win.an());
}
export { buildKenh as dung };
