import "./029-members.js";
import {
  $ as buildDialog,
  A as VALUE_431,
  B as VALUE_831,
  G as readRecord165,
  H as readRecord166,
  I as readRecord167,
  J as LABELS111,
  K as readRecord168,
  L as readRecord169,
  M as readRecord170,
  N as readRecord171,
  O as readRecord172,
  P as readRecord173,
  Q as readRecord174,
  R as readRecord175,
  S as readRecord176,
  T as readRecord177,
  U as readRecord178,
  W as getPlaceholder,
  X as aej,
  Y as getTextContent19,
  aa as buildAbs6,
  ba as buildAbs7,
  da as buildAbs8,
  e as aev,
  ea as getPageText,
  f as aex,
  fa as buildAbs9,
  ha as buildAbs10,
  i as aeC,
  ia as getPrev,
  k as aeG,
  l as PACKET76,
  m as PACKET77,
  sa as buildCell,
  y as VALUE_1105,
  z as VALUE_2109,
} from "../guild/guild-window.js";
import { g as buildArt3 } from "../guild/guild-art.js";
import { a as aft } from "../social/friend-panels.js";
import { c as getSrc5 } from "../hud/hud-frame.js";
function buildBgCard(env, title, cls) {
  let dialog = buildDialog(env.ui, {
    title: title,
    width: 254,
    height: 165,
    kind: "small",
    cls: cls,
  });
  buildAbs6(dialog.canvas, "gd-bg-card", 6, 2, 242, 95);
  let head = aex(aev("div", "gd-abs gd-head"), 14, 11);
  dialog.canvas.appendChild(head);
  return { p: dialog, head: head };
}
function z6(head, head2) {
  head.style.backgroundImage = "";
  buildArt3(head, getSrc5(head2));
}
var Title = class {
  constructor(env) {
    this.env = env;
    this.id = 0;
    let { p: al2, head } = buildBgCard(env, getPlaceholder("更改称号"), "gd-title-win");
    this.p = al2;
    this.head = head;
    let canvas = al2.canvas;
    canvas.appendChild(
      buildAbs9(aej("Party_changeChenghaoPanel#昵称等级门派"), 60, 14, "gd-lead6"),
    );
    this.name = buildAbs8("", 94, 14, "c-blue");
    this.level = buildAbs8("", 94, 34);
    this.party = buildAbs8("", 180, 35);
    canvas.appendChild(this.name);
    canvas.appendChild(this.level);
    canvas.appendChild(this.party);
    canvas.appendChild(
      buildAbs8(getPlaceholder("Party_changeChenghaoPanel#称号更改为"), 12, 64, "c-blue"),
    );
    this.input = buildAbs10({
      maxLength: 12,
      onEnter: () => this.submit(),
      onEscape: () => al2.close(),
    });
    canvas.appendChild(aex(this.input.root, 90, 62, 124, 20));
    canvas.appendChild(
      buildAbs8(getPlaceholder("Party_changeChenghaoPanel#帮中昵称最多六个字"), 12, 83, "c-orange"),
    );
    canvas.appendChild(
      aex(
        buildAbs7(getPlaceholder("ApplicationJoinPartyPanel#查看资料"), () =>
          env.actions.lookPlayer(this.id),
        ),
        15,
        110,
      ),
    );
    canvas.appendChild(
      aex(
        buildAbs7(getPlaceholder("Party_changeChenghaoPanel#变更称号"), () => this.submit()),
        96,
        110,
      ),
    );
    canvas.appendChild(
      aex(
        buildAbs7(getPlaceholder("取消"), () => al2.close()),
        195,
        110,
      ),
    );
  }
  show(al1) {
    this.id = al1.id;
    z6(this.head, al1.head);
    this.name.textContent = al1.name;
    this.level.textContent = String(al1.level);
    this.party.textContent = getTextContent19(al1.party);
    this.input.input.value = al1.title;
    this.p.open();
  }
  submit() {
    this.env.actions.setTitle(this.id, this.input.input.value);
    this.p.close();
  }
};
var Join = class {
  constructor(env) {
    this.env = env;
    this.ask = null;
    let { p: al2, head } = buildBgCard(env, getPlaceholder("邀请入帮"), "gd-join");
    this.p = al2;
    this.head = head;
    let canvas = al2.canvas;
    this.name = buildAbs8("", 60, 14, "c-blue");
    this.level = buildAbs8("", 206, 14);
    this.guild = buildAbs8("", 60, 32);
    this.party = buildAbs8("", 206, 32);
    for (let al7 of [this.name, this.level, this.guild, this.party]) {
      canvas.appendChild(al7);
    }
    let tipText = aex(
      aev(
        "div",
        "gd-abs gd-l gd-wrap c-orange",
        getPlaceholder("ApplicationJoinPartyPanel#该玩家申请加入您的帮会"),
      ),
      12,
      64,
      228,
      35,
    );
    canvas.appendChild(tipText);
    this.tipText = tipText;
    canvas.appendChild(
      aex(
        buildAbs7(
          getPlaceholder("ApplicationJoinPartyPanel#查看资料"),
          () => this.ask && env.actions.lookPlayer(this.ask.playerId),
        ),
        15,
        110,
      ),
    );
    canvas.appendChild(
      aex(
        buildAbs7(getPlaceholder("同意入帮"), () => this.answer(true)),
        96,
        110,
      ),
    );
    let abs = buildAbs7(getPlaceholder("ApplicationJoinPartyPanel#拒绝"), () => this.answer(false));
    abs.classList.add("gd-right");
    canvas.appendChild(aex(abs, 239, 110));
  }
  show(ask, al2) {
    this.ask = ask;
    z6(this.head, al2.head);
    this.name.textContent = al2.name;
    this.level.textContent = al2.level + getPlaceholder("级");
    this.guild.textContent = al2.guild;
    this.party.textContent = getTextContent19(al2.party);
    if (!(
      aft.mo &&
      aft.mo({
        loai: "bang",
        tieuDe: getPlaceholder("邀请入帮"),
        ten: al2.name,
        anh: al2.head ? getSrc5(al2.head) : "",
        dong: [
          ["Tên", al2.name],
          ["Cấp", String(al2.level)],
          ["Bang", al2.guild],
          ["Môn phái", this.party.textContent],
        ],
        loi: this.tipText.textContent,
        dongY: getPlaceholder("同意入帮"),
        huy: getPlaceholder("ApplicationJoinPartyPanel#拒绝"),
        xem: getPlaceholder("ApplicationJoinPartyPanel#查看资料"),
        onDongY: () => this.answer(true),
        onHuy: () => this.answer(false),
        onXem: () => this.ask && this.env.actions.lookPlayer(this.ask.playerId),
      })
    )) {
      this.p.open();
    }
  }
  answer(al1) {
    let ask = this.ask;
    this.ask = null;
    this.p.close();
    if (ask) {
      if (ask.kind === "invite") {
        this.env.store.dropInvite(ask.guildId);
        this.env.actions.answerInvite(ask.guildId, al1);
      } else {
        this.env.actions.answerApply(ask.id, al1);
      }
    }
  }
};
var Search = class {
  constructor(env) {
    this.env = env;
    let store = env.store;
    this.selected = 0;
    this.key = "";
    let dialog = buildDialog(env.ui, {
      title: getPlaceholder("查询玩家"),
      width: 284,
      height: 267,
      kind: "small",
      cls: "gd-search",
      onClose: () => this.reset(),
    });
    this.p = dialog;
    let canvas = dialog.canvas;
    buildAbs6(canvas, "gd-bg-search", 6, 2, 272, 199);
    canvas.appendChild(buildAbs8(getPlaceholder("SearchPlayerPanel#玩家名"), 20, 6));
    this.input = buildAbs10({
      maxLength: 12,
      onEnter: () => this.search(1),
      onEscape: () => dialog.close(),
    });
    this.input.root.classList.add("gd-bare");
    canvas.appendChild(aex(this.input.root, 90, 6, 120, 20));
    canvas.appendChild(getPrev("search", 216, 8, () => this.search(1)));
    canvas.appendChild(buildAbs8(getPlaceholder("SearchPlayerPanel#查找结果"), 20, 30));
    canvas.appendChild(buildAbs8(getPlaceholder("名字"), 57, 54));
    canvas.appendChild(buildAbs8(getPlaceholder("等级"), 158, 54));
    canvas.appendChild(buildAbs8(getPlaceholder("门派"), 220, 54));
    this.list = aex(aev("div", "gd-abs gd-list"), 9, 74, 266, 100);
    canvas.appendChild(this.list);
    canvas.appendChild(
      buildAbs8(getPlaceholder("SearchPlayerPanel#本处支持模糊玩家名搜索"), 20, 180, "c-orange"),
    );
    canvas.appendChild(getPrev("prev", 186, 180, () => this.search(Math.max(1, this.page() - 1))));
    this.count = getPageText("1/1", 206, 180, 25, 20);
    canvas.appendChild(this.count);
    canvas.appendChild(getPrev("next", 234, 180, () => this.search(this.page() + 1)));
    this.look = buildAbs7(
      getPlaceholder("AddFriendPanel#查看资料"),
      () => this.selected && env.actions.lookPlayer(this.selected),
    );
    canvas.appendChild(aex(this.look, 15, 212));
    this.invite = buildAbs7(getPlaceholder("SearchPlayerPanel#邀请入帮"), () => {
      let al6 = this.row();
      if (al6) {
        env.actions.invite(al6.name);
      }
    });
    canvas.appendChild(aex(this.invite, 98, 212));
    let abs = buildAbs7(getPlaceholder("取消"), () => dialog.close());
    abs.classList.add("gd-right");
    canvas.appendChild(aex(abs, 269, 212));
    store.on("search", (payload) => {
      if (this.p.visible && payload.name === this.key) {
        this.render();
      }
    });
    this.render();
  }
  page() {
    let search = this.env.store.search;
    return search && search.name === this.key ? search.page : 1;
  }
  row() {
    let search = this.env.store.search,
      rows = search && search.name === this.key ? search.rows : [];
    return rows.find((row) => row.id === this.selected) || rows[0] || null;
  }
  search(al1) {
    let al2 = this.input.input.value;
    if (al2 === "") {
      this.env.alert.tell("\x20\x20" + getPlaceholder("SearchPlayerPanel#请输入名字") + "\x20\x20");
      return;
    }
    this.key = al2.trim();
    this.selected = 0;
    this.env.store.askSearch(this.key, al1);
  }
  reset() {
    this.key = "";
    this.selected = 0;
    this.input.input.value = "";
    this.render();
  }
  render() {
    let search = this.env.store.search,
      rows = search && this.key !== "" && search.name === this.key ? search.rows : [];
    aeG(this.list);
    if (rows.length > 0 && !rows.some((row) => row.id === this.selected)) {
      this.selected = rows[0].id;
    }
    for (let row of rows) {
      let tabChat = aev("div", "gd-row gd-row-search");
      aeC(tabChat, "is-selected", row.id === this.selected);
      buildCell(tabChat, row.name, 0, 132, "c-blue");
      buildCell(tabChat, String(row.level), 131, 62);
      buildCell(tabChat, getTextContent19(row.party), 193, 73);
      tabChat.addEventListener("click", () => {
        this.selected = row.id;
        this.render();
      });
      this.list.appendChild(tabChat);
    }
    this.look.disabled = this.invite.disabled = rows.length === 0;
    this.count.textContent = rows.length === 0 && this.key === "" ? "1/1" : String(this.page());
  }
};
var VALUE_6002 = 600;
var VALUE_15000 = 15000;
var VALUE_1004 = 100;
var LABELS9 = ["info", "members", "applies", "log", "list"];
var z0 = class {
  constructor(socket, al2 = {}) {
    this.socket = socket;
    this.now = al2.now || (() => Date.now());
    this.setTimer = al2.setTimer || ((al3, al4) => setTimeout(al3, al4));
    this.clearTimer = al2.clearTimer || ((al3) => clearTimeout(al3));
    this.self = {
      id: 0,
      name: "",
      rank: 0,
      level: 0,
      gong: 0,
      autoInvite: false,
      pending: 0,
      needLevel: 30,
      needCopper: 0,
      needItem: 0,
    };
    this.known = false;
    this.info = null;
    this.peek = null;
    this.members = null;
    this.applies = null;
    this.log = null;
    this.list = null;
    this.listQuery = { filter: 0, per: 10, page: 1 };
    this.more = new Map();
    this.search = null;
    this.chat = [];
    this.tags = new Map();
    this.hold = null;
    this.invites = [];
    this.sentAt = {};
    this.gotAt = {};
    this.stale = {};
    this.timers = {};
    for (let al3 of LABELS9) {
      this.sentAt[al3] = -1 / 0;
      this.gotAt[al3] = -1 / 0;
      this.stale[al3] = true;
      this.timers[al3] = null;
    }
    this.watching = new Set();
    this.listeners = new Map();
    this.bind();
  }
  on(al1, al2) {
    if (!this.listeners.has(al1)) {
      this.listeners.set(al1, []);
    }
    this.listeners.get(al1).push(al2);
  }
  emit(al1, al2) {
    for (let al3 of this.listeners.get(al1) || []) {
      al3(al2);
    }
  }
  applyTags(record) {
    for (let al2 of record) {
      if (al2.name) {
        this.tags.set(al2.id, "[Bang hội]" + al2.name);
      } else {
        this.tags.delete(al2.id);
      }
    }
  }
  bind() {
    let socket = this.socket;
    socket.on(PACKET77.Self, (reader) => {
      let record = readRecord165(reader);
      if (reader.bad) {
        return;
      }
      let moved = record.id !== this.self.id,
        first = !this.known;
      this.self = record;
      this.known = true;
      if (moved) {
        this.info = null;
        this.members = null;
        this.applies = null;
        this.log = null;
        this.chat.length = 0;
        for (let al6 of ["info", "members", "applies", "log"]) {
          this.stale[al6] = true;
          this.gotAt[al6] = -1 / 0;
        }
        this.stale.list = true;
      }
      this.emit("self", { moved: moved, first: first });
      this.refreshWatched();
    });
    socket.on(PACKET77.Tags, (reader) => {
      if (!(this.hold && this.hold(reader))) {
        this.applyTags(readRecord166(reader));
      }
    });
    socket.on(PACKET77.List, (reader) => {
      let list = readRecord167(reader);
      if (!reader.bad) {
        this.list = list;
        this.got("list");
      }
    });
    socket.on(PACKET77.ListMore, (reader) => {
      let record = readRecord168(reader);
      if (!(reader.bad || !this.list)) {
        for (let al4 of record) {
          let row = this.list.rows.find((row) => row.id === al4.id);
          if (row) {
            row.leaderParty = LABELS111[al4.party] || "";
            row.leaderPartyId = al4.party;
            row.flagName = al4.flagName;
            row.bossWeek = al4.bossWeek;
          }
        }
        this.emit("list", this.list);
      }
    });
    socket.on(PACKET77.Info, (reader) => {
      let record = readRecord169(reader);
      if (!reader.bad) {
        if (record.found && record.mine) {
          this.info = record;
          this.got("info");
        } else {
          if (record.id === 0) {
            this.info = null;
            this.got("info");
          } else {
            this.peek = record;
            this.emit("peek", record);
          }
        }
      }
    });
    socket.on(PACKET77.InfoMore, (reader) => {
      let record = readRecord175(reader);
      if (!reader.bad) {
        this.more.set(record.id, record);
        this.emit("more", record);
        if (this.info && this.self.id === record.id) {
          this.emit("info", this.info);
        } else {
          if (this.peek && this.peek.id === record.id) {
            this.emit("peek", this.peek);
          }
        }
      }
    });
    socket.on(PACKET77.MembersMore, (reader) => {
      let record = readRecord176(reader);
      if (reader.bad || !this.members) {
        return;
      }
      let map = new Map(record.map((item) => [item.id, item]));
      for (let al5 of this.members.list) {
        let al6 = map.get(al5.id);
        if (al6) {
          Object.assign(al5, al6);
        }
      }
      this.emit("members", this.members);
    });
    socket.on(PACKET77.Search, (reader) => {
      let search = readRecord177(reader);
      if (!reader.bad) {
        this.search = search;
        this.emit("search", search);
      }
    });
    socket.on(PACKET77.AppliesMore, (reader) => {
      let record = readRecord178(reader);
      if (!(reader.bad || !this.applies)) {
        for (let row of record.rows) {
          let al5 = this.applies.list.find((item) => item.id === row.id);
          if (al5) {
            al5.head = row.head;
            al5.party = row.party;
          }
        }
        this.emit("applies", this.applies);
      }
    });
    socket.on(PACKET77.InvitedMore, (reader) => {
      let record = readRecord178(reader),
        invite = reader.bad
          ? null
          : this.invites.find((invite) => invite.guildId === record.guildId);
      if (invite && record.rows[0]) {
        invite.byHead = record.rows[0].head;
        invite.byParty = record.rows[0].party;
      }
    });
    socket.on(PACKET77.Members, (reader) => {
      let members = readRecord170(reader);
      if (!reader.bad) {
        if (members.changed) {
          this.members = members;
        }
        this.got("members");
      }
    });
    socket.on(PACKET77.Applies, (reader) => {
      let applies = readRecord171(reader);
      if (!reader.bad) {
        this.applies = applies;
        this.got("applies");
      }
    });
    socket.on(PACKET77.Log, (reader) => {
      let log = readRecord172(reader);
      if (!reader.bad) {
        this.log = log;
        this.got("log");
      }
    });
    socket.on(PACKET77.Dirty, (reader) => {
      let al3 = reader.u8();
      if (al3 & VALUE_1105) {
        this.stale.info = true;
        this.stale.list = true;
      }
      if (al3 & VALUE_2109) {
        this.stale.members = true;
      }
      if (al3 & VALUE_431) {
        this.stale.applies = true;
      }
      if (al3 & VALUE_831) {
        this.stale.log = true;
      }
      this.refreshWatched();
    });
    socket.on(PACKET77.Result, (reader) => {
      let record = { op: reader.u8(), ok: reader.u8() === 1 };
      if (!reader.bad) {
        this.emit("result", record);
      }
    });
    socket.on(PACKET77.Invited, (reader) => {
      let record = readRecord173(reader);
      if (!reader.bad) {
        this.invites = this.invites.filter((invite) => invite.guildId !== record.guildId);
        this.invites.push(record);
        this.emit("invited", record);
      }
    });
    socket.on(PACKET77.Chat, (reader) => {
      let record = readRecord174(reader);
      if (!reader.bad) {
        record.at = this.now();
        this.chat.push(record);
        if (this.chat.length > VALUE_1004) {
          this.chat.shift();
        }
        this.emit("chat", record);
      }
    });
    socket.on(PACKET77.NameOk, (reader) => {
      let record = { name: reader.str(), ok: reader.u8() === 1 };
      if (!reader.bad) {
        this.emit("nameok", record);
      }
    });
  }
  got(al1) {
    this.gotAt[al1] = this.now();
    this.stale[al1] = false;
    this.emit(al1, this[al1]);
  }
  reset() {
    this.self = { ...this.self, id: 0, name: "", rank: 0, level: 0, gong: 0, pending: 0 };
    this.known = false;
    this.info = this.peek = this.members = this.applies = this.log = this.list = this.search = null;
    this.more.clear();
    this.chat.length = 0;
    this.invites.length = 0;
    this.tags.clear();
    this.watching.clear();
    for (let al1 of LABELS9) {
      this.stale[al1] = true;
      this.gotAt[al1] = -1 / 0;
      if (this.timers[al1] !== null) {
        this.clearTimer(this.timers[al1]);
        this.timers[al1] = null;
      }
    }
  }
  sendAsk(al1) {
    let socket = this.socket;
    switch (al1) {
      case "info":
        socket.send(PACKET76.Info, (writer) => writer.i32(0));
        break;
      case "members":
        socket.send(PACKET76.Members, (writer) => writer.u32(this.members ? this.members.rev : 0));
        break;
      case "applies":
        socket.send(PACKET76.Applies);
        break;
      case "log":
        socket.send(PACKET76.Log);
        break;
      case "list": {
        let listQuery = this.listQuery;
        socket.send(PACKET76.ListPage, (writer) =>
          writer.u8(listQuery.filter).u16(listQuery.per).u16(listQuery.page),
        );
        break;
      }
    }
  }
  ask(al1, al2 = false) {
    let now = this.now();
    if (!al2 && !this.stale[al1] && now - this.gotAt[al1] < VALUE_15000) {
      return false;
    }
    if (this.timers[al1] !== null) {
      return true;
    }
    let al4 = this.sentAt[al1] + VALUE_6002 - now;
    return al4 > 0
      ? ((this.timers[al1] = this.setTimer(() => {
          this.timers[al1] = null;
          this.sentAt[al1] = this.now();
          this.sendAsk(al1);
        }, al4)),
        true)
      : ((this.sentAt[al1] = now), this.sendAsk(al1), true);
  }
  watch(al1) {
    this.watching = new Set(al1);
    this.refreshWatched();
  }
  refreshWatched() {
    for (let al1 of this.watching) {
      if (!(
        (al1 === "applies" &&
          this.self.pending === 0 &&
          this.applies &&
          this.applies.list.length === 0 &&
          !this.stale.applies) ||
        (al1 !== "list" && this.self.id === 0)
      )) {
        this.ask(al1);
      }
    }
  }
  queryList(filter, per, al3) {
    let listQuery = this.listQuery,
      al5 = listQuery.filter === filter && listQuery.page === al3 && listQuery.per === per;
    this.listQuery = { filter: filter, per: per, page: Math.max(1, al3) };
    this.ask("list", !al5);
  }
  askPeek(lookId) {
    let now = this.now();
    if (!(now - (this.sentAt.peek || -1 / 0) < VALUE_6002)) {
      this.sentAt.peek = now;
      this.socket.send(PACKET76.Info, (writer) => writer.i32(lookId));
    }
  }
  askSearch(key, al2) {
    let now = this.now();
    return now - (this.sentAt.search || -1 / 0) < VALUE_6002
      ? false
      : ((this.sentAt.search = now),
        this.socket.send(PACKET76.Search, (writer) => writer.str(key).u16(Math.max(1, al2))),
        true);
  }
  dropInvite(guildId) {
    this.invites = this.invites.filter((invite) => invite.guildId !== guildId);
  }
  static ago(al1, al2) {
    return Math.max(0, al1 - al2);
  }
};
export { Join, Search, Title, z0 };
