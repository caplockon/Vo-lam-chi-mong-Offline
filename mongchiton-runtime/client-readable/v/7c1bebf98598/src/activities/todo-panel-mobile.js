import {
  a as CSS_M_THANH_TUU_CSS,
  b as buildI,
  c as buildT,
  d as g,
} from "../character/achievements-mobile-kit.js";
import { c as getCuon } from "./activity-mobile-kit.js";
import {
  A as getWin,
  B as getThe,
  C as buildBang,
  p as m,
  q as n,
} from "../ui-kit/mobile-window.js";
import { c as LABELS, d as p, e as s } from "./todo-panel.js";
import "./double-exp-hours.js";
import "../character/achievement-art.js";
import "../rewards/daily-window-frame.js";
import "../core/feature-registry.js";
import { a as Retry } from "../character/achievement-requests.js";
import { j as PACKET } from "../ui-kit/activity-item-slot.js";
import "./activity-readers.js";
import "./activity-packets.js";
import "../rewards/welfare-art.js";
import "../ui-kit/item-tooltip-bindings.js";
import "../ui-kit/art-button.js";
import "../ui-kit/ui-scale.js";
import "../ui-kit/title-tooltip.js";
import "../hud/hud-frame.js";
import "../core/data-fetch.js";
import "../core/hotkeys-and-open-events.js";
import "../core/core-packets.js";
import "../ui-kit/tooltip-placement.js";
import { q as x } from "../ui-kit/art-loader.js";
import "../login/character-creation.js";
import "../character/avatar-head-url.js";
import "../ui-kit/touch-mode.js";
import "../ui-kit/alert-dialog.js";
import "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
var O = (title) =>
    String(title || "")
      .trim()
      .replace(/[:：]\s*$/, "")
      .trim(),
  K = (y) =>
    String(LABELS[y] || "")
      .split(/<br\s*\/?>/i)
      .map(O)
      .filter((item) => item !== ""),
  dt = (() => {
    let y = K("todoPanel#今日收益"),
      z = K("todoPanel#今日收益2"),
      A = K("todoPanel#今日收益5");
    return [
      [
        ["exp", y[0]],
        ["chanKhi", z[0]],
        ["tasks", A[0]],
      ],
      [
        ["monsters", y[1]],
        ["boss", z[1]],
        ["pve", y[2]],
      ],
    ];
  })(),
  b = [
    { key: "todo", chu: LABELS["每日收益"] },
    { key: "notice", chu: LABELS["全服公告"], tieuDe: LABELS["AfficheCanvas#0"] },
    { key: "news", chu: LABELS["个人信息"], tieuDe: LABELS["IndividualNewsCanvas#0"] },
  ],
  NUMBERS = [170, 142, 120, 178, 100],
  st = [
    { chu: LABELS["个人成就"], su: "achieve:open" },
    { chu: LABELS["个人称号"], su: "title:open" },
  ],
  ht = { x: 250, y: 122, w: 753, h: 567, thanh: { x: 763, y: 1, w: 22, h: 557 } },
  VALUE_46 = 46;
function buildThe5(y) {
  let { socket, bus } = y;
  y.addStyle(CSS_M_THANH_TUU_CSS);
  let I = (affiche) => socket.send(affiche),
    retry = new Retry(() => performance.now()),
    win = null,
    the = null,
    a1 = 0,
    flag = false,
    a3 = -1,
    timer = 0,
    benefit = null,
    groups = [],
    cuons = [],
    muc = null,
    record = {};
  function buildThe5() {
    win = getWin({
      tieuDe: LABELS["信息查询"],
      x: 220,
      y: 32,
      w: 840,
      h: 678,
      tieuDeW: 385,
      ten: "mtt mtt-xem-tin",
      onDong: onDong,
    });
    let vao = win.el;
    buildBang({ x: 240, y: 112, w: 800, h: 577, vao: vao });
    the = getThe({
      ds: [...b, ...st].map((item) => item.chu),
      x: 240,
      y: 64,
      vao: vao,
      onChon: (ak) => {
        if (ak < b.length) {
          af(ak);
          return;
        }
        the.datChon(a1);
        bus.emit(st[ak - b.length].su);
      },
    });
    let x = 240;
    the.nodes.forEach((node, index) => {
      node.classList.add("mtt-the5");
      n(node, { x: x, w: NUMBERS[index] });
      node.style.setProperty("--mk-w", NUMBERS[index] + "px");
      node.style.setProperty("--mk-khe-x", "0px");
      x += NUMBERS[index];
    });
    b.forEach((item, index) => {
      let cuon = getCuon({ ...ht, vao: vao });
      cuon.el.classList.add("mtt-pane-cuon");
      cuons.push(cuon);
      if (index > 0) {
        buildI(cuon.noi, "muc-mo", 0, 0, 753, 35);
        buildT(cuon.noi, item.tieuDe, "mtt-chu-nut mtt-giua", 0, 1, 753, 33);
        record[item.key] = n(m("div", "mtt-pane"), { x: 0, y: 45 });
        cuon.noi.append(record[item.key]);
      }
    });
    muc = buildMuc(cuons[0].noi);
  }
  function buildMuc(noi) {
    let noi2 = n(m("div", "mtt-muc"), { x: 0, y: 0, w: 753, h: 35 });
    noi2.dataset.vlTap = "1";
    let nen1 = buildI(noi2, "muc-mo", 0, 0, 753, 35),
      mui = buildI(noi2, "mui-ten", 14.6, 12, 21.5, 10.8),
      chu1 = buildT(noi2, O(LABELS["变强推荐"]), "mtt-chu-nut mtt-giua", 0, 1, 753, 33);
    noi2.addEventListener("click", () => {
      flag = !flag;
      buildI2();
    });
    noi.append(noi2);
    let than1 = g(noi, "mtt-sub mtt-truot", 0, 34, 753, 229),
      dongDo = buildT(noi, "", "mtt-cam mtt-xuong mtt-truot", 10, 44, 733),
      doanXanh = buildT(noi, "", "mtt-mota mtt-truot", 10, 81, 733),
      noi3 = n(m("div", "mtt-pane mtt-truot"), { x: 0, y: 0 });
    noi.append(noi3);
    let than2 = g(noi3, "mtt-sub", 0, 38, 753, 256);
    buildI(noi3, "muc-mo", 0, 0, 753, 35);
    buildI(noi3, "mui-ten", 14.6, 14, 21.5, 10.8).style.transform = "rotate(180deg)";
    buildT(noi3, O(LABELS["全天收益"]), "mtt-chu-nut mtt-giua", 0, 1, 753, 33);
    let record = {};
    dt.forEach((item, index) =>
      item.forEach(([first, second], index2) => {
        let x = 10 + 244 * index2,
          y = 54 + 45 * index;
        g(
          noi3,
          "mtt-o-thong-ke" + ((index + index2) % 2 ? " is-2" : ""),
          x,
          y,
          index2 === 2 ? 245 : 244,
          45,
        );
        buildT(noi3, second || "", "mtt-ngoc mtt-cat", x + 10, y + 9, 142, 27);
        record[first] = buildT(noi3, "0", "mtt-so mtt-giua", x + 157, y + 11.5, 77, 22);
      }),
    );
    let viec = n(m("div", "mtt-pane"), { x: 0, y: 145 });
    noi3.append(viec);
    return {
      mui: mui,
      nen1: nen1,
      chu1: chu1,
      than1: than1,
      dongDo: dongDo,
      doanXanh: doanXanh,
      k2: noi3,
      than2: than2,
      so: record,
      viec: viec,
    };
  }
  function buildI2() {
    if (!muc) {
      return;
    }
    let ai = muc;
    ai.nen1.className = "mtt-i mtt-i-" + (flag ? "muc-dong" : "muc-mo");
    ai.mui.style.transform = flag ? "rotate(270deg)" : "rotate(180deg)";
    ai.chu1.className = "mtt-t " + (flag ? "mtt-chu-nut-toi" : "mtt-chu-nut") + " mtt-giua";
    for (let al of [ai.dongDo, ai.doanXanh]) {
      al.style.opacity = flag ? "0" : "1";
    }
    let [textContent, textContent2] = benefit ? p(benefit.advice, Math.max(0, a3)) : ["", ""];
    ai.dongDo.textContent = textContent;
    ai.doanXanh.textContent = textContent2;
    if (flag) {
      n(ai.than1, { x: 0, y: 34, w: 753, h: 0 });
      ai.k2.style.top = "45px";
    } else {
      let am = textContent ? (ai.dongDo.offsetHeight || 27) + 10 : 0;
      n(ai.doanXanh, { x: 10, y: 44 + am });
      let h = Math.max(229, 10 + am + (ai.doanXanh.offsetHeight || 0) + 10);
      n(ai.than1, { x: 0, y: 34, w: 753, h: h });
      ai.k2.style.top = 34 + h + 10 + "px";
    }
    for (let [key, entry] of Object.entries(ai.so)) {
      entry.textContent = String(Math.round((benefit && benefit[key]) || 0));
    }
    buildOThongKe();
  }
  function buildOThongKe() {
    let viec = muc.viec;
    viec.textContent = "";
    let groups2 = groups.filter((group) => !group.wide),
      group = groups.find((group) => group.wide),
      y = 0,
      max = 0;
    groups2.slice(0, 2).forEach((group, index) => {
      let x = index === 0 ? 10 : 381.5,
        h = Math.max(101, 10 + group.rows.length * 32);
      max = Math.max(max, h);
      let vao = g(viec, "mtt-o-thong-ke", x, 0, index === 0 ? 362 : 361.5, h);
      buildT(vao, O(group.title), "mtt-ngoc mtt-cat", 10, 5, 132, 27);
      group.rows.forEach((row, index2) => {
        let phaiElement = buildT(
          vao,
          row.text,
          "mtt-phai mtt-cat",
          120,
          5 + index2 * 32,
          index === 0 ? 232 : 231.5,
          27,
        );
        if (row.run) {
          phaiElement.style.pointerEvents = "auto";
          phaiElement.style.cursor = "pointer";
          phaiElement.dataset.vlTap = "1";
          phaiElement.classList.add("mtt-cam");
          phaiElement.addEventListener("click", row.run);
        }
      });
    });
    y = max > 0 ? max + 10 : 0;
    if (group && group.rows.length > 0) {
      let tieuMucElement = n(m("div", "mtt-tieu-muc"), { x: 10, y: y, w: 733, h: 27 });
      tieuMucElement.append(m("div", "mtt-tieu-muc-chu", O(group.title)));
      viec.append(tieuMucElement);
      y += 37;
      let aq = Math.ceil(group.rows.length / 2);
      [0, 1].forEach((item) => {
        let x = item === 0 ? 10 : 381,
          vao = g(viec, "mtt-boss-dau", x, y, 362, 36);
        vao.append(m("div", "mtt-boss-dau-o"));
        buildT(vao, "Tên BOSS", "mtt-ngoc mtt-giua", 10, 4.5, 192, 27);
        buildT(vao, "Thời gian xuất hiện", "mtt-ngoc mtt-giua", 223.5, 4.5, 127, 27);
        group.rows.slice(item * aq, (item + 1) * aq).forEach((row, index) => {
          let vao = g(viec, "mtt-o-boss", x, y + 40 + index * VALUE_46, 362, 42);
          vao.append(m("div", "mtt-o-boss-ten"));
          let [first, second] = row.cot || [row.text, ""];
          buildT(vao, first, "mtt-giua mtt-cat", 0, 3.5, 212, 27);
          buildT(vao, second, "mtt-so mtt-giua", 212, 6, 150, 22);
        });
      });
      y += 40 + aq * VALUE_46;
    }
    let an = 145 + y + 6;
    n(muc.than2, { x: 0, y: 38, w: 753, h: Math.max(256, an - 38) });
    let float = parseFloat(muc.k2.style.top) || 0;
    cuons[0].noi.style.height = float + Math.max(294, an) + "px";
    if (win && win.mo && a1 === 0) {
      cuons[0].capNhat(true);
    }
  }
  function buildT2(kind) {
    let vao = record[kind],
      news = s.news;
    if (!vao || !news) {
      return;
    }
    vao.textContent = "";
    let y = 0;
    for (let line of news.lines(kind)) {
      let span = n(m("div", "mtt-t mtt-mota"), { x: 0, y: y, w: 753 });
      span.style.pointerEvents = "auto";
      x(span, line);
      vao.append(span);
      y += Math.max(25, span.offsetHeight || 25) + 5;
      g(vao, "mtt-ke", 0, y - 0.5, 753, 1);
      y += 5;
    }
    let index = b.findIndex((item) => item.key === kind);
    cuons[index].noi.style.height = 45 + y + "px";
    cuons[index].capNhat();
    cuons[index].vs.setOffset(cuons[index].vs.range);
  }
  function af(ai) {
    a1 = ai;
    the.datChon(ai);
    cuons.forEach((cuon, index) => cuon.el.classList.toggle("hidden", index !== ai));
    let key = b[ai].key;
    if (key === "todo") {
      buildI2();
    } else {
      buildT2(key);
      if (key === "notice") {
        retry.ask();
        I(PACKET.Affiche);
      }
    }
  }
  function onDong() {
    clearInterval(timer);
    timer = 0;
  }
  function emitDailyBenefitOpen() {
    if (!win) {
      buildThe5();
    }
    let ai = win.mo;
    win.hien();
    if (!ai) {
      a3++;
      I(PACKET.BenefitInfo);
      bus.emit("daily:benefit-open");
      af(0);
      clearInterval(timer);
      timer = setInterval(() => {
        if (retry.due() && win.mo && b[a1].key === "notice") {
          I(PACKET.Affiche);
        }
      }, 1000);
    }
  }
  bus.on("daily:open", (payload) => {
    if (payload && payload.panel === "benefit") {
      emitDailyBenefitOpen();
    }
  });
  bus.on("daily:data", (payload) => {
    if (payload && payload.what === "benefit" && payload.store) {
      benefit = payload.store.benefit;
      if (win && win.mo && a1 === 0) {
        buildI2();
      }
    }
  });
  bus.on("daily:todo", (payload) => {
    groups = payload && Array.isArray(payload.groups) ? payload.groups : [];
    if (win && muc) {
      buildOThongKe();
    }
  });
  bus.on("daily:news", (payload) => {
    if (payload) {
      if (payload.affiche) {
        retry.answered();
      }
      if (win && win.mo && b[a1].key === payload.kind) {
        buildT2(payload.kind);
      }
    }
  });
}
export { buildThe5 as dung };
