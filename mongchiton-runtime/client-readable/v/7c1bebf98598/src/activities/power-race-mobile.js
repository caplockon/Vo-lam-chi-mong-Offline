import {
  A as getWin,
  p as e,
  q as g,
  r as buildChu,
  t as buildAn,
  u as getBuff,
} from "../ui-kit/mobile-window.js";
import {
  b as LABELS2,
  c as n,
  d as textContent,
  e as getTextContent,
  f as getTextContent2,
} from "./power-race.js";
import "../items/bag-window.js";
import "../ui-kit/item-icon.js";
import "../ui-kit/title-tooltip.js";
import "../ui-kit/tooltip-placement.js";
import "../ui-kit/art-loader.js";
import "../ui-kit/alert-dialog.js";
import { j as r } from "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
var LABELS = {
    1: "排名                      玩家名称                                 战斗力值",
    2: "排名                      玩家名称                                 等级",
    3: "排名                      玩家名称                                 成就",
    4: "排名                      玩家名称                                 境界",
  },
  P = (board) =>
    (LABELS2[LABELS[board]] || "")
      .split(/\s{2,}/)
      .map((item) => item.trim())
      .filter(Boolean);
function getPage(s, textContent, v, x, y, w, h) {
  let G = g(e("div", "mxh-t " + (v || ""), textContent), { x: x, y: y, w: w, h: h });
  s.append(G);
  return G;
}
function buildNut(s, t, v, x, y, w, h, G) {
  let J = buildAn(getBuff(e("button", "mxh-nut mxh-i-" + t, v), w, h));
  J.type = "button";
  g(J, { x: x, y: y, w: w, h: h });
  J.addEventListener("click", () => G());
  s.append(J);
  return J;
}
function buildDuaTop(s) {
  let { bus, socket } = s;
  s.addStyle("css/m/xep-hang.css");
  let win = null,
    id = 1,
    page = 1,
    pages = 1,
    record = {},
    K = (id, pages) => socket.send(2700, (writer) => writer.u8(id).u16(Math.max(1, pages | 0)));
  function buildDuaTop() {
    win = getWin({
      tieuDe: LABELS2["排行榜"],
      x: 292,
      y: 34,
      w: 677,
      h: 674,
      tieuDeW: 385,
      ten: "mxh-dua-top",
    });
    let Q = win.el;
    Q.append(g(e("div", "mxh-i mxh-i-dt-nen"), { x: 312, y: 115, w: 637, h: 573 }));
    record.tabs = n.map(([id, second], index) => {
      let buff = getBuff(e("button", "mxh-nut mxh-dt-the"), 158.5, 50, { x: 1 });
      buff.type = "button";
      g(buff, { x: 312 + 159.5 * index, y: 67, w: 158.5, h: 50 });
      buff.append(buildChu(second, "the"));
      buff.addEventListener("click", () => K(id, 1));
      Q.append(buff);
      return { id: id, b: buff };
    });
    record.head = [
      [333, 80],
      [423, 317],
      [740, 200],
    ].map(([x, w]) => getPage(Q, "", "mxh-ngoc mxh-giua", x, 129.5, w, 27));
    record.rows = [];
    for (let index = 0; index < 10; index++) {
      let node = g(e("div", "mxh-dt-dong hidden"), { x: 323, y: 163 + 41 * index, w: 617, h: 36 }),
        cells = [
          [0, 100, "mxh-so"],
          [100, 317, ""],
          [417, 200, "mxh-so"],
        ].map(([x, w, third]) => {
          let Y = g(e("span", "mxh-o " + third), { x: x, y: 0, w: w, h: 36 });
          node.append(Y);
          return Y;
        });
      Q.append(node);
      record.rows.push({ node: node, cells: cells });
    }
    record.mine = g(e("div", "mxh-t mxh-giua"), { x: 323, y: 587, w: 320, h: 27 });
    Q.append(record.mine);
    getPage(Q, textContent, "mxh-mo-ta mxh-xanh", 650, 578, 280, 44);
    record.days = g(e("div", "mxh-t mxh-xanh mxh-nho mxh-giua"), { x: 312, y: 644, w: 195, h: 27 });
    Q.append(record.days);
    record.first = buildNut(Q, "dt-vuong", LABELS2["首页"], 513, 639, 45, 39, () => K(id, 1));
    record.prev = buildNut(Q, "dt-lui", "", 568, 641, 17.5, 35, () => K(id, page - 1));
    Q.append(g(e("div", "mxh-trang-o"), { x: 599.5, y: 643.5, w: 80, h: 30 }));
    record.page = getPage(Q, "1/1", "mxh-so mxh-vang mxh-giua", 599.5, 647.5, 80, 22);
    record.next = buildNut(Q, "dt-toi", "", 695.5, 641, 17.5, 35, () => K(id, page + 1));
    record.last = buildNut(Q, "dt-vuong", LABELS2["尾页"], 724, 639, 45, 39, () => K(id, pages));
    buildChon({
      board: 1,
      state: 0,
      days: 0,
      start: 0,
      end: 0,
      page: 1,
      pages: 1,
      rows: [],
      self: 0,
    });
  }
  function buildChon(payload) {
    id = payload.board;
    page = Math.max(1, payload.page);
    pages = Math.max(1, payload.pages);
    for (let tab of record.tabs) {
      let T = tab.id === payload.board;
      tab.b.classList.toggle("is-chon", T);
      let element = tab.b.querySelector(".mk-chu");
      if (element) {
        element.className = "mk-chu mk-chu--the" + (T ? "-chon" : "");
      }
    }
    P(payload.board).forEach((textContent, index) => {
      if (record.head[index]) {
        record.head[index].textContent = textContent;
      }
    });
    record.page.textContent = page + "/" + pages;
    record.mine.textContent = "";
    record.mine.append(
      e("span", "mxh-ngoc", LABELS2["当前排名："] + "\x20"),
      e("span", "mxh-so mxh-vang", payload.self > 0 ? String(payload.self) : LABELS2["未上榜"]),
    );
    record.days.textContent = "";
    record.days.append(
      LABELS2["开服天数："] + "\x20",
      e("span", "mxh-so", String(payload.days)),
      "\x20" + LABELS2["天"],
    );
    record.first.disabled = record.prev.disabled = page <= 1;
    record.next.disabled = record.last.disabled = page >= pages;
    record.rows.forEach((row, index) => {
      let row2 = payload.rows[index];
      row.node.classList.toggle("hidden", !row2);
      if (row2) {
        row.node.classList.toggle("is-top1", row2.rank === 1);
        row.node.classList.toggle("is-top3", row2.rank === 2 || row2.rank === 3);
        row.cells[0].textContent = String(row2.rank);
        row.cells[1].textContent = getTextContent(row2.name);
        row.cells[2].textContent = getTextContent2(row2.value);
      }
    });
  }
  bus.on("hud:button", (payload) => {
    if (!(!payload || payload.name !== "yn-rank" || payload.handled)) {
      payload.handled = true;
      if (!win) {
        buildDuaTop();
      }
      if (win.mo && r(win.el)) {
        win.hien();
      } else {
        if (win.mo) {
          win.an();
        } else {
          win.hien();
          K(1, 1);
        }
      }
    }
  });
  bus.on("duatop:page", (payload) => {
    if (win && win.mo) {
      buildChon(payload);
    }
  });
  bus.on("self:info", () => win && win.an());
}
export { buildDuaTop as dung };
