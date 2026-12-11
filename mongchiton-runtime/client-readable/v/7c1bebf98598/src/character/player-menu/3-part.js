import "./2-window-view.js";
import { b as c, d } from "../other-player-pages.js";
import {
  a as Tip,
  b as PACKET,
  c as VALUE_1,
  d as PACKET2,
  h as readRecord,
} from "../../ui-kit/hover-tip.js";
import { a as r } from "../../core/feature-registry.js";
import { a as readRecord2 } from "../formula-details.js";
import {
  a as getImage,
  b as getNode,
  d as buildIconBtn,
  e as buildOff,
} from "../../social/team-window-frame.js";
import { a as PACKET3, k as VALUE_0, l as VALUE_12 } from "../titles.js";
import { P as kind, b as VALUE_392 } from "../../social/friend-state.js";
import { a as ah } from "../../ui-kit/title-tooltip.js";
import { f as ai } from "../../core/hotkeys-and-open-events.js";
import { I as aj, t as kind2 } from "../../core/core-packets.js";
import { i as al } from "../../ui-kit/window-placement.js";
import { LABELS, LABELS2 } from "./1-tabs.js";
import { WindowView } from "./2-window-view.js";
var VALUE_550 = 550;
var VALUE_250 = 250;
function G(name) {
  return String(name).replace(/^\[[^\]]*\]/, "");
}
r({
  name: "look",
  init(am) {
    let { bus, socket } = am;
    am.addStyle("css/look.css");
    aj[PACKET.Player] = "C.LookPlayer";
    aj[PACKET2.Player] = "S.LookPlayer";
    aj[PACKET.Page] = "C.LookPage";
    aj[PACKET2.Page] = "S.LookPage";
    let ap = () => (am.game.self ? am.game.self.id : 0),
      emitNotice = (text) => bus.emit("notice", { type: 1, text: text }),
      id = 0,
      now = 0,
      timer = 0,
      list = [],
      set = new Set(),
      map = new Map(),
      tip = new Tip(am.ui),
      az = () => (windowView.info && windowView.info.id === id ? windowView.info : null),
      windowView = new WindowView(am.ui, am.game.items || null, tip, {
        onChat: () => az() && bus.emit("social:whisper", { name: G(az().name) }),
        onTrade: () => az() && bus.emit("trade:request", { id: id }),
        onFriend: () =>
          az() && socket.send(VALUE_392, (writer) => writer.u8(kind).str(G(az().name))),
        onTeam: () => az() && socket.send(421, (writer) => writer.u8(0).i32(id)),
        onLike: () => az() && socket.send(PACKET3.Vote, (writer) => writer.i32(id).u8(VALUE_12)),
        onDislike: () => az() && socket.send(PACKET3.Vote, (writer) => writer.i32(id).u8(VALUE_0)),
        onAchieve: () => {
          if (!az()) {
            return;
          }
          let record = { id: id, name: az().name, handled: false };
          bus.emit("achieve:compare", record);
          if (!record.handled) {
            emitNotice("Hệ thống chưa hỗ trợ tính năng này!");
          }
        },
        onPower: () => az() && bus.emit("power:open", { id: id, rank: true }),
        onCompare: () => az() && bus.emit("compare:open", { id: id }),
        onNotice: (text) => emitNotice(text),
        onAsk: (def, aP) => aE(def, aP),
        onClose: () => {
          id = 0;
        },
      });
    bus.on("look:m-noi", (payload) => {
      payload.win = windowView;
    });
    let list2 = [],
      timer2 = 0,
      now2 = 0;
    function aE(def, aP) {
      if (!(id > 0)) {
        return;
      }
      let index = list2.findIndex((item) => item.def.page === def.page),
        record = { def: def, id: id, arg: Number(aP) >>> 0 };
      if (index >= 0) {
        list2[index] = record;
      } else {
        list2.push(record);
      }
      sendPage();
    }
    function sendPage() {
      if (timer2 || list2.length === 0) {
        return;
      }
      let aO = VALUE_250 - (Date.now() - now2);
      if (aO > 0) {
        timer2 = setTimeout(() => {
          timer2 = 0;
          sendPage();
        }, aO);
        return;
      }
      let aP = list2.shift();
      if (aP.id === id) {
        now2 = Date.now();
        if (aP.def.request) {
          aP.def.request(aP.id, aP.arg);
        } else {
          socket.send(PACKET.Page, (writer) => writer.u8(aP.def.page).i32(aP.id).u32(aP.arg));
        }
      }
      sendPage();
    }
    d({
      deliver: (aO, aP, aQ) => {
        if (windowView.visible) {
          windowView.tabs.deliver(aO, aP, aQ);
        }
      },
      added: () => windowView.tabs.sync(),
    });
    bus.on(
      "notice",
      (payload) => payload && windowView.visible && windowView.tabs.refused(payload.text),
    );
    socket.on(PACKET2.Page, (reader) => {
      let aP = reader.u8(),
        aQ = reader.u32(),
        aR = c().find((item) => item.page === aP);
      if (reader.bad || !aR || !aR.read || aQ !== id || !windowView.visible) {
        return;
      }
      let aS = aR.read(reader);
      if (!reader.bad) {
        windowView.tabs.deliver(aR.key, aQ, aS);
      }
    });
    bus.on("attr:fight", ({ id: id2, values }) => {
      if (id2 === id && windowView.visible && Array.isArray(values)) {
        windowView.other.setFight(values);
      }
    });
    socket.on(PACKET2.FightDetail, (reader) => {
      let id2 = reader.u32(),
        lines = readRecord2(reader);
      if (!reader.bad) {
        bus.emit("look:detail", { id: id2, lines: lines });
        if (id2 === id && windowView.visible) {
          windowView.setDetail(lines);
        }
      }
    });
    function sendPlayer() {
      clearTimeout(timer);
      timer = 0;
      let aO = list.shift();
      if (aO > 0) {
        now = Date.now();
        let aP = set.delete(aO);
        socket.send(PACKET.Player, (writer) => {
          writer.i32(aO);
          if (aP) {
            writer.u8(VALUE_1);
          }
        });
      }
      if (list.length > 0) {
        timer = setTimeout(sendPlayer, VALUE_550);
      }
    }
    function aH(aO) {
      if (!list.includes(aO)) {
        list.push(aO);
      }
      if (timer) {
        return;
      }
      let aP = VALUE_550 - (Date.now() - now);
      if (aP > 0) {
        timer = setTimeout(sendPlayer, aP);
      } else {
        sendPlayer();
      }
    }
    function open(id2, aP = false) {
      let aQ = Math.trunc(Number(id2));
      if (!(!(aQ > 0) || !am.game.self)) {
        if (aQ === ap()) {
          emitNotice(LABELS2["很抱歉，不能查看自己"]);
          return;
        }
        for (let aR = list.length - 1; aR >= 0; aR--) {
          if (list[aR] === id && !map.has(id)) {
            list.splice(aR, 1);
          }
        }
        id = aQ;
        if (aP) {
          set.add(aQ);
        } else {
          set.delete(aQ);
        }
        aH(aQ);
      }
    }
    function fetch(aO, aP) {
      let aQ = Math.trunc(Number(aO));
      if (!(aQ > 0) || aQ === ap() || typeof aP != "function") {
        return;
      }
      let aR = map.get(aQ) || [];
      aR.push(aP);
      map.set(aQ, aR);
      aH(aQ);
    }
    socket.on(PACKET2.Player, (reader) => {
      let info = readRecord(reader);
      if (reader.bad) {
        return;
      }
      let aQ = map.get(info.id);
      if (aQ) {
        map.delete(info.id);
        for (let aR of aQ) {
          aR(info);
        }
      }
      if (info.id === id) {
        if (windowView.visible) {
          al(windowView.root);
        } else {
          windowView.open();
        }
        windowView.setInfo(info);
        bus.emit("look:info", { info: info });
      }
    });
    bus.on("social:name-menu", ({ id, items }) => {
      if (!(id > 0) || id === ap() || !Array.isArray(items)) {
        return;
      }
      let aQ = items.length > 0 && items[0].label === "Mật" ? 1 : 0;
      items.splice(aQ, 0, { label: LABELS2["查看"], order: 2, run: () => open(id) });
    });
    bus.on("look:open", (payload) => open(payload && payload.id, !!(payload && payload.rank)));
    let aK = (target) => !!target && target.kind === kind2 && !target.isSelf,
      okBtn = buildIconBtn("lk-target-btn hidden", "target-view", LABELS2["查看信息"], () => {
        let target = am.scene.target;
        if (aK(target)) {
          open(target.id);
        }
      }),
      element = am.ui.querySelector(".hud-target");
    if (element) {
      element.append(okBtn);
    }
    bus.on("target", () => okBtn.classList.toggle("hidden", !aK(am.scene.target)));
    ai((aO) => buildOff(okBtn, !aO));
    if (am.game.items) {
      am.game.items.onChange((aO) => {
        if (aO === "defs" && windowView.visible) {
          windowView.renderEquip();
        }
      });
    }
    let aN = () => {
      clearTimeout(timer);
      timer = 0;
      list.length = 0;
      map.clear();
      clearTimeout(timer2);
      timer2 = 0;
      list2.length = 0;
      windowView.close();
      id = 0;
    };
    bus.on("self:info", aN);
    bus.on("net:state", ({ state }) => {
      if (state === "closed") {
        aN();
      }
    });
    am.game.look = { open: open, fetch: fetch, window: windowView, id: () => id };
  },
});
var nt = Object.freeze({ Watch: 2947 });
var st = Object.freeze({ Info: 2948 });
function readRecord3(reader) {
  return {
    id: reader.u32(),
    level: reader.u16(),
    hp: reader.i32(),
    maxHp: reader.i32(),
    mp: reader.i32(),
    mpMax: reader.i32(),
    pp: reader.i32(),
    ppMax: reader.i32(),
  };
}
var VALUE_200 = 200;
var text = "Hệ thống chưa hỗ trợ tính năng này!";
var Xt = Object.freeze([
  { key: "帮邀", act: "guild" },
  { key: "赠花", act: "flower" },
  { key: "求婚", act: "propose" },
  { key: "看摊", act: "stall" },
  { key: "双修", act: "dual" },
  { key: "疗伤", act: "heal" },
  { key: "成就对比", act: "achieve" },
]);
function J(target) {
  return !!target && target.kind === kind2 && !target.isSelf && !target.cike;
}
r({
  name: "target",
  init(am) {
    let { bus, socket } = am;
    am.addStyle("css/target.css");
    aj[nt.Watch] = "C.TargetWatch";
    aj[st.Info] = "S.TargetInfo";
    let emitNotice = (text) => bus.emit("notice", { type: 1, text: text }),
      element = am.ui.querySelector(".hud-target"),
      ar = () => am.scene.target,
      id = 0,
      id2 = 0,
      now = -1 / 0,
      timer = null,
      sendWatch = () => {
        timer = null;
        if (id !== id2) {
          let id3 = id;
          id2 = id3;
          now = performance.now();
          socket.send(nt.Watch, (writer) => writer.u32(id3));
        }
      };
    bus.on("target", () => {
      let aF = ar();
      id = aF && aF.kind === kind2 && !aF.isSelf ? aF.id : 0;
      if (id === id2 || timer !== null) {
        return;
      }
      let aG = now + VALUE_200 - performance.now();
      if (aG <= 0) {
        sendWatch();
      } else {
        timer = setTimeout(sendWatch, aG);
      }
    });
    socket.on(st.Info, (reader) => {
      let record = readRecord3(reader);
      if (reader.bad) {
        return;
      }
      let char = am.scene.chars ? am.scene.chars.get(record.id) : null;
      if (!(!char || char.kind !== kind2)) {
        char.level = record.level;
        char.hp = record.hp;
        char.maxHp = record.maxHp;
        char.mp = record.mp;
        char.mpMax = record.mpMax;
        char.pp = record.pp;
        char.ppMax = record.ppMax;
        if (ar() === char) {
          am.game.emitTarget();
        }
      }
    });
    bus.on("scene:enter", () => {
      id = 0;
      id2 = 0;
      clearTimeout(timer);
      timer = null;
    });
    if (!element) {
      return;
    }
    let ax = (aF) => () => {
        let target = ar();
        if (J(target)) {
          aF(target);
        }
      },
      btnElement = buildIconBtn(
        "tg-btn tg-friend hidden",
        "target-friend",
        LABELS["加为好友"],
        ax((aF) => bus.emit("social:add-friend", { name: G(aF.name) })),
      ),
      btnElement2 = buildIconBtn(
        "tg-btn tg-chat hidden",
        "target-chat",
        LABELS["发送私聊信息"],
        ax((aF) => bus.emit("social:whisper", { name: G(aF.name) })),
      ),
      btnElement3 = buildIconBtn(
        "tg-btn tg-more hidden",
        "menu-more",
        LABELS["展开更多操作"],
        () => {
          if (J(ar())) {
            image.classList.toggle("hidden");
          }
        },
      );
    ah(btnElement3, LABELS["展开更多操作"]);
    let image = getImage("div", "tg-menu hidden");
    for (let aF of Xt) {
      image.append(
        getNode("tg-menu-item", LABELS[aF.key], (event) => {
          event.stopPropagation();
          image.classList.add("hidden");
          let target = ar();
          if (J(target)) {
            emitSocialSendFlower(aF.act, target);
          }
        }),
      );
    }
    element.append(btnElement, btnElement2, btnElement3, image);
    let aC = (aG, aH) => {
      bus.emit(aG, aH);
      if (!aH.handled) {
        emitNotice(text);
      }
    };
    function emitSocialSendFlower(kind, target) {
      let name = G(target.name);
      switch (kind) {
        case "guild":
          aC("guild:invite-player", { id: target.id, name: name, handled: false });
          break;
        case "flower":
          bus.emit("social:send-flower", { id: target.id, name: name });
          break;
        case "propose": {
          let aJ = am.game.self;
          if (aJ && (aJ.sex === 1) == (target.sex === 1)) {
            bus.emit("notice", {
              type: 5,
              text: LABELS["MainUI_MainUIMediator#同性之间暂时不能求婚"],
            });
            return;
          }
          aC("wedding:propose", { id: target.id, handled: false });
          break;
        }
        case "stall":
          bus.emit("stall:view", { id: target.id });
          break;
        case "dual":
        case "heal":
          aC("dazuo:pair", { kind: kind, id: target.id, handled: false });
          break;
        case "achieve":
          aC("achieve:compare", { id: target.id, name: target.name, handled: false });
          break;
      }
    }
    document.addEventListener(
      "pointerdown",
      (event) => {
        let target = event.target;
        if (
          !image.classList.contains("hidden") &&
          !image.contains(target) &&
          !btnElement3.contains(target)
        ) {
          image.classList.add("hidden");
        }
      },
      true,
    );
    let id3 = 0;
    bus.on("target", () => {
      let target = ar(),
        aH = J(target);
      for (let aJ of [btnElement, btnElement2, btnElement3]) {
        aJ.classList.toggle("hidden", !aH);
      }
      let id = target ? target.id : 0;
      if (!aH || id !== id3) {
        image.classList.add("hidden");
      }
      id3 = id;
    });
  },
});
export { J };
