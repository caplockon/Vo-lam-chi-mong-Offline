import {
  A as getWin,
  B as getThe,
  C as buildBang,
  F as buildNut,
  ea as getArea,
  p as h,
  q as i,
  t as buildAn,
  u as getBuff,
  z as buildFrame,
} from "../ui-kit/mobile-window.js";
import { a as getWatchTab, d as item, e as textContent } from "../arena/arena-window.js";
import { e as getTextContent, g as r } from "../arena/arena-window-frame.js";
import "../arena/match-viewer-labels.js";
import { a as Frame } from "../arena/ranking-equipment.js";
import "../character/titles.js";
import "../items/worn-equipment.js";
import "../rendering/avatar-figure.js";
import "../rendering/avatar-parts.js";
import "../character/attribute-details.js";
import "../rendering/canvas-image.js";
import "../ui-kit/dom-helpers.js";
import "../items/item-store.js";
import "../items/item-descriptions.js";
import "../equipment/equipment-attributes.js";
import "../ui-kit/item-icon-url.js";
import "../ui-kit/item-icon.js";
import "../rewards/reward-text.js";
import "../ui-kit/title-tooltip.js";
import { b as u } from "../core/data-fetch.js";
import "../core/core-packets.js";
import "../ui-kit/tooltip-placement.js";
import "../ui-kit/art-loader.js";
import "../ui-kit/alert-dialog.js";
import "../ui-kit/window-placement.js";
import { s as LABELS, t as getSrc } from "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import "../core/environment.js";
import "../core/resource-decryption.js";
import "../rendering/swf-frame-reader.js";
import "../core/export-namespace.js";
var VALUE_7 = 7,
  $ = [
    [0, 80],
    [80, 235],
    [315, 100],
    [415, 100],
    [515, 100],
    [615, 200],
  ];
function buildI(vao, A, x, y, w, h2) {
  let L = i(h("div", "mhs-i mhs-i-" + A), { x: x, y: y, w: w, h: h2 });
  vao.append(L);
  return L;
}
function buildT(vao, item, C, x, y, w, h2) {
  let N = i(h("div", "mhs-t " + (C || ""), item), { x: x, y: y, w: w, h: h2 });
  vao.append(N);
  return N;
}
function xn(rows, maxSafeInteger) {
  let tong = Math.max(1, Math.ceil(rows.length / VALUE_7)),
    trang = Math.min(Math.max(1, maxSafeInteger), tong);
  return { trang: trang, tong: tong, ds: rows.slice((trang - 1) * VALUE_7, trang * VALUE_7) };
}
function vn(y) {
  return String(y || "")
    .trim()
    .split(/\s{2,}/);
}
function buildCp(y) {
  let { bus } = y;
  y.addStyle("css/m/hslk.css");
  y.addStyle("css/xem-tran-tab.css");
  let C = (a7) => a7,
    I = (a7) => a7,
    J = Promise.all([
      u("data/arena.json").then((result) => {
        C = r(result.text || {});
      }),
      u("data/hslk.json").then((result) => {
        I = r(result.text || {});
      }),
    ]),
    M = null,
    rows = [],
    maxSafeInteger = 1,
    id = 0,
    payload = null;
  function buildCp() {
    let win = getWin({
        tieuDe: C("#征服"),
        x: 87,
        y: 34,
        w: 1105,
        h: 667,
        tieuDeW: 385,
        ten: "mhs-cp mhs-the-dai",
      }),
      vao = win.el,
      the = getThe({
        ds: [C("#跨服论剑天下第一"), C("#3V3跨服竞技场")],
        x: 107,
        y: 67,
        buoc: 201,
        chon: 0,
        vao: vao,
        onChon: (au) => {
          if (au === 1) {
            the.datChon(0);
            win.an();
            bus.emit("arena:open");
          }
        },
      });
    buildBang({ x: 107, y: 115, w: 1065, h: 491, vao: vao });
    buildI(vao, "cp-nen", 116, 124, 1047, 473);
    let absElement = i(h("div", "mk-abs"), { x: 130, y: 175, w: 200, h: 35 });
    absElement.style.display = "flex";
    absElement.style.justifyContent = "center";
    let ab = h("img");
    ab.alt = "";
    ab.draggable = false;
    ab.src = getSrc(LABELS.SCENE, "ui.paihang.ph13");
    ab.style.width = "100%";
    ab.style.height = "100%";
    absElement.append(ab);
    vao.append(absElement);
    let frame = new Frame(() => (y.game ? y.game.items : null)),
      node = frame.nodes[0];
    node.classList.add("mhs-hinh");
    vao.append(node);
    let tElement = i(h("div", "mhs-t mhs-giua mhs-vang-gt mhs-off hidden", C("#玩家不在线")), {
      x: 127,
      y: 300,
      w: 200,
    });
    vao.append(tElement);
    bus.on("rank:player", (payload) => {
      if (M && payload.id === id) {
        frame.clear();
        tElement.classList.toggle("hidden", !!payload.online);
      }
    });
    bus.on("rank:equip", (payload) => {
      if (M && payload.id === id) {
        frame.set(payload);
      }
    });
    let tElement2 = i(h("div", "mhs-t mhs-slab mhs-ngoc"), { x: 127, y: 471, w: 200 });
    tElement2.style.lineHeight = "24px";
    vao.append(tElement2);
    buildI(vao, "cp-dau", 347, 125, 815, 36);
    vn(C("KuafuLunjianCanvas#战场")).forEach((item, index) =>
      buildT(vao, item, "mhs-ngoc mhs-giua", 347 + $[index][0], 129.5, $[index][1]),
    );
    let absElement2 = i(h("div", "mk-abs"), { x: 347, y: 163, w: 815, h: 259 });
    vao.append(absElement2);
    let buildNutVuong = (au, x, aw) => {
        let nutVuongElement = buildAn(
          getBuff(i(h("button", "mhs-nut-vuong", au), { x: x, y: 432 }), 45, 39, { x: 8 }),
        );
        nutVuongElement.type = "button";
        nutVuongElement.addEventListener("click", aw);
        vao.append(nutVuongElement);
        return nutVuongElement;
      },
      buildMui = (au, x, aw, ax) => {
        let buff = getBuff(
          i(h("button", "mhs-mui " + au), { x: x, y: 430, w: 21, h: 43.5 }),
          21,
          43.5,
          { x: 8 },
        );
        buff.type = "button";
        buff.setAttribute("aria-label", ax);
        buff.addEventListener("click", aw);
        vao.append(buff);
        return buff;
      },
      nutVuong = buildNutVuong(C("#首页"), 610, () => veTrang(1)),
      mui = buildMui("trai", 663, () => veTrang(maxSafeInteger - 1), "Trang trước"),
      soElement = buildT(vao, "1/1", "mhs-so mhs-giua", 686, 441, 100),
      mui2 = buildMui("phai", 792, () => veTrang(maxSafeInteger + 1), "Trang sau"),
      nutVuong2 = buildNutVuong(C("#尾页"), 821, () => veTrang(Number.MAX_SAFE_INTEGER)),
      slabElement = buildT(vao, item, "mhs-slab mhs-xanh", 357, 486, 795);
    slabElement.style.textAlign = "justify";
    let slabElement2 = buildT(vao, "", "mhs-slab mhs-cam", 357, 561, 795);
    buildT(vao, C("#等级级以上，每周一：分可参与跨服论剑活动"), "mhs-slab mhs-cam", 520, 80, 470);
    vao.append(
      getWatchTab({
        bus: bus,
        kind: () => 2,
        onBam: () => bus.emit("watch:open", { kind: 2 }),
        mobile: "hs",
      }).el,
    );
    bus.on("watch:list-open", () => win.an());
    buildNut({
      chu: C("#跨服论剑规则查询"),
      x: 107,
      y: 616,
      w: 230,
      h: 65,
      vao: vao,
      onBam: () => bus.emit("arena:rules"),
    });
    buildNut({
      chu: C("#声望商店购物"),
      x: 402,
      y: 616,
      w: 250,
      h: 65,
      khe: { x: 10 },
      vao: vao,
      onBam: () => bus.emit("arena:hs-nut", "shop"),
    });
    buildNut({
      chu: C("#跨服包裹与收益取回"),
      x: 662,
      y: 616,
      w: 250,
      h: 65,
      khe: { x: 10 },
      vao: vao,
      onBam: () => bus.emit("arena:hs-nut", "bag"),
    });
    buildNut({
      chu: C("#传入跨服论剑台").trim(),
      x: 922,
      y: 616,
      w: 250,
      h: 65,
      khe: { x: 10 },
      vao: vao,
      onBam: () => bus.emit("arena:hs-nut", "lunjian"),
    });
    let veInfo = (item) => {
      tElement2.replaceChildren();
      let buildVangGt = (part, rate) => {
          let aA = h("div");
          aA.append(h("span", "", part), h("span", "mhs-vang-gt", rate));
          tElement2.append(aA);
        },
        parts = C("KuafuLunjianCanvas#所属区服角色名").split(/<br\s*\/?>/i);
      frame.clear();
      tElement.classList.add("hidden");
      if (item) {
        bus.emit("rank:player-request", { id: item.id });
        buildVangGt(C("#所属区服："), item.server);
        buildVangGt(C("#角色名：") + "\x20", getTextContent(item.name));
        buildVangGt(C("#角色等级："), String(item.level));
        buildVangGt(C("#胜率："), item.rate);
      } else {
        parts.forEach((part) => buildVangGt(part, ""));
      }
      let xanhElement = h("div", "mhs-xanh", C("#胜率每周一0:00准时清空"));
      tElement2.append(xanhElement);
    };
    function veTrang(maxSafeInteger2) {
      let av = xn(rows, maxSafeInteger2);
      maxSafeInteger = av.trang;
      absElement2.replaceChildren();
      av.ds.forEach((item, index) => {
        let ay = i(h("div", "mhs-dong" + (item.id === id ? " is-chon" : "")), { y: index * 37 });
        ay.dataset.vlTap = "1";
        [
          String(item.line),
          getTextContent(item.name),
          item.server,
          String(item.level),
          item.rate,
          String(item.score),
        ].forEach((item, index) => {
          let aB = i(h("span", index === 1 ? "" : "mhs-so", item), {
            x: $[index][0],
            w: $[index][1],
          });
          aB.classList.add(index === 0 ? "mhs-ngoc" : "mhs-vang-gt");
          if (index !== 1) {
            aB.style.top = "6.5px";
            aB.style.height = "22px";
          }
          ay.append(aB);
        });
        ay.addEventListener("click", () => {
          id = item.id;
          veInfo(item);
          veTrang(maxSafeInteger);
        });
        absElement2.append(ay);
      });
      soElement.textContent = av.trang + "/" + av.tong;
      nutVuong.disabled = mui.disabled = av.trang <= 1;
      mui2.disabled = nutVuong2.disabled = av.trang >= av.tong;
    }
    let veTrangThai = () => {
      slabElement2.replaceChildren();
      if (!payload) {
        return;
      }
      let au = payload;
      slabElement2.append(
        h("span", "", C("#您的上榜状态：")),
        h("span", au.onRank ? "mhs-xanh" : "mhs-do", C(au.onRank ? "#【已上榜】" : "#【未上榜】")),
        h("span", "", "    " + textContent),
        h("span", au.count > 0 ? "mhs-xanh" : "mhs-do", "[" + au.count + "]"),
      );
    };
    veInfo(null);
    veTrang(1);
    return { w: win, veTrang: veTrang, veInfo: veInfo, veTrangThai: veTrangThai };
  }
  bus.on("arena:open-hoason", () => {
    if (!(y.game && y.game.self === null)) {
      J.then(() => {
        if (!M) {
          M = buildCp();
        }
        M.w.hien();
        bus.emit("hslk:conquer");
      });
    }
  });
  bus.on("hslk:rank", (payload) => {
    rows = (payload && payload.rows) || [];
    id = 0;
    if (M) {
      M.veInfo(null);
      M.veTrang(1);
    }
  });
  bus.on("hslk:my-rank", (payload2) => {
    payload = payload2;
    if (M) {
      M.veTrangThai();
    }
  });
  let win = null;
  bus.on("arena:rules", () => {
    J.then(() => {
      if (!win) {
        win = getWin({
          tieuDe: I("#规则查询"),
          x: 132,
          y: 22,
          w: 1002,
          h: 698,
          tieuDeW: 289,
          ten: "mhs-qt",
        });
        buildI(win.el, "quy-tac", 141, -2, 1030, 714.5);
      }
      if (win.mo) {
        win.an();
      } else {
        win.hien();
      }
    });
  });
  let win2 = null;
  bus.on("hslk:m-hoi", (payload) => {
    if (win2) {
      win2.huy();
      win2 = null;
    }
    if (!payload) {
      return;
    }
    let a8 = payload.dong.length <= 1,
      a9 = () => {
        if (win2) {
          win2.huy();
          win2 = null;
        }
      },
      win = a8
        ? getWin({
            tieuDe: "Nhắc nhở",
            x: 415,
            y: 241,
            w: 450,
            h: 266,
            tieuDeW: 300,
            ten: "mhs-anh mhs-nho-ngan",
            onDong: () => {
              a9();
              if (payload.onHuy) {
                payload.onHuy();
              }
            },
          })
        : getWin({
            tieuDe: "Nhắc nhở",
            x: 415,
            y: 102,
            w: 450,
            h: 547,
            tieuDeW: 268,
            ten: "mhs-anh mhs-nho-dai",
            onDong: () => {
              a9();
              if (payload.onHuy) {
                payload.onHuy();
              }
            },
          });
    win.el.dataset.stack = "modal";
    win.el.style.zIndex = "54";
    win.el.insertBefore(h("div", "mk-che"), win.el.firstChild);
    let tElement = i(
      h("div", "mhs-t mhs-giua mhs-boc"),
      a8 ? { x: 435, y: 332, w: 410 } : { x: 440, y: 150, w: 400 },
    );
    for (let ad of payload.dong) {
      tElement.append(h("div", "", ad || "\u00a0"));
    }
    win.el.append(tElement);
    let y = a8 ? 422 : 564;
    buildNut({
      chu: payload.dongY,
      x: 435,
      y: y,
      khe: { x: 10 },
      vao: win.el,
      onBam: () => {
        a9();
        payload.onDongY();
      },
    });
    buildNut({
      chu: payload.huy,
      x: 645,
      y: y,
      khe: { x: 10 },
      vao: win.el,
      onBam: () => {
        a9();
        if (payload.onHuy) {
          payload.onHuy();
        }
      },
    });
    win2 = win;
    win.hien();
  });
  let record = null;
  bus.on("hslk:m-lines", (payload) => {
    if (!payload) {
      if (record) {
        record.w.an();
      }
      return;
    }
    if (!record) {
      let win = getWin({
          tieuDe: "Danh sách",
          x: 563,
          y: 67,
          w: 330,
          h: 597,
          tieuDeW: 235,
          dong: false,
          ten: "mhs-anh mhs-ds",
        }),
        record2 = { chon: () => {} },
        id = 0,
        area = getArea({
          x: 575,
          y: 104,
          w: 306,
          h: 490,
          dongCao: 40,
          khe: 5,
          kieu: "tron",
          vao: win.el,
          veDong: (ae, af, ag) => {
            let dsDongElement = h("div", "mhs-ds-dong");
            dsDongElement.append(h("span", ae.lop, ae.chu));
            ag.append(dsDongElement);
          },
          onChon: (ae) => {
            id = ae.id;
            win.an();
            record2.chon(ae.id);
          },
        }),
        nut = buildNut({
          chu: "",
          kieu: "nho",
          x: 575,
          y: 614,
          w: 138,
          h: 40,
          khe: { x: 30 },
          vao: win.el,
          onBam: () => {
            win.an();
            record2.chon(id);
          },
        }),
        nut2 = buildNut({
          chu: "",
          kieu: "nho",
          x: 743,
          y: 614,
          w: 138,
          h: 40,
          khe: { x: 30 },
          vao: win.el,
          onBam: () => win.an(),
        });
      record = {
        w: win,
        dat(ae) {
          record2 = ae;
          nut.datChu(ae.vao);
          nut2.datChu(ae.roi);
          area.datDs(ae.ds);
          id = ae.ds.length > 0 ? ae.ds[0].id : 0;
          area.datChon(ae.ds.length > 0 ? 0 : -1);
          area.el
            .querySelectorAll(".mhs-ds-dong")
            .forEach((item, index) => item.classList.toggle("is-chon", index === 0));
        },
      };
    }
    record.dat(payload);
    record.w.hien();
  });
  let record2 = null,
    a5 = (item) => {
      let parts = String(item).split("\x20"),
        a9 = Math.ceil(parts.length / 2);
      return item.length <= 8 || parts.length < 3
        ? item
        : parts.slice(0, a9).join("\x20") + "\x0a" + parts.slice(a9).join("\x20");
    };
  bus.on("hslk:m-hud", (payload) => {
    if (!payload) {
      if (record2) {
        record2.el.classList.add("hidden");
      }
      return;
    }
    if (!record2) {
      let frame = buildFrame({ ten: "mhs-cb", full: true, z: 38 });
      frame.dataset.stack = "none";
      let cbTheElement = i(h("button", "mhs-cb-the"), { x: 298, y: 85.5, w: 105.5, h: 48 });
      cbTheElement.type = "button";
      cbTheElement.setAttribute("aria-label", "Thu gọn");
      cbTheElement.addEventListener("click", () => {
        let gonElement = frame.classList.toggle("is-gon");
        cbTheElement.setAttribute("aria-label", gonElement ? "Mở" : "Thu gọn");
      });
      let hop = i(h("div", "mhs-cb-hop"), { x: 101, y: 127, w: 300, h: 360 }),
        chuCb = i(h("div", "mhs-giau"), { x: 9, y: 12, w: 280 });
      hop.append(chuCb);
      frame.append(hop, cbTheElement);
      let list = [
          () => bus.emit("arena:rules"),
          () => bus.emit("arena:bag-open"),
          () => bus.emit("arena:bag-open"),
        ],
        nuts = [106, 204.3, 302.7].map((x, index) =>
          buildNut({
            chu: "",
            kieu: "nho",
            x: x,
            y: 441,
            w: 93.3,
            h: 40,
            khe: { x: 5 },
            vao: frame,
            onBam: list[index],
          }),
        );
      record2 = { el: frame, chuCb: chuCb, nuts: nuts, hop: hop };
    }
    payload.ve(record2.chuCb);
    record2.chuCb.querySelectorAll("br").forEach((item) => {
      let previousSibling = item.previousSibling;
      if (previousSibling && previousSibling.nodeName === "BR") {
        item.remove();
      }
    });
    payload.nut.forEach((item, index) => {
      let ah = a5(item);
      record2.nuts[index].datChu(ah);
      record2.nuts[index].classList.toggle("mhs-2d", ah.includes("\x0a"));
    });
    record2.el.classList.remove("hidden");
    let offsetHeight = record2.chuCb.offsetHeight;
    if (offsetHeight > 0) {
      let af = Math.max(0, Math.ceil(offsetHeight - 294));
      record2.hop.style.height = 360 + af + "px";
      record2.nuts.forEach((nut) => {
        nut.style.top = 441 + af + "px";
      });
    }
  });
  let a6 = () => {
    for (let a7 of [M && M.w, win, record && record.w]) {
      if (a7) {
        a7.an();
      }
    }
    if (win2) {
      win2.huy();
      win2 = null;
    }
    if (record2) {
      record2.el.classList.add("hidden");
    }
  };
  bus.on("net:state", (payload) => {
    if (payload && payload.state === "closed") {
      a6();
    }
  });
  bus.on("kick", a6);
}
export { VALUE_7 as HS_DONG_TRANG, buildCp as dung, vn as tachCot, xn as trangBxh };
