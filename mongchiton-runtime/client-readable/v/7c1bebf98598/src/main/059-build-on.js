import "./058-build-intro.js";
import {
  A as mode2,
  B as VALUE_235,
  C as VALUE_340,
  D as VALUE_417,
  E as l,
  F as m,
  H as p,
  J as r,
} from "../game/network-and-world.js";
import {
  a as readRecord14,
  b as readRecord15,
  c as readRecord16,
  d as readRecord17,
} from "../social/player-readers.js";
import { a as LABELS86, b as RUT_TPOINT, f as getTextContent10 } from "../shops/withdraw-tpoint.js";
import { c as getRoot2, l as buildIbtn, p as a7C } from "../ui-kit/drawer-controls.js";
import { a as a97 } from "../core/feature-registry.js";
import { b as getNode, g as buildAlert6 } from "../social/team-window-frame.js";
import { a as CENTER, c as buildTipsM } from "../guild/guild-window.js";
import { b as aiv } from "../core/data-fetch.js";
import { M as type8, N as VALUE_2427 } from "../ui-kit/art-loader.js";
import { a as buildTouch3 } from "../ui-kit/touch-mode.js";
import { d as ajP } from "../ui-kit/window-placement.js";
import { s as LABELS122, x as akr } from "../ui-kit/art-cache.js";
import { buildGray } from "./057-build-gray.js";
import { UF, buildIntro } from "./058-build-intro.js";
var DATA_DAZUO_JSON = "data/dazuo.json";
var LABELS29 = { 1: "ui.scene.shuangxiu.tip", 2: "ui.scene.liaoshang.tip" };
var VALUE_214 = 2;
var VALUE_810 = 8;
var VALUE_432 = 43;
var VALUE_06 = 0;
var VALUE_117 = 1;
var VALUE_215 = 2;
var VALUE_314 = 3;
a97({
  name: "dazuo",
  init(al1) {
    al1.addStyle("css/dazuo.css");
    let { scene, game, socket, bus } = al1,
      data = { text: {}, items: {}, soulCount: 1, superSoulCount: 1, dollTimes: 1 },
      al7 = p(data.text),
      visuals = UF(al1),
      intro = null,
      gray = null,
      list = [],
      record = { mode: mode2, partner: 0 },
      ald = null,
      label = "Xác nhận",
      label2 = "Hủy bỏ",
      alert = null;
    function alh(alE, alF) {
      alert = buildAlert6(
        al1.ui,
        [al7(alE)],
        [
          {
            label: label,
            run: () => {
              alert = null;
              alF();
            },
          },
          {
            label: label2,
            run: () => {
              alert = null;
            },
          },
        ],
        undefined,
        buildTouch3() ? label : undefined,
      );
    }
    if (Array.isArray(game.moveChecks)) {
      game.moveChecks.push((alE) => {
        let alF = record.mode === VALUE_235,
          alG = record.mode === VALUE_340 || record.mode === VALUE_417;
        if (!alF && !alG) {
          return false;
        }
        if (alert && alert.node.isConnected !== false) {
          return true;
        }
        let alH = () => game.passMove(alE),
          alI = () => (alG ? alh("#移动操作会打断疗伤，您确定要结束疗伤吗？", alH) : alH());
        if (alF) {
          alh("#移动操作会打断双修，您确定要结束双修吗？", alI);
        } else {
          alI();
        }
        return true;
      });
    }
    let record2 = {
        data: data,
        t: (alE) => al7(alE),
        send: (alE, alF) => socket.send(alE, alF),
        notice: (text, type = 0) => bus.emit("notice", { type: type, text: text }),
        charge: (alE) => visuals.charge(alE),
        requestPair: requestPair,
        sound: (alE) => bus.emit("audio:play", { id: alE ? "ui.open" : "ui.close" }),
      },
      set = new Set();
    function emitNotice(add, id) {
      let buff = data.buffs && data.buffs[id];
      if (add === set.has(id) || !buff) {
        return;
      }
      let store = game.buffBar ? game.buffBar.store : null;
      if (add) {
        set.add(id);
        if (store && typeof store.setExtra == "function") {
          let now = performance.now();
          store.setExtra(
            id,
            {
              id: id,
              icon: buff.icon,
              effect: 0,
              flags: 4,
              status: 0,
              group: 0,
              at: now,
              span: 0,
              endAt: 0,
              total: 0,
              value: 0,
            },
            { icon: buff.icon, name: buff.name, desc: buff.desc },
          );
        }
        let text = al7("Fight_BuffProxy#您获得了状态")
          .replace("$0", buff.name)
          .replace("$1", buff.short);
        bus.emit("notice", { type: type8, text: text, beQuan: true });
      } else {
        set.delete(id);
        if (store && typeof store.setExtra == "function") {
          store.setExtra(id, null);
        }
        bus.emit("notice", {
          type: type8,
          text: al7("Fight_BuffProxy#状态已消失").replace("$0", buff.name),
          beQuan: true,
        });
      }
    }
    let root = getRoot2("div", "dz-buttons hidden");
    al1.ui.append(root);
    let element = al1.ui.querySelector(".mr-biguan-btn");
    if (element) {
      element.classList.add("dz-bar-btn");
      root.append(element);
    }
    let aln = NaN,
      alo = NaN;
    function alp() {
      let main = scene.main;
      if (!main) {
        return;
      }
      let zoom = scene.r && scene.r.zoom > 0 ? scene.r.zoom : 1,
        alG = Math.round((main.tx * 25 - scene.camX) * zoom) - 100,
        alH = Math.round((main.ty * 25 - scene.camY + 45) * zoom);
      if (alG !== aln || alH !== alo) {
        aln = alG;
        alo = alH;
        root.style.left = alG + "px";
        root.style.top = alH + "px";
      }
    }
    function emitDazuoSelf(mode, partner) {
      if (mode === record.mode && partner === record.partner) {
        return;
      }
      let alG = record.mode !== mode2;
      for (let alI of m(record.mode, mode)) {
        emitNotice(alI.add, alI.id);
      }
      record.mode = mode;
      record.partner = partner;
      let alH = mode !== mode2;
      if (alG !== alH) {
        a7C(root, !alH || buildTouch3());
        aln = NaN;
        if (!alH && intro) {
          intro.search[1].close();
        }
      }
      alr();
      bus.emit("dazuo:self", { mode: mode, partner: partner });
    }
    function alr() {
      let main = scene.main,
        char = record.mode >= VALUE_235 ? scene.chars.get(record.partner) : null;
      if (!(!main || !char || char === main)) {
        if (record.mode === VALUE_417) {
          main.face(2 * main.tx - char.tx, 2 * main.ty - char.ty);
        } else {
          main.face(char.tx, char.ty);
        }
      }
    }
    function als(main, char) {
      return Math.hypot(char.px - main.px, char.py - main.py) <= VALUE_214 * 25;
    }
    function requestPair(kind, id) {
      let main = scene.main,
        char = scene.chars.get(id);
      if (!main || !char || char === main) {
        if (char !== main) {
          record2.notice(al7("#很抱歉，对方距离您过远"));
        }
        ald = null;
        return;
      }
      if (als(main, char)) {
        ald = null;
        socket.send(1001, (writer) => writer.u8(kind).u32(id));
        return;
      }
      let alI = game.approachPx(char.tx, char.ty, VALUE_214 * 25);
      if (alI === 0) {
        ald = null;
        socket.send(1001, (writer) => writer.u8(kind).u32(id));
        return;
      }
      let route = game.route;
      ald =
        alI === 1 && route
          ? {
              kind: kind,
              id: id,
              route: route,
              tx: char.tx,
              ty: char.ty,
              endX: route[route.length - 2],
              endY: route[route.length - 1],
            }
          : null;
    }
    function alv() {
      let main = scene.main,
        char = scene.chars.get(ald.id);
      if (!main || !char || char.dead || main.dead) {
        ald = null;
        return;
      }
      if (game.route !== null && game.route !== ald.route) {
        ald = null;
        return;
      }
      if (char.tx !== ald.tx || char.ty !== ald.ty) {
        requestPair(ald.kind, ald.id);
        return;
      }
      if (main.moving) {
        return;
      }
      let { kind, id, endX, endY } = ald;
      ald = null;
      if (main.tx === endX && main.ty === endY) {
        socket.send(1001, (writer) => writer.u8(kind).u32(id));
      }
    }
    function sitBlockedByWater() {
      let main = scene.main,
        grid = scene.grid;
      return !main || !grid || (grid.cell(main.tx, main.ty) & 8) === 0
        ? false
        : (record2.notice(al7("#在水中禁止此操作！")), true);
    }
    scene.hooks.update.push(function () {
      let main = scene.main;
      if (!main) {
        emitDazuoSelf(mode2, 0);
        return;
      }
      if (main.sitting && !main.sitBroken && !main.dead) {
        let alF = l(main.look);
        emitDazuoSelf(alF.mode, alF.partner);
        if (!buildTouch3()) {
          alp();
        }
      } else {
        emitDazuoSelf(mode2, 0);
      }
      if (ald !== null) {
        alv();
      }
    });
    let map = new Map();
    function aly(key) {
      let alF = map.get(key);
      if (alF) {
        alF.remove();
        map.delete(key);
      }
    }
    function buildTip(record) {
      let key = record.kind + ":" + record.id;
      aly(key);
      if (map.size >= VALUE_810) {
        aly(map.keys().next().value);
      }
      let node = getNode("tm-tip dz-tip", "", () => {
          aly(key);
          intro.openInvite(record);
        }),
        root = getRoot2("span", "tm-art tm-tip-img", record.name);
      akr(root, LABELS122.UI, LABELS29[record.kind]).then(
        (result) => result && root.classList.add("has-art"),
      );
      node.append(root);
      buildTipsM(CENTER, node, al1.ui);
      map.set(key, node);
    }
    function buildBarBtn() {
      intro = buildIntro(al1, record2);
      gray = buildGray(al1, record2);
      let ibtn = buildIbtn(
        { skin: "shuangxiuButton" },
        r(al7("ButtonContainer#进入双人同时打坐修炼状态")),
        () => intro.search[1].toggle(),
      );
      ibtn.classList.add("dz-bar-btn");
      ibtn.style.left = VALUE_06 * VALUE_432 + "px";
      let ibtn2 = buildIbtn({ skin: "liangshangButton" }, "", () => intro.search[2].toggle());
      ibtn2.classList.add("dz-bar-btn");
      ibtn2.style.left = VALUE_215 * VALUE_432 + "px";
      let emitNotice2 = (alJ, alK) => () => {
          let record = { handled: false };
          bus.emit(alJ, record);
          if (!record.handled) {
            bus.emit("notice", { type: 1, text: alK + " chưa mở ở bản này" });
          }
        },
        ibtn3 = buildIbtn({ skin: "xinfaButton" }, "", emitNotice2("dazuo:xinfa", "Tâm Pháp"));
      ibtn3.classList.add("dz-bar-btn");
      ibtn3.style.left = VALUE_117 * VALUE_432 + "px";
      let ibtn4 = buildIbtn(
        { skin: "guajiButton" },
        al7("ButtonContainer#进入在线自动挂机战斗状态"),
        emitNotice2("dazuo:afk", "Treo Máy"),
      );
      ibtn4.classList.add("dz-bar-btn");
      ibtn4.style.left = VALUE_314 * VALUE_432 + "px";
      root.append(ibtn, ibtn3, ibtn2, ibtn4);
      for (let alJ of list) {
        alJ();
      }
      list = [];
      for (let alK of m(mode2, record.mode)) {
        emitNotice(alK.add, alK.id);
      }
    }
    let map2 = new Map(),
      alC = 300 * 1000,
      alD = (alE) => (intro ? alE() : list.push(alE));
    socket.on(1010, (reader) => {
      let record = readRecord14(reader);
      if (!reader.bad && (record.kind === 1 || record.kind === 2)) {
        alD(() => intro.search[record.kind].onList(record.page, record.rows));
      }
    });
    socket.on(1011, (reader) => {
      let record = readRecord15(reader);
      if (reader.bad || (record.kind !== 1 && record.kind !== 2)) {
        return;
      }
      let trochien = game.trochien;
      if (record.kind === 1 && trochien && trochien.blockShuangXiuSpam) {
        socket.send(1002, (writer) => writer.u8(1).u32(record.id).u8(0).u8(1));
        let now = Date.now();
        if (now - (map2.get(record.id) || 0) >= alC) {
          map2.set(record.id, now);
          bus.emit("notice", {
            type: VALUE_2427,
            text:
              "Đã chặn lời mời song tu của " +
              record.name +
              " (Trợ Chiến › Tổng quát › Chặn mời song tu liên tục)",
          });
        }
        return;
      }
      alD(() => buildTip(record));
    });
    socket.on(1012, (reader) => {
      let record = readRecord16(reader);
      if (!reader.bad) {
        alD(() => gray.onDoll(record));
      }
    });
    socket.on(1013, (reader) => {
      let record = readRecord17(reader);
      if (!reader.bad) {
        bus.emit("dazuo:treat", record);
      }
    });
    bus.on("dazuo:pair", (payload) => {
      if (!(!payload || !intro || !game.self || !(payload.id > 0) || payload.id === game.self.id)) {
        payload.handled = true;
        requestPair(payload.kind === "heal" ? 2 : 1, payload.id);
      }
    });
    bus.on("self:info", () => {
      ald = null;
      for (let key of [...map.keys()]) {
        aly(key);
      }
      if (intro) {
        intro.closeAll();
        gray.closeAll();
      }
    });
    bus.on("scene:loading", ({ progress }) => {
      if (progress < 0.1) {
        ald = null;
      }
    });
    aiv(DATA_DAZUO_JSON)
      .then((result) => {
        Object.assign(data, result);
        al7 = p(data.text);
        buildBarBtn();
      })
      .catch((error) => {
        bus.emit("notice", { type: 1, text: "Không nạp được dữ liệu đả toạ: " + error.message });
      });
    game.dazuo = {
      self: record,
      visuals: visuals,
      requestPair: requestPair,
      sitBlockedByWater: sitBlockedByWater,
      get panels() {
        return intro;
      },
      get doll() {
        return gray;
      },
      waiting: map,
    };
  },
});
var VALUE_101 = 101;
var VALUE_30011 = 300;
var VALUE_10005 = 1000;
var VALUE_6007 = 600;
var VALUE_216 = 2;
var yl = Object.freeze({
  bagPc: "Túi đồ",
  bagMk: "Túi Đồ",
  bagWin: "Hành lý",
  ok: LABELS86["确定"],
  all: "Tất cả",
});
var TIEP3 = "Tiếp";
var BO_QUA3 = "Bỏ qua";
var XONG3 = "Xong";
var buildOn6 = () => document.documentElement.classList.contains("mk-on");
function Qx(al1, sel) {
  let element = al1.querySelector(sel);
  return element && element.getClientRects().length > 0 ? element : null;
}
var jx = (tpoint) =>
  "{link# color:ffcc00, type:a}" +
  getTextContent10(Math.floor(Math.max(0, tpoint))) +
  " TPoint{/link}";
var Ds = [
  {
    pc: { sel: ".hud-fn-backpack", side: "top" },
    mk: { sel: ".mkh-i-tui-do", side: "top" },
    text: (al1, al2) =>
      "Nạp xong, TPoint nằm trong Ví: " +
      jx(al1.state.tpoint) +
      "\nBấm " +
      (al2 ? yl.bagMk : yl.bagPc + " (phím B)") +
      " để mở " +
      yl.bagWin +
      ", rút TPoint về nhân vật.",
    done: (al1, al2) => !!Qx(al1, al2 ? ".mhl-hanh-ly .mhl-rut-nut" : ".it-bag .mall-bag-withdraw"),
  },
  {
    pc: { sel: ".it-bag .mall-bag-withdraw", side: "left" },
    mk: { sel: ".mhl-hanh-ly .mhl-rut-nut", side: "left" },
    text: () => "Bấm vào đây để mở bảng Rút TPoint.",
    done: (al1, al2) => !!Qx(al1, al2 ? ".mhl-rut .mnb-rut-so" : ".mall-wd .mall-wd-bal"),
  },
  {
    pc: { sel: ".mall-wd .mall-wd-bal", side: "left" },
    mk: { sel: ".mhl-rut .mnb-rut-so", side: "bottom", dx: "mid", at: 30, gap: 50 },
    text: (al1) =>
      "TPoint vừa nạp nằm ở đây: " + jx(al1.state.tpoint) + "\ncó thể rút về nhân vật.",
    next: true,
  },
  {
    pc: { sel: ".mall-wd .mall-wd-inrow", side: "left" },
    mk: { sel: ".mhl-rut .mnb-rut-nhap", side: "bottom", dx: "mid", at: 30, gap: 50 },
    text: (al1, al2) =>
      "Nhập số TPoint cần rút" +
      (al1.state.min > 0 ? " (tối thiểu " + jx(al1.state.min) + ")" : "") +
      "." +
      (al2 ? "" : "\nBấm " + yl.all + " để rút hết."),
    next: true,
  },
  {
    pc: { sel: ".mall-wd .mall-wd-submit", side: "left" },
    mk: { sel: ".mhl-rut .mnb-rut-dongy", side: "top" },
    text: (al1, al2) =>
      (al2
        ? "Bấm " + yl.ok + " rồi xác nhận " + yl.ok + " lần nữa."
        : "Bấm " + RUT_TPOINT + " rồi chọn " + yl.ok + ".") +
      "\nTPoint về " +
      yl.bagWin +
      " của nhân vật ngay.",
    last: true,
  },
];
function qF(al1, withdraw) {
  let al3 = al1.ui,
    al4 = -1,
    value2 = 0,
    timer = 0,
    timer2 = 0,
    al8 = false,
    al9 = () => al1.game.guide && al1.game.guide.view,
    ala = () => al1.game.guide && al1.game.guide.book,
    alb = (all) => al3.querySelector((buildOn6() ? all.mk : all.pc).sel);
  function hold() {
    let all = Ds[al4],
      alm = all && alb(all);
    if (!alm) {
      return false;
    }
    let aln = ajP();
    return aln.length > aln.findIndex((item) => item.contains(alm)) + 1;
  }
  function ald() {
    if (!(al4 < 0)) {
      al4 = -1;
      clearInterval(timer);
      timer = 0;
      document.removeEventListener("pointerdown", alh, true);
      if (al9()) {
        al9().hide(VALUE_101);
      }
    }
  }
  let ale = () =>
    Ds.map((item, index) => index).filter(
      (item) => item >= value2 && (!Ds[item].when || Ds[item].when(withdraw)),
    );
  function alf(value2) {
    let alm = buildOn6(),
      aln = value2;
    for (
      ;
      aln < Ds.length &&
      ((Ds[aln].when && !Ds[aln].when(withdraw)) || (Ds[aln].done && Ds[aln].done(al3, alm)));
    ) {
      aln++;
    }
    if (aln >= Ds.length) {
      ald();
      return;
    }
    al4 = aln;
    let alo = Ds[aln],
      alp = ale(),
      buttons = [];
    if (alo.next) {
      buttons.push({ label: TIEP3, run: () => alf(al4 + 1) });
    }
    buttons.push({ label: alo.last ? XONG3 : BO_QUA3, run: ald });
    al9().show(VALUE_101, alo.text(withdraw, alm), {
      anchor: alm ? alo.mk : alo.pc,
      title: "Hướng dẫn Rút TPoint",
      no: alp.indexOf(aln) + 1,
      total: alp.length,
      glow: true,
      buttons: buttons,
      onClose: ald,
      hold: hold,
      onLost: () =>
        Ds[al4] && Ds[al4].done && Ds[al4].done(al3, buildOn6()) ? alf(al4 + 1) : ald(),
    });
  }
  function alg() {
    let all = Ds[al4];
    if (all && all.done && all.done(al3, buildOn6())) {
      alf(al4 + 1);
    }
  }
  function alh(all) {
    let target = all.target,
      aln = Ds[al4];
    if (
      !aln ||
      al3.querySelector(".tci-wrap") ||
      hold() ||
      (target instanceof Element && target.closest(".lead-tip, .vl-alert"))
    ) {
      return;
    }
    let alo = alb(aln);
    if (alo && alo.contains(target)) {
      if (aln.last) {
        setTimeout(ald, 0);
      }
      return;
    }
    ald();
  }
  function start(value22 = 0) {
    if (al9()) {
      ald();
      value2 = value22;
      alf(value22);
      if (!(al4 < 0)) {
        timer = setInterval(alg, VALUE_30011);
        document.addEventListener("pointerdown", alh, true);
      }
    }
  }
  function alj() {
    let all = ala(),
      alm = buildOn6();
    return !!(
      all &&
      all.loaded &&
      ajP().length === 0 &&
      !al3.querySelector(".tci-wrap, .vl-alert, .lead-btns") &&
      Qx(al3, (alm ? Ds[0].mk : Ds[0].pc).sel)
    );
  }
  function alk() {
    let all = 0;
    clearInterval(timer2);
    timer2 = setInterval(() => {
      let state = withdraw.state;
      if (!(state.available && state.open && state.tpoint > 0) || ++all > VALUE_6007) {
        clearInterval(timer2);
        timer2 = 0;
        return;
      }
      if (al4 < 0 && alj()) {
        clearInterval(timer2);
        timer2 = 0;
        if (ala().mark(101)) {
          start(0);
        }
      }
    }, VALUE_10005);
  }
  withdraw.onChange((all) => {
    if (all === "reset") {
      al8 = false;
      clearInterval(timer2);
      timer2 = 0;
      ald();
      return;
    }
    let state = withdraw.state;
    if (all === "balance" && !al8 && state.available && state.open && state.tpoint > 0) {
      al8 = true;
      alk();
    }
  });
  return {
    start: start,
    stop: ald,
    get step() {
      return al4;
    },
    replay: () => start(VALUE_216),
  };
}
export { qF };
