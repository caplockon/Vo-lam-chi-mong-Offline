import "./075-canvas-view.js";
import {
  A as readRecord72,
  B as getReward,
  C as getBar,
  D as readRecord73,
  E as getCart,
  F as readRecord74,
  G as readRecord75,
  H as getFlagInfo,
  I as readRecord76,
  e as PACKET39,
  f as PACKET40,
  g as VALUE_08,
  h as npcId2,
  i as npcId3,
  j as VALUE_09,
  l as VALUE_1310,
  n as STATE_23,
  y as readRecord77,
  z as readRecord78,
} from "../quests/escort-window.js";
import {
  a as LABELS90,
  b as PACKET56,
  c as PACKET57,
  e as VALUE_9606,
  f as VALUE_9231,
  g as NUMBERS84,
  h as VALUE_1228,
  j as NUMBERS85,
} from "../equipment/compose-labels.js";
import { a as a97 } from "../core/feature-registry.js";
import { pb as LABELS103, rb as aba } from "../quests/escort-labels.js";
import { b as acP } from "../arena/arena-hud.js";
import { a as aif } from "../ui-kit/title-tooltip.js";
import { I as aiH } from "../core/core-packets.js";
import { a as buildTouch3 } from "../ui-kit/touch-mode.js";
import { x as getSrc8 } from "../core/environment.js";
import { CardView } from "./074-card-view.js";
import { CanvasView, CanvasView2, DrillView } from "./075-canvas-view.js";
var vk = class {
  constructor(socket) {
    this.socket = socket;
    this.listeners = [];
    for (let [key, entry] of Object.entries(PACKET57)) {
      aiH[entry] = "S.Gems" + key;
    }
    for (let [key, entry] of Object.entries(PACKET56)) {
      aiH[entry] = "C.Gems" + key;
    }
    this.bindPackets();
  }
  onChange(al1) {
    this.listeners.push(al1);
  }
  emit(al1, al2) {
    for (let listener of this.listeners) {
      listener(al1, al2);
    }
  }
  reset() {
    this.emit("reset");
  }
  bindPackets() {
    let socket = this.socket;
    socket.on(PACKET57.Panel, (reader) => {
      let record = { itemId: reader.i32() };
      if (!reader.bad) {
        this.emit("panel", record);
      }
    });
    socket.on(PACKET57.HoleInfo, (reader) => {
      let slot = reader.i16(),
        al4 = reader.u8() === 1,
        record = { slot: slot, holes: reader.u8(), stone: reader.i32() };
      if (!reader.bad && al4) {
        this.emit("holeInfo", record);
      }
    });
    socket.on(PACKET57.HoleResult, (reader) => {
      let record = { slot: reader.i16(), status: reader.u8(), stone: reader.i32() };
      if (!reader.bad) {
        this.emit("holeResult", record);
      }
    });
    socket.on(PACKET57.MergeInfo, (reader) => {
      let record = {
        op: reader.u8(),
        slot: reader.i16(),
        itemId: reader.i32(),
        price: reader.i32(),
        rate: reader.i32(),
        merge: reader.u8(),
        failed: reader.u8(),
        reward: reader.i32(),
      };
      if (!reader.bad) {
        this.emit("mergeInfo", record);
      }
    });
    socket.on(PACKET57.ExpBoxResult, (reader) => {
      let record = { ok: reader.u8() === 1, rec: [], slot: -1 };
      if (record.ok) {
        for (let index = 0; index < 3; index++) {
          record.rec.push({ id: reader.i32(), count: reader.i16() });
        }
        record.slot = reader.i16();
      }
      if (!reader.bad) {
        this.emit("expBox", record);
      }
    });
    socket.on(PACKET57.CardInfo, (reader) => {
      let record = { ok: reader.u8() === 1, slot: reader.i16(), rows: [] };
      for (let al4 = reader.u8(); al4 > 0 && !reader.bad; al4--) {
        record.rows.push({ type: reader.u8(), val: reader.i32(), max: reader.i32() });
      }
      if (!reader.bad) {
        this.emit("cardInfo", record);
      }
    });
  }
  holeInfo(slot, stone) {
    this.socket.send(PACKET56.HoleInfo, (writer) => writer.i16(slot).i32(stone));
  }
  holeDrill(slot, stone) {
    this.socket.send(PACKET56.HoleDrill, (writer) => writer.i16(slot).i32(stone));
  }
  mergeInfo(mergeExpBox, slot, id) {
    this.socket.send(PACKET56.MergeInfo, (writer) => writer.u8(mergeExpBox).i16(slot).i32(id));
  }
  merge(slot, itemId, al3) {
    this.socket.send(PACKET56.Merge, (writer) => writer.i16(slot).i32(itemId).u8(al3));
  }
  expBox(slot) {
    this.socket.send(PACKET56.ExpBox, (writer) => writer.i16(slot));
  }
  cardInfo(slot, id) {
    this.socket.send(PACKET56.CardInfo, (writer) => writer.i16(slot).i32(id));
  }
  card(slot, pick) {
    this.socket.send(PACKET56.Card, (writer) => writer.i16(slot).u8(pick));
  }
};
function tit(al1, store, payload) {
  let { items, notice, wait, zhenqi } = payload.deps,
    store2 = payload.deps.store,
    drill = buildTouch3()
      ? null
      : new DrillView(al1.ui, { items: items, store: store, notice: notice }),
    card = new CardView(al1.ui, {
      items: items,
      store: store,
      equipStore: store2,
      notice: notice,
      wait: wait,
    }),
    deps = {
      items: items,
      store: store,
      equipStore: store2,
      notice: notice,
      wait: wait,
      zhenqi: zhenqi,
      window: payload.synth,
    },
    material = new CanvasView(deps),
    expBox = new CanvasView2(deps);
  payload.synth.addTab(LABELS90["材料与秘籍合成"], material);
  payload.synth.addTab(LABELS90["经验盒合成"], expBox);
  store.onChange((ale, alf) => {
    if (ale === "panel") {
      if (
        alf.itemId === VALUE_9606 ||
        alf.itemId === VALUE_9231 ||
        NUMBERS84.includes(alf.itemId)
      ) {
        if (drill) {
          drill.openFor(alf.itemId);
        }
      } else {
        if (alf.itemId === VALUE_1228 && !card.visible) {
          card.open();
        }
      }
    }
  });
  al1.bus.on("item:menu", (payload2) => {
    if (!(!payload2 || !payload2.def || !payload2.inst || !Array.isArray(payload2.entries))) {
      if (NUMBERS85.includes(payload2.def.id)) {
        payload2.entries.push({
          key: "ADD_STONE",
          label: LABELS90["宝石镶嵌"],
          action: () => payload.inlay.open(payload2.slot),
        });
      }
    }
  });
  return { drill: drill, card: card, material: material, expBox: expBox };
}
a97({
  name: "gems",
  init(al1) {
    if (!al1.game.items) {
      return;
    }
    al1.addStyle("css/gems.css");
    let store = new vk(al1.socket),
      al3 = null;
    al1.bus.on("gems:m-noi", (payload) => {
      payload.store = store;
    });
    al1.bus.on("equip:ready", (payload) => {
      if (payload && payload.deps && payload.synth) {
        al3 = tit(al1, store, payload);
        al1.game.gems = al3;
        al1.bus.emit("gems:ready", al3);
      }
    });
    al1.bus.on("gems:m-noi", (payload) => {
      payload.ui = al3;
    });
    al1.bus.on("self:info", () => store.reset());
    al1.bus.on("net:state", ({ state }) => {
      if (state === "closed") {
        store.reset();
      }
    });
  },
});
var VALUE_142 = 142;
var VALUE_124 = 124;
var VALUE_253 = 25;
var src26 = getSrc8("/art/program526/skin/ui.tse/ui.map.cutline.9.png");
var src27 = getSrc8("/art/program526/skin/ui.tse/ui.map.cutline.10.png");
var NUMBERS25 = [60, 90, 120];
var NUMBERS26 = [5, 10, 15];
function rit(al1, own) {
  let al3 = Math.min(Math.max(al1.level | 0, 1), 3);
  return [
    LABELS103.name.replace("$0", al1.name),
    LABELS103.guild.replace("$0", al1.guild),
    LABELS103.level.replace("$0", String(al1.level)),
    own ? LABELS103.ownNear : LABELS103.otherNear,
    (own ? LABELS103.ownExp : LABELS103.otherExp) + NUMBERS25[al3 - 1] + "%",
    LABELS103.dazuo + NUMBERS26[al3 - 1] + "%",
  ].join("\x0a");
}
function buildFlagMarks(al1, store, al3) {
  let { scene } = al1,
    element = null,
    map = new Map();
  function buildFlagMarks() {
    if (!element) {
      let element2 = al1.ui.querySelector(".minimap-panel");
      if (!element2) {
        return null;
      }
      element = document.createElement("div");
      element.className = "pt-flag-marks";
      element2.append(element);
    }
    return element;
  }
  function al8(key) {
    let alc = map.get(key);
    if (alc) {
      alc.img.remove();
      map.delete(key);
    }
  }
  function update() {
    let flagTags = store.flagTags;
    for (let key of [...map.keys()]) {
      let char = scene.chars.get(key);
      if (!flagTags.has(key) || !char || char.dead) {
        al8(key);
      }
    }
    if (flagTags.size === 0) {
      return;
    }
    let alc = acP(),
      flagMarks = buildFlagMarks();
    if (!alc || !flagMarks) {
      return;
    }
    let ale = al3();
    for (let [key, second] of flagTags) {
      let char = scene.chars.get(key);
      if (!char || char.dead) {
        continue;
      }
      let own = ale !== "" && second.guild === ale,
        tip = rit({ name: char.name || "", guild: second.guild, level: second.level }, own),
        record = map.get(key);
      if (!record || record.own !== own) {
        al8(key);
        let image = document.createElement("img");
        image.className = "pt-flag-mark";
        image.alt = "";
        image.draggable = false;
        image.src = own ? src26 : src27;
        flagMarks.append(image);
        record = { img: image, own: own, tip: "" };
        map.set(key, record);
      }
      if (record.tip !== tip) {
        record.tip = tip;
        aif(record.img, tip);
      }
      let aln = (char.tx + 0.5) * VALUE_253 * alc.scaleX - alc.offX,
        alo = (char.ty + 0.5) * VALUE_253 * alc.scaleY - alc.offY,
        alp = aln >= 0 && alo >= 0 && aln <= VALUE_142 && alo <= VALUE_124;
      record.img.classList.toggle("hidden", !alp);
      if (alp) {
        record.img.style.left = Math.round(aln) + "px";
        record.img.style.top = Math.round(alo) + "px";
      }
    }
  }
  function clear() {
    for (let key of [...map.keys()]) {
      al8(key);
    }
  }
  return { update: update, clear: clear, marks: map };
}
var VALUE_4502 = 450;
var VALUE_100004 = 10000;
var Tk = class {
  constructor(socket, al2 = {}) {
    this.socket = socket;
    this.now = al2.now || (() => Date.now());
    this.listeners = new Map();
    this.reset();
    socket.on(PACKET40.State, (reader) => this.onState(readRecord72(reader)));
    socket.on(PACKET40.Carts, (reader) => {
      let record = readRecord77(reader);
      this.carts[record.kind] = { ...record, at: this.now() };
      this.emit("carts", record.kind);
    });
    socket.on(PACKET40.UpgradeInfo, (reader) => {
      this.upgrade = { rows: readRecord73(reader), at: this.now() };
      this.emit("upgrade", this.upgrade);
    });
    socket.on(PACKET40.Invite, (reader) => {
      this.invite = { ...readRecord78(reader), at: this.now() };
      this.emit("invite", this.invite);
    });
    socket.on(PACKET40.Confirm, (reader) => this.emit("confirm", reader.u8()));
    socket.on(PACKET40.Teleport, (reader) =>
      this.emit("teleport", { ok: reader.u8() === 1, seconds: reader.u8() }),
    );
    socket.on(PACKET40.Reward, (reader) => {
      this.reward = getReward(reader);
      this.emit("reward", this.reward);
    });
    socket.on(PACKET40.Bar, (reader) => {
      this.bar = getBar(reader);
      this.emit("bar", this.bar);
    });
    socket.on(PACKET40.Cart, (reader) => {
      this.cart = getCart(reader);
      this.emit("cart", this.cart);
    });
    socket.on(PACKET40.Result, (reader) => {
      let record = readRecord74(reader);
      if (record.ok) {
        this.carts = {};
        this.flags = null;
      }
      this.emit("result", record);
    });
    socket.on(PACKET40.FlagList, (reader) => {
      this.flags = { ...readRecord75(reader), at: this.now() };
      this.emit("flags", this.flags);
    });
    socket.on(PACKET40.FlagInfo, (reader) => {
      this.flagInfo = getFlagInfo(reader);
      this.emit("flagInfo", this.flagInfo);
    });
    socket.on(PACKET40.FlagTags, (reader) => {
      for (let al4 of readRecord76(reader)) {
        if (al4.guild === "") {
          this.flagTags.delete(al4.entity);
        } else {
          this.flagTags.set(al4.entity, al4);
        }
      }
      this.emit("flagTags", this.flagTags);
    });
    socket.on(PACKET40.FlagHour, (reader) => {
      let flagHour = reader.u8() === 1;
      if (!reader.bad) {
        this.flagHour = flagHour;
        this.emit("hour", flagHour);
      }
    });
    socket.on(PACKET40.FlagFight, (reader) => {
      let al4 = reader.i32();
      this.fightUntil = al4 > 0 ? this.now() + al4 * 1000 : 0;
      this.emit("fight", al4);
    });
  }
  reset() {
    this.state = {
      type: VALUE_08,
      status: VALUE_09,
      endNpc: 0,
      dest: 0,
      left: 0,
      canSelf: false,
      canGuild: false,
      cartId: 0,
      canReceive: false,
      owner: false,
    };
    this.stateAt = 0;
    this.known = false;
    this.carts = {};
    this.upgrade = null;
    this.invite = null;
    this.reward = null;
    this.bar = null;
    this.cart = null;
    this.flags = null;
    this.flagInfo = null;
    this.flagTags = new Map();
    this.fightUntil = 0;
    this.flagHour = false;
    this.asked = {};
  }
  leaveScene() {
    this.flagTags.clear();
  }
  on(al1, al2) {
    if (!this.listeners.has(al1)) {
      this.listeners.set(al1, new Set());
    }
    this.listeners.get(al1).add(al2);
  }
  emit(al1, al2) {
    for (let al3 of this.listeners.get(al1) || []) {
      al3(al2);
    }
  }
  onState(state) {
    let state2 = this.state;
    this.state = state;
    this.stateAt = this.now();
    this.known = true;
    if (state.type === VALUE_08) {
      this.bar = null;
      this.reward = null;
      if (this.cart) {
        this.cart = null;
        this.emit("cart", null);
      }
    }
    if (state2.type !== state.type || state2.status !== state.status) {
      this.carts = {};
    }
    this.emit("state", state);
  }
  get active() {
    return this.state.type !== VALUE_08;
  }
  get failed() {
    return (
      this.active &&
      (this.state.status === VALUE_1310 || (this.bar !== null && this.bar.state === STATE_23))
    );
  }
  secondsLeft() {
    return this.active
      ? Math.max(0, this.state.left - Math.floor((this.now() - this.stateAt) / 1000))
      : 0;
  }
  ask(al1, al2, al3) {
    let now = this.now();
    return now - (this.asked[al1] || 0) < VALUE_4502
      ? false
      : ((this.asked[al1] = now), this.socket.send(al2, al3), true);
  }
  needCarts(npcId) {
    let cart = this.carts[npcId];
    return cart && this.now() - cart.at < VALUE_100004
      ? false
      : this.ask("carts" + npcId, PACKET39.Carts, (writer) => writer.u8(npcId));
  }
  needUpgrade() {
    return this.upgrade && this.now() - this.upgrade.at < VALUE_100004
      ? false
      : this.ask("upgrade", PACKET39.UpgradeInfo);
  }
  needFlags(al1 = false) {
    return !al1 && this.flags && this.now() - this.flags.at < VALUE_100004
      ? false
      : this.ask("flags", PACKET39.FlagList);
  }
  accept(npcId, id, scene) {
    if (!(npcId !== npcId2 && npcId !== npcId3)) {
      this.socket.send(PACKET39.Accept, (writer) => writer.u8(npcId).i32(id).i32(scene));
    }
  }
  answerInvite(guildId) {
    this.invite = null;
    this.socket.send(PACKET39.InviteAnswer, (writer) => writer.u8(guildId ? 1 : 0));
  }
  switchToGuild(al1) {
    this.socket.send(PACKET39.Switch, (writer) => writer.u8(al1 ? 1 : 0));
  }
  askReward() {
    return this.ask("reward", PACKET39.Reward);
  }
  deliver(al1) {
    this.socket.send(PACKET39.Deliver, (writer) => writer.i32(al1));
  }
  cancel() {
    this.socket.send(PACKET39.Cancel);
  }
  rename(id, trim) {
    this.upgrade = null;
    this.socket.send(PACKET39.Rename, (writer) => writer.i32(id).str(trim));
  }
  upgradeCart() {
    this.upgrade = null;
    this.socket.send(PACKET39.Upgrade);
  }
  putFlag(id) {
    this.socket.send(PACKET39.FlagPut, (writer) => writer.i32(id));
  }
  renameFlag(trim) {
    this.socket.send(PACKET39.FlagRename, (writer) => writer.str(trim));
  }
  setFlagImage(flagImage) {
    this.socket.send(PACKET39.FlagImage, (writer) => writer.u8(flagImage));
  }
};
var LABELS33 = Object.freeze({
  "对话|可接|可交|进行中": "đối thoại|nhận|giao|đang làm",
  已失败: "Thất bại",
  点此放弃: "Nhấp chọn hủy",
  任务回复: "Trả nhiệm vụ",
  未完成: "Chưa xong",
  未接取: "Chưa nhận",
  任务接取: "Nhận nhiệm vụ",
  任务已失败: "Nhiệm vụ thất bại",
  任务已超时: "Nhiệm vụ đã quá hạn",
  剩余: "Còn lại",
  进行中: "Đang làm",
  未接: "chưa nhận",
  帮会任务: "Nhiệm vụ",
  "TaskTracker#天时分秒": "$0 ngày $1 giờ $2 phút $3 giây",
});
var xk = -1;
var _k = -2;
var name = LABELS33["帮会任务"];
var parts2 = LABELS33["对话|可接|可交|进行中"].split("|");
var part = parts2[1];
var part2 = parts2[2];
function dit(al1) {
  let al2 = Math.max(0, Math.floor(al1));
  if (al2 <= 0) {
    return { text: LABELS33["任务已超时"], tone: "todo" };
  }
  let list = [
    Math.floor(al2 / 86400),
    Math.floor((al2 % 86400) / 3600),
    Math.floor((al2 % 3600) / 60),
    al2 % 60,
  ];
  return {
    text: LABELS33["剩余"] + aba(LABELS33["TaskTracker#天时分秒"], list),
    tone: al2 > 60 ? "done" : "todo",
  };
}
export { LABELS33, Tk, _k, buildFlagMarks, dit, name, part, part2, xk };
