import "./108-build-lines.js";
import {
  a as PACKET23,
  b as PACKET24,
  d as VALUE_236,
  g as VALUE_2015,
  h as readRecord7,
  l as readRecord8,
  m as readRecord9,
  n as readRecord10,
} from "../arena/match-viewer-cards.js";
import { a as a97 } from "../core/feature-registry.js";
import { s as readRecord150, t as readRecord151 } from "../guild/cannon-packets.js";
import { o as ad9 } from "../rendering/texture-atlas.js";
import { a as adj } from "../arena/match-viewer-labels.js";
import { e as agZ } from "../core/session-guard.js";
import { b as aiv } from "../core/data-fetch.js";
import { b as aiw, f as aiA, g as aiB } from "../core/hotkeys-and-open-events.js";
import { H as VALUE_1111, I as aiH, a as NUMBERS96, u as kind6 } from "../core/core-packets.js";
import { a as buildTouch3 } from "../ui-kit/touch-mode.js";
import { o as ak0 } from "../ui-kit/window-placement.js";
import { a as akc } from "../ui-kit/art-cache.js";
import { G as akE } from "../core/environment.js";
import { w0 } from "./019-dialog-view.js";
import { NUMBERS29, bq } from "./081-build-mode-kuafu.js";
import {
  DATA_HSLK_JSON,
  PACKET14,
  buildLines,
  readRecord204,
  readRecord205,
  readRecord206,
  readRecord207,
  readRecord208,
  readRecord209,
  readRecord210,
  readRecord211,
  wC,
} from "./108-build-lines.js";
a97({
  name: "hslk",
  init(al1) {
    let { socket } = al1;
    ad9(
      [...wC].flatMap((item) => [
        "mid" + item,
        "mid" + (item + 1),
        "midf" + item,
        "midf" + (item + 1),
      ]),
    );
    al1.addStyle("css/vscroll.css");
    al1.addStyle("css/hslk.css");
    let hslk = null,
      list = [],
      al5 = (al6, al7, readRecord) =>
        socket.on(al6, (al9) => {
          let record = readRecord(al9);
          if (!al9.bad) {
            if (hslk) {
              hslk[al7](record);
            } else {
              if (list.length < 256) {
                list.push([al7, record]);
              }
            }
          }
        });
    al5(PACKET14.Lines, "lines", readRecord204);
    al5(PACKET14.Confirm, "confirm", readRecord205);
    al5(PACKET14.Hud, "hud", readRecord206);
    al5(PACKET14.Guilds, "guilds", readRecord207);
    al5(PACKET14.State, "state", readRecord208);
    al5(PACKET14.Lock, "lock", readRecord209);
    al5(PACKET14.CannonInfo, "cannonInfo", readRecord150);
    al5(PACKET14.CannonBuy, "cannonBuy", () => ({}));
    al5(PACKET14.CannonResult, "cannonResult", readRecord151);
    al5(PACKET14.Rank, "rank", readRecord210);
    al5(PACKET14.MyRank, "myRank", readRecord211);
    aiv(DATA_HSLK_JSON)
      .then((result) => {
        hslk = buildLines(al1, result.text || {});
        al1.game.hslk = hslk;
        let al7 = list;
        list = [];
        for (let [first, second] of al7) {
          hslk[first](second);
        }
      })
      .catch((error) => {
        akc.error(
          "hslk",
          "không nạp được " + DATA_HSLK_JSON + ", Hoa Sơn Luận Kiếm không có giao diện:",
          error,
        );
      });
  },
});
var yp = Object.freeze({ Leave: 1701 });
var PACKET16 = Object.freeze({ Go: 1710, Back: 1711, State: 1712, Result: 1713 });
var NUMBERS55 = Object.freeze({ Done: 0, Refused: 1, Recalled: 2, HostClosed: 3, Dropped: 4 });
function N$(al1, al2) {
  al1 = String(al1 || "").trim();
  if (/^wss?:\/\/[^\s/]+(\/\S*)?$/i.test(al1)) {
    return al1;
  }
  if (/^\/[A-Za-z0-9_\-./]*$/.test(al1) && !al1.startsWith("//") && al2.host) {
    return (al2.protocol === "https:" ? "wss://" : "ws://") + al2.host + al1;
  }
  let match = /^:(\d{1,5})$/.exec(al1);
  if (match && Number(match[1]) > 0 && Number(match[1]) < 65536) {
    let hostname =
      al2.hostname.includes(":") && !al2.hostname.startsWith("[")
        ? "[" + al2.hostname + "]"
        : al2.hostname;
    return (al2.protocol === "https:" ? "wss://" : "ws://") + hostname + ":" + match[1] + "/ws";
  }
  return "";
}
a97({
  name: "xserver",
  init(al1) {
    let { bus, socket, game } = al1;
    aiH[yp.Leave] = "C.XsLeave";
    for (let [key, entry] of Object.entries(PACKET16)) {
      aiH[entry] = "S.Xs" + key;
    }
    let record = null,
      xserver = {
        onHost: false,
        serverId: 0,
        linkUp: false,
        leave() {
          if (xserver.onHost) {
            socket.send(yp.Leave);
          }
        },
      };
    game.xserver = xserver;
    let team = 0,
      flag = false,
      flag2 = false;
    bus.on("tyvo:state", (payload) => {
      flag2 = !!(payload && payload.inArena);
      aiB();
    });
    bus.on("arena:state", (payload) => {
      team = payload && payload.team ? payload.team : 0;
      aiB();
    });
    bus.on("hslk:state", (payload) => {
      flag = !!(payload && payload.inLine);
      aiB();
    });
    aiw(
      () => xserver.onHost || team !== 0 || flag || flag2,
      (text) => bus.emit("notice", { type: 1, text: text }),
      () => flag && team === 0,
    );
    let documentElement = typeof document < "u" ? document.documentElement : null;
    aiA((alg) => {
      if (documentElement && documentElement.classList) {
        documentElement.classList.toggle("vl-cross", alg);
      }
      if (alg && (ak0(), al1.ui)) {
        for (let index = 0; index < 50 && w0(al1.ui); index++) {}
      }
    });
    let emitXserverState = () => {
      aiB();
      bus.emit("xserver:state", {
        onHost: xserver.onHost,
        serverId: xserver.serverId,
        linkUp: xserver.linkUp,
      });
    };
    bus.on("ui:enter", ({ token, roleId }) => {
      record = { token: token, roleId: roleId };
      xserver.onHost = false;
    });
    function emitXserverTarget(token, roleId, url) {
      bus.emit("xserver:target", { token: token, roleId: roleId, url: url });
      agZ(game, socket);
      game.start(token, roleId, url).catch((error) => {
        akc.warn("xserver", "không nối được tới " + (url || "server nhà") + ":", error);
      });
    }
    function ald() {
      let onHost = xserver.onHost;
      xserver.onHost = false;
      if (onHost) {
        emitXserverState();
      }
      if (record) {
        emitXserverTarget(record.token, record.roleId, "");
      }
    }
    socket.on(PACKET16.Go, (reader) => {
      let alh = reader.str(),
        token = reader.str();
      if (reader.bad || !record) {
        return;
      }
      let url = N$(alh, akE());
      if (!url || !token) {
        akc.error("xserver", 'địa chỉ máy chủ liên server không hợp lệ: "' + alh + "\x22");
        ald();
        return;
      }
      akc.info("xserver", "sang máy chủ liên server " + url);
      xserver.onHost = true;
      emitXserverTarget(token, 0, url);
    });
    socket.on(PACKET16.Back, (reader) => {
      let alh = reader.u8(),
        text = reader.str();
      if (!reader.bad) {
        akc.info("xserver", "về server nhà (lý do " + alh + ")");
        if (text) {
          bus.emit("notice", { type: 1, text: text });
        }
        ald();
      }
    });
    socket.on(PACKET16.State, (reader) => {
      let onHost = reader.u8() === 1,
        serverId = reader.i32(),
        linkUp = reader.u8() === 1;
      if (!reader.bad) {
        xserver.onHost = onHost;
        xserver.serverId = serverId;
        xserver.linkUp = linkUp;
        emitXserverState();
      }
    });
    socket.on(PACKET16.Result, (reader) => {
      let record = {
        kind: reader.str(),
        reason: reader.u8(),
        seconds: reader.i32(),
        exp: reader.f64(),
        copper: reader.f64(),
        items: [],
        takes: [],
      };
      for (let ali = reader.u8(); ali > 0 && !reader.bad; ali--) {
        record.items.push({ id: reader.i32(), count: reader.i32() });
      }
      for (let alj = reader.u8(); alj > 0 && !reader.bad; alj--) {
        record.takes.push({ id: reader.i32(), count: reader.i32() });
      }
      if (!reader.bad) {
        akc.info(
          "xserver",
          "kết quả lượt " +
            record.kind +
            ":\x20" +
            record.seconds +
            " giây, exp " +
            record.exp +
            ", đồng " +
            record.copper +
            ",\x20" +
            record.items.length +
            " loại vật phẩm, trừ " +
            record.takes.length +
            " loại thuốc",
        );
        bus.emit("xserver:result", record);
      }
    });
    bus.on("net:state", ({ state, expected }) => {
      if (state === "closed" && !expected && xserver.onHost && record) {
        xserver.onHost = false;
        emitXserverState();
        bus.emit("xserver:target", { token: record.token, roleId: record.roleId, url: "" });
      }
    });
  },
});
var refreshMs = 10000;
var VALUE_50014 = 500;
var VALUE_100011 = 1000;
var VALUE_614 = 6;
a97({
  name: "watch",
  init(al1) {
    let { socket, game, scene, bus } = al1;
    for (let [key, entry] of Object.entries(PACKET23)) {
      aiH[entry] = "C.Watch" + key;
    }
    for (let [key, entry] of Object.entries(PACKET24)) {
      aiH[entry] = "S.Watch" + key;
    }
    let watch = {
      on: false,
      kind: 0,
      key: 0,
      title: "",
      cap: 0,
      follow: 0,
      choices: [],
      viewers: { total: 0, names: [] },
      info: null,
      chat: [],
      end: null,
      mine: { total: 0, names: [] },
      list: null,
      listKind: 1,
      counts: { 1: 0, 2: 0 },
      refreshAt: 0,
      refreshMs: refreshMs,
      ent: (id) => scene.chars.get(id) || null,
    };
    game.watch = watch;
    let view = null,
      al8 = null,
      al9 = () => {
        if (!al8) {
          al8 = (
            buildTouch3()
              ? import("../arena/match-viewer-mobile.js")
              : import("../arena/match-viewer-desktop.js")
          ).then((result) => {
            view = result.makeView(al1, watch, record);
            return view;
          });
        }
        return al8;
      },
      ala = (alq) => {
        if (view) {
          view.render(alq);
        } else {
          al9().then((result) => result.render(alq));
        }
      },
      now = 0,
      timer = 0,
      timer2 = 0,
      timer3 = 0,
      map = new Map(),
      record = {
        open(alq) {
          if ((game.attr ? game.attr.level : 0) < VALUE_2015) {
            bus.emit("notice", { type: 1, text: adj.level(VALUE_2015) });
            return;
          }
          bus.emit("watch:list-open");
          watch.listKind = alq === VALUE_236 ? VALUE_236 : 1;
          watch.list = null;
          sendList();
          ala("list-open");
          ali();
        },
        tab(listKind) {
          watch.listKind = listKind;
          watch.list = null;
          sendList();
          ala("list");
        },
        refresh() {
          sendList();
          ali();
        },
        go(alq, alr) {
          socket.send(PACKET23.Go, (writer) => writer.u8(alq).i32(alr).u32(0));
        },
        follow(alq, alr = "") {
          let now2 = Date.now();
          return !watch.on || now2 - now < VALUE_100011 || (!alq && !String(alr).trim())
            ? false
            : ((now = now2),
              socket.send(PACKET23.Follow, (writer) =>
                writer.u32(alq >>> 0).str(alq ? "" : String(alr).trim()),
              ),
              true);
        },
        say(alq) {
          let text = String(alq || "").trim();
          if (!(!watch.on || !text)) {
            socket.send(NUMBERS96.Chat, (writer) => writer.u8(VALUE_1111).str(text));
          }
        },
        leave() {
          if (watch.on) {
            socket.send(yp.Leave);
          }
        },
      };
    function sendList() {
      socket.send(PACKET23.List, (writer) => writer.u8(watch.listKind));
    }
    function ali() {
      window.clearInterval(timer);
      watch.refreshAt = Date.now() + refreshMs;
      timer = window.setInterval(() => {
        if (view && view.listOpen && view.listOpen()) {
          watch.refreshAt = Date.now() + refreshMs;
          sendList();
        } else {
          window.clearInterval(timer);
        }
      }, refreshMs);
    }
    socket.on(PACKET24.List, (reader) => {
      let list = readRecord7(reader);
      if (!reader.bad) {
        for (let row of list.rows) {
          map.set(list.kind + ":" + row.id, row);
        }
        if (list.kind === 1 || list.kind === VALUE_236) {
          watch.counts[list.kind] = list.rows.length;
          bus.emit("watch:counts", { 1: watch.counts[1], 2: watch.counts[2] });
        }
        if (list.kind === watch.listKind) {
          list.at = Date.now();
          watch.list = list;
          ala("list");
        }
      }
    });
    socket.on(PACKET24.Start, (reader) => {
      let record = readRecord8(reader);
      if (reader.bad) {
        return;
      }
      watch.follow = record.follow;
      watch.choices = record.choices;
      if (!(!watch.on || record.first || record.sceneId !== game.sceneId)) {
        if (game.watchHold) {
          game.watchHold.length = 0;
        }
        for (let char of [...scene.chars.values()]) {
          if (char.kind !== kind6) {
            scene.remove(char.id);
          }
        }
        queueMicrotask(alj);
        ala("follow");
        return;
      }
      let als = map.get(record.kind + ":" + record.key);
      Object.assign(watch, {
        on: true,
        kind: record.kind,
        key: record.key,
        title: als ? als.name : "",
        cap: als ? als.cap : 0,
        info: null,
        chat: [],
        end: null,
      });
      if (game.self) {
        game.self = Object.assign({}, game.self, { id: 0 });
      }
      buildWatch(true);
      ala("start");
      game
        .watchScene(record.sceneId, record.x, record.y)
        .then((result) => {
          if (result && watch.on) {
            alj();
            ala("follow");
          }
        })
        .catch(() => {});
      window.clearInterval(timer2);
      timer2 = window.setInterval(() => {
        if (watch.on) {
          alj();
          ala("tick");
        }
      }, VALUE_50014);
    });
    socket.on(PACKET24.Viewers, (reader) => {
      let record = readRecord9(reader);
      if (!reader.bad) {
        if (watch.on) {
          watch.viewers = record;
          ala("viewers");
        } else {
          watch.mine = record;
          ala("mine");
        }
      }
    });
    socket.on(PACKET24.End, (reader) => {
      let record = readRecord10(reader);
      if (!(reader.bad || !watch.on)) {
        watch.end = { text: record.text, left: record.seconds };
        if (watch.info) {
          watch.info.remain = 0;
        }
        ala("end");
        window.clearInterval(timer3);
        timer3 = window.setInterval(() => {
          if (!watch.end || watch.end.left <= 0) {
            window.clearInterval(timer3);
            return;
          }
          watch.end.left--;
          ala("end");
        }, 1000);
      }
    });
    bus.on("arena:info", (info) => {
      if (watch.on) {
        watch.info = info;
        ala("info");
      }
    });
    bus.on("chat", (payload) => {
      if (watch.on && payload && payload.text) {
        watch.chat.push({ name: payload.name || "", text: payload.text });
        if (watch.chat.length > VALUE_614) {
          watch.chat.shift();
        }
        ala("chat");
      }
    });
    bus.on("watch:open", (payload) => record.open(payload && payload.kind));
    bus.on("watch:ask-counts", () => {
      if ((game.attr ? game.attr.level : 0) >= VALUE_2015) {
        socket.send(PACKET23.List, (writer) => writer.u8(1));
        socket.send(PACKET23.List, (writer) => writer.u8(VALUE_236));
      }
    });
    function alj() {
      let char = scene.chars.get(watch.follow) || null;
      if (char && scene.camTarget !== char) {
        let flag = !scene.camTarget;
        scene.camTarget = char;
        if (flag) {
          scene.snapCamera();
        }
      }
    }
    function buildWatch(alq) {
      let documentElement = typeof document < "u" ? document.documentElement : null;
      if (documentElement && documentElement.classList) {
        documentElement.classList.toggle("vl-watch", alq);
      }
    }
    function emitWatchStop() {
      window.clearInterval(timer2);
      window.clearInterval(timer3);
      if (watch.on) {
        watch.on = false;
        watch.end = null;
        scene.camTarget = null;
        buildWatch(false);
        bus.emit("watch:stop");
        ala("stop");
      }
      if (watch.mine.total > 0) {
        watch.mine = { total: 0, names: [] };
        ala("mine");
      }
    }
    bus.on("xserver:target", (payload) => {
      if (!payload || !payload.url) {
        emitWatchStop();
      }
    });
    bus.on("self:info", emitWatchStop);
    bus.on("net:state", (payload) => {
      if (payload && payload.state === "closed") {
        emitWatchStop();
      }
    });
    bus.on("arena:state", (payload) => {
      if (!(payload && payload.team) && watch.mine.total > 0) {
        watch.mine = { total: 0, names: [] };
        ala("mine");
      }
    });
    bus.on("hslk:state", (payload) => {
      if (!(payload && payload.inLine) && watch.mine.total > 0) {
        watch.mine = { total: 0, names: [] };
        ala("mine");
      }
    });
  },
});
var LABELS53 = Object.freeze({
  服: "Kênh",
  "正在准备切线...": "Chuẩn bị đổi kênh...",
  "您已切线至：": "Bạn đã đổi sang kênh: ",
  "跨服服务器中，禁用此功能": "Không dùng chức năng này trong server liên server",
  "【满员】": "[Đầy]",
  "MainUI_MainUIMediator#您已经在此分线": "Bạn đã ở kênh này",
});
var VALUE_519 = 5;
var CH_ORANGE = "ch-orange";
var LABELS54 = ["", "ch-green", "ch-yellow", "ch-red", "ch-red"];
var cct = "[ĐT]";
var DANH_CHO_DIEN_THOAI = "Dành cho điện thoại";
var dct = (al1, why = "") =>
  al1 + " chỉ dành cho người chơi trên điện thoại" + (why ? "\x20(" + why + ")" : "");
function P$(al1, list, id, al4 = 0, record = { ids: [], phoneOK: true }) {
  let list2 = [
    {
      label: al1 > 0 ? "[Máy chủ " + al1 + "]" : "[Máy chủ]",
      tone: CH_ORANGE,
      enabled: false,
      id: 0,
    },
  ];
  for (let al7 of list) {
    let here = al7.id === id,
      status = bq(al7.count, al4),
      ala = !here && status === NUMBERS29.Full,
      mobile = record.ids.includes(al7.id);
    list2.push({
      name: al7.name,
      status: status,
      here: here,
      label: al7.name + (mobile ? cct : "") + (ala ? LABELS53["【满员】"] : ""),
      tone: here ? CH_ORANGE : LABELS54[status],
      enabled: !here && !ala,
      id: al7.id,
      mobile: mobile,
      blocked: mobile && !record.phoneOK,
    });
  }
  return list2;
}
export { DANH_CHO_DIEN_THOAI, LABELS53, P$, VALUE_519, dct };
