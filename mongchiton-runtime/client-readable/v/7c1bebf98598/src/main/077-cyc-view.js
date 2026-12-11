import "./076-build-flag-marks.js";
import {
  L as buildWindow2,
  N as buildGold,
  O as buildInvite,
  P as buildPrize,
  Q as buildBar,
  R as a1z,
  g as VALUE_08,
  h as npcId2,
  i as npcId3,
  k as VALUE_1012,
  m as STATE_0,
  o as VALUE_141,
  p as VALUE_251,
  q as VALUE_345,
  r as VALUE_419,
  s as VALUE_521,
  t as VALUE_621,
  u as VALUE_73,
  v as VALUE_826,
  w as VALUE_1643,
  x as VALUE_200023,
} from "../quests/escort-window.js";
import {
  $ as a1Z,
  N as getTextContent6,
  P as LABELS84,
  T as a2h,
  U as a2i,
  W as buildTouch2,
  aa as a2p,
} from "../quests/assassin-quest.js";
import {
  c as src38,
  d as buildImage,
  f as a2X,
  g as a2Y,
  i as a30,
  k as a32,
} from "../quests/quest-tracker-art.js";
import { g as VALUE_522, k as VALUE_167, l as VALUE_1015 } from "../quests/quest-dialog-text.js";
import { a as a97 } from "../core/feature-registry.js";
import { a as LABELS101 } from "../quests/daily-quest-labels.js";
import { b as buildFlag } from "../guild/guild-flag.js";
import {
  Da as VAN_TIEU_CA_NHAN,
  Ea as VAN_TIEU_BANG_HOI,
  Fa as BANG_HOI2,
  Ga as ab4,
  Ha as ab5,
  Ia as ab6,
  Ma as CAM_CO_BANG_THANH_CONG,
  ob as BANG_0,
  ua as TRUYEN_TONG_DIA_DIEM_VAN_TIEU,
} from "../quests/escort-labels.js";
import { d as agN } from "../ui-kit/item-tooltip-bindings.js";
import { a as ah1 } from "../chat/chat-box.js";
import { v as ahY } from "../ui-kit/rich-text.js";
import { f as buildTip3 } from "../hud/hud-frame.js";
import { v as VALUE_374 } from "../core/core-packets.js";
import { a as buildTouch3 } from "../ui-kit/touch-mode.js";
import { i as ajU } from "../ui-kit/window-placement.js";
import {
  LABELS33,
  Tk,
  _k,
  buildFlagMarks,
  dit,
  name,
  part,
  part2,
  xk,
} from "./076-build-flag-marks.js";
var C_ = (al1) => (al1 ? VAN_TIEU_BANG_HOI : VAN_TIEU_CA_NHAN);
function uit(state) {
  let endRef = state.endRef || {};
  return { ...endRef, id: endRef.id || state.endNpc, sceneId: endRef.sceneId || state.dest };
}
function fit(store, al2) {
  let state = store.state,
    al4 = state.type === npcId3,
    text = C_(al4),
    failed = store.failed,
    endNpc = uit(state),
    al8 = a2i(endNpc),
    record = { live: () => [dit(store.secondsLeft())] },
    record2 = {
      segs: [
        { text: LABELS33["任务回复"] },
        { text: "\x20" },
        { text: a2h(endNpc), tone: "link", go: al8 },
      ],
    },
    alb = failed ? [{ segs: [{ text: LABELS33["任务已失败"], tone: "todo" }] }] : [],
    record3 = { segs: [{ text: LABELS33["点此放弃"], tone: "todo", run: al2.giveUp }] };
  return {
    id: al4 ? _k : xk,
    tree: {
      label: "[0]" + text + "(" + (failed ? LABELS33["已失败"] : LABELS33["进行中"]) + ")",
      state: 1,
    },
    track: {
      title: [
        { text: "[0]" + text, tone: "name" },
        { text: "【" + (failed ? LABELS33["已失败"] : LABELS33["未完成"]) + "】", tone: "todo" },
      ],
      lines: failed
        ? [record2, record, { gap: true }, ...alb, record3]
        : [record2, record, record3, { gap: true }],
    },
    content: [
      { head: LABELS84.TASK_NAME },
      { segs: [{ text: text }] },
      { head: LABELS84.TASK_DESC },
      { segs: [{ text: ab5 }, { text: a2h(endNpc), tone: "npc", go: al8 }] },
    ],
    tip: [
      { head: LABELS84.TASK_TRACK },
      { gap: true },
      {
        segs: [
          { text: LABELS84.REPORT_TO + "\x20", tone: "label" },
          { text: a2h(endNpc), tone: "link", go: al8 },
          { text: "!", tone: "label" },
        ],
      },
      record,
      ...alb,
      { head: LABELS84.HANDIN_NPC },
      { segs: [{ text: a2h(endNpc), tone: "npc", go: al8 }] },
    ],
    abandon: { lines: [{ text: LABELS84.ABANDON_ASK }, { text: text }] },
  };
}
function eq(al1, state) {
  let text = C_(al1),
    endNpc = { ...(state.acceptRef || {}) },
    al5 = a2i(endNpc.id ? endNpc : null);
  return {
    id: al1 ? _k : xk,
    tree: { label: "[0]" + text + "(" + LABELS33["未接"] + ")", state: 0 },
    track: {
      title: [
        { text: "[0]" + text, tone: "name" },
        { text: "【" + LABELS33["未接取"] + "】", tone: "able" },
      ],
      lines: [
        {
          segs: [
            { text: LABELS33["任务接取"] },
            { text: "\x20" },
            { text: a2h(endNpc), tone: "link", go: al5 },
          ],
        },
      ],
    },
    content: [
      { head: LABELS84.TASK_NAME },
      { segs: [{ text: text }] },
      { head: LABELS84.TASK_DESC },
      { segs: [{ text: ab6 }] },
      { gap: true },
    ],
    tip: [
      { gap: true },
      { head: LABELS84.ACCEPT_NPC },
      { segs: [{ text: a2h(endNpc), tone: "npc", go: al5 }] },
    ],
    abandon: null,
  };
}
function getRows(store, able, al3) {
  if (!store.known) {
    return [];
  }
  let state = store.state;
  if (!able) {
    return state.type === VALUE_08 ? [] : [fit(store, al3)];
  }
  if (state.type !== VALUE_08) {
    return [];
  }
  let list = [];
  if (state.canSelf) {
    list.push(eq(false, state));
  }
  if (state.canGuild) {
    list.push(eq(true, state));
  }
  return list;
}
function oq(store, npcId, value1643, al4) {
  let state = store.state,
    list = [],
    al7 = "[" + BANG_HOI2 + "]";
  return store.active
    ? (npcId !== state.endNpc ||
        (store.failed
          ? list.push({
              label: "" + al7 + VAN_TIEU_CA_NHAN + "(" + LABELS33["已失败"] + ")",
              tone: "fail",
              link: LABELS33["点此放弃"],
              run: al4.giveUp,
            })
          : list.push({
              label: "" + al7 + C_(state.type === npcId3) + "(" + part2 + ")",
              tone: "done",
              run: al4.deliver,
            })),
      list)
    : (npcId === value1643 &&
        state.canSelf &&
        list.push({
          label: "" + al7 + VAN_TIEU_CA_NHAN + "(" + part + ")",
          tone: "able",
          run: al4.openSelf,
        }),
      npcId === value1643 &&
        state.canGuild &&
        list.push({
          label: "" + al7 + VAN_TIEU_BANG_HOI + "(" + part + ")",
          tone: "able",
          run: al4.openGuild,
        }),
      list);
}
var RANK_1 = 1;
var VALUE_411 = 4;
var VALUE_510 = 5;
a97({
  name: "partytask",
  init(al1) {
    let { bus, scene, game } = al1;
    al1.addStyle("css/partytask.css");
    let store = new Tk(al1.socket);
    game.noAutoPick = (alz) => store.flagTags.has(alz.id);
    let record = { id: 0, rank: 0, name: "" },
      leader = () => record.id !== 0 && record.rank === RANK_1,
      notice = (text, type = 0) => bus.emit("notice", { type: type, text: text }),
      level = () => (game.attr ? game.attr.level : 1),
      touch = buildTouch3(),
      alb = () => ({
        visible: false,
        open() {},
        close() {},
        refresh() {},
        show() {},
        ask() {},
        dismiss() {},
      }),
      alert = touch ? alb() : buildGold(al1.ui),
      invite = touch ? alb() : buildInvite(al1.ui, store),
      prize = touch ? alb() : buildPrize(al1.ui, store),
      map = new Map();
    if (typeof fetch == "function") {
      ah1()
        .then((result) => {
          for (let alA of Array.isArray(result.scenes) ? result.scenes : []) {
            map.set(alA.id, alA.name);
          }
        })
        .catch(() => {});
    }
    let sceneName = (alz) => map.get(alz) || "",
      goNpc = () => bus.emit("travel:to", { sceneId: VALUE_200023, npcId: VALUE_1643 }),
      ali = () => alert.ask([{ text: ab4 }], () => store.cancel(), null),
      env = {
        level: level,
        leader: leader,
        goNpc: goNpc,
        notice: notice,
        alert: (alz) => alert.show(alz),
      },
      win = touch ? alb() : buildWindow2(al1.ui, store, env),
      flagEnv = {
        alert: (alz) => alert.show(alz),
        tip: (alz, tip) => buildTip3(alz, tip),
        notice: notice,
        guild: () => al1.game.guild || null,
      },
      flag = buildFlag(al1.ui, store, flagEnv),
      element = al1.ui.querySelector(".hud-function") || al1.ui,
      bar = buildBar(element, {
        onCancel: ali,
        tip: (alz, tip) => buildTip3(alz, tip),
        sceneName: sceneName,
      });
    bus.on("task:extra", (payload) => {
      payload.name = name;
      payload.rows = getRows(store, payload.able, { giveUp: ali });
    });
    bus.on("task:extra-abandon", ({ id }) => {
      if (id === xk || id === _k) {
        store.cancel();
      }
    });
    let joined = "",
      emitTaskExtraChanged = () => {
        let state = store.state,
          joined2 = [
            store.known,
            state.type,
            state.status,
            store.failed,
            state.endNpc,
            state.dest,
            state.canSelf,
            state.canGuild,
          ].join("|");
        if (joined2 !== joined) {
          joined = joined2;
          bus.emit("task:extra-changed");
        }
      };
    function alr() {
      win.close();
      flag.close();
      flag.closeDialogs();
      invite.dismiss();
      prize.close();
      alert.close();
    }
    let range = 0;
    store.on("state", (payload) => {
      emitTaskExtraChanged();
      if (payload.type === 0) {
        range = 0;
        bar.hide();
        prize.close();
      } else {
        if (payload.status === VALUE_1012 && !store.bar) {
          bar.set({ state: 1, minutes: 0, range: 0, x: 0, y: 0, scene: 0, seconds: 0 });
        }
      }
    });
    let ownerDocument = al1.ui.ownerDocument,
      buildHud = () =>
        !!(
          ownerDocument &&
          ownerDocument.documentElement &&
          ownerDocument.documentElement.classList.contains("mk-hud")
        );
    store.on("bar", (payload) => {
      bar.set(payload);
      let range2 = payload.state === STATE_0 ? payload.range : 0;
      if (range2 !== 0 && range2 !== range && buildHud()) {
        notice(bar.tipText().replace(/\n/g, "\x20"));
      }
      range = range2;
      emitTaskExtraChanged();
    });
    store.on("invite", (payload) => invite.show(payload));
    store.on("confirm", (payload) => {
      invite.dismiss();
      alert.ask(
        a1z(payload),
        () => store.switchToGuild(true),
        () => store.switchToGuild(false),
      );
    });
    let timer = 0;
    store.on("teleport", ({ ok }) => {
      invite.dismiss();
      clearInterval(timer);
      if (!ok) {
        return;
      }
      let alA = VALUE_510;
      timer = setInterval(() => {
        if (scene.main) {
          scene.float(scene.main, TRUYEN_TONG_DIA_DIEM_VAN_TIEU + alA, "countdown", game.nowMs);
        }
        alA -= 1;
        if (alA <= 0) {
          clearInterval(timer);
        }
      }, 1000);
    });
    store.on("reward", (payload) => prize.show(payload));
    store.on("cart", (payload) => bus.emit("partytask:cart", payload));
    store.on("flagInfo", (payload) => bus.emit("guild:flag", { img: payload.img }));
    store.on("hour", (open) => bus.emit("flag:hour", { open: open }));
    store.on("result", ({ op: alz, ok }) => {
      if (ok) {
        if (alz === VALUE_141) {
          win.close();
        } else {
          if (alz === VALUE_251 || alz === VALUE_345) {
            prize.close();
          } else {
            if (alz === VALUE_419 || alz === VALUE_521) {
              store.needUpgrade();
            } else {
              if (alz === VALUE_621 || alz === VALUE_73 || alz === VALUE_826) {
                if (alz === VALUE_621) {
                  notice(CAM_CO_BANG_THANH_CONG);
                }
                flag.closeDialogs();
                if (flag.visible) {
                  store.needFlags(true);
                }
              }
            }
          }
        }
      }
    });
    bus.on("guild:self", (payload) => {
      record.id = payload.id;
      record.rank = payload.rank;
      record.name = payload.id !== 0 && payload.name ? payload.name : "";
      win.refresh();
      if (payload.id === 0) {
        flag.close();
      }
    });
    bus.on("guild:panel", (payload) => {
      if (!(!store.known || record.id === 0)) {
        if (payload.panel === "task") {
          payload.handled = true;
          win.open("self");
        } else {
          if (payload.panel === "flag") {
            payload.handled = true;
            flag.enter();
          }
        }
      }
    });
    bus.on("partytask:open", (payload) => {
      if (store.known && record.id !== 0) {
        win.open(payload && payload.tab ? payload.tab : "self");
      }
    });
    bus.on("partytask:flag-open", () => {
      if (store.known && record.id !== 0) {
        flag.open();
      }
    });
    bus.on("npc:menu", (payload) => {
      if (!(!store.known || !Array.isArray(payload.rows))) {
        payload.rows.push(
          ...oq(store, payload.npcId, VALUE_1643, {
            openSelf: () => win.open("self"),
            openGuild: () => win.open("guild"),
            giveUp: ali,
            deliver: () => store.askReward(),
          }),
        );
      }
    });
    scene.hooks.drawOver.push(function (alz) {
      let flagTags = store.flagTags;
      if (flagTags.size === 0) {
        return;
      }
      let visible = scene.visible;
      for (let index = 0; index < visible.length; index++) {
        let alD = visible[index];
        if (alD.kind !== VALUE_374 || alD.dead) {
          continue;
        }
        let flagTag = flagTags.get(alD.id);
        if (flagTag === undefined) {
          continue;
        }
        let label = al1.labels.get(BANG_0.replace("$0", flagTag.guild), ahY);
        if (!label || !label.w) {
          continue;
        }
        let alG = alD.nameTop + VALUE_411;
        alz.draw(
          label.tex,
          label.sx,
          label.sy,
          label.w,
          label.h,
          Math.round(alD.px) - (label.w >> 1),
          alG - label.h,
          label.w,
          label.h,
          1,
          false,
          0,
          16777215,
        );
        alD.headTop = Math.min(alD.headTop, alG - label.h);
      }
    });
    let flagMarks = buildFlagMarks(al1, store, () => record.name),
      aly = 0;
    scene.hooks.update.push(function (alz) {
      if (alz >= aly && (store.flagTags.size > 0 || flagMarks.marks.size > 0)) {
        aly = alz + 500;
        flagMarks.update();
      }
    });
    bus.on("scene:enter", () => {
      flagMarks.clear();
      store.leaveScene();
    });
    bus.on("self:info", () => {
      alr();
      bar.hide();
      store.reset();
      record.id = 0;
      record.name = "";
      record.rank = 0;
      emitTaskExtraChanged();
    });
    bus.on("net:state", ({ state }) => {
      if (state === "closed") {
        alr();
        clearInterval(timer);
      }
    });
    al1.onKey("Escape", () => {
      if (alert.visible) {
        alert.close();
      } else {
        if (prize.visible) {
          prize.close();
        } else {
          if (flag.visible) {
            flag.close();
          } else {
            win.close();
          }
        }
      }
    });
    al1.game.partytask = {
      store: store,
      open: (alz) => win.open(alz),
      openFlags: () => flag.open(),
      kinds: { PT_SELF: npcId2, PT_GUILD: npcId3 },
      flagEnv: flagEnv,
      thayCo: (alz) => {
        flag.close();
        flag.closeDialogs();
        flag = alz;
      },
    };
    if (touch) {
      al1.game.partytaskM = {
        store: store,
        win: win,
        invite: invite,
        prize: prize,
        alert: alert,
        env: env,
        giveUp: ali,
      };
    }
  },
});
var CYC_TASK_PANEL = "CycTaskPanel#";
var CycView = class {
  constructor(al1, env, al3) {
    this.env = env;
    this.on = al3;
    this.taskId = 0;
    this.box = a2X("div", "lt-cyc hidden");
    let portrait = a2X("div", "lt-head");
    portrait.append(a2X("div", "lt-title-text", LABELS101["金钱帮环式任务"]));
    portrait.append(a2Y("lt-close", "", () => this.close()));
    let bodyElement = a2X("div", "lt-body"),
      buildLabel = (al8, textContent = "") => a2X("div", "lt-label " + al8, textContent);
    this.lb1 = buildLabel("lt-c-lb1 lt-white");
    this.acceptEl = buildLabel("lt-c-accept lt-white");
    this.lb2 = buildLabel("lt-c-lb2 lt-blue");
    this.lb3 = buildLabel("lt-c-lb3 lt-white");
    this.completeEl = buildLabel("lt-c-complete lt-white");
    this.lb4 = buildLabel("lt-c-lb4 lt-blue");
    this.lb5 = buildLabel("lt-c-lb5 lt-blue");
    this.targetEl = a2X("div", "lt-c-target lt-white");
    this.diffEl = buildLabel("lt-c-diff lt-green");
    this.prizeTextEl = buildLabel("lt-c-prize-text lt-white");
    this.prizeLvEl = buildLabel("lt-c-prize-lv lt-green");
    this.prizeEl = a2X("div", "lt-c-prizes");
    this.appendEl = buildLabel("lt-c-append lt-white");
    this.easierBtn = a2Y("lt-btn2 lt-c-easier", LABELS101[CYC_TASK_PANEL + "降低任务难度"], () =>
      this.on.easier(this.taskId),
    );
    this.richerBtn = a2Y("lt-btn2 lt-c-richer", LABELS101[CYC_TASK_PANEL + "提升奖励回报"], () =>
      this.on.richer(this.taskId),
    );
    let btn2Element = a2Y("lt-btn2 lt-c-ok", LABELS101[CYC_TASK_PANEL + "开始任务"], () =>
      this.close(),
    );
    bodyElement.append(
      a2X("div", "lt-c-bg"),
      buildLabel("lt-c-head lt-orange", LABELS101[CYC_TASK_PANEL + "金钱帮环式任务完成情况一览"]),
      this.lb1,
      this.acceptEl,
      this.lb2,
      this.lb3,
      this.completeEl,
      this.lb4,
      this.lb5,
      buildLabel("lt-c-target-head lt-green", LABELS101["本次任务目标"]),
      this.targetEl,
      this.easierBtn,
      buildLabel("lt-c-diff-head lt-green", LABELS101["难度"]),
      this.diffEl,
      buildLabel("lt-c-diff-note lt-white", LABELS101[CYC_TASK_PANEL + "最小为1"]),
      buildLabel("lt-c-prize-head lt-green", LABELS101[CYC_TASK_PANEL + "本次任务奖励"]),
      this.prizeTextEl,
      this.richerBtn,
      this.prizeEl,
      buildLabel("lt-c-lv-head lt-green", LABELS101[CYC_TASK_PANEL + "丰厚度"]),
      this.prizeLvEl,
      buildLabel("lt-c-lv-note lt-white", LABELS101[CYC_TASK_PANEL + "最大为10"]),
      buildLabel("lt-c-append-head lt-green", LABELS101[CYC_TASK_PANEL + "本次任务完成额外奖励"]),
      this.appendEl,
      btn2Element,
    );
    this.box.append(portrait, bodyElement);
    al1.appendChild(this.box);
    a32(this.box, portrait, (al8) => ({
      maxX: Math.max(0, window.innerWidth - al8.width),
      maxY: Math.max(0, window.innerHeight - 34),
    }));
  }
  get isOpen() {
    return !this.box.classList.contains("hidden");
  }
  show(info, task, loop) {
    this.taskId = info.id;
    let al4 = info.type === VALUE_522;
    this.lb1.textContent = LABELS101[CYC_TASK_PANEL + (al4 ? "本周接取次数" : "今日接取次数")];
    this.lb2.textContent =
      LABELS101[
        CYC_TASK_PANEL + (al4 ? "每周最多可接取200次试炼任务" : "每日最多可接取金钱帮任务20次")
      ];
    this.lb3.textContent = LABELS101[CYC_TASK_PANEL + (al4 ? "本周完成次数" : "今日完成次数")];
    this.lb4.textContent = LABELS101[CYC_TASK_PANEL + (al4 ? "次数=100时" : "次数=10时")];
    this.lb5.textContent = LABELS101[CYC_TASK_PANEL + (al4 ? "次数=200" : "次数=20时")];
    this.acceptEl.textContent = String(loop.loop + 1);
    this.completeEl.textContent = String(loop.loop);
    let touch = buildTouch2(info, task, this.env.level());
    this.targetEl.replaceChildren(
      ...touch.map((item) => a30("lt-c-target-line", "", item.segs, this.on.go)),
    );
    this.diffEl.textContent = String(loop.difficulty);
    this.easierBtn.disabled = loop.difficulty <= VALUE_167;
    this.prizeTextEl.textContent = a1Z(info, loop).join(",");
    this.prizeLvEl.textContent = String(loop.bonus);
    this.richerBtn.disabled = loop.bonus >= VALUE_1015;
    this.drawPrizes(info);
    this.appendEl.textContent = getTextContent6(loop);
    if (!this.isOpen) {
      this.box.classList.remove("hidden");
      if (this.on.toggle) {
        this.on.toggle(true);
      }
    }
    ajU(this.box);
  }
  close() {
    if (this.isOpen) {
      this.hideTip();
      this.box.classList.add("hidden");
      if (this.on.toggle) {
        this.on.toggle(false);
      }
    }
  }
  drawPrizes(info) {
    let nodes = [];
    a2p(info, this.env.party()).forEach((item, index) => {
      let node = a2X("div", "lt-prize");
      node.style.left = index * 38 + "px";
      let portrait = a2X("div", "lt-prize-icon");
      if (item.icon > 0) {
        buildImage(portrait, "" + src38 + item.icon + ".jpg", "lt-prize-img", item.name);
      }
      node.append(
        portrait,
        a2X("span", "lt-prize-count", item.count === 0 ? "" : String(item.count)),
      );
      agN(
        node,
        () => (item.id > 0 ? { id: item.id, count: item.count } : null),
        () => this.env.items(),
      );
      nodes.push(node);
    });
    this.prizeEl.replaceChildren(...nodes);
  }
  hideTip() {
    let al1 = this.env.items();
    if (al1 && al1.tooltip) {
      al1.tooltip.hide();
    }
  }
};
export { CycView };
