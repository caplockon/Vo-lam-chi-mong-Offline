import "./109-danh-cho-dien-thoai.js";
import { a as a97 } from "../core/feature-registry.js";
import { a as aif } from "../ui-kit/title-tooltip.js";
import { I as aiH } from "../core/core-packets.js";
import { H as type6 } from "../ui-kit/art-loader.js";
import { r as VALUE_2_2, u as ak6, v as ak7 } from "../ui-kit/window-placement.js";
import { s as akT } from "../core/environment.js";
import { xa } from "./015-scene-view.js";
import { NUMBERS28, PACKET10, PACKET9 } from "./081-build-mode-kuafu.js";
import { DANH_CHO_DIEN_THOAI, LABELS53, P$, VALUE_519, dct } from "./109-danh-cho-dien-thoai.js";
a97({
  name: "channel",
  init(al1) {
    let { bus, socket, game } = al1;
    al1.addStyle("css/channel.css");
    aiH[PACKET9.List] = "C.ChannelList";
    aiH[PACKET9.Change] = "C.ChannelChange";
    aiH[PACKET10.List] = "S.ChannelList";
    aiH[PACKET10.Info] = "S.ChannelInfo";
    aiH[PACKET10.MaintIP] = "S.MaintIP";
    aiH[PACKET10.MapCount] = "S.MapCount";
    game.channel = { id: 0, name: "" };
    let element = document.createElement("div");
    element.className = "ch-menu hidden";
    let element2 = document.createElement("div");
    element2.className = "ch-menu-list";
    element.append(element2);
    al1.ui.append(element);
    let al7 = null;
    bus.on("channel:m-noi", (payload) =>
      Object.assign(payload, {
        menu: element,
        dat: (alk) => {
          al7 = alk;
        },
        doi: (id) => sendChange(id),
      }),
    );
    let al8 = false,
      record = { x: 0, y: 0 },
      ala = false,
      record2 = { ids: [], phoneOK: true, why: "" },
      map = new Map(),
      ald = () => {
        if (al8) {
          al8 = false;
          element.classList.add("hidden");
          if (al7) {
            al7(null);
          }
        }
      };
    document.addEventListener(
      "pointerdown",
      (event) => {
        record = { x: event.clientX || 0, y: event.clientY || 0 };
        if (al8 && !al7 && !element.contains(event.target)) {
          ald();
        }
      },
      true,
    );
    let emitNotice = (text) => bus.emit("notice", { type: type6, text: text }),
      map2 = new Map(),
      alg = 30000,
      sendChange = (id, alk = false) => {
        if (alk) {
          let all = map2.get(id);
          if (all !== undefined && Date.now() - all < alg) {
            return;
          }
        }
        if (id === game.channel.id) {
          emitNotice(LABELS53["MainUI_MainUIMediator#您已经在此分线"]);
          return;
        }
        if (!record2.phoneOK && record2.ids.includes(id)) {
          bus.emit("notice", { type: 1, text: dct(map.get(id) || "Kênh " + id, record2.why) });
          return;
        }
        emitNotice(LABELS53["正在准备切线..."]);
        map2.set(id, Date.now());
        socket.send(PACKET9.Change, (writer) => writer.u8(id));
      },
      buildMenuItem = (alj, list, all) => {
        if (al7) {
          al8 = true;
          al7({
            tenMay: akT.tenMay || (alj > 0 ? "Máy chủ " + alj : ""),
            dangO: game.channel.name,
            items: P$(alj, list, game.channel.id, all, record2).slice(1),
          });
          return;
        }
        for (; element2.firstChild;) {
          element2.removeChild(element2.firstChild);
        }
        for (let als of P$(alj, list, game.channel.id, all, record2)) {
          let button = document.createElement("button");
          button.type = "button";
          button.className = "ch-menu-item " + als.tone;
          button.textContent = als.label;
          if (als.mobile) {
            aif(button, DANH_CHO_DIEN_THOAI);
          }
          if (als.enabled) {
            button.addEventListener("click", () => {
              ald();
              sendChange(als.id);
            });
          } else {
            button.disabled = true;
          }
          element2.append(button);
        }
        al8 = true;
        element.classList.remove("hidden");
        let offsetWidth = element.offsetWidth || 89,
          offsetHeight = element.offsetHeight || element2.children.length * 20 + 14,
          innerWidth = typeof window < "u" ? window.innerWidth : 0,
          innerHeight = typeof window < "u" ? window.innerHeight : 0,
          alq =
            innerWidth > 0 && record.x + VALUE_519 + offsetWidth > innerWidth
              ? record.x - VALUE_519 - offsetWidth
              : record.x + VALUE_519,
          alr =
            innerHeight > 0 && record.y + VALUE_519 + offsetHeight > innerHeight
              ? record.y - VALUE_519 - offsetHeight
              : record.y + VALUE_519;
        element.style.left = Math.max(0, alq) + "px";
        element.style.top = Math.max(0, alr) + "px";
        ak6(element, null, { dip: VALUE_2_2 });
      };
    bus.on("hud:button", (payload) => {
      if (payload.name === "line") {
        payload.handled = true;
        if (game.xserver && game.xserver.onHost) {
          bus.emit("notice", { type: 1, text: LABELS53["跨服服务器中，禁用此功能"] });
          return;
        }
        if (al8 && !al7) {
          ald();
          return;
        }
        ala = true;
        socket.send(PACKET9.List);
      }
    });
    bus.on("channel:change", (payload) => {
      let id = payload ? payload.id | 0 : 0;
      if (!(id <= 0)) {
        if (game.xserver && game.xserver.onHost) {
          bus.emit("notice", { type: 1, text: LABELS53["跨服服务器中，禁用此功能"] });
          return;
        }
        sendChange(id, true);
      }
    });
    socket.on(PACKET10.List, (reader) => {
      let alk = reader.i32(),
        list = [];
      for (let alo = reader.u8(); alo > 0 && !reader.bad; alo--) {
        list.push({ id: reader.u8(), name: reader.str(), count: reader.i32() });
      }
      let alm = !reader.bad && reader.left >= 4 ? reader.i32() : 0,
        record = { ids: [], phoneOK: true, why: "" };
      if (!reader.bad && reader.left >= 1) {
        for (let alp = reader.u8(); alp > 0 && !reader.bad; alp--) {
          record.ids.push(reader.u8());
        }
        record.phoneOK = reader.left >= 1 ? reader.u8() === 1 : true;
        record.why = reader.left >= 2 ? reader.str() : "";
      }
      if (!(reader.bad || !ala)) {
        record2 = record;
        for (let alq of list) {
          map.set(alq.id, alq.name);
        }
        ala = false;
        buildMenuItem(alk, list, alm);
      }
    });
    socket.on(PACKET10.Info, (reader) => {
      let id = reader.u8(),
        name = reader.str(),
        alm = reader.u8(),
        mobile = !reader.bad && reader.left >= 1 ? reader.u8() === 1 : false;
      if (!reader.bad) {
        game.channel = { id: id, name: name, mobile: mobile };
        ald();
        bus.emit("self:channel", { id: id, name: name, mobile: mobile });
        if (alm === NUMBERS28.Changed) {
          map2.clear();
          emitNotice(LABELS53["您已切线至："] + name);
        } else {
          if (alm === NUMBERS28.Routed) {
            emitNotice("Kênh đã chọn đang đầy, bạn được đưa sang " + name);
          }
        }
      }
    });
    socket.on(PACKET10.MaintIP, (reader) => {
      let alk = reader.u8() === 1;
      if (!reader.bad) {
        bus.emit("self:maintip", { on: alk });
      }
    });
    socket.on(PACKET10.MapCount, (reader) => {
      let count = reader.u16();
      if (!reader.bad) {
        bus.emit("map:count", { count: count });
      }
    });
    bus.on("self:info", () => {
      ala = false;
      ald();
      bus.emit("self:maintip", { on: false });
    });
  },
});
var LABELS55 = Object.freeze({
  地图传送: "Truyền tống",
  取消: "Hủy",
  "坐骑神丹将被当前出战坐骑食用，确定使用坐骑神丹吗？":
    "Tọa Kỵ Thần Đan sẽ được thú cưỡi hiện tại ăn, đồng ý dùng?",
  使用后可以将提升坐骑为橙色传说品级:
    "Sau khi dùng có thể thăng cấp thú cưỡi đến cấp cam (Truyền Thuyết)",
  "MapPortalPanel#地图名称":
    "<textformat leading='4'>Bản đồ:<br>Giới hạn:<br>Loại quái:<br>Cấp luyện:<br>Loại BOSS:<br>Xuất hiện:<br>Vật phẩm:</textformat>",
  "MapPortalPanel#元宝传送": "Dùng tpoint đến",
  "MapPortalPanel#徒步前往": "Chạy bộ",
  "MapPortalPanel#快速传送到此地吗": "Bạn trả $0 TPoint để truyền tống đến nơi này?",
  "MapPortalPanel#VIP用户无需元宝即可传送到此地": "Có Võ Lâm Lệnh đến ngay không tốn tpoint!",
});
var PACKET17 = Object.freeze({ FlyAsk: 2040, Fly: 2041 });
var _C = Object.freeze({ FlyInfo: 2060 });
var NUMBERS56 = Object.freeze({ Pay: 0, Free: 1, None: 2 });
function readRecord212(reader) {
  return { sceneId: reader.i32(), gold: reader.i32(), status: reader.u8() };
}
function uct(al1) {
  return String(al1)
    .replace(/<\/?textformat[^>]*>/g, "")
    .split(/<br\s*\/?>/);
}
function fct(scene) {
  let al2 = scene || {},
    info = al2.info || {},
    restrict = Number.isFinite(info.restrict) ? info.restrict : al2.levelLimit || 0;
  return [
    al2.name || "",
    String(restrict),
    info.monst || "",
    info.desc || "",
    info.bossName || "",
    info.time || "",
    "",
  ];
}
function getTextContent28(gold, status) {
  return status === NUMBERS56.None
    ? ""
    : status === NUMBERS56.Free
      ? LABELS55["MapPortalPanel#VIP用户无需元宝即可传送到此地"]
      : LABELS55["MapPortalPanel#快速传送到此地吗"].replace("$0", String(gold));
}
function ta(al1, className, textContent = "") {
  let element = document.createElement(al1);
  element.className = className;
  if (textContent !== "") {
    element.textContent = textContent;
  }
  return element;
}
function uy(className, textContent, al3) {
  let al4 = ta("button", className, textContent);
  al4.type = "button";
  al4.addEventListener("click", () => {
    al4.blur();
    al3();
  });
  return al4;
}
var PortalView = class {
  constructor(al1, deps) {
    this.deps = deps;
    this.sceneId = 0;
    this.visible = false;
    this.root = ta("div", "iu-portal hidden");
    let portalHeadElement = ta("div", "iu-portal-head iu-skin");
    portalHeadElement.append(ta("span", "iu-portal-title", LABELS55["地图传送"]));
    let portalCloseElement = uy("iu-portal-close", "", () => this.hide());
    portalCloseElement.setAttribute("aria-label", "Đóng");
    portalHeadElement.append(portalCloseElement);
    let portalBodyElement = ta("div", "iu-portal-body iu-skin");
    this.keys = ta("div", "iu-portal-keys");
    for (let textContent of uct(LABELS55["MapPortalPanel#地图名称"])) {
      this.keys.append(ta("div", "iu-portal-line", textContent));
    }
    this.vals = ta("div", "iu-portal-vals");
    this.tip = ta("div", "iu-portal-tip");
    this.payBtn = uy("iu-btn2 iu-portal-pay", LABELS55["MapPortalPanel#元宝传送"], () =>
      this.choose(this.deps.onFly),
    );
    this.walkBtn = uy("iu-btn2 iu-portal-walk", LABELS55["MapPortalPanel#徒步前往"], () =>
      this.choose(this.deps.onWalk),
    );
    this.cancelBtn = uy("iu-btn2 iu-portal-cancel", LABELS55["取消"], () => this.hide());
    portalBodyElement.append(
      ta("div", "iu-portal-art"),
      this.keys,
      this.vals,
      this.tip,
      this.payBtn,
      this.walkBtn,
      this.cancelBtn,
    );
    this.root.append(portalHeadElement, portalBodyElement);
    al1.append(this.root);
    this.enableDrag(portalHeadElement);
  }
  choose(onFly) {
    let sceneId = this.sceneId;
    this.hide();
    if (sceneId > 0) {
      onFly(sceneId);
    }
  }
  show(al1) {
    this.sceneId = al1.sceneId;
    this.vals.textContent = "";
    for (let textContent of fct(al1.scene)) {
      this.vals.append(ta("div", "iu-portal-line", textContent));
    }
    this.tip.textContent = getTextContent28(al1.gold, al1.status);
    this.payBtn.disabled = al1.status === NUMBERS56.None;
    this.root.style.left = "";
    this.root.style.top = "";
    this.visible = true;
    this.root.classList.remove("hidden");
    ak7(this.root);
  }
  hide() {
    if (this.visible) {
      this.visible = false;
      this.sceneId = 0;
      this.root.classList.add("hidden");
    }
  }
  enableDrag(al1) {
    let record = null;
    al1.addEventListener("pointerdown", (event) => {
      if (event.button !== 0 || (event.target && event.target.tagName === "BUTTON")) {
        return;
      }
      let rect = this.root.getBoundingClientRect();
      record = { dx: event.clientX - rect.left, dy: event.clientY - rect.top };
      al1.setPointerCapture(event.pointerId);
    });
    al1.addEventListener("pointermove", (event) => {
      if (!record) {
        return;
      }
      let rect = this.root.getBoundingClientRect(),
        al6 = Math.min(
          Math.max(event.clientX - record.dx, 40 - rect.width),
          window.innerWidth - 40,
        ),
        al7 = Math.min(Math.max(event.clientY - record.dy, 0), window.innerHeight - 25);
      this.root.style.left = al6 + "px";
      this.root.style.top = al7 + "px";
    });
    let al3 = () => {
      record = null;
    };
    al1.addEventListener("pointerup", al3);
    al1.addEventListener("pointercancel", al3);
  }
};
var VALUE_40005 = 4000;
var VALUE_80005 = 8000;
var ID_80000 = 80000;
var ID_990804 = 990804;
var NUMBERS57 = [
  20002, 20010, 20006, 20009, 20003, 20004, 20005, 20007, 20001, 20015, 20011, 20012, 20013, 20014,
  20212,
];
function yct(graph, from, sceneId, level) {
  let al5 = (from) => {
      let al9 = xa(graph, from, sceneId, { level: level });
      return al9.ok ? al9.hops.length : -1;
    },
    al6 = al5(from);
  if (al6 < 0) {
    al6 = 1 / 0;
  }
  let from2 = 0;
  for (let from3 of NUMBERS57) {
    let scene = graph.scenes.get(from3);
    if (from3 === from || !scene) {
      continue;
    }
    let ala = al5(from3);
    if (ala >= 0 && (ala < al6 || (ala === al6 && from2 !== 0 && from3 < from2))) {
      from2 = from3;
      al6 = ala;
    }
  }
  return from2;
}
var VALUE_9214 = 9214;
var VALUE_1309 = 1309;
var Tct = Object.freeze({
  1007: "mount",
  1008: "mount",
  1009: "mount",
  1230: "mount",
  1010: ["meridian:open", { tab: "meridian" }],
  1222: ["meridian:open", { tab: "lianti" }],
  1318: ["meridian:open", { tab: "jingjie" }],
  1229: ["meridian:open", { tab: "dantian" }],
  1307: ["meridian:wuxuedan", {}],
  1227: ["weapon:open", { page: "bow" }],
  1231: ["kungfu:open", { manual: "dugu" }],
  2042: ["kungfu:open", { manual: "gl18" }],
});
var xct = Object.freeze({
  9113: ["meridian:open", { tab: "lianti" }],
  1215: ["meridian:open", { tab: "meridian" }],
  1220: "mount",
  9393: ["weapon:open", { page: "bow" }],
  9104: ["weapon:open", { page: "anqi" }],
  9105: ["weapon:open", { page: "anqi" }],
  9107: ["weapon:open", { page: "anqi" }],
  9654: ["weapon:open", { page: "anqi" }],
  9141: ["weapon:open", { page: "xiao" }],
  9142: ["weapon:open", { page: "xiao" }],
  9408: ["kungfu:open", { manual: "dck" }],
});
function _ct(id) {
  if (id === VALUE_9214) {
    return {
      kind: "confirm",
      text: LABELS55["坐骑神丹将被当前出战坐骑食用，确定使用坐骑神丹吗？"],
    };
  }
  if (id === VALUE_1309) {
    return { kind: "confirm", text: LABELS55["使用后可以将提升坐骑为橙色传说品级"] };
  }
  let al2 = Tct[id] || xct[id];
  return al2 === "mount"
    ? { kind: "mount" }
    : Array.isArray(al2)
      ? { kind: "open", event: al2[0], data: al2[1] }
      : null;
}
a97({
  name: "itemuse",
  init(al1) {
    let { bus, socket, scene, game } = al1;
    al1.addStyle("css/itemuse.css");
    aiH[PACKET17.FlyAsk] = "C.WorldFlyAsk";
    aiH[PACKET17.Fly] = "C.WorldFly";
    aiH[_C.FlyInfo] = "S.WorldFlyInfo";
    function al6() {
      let element = al1.ui.querySelector(".zq-ride-win");
      if (!(element && !element.classList.contains("hidden"))) {
        if (typeof KeyboardEvent == "function" && typeof window.dispatchEvent == "function") {
          window.dispatchEvent(new KeyboardEvent("keydown", { code: "KeyN", bubbles: true }));
        }
      }
    }
    bus.on("item:use", (payload) => {
      if (!payload || payload.handled || !payload.inst) {
        return;
      }
      let ale = _ct(payload.inst.id);
      if (ale !== null) {
        if (ale.kind === "confirm") {
          if (typeof payload.confirm != "function") {
            return;
          }
          payload.handled = true;
          payload.confirm(ale.text);
        } else {
          if (ale.kind === "mount") {
            payload.handled = true;
            al6();
          } else {
            payload.handled = true;
            bus.emit(ale.event, ale.data);
          }
        }
      }
    });
    let portalView = null,
      record = null;
    function sendFly() {
      if (portalView === null) {
        portalView = new PortalView(al1.ui, {
          onFly: (ald) => socket.send(PACKET17.Fly, (writer) => writer.i32(ald)),
          onWalk: (sceneId) => bus.emit("travel:to", { sceneId: sceneId }),
        });
      }
      return portalView;
    }
    function ala() {
      if (record !== null) {
        clearTimeout(record.timer);
        record = null;
      }
    }
    bus.on("worldmap:place", (payload) => {
      if (
        !payload ||
        payload.handled ||
        !Number.isInteger(payload.sceneId) ||
        payload.sceneId <= 0 ||
        !scene.info ||
        game.loading ||
        scene.info.id === payload.sceneId
      ) {
        return;
      }
      payload.handled = true;
      ala();
      let sceneId = payload.sceneId;
      record = {
        sceneId: sceneId,
        scene: payload.scene || null,
        timer: setTimeout(() => {
          record = null;
          bus.emit("travel:to", { sceneId: sceneId });
        }, VALUE_40005),
      };
      socket.send(PACKET17.FlyAsk, (writer) => writer.i32(sceneId));
    });
    let alb = 0;
    bus.on("auto:bay", ({ sceneId, walk }) => {
      let now = Date.now(),
        alg =
          game.buffStore &&
          game.buffStore.own.some((item) => item.id === ID_80000 || item.id === ID_990804),
        from = scene.info ? scene.info.id : 0;
      if (!alg || !from || game.loading || from === sceneId || now < alb) {
        bus.emit("travel:to", walk);
        return;
      }
      alb = now + VALUE_80005;
      let record2 = {};
      bus.emit("worldmap:graph", record2);
      if (typeof record2.load != "function") {
        bus.emit("travel:to", walk);
        return;
      }
      record2.load().then(
        (result) => {
          let id = scene.info ? scene.info.id : 0,
            scene2 = result.scenes.get(from),
            sceneId2 =
              id !== from || game.loading || !scene2 || scene2.isFuben
                ? 0
                : yct(result, from, sceneId, game.attr ? game.attr.level : 1);
          if (!sceneId2) {
            bus.emit("travel:to", walk);
            return;
          }
          ala();
          record = {
            sceneId: sceneId2,
            walk: walk,
            timer: setTimeout(() => {
              record = null;
              bus.emit("travel:to", walk);
            }, VALUE_40005),
          };
          socket.send(PACKET17.FlyAsk, (writer) => writer.i32(sceneId2));
        },
        () => bus.emit("travel:to", walk),
      );
    });
    socket.on(_C.FlyInfo, (reader) => {
      let record2 = readRecord212(reader);
      if (record === null || record.sceneId !== record2.sceneId) {
        return;
      }
      let scene = record.scene,
        walk = record.walk;
      ala();
      if (walk) {
        if (record2.status === NUMBERS56.Free) {
          socket.send(PACKET17.Fly, (writer) => writer.i32(record2.sceneId).u8(1));
        } else {
          bus.emit("travel:to", walk);
        }
        return;
      }
      sendFly().show({
        sceneId: record2.sceneId,
        gold: record2.gold,
        status: record2.status,
        scene: scene,
      });
    });
    bus.on("notice", ({ type }) => {
      if (record !== null && type === 1) {
        ala();
      }
    });
    let alc = () => {
      ala();
      if (portalView !== null) {
        portalView.hide();
      }
    };
    bus.on("scene:loading", alc);
    bus.on("net:state", ({ state }) => {
      if (state === "closed") {
        alc();
      }
    });
    al1.onKey("Escape", () => {
      if (portalView !== null && portalView.visible) {
        portalView.hide();
      }
    });
  },
});
