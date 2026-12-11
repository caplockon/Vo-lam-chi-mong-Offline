import {
  A as getWin,
  B as getThe,
  C as buildBang,
  F as buildNut,
  G as getTick,
  K as getInput,
  L as getLuckSo,
  Q as buildLopThucDon,
  p as k,
  q as l,
} from "../ui-kit/mobile-window.js";
import {
  A as m,
  B as n,
  C as o,
  D as p,
  E as LABELS,
  F as t,
  d as GUI_BUG,
  f as CAI_DAT,
  g as LABELS2,
  h as SAP_XEP_DAY_NUT_SU_KIEN,
  i as SUA_BO_CUC_NUT,
  j as A,
  l as AM_THANH,
  n as C,
  q as lines,
  r as lines2,
  s as LABELS3,
  t as I,
  u as DONG_Y,
  v as HUY,
  x as VALUE_6,
  y as VALUE_40,
  z as VALUE_120,
} from "./settings-labels.js";
import { a as values, b as def, d as W, e as X } from "./settings-store.js";
import { A as a0, B as a1, C as a2, H as type, y as a4 } from "../ui-kit/art-loader.js";
import "../ui-kit/alert-dialog.js";
import "../ui-kit/window-placement.js";
import "../ui-kit/art-cache.js";
import "../core/browser-support.js";
import "../core/event-bus.js";
import "../core/environment.js";
import "../core/resource-decryption.js";
import "../core/export-namespace.js";
var VALUE_1000 = 1000,
  VALUE_400 = 400,
  NUMBERS = { setup: 0, view: 0, mobile: 1, control: 2, pk: 3, account: 4 };
function buildT(a5) {
  let { bus } = a5,
    settings = a5.game.settings;
  a5.addStyle("css/m/thiet-lap.css");
  let opts = null,
    win = null,
    the = null,
    ab = 0,
    list = [],
    list2 = [],
    bug = null,
    record = { state: "idle", clock: "00:00" },
    ag = (name, aN) => {
      let aO = C[name];
      if (aO) {
        opts.notice(aO[aN ? 0 : 1], type);
      }
    },
    buildT = (vao, hint, aO, x, y, w) => {
      let aS = l(k("div", "mtl-t " + (aO || ""), hint), { x: x, y: y, w: w });
      vao.append(aS);
      return aS;
    };
  function ai(vao, name, chu, x, y, aR = {}) {
    let store = aR.store || settings,
      aT = store.byName.get(name),
      tick = getTick({
        chu: chu,
        x: x,
        y: y,
        khe: aR.khe || { y: 30 },
        vao: vao,
        tat: !!aR.tat || !!(aT && aT.locked),
        onDoi: () => {
          ag(name, store.toggle(name));
          sync();
        },
      });
    list2.push(() => tick.datBat(store.on(name) !== !!aR.invert));
    return tick;
  }
  let x = 305,
    x2 = 672,
    y = 177,
    am = 42,
    khe = { x: 10, y: 10 },
    api = null,
    buildNhan = (vao, aN, x, y, w) => buildT(vao, aN, "mtl-nhan", x - 5, y, w),
    buildI = (vao) =>
      vao.append(l(k("i", "mtl-i mtl-i-vach"), { x: 639.5, y: 181, w: 1, h: 433.5 }));
  function as(vao, options, aO, pkMode, aQ) {
    options.forEach(([first, chu], index) => {
      let [x, y] = aO(index),
        tick = getTick({
          chu: chu,
          x: x,
          y: y,
          khe: khe,
          vao: vao,
          onDoi: () => {
            aQ(first);
            sync();
          },
        });
      list2.push(() => tick.datBat(pkMode() === first));
    });
  }
  let au = (vao, name, options, aP, aQ = (aR) => aR) =>
    as(
      vao,
      options,
      aP,
      () => aQ(settings.get(name)),
      (aR) => settings.set(name, aR),
    );
  function av(vao, aN, x, y, aQ, options) {
    buildNhan(vao, aN, x, y, 330);
    as(
      vao,
      options,
      (aS) => [x, y + 33 + aS * am],
      () => api.opt(aQ),
      (aS) => api.setOpt(aQ, aS),
    );
  }
  function buildSo(vao, x, y, aP, min, max, buoc, text) {
    let timer = 0,
      luckSo = getLuckSo({
        x: x,
        y: y,
        w: 80,
        min: min,
        max: max,
        buoc: buoc,
        vao: vao,
        onDoi: (aW) => {
          clearTimeout(timer);
          timer = setTimeout(() => api.setOpt(aP, aW), VALUE_400);
        },
      });
    luckSo.el.classList.add("mdk-so-" + aP);
    vao.append(l(k("div", "mtl-t", text), { x: x + 185, y: y + 6, w: 60 }));
    list2.push(() => luckSo.datGiaTri(api.opt(aP)));
  }
  function ax(vao, chu, x, y, first, name) {
    let aS = () => !!settings.on(first) || (name !== null && !!settings.on(name)),
      tick = getTick({
        chu: chu,
        x: x,
        y: y,
        khe: khe,
        vao: vao,
        onDoi: () => {
          let aU = aS() ? 0 : 1;
          settings.set(first, aU);
          if (name !== null) {
            settings.set(name, aU);
            ag(name, !!aU);
          }
          sync();
        },
      });
    list2.push(() => tick.datBat(!aS()));
  }
  function buildPhu(vao) {
    let list = [
      ...A.slice(0, 4).map((item) => [item.name, item.lines[0], null]),
      ...n
        .filter((item) => item.name !== "guideOff")
        .map((item) => [item.name, item.label, item.may && opts ? opts.may : null]),
    ];
    list.forEach(([name, chu, store], index) =>
      ai(vao, name, chu, x, y + index * am, { store: store, khe: khe }),
    );
    let wake = (opts && opts.wake) || "none",
      y2 = y + list.length * am;
    ai(vao, "mobWake", p.wake, x, y2, { khe: khe, tat: wake !== "ok" });
    buildT(vao, p.wakeNote[wake], "mtl-phu", x + 40, y2 + 32, 280);
    let aQ = y;
    o.forEach((item) => {
      let y = aQ;
      buildNhan(vao, item.label, x2, y, 330);
      au(
        vao,
        item.name,
        item.options,
        (aU) =>
          item.options.length > 3
            ? [x2 + (aU % 2) * 150, y + 33 + Math.floor(aU / 2) * am]
            : [x2 + aU * 100, y + 33],
        (aU) => (item.name === "effects" && aU === 1 ? 2 : aU),
      );
      aQ += 33 + (item.options.length > 3 ? Math.ceil(item.options.length / 2) : 1) * am + 10;
    });
    let nut = buildNut({
      kieu: "nho",
      chu: AM_THANH,
      x: x2,
      y: aQ + 5,
      w: 130,
      khe: { x: 10, y: 30 },
      vao: vao,
      onBam: () => opts.openSound && opts.openSound(),
    });
    nut.classList.add("mtl-am-thanh");
    if (!opts.openSound) {
      nut.datTat(true);
    }
    buildI(vao);
  }
  function buildGiua(vao) {
    buildNhan(vao, p.label, x, y, 330);
    au(vao, "mobText", p.options, (aT) => [x + (aT % 2) * 150, y + 33 + Math.floor(aT / 2) * am]);
    let y2 = y + 127;
    buildNhan(vao, p.zoom, x, y2, 330);
    let aO = (aT) => {
        let index = values.indexOf(settings.get("mobZoom"));
        settings.set(
          "mobZoom",
          values[
            Math.max(0, Math.min(values.length - 1, (index < 0 ? values.indexOf(def) : index) + aT))
          ],
        );
        sync();
      },
      nut = buildNut({
        kieu: "nho",
        chu: p.zoomFar,
        x: x,
        y: y2 + 33,
        w: 110,
        vao: vao,
        onBam: () => aO(-1),
      }),
      giuaElement = buildT(vao, "", "mtl-giua mtl-so", x + 110, y2 + 39, 100),
      nut2 = buildNut({
        kieu: "nho",
        chu: p.zoomNear,
        x: x + 210,
        y: y2 + 33,
        w: 110,
        vao: vao,
        onBam: () => aO(1),
      });
    list2.push(() => {
      let setting = settings.get("mobZoom");
      giuaElement.textContent = setting + "%";
      nut.datTat(setting <= values[0]);
      nut2.datTat(setting >= values[values.length - 1]);
    });
    buildT(vao, p.hint, "mtl-phu mtl-xuong", x, y2 + 78, 320);
    ai(vao, "guideOff", n.find((item) => item.name === "guideOff").label, x, y2 + 135, {
      khe: khe,
    });
    buildNut({
      kieu: "nho",
      chu: SAP_XEP_DAY_NUT_SU_KIEN,
      x: x,
      y: y2 + 187,
      w: 300,
      khe: { x: 10, y: 10 },
      vao: vao,
      onBam: () => {
        win.an();
        bus.emit("thanh:sap-xep", {});
      },
    }).classList.add("mtl-sap-xep");
    buildNhan(vao, p.autoHide, x2, y, 330);
    au(vao, "mobAutoHide", p.autoHideOptions, (aT) => [x2, y + 33 + aT * am]);
    ai(vao, "mobFocus", p.focus[0], x2, y2, { khe: khe });
    buildT(vao, p.focus[1], "mtl-phu", x2 + 40, y2 + 32, 280);
    buildNhan(vao, p.blocks, x2, y2 + 76, 330);
    let record = { mobHideTask: "hideTaskTrack", mobHideTeam: "hideTeamInfo" };
    t.forEach(([first, chu], index) =>
      ax(
        vao,
        chu,
        x2 + (index % 2) * 170,
        y2 + 109 + Math.floor(index / 2) * am,
        first,
        record[first] || null,
      ),
    );
    buildI(vao);
  }
  function buildDungCanNhay(vao) {
    let text = api.TEXT;
    av(vao, text.move, x, y, "padMove", [
      [0, text.moveFree],
      [1, text.moveDir8],
    ]);
    av(vao, text.stick, x, y + 117, "padStick", [
      [0, text.stickFloat],
      [1, text.stickFixed],
    ]);
    buildNhan(vao, text.jump, x, y + 234, 330);
    buildSo(vao, x, y + 267, "padJump", 6, 20, 1, text.tiles.trim());
    av(vao, text.hold, x2, y, "padHold", [
      [1, text.holdOn],
      [0, text.holdOff],
    ]);
    av(vao, text.hand, x2, y + 117, "padHand", [
      [0, text.handRight],
      [1, text.handLeft],
    ]);
    let tick = getTick({
      chu: "Dùng cần để nhảy ở chế độ nhảy",
      x: x2,
      y: y + 234,
      khe: khe,
      vao: vao,
      onDoi: (aP) => X(aP),
    });
    tick.el.classList.add("mdk-dung-can-nhay");
    list2.push(() => tick.datBat(W()));
    buildNut({
      kieu: "nho",
      chu: SUA_BO_CUC_NUT,
      x: x2,
      y: y + 290,
      w: 200,
      khe: { x: 10, y: 10 },
      vao: vao,
      onBam: () => {
        win.an();
        api.openEdit();
      },
    }).classList.add("mdk-sua");
    buildI(vao);
  }
  function buildXuong(vao) {
    let text = api.TEXT;
    buildNhan(vao, text.pkMode, x, y, 330);
    as(
      vao,
      api.PK_MODES.map((item, index) => [index, item]),
      (aP) => [x + (aP % 2) * 150, y + 33 + Math.floor(aP / 2) * am],
      api.pkMode,
      (pkMode) => api.setPkMode(pkMode),
    );
    av(vao, text.pkLock, x, y + 159, "padPkLock", [
      [1, text.pkLockOn],
      [0, text.pkLockOff],
    ]);
    av(vao, text.chainBasic, x, y + 276, "padChainBasic", [
      [1, text.chainBasicOn],
      [0, text.chainBasicOff],
    ]);
    let list = [
      [0, null],
      [1, text.pkStop],
      [2, text.pkCounter],
    ];
    av(
      vao,
      text.pkAfk,
      x2,
      y,
      "padPkAfk",
      list.map(([first, second]) => [first, second || text.pkAfkGo]),
    );
    av(
      vao,
      text.pkPath,
      x2,
      y + 159,
      "padPkPath",
      list.map(([first, second]) => [first, second || text.pkPathGo]),
    );
    buildNhan(vao, text.chain, x2, y + 318, 330).classList.add("mtl-xuong");
    buildNut({
      kieu: "nho",
      chu: "Hướng dẫn PK",
      x: x,
      y: 625,
      w: 135,
      khe: { x: 10, y: 30 },
      vao: vao,
      onBam: () => {
        win.an();
        bus.emit("pk:guide", {});
      },
    }).classList.add("mdk-huong-dan-pk");
    buildNut({
      kieu: "nho",
      chu: text.chainSet,
      x: x2,
      y: y + 378,
      w: 170,
      khe: { y: 30 },
      vao: vao,
      onBam: () => {
        win.an();
        api.openChain();
      },
    }).classList.add("mdk-chuoi");
    buildI(vao);
  }
  function buildMoBug(vao) {
    A.slice(6).forEach((item, index) =>
      ai(vao, item.name, item.lines[0], x, y + index * am, { khe: khe }),
    );
    buildNut({
      kieu: "nho",
      chu: GUI_BUG,
      x: x2,
      y: y,
      w: 130,
      khe: { x: 10, y: 30 },
      vao: vao,
      onBam: () => aI(),
    }).classList.add("mtl-mo-bug");
    buildNut({
      kieu: "nho",
      chu: LABELS.char,
      x: x2,
      y: y + 62,
      w: 230,
      khe: { x: 10, y: 30 },
      vao: vao,
      onBam: () => opts && opts.leave("char"),
    }).classList.add("mtl-thoat-char");
    buildNut({
      kieu: "nho",
      chu: LABELS.logout,
      x: x2,
      y: y + 124,
      w: 170,
      khe: { x: 10, y: 30 },
      vao: vao,
      onBam: () => opts && opts.leave("logout"),
    }).classList.add("mtl-thoat-logout");
    let y2 = y + 5 * am + 10;
    buildNhan(vao, "Hiện trên màn hình (bỏ dấu để ẩn)", x, y2, 330);
    a4.forEach(([first, chu], index) => {
      let aS = index < 5 ? 0 : 1,
        tick = getTick({
          chu: chu,
          x: aS ? x2 : x,
          y: y2 + 33 + (aS ? index - 5 : index) * 37,
          khe: khe,
          vao: vao,
          onDoi: () => {
            a1(first, !a0(first));
            sync();
          },
        });
      tick.el.classList.add("mdk-tb-" + first);
      list2.push(() => tick.datBat(!a0(first)));
    });
    let y3 = y2 + 33 + 148;
    buildNut({
      kieu: "nho",
      chu: "Bật hết",
      x: x2,
      y: y3,
      w: 130,
      khe: { y: 10 },
      vao: vao,
      onBam: () => {
        a2(false);
        sync();
      },
    }).classList.add("mdk-tb-bat-het");
    buildNut({
      kieu: "nho",
      chu: "Tắt hết",
      x: x2 + 150,
      y: y3,
      w: 130,
      khe: { y: 10 },
      vao: vao,
      onBam: () => {
        a2(true);
        sync();
      },
    }).classList.add("mdk-tb-tat-het");
    buildI(vao);
  }
  function sync() {
    if (win && win.mo) {
      list2.forEach((item) => item());
    }
  }
  bus.on("settings:changed", sync);
  bus.on("pk:mode", sync);
  function buildCuaSo() {
    let record = {};
    bus.emit("cai-dat:pad", record);
    api = record.api || null;
    win = getWin({
      tieuDe: CAI_DAT,
      x: 268,
      y: 75,
      w: 744,
      h: 610,
      tieuDeW: 385,
      onDong: () => opts.sound("ui.close"),
    });
    win.el.classList.add("mtl-cua-so");
    buildBang({ x: 278, y: 162, w: 724, h: 513, vao: win.el });
    the = getThe({
      ds: LABELS2,
      x: 279,
      y: 117,
      kieu: "ngang",
      buoc: 136,
      vao: win.el,
      onChon: (aN) => aF(aN),
    });
    [buildPhu, buildGiua, buildDungCanNhay, buildXuong, buildMoBug].forEach((item, index) => {
      let paneElement = k("div", "mtl-pane hidden");
      win.el.append(paneElement);
      list.push(paneElement);
      if (api || index < 2 || index > 3) {
        item(paneElement);
      } else {
        the.hien(index, false);
      }
    });
  }
  function aF(aM) {
    ab = aM;
    the.datChon(aM);
    list.forEach((item, index) => item.classList.toggle("hidden", index !== aM));
  }
  function aG(aM) {
    if (!win) {
      buildCuaSo();
    }
    let aN = win.mo;
    win.hien();
    aF(aM);
    sync();
    if (!aN) {
      opts.sound("ui.open");
    }
  }
  function buildBug() {
    let win = getWin({
      tieuDe: GUI_BUG,
      x: 419,
      y: 84,
      w: 527,
      h: 575,
      tieuDeW: 300,
      onDong: () => opts.sound("ui.close"),
    });
    win.el.classList.add("mtl-bug");
    win.them(l(k("i", "mtl-i mtl-i-nen-phan-hoi"), { x: 439, y: 124, w: 487, h: 430 }));
    lines.forEach((line, index) => buildT(win.el, line, "mtl-vang", 452, 135 + index * 27, 466));
    let camElement = buildT(win.el, "", "mtl-cam", 452, 189, 330);
    buildT(win.el, lines2[0], "mtl-nhan", 459, 268, 75);
    buildT(win.el, lines2[1], "mtl-nhan", 459, 302, 75);
    let chon = 0,
      disabled = false,
      now = 0,
      neo = l(k("div", "mtl-loai mk-cham"), { x: 534, y: 266, w: 370, h: 30 });
    neo.dataset.vlTap = "1";
    let ngocElement = buildT(neo, "", "mtl-ngoc", 10, 2, 320);
    neo.append(l(k("i", "mtl-i mtl-i-mui-chon"), { x: 344, y: 10.5, w: 20, h: 10 }));
    neo.addEventListener("click", () => {
      if (!disabled) {
        buildLopThucDon({
          neo: neo,
          w: 370,
          chon: chon,
          ds: LABELS3.map((chu, index) => ({
            chu: chu,
            onBam: () => {
              chon = index;
              b0();
            },
          })),
        });
      }
    });
    win.them(neo);
    let input = getInput({
      x: 534,
      y: 300,
      w: 370,
      h: 30,
      toiDa: VALUE_40,
      khe: { y: 4 },
      vao: win.el,
    });
    input.el.classList.add("mtl-o-nhap");
    let noiDungElement = l(k("textarea", "mtl-noi-dung"), { x: 460, y: 339, w: 444, h: 193 });
    noiDungElement.maxLength = VALUE_120;
    noiDungElement.placeholder = I;
    win.them(noiDungElement);
    let rec = opts.rec,
      nut = buildNut({
        kieu: "to",
        chu: m.start,
        x: 439,
        y: 574,
        w: 150,
        h: 65,
        khe: { x: 18 },
        vao: win.el,
        onBam: () => rec && rec.toggle(),
      });
    nut.classList.add("mtl-rec");
    let nut2 = buildNut({
      kieu: "nho",
      chu: m.save,
      x: 800,
      y: 181,
      w: 100,
      h: 40,
      vao: win.el,
      onBam: () => rec && rec.download(),
    });
    nut2.classList.add("mtl-tai-ve");
    let nut3 = buildNut({
      kieu: "vang",
      chu: DONG_Y,
      x: 607.5,
      y: 574,
      w: 150,
      h: 65,
      khe: { x: 18 },
      vao: win.el,
      onBam: () => {
        let now2 = Date.now(),
          text = input.giaTri.trim(),
          text2 = noiDungElement.value.trim();
        if (!(
          disabled ||
          now2 - now < VALUE_1000 ||
          [...text].length < VALUE_6 ||
          [...text2].length < VALUE_6
        )) {
          now = now2;
          if (opts.sendBug(chon, text, text2)) {
            disabled = true;
            b0();
          }
        }
      },
    });
    nut3.classList.add("mtl-ok");
    let nut4 = buildNut({
      kieu: "to",
      chu: HUY,
      x: 776,
      y: 574,
      w: 150,
      h: 65,
      khe: { x: 18 },
      vao: win.el,
      onBam: () => reset(),
    });
    nut4.classList.add("mtl-huy");
    function b0() {
      ngocElement.textContent = LABELS3[chon];
      nut3.datTat(disabled);
      nut4.datTat(disabled);
    }
    function reset() {
      chon = 0;
      input.datGiaTri("");
      noiDungElement.value = "";
      disabled = false;
      b0();
    }
    function veRec(record2) {
      record = record2;
      let b4 = record2.state === "rec",
        flag = !!(rec && rec.supported);
      nut.datChu(b4 ? m.stop : m.start);
      nut.datTat(!flag || (record2.state !== "idle" && record2.state !== "done" && !b4));
      nut2.classList.toggle("hidden", record2.state !== "done");
      camElement.textContent = flag
        ? b4
          ? m.recording(record2.clock)
          : record2.state === "done"
            ? m.recorded(record2.clock)
            : ""
        : m.unsupported.split(".\x20")[0] + ".";
    }
    b0();
    veRec(record);
    return {
      w: win,
      ve: b0,
      veRec: veRec,
      reset: reset,
      mo: () => {
        if (!win.mo) {
          opts.sound("ui.open");
        }
        win.hien();
      },
      unlock: () => {
        disabled = false;
        b0();
      },
    };
  }
  function aI() {
    if (win && win.mo) {
      win.an();
    }
    if (!bug) {
      bug = buildBug();
    }
    bug.mo();
  }
  function close() {
    if (bug && bug.w.mo) {
      bug.w.an();
      opts.sound("ui.close");
    }
    if (win && win.mo) {
      win.an();
      opts.sound("ui.close");
    }
  }
  let win2 = {
      get el() {
        return win ? win.el : null;
      },
      get open() {
        return !!((win && win.mo) || (bug && bug.w.mo));
      },
      toggle: () => (win2.open ? close() : aG(0)),
      openTab(tab) {
        if (tab === "bug") {
          aI();
          return;
        }
        aG(NUMBERS[tab] !== undefined ? NUMBERS[tab] : 0);
      },
      close: close,
      sync: sync,
      bugSent: () => bug && bug.reset(),
      bugUnlock: () => bug && bug.unlock(),
      recSync: (aM) => {
        record = aM;
        if (bug) {
          bug.veRec(aM);
        }
      },
    },
    record2 = { win: win2, opts: null };
  bus.emit("settings:m", record2);
  opts = record2.opts;
  if (!opts) {
    throw new Error("settings:m: hệ thống cài đặt không trả lời (index.js)");
  }
}
export { buildT as dung };
