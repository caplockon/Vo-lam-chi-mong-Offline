import "./084-get-mocs.js";
import {
  A as readRecord109,
  E as EventsView,
  b as PACKET61,
  c as PACKET62,
  s as VALUE_2046,
  t as VALUE_1_53,
  u as VALUE_294,
  v as readRecord110,
  w as readRecord111,
  x as readRecord112,
  y as readRecord113,
  z as readRecord114,
} from "../rewards/welfare-window.js";
import { s as MUA_DAO_CU } from "../shops/mall-labels.js";
import { a as Win3 } from "../rewards/daily-window-frame.js";
import { a as getWin } from "../settings/canvas-window.js";
import { c as getRoot2, d as a7q, k as getClaim2 } from "../ui-kit/drawer-controls.js";
import { b as buildLine2, e as LABELS97 } from "../martial-arts/kungfu-pill.js";
import { a as a97 } from "../core/feature-registry.js";
import {
  a as abH,
  b as abI,
  d as buildBtn4,
  f as abL,
  i as abN,
  j as PACKET68,
} from "../ui-kit/activity-item-slot.js";
import { c as LABELS109 } from "../rewards/welfare-art.js";
import { d as agN } from "../ui-kit/item-tooltip-bindings.js";
import {
  a as NAP,
  b as ai4,
  c as DI_TOI,
  d as SAO_CHEP_LINK,
  e as DA_SAO_CHEP,
  f as ai8,
  g as ai9,
  h as aia,
} from "../shops/top-up-places.js";
import { a as aif } from "../ui-kit/title-tooltip.js";
import { h as buildEvent } from "../hud/hud-frame.js";
import { V as Scroll } from "../ui-kit/art-loader.js";
import { e as ajA } from "../shops/discord-link.js";
import { a as buildTouch3 } from "../ui-kit/touch-mode.js";
import { j as ajV } from "../ui-kit/window-placement.js";
import { A as getHref, x as getSrc8 } from "../core/environment.js";
import { View2, readRecord201 } from "./084-get-mocs.js";
var order3 = 5;
a97({
  name: "tieuphi",
  init(al1) {
    let { socket } = al1;
    al1.addStyle("css/tieuphi.css");
    let send = () => socket.send(2645),
      tieuphi = { view: null, khung: null },
      al5 = () =>
        tieuphi.view ||
        (tieuphi.view = new View2(al1.ui, {
          send: send,
          claim: (ala, alb) => socket.send(1242, (writer) => writer.i32(ala).i32(0).i32(alb)),
          items: () => al1.game.items,
          vao: tieuphi.khung ? tieuphi.khung(() => tieuphi.view.close()) : undefined,
        })),
      touch = buildTouch3();
    if (!touch) {
      al5();
    }
    let al7 = false,
      al8 = () => {
        let items = al1.game.items;
        if (!al7 && items && typeof items.onChange == "function") {
          al7 = true;
          items.onChange((alb) => alb === "defs" && tieuphi.view && tieuphi.view.refreshIcons());
        }
      },
      event = buildEvent({
        key: "tieuphi",
        order: order3,
        className: "ev-tieuphi",
        label: "Tích tiêu",
        tip: () => "Tích tiêu",
        onClick() {
          if (touch && !tieuphi.khung) {
            return;
          }
          let ala = al5();
          if (ala.visible && !ajV(ala.root)) {
            ala.close();
            return;
          }
          al8();
          ala.open();
          send();
        },
      });
    socket.on(2647, (reader) => {
      let alb = reader.u8() !== 0,
        alc = reader.u8() !== 0;
      if (!reader.bad) {
        event.show(alb);
        event.dot(alb && alc);
        if (!alb && tieuphi.view) {
          tieuphi.view.close();
        }
      }
    });
    socket.on(2646, (reader) => {
      let tabs = readRecord201(reader);
      if (!reader.bad && (!touch || tieuphi.khung)) {
        al5().setTabs(tabs);
      }
    });
    al1.game.tieuphi = tieuphi;
  },
});
a97({
  name: "topup",
  init(al1) {
    let { bus } = al1;
    al1.addStyle("css/topup.css");
    let al3 = null;
    function buildPc() {
      let win = getWin(al1.ui, { kind: "panel", title: NAP, w: 520, h: 330, className: "nap-pc" });
      ai8.forEach((item, index) => {
        let element = a7q(getRoot2("div", "nap-card"), 35 + index * 240, 14, 210, 190),
          root = getRoot2("img", "nap-ico");
        root.src = getHref("img/brand/nap-the.webp");
        root.alt = "";
        element.append(
          root,
          getRoot2("b", "nap-ten t-tip", item.name),
          getRoot2("span", "nap-host", item.host),
        );
        let claim2 = getClaim2("button", DI_TOI, () => ai9(item.url));
        a7q(claim2, 67, aia() ? 132 : 152, 76);
        element.append(claim2);
        if (aia()) {
          let claim2 = getClaim2("button", SAO_CHEP_LINK, () =>
            ajA(
              window,
              document,
              item.url,
              () => {
                claim2.textContent = DA_SAO_CHEP;
              },
              element,
            ),
          );
          a7q(claim2, 55, 160, 100);
          element.append(claim2);
        }
        win.body.append(element);
      });
      win.body.append(a7q(getRoot2("p", "nap-note"), 0, 218, 520, 20));
      win.body.lastChild.textContent = ai4;
      return win;
    }
    bus.on("topup:open", (payload) => {
      if (buildTouch3()) {
        let record = { done: false, toggle: !!(payload && payload.toggle) };
        bus.emit("nap:m", record);
        if (record.done) {
          return;
        }
      }
      al3 = al3 || buildPc();
      if (payload && payload.toggle && al3.visible) {
        al3.close();
      } else {
        al3.open();
      }
    });
  },
});
var FF99123 = "#ff9912";
var Cot = "#00ff00";
var FF00006 = "#ff0000";
var width = 286;
var height2 = 220;
var VALUE_593 = 59;
var height3 = 75;
var src28 = getSrc8("/res/data/ico_jpg/icon_");
function Iot(al1, al2) {
  return al1.replace(/\$(\d+)/g, (al3, al4) =>
    al2[Number(al4)] !== undefined ? String(al2[Number(al4)]) : al3,
  );
}
function buildSkill2(skill) {
  let skillElement = abH("div", "gf-skill");
  skillElement.style.backgroundImage = 'url("' + src28 + (skill.icon | 0) + '.jpg")';
  aif(skillElement, skill.name);
  skillElement.append(abH("span", "gf-skill-level", String(skill.level)));
  return skillElement;
}
var PillView = class {
  constructor(root, actions) {
    this.actions = actions;
    this.skill = null;
    this.win = new Win3(root, {
      className: "gf-pill",
      title: LABELS97["武功升级丹"],
      width: width,
      height: height2,
      canvasSkin: LABELS109.canvasBtn,
      onClose: () => this.menu.classList.add("hidden"),
    });
    let canvas = this.win.canvas,
      descText = abI(abH("div", "dl-abs gf-pill-tips"), 20, 5, 245);
    buildLine2(
      descText,
      Iot(LABELS97["WugongShengjiDanpanel#武功升级丹可以用来提"], [FF99123, Cot, FF00006]),
    );
    let descText2 = abI(abH("div", "dl-abs gf-pill-ask"), 20, 99, 80);
    buildLine2(descText2, LABELS97["WugongShengjiDanpanel#请在本处选择一种武功"]);
    this.name = abI(abH("div", "dl-abs gf-pill-name"), 175, 99, 90);
    let absElement = abI(abH("div", "dl-abs gf-pill-slot"), 115, 94);
    this.face = abI(abH("div", "dl-abs"), 117, 96);
    this.dropBtn = abI(abH("button", "dl-abs gf-pill-drop"), 154, 115);
    this.dropBtn.type = "button";
    this.dropBtn.setAttribute("aria-label", "Chọn võ công");
    this.dropBtn.addEventListener("click", () => {
      this.dropBtn.blur();
      this.menu.classList.toggle("hidden");
    });
    this.menu = abL(abI(abH("div", "dl-abs gf-pill-menu hidden"), 115, 133, 39, 79), "backGroud");
    this.menuView = abI(abH("div", "dl-abs gf-view"), 2, 2, 35, height3);
    this.menuList = abH("div", "gf-inner");
    this.menuView.append(this.menuList);
    this.menu.append(this.menuView);
    this.menuScroll = new Scroll({
      parent: this.menu,
      viewport: this.menuView,
      content: this.menuList,
      x: 40,
      y: 2,
      height: height3,
    });
    this.okBtn = abI(
      buildBtn4("dl-abs dl-second", LABELS97["确定"], LABELS109.second, () => {
        if (this.skill) {
          this.actions.use(this.skill.id);
        }
        this.win.close();
      }),
      40,
      154,
    );
    let absElement2 = abI(
      buildBtn4("dl-abs dl-second", LABELS97["取消"], LABELS109.second, () => this.win.close()),
      width - VALUE_593 - 40,
      154,
    );
    canvas.append(
      descText,
      descText2,
      this.name,
      absElement,
      this.face,
      this.dropBtn,
      this.okBtn,
      absElement2,
      this.menu,
    );
  }
  select(skill) {
    this.skill = skill;
    abN(this.face, skill ? [buildSkill2(skill)] : []);
    this.name.textContent = "";
    if (skill) {
      this.name.append(
        abH("div", "gf-pill-skill", skill.name),
        abH("div", "gf-pill-level", LABELS97["当前层数"] + "：" + skill.level),
      );
    }
  }
  open(al1) {
    abN(
      this.menuList,
      al1.map((skill, index) => {
        let skill2 = buildSkill2(skill);
        skill2.style.top = index * 35 + "px";
        skill2.classList.add("gf-skill-pick");
        skill2.addEventListener("click", () => {
          this.menu.classList.add("hidden");
          this.select(skill);
        });
        return skill2;
      }),
    );
    this.menuScroll.update(al1.length * 35);
    this.menu.classList.add("hidden");
    this.select(al1.length > 0 ? al1[0] : null);
    this.okBtn.disabled = al1.length === 0;
    this.win.open();
  }
  close() {
    this.win.close();
  }
};
var FUNC_1002 = 1002;
var set11 = new Set([1067, 1068]);
var set12 = new Set([1137, 1138, 1139, 1140]);
a97({
  name: "gift",
  init(al1) {
    let { socket, bus } = al1;
    al1.scene.npcScaleIds?.set(VALUE_2046, VALUE_1_53);
    al1.addStyle("css/daily.css");
    al1.addStyle("css/vscroll.css");
    al1.addStyle("css/gift.css");
    let api = () => al1.game.items,
      tip = (node, ali) => agN(node, () => ali, api),
      al6 = -1,
      al7 = false,
      eventId = -1,
      actions = {
        list: (alh) => {
          if (!al7 || al1.game.loading) {
            al6 = alh;
            return;
          }
          socket.send(PACKET61.List, (writer) => writer.i32(alh));
        },
        info: (alh) => socket.send(PACKET61.Info, (writer) => writer.i32(alh)),
        claim: (alh, ali, alj) =>
          socket.send(PACKET61.Claim, (writer) => writer.i32(alh).i32(ali).i32(alj)),
        quote: (itemId, id) => socket.send(PACKET61.Quote, (writer) => writer.i32(itemId).i32(id)),
        redeem: (trim, id) =>
          socket.send(PACKET68.CodeRedeem, (writer) => writer.str(trim).i32(id)),
        tip: tip,
        shopWatch: (node, apply) => {
          list.push({ node: node, apply: apply, at: Date.now() });
          apply(payload);
          let flashshop = al1.game.flashshop;
          if (flashshop && typeof flashshop.list == "function") {
            flashshop.list();
          } else {
            apply([]);
          }
        },
        shopBuy: (row) => al1.game.flashshop && al1.game.flashshop.buy(row, MUA_DAO_CU),
      },
      list = [],
      payload = null;
    bus.on("flashshop:list", (payload2) => {
      payload = payload2;
      list = list.filter((item) => item.node.isConnected || Date.now() - item.at < 5000);
      list.forEach((item) => item.apply(payload2));
    });
    let eventsView = buildTouch3() ? null : new EventsView(al1.ui, actions);
    bus.on("gift:m", (payload) => {
      eventsView = payload.panel(actions);
      if (eventId >= 0) {
        let ali = eventId;
        eventId = -1;
        eventsView.open(ali);
      }
    });
    let actions2 = { use: (alh) => socket.send(PACKET61.SkillPill, (writer) => writer.i32(alh)) },
      pillView = buildTouch3() ? null : new PillView(al1.ui, actions2);
    bus.on("gift:m-pill", (payload) => {
      pillView = payload.panel(actions2);
    });
    let npcId = 0;
    socket.on(PACKET62.List, (reader) => {
      let record = readRecord110(reader);
      if (!reader.bad && eventsView) {
        let npcEvent = (npcId && record.npcEvents.get(npcId)) || 0;
        npcId = 0;
        if (npcEvent > 0) {
          eventsView.open(npcEvent);
          return;
        }
        eventsView.setList(record);
      }
    });
    socket.on(PACKET62.Info, (reader) => {
      let record = readRecord111(reader);
      if (!reader.bad) {
        if (eventsView) {
          eventsView.setInfo(record);
        }
      }
    });
    socket.on(PACKET62.Dots, (reader) => {
      let ids = readRecord109(reader);
      if (!reader.bad) {
        if (eventsView) {
          eventsView.setClaimable(ids);
        }
        bus.emit("gift:dots", { ids: ids, fresh: ids.fresh });
      }
    });
    socket.on(PACKET62.Quote, (reader) => {
      let record = readRecord112(reader);
      if (reader.bad || !eventsView || !eventsView.visible) {
        return;
      }
      let mall = al1.game.mall;
      if (!mall || typeof mall.showBuy != "function") {
        bus.emit("notice", { type: 1, text: "Hệ thống chưa hỗ trợ tính năng này!" });
        return;
      }
      mall.showBuy({
        itemId: record.itemId,
        name: record.name,
        iconBig: record.iconBig,
        price: record.price,
        effect: record.effect,
        money: record.money,
        left: -1,
        buy: (alk) =>
          socket.send(PACKET61.Buy, (writer) =>
            writer.i32(record.eventId).i32(record.itemId).i32(alk),
          ),
      });
    });
    socket.on(PACKET62.Buy, (reader) => {
      let record = readRecord113(reader);
      if (!reader.bad && record.ok) {
        bus.emit("mall:bought", {
          itemId: record.itemId,
          count: record.count,
          money: record.kind === 2 ? VALUE_294 : 1,
        });
      }
    });
    socket.on(PACKET62.SkillPill, (reader) => {
      let record = readRecord114(reader);
      if (!reader.bad && pillView) {
        pillView.open(record);
      }
    });
    bus.on("hud:button", (payload) => {
      if (payload && payload.name === "event-panel") {
        payload.handled = true;
        if (eventsView) {
          eventsView.open();
        }
      }
    });
    bus.on("scene:enter", () => {
      al7 = true;
      if (al6 >= 0) {
        let alh = al6;
        al6 = -1;
        actions.list(alh);
      }
    });
    bus.on("gift:code-done", () => eventsView && eventsView.codeDone());
    bus.on("gift:open", (payload) => {
      let eventId2 = payload && Number.isInteger(payload.eventId) ? payload.eventId : 0;
      if (eventsView) {
        eventsView.open(eventId2);
      } else {
        if (buildTouch3()) {
          eventId = eventId2;
        }
      }
    });
    bus.on("npc:function", (payload) => {
      if (payload && set11.has(payload.func)) {
        payload.handled = true;
        socket.send(PACKET61.NpcClaim, (writer) => {
          writer.i32(payload.npcId);
          writer.i32(payload.func);
        });
        return;
      }
      if (payload && set12.has(payload.func) && eventsView) {
        payload.handled = true;
        npcId = payload.npcId;
        eventsView.focusNpc?.(payload.func);
        actions.list(1);
        return;
      }
      if (payload && payload.func === FUNC_1002) {
        payload.handled = true;
        if (eventsView) {
          eventsView.open();
        }
      }
    });
    let alg = () => {
      if (eventsView) {
        eventsView.close();
      }
      if (pillView) {
        pillView.close();
      }
    };
    bus.on("self:info", alg);
    bus.on("net:state", (payload) => {
      if (payload && payload.state === "closed") {
        al7 = false;
        alg();
        if (eventsView) {
          eventsView.setClaimable([]);
        }
        bus.emit("gift:dots", { ids: [] });
      }
    });
  },
});
var LABELS36 = ["#ffffff", "#1e90ff", "#00ff00", "#9933fa"];
var LABELS37 = ["#普品天机锤", "#蓝品锻造锤", "#绿品锻造锤", "#紫品神锻锤"];
var Nk = [
  {
    id: 0,
    label: "#提升强化星数",
    help: "QianchuiBailianPanel#提升强化星数：锻造成功将会随机提升装备的强化星数3",
  },
  {
    id: 1,
    label: "#提升附加属性",
    help: "QianchuiBailianPanel#提升附加属性：锻造成功将会提升装备每条附加属性的数值",
  },
];
export { LABELS36, LABELS37, Nk };
