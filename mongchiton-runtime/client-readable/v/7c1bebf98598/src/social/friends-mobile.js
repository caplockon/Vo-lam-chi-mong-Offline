import { a as c, b as buildI, c as buildT, d as buildAnh, e as h } from "./friends-mobile-kit.js";
import {
  A as getWin,
  B as getThe,
  F as buildNut,
  K as getInput,
  R as buildHopHoi,
  p,
  q,
  r as buildChu,
} from "../ui-kit/mobile-window.js";
import { a as getTextContent, d as VALUE_20 } from "./friend-search.js";
import { a as getSrc } from "../character/avatar-picker.js";
import { b as v } from "./friend-panels.js";
import "../ui-kit/shared-labels.js";
import "../ui-kit/dom-helpers.js";
import "../ui-kit/text-format.js";
import { a as LABELS } from "./friend-labels.js";
import {
  D as VALUE_30,
  P as kind,
  R as VALUE_3,
  X as VALUE_5,
  Y as VALUE_12,
} from "./friend-state.js";
import "../chat/chat-window-frame.js";
import { o as F, q as G, r as H } from "../chat/emotes.js";
import "../ui-kit/title-tooltip.js";
import "../core/core-packets.js";
import "../ui-kit/tooltip-placement.js";
import { V as Scroll } from "../ui-kit/art-loader.js";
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
var VALUE_92 = 92,
  VALUE_100 = 100,
  MAT = "Mật";
function cn(J) {
  let haoHuu = J.game && J.game.haoHuu;
  if (haoHuu) {
    c(J);
    buildNoi(J, haoHuu);
    buildTim();
  }
}
function o(className, parent, L) {
  let M = p("div", className, L);
  parent.append(M);
  return M;
}
function buildNoi(a0, haoHuu) {
  let win = getWin({
      tieuDe: LABELS["好友社交"],
      x: 40,
      y: 26,
      w: 1200,
      h: 688,
      tieuDeW: 327,
      ten: "mhh mhh-hao-huu mhh-rong mk-full",
      onDong: () => haoHuu.dong(),
    }),
    parent = win.el,
    parent2 = o("mhh-noi", parent),
    parent3 = o("mhh-trai", parent2),
    parent4 = o("mhh-phai", parent2),
    parent5 = o("mhh-hop mhh-hs", parent3),
    parent6 = o("mhh-hs-anh", parent5),
    parent7 = o("mhh-hs-cot", parent6),
    anh = buildAnh(parent7),
    t2Element = o("mhh-t2 mhh-ten-anh mhh-cat", parent7),
    timElement = o("mhh-tim", parent6),
    parent8 = o("mhh-hs-cot", parent6),
    anh2 = buildAnh(parent8),
    t2Element2 = o("mhh-t2 mhh-ten-anh is-xam mhh-cat", parent8);
  anh2.el.dataset.vlTap = "1";
  anh2.el.addEventListener("click", () => haoHuu.bamAnhPhoiNgau());
  let t2Element3 = o("mhh-t2 mhh-ngoc", parent5),
    parent9 = o("mhh-hop mhh-tt", parent3);
  o("mhh-t2 mhh-ngoc", parent9, "Tâm trạng hôm nay");
  let matHangElement = o("mhh-mat-hang", parent9),
    matChonElement = o("mhh-mat-chon hidden", parent9),
    store = 0;
  F.forEach((item, index) => {
    let matElement = p("button", "mhh-mat");
    matElement.type = "button";
    matElement.style.backgroundImage = 'url("' + item + "\x22)";
    matElement.dataset.vlTap = "1";
    matElement.addEventListener("click", (event) => {
      event.stopPropagation();
      matChonElement.classList.add("hidden");
      haoHuu.datMat(store, index);
    });
    matChonElement.append(matElement);
  });
  let text = "";
  function buildMat() {
    let aX = haoHuu.mat();
    if (aX !== text) {
      text = aX;
      matHangElement.replaceChildren(
        ...[...aX].map((item, index) => {
          let matElement = p("button", "mhh-mat");
          matElement.type = "button";
          matElement.dataset.vlTap = "1";
          matElement.style.backgroundImage = 'url("' + (F[Number(item)] || F[0]) + "\x22)";
          matElement.addEventListener("click", (event) => {
            event.stopPropagation();
            store = index;
            matChonElement.style.top =
              matHangElement.offsetTop + matHangElement.offsetHeight + 6 + "px";
            matChonElement.classList.toggle("hidden");
          });
          return matElement;
        }),
      );
    }
  }
  let input = p("input", "mhh-tam-trang");
  input.type = "text";
  input.maxLength = VALUE_30;
  input.placeholder = LABELS["今日心情描述文字，点击本处修改"];
  h(input);
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      input.blur();
    }
  });
  input.addEventListener("blur", () => {
    haoHuu.datTamTrang(input.value);
    input.value = haoHuu.tamTrang();
  });
  parent9.append(input);
  function buildOn() {
    buildMat();
    if (document.activeElement !== input) {
      input.value = haoHuu.tamTrang();
    }
    t2Element3.textContent = "Điểm Hiệp Lữ: " + (haoHuu.xl() || 0);
    let aX = a0.game.self;
    t2Element.textContent = aX && aX.name ? String(aX.name) : "";
    anh.datAnh(haoHuu.anhMinh());
    let mate = haoHuu.mate,
      aZ = mate.id !== 0;
    timElement.classList.toggle("is-on", aZ);
    t2Element2.textContent = aZ ? mate.name : "";
    t2Element2.classList.toggle("is-xam", !(aZ && mate.online));
    anh2.datXam(!(aZ && mate.online));
    anh2.datAnh(aZ && mate.online && mate.head > 0 ? getSrc(mate.head) : "");
  }
  let vao = o("mhh-the-hang", parent4),
    the = null,
    tabCount = 0;
  function as() {
    if (!(the && tabCount === haoHuu.tabs.length)) {
      if (the) {
        the.nodes.forEach((node) => node.remove());
      }
      tabCount = haoHuu.tabs.length;
      the = getThe({
        ds: haoHuu.tabs.map((tab) => tab.label),
        x: 0,
        y: 0,
        buoc: 190,
        kieu: "ngang",
        vao: vao,
        onChon: (aX) => {
          haoHuu.chonThe(haoHuu.tabs[aX]);
          the.datChon(haoHuu.tabs.indexOf(haoHuu.the()));
          buildChon();
          aW();
        },
      });
    }
  }
  let parent10 = o("mhh-dau-cot", parent4),
    t2Element4 = o("mhh-t2 mhh-ngoc mhh-dau-ten", parent10),
    t2Element5 = o("mhh-t2 mhh-ngoc mhh-dau-gt", parent10);
  o("mhh-dau-nut", parent10);
  let parent11 = o("mk-ds mhh-ds2", parent4),
    viewport = o("mhh-ds-view", parent11),
    content = o("mk-abs mhh-ds-noi", viewport),
    t2Element6 = o("mhh-t2 mhh-xam mhh-trong-chu hidden", parent11),
    scroll = new Scroll({
      parent: parent11,
      viewport: viewport,
      content: content,
      x: 0,
      y: 0,
      height: 300,
      onScroll: () => buildDong(),
    }),
    riengElement = o("mhh-rieng hidden", parent4),
    t2Element7 = o("mhh-t2 mhh-ghi hidden", parent4),
    vao2 = o("mhh-day", parent4),
    input2 = getInput({
      w: 300,
      h: 80,
      goiY: LABELS["请输入名字"],
      toiDa: VALUE_20,
      vao: vao2,
      onDoi: (aX) => haoHuu.tim(aX, false),
      onXong: (aX) => haoHuu.tim(aX, true),
    });
  input2.el.classList.add("mhh-o-tim");
  h(input2.input);
  let nut = buildNut({
      chu: "",
      kieu: "vang",
      w: 230,
      h: 80,
      vao: vao2,
      onBam: () => haoHuu.them(),
    }),
    id = 0,
    parent12 = o("mhh-ten-tip2 hidden", parent3),
    t2Element8 = o("mhh-t2 mhh-giua", parent12),
    tenTipMatElement = o("mhh-ten-tip-mat", parent12),
    t2Element9 = o("mhh-t2 mhh-xam mhh-giua mhh-dong-chu", parent12),
    id2 = 0,
    giai2Element = o("mhh-giai2 hidden", parent4),
    khac2Element = o("mhh-khac2 hidden", parent4);
  function aO(giai2Element, aY) {
    giai2Element.classList.remove("hidden");
    let aZ = parent11.offsetTop + aY - scroll.offset + VALUE_92 + 4;
    giai2Element.style.top =
      Math.max(0, Math.min(aZ, parent4.clientHeight - giai2Element.offsetHeight)) + "px";
  }
  function buildChon() {
    id = 0;
    for (let aX of content.querySelectorAll(".is-chon")) {
      aX.classList.remove("is-chon");
    }
    parent12.classList.add("hidden");
    giai2Element.classList.add("hidden");
    khac2Element.classList.add("hidden");
    khac2Element.replaceChildren();
    khac2Element.dataset.id = "";
    matChonElement.classList.add("hidden");
    id2 = 0;
  }
  function buildChon2(aX) {
    t2Element8.replaceChildren(buildChu(aX.name, "the-chon"));
    tenTipMatElement.replaceChildren();
    parent12.classList.remove("hidden");
    if (!aX.online) {
      let aZ = haoHuu.the();
      t2Element9.textContent =
        aZ.kind === VALUE_3 ? LABELS["不在线"] : LABELS["BlackCanvas#不在线"];
      return;
    }
    t2Element9.textContent = "";
    id2 = aX.id;
    let aY = haoHuu.xinTip(aX.id);
    if (aY) {
      buildMat2(aY);
    }
  }
  function buildMat2(aX) {
    tenTipMatElement.replaceChildren(
      ...[...aX.faces].map((face) => {
        let matElement = p("div", "mhh-mat");
        matElement.style.backgroundImage = 'url("' + (F[Number(face)] || F[0]) + "\x22)";
        return matElement;
      }),
    );
    t2Element9.textContent = aX.text;
  }
  function aS(aX) {
    buildChon();
    id = aX.id;
    if (aX.id) {
      buildChon2(aX);
    }
    buildDong();
  }
  function aT(aX, aY, aZ) {
    let b0 =
      !khac2Element.classList.contains("hidden") && khac2Element.dataset.id === String(aX.id);
    buildChon();
    if (!b0) {
      id = aX.id;
      buildDong();
      khac2Element.dataset.id = String(aX.id);
      khac2Element.replaceChildren(
        ...aZ.map((item) =>
          buildNut({
            chu: item.label,
            kieu: "to",
            w: 200,
            h: 80,
            tat: !!item.tat,
            onBam: () => {
              buildChon();
              item.run();
            },
          }),
        ),
      );
      aO(khac2Element, aY);
    }
  }
  let aU = null;
  function buildDong() {
    let aX = haoHuu.the();
    if (!aU || (!aU.list && !aU.get)) {
      content.replaceChildren();
      return;
    }
    let flag = !!(aX.custom ? aX.custom.head : aX.head),
      aZ = Math.max(0, Math.floor(scroll.offset / VALUE_100) - 2),
      b0 = Math.min(aU.count - 1, Math.ceil((scroll.offset + scroll.height) / VALUE_100) + 2),
      vaos = [];
    for (let b2 = aZ; b2 <= b0; b2++) {
      let b3 = haoHuu.dongTin(aX, aU, b2),
        vao = p("div", "mhh-dong mhh-dong2" + (b3 ? "" : " is-cho"));
      vao.style.top = b2 * VALUE_100 + "px";
      if (b3) {
        let b5 = b2 * VALUE_100;
        vao.classList.toggle("is-off", b3.off);
        vao.classList.toggle("is-chon", b3.id !== 0 && b3.id === id);
        vao.dataset.vlTap = "1";
        vao.append(p("i", b3.off ? "mhh-cham is-xam" : "mhh-cham"));
        let t2Element = p("span", "mhh-t2 mhh-ten mhh-cat");
        if (b3.mate) {
          t2Element.append(
            p("span", "mhh-phu-the", "【" + LABELS["夫妻"] + "】"),
            document.createTextNode(b3.name),
          );
        } else {
          t2Element.textContent = b3.name;
        }
        vao.append(t2Element);
        if (b3.act === 1 || b3.act === 2) {
          let icoElement = p("span", "mhh-ico");
          icoElement.style.backgroundImage = 'url("' + (b3.act === 2 ? G : H) + "\x22)";
          if (b3.act === 2) {
            icoElement.dataset.vlTap = "1";
            icoElement.addEventListener("click", (event) => {
              event.stopPropagation();
              a0.bus.emit("stall:view", { id: b3.id });
            });
          }
          vao.append(icoElement);
        }
        if (flag) {
          let bb = p("div", "mhh-gt2" + (b3.off ? "" : " is-sang"));
          bb.append(p("span", "mhh-gt", b3.right));
          if (b3.valueTip) {
            bb.dataset.vlTap = "1";
            bb.addEventListener("click", (event) => {
              event.stopPropagation();
              buildChon();
              giai2Element.textContent = b3.valueTip;
              aO(giai2Element, b5);
            });
          }
          vao.append(bb);
        }
        let b7 = b3.id ? b3.menu() : [],
          b8 = b7.find((item) => item && item.label === MAT),
          b9 = b7.filter((item) => item && item !== b8);
        buildNut({
          chu: MAT,
          kieu: "to",
          w: 120,
          h: 80,
          tat: !b8,
          vao: vao,
          onBam: (event) => {
            event.stopPropagation();
            buildChon();
            if (b8) {
              b8.run();
            }
          },
        }).classList.add("mhh-nut-mat");
        buildNut({
          chu: "Khác ▾",
          kieu: "to",
          w: 160,
          h: 80,
          tat: b9.length === 0,
          vao: vao,
          onBam: (event) => {
            event.stopPropagation();
            aT(b3, b5, b9);
          },
        }).classList.add("mhh-nut-khac");
        vao.addEventListener("click", () => aS(b3));
      }
      vaos.push(vao);
    }
    content.replaceChildren(...vaos);
    if (aU.list) {
      let shift = aU.shift || 0;
      aU.list.setView(Math.max(0, aZ - shift), Math.max(0, b0 - shift));
    }
  }
  function aW() {
    if (!haoHuu.dangMo()) {
      return;
    }
    as();
    let aX = haoHuu.the();
    the.datChon(haoHuu.tabs.indexOf(aX));
    buildOn();
    let custom = aX.custom || null,
      view = custom && custom.view ? custom.view : null;
    riengElement.classList.toggle("hidden", !view);
    if (view && view.parentNode !== riengElement) {
      riengElement.replaceChildren(view);
    }
    let head = custom ? custom.head : aX.head,
      flag = !view;
    parent10.classList.toggle("hidden", !flag);
    t2Element4.textContent = head ? head[0] : aX.label;
    t2Element5.textContent = head ? head[1] : "";
    t2Element5.classList.toggle("hidden", !head);
    parent11.classList.toggle("hidden", !flag);
    let flag2 = !(view && typeof custom.search != "function");
    input2.el.classList.toggle("hidden", !flag2);
    if (document.activeElement !== input2.input && input2.input.value !== (aX.query || "")) {
      input2.input.value = aX.query || "";
    }
    nut.classList.toggle("hidden", !aX.add);
    nut.datChu(aX.add || "");
    vao2.classList.toggle("hidden", !flag2 && !aX.add);
    let b3 = view ? "" : String(aX.note || "");
    t2Element7.classList.toggle("hidden", !b3);
    t2Element7.textContent = b3.replace(/\n/g, "\x20");
    aU = flag ? haoHuu.nguon(aX) : null;
    content.replaceChildren();
    let count = aU ? aU.count : 0,
      b5 = Math.max(0, count * VALUE_100 - (count ? VALUE_100 - VALUE_92 : 0));
    content.style.height = b5 + "px";
    scroll.update(b5, true);
    t2Element6.classList.toggle("hidden", count > 0 || !flag);
    t2Element6.textContent =
      aX.kind === kind ? "Chưa có hảo hữu. Nhập tên rồi bấm «Thêm bạn»." : "Danh sách đang trống.";
    buildDong();
  }
  v.haoHuu = {
    mo(aX) {
      if (aX) {
        buildChon();
        win.hien();
        aW();
      } else {
        buildChon();
        win.an();
      }
    },
    ve: aW,
    hoi(error) {
      let buttons =
        error.buttons && error.buttons.length
          ? error.buttons
          : [{ label: LABELS["是"], run: () => {} }];
      buildHopHoi({
        tieuDe: error.title || "",
        chu: String(error.text || ""),
        w: 450,
        dongY: buttons[0].label,
        huy: buttons[1] ? buttons[1].label : null,
      }).then((result) => {
        let button = result ? buttons[0] : buttons[1];
        if (button) {
          button.run();
        }
      });
    },
    tip(aX, aY) {
      if (id2 === aX) {
        buildMat2(aY);
      }
    },
  };
  parent.addEventListener("click", (event) => {
    let target = event.target;
    if (
      target &&
      target.closest &&
      !target.closest(
        ".mhh-dong, .mhh-khac2, .mhh-mat, .mhh-mat-chon, .mk-nut, input, .mhh-anh, .mhh-rieng",
      )
    ) {
      buildChon();
    }
  });
}
function buildTim() {
  let L = null,
    win = getWin({
      tieuDe: LABELS["查询玩家"],
      x: 380,
      y: 94,
      w: 510,
      h: 548,
      tieuDeW: 288,
      ten: "mhh mhh-tim-nguoi",
      onDong: () => L && L.dong(),
    }),
    vao = win.el;
  buildI(vao, "nen-tim", 400, 144, 470, 418);
  buildT(vao, LABELS["SearchPlayerPanel#玩家名"], "mhh-ten-anh", 425, 160.5, 96);
  let input = q(p("input", "mhh-tam-trang mhh-o-nhap"), { x: 531, y: 138, w: 209, h: 72 });
  input.type = "text";
  input.maxLength = VALUE_12;
  input.placeholder = LABELS["SearchPlayerPanel#本处支持模糊玩家名搜索"];
  h(input);
  input.addEventListener("input", () => L && L.tim(input.value, false));
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && L) {
      input.blur();
      L.tim(input.value, true);
    }
  });
  vao.append(input);
  buildNut({
    chu: LABELS["搜索"],
    kieu: "nho",
    x: 750,
    y: 154,
    w: 96,
    h: 40,
    vao: vao,
    onBam: () => L && L.tim(input.value, true),
  });
  buildT(vao, LABELS["名字"], "mhh-ngoc mhh-giua", 420, 228.5, 180);
  buildT(vao, LABELS["等级"], "mhh-ngoc mhh-giua", 620, 228.5, 80);
  buildT(vao, LABELS["门派"], "mhh-ngoc mhh-giua", 710, 228.5, 150);
  let list = [];
  for (let index = 0; index < VALUE_5; index++) {
    let row = q(p("div", "mhh-dong mhh-tim-dong hidden"), {
        x: 410,
        y: 262 + index * 48,
        w: 450,
        h: 43,
      }),
      cells = [
        [0, 200],
        [200, 100],
        [300, 150],
      ].map(([x, w]) => {
        let oElement = q(p("div", "mhh-o"), { x: x, w: w }),
          a7 = p("span", "mhh-t mhh-cat" + (x === 200 ? " mhh-so" : ""));
        oElement.append(a7);
        row.append(oElement);
        return a7;
      });
    row.dataset.vlTap = "1";
    row.addEventListener("click", () => {
      let row = L && L.rows[index];
      if (row) {
        L.chon(row.id);
      }
    });
    vao.append(row);
    list.push({ row: row, cells: cells });
  }
  let muiElement = q(p("button", "mhh-mui mhh-mui--trai"), { x: 562.5, y: 517 }),
    muiElement2 = q(p("button", "mhh-mui mhh-mui--phai"), { x: 690, y: 517 });
  for (let [first, second] of [
    [muiElement, -1],
    [muiElement2, 1],
  ]) {
    first.type = "button";
    first.addEventListener("click", () => L && L.lat(second));
    vao.append(first);
  }
  buildI(vao, "o-trang", 595, 519.5, 80, 30);
  let soElement = buildT(vao, "1/1", "mhh-so mhh-ngoc mhh-giua", 595, 523.5, 80, 22),
    nut = buildNut({
      chu: LABELS["AddFriendPanel#查看资料"],
      kieu: "nho",
      x: 405,
      y: 582,
      w: 120,
      h: 40,
      vao: vao,
      khe: { x: 7 },
      onBam: () => L && L.xem(),
    }),
    nut2 = buildNut({
      chu: "",
      kieu: "nho-vang",
      x: 540,
      y: 582,
      w: 190,
      h: 40,
      vao: vao,
      khe: { x: 7 },
      onBam: () => L && L.them(),
    }),
    nut3 = buildNut({
      chu: LABELS["取消"],
      kieu: "nho",
      x: 745,
      y: 582,
      w: 120,
      h: 40,
      vao: vao,
      khe: { x: 7 },
      onBam: () => L && L.dong(),
    });
  for (let a6 of [nut, nut2, nut3]) {
    a6.classList.add("mhh-tim-hang");
  }
  function buildChon(a7) {
    L = a7;
    a7.rows.forEach((row, index) => {
      if (list[index]) {
        list[index].cells[0].textContent = row.name;
        list[index].cells[1].textContent = String(row.level);
        list[index].cells[2].textContent = getTextContent(row.party);
      }
    });
    list.forEach((item, index) => {
      let row = a7.rows[index];
      item.row.classList.toggle("hidden", !row);
      item.row.classList.toggle("is-chon", !!row && row.id === a7.selected);
    });
    let disabled = a7.rows.length === 0;
    nut.datTat(disabled);
    nut2.datTat(disabled);
    nut2.datChu(a7.chuThem());
    soElement.textContent = disabled && a7.query === "" ? "1/1" : String(a7.page);
    muiElement.classList.toggle("is-tat", a7.page <= 1);
    muiElement2.classList.toggle("is-tat", a7.isEnd);
  }
  v.timNguoi = {
    mo(a7) {
      input.value = "";
      win.hien();
      buildChon(a7);
    },
    ve: buildChon,
    dong() {
      win.an();
    },
  };
}
export { cn as dung };
