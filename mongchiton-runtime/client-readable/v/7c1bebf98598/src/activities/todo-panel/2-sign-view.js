import "./1-activity-view.js";
import { a as e } from "../double-exp-hours.js";
import { a as Win, b as h, c as DailyWindowFrame } from "../../rewards/daily-window-frame.js";
import { a as k } from "../../core/feature-registry.js";
import {
  a,
  b as m,
  c as buildAbs,
  d as buildBtn,
  e as p,
  f as r,
  h as buildItem,
  i as u,
  j as PACKET,
  k as PACKET2,
  l as VALUE_1,
  m as VALUE_2,
  n as VALUE_12,
  o as VALUE_22,
  p as VALUE_4,
  q as VALUE_8,
  r as VALUE_16,
  s as VALUE_13,
  t as VALUE_23,
} from "../../ui-kit/activity-item-slot.js";
import { c as LABELS3 } from "../../rewards/welfare-art.js";
import { f as buildTip, h as buildEvent } from "../../hud/hud-frame.js";
import { h as a9 } from "../../core/hotkeys-and-open-events.js";
import {
  F as type,
  G as VALUE_42,
  I as type2,
  J as VALUE_7,
  K as VALUE_82,
  L as VALUE_222,
  N as VALUE_24,
  O as type3,
} from "../../ui-kit/art-loader.js";
import { a as buildTouch } from "../../ui-kit/touch-mode.js";
import { ActivityView, BenefitView } from "./1-activity-view.js";
var DL_HUD_ACTIVE = "dl-hud-active";
function buildHudBtn(al, bus) {
  let element = typeof al.querySelector == "function" ? al.querySelector(".minimap-body") : null,
    buildHudBtn = (dlHudActive, ax, ay, az) => {
      let button = document.createElement("button");
      button.type = "button";
      button.className = "dl-hud-btn hidden " + dlHudActive;
      button.setAttribute("aria-label", ax);
      let span = document.createElement("span");
      span.className = "dl-hud-dot hidden";
      button.appendChild(span);
      button.addEventListener("click", () => {
        button.blur();
        az();
      });
      buildTip(button, () => ay, "is-white");
      (element || al).appendChild(button);
      return { b: button, dot: span };
    },
    event = buildEvent({
      key: "qiandao",
      order: 1,
      className: "dl-hud-sign",
      label: "Điểm danh",
      tip: () => "Nhận quà",
      onClick: () => bus.emit("daily:open", { panel: "sign" }),
    }),
    hudBtn = buildHudBtn(
      DL_HUD_ACTIVE,
      "Hoạt động",
      'Xem "BOSS và xác suất rơi"\nXem "Hoạt động mỗi ngày", "Phó bản" và "Phần thưởng"',
      () => bus.emit("daily:open", { panel: "active" }),
    ),
    hudBtn2 = buildHudBtn(
      "dl-hud-info",
      "Thông tin",
      'Xem "Thông báo hệ thống"\nXem "Thu hoạch hôm nay"',
      () => bus.emit("daily:open", { panel: "benefit" }),
    ),
    as = false,
    setActiveDot = (aw) => {
      aw = !!aw;
      hudBtn.dot.classList.toggle("hidden", !aw);
      if (aw !== as) {
        as = aw;
        bus.emit("hud:dot", { name: DL_HUD_ACTIVE, on: aw });
      }
    },
    setInGame = (aw) => {
      event.show(aw);
      for (let ax of [hudBtn, hudBtn2]) {
        ax.b.classList.toggle("hidden", !aw);
      }
    };
  bus.on("scene:enter", () => setInGame(true));
  bus.on("net:state", (payload) => {
    if (payload && payload.state === "closed") {
      setInGame(false);
    }
  });
  bus.on("kick", () => setInGame(false));
  bus.on("daily:hint", (payload) => event.dot(!!(payload && payload.sign)));
  return {
    sign: event.el,
    active: hudBtn.b,
    info: hudBtn2.b,
    setInGame: setInGame,
    setActiveDot: setActiveDot,
  };
}
var VALUE_100 = 100;
var VALUE_5000 = 5000;
function Ut(al) {
  return al === VALUE_42
    ? "notice"
    : al === type2 ||
        al === VALUE_7 ||
        al === VALUE_82 ||
        al === VALUE_222 ||
        al === type ||
        al === VALUE_24 ||
        al === type3
      ? ""
      : "news";
}
var z = (al) => (al < 10 ? "0" : "") + al;
function Qt(al, text) {
  let date = new Date(al);
  return (
    "【" +
    z(date.getHours()) +
    ":" +
    z(date.getMinutes()) +
    ":" +
    z(date.getSeconds()) +
    "】\x20" +
    text
  );
}
function _t(text) {
  return String(text)
    .replace(/<br\s*\/?>/gi, "\x20")
    .replace(/<[^>]*>/g, "")
    .trim();
}
var TodoPanel = class {
  constructor() {
    this.notice = [];
    this.news = [];
    this.offset = 0;
  }
  setServerTime(al, am = Date.now()) {
    if (Number.isFinite(al) && al > 0) {
      this.offset = al - am;
    }
  }
  add(al, text, an = Date.now()) {
    if (typeof text != "string") {
      return "";
    }
    let ao = Ut(al),
      text2 = _t(text);
    return !ao || text2 === ""
      ? ""
      : (ao === "notice"
          ? (this.notice.push({ at: an + this.offset, text: text2 }),
            this.notice.splice(0, Math.max(0, this.notice.length - VALUE_100)))
          : (this.news.push(text2), this.news.splice(0, Math.max(0, this.news.length - VALUE_100))),
        ao);
  }
  mergeServer(affiche) {
    let map = affiche
      .map((item) => ({ at: item.at, text: _t(item.text) }))
      .filter((item) => item.text !== "");
    for (let an of this.notice) {
      if (!map.some((item) => item.text === an.text && Math.abs(item.at - an.at) < VALUE_5000)) {
        map.push(an);
      }
    }
    map.sort((left, right) => left.at - right.at);
    this.notice = map.slice(-VALUE_100);
  }
  lines(kind) {
    return kind === "notice"
      ? this.notice.map((item) => Qt(item.at, item.text))
      : this.news.slice();
  }
  clear() {
    this.notice = [];
    this.news = [];
  }
};
var SignView = class {
  constructor(root, actions, onClose) {
    this.actions = actions;
    this.data = null;
    this.selected = 0;
    this.win = new Win(root, {
      className: "dl-sign",
      title: "Mỗi ngày tích lũy",
      width: 503,
      height: 447,
      onOpen: () => {
        this.selected = 0;
        actions.request();
      },
      onClose: onClose,
    });
    let canvas = this.win.canvas;
    canvas.append(m(p(a("div", "dl-abs dl-sign-bg"), "signBg"), 10, 4));
    this.month = buildAbs("dl-orange dl-plain dl-sign-month", "", 20, 10, 60);
    this.count = buildAbs("dl-orange dl-plain dl-sign-count", "", 400, 10, 60);
    this.days = m(a("div", "dl-abs dl-sign-days"), 20, 60);
    this.tabs = m(a("div", "dl-abs dl-tabs dl-sign-tabs"), 20, 320);
    this.box = m(r(a("div", "dl-abs dl-box dl-sign-box"), LABELS3.box), 19, 344, 468, 52);
    this.items = m(a("div", "dl-abs dl-items"), 10, 10);
    this.getBtn = m(
      buildBtn("dl-abs dl-second dl-sign-get", "Nhận quà", LABELS3.second, () => {
        if (this.data) {
          actions.claim(this.tierDay());
        }
      }),
      395,
      3,
    );
    this.box.append(this.items, this.getBtn);
    this.signBtn = m(
      buildBtn("dl-abs dl-second dl-sign-btn", "Tích lũy", LABELS3.second, () => actions.check()),
      415,
      371,
    );
    canvas.append(
      this.month,
      buildAbs("dl-orange dl-plain dl-sign-count-label", "Số lần tích lũy :", 300, 10, 100),
      this.count,
      this.days,
      this.tabs,
      this.box,
      this.signBtn,
    );
  }
  tierDay() {
    return this.selected || (this.data ? this.data.focus : 1);
  }
  update(data) {
    this.data = data;
    if (!data.open) {
      this.win.close();
      return;
    }
    if (!this.win.visible) {
      return;
    }
    this.month.textContent = "T. " + data.month;
    this.count.textContent = h(data) + "  lần";
    this.renderDays(data);
    this.renderTiers(data);
    let disabled = (data.mask & (1 << data.today)) !== 0;
    this.signBtn.disabled = disabled;
  }
  renderDays(data) {
    let cardNodes = [],
      an = data.firstWeekday - 1;
    for (let index = 0; index < 42; index++) {
      let x = 65 * (index % 7) + 5,
        y = 36 * Math.floor(index / 7) + 20,
        ar = index - an + 1;
      if (ar < 1 || ar > data.days) {
        cardNodes.push(m(p(a("div", "dl-abs dl-day"), "dayEmpty"), x, y));
        continue;
      }
      let as = (data.mask & (1 << ar)) !== 0,
        au = m(
          p(a("div", "dl-abs dl-day" + (as ? " is-signed" : "")), as ? "daySigned" : "dayOpen"),
          x,
          y,
        );
      au.dataset.day = String(ar);
      cardNodes.push(au, buildAbs("dl-yellow dl-plain dl-day-num", String(ar), x, y + 10, 64));
      if (ar === data.today) {
        cardNodes.push(m(p(a("div", "dl-abs dl-today"), "today"), x + 2, y));
      }
    }
    u(this.days, cardNodes);
  }
  renderTiers(data) {
    let am = this.tierDay();
    u(
      this.tabs,
      data.tiers.map((tier) => {
        let tabElement = buildBtn("dl-tab", tier.day + " ngày", LABELS3.tab, () => {
          this.selected = tier.day;
          this.renderTiers(this.data);
        });
        tabElement.classList.toggle("is-down", tier.day === am);
        return tabElement;
      }),
    );
    let tier = data.tiers.find((tier) => tier.day === am) || data.tiers[0];
    u(this.items, tier ? tier.rewards.map(buildItem) : []);
    let state = tier ? tier.state : 0;
    this.getBtn.textContent = state === VALUE_2 ? "Đã nhận" : "Nhận quà";
    this.getBtn.disabled = state !== VALUE_1;
  }
};
var Jt = { news: null };
k({
  name: "daily",
  init(al) {
    al.addStyle("css/daily.css");
    al.addStyle("css/vscroll.css");
    let { socket, bus } = al,
      store = new DailyWindowFrame(),
      now = () => performance.now(),
      aq = (aK, aL) => socket.send(aK, aL),
      signView = buildTouch()
        ? null
        : new SignView(
            al.ui,
            {
              request: () => aq(PACKET.SignInfo),
              check: () => aq(PACKET.SignCheck),
              claim: (aK) => aq(PACKET.SignClaim, (writer) => writer.i32(aK)),
            },
            () => bus.emit("daily:sign-closed"),
          ),
      activityView = buildTouch()
        ? null
        : new ActivityView(
            al.ui,
            {
              requestActive: () => aq(PACKET.ActiveInfo),
              requestOnline: () => aq(PACKET.OnlineInfo),
              check: () => aq(PACKET.ActiveCheck),
              chest: (aK) => aq(PACKET.ChestClaim, (writer) => writer.u8(aK)),
              login: (aK) => aq(PACKET.LoginClaim, (writer) => writer.i32(aK)),
              box: () => aq(PACKET.BoxClaim),
              pending: (id) => aq(PACKET.PendingTake, (writer) => writer.i32(id)),
              closed: () => bus.emit("daily:active-closed"),
            },
            store,
            now,
          ),
      news = new TodoPanel();
    Jt.news = news;
    let benefitView = buildTouch()
      ? null
      : new BenefitView(
          al.ui,
          {
            bus: bus,
            requestAffiche: () => aq(PACKET.Affiche),
            request: () => {
              aq(PACKET.BenefitInfo);
              bus.emit("daily:benefit-open");
            },
          },
          news,
          now,
        );
    bus.on("notice", (payload) => {
      let kind = payload ? news.add(payload.type, payload.text) : "";
      if (kind) {
        if (benefitView) {
          benefitView.newsChanged(kind);
        }
        bus.emit("daily:news", { kind: kind });
      }
    });
    let id = 0;
    bus.on("self:info", (payload) => {
      if (payload && id !== 0 && payload.id !== id) {
        news.clear();
      }
      id = payload ? payload.id : 0;
      let aL = al.game && al.game.self;
      news.setServerTime(aL ? aL.serverTime : 0);
    });
    if (benefitView) {
      bus.on("daily:todo", (payload) =>
        benefitView.setTodo(payload && Array.isArray(payload.groups) ? payload.groups : []),
      );
    }
    let hudBtn = buildHudBtn(al.ui, bus),
      map = new Map(),
      az = (entries) => {
        for (let [first, second] of entries) {
          map.set(first, !!second);
          if (activityView) {
            activityView.setTabDot(first, second);
          }
        }
        hudBtn.setActiveDot([...map.values()].some(Boolean));
      },
      aA = (key, aL) => az([[key, aL]]);
    bus.on("activity:dot", (payload) => {
      if (payload && payload.dots && typeof payload.dots == "object") {
        az(Object.entries(payload.dots));
      } else {
        if (payload && typeof payload.key == "string") {
          aA(payload.key, payload.on);
        }
      }
    });
    bus.on("net:state", (payload) => {
      if (payload && payload.state === "closed") {
        aB = aC = aD = false;
        emitDailyAuto();
        az([...map.keys()].map((key) => [key, false]));
      }
    });
    let aB = false,
      aC = false,
      aD = false,
      busy = false,
      emitDailyAuto = () => {
        let busy2 = aB || aC || aD;
        if (busy2 !== busy) {
          busy = busy2;
          bus.emit("daily:auto", { busy: busy2 });
        }
      },
      emitDailyOpen = () => {
        aC = true;
        emitDailyAuto();
        if (activityView) {
          activityView.open("active");
        } else {
          bus.emit("daily:open", { panel: "active" });
        }
      },
      emitDailyOpen2 = () => {
        let aK = id + ":" + new Date().toDateString();
        try {
          if (globalThis.localStorage.getItem("vlcm.diemdanh.tuMo") === aK) {
            return;
          }
          globalThis.localStorage.setItem("vlcm.diemdanh.tuMo", aK);
        } catch {
          if (emitDailyOpen2.done) {
            return;
          }
        }
        emitDailyOpen2.done = true;
        aB = true;
        emitDailyAuto();
        bus.emit("daily:open", { panel: "sign" });
      };
    bus.on("daily:sign-closed", () => {
      if (aB) {
        aB = false;
        if (aD) {
          aD = false;
          emitDailyOpen();
        }
        emitDailyAuto();
      }
    });
    bus.on("daily:active-closed", () => {
      aC = false;
      emitDailyAuto();
    });
    if (!buildTouch()) {
      let element = document.createElement("div");
      element.className = "dl-x2-tip";
      element.hidden = true;
      let span = document.createElement("span"),
        button = document.createElement("button");
      button.type = "button";
      button.className = "dl-x2-close";
      button.textContent = "×";
      button.title = "Đóng";
      element.append(span, button);
      al.ui.append(element);
      let aN = e(al, {
        hien(textContent) {
          span.textContent = textContent;
          element.hidden = false;
        },
        an() {
          element.hidden = true;
        },
      });
      button.addEventListener("click", () => aN.tat());
    }
    let emitDailyBox = () => {
        let aO = store.boxLeft(now());
        bus.emit("daily:box", { has: aO >= 0, readyAt: aO >= 0 ? now() + aO * 1000 : 0 });
      },
      emitDailyData = (what) => {
        switch ((bus.emit("daily:data", { what: what, store: store }), what)) {
          case "sign":
            if (signView) {
              signView.update(store.sign);
            }
            break;
          case "online":
            if (activityView) {
              activityView.updateOnline(store.online);
            }
            break;
          case "active":
            if (activityView) {
              activityView.updateActive(store.active);
            }
            break;
          case "box":
            if (activityView) {
              activityView.updateBox();
            }
            emitDailyBox();
            break;
          case "pending":
            if (activityView) {
              activityView.updateBox();
            }
            break;
          case "benefit":
            if (benefitView) {
              benefitView.update(store.benefit);
            }
            break;
          case "affiche":
            news.mergeServer(store.affiche);
            if (benefitView) {
              benefitView.newsChanged("notice");
            }
            bus.emit("daily:news", { kind: "notice", affiche: true });
            break;
          case "open":
            if (a9()) {
              break;
            }
            if (store.openPanel === VALUE_23) {
              emitDailyOpen2();
            } else {
              if (store.openPanel === VALUE_13) {
                if (aB) {
                  aD = true;
                  emitDailyAuto();
                } else {
                  emitDailyOpen();
                }
              }
            }
            break;
          case "codeDone":
            bus.emit("gift:code-done");
            break;
          case "hint": {
            let record = {
              flags: store.hint,
              sign: (store.hint & VALUE_12) !== 0,
              active: (store.hint & VALUE_22) !== 0,
              login: (store.hint & VALUE_4) !== 0,
              pending: (store.hint & VALUE_8) !== 0,
              box: (store.hint & VALUE_16) !== 0,
            };
            az([
              ["active", record.active],
              ["online", record.login || record.pending || record.box],
            ]);
            bus.emit("daily:hint", record);
            break;
          }
          default:
        }
      };
    for (let aO of Object.values(PACKET2)) {
      socket.on(aO, (aP) => emitDailyData(store.apply(aO, aP, now())));
    }
    bus.on("daily:open", (payload) => {
      switch (payload && payload.panel) {
        case "sign":
          if (signView) {
            signView.win.open();
          }
          break;
        case "active":
        case "online":
          if (activityView) {
            activityView.open(payload.panel);
          }
          break;
        case "benefit":
          if (benefitView) {
            benefitView.win.open();
          }
          break;
        default:
          if (payload && activityView && activityView.hasTab(payload.panel)) {
            activityView.open(payload.panel);
          }
      }
    });
    bus.on("daily:claim-box", () => aq(PACKET.BoxClaim));
  },
});
export { Jt };
