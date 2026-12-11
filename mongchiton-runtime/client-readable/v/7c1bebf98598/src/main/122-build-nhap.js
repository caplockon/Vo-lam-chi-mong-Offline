import "./121-chien-view.js";
import { c as VLCM_GAME_ADDR, d as agV } from "../login/login-scene-3d.js";
import { a as agX, d as agY } from "../core/session-guard.js";
import { d as emitLeaveAllow } from "../chat/chat-box.js";
import { t as kind5 } from "../core/core-packets.js";
import { o as ajy } from "../login/portal-login-panel.js";
import { e as ajH, f as getBox } from "../ui-kit/alert-dialog.js";
import { t as getSrc7, u as akp } from "../ui-kit/art-cache.js";
import { b as aks } from "../core/saved-login.js";
import { c as akt } from "../core/api-client.js";
import { a as akC } from "../core/event-bus.js";
import {
  e as akK,
  g as akL,
  j as akM,
  k as akN,
  l as akO,
  n as VLCM_O_CHON,
  q as akR,
  r as akS,
  v as split,
} from "../core/environment.js";
import { MayView, VALUE_100015 } from "./120-may-view.js";
import { ChienView } from "./121-chien-view.js";
var cell = { bg: false };
var VALUE_100016 = 1000;
var VALUE_0_54 = 0.5;
var VALUE_50018 = 500;
var VALUE_100005 = 10000;
var VALUE_416 = 4;
var CHANNEL_2 = 2;
function buildDa(reconnect) {
  return reconnect && reconnect.kicked
    ? "bi-da"
    : !reconnect || reconnect.wanted === null
      ? "chua"
      : reconnect.online
        ? "mo"
        : reconnect.timer !== null || reconnect.connecting || reconnect.reconnecting
          ? "noi-lai"
          : "mat";
}
function dut(event, parent, al3) {
  return (
    !!event &&
    event.source === parent &&
    al3.includes(event.origin) &&
    !!event.data &&
    event.data.vlcm === "o" &&
    typeof event.data.lenh == "string"
  );
}
function buildNhap(al1) {
  let win = al1.win || window;
  if (!akO(win)) {
    return null;
  }
  let { game, bus, renderer } = al1,
    parent = win.parent,
    al7 = () => akM(win.location.origin, al1.endpoints.frameOrigins),
    al8 = (alq) => akN(parent, al7(), alq),
    record = {
      taiKhoan: "",
      mp: 0,
      mpMax: 0,
      banDo: "",
      troChien: false,
      treoMay: false,
      man: "dang-nhap",
      lyDo: "",
    };
  bus.on("login:account", (payload) => {
    record.taiKhoan = (payload && payload.account) || "";
  });
  bus.on("login:tk", (payload) => {
    record.taiKhoan = (payload && payload.account) || record.taiKhoan;
  });
  bus.on("skill:mp", (payload) => {
    record.mp = payload.mp | 0;
    record.mpMax = payload.mpMax | 0;
  });
  bus.on("login:man", (payload) => {
    record.man = (payload && payload.man) || record.man;
  });
  bus.on("kick", (payload) => {
    record.lyDo = String((payload && payload.reason) || "").slice(0, 120);
  });
  bus.on("scene:enter", (payload) => {
    record.banDo = (payload && payload.name) || "";
    record.man = "trong-game";
    buildQuy();
  });
  bus.on("trochien:status", (payload) => {
    record.troChien = !!(payload && payload.status && payload.status.isRunning);
  });
  bus.on("auto:state", (payload) => {
    record.treoMay = !!(payload && payload.on);
  });
  let store = null,
    mayView = new MayView({
      send: (alq, alr) => al1.socket.send(alq, alr),
      daily: () => store,
      selfPlay: () => (game.auto && game.auto.selfPlay) || null,
      tuLamNv: () => (game.auto && game.auto.tuLamNv) || null,
      tasks: () => (game.tasks && game.tasks.store ? game.tasks.store.list() : null),
      level: () => (game.attr && game.attr.level) | 0,
    }),
    chienView = new ChienView({
      send: (alq, alr) => al1.socket.send(alq, alr),
      game: game,
      bo: mayView,
      alarm: (loai, alr) => buildDong(loai, alr),
      doiTc: (alq) => {
        try {
          let local = akL(win.localStorage),
            parsed = akS(local);
          parsed.tc.v = { ...parsed.tc.v, ...alq };
          local.setItem(VLCM_O_CHON, JSON.stringify(akR(parsed)));
        } catch {}
        al8({ lenh: "doi-tc", v: alq });
      },
    }),
    ald = () => {
      try {
        let alq = akS(akL(win.localStorage));
        mayView.dat(alq ? alq.viec : []);
        chienView.dat(alq ? alq.tc : null);
      } catch {
        mayView.dat([]);
      }
    };
  ald();
  win.addEventListener("storage", (event) => {
    if (event && event.key === akK(VLCM_O_CHON)) {
      ald();
    }
  });
  bus.on("daily:data", (payload) => {
    store = (payload && payload.store) || store;
    mayView.coDuLieu(payload && payload.what);
  });
  bus.on("scene:enter", () => {
    ald();
    mayView.batDau(performance.now());
    chienView.vaoGame(performance.now());
  });
  bus.on("self:info", () => {
    mayView.dung();
    chienView.roiGame();
  });
  bus.on("trochien:train", (payload) =>
    chienView.coTrain(payload, (game.attr && game.attr.level) | 0),
  );
  bus.on("trochien:treasure", (payload) => {
    if (chienView.baoBaoVat()) {
      buildDong("bao-vat", {
        cach: "bao-vat",
        ten: (payload && payload.name) || "",
        phamChat: (payload && payload.quality) | 0,
      });
    }
  });
  win.setInterval(() => {
    chienView.buoc(performance.now());
    mayView.buoc(performance.now());
  }, VALUE_100015);
  function ale() {
    try {
      let alq = aks(akL(win.localStorage));
      return alq ? { kenh: alq.channel | 0, nvId: alq.roleId | 0 } : { kenh: 0, nvId: 0 };
    } catch {
      return { kenh: 0, nvId: 0 };
    }
  }
  function alf() {
    try {
      let alq = akL(win.sessionStorage),
        alr = ajy((alq && alq.getItem(VLCM_GAME_ADDR)) || "");
      return alr ? alr.srv : 0;
    } catch {
      return 0;
    }
  }
  function snapshot() {
    let attr = game.attr || {},
      alr = game.self || {},
      ketNoi = buildDa(al1.mobile && al1.mobile.reconnect);
    return {
      lenh: "trang-thai",
      man: record.man,
      che: cell.bg ? "nen" : "xem",
      taiKhoan: record.taiKhoan,
      mayChu: alf(),
      ten: alr.name || "",
      cap: attr.level | 0,
      mau: attr.hp | 0,
      mauMax: attr.maxHp | 0,
      noiLuc: record.mp,
      noiLucMax: record.mpMax,
      banDo: record.banDo,
      troChien: record.troChien,
      treoMay: record.treoMay,
      ketNoi: ketNoi,
      lyDo: ketNoi === "bi-da" ? record.lyDo : "",
      ...ale(),
      dsKenh: agV.dsKenh,
      dsNv: agV.dsNv,
      nhac: agV.nhac,
      viec: mayView.tienDo(),
      tcChu: chienView.chu,
    };
  }
  let json = "";
  function flush(alq) {
    let alr = snapshot(),
      json2 = JSON.stringify(alr);
    if (alq || json2 !== json) {
      json = json2;
      al8(alr);
    }
  }
  win.setInterval(() => flush(false), VALUE_50018);
  let map = new Map();
  function buildDong(loai, alr) {
    let now = Date.now(),
      alu = loai + (alr.cach || "");
    if (!(now - (map.get(alu) || 0) < VALUE_100005)) {
      map.set(alu, now);
      al8({ lenh: "bao-dong", loai: loai, ...alr });
    }
  }
  bus.on("self:dead", () => buildDong("chet", {}));
  bus.on("pk:attacked", (payload) => {
    buildDong("bi-danh", { ten: (payload && payload.name) || "" });
    chienView.biDanh(performance.now());
  });
  let all = (alq) => {
    let id = game.self ? game.self.id : 0;
    if (
      alq &&
      id &&
      alq.attackerId === id &&
      alq.targetId !== id &&
      game.scene &&
      game.scene.chars
    ) {
      chienView.taDanh(
        game.scene.chars.get(alq.targetId),
        alq.dmg !== undefined ? performance.now() : 0,
      );
      return;
    }
    let char =
      alq && id && alq.targetId === id && alq.attackerId !== id && game.scene && game.scene.chars
        ? game.scene.chars.get(alq.attackerId)
        : null;
    if (char && char.kind === kind5) {
      chienView.biDanh(performance.now());
    } else {
      if (alq && id && alq.targetId === id && alq.attackerId !== id && alq.dmg !== undefined) {
        chienView.quaiDanh(performance.now(), char);
      }
    }
  };
  bus.on("combat:swing", all);
  bus.on("combat:hit", all);
  bus.on(
    "notice",
    (payload) => payload && payload.srv && chienView.thongBao(payload.text, performance.now()),
  );
  bus.on("chat:line", (payload) => {
    if (
      payload &&
      payload.channel === CHANNEL_2 &&
      !payload.system &&
      game.self &&
      payload.fromId !== game.self.id
    ) {
      buildDong("tin-rieng", {
        tu: payload.fromName || "",
        noiDung: String(payload.text || "").slice(0, 120),
      });
    }
  });
  bus.on("item:rare-drop", (payload) =>
    buildDong("do-quy", {
      cach: "rot",
      ten: (payload && payload.name) || "",
      phamChat: (payload && payload.quality) | 0,
    }),
  );
  let alm = false;
  win.setInterval(() => {
    let ketNoi = buildDa(al1.mobile && al1.mobile.reconnect);
    if (alm && ketNoi !== "mo") {
      buildDong("mat-ket-noi", { ketNoi: ketNoi, lyDo: ketNoi === "bi-da" ? record.lyDo : "" });
    }
    alm = ketNoi === "mo";
  }, VALUE_50018);
  let aln = false;
  function buildQuy() {
    let items = game.items;
    if (!(aln || !items || typeof items.onChange != "function" || !items.store)) {
      aln = true;
      items.onChange((alr, als) => {
        if (!(alr !== "added" || !Array.isArray(als))) {
          for (let alu of als) {
            if (alu && alu.quality >= VALUE_416) {
              let alv = items.store.def(alu.id);
              buildDong("do-quy", {
                cach: "nhat",
                ten: alv ? alv.name : "",
                phamChat: alu.quality,
              });
            }
          }
          if (items.store.freeSlots() <= 0) {
            buildDong("tui-day", {});
          }
        }
      });
    }
  }
  function setBg(alq) {
    if (cell.bg !== alq) {
      cell.bg = alq;
      renderer.bgDpr = alq ? VALUE_0_54 : 1 / 0;
      al1.socket.eager = alq || win.document.visibilityState === "hidden";
      bus.emit("audio:nen", { on: alq });
      al1.resize();
      flush(true);
    }
  }
  win.addEventListener("message", (event) => {
    if (!dut(event, parent, al7())) {
      return;
    }
    let lenh = event.data.lenh;
    if (event.data.chon && typeof event.data.chon == "object") {
      try {
        let als = akL(win.localStorage),
          json = JSON.stringify(akR(event.data.chon));
        if (als.getItem(VLCM_O_CHON) !== json) {
          als.setItem(VLCM_O_CHON, json);
          ald();
        }
      } catch {}
    }
    if (lenh === "nen") {
      setBg(true);
    } else {
      if (lenh === "xem") {
        setBg(false);
      } else {
        if (lenh === "hoi") {
          flush(true);
        }
      }
    }
  });
  al8({ lenh: "san-sang" });
  return { cell: cell, setBg: setBg, snapshot: snapshot, flush: flush, bo: mayView, tc: chienView };
}
var DONG_Y_ROI_KHOI = "Đồng ý rời khỏi?";
var VL_LEAVE_GUARD = "vlLeaveGuard";
var record = null;
function b7() {
  if (record) {
    record.disarm();
  }
}
function buildOk(root, al2) {
  let { bus } = al2,
    win = al2.win || window,
    history = win.history,
    ownerDocument = root.ownerDocument || win.document,
    record2 = { armed: false, disarm: disarm };
  record = record2;
  let box = null,
    al9 = (event) => {
      if (record2.armed) {
        event.preventDefault();
        event.returnValue = DONG_Y_ROI_KHOI;
        return DONG_Y_ROI_KHOI;
      }
    };
  win.addEventListener("beforeunload", al9);
  let ala = () => {
      let state = history && history.state;
      return !!(state && state[VL_LEAVE_GUARD]);
    },
    alb = () => {
      if (!(!history || typeof history.pushState != "function" || ala())) {
        try {
          history.pushState({ [VL_LEAVE_GUARD]: 1 }, "");
        } catch {}
      }
    };
  function alc() {
    record2.armed = true;
    alb();
  }
  function disarm() {
    record2.armed = false;
    ale();
  }
  function ale() {
    if (box) {
      let alh = box;
      box = null;
      alh.close();
    }
  }
  function buildOk() {
    if (!box) {
      box = getBox({
        root: root,
        cls: "leave",
        text: DONG_Y_ROI_KHOI,
        buttons: [
          { label: "Đồng ý", cls: "leave-ok", run: run },
          { label: "Hủy", cls: "leave-cancel" },
        ],
        onClose: () => {
          box = null;
        },
      });
    }
  }
  function run() {
    disarm();
    if (history && typeof history.go == "function" && history.length > 2) {
      history.go(-2);
      return;
    }
    if (typeof win.close == "function") {
      win.close();
    }
    (win.setTimeout || setTimeout)(() => {
      if (
        ownerDocument.visibilityState !== "hidden" &&
        win.location &&
        typeof win.location.reload == "function"
      ) {
        win.location.reload();
      }
    }, 300);
  }
  win.addEventListener("popstate", () => {
    if (record2.armed) {
      alb();
      buildOk();
    }
  });
  bus.on("scene:enter", alc);
  bus.on("kick", disarm);
  bus.on("leave:allow", disarm);
  bus.on("net:state", (payload) => {
    if (payload && payload.state === "closed") {
      disarm();
    }
  });
  return record2;
}
var file = "program526/skin/skin.tse";
var LABELS58 = ["ui.alert.bg", "ui.button.up", "ui.button.over", "ui.button.down"];
async function w7() {
  let version = "";
  if (split) {
    try {
      version = (await akp(file)).version;
    } catch {
      return [];
    }
  }
  return LABELS58.map((item) => getSrc7(file, item, version ? { version: version } : undefined));
}
var By = "Liên kết bị gián đoạn, F5 để thử lại.";
var v7 = "Liên kết kênh server thất bại, F5 để thử lại.";
var KET_NOI_LAI = "Kết nối lại";
var textContent3 = "Trò chơi đã có bản cập nhật, vui lòng tải lại trang";
var TAI_LAI = "Tải lại";
var DANG_CAP_NHAT_BAN_MOI = "Đang cập nhật bản mới…";
var DANG_KET_NOI_LAI = "Đang kết nối lại…";
var KHONG_KET_NOI_DUOC_TOI_MAY_CHU = "Không kết nối được tới máy chủ";
var Dy = (al1) => (ajH() ? al1.replace("F5 để thử lại", "hãy bấm Kết nối lại") : al1);
var images = [];
var T7 = false;
var root;
var box = null;
var text14 = null;
var element = null;
var eE = false;
var nE = false;
var Cp = false;
var sE = false;
var x7 = false;
async function wut() {
  if (!(T7 || typeof Image != "function")) {
    T7 = true;
    for (let src of await w7()) {
      let image = new Image();
      image.src = src;
      images.push(image);
    }
  }
}
function buildKick(element) {
  root = element;
  wut();
  akC.on("net:state", ({ state, reason, expected, text }) => {
    if (state === "closed") {
      if (expected) {
        return;
      }
      nE = true;
      if (eE) {
        buildLost();
      } else {
        if (!text && agY()) {
          buildRelog();
        } else {
          buildMsg(text || Dy(reason === KHONG_KET_NOI_DUOC_TOI_MAY_CHU && !sE ? v7 : By));
        }
      }
    } else {
      if (state === "open" || state === "connecting") {
        eE = nE = Cp = false;
        if (state === "open") {
          sE = true;
          rE();
        }
      }
    }
  });
  akC.on("net:relog", ({ state }) => {
    if (!x7) {
      if (state === "retry") {
        rE();
        buildRelog();
        return;
      }
      _7();
      if (state === "giveup") {
        buildMsg(Dy(sE ? By : v7));
      }
    }
  });
  akC.on("kick", ({ reason }) => {
    eE = true;
    _7();
    rE();
    if (agX(reason)) {
      Cp = true;
      if (
        emitLeaveAllow(() => {
          x7 = true;
          buildRelog(DANG_CAP_NHAT_BAN_MOI);
        })
      ) {
        return;
      }
      buildMsg(textContent3, TAI_LAI);
      return;
    }
    if (ajH()) {
      buildLost(reason);
      return;
    }
    if (reason) {
      getBox({ root: root, cls: "conn-kick", text: reason });
    }
    if (akt(reason)) {
      Cp = true;
      return;
    }
    if (nE || !reason) {
      buildLost();
    }
  });
}
function buildLost(reason = "") {
  if (Cp) {
    return;
  }
  Cp = true;
  let al2 = ajH();
  getBox({
    root: root,
    cls: "conn-lost",
    text: al2 && reason ? reason + "\x0a" + Dy(By) : Dy(By),
    buttons: al2 ? [buildReload()] : undefined,
    keys: al2 ? false : undefined,
  });
}
function buildReload(label = KET_NOI_LAI) {
  return {
    label: label,
    cls: "conn-reload",
    run: () => {
      b7();
      location.reload();
    },
  };
}
function buildMsg(textContent, taiLai) {
  if (box && box.isOpen && text14) {
    text14.textContent = textContent;
    return;
  }
  text14 = document.createElement("div");
  text14.className = "conn-msg";
  text14.textContent = textContent;
  box = getBox({
    root: root,
    cls: "conn",
    text: text14,
    keys: false,
    buttons: [buildReload(taiLai)],
  });
}
function buildRelog(textContent = DANG_KET_NOI_LAI) {
  if (!element) {
    element = document.createElement("div");
    element.className = "conn-relog";
    element.setAttribute("role", "status");
  }
  element.textContent = textContent;
  if (!element.isConnected) {
    root.appendChild(element);
  }
}
function _7() {
  if (element) {
    element.remove();
  }
}
function rE() {
  if (box) {
    box.close();
    box = null;
  }
}
export { VALUE_100016, buildKick, buildNhap, buildOk, cell };
