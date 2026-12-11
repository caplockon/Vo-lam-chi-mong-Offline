import { a as buildI, b as buildT, c as getCuon } from "../activity-mobile-kit.js";
import {
  F as buildNut,
  p as n,
  q as o,
  r as buildChu,
  t as buildAn,
  u as getBuff,
} from "../../ui-kit/mobile-window.js";
import {
  a as u,
  b as w,
  c as h,
  d as y,
  e as file,
  g as id,
  h as C,
  i as buildRepeat,
  j as emitLookOpen,
  m as F,
} from "../boss-list.js";
import { a as Retry } from "../../character/achievement-requests.js";
import "../../ui-kit/activity-item-slot.js";
import "../../rendering/canvas-image.js";
import { c as N, e as O } from "../activity-readers.js";
import { a as PACKET2, g as VALUE_12, h as VALUE_22, i as VALUE_3 } from "../activity-packets.js";
import "../../rewards/welfare-art.js";
import "../../ui-kit/item-tooltip-bindings.js";
import "../../ui-kit/art-button.js";
import "../../chat/chat-window-frame.js";
import "../../chat/emotes.js";
import "../../ui-kit/ui-scale.js";
import "../../ui-kit/title-tooltip.js";
import "../../ui-kit/tooltip-placement.js";
import { k as X } from "../../ui-kit/art-loader.js";
import "../../ui-kit/alert-dialog.js";
import "../../ui-kit/window-placement.js";
import { w as buildBox, x as Z } from "../../ui-kit/art-cache.js";
import "../../core/browser-support.js";
import "../../core/event-bus.js";
import "../../core/environment.js";
import "../../core/resource-decryption.js";
import "../../rendering/swf-frame-reader.js";
import "../../core/export-namespace.js";
var U = {
  heads: ["Tên BOSS", "Cấp", "Bản đồ", "Trạng thái", "Người tiêu diệt"],
  level: "Cấp ",
  wait: "(Chưa hiện)",
  shown: "(Đã hiện)",
  state: "Trạng thái hiện tại",
  stateWait: "Đợi xuất hiện",
  next: "Đợt sau:",
  alive: "Đã làm mới",
  hp: "SL còn lại: ",
  skill: "Võ công",
  drop: "Xác suất rơi",
};
var gn = [
  [338, 234],
  [572, 80],
  [652, 200],
  [852, 130],
  [982, 220],
];
var VALUE_10 = 10;
function sendBossInfo(a0) {
  let { pane, now } = a0,
    a3 = null,
    now2 = 0,
    id = 0,
    a6 = 0,
    a7 = false,
    retry = new Retry(now);
  buildI(pane, "nen-boss", 78, 130, 1124, 548);
  let hoaElement = buildI(pane, "boss-hoa", 78, 534, 250, 145);
  U.heads.forEach((head, index) =>
    buildT(pane, head, "mhd-ngoc mhd-giua", gn[index][0], 134.5, gn[index][1], 27),
  );
  let absElement = n("div", "mk-abs");
  pane.append(absElement);
  let chanDungElement = o(n("div", "mhd-chan-dung"), { x: 131, y: 182 }),
    avatar = n("div", "mk-abs");
  chanDungElement.append(avatar);
  pane.append(chanDungElement);
  let buildMui = (au, x, aw) => {
      let ax = buildAn(
        getBuff(o(n("button", "mhd-mui " + au), { x: x, y: 639, w: 17.5, h: 35 }), 17.5, 35),
      );
      ax.type = "button";
      ax.addEventListener("click", aw);
      pane.append(ax);
      return ax;
    },
    mui = buildMui("mhd-mui--trai", 696, () => ak(-1)),
    mui2 = buildMui("mhd-mui--phai", 825.5, () => ak(1));
  buildI(pane, "trang-o", 730.5, 641.5, 80, 30);
  let soElement = buildT(pane, "1/1", "mhd-so mhd-vang mhd-giua", 730.5, 646, 80, 22),
    cuon = getCuon({ x: 88, y: 400, w: 235, h: 268, vao: pane }),
    bossGach = null;
  function aj() {
    return a3 ? Math.max(1, Math.ceil(a3.rows.length / VALUE_10)) : 1;
  }
  function ak(au) {
    let av = a6 + au;
    if (av >= 0 && av < aj()) {
      a6 = av;
      buildBossDong();
    }
  }
  function buildBossDong() {
    let rows = a3 ? a3.rows : [];
    soElement.textContent = a6 + 1 + "/" + aj();
    mui.disabled = a6 <= 0;
    mui2.disabled = a6 + 1 >= aj();
    absElement.textContent = "";
    rows.slice(a6 * VALUE_10, (a6 + 1) * VALUE_10).forEach((row, index) => {
      let y = 170 + 46 * index,
        buff = getBuff(
          o(n("div", "mhd-boss-dong" + (row.id === id ? " is-chon" : "")), {
            x: 338,
            y: y,
            w: 864,
            h: 42,
          }),
          864,
          42,
          { y: 4 },
        );
      buff.dataset.vlTap = "1";
      buff.dataset.id = String(row.id);
      let az = row.percent > 0,
        list = [row.name, U.level + row.level, row.map.trim(), az ? U.shown : U.wait, row.killer],
        list2 = [
          "mhd-vang-hd",
          "mhd-vang-hd",
          "mhd-xanh",
          az ? "mhd-vang-hd" : "mhd-xam",
          row.killerOnline ? "mhd-vang-hd" : "mhd-xam",
        ];
      list.forEach((item, index) => {
        let aE = buildT(
          buff,
          item,
          list2[index] + " mhd-giua mhd-cat",
          gn[index][0] - 338,
          7.5,
          gn[index][1],
          27,
        );
        if (index === 2) {
          let banDoElement = n("span", "mhd-ban-do", aE.textContent);
          aE.textContent = "";
          aE.classList.remove("mhd-cat");
          aE.append(banDoElement);
          banDoElement.dataset.vlTap = "1";
        }
        if (index === 4) {
          aE.classList.add("mhd-boss-nguoi");
          aE.addEventListener("click", (event) =>
            emitLookOpen(a0.ctx, row, event, { x: gn[4][0], y: y, w: gn[4][1], h: 42 }),
          );
        }
      });
      buff.addEventListener("click", (event) => {
        let element = buff.querySelector(".mhd-ban-do"),
          rect = element && element.getBoundingClientRect();
        if (
          rect &&
          event.clientX >= rect.left &&
          event.clientX <= rect.right &&
          event.clientY >= rect.top &&
          event.clientY <= rect.bottom
        ) {
          a0.bus.emit("travel:to", { sceneId: row.sceneId, tx: row.x, ty: row.y });
          return;
        }
        buildChon(row.id);
      });
      absElement.append(buff);
    });
  }
  function buildChon(id2) {
    let row = a3 && a3.rows.find((row) => row.id === id2);
    if (row) {
      id = id2;
      for (let aw of [...absElement.children]) {
        aw.classList.toggle("is-chon", aw.dataset.id === String(id2));
      }
      buildBossTieu(row);
      buildRepeat(avatar, null);
      if (row.model > 0) {
        C(row.model).then((result) => {
          if (id === id2) {
            buildRepeat(avatar, result);
          }
        });
      }
    }
  }
  function buildBossTieu(row) {
    let buildBossTieu = (ay) => n("div", "mhd-boss-tieu", ay),
      buildBossGach = (ay) => n("div", "mhd-boss-gach", ay),
      bossGachs = [buildBossTieu(U.state)];
    if (row.percent === 0) {
      bossGach = buildBossGach("");
      bossGachs.push(buildBossGach(U.stateWait), bossGach);
    } else {
      bossGach = null;
      bossGachs.push(buildBossGach(U.alive), buildBossGach("" + U.hp + row.percent + "%"));
    }
    bossGachs.push(
      buildBossTieu(U.skill),
      buildBossGach("【" + row.skill + "】"),
      buildBossTieu(U.drop),
      buildBossGach(row.des),
    );
    cuon.noi.textContent = "";
    cuon.noi.append(...bossGachs);
    tick();
    cuon.capNhat();
  }
  function nap(au) {
    a3 = au;
    now2 = now();
    retry.answered();
    a7 = false;
    let rows = au.rows;
    hoaElement.classList.toggle("hidden", rows.length > 0);
    let row = rows.find((row) => row.id === id) || rows[0];
    id = row ? row.id : 0;
    let index = row ? rows.indexOf(row) : 0;
    a6 = Math.min(Math.floor(index / VALUE_10), aj() - 1);
    buildBossDong();
    if (row) {
      buildChon(row.id);
    } else {
      cuon.noi.textContent = "";
      cuon.capNhat();
    }
  }
  function aq() {
    return a3 ? Math.max(0, a3.secs - Math.floor((now() - now2) / 1000)) : 0;
  }
  function hien() {
    retry.ask();
    a0.socket.send(PACKET2.BossInfo);
  }
  function tick() {
    if (retry.due()) {
      a0.socket.send(PACKET2.BossInfo);
    }
    if (!a3) {
      return;
    }
    let au = aq();
    if (bossGach) {
      bossGach.textContent = "" + U.next + a3.next + "\x20(" + O(au) + ")";
    }
    if (au === 0 && a3.secs > 0 && !a7) {
      a7 = true;
      hien();
    }
  }
  return { nap: nap, tick: tick, hien: hien };
}
var LABELS = {
  go: "Đến nhận",
  done: "Xong",
  doing: "Đang thực hiện",
  hint: "Chọn Hoạt động để xem thông tin",
  head: "Thông tin hoạt động",
  time: "Thời gian",
  type: "Hoạt động",
  cond: "Điều kiện",
};
var LABELS2 = { 1: "r-exp", 2: "r-dong", 3: "r-chan-khi", 4: "r-chan", 5: "r-trang-bi" };
var NUMBERS = [88, 369, 649];
var NUMBERS2 = [140, 305, 470];
function sendList(a0) {
  let { pane, tab, now } = a0,
    page = 1,
    a5 = 1,
    rows = [],
    now2 = 0,
    index = -1,
    a9 = false,
    page2 = 1,
    retry = new Retry(now),
    absElement = n("div", "mk-abs");
  pane.append(absElement);
  let buildMui = (ay, x, aA) => {
      let aB = buildAn(
        getBuff(o(n("button", "mhd-mui " + ay), { x: x, y: 639, w: 17.5, h: 35 }), 17.5, 35),
      );
      aB.type = "button";
      aB.addEventListener("click", aA);
      pane.append(aB);
      return aB;
    },
    mui = buildMui("mhd-mui--trai", 427, () => ak(-1)),
    mui2 = buildMui("mhd-mui--phai", 554.5, () => ak(1));
  buildI(pane, "trang-o", 459.5, 641.5, 80, 30);
  let soElement = buildT(pane, "1/1", "mhd-so mhd-vang mhd-giua", 459.5, 646, 80, 22);
  buildI(pane, "goi-y", 649, 644, 263, 27);
  buildT(pane, LABELS.hint, "mhd-xanh mhd-giua mhd-nho", 649, 644, 263, 27).style.fontSize = "15px";
  buildI(pane, "thong-tin", 925, 137, 274, 538);
  buildT(pane, LABELS.head, "mhd-vang mhd-giua", 944, 155, 236, 27);
  let vangElement = buildT(pane, "", "mhd-vang mhd-giua mhd-cat", 944, 303, 236, 27),
    ai = [LABELS.time, LABELS.type, LABELS.cond].map((item, index) => {
      buildT(pane, item, "mhd-nhan", 938, 197 + 32 * index, 88, 27);
      return buildT(pane, "", "mhd-gt", 1028, 197 + 32 * index - 2, 168, 32);
    }),
    cuon = getCuon({ x: 938, y: 342, w: 262, h: 332, vao: pane });
  cuon.noi.classList.add("mhd-mota");
  function ak(ay) {
    let page2 = page + ay;
    if (page2 >= 1 && page2 <= a5) {
      sendList(page2);
    }
  }
  function sendList(page) {
    page2 = page;
    retry.ask();
    a0.socket.send(PACKET2.List, (writer) => writer.u8(tab).u16(page));
  }
  function am(page2, az) {
    page = page2;
    a5 = az;
    soElement.textContent = page2 + "/" + az;
    mui.disabled = page2 <= 1;
    mui2.disabled = page2 >= az;
  }
  am(1, 1);
  function ao(row) {
    return !row || row.countdown === 0
      ? 0
      : Math.max(0, Math.abs(row.countdown) - Math.floor((now() - now2) / 1000));
  }
  function ap(row) {
    vangElement.textContent = row ? row.name : "";
    let az = row ? [row.time, row.type, row.cond] : ["", "", ""];
    ai.forEach((item, index) => {
      item.textContent = az[index];
    });
    cuon.noi.textContent = row ? row.text : "";
    cuon.capNhat();
    tick();
  }
  function buildChon(index2) {
    index = index2;
    list.forEach((item, index) => item.classList.toggle("is-chon", index === index2));
    ap(rows[index2] || null);
  }
  let list = [];
  function buildMat(row, az) {
    let matElement = o(n("div", "mhd-mat"), { x: 3, y: 2, w: w, h: h }),
      aB = (className, x, y) => {
        let aF = o(n("div", className), { x: x, y: y });
        matElement.append(aF);
        return aF;
      };
    buildBox(aB("mhd-mat-hinh", 0, 0), y(row.activeId), { id: id, w: w, h: h });
    if (az) {
      let luck = aB("mhd-mat-moi", 0, 0);
      o(luck, { w: w, h: h });
      X(luck, file, id, { mode: "tick" }).then((result) => {
        if (result) {
          o(luck, { x: result.box.x, y: result.box.y, w: result.box.w, h: result.box.h });
        }
      });
    }
    if (row.hot && !N(row)) {
      Z(aB("mhd-mat-hot", 30, 40), u.cardHot[0], u.cardHot[1]);
    }
    if (!row.open) {
      Z(aB("mhd-mat-dong", 0, 0), u.cardClosed[0], u.cardClosed[1]);
    }
    return matElement;
  }
  function buildThe(row, index, aA) {
    let tat = row.counted && row.done === row.max,
      vao = o(n("div", "mhd-the"), {
        x: NUMBERS[index % 3],
        y: NUMBERS2[Math.floor(index / 3)],
        w: 263,
        h: 155,
      });
    buildI(vao, "the", 0, 0, 263, 155).classList.add("mhd-the-khung");
    vao.append(buildMat(row, aA));
    buildI(vao, "the-xong", 0, 0, 263, 155).classList.add("mhd-the-xong");
    buildI(vao, "the-chon", 0, 0, 263, 155).classList.add("mhd-the-chon");
    vao.classList.toggle("is-xong", tat);
    buildI(vao, "ngay", 4, 13, 255, 27);
    buildT(vao, row.name, "mhd-vang-gd mhd-cat", 14, 13, 196, 27);
    if (row.counted) {
      buildT(vao, row.done + "/" + row.max, "mhd-so mhd-trang", 205, 15.5, 54, 22);
    }
    if (row.open) {
      row.awards.forEach((award, index) => {
        if (LABELS2[award]) {
          buildI(vao, LABELS2[award], -9, 118 - 25 * index, 115.5, 27);
        }
      });
    }
    if (N(row)) {
      buildT(vao, "", "mhd-giua", 0, 73, 263, 40).append(buildChu(LABELS.doing, "hd-doing"));
    }
    if (row.open && row.btn) {
      vao.append(
        buildNut({
          chu: tat ? LABELS.done : LABELS.go,
          kieu: "nho-vang",
          x: 159,
          y: 103,
          w: 91,
          h: 40,
          tat: tat,
          onBam: () => emitTravelTo(row),
        }),
      );
    }
    vao.dataset.vlTap = "1";
    vao.addEventListener("click", () => {
      if (row.open) {
        buildChon(index);
      }
    });
    return vao;
  }
  function emitTravelTo(row) {
    let az = F(row);
    if (az) {
      if (az.kind === "npc") {
        a0.bus.emit("travel:to", { sceneId: az.sceneId, tx: az.tx, ty: az.ty, npcId: az.npcId });
      } else {
        a0.bus.emit("activity:panel", { panel: az.panel, handled: false });
      }
      a0.dong();
    }
  }
  function nap(ay) {
    if (!ay || ay.tab !== tab) {
      return;
    }
    rows = ay.rows;
    now2 = now();
    retry.answered();
    a9 = false;
    am(ay.page, Math.max(ay.pages, 1));
    let az = rows.reduce((total, row, aC) => (row.open && row.isNew ? aC : total), -1);
    list = rows.map((row, index) => buildThe(row, index, index === az));
    absElement.textContent = "";
    absElement.append(...list);
    if (rows.length > 0 && rows[0].open) {
      buildChon(0);
    } else {
      index = -1;
      ap(null);
    }
  }
  function tick() {
    if (retry.due()) {
      a0.socket.send(PACKET2.List, (writer) => writer.u8(tab).u16(page2));
    }
    let row = index >= 0 ? rows[index] : null;
    if (row && row.countdown !== 0) {
      ai[0].textContent = row.time + "\x20(" + O(ao(row)) + ")";
    }
    if (!a9 && rows.some((row) => row.countdown !== 0 && ao(row) === 0)) {
      a9 = true;
      sendList(page);
    }
  }
  return { nap: nap, tick: tick, hien: () => sendList(page) };
}
var sn = [
  { key: "daily", chu: "Hoạt động (ngày)", tab: VALUE_12 },
  { key: "instance", chu: "Phó bản", tab: VALUE_22 },
  { key: "pk", chu: "PK nhiệt huyết", tab: VALUE_3 },
  { key: "active", chu: "Năng động" },
  { key: "boss", chu: "Thông tin BOSS" },
  { key: "online", chu: "Phần thưởng đăng nhập và online", dai: true },
];
var ot = {
  nd: {
    today: "Năng động hôm nay",
    check: "Nhận",
    checked: "Đã nhận",
    hint: "Mỗi ngày báo danh, nhận được Tpoint khóa!",
    name: "Tên",
    grade: "Tiến độ",
    once: "Năng động 1 lần",
    update: "Cập nhật 0h mỗi tối!",
    chestNeed: "Năng động cần",
    chest: "Nhận",
    chestDone: "Đã nhận",
    rewardTitle: "Phần thưởng báo danh mỗi ngày",
    rewardNote: [
      "Mỗi ngày báo danh, mỗi thứ Hai nhận phần thưởng",
      "Báo danh càng nhiều, phần thưởng càng lớn.",
      "Đảm bảo trong túi bạn có hơn 1 ô trống, nếu không sẽ không thể nhận thưởng được!",
    ],
    week: ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "Chủ Nhật"],
  },
  ol: {
    dayTitle: "Phần thưởng online hôm nay",
    loginTitle: "Phần thưởng đăng nhập liên tiếp",
    tier: (minutes) => "Hôm nay lên mạng " + minutes + " phút",
    progress: "Tiến độ",
    login: (a0) => "Tuần này đăng nhập " + a0 + " ngày",
    auto: "【Đã tự động phát thưởng】",
    left: (part) => "【Thời gian còn: " + part + " giây】",
    claim: "Nhận",
    claimed: "Đã nhận thưởng",
    weekOnline: "Tuần này đã online",
    days: (loginDays) => loginDays + " ngày",
    dayNote: [
      "Nhận thưởng online ngày:",
      "Khi online đủ thời gian quy định phần thưởng sẽ tự động đưa vào túi, hãy sắp xếp để túi còn chỗ trống.",
    ],
    weekNote: [
      "Nhận thưởng online tuần:",
      "0:00 thứ 2 mỗi tuần sẽ tính lại; Nếu có 1 ngày bị gián đoạn, tích lũy cũng sẽ được tính lại!",
    ],
    pending: "Quà chưa nhận:",
  },
};
var NUMBERS3 = [593, 747, 901, 1057];
var Dn = [
  [89, 189],
  [319, 189],
  [89, 434],
  [319, 434],
];
var NUMBERS4 = [188, 278, 368];
export { Dn, NUMBERS3, NUMBERS4, ot, sendBossInfo, sendList, sn };
